const { types } = require('pg');
const { dbModule, assert } = require('../lib/harness.js');
const { latestBy } = require('../../lib/misc');
const integrations = require('../../lib/integrations');

module.exports = async function section() {
  console.log('\n--- 27. PostgreSQL Numeric Types, Row Ordering & *_test Reset Guard ---');

  // 1. pg type parsers registered for NUMERIC (1700) and INT8 (20)
  const numericParser = types.getTypeParser(1700);
  const int8Parser = types.getTypeParser(20);
  assert(numericParser('120.00') === 120 && numericParser(null) === null, 'pg OID 1700 parser converts NUMERIC strings to float');
  assert(int8Parser('42') === 42 && int8Parser(null) === null, 'pg OID 20 parser converts INT8 strings to integer');

  // 2. Order money columns come back as numbers, not strings
  const orders = await dbModule.getTable('orders');
  assert(orders.length > 0, 'Orders table has rows for type check');
  const sampleOrder = orders[0];
  assert(typeof sampleOrder.total_price === 'number', 'order.total_price is a JS number');
  assert(typeof sampleOrder.subtotal === 'number', 'order.subtotal is a JS number');
  assert(typeof sampleOrder.platform_commission === 'number', 'order.platform_commission is a JS number');

  // 3. COUNT(*) query returns a JS number
  const cntRes = await dbModule.query('SELECT COUNT(*) AS cnt FROM orders');
  assert(cntRes.rows.length === 1 && typeof cntRes.rows[0].cnt === 'number', 'COUNT(*) returns a JS number');

  // 4. latestBy picks newest rate regardless of array order, with id tie-breaker
  const rates = [
    { id: 'scr-new', stockist_id: 's1', rate_percent: 15, created_at: '2026-12-01T10:00:00.000Z' },
    { id: 'scr-old', stockist_id: 's1', rate_percent: 8, created_at: '2026-11-01T10:00:00.000Z' },
    { id: 'scr-mid', stockist_id: 's1', rate_percent: 12, created_at: '2026-11-15T10:00:00.000Z' }
  ];
  assert(latestBy(rates, 'created_at').rate_percent === 15, 'latestBy picks newest rate when newest is first');
  assert(latestBy([rates[1], rates[0], rates[2]], 'created_at').rate_percent === 15, 'latestBy picks newest rate when shuffled');
  const tied = [
    { id: 'scr-b', rate_percent: 14, created_at: '2026-12-01T10:00:00.000Z' },
    { id: 'scr-a', rate_percent: 10, created_at: '2026-12-01T10:00:00.000Z' }
  ];
  assert(latestBy(tied, 'created_at').id === 'scr-b', 'latestBy tie-breaks deterministically by id descending');

  // 5. isDbResetAllowed() helper cases for real DATABASE_URL
  const savedEnv = {
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV,
    ALLOW_DB_RESET: process.env.ALLOW_DB_RESET,
    SEED_MODE: process.env.SEED_MODE,
    DEV_LAUNCHER: process.env.DEV_LAUNCHER
  };
  try {
    process.env.ALLOW_DB_RESET = 'true';
    process.env.SEED_MODE = 'test';
    delete process.env.DEV_LAUNCHER;

    process.env.NODE_ENV = 'test';
    process.env.DATABASE_URL = 'postgres://postgres:postgres@localhost:5432/beniffy';
    assert(integrations.isDbResetAllowed() === false, 'isDbResetAllowed() refuses non-_test DB name (beniffy)');

    process.env.DATABASE_URL = 'postgres://postgres:postgres@localhost:5432/beniffy_test';
    assert(integrations.isDbResetAllowed() === true, 'isDbResetAllowed() allows *_test DB (beniffy_test) in test env');

    process.env.NODE_ENV = 'production';
    assert(integrations.isDbResetAllowed() === false, 'isDbResetAllowed() refuses *_test DB when NODE_ENV=production');
  } finally {
    for (const [k, v] of Object.entries(savedEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
};
