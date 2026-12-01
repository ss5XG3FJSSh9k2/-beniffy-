import assert from 'node:assert/strict';
import { formatLedgerDescription } from '../src/lib/ledger-text.js';
import { formatNotificationTitle, formatNotificationBody, formatNotification } from '../src/lib/notification-text.js';

const makeT = (lang) => (en, hi, bn) => (lang === 'hi' ? hi : lang === 'bn' ? bn : en);
const tEn = makeT('en');
const tHi = makeT('hi');
const tBn = makeT('bn');

const ledgerCases = [
  'Welcome signup bonus points',
  'Earned from Order #SEED-DELIV at Madan Grocers',
  'Earned from Order #ORD123 at Green Mart (Verified)',
  'Coupon: Festival ₹50 Off',
  'Reward Redemption: FastNet 100 Mbps',
  'Broadband Bill Discount - ₹50',
  'WiFi Speed Booster 48h (100 Mbps)',
  'WiFi Data Top-up 10 GB',
  'Cable TV Basic Pack - 1 Month Free',
  'Cable TV HD Premium Pack - 1 Month',
  'Cable TV Kids & Family Bundle',
  'Cable TV Recharge Package',
  'Redeemed points against Broadband Bill',
  'Reward redemption refunded: coupon change',
  'Reversal of points earned from Cancelled Order #ORD99',
  'Coupon points returned: cancelled order #ORD99',
  'Held points (12.5) voided: cancelled order #ORD99',
  'Points voided for Order #ORD99 (10 pts): Invalid bill',
  'Referral bonus for inviting Ramesh',
  'Welcome bonus for joining via referral from Suresh',
  'Manual admin credit: Goodwill adjustment',
  'Refund for rejected redemption approval ra-123'
];

for (const input of ledgerCases) {
  assert.equal(formatLedgerDescription(input, tEn), input, `en mismatch for: ${input}`);
  const hi = formatLedgerDescription(input, tHi);
  const bn = formatLedgerDescription(input, tBn);
  assert.notEqual(hi, input, `hi should translate: ${input}`);
  assert.notEqual(bn, input, `bn should translate: ${input}`);
  assert.notEqual(hi, bn, `hi and bn should differ: ${input}`);
}

assert.equal(formatLedgerDescription('Some custom unknown ledger note', tBn), 'Some custom unknown ledger note');

const notifTitles = [
  'New order',
  'New order received',
  'Product out of stock',
  'KYC approved',
  'Bill approved',
  'Bill rejected',
  'Payout marked paid',
  'Order cancelled',
  'New redemption to fulfill',
  'Dispute resolved',
  'Feedback status updated'
];

for (const title of notifTitles) {
  assert.equal(formatNotificationTitle(title, tEn), title);
  const hi = formatNotificationTitle(title, tHi);
  const bn = formatNotificationTitle(title, tBn);
  assert.notEqual(hi, title, `hi title should translate: ${title}`);
  assert.notEqual(bn, title, `bn title should translate: ${title}`);
  assert.notEqual(hi, bn, `hi and bn title should differ: ${title}`);
}
assert.equal(formatNotificationTitle('Custom Title', tBn), 'Custom Title');

const notifBodies = [
  'Order #o-123 received',
  'New pickup order o-seed-conf received',
  'Basmati Rice is out of stock',
  'Your KYC application has been approved',
  'Bill for Rice 5kg approved',
  'Bill for Rice 5kg rejected: blurry image',
  'Payout marked paid (Ref: UTR12345)',
  'Cancelled by customer',
  'Customer Amit (phone: 9876543210) has redeemed "HD Pack". Please verify and mark fulfilled in your partner app. Approval ID: ra-1',
  'Redemption dispute resolved to fulfill',
  'Your feedback status changed to RESOLVED'
];

for (const body of notifBodies) {
  assert.equal(formatNotificationBody(body, tEn), body);
  const hi = formatNotificationBody(body, tHi);
  const bn = formatNotificationBody(body, tBn);
  assert.notEqual(hi, body, `hi body should translate: ${body}`);
  assert.notEqual(bn, body, `bn body should translate: ${body}`);
  assert.notEqual(hi, bn, `hi and bn body should differ: ${body}`);
}
assert.equal(formatNotificationBody('Custom unknown body', tHi), 'Custom unknown body');

const pair = formatNotification({ title: 'New order', body: 'Order #o-1 received' }, tBn);
assert.equal(pair.title, 'নতুন অর্ডার');
assert.ok(pair.body.includes('o-1'));

console.log(`check-formatters: ${ledgerCases.length} ledger patterns + ${notifTitles.length} notification titles + ${notifBodies.length} notification bodies passed in en/hi/bn.`);
