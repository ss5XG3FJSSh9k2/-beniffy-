const db = require('../../db');
const cfg = require('../../config');
const { generateId, sanitizeUser } = require('../../lib/misc');
const {
  normalizePhone,
  checkPhone
} = require('../../lib/validation');
const { appendAudit } = require('../../lib/audit');
const {
  enrichOrder, _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');
const {
  phoneChangeMarkers, sendCurrentRateLimits, sendNewRateLimits,
  getPhoneChangeMarker, checkSendRateLimit
} = require('../../lib/rate-limits');

const { issueOtp, verifyOtp } = require('../../lib/otp');

function registerAdminCustomerRoutes(app) {
app.get('/api/admin/customer-noshows', async (req, res) => {
  const users = await db.getTable('users');
  const customers = users.filter(u => u.role === 'CUSTOMER' && (u.no_show_count || 0) > 0);
  return res.json(customers.map(u => ({ id: u.id, name: u.name, phone: u.phone, no_show_count: u.no_show_count || 0, prepaid_pickup_restricted: !!u.prepaid_pickup_restricted })));
});

app.post('/api/admin/reset-noshows/:userId', async (req, res) => {
  const { userId } = req.params;
  const users = await db.getTable('users');
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  users[idx].no_show_count = 0;
  users[idx].prepaid_pickup_restricted = false;
  await db.saveTable('users', users);
  return res.json({ success: true });
});

app.get('/api/admin/customers', async (req, res) => {
  const includeInactive = req.query.include_inactive === 'true';
  const users = (await db.getTable('users')).filter(u => u.role === 'CUSTOMER');
  const pointsLedger = await db.getTable('points_ledger');
  const orders = await db.getTable('orders');
  
  const filteredUsers = includeInactive ? users : users.filter(u => u.is_active !== false);
  const result = filteredUsers.map(u => {
    const custLedger = pointsLedger.filter(l => l.customer_id === u.id);
    const balance = custLedger.filter(l => l.type !== 'EARN_HELD').reduce((sum, l) => sum + (parseFloat(l.amount) || 0), 0);
    const custOrders = orders.filter(o => o.customer_id === u.id);
    return {
      id: u.id,
      name: u.name,
      phone: u.phone,
      email: u.email || '',
      region_id: u.region_id,
      is_active: u.is_active !== false,
      points_balance: balance,
      total_orders: custOrders.length,
      created_at: u.created_at,
      role: u.role,
      address: u.address || ''
    };
  });
  return res.json(result);
});

app.get('/api/admin/customers/:id', async (req, res) => {
  const { id } = req.params;
  const users = await db.getTable('users');
  const user = users.find(u => u.id === id && u.role === 'CUSTOMER');
  if (!user) return res.status(404).json({ error: 'Customer not found' });
  
  const pointsLedger = (await db.getTable('points_ledger')).filter(l => l.customer_id === id);
  const balance = pointsLedger.filter(l => l.type !== 'EARN_HELD').reduce((sum, l) => sum + (parseFloat(l.amount) || 0), 0);
  const rawOrders1 = (await db.getTable('orders')).filter(o => o.customer_id === id);
  const orders = await Promise.all(rawOrders1.map(o => enrichOrder(o, req)));
  const fraudReports = (await db.getTable('fraud_reports')).filter(f => f.reporter_customer_id === id);
  
  return res.json({
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    region_id: user.region_id,
    address: user.address,
    kyc_status: user.kyc_status,
    referral_code: user.referral_code,
    created_at: user.created_at,
    is_active: user.is_active !== false,
    points_balance: balance,
    customer: { ...sanitizeUser(user), is_active: user.is_active !== false, points_balance: balance },
    orders,
    ledger: pointsLedger.slice().reverse(),
    fraud_reports: fraudReports.slice().reverse()
  });
});

app.post('/api/admin/customers/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;
  const users = await db.getTable('users');
  const user = users.find(u => u.id === id && u.role === 'CUSTOMER');
  if (!user) return res.status(404).json({ error: 'Customer not found' });
  const before = { name: user.name, email: user.email || '' };
  if (name) user.name = name.trim();
  if (email !== undefined) user.email = email.trim();
  await db.saveTable('users', users);
  await appendAudit(req, 'EDIT_CUSTOMER', 'customer', id, before, { name: user.name, email: user.email });
  return res.json({ success: true, customer: sanitizeUser(user) });
});

app.post('/api/admin/customers/:id/phone-change/send-current', async (req, res) => {
  const { id } = req.params;
  const { via, phone } = req.body;
  
  const users = await db.getTable('users');
  const user = users.find(u => u.id === id && u.role === 'CUSTOMER');
  if (!user) return res.status(404).json({ error: 'Customer not found' });
  
  if (via === 'phone') {
    if (!phone) return res.status(400).json({ error: 'Does not match the registered number' });
    const cleanPhone = normalizePhone(phone);
    if (cleanPhone !== user.phone) return res.status(400).json({ error: 'Does not match the registered number' });
  } else if (via === 'email') {
    if (!user.email) return res.status(400).json({ error: 'No email on file' });
  } else {
    return res.status(400).json({ error: 'Invalid via method' });
  }

  if (checkSendRateLimit(sendCurrentRateLimits, id, res)) return;
  
  const marker = getPhoneChangeMarker(id);
  marker.currentMethod = via;

  const purposeKey = 'admin-phone-change-current:' + id;
  const currentCode = issueOtp(purposeKey);
  
  if (via === 'phone') {
    const sms = require('../../lib/sms');
    await sms.sendSms(user.phone, `Your Beniffy admin change code is ${currentCode}.`);
  } else if (via === 'email') {
    const emailHelper = require('../../lib/email');
    await emailHelper.sendEmail(user.email, 'Beniffy Admin Change Code', `Your code is ${currentCode}.`, `Your code is ${currentCode}.`);
  }
  
  return res.json({ success: true });
});

app.post('/api/admin/customers/:id/phone-change/verify-current', async (req, res) => {
  const { id } = req.params;
  const { otp } = req.body;
  if (!otp || !/^\d{6}$/.test(String(otp).trim())) return res.status(400).json({ error: 'Invalid OTP for current phone' });
  const vC = verifyOtp('admin-phone-change-current:' + id, otp);
  if (!vC.ok) return res.status(400).json({ error: 'Invalid OTP for current phone' });
  
  const marker = getPhoneChangeMarker(id);
  marker.currentVerified = true;
  marker.currentExpires = Date.now() + 600000;
  
  return res.json({ success: true });
});

app.post('/api/admin/customers/:id/phone-change/send-new', async (req, res) => {
  const { id } = req.params;
  const { newPhone } = req.body;
  
  const marker = getPhoneChangeMarker(id);
  if (!marker.currentVerified || Date.now() > marker.currentExpires) {
    return res.status(400).json({ error: 'Current step not verified' });
  }
  
  if (!newPhone || !newPhone.trim()) return res.status(400).json({ error: 'New phone is required' });
  const validPhone = checkPhone(newPhone, res);
  if (!validPhone) return;
  const cleanPhone = validPhone;

  const users = await db.getTable('users');
  const user = users.find(u => u.id === id && u.role === 'CUSTOMER');
  if (!user) return res.status(404).json({ error: 'Customer not found' });
  
  if (cleanPhone === user.phone) return res.status(400).json({ error: 'Phone already registered' });
  const exists = users.find(u => u.kyc_status !== 'RELEASED' && u.phone === cleanPhone);
  if (exists) return res.status(400).json({ error: 'Phone already registered' });
  
  if (checkSendRateLimit(sendNewRateLimits, id, res)) return;

  const purposeKey = 'admin-phone-change-new:' + id;
  const newCode = issueOtp(purposeKey);
  
  const sms = require('../../lib/sms');
  await sms.sendSms(cleanPhone, `Your Beniffy admin change code is ${newCode}.`);
  
  return res.json({ success: true });
});

app.post('/api/admin/customers/:id/phone-change/verify-new', async (req, res) => {
  const { id } = req.params;
  const { otp, newPhone } = req.body;
  
  if (!newPhone || !newPhone.trim()) return res.status(400).json({ error: 'New phone is required' });
  const validPhone = checkPhone(newPhone, res);
  if (!validPhone) return;
  const cleanPhone = validPhone;

  if (!otp || !/^\d{6}$/.test(String(otp).trim())) return res.status(400).json({ error: 'Invalid OTP' });
  const vN = verifyOtp('admin-phone-change-new:' + id, otp);
  if (!vN.ok) return res.status(400).json({ error: 'Invalid OTP' });
  
  const marker = getPhoneChangeMarker(id);
  marker.newVerified = true;
  marker.newPhone = cleanPhone;
  marker.newExpires = Date.now() + 600000;
  
  return res.json({ success: true });
});

app.post('/api/admin/customers/:id/phone-change', async (req, res) => {
  const { id } = req.params;
  const { newPhone } = req.body;
  
  const users = await db.getTable('users');
  const user = users.find(u => u.id === id && u.role === 'CUSTOMER');
  if (!user) return res.status(404).json({ error: 'Customer not found' });
  
  if (!newPhone || !newPhone.trim()) return res.status(400).json({ error: 'New phone is required' });
  const validPhone = checkPhone(newPhone, res);
  if (!validPhone) return;
  const cleanPhone = validPhone;

  const marker = getPhoneChangeMarker(id);
  if (!marker.currentVerified || Date.now() > marker.currentExpires) {
    return res.status(400).json({ error: 'Current step not verified' });
  }
  if (!marker.newVerified || Date.now() > marker.newExpires || marker.newPhone !== cleanPhone) {
    return res.status(400).json({ error: 'New step not verified for this number' });
  }

  if (cleanPhone === user.phone) return res.status(400).json({ error: 'Phone already registered' });
  const exists = users.find(u => u.kyc_status !== 'RELEASED' && u.phone === cleanPhone);
  if (exists) return res.status(400).json({ error: 'Phone already registered' });
  
  const oldPhone = user.phone;
  user.phone = cleanPhone;
  await db.saveTable('users', users);
  
  const auditDetails = { phone: user.phone, method: marker.currentMethod || 'unknown' };
  await appendAudit(req, 'CHANGE_PHONE', 'customer', id, { phone: oldPhone }, auditDetails);
  
  phoneChangeMarkers.delete(id);
  sendCurrentRateLimits.delete(id);
  sendNewRateLimits.delete(id);
  
  return res.json({ success: true, user: sanitizeUser(user) });
});

app.post('/api/admin/customers/:id/points-credit', async (req, res) => {
  const { id } = req.params;
  const { amount, reason } = req.body;
  const numAmount = Number(amount);
  if (!Number.isFinite(numAmount) || numAmount <= 0 || numAmount > cfg.MANUAL_CREDIT_MAX_POINTS) {
    return res.status(400).json({ error: 'validation_failed', message: 'Invalid amount', fields: { amount: `must be > 0 and <= ${cfg.MANUAL_CREDIT_MAX_POINTS}` } });
  }
  if (typeof reason !== 'string' || !reason.trim() || reason.trim().length < 5) {
    return res.status(400).json({ error: 'validation_failed', message: 'Invalid reason', fields: { reason: 'must be at least 5 characters' } });
  }
  const users = await db.getTable('users');
  const user = users.find(u => u.id === id && u.role === 'CUSTOMER');
  if (!user) return res.status(404).json({ error: 'Customer not found' });
  
  const ledger = await db.getTable('points_ledger');
  const entry = {
    id: 'l-' + generateId(),
    tenant_id: user.tenant_id || 't1',
    region_id: user.region_id || null,
    customer_id: id,
    amount: numAmount,
    type: 'MANUAL_CREDIT',
    source: 'ADMIN',
    admin_id: req.user.userId,
    reason: reason.trim(),
    order_id: null,
    description: `Manual admin credit: ${reason.trim()}`,
    created_at: new Date().toISOString()
  };
  await db.insertRow('points_ledger', entry);
  
  await appendAudit(req, 'MANUAL_POINTS_CREDIT', 'customer', id, null, { amount: numAmount, reason: reason.trim() }, reason.trim());
  
  const updatedLedger = ledger.filter(l => l.customer_id === id);
  const newBalance = updatedLedger.filter(l => l.type !== 'EARN_HELD').reduce((sum, l) => sum + (parseFloat(l.amount) || 0), 0);
  return res.json({ success: true, new_balance: newBalance, entry });
});

app.post('/api/admin/customers/:id/deactivate', async (req, res) => {
  const { id } = req.params;
  const users = await db.getTable('users');
  const user = users.find(u => u.id === id && u.role === 'CUSTOMER');
  if (!user) return res.status(404).json({ error: 'Customer not found' });
  user.is_active = false;
  await db.saveTable('users', users);
  await appendAudit(req, 'DEACTIVATE_CUSTOMER', 'customer', id, { is_active: true }, { is_active: false });
  return res.json({ success: true, user: sanitizeUser(user) });
});

app.post('/api/admin/customers/:id/reactivate', async (req, res) => {
  const { id } = req.params;
  const users = await db.getTable('users');
  const user = users.find(u => u.id === id && u.role === 'CUSTOMER');
  if (!user) return res.status(404).json({ error: 'Customer not found' });
  user.is_active = true;
  await db.saveTable('users', users);
  await appendAudit(req, 'REACTIVATE_CUSTOMER', 'customer', id, { is_active: false }, { is_active: true });
  return res.json({ success: true, user: sanitizeUser(user) });
});
}

module.exports = { registerAdminCustomerRoutes };
