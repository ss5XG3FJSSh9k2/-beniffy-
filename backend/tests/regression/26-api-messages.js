const { loginAs, getCurrentToken, get, post, assert } = require('../lib/harness.js');
const { translateApiMessage } = require('../../lib/api-messages');
const appLangMiddleware = require('../../middleware/app-lang');

module.exports = async function section() {
  console.log('\n--- 26. API Message Translation (X-App-Lang) & User Language ---');

  const BASE = `http://localhost:${process.env.PORT || '3002'}`;

  // 1. Direct HTTP test against running test server: X-App-Lang: bn vs en
  loginAs('u-cust1', 'CUSTOMER');
  const headersBn = { 'Content-Type': 'application/json', 'X-App-Lang': 'bn' };
  const headersHi = { 'Content-Type': 'application/json', 'X-App-Lang': 'hi' };
  const headersEn = { 'Content-Type': 'application/json', 'X-App-Lang': 'en' };

  const badLoginEn = await fetch(`${BASE}/api/auth/send-otp`, {
    method: 'POST',
    headers: headersEn,
    body: JSON.stringify({})
  });
  const bodyEn = await badLoginEn.json();

  const badLoginBn = await fetch(`${BASE}/api/auth/send-otp`, {
    method: 'POST',
    headers: headersBn,
    body: JSON.stringify({})
  });
  const bodyBn = await badLoginBn.json();

  const badLoginHi = await fetch(`${BASE}/api/auth/send-otp`, {
    method: 'POST',
    headers: headersHi,
    body: JSON.stringify({})
  });
  const bodyHi = await badLoginHi.json();

  assert(bodyEn.error === 'Phone or email is required', 'English error returned for X-App-Lang: en');
  assert(bodyBn.error && /[\u0980-\u09FF]/.test(bodyBn.error), 'Bengali error returned for X-App-Lang: bn');
  assert(bodyHi.error && /[\u0900-\u097F]/.test(bodyHi.error), 'Hindi error returned for X-App-Lang: hi');

  // 2. Error codes (without spaces) remain identical across languages
  const redeemResEn = await post('http://localhost:3001/api/ledger/redeem', {
    customerId: 'u-cust1',
    redemptionType: 'BROADBAND_DISCOUNT',
    amount: 999999
  });
  assert(redeemResEn.status === 400 && redeemResEn.body.code === 'INSUFFICIENT_POINTS', 'Error code INSUFFICIENT_POINTS in en');

  // Call with X-App-Lang: bn
  const custToken = getCurrentToken();
  const redeemBnRes = await fetch(`${BASE}/api/ledger/redeem`, {
    method: 'POST',
    headers: { ...headersBn, Authorization: `Bearer ${custToken}` },
    body: JSON.stringify({ customerId: 'u-cust1', redemptionType: 'BROADBAND_DISCOUNT', amount: 999999 })
  });
  const redeemBnBody = await redeemBnRes.json();
  assert(redeemBnBody.code === 'INSUFFICIENT_POINTS', 'Error code INSUFFICIENT_POINTS identical in bn');
  assert(/[\u0980-\u09FF]/.test(redeemBnBody.error), 'Sentence error translated to Bengali');

  // 3. Single-token error code in body.error is NOT translated
  let captured = null;
  const mockReq = { headers: { 'x-app-lang': 'bn' } };
  const mockRes = { json: (b) => { captured = b; return b; } };
  appLangMiddleware(mockReq, mockRes, () => {});
  mockRes.json({ error: 'product_not_found', message: 'Unknown custom message xyz' });
  assert(captured.error === 'product_not_found', 'Single-token error code product_not_found is untouched');
  assert(captured.message === 'Unknown custom message xyz', 'Unknown message passes through unchanged');

  // 4. translateApiMessage helper passthrough
  assert(translateApiMessage('Not in dictionary 123', 'bn') === 'Not in dictionary 123', 'translateApiMessage passes through unknown string');

  // 5. User language persistence via PATCH /api/users/:id
  const patchRes = await fetch(`${BASE}/api/users/u-cust1`, {
    method: 'PATCH',
    headers: { ...headersBn, Authorization: `Bearer ${custToken}` },
    body: JSON.stringify({ language: 'bn' })
  });
  assert(patchRes.status === 200, 'PATCH /api/users/u-cust1 language=bn succeeds');
  const userGet = await get('http://localhost:3001/api/users/u-cust1');
  assert(userGet.body && userGet.body.language === 'bn', 'Persisted language=bn returned from GET /api/users/u-cust1');

  // Restore to en so other tests see clean state
  await fetch(`${BASE}/api/users/u-cust1`, {
    method: 'PATCH',
    headers: { ...headersEn, Authorization: `Bearer ${custToken}` },
    body: JSON.stringify({ language: 'en' })
  });
};
