import React from 'react';
import { AlertTriangle, ArrowRightLeft, Check, CreditCard, Key, MapPin, MessageSquare, RefreshCw, Store, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function CustomerOrders() {
  const {
    changingSlotOrderId, currentUser, customerAppTab, customerOrders, customerStockists, devToolsEnabled, feedbackRating, feedbackReason, formatOrderStatusDisplay, formatPickupSlotDisplay, getAvailableSlots, getOrderAmountToPay, getShopUpiUri, handleReorder, handleSaveFeedback, handleSavePickupSlot, handleSwitchToDelivery, isPickupSlotPassed, nowTick, prepElapsedOrders, redemptionSuccessModal, regions, renderCancelButtonOrClosed, renderCustomerPaymentBadge, renderCustomerPaymentText, setChangingSlotOrderId, setCustomerAppTab, setFeedbackRating, setFeedbackReason, setNoShowAlert, setRedemptionSuccessModal, setSimulatedWaMessage, setSubmittingFeedbackOrder, setTrackingOrder, submittingFeedbackOrder, t, triggerConfirmModal
  } = useApp();
  return (
    <>
                  {customerAppTab === 'orders' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <h3 style={{ fontSize: '0.85rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <ArrowRightLeft size={14} style={{ color: 'var(--primary)' }} />
                        {t('My Orders', 'मेरे ऑर्डर', 'আমার অর্ডার')}
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {customerOrders.map(o => {
                          const isPrepElapsed = prepElapsedOrders.includes(o.id);
                          return (
                            <div key={o.id} className="glass-card" style={{ padding: '0.65rem', fontSize: '0.7rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <span style={{ fontWeight: 'bold' }}>{t('Order', 'ऑर्डर', 'অর্ডার')} #{o.id.substring(2).toUpperCase()}</span>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.2rem', maxWidth: '100%' }}>
                                  <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                    <span key={o.status} className={`badge ${o.status === 'DELIVERED' ? 'badge-success' : o.status === 'CANCELLED' ? 'badge-danger' : o.status === 'CONFIRMING' ? 'badge-primary' : 'badge-warning'} status-badge-glow`}>
                                      {o.status === 'CONFIRMING' ? t('Received', 'प्राप्त', 'গৃহীত') : formatOrderStatusDisplay(o.status, o.fulfillment_type)}
                                    </span>
                                    {renderCustomerPaymentBadge(o)}
                                  </div>
                                  {(() => {
                                    const isConfirming = o.status === 'CONFIRMING';
                                    const hasDeadline = !!o.cancel_deadline;
                                    const deadlineMs = hasDeadline ? new Date(o.cancel_deadline).getTime() : 0;
                                    const isWithinWindow = isConfirming && hasDeadline && nowTick < deadlineMs;
                                    if (!isWithinWindow) return null;
                                    const diffSecs = Math.max(0, Math.floor((deadlineMs - nowTick) / 1000));
                                    const mins = Math.floor(diffSecs / 60);
                                    const secs = diffSecs % 60;
                                    const mmss = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
                                    return (
                                      <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                                        {t(`Free cancel: ${mmss} left`, `निःशुल्क रद्द: ${mmss} बचे हैं`, `ফ্রি বাতিল: ${mmss} বাকি`)}
                                      </span>
                                    );
                                  })()}
                                </div>
                              </div>
                              <div style={{ color: 'var(--text-muted)' }}>{t('Store', 'दुकान', 'দোকান')}: {o.stockist_name}</div>
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.625rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                {o.fulfillment_type === 'DELIVERY' ? (
                                  <>
                                    <Truck size={12} />
                                    <span>{t('Home delivery', 'होम डिलीवरी', 'হোম ডেলিভারি')}</span>
                                  </>
                                ) : (
                                  <>
                                    <Store size={12} />
                                    <span>{t('Pickup', 'पिकअप', 'পিকআপ')}{formatPickupSlotDisplay(o.pickup_slot) ? ` · ${formatPickupSlotDisplay(o.pickup_slot)}` : ''}</span>
                                  </>
                                )}
                              </div>

                              {/* Static slot display + Change Slot button inside orders list if pickup is chosen */}
                              {o.status !== 'DELIVERED' && o.fulfillment_type === 'PICKUP' && (
                                <div style={{ border: '1px dashed var(--border-color)', borderRadius: '6px', padding: '0.5rem', marginTop: '0.25rem', background: 'var(--surface-overlay)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                      {t('Selected Slot:', 'चुना गया स्लॉट:', 'নির্ধারিত স্লট:')} <strong style={{ color: 'var(--text-main)' }}>{formatPickupSlotDisplay(o.pickup_slot) || t('None', 'कोई नहीं', 'কোনোটি না')}</strong>
                                    </span>
                                    
                                    {!['READY', 'DELIVERED', 'CANCELLED'].includes(o.status) && (
                                      <button
                                        className="btn btn-secondary"
                                        style={{ padding: '0.1rem 0.35rem', fontSize: '0.55rem', minHeight: '20px', height: '20px' }}
                                        onClick={() => setChangingSlotOrderId(changingSlotOrderId === o.id ? null : o.id)}
                                      >
                                        {t('Change Slot', 'स्लॉट बदलें', 'স্লট পরিবর্তন')}
                                      </button>
                                    )}
                                  </div>

                                  {changingSlotOrderId === o.id && (() => {
                                    const stockist = customerStockists.find(s => s.id === o.stockist_id) || { opening_time: '08:00', closing_time: '20:00', prep_eta_minutes: 10 };
                                    const SLOTS = getAvailableSlots(stockist);
                                    return (
                                      <div style={{ marginTop: '0.2rem' }}>
                                        <select className="text-input" 
                                          style={{ fontSize: '0.65rem', }}
                                          value={o.pickup_slot || ''}
                                          onChange={e => {
                                            handleSavePickupSlot(o.id, e.target.value);
                                            setChangingSlotOrderId(null);
                                          }}
                                        >
                                          <option value="">{t('-- Choose Pickup Slot --', '-- पिकअप स्लॉट चुनें --', '-- পিকআপ স্লট নির্বাচন করুন --')}</option>
                                          {SLOTS.map(slot => (
                                            <option key={slot.value} value={slot.value}>{slot.label}</option>
                                          ))}
                                        </select>
                                      </div>
                                    );
                                  })()}
                                </div>
                              )}

                              {o.status !== 'DELIVERED' && o.status !== 'CANCELLED' && (
                                <div style={{ background: 'var(--surface-overlay)', padding: '0.35rem', borderRadius: '4px', border: '1px dashed var(--border-color)', fontSize: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <Key size={12} style={{ color: 'var(--primary)' }} />
                                  <span>{o.fulfillment_type === 'DELIVERY' ? t('Delivery PIN:', 'डिलीवरी पिन:', 'ডেলিভারি পিন:') : t('Pickup PIN:', 'पिकअप पिन:', 'পিকআপ কোড:')} <strong style={{ color: 'var(--text-main)', letterSpacing: '0.05em' }}>{o.pickup_pin || '1234'}</strong></span>
                                </div>
                              )}

                              {(() => {
                                if (['DELIVERED', 'CANCELLED'].includes(o.status) || o.payment_status !== 'UNPAID') return null;
                                const upiUri = getShopUpiUri(o, customerStockists);
                                if (!upiUri) return null;
                                return (
                                  <div style={{ marginTop: '0.35rem', marginBottom: '0.35rem', padding: '0.5rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                    <a 
                                      href={upiUri}
                                      className="btn btn-primary upi-pay-link"
                                      style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', padding: '0.35rem 0.6rem', fontSize: '0.72rem', fontWeight: 600 }}
                                    >
                                      <CreditCard size={13} /> {t(`Pay ₹${getOrderAmountToPay(o)} by UPI`, `UPI द्वारा ₹${getOrderAmountToPay(o)} का भुगतान करें`, `UPI দিয়ে ₹${getOrderAmountToPay(o)} পেমেন্ট করুন`)}
                                    </a>
                                    <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.3 }}>
                                      {t('Pay the shop directly. The shop confirms when it receives the money.', 'दुकानदार को सीधे भुगतान करें। पैसा मिलने पर दुकानदार पुष्टि करेगा।', 'দোকানদারকে সরাসরি পেমেন্ট করুন। টাকা পেলে দোকানদার নিশ্চিত করবেন।')}
                                    </div>
                                  </div>
                                );
                              })()}

                              {renderCancelButtonOrClosed(o)}

                              {/* §F19: No-show alert for missed pickup */}
                              {o.status === 'READY' && o.fulfillment_type === 'PICKUP' && isPickupSlotPassed(o.pickup_slot, nowTick) && (
                                <button
                                  className="btn btn-secondary"
                                  style={{ width: '100%', padding: '0.35rem', fontSize: '0.65rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', background: 'rgba(245,158,11,0.1)', color: 'var(--warning-text)', border: '1px solid var(--warning)' }}
                                  onClick={() => setNoShowAlert({ orderId: o.id, canReschedule: !o.reschedule_used })}
                                >
                                  <AlertTriangle size={12} /> {t('Missed Pickup? Report & Reschedule', 'पिकअप छूट गया? रिशेड्यूल', 'পিকআপ মিস? পুনরায় নির্ধারণ')}
                                </button>
                              )}

                              {/* §H: One-way delivery switch */}
                              {o.fulfillment_type === 'PICKUP' && o.status !== 'DELIVERED' && o.status !== 'CANCELLED' && o.status !== 'CONFIRMING' ? (
                                <div>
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
                              ) : null}

                              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.3rem' }}>
                                <span>{renderCustomerPaymentText(o)}</span>
                                
                                <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                                  {!['DELIVERED', 'CANCELLED', 'NO_SHOW'].includes(o.status) && (
                                    <button 
                                      className="badge badge-primary" 
                                      style={{ border: 'none', cursor: 'pointer', background: 'rgba(59,130,246,0.1)', color: 'var(--primary)', padding: '0.2rem 0.4rem', fontSize: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.15rem' }}
                                      onClick={() => { setTrackingOrder(o); setCustomerAppTab('track'); }}
                                    >
                                      <MapPin size={10} /> {t('Track', 'ट्रैक', 'ট্র্যাক')}
                                    </button>
                                  )}
                                  <button 
                                    className="badge badge-primary" 
                                    style={{ border: 'none', cursor: 'pointer', padding: '0.2rem 0.4rem', fontSize: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.15rem' }}
                                    onClick={() => handleReorder(o)}
                                  >
                                    <RefreshCw size={10} /> {t('Reorder', 'पुनः ऑर्डर', 'রিঅর্ডার')}
                                  </button>

                                  {devToolsEnabled && (
                                    <button 
                                      className="badge badge-success" 
                                      style={{ border: 'none', cursor: 'pointer', background: 'var(--success-glow)', color: 'var(--success-text)', padding: '0.2rem 0.4rem', fontSize: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.15rem' }}
                                      onClick={() => setSimulatedWaMessage({
                                        orderId: o.id,
                                        customerName: currentUser.name,
                                        stockistName: o.stockist_name,
                                        totalPrice: o.total_price,
                                        pickupPin: o.pickup_pin,
                                        points: o.pointsCredited || o.points_credited || 0,
                                        subtotal: o.subtotal,
                                        fulfillmentType: o.fulfillment_type
                                      })}
                                    >
                                      <MessageSquare size={10} /> {t('Alert', 'अलर्ट', 'প্রিভিউ')}
                                    </button>
                                  )}

                                  {o.status === 'DELIVERED' ? (
                                    <button 
                                      className="badge badge-success" 
                                      style={{ border: 'none', cursor: 'pointer', padding: '0.2rem 0.4rem', fontSize: '0.6rem' }}
                                      onClick={() => {
                                        setSubmittingFeedbackOrder(o);
                                        setFeedbackRating(5);
                                        setFeedbackReason('');
                                      }}
                                    >
                                      {t('Rate Shop', 'दुकान को रेट करें', 'দোকান রেট করুন')}
                                    </button>
                                  ) : (
                                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{new Date(o.created_at).toLocaleDateString()}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        {customerOrders.length === 0 && (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textAlign: 'center' }}>
                            {t('No orders placed yet.', 'कोई ऑर्डर अभी तक नहीं किया गया है।', 'কোনো অর্ডার এখনো করা হয়নি।')}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Customer Rating Modal Overlay */}
                  {submittingFeedbackOrder && submittingFeedbackOrder.customer_id === currentUser.id && (
                    <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', padding: '1.5rem', justifyContent: 'center' }}>
                      <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>{t('Rate Grocery Store (§11)', 'किराना दुकान को रेट करें (§11)', 'মুদি দোকান রেট করুন (§11)')}</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{t('Rate service quality at', 'यहाँ की सेवा को रेट करें:', 'এখানকার পরিষেবা রেট করুন:')} {submittingFeedbackOrder.stockist_name}</p>
                        
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          {[1,2,3,4,5].map(star => (
                            <span 
                              key={star} 
                              style={{ fontSize: '1.5rem', cursor: 'pointer', color: star <= feedbackRating ? 'var(--warning)' : 'var(--text-muted)' }}
                              onClick={() => setFeedbackRating(star)}
                            >
                              ★
                            </span>
                          ))}
                        </div>

                        <div className="input-group">
                          <label className="input-label">{t('Details / Comment', 'विवरण / टिप्पणी', 'বিস্তারিত / মন্তব্য')}</label>
                          <textarea 
                            className="text-input" 
                            style={{ height: '60px', fontSize: '0.75rem' }} 
                            placeholder={t('e.g. Fresh potatoes, quick preparation!', 'जैसे: ताज़ा आलू, जल्दी पैक किया!', 'যেমন: তাজা আলু, তাড়াতাড়ি প্যাক করেছে!')}
                            value={feedbackReason}
                            onChange={e => setFeedbackReason(e.target.value)}
                          />
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-accent" style={{ flex: 1 }} onClick={() => handleSaveFeedback('CUSTOMER')}>
                            {t('Submit Rating', 'रेटिंग भेजें', 'রেটিং পাঠান')}
                          </button>
                          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSubmittingFeedbackOrder(null)}>
                            {t('Cancel', 'रद्द करें', 'বাতিল করুন')}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Customer Redemption Success Modal Overlay */}
                  {redemptionSuccessModal && (
                    <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', padding: '1.5rem', justifyContent: 'center', alignItems: 'center' }}>
                      <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', maxWidth: '300px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(16,185,129,0.2)', border: '2px solid var(--accent)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
                          <Check size={28} />
                        </div>
                        <h3 style={{ fontSize: '1rem', color: 'var(--text-main)', margin: 0 }}>{t('Redemption Requested!', 'रिडेम्पशन का अनुरोध किया गया!', 'রিডিমশন অনুরোধ করা হয়েছে!')}</h3>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: 0 }}>
                          {t(
                            `Your partner ${redemptionSuccessModal.partnerName} will contact you soon to activate ${redemptionSuccessModal.pkgName}.`,
                            `आपका प्रदाता ${redemptionSuccessModal.partnerName} शीघ्र ही ${redemptionSuccessModal.pkgName} को सक्रिय करने के लिए आपसे संपर्क करेगा।`,
                            `আপনার প্রদানকারী ${redemptionSuccessModal.partnerName} শীঘ্রই ${redemptionSuccessModal.pkgName} সক্রিয় করতে আপনার সাথে যোগাযোগ করবে।`
                          )}
                        </p>
                        <button className="btn btn-accent" onClick={() => setRedemptionSuccessModal(null)} style={{ width: '100%' }}>
                          {t('Done', 'हो गया', 'সম্পন্ন')}
                        </button>
                      </div>
                    </div>
                  )}

    </>
  );
}
