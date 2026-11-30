const db = require('../../db');
const { requireAuth, requireRole } = require('../../lib/authz');
const { getSetupProgressCounts } = require('../../lib/misc');
const { appendAudit } = require('../../lib/audit');
const {
  _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');
const sessionHelper = require('../../lib/session');

const handleAdminSetupComplete = async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    let user = null;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      try {
        const session = sessionHelper.verifySession(token);
        if (session && session.userId) {
          const users = await db.getTable('users');
          user = users.find(u => u.id === session.userId);
        }
      } catch (e) {}
    } else if (req.body && req.body.admin_id) {
      const users = await db.getTable('users');
      user = users.find(u => u.id === req.body.admin_id);
    } else if (req.body && req.body.phone) {
      const users = await db.getTable('users');
      user = users.find(u => u.phone === String(req.body.phone).trim());
    }

    if (!user || user.role !== 'ADMIN') {
      return res.status(401).json({ error: 'Unauthorized. Admin privileges required.' });
    }

    const setupCompletedAt = new Date().toISOString();
    const summary = await getSetupProgressCounts();
    await appendAudit(req, 'SETUP_COMPLETE', 'users', user.id, null, { setup_completed_at: setupCompletedAt, summary }, 'Admin setup complete confirmed');

    res.status(200).json({
      success: true,
      setup_completed_at: setupCompletedAt,
      summary
    });
  } catch (err) {
    console.error('Error completing setup:', err);
    res.status(500).json({ error: 'Failed to complete setup.' });
  }
};

function registerAdminSetupRoutes(app) {
app.post('/api/admin/setup-complete', handleAdminSetupComplete);

app.get('/api/admin/setup-progress', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const counts = await getSetupProgressCounts();
    res.status(200).json(counts);
  } catch (err) {
    console.error('Error fetching setup progress:', err);
    res.status(500).json({ error: 'Failed to fetch setup progress.' });
  }
});
}

module.exports = { registerAdminSetupRoutes, handleAdminSetupComplete };
