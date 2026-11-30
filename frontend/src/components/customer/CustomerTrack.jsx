import React from 'react';
import { ArrowLeft, Key, MapPin, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function CustomerTrack({ etaLabel }) {
  const {
    currentUser, customerAppTab, customerOrders, formatPoints, setCustomerAppTab, setSwipeStartX, setSwipeStartY, setTrackingOrder, swipeStartX, swipeStartY, t, trackingOrder
  } = useApp();
  return (
    <>
                  {customerAppTab === 'track' && trackingOrder && (() => {
                    const liveOrder = (customerOrders || []).find(o => o.id === trackingOrder?.id) || trackingOrder;

                    const steps = [
                      { key: 'CONFIRMING', label: t('Order Placed', 'ऑर्डर दिया गया', 'অর্ডার দেওয়া হয়েছে') },
                      { key: 'RECEIVED', label: t('Received', 'प्राप्त', 'গৃহীত') },
                      { key: 'READY', label: liveOrder.fulfillment_type === 'PICKUP' ? t('Ready for Pickup', 'पिकअप के लिए तैयार', 'পিকআপের জন্য প্রস্তুত') : t('Ready for Delivery', 'वितरण के लिए तैयार', 'ডেলিভারির জন্য প্রস্তুত') },
                      { key: 'DELIVERED', label: liveOrder.fulfillment_type === 'PICKUP' ? t('Picked Up', 'पिकअप किया गया', 'পিকআপ সম্পন্ন') : t('Delivered', 'वितरित', 'ডেলিভারি সম্পন্ন') }
                    ];

                    const orderedStatuses = ['CONFIRMING', 'PENDING', 'RECEIVED', 'READY', 'DELIVERED'];
                    
                    const subtotal = liveOrder.subtotal !== undefined ? parseFloat(liveOrder.subtotal) : null;
                    const deliveryFee = liveOrder.delivery_fee !== undefined ? parseFloat(liveOrder.delivery_fee) : null;
                    const total = liveOrder.total_price !== undefined ? parseFloat(liveOrder.total_price) : null;

                    return (
                      <div 
                        style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '2rem' }}
                        onTouchStart={e => {
                          setSwipeStartY(e.touches[0].clientY);
                          setSwipeStartX(e.touches[0].clientX);
                        }}
                        onTouchEnd={e => {
                          const activeOrderList = [...(customerOrders || [])]
                            .filter(o => !['DELIVERED', 'CANCELLED', 'NO_SHOW'].includes(o.status))
                            .sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
                          if (activeOrderList.length > 1) {
                            const dx = swipeStartX - e.changedTouches[0].clientX;
                            const dy = Math.abs(swipeStartY - e.changedTouches[0].clientY);
                            if (Math.abs(dx) > 40 && Math.abs(dx) > dy) {
                              const currentIndex = activeOrderList.findIndex(o => o.id === trackingOrder.id);
                              if (currentIndex !== -1) {
                                let nextIndex = dx > 0 ? currentIndex + 1 : currentIndex - 1;
                                if (nextIndex >= 0 && nextIndex < activeOrderList.length) {
                                  setTrackingOrder(activeOrderList[nextIndex]);
                                }
                              }
                            }
                          }
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                          <button onClick={() => setCustomerAppTab('orders')} style={{ background: 'none', border: 'none', color: 'var(--text-main)', padding: '0.25rem', cursor: 'pointer' }}>
                            <ArrowLeft size={20} />
                          </button>
                          <div>
                            <h3 style={{ margin: 0, fontSize: '1rem' }}>{liveOrder.stockist_name}</h3>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t('Order', 'ऑर्डर', 'অর্ডার')} #{liveOrder.id.substring(0,6).toUpperCase()}</div>
                          </div>
                        </div>

                        {(() => {
                          const activeOrderList = [...(customerOrders || [])]
                            .filter(o => !['DELIVERED', 'CANCELLED', 'NO_SHOW'].includes(o.status))
                            .sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
                          if (activeOrderList.length > 1) {
                            return (
                              <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
                                {activeOrderList.map(o => (
                                  <button
                                    key={o.id}
                                    style={{
                                      background: trackingOrder.id === o.id ? 'var(--accent)' : 'var(--border-color)',
                                      color: trackingOrder.id === o.id ? 'var(--on-primary)' : 'var(--text-main)', border: 'none', borderRadius: '20px', padding: '0.3rem 0.6rem',
                                      fontSize: '0.7rem', cursor: 'pointer', whiteSpace: 'nowrap'
                                    }}
                                    onClick={() => setTrackingOrder(o)}
                                  >
                                    {o.stockist_name}
                                  </button>
                                ))}
                              </div>
                            );
                          }
                          return null;
                        })()}

                        {/* TODO: Google Maps here once API key is configured. Pass stockist lat/long */}
                        <div style={{ height: '180px', borderRadius: '10px', background: 'var(--surface-overlay)', border: '1px dashed var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '0.25rem' }}>
                          <MapPin size={24} style={{ color: 'var(--text-muted)' }} />
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t('Live map coming soon','लाइव मैप जल्द','লাইভ ম্যাপ শীঘ্রই')}</span>
                        </div>

                        {/* Status Timeline */}
                        <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <strong style={{ fontSize: '0.9rem' }}>{t('Order Status', 'ऑर्डर स्थिति', 'অর্ডারের অবস্থা')}</strong>
                            {etaLabel(liveOrder) && (
                              <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 'bold' }}>
                                {etaLabel(liveOrder)}
                              </span>
                            )}
                          </div>
                          
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginLeft: '0.5rem', borderLeft: '2px solid var(--border-color)', paddingLeft: '1.25rem', position: 'relative' }}>
                            {steps.map((step, idx) => {
                              const stepIdx = orderedStatuses.indexOf(step.key);
                              const currentIdx = orderedStatuses.indexOf(liveOrder.status);
                              const isCompleted = currentIdx >= stepIdx;
                              const isActive = currentIdx === stepIdx || (liveOrder.status === 'PENDING' && step.key === 'CONFIRMING');
                              
                              let dotColor = 'var(--border-color)';
                              if (isActive) dotColor = 'var(--accent)';
                              else if (isCompleted) dotColor = 'var(--success)';

                              return (
                                <div key={step.key} style={{ position: 'relative' }}>
                                  <div style={{ position: 'absolute', left: '-1.6rem', top: '0.25rem', width: '10px', height: '10px', borderRadius: '50%', background: dotColor, boxShadow: isActive ? '0 0 8px var(--accent)' : 'none' }}></div>
                                  <div style={{ color: isActive ? 'white' : (isCompleted ? 'var(--text-main)' : 'var(--text-muted)'), fontWeight: isActive ? 'bold' : 'normal', fontSize: '0.85rem' }}>
                                    {step.label}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Order Info */}
                        <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          <strong style={{ fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>{t('Order Details', 'ऑर्डर विवरण', 'অর্ডারের বিবরণ')}</strong>
                          
                          {liveOrder.status !== 'DELIVERED' && liveOrder.status !== 'CANCELLED' && liveOrder.pickup_pin && (
                            <div style={{ marginBottom: '1rem' }}>
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                                {liveOrder.fulfillment_type === 'PICKUP' 
                                  ? t('Pickup PIN', 'पिकअप पिन', 'পিকআপ পিন')
                                  : t('Delivery PIN', 'डिलीवरी पिन', 'ডেলিভারি পিন')}
                              </div>
                              <div style={{ 
                                padding: '0.75rem 1rem', 
                                background: 'var(--success-glow)', 
                                border: '1px solid rgba(16,185,129,0.25)', 
                                borderRadius: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                              }}>
                                <Key size={20} style={{ color: 'var(--accent)' }} />
                                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '0.3em', color: 'var(--accent)' }}>
                                  {liveOrder.pickup_pin}
                                </span>
                              </div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                                {liveOrder.fulfillment_type === 'PICKUP'
                                  ? t('Share this PIN with the shopkeeper when you pick up your order.', 'जब आप अपना ऑर्डर लेने जाएँ, तो इस पिन को दुकानदार के साथ साझा करें।', 'আপনি যখন আপনার অর্ডার পিক আপ করবেন তখন এই পিনটি দোকানদারের সাথে শেয়ার করুন।')
                                  : t('Share this PIN with the delivery person only when you receive your order.', 'अपना ऑर्डर प्राप्त होने पर ही इस पिन को डिलीवरी व्यक्ति के साथ साझा करें।', 'আপনার অর্ডার পাওয়ার পরই কেবল ডেলিভারি ব্যক্তির সাথে এই পিনটি শেয়ার করুন।')}
                              </div>
                            </div>
                          )}
                          {liveOrder.fulfillment_type === 'DELIVERY' && (
                            <div style={{ fontSize: '0.8rem', marginBottom: '0.75rem' }}>
                              <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>{t('Delivery Address:', 'डिलीवरी का पता:', 'ডেলিভারির ঠিকানা:')}</span>
                              <span>{liveOrder.delivery_address || currentUser.address}</span>
                            </div>
                          )}

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.5rem' }}>
                            {(liveOrder.items || []).map((item, idx) => (
                              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                                <span>{item.quantity}x {item.product_name || item.name}</span>
                                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>

                          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: '0.25rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.85rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                              <span>{t('Subtotal', 'उप-कुल', 'সাবটোটাল')}</span>
                              <span>₹{subtotal.toFixed(2)}</span>
                            </div>
                            {liveOrder.fulfillment_type === 'DELIVERY' && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                                <span>{t('Delivery Fee', 'वितरण शुल्क', 'ডেলিভারি চার্জ')}</span>
                                <span>₹{deliveryFee.toFixed(2)}</span>
                              </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginTop: '0.25rem' }}>
                              <span>{t('Total', 'कुल', 'মোট')}</span>
                              <span>₹{total.toFixed(2)}</span>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--warning-glow)', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255,153,0,0.2)', marginTop: '0.5rem' }}>
                            <Sparkles size={16} style={{ color: 'var(--warning-text)' }} />
                            <div style={{ fontSize: '0.75rem' }}>
                              <strong style={{ color: 'var(--warning-text)' }}>+{formatPoints(liveOrder.points_credited || liveOrder.estimated_points_credit || 0)}</strong>
                              <span style={{ color: 'var(--text-muted)', marginLeft: '0.25rem' }}>{t('with this order', 'इस ऑर्डर के साथ', 'এই অর্ডারের সাথে')}</span>
                            </div>
                          </div>
                        </div>

                      </div>
                    );
                  })()}
    </>
  );
}
