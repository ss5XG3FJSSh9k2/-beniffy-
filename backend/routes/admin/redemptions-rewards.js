const db = require('../../db');
const cfg = require('../../config');
const { generateId } = require('../../lib/misc');
const {
  escapeHtml
} = require('../../lib/validation');
const { appendAudit } = require('../../lib/audit');
const {
  _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');
const emailHelper = require('../../lib/email');

function registerAdminRedemptionsRewardsRoutes(app) {
app.get('/api/admin/redemptions', async (req, res) => {
  const ledger = await db.getTable('points_ledger');
  const users = await db.getTable('users');
  const redemptions = ledger.filter(l => l.type === 'REDEEM').map(l => {
    const user = users.find(u => u.id === l.customer_id);
    return { ...l, customer_name: user ? user.name : 'Unknown Customer', customer_phone: user ? user.phone : '' };
  }).reverse();
  return res.json(redemptions);
});

app.post('/api/admin/complete-redemption', async (req, res) => {
  const { ledgerId } = req.body;
  if (!ledgerId) return res.status(400).json({ error: 'Ledger ID required' });
  const ledger = await db.getTable('points_ledger');
  const idx = ledger.findIndex(l => l.id === ledgerId);
  if (idx === -1) return res.status(404).json({ error: 'Ledger entry not found' });
  await db.query("UPDATE points_ledger SET billing_sync_status = $1 WHERE id = $2", ['SYNCED', ledgerId]);
  return res.json({ success: true, entry: ledger[idx] });
});

app.get('/api/admin/generic-rewards', async (req, res) => {
  const rewards = await db.getTable('generic_rewards');
  return res.json(rewards);
});

app.post('/api/admin/generic-rewards', async (req, res) => {
  const { name, description, point_cost, value_rupees, cooldown_type, cooldown_days, valid_until, min_order_value } = req.body;
  if (typeof name !== 'string' || !name.trim() || name.trim().length < 1 || name.trim().length > cfg.REWARD_NAME_MAX_LENGTH) {
    return res.status(400).json({ error: 'validation_failed', message: 'Invalid name', fields: { name: 'required and max length' } });
  }
  if (description && typeof description === 'string' && description.length > cfg.REWARD_DESCRIPTION_MAX_LENGTH) {
    return res.status(400).json({ error: 'validation_failed', message: 'Description too long', fields: { description: 'max length' } });
  }
  const ptCost = Number(point_cost);
  if (!Number.isFinite(ptCost) || !Number.isInteger(ptCost) || ptCost < 1 || ptCost > cfg.REWARD_POINT_COST_MAX || (typeof point_cost !== 'number' && !/^\d+$/.test(String(point_cost).trim()))) {
    return res.status(400).json({ error: 'validation_failed', message: 'Invalid point cost', fields: { point_cost: 'integer >= 1' } });
  }
  const valRs = Number(value_rupees);
  if (!Number.isFinite(valRs) || valRs < 0 || valRs > cfg.REWARD_VALUE_MAX_RUPEES) {
    return res.status(400).json({ error: 'validation_failed', message: 'Invalid value', fields: { value_rupees: 'number >= 0' } });
  }
  if (!['NONE', 'DAYS', 'ONCE'].includes(cooldown_type)) return res.status(400).json({ error: 'Invalid cooldown_type' });
  
  let finalCooldownDays = null;
  if (cooldown_type === 'DAYS') {
    finalCooldownDays = parseInt(cooldown_days, 10);
    if (isNaN(finalCooldownDays) || finalCooldownDays < 1 || finalCooldownDays > 3650) {
      return res.status(400).json({ error: 'Invalid cooldown_days' });
    }
  }

  let finalValidUntil = null;
  if (valid_until) {
    const datePart = valid_until.split('T')[0];
    const isoString = `${datePart}T23:59:59.999+05:30`;
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return res.status(400).json({ error: 'Invalid valid_until date' });
    if (d < new Date()) return res.status(400).json({ error: 'valid_until cannot be in the past on create' });
    finalValidUntil = isoString;
  }

  let finalMinOrderValue = null;
  if (min_order_value !== undefined && min_order_value !== null && min_order_value !== '') {
    finalMinOrderValue = parseFloat(min_order_value);
    if (isNaN(finalMinOrderValue) || finalMinOrderValue < 0) return res.status(400).json({ error: 'Invalid min_order_value' });
  }

  const rewards = await db.getTable('generic_rewards');
  const newReward = {
    id: 'gr-' + generateId(),
    name,
    description: description || null,
    point_cost: parseInt(point_cost, 10),
    value_rupees: parseFloat(value_rupees) || 0,
    is_active: true,
    cooldown_type,
    cooldown_days: finalCooldownDays,
    valid_until: finalValidUntil,
    min_order_value: finalMinOrderValue,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  rewards.push(newReward);
  await db.saveTable('generic_rewards', rewards);
  return res.json(newReward);
});

app.patch('/api/admin/generic-rewards/:id', async (req, res) => {
  const { id } = req.params;
  const { name, description, point_cost, value_rupees, is_active, cooldown_type, cooldown_days, valid_until, min_order_value } = req.body;
  const rewards = await db.getTable('generic_rewards');
  const reward = rewards.find(r => r.id === id);
  if (!reward) return res.status(404).json({ error: 'Not found' });

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim() || name.trim().length < 1 || name.trim().length > cfg.REWARD_NAME_MAX_LENGTH) return res.status(400).json({ error: 'validation_failed', message: 'Invalid name', fields: { name: 'required and max length' } });
    reward.name = name.trim();
  }
  if (description !== undefined) {
    if (description && typeof description === 'string' && description.length > cfg.REWARD_DESCRIPTION_MAX_LENGTH) return res.status(400).json({ error: 'validation_failed', message: 'Description too long', fields: { description: 'max length' } });
    reward.description = description;
  }
  if (point_cost !== undefined) {
    const ptCost = Number(point_cost);
    if (!Number.isFinite(ptCost) || !Number.isInteger(ptCost) || ptCost < 1 || ptCost > cfg.REWARD_POINT_COST_MAX || (typeof point_cost !== 'number' && !/^\d+$/.test(String(point_cost).trim()))) {
      return res.status(400).json({ error: 'validation_failed', message: 'Invalid point cost', fields: { point_cost: 'integer >= 1' } });
    }
    reward.point_cost = ptCost;
  }
  if (value_rupees !== undefined) {
    const valRs = Number(value_rupees);
    if (!Number.isFinite(valRs) || valRs < 0 || valRs > cfg.REWARD_VALUE_MAX_RUPEES) {
      return res.status(400).json({ error: 'validation_failed', message: 'Invalid value', fields: { value_rupees: 'number >= 0' } });
    }
    reward.value_rupees = valRs;
  }
  if (is_active !== undefined) {
    if (typeof is_active !== 'boolean') return res.status(400).json({ error: 'validation_failed', message: 'Invalid is_active', fields: { is_active: 'must be boolean' } });
    reward.is_active = is_active;
  }
  
  if (cooldown_type !== undefined) {
    if (!['NONE', 'DAYS', 'ONCE'].includes(cooldown_type)) return res.status(400).json({ error: 'Invalid cooldown_type' });
    reward.cooldown_type = cooldown_type;
    if (cooldown_type === 'DAYS') {
      const cd = parseInt(cooldown_days !== undefined ? cooldown_days : reward.cooldown_days, 10);
      if (isNaN(cd) || cd < 1 || cd > 3650) return res.status(400).json({ error: 'Invalid cooldown_days' });
      reward.cooldown_days = cd;
    } else {
      reward.cooldown_days = null;
    }
  } else if (cooldown_days !== undefined && reward.cooldown_type === 'DAYS') {
    const cd = parseInt(cooldown_days, 10);
    if (isNaN(cd) || cd < 1 || cd > 3650) return res.status(400).json({ error: 'Invalid cooldown_days' });
    reward.cooldown_days = cd;
  }

  if (valid_until !== undefined) {
    if (valid_until === null || valid_until === '') {
      reward.valid_until = null;
    } else {
      const datePart = valid_until.split('T')[0];
      const isoString = `${datePart}T23:59:59.999+05:30`;
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return res.status(400).json({ error: 'Invalid valid_until date' });
      reward.valid_until = isoString;
    }
  }

  if (min_order_value !== undefined) {
    if (min_order_value === null || min_order_value === '') {
      reward.min_order_value = null;
    } else {
      const parsed = parseFloat(min_order_value);
      if (isNaN(parsed) || parsed < 0) return res.status(400).json({ error: 'Invalid min_order_value' });
      reward.min_order_value = parsed;
    }
  }

  reward.updated_at = new Date().toISOString();

  await db.saveTable('generic_rewards', rewards);
  return res.json(reward);
});

app.get('/api/admin/redemption-approvals', async (req, res) => {
  const { status, partner_id, customer_user_id, date_from, date_to } = req.query;
  let approvals = await db.getTable('redemption_approvals');

  if (status) approvals = approvals.filter(a => a.status === status);
  if (partner_id) approvals = approvals.filter(a => a.partner_id === partner_id);
  if (customer_user_id) approvals = approvals.filter(a => a.customer_user_id === customer_user_id);
  if (date_from) approvals = approvals.filter(a => new Date(a.created_at) >= new Date(date_from));
  if (date_to) approvals = approvals.filter(a => new Date(a.created_at) <= new Date(date_to));

  const users = await db.getTable('users');
  const partners = await db.getTable('partners');
  const packages = await db.getTable('partner_packages');

  const result = approvals.map(a => {
    const cust = users.find(u => u.id === a.customer_user_id);
    const ptr = partners.find(p => p.id === a.partner_id);
    const pkg = packages.find(p => p.id === a.partner_package_id);
    return {
      ...a,
      customer_name: cust ? cust.name : 'Unknown Customer',
      customer_phone: cust ? cust.phone : '',
      partner_name: ptr ? ptr.display_name : 'Unknown Partner',
      package_name: pkg ? pkg.name : 'Unknown Package'
    };
  });

  return res.json(result);
});

app.get('/api/admin/redemption-approvals/:id', async (req, res) => {
  const { id } = req.params;
  const approvals = await db.getTable('redemption_approvals');
  const approval = approvals.find(a => a.id === id);
  if (!approval) return res.status(404).json({ error: 'Redemption approval not found' });

  const users = await db.getTable('users');
  const partners = await db.getTable('partners');
  const packages = await db.getTable('partner_packages');
  const ledger = await db.getTable('points_ledger');

  const customer = users.find(u => u.id === approval.customer_user_id) || null;
  const partner = partners.find(p => p.id === approval.partner_id) || null;
  const pkg = packages.find(p => p.id === approval.partner_package_id) || null;
  const ledgerRow = ledger.find(l => l.id === approval.ledger_id) || null;

  return res.json({
    ...approval,
    customer_name: customer ? customer.name : 'Unknown Customer',
    customer_phone: customer ? customer.phone : '',
    partner_name: partner ? partner.display_name : 'Unknown Partner',
    package_name: pkg ? pkg.name : 'Unknown Package',
    customer,
    partner,
    package: pkg,
    ledger_row: ledgerRow
  });
});

app.post('/api/admin/redemption-approvals/:id/approve', async (req, res) => {
  const { id } = req.params;
  const { notes } = req.body;
  if (!req.user || !req.user.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const admin_id = req.user.userId; // the signed-in admin, never a value from the request

  const approvals = await db.getTable('redemption_approvals');
  const approval = approvals.find(a => a.id === id);
  if (!approval) return res.status(404).json({ error: 'Redemption approval not found' });

  if (approval.status !== 'PENDING_ADMIN_APPROVAL') {
    return res.status(400).json({ error: 'invalid_transition' });
  }

  approval.status = approval.partner_id === 'GENERIC' ? 'FULFILLED' : 'APPROVED_AWAITING_PARTNER';
  approval.admin_id = admin_id;
  if (notes) approval.admin_notes = notes;
  approval.approved_at = new Date().toISOString();
  if (approval.partner_id === 'GENERIC') {
    approval.fulfilled_at = new Date().toISOString();
  }
  approval.updated_at = new Date().toISOString();

  await db.saveTable('redemption_approvals', approvals);
  await appendAudit(req, 'APPROVE_REDEMPTION', 'redemption_approval', id, { status: 'PENDING_ADMIN_APPROVAL' }, { status: approval.status }, notes);

  if (approval.partner_id === 'GENERIC') {
    return res.json({ success: true, message: 'Reward approved and automatically marked fulfilled', approval });
  }

  // Send email to partner (non-blocking)
  const partners = await db.getTable('partners');
  const targetPartner = partners.find(p => p.id === approval.partner_id);
  const users = await db.getTable('users');
  const cust = users.find(u => u.id === approval.customer_user_id);
  const custName = cust ? cust.name : (approval.customer_name || 'Customer');
  const custPhone = cust ? cust.phone : (approval.customer_phone || '');
  const pkgName = approval.package_name || 'Package';

  if (targetPartner && targetPartner.contact_email) {
    try {
      await emailHelper.sendEmail(
        targetPartner.contact_email,
        `New redemption ready for you: ${pkgName}`,
        `<p>Customer ${escapeHtml(custName)} (phone: ${escapeHtml(custPhone)}) has redeemed &quot;${escapeHtml(pkgName)}&quot;. Please verify and mark fulfilled in your partner app. Approval ID: ${escapeHtml(approval.id)}</p>`,
        `Customer ${custName} (phone: ${custPhone}) has redeemed "${pkgName}". Please verify and mark fulfilled in your partner app. Approval ID: ${approval.id}`
      );
    } catch (err) {
      console.warn('Partner notification email sync error:', err);
    }
  }

  // Add in-app notification for partner
  const notifications = await db.getTable('partner_notifications');
  notifications.push({
    id: 'pnt-' + generateId(),
    partner_id: approval.partner_id,
    kind: 'REDEMPTION_APPROVED',
    title: 'New redemption to fulfill',
    body: `Customer ${custName} (phone: ${custPhone}) has redeemed "${pkgName}". Please verify and mark fulfilled in your partner app. Approval ID: ${approval.id}`,
    linked_id: approval.id,
    is_read: false,
    created_at: new Date().toISOString()
  });
  await db.saveTable('partner_notifications', notifications);

  return res.json(approval);
});

app.post('/api/admin/redemption-approvals/:id/reject', async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  if (!req.user || !req.user.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const admin_id = req.user.userId; // the signed-in admin, never a value from the request

  if (!reason || reason.trim().length < 10) {
    return res.status(400).json({ error: 'Reason must be at least 10 characters long' });
  }

  const approvals = await db.getTable('redemption_approvals');
  const approval = approvals.find(a => a.id === id);
  if (!approval) return res.status(404).json({ error: 'Redemption approval not found' });

  if (approval.status !== 'PENDING_ADMIN_APPROVAL' && approval.status !== 'DISPUTED') {
    return res.status(400).json({ error: 'invalid_transition' });
  }

  const oldStatus = approval.status;
  approval.status = 'REJECTED';
  approval.admin_id = admin_id;
  approval.rejected_reason = reason.trim();
  approval.rejected_at = new Date().toISOString();
  approval.updated_at = new Date().toISOString();

  // Append NEW points_ledger credit row
  const ledger = await db.getTable('points_ledger');
  const users = await db.getTable('users');
  const cust = users.find(u => u.id === approval.customer_user_id);
  const refundLedgerId = 'l-' + generateId();
  await db.insertRow('points_ledger', {
      id: refundLedgerId,
      tenant_id: cust ? cust.tenant_id : 't1',
      region_id: cust ? cust.region_id : null,
      customer_id: approval.customer_user_id,
      amount: Math.abs(parseFloat(approval.points_deducted)),
      type: 'REDEEM_REFUND',
      order_id: null,
      description: `Refund for rejected redemption approval ${approval.id}`,
      created_at: new Date().toISOString()
    });

  approval.refund_ledger_id = refundLedgerId;
  await db.saveTable('redemption_approvals', approvals);

  await appendAudit(req, 'REJECT_REDEMPTION', 'redemption_approval', id, { status: oldStatus }, { status: approval.status, refund_ledger_id: refundLedgerId }, reason);

  return res.json(approval);
});

app.post('/api/admin/redemption-approvals/:id/resolve-dispute', async (req, res) => {
  const { id } = req.params;
  const { outcome, notes } = req.body;
  if (!req.user || !req.user.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const admin_id = req.user.userId; // the signed-in admin, never a value from the request

  if (!outcome || !['fulfill', 'reject'].includes(outcome)) {
    return res.status(400).json({ error: 'outcome must be fulfill or reject' });
  }

  const approvals = await db.getTable('redemption_approvals');
  const approval = approvals.find(a => a.id === id);
  if (!approval) return res.status(404).json({ error: 'Redemption approval not found' });

  if (approval.status !== 'DISPUTED') {
    return res.status(400).json({ error: 'invalid_transition' });
  }

  approval.admin_id = admin_id;
  if (notes) approval.admin_notes = notes;
  approval.updated_at = new Date().toISOString();

  // In-app notification for partner on dispute resolution
  const notifications = await db.getTable('partner_notifications');
  notifications.push({
    id: 'pnt-' + generateId(),
    partner_id: approval.partner_id,
    kind: 'DISPUTE_RESOLVED',
    title: 'Dispute resolved',
    body: `Redemption dispute resolved to ${outcome}`,
    linked_id: approval.id,
    is_read: false,
    created_at: new Date().toISOString()
  });
  await db.saveTable('partner_notifications', notifications);

  if (outcome === 'fulfill') {
    approval.status = 'FULFILLED';
    approval.fulfilled_at = new Date().toISOString();
    await db.saveTable('redemption_approvals', approvals);
    await appendAudit(req, 'RESOLVE_DISPUTE_FULFILL', 'redemption_approval', id, { status: 'DISPUTED' }, { status: 'FULFILLED' }, notes);
    return res.json(approval);
  } else {
    approval.status = 'REJECTED';
    approval.rejected_at = new Date().toISOString();

    // Append NEW points_ledger credit row
    const ledger = await db.getTable('points_ledger');
    const users = await db.getTable('users');
    const cust = users.find(u => u.id === approval.customer_user_id);
    const refundLedgerId = 'l-' + generateId();
    await db.insertRow('points_ledger', {
      id: refundLedgerId,
      tenant_id: cust ? cust.tenant_id : 't1',
      region_id: cust ? cust.region_id : 'r1',
      customer_id: approval.customer_user_id,
      amount: Math.abs(parseFloat(approval.points_deducted)),
      type: 'REDEEM_REFUND',
      order_id: null,
      description: `Refund for rejected redemption approval ${approval.id}`,
      created_at: new Date().toISOString()
    });

    approval.refund_ledger_id = refundLedgerId;
    await db.saveTable('redemption_approvals', approvals);
    await appendAudit(req, 'RESOLVE_DISPUTE_REJECT', 'redemption_approval', id, { status: 'DISPUTED' }, { status: 'REJECTED', refund_ledger_id: refundLedgerId }, notes);
    return res.json(approval);
  }
});
}

module.exports = { registerAdminRedemptionsRewardsRoutes };
