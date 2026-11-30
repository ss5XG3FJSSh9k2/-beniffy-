import React from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, ArrowRightLeft, Ban, CheckCheck, CheckCircle2, ChevronDown, ChevronUp, Gift, Key, MessageSquare, RefreshCw, ShoppingBag, Sparkles, Store, Truck, User, UserCheck } from 'lucide-react';
import { AppSplash } from '../../components/AppSplash';
import { LeaveGuardModal } from '../../components/LeaveGuardModal';
import { UnsavedChangesBar } from '../../components/UnsavedChangesBar';
import { plural } from '../../lib/format';
import { useApp } from '../../context/AppContext';
import CustomerStore from './CustomerStore';
import CustomerCart from './CustomerCart';
import CustomerPointShop from './CustomerPointShop';
import CustomerLedger from './CustomerLedger';
import CustomerOrders from './CustomerOrders';
import CustomerProfile from './CustomerProfile';
import CustomerTrack from './CustomerTrack';

export default function CustomerView() {
  const {
    activeStripIndex, cartSubtotal, checkoutResult, currentCart, currentUser, customerAppTab, customerBalance, customerCarts, customerLeaveGuard, customerOrders, customerStockists, deliverySwitchConfirm, devToolsEnabled, estimatedEarnPoints, expandedBreakdownOrders, formatOrderStatusDisplay, formatPickupSlotDisplay, formatPoints, getAvailableSlots, handleCustomerTabClick, handleDiscardProfile, handleLogout, handleNoShowAction, handleSaveProfile, handleSwitchToDelivery, handleSwitchToDeliveryConfirmed, hasSeenSwipeHint, isCustomerDirty, loadCustomerData, noShowAlert, prepElapsedOrders, profileSaving, regions, renderAuthForm, renderCancelButtonOrClosed, renderCustomerPaymentBadge, renderCustomerPaymentText, rescheduleSlot, resolve, setActiveStripIndex, setCheckoutResult, setCustomerAppTab, setCustomerCarts, setDeliverySwitchConfirm, setHasSeenSwipeHint, setNoShowAlert, setPhoneEl, setRescheduleSlot, setSelectedStockist, setShowCartsSheet, setSimulatedWaMessage, setSplash, setSwipeStartX, setSwipeStartY, setTrackingOrder, showCartsSheet, showToast, simulatedWaMessage, splash, stripScrollRef, swipeStartX, swipeStartY, t, themes, toggleBreakdown, triggerConfirmModal
  } = useApp();
    const isLoggedOut = !currentUser || currentUser.role !== 'CUSTOMER';
    const activeRegionName = currentUser ? (regions.find(r => r.id === currentUser.region_id)?.name || 'Kolkata South (Garia)') : 'Kolkata South (Garia)';

    // Minutes until a pickup order is ready / a delivery order arrives, or null
    // when there is nothing meaningful to show.
    const computeEta = (order) => {
      const prep = parseInt(order.pickup_eta_minutes, 10) || 15;
      const isPickup = order.fulfillment_type === 'PICKUP';
      switch (order.status) {
        case 'CONFIRMING':
        case 'PENDING': return isPickup ? prep : prep + 10;
        case 'RECEIVED': return prep;
        case 'READY': return isPickup ? 0 : 10;
        default: return null;
      }
    };
    const etaLabel = (order) => {
      const mins = computeEta(order);
      if (mins === null) return null;
      if (order.fulfillment_type === 'PICKUP') {
        return mins === 0
          ? t('Ready for pickup', 'पिकअप के लिए तैयार', 'পিকআপের জন্য প্রস্তুত')
          : `${t('Ready in', 'तैयार होने में', 'প্রস্তুত হতে')} ${mins} ${t('mins', 'मिनट', 'মিনিট')}`;
      }
      return `${t('Arriving in', 'आने में', 'আসছে')} ${mins} ${t('mins', 'मिनट', 'মিনিট')}`;
    };
    const activeOrderList = [...(customerOrders || [])]
      .filter(o => !['DELIVERED', 'CANCELLED', 'NO_SHOW'].includes(o.status))
      .sort((a,b) => new Date(b.created_at) - new Date(a.created_at));

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
        <div className="perspective-banner">
          <span><UserCheck size={14} style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'middle' }} /> {t('Customer View', 'कस्टमर व्यू', 'গ্রাহক মোড')}: {isLoggedOut ? t('Not logged in', 'लॉग इन नहीं है', 'লগইন করা নেই') : `${currentUser.name} (${activeRegionName})`}</span>
        </div>
        
        <div className="phone-mockup" ref={setPhoneEl} data-theme={resolve(themes.customer)}>
          <div className="phone-screen">
            {splash.app === 'customer' && <AppSplash theme={resolve(themes.customer)} key={splash.key} role={null} onDone={() => setSplash(s => ({ ...s, app: null }))} />}
            {isLoggedOut ? (
              renderAuthForm('customer')
            ) : (
              <>

                {checkoutResult && (
                  <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet)', display: 'flex', flexDirection: 'column', padding: '1.25rem', overflowY: 'auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '1rem', marginTop: '1rem' }}>
                      <div style={{ display: 'inline-flex', padding: '0.5rem', borderRadius: '50%', background: 'var(--success-glow)', color: 'var(--accent)', marginBottom: '0.5rem' }}>
                        <CheckCircle2 size={36} />
                      </div>
                      <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)' }}>{t('Order Placed', 'ऑर्डर सफल हुआ', 'অর্ডার সফল হয়েছে')}</h3>
                    </div>

                    {/* Fulfillment Setup Block for placed orders */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                      <h4 style={{ fontSize: '0.8rem', color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem' }}>{t('Your order', 'आपका ऑर्डर', 'আপনার অর্ডার')}</h4>
                      {checkoutResult.orders.map(o => {
                        const isPrepElapsed = prepElapsedOrders.includes(o.id);
                        return (
                          <div key={o.id} style={{ background: 'var(--bg-surface)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '0.75rem' }}>
                              <span>{o.stockist_name}</span>
                              <span style={{ color: 'var(--accent)' }}>#{o.id.substring(2).toUpperCase()}</span>
                            </div>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                              {t('Subtotal', 'उप-योग', 'উপ-মোট')}: ₹{parseFloat(o.subtotal).toFixed(2)} 
                              {parseFloat(o.delivery_fee) > 0 && ` | ${t('Delivery', 'डिलिवरी', 'ডেলিভারি')}: ₹${parseFloat(o.delivery_fee).toFixed(2)}`}
                              {parseFloat(o.coupon_discount || 0) > 0 && ` | ${t('Coupon', 'कूपन', 'কুপন')}: -₹${parseFloat(o.coupon_discount).toFixed(2)}`}
                              <br />
                              <strong style={{ color: 'var(--text-main)' }}>{renderCustomerPaymentText(o)}</strong>
                              <div style={{ marginTop: '0.25rem' }}>{renderCustomerPaymentBadge(o)}</div>
                            </div>
                            
                            {o.fulfillment_type === 'PICKUP' ? (
                              <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <Store size={12} />
                                    <span>{t('Pickup', 'पिकअप', 'পিকআপ')}{formatPickupSlotDisplay(o.pickup_slot) ? ` · ${formatPickupSlotDisplay(o.pickup_slot)}` : ''}</span>
                                  </span>
                                </div>
                                <div style={{ background: 'var(--surface-overlay)', padding: '0.5rem', borderRadius: '6px', fontSize: '0.7rem', border: '1px solid var(--border-color)', marginTop: '0.25rem', marginBottom: '0.25rem' }}>
                                  <span style={{ color: 'var(--text-muted)' }}>{t('Scheduled Pickup Slot:', 'निर्धारित पिकअप स्लॉट:', 'নির্ধারিত পিকআপ স্লট:')} </span>
                                  <strong style={{ color: 'var(--text-main)' }}>{formatPickupSlotDisplay(o.pickup_slot) || t('Not set', 'निर्धारित नहीं', 'নির্ধারিত নেই')}</strong>
                                </div>
                                <div style={{ background: 'var(--primary-glow)', border: '1px dashed var(--primary)', borderRadius: '6px', padding: '0.4rem', marginTop: '0.4rem', textAlign: 'center' }}>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}><Key size={10} style={{ display: 'inline', marginRight: '0.2rem', verticalAlign: 'middle' }} /> {t('Verification PIN:', 'सत्यापन पिन:', 'পিকআপ কোড:')}</span>
                                  <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.15em' }}>{o.pickup_pin || '1234'}</div>
                                </div>

{(() => {
                                    const stockist = customerStockists.find(s => s.id === o.stockist_id);
                                    const region = stockist ? regions.find(r => r.id === stockist.region_id) : null;
                                    const deliveryFeeVal = region && region.delivery_fee !== undefined && region.delivery_fee !== null ? parseFloat(region.delivery_fee) : null;
                                    const isDisabled = deliveryFeeVal === null;
                                    return (
                                      <button 
                                        className="btn btn-secondary" 
                                        disabled={isDisabled}
                                        style={{ width: '100%', padding: '0.35rem', fontSize: '0.65rem', marginTop: '0.5rem', opacity: isDisabled ? 0.5 : 1, cursor: isDisabled ? 'not-allowed' : 'pointer' }}
                                        onClick={() => !isDisabled && triggerConfirmModal(
                                          t('Switch to Delivery', 'डिलिवरी पर स्विच करें', 'ডেলিভারিতে পরিবর্তন করুন'),
                                          t('Are you sure you want to switch to delivery? A delivery fee of ₹', 'क्या आप डिलीवरी पर स्विच करना चाहते हैं? आपके ऑर्डर में ₹', 'আপনি কি নিশ্চিত যে আপনি ডেলিভারিতে পরিবর্তন করতে চান? আপনার অর্ডারে ₹') + deliveryFeeVal + t(' will be added to your order.', ' का डिलीवरी शुल्क जोड़ा जाएगा।', ' ডেলিভারি ফি যোগ করা হবে।'),
                                          () => handleSwitchToDelivery(o.id),
                                          false,
                                          t('Yes, Switch', 'हाँ, स्विच करें', 'হ্যাঁ, পরিবর্তন করুন'),
                                          t('No', 'नहीं', 'না')
                                        )}
                                      >
                                        {t('Switch to Delivery', 'डिलिवरी पर स्विच करें', 'ডেলিভারি মোডে যান')} {!isDisabled && `(+₹${deliveryFeeVal})`}
                                      </button>
                                    );
                                  })()}
                              </div>
                            ) : (
                              <div>
                                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <Truck size={12} />
                                  <span>{t('Home delivery', 'होम डिलीवरी', 'হোম ডেলিভারি')}</span>
                                </span>
                                <p style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>{t('Shipping charges applied. Cannot switch back to pickup.', 'डिलिवरी शुल्क लागू। अब पिकअप पर वापस नहीं जा सकते।', 'ডেলিভারি চার্জ যুক্ত হয়েছে। পিকআপে ফিরে যাওয়া সম্ভব নয়।')}</p>
                              </div>
                            )}

                            {renderCancelButtonOrClosed(o)}

                            {/* Transparent Points Breakdown Receipt */}
                            <div style={{ marginTop: '0.4rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                              <button 
                                className="btn btn-secondary" 
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', fontSize: '0.65rem', padding: '0.35rem', background: 'var(--surface-overlay)', border: '1px solid var(--border-color)' }}
                                onClick={() => toggleBreakdown(o.id)}
                              >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <Sparkles size={12} style={{ color: 'var(--primary)' }} />
                                  {t('Show Points Breakdown', 'पॉइंट्स विवरण दिखाएं', 'পয়েন্টের হিসাব দেখান')}
                                </span>
                                {expandedBreakdownOrders.has(o.id) ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                              </button>
                              
                              {expandedBreakdownOrders.has(o.id) && (
                                <div style={{ padding: '0.5rem', background: 'var(--surface-overlay)', borderRadius: '6px', fontSize: '0.65rem', border: '1px solid var(--border-color)', marginTop: '0.15rem' }}>
                                  <div style={{ fontWeight: 'bold', color: 'var(--accent)' }}>
                                    {t('Point Breakdown', 'पॉइंट्स विवरण', 'পয়েন্ট হিসাব')}
                                  </div>
                                  <div style={{ marginTop: '0.2rem', color: o.points_status === 'HELD' ? 'var(--warning)' : 'var(--text-muted)' }}>
                                    {o.points_status === 'HELD' ? (
                                      t('Points pending verification', 'पॉइंट्स सत्यापन हेतु लंबित हैं', 'পয়েন্ট যাচাইয়ের অপেক্ষায়')
                                    ) : (
                                      o.margin && o.earnRatePercent ? (
                                        t(
                                          `You earned ${o.pointsCredited || o.points_credited || 0} ${plural(o.pointsCredited || o.points_credited || 0, 'pt', 'pts')} from ${o.stockist_name || 'Store'}. This order's margin was ₹${o.margin} at your ${o.earnRatePercent}% rate.`,
                                          `आपने ${o.stockist_name || 'Store'} से ${o.pointsCredited || o.points_credited || 0} pts कमाए हैं। इस ऑर्डर का मुनाफा ₹${o.margin} व आपकी दर ${o.earnRatePercent}% थी।`,
                                          `আপনি ${o.stockist_name || 'Store'} থেকে ${o.pointsCredited || o.points_credited || 0} pts পেয়েছেন। এই অর্ডারে লাভ ছিল ₹${o.margin} ও আপনার হার ${o.earnRatePercent}% ছিল।`
                                        )
                                      ) : (
                                        t(
                                          `You earned ${o.pointsCredited || o.points_credited || 0} ${plural(o.pointsCredited || o.points_credited || 0, 'pt', 'pts')} from ${o.stockist_name || 'Store'}.`,
                                          `आपने ${o.stockist_name || 'Store'} से ${o.pointsCredited || o.points_credited || 0} pts कमाए हैं।`,
                                          `আপনি ${o.stockist_name || 'Store'} থেকে ${o.pointsCredited || o.points_credited || 0} pts পেয়েছেন।`
                                        )
                                      )
                                    )}</div>
                                </div>
                              )}
                            </div>

                            {/* WhatsApp Notification Share Trigger (§B1) */}
                            {devToolsEnabled && (
                              <button 
                                className="btn btn-secondary" 
                                style={{ width: '100%', padding: '0.35rem', fontSize: '0.65rem', marginTop: '0.35rem', background: 'var(--success-glow)', color: 'var(--success-text)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}
                                onClick={() => {
                                  setSimulatedWaMessage({
                                    orderId: o.id,
                                    customerName: currentUser.name,
                                    stockistName: o.stockist_name,
                                    totalPrice: o.total_price,
                                    pickupPin: o.pickup_pin,
                                    points: o.pointsCredited || o.points_credited || 0,
                                    subtotal: o.subtotal,
                                    fulfillmentType: o.fulfillment_type
                                  });
                                }}
                              >
                                <MessageSquare size={12} /> {t('Preview WhatsApp Notification', 'व्हाट्सएप सूचना का पूर्वावलोकन', 'হোয়াটসঅ্যাপ নোটিফিকেশন প্রিভিউ')}
                              </button>
                            )}

                          </div>
                        );
                      })}
                    </div>

                    <button className="btn btn-accent" style={{ marginTop: 'auto' }} onClick={() => { setCheckoutResult(null); loadCustomerData(); }}>
                      {t('Done & Continue Shopping', 'पूर्ण और खरीदारी जारी रखें', 'সম্পন্ন ও বাজার করা চালিয়ে যান')}
                    </button>
                  </div>
                )}

                {/* Simulated WhatsApp Mockup Overlay */}
                {simulatedWaMessage && (
                  <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column' }}>
                    {/* WhatsApp Header */}
                    <div style={{ background: 'var(--primary)', padding: '0.75rem 0.5rem 0.5rem 0.5rem', color: 'var(--on-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button 
                        style={{ background: 'none', border: 'none', color: 'var(--on-primary)', display: 'flex', alignItems: 'center', cursor: 'pointer' }}
                        onClick={() => setSimulatedWaMessage(null)}
                      >
                        <ArrowLeft size={16} />
                      </button>
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--on-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 'bold', fontSize: '0.75rem' }}>
                        {/* i18n-ignore: Brand initials avatar */}
                        FN
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>{t('Beniffy Updates', 'Beniffy अपडेट्स', 'Beniffy আপডেট')}</span>
                        <span style={{ fontSize: '0.55rem', opacity: 0.8 }}>{t('online', 'ऑनलाइन', 'অনলাইন')}</span>
                      </div>
                    </div>

                    {/* Chat Body */}
                    <div style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto', background: 'var(--bg-main)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ alignSelf: 'center', background: 'var(--text-main)', color: 'var(--text-muted)', padding: '0.2' + 'rem 0.4' + 'rem', borderRadius: '4px', fontSize: '0.55rem', textTransform: 'uppercase' }}>
                        {t('Today', 'आज', 'আজ')}
                      </div>
                      
                      {/* Message Bubble */}
                      <div style={{ alignSelf: 'flex-start', background: 'var(--bg-surface-elevated)', color: 'var(--text-main)', padding: '0.5rem 0.75rem', borderRadius: '0 8px 8px 8px', maxWidth: '85%', fontSize: '0.7rem', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <span style={{ color: 'var(--success-text)', fontWeight: 'bold', fontSize: '0.65rem' }}>Beniffy</span>
                        <p style={{ margin: 0, whiteSpace: 'pre-line' }}>
                          {`Hello ${simulatedWaMessage.customerName || 'Valued Customer'}!\n\nYour Beniffy order is confirmed at *${simulatedWaMessage.stockistName}*.\n\n*Order ID:* #${simulatedWaMessage.orderId.substring(2).toUpperCase()}\n*Total Price:* ₹${simulatedWaMessage.totalPrice}\n*Subtotal:* ₹${simulatedWaMessage.subtotal}\n*Rewards Earned:* +${simulatedWaMessage.points} ${plural(simulatedWaMessage.points, 'pt', 'pts')}\n\n${
                            simulatedWaMessage.fulfillmentType === 'PICKUP'
                              ? `*Fulfillment:* Store Pickup\n*Verification PIN:* ${simulatedWaMessage.pickupPin || '1234'}\n\nPlease share this PIN with the shopkeeper when picking up your items.`
                              : `*Fulfillment:* Home Delivery\n\nYour order will be delivered to your registered address shortly.`
                          }\n\nThank you for choosing Beniffy!`}
                        </p>
                        <span style={{ alignSelf: 'flex-end', fontSize: '0.5rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>10:00 <CheckCheck size={10} style={{ display: 'inline', color: 'var(--accent)' }} /></span>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div style={{ padding: '0.5rem 0.75rem', background: 'var(--bg-surface)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <button 
                        className="btn btn-secondary" 
                        style={{ width: '100%', padding: '0.5rem', fontSize: '0.75rem', fontWeight: 'bold' }}
                        onClick={() => setSimulatedWaMessage(null)}
                      >
                        {t('Close Preview', 'प्रीव्यू बंद करें', 'প্রিভিউ বন্ধ করুন')}
                      </button>
                    </div>
                  </div>
                )}

                {/* §H: One-way delivery switch confirmation overlay */}
                {deliverySwitchConfirm && (
                  <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '2rem' }}>
                    <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--warning-text)' }}>
                        <AlertTriangle size={20} />
                        <h3 style={{ fontSize: '1rem', color: 'var(--text-main)', margin: 0 }}>{t('Switch to Home Delivery?', 'होम डिलीवरी पर स्विच?', 'হোম ডেলিভারিতে যাবেন?')}</h3>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        {t('This is a one-way switch. Once switched to delivery, you cannot return to store pickup. Delivery fee will be added to your order.',
                           'यह एकतरफा बदलाव है। एक बार डिलीवरी में स्विच करने पर पिकअप पर वापस नहीं जा सकते। डिलीवरी शुल्क जुड़ जाएगा।',
                           'এটি একমুখী পরিবর্তন। একবার ডেলিভারিতে গেলে পিকআপে ফেরা যাবে না। ডেলিভারি চার্জ যোগ হবে।')}
                      </p>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setDeliverySwitchConfirm(null)}>
                          {t('Cancel', 'रद्द करें', 'বাতিল')}
                        </button>
                        <button className="btn btn-accent" style={{ flex: 1 }} onClick={() => handleSwitchToDeliveryConfirmed(deliverySwitchConfirm)}>
                          <Truck size={14} /> {t('Confirm Switch', 'स्विच की पुष्टि करें', 'পরিবর্তন নিশ্চিত করুন')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* §F19: No-show Alert overlay */}
                {noShowAlert && (
                  <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '2rem' }}>
                    <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--warning-text)' }}>
                        <AlertTriangle size={20} />
                        <h3 style={{ fontSize: '1rem', color: 'var(--text-main)', margin: 0 }}>{t('Missed Pickup?', 'पिकअप छूट गया?', 'পিকআপ মিস হয়েছে?')}</h3>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {t('If you missed your pickup slot, you can reschedule once (free) or cancel for a refund.',
                           'यदि आप अपना पिकअप स्लॉट चूक गए, तो आप एक बार पुनः निर्धारण कर सकते हैं (निःशुल्क) या रिफंड के लिए रद्द कर सकते हैं।',
                           'যদি পিকআপ স্লট মিস করেন, একবার বিনামূল্যে পুনর্নির্ধারণ করতে পারবেন অথবা ফেরতের জন্য বাতিল করুন।')}
                      </p>
                      <div className="input-group">
                        <label className="input-label">{t('New Pickup Slot', 'नया पिकअप समय', 'নতুন পিকআপ সময়')}</label>
                        <select className="text-input" value={rescheduleSlot} onChange={e => setRescheduleSlot(e.target.value)}>
                          <option value="">{t('-- Select slot --', '-- स्लॉट चुनें --', '-- স্লট বেছে নিন --')}</option>
                          {(() => {
                            const ord = (customerOrders || []).find(o => o.id === noShowAlert.orderId);
                            const stockist = customerStockists.find(s => s.id === (ord?.stockist_id)) || { opening_time: '08:00', closing_time: '20:00', prep_eta_minutes: 10 };
                            const SLOTS = getAvailableSlots(stockist);
                            return SLOTS.map(slot => (
                              <option key={slot.value} value={slot.value}>{slot.label}</option>
                            ));
                          })()}
                        </select>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <button className="btn btn-accent" onClick={() => { if (!rescheduleSlot) { showToast(t('Pick a slot first', 'पहले एक समय चुनें', 'আগে একটি সময় বেছে নিন'), 'error'); return; } handleNoShowAction(noShowAlert.orderId, 'RESCHEDULE', rescheduleSlot); }}>
                          <RefreshCw size={14} /> {t('Reschedule Pickup (once free)', 'पिकअप पुनः निर्धारित करें (एक बार मुफ्त)', 'পুনরায় পিকআপ (একবার বিনামূল্যে)')}
                        </button>
                        <button className="btn btn-danger" onClick={() => handleNoShowAction(noShowAlert.orderId, 'CANCEL')}>
                          <Ban size={14} /> {t('Cancel & Get Refund', 'रद्द करें और रिफंड पाएं', 'বাতিল করুন ও ফেরত পান')}
                        </button>
                        <button className="btn btn-secondary" onClick={() => setNoShowAlert(null)}>
                          {t('Dismiss', 'बंद करें', 'বন্ধ করুন')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Inner Content based on App Tab */}
                <div style={{
                  flex: 1,
                  padding: '1rem',
                  paddingBottom: activeOrderList.length > 0
                    ? (activeOrderList.length > 1 && !hasSeenSwipeHint ? '220px' : '160px')
                    : '5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  overflowY: 'auto'
                }}>
                  
                  {/* Top Customer info bar */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{t('Delivering to', 'डिलीवरी पता', 'ডেলিভারি ঠিকানা')}</p>
                      <h4 style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>{currentUser.name} ({activeRegionName})</h4>
                    </div>
                    <button onClick={handleLogout} className="badge badge-danger" style={{ border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '0.25rem 0.5rem' }}>{t('Logout', 'लॉग आउट', 'লগ আউট')}</button>
                  </div>

                  <CustomerStore />
                  <CustomerCart />
                  <CustomerPointShop />
                  <CustomerLedger />
                  <CustomerOrders />
                  <CustomerProfile />
                  <CustomerTrack etaLabel={etaLabel} />

                </div>

                {/* Carts affordance & Cart bar */}
                {(currentCart.length > 0 || Object.keys(customerCarts).length > 0) && customerAppTab === 'store' && !showCartsSheet && (
                  <div style={{ position: 'absolute', left: 0, right: 0, bottom: activeOrderList.length > 0 ? (activeOrderList.length > 1 && !hasSeenSwipeHint ? '195px' : '145px') : '60px', padding: '0 0.5rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', zIndex: 'var(--z-float)', transition: 'bottom 0.3s' }}>
                    {Object.keys(customerCarts).length > 0 && (
                      <div style={{ alignSelf: 'center', background: 'var(--bg-surface)', color: 'var(--text-main)', padding: '0.35rem 0.75rem', borderRadius: '16px', fontSize: '0.75rem', fontWeight: 'bold', boxShadow: '0 2px 8px rgba(0,0,0,0.5)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', border: '1px solid var(--border-color)' }} onClick={() => setShowCartsSheet(true)}>
                        <ShoppingBag size={12} />
                        {Object.keys(customerCarts).length} {t(plural(Object.keys(customerCarts).length, 'cart', 'carts'), 'कार्ट', 'কার্ট')}
                      </div>
                    )}
                    {currentCart.length > 0 && (
                      <div style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        background: 'var(--accent)', color: 'var(--on-primary)', padding: '0.75rem 1rem',
                        borderRadius: '10px', cursor: 'pointer', boxShadow: '0 -4px 12px rgba(0,0,0,0.4)'
                      }} onClick={() => setCustomerAppTab('cart')}>
                        <div>
                          <div style={{ fontWeight: 700 }}>{currentCart.reduce((n,i)=>n+i.quantity,0)} {t(plural(currentCart.reduce((n,i)=>n+i.quantity,0), 'item', 'items'), 'आइटम', 'আইটেম')} · ₹{cartSubtotal.toFixed(2)}</div>
                          <div style={{ fontSize: '0.6rem', opacity: 0.9 }}>{t('Est. rewards','अनुमानित','সম্ভাব্য')}: +{formatPoints(estimatedEarnPoints)}</div>
                        </div>
                        <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>{t('View Cart','कार्ट देखें','কার্ট দেখুন')} <ArrowRight size={16} /></div>
                      </div>
                    )}
                  </div>
                )}

                {/* Active Order Strip */}
                {activeOrderList.length > 0 && !showCartsSheet && (
                  <div style={{ position: 'absolute', left: 0, right: 0, bottom: '60px', zIndex: 'var(--z-float)' }}>
                    {activeOrderList.length > 1 && !hasSeenSwipeHint && (
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.4rem', pointerEvents: 'none' }}>
                        <div style={{
                          fontSize: '0.65rem',
                          color: 'var(--text-main)',
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '16px',
                          padding: '0.25rem 0.75rem',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          animation: 'pulse 2s infinite'
                        }}>
                          {t('Swipe to see your other order', 'अपना दूसरा ऑर्डर देखने के लिए स्वाइप करें', 'আপনার অন্য অর্ডার দেখতে সোয়াইপ করুন')}
                        </div>
                      </div>
                    )}
                    <div style={{ position: 'relative' }}>
                      {activeOrderList.length > 1 && (
                        <button
                          style={{ position: 'absolute', left: '-5px', top: '50%', transform: 'translateY(-50%)', zIndex: 'var(--z-float)', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0.5rem' }}
                          onClick={() => {
                            if (!hasSeenSwipeHint) setHasSeenSwipeHint(true);
                            stripScrollRef.current?.scrollBy({ left: -300, behavior: 'smooth' });
                          }}
                        >‹</button>
                      )}
                      <div 
                        ref={stripScrollRef}
                        style={{
                          display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory',
                          scrollbarWidth: 'none', msOverflowStyle: 'none', padding: '0 0.5rem', gap: '0.5rem'
                        }} 
                        onScroll={(e) => {
                          const idx = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
                          setActiveStripIndex(idx);
                          if (!hasSeenSwipeHint && Math.abs(e.currentTarget.scrollLeft) > 10) {
                            setHasSeenSwipeHint(true);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowRight') {
                            e.currentTarget.scrollBy({ left: 300, behavior: 'smooth' });
                          } else if (e.key === 'ArrowLeft') {
                            e.currentTarget.scrollBy({ left: -300, behavior: 'smooth' });
                          }
                        }}
                        tabIndex={0}
                      >
                        {activeOrderList.map((order, i) => (
                          <div
                            key={order.id}
                            style={{
                              flex: '0 0 100%', scrollSnapAlign: 'center', boxSizing: 'border-box',
                              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                              background: 'var(--bg-surface)', color: 'var(--text-main)', padding: '0.75rem 1rem',
                              borderRadius: '10px', cursor: 'pointer', boxShadow: '0 -4px 12px rgba(0,0,0,0.4)',
                              border: '1px solid var(--border-color)'
                            }}
                            onClick={() => { setTrackingOrder(order); setCustomerAppTab('track'); }}
                            onTouchStart={e => {
                               setSwipeStartY(e.touches[0].clientY);
                               setSwipeStartX(e.touches[0].clientX);
                            }}
                            onTouchEnd={e => {
                              const dy = swipeStartY - e.changedTouches[0].clientY;
                              const dx = Math.abs(swipeStartX - e.changedTouches[0].clientX);
                              if (dy > 40 && dy > dx) setShowCartsSheet(true);
                              else if (dx > 40 && dx > dy && !hasSeenSwipeHint) setHasSeenSwipeHint(true);
                            }}
                          >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                              <strong style={{ fontSize: '0.85rem' }}>{order.stockist_name}</strong>
                              <span style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 'bold' }}>{formatOrderStatusDisplay(order.status, order.fulfillment_type)} ›</span>
                              {activeOrderList.length > 1 && (
                                <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{i + 1} {t('of', 'में से', 'এর মধ্যে')} {activeOrderList.length}</span>
                              )}
                            </div>
                            {etaLabel(order) && (
                              <div className="badge badge-success" style={{ fontSize: '0.75rem', padding: '0.3rem 0.5rem' }}>
                                {etaLabel(order)}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      {activeOrderList.length > 1 && (
                        <button
                          style={{ position: 'absolute', right: '-5px', top: '50%', transform: 'translateY(-50%)', zIndex: 'var(--z-float)', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0.5rem' }}
                          onClick={() => {
                            if (!hasSeenSwipeHint) setHasSeenSwipeHint(true);
                            stripScrollRef.current?.scrollBy({ left: 300, behavior: 'smooth' });
                          }}
                        >›</button>
                      )}
                    </div>
                    {activeOrderList.length > 1 && (
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.3rem', marginTop: '0.4rem' }}>
                        {activeOrderList.map((_, i) => (
                          <div key={i} style={{ width: '4px', height: '4px', borderRadius: '50%', background: i === activeStripIndex ? 'var(--text-main)' : 'var(--border-color)' }} />
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="phone-footer">
                  <button className={`phone-nav-btn ${customerAppTab === 'store' ? 'active' : ''}`} onClick={() => handleCustomerTabClick('store')}>
                    <ShoppingBag size={18} />
                    {t('Shop', 'दुकान', 'বাজার')}
                  </button>
                  <button className={`phone-nav-btn ${customerAppTab === 'ledger' ? 'active' : ''}`} onClick={() => handleCustomerTabClick('ledger')}>
                    <Sparkles size={18} />
                    {t('Points', 'पॉइंट्स', 'পয়েন্ট')}
                  </button>
                  <button id="nav-pointshop" className={`phone-nav-btn ${customerAppTab === 'pointshop' ? 'active' : ''}`} onClick={() => handleCustomerTabClick('pointshop')} style={{ position: 'relative' }}>
                    <Gift size={18} />
                    {t('Rewards', 'इनाम', 'রিওয়ার্ডস')}
                    {customerBalance > 0 && <span style={{ position: 'absolute', top: '4px', right: '6px', background: 'var(--accent)', color: 'var(--on-primary)', fontSize: '0.45rem', fontWeight: 'bold', borderRadius: '99px', padding: '1px 4px', lineHeight: 1.2 }}>{Math.floor(customerBalance)}</span>}
                  </button>
                  <button className={`phone-nav-btn ${customerAppTab === 'orders' ? 'active' : ''}`} onClick={() => handleCustomerTabClick('orders')}>
                    <ArrowRightLeft size={18} />
                    {t('Orders', 'ऑर्डर', 'অর্ডার')}
                  </button>
                  <button className={`phone-nav-btn ${customerAppTab === 'profile' ? 'active' : ''}`} onClick={() => handleCustomerTabClick('profile')}>
                    <User size={18} />
                    {t('My Profile', 'मेरा प्रोफाइल', 'আমার প্রোফাইল')}
                  </button>
                </div>
              </>
            )}

          {/* Unsaved changes bar */}
          <UnsavedChangesBar
            isDirty={customerAppTab === 'profile' && isCustomerDirty}
            saving={profileSaving}
            onSave={handleSaveProfile}
            onDiscard={handleDiscardProfile}
            t={t}
          />

          {/* Leave Guard Modal */}
          <LeaveGuardModal
            show={customerLeaveGuard.showModal}
            onAction={customerLeaveGuard.handleAction}
            saving={profileSaving}
            t={t}
          />

            {/* Carts Sheet (Zomato-style) */}
            {showCartsSheet && (
              <div 
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'var(--scrim)', zIndex: 'var(--z-sheet)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}
                onClick={() => setShowCartsSheet(false)}
              >
                <div 
                  style={{ background: 'var(--bg-surface)', borderTopLeftRadius: '16px', borderTopRightRadius: '16px', padding: '1.25rem', paddingBottom: '2rem', animation: 'slideUp 0.3s ease-out' }}
                  onClick={e => e.stopPropagation()}
                  onTouchStart={e => setSwipeStartY(e.touches[0].clientY)}
                  onTouchEnd={e => {
                    const dy = e.changedTouches[0].clientY - swipeStartY;
                    if (dy > 40) setShowCartsSheet(false);
                  }}
                >
                  <div style={{ width: '40px', height: '4px', background: 'var(--border-color)', borderRadius: '2px', margin: '0 auto 1rem' }}></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <strong style={{ fontSize: '1.1rem' }}>{t('Your Carts', 'आपके कार्ट', 'আপনার কার্ট')} ({Object.keys(customerCarts).length})</strong>
                    {Object.keys(customerCarts).length > 0 && (
                      <button onClick={() => setCustomerCarts({})} style={{ background: 'none', border: 'none', color: 'var(--danger-text)', fontSize: '0.85rem', cursor: 'pointer', padding: 0 }}>
                        {t('Clear all', 'सभी हटाएं', 'সব মুছুন')}
                      </button>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: `calc(50vh / var(--ui-scale))`, overflowY: 'auto' }}>
                    {Object.values(customerCarts).sort((a,b)=>b.createdAt-a.createdAt).map(cart => (
                      <div key={cart.stockistId} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                          <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{cart.stockistName}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cart.items.reduce((n,i)=>n+i.quantity,0)} {t(plural(cart.items.reduce((n,i)=>n+i.quantity,0), 'item', 'items'), 'आइटम', 'আইটেম')}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <button 
                            className="btn btn-sm btn-primary" 
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                            onClick={() => { 
                              const s = customerStockists.find(s=>s.id===cart.stockistId) || { id: cart.stockistId, name: cart.stockistName }; 
                              if (s) {
                                setSelectedStockist(s); 
                                setCustomerAppTab('cart'); 
                                setShowCartsSheet(false); 
                              }
                            }}
                          >
                            {t('View Cart', 'कार्ट देखें', 'কার্ট দেখুন')}
                          </button>
                          <button 
                            onClick={() => setCustomerCarts(prev => { const n={...prev}; delete n[cart.stockistId]; return n; })}
                            style={{ background: 'rgba(255,100,100,0.1)', border: 'none', color: 'var(--danger-text)', width: '24px', height: '24px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                          >✕</button>
                        </div>
                      </div>
                    ))}
                    {Object.keys(customerCarts).length === 0 && (
                      <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1rem 0' }}>
                        {t('No active carts', 'कोई सक्रिय कार्ट नहीं', 'কোনো সক্রিয় কার্ট নেই')}
                      </div>
                    )}
                  </div>
                  <button className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => setShowCartsSheet(false)}>
                    {t('Close', 'बंद करें', 'বন্ধ করুন')}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    );
}
