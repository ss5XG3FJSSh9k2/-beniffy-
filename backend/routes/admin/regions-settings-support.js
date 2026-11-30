const db = require('../../db');
const cfg = require('../../config');
const { requireAuth } = require('../../lib/authz');
const { generateId } = require('../../lib/misc');
const {
  validateSupportPhone, validateSupportWhatsapp, validateSupportEmail
} = require('../../lib/validation');
const { appendAudit } = require('../../lib/audit');
const {
  _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');

function registerAdminRegionsSettingsSupportRoutes(app) {
app.get('/api/admin/feedback', async (req, res) => {
  const feedback = await db.getTable('feedback_reports');
  const users = await db.getTable('users');
  const stockists = await db.getTable('stockists');

  const enriched = feedback.map(fb => {
    let reporterName = 'Unknown';
    let targetName = 'Unknown';

    if (fb.reporter_role === 'CUSTOMER') {
      const u = users.find(x => x.id === fb.reporter_id);
      reporterName = u ? u.name : 'Unknown Customer';
    } else {
      const s = stockists.find(x => x.id === fb.reporter_id || x.id === fb.reporter_stockist_id || x.user_id === fb.reporter_id);
      reporterName = s ? s.name : 'Unknown Shopkeeper';
    }

    if (fb.target_role === 'CUSTOMER') {
      const u = users.find(x => x.id === fb.target_id);
      targetName = u ? u.name : 'Unknown Customer';
    } else {
      const s = stockists.find(x => x.id === fb.target_id || x.user_id === fb.target_id);
      targetName = s ? s.name : 'Unknown Shopkeeper';
    }

    return { ...fb, reporter_name: reporterName, target_name: targetName };
  }).reverse();

  return res.json(enriched);
});

app.get('/api/admin/regions', async (req, res) => {
  const regions = await db.getTable('regions');
  const users = await db.getTable('users');
  const stockists = await db.getTable('stockists');
  const partnerRegions = await db.getTable('partner_regions');
  const products = await db.getTable('products');
  const vendors = await db.getTable('vendors');
  const partners = await db.getTable('partners');

  const result = regions.map(r => ({
    id: r.id,
    name: r.name,
    code: r.code,
    delivery_fee: r.delivery_fee,
    tenant_id: r.tenant_id || 't1',
    created_at: r.created_at || null,
    counts: {
      users: users.filter(u => u.region_id === r.id && u.role === 'CUSTOMER').length,
      stockists: stockists.filter(s => s.region_id === r.id && s.is_active !== false && users.find(u => u.id === s.user_id)?.kyc_status === 'APPROVED').length,
      partners: new Set(partnerRegions.filter(pr => pr.region_id === r.id && pr.is_active !== false).filter(pr => {
        const p = partners.find(pt => pt.id === pr.partner_id);
        return p && p.is_active !== false && p.onboarded_at;
      }).map(pr => pr.partner_id)).size,
      products: products.filter(p => p.region_id === r.id && !p.deleted_at).length,
      vendors: vendors.filter(v => v.region_id === r.id && v.is_active !== false).length
    },
    counts_total: {
      users: users.filter(u => u.region_id === r.id).length,
      stockists: stockists.filter(s => s.region_id === r.id).length,
      partners: partnerRegions.filter(pr => pr.region_id === r.id).length,
      products: products.filter(p => p.region_id === r.id).length,
      vendors: vendors.filter(v => v.region_id === r.id).length
    }
  }));

  res.json(result);
});

app.post('/api/admin/regions', async (req, res) => {
  const { name, code, delivery_fee } = req.body || {};
  const admin_id = req.user.userId; // the signed-in admin, never a value from the request

  if (!name || typeof name !== 'string' || !name.trim() || name.trim().length > 120) {
    return res.status(400).json({ error: 'Name is required and must be between 1 and 120 characters.' });
  }

  const cleanCode = code ? String(code).trim() : '';
  if (!cleanCode || cleanCode.length > 40 || !/^[a-z0-9-]+$/.test(cleanCode)) {
    return res.status(400).json({ error: 'Code is required and must contain only lowercase letters, numbers, and hyphens (max 40 chars).' });
  }

  let finalDeliveryFee = null;
  if (delivery_fee !== undefined && delivery_fee !== null && delivery_fee !== '') {
    const feeVal = parseFloat(delivery_fee);
    if (isNaN(feeVal) || !isFinite(feeVal) || feeVal < 0 || feeVal > cfg.DELIVERY_FEE_MAX_RUPEES) {
      return res.status(400).json({
        error: 'validation_failed',
        message: 'Invalid delivery fee',
        fields: { delivery_fee: `Must be a number between 0 and ${cfg.DELIVERY_FEE_MAX_RUPEES}` }
      });
    }
    finalDeliveryFee = Math.round(feeVal * 100) / 100;
  }

  const regions = await db.getTable('regions');
  if (regions.some(r => r.code === cleanCode)) {
    return res.status(409).json({ error: 'Region code already exists.' });
  }

  const newRegion = {
    id: 'r-' + generateId(),
    tenant_id: 't1',
    name: name.trim(),
    code: cleanCode,
    delivery_fee: finalDeliveryFee,
    created_at: new Date().toISOString()
  };

  regions.push(newRegion);
  await db.saveTable('regions', regions);

  const auditLogs = await db.getTable('admin_audit_log');
  auditLogs.push({
    id: 'aud-' + generateId(),
    action: 'REGION_CREATE',
    entity_type: 'region',
    entity_id: newRegion.id,
    user_id: admin_id || 'u-admin1',
    before: null,
    after: { id: newRegion.id, name: newRegion.name, code: newRegion.code, delivery_fee: newRegion.delivery_fee },
    created_at: new Date().toISOString()
  });
  await db.saveTable('admin_audit_log', auditLogs);

  return res.json(newRegion);
});

app.patch('/api/admin/regions/:id', async (req, res) => {
  const { id } = req.params;
  const { name, code, delivery_fee } = req.body || {};
  const admin_id = req.user.userId; // the signed-in admin, never a value from the request

  const regions = await db.getTable('regions');
  const region = regions.find(r => r.id === id);
  if (!region) {
    return res.status(404).json({ error: 'Region not found.' });
  }

  const beforeObj = { name: region.name, code: region.code, delivery_fee: region.delivery_fee };

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 120) {
      return res.status(400).json({ error: 'Name must be between 1 and 120 characters.' });
    }
    region.name = name.trim();
  }

  if (code !== undefined) {
    const cleanCode = String(code).trim();
    if (!cleanCode || cleanCode.length > 40 || !/^[a-z0-9-]+$/.test(cleanCode)) {
      return res.status(400).json({ error: 'Code must contain only lowercase letters, numbers, and hyphens (max 40 chars).' });
    }
    if (regions.some(r => r.id !== id && r.code === cleanCode)) {
      return res.status(409).json({ error: 'Region code already exists.' });
    }
    region.code = cleanCode;
  }

  if (delivery_fee !== undefined) {
    if (delivery_fee === null || delivery_fee === '') {
      region.delivery_fee = null;
    } else {
      const feeVal = parseFloat(delivery_fee);
      if (isNaN(feeVal) || !isFinite(feeVal) || feeVal < 0 || feeVal > cfg.DELIVERY_FEE_MAX_RUPEES) {
        return res.status(400).json({
          error: 'validation_failed',
          message: 'Invalid delivery fee',
          fields: { delivery_fee: `Must be a number between 0 and ${cfg.DELIVERY_FEE_MAX_RUPEES}` }
        });
      }
      region.delivery_fee = Math.round(feeVal * 100) / 100;
    }
  }

  await db.saveTable('regions', regions);

  const auditLogs = await db.getTable('admin_audit_log');
  auditLogs.push({
    id: 'aud-' + generateId(),
    action: 'REGION_UPDATE',
    entity_type: 'region',
    entity_id: region.id,
    user_id: admin_id || 'u-admin1',
    before: beforeObj,
    after: { name: region.name, code: region.code, delivery_fee: region.delivery_fee },
    created_at: new Date().toISOString()
  });
  await db.saveTable('admin_audit_log', auditLogs);

  return res.json(region);
});

app.delete('/api/admin/regions/:id', async (req, res) => {
  const { id } = req.params;

  const users = await db.getTable('users');
  const userCount = users.filter(u => u.region_id === id).length;
  if (userCount > 0) {
    return res.status(409).json({ error: `Cannot delete: ${userCount} users still assigned to this region.` });
  }

  const stockists = await db.getTable('stockists');
  const stockistCount = stockists.filter(s => s.region_id === id).length;
  if (stockistCount > 0) {
    return res.status(409).json({ error: `Cannot delete: ${stockistCount} stockists still assigned to this region.` });
  }

  const partnerRegions = await db.getTable('partner_regions');
  const partnerRegionCount = partnerRegions.filter(pr => pr.region_id === id).length;
  if (partnerRegionCount > 0) {
    return res.status(409).json({ error: `Cannot delete: ${partnerRegionCount} partners still assigned to this region.` });
  }

  const products = await db.getTable('products');
  const productCount = products.filter(p => p.region_id === id).length;
  if (productCount > 0) {
    return res.status(409).json({ error: `Cannot delete: ${productCount} products still assigned to this region.` });
  }

  const vendors = await db.getTable('vendors');
  const vendorCount = vendors.filter(v => v.region_id === id).length;
  if (vendorCount > 0) {
    return res.status(409).json({ error: `Cannot delete: ${vendorCount} vendors still assigned to this region.` });
  }

  const regions = await db.getTable('regions');
  const idx = regions.findIndex(r => r.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Region not found.' });
  }

  const [deleted] = regions.splice(idx, 1);
  await db.saveTable('regions', regions);

  const auditLogs = await db.getTable('admin_audit_log');
  auditLogs.push({
    id: 'aud-' + generateId(),
    action: 'REGION_DELETE',
    entity_type: 'region',
    entity_id: id,
    user_id: req.user.userId,
    before: { name: deleted.name, code: deleted.code },
    after: null,
    created_at: new Date().toISOString()
  });
  await db.saveTable('admin_audit_log', auditLogs);

  return res.json({ message: 'Region deleted successfully' });
});

app.get('/api/admin/partner-feedback', async (req, res) => {
  const { status, partner_id, category } = req.query;
  let feedbackList = await db.getTable('partner_feedback');
  const partners = await db.getTable('partners');
  const approvals = await db.getTable('redemption_approvals');

  if (status) feedbackList = feedbackList.filter(f => f.status === status);
  if (partner_id) feedbackList = feedbackList.filter(f => f.partner_id === partner_id);
  if (category) feedbackList = feedbackList.filter(f => f.category === category);

  const result = feedbackList
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .map(f => {
      const partner = partners.find(p => p.id === f.partner_id);
      const approval = f.linked_redemption_approval_id ? approvals.find(a => a.id === f.linked_redemption_approval_id) : null;
      return {
        ...f,
        partner_name: partner ? partner.display_name : '',
        linked_redemption: approval ? { id: approval.id, customer_name: approval.customer_name, package_name: approval.package_name, status: approval.status } : null
      };
    });

  return res.json(result);
});

app.post('/api/admin/partner-feedback/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, admin_notes } = req.body;
  const admin_id = req.user.userId; // the signed-in admin, never a value from the request

  const validStatuses = ['NEW', 'REVIEWING', 'RESOLVED', 'DISMISSED'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Valid status required (NEW, REVIEWING, RESOLVED, DISMISSED)' });
  }

  if (['RESOLVED', 'DISMISSED'].includes(status)) {
    if (!admin_notes || admin_notes.trim().length < 10) {
      return res.status(400).json({ error: 'admin_notes (at least 10 chars) are required for RESOLVED or DISMISSED status' });
    }
  }

  const feedbackList = await db.getTable('partner_feedback');
  const feedback = feedbackList.find(f => f.id === id);
  if (!feedback) return res.status(404).json({ error: 'Partner feedback not found' });

  const oldStatus = feedback.status;
  feedback.status = status;
  if (admin_notes) feedback.admin_notes = admin_notes.trim();
  if (['RESOLVED', 'DISMISSED'].includes(status)) {
    feedback.resolved_at = new Date().toISOString();
  }

  await db.saveTable('partner_feedback', feedbackList);
  await appendAudit(req, 'UPDATE_PARTNER_FEEDBACK', 'partner_feedback', id, { status: oldStatus }, { status, admin_notes: feedback.admin_notes });

  // Trigger in-app notification for partner
  const notifications = await db.getTable('partner_notifications');
  notifications.push({
    id: 'pnt-' + generateId(),
    partner_id: feedback.partner_id,
    kind: 'FEEDBACK_UPDATE',
    title: 'Feedback status updated',
    body: `Your feedback status changed to ${status}`,
    linked_id: feedback.id,
    is_read: false,
    created_at: new Date().toISOString()
  });
  await db.saveTable('partner_notifications', notifications);

  return res.json(feedback);
});

async function handleGetSupportSettings(req, res) {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  const list = await db.getTable('support_settings').catch(() => []) || [];
  const settings = list.find(s => s.id === 'default') || {};
  return res.json({
    support_phone: settings.support_phone || '',
    support_whatsapp: settings.support_whatsapp || '',
    support_email: settings.support_email || '',
    support_hours: settings.support_hours || '',
    updated_at: settings.updated_at || null,
    updated_by: settings.updated_by || null
  });
}

async function handleUpdateSupportSettings(req, res) {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const { support_phone, support_whatsapp, support_email, support_hours } = req.body || {};

  let normalizedPhone = null;
  if (support_phone && typeof support_phone === 'string' && support_phone.trim()) {
    const phoneVal = validateSupportPhone(support_phone);
    if (!phoneVal.valid) {
      return res.status(400).json({ error: 'invalid_phone', message: phoneVal.message });
    }
    normalizedPhone = support_phone.trim();
  }

  const waVal = validateSupportWhatsapp(support_whatsapp);
  if (!waVal.valid) {
    return res.status(400).json({ error: 'invalid_whatsapp', message: waVal.message });
  }

  const emailVal = validateSupportEmail(support_email);
  if (!emailVal.valid) {
    return res.status(400).json({ error: 'invalid_email', message: emailVal.message });
  }

  const hoursVal = (support_hours && typeof support_hours === 'string' && support_hours.trim()) 
    ? support_hours.trim().slice(0, 100) 
    : null;

  const list = await db.getTable('support_settings').catch(() => []) || [];
  const existing = list.find(s => s.id === 'default');

  const newRow = {
    id: 'default',
    support_phone: normalizedPhone,
    support_whatsapp: (support_whatsapp && typeof support_whatsapp === 'string' && support_whatsapp.trim()) ? support_whatsapp.trim() : null,
    support_email: emailVal.normalized,
    support_hours: hoursVal,
    updated_at: new Date().toISOString(),
    updated_by: req.user.id || req.user.userId || 'admin'
  };

  if (existing) {
    await db.updateRow('support_settings', 'default', newRow);
  } else {
    await db.insertRow('support_settings', newRow);
  }

  try {
    await db.insertRow('admin_audit_log', {
      id: 'audit-' + generateId(),
      action: 'UPDATE_SUPPORT_SETTINGS',
      admin_id: req.user.id || req.user.userId || 'admin',
      target_type: 'support_settings',
      target_id: 'default',
      details: {
        support_phone: newRow.support_phone,
        support_whatsapp: newRow.support_whatsapp,
        support_email: newRow.support_email,
        support_hours: newRow.support_hours
      },
      created_at: new Date().toISOString()
    });
  } catch (auditErr) {
    // ignore
  }

  return res.json({
    success: true,
    message: 'Support contact settings saved successfully.',
    settings: newRow
  });
}

app.get('/api/admin/support-settings', requireAuth, handleGetSupportSettings);

app.post('/api/admin/support-settings', requireAuth, handleUpdateSupportSettings);

app.put('/api/admin/support-settings', requireAuth, handleUpdateSupportSettings);
}

module.exports = { registerAdminRegionsSettingsSupportRoutes };
