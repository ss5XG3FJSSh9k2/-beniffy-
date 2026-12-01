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

// Documented allowlist for non-translatable proper nouns, brand marks, codes, units, and seed catalog items
const ALLOWLIST_PATTERNS = [
  /^ben$/i,
  /^ffy$/i,
  /^beniffy$/i,
  /^fn$/i,
  /^english$/i,
  /^(OTP|KYC|GST|UPI|COD|ID|PIN|IFSC|PAN|OK|N\/A|ISP|GB|Mbps|IST|AM|PM|FAQ|SMS|URL|QR)$/i,
  /^(kg|g|ml|l|pcs|pc|pack|pkt|ltr)$/i,
  /^(amit sen|radha roy|madan shaw|madan grocers|soumik banerjee|banerjee corner store|prabhat sarkar|adhya cable|kolkata south|garia|bishnupur|fastnet|airtel|jio|bsnl|alliance)/i,
  /^(₹250 Cable Basic Monthly|Basic cable package|₹500 Cable Premium Monthly|Premium cable package|₹500 Broadband Basic Monthly|Basic broadband package)$/i,
  /^[A-Z0-9_-]{2,}$/, // codes / IDs / referral codes
  /^[\d\s₹.,:/+%()\-–—•·×]+$/, // pure numbers, prices, punctuation
  /^[\d,.]+\s*pts$/i, // numeric points unit
  /^[·\s]*\d{2}:\d{2}\s*(AM|PM)\s*-\s*\d{2}:\d{2}\s*(AM|PM)$/i, // time slot ranges
  /^dev:\s*fulfilment=/i,
  /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i, // emails
  /^\+?\d[\d\s-]{6,}$/, // phone numbers
];

function isPureAsciiEnglish(text) {
  const t = text.replace(/\s+/g, ' ').trim();
  if (!t || !/[A-Za-z]{2,}/.test(t)) return false;
  // Ignore mixed strings that contain Devanagari or Bengali characters (those are translated templates with a proper noun/brand/unit)
  if (/[\u0900-\u097F\u0980-\u09FF]/.test(t)) return false;
  // Check allowlist
  for (const re of ALLOWLIST_PATTERNS) {
    if (re.test(t)) return false;
  }
  return true;
}

async function run() {
  console.log('=== RUNNING CUSTOMER APP I18N PLAYWRIGHT TEST ===');
  const screenshotsDir = path.resolve(__dirname, 'screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  // Login as Amit Sen (9876543210)
  const loginRes = await fetch('http://localhost:3001/api/auth/verify-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: '9876543210', otp: '123456', expected_role: 'CUSTOMER' })
  });
  const loginData = await loginRes.json();
  if (!loginRes.ok || !loginData.token || !loginData.user) {
    throw new Error(`Customer login failed: ${JSON.stringify(loginData)}`);
  }

  // Fetch seed product names, shop names, regions, ledger descriptions, and reward packages dynamically
  const catalogNames = new Set();
  const addName = (v) => { if (v) catalogNames.add(String(v).trim().toLowerCase()); };
  try {
    const authHeaders = { Authorization: `Bearer ${loginData.token}` };
    const [prodRes, stockRes, regRes, ledgRes, rewRes] = await Promise.all([
      fetch('http://localhost:3001/api/customer/products', { headers: authHeaders }),
      fetch('http://localhost:3001/api/customer/stockists', { headers: authHeaders }),
      fetch('http://localhost:3001/api/regions'),
      fetch(`http://localhost:3001/api/ledger/history/${loginData.user.id}`, { headers: authHeaders }),
      fetch('http://localhost:3001/api/rewards/available', { headers: authHeaders }),
    ]);
    if (prodRes.ok) {
      const prods = await prodRes.json();
      if (Array.isArray(prods)) prods.forEach(p => { addName(p.name); addName(p.category); addName(p.stockist_name); });
    }
    if (stockRes.ok) {
      const stockists = await stockRes.json();
      if (Array.isArray(stockists)) stockists.forEach(s => addName(s.name));
    }
    if (regRes.ok) {
      const regs = await regRes.json();
      if (Array.isArray(regs)) regs.forEach(r => addName(r.name));
    }
    if (ledgRes.ok) {
      await ledgRes.json();
    }
    if (rewRes.ok) {
      const rew = await rewRes.json();
      (rew?.generic || []).forEach(p => { addName(p.name); addName(p.description); });
      Object.values(rew?.partner || {}).flat().forEach(p => { addName(p.name); addName(p.description); addName(p.partner_name); });
      Object.values(rew?.bindings || {}).forEach(b => addName(b.partner_name));
    }
    addName(loginData.user.address);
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
      const customerTabBtn = page.locator('.role-switcher button.role-tab:has-text("Customer App")');
      if (await customerTabBtn.count()) {
        await customerTabBtn.first().click();
      }
      await page.waitForSelector('.phone-mockup .phone-footer', { timeout: 8000 });
      await page.waitForTimeout(500);

      const navButtons = page.locator('.phone-footer .phone-nav-btn');
      const count = await navButtons.count();
      const tabNames = ['store', 'points', 'pointshop', 'orders', 'profile'];

      for (let i = 0; i < count; i++) {
        await navButtons.nth(i).click();
        await page.waitForTimeout(350);

        const tabSlug = tabNames[i] || `tab${i}`;
        await page.screenshot({ path: path.join(screenshotsDir, `customer_i18n_${lang}_${tabSlug}.png`) });

        if (lang === 'bn' && tabSlug === 'points') {
          const bodyText = await page.locator('.phone-mockup').innerText();
          if (!bodyText.includes('নতুন অ্যাকাউন্টের বোনাস পয়েন্ট') && !bodyText.includes('অর্ডার #SEED-DELIV থেকে অর্জিত পয়েন্ট')) {
            failures.push('[bn/points] Expected Bengali ledger description not found in Points History');
          }
        }

        const visibleTexts = await page.evaluate(() => {
          const root = document.querySelector('.phone-mockup');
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
        });

        for (const txt of visibleTexts) {
          const norm = txt.replace(/\s+/g, ' ').trim();
          if (catalogNames.has(norm.toLowerCase())) continue;
          if (isPureAsciiEnglish(norm)) {
            failures.push(`[${lang}/${tabSlug}] Pure ASCII English text node: "${norm}"`);
          }
        }
      }

      await page.close();
    }

    if (failures.length > 0) {
      console.error('❌ Customer i18n failures:\n' + failures.join('\n'));
      process.exitCode = 1;
    } else {
      console.log('✓ Customer App i18n check passed in both bn and hi across all customer tabs.');
    }
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
