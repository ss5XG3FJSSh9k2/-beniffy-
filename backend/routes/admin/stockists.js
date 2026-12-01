const db = require('../../db');
const { generateId, sanitizeUser, latestBy } = require('../../lib/misc');
const {
  checkPhone, maskIdNumber
} = require('../../lib/validation');
const { appendAudit } = require('../../lib/audit');
const { setMainWholesaler, findStockistOwner, getCustomerVisibility } = require('../../services/stockists');
const {
  enrichOrder, _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');
const integrations = require('../../lib/integrations');

function registerAdminStockistRoutes(app) {
app.patch('/api/admin/stockists/:id', async (req, res) => {
  const { id } = req.params;
  const { action, reason, days } = req.body;
  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.id === id);
  if (!stockist) return res.status(404).json({ error: 'Stockist not found' });

  const users = await db.getTable('users');
  const user = stockist.user_id ? users.find(u => u.id === stockist.user_id) : null;

  if (action === 'DEACTIVATE') {
    stockist.is_active = false;
    await db.saveTable('stockists', stockists);
    if (user) { user.is_active = false; await db.saveTable('users', users); }
    await appendAudit(req, 'DEACTIVATE_STOCKIST', 'stockist', id, { is_active: true }, { is_active: false });
  } else if (action === 'REACTIVATE') {
    stockist.is_active = true;
    await db.saveTable('stockists', stockists);
    if (user) { user.is_active = true; await db.saveTable('users', users); }
    await appendAudit(req, 'REACTIVATE_STOCKIST', 'stockist', id, { is_active: false }, { is_active: true });
  } else if (action === 'BLACKLIST') {
    if (!reason || reason.trim().length < 5) return res.status(400).json({ error: 'Reason must be at least 5 characters' });
    stockist.is_active = false;
    await db.saveTable('stockists', stockists);
    if (user) {
      user.kyc_status = 'BLACKLISTED';
      user.kyc_blacklist_reason = reason || 'Fraud/Abuse flag from admin portal';
      await db.saveTable('users', users);

      const blacklist = await db.getTable('user_blacklist');
      blacklist.push({
        id: 'bl-' + generateId(),
        user_id: user.id,
        phone: user.phone,
        reason: user.kyc_blacklist_reason,
        blacklisted_at: new Date().toISOString(),
        blacklisted_by_admin_id: req.user ? req.user.id : 'admin-system'
      });
      await db.saveTable('user_blacklist', blacklist);
    }
    await appendAudit(req, 'BLACKLIST_STOCKIST', 'stockist', id, null, { action, reason });
  }

  if (req.body.linked_account_id !== undefined) {
    if (integrations.getPaymentsMode() === 'live' && (!req.body.linked_account_id || !req.body.linked_account_id.trim())) {
      return res.status(400).json({ error: 'Linked account ID (Razorpay Route) is required in live payments mode' });
    }
    stockist.linked_account_id = req.body.linked_account_id ? req.body.linked_account_id.trim() : null;
    await db.saveTable('stockists', stockists);
  }

  return res.json({ success: true, stockist, user, is_active: stockist.is_active });
});

app.get('/api/admin/stockists/:id/cod-commission', async (req, res) => {
  const { id } = req.params;
  const orders = await db.getTable('orders');
  const codComms = await db.getTable('stockist_cod_commissions');

  // Filter DELIVERED COD orders for this stockist
  const stockistCodOrders = orders.filter(o => o.stockist_id === id && o.status === 'DELIVERED' && o.payment_method === 'COD');

  // Group by date
  const dateMap = {};
  stockistCodOrders.forEach(o => {
    const d = o.delivered_at ? new Date(o.delivered_at).toISOString().split('T')[0] : (o.created_at ? new Date(o.created_at).toISOString().split('T')[0] : '2026-09-07');
    if (!dateMap[d]) dateMap[d] = { count: 0, revenue: 0, commission: 0 };
    dateMap[d].count += 1;
    dateMap[d].revenue += parseFloat(o.subtotal || o.total_price || 0);
    dateMap[d].commission += parseFloat(o.platform_commission || (o.subtotal * 0.025) || 0);
  });

  const history = Object.keys(dateMap).map(d => {
    const existingRecord = codComms.find(c => c.stockist_id === id && c.date === d);
    return {
      date: d,
      cod_orders_count: dateMap[d].count,
      cod_revenue_total: dateMap[d].revenue,
      commission_amount: existingRecord ? existingRecord.commission_amount : dateMap[d].commission,
      is_paid: existingRecord ? existingRecord.is_paid === true : false,
      paid_at: existingRecord ? existingRecord.paid_at : null,
      paid_by_admin: existingRecord ? existingRecord.paid_by_admin : null
    };
  }).sort((a, b) => b.date.localeCompare(a.date));

  const totalOutstanding = history.filter(h => !h.is_paid).reduce((sum, h) => sum + h.commission_amount, 0);

  return res.json({ success: true, stockist_id: id, total_outstanding: totalOutstanding, history, commissions: history });
});

app.post(['/api/admin/stockist/:id/cod-commission/mark-paid', '/api/admin/stockists/:id/cod-commission/mark-paid'], async (req, res) => {
  const { id } = req.params;
  const { date } = req.body;
  const codComms = await db.getTable('stockist_cod_commissions');
  let comm = codComms.find(c => c.stockist_id === id && c.date === date);

  if (!comm) {
    const orders = await db.getTable('orders');
    const dayOrders = orders.filter(o => o.stockist_id === id && o.status === 'DELIVERED' && o.payment_method === 'COD');
    const totalRev = dayOrders.reduce((sum, o) => sum + parseFloat(o.subtotal || o.total_price || 0), 0);
    const commAmt = dayOrders.reduce((sum, o) => sum + parseFloat(o.platform_commission || (o.subtotal * 0.025) || 0), 0);

    comm = {
      id: 'cod-comm-' + generateId(),
      stockist_id: id,
      date: date || new Date().toISOString().split('T')[0],
      cod_orders_count: dayOrders.length,
      cod_revenue_total: totalRev,
      commission_rate: 0.025,
      commission_amount: commAmt,
      is_paid: true,
      paid_at: new Date().toISOString(),
      paid_by_admin: req.user ? req.user.id : 'admin'
    };
    codComms.push(comm);
  } else {
    comm.is_paid = true;
    comm.paid_at = new Date().toISOString();
    comm.paid_by_admin = req.user ? req.user.id : 'admin';
  }

  await db.saveTable('stockist_cod_commissions', codComms);
  await appendAudit(req, 'COD_COMMISSION_PAID', 'stockist', id, { is_paid: false }, { is_paid: true, date, amount: comm.commission_amount });
  return res.json({ success: true, commission: comm });
});

app.get('/api/admin/commission-rates', async (req, res) => res.json(await db.getTable('commission_rates')));

app.post('/api/admin/commission-rates', async (req, res) => {
  const { category, ratePercent, regionId } = req.body;
  if (!category || ratePercent === undefined || !regionId) {
    return res.status(400).json({ error: 'Category, regionId and ratePercent are required' });
  }
  const rates = await db.getTable('commission_rates');
  const idx = rates.findIndex(r => r.region_id === regionId && r.category === category);
  if (idx > -1) { rates[idx].rate_percent = parseFloat(ratePercent); }
  else { rates.push({ id: 'cr-' + generateId(), tenant_id: 't1', region_id: regionId, category, rate_percent: parseFloat(ratePercent), created_at: new Date().toISOString() }); }
  await db.saveTable('commission_rates', rates);
  return res.json({ success: true, rates });
});

app.get('/api/admin/stockist-commission-rates', async (req, res) => res.json(await db.getTable('stockist_commission_rates')));

app.post('/api/admin/stockist-commission-rates', async (req, res) => {
  const { stockistId, ratePercent } = req.body;
  if (!stockistId || ratePercent === undefined) return res.status(400).json({ error: 'stockistId and ratePercent are required' });
  const rates = await db.getTable('stockist_commission_rates');
  const idx = rates.findIndex(r => r.stockist_id === stockistId);
  if (idx > -1) { rates[idx].rate_percent = parseFloat(ratePercent); }
  else { rates.push({ id: 'scr-' + generateId(), stockist_id: stockistId, rate_percent: parseFloat(ratePercent), created_at: new Date().toISOString() }); }
  await db.saveTable('stockist_commission_rates', rates);
  return res.json({ success: true, rates });
});

app.get('/api/admin/points-earn-config', async (req, res) => res.json(await db.getTable('points_earn_config')));

app.post('/api/admin/points-earn-config', async (req, res) => {
  const { regionId, stockistId, earnRatePercent } = req.body;
  if (earnRatePercent === undefined) return res.status(400).json({ error: 'earnRatePercent is required' });
  const configs = await db.getTable('points_earn_config');
  let idx = stockistId ? configs.findIndex(c => c.stockist_id === stockistId) : regionId ? configs.findIndex(c => c.region_id === regionId && !c.stockist_id) : -1;
  if (!stockistId && !regionId) return res.status(400).json({ error: 'Either regionId or stockistId is required' });
  const updatedConfig = { id: idx > -1 ? configs[idx].id : 'pec-' + generateId(), region_id: regionId || null, stockist_id: stockistId || null, earn_rate_percent: parseFloat(earnRatePercent), created_at: idx > -1 ? configs[idx].created_at : new Date().toISOString() };
  if (idx > -1) configs[idx] = updatedConfig; else configs.push(updatedConfig);
  await db.saveTable('points_earn_config', configs);
  return res.json({ success: true, configs });
});

app.post('/api/admin/stockist-vendors', async (req, res) => {
  const { stockistId, vendorId } = req.body;
  if (!stockistId || !vendorId) return res.status(400).json({ error: 'stockistId and vendorId are required' });
  const stockistVendors = await db.getTable('stockist_vendors');
  if (!stockistVendors.some(sv => sv.stockist_id === stockistId && sv.vendor_id === vendorId)) {
    stockistVendors.push({ id: 'sv-' + generateId(), stockist_id: stockistId, vendor_id: vendorId, approved_at: new Date().toISOString() });
    await db.saveTable('stockist_vendors', stockistVendors);
  }

  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.id === stockistId);
  if (stockist && !stockist.vendor_id) {
    await setMainWholesaler(stockistId, vendorId);
  }

  return res.json({ success: true, stockistVendors });
});

app.get('/api/admin/stockists', async (req, res) => {
  const includeInactive = req.query.include_inactive === 'true';
  const includePending = req.query.include_pending === 'true';
  const stockists = await db.getTable('stockists');
  const orders = await db.getTable('orders');
  const rates = await db.getTable('stockist_commission_rates');
  const users = await db.getTable('users');
  const products = await db.getTable('products');

  const ACTIVE_LIST_STATUSES = ['APPROVED'];
  const INACTIVE_LIST_STATUSES = ['DEACTIVATED'];

  let visibleStatuses = includeInactive
    ? [...ACTIVE_LIST_STATUSES, ...INACTIVE_LIST_STATUSES]
    : ACTIVE_LIST_STATUSES;
  if (includePending) {
    visibleStatuses = [...visibleStatuses, 'PENDING'];
  }

  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

  const result = [];
  for (const s of stockists) {
    const user = findStockistOwner(s, users);
    let kycStatus = user ? user.kyc_status : (s.is_active !== false ? 'APPROVED' : 'DEACTIVATED');
    if (s.is_active === false && kycStatus === 'APPROVED') {
      kycStatus = 'DEACTIVATED';
    }

    if (!visibleStatuses.includes(kycStatus)) {
      continue;
    }

    const stkOrders = orders.filter(o => o.stockist_id === s.id);
    const delivered30d = stkOrders.filter(o => o.status === 'DELIVERED' && new Date(o.created_at).getTime() >= thirtyDaysAgo);
    const gmv30d = delivered30d.reduce((sum, o) => sum + (parseFloat(o.total) || parseFloat(o.subtotal) || 0), 0);
    const pendingCount = stkOrders.filter(o => ['CONFIRMING', 'PENDING', 'ACCEPTED', 'PREPARING'].includes(o.status)).length;
    const latestRateObj = latestBy(rates.filter(r => r.stockist_id === s.id), 'created_at');
    const latestRate = latestRateObj ? latestRateObj.rate_percent : 10.0;
    const visibility = getCustomerVisibility(s, users, products);

    result.push({
      ...s,
      is_active: kycStatus === 'APPROVED',
      kyc_status: kycStatus,
      user_name: user ? user.name : s.name,
      user_phone: user ? user.phone : (s.phone || s.contact_phone || ''),
      gmv_30d: gmv30d,
      pending_orders_count: pendingCount,
      commission_rate: latestRate,
      customer_visible: visibility.visible,
      customer_visibility_reason: visibility.reason
    });
  }
  return res.json(result);
});

app.get('/api/admin/stockists/lookup-by-id', async (req, res) => {
  const { kyc_id } = req.query;
  if (!kyc_id || kyc_id.length !== 12) return res.status(400).json({ error: 'Invalid KYC ID' });

  await appendAudit(req, 'SEARCH_KYC_ID', 'admin', 'lookup', { query: kyc_id }, {});

  const users = await db.getTable('users');
  const user = users.find(u => {
    if (!u.kyc_details) return false;
    let kyc;
    try { kyc = typeof u.kyc_details === 'string' ? JSON.parse(u.kyc_details) : u.kyc_details; } catch(e) { return false; }
    return kyc.id_number === kyc_id || u.kyc_id_number === kyc_id;
  });

  if (!user) return res.status(404).json({ error: 'Not found' });

  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.user_id === user.id || s.phone === user.phone || s.contact_phone === user.phone);
  
  if (!stockist) return res.status(404).json({ error: 'Not found' });

  const orders = await db.getTable('orders');
  const rates = await db.getTable('stockist_commission_rates');
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

  const stkOrders = orders.filter(o => o.stockist_id === stockist.id);
  const delivered30d = stkOrders.filter(o => o.status === 'DELIVERED' && new Date(o.created_at).getTime() >= thirtyDaysAgo);
  const gmv30d = delivered30d.reduce((sum, o) => sum + (parseFloat(o.total) || parseFloat(o.subtotal) || 0), 0);
  const pendingCount = stkOrders.filter(o => ['CONFIRMING', 'PENDING', 'ACCEPTED', 'PREPARING'].includes(o.status)).length;
  const latestRateObj = latestBy(rates.filter(r => r.stockist_id === stockist.id), 'created_at');
  const latestRate = latestRateObj ? latestRateObj.rate_percent : 10.0;
  
  let kycStatus = user.kyc_status || (stockist.is_active !== false ? 'APPROVED' : 'DEACTIVATED');
  if (stockist.is_active === false && kycStatus === 'APPROVED') {
    kycStatus = 'DEACTIVATED';
  }

  return res.json({
    ...stockist,
    is_active: kycStatus === 'APPROVED',
    kyc_status: kycStatus,
    user_name: user.name,
    user_phone: user.phone,
    gmv_30d: gmv30d,
    pending_orders_count: pendingCount,
    commission_rate: latestRate
  });
});

app.get('/api/admin/stockists/:id', async (req, res) => {
  const { id } = req.params;
  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.id === id);
  if (!stockist) return res.status(404).json({ error: 'Stockist not found' });

  const users = await db.getTable('users');
  const user = users.find(u => u.id === stockist.user_id || (u.phone && (u.phone === stockist.phone || u.phone === stockist.contact_phone)));
  let kycStatus = user ? user.kyc_status : (stockist.is_active !== false ? 'APPROVED' : 'DEACTIVATED');
  if (stockist.is_active === false && kycStatus === 'APPROVED') {
    kycStatus = 'DEACTIVATED';
  }

  const rawOrders2 = (await db.getTable('orders')).filter(o => o.stockist_id === id);
  const orders = await Promise.all(rawOrders2.map(o => enrichOrder(o, req)));
  const rates = (await db.getTable('stockist_commission_rates')).filter(r => r.stockist_id === id);
  const latestRateObj = latestBy(rates, 'created_at');
  const latestRate = latestRateObj ? latestRateObj.rate_percent : 10.0;

  const deliveredOrders = orders.filter(o => o.status === 'DELIVERED');
  const totalCommissionEarned = deliveredOrders.reduce((sum, o) => sum + ((parseFloat(o.subtotal) || 0) * (latestRate / 100)), 0);

  const inventory = (await db.getTable('stockist_inventory')).filter(si => si.stockist_id === id);

  return res.json({
    ...stockist,
    is_active: kycStatus === 'APPROVED',
    kyc_status: kycStatus,
    user_name: user ? user.name : stockist.name,
    user_phone: user ? user.phone : (stockist.phone || stockist.contact_phone || ''),
    stockist: { ...stockist, is_active: kycStatus === 'APPROVED', kyc_status: kycStatus, commission_rate: latestRate },
    user: user ? {
      ...user,
      name: user.name,
      phone: user.phone,
      kyc_status: kycStatus,
      kyc_details: user.kyc_details,
      address: user.address,
      is_active: kycStatus === 'APPROVED'
    } : null,
    orders,
    total_commission_earned: totalCommissionEarned,
    inventory
  });
});

app.post('/api/admin/stockists', async (req, res) => {
  let { name, region_id, vendor_id, phone, delivery_radius_km, opening_time, closing_time, prep_eta_minutes, commission_rate, linked_account_id } = req.body;
  if (!name || !region_id || !phone) {
    return res.status(400).json({ error: 'Name, region_id, and phone are required', message: 'Choose a region.' });
  }
  const regions = await db.getTable('regions');
  if (!regions.some(r => r.id === region_id)) {
    return res.status(400).json({ error: 'Choose a region.', message: 'Region does not exist.' });
  }
  const validPhone = checkPhone(phone, res);
  if (!validPhone) return;
  phone = validPhone;

  if (integrations.getPaymentsMode() === 'live' && (!linked_account_id || !linked_account_id.trim())) {
    return res.status(400).json({ error: 'Linked account ID (Razorpay Route) is required in live payments mode' });
  }

  const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (opening_time && (opening_time === '24:00' || !timeRegex.test(opening_time))) {
    return res.status(400).json({ error: 'Opening time must be between 00:00 and 23:59' });
  }
  if (closing_time && (closing_time === '24:00' || !timeRegex.test(closing_time))) {
    return res.status(400).json({ error: 'Closing time must be between 00:00 and 23:59' });
  }

  const stockists = await db.getTable('stockists');
  const users = await db.getTable('users');
  const cleanPhone = phone.trim();
  const clash = stockists.find(s => s.phone === cleanPhone || s.contact_phone === cleanPhone);
  const userClash = users.find(u => u.kyc_status !== 'RELEASED' && u.phone === cleanPhone && u.role === 'STOCKIST');
  if (clash || userClash) return res.status(409).json({ error: 'Stockist already exists for this phone' });

  if (!vendor_id) {
    return res.status(400).json({ error: 'Wholesaler is required' });
  }
  const vendors = await db.getTable('vendors');
  const vendor = vendors.find(v => v.id === vendor_id);
  if (!vendor) {
    return res.status(400).json({ error: 'Selected wholesaler does not exist' });
  }
  if (vendor.region_id !== region_id) {
    return res.status(400).json({ error: 'Selected wholesaler is in a different region' });
  }

  const newUserId = 'u-stk-' + generateId();
  const newUser = {
    id: newUserId,
    tenant_id: 't1',
    region_id,
    phone: cleanPhone,
    name: name.trim(),
    role: 'STOCKIST',
    kyc_status: 'APPROVED',
    no_show_count: 0,
    is_active: true,
    created_at: new Date().toISOString()
  };
  users.push(newUser);
  await db.saveTable('users', users);
  
  const newStockistId = 's-' + generateId();
  const newStockist = {
    id: newStockistId,
    tenant_id: 't1',
    region_id,
    user_id: newUserId,
    name: name.trim(),
    phone: cleanPhone,
    contact_phone: cleanPhone,
    contact_name: name.trim(),
    vendor_id,
    delivery_radius_km: parseFloat(delivery_radius_km) || 3.0,
    min_order_value: 0,
    is_active: true,
    opening_time: opening_time || '08:00',
    closing_time: closing_time || '20:00',
    prep_eta_minutes: parseInt(prep_eta_minutes) || 15,
    linked_account_id: linked_account_id ? linked_account_id.trim() : null,
    created_at: new Date().toISOString()
  };
  stockists.push(newStockist);
  await db.saveTable('stockists', stockists);
  
  const rateVal = parseFloat(commission_rate) || 10.0;
  const rates = await db.getTable('stockist_commission_rates');
  rates.push({ id: 'scr-' + generateId(), stockist_id: newStockistId, rate_percent: rateVal, created_at: new Date().toISOString() });
  await db.saveTable('stockist_commission_rates', rates);
  
  await setMainWholesaler(newStockistId, vendor_id);
  
  await appendAudit(req, 'CREATE_STOCKIST', 'stockist', newStockistId, null, newStockist);
  return res.json({ success: true, stockist: newStockist, user: sanitizeUser(newUser) });
});

app.post('/api/admin/stockists/:id', async (req, res) => {
  const { id } = req.params;
  const { name, address, opening_time, closing_time, prep_eta_minutes, delivery_radius_km, region_id, vendor_id, min_order_value, kyc_id_type, kyc_id_number, user_name, user_phone, linked_account_id } = req.body;
  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.id === id);
  if (!stockist) return res.status(404).json({ error: 'Stockist not found' });

  if (integrations.getPaymentsMode() === 'live' && linked_account_id !== undefined && (!linked_account_id || !linked_account_id.trim())) {
    return res.status(400).json({ error: 'Linked account ID (Razorpay Route) is required in live payments mode' });
  }

  const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (opening_time && (opening_time === '24:00' || !timeRegex.test(opening_time))) {
    return res.status(400).json({ error: 'Opening time must be between 00:00 and 23:59' });
  }
  if (closing_time && (closing_time === '24:00' || !timeRegex.test(closing_time))) {
    return res.status(400).json({ error: 'Closing time must be between 00:00 and 23:59' });
  }

  if (region_id) {
    const regions = await db.getTable('regions');
    if (!regions.find(r => r.id === region_id)) return res.status(400).json({ error: 'Invalid region_id' });
  }
  if (vendor_id) {
    const vendors = await db.getTable('vendors');
    const vendor = vendors.find(v => v.id === vendor_id);
    if (!vendor) return res.status(400).json({ error: 'Invalid vendor_id' });
    if (region_id && vendor.region_id !== region_id) return res.status(400).json({ error: 'Vendor does not belong to the selected region' });
  }

  const beforeStockist = { name: stockist.name, opening_time: stockist.opening_time, closing_time: stockist.closing_time, prep_eta_minutes: stockist.prep_eta_minutes, delivery_radius_km: stockist.delivery_radius_km, region_id: stockist.region_id, vendor_id: stockist.vendor_id, min_order_value: stockist.min_order_value, linked_account_id: stockist.linked_account_id };
  
  let updatedProductsCount = 0;
  const regionChanged = region_id !== undefined && region_id !== beforeStockist.region_id;
  const beforeVendorId = stockist.vendor_id;
  const vendorChanged = vendor_id !== undefined && vendor_id !== beforeVendorId;

  if (name) stockist.name = name.trim();
  if (opening_time) stockist.opening_time = opening_time;
  if (closing_time) stockist.closing_time = closing_time;
  if (prep_eta_minutes !== undefined) stockist.prep_eta_minutes = parseInt(prep_eta_minutes);
  if (delivery_radius_km !== undefined) stockist.delivery_radius_km = parseFloat(delivery_radius_km);
  if (region_id !== undefined) stockist.region_id = region_id;
  if (vendor_id !== undefined) stockist.vendor_id = vendor_id;
  if (min_order_value !== undefined) stockist.min_order_value = parseFloat(min_order_value);
  if (linked_account_id !== undefined) stockist.linked_account_id = linked_account_id ? linked_account_id.trim() : null;
  await db.saveTable('stockists', stockists);

  if (vendorChanged) {
    const keepOld = req.body.keep_old_vendor === true || req.body.keepOldVendor === true;
    await setMainWholesaler(id, vendor_id);

    if (beforeVendorId && beforeVendorId !== vendor_id) {
      if (keepOld) {
        await appendAudit(req, 'KEEP_EXTRA_SUPPLIER', 'stockist_vendors', id, { vendor_id: beforeVendorId }, { vendor_id: beforeVendorId }, 'Kept old wholesaler as extra supplier');
      } else {
        const stockistVendors = await db.getTable('stockist_vendors');
        const filtered = stockistVendors.filter(sv => !(sv.stockist_id === id && sv.vendor_id === beforeVendorId));
        if (filtered.length !== stockistVendors.length) {
          await db.saveTable('stockist_vendors', filtered);
          await appendAudit(req, 'REMOVE_STOCKIST_VENDOR', 'stockist_vendors', id, { vendor_id: beforeVendorId }, null, 'Removed old wholesaler link on main wholesaler change');
        }
      }
      await appendAudit(req, 'CHANGE_MAIN_WHOLESALER', 'stockist', id, { vendor_id: beforeVendorId }, { vendor_id }, 'Changed main wholesaler');
    }
  } else if (vendor_id) {
    await setMainWholesaler(id, vendor_id);
  }
  
  if (regionChanged) {
    const products = await db.getTable('products');
    let productsModified = false;
    for (const p of products) {
      if (p.stockist_id === id) {
        p.region_id = region_id;
        updatedProductsCount++;
        productsModified = true;
      }
    }
    if (productsModified) {
      await db.saveTable('products', products);
    }
  }

  const users = await db.getTable('users');
  const user = users.find(u => u.id === stockist.user_id);
  
  if (user) { 
    let userUpdated = false;
    let kycChanged = false;
    const beforeUser = { address: user.address, name: user.name, phone: user.phone, kyc_id_type: user.kyc_id_type, kyc_id_number: user.kyc_id_number, kyc_details: user.kyc_details };
    
    if (address) { user.address = address.trim(); userUpdated = true; }
    
    let kyc = user.kyc_details;
    if (typeof kyc === 'string') { try { kyc = JSON.parse(kyc) } catch(e){ kyc = {} } }
    kyc = kyc || {};

    const oldIdType = kyc.id_type || user.kyc_id_type;
    const oldIdNumber = kyc.id_number || user.kyc_id_number;

    if (kyc_id_type && kyc_id_type !== oldIdType) { kyc.id_type = kyc_id_type; user.kyc_id_type = kyc_id_type; kycChanged = true; }
    if (kyc_id_number && kyc_id_number !== oldIdNumber) {
      const effectiveType = String(kyc_id_type || oldIdType || '').toUpperCase();
      let cleanId = String(kyc_id_number || '').trim();
      if (effectiveType.includes('AADHAAR') || effectiveType.includes('AADHAR')) {
        const digits = cleanId.replace(/\D/g, '');
        if (digits.length !== 12) return res.status(400).json({ error: 'Aadhaar must be 12 digits' });
      } else if (effectiveType.includes('PAN')) {
        cleanId = cleanId.toUpperCase();
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanId)) return res.status(400).json({ error: 'Enter a valid 10-character PAN (e.g. ABCDE1234F)' });
      } else if (effectiveType.includes('VOTER')) {
        cleanId = cleanId.toUpperCase();
        if (!/^[A-Z0-9]{10}$/.test(cleanId)) return res.status(400).json({ error: 'Voter ID must be 10 letters and digits' });
      } else if (effectiveType.includes('DRIV')) {
        cleanId = cleanId.toUpperCase();
        if (!/^[A-Z0-9]{1,16}$/.test(cleanId)) return res.status(400).json({ error: 'Driving licence must be up to 16 letters and digits' });
      } else if (cleanId.length > 20) {
        return res.status(400).json({ error: 'Document ID must be up to 20 characters' });
      }
      kyc.id_number = cleanId; user.kyc_id_number = cleanId; kycChanged = true;
    }
    if (user_name && user_name !== user.name) { user.name = user_name.trim(); kycChanged = true; }
    if (user_phone && user_phone !== user.phone) {
      const validPhone = checkPhone(user_phone, res);
      if (!validPhone) return;
      const users = await db.getTable('users');
      const existing = users.find(u => u.phone === validPhone && u.id !== user.id);
      if (existing) {
        return res.status(400).json({ error: 'Phone already registered' });
      }
      user.phone = validPhone;
      kycChanged = true;
    }
    
    if (kycChanged) {
      user.kyc_status = 'PENDING';
      user.kyc_details = JSON.stringify(kyc);
      userUpdated = true;
      
      const auditBefore = { name: beforeUser.name, phone: beforeUser.phone, id_type: oldIdType, id_number: oldIdNumber ? maskIdNumber(oldIdNumber) : '' };
      const auditAfter = { name: user.name, phone: user.phone, id_type: kyc_id_type, id_number: kyc_id_number ? maskIdNumber(kyc_id_number) : '' };
      await appendAudit(req, 'EDIT_STOCKIST_KYC', 'user', user.id, auditBefore, auditAfter);
    }

    if (userUpdated) {
      await db.saveTable('users', users);
    }
  }
  
  const auditReason = regionChanged ? `Updated products count: ${updatedProductsCount}` : '';
  await appendAudit(req, 'EDIT_STOCKIST', 'stockist', id, beforeStockist, stockist, auditReason);
  return res.json({ success: true, stockist });
});

app.post('/api/admin/stockists/:id/commission-rate', async (req, res) => {
  const { id } = req.params;
  const { rate_percent, confirmationText } = req.body;
  const numRate = parseFloat(rate_percent);
  if (isNaN(numRate) || numRate < 0 || numRate > 100) {
    return res.status(400).json({ error: 'Valid commission rate percent required (0-100)' });
  }
  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.id === id);
  if (!stockist) return res.status(404).json({ error: 'Stockist not found' });
  
  const rates = await db.getTable('stockist_commission_rates');
  const latestRateObj = latestBy(rates.filter(r => r.stockist_id === id), 'created_at');
  const currentRate = latestRateObj ? latestRateObj.rate_percent : 10.0;
  
  const orders = await db.getTable('orders');
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const delivered30d = orders.filter(o => o.stockist_id === id && o.status === 'DELIVERED' && new Date(o.created_at).getTime() >= thirtyDaysAgo);
  
  const gross_gmv = delivered30d.reduce((sum, o) => sum + (parseFloat(o.subtotal) || 0), 0);
  const currentEarnings = gross_gmv * (currentRate / 100);
  const newEarnings = gross_gmv * (numRate / 100);
  
  if (confirmationText !== 'CONFIRM') {
    return res.json({
      preview: true,
      orders_count: delivered30d.length,
      gross_gmv: gross_gmv,
      current_rate: currentRate,
      new_rate: numRate,
      current_earnings_30d: currentEarnings,
      new_earnings_30d: newEarnings,
      diff: newEarnings - currentEarnings
    });
  }
  
  rates.push({ id: 'scr-' + generateId(), stockist_id: id, rate_percent: numRate, created_at: new Date().toISOString() });
  await db.saveTable('stockist_commission_rates', rates);
  
  await appendAudit(req, 'CHANGE_COMMISSION_RATE', 'stockist', id, { rate_percent: currentRate }, { rate_percent: numRate });
  return res.json({
    success: true,
    current_rate: currentRate,
    new_rate: numRate,
    current_earnings_30d: currentEarnings,
    new_earnings_30d: newEarnings
  });
});

app.post('/api/admin/stockists/:id/region', async (req, res) => {
  const { id } = req.params;
  const { region_id } = req.body;
  if (!region_id) return res.status(400).json({ error: 'region_id is required' });
  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.id === id);
  if (!stockist) return res.status(404).json({ error: 'Stockist not found' });
  
  const orders = (await db.getTable('orders')).filter(o => o.stockist_id === id);
  const activeBindingsCount = new Set(orders.map(o => o.customer_id)).size;
  
  const oldRegion = stockist.region_id;
  stockist.region_id = region_id;
  await db.saveTable('stockists', stockists);
  
  const users = await db.getTable('users');
  const user = users.find(u => u.id === stockist.user_id);
  if (user) { user.region_id = region_id; await db.saveTable('users', users); }
  
  const products = await db.getTable('products');
  let updatedProductsCount = 0;
  let productsModified = false;
  for (const p of products) {
    if (p.stockist_id === id) {
      p.region_id = region_id;
      updatedProductsCount++;
      productsModified = true;
    }
  }
  if (productsModified) {
    await db.saveTable('products', products);
  }

  await appendAudit(req, 'CHANGE_STOCKIST_REGION', 'stockist', id, { region_id: oldRegion }, { region_id }, `Bound active customers count: ${activeBindingsCount}; Updated products count: ${updatedProductsCount}`);
  return res.json({ success: true, active_customer_bindings_count: activeBindingsCount, updated_products_count: updatedProductsCount, stockist });
});

app.post('/api/admin/stockists/:id/deactivate', async (req, res) => {
  const { id } = req.params;
  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.id === id);
  if (!stockist) return res.status(404).json({ error: 'Stockist not found' });
  stockist.is_active = false;
  await db.saveTable('stockists', stockists);
  await appendAudit(req, 'DEACTIVATE_STOCKIST', 'stockist', id, { is_active: true }, { is_active: false });
  return res.json({ success: true, stockist });
});

app.post('/api/admin/stockists/:id/reactivate', async (req, res) => {
  const { id } = req.params;
  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.id === id);
  if (!stockist) return res.status(404).json({ error: 'Stockist not found' });
  stockist.is_active = true;
  await db.saveTable('stockists', stockists);
  await appendAudit(req, 'REACTIVATE_STOCKIST', 'stockist', id, { is_active: false }, { is_active: true });
  return res.json({ success: true, stockist });
});

app.delete('/api/admin/stockists/:id', async (req, res) => {
  const { id } = req.params;
  const orders = await db.getTable('orders');
  const hasOrders = orders.some(o => o.stockist_id === id);
  if (hasOrders) {
    return res.status(400).json({ error: 'Cannot delete: stockist has order history. Deactivate instead.' });
  }
  const stockists = await db.getTable('stockists');
  const idx = stockists.findIndex(s => s.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Stockist not found' });
  const oldStockist = stockists[idx];
  stockists.splice(idx, 1);
  await db.saveTable('stockists', stockists);
  
  if (oldStockist.user_id) {
    const users = await db.getTable('users');
    const uIdx = users.findIndex(u => u.id === oldStockist.user_id);
    if (uIdx !== -1) { users.splice(uIdx, 1); await db.saveTable('users', users); }
  }
  
  await appendAudit(req, 'DELETE_STOCKIST', 'stockist', id, oldStockist, null);
  return res.json({ success: true, message: 'Stockist deleted successfully' });
});
}

module.exports = { registerAdminStockistRoutes };
