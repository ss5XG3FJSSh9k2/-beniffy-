const envMod = require('./env');

function getPaymentsMode() {
  const envMode = (process.env.PAYMENTS_MODE || '').toLowerCase().trim();
  if (process.env.NODE_ENV === 'production' && envMode === 'test') {
    console.warn('[Config] WARNING: PAYMENTS_MODE=test is forbidden in production; forcing mode to "off".');
    return 'off';
  }
  if (['off', 'test', 'live'].includes(envMode)) {
    return envMode;
  }
  if (process.env.NODE_ENV === 'production') {
    return 'off';
  }
  return 'test';
}

function getMissingPaymentsKeys() {
  const missing = [];
  if (!process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID.includes('placeholder')) {
    missing.push('RAZORPAY_KEY_ID not set');
  }
  if (!process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET.includes('placeholder')) {
    missing.push('RAZORPAY_KEY_SECRET not set');
  }
  if (!process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_WEBHOOK_SECRET.includes('placeholder')) {
    missing.push('RAZORPAY_WEBHOOK_SECRET not set');
  }
  return missing;
}

function getSmsMode() {
  const envMode = (process.env.SMS_MODE || '').toLowerCase().trim();
  if (['off', 'test', 'live'].includes(envMode)) {
    return envMode;
  }
  if (process.env.SMS_MOCK === 'true' || envMod.isTestEnv()) {
    return 'test';
  }
  const hasMsg91 = !!process.env.MSG91_AUTH_KEY && !process.env.MSG91_AUTH_KEY.includes('when_ready') && !process.env.MSG91_AUTH_KEY.includes('placeholder');
  if (hasMsg91 && process.env.SMS_MODE === 'live') {
    return 'live';
  }
  if (process.env.NODE_ENV === 'production') {
    return 'off';
  }
  return 'test';
}

function getMissingSmsKeys() {
  const missing = [];
  if (!process.env.MSG91_AUTH_KEY || process.env.MSG91_AUTH_KEY.includes('placeholder') || process.env.MSG91_AUTH_KEY.includes('when_ready')) {
    missing.push('MSG91_AUTH_KEY not set');
  }
  if (!process.env.MSG91_SENDER_ID && !process.env.SMS_SENDER_ID) {
    missing.push('MSG91_SENDER_ID not set');
  }
  if (!process.env.DLT_ENTITY_ID) {
    missing.push('DLT_ENTITY_ID not set');
  }
  return missing;
}

function getEmailMode() {
  const envMode = (process.env.EMAIL_MODE || '').toLowerCase().trim();
  if (['off', 'test', 'live'].includes(envMode)) {
    return envMode;
  }
  if (process.env.EMAIL_MOCK === 'true' || envMod.isTestEnv()) {
    return 'test';
  }
  const hasBrevo = !!process.env.BREVO_API_KEY && !process.env.BREVO_API_KEY.includes('placeholder');
  const hasSendGrid = !!process.env.SENDGRID_API_KEY && !process.env.SENDGRID_API_KEY.includes('when_ready') && !process.env.SENDGRID_API_KEY.includes('placeholder');
  if ((hasBrevo || hasSendGrid) && process.env.EMAIL_MODE === 'live') {
    return 'live';
  }
  if (process.env.NODE_ENV === 'production') {
    return 'off';
  }
  return 'test';
}

function getMissingEmailKeys() {
  const missing = [];
  if (!process.env.BREVO_API_KEY && !process.env.SENDGRID_API_KEY) {
    missing.push('BREVO_API_KEY not set');
  }
  if (!process.env.EMAIL_FROM && !process.env.EMAIL_FROM_ADDRESS) {
    missing.push('EMAIL_FROM not set');
  }
  return missing;
}

function getWhatsappMode() {
  const envMode = (process.env.WHATSAPP_MODE || '').toLowerCase().trim();
  if (['off', 'test', 'live'].includes(envMode)) {
    return envMode;
  }
  if (process.env.WHATSAPP_MOCK === 'true' || envMod.isTestEnv()) {
    return 'test';
  }
  const hasToken = (!!process.env.WHATSAPP_TOKEN && !process.env.WHATSAPP_TOKEN.includes('placeholder')) || (!!process.env.WHATSAPP_API_KEY && !process.env.WHATSAPP_API_KEY.includes('placeholder'));
  const hasPhoneId = !!process.env.WHATSAPP_PHONE_NUMBER_ID && !process.env.WHATSAPP_PHONE_NUMBER_ID.includes('placeholder');
  if (hasToken && hasPhoneId && process.env.WHATSAPP_MODE === 'live') {
    return 'live';
  }
  if (process.env.NODE_ENV === 'production') {
    return 'off';
  }
  return 'test';
}

function getMissingWhatsappKeys() {
  const missing = [];
  if (!process.env.WHATSAPP_TOKEN && !process.env.WHATSAPP_API_KEY) {
    missing.push('WHATSAPP_TOKEN not set');
  }
  if (!process.env.WHATSAPP_PHONE_NUMBER_ID) {
    missing.push('WHATSAPP_PHONE_NUMBER_ID not set');
  }
  return missing;
}

function getDbNameFromUrl(urlStr) {
  if (!urlStr || typeof urlStr !== 'string') return '';
  try {
    const parsed = new URL(urlStr);
    return decodeURIComponent((parsed.pathname || '').replace(/^\/+/, '').split('/')[0] || '');
  } catch (e) {
    // Fallback for non-standard connection strings
    const noQuery = urlStr.split('?')[0];
    const parts = noQuery.split('/');
    return parts.length >= 4 ? parts[parts.length - 1] : '';
  }
}

function isDbResetAllowed() {
  const isDevMode = process.env.NODE_ENV !== 'production';
  const isAllowReset = process.env.ALLOW_DB_RESET === 'true';
  const isTestEnv = envMod.isTestEnv();
  const isDevLauncher = process.env.DEV_LAUNCHER === 'true';
  const dbUrl = process.env.DATABASE_URL;
  const isAllowedDb = !dbUrl || getDbNameFromUrl(dbUrl).endsWith('_test');

  return isDevMode && isAllowReset && isTestEnv && !isDevLauncher && isAllowedDb;
}

function getDbResetStatusText() {
  return isDbResetAllowed() ? 'Database reset: enabled (dev only)' : 'Database reset: disabled';
}

function getIntegrationsStatus() {
  const paymentsMode = getPaymentsMode();
  const smsMode = getSmsMode();
  const emailMode = getEmailMode();
  const whatsappMode = getWhatsappMode();

  return [
    {
      id: 'payments',
      name: 'Payments',
      provider: 'Razorpay',
      mode: paymentsMode,
      missing: getMissingPaymentsKeys()
    },
    {
      id: 'sms',
      name: 'SMS',
      provider: 'MSG91',
      mode: smsMode,
      missing: getMissingSmsKeys()
    },
    {
      id: 'email',
      name: 'Email',
      provider: 'Brevo',
      mode: emailMode,
      missing: getMissingEmailKeys()
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      provider: 'Meta Cloud API',
      mode: whatsappMode,
      missing: getMissingWhatsappKeys()
    }
  ];
}

module.exports = {
  getPaymentsMode,
  getMissingPaymentsKeys,
  getSmsMode,
  getMissingSmsKeys,
  getEmailMode,
  getMissingEmailKeys,
  getWhatsappMode,
  getMissingWhatsappKeys,
  getIntegrationsStatus,
  getDbNameFromUrl,
  isDbResetAllowed,
  getDbResetStatusText
};
