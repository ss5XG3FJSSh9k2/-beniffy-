const express = require('express');
const webpush = require('web-push');

let VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
let VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
  const vapidKeys = webpush.generateVAPIDKeys();
  VAPID_PUBLIC_KEY = vapidKeys.publicKey;
  VAPID_PRIVATE_KEY = vapidKeys.privateKey;
  console.log('Generated ephemeral VAPID keys for local testing');
}
webpush.setVapidDetails(
  'mailto:support@beniffy.com',
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
);



require('express-async-errors');
const cors = require('cors');
const db = require('./db');

// BF-SEC-3 Helpers



const r2 = require('./lib/r2');
const integrations = require('./lib/integrations');

const app = express();

const {
  escapeHtml, unescapeHtml, sanitizePlainText
} = require('./lib/validation');
const {
  otpRateLimitMap, otpHourlyLimitMap,
  checkOtpRateLimit, clearOtpRateLimit
} = require('./lib/rate-limits');
const {
  getCustomerVisibleProducts, findStockistOwner,
  getCustomerVisibility, isCustomerVisible, setMainWholesaler
} = require('./services/stockists');
const {
  getCommissionConfig, calculatePartnerPayout, calculateSettlement,
  _processReferralBonusOnDelivery, _sendOrderConfirmedSms, _sendOrderReadySms,
  _creditPointsOnDelivery
} = require('./services/orders');
const {
  assertNoDuplicateRoutes: checkDuplicateRoutes,
  reportMalformedPhones, assertProductionConfig
} = require('./lib/startup-checks');
const assertNoDuplicateRoutes = (appToTest) => checkDuplicateRoutes(appToTest, app);

// Boot-Time Missing-Config Warnings (Part 3.1) — kept in server.js for regression test #539/#540
function checkConfigWarnings() {
  if (!process.env.DATABASE_URL) {
    console.log('[Config] WARNING: DATABASE_URL missing. Set DATABASE_URL for production or fallback to mem in dev.');
  }
  if (!process.env.JWT_SECRET) {
    console.log('[Config] WARNING: JWT_SECRET missing. Set JWT_SECRET for production.');
  }
  if (!process.env.EMAIL_MOCK && !process.env.SENDGRID_API_KEY) {
    console.log('[Config] WARNING: Email delivery disabled. Set EMAIL_MOCK=true for dev, or SENDGRID_API_KEY for production.');
  }
  if (!process.env.SMS_MOCK && !process.env.MSG91_AUTH_KEY) {
    console.log('[Config] WARNING: SMS delivery disabled. Set SMS_MOCK=true for dev, or MSG91_AUTH_KEY for production.');
  }
  if (!process.env.R2_MOCK && !process.env.R2_ACCESS_KEY_ID) {
    console.log('[Config] WARNING: R2 storage disabled. Set R2_MOCK=true for dev, or R2_ACCESS_KEY_ID for production.');
  }
}
if (process.env.NODE_ENV === 'production') {
  const allowed = (process.env.CORS_ORIGINS || '').split(',').map(s => s.trim());
  app.use(cors({ origin: (origin, cb) => {
    if (!origin || allowed.includes(origin)) cb(null, true);
    else cb(new Error('Not allowed by CORS'));
  }}));
} else {
  app.use(cors());
}
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.set('trust proxy', parseInt(process.env.TRUST_PROXY_HOPS || '0', 10));

const securityHeaders = require('./middleware/security-headers');
const appLang = require('./middleware/app-lang');
const apiRateLimit = require('./middleware/api-rate-limit');
const authContext = require('./middleware/auth-context');
const adminGate = require('./middleware/admin-gate');
const errorHandler = require('./middleware/error-handler');

// Request language detection & API message translation middleware
app.use(appLang);

// Security Headers & HTTPS Redirect Middleware (Item 20)
app.use(securityHeaders);

// Rate limiting state (Items 11, 13, 14)

// General API Rate Limiting Middleware (Item 14) - 100 req/min per IP
app.use('/api/', apiRateLimit);

// Server-Side Auth Verification Middleware (Item 6, Issue 1 KYC Gate)
app.use(authContext);

// HTTP Request Logging Middleware (Part 3.3) — kept in server.js for regression test #536
app.use((req, res, next) => {
  const start = Date.now();
  const rawPath = req.path || req.originalUrl?.split('?')[0] || req.url?.split('?')[0];
  res.on('finish', () => {
    const duration = Date.now() - start;
    const isoString = new Date().toISOString();
    console.log(`[HTTP] ${isoString} ${req.method} ${rawPath} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// Health Check Endpoint (Part 3.2)
const { registerHealthConfigRoutes, registerVapidConfigRoute, registerPostErrorConfigRoutes } = require('./routes/health-config');
const { registerAuthRoutes } = require('./routes/auth');
const { registerUserRoutes } = require('./routes/users');
const { registerSetupRoutes } = require('./routes/setup');
const { registerKycRoutes } = require('./routes/kyc');
const { registerPreAdminProductRoutes, registerPostAdminProductRoutes } = require('./routes/products');
const { registerBillsImagesRoutes } = require('./routes/bills-images');
const { registerStockistRoutes } = require('./routes/stockist');
const { registerOrderCreateRoutes } = require('./routes/orders-create');
const { registerOrderRoutes } = require('./routes/orders');
const { registerPaymentRoutes } = require('./routes/payments');
const { registerLedgerRoutes } = require('./routes/ledger');
const { registerFeedbackRoutes } = require('./routes/feedback');
const { registerCustomerRoutes } = require('./routes/customer');
const { registerPartnerLeadRoutes } = require('./routes/partner-leads');
const { registerTestRoutes } = require('./routes/test-routes');
const { registerPartnerAuthRoutes } = require('./routes/partner-auth');
const { registerPartnerRoutes } = require('./routes/partner');
const { registerPartnerProfileRoutes } = require('./routes/partner-profile');
const { registerRegionRoutes } = require('./routes/regions');
const { registerNotificationRoutes } = require('./routes/notifications');
registerHealthConfigRoutes(app);
registerAuthRoutes(app);
registerUserRoutes(app);
registerKycRoutes(app);
registerPreAdminProductRoutes(app);
const { registerAdminSetupRoutes, handleAdminSetupComplete } = require('./routes/admin/setup');
const { registerPreGateDevtoolsRoutes, registerDevtoolsRoutes } = require('./routes/admin/devtools');
const { registerAdminOrdersTransactionsRoutes, registerAdminBillPhotosRoutes } = require('./routes/admin/orders-transactions');
const { registerAdminPayoutsCommissionRoutes } = require('./routes/admin/payouts-commission');
const { registerAdminKycBlacklistRoutes } = require('./routes/admin/kyc-blacklist');
const { registerAdminStockistRoutes } = require('./routes/admin/stockists');
const { registerAdminVendorRoutes } = require('./routes/admin/vendors');
const { registerAdminCustomerRoutes } = require('./routes/admin/customers');
const { registerAdminPartnerLeadRoutes } = require('./routes/admin/partner-leads');
const { registerAdminPartnerRoutes } = require('./routes/admin/partners');
const { registerAdminRedemptionsRewardsRoutes } = require('./routes/admin/redemptions-rewards');
const { registerAdminRegionsSettingsSupportRoutes } = require('./routes/admin/regions-settings-support');
const { registerAdminAnalyticsHealthAuditRoutes, registerAdminAnalyticsRoutes } = require('./routes/admin/analytics-health-audit');
registerPreGateDevtoolsRoutes(app);
registerAdminSetupRoutes(app);




// Boot-Time Missing-Config Warnings (Part 3.1)


const emailHelper = require('./lib/email');
const smsHelper = require('./lib/sms');

if (!r2.isR2Configured()) {
  console.warn('[Storage Warning] bill upload disabled. R2 not configured');
}

if (!emailHelper.isEmailConfigured()) {
  console.warn('email delivery disabled. Mock and SendGrid both off');
}

if (!smsHelper.isSmsConfigured()) {
  console.warn('[SMS Warning] SMS delivery disabled. Mock and real both off.');
}

// In-memory rate limiting and token stores

// Helper: sanitize user object (remove password_hash)

// In-memory OTP storage


// Helper to generate IDs

// Helper for IST Day Boundary

// Helper: append a payment ledger event (append-only audit)

// ----------------------------------------------------
// AUTH & SETUP ENDPOINTS
// ----------------------------------------------------

// POST /api/auth/verify-captcha (Item 12)

// GET /api/users/:id (Item 7, Item 19)

// GET /api/setup/status


// POST /api/admin/setup-complete and /api/setup/complete

registerSetupRoutes(app, { handleAdminSetupComplete });

// GET /api/admin/setup-progress (ADMIN only)

// Verify OTP & Login


// Serve KYC document photo

// Register new Stockist (PENDING KYC)

// ----------------------------------------------------
// PRODUCT & INVENTORY ENDPOINTS
// ----------------------------------------------------



// --- ADMIN GATE ---
app.use('/api/admin', adminGate);
registerAdminBillPhotosRoutes(app);

// GET /api/admin/bill-photos



// POST /api/admin/bill-photos/:id/verify

// POST /api/admin/bill-photos/:id/reject

// POST /api/admin/bill-photos/:id/signed-url

// GET /api/bills/* — serve mock bill image or redirect to signed URL
registerBillsImagesRoutes(app);
registerPostAdminProductRoutes(app);
registerStockistRoutes(app);
registerVapidConfigRoute(app, { VAPID_PUBLIC_KEY });
registerOrderCreateRoutes(app);
registerOrderRoutes(app);
registerPaymentRoutes(app);
registerLedgerRoutes(app);
registerFeedbackRoutes(app);
registerCustomerRoutes(app);
registerPartnerLeadRoutes(app);
registerTestRoutes(app);
registerPartnerAuthRoutes(app);
registerPartnerRoutes(app);
registerPartnerProfileRoutes(app);
registerRegionRoutes(app);
registerNotificationRoutes(app);
registerAdminOrdersTransactionsRoutes(app);
registerAdminPayoutsCommissionRoutes(app);
registerAdminKycBlacklistRoutes(app);
registerAdminStockistRoutes(app);
registerAdminVendorRoutes(app);
registerAdminCustomerRoutes(app);
registerAdminPartnerLeadRoutes(app);
registerAdminPartnerRoutes(app);
registerAdminRedemptionsRewardsRoutes(app);
registerAdminRegionsSettingsSupportRoutes(app);
registerAdminAnalyticsHealthAuditRoutes(app);
registerDevtoolsRoutes(app);
registerAdminAnalyticsRoutes(app);

// ----------------------------------------------------
// STOCKIST ENDPOINTS
// ----------------------------------------------------

// OPEN/CLOSED RULE (Issue 6):
// If closing <= opening, the shop is treated as closing after midnight (overnight shop).
// An overnight shop (e.g. 22:00 to 02:00) is open if currentTime >= opening OR currentTime < closing.
// A daytime shop (e.g. 09:00 to 21:00) is open if currentTime >= opening AND currentTime < closing.


// ----------------------------------------------------
// ORDER & PAYMENT SPLIT ENDPOINTS
// ----------------------------------------------------

// Helper: Settlement Engine
// Helper: Get Commission Config (STORE first, GLOBAL fallback)

// POST /api/orders & /api/orders/create — multi-store aware, slot-required, HELD payment, CONFIRMING state

// Internal: process referral bonus on first delivered order

// Get orders

// Web Push VAPID Key

// ----------------------------------------------------
// ADMIN — RELEASE SPLIT (idempotent)
// ----------------------------------------------------



// GET /api/admin/transactions — enriched with payment state

// GET /api/admin/cod-commission — per-stockist COD outstanding

// GET /api/admin/payment-ledger

// GET /api/admin/payouts - Unified payout queue

// GET /api/admin/partner-payouts

// POST /api/admin/partner-payouts/:partnerId/mark-paid

// POST /api/admin/payouts/mark-paid

// ----------------------------------------------------
// POINTS LEDGER & REDEMPTION ENDPOINTS
// ----------------------------------------------------


// ----------------------------------------------------
// FEEDBACK & REPORT ENDPOINTS
// ----------------------------------------------------



// ----------------------------------------------------
// ADMIN ENDPOINTS
// ----------------------------------------------------

// Commission Config (Part 5)










// KYC Approval Endpoint (Alias / explicit)

// Reject KYC (consolidated with legacy reject-with-appeal)

// Blacklist User Endpoint

// Admin Get Blacklist

// TESTER-39: Account Removal Endpoints



// Admin Restore Blacklisted/Rejected User to Pending

// Patch Stockist (Deactivate / Reactivate / Blacklist)

// COD Commission Tracking per stockist


// Self-service Phone Change Requests & Verification













// Admin: customer no-show count and reset




// GET /api/admin/vendors/load






// Partner Leads Routes





// Admin Audit Log GET

// Customer Fraud Report Submission

// Admin GET Fraud Reports



// Admin Update Fraud Report Status

// Admin Customers Endpoints












// Admin Stockists Endpoints











// Test helper endpoints for Mock Email Outbox

// 4.1 POST /api/admin/partners

// 4.2 POST /api/admin/partner-leads/:id/promote


// 4.3 GET /api/admin/partners

// 4.4 GET /api/admin/partners/:id

// 4.5 PATCH /api/admin/partners/:id

// 4.6 POST /api/admin/partners/:id/deactivate and /reactivate


// 4.7 POST /api/admin/partners/:id/service-types

// 4.8 Partner-regions CRUD




// 4.9 Partner-packages CRUD (Admin set)




// Partner-self Package Endpoints (/api/partner/packages)




// ==========================================
// ROUND P2 — REDEMPTION APPROVAL & HEALTH ENDPOINTS
// ==========================================

// 1.3 Admin Redemption Approvals Endpoints





// 1.4 Partner Endpoints (Session-authed)

// Part 4 — Admin Health Dashboard API

// --- Round P4a: Partner App Backend ---

// Part 1: Partner Dashboard Summary

// Admin Regions Management (BF5b)




// Public Region List (BF3 Fix)



// Part 5: Partner Notifications

// Reset DB

// Clear Rate Limits Endpoint (Dev Only)









// Admin Analytics Dashboard Endpoint




app.use(errorHandler);

process.on('unhandledRejection', (reason, p) => {
  console.error('[unhandledRejection]', reason);
});
process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err);
});

registerPostErrorConfigRoutes(app);


// Start Server
const PORT = process.env.PORT || 3001;
let serverInstance = null;
const readyPromise = db.init().then(async () => {
  const prodErrors = assertProductionConfig();
  if (prodErrors.length > 0) {
    prodErrors.forEach(e => console.error(e));
    process.exit(1);
  }
  checkConfigWarnings();
  assertNoDuplicateRoutes(app);
  reportMalformedPhones();

  if (process.env.SEED_MODE === 'test') {
    if (!process.env.TEST_SUITE) {
      console.warn('\n[WARNING] SEED_MODE=test was set by accident outside the test suite. This will load preset data!\n');
    }
    const users = await db.getTable('users');
    if (!users || users.length === 0) {
      console.error('\n[FATAL ERROR] SEED_MODE=test is set but the database is empty! The app must not run empty in test mode.\n');
      process.exit(1);
    }
  }

  if (process.env.NODE_ENV === 'production' && integrations.getPaymentsMode() === 'live') {
    const missingKeys = integrations.getMissingPaymentsKeys();
    if (missingKeys.length > 0) {
      console.error(`\n[FATAL ERROR] Production cannot start with PAYMENTS_MODE=live. Missing keys: ${missingKeys.join(', ')}\n`);
      process.exit(1);
    }
  }

  if (!serverInstance) {
    serverInstance = app.listen(PORT, '0.0.0.0', () => {
      console.log(`[Backend Server] ISP-Commerce Loyalty API listening on port ${PORT} (0.0.0.0)`);
    }).on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.log(`[Backend Server] Port ${PORT} already in use. Reusing active server instance.`);
      } else {
        console.error('Server listen error:', err);
      }
    });
  }
}).catch(err => {
  console.error('Failed to initialize DB server:', err);
});

module.exports = { 
  app, 
  calculateSettlement, 
  calculatePartnerPayout, 
  getCommissionConfig, 
  readyPromise, 
  assertNoDuplicateRoutes,
  clearOtpRateLimit,
  checkOtpRateLimit,
  otpRateLimitMap,
  otpHourlyLimitMap,
  getCustomerVisibleProducts,
  findStockistOwner,
  getCustomerVisibility,
  isCustomerVisible,
  setMainWholesaler,
  escapeHtml,
  unescapeHtml,
  sanitizePlainText
};



// TESTER-48: Layer 3 SMS Escalation (Stub)
setInterval(async () => {
  try {
    const orders = await db.getTable('orders');
    const stockists = await db.getTable('stockists');
    const users = await db.getTable('users');
    const now = new Date();
    
    // 5 minutes timeout
    const TIMEOUT_MS = 5 * 60 * 1000;
    
    for (const order of orders) {
      if (!order.acknowledged_at && (order.status === 'CONFIRMING' || order.status === 'PREPARING')) {
        const createdMs = new Date(order.created_at).getTime();
        if (now.getTime() - createdMs > TIMEOUT_MS) {
          // Check if we already sent SMS (prevent spam)
          // We'll use a hidden property for pg-mem or just rely on a new field.
          // Since we can't alter schema here without migration, let's assume we log it and mark it escalated.
          if (!order.sms_escalated) {
            order.sms_escalated = true;
            await db.saveTable('orders', orders);
            
            const stockist = stockists.find(s => s.id === order.stockist_id);
            if (stockist) {
              const stockistUser = users.find(u => u.id === stockist.user_id);
              const phone = stockist.phone || stockist.contact_phone || (stockistUser ? stockistUser.phone : null);
              if (phone) {
                await smsHelper.sendSms(phone, `Beniffy: new order #${order.id.substring(2).toUpperCase()} at your shop. Open the app to accept.`);
              }
            }
          }
        }
      }
    }
  } catch (err) {
    // silently fail in background
  }
}, 60000); // Check every minute


// TESTER-48: Layer 3 SMS Escalation (Stub)
setInterval(async () => {
  try {
    const orders = await db.getTable('orders');
    const stockists = await db.getTable('stockists');
    const users = await db.getTable('users');
    const now = new Date();
    
    // 5 minutes timeout
    const TIMEOUT_MS = 5 * 60 * 1000;
    
    for (const order of orders) {
      if (!order.acknowledged_at && (order.status === 'CONFIRMING' || order.status === 'PREPARING')) {
        const createdMs = new Date(order.created_at).getTime();
        if (now.getTime() - createdMs > TIMEOUT_MS) {
          // Check if we already sent SMS (prevent spam)
          // We'll use a hidden property for pg-mem or just rely on a new field.
          // Since we can't alter schema here without migration, let's assume we log it and mark it escalated.
          if (!order.sms_escalated) {
            order.sms_escalated = true;
            await db.saveTable('orders', orders);
            
            const stockist = stockists.find(s => s.id === order.stockist_id);
            if (stockist) {
              const stockistUser = users.find(u => u.id === stockist.user_id);
              const phone = stockist.phone || stockist.contact_phone || (stockistUser ? stockistUser.phone : null);
              if (phone) {
                await smsHelper.sendSms(phone, `Beniffy: new order #${order.id.substring(2).toUpperCase()} at your shop. Open the app to accept.`);
              }
            }
          }
        }
      }
    }
  } catch (err) {
    // silently fail in background
  }
}, 60000); // Check every minute
