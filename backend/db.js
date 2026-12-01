const { Pool, types } = require('pg');

// Parse PostgreSQL NUMERIC (OID 1700) as float and INT8/BIGINT (OID 20) as int
// instead of strings, matching pg-mem's JS number return types.
types.setTypeParser(1700, v => (v === null ? null : parseFloat(v)));
types.setTypeParser(20, v => (v === null ? null : parseInt(v, 10)));
const migrations = require('./lib/migrations');
const seedRunner = require('./lib/seed-runner');
const fs = require('fs');
const path = require('path');
const { withLock } = require('./lib/mutex.js');

let pool = null;
let isMemMode = false;

function getDevDbFilePath() {
  return process.env.DEV_DB_FILE || path.join(__dirname, 'data/dev-db.json');
}

function canUseDevDbFile() {
  return (
    isMemMode &&
    process.env.DEV_LAUNCHER === 'true' &&
    process.env.SEED_MODE !== 'test' &&
    !process.env.TEST_SUITE &&
    process.env.NODE_ENV !== 'test'
  );
}

let saveTimeout = null;
function scheduleSave() {
  if (!canUseDevDbFile()) return;
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(async () => {
    try {
      if (!canUseDevDbFile()) return;
      const dbFile = getDevDbFilePath();
      const tempFile = dbFile + '.tmp';
      const allData = await getAll();
      if (!fs.existsSync(path.dirname(dbFile))) {
        fs.mkdirSync(path.dirname(dbFile), { recursive: true });
      }
      fs.writeFileSync(tempFile, JSON.stringify(allData, null, 2), 'utf8');
      fs.renameSync(tempFile, dbFile);
    } catch (e) {
      console.error('Failed to save dev DB', e);
    }
  }, 1000);
}


async function getClientOrPool(client) {
  if (client) return client;
  if (!pool) {
    await init();
  }
  return pool;
}

function normalizeRow(row) {
  if (!row) return row;
  const res = { ...row };
  if (res.stock_quantity !== undefined && (res.stock_qty === undefined || res.stock_qty === null)) {
    res.stock_qty = parseInt(res.stock_quantity, 10) || 0;
  }
  if (res.stock_qty !== undefined && (res.stock_quantity === undefined || res.stock_quantity === null)) {
    res.stock_quantity = parseInt(res.stock_qty, 10) || 0;
  }
  if (res.contact_phone !== undefined && res.phone === undefined) {
    res.phone = res.contact_phone;
  }
  for (const key of Object.keys(res)) {
    if (typeof res[key] === 'string') {
      // Parse JSONB strings if needed
      if ((res[key].startsWith('{') && res[key].endsWith('}')) || (res[key].startsWith('[') && res[key].endsWith(']'))) {
        try {
          res[key] = JSON.parse(res[key]);
        } catch (e) {
          // keep string
        }
      }
    }
    if (res[key] instanceof Date) {
      res[key] = res[key].toISOString();
    }
    // Parse numeric fields if returned as string from postgres
    if (['price', 'cost_price', 'amount', 'total_amount', 'platform_commission', 'points_credited', 'stockist_payout', 'selling_price_at_upload', 'cost_price_at_upload', 'rupees_value', 'stockist_reinvest_pct', 'points_from_pot_pct', 'partner_redemption_cut_pct'].includes(key)) {
      if (res[key] !== null && res[key] !== undefined) {
        res[key] = parseFloat(res[key]);
      }
    }
  }
  return res;
}

async function query(sql, params = [], client = null) {
  const executor = await getClientOrPool(client);
  const result = await executor.query(sql, params);
  return result;
}

const REFERRAL_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRandomReferralCode() {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += REFERRAL_CHARS.charAt(Math.floor(Math.random() * REFERRAL_CHARS.length));
  }
  return code;
}

async function backfillReferralCodes(dbInterface) {
  const users = await dbInterface.getTable('users');
  const existingCodes = new Set(users.map(u => u.referral_code).filter(Boolean));
  for (const user of users) {
    if (!user.referral_code) {
      let code = generateRandomReferralCode();
      while (existingCodes.has(code)) {
        code = generateRandomReferralCode();
      }
      existingCodes.add(code);
      await dbInterface.updateRow('users', user.id, { referral_code: code });
    }
  }
}

async function dedupeStockists(dbInterface) {
  try {
    const stockists = await dbInterface.getTable('stockists');
    if (!stockists || stockists.length === 0) return;

    const groups = new Map();
    for (const s of stockists) {
      const key = s.phone || s.contact_phone || s.user_id || s.id;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(s);
    }

    let changed = false;
    const keptStockists = [];

    for (const [, group] of groups.entries()) {
      if (group.length === 1) {
        keptStockists.push(group[0]);
        continue;
      }

      changed = true;
      let kept = group.find(s => s.vendor_id);
      if (!kept) {
        group.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        kept = group[0];
      }

      const dropped = group.filter(s => s.id !== kept.id);
      const droppedIds = dropped.map(s => s.id);

      const tablesToRepoint = [
        'products', 'orders', 'order_items', 'stockist_inventory', 'stockist_vendors',
        'stockist_commission_rates', 'points_earn_config', 'commission_config',
        'stockist_cod_commissions', 'split_payouts'
      ];

      for (const table of tablesToRepoint) {
        try {
          const rows = await dbInterface.getTable(table);
          let tableModified = false;
          for (const row of rows) {
            if (row.stockist_id && droppedIds.includes(row.stockist_id)) {
              row.stockist_id = kept.id;
              tableModified = true;
            }
          }
          if (tableModified) {
            await dbInterface.saveTable(table, rows);
          }
        } catch (err) {
          // ignore
        }
      }

      for (const d of dropped) {
        if (!kept.vendor_id && d.vendor_id) kept.vendor_id = d.vendor_id;
        if (!kept.name && d.name) kept.name = d.name;
        if (!kept.phone && d.phone) kept.phone = d.phone;
      }

      keptStockists.push(kept);
    }

    if (changed) {
      await dbInterface.saveTable('stockists', keptStockists);
    }
  } catch (e) {
    console.warn('[Dedupe warning]:', e.message);
  }
}

async function normalizeClosingTimes(dbInterface) {
  try {
    const stockists = await dbInterface.getTable('stockists');
    let changed = false;
    for (const s of stockists) {
      if (s.closing_time === '24:00') {
        s.closing_time = '23:59';
        changed = true;
      }
    }
    if (changed) {
      await dbInterface.saveTable('stockists', stockists);
    }
  } catch (e) {
    // ignore
  }
}

async function repairProductRegions(dbInterface) {
  try {
    const products = await dbInterface.getTable('products');
    const stockists = await dbInterface.getTable('stockists');
    const stockistMap = new Map();
    for (const s of stockists) {
      stockistMap.set(s.id, s);
    }
    let fixedCount = 0;
    for (const p of products) {
      const s = stockistMap.get(p.stockist_id);
      if (s && s.region_id && p.region_id !== s.region_id) {
        p.region_id = s.region_id;
        fixedCount++;
      }
    }
    if (fixedCount > 0) {
      if (dbInterface && typeof dbInterface.saveTable === 'function') {
        await dbInterface.saveTable('products', products);
      } else {
        await saveTable('products', products);
      }
    }
    console.log(`[Data repair] Repaired region_id on ${fixedCount} product(s) to match stockist region.`);
    return fixedCount;
  } catch (e) {
    console.error('[Data repair] Error repairing product regions:', e);
  }
}

async function repairStockistVendors(dbInterface) {
  try {
    const stockists = await dbInterface.getTable('stockists');
    const vendors = await dbInterface.getTable('vendors');
    const stockistVendors = await dbInterface.getTable('stockist_vendors');

    const vendorMap = new Map();
    for (const v of vendors) vendorMap.set(v.id, v);

    let clearedCount = 0;
    let addedCount = 0;
    let stockistsModified = false;
    let svModified = false;

    for (const s of stockists) {
      if (!s.vendor_id) continue;
      if (!vendorMap.has(s.vendor_id)) {
        s.vendor_id = null;
        clearedCount++;
        stockistsModified = true;
      } else {
        const hasLink = stockistVendors.some(sv => sv.stockist_id === s.id && sv.vendor_id === s.vendor_id);
        if (!hasLink) {
          stockistVendors.push({
            id: 'sv-' + Math.random().toString(36).substring(2, 11),
            stockist_id: s.id,
            vendor_id: s.vendor_id,
            approved_at: new Date().toISOString()
          });
          addedCount++;
          svModified = true;
        }
      }
    }

    if (stockistsModified) {
      if (dbInterface && typeof dbInterface.saveTable === 'function') {
        await dbInterface.saveTable('stockists', stockists);
      } else {
        await saveTable('stockists', stockists);
      }
    }
    if (svModified) {
      if (dbInterface && typeof dbInterface.saveTable === 'function') {
        await dbInterface.saveTable('stockist_vendors', stockistVendors);
      } else {
        await saveTable('stockist_vendors', stockistVendors);
      }
    }
    console.log(`[Data repair] Repaired stockist wholesalers: added ${addedCount} missing stockist_vendors link(s), cleared ${clearedCount} non-existent vendor_id(s).`);
    return { addedCount, clearedCount };
  } catch (e) {
    console.error('[Data repair] Error repairing stockist vendors:', e);
  }
}

async function repairReleasedUsers(dbInterface) {
  try {
    const users = await dbInterface.getTable('users');
    const stockists = await dbInterface.getTable('stockists');
    let repairedCount = 0;
    let usersModified = false;
    let stockistsModified = false;

    for (const u of users) {
      if (u.kyc_status === 'RELEASED' && (u.phone || u.email)) {
        if (u.phone) {
          u.released_phone = u.phone;
          u.phone = null;
        }
        if (u.email) {
          u.released_email = u.email;
          u.email = null;
        }
        if (!u.released_at) {
          u.released_at = new Date().toISOString();
        }
        usersModified = true;
        repairedCount++;

        const s = stockists.find(st => st.user_id === u.id);
        if (s) {
          s.is_active = false;
          const stPhone = s.phone || s.contact_phone;
          if (stPhone) {
            s.released_phone = stPhone;
          }
          s.phone = null;
          s.contact_phone = null;
          stockistsModified = true;
        }
      }
    }

    if (usersModified) {
      if (dbInterface && typeof dbInterface.saveTable === 'function') {
        await dbInterface.saveTable('users', users);
      } else {
        await saveTable('users', users);
      }
    }
    if (stockistsModified) {
      if (dbInterface && typeof dbInterface.saveTable === 'function') {
        await dbInterface.saveTable('stockists', stockists);
      } else {
        await saveTable('stockists', stockists);
      }
    }
    console.log(`[Data repair] Repaired ${repairedCount} released user(s) to free phone and email.`);
    return repairedCount;
  } catch (e) {
    console.error('[Data repair] Error repairing released users:', e);
  }
}

async function repairPayAtHandoverOrders(dbInterface) {
  try {
    const orders = dbInterface && typeof dbInterface.getTable === 'function'
      ? await dbInterface.getTable('orders')
      : await getTable('orders');
    const splitPayouts = dbInterface && typeof dbInterface.getTable === 'function'
      ? await dbInterface.getTable('split_payouts')
      : await getTable('split_payouts');
    const stockists = dbInterface && typeof dbInterface.getTable === 'function'
      ? await dbInterface.getTable('stockists')
      : await getTable('stockists');

    let stockistsModified = false;
    for (const s of stockists) {
      if (!s.payout_upi_id && (s.contact_phone || s.phone)) {
        const phone = s.contact_phone || s.phone;
        s.payout_upi_id = `${phone}@okaxis`;
        stockistsModified = true;
      }
    }
    if (stockistsModified) {
      if (dbInterface && typeof dbInterface.saveTable === 'function') {
        await dbInterface.saveTable('stockists', stockists);
      } else {
        await saveTable('stockists', stockists);
      }
    }

    let repairedOrdersCount = 0;
    const targetOrderIds = new Set();

    for (const o of orders) {
      if (['HELD', 'COD'].includes(o.payment_status) && !['DELIVERED', 'CANCELLED'].includes(o.status)) {
        o.payment_method = 'PAY_AT_HANDOVER';
        o.payment_status = 'UNPAID';
        targetOrderIds.add(o.id);
        repairedOrdersCount++;
        if (dbInterface && typeof dbInterface.updateRow === 'function') {
          await dbInterface.updateRow('orders', o.id, o);
        } else {
          await updateRow('orders', o.id, o);
        }
      }
    }

    let removedSplitCount = 0;
    for (const sp of splitPayouts) {
      if (targetOrderIds.has(sp.order_id) && sp.status === 'HELD') {
        removedSplitCount++;
        if (dbInterface && typeof dbInterface.deleteRow === 'function') {
          await dbInterface.deleteRow('split_payouts', sp.id);
        } else {
          await deleteRow('split_payouts', sp.id);
        }
      }
    }

    console.log(`[Data repair] Repaired ${repairedOrdersCount} order(s) to PAY_AT_HANDOVER/UNPAID; removed ${removedSplitCount} HELD split payout(s).`);
    return { repairedOrdersCount, removedSplitCount, removedHeldSplitsCount: removedSplitCount };
  } catch (e) {
    console.error('[Data repair] Error repairing pay-at-handover orders:', e);
    return { repairedOrdersCount: 0, removedSplitCount: 0, removedHeldSplitsCount: 0 };
  }
}

async function repairCancelledOrders(dbInterface) {
  try {
    const orders = dbInterface && typeof dbInterface.getTable === 'function'
      ? await dbInterface.getTable('orders')
      : await getTable('orders');
    const splitPayouts = dbInterface && typeof dbInterface.getTable === 'function'
      ? await dbInterface.getTable('split_payouts')
      : await getTable('split_payouts');
    const codLedger = dbInterface && typeof dbInterface.getTable === 'function'
      ? await dbInterface.getTable('cod_commission_ledger')
      : await getTable('cod_commission_ledger');

    const cancelledOrderIds = new Set(orders.filter(o => o.status === 'CANCELLED').map(o => o.id));

    let cancelledPayoutsCount = 0;
    for (const sp of splitPayouts) {
      if (cancelledOrderIds.has(sp.order_id) && sp.status !== 'CANCELLED' && !sp.is_paid) {
        sp.status = 'CANCELLED';
        cancelledPayoutsCount++;
        if (dbInterface && typeof dbInterface.updateRow === 'function') {
          await dbInterface.updateRow('split_payouts', sp.id, sp);
        } else {
          await updateRow('split_payouts', sp.id, sp);
        }
      }
    }

    let removedCodCount = 0;
    for (const cl of codLedger) {
      if (cancelledOrderIds.has(cl.order_id)) {
        removedCodCount++;
        if (dbInterface && typeof dbInterface.deleteRow === 'function') {
          await dbInterface.deleteRow('cod_commission_ledger', cl.id);
        } else {
          await deleteRow('cod_commission_ledger', cl.id);
        }
      }
    }

    let repairedRefundDueCount = 0;
    for (const o of orders) {
      if (o.payment_status === 'REFUND_DUE') {
        const receivedMoney = Boolean(o.payment_received_method || o.paid_at || o.payment_method === 'ONLINE');
        if (!receivedMoney) {
          o.payment_status = 'CANCELLED_UNPAID';
          o.refund_amount = 0;
          repairedRefundDueCount++;
          if (dbInterface && typeof dbInterface.updateRow === 'function') {
            await dbInterface.updateRow('orders', o.id, o);
          } else {
            await updateRow('orders', o.id, o);
          }
        }
      } else if (o.status === 'CANCELLED' && o.payment_status === 'UNPAID') {
        o.payment_status = 'CANCELLED_UNPAID';
        o.refund_amount = 0;
        if (dbInterface && typeof dbInterface.updateRow === 'function') {
          await dbInterface.updateRow('orders', o.id, o);
        } else {
          await updateRow('orders', o.id, o);
        }
      }
    }

    console.log(`[Data repair] Cancelled ${cancelledPayoutsCount} open payout(s) for cancelled orders; converted ${repairedRefundDueCount} unpaid REFUND_DUE order(s) to CANCELLED_UNPAID.`);
    return { cancelledPayoutsCount, repairedRefundDueCount, removedCodCount };
  } catch (e) {
    console.error('[Data repair] Error repairing cancelled orders:', e);
    return { cancelledPayoutsCount: 0, repairedRefundDueCount: 0, removedCodCount: 0 };
  }
}

function unescapeHtml(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/&#x27;/gi, "'");
}

async function repairHtmlEscapedUserFields(dbInterface) {
  try {
    const users = dbInterface && typeof dbInterface.getTable === 'function'
      ? await dbInterface.getTable('users')
      : await getTable('users');

    let repairedCount = 0;
    const pattern = /&(?:amp|lt|gt|quot|#0*39|#x27);/i;

    for (const u of users) {
      let changed = false;
      const patch = {};

      if (typeof u.name === 'string' && pattern.test(u.name)) {
        patch.name = unescapeHtml(u.name);
        u.name = patch.name;
        changed = true;
      }
      if (typeof u.address === 'string' && pattern.test(u.address)) {
        patch.address = unescapeHtml(u.address);
        u.address = patch.address;
        changed = true;
      }

      if (changed) {
        repairedCount++;
        if (dbInterface && typeof dbInterface.updateRow === 'function') {
          await dbInterface.updateRow('users', u.id, patch);
        } else {
          await updateRow('users', u.id, patch);
        }
      }
    }

    console.log(`[Startup Repair] Unescaped HTML entities in names/addresses for ${repairedCount} user(s).`);
    return repairedCount;
  } catch (e) {
    console.error('[Startup Repair] Error unescaping user names/addresses:', e);
    return 0;
  }
}

let initPromise = null;

async function init() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    if (process.env.DATABASE_URL) {
      pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.DATABASE_URL.includes('sslmode=require') ? { rejectUnauthorized: false } : false
      });
      isMemMode = false;
    } else {
      process.env.POSTGRES_MODE = process.env.POSTGRES_MODE || 'mem';
      const { newDb } = require('pg-mem');
      const memDb = newDb();
      const adapter = memDb.adapters.createPg();
      pool = new adapter.Pool();
      isMemMode = true;
    }

    const dbInterface = { query, getTable, insertRow, updateRow, deleteRow, saveTable };
    await migrations.runMigrations(dbInterface);

    if (isMemMode && process.env.DEV_LAUNCHER === 'true' && process.env.SEED_MODE === 'test') {
      console.warn('[DB] seed/test mode: dev-db.json will not be read or written');
    }
    const dbFile = getDevDbFilePath();
    let loadedFromDisk = false;

    if (canUseDevDbFile() && fs.existsSync(dbFile)) {
      try {
        const savedData = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
        for (const table of Object.keys(savedData)) {
          for (const row of savedData[table]) {
            try {
              if (table === 'products') delete row.is_active;
              const keys = Object.keys(row);
              if (keys.length === 0) continue;
              const cols = keys.map(k => `"${k}"`).join(', ');
              const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
              const jsonbCols = ['before', 'after', 'before_state', 'after_state', 'rules_fired', 'metric_values', 'details', 'active_regions', 'service_types', 'items'];
              const values = keys.map(k => {
                const val = row[k];
                if (val !== null && val !== undefined && jsonbCols.includes(k)) return JSON.stringify(val);
                if (val !== null && typeof val === 'object' && !(val instanceof Date)) return JSON.stringify(val);
                return val;
              });
              await query(`INSERT INTO ${table} (${cols}) VALUES (${placeholders})`, values);
            } catch (e) {
              // ignore
            }
          }
        }
        loadedFromDisk = true;
      } catch (err) {
        console.error('Failed to load dev-db.json', err);
      }
    }

    if (!loadedFromDisk) {
      const seedMode = process.env.SEED_MODE || 'production';
      if (seedMode === 'production') {
        console.log('[Seed] SEED_MODE=production — starting with an empty database.');
      } else {
        console.log(`[Seed] SEED_MODE=${seedMode} — starting with test seed data.`);
      }

      // Check if DB has users
      const checkRes = await query('SELECT COUNT(*) as count FROM users');
      const count = parseInt(checkRes.rows[0].count, 10);
      if (count === 0 && seedMode === 'test') {
        await seedRunner.seedDatabase(dbInterface);
        await backfillReferralCodes(dbInterface);
      }
    }

    await dedupeStockists(dbInterface);
    await normalizeClosingTimes(dbInterface);
    await repairProductRegions(dbInterface);
    await repairStockistVendors(dbInterface);
    await repairReleasedUsers(dbInterface);
    await repairPayAtHandoverOrders(dbInterface);
    await repairCancelledOrders(dbInterface);
    await repairHtmlEscapedUserFields(dbInterface);
  })();
  return initPromise;
}

async function resetForTest() {
  const tables = [
    'tenants', 'users', 'regions', 'stockists', 'products', 'orders', 'points_ledger',
    'inventory', 'stockist_inventory', 'order_items', 'split_payouts', 'payment_ledger',
    'cod_commission_ledger', 'commission_rates', 'stockist_commission_rates',
    'points_earn_config', 'anomaly_logs', 'stockist_vendors', 'vendors', 'partner_leads',
    'fraud_reports', 'admin_audit_log', 'commission_config', 'product_bill_photos',
    'partners', 'partner_regions', 'partner_packages', 'partner_users',
    'customer_partner_bindings', 'redemption_approvals', 'partner_feedback',
    'partner_notifications', 'notifications', 'feedback_reports', 'user_blacklist', 'support_tickets',
    'stockist_cod_commissions', 'registration_flags', 'support_settings'
  ];

  for (const table of tables) {
    await query(`DELETE FROM ${table}`);
    replaceSeq.set(table, (replaceSeq.get(table) || 0) + 1);
  }

  const dbInterface = { query, getTable, insertRow, updateRow, deleteRow, saveTable };
  const seedMode = process.env.SEED_MODE || 'production';
  if (seedMode === 'test') {
    await seedRunner.seedDatabase(dbInterface);
    await backfillReferralCodes(dbInterface);
    await dedupeStockists(dbInterface);
    await normalizeClosingTimes(dbInterface);
    await repairProductRegions(dbInterface);
    await repairStockistVendors(dbInterface);
    await repairReleasedUsers(dbInterface);
    await repairPayAtHandoverOrders(dbInterface);
    await repairCancelledOrders(dbInterface);
    await repairHtmlEscapedUserFields(dbInterface);
  }
}

async function close() {
  if (pool && pool.end) {
    await pool.end();
  }
  pool = null;
}

// Rows handed out by getTable() remember the snapshot they came from, so that
// saveTable() can write back only what the caller changed instead of
// rewriting the whole table (which lost rows under concurrent requests).
const rowOrigins = new WeakMap(); // row object -> { table, snapshot, json }
const SNAPSHOT = Symbol('snapshot');
const replaceSeq = new Map(); // table -> count of full (snapshot-less) replaces
const tableOrderCache = new Map(); // table -> deterministic ORDER BY clause

async function getTableOrderClause(tableName, client = null) {
  if (isMemMode) return '';
  if (tableOrderCache.has(tableName)) return tableOrderCache.get(tableName);
  let clause = '';
  try {
    const colRes = await query(
      `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 AND column_name IN ('created_at', 'id')`,
      [tableName],
      client
    );
    const cols = new Set(colRes.rows.map(r => r.column_name));
    if (cols.has('created_at') && cols.has('id')) {
      clause = ' ORDER BY created_at ASC NULLS FIRST, id ASC';
    } else if (cols.has('id')) {
      clause = ' ORDER BY id ASC';
    } else if (cols.has('created_at')) {
      clause = ' ORDER BY created_at ASC NULLS FIRST';
    }
  } catch (e) {
    clause = '';
  }
  tableOrderCache.set(tableName, clause);
  return clause;
}

async function getTable(tableName, client = null) {
  const orderClause = await getTableOrderClause(tableName, client);
  const res = await query(`SELECT * FROM ${tableName}${orderClause}`, [], client);
  const rows = res.rows.map(normalizeRow);
  const snapshot = { table: tableName, ids: new Set(), deleted: new Set(), seq: replaceSeq.get(tableName) || 0 };
  for (const row of rows) {
    if (row.id === undefined || row.id === null) continue;
    snapshot.ids.add(row.id);
    rowOrigins.set(row, { table: tableName, snapshot, json: JSON.stringify(row) });
  }
  Object.defineProperty(rows, SNAPSHOT, { value: snapshot, enumerable: false });
  return rows;
}

async function saveTable(tableName, rows) {
  if (tableName === 'points_ledger') {
    throw new Error('points_ledger is append-only');
  }
  return withLock(tableName, async () => {
    // Work out which getTable() snapshots the caller started from.
    const snapshots = new Set();
    if (rows[SNAPSHOT]) snapshots.add(rows[SNAPSHOT]);
    for (const row of rows) {
      const origin = row && rowOrigins.get(row);
      if (origin && origin.table === tableName) snapshots.add(origin.snapshot);
    }

    const inputIds = new Set(rows.map(r => r && r.id).filter(id => id !== undefined && id !== null));

    let toDelete;
    if (snapshots.size > 0) {
      // Delete only rows the caller saw and then removed; rows inserted by
      // other requests after the snapshot was taken are left alone.
      toDelete = new Set();
      for (const snap of snapshots) {
        for (const id of snap.ids) {
          if (!inputIds.has(id)) {
            toDelete.add(id);
            snap.ids.delete(id);
            snap.deleted.add(id);
          }
        }
      }
    } else {
      // No snapshot to diff against: fall back to replace semantics.
      const current = await query(`SELECT id FROM ${tableName}`);
      toDelete = new Set(current.rows.map(r => r.id).filter(id => !inputIds.has(id)));
      if (toDelete.size > 0) replaceSeq.set(tableName, (replaceSeq.get(tableName) || 0) + 1);
    }
    for (const id of toDelete) {
      await query(`DELETE FROM ${tableName} WHERE id = $1`, [id]);
    }

    // Snapshots taken before a full replace may hold rows that no longer exist.
    let existingIds = null;
    const seq = replaceSeq.get(tableName) || 0;
    for (const row of rows) {
      if (!row) continue;
      const origin = rowOrigins.get(row);
      if (origin && origin.table === tableName && origin.snapshot.seq !== seq) {
        if (!existingIds) {
          existingIds = new Set((await query(`SELECT id FROM ${tableName}`)).rows.map(r => r.id));
        }
        if (!existingIds.has(row.id)) origin.snapshot.deleted.add(row.id);
      }
      if (origin && origin.table === tableName) {
        if (origin.snapshot.deleted.has(row.id)) {
          // Removed by an earlier save from this same snapshot and now put back.
          origin.snapshot.deleted.delete(row.id);
          origin.snapshot.ids.add(row.id);
          await insertRow(tableName, { ...row });
          origin.json = JSON.stringify(row);
          continue;
        }
        if (JSON.stringify(row) === origin.json) continue; // unchanged
        // Write only the changed fields so concurrent edits to other fields survive.
        const before = JSON.parse(origin.json);
        const patch = {};
        for (const key of Object.keys(row)) {
          if (JSON.stringify(row[key]) !== JSON.stringify(before[key])) patch[key] = row[key];
        }
        const updated = await updateRow(tableName, row.id, patch);
        if (!updated) await insertRow(tableName, { ...row });
        origin.json = JSON.stringify(row);
        continue;
      }
      if (row.id !== undefined && row.id !== null) {
        const exists = await query(`SELECT 1 FROM ${tableName} WHERE id = $1`, [row.id]);
        if (exists.rows.length > 0) {
          await updateRow(tableName, row.id, { ...row });
          continue;
        }
      }
      await insertRow(tableName, { ...row });
    }
    scheduleSave();
  });
}

const jsonbCols = ['before', 'after', 'before_state', 'after_state', 'rules_fired', 'metric_values', 'details', 'active_regions', 'service_types', 'items'];

async function insertRow(tableName, row, client = null) {
  if (tableName === 'users' && !row.referral_code) {
    const existingUsers = await getTable('users', client);
    const existingCodes = new Set(existingUsers.map(u => u.referral_code).filter(Boolean));
    let code = generateRandomReferralCode();
    while (existingCodes.has(code)) {
      code = generateRandomReferralCode();
    }
    row.referral_code = code;
  }

  if (['stockists', 'partners', 'vendors'].includes(tableName) && row.phone !== undefined) {
    if (row.contact_phone === undefined) row.contact_phone = row.phone;
    delete row.phone;
  }
  if (tableName === 'stockists') {
    delete row.updated_at;
  }

  const keys = Object.keys(row);
  if (keys.length === 0) throw new Error('Cannot insert empty row');

  const cols = keys.map(k => `"${k}"`).join(', ');
  const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
  const values = keys.map(k => {
    const val = row[k];
    if (val !== null && val !== undefined && jsonbCols.includes(k)) {
      return JSON.stringify(val);
    }
    if (val !== null && typeof val === 'object' && !(val instanceof Date)) {
      return JSON.stringify(val);
    }
    return val;
  });

  const sql = `INSERT INTO ${tableName} (${cols}) VALUES (${placeholders}) RETURNING *`;
  const res = await query(sql, values, client);
  scheduleSave();
  return normalizeRow(res.rows[0]);
}

async function updateRow(tableName, id, patch, client = null) {
  if (tableName === 'points_ledger') {
    const allowed = Object.keys(patch).every(k => k === 'billing_sync_status' || k === 'id');
    if (!allowed) {
      throw new Error('points_ledger is append-only (except for billing_sync_status)');
    }
  }
  if (['stockists', 'partners', 'vendors'].includes(tableName) && patch.phone !== undefined) {
    if (patch.contact_phone === undefined) patch.contact_phone = patch.phone;
    delete patch.phone;
  }
  if (tableName === 'stockists') {
    delete patch.updated_at;
  }

  const keys = Object.keys(patch).filter(k => k !== 'id');
  if (keys.length === 0) {
    const existing = await query(`SELECT * FROM ${tableName} WHERE id = $1`, [id], client);
    return normalizeRow(existing.rows[0]);
  }

  const setClauses = keys.map((k, i) => `"${k}" = $${i + 1}`).join(', ');
  const values = keys.map(k => {
    const val = patch[k];
    if (val !== null && val !== undefined && jsonbCols.includes(k)) {
      return JSON.stringify(val);
    }
    if (val !== null && typeof val === 'object' && !(val instanceof Date)) {
      return JSON.stringify(val);
    }
    return val;
  });
  values.push(id);

  const sql = `UPDATE ${tableName} SET ${setClauses} WHERE id = $${values.length} RETURNING *`;
  const res = await query(sql, values, client);
  scheduleSave();
  return normalizeRow(res.rows[0]);
}

async function deleteRow(tableName, id, client = null) {
  if (tableName === 'points_ledger') {
    throw new Error('points_ledger is append-only');
  }

  const res = await query(`DELETE FROM ${tableName} WHERE id = $1 RETURNING *`, [id], client);
  scheduleSave();
  return normalizeRow(res.rows[0]);
}

async function transaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const tx = {
      query: (sql, params) => query(sql, params, client),
      getTable: (tableName) => getTable(tableName, client),
      insertRow: (tableName, row) => insertRow(tableName, row, client),
      updateRow: (tableName, id, patch) => updateRow(tableName, id, patch, client),
      deleteRow: (tableName, id) => deleteRow(tableName, id, client)
    };
    const res = await fn(tx);
    await client.query('COMMIT');
    return res;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function getAll() {
  const tables = [
    'tenants', 'users', 'regions', 'stockists', 'products', 'orders', 'points_ledger',
    'inventory', 'stockist_inventory', 'order_items', 'split_payouts', 'payment_ledger',
    'cod_commission_ledger', 'commission_rates', 'stockist_commission_rates',
    'points_earn_config', 'anomaly_logs', 'stockist_vendors', 'vendors', 'partner_leads',
    'fraud_reports', 'admin_audit_log', 'commission_config', 'product_bill_photos',
    'partners', 'partner_regions', 'partner_packages', 'partner_users',
    'customer_partner_bindings', 'redemption_approvals', 'partner_feedback',
    'partner_notifications', 'notifications', 'feedback_reports', 'user_blacklist', 'support_tickets',
    'stockist_cod_commissions', 'support_settings'
  ];

  const db = {};
  for (const table of tables) {
    db[table] = await getTable(table);
  }
  return db;
}

module.exports = {
  init,
  resetForTest,
  close,
  query,
  getTable,
  saveTable,
  insertRow,
  updateRow,
  deleteRow,
  transaction,
  getAll,
  repairProductRegions,
  repairStockistVendors,
  repairReleasedUsers,
  repairPayAtHandoverOrders,
  repairCancelledOrders,
  repairHtmlEscapedUserFields,
  unescapeHtml,
  canUseDevDbFile,
  scheduleSave
};
