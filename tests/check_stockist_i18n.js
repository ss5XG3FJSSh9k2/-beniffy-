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
  /^b$/i,
  /^english$/i,
  /^(OTP|KYC|GST|UPI|COD|ID|PIN|IFSC|PAN|SKU|OK|N\/A|ISP|GB|Mbps|IST|AM|PM|FAQ|SMS|URL|QR|ON|OFF|KB|MB)$/i,
  /^(kg|g|ml|l|pcs|pc|pack|pkt|ltr|km)$/i,
  /^(amit sen|radha roy|madan shaw|madan grocers|soumik banerjee|banerjee corner store|prabhat sarkar|adhya cable|kolkata south|garia|bishnupur|kolkata wholesale mart|fastnet|airtel|jio|bsnl|alliance)/i,
  /^(garia urban|bishnupur rural)$/i,
  /^(broadband|broadband internet|cable tv|cable|ott bundle)$/i,
  /^(mon|tue|wed|thu|fri|sat|sun)$/i,
  /^[A-Z0-9_-]{2,}$/, // codes / IDs / order codes
  /^[\d\s₹.,:/+%()\-–—•·×]+$/, // pure numbers, prices, punctuation
  /^\d{2}:\d{2}\s*(AM|PM)$/i, // single time value
  /^[·\s]*\d{2}:\d{2}\s*(AM|PM)\s*-\s*\d{2}:\d{2}\s*(AM|PM)$/i, // time slot ranges
  /^#\w+$/, // order hashes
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
  console.log('=== RUNNING STOCKIST + MARKETING I18N PLAYWRIGHT TEST ===');
  const screenshotsDir = path.resolve(__dirname, 'screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  // Login as Madan Shaw (7654321098)
  const loginRes = await fetch('http://localhost:3001/api/stockist/auth/verify-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: '7654321098', otp: '123456' })
  });
  const loginData = await loginRes.json();
  if (!loginRes.ok || !loginData.token || !loginData.user) {
    throw new Error(`Stockist login failed: ${JSON.stringify(loginData)}`);
  }

  // Dynamic data names (products, orders, vendors, regions)
  const dataNames = new Set();
  const addName = (v) => { if (v) dataNames.add(String(v).trim().toLowerCase()); };
  try {
    const headers = { Authorization: `Bearer ${loginData.token}` };
    const [prodRes, ordRes, regRes] = await Promise.all([
      fetch('http://localhost:3001/api/products', { headers }),
      fetch('http://localhost:3001/api/orders', { headers }),
      fetch('http://localhost:3001/api/regions')
    ]);
    if (prodRes.ok) {
      const prods = await prodRes.json();
      if (Array.isArray(prods)) prods.forEach(p => { addName(p.name); addName(p.category); });
    }
    if (ordRes.ok) {
      const ords = await ordRes.json();
      if (Array.isArray(ords)) ords.forEach(o => {
        addName(o.customer_name);
        (o.items || []).forEach(it => addName(it.name));
      });
    }
    if (regRes.ok) {
      const regs = await regRes.json();
      if (Array.isArray(regs)) regs.forEach(r => addName(r.name));
    }
  } catch { /* ignore */ }

  const browser = await launchBrowser();
  const failures = [];

  try {
    for (const lang of ['bn', 'hi']) {
      const page = await newLightPage(browser);
      await page.goto('http://localhost:5173');
      await page.evaluate(({ user, token, langCode }) => {
        localStorage.setItem('beniffy_cookie_consent', 'accepted');
        localStorage.setItem('token', token);
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('beniffy_lang', langCode);
        localStorage.setItem('fastnet_lang', langCode);
      }, { user: loginData.user, token: loginData.token, langCode: lang });

      await page.reload();
      await waitForSplash(page);

      // 1. Check Marketing Page (B2B Site)
      const b2bBtn = page.locator('.role-switcher button.role-tab:has-text("B2B Site")');
      if (await b2bBtn.count()) {
        await b2bBtn.first().click();
      }
      await page.waitForSelector('.marketing-container', { timeout: 8000 });
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(screenshotsDir, `marketing_i18n_${lang}.png`) });

      const marketingTexts = await collectVisibleText(page, '.marketing-container');
      for (const txt of marketingTexts) {
        const norm = txt.replace(/\s+/g, ' ').trim();
        if (dataNames.has(norm.toLowerCase())) continue;
        if (isPureAsciiEnglish(norm)) {
          failures.push(`[${lang}/marketing] Pure ASCII English text node: "${norm}"`);
        }
      }

      // 2. Check Stockist App tabs
      const stockistBtn = page.locator('.role-switcher button.role-tab:has-text("Stockist App")');
      await stockistBtn.first().click();
      await page.waitForSelector('.phone-mockup .phone-footer', { timeout: 8000 });
      await page.waitForTimeout(500);

      const navButtons = page.locator('.phone-footer .phone-nav-btn');
      const count = await navButtons.count();
      const tabNames = ['orders', 'inventory', 'analytics', 'settings'];

      for (let i = 0; i < count; i++) {
        await navButtons.nth(i).click();
        await page.waitForTimeout(400);

        const tabSlug = tabNames[i] || `tab${i}`;
        await page.screenshot({ path: path.join(screenshotsDir, `stockist_i18n_${lang}_${tabSlug}.png`) });

        const visibleTexts = await collectVisibleText(page, '.phone-mockup');
        for (const txt of visibleTexts) {
          const norm = txt.replace(/\s+/g, ' ').trim();
          if (dataNames.has(norm.toLowerCase())) continue;
          if (isPureAsciiEnglish(norm)) {
            failures.push(`[${lang}/stockist/${tabSlug}] Pure ASCII English text node: "${norm}"`);
          }
        }
      }

      await page.close();
    }

    if (failures.length > 0) {
      console.error('❌ Stockist/Marketing i18n failures:\n' + failures.join('\n'));
      process.exitCode = 1;
    } else {
      console.log('✓ Stockist App + Marketing Page i18n check passed in both bn and hi.');
    }
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
