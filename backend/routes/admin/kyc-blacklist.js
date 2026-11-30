const db = require('../../db');
const cfg = require('../../config');
const { generateId } = require('../../lib/misc');
const {
  maskIdNumber
} = require('../../lib/validation');
const { appendAudit, createNotification } = require('../../lib/audit');
const { setMainWholesaler } = require('../../services/stockists');
const {
  _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');
const fs = require('fs');
const path = require('path');
const smsHelper = require('../../lib/sms');

function registerAdminKycBlacklistRoutes(app) {
app.get('/api/admin/kyc-queue', async (req, res) => {
  const users = await db.getTable('users');
  const regFlags = (await db.getTable('registration_flags')) || [];

  const pending = users.filter(u => u.role === 'STOCKIST' && u.kyc_status === 'PENDING').map(u => {
    let kyc = u.kyc_details || {};
    if (typeof kyc === 'string') {
      try { kyc = JSON.parse(kyc); } catch (e) { kyc = {}; }
    }
    const rawId = kyc.id_number || u.kyc_id_number || '';
    const maskedId = maskIdNumber(rawId);
    
    const userFlags = regFlags.filter(f => f.user_id === u.id);
    const summary = { high: 0, medium: 0, low: 0 };
    for (const f of userFlags) {
      if (!f.cleared_at) {
        if (f.severity === 'HIGH') summary.high++;
        else if (f.severity === 'MEDIUM') summary.medium++;
        else if (f.severity === 'LOW') summary.low++;
      }
    }

    return {
      ...u,
      kyc_id_number: maskedId,
      kyc_details: {
        ...kyc,
        id_number: maskedId
      },
      flags: userFlags,
      flag_summary: summary
    };
  });
  return res.json(pending);
});

app.post('/api/admin/kyc/:userId/flags/:flagId/clear', async (req, res) => {
  const note = req.body.note;
  if (!note) return res.status(400).json({ error: 'Note is required' });

  const regFlags = (await db.getTable('registration_flags')) || [];
  const flag = regFlags.find(f => f.id === req.params.flagId && f.user_id === req.params.userId);
  if (!flag) return res.status(404).json({ error: 'Flag not found' });
  if (flag.cleared_at) return res.status(400).json({ error: 'Flag already cleared' });

  const clearedBy = req.user?.userId || req.headers['x-admin-user-id'] || 'admin';
  flag.cleared_by = clearedBy;
  flag.cleared_at = new Date().toISOString();
  flag.cleared_note = note;

  await db.saveTable('registration_flags', regFlags);
  await appendAudit(req, 'CLEAR_KYC_FLAG', 'registration_flags', flag.id, null, { note, cleared_by: clearedBy });
  return res.json({ success: true, flag });
});

app.get('/api/admin/kyc/:userId/document', async (req, res) => {
  const userId = req.params.userId;
  const users = await db.getTable('users');
  const user = users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'Stockist user not found' });
  }

  let kyc = user.kyc_details || {};
  if (typeof kyc === 'string') {
    try { kyc = JSON.parse(kyc); } catch (e) { kyc = {}; }
  }

  const idNumber = kyc.id_number || user.kyc_id_number || '';
  const idType = kyc.id_type || user.kyc_id_type || 'Aadhaar';
  const docUrl = kyc.document_photo_url || user.document_photo_url || null;

  await appendAudit(req, 'VIEW_KYC_DOCUMENT', 'user', userId, null, { id_number_accessed: true });

  let finalUrl = docUrl;
  if (docUrl) {
    const crypto = require('crypto');
    const ttl = (cfg.KYC_DOC_URL_TTL_SECONDS || 300) * 1000;
    const expires = Date.now() + ttl;
    const secret = require('../../lib/session').getSecret();
    let pathPart = docUrl;
    try { const u = new URL(docUrl, 'http://localhost'); pathPart = u.pathname; } catch(e) {}
    const sig = crypto.createHmac('sha256', secret).update(pathPart + ':' + expires).digest('hex');
    const joiner = docUrl.includes('?') ? '&' : '?';
    finalUrl = `${docUrl}${joiner}expires=${expires}&sig=${sig}`;
  }

  return res.json({
    success: true,
    user_id: userId,
    id_number: idNumber,
    id_type: idType,
    document_photo_url: finalUrl
  });
});

app.post('/api/admin/approve-kyc', async (req, res) => {
  const { userId, vendorId, deliveryRadius, minOrderValue } = req.body;
  if (!userId || !vendorId) {
    return res.status(400).json({ error: 'User ID and Vendor ID are required' });
  }

  const users = await db.getTable('users');
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) return res.status(404).json({ error: 'User not found' });

  users[userIndex].kyc_status = 'APPROVED';
  await db.saveTable('users', users);

  const regFlags = (await db.getTable('registration_flags')) || [];
  const activeHighFlags = regFlags.filter(f => f.user_id === userId && !f.cleared_at && f.severity === 'HIGH');
  if (activeHighFlags.length > 0) {
    await appendAudit(req, 'APPROVE_FLAGGED_KYC', 'users', userId, null, { flags: activeHighFlags.map(f => f.flag_type) });
  }

  const user = users[userIndex];
  const stockists = await db.getTable('stockists');
  const shopName = (user.kyc_details && user.kyc_details.shop_name) ? user.kyc_details.shop_name : user.name + ' Store';
  let targetStockist = stockists.find(s => s.user_id === userId || (s.phone && s.phone === user.phone) || (s.contact_phone && s.contact_phone === user.phone));
  if (!targetStockist) {
    targetStockist = {
      id: 's-' + generateId(),
      tenant_id: user.tenant_id,
      region_id: user.region_id,
      user_id: user.id,
      name: shopName,
      phone: user.phone,
      contact_phone: user.phone,
      contact_name: user.name,
      vendor_id: vendorId,
      delivery_radius_km: parseFloat(deliveryRadius) || 5.0,
      min_order_value: 0,
      is_active: true,
      opening_time: cfg.DEFAULT_OPENING_TIME,
      closing_time: cfg.DEFAULT_CLOSING_TIME,
      prep_eta_minutes: cfg.DEFAULT_PREP_ETA_MINUTES,
      created_at: new Date().toISOString()
    };
    stockists.push(targetStockist);
  } else {
    targetStockist.is_active = true;
    if (deliveryRadius) targetStockist.delivery_radius_km = parseFloat(deliveryRadius) || targetStockist.delivery_radius_km || 5.0;
    if (minOrderValue !== undefined) targetStockist.min_order_value = parseFloat(minOrderValue) || 0;
    if (shopName) targetStockist.name = shopName;
  }
  await db.saveTable('stockists', stockists);

  if (vendorId) {
    await setMainWholesaler(targetStockist.id, vendorId);
  }

  const products = (await db.getTable('products')).filter(p => p.region_id === user.region_id);
  const inventory = await db.getTable('stockist_inventory');
  products.forEach(p => {
    if (!inventory.some(inv => inv.stockist_id === targetStockist.id && inv.product_id === p.id)) {
      inventory.push({
        id: 'sinv-' + generateId(),
        stockist_id: targetStockist.id,
        product_id: p.id,
        stock_qty: 0,
        stock_quantity: 0,
        is_available: false,
        created_at: new Date().toISOString()
      });
    }
  });
  await db.saveTable('stockist_inventory', inventory);

  try {
    await createNotification({
      userId: user.id,
      type: 'kyc_approved',
      title: 'KYC approved',
      body: 'Your KYC application has been approved',
      link: 'kyc'
    });
  } catch (notifErr) {
    console.error('[notification] Failed to create kyc_approved notification:', notifErr);
  }

  return res.json({ success: true, stockist: targetStockist });
});

app.post('/api/admin/kyc/:userId/disapprove', async (req, res) => {
  const { userId } = req.params;
  const { reason } = req.body;
  
  if (!reason) {
    return res.status(400).json({ error: 'Reason is required' });
  }
  
  const users = await db.getTable('users');
  const user = users.find(u => u.id === userId);
  if (!user || user.role !== 'STOCKIST') {
    return res.status(404).json({ error: 'Stockist not found' });
  }
  
  // Update user status
  user.kyc_status = 'REJECTED';
  user.kyc_rejection_reason = reason;
  user.kyc_rejection_at = new Date().toISOString();
  
  await db.saveTable('users', users);
  
  // Send notification
  if (user.phone && smsHelper.isSmsConfigured()) {
    try {
      await smsHelper.sendSms(user.phone, `KYC Application Rejected: Your KYC application was rejected. Reason: ${reason}. You can reapply anytime.`);
    } catch (e) {
      console.error('Failed to send KYC rejection SMS:', e);
    }
  }
  
  // Log audit
  await appendAudit(req, 'DISAPPROVE_KYC', 'user', userId, 
    { kyc_status: 'PENDING' }, 
    { kyc_status: 'REJECTED', kyc_rejection_reason: reason }
  );
  
  return res.json({ success: true, message: 'KYC rejected' });
});

app.post('/api/admin/kyc/:userId/approve', async (req, res) => {
  const { userId } = req.params;
  const { vendorId, deliveryRadius, minOrderValue } = req.body;
  const users = await db.getTable('users');
  const user = users.find(u => u.id === userId);
  if (!user) {
    const partnerLeads = await db.getTable('partner_leads') || [];
    if (partnerLeads.some(l => l.id === userId)) {
      return res.status(409).json({ error: 'wrong_record_type', message: 'This is a partner lead. Use the lead actions.' });
    }
    return res.status(404).json({ error: 'User not found' });
  }

  user.kyc_status = 'APPROVED';
  user.kyc_approved_at = new Date().toISOString();
  await db.saveTable('users', users);

  const stockists = await db.getTable('stockists');
  let stockist = stockists.find(s => s.user_id === userId);
  if (!stockist) {
    const shopName = (user.kyc_details && user.kyc_details.shop_name) ? user.kyc_details.shop_name : user.name + ' Store';
    stockist = {
      id: 's-' + generateId(),
      tenant_id: user.tenant_id || 't1',
      region_id: user.region_id,
      user_id: user.id,
      name: shopName,
      vendor_id: vendorId,
      delivery_radius_km: parseFloat(deliveryRadius) || 5.0,
      min_order_value: parseFloat(minOrderValue) || 0.0,
      is_active: true,
      opening_time: cfg.DEFAULT_OPENING_TIME,
      closing_time: cfg.DEFAULT_CLOSING_TIME,
      prep_eta_minutes: cfg.DEFAULT_PREP_ETA_MINUTES,
      created_at: new Date().toISOString()
    };
    stockists.push(stockist);
    await db.saveTable('stockists', stockists);
  } else {
    stockist.is_active = true;
    await db.saveTable('stockists', stockists);
  }

  if (vendorId) {
    await setMainWholesaler(stockist.id, vendorId);
  }

  await appendAudit(req, 'APPROVE_KYC', 'user', userId, { kyc_status: 'PENDING' }, { kyc_status: 'APPROVED' });

  try {
    await createNotification({
      userId: user.id,
      type: 'kyc_approved',
      title: 'KYC approved',
      body: 'Your KYC application has been approved',
      link: 'kyc'
    });
  } catch (notifErr) {
    console.error('[notification] Failed to create kyc_approved notification:', notifErr);
  }

  return res.json({ success: true, status: 'APPROVED', stockist });
});

app.post(['/api/admin/kyc/:userId/reject', '/api/admin/kyc/:userId/reject-with-appeal'], async (req, res) => {
  const { userId } = req.params;
  const { reason } = req.body || {};
  if (!reason || reason.trim().length < 5) return res.status(400).json({ error: 'Reason must be at least 5 characters' });

  const users = await db.getTable('users');
  const user = users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  user.kyc_status = 'REJECTED';
  user.kyc_rejection_reason = reason;
  user.kyc_rejection_count = (parseInt(user.kyc_rejection_count, 10) || 0) + 1;
  user.kyc_rejected_at = new Date().toISOString();
  
  if (user.kyc_rejection_count >= 3) {
    user.repeat_rejection = true;
  }

  await db.saveTable('users', users);
  await appendAudit(req, 'REJECT_KYC', 'user', userId, null, { kyc_status: user.kyc_status, reason, repeat_rejection: user.repeat_rejection || false });
  return res.json({ success: true, status: user.kyc_status, can_reapply: true });
});

const handleBlacklistUserRoute = async (req, res) => {
  const { userId } = req.params;
  const { reason } = req.body;
  if (!reason || reason.trim().length < 5) return res.status(400).json({ error: 'Reason must be at least 5 characters' });

  const users = await db.getTable('users');
  const user = users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  user.kyc_status = 'BLACKLISTED';
  user.kyc_blacklist_reason = reason;

  const blacklist = await db.getTable('user_blacklist');
  blacklist.push({
    id: 'bl-' + generateId(),
    user_id: user.id,
    phone: user.phone,
    reason: reason,
    blacklisted_at: new Date().toISOString(),
    blacklisted_by_admin_id: req.user ? req.user.id : 'admin-system'
  });
  await db.saveTable('user_blacklist', blacklist);

  // If user is a stockist, deactivate stockist record
  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.user_id === userId);
  if (stockist) {
    stockist.is_active = false;
    await db.saveTable('stockists', stockists);
  }

  await db.saveTable('users', users);
  await appendAudit(req, 'BLACKLIST_USER', 'user', userId, null, { kyc_status: 'BLACKLISTED', reason });
  return res.json({ success: true, status: 'BLACKLISTED', can_reapply: false });
};

app.post('/api/admin/kyc/:userId/blacklist', handleBlacklistUserRoute);

app.post('/api/admin/users/:userId/blacklist', handleBlacklistUserRoute);

app.get('/api/admin/users/:userId/references', async (req, res) => {
  const userId = req.params.userId;
  const users = await db.getTable('users');
  const user = users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (user.kyc_status !== 'REJECTED' && user.kyc_status !== 'BLACKLISTED') {
    return res.status(400).json({ error: 'Only rejected or blacklisted users can be checked for removal' });
  }

  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.user_id === userId);
  const stockistId = stockist ? stockist.id : null;

  let totalRefs = 0;
  const references_by_table = {};

  const tables = [
    'orders', 'points_ledger', 'split_payouts', 'cod_commission_ledger', 'products', 
    'inventory', 'stockist_inventory', 'redemption_approvals',
    'customer_partner_bindings', 'fraud_reports', 'feedback_reports', 'anomaly_logs',
    'partner_users', 'partner_notifications', 'notifications', 'partner_feedback',
    'product_bill_photos', 'stockist_commission_rates', 'points_earn_config', 'commission_config'
  ];

  for (const t of tables) {
    const records = await db.getTable(t);
    let count = 0;
    for (const row of records) {
      if (!row) continue;
      let matched = false;
      for (const val of Object.values(row)) {
        if (val === userId || (stockistId && val === stockistId)) {
          matched = true;
          break;
        }
      }
      if (matched) count++;
    }
    if (count > 0) {
      references_by_table[t] = count;
      totalRefs += count;
    }
  }

  return res.json({ success: true, reference_count: totalRefs, references_by_table });
});

app.delete('/api/admin/users/:userId/account', async (req, res) => {
  const userId = req.params.userId;
  let users = await db.getTable('users');
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) {
    const partnerLeads = await db.getTable('partner_leads') || [];
    if (partnerLeads.some(l => l.id === userId)) {
      return res.status(409).json({ error: 'wrong_record_type', message: 'This is a partner lead. Use the lead actions.' });
    }
    return res.status(404).json({ error: 'User not found' });
  }
  const user = users[userIndex];

  if (user.kyc_status !== 'REJECTED' && user.kyc_status !== 'BLACKLISTED') {
    return res.status(400).json({ error: 'Only rejected or blacklisted users can be removed' });
  }

  const stockists = await db.getTable('stockists');
  const stockistIndex = stockists.findIndex(s => s.user_id === userId);
  const stockistId = stockistIndex !== -1 ? stockists[stockistIndex].id : null;

  let totalRefs = 0;
  const references_by_table = {};
  const tables = [
    'orders', 'points_ledger', 'split_payouts', 'cod_commission_ledger', 'products', 
    'inventory', 'stockist_inventory', 'redemption_approvals',
    'customer_partner_bindings', 'fraud_reports', 'feedback_reports', 'anomaly_logs',
    'partner_users', 'partner_notifications', 'notifications', 'partner_feedback',
    'product_bill_photos', 'stockist_commission_rates', 'points_earn_config', 'commission_config'
  ];

  for (const t of tables) {
    const records = await db.getTable(t);
    let count = 0;
    for (const row of records) {
      if (!row) continue;
      let matched = false;
      for (const val of Object.values(row)) {
        if (val === userId || (stockistId && val === stockistId)) {
          matched = true;
          break;
        }
      }
      if (matched) count++;
    }
    if (count > 0) {
      references_by_table[t] = count;
      totalRefs += count;
    }
  }

  if (totalRefs === 0) {
    // Outcome A: Hard Delete
    const deletedUser = users.splice(userIndex, 1)[0];
    await db.saveTable('users', users);
    if (stockistIndex !== -1) {
      stockists.splice(stockistIndex, 1);
      await db.saveTable('stockists', stockists);
    }
    if (stockistId) {
      let stockistVendors = await db.getTable('stockist_vendors') || [];
      const svBefore = stockistVendors.length;
      stockistVendors = stockistVendors.filter(sv => sv.stockist_id !== stockistId);
      if (stockistVendors.length !== svBefore) {
        await db.saveTable('stockist_vendors', stockistVendors);
      }
    }
    // Delete kyc document file
    try {
      const kycDir = path.join(__dirname, '..', '..', 'uploads', 'kyc');
      if (fs.existsSync(kycDir)) {
        const files = fs.readdirSync(kycDir);
        for (const f of files) {
          if (f.startsWith(`${userId}_`)) {
            try { fs.unlinkSync(path.join(kycDir, f)); } catch (_) {}
          }
        }
      }
      if (deletedUser.kyc_details?.document_photo_url) {
        const filename = path.basename(deletedUser.kyc_details.document_photo_url);
        const filePath = path.join(__dirname, '..', '..', 'uploads', 'kyc', filename);
        if (fs.existsSync(filePath)) {
          try { fs.unlinkSync(filePath); } catch (_) {}
        }
      }
    } catch (_) {}

    await appendAudit(req, 'DELETE_ACCOUNT', 'user', userId, deletedUser, { references: 0, by: req.user ? req.user.userId : 'admin-system' });
    return res.json({ success: true, action: 'DELETED', reference_count: 0, references_by_table });
  } else {
    // Outcome B: Release
    const previousStatus = user.kyc_status;
    user.kyc_status = 'RELEASED';
    user.released_at = new Date().toISOString();
    if (user.phone) {
      user.released_phone = user.phone;
      user.phone = null;
    }
    if (user.email) {
      user.released_email = user.email;
      user.email = null;
    }
    await db.saveTable('users', users);

    if (stockistIndex !== -1) {
      const stockistRow = stockists[stockistIndex];
      stockistRow.is_active = false;
      const stPhone = stockistRow.phone || stockistRow.contact_phone;
      if (stPhone) {
        stockistRow.released_phone = stPhone;
      }
      stockistRow.phone = null;
      stockistRow.contact_phone = null;
      await db.saveTable('stockists', stockists);
    }

    await appendAudit(req, 'RELEASE_ACCOUNT', 'user', userId, { previous_status: previousStatus }, { new_status: 'RELEASED', references_by_table, total_references: totalRefs, by: req.user ? req.user.userId : 'admin-system' });
    return res.json({ success: true, action: 'RELEASED', reference_count: totalRefs, references_by_table });
  }
});

app.get('/api/admin/blacklist', async (req, res) => {
  const users = await db.getTable('users');
  const blacklistRecords = (await db.getTable('user_blacklist')) || [];
  const partnerLeads = (await db.getTable('partner_leads')) || [];

  const rejectedOrBlacklistedUsers = users.filter(u => 
    u.kyc_status === 'BLACKLISTED' || u.kyc_status === 'REJECTED'
  );

  const userResults = rejectedOrBlacklistedUsers.map(u => {
    const record = blacklistRecords.find(b => b.user_id === u.id) || {};
    return {
      source: 'USER',
      id: u.id,
      user_id: u.id,
      name: u.name || 'Unnamed User',
      phone: u.phone || '',
      role: u.role || 'STOCKIST',
      type: u.role === 'PARTNER' ? 'Partner' : 'Stockist',
      kyc_status: u.kyc_status,
      reason: u.kyc_blacklist_reason || u.kyc_rejection_reason || record.reason || null,
      blacklisted_at: (u.kyc_status === 'BLACKLISTED') ? (record.blacklisted_at || u.kyc_rejected_at || u.created_at || null) : null,
      blacklisted_by: record.blacklisted_by_admin_id || null,
      repeat_rejection: u.repeat_rejection || false,
      blacklist_until: null
    };
  });

  const rejectedOrBlacklistedLeads = partnerLeads.filter(l => 
    l.status === 'REJECTED' || l.status === 'BLACKLISTED'
  );

  const leadResults = rejectedOrBlacklistedLeads.map(l => ({
    source: 'LEAD',
    id: l.id,
    user_id: l.id,
    name: l.name || l.contact_name || 'Partner Lead',
    phone: l.phone || '',
    role: 'PARTNER_LEAD',
    type: 'Partner Lead',
    kyc_status: l.status || 'REJECTED',
    reason: l.rejection_reason || l.reason || null,
    blacklisted_at: l.status === 'BLACKLISTED' ? (l.blacklisted_at || l.updated_at || l.created_at || null) : null,
    blacklisted_by: l.blacklisted_by || null,
    blacklist_until: null
  }));

  const result = [...userResults, ...leadResults];
  return res.json({ success: true, blacklist: result });
});

app.post('/api/admin/blacklist/:userId/restore', async (req, res) => {
  const { userId } = req.params;
  const users = await db.getTable('users');
  const user = users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const beforeStatus = user.kyc_status;
  
  user.kyc_status = 'PENDING';
  user.is_blacklisted = false;
  user.kyc_blacklist_until = null;
  user.kyc_blacklist_reason = null;
  user.kyc_rejection_reason = null;
  user.repeat_rejection = false;

  await db.saveTable('users', users);

  const blacklists = await db.getTable('user_blacklist');
  const filtered = blacklists.filter(b => b.user_id !== userId);
  await db.saveTable('user_blacklist', filtered);

  await appendAudit(req, 'RESTORE_TO_PENDING', 'user', userId, { kyc_status: beforeStatus }, { kyc_status: 'PENDING' });
  return res.json({ success: true, message: 'User restored to pending successfully.' });
});
}

module.exports = { registerAdminKycBlacklistRoutes };
