const db = require('../../db');
const { generateId } = require('../../lib/misc');
const { createNotification, appendPaymentEvent } = require('../../lib/audit');
const { signBillRow , signBillUrl } = require('../../lib/bills');
const {
  enrichOrder, _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');
const payments = require('../../lib/payments');
const smsHelper = require('../../lib/sms');

function registerAdminBillPhotosRoutes(app) {
app.get('/api/admin/bill-photos', async (req, res) => {
  const { stockist_id, date_from, date_to, bill_status, page = 1 } = req.query;
  let billPhotos = await db.getTable('product_bill_photos');
  const products = await db.getTable('products');
  const stockists = await db.getTable('stockists');

  if (stockist_id) {
    billPhotos = billPhotos.filter(b => b.stockist_id === stockist_id);
  }
  if (bill_status) {
    billPhotos = billPhotos.filter(b => b.bill_status === bill_status);
  }
  if (date_from) {
    const fromTime = new Date(date_from).getTime();
    billPhotos = billPhotos.filter(b => new Date(b.uploaded_at).getTime() >= fromTime);
  }
  if (date_to) {
    const toTime = new Date(date_to).getTime();
    billPhotos = billPhotos.filter(b => new Date(b.uploaded_at).getTime() <= toTime);
  }

  const pageSize = 50;
  const pageNum = parseInt(page, 10) || 1;
  const startIndex = (pageNum - 1) * pageSize;

  const ledger = await db.getTable('points_ledger');
  const orderItems = await db.getTable('order_items');
  const commissionRates = await db.getTable('commission_rates');

  const enrichedList = billPhotos.map(b => {
    const p = products.find(prod => prod.id === b.product_id);
    const s = stockists.find(st => st.id === b.stockist_id);

    const sp = b.selling_price_at_upload || (p ? p.price : 0);
    const cp = b.cost_price_at_upload || (p ? p.cost_price : 0);
    const marginPct = sp > 0 ? ((sp - cp) / sp) * 100 : 0;

    const cat = p ? p.category : 'groceries';
    const catConfig = commissionRates.find(c => c.category === cat);
    const marginThreshold = catConfig && catConfig.margin_threshold_percent !== undefined ? parseFloat(catConfig.margin_threshold_percent) : 50.00;

    let heldPoints = 0;
    let affectedOrdersCount = 0;
    if (b.bill_status === 'PENDING') {
      const heldRows = ledger.filter(l => l.type === 'EARN_HELD' && l.billing_sync_status === 'HELD');
      for (const hr of heldRows) {
        const items = orderItems.filter(oi => oi.order_id === hr.order_id);
        if (items.some(oi => oi.product_id === b.product_id)) {
          heldPoints += parseFloat(hr.amount);
          affectedOrdersCount++;
        }
      }
    }

    return {
      ...b,
      created_at: b.uploaded_at,
      product_name: p ? (p.deleted_at ? p.name + ' (Deleted by shopkeeper)' : p.name) : 'Unknown Product',
      stockist_name: s ? s.name : 'Unknown Stockist',
      margin_pct: marginPct,
      margin_threshold: marginThreshold,
      held_points: heldPoints,
      affected_orders: affectedOrdersCount
    };
  });

  enrichedList.sort((a, b) => {
    if (a.bill_status === 'PENDING' && b.bill_status !== 'PENDING') return -1;
    if (b.bill_status === 'PENDING' && a.bill_status !== 'PENDING') return 1;
    if (b.held_points !== a.held_points) return b.held_points - a.held_points;
    return new Date(b.uploaded_at) - new Date(a.uploaded_at);
  });

  const paginated = enrichedList.slice(startIndex, startIndex + pageSize);

  return res.json({
    total: enrichedList.length,
    page: pageNum,
    page_size: pageSize,
    data: paginated.map(signBillRow)
  });
});

app.post('/api/admin/bill-photos/:id/verify', async (req, res) => {
  const { id } = req.params;
  const billPhotos = await db.getTable('product_bill_photos');
  const bill = billPhotos.find(b => b.id === id);
  if (!bill) return res.status(404).json({ error: 'Bill photo not found' });

  bill.bill_status = 'VERIFIED';
  await db.saveTable('product_bill_photos', billPhotos);

  const products = await db.getTable('products');
  let product = products.find(p => p.id === bill.product_id);
  if (product && product.latest_bill_photo_id === bill.id) {
    product.is_sellable = true;
    await db.saveTable('products', products);
  }

  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.id === bill.stockist_id);
  if (stockist) {
    stockist.verified_bill_streak = (stockist.verified_bill_streak || 0) + 1;
    await db.saveTable('stockists', stockists);
  }

  const ledger = await db.getTable('points_ledger');
  const heldRows = ledger.filter(l => l.type === 'EARN_HELD' && l.billing_sync_status === 'HELD');
  const orderItems = await db.getTable('order_items');

  for (const heldRow of heldRows) {
    const items = orderItems.filter(oi => oi.order_id === heldRow.order_id);
    const hasThisProduct = items.some(oi => oi.product_id === bill.product_id);
    if (!hasThisProduct) continue;

    let allVerified = true;
    for (const item of items) {
      const p = products.find(prod => prod.id === item.product_id);
      if (p && p.latest_bill_photo_id) {
        const b = billPhotos.find(bp => bp.id === p.latest_bill_photo_id);
        if (!b || b.bill_status === 'PENDING' || b.bill_status === 'REJECTED') {
          allVerified = false;
          break;
        }
      } else {
        allVerified = false;
        break;
      }
    }

    if (allVerified) {
      const alreadyReleased = ledger.some(l => l.reference_id === heldRow.id && (l.type === 'EARN' || l.type === 'EARN_VOID'));
      if (!alreadyReleased) {
        await db.insertRow('points_ledger', {
          id: 'l-' + generateId(),
          tenant_id: heldRow.tenant_id,
          region_id: heldRow.region_id,
          customer_id: heldRow.customer_id,
          amount: heldRow.amount,
          type: 'EARN',
          order_id: heldRow.order_id,
          description: heldRow.description + ' (Verified)',
          created_at: new Date().toISOString(),
          billing_sync_status: 'PENDING',
          reference_id: heldRow.id
        });
        await db.updateRow('points_ledger', heldRow.id, { billing_sync_status: 'RELEASED' });
      }
    }
  }

  try {
    if (stockist && stockist.user_id) {
      await createNotification({
        userId: stockist.user_id,
        type: 'bill_approved',
        title: 'Bill approved',
        body: `Bill for ${product ? product.name : 'product'} approved`,
        link: `product:${bill.product_id}`
      });
    }
  } catch (notifErr) {
    console.error('[notification] Failed to create bill_approved notification:', notifErr);
  }

  return res.json({ success: true, bill: signBillRow(bill), product });
});

app.post('/api/admin/bill-photos/:id/reject', async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  if (!reason || reason.trim().length < 5) {
    return res.status(400).json({ error: 'reason_too_short', message: 'Reject reason must be at least 5 characters' });
  }

  const billPhotos = await db.getTable('product_bill_photos');
  const bill = billPhotos.find(b => b.id === id);
  if (!bill) return res.status(404).json({ error: 'Bill photo not found' });

  bill.bill_status = 'REJECTED';
  bill.rejection_reason = reason;
  await db.saveTable('product_bill_photos', billPhotos);

  const products = await db.getTable('products');
  const product = products.find(p => p.id === bill.product_id);
  if (product && product.latest_bill_photo_id === bill.id) {
    product.is_sellable = false;
    await db.saveTable('products', products);
  }

  const stockists = await db.getTable('stockists');
  const stockist = stockists.find(s => s.id === bill.stockist_id);
  if (stockist) {
    stockist.verified_bill_streak = 0;
    await db.saveTable('stockists', stockists);
  }

  const ledger = await db.getTable('points_ledger');
  const heldRows = ledger.filter(l => l.type === 'EARN_HELD' && l.billing_sync_status === 'HELD');
  const orderItems = await db.getTable('order_items');
  const users = await db.getTable('users');

  if (stockist) {
    const user = users.find(u => u.id === stockist.user_id);
    if (user && user.phone) {
      if (smsHelper.isSmsConfigured()) {
        try {
          const prodName = product ? product.name : 'a product';
          await smsHelper.sendSms(user.phone, `Beniffy: your bill for ${prodName} was rejected. Reason: ${reason}. Upload a new bill in the app to resume selling.`);
        } catch (e) {
          console.error('[SMS] Failed to send rejection SMS:', e.message);
        }
      }
    }
  }

  for (const heldRow of heldRows) {
    const items = orderItems.filter(oi => oi.order_id === heldRow.order_id);
    const hasThisProduct = items.some(oi => oi.product_id === bill.product_id);
    if (!hasThisProduct) continue;

    const alreadyVoided = ledger.some(l => l.reference_id === heldRow.id && (l.type === 'EARN' || l.type === 'EARN_VOID'));
    if (!alreadyVoided) {
      await db.insertRow('points_ledger', {
        id: 'l-' + generateId(),
        tenant_id: heldRow.tenant_id,
        region_id: heldRow.region_id,
        customer_id: heldRow.customer_id,
        amount: 0, // held points were never in the balance; a positive amount here would credit them
        type: 'EARN_VOID',
        order_id: heldRow.order_id,
        description: `Points voided for Order #${heldRow.order_id.substring(2).toUpperCase()} (${heldRow.amount} pts): ${reason.trim()}`,
        created_at: new Date().toISOString(),
        billing_sync_status: 'VOIDED',
        reference_id: heldRow.id
      });
      await db.updateRow('points_ledger', heldRow.id, { billing_sync_status: 'VOIDED' });
      const customer = users.find(u => u.id === heldRow.customer_id);
      if (customer && customer.phone) {
        await smsHelper.sendSms(customer.phone, `Beniffy: Your pending points for order ${heldRow.order_id.substring(2).toUpperCase()} could not be credited. Reason: ${reason.trim()}`);
      }
    }
  }

  try {
    if (stockist && stockist.user_id) {
      await createNotification({
        userId: stockist.user_id,
        type: 'bill_rejected',
        title: 'Bill rejected',
        body: `Bill for ${product ? product.name : 'product'} rejected: ${reason}`,
        link: `product:${bill.product_id}`
      });
    }
  } catch (notifErr) {
    console.error('[notification] Failed to create bill_rejected notification:', notifErr);
  }

  return res.json({ success: true, bill: signBillRow(bill), product });
});

app.post('/api/admin/bill-photos/:id/signed-url', async (req, res) => {
  const { id } = req.params;
  const billPhotos = await db.getTable('product_bill_photos');
  const bill = billPhotos.find(b => b.id === id);
  if (!bill) return res.status(404).json({ error: 'Bill photo not found' });

  try {
    const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
    const signedUrl = signBillUrl(bill.r2_key, 3600);
    return res.json({ signed_url: signedUrl, expires_at: expiresAt });
  } catch (err) {
    console.error('Failed to generate signed URL:', err);
    return res.status(500).json({ error: 'failed_signed_url', message: 'Could not generate signed bill URL.' });
  }
});
}

function registerAdminOrdersTransactionsRoutes(app) {
app.post('/api/admin/release-split/:orderId', async (req, res) => {
  const { orderId } = req.params;
  const orders = await db.getTable('orders');
  const order = orders.find(o => o.id === orderId);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  if (order.split_released) {
    return res.json({ success: true, no_op: true, message: 'Split already released. No action taken.' });
  }

  if (order.payment_status !== 'HELD' && order.payment_status !== 'PAID_ONLINE') {
    return res.status(400).json({ error: 'Order is not in HELD state. Cannot release.' });
  }

  if (order.payment_method === 'ONLINE' || order.razorpay_payment_id) {
    try {
      await payments.releaseTransfer({
        orderId: order.id,
        transferId: order.transfer_id,
        stockistId: order.stockist_id
      });
    } catch (relErr) {
      console.warn('[release-split] Transfer release notice:', relErr.message);
    }
  }

  order.payment_status = 'SPLIT_RELEASED';
  order.split_released = true;
  await db.saveTable('orders', orders);

  const splitPayouts = await db.getTable('split_payouts');
  const payout = splitPayouts.find(sp => sp.order_id === orderId);
  if (payout) {
    payout.status = 'SPLIT_RELEASED';
    await db.updateRow('split_payouts', payout.id, payout);
  }

  appendPaymentEvent(orderId, 'SPLIT_RELEASED', order.total_price, {
    stockist_share: payout ? payout.stockist_amount : 0,
    platform_share: payout ? payout.platform_amount : 0
  });



  return res.json({ success: true, order: await enrichOrder(order, req) });
});

app.post('/api/admin/orders/:id/refund', async (req, res) => {
  const { id } = req.params;
  const orders = await db.getTable('orders');
  const order = orders.find(o => o.id === id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  if (order.payment_status === 'REFUNDED') {
    return res.json({ success: true, order: await enrichOrder(order, req) });
  }

  if (order.payment_status !== 'REFUND_DUE') {
    return res.status(400).json({ error: 'Order is not in REFUND_DUE state' });
  }

  // The cancellation decided the refund (full, or minus the fee for a no-show).
  let refundAmount;
  if (order.refund_amount !== undefined && order.refund_amount !== null) {
    refundAmount = parseFloat(order.refund_amount);
  } else {
    // Orders cancelled before refund_amount was recorded.
    const splitPayouts = await db.getTable('split_payouts');
    const payout = splitPayouts.find(sp => sp.order_id === id);
    const platformCommission = payout ? parseFloat(payout.platform_amount) : 0;
    const orderAmountPaid = order.amount_paid !== undefined && order.amount_paid !== null ? order.amount_paid : order.total_price;
    refundAmount = Math.max(0, orderAmountPaid - platformCommission);
  }

  if (order.payment_method === 'ONLINE' || order.razorpay_payment_id) {
    try {
      const refundRes = await payments.refundPayment({
        orderId: order.id,
        paymentId: order.razorpay_payment_id,
        amount: refundAmount,
        reason: 'Admin refund'
      });
      order.refund_id = refundRes?.id || refundRes?.refund_id;
    } catch (refErr) {
      console.error('[admin:refund] Failed to process online refund:', refErr);
      return res.status(500).json({ error: 'Gateway refund failed: ' + refErr.message });
    }
  }

  order.payment_status = 'REFUNDED';
  order.refund_amount = refundAmount;
  await db.saveTable('orders', orders);

  appendPaymentEvent(id, 'REFUNDED', refundAmount, { net_refund: refundAmount, refund_id: order.refund_id });

  return res.json({ success: true, order: await enrichOrder(order, req) });
});

app.get('/api/admin/transactions', async (req, res) => {
  const orders = await db.getTable('orders');
  const enriched = (await Promise.all(orders.map(o => enrichOrder(o, req)))).reverse();
  return res.json(enriched);
});

app.get('/api/admin/cod-commission', async (req, res) => {
  const codLedger = await db.getTable('cod_commission_ledger');
  const stockists = await db.getTable('stockists');

  const summary = {};
  codLedger.forEach(e => {
    if (!summary[e.stockist_id]) {
      const s = stockists.find(st => st.id === e.stockist_id);
      summary[e.stockist_id] = { stockist_id: e.stockist_id, stockist_name: s ? s.name : 'Unknown', total_outstanding: 0, total_settled: 0 };
    }
    if (e.settled) summary[e.stockist_id].total_settled += e.amount_owed;
    else summary[e.stockist_id].total_outstanding += e.amount_owed;
  });

  return res.json(Object.values(summary));
});

app.get('/api/admin/payment-ledger', async (req, res) => {
  const { orderId } = req.query;
  const ledger = await db.getTable('payment_ledger');
  const filtered = orderId ? ledger.filter(e => e.order_id === orderId) : ledger;
  return res.json(filtered.reverse());
});
}

module.exports = { registerAdminBillPhotosRoutes, registerAdminOrdersTransactionsRoutes };
