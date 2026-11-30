const db = require('../../db');
const { requireAuth } = require('../../lib/authz');
const { appendAudit } = require('../../lib/audit');
const {
  _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');
const {
  apiRateLimitMap, loginRateLimitMap, otpRateLimitMap, otpHourlyLimitMap,
  loginPasswordFailedAttempts, otpRequestAttempts, resetTokens
} = require('../../lib/rate-limits');
const outbox = require('../../lib/outbox');
const integrations = require('../../lib/integrations');
const emailHelper = require('../../lib/email');
const smsHelper = require('../../lib/sms');

const { _processReferralBonusOnDelivery } = require('../../services/orders');

function registerPreGateDevtoolsRoutes(app) {
app.get('/api/admin/outbox', requireAuth, async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const channel = req.query.channel;
  const messages = outbox.getOutbox({ channel });
  return res.json({ success: true, messages });
});

app.post('/api/admin/outbox/clear', requireAuth, async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  outbox.clearOutbox();
  return res.json({ success: true, message: 'Outbox cleared' });
});

app.get('/api/admin/integrations', requireAuth, async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const status = integrations.getIntegrationsStatus();
  return res.json({
    success: true,
    integrations: status,
    database_reset: {
      enabled: integrations.isDbResetAllowed(),
      status_text: integrations.getDbResetStatusText()
    }
  });
});
}

function registerDevtoolsRoutes(app) {
app.post('/api/admin/reset-db', async (req, res) => {
  const actingUserId = req.user?.userId || req.user?.id || null;
  const actingRole = req.user?.role || null;
  const isDevMode = process.env.NODE_ENV !== 'production' && req.headers['x-node-env'] !== 'production';
  const isAllowReset = process.env.ALLOW_DB_RESET === 'true';
  const isAdmin = actingRole === 'ADMIN';
  const envMod = require('../../lib/env');
  const isTestEnv = envMod.isTestEnv();
  const isDevLauncher = process.env.DEV_LAUNCHER === 'true';
  const hasRealDb = Boolean(process.env.DATABASE_URL);
  const isInMemoryTestDb = isTestEnv && !isDevLauncher && !hasRealDb;

  if (!isAdmin || !isDevMode || !isAllowReset || !isInMemoryTestDb) {
    let reason = '';
    if (!actingUserId) {
      reason = 'Unauthenticated caller';
    } else if (!isAdmin) {
      reason = `Caller role is ${actingRole}, required ADMIN`;
    } else if (!isDevMode) {
      reason = 'Server is in production mode';
    } else if (!isAllowReset) {
      reason = 'ALLOW_DB_RESET is not enabled';
    } else if (!isInMemoryTestDb) {
      reason = 'Not running on the in-memory test database';
    }

    await appendAudit(
      req,
      'RESET_DB_REFUSED',
      'system',
      'database',
      null,
      { result: 'REFUSED', reason, user_id: actingUserId, role: actingRole },
      reason
    );

    return res.status(403).json({
      error: 'Forbidden',
      message: 'Database reset is disabled or caller is not authorized.'
    });
  }

  await db.resetForTest();
  emailHelper.clearMockOutbox();
  smsHelper.clearMockOutbox();
  loginPasswordFailedAttempts.clear();
  otpRequestAttempts.clear();
  resetTokens.clear();
  apiRateLimitMap.clear();
  loginRateLimitMap.clear();
  otpRateLimitMap.clear();
  otpHourlyLimitMap.clear();

  await appendAudit(
    req,
    'RESET_DB_ALLOWED',
    'system',
    'database',
    null,
    { result: 'ALLOWED', user_id: actingUserId, role: actingRole },
    'Database reset executed successfully'
  );

  return res.json({ success: true, message: 'Database reset successfully.' });
});

app.post('/api/admin/clear-rate-limits', (req, res) => {
  if (process.env.NODE_ENV === 'production' || req.headers['x-node-env'] === 'production') {
    return res.status(403).json({ error: 'Not allowed in production' });
  }
  apiRateLimitMap.clear();
  loginRateLimitMap.clear();
  otpRateLimitMap.clear();
  otpHourlyLimitMap.clear();
  loginPasswordFailedAttempts.clear();
  otpRequestAttempts.clear();
  resetTokens.clear();
  return res.json({ success: true, message: 'Rate limits cleared' });
});

app.post('/api/admin/override-table', async (req, res) => {
  const { table, id, patch } = req.body;
  if (!table || !id || !patch) return res.status(400).json({ error: 'Missing table, id, or patch' });
  const updated = await db.updateRow(table, id, patch);
  if (table === 'orders' && patch.status === 'DELIVERED') {
    await _processReferralBonusOnDelivery(updated);
  }
  return res.json({ success: true, row: updated });
});

app.post('/api/admin/insert-table', async (req, res) => {
  const { table, row } = req.body;
  if (!table || !row) return res.status(400).json({ error: 'Missing table or row' });
  const rows = await db.getTable(table);
  const newRow = { id: row.id || require('crypto').randomUUID(), created_at: new Date().toISOString(), ...row };
  rows.push(newRow);
  await db.saveTable(table, rows);
  return res.json({ success: true, row: newRow });
});

app.all(['/api/inspector', '/api/inspector/*', '/api/admin/inspector', '/api/admin/inspector/*'], async (req, res) => {
  const isDevAllowed = process.env.SEED_MODE === 'test' || process.env.NODE_ENV !== 'production';
  if (!isDevAllowed) {
    return res.status(403).json({ error: 'Forbidden', message: 'Inspector endpoint disabled in production' });
  }
  const tables = ['users', 'orders', 'products', 'stockists', 'vendors', 'regions', 'points_ledger'];
  const summary = {};
  for (const t of tables) {
    try {
      const data = await db.getTable(t);
      summary[t] = Array.isArray(data) ? data.length : 0;
    } catch {
      summary[t] = 0;
    }
  }
  return res.json({ status: 'ok', tables: summary });
});
}

module.exports = { registerPreGateDevtoolsRoutes, registerDevtoolsRoutes };
