const bcrypt = require('bcrypt');
const { get, post, assert } = require('../lib/harness.js');
const integrations = require('../../lib/integrations');
const payments = require('../../lib/payments');
const { assertProductionConfig } = require('../../lib/startup-checks');

module.exports = async function section() {
  console.log('\n--- 25. Production Payment & Mock Guards + bcrypt 6 Compat ---');

  const savedEnv = {
    NODE_ENV: process.env.NODE_ENV,
    PAYMENTS_MODE: process.env.PAYMENTS_MODE,
    EMAIL_MOCK: process.env.EMAIL_MOCK,
    R2_MOCK: process.env.R2_MOCK,
    WHATSAPP_MOCK: process.env.WHATSAPP_MOCK,
    WHATSAPP_MODE: process.env.WHATSAPP_MODE,
    SMS_MOCK: process.env.SMS_MOCK,
    DEMO_OTP: process.env.DEMO_OTP,
    SEED_MODE: process.env.SEED_MODE,
    JWT_SECRET: process.env.JWT_SECRET,
    DATABASE_URL: process.env.DATABASE_URL,
    MSG91_AUTH_KEY: process.env.MSG91_AUTH_KEY,
    CAPTCHA_SECRET: process.env.CAPTCHA_SECRET,
    CORS_ORIGINS: process.env.CORS_ORIGINS,
    RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
    RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET
  };

  try {
    // 1. getPaymentsMode() never returns 'test' in production
    process.env.NODE_ENV = 'production';
    process.env.PAYMENTS_MODE = 'test';
    assert(integrations.getPaymentsMode() === 'off', 'getPaymentsMode() returns off when NODE_ENV=production and PAYMENTS_MODE=test');

    // 2. assertProductionConfig() returns error list (does not exit) for test/mock flags
    process.env.PAYMENTS_MODE = 'test';
    process.env.EMAIL_MOCK = 'true';
    process.env.R2_MOCK = 'true';
    process.env.WHATSAPP_MOCK = 'true';
    process.env.SMS_MOCK = 'false';
    process.env.DEMO_OTP = 'false';
    process.env.SEED_MODE = 'production';
    process.env.JWT_SECRET = 'a_very_long_production_jwt_secret_key_32_chars';
    process.env.DATABASE_URL = 'postgres://localhost/prod';
    process.env.MSG91_AUTH_KEY = 'real_key';
    process.env.CAPTCHA_SECRET = 'real_captcha';
    process.env.CORS_ORIGINS = 'https://beniffy.com';

    const errs = assertProductionConfig();
    assert(Array.isArray(errs), 'assertProductionConfig() returns an array of error strings');
    assert(errs.some(e => e.includes('PAYMENTS_MODE')), 'assertProductionConfig() reports PAYMENTS_MODE=test');
    assert(errs.some(e => e.includes('EMAIL_MOCK')), 'assertProductionConfig() reports EMAIL_MOCK');
    assert(errs.some(e => e.includes('R2_MOCK')), 'assertProductionConfig() reports R2_MOCK');
    assert(errs.some(e => e.toLowerCase().includes('whatsapp')), 'assertProductionConfig() reports WhatsApp test mode');

    // 3. Test secrets cannot be used in production or non-test mode
    delete process.env.RAZORPAY_KEY_SECRET;
    delete process.env.RAZORPAY_WEBHOOK_SECRET;
    const testSigSample = payments.computeSignature('o-1', 'pay-1', payments.TEST_PAYMENT_SECRET);
    process.env.NODE_ENV = 'production';
    process.env.PAYMENTS_MODE = 'test';
    assert(
      payments.verifyPaymentSignature({ order_id: 'o-1', payment_id: 'pay-1', signature: testSigSample }) === false,
      'verifyPaymentSignature rejects TEST_PAYMENT_SECRET when NODE_ENV=production'
    );

    // 4. /pay/test/:orderId and /api/payments/test-callback return 404 when mode is off or live
    process.env.NODE_ENV = 'development';
    for (const mode of ['off', 'live']) {
      process.env.PAYMENTS_MODE = mode;
      const getTestPay = await get('http://localhost:3001/pay/test/o-seed-1');
      assert(getTestPay.status === 404, `GET /pay/test/:orderId returns 404 when PAYMENTS_MODE=${mode}`);
      const postTestCb = await post('http://localhost:3001/api/payments/test-callback', { orderId: 'o-seed-1' });
      assert(postTestCb.status === 404, `POST /api/payments/test-callback returns 404 when PAYMENTS_MODE=${mode}`);
    }

    // 5. bcrypt 6.x verifies hash produced by bcrypt 5.1.1
    const legacyHash511 = '$2b$10$f.baAHIXolGRXm1w5owu6OR0xED2p44kiPzEscMmsPbgZ1UmUlcbW';
    const matchesLegacy = await bcrypt.compare('BeniffyLegacyPass!511', legacyHash511);
    assert(matchesLegacy === true, 'bcrypt 6.x verifies password hash produced by bcrypt 5.1.1');
    const wrongMatches = await bcrypt.compare('WrongPassword!', legacyHash511);
    assert(wrongMatches === false, 'bcrypt 6.x rejects wrong password against bcrypt 5.1.1 hash');
  } finally {
    for (const [k, v] of Object.entries(savedEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
};
