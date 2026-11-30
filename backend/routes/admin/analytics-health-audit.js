const db = require('../../db');
const { getISTDateString } = require('../../lib/misc');
const { appendAudit } = require('../../lib/audit');
const {
  _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');

function registerAdminAnalyticsHealthAuditRoutes(app) {
app.get('/api/admin/anomalies', async (req, res) => {
  const logs = await db.getTable('anomaly_logs');
  return res.json(logs);
});

app.post('/api/admin/anomalies/:id/flag', async (req, res) => {
  const { id } = req.params;
  const logs = await db.getTable('anomaly_logs');
  const idx = logs.findIndex(l => l.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Anomaly log not found.' });
  logs[idx].status = 'FLAGGED';
  await db.saveTable('anomaly_logs', logs);
  return res.json({ success: true, log: logs[idx] });
});

app.post('/api/admin/anomalies/:id/dismiss', async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const logs = await db.getTable('anomaly_logs');
  const idx = logs.findIndex(l => l.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Anomaly log not found.' });
  logs[idx].status = 'DISMISSED';
  logs[idx].dismissed = true;
  logs[idx].dismiss_reason = reason || 'No reason provided';
  logs[idx].dismiss_at = new Date().toISOString();
  await db.saveTable('anomaly_logs', logs);
  return res.json({ success: true, log: logs[idx] });
});

app.post('/api/admin/anomalies/:id/investigate', async (req, res) => {
  const { id } = req.params;
  const logs = await db.getTable('anomaly_logs');
  const idx = logs.findIndex(l => l.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Anomaly log not found.' });
  logs[idx].status = 'INVESTIGATED';
  logs[idx].investigated = true;
  await db.saveTable('anomaly_logs', logs);
  return res.json({ success: true, log: logs[idx] });
});

app.get('/api/admin/audit-log', async (req, res) => {
  let log = await db.getTable('admin_audit_log');
  const { admin_id, entity_type, action, start_date, end_date } = req.query;
  if (admin_id) log = log.filter(l => l.admin_user_id === admin_id);
  if (entity_type) log = log.filter(l => l.entity_type === entity_type);
  if (action) log = log.filter(l => l.action === action);
  if (start_date) log = log.filter(l => new Date(l.created_at) >= new Date(start_date));
  if (end_date) log = log.filter(l => new Date(l.created_at) <= new Date(end_date));
  return res.json(log.slice().reverse());
});

app.get('/api/admin/fraud-reports', async (req, res) => {
  let reports = await db.getTable('fraud_reports');
  const users = await db.getTable('users');
  const { status, region_id } = req.query;
  if (status) {
    reports = reports.filter(r => r.status === status);
  }
  if (region_id) {
    reports = reports.filter(r => {
      const reporter = users.find(u => u.id === r.reporter_customer_id);
      return reporter && reporter.region_id === region_id;
    });
  }
  const enriched = reports.map(r => {
    const reporter = users.find(u => u.id === r.reporter_customer_id);
    return {
      ...r,
      reporter_name: reporter ? reporter.name : 'Unknown',
      reporter_phone: reporter ? reporter.phone : '',
      reporter_region_id: reporter ? reporter.region_id : null
    };
  }).reverse();
  return res.json(enriched);
});

app.post('/api/admin/fraud-reports/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, adminNotes } = req.body;
  const validStatuses = ['NEW', 'TRIAGING', 'RESOLVED', 'DISMISSED'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  if (['RESOLVED', 'DISMISSED'].includes(status)) {
    if (!adminNotes || adminNotes.trim().length < 10) {
      return res.status(400).json({ error: 'Admin notes of at least 10 characters required when resolving or dismissing' });
    }
  }
  const reports = await db.getTable('fraud_reports');
  const report = reports.find(r => r.id === id);
  if (!report) return res.status(404).json({ error: 'Fraud report not found' });
  const oldStatus = report.status;
  report.status = status;
  if (adminNotes) report.admin_notes = adminNotes.trim();
  if (['RESOLVED', 'DISMISSED'].includes(status)) {
    report.resolved_at = new Date().toISOString();
  }
  await db.saveTable('fraud_reports', reports);
  await appendAudit(req, 'UPDATE_FRAUD_REPORT_STATUS', 'fraud_report', id, { status: oldStatus }, { status, admin_notes: report.admin_notes }, adminNotes);
  return res.json({ success: true, report });
});

app.get('/api/admin/health', async (req, res) => {
  const now = Date.now();
  const approvals = await db.getTable('redemption_approvals');
  const stockists = await db.getTable('stockists');
  const partners = await db.getTable('partners');
  const orders = await db.getTable('orders');
  const fraudReports = await db.getTable('fraud_reports');
  const users = await db.getTable('users');
  const ledger = await db.getTable('points_ledger');

  // 4.1 Redemption pipeline health
  const pending_over_24h_count = approvals.filter(a =>
    a.status === 'PENDING_ADMIN_APPROVAL' &&
    (now - new Date(a.created_at).getTime()) > 24 * 3600 * 1000
  ).length;

  const approved_over_48h_count = approvals.filter(a =>
    a.status === 'APPROVED_AWAITING_PARTNER' &&
    a.approved_at &&
    (now - new Date(a.approved_at).getTime()) > 48 * 3600 * 1000
  ).length;

  // 4.2 Partner fulfillment speed (last 30 days, slowest-first top 10)
  const thirtyDaysAgo = now - 30 * 24 * 3600 * 1000;
  const fulfilledLast30 = approvals.filter(a =>
    a.status === 'FULFILLED' &&
    a.approved_at &&
    a.fulfilled_at &&
    new Date(a.fulfilled_at).getTime() >= thirtyDaysAgo
  );

  const partnerTimes = {};
  fulfilledLast30.forEach(a => {
    const hours = (new Date(a.fulfilled_at).getTime() - new Date(a.approved_at).getTime()) / (3600 * 1000);
    if (!partnerTimes[a.partner_id]) partnerTimes[a.partner_id] = [];
    partnerTimes[a.partner_id].push(hours);
  });

  const partner_fulfillment_speed = Object.keys(partnerTimes).map(partner_id => {
    const times = partnerTimes[partner_id].sort((x, y) => x - y);
    const mid = Math.floor(times.length / 2);
    const median_hours = times.length % 2 !== 0 ? times[mid] : (times[mid - 1] + times[mid]) / 2;
    const partnerObj = partners.find(p => p.id === partner_id);
    return {
      partner_id,
      partner_name: partnerObj ? partnerObj.display_name : partner_id,
      median_hours: Math.round(median_hours * 10) / 10
    };
  }).sort((a, b) => b.median_hours - a.median_hours).slice(0, 10);

  // 4.3 Stockist volume leaderboard (30d GMV descending)
  const ordersLast30 = orders.filter(o => o.status !== 'CANCELLED' && new Date(o.createdAt || o.created_at || now).getTime() >= thirtyDaysAgo);
  const stockistGmvMap = {};
  ordersLast30.forEach(o => {
    if (o.stockistId) {
      stockistGmvMap[o.stockistId] = (stockistGmvMap[o.stockistId] || 0) + (o.subtotal || 0);
    }
  });

  const stockist_volume_leaderboard = stockists.map(s => {
    return {
      stockist_id: s.id,
      stockist_name: s.name,
      region_id: s.region_id,
      gmv_30d: stockistGmvMap[s.id] || 0
    };
  }).sort((a, b) => b.gmv_30d - a.gmv_30d).slice(0, 10);

  // 4.4 New arrivals (last 30 days)
  const new_stockists_30d = stockists.filter(s => new Date(s.created_at || now).getTime() >= thirtyDaysAgo).length;
  const new_partners_30d = partners.filter(p => new Date(p.onboarded_at || p.created_at || now).getTime() >= thirtyDaysAgo).length;

  // 4.5 Fraud signals (NEW or TRIAGING fraud reports by entity)
  const activeFrauds = fraudReports.filter(f => ['NEW', 'TRIAGING'].includes(f.status));
  const entityMap = {};
  activeFrauds.forEach(f => {
    const key = (f.linked_entity_type || 'general') + ':' + (f.linked_entity_id || 'unknown');
    if (!entityMap[key]) {
      entityMap[key] = {
        entity_id: f.linked_entity_id || key,
        entity_type: f.linked_entity_type || 'general',
        entity_name: f.subject || f.linked_entity_id || 'Unknown',
        active_reports_count: 0
      };
    }
    entityMap[key].active_reports_count += 1;
  });
  const fraud_signals = Object.values(entityMap);

  // 4.6 System stats
  const system_stats = {
    total_customers: users.filter(u => u.role === 'CUSTOMER').length,
    total_stockists: stockists.length,
    total_onboarded_partners: partners.filter(p => p.is_active !== false).length,
    total_redemption_approvals: approvals.length,
    total_ledger_entries: ledger.length
  };

  return res.json({
    redemption_pipeline: {
      pending_over_24h_count,
      approved_over_48h_count
    },
    partner_fulfillment_speed,
    stockist_volume_leaderboard,
    new_arrivals: {
      new_stockists_30d,
      new_partners_30d
    },
    fraud_signals,
    system_stats
  });
});
}

function registerAdminAnalyticsRoutes(app) {
app.get('/api/admin/analytics', async (req, res) => {
  try {
    const users = await db.getTable('users');


    await appendAudit(req, 'VIEW_ANALYTICS', 'system', 'analytics');

    const now = new Date();
    const nowMs = now.getTime();
    const oneDayAgo = nowMs - 24 * 60 * 60 * 1000;
    const sevenDaysAgo = nowMs - 7 * 24 * 60 * 60 * 1000;
    const thirtyDaysAgo = nowMs - 30 * 24 * 60 * 60 * 1000;

    const orders = await db.getTable('orders');
    const pointsLedger = await db.getTable('points_ledger');
    const bindings = await db.getTable('customer_partner_bindings');
    const partners = await db.getTable('partners');
    const packages = await db.getTable('partner_packages');
    const redemptions = await db.getTable('redemption_approvals');
    const stockists = await db.getTable('stockists');
    const regions = await db.getTable('regions');
    const fraudReports = await db.getTable('fraud_reports');

    // Users metrics
    const customerUsers = users.filter(u => u.role === 'CUSTOMER');
    const approvedStockists = users.filter(u => u.role === 'STOCKIST' && u.kyc_status === 'APPROVED');
    const activePartners = partners.filter(p => p.is_active !== false && p.status !== 'INACTIVE');

    const customerOrderTimes = new Map();
    orders.forEach(o => {
      if (o.customer_id && o.created_at) {
        const time = new Date(o.created_at).getTime();
        const existing = customerOrderTimes.get(o.customer_id) || 0;
        if (time > existing) customerOrderTimes.set(o.customer_id, time);
      }
    });

    let dau_customers = 0;
    let wau_customers = 0;
    let mau_customers = 0;
    let new_customers_this_week = 0;
    let new_customers_this_month = 0;

    customerUsers.forEach(u => {
      const createdTime = u.created_at ? new Date(u.created_at).getTime() : 0;
      const lastActiveTime = Math.max(createdTime, customerOrderTimes.get(u.id) || 0);

      if (lastActiveTime >= oneDayAgo) dau_customers++;
      if (lastActiveTime >= sevenDaysAgo) wau_customers++;
      if (lastActiveTime >= thirtyDaysAgo) mau_customers++;

      if (createdTime >= sevenDaysAgo) new_customers_this_week++;
      if (createdTime >= thirtyDaysAgo) new_customers_this_month++;
    });

    const boundCustomerIds = new Set(
      bindings
        .filter(b => b.cable_partner_id || b.broadband_partner_id)
        .map(b => b.customer_user_id || b.customer_id)
        .filter(Boolean)
    );
    const customers_with_bindings = customerUsers.filter(u => boundCustomerIds.has(u.id)).length;

    // Orders metrics
    const total_all_time = orders.filter(o => o.status !== 'CANCELLED').length;
    let total_today = 0;
    let total_this_week = 0;
    let total_this_month = 0;
    let revenue_today_rupees = 0;
    let revenue_this_week_rupees = 0;
    let revenue_this_month_rupees = 0;
    let orders_pending = 0;
    let orders_confirming = 0;
    let orders_ready = 0;
    let orders_delivered_this_week = 0;

    const todayStr = getISTDateString(now);

    orders.forEach(o => {
      if (o.status === 'CANCELLED') return;
      const createdTime = o.created_at ? new Date(o.created_at).getTime() : 0;
      const amount = parseFloat(o.subtotal || o.total_amount || 0);
      const istDate = o.created_at ? getISTDateString(new Date(o.created_at)) : '';

      if (istDate === todayStr || createdTime >= oneDayAgo) {
        total_today++;
        revenue_today_rupees += amount;
      }
      if (createdTime >= sevenDaysAgo) {
        total_this_week++;
        revenue_this_week_rupees += amount;
        if (o.status === 'DELIVERED') orders_delivered_this_week++;
      }
      if (createdTime >= thirtyDaysAgo) {
        total_this_month++;
        revenue_this_month_rupees += amount;
      }

      if (o.status === 'PENDING') orders_pending++;
      if (o.status === 'CONFIRMING') orders_confirming++;
      if (['READY_FOR_PICKUP', 'READY'].includes(o.status)) orders_ready++;
    });

    const average_order_value_this_month = total_this_month > 0
      ? Math.round((revenue_this_month_rupees / total_this_month) * 100) / 100
      : 0;

    // Redemptions metrics
    const total_approvals_all_time = redemptions.length;
    let pending_approvals = 0;
    let approved_awaiting_partner = 0;
    let fulfilled_this_month = 0;
    let rejected_this_month = 0;
    let disputed_open = 0;
    let total_points_redeemed_this_month = 0;
    let total_partner_payout_owed_this_month = 0;

    redemptions.forEach(r => {
      const time = new Date(r.fulfilled_at || r.created_at).getTime();
      const status = r.status || '';

      if (status.includes('PENDING')) pending_approvals++;
      if (status === 'APPROVED_BY_ADMIN' || status === 'APPROVED') approved_awaiting_partner++;
      if (status === 'DISPUTED') disputed_open++;

      if (time >= thirtyDaysAgo) {
        if (status === 'FULFILLED') {
          fulfilled_this_month++;
          const pts = parseInt(r.points_deducted || r.points_redeemed || 0, 10);
          const faceVal = parseFloat(r.face_value_rupees || 0);
          total_points_redeemed_this_month += pts;
          total_partner_payout_owed_this_month += faceVal * 0.88;
        }
        if (status === 'REJECTED') rejected_this_month++;
      }
    });

    total_partner_payout_owed_this_month = Math.round(total_partner_payout_owed_this_month * 100) / 100;

    // Points metrics
    let total_points_issued_all_time = 0;
    let total_points_redeemed_all_time = 0;
    let total_referral_bonuses_paid = 0;

    pointsLedger.forEach(l => {
      const amt = parseFloat(l.amount || 0);
      const type = l.type || '';
      if (type === 'EARN' || amt > 0) {
        total_points_issued_all_time += Math.abs(amt);
      }
      if (type === 'REDEEM' || amt < 0) {
        total_points_redeemed_all_time += Math.abs(amt);
      }
      if (type === 'REFERRAL_BONUS' || type === 'REFERRAL_WELCOME') {
        total_referral_bonuses_paid += Math.abs(amt);
      }
    });

    const total_points_outstanding = total_points_issued_all_time - total_points_redeemed_all_time;

    // Stockists metrics
    const stockistGmvMap = new Map();
    const stockistsWithOrdersThisWeek = new Set();

    orders.forEach(o => {
      if (!o.stockist_id || o.status === 'CANCELLED') return;
      const createdTime = o.created_at ? new Date(o.created_at).getTime() : 0;
      const amount = parseFloat(o.subtotal || o.total_amount || 0);

      if (createdTime >= thirtyDaysAgo && o.status === 'DELIVERED') {
        stockistGmvMap.set(o.stockist_id, (stockistGmvMap.get(o.stockist_id) || 0) + amount);
      }
      if (createdTime >= sevenDaysAgo) {
        stockistsWithOrdersThisWeek.add(o.stockist_id);
      }
    });

    const top_5_by_gmv_this_month = Array.from(stockistGmvMap.entries())
      .map(([stkId, gmv]) => {
        const stk = stockists.find(s => s.id === stkId);
        const reg = regions.find(r => r.id === (stk ? stk.region_id : ''));
        return {
          stockist_id: stkId,
          name: stk ? stk.name : 'Unknown Stockist',
          region: reg ? reg.name : 'Region 1',
          gmv: Math.round(gmv * 100) / 100
        };
      })
      .sort((a, b) => b.gmv - a.gmv)
      .slice(0, 5);

    const active_stockists_this_week = stockistsWithOrdersThisWeek.size;
    const kyc_pending_count = users.filter(u => u.role === 'STOCKIST' && u.kyc_status === 'PENDING').length;

    // Partners metrics
    const partnerRedemptionsMap = new Map();
    const partnerFulfillTimes = new Map();

    redemptions.forEach(r => {
      if (!r.partner_id) return;
      const time = new Date(r.fulfilled_at || r.created_at).getTime();

      if (time >= thirtyDaysAgo && r.status === 'FULFILLED') {
        partnerRedemptionsMap.set(r.partner_id, (partnerRedemptionsMap.get(r.partner_id) || 0) + 1);
      }

      if (r.approved_at && r.fulfilled_at) {
        const appTime = new Date(r.approved_at).getTime();
        const fulTime = new Date(r.fulfilled_at).getTime();
        if (fulTime >= appTime) {
          const hours = (fulTime - appTime) / (1000 * 60 * 60);
          if (!partnerFulfillTimes.has(r.partner_id)) partnerFulfillTimes.set(r.partner_id, []);
          partnerFulfillTimes.get(r.partner_id).push(hours);
        }
      }
    });

    const top_5_by_redemptions_this_month = Array.from(partnerRedemptionsMap.entries())
      .map(([pId, count]) => {
        const ptr = partners.find(p => p.id === pId);
        return {
          partner_id: pId,
          name: ptr ? ptr.display_name : 'Unknown Partner',
          count
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const slowest_fulfillment = Array.from(partnerFulfillTimes.entries())
      .map(([pId, times]) => {
        times.sort((a, b) => a - b);
        const mid = Math.floor(times.length / 2);
        const median = times.length % 2 !== 0 ? times[mid] : (times[mid - 1] + times[mid]) / 2;
        const ptr = partners.find(p => p.id === pId);
        return {
          partner_id: pId,
          name: ptr ? ptr.display_name : 'Unknown Partner',
          median_hours: Math.round(median * 10) / 10
        };
      })
      .sort((a, b) => b.median_hours - a.median_hours)
      .slice(0, 3);

    const total_packages_active = packages.filter(pkg => pkg.is_active !== false && pkg.status !== 'INACTIVE').length;

    // Fraud reports metrics
    let new_count = 0;
    let triaging_count = 0;
    let resolved_this_month = 0;

    fraudReports.forEach(f => {
      const st = (f.status || f.flag_status || '').toUpperCase();
      const time = new Date(f.resolved_at || f.created_at || Date.now()).getTime();

      if (st === 'NEW' || st === 'PENDING') new_count++;
      if (st === 'TRIAGING' || st === 'INVESTIGATING') triaging_count++;
      if (st === 'RESOLVED' && time >= thirtyDaysAgo) resolved_this_month++;
    });

    return res.json({
      users: {
        total_customers: customerUsers.length,
        total_stockists_approved: approvedStockists.length,
        total_partners_active: activePartners.length,
        dau_customers,
        wau_customers,
        mau_customers,
        new_customers_this_week,
        new_customers_this_month,
        customers_with_bindings
      },
      orders: {
        total_all_time,
        total_today,
        total_this_week,
        total_this_month,
        revenue_today_rupees,
        revenue_this_week_rupees,
        revenue_this_month_rupees,
        average_order_value_this_month,
        orders_pending,
        orders_confirming,
        orders_ready,
        orders_delivered_this_week
      },
      redemptions: {
        total_approvals_all_time,
        pending_approvals,
        approved_awaiting_partner,
        fulfilled_this_month,
        rejected_this_month,
        disputed_open,
        total_points_redeemed_this_month,
        total_partner_payout_owed_this_month
      },
      points: {
        total_points_issued_all_time,
        total_points_redeemed_all_time,
        total_points_outstanding,
        total_referral_bonuses_paid
      },
      stockists: {
        top_5_by_gmv_this_month,
        active_stockists_this_week,
        kyc_pending_count
      },
      partners: {
        top_5_by_redemptions_this_month,
        slowest_fulfillment,
        total_packages_active
      },
      fraud_reports: {
        new_count,
        triaging_count,
        resolved_this_month
      },
      generated_at: now.toISOString()
    });
  } catch (err) {
    console.error('Error computing analytics:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
}

module.exports = { registerAdminAnalyticsHealthAuditRoutes, registerAdminAnalyticsRoutes };
