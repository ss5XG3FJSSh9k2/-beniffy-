const db = require('../../db');
const { generateId } = require('../../lib/misc');
const { appendAudit, createNotification } = require('../../lib/audit');
const {
  getCommissionConfig, calculatePartnerPayout,
  _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');
const sessionHelper = require('../../lib/session');

function registerAdminPayoutsCommissionRoutes(app) {
app.get('/api/admin/payouts', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');
  let decoded;
  try {
    decoded = sessionHelper.verifySession(token);
  } catch (e) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  if (!decoded || (!decoded.userId && !decoded.user_id)) return res.status(401).json({ error: 'Unauthorized' });
  const users = await db.getTable('users');
  const userId = decoded.userId || decoded.user_id;
  const user = users.find(u => u.id === userId);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });

  const splitPayouts = await db.getTable('split_payouts');
  const codCommLedger = await db.getTable('cod_commission_ledger');
  const stockistCodComm = await db.getTable('stockist_cod_commissions');
  const stockists = await db.getTable('stockists');
  const orders = await db.getTable('orders');
  const cancelledOrderIds = new Set(orders.filter(o => o.status === 'CANCELLED').map(o => o.id));
  
  const payouts = [];
  
  for (const sp of splitPayouts) {
    if (sp.is_cod) continue;
    const isCancelled = sp.status === 'CANCELLED' || (sp.order_id && cancelledOrderIds.has(sp.order_id));
    payouts.push({
      id: sp.id,
      source: 'split_payouts',
      direction: 'OUTGOING',
      order_id: sp.order_id,
      stockist_id: sp.stockist_id,
      stockist_name: stockists.find(s => s.id === sp.stockist_id)?.name || 'Unknown',
      amount: parseFloat(sp.stockist_amount),
      type: 'ORDER_SPLIT',
      status: isCancelled ? 'CANCELLED' : sp.status,
      is_paid: !!sp.is_paid,
      created_at: sp.created_at,
      paid_at: sp.paid_at,
      payment_reference: sp.payment_reference
    });
  }
  
  for (const cc of codCommLedger) {
    payouts.push({
      id: cc.id,
      source: 'cod_commission_ledger',
      direction: 'INCOMING',
      order_id: cc.order_id,
      stockist_id: cc.stockist_id,
      stockist_name: stockists.find(s => s.id === cc.stockist_id)?.name || 'Unknown',
      amount: parseFloat(cc.amount_owed),
      type: 'COD_COMMISSION',
      is_paid: !!cc.settled,
      settled_method: cc.settled_method || null,
      settled_via: cc.settled_via || null,
      created_at: cc.created_at,
      paid_at: cc.settled_at,
      payment_reference: cc.payment_reference
    });
  }
  
  for (const scc of stockistCodComm) {
    payouts.push({
      id: scc.id,
      source: 'stockist_cod_commissions',
      direction: 'INCOMING',
      order_id: null,
      stockist_id: scc.stockist_id,
      stockist_name: stockists.find(s => s.id === scc.stockist_id)?.name || 'Unknown',
      amount: parseFloat(scc.commission_amount),
      type: 'COD_COMMISSION_MONTHLY',
      is_paid: !!scc.is_paid,
      created_at: scc.date,
      paid_at: scc.paid_at,
      payment_reference: scc.payment_reference
    });
  }
  
  return res.json(payouts);
});

app.get('/api/admin/partner-payouts', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');
  let decoded;
  try { decoded = sessionHelper.verifySession(token); } catch (e) { return res.status(401).json({ error: 'Unauthorized' }); }
  if (!decoded || (!decoded.userId && !decoded.user_id)) return res.status(401).json({ error: 'Unauthorized' });
  const users = await db.getTable('users');
  const userId = decoded.userId || decoded.user_id;
  const user = users.find(u => u.id === userId);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });

  const partners = await db.getTable('partners');
  const redemptions = await db.getTable('redemption_approvals');
  
  const partnerMap = {};
  for (const r of redemptions) {
    if (r.status === 'FULFILLED' && r.partner_paid !== true) {
      if (!partnerMap[r.partner_id]) {
        const p = partners.find(p => p.id === r.partner_id);
        partnerMap[r.partner_id] = {
          partner_id: r.partner_id,
          partner_name: p ? (p.name || p.display_name || p.business_name || 'Unknown Partner') : 'Unknown Partner',
          payout_upi_id: p ? p.payout_upi_id : null,
          payout_bank_account: p ? p.payout_bank_account : null,
          payout_bank_ifsc: p ? p.payout_bank_ifsc : null,
          amount_owed: 0,
          redemption_count: 0
        };
      }
      
      const faceVal = Number(r.face_value_rupees || r.rupees_value);
      const { partnerPayout } = await calculatePartnerPayout(faceVal);
      partnerMap[r.partner_id].amount_owed += partnerPayout;
      partnerMap[r.partner_id].redemption_count += 1;
    }
  }

  const payouts = Object.values(partnerMap);
  return res.json(payouts);
});

app.post('/api/admin/partner-payouts/:partnerId/mark-paid', async (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '');
    let decoded;
    try { decoded = sessionHelper.verifySession(token); } catch (e) { return res.status(401).json({ error: 'Unauthorized' }); }
    if (!decoded || (!decoded.userId && !decoded.user_id)) return res.status(401).json({ error: 'Unauthorized' });
    const users = await db.getTable('users');
    const userId = decoded.userId || decoded.user_id;
    const user = users.find(u => u.id === userId);
    if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });

    const { payment_reference } = req.body;
    if (!payment_reference || payment_reference.length < 4) {
      return res.status(400).json({ error: 'Valid payment reference (min 4 chars) is required' });
    }

    const partnerId = req.params.partnerId;
    const redemptions = await db.getTable('redemption_approvals');
    
    const now = new Date().toISOString();
    let paidCount = 0;
    let paidAmount = 0;

    for (const r of redemptions) {
      if (r.partner_id === partnerId && r.status === 'FULFILLED' && r.partner_paid !== true) {
        r.partner_paid = true;
        r.partner_payout_ref = payment_reference;
        r.partner_payout_at = now;
        await db.updateRow('redemption_approvals', r.id, r);
        
        const faceVal = Number(r.face_value_rupees || r.rupees_value);
        const { partnerPayout } = await calculatePartnerPayout(faceVal);
        paidAmount += partnerPayout;
        paidCount++;
      }
    }

    if (paidCount > 0) {
      await appendAudit(req, 'PARTNER_PAYOUT_PAID', 'partner', partnerId, null,
        { payment_reference, count: paidCount, amount: paidAmount });
    }

    return res.json({ success: true, count: paidCount, amount: paidAmount });
  } catch (e) {
    console.error('[partner-payout mark-paid]', req.params.partnerId, e);
    return res.status(500).json({ error: 'payout_failed', message: e.message });
  }
});

app.post('/api/admin/payouts/mark-paid', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');
  let decoded;
  try {
    decoded = sessionHelper.verifySession(token);
  } catch (e) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  if (!decoded || (!decoded.userId && !decoded.user_id)) return res.status(401).json({ error: 'Unauthorized' });
  const users = await db.getTable('users');
  const userId = decoded.userId || decoded.user_id;
  const user = users.find(u => u.id === userId);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });

  const { payouts, payment_reference } = req.body;
  if (!payment_reference || payment_reference.length < 4) {
    return res.status(400).json({ error: 'Valid payment reference (min 4 chars) is required' });
  }
  if (!Array.isArray(payouts) || payouts.length === 0) {
    return res.status(400).json({ error: 'No payouts selected' });
  }

  const splitPayouts = await db.getTable('split_payouts');
  const codCommLedger = await db.getTable('cod_commission_ledger');
  const stockistCodComm = await db.getTable('stockist_cod_commissions');
  const auditLogs = await db.getTable('admin_audit_log');
  
  let modifiedSplit = false;
  let modifiedCodLedger = false;
  let modifiedStockistCod = false;
  let modifiedAudit = false;
  const now = new Date().toISOString();
  const notifiedStockistIds = new Set();

  for (const p of payouts) {
    if (p.source === 'split_payouts') {
      const sp = splitPayouts.find(s => s.id === p.id);
      if (sp && !sp.is_paid && sp.status !== 'CANCELLED') {
        sp.is_paid = true;
        sp.paid_at = now;
        sp.paid_by_admin_id = user.id;
        sp.payment_reference = payment_reference;
        modifiedSplit = true;
        modifiedAudit = true;
        if (sp.stockist_id) notifiedStockistIds.add(sp.stockist_id);
        auditLogs.push({
          id: 'aud-' + generateId(),
          admin_user_id: user.id,
          entity_type: 'PAYOUT',
          entity_id: sp.id,
          action: 'MARK_PAYOUT_PAID',
          details: { amount: sp.stockist_amount, payment_reference },
          created_at: now
        });
      }
    } else if (p.source === 'cod_commission_ledger') {
      const cc = codCommLedger.find(c => c.id === p.id);
      if (cc && !cc.settled) {
        cc.settled = true;
        cc.settled_at = now;
        cc.settled_by_admin_id = user.id;
        cc.payment_reference = payment_reference;
        modifiedCodLedger = true;
        modifiedAudit = true;
        if (cc.stockist_id) notifiedStockistIds.add(cc.stockist_id);
        auditLogs.push({
          id: 'aud-' + generateId(),
          admin_user_id: user.id,
          entity_type: 'PAYOUT',
          entity_id: cc.id,
          action: 'MARK_PAYOUT_PAID',
          details: { amount: cc.amount_owed, payment_reference },
          created_at: now
        });
      }
    } else if (p.source === 'stockist_cod_commissions') {
      const scc = stockistCodComm.find(s => s.id === p.id);
      if (scc && !scc.is_paid) {
        scc.is_paid = true;
        scc.paid_at = now;
        scc.paid_by_admin = user.id;
        scc.payment_reference = payment_reference;
        modifiedStockistCod = true;
        modifiedAudit = true;
        if (scc.stockist_id) notifiedStockistIds.add(scc.stockist_id);
        auditLogs.push({
          id: 'aud-' + generateId(),
          admin_user_id: user.id,
          entity_type: 'PAYOUT',
          entity_id: scc.id,
          action: 'MARK_PAYOUT_PAID',
          details: { amount: scc.commission_amount, payment_reference },
          created_at: now
        });
      }
    }
  }

  if (modifiedSplit) await db.saveTable('split_payouts', splitPayouts);
  if (modifiedCodLedger) await db.saveTable('cod_commission_ledger', codCommLedger);
  if (modifiedStockistCod) await db.saveTable('stockist_cod_commissions', stockistCodComm);
  if (modifiedAudit) await db.saveTable('admin_audit_log', auditLogs);

  try {
    const stockists = await db.getTable('stockists');
    for (const sId of notifiedStockistIds) {
      const stk = stockists.find(s => s.id === sId);
      if (stk && stk.user_id) {
        await createNotification({
          userId: stk.user_id,
          type: 'payout_paid',
          title: 'Payout marked paid',
          body: `Payout marked paid (Ref: ${payment_reference})`,
          link: 'payout'
        });
      }
    }
  } catch (notifErr) {
    console.error('[notification] Failed to create payout_paid notifications:', notifErr);
  }

  return res.json({ success: true });
});

app.get('/api/admin/commission-config', async (req, res) => {
  const configs = await db.getTable('commission_config');
  return res.json(configs);
});

app.get('/api/admin/commission-config/effective', async (req, res) => {
  const stockistId = req.query.stockist_id || null;
  const cfg = await getCommissionConfig(stockistId);
  return res.json(cfg);
});

app.post('/api/admin/commission-config', async (req, res) => {
  const { scope, stockist_id, stockist_reinvest_pct, points_from_pot_pct, partner_redemption_cut_pct } = req.body;

  if (!scope || !['GLOBAL', 'STORE'].includes(scope)) {
    return res.status(400).json({ error: 'Valid scope required (GLOBAL or STORE)' });
  }

  if (scope === 'STORE' && !stockist_id) {
    return res.status(400).json({ error: 'stockist_id is required for STORE scope' });
  }

  const reinvest = parseFloat(stockist_reinvest_pct);
  const points = parseFloat(points_from_pot_pct);
  const cut = parseFloat(partner_redemption_cut_pct);

  if (isNaN(reinvest) || reinvest < 0 || reinvest > 100 ||
      isNaN(points) || points < 0 || points > 100 ||
      isNaN(cut) || cut < 0 || cut > 100) {
    return res.status(400).json({ error: 'Config values must be numbers between 0 and 100' });
  }

  const configs = await db.getTable('commission_config');
  let row = null;
  let isCreate = false;

  if (scope === 'GLOBAL') {
    row = configs.find(c => c.scope === 'GLOBAL');
    if (!row) {
      isCreate = true;
      row = {
        id: 'cc-default',
        scope: 'GLOBAL',
        stockist_id: null,
        created_at: new Date().toISOString()
      };
      configs.push(row);
    }
  } else {
    row = configs.find(c => c.scope === 'STORE' && c.stockist_id === stockist_id);
    if (!row) {
      isCreate = true;
      row = {
        id: 'cc-' + generateId(),
        scope: 'STORE',
        stockist_id,
        created_at: new Date().toISOString()
      };
      configs.push(row);
    }
  }

  const before = { ...row };

  row.stockist_reinvest_pct = reinvest;
  row.points_from_pot_pct = points;
  row.partner_redemption_cut_pct = cut;
  row.updated_at = new Date().toISOString();

  await db.saveTable('commission_config', configs);

  const action = isCreate ? 'COMMISSION_CONFIG_CREATE' : 'COMMISSION_CONFIG_UPDATE';
  await appendAudit(req, action, 'commission_config', row.id, before, row);

  return res.json({ success: true, config: row });
});

app.delete('/api/admin/commission-config/:id', async (req, res) => {
  const { id } = req.params;
  const configs = await db.getTable('commission_config');
  const index = configs.findIndex(c => c.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Config not found' });
  }

  const target = configs[index];
  if (target.scope === 'GLOBAL' || target.id === 'cc-default') {
    return res.status(400).json({ error: 'cannot delete global default' });
  }

  const deletedRow = configs.splice(index, 1)[0];
  await db.saveTable('commission_config', configs);

  await appendAudit(req, 'COMMISSION_CONFIG_DELETE', 'commission_config', target.id, deletedRow, null);

  return res.json({ success: true, message: 'Store override deleted' });
});

app.get('/api/admin/payout-changes', async (req, res) => {
  const log = await db.getTable('admin_audit_log');
  const notices = log.filter(l => l.action === 'PAYOUT_DETAILS_CHANGED').sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(notices);
});

app.post('/api/admin/payout-changes/:id/review', async (req, res) => {
  const { id } = req.params;
  const log = await db.getTable('admin_audit_log');
  const notice = log.find(l => l.id === id && l.action === 'PAYOUT_DETAILS_CHANGED');
  if (!notice) return res.status(404).json({ error: 'Notice not found' });
  
  notice.reviewed_by = req.user.userId;
  notice.reviewed_at = new Date().toISOString();
  await db.saveTable('admin_audit_log', log);
  res.json({ success: true });
});
}

module.exports = { registerAdminPayoutsCommissionRoutes };
