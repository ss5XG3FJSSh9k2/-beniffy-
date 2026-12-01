const { chromium } = require('playwright');
const { waitForSplash, newLightPage } = require('./helpers.js');
const assert = require('assert');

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

function assertTranslatedToast(text, lang, label) {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  assert(clean.length > 0, `[${lang}] ${label}: toast was empty`);
  if (lang === 'bn') {
    assert(/[\u0980-\u09FF]/.test(clean), `[bn] ${label}: expected Bengali script, got "${clean}"`);
  } else if (lang === 'hi') {
    assert(/[\u0900-\u097F]/.test(clean), `[hi] ${label}: expected Devanagari script, got "${clean}"`);
  }
  // Must not be a pure ASCII English sentence (at least 2 consecutive English words without local script)
  assert(!/^[A-Za-z0-9\s.,!?'"():\-–₹]+$/.test(clean), `[${lang}] ${label}: toast is pure ASCII English "${clean}"`);
  console.log(`  [PASS] [${lang}] ${label} -> "${clean}"`);
}

async function readToastAndDismiss(page) {
  const toast = page.locator('.toast-msg').first();
  await toast.waitFor({ state: 'visible', timeout: 6000 });
  const txt = await toast.innerText();
  const dismiss = toast.locator('.toast-dismiss-btn');
  if (await dismiss.count()) {
    await dismiss.click().catch(() => {});
  }
  await page.waitForTimeout(200);
  return txt;
}

async function run() {
  console.log('=== RUNNING TOAST I18N PLAYWRIGHT CHECK ===');
  const browser = await launchBrowser();

  try {
    // --- 1. Customer login validation error (bn) ---
    {
      const page = await newLightPage(browser);
      await page.goto('http://localhost:5173');
      await page.evaluate(() => {
        localStorage.clear();
        localStorage.setItem('beniffy_cookie_consent', 'accepted');
        localStorage.setItem('beniffy_lang', 'bn');
        localStorage.setItem('fastnet_lang', 'bn');
      });
      await page.reload();
      await waitForSplash(page);
      await page.locator('.role-switcher button.role-tab:has-text("Customer App")').click();
      await page.waitForSelector('.phone-mockup', { timeout: 8000 });
      await page.locator('.phone-mockup [data-testid="send-otp-btn"]').click();
      const txt = await readToastAndDismiss(page);
      assertTranslatedToast(txt, 'bn', 'Customer login validation error');
      await page.close();
    }

    // --- 2. Customer add-to-cart (bn & hi) + Customer profile save (bn) ---
    const custRes = await fetch('http://localhost:3001/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876543210', otp: '123456', expected_role: 'CUSTOMER' })
    }).then(r => r.json());
    assert(custRes && custRes.token && custRes.user, 'Customer login failed');

    for (const lang of ['bn', 'hi']) {
      const page = await newLightPage(browser);
      await page.goto('http://localhost:5173');
      await page.evaluate(({ user, token, langCode }) => {
        localStorage.setItem('beniffy_cookie_consent', 'accepted');
        localStorage.setItem('token', token);
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('beniffy_lang', langCode);
        localStorage.setItem('fastnet_lang', langCode);
      }, { user: custRes.user, token: custRes.token, langCode: lang });
      await page.reload();
      await waitForSplash(page);
      await page.locator('.role-switcher button.role-tab:has-text("Customer App")').click();
      await page.waitForSelector('.phone-mockup .phone-footer', { timeout: 8000 });

      // Click first open store card button
      const enterShopBtn = page.locator('.phone-mockup button.btn-accent:not([disabled])').first();
      await enterShopBtn.click();
      await page.waitForTimeout(400);

      // Click first Add button on a product
      const addBtn = page.locator('.phone-mockup button.btn-accent:not([disabled])').first();
      await addBtn.click();
      const cartTxt = await readToastAndDismiss(page);
      assertTranslatedToast(cartTxt, lang, 'Customer add-to-cart');

      if (lang === 'bn') {
        // Profile save toast
        await page.locator('.phone-footer .phone-nav-btn').nth(4).click();
        await page.waitForTimeout(300);
        const saveProfBtn = page.locator('.phone-mockup button:has-text("প্রোফাইল সংরক্ষণ"), .phone-mockup button:has-text("সংরক্ষণ")').first();
        await saveProfBtn.click();
        const profTxt = await readToastAndDismiss(page);
        assertTranslatedToast(profTxt, 'bn', 'Customer profile save');
      }

      await page.close();
    }

    // --- 3. Stockist settings save (bn) ---
    const stkRes = await fetch('http://localhost:3001/api/stockist/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '7654321098', otp: '123456' })
    }).then(r => r.json());
    assert(stkRes && stkRes.token && stkRes.user, 'Stockist login failed');

    {
      const page = await newLightPage(browser);
      await page.goto('http://localhost:5173');
      await page.evaluate(({ user, token }) => {
        localStorage.setItem('beniffy_cookie_consent', 'accepted');
        localStorage.setItem('token', token);
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('beniffy_lang', 'bn');
        localStorage.setItem('fastnet_lang', 'bn');
      }, { user: stkRes.user, token: stkRes.token });
      await page.reload();
      await waitForSplash(page);
      await page.locator('.role-switcher button.role-tab:has-text("Stockist App")').click();
      await page.waitForSelector('.phone-mockup .phone-footer', { timeout: 8000 });
      await page.locator('.phone-footer .phone-nav-btn').nth(3).click();
      await page.waitForTimeout(300);
      await page.locator('.phone-mockup button:has-text("সেটিংস সংরক্ষণ করুন")').click();
      const stkTxt = await readToastAndDismiss(page);
      assertTranslatedToast(stkTxt, 'bn', 'Stockist settings save');
      await page.close();
    }

    // --- 4. Partner package validation error (bn & hi) ---
    const partRes = await fetch('http://localhost:3001/api/partner/auth/login-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'adhya@partners.example', password: 'partner123' })
    }).then(r => r.json());
    const partToken = partRes.session_token || partRes.token;
    assert(partToken && partRes.user, 'Partner login failed');

    for (const lang of ['bn', 'hi']) {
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
      }, { user: partRes.user, token: partToken, langCode: lang });
      await page.reload();
      await waitForSplash(page);
      await page.locator('.role-switcher button.role-tab:has-text("Partner App")').click();
      await page.waitForSelector('.phone-mockup .phone-footer', { timeout: 8000 });
      await page.locator('.phone-footer .phone-nav-btn').nth(2).click();
      await page.waitForTimeout(300);
      const addPkgBtn = page.locator('.phone-mockup button:has-text("প্যাকেজ যোগ করুন"), .phone-mockup button:has-text("पैकेज जोड़ें")').first();
      await addPkgBtn.click();
      await page.waitForTimeout(250);
      const savePkgBtn = page.locator('.modal-content button:has-text("প্যাকেজ সংরক্ষণ করুন"), .modal-content button:has-text("पैकेज सहेजें")').first();
      await savePkgBtn.click();
      const pkgTxt = await readToastAndDismiss(page);
      assertTranslatedToast(pkgTxt, lang, 'Partner package validation error');
      await page.close();
    }

    console.log('✓ ALL TOAST I18N CHECKS PASSED (5 in bn, 2 in hi).');
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('❌ Toast i18n test failed:', err);
  process.exit(1);
});
