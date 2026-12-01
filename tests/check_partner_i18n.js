const { chromium } = require('playwright');
const { waitForSplash, newLightPage } = require('./helpers.js');
const path = require('path');
const fs = require('fs');

async function launchBrowser() {
  const options = { headless: true };
  try {
    return await chromium.launch(options);
  } catch {
    try {
      return await chromium.launch({ ...options, channel: 'chrome' });
    } catch {
      return await chromium.launch({ ...options, channel: 'msedge' });
    }
  }
}

const ALLOWLIST_PATTERNS = [
  /^ben$/i,
  /^ffy$/i,
  /^beniffy$/i,
  /^partner$/i,
  /^b$/i,
  /^english$/i,
  /^(OTP|KYC|GST|UPI|COD|ID|PIN|IFSC|PAN|SKU|OK|N\/A|ISP|GB|Mbps|IST|AM|PM|FAQ|SMS|URL|QR|ON|OFF|KB|MB|OTT)$/i,
  /^(kg|g|ml|l|pcs|pc|pack|pkt|ltr|km|pts)$/i,
  /^(amit sen|radha roy|madan shaw|madan grocers|soumik banerjee|banerjee corner store|prabhat sarkar|adhya cable|jio broadband|kolkata south|garia|bishnupur|kolkata wholesale mart|fastnet|airtel|jio|bsnl|alliance)/i,
  /^(broadband|broadband internet|cable tv|cable|ott bundle)$/i,
  /^(₹250 Cable Basic Monthly|Basic cable package|₹500 Cable Premium Monthly|Premium cable package|₹500 Broadband Basic Monthly|Basic broadband package)$/i,
  /^[A-Z0-9_-]{2,}$/, // codes / IDs / GSTIN
  /^[a-z0-9]+(-[a-z0-9]+)+$/, // region/slug codes e.g. kolkata-garia
  /^[\d\s₹.,:/+%()\-–—•·×]+$/, // pure numbers, prices, punctuation
  /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i, // emails
  /^\+?\d[\d\s-]{6,}$/, // phone numbers
];

function isPureAsciiEnglish(text) {
  const t = text.replace(/\s+/g, ' ').trim();
  if (!t || !/[A-Za-z]{2,}/.test(t)) return false;
  if (/[\u0900-\u097F\u0980-\u09FF]/.test(t)) return false;
  for (const re of ALLOWLIST_PATTERNS) {
    if (re.test(t)) return false;
  }
  return true;
}

async function collectVisibleText(page, rootSelector) {
  return page.evaluate((sel) => {
    const root = document.querySelector(sel);
    if (!root) return [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const style = window.getComputedStyle(parent);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const out = [];
    let cur;
    while ((cur = walker.nextNode())) {
      const val = cur.nodeValue ? cur.nodeValue.trim() : '';
      if (val) out.push(val);
    }
    return out;
  }, rootSelector);
}

async function run() {
  console.log('=== RUNNING PARTNER APP I18N PLAYWRIGHT TEST ===');
  const screenshotsDir = path.resolve(__dirname, 'screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  // Login as Adhya Cable (adhya@partners.example / partner123)
  const loginRes = await fetch('http://localhost:3001/api/partner/auth/login-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'adhya@partners.example', password: 'partner123' })
  });
  const loginData = await loginRes.json();
  const partnerToken = loginData.session_token || loginData.token;
  if (!loginRes.ok || !partnerToken || !loginData.user) {
    throw new Error(`Partner login failed: ${JSON.stringify(loginData)}`);
  }

  // Fetch partner data (packages, regions, queue, feedback, profile) dynamically
  const dataNames = new Set();
  const addName = (v) => { if (v) dataNames.add(String(v).trim().toLowerCase()); };
  addName(loginData.user.name);
  addName(loginData.user.display_name);
  addName(loginData.user.legal_name);
  addName(loginData.user.address);
  try {
    const headers = { Authorization: `Bearer ${partnerToken}` };
    const [pkgRes, regRes, queueRes, fbRes, profRes] = await Promise.all([
      fetch('http://localhost:3001/api/partner/packages', { headers }),
      fetch('http://localhost:3001/api/partner/regions', { headers }),
      fetch('http://localhost:3001/api/partner/redemptions', { headers }),
      fetch('http://localhost:3001/api/partner/feedback', { headers }),
      fetch('http://localhost:3001/api/partner/profile', { headers }),
    ]);
    if (pkgRes.ok) {
      const pkgs = await pkgRes.json();
      if (Array.isArray(pkgs)) pkgs.forEach(p => { addName(p.name); addName(p.description); });
    }
    if (regRes.ok) {
      const regs = await regRes.json();
      if (Array.isArray(regs)) regs.forEach(r => { addName(r.region_name); addName(r.name); });
    }
    if (queueRes.ok) {
      const q = await queueRes.json();
      if (Array.isArray(q)) q.forEach(item => { addName(item.customer_name); addName(item.package_name); });
    }
    if (fbRes.ok) {
      const fbs = await fbRes.json();
      if (Array.isArray(fbs)) fbs.forEach(f => { addName(f.subject); addName(f.description); });
    }
    if (profRes.ok) {
      const prof = await profRes.json();
      const p = prof?.partner || prof;
      addName(p?.display_name);
      addName(p?.legal_name);
      addName(p?.address);
      addName(p?.gst_number);
    }
  } catch { /* ignore */ }

  const browser = await launchBrowser();
  const failures = [];

  try {
    for (const lang of ['bn', 'hi']) {
      // 1. Logged-out Partner login screen
      {
        const page = await newLightPage(browser);
        await page.goto('http://localhost:5173');
        await page.evaluate((langCode) => {
          localStorage.clear();
          localStorage.setItem('beniffy_cookie_consent', 'accepted');
          localStorage.setItem('beniffy_lang', langCode);
          localStorage.setItem('fastnet_lang', langCode);
        }, lang);
        await page.reload();
        await waitForSplash(page);
        const partnerTab = page.locator('.role-switcher button.role-tab:has-text("Partner App")');
        await partnerTab.first().click();
        await page.waitForSelector('.phone-mockup', { timeout: 8000 });
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(screenshotsDir, `partner_i18n_${lang}_login.png`) });

        const loginTexts = await collectVisibleText(page, '.phone-mockup');
        for (const txt of loginTexts) {
          const norm = txt.replace(/\s+/g, ' ').trim();
          if (dataNames.has(norm.toLowerCase())) continue;
          if (isPureAsciiEnglish(norm)) {
            failures.push(`[${lang}/partner/login] Pure ASCII English text node: "${norm}"`);
          }
        }
        await page.close();
      }

      // 2. Logged-in Partner App across all 6 tabs
      {
        const page = await newLightPage(browser);
        await page.goto('http://localhost:5173');
        await page.evaluate(({ user, token, langCode }) => {
          localStorage.setItem('beniffy_cookie_consent', 'accepted');
          localStorage.setItem('token', token);
          localStorage.setItem('currentUser', JSON.stringify(user));
          localStorage.setItem('beniffy_partner_session', token);
          localStorage.setItem('fastnet_partner_session', token);
          localStorage.setItem('beniffy_lang', langCode);
          localStorage.setItem('fastnet_lang', langCode);
        }, { user: loginData.user, token: partnerToken, langCode: lang });

        await page.reload();
        await waitForSplash(page);
        const partnerTab = page.locator('.role-switcher button.role-tab:has-text("Partner App")');
        await partnerTab.first().click();
        await page.waitForSelector('.phone-mockup .phone-footer', { timeout: 8000 });
        await page.waitForTimeout(500);

        const navButtons = page.locator('.phone-footer .phone-nav-btn');
        const count = await navButtons.count();
        const tabNames = ['dashboard', 'queue', 'packages', 'regions', 'feedback', 'profile'];

        for (let i = 0; i < count; i++) {
          await navButtons.nth(i).click();
          await page.waitForTimeout(400);

          const tabSlug = tabNames[i] || `tab${i}`;
          await page.screenshot({ path: path.join(screenshotsDir, `partner_i18n_${lang}_${tabSlug}.png`) });

          const visibleTexts = await collectVisibleText(page, '.phone-mockup');
          for (const txt of visibleTexts) {
            const norm = txt.replace(/\s+/g, ' ').trim();
            if (dataNames.has(norm.toLowerCase())) continue;
            if (isPureAsciiEnglish(norm)) {
              failures.push(`[${lang}/partner/${tabSlug}] Pure ASCII English text node: "${norm}"`);
            }
          }
        }
        await page.close();
      }
    }

    if (failures.length > 0) {
      console.error('❌ Partner i18n failures:\n' + failures.join('\n'));
      process.exitCode = 1;
    } else {
      console.log('✓ Partner App i18n check passed in both bn and hi (login + all 6 tabs).');
    }
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
