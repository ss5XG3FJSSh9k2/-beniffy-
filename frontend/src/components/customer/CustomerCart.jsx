import React from 'react';
import { ArrowLeft, Check, Clock, CreditCard, Gift, Key, Minus, Plus, Truck } from 'lucide-react';
import { ProductImage } from '../../components/ProductImage';
import { useApp } from '../../context/AppContext';

export default function CustomerCart() {
  const {
    addToCart, appliedCouponId, availableRewards, cartDeliveryFee, cartFulfillment, cartPickupSlots, cartSubtotal, cartTotal, checkoutPaymentMethod, couponDiscount, couponsExpanded, currentCart, currentUser, customerAppTab, customerBalance, customerOrders, customerProducts, customerStockists, deliveryAddress, estimatedEarnPoints, formatPoints, getAvailableSlots, handleCheckout, isDevMode, paymentsMode, profileAddress, regions, setAppliedCouponId, setCartFulfillment, setCartPickupSlots, setCheckoutPaymentMethod, setCouponsExpanded, setCustomerAppTab, setDeliveryAddress, setSlotError, slotError, t, updateCartQty
  } = useApp();
  return (
    <>
                  {customerAppTab === 'cart' && (
                    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '0.75rem', position: 'relative' }}>
                      {/* Cart Header */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                        <button onClick={() => setCustomerAppTab('store')} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}>
                          <ArrowLeft size={20} />
                        </button>
                        <h2 style={{ fontSize: '1.1rem', margin: 0 }}>{t('Your Cart', 'आपका कार्ट', 'আপনার কার্ট')}</h2>
                      </div>

                      {currentCart.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
                          <p>{t('Your cart is empty.', 'आपका कार्ट खाली है।', 'আপনার কার্ট খালি।')}</p>
                          <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => setCustomerAppTab('store')}>
                            {t('Browse Shops', 'दुकानें ब्राउज़ करें', 'দোকান ব্রাউজ করুন')}
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: '1rem' }}>
                          {/* Segment Picker for Pickup/Delivery */}
                          <div style={{ display: 'flex', background: 'var(--surface-overlay)', borderRadius: '8px', padding: '0.2rem', gap: '0.2rem' }}>
                            <button
                              type="button"
                              onClick={() => setCartFulfillment('PICKUP')}
                              style={{
                                flex: 1, padding: '0.6rem', fontSize: '0.8rem', fontWeight: 'bold', borderRadius: '6px', border: 'none', cursor: 'pointer',
                                background: cartFulfillment === 'PICKUP' ? 'var(--primary)' : 'transparent', color: cartFulfillment === 'PICKUP' ? 'var(--on-primary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem'
                              }}
                            >
                              <Key size={16} />
                              {t('Store Pickup', 'स्टोर पिकअप', 'দোকান থেকে পিকআপ')}
                            </button>
                            {(() => {
                              const storeCount = new Set(currentCart.map(i => i.stockistId)).size;
                              const multiStore = storeCount > 1;
                              const stockist = customerStockists.find(s => s.id === (currentCart[0]?.stockistId));
                              const region = stockist ? regions.find(r => r.id === stockist.region_id) : null;
                              const feeKnown = region && region.delivery_fee !== undefined && region.delivery_fee !== null;
                              const disabledReason = multiStore ? t('Multi-store orders: pickup only', 'मल्टी-स्टोर: केवल पिकअप', 'একাধিক দোকান: শুধুমাত্র পিকআপ') : (!feeKnown ? t('Home delivery is not available for this shop yet', 'इस दुकान के लिए होम डिलीवरी अभी उपलब्ध नहीं है', 'এই দোকানের জন্য এখনও হোম ডেলিভারি উপলব্ধ নয়') : '');
                              const isDisabled = multiStore || !feeKnown;
                              return (
                                <button
                                  type="button" disabled={isDisabled} onClick={() => !isDisabled && setCartFulfillment('DELIVERY')}
                                  title={disabledReason}
                                  style={{
                                    flex: 1, padding: '0.6rem', fontSize: '0.8rem', fontWeight: 'bold', borderRadius: '6px', border: 'none',
                                    cursor: isDisabled ? 'not-allowed' : 'pointer', opacity: isDisabled ? 0.4 : 1,
                                    background: cartFulfillment === 'DELIVERY' ? 'var(--primary)' : 'transparent', color: cartFulfillment === 'DELIVERY' ? 'var(--on-primary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem'
                                  }}
                                >
                                  <Truck size={16} />
                                  {t('Home Delivery', 'होम डिलीवरी', 'হোম ডেলিভারি')}
                                  {isDisabled && <span style={{ fontSize: '0.55rem', display: 'block' }}>({disabledReason})</span>}
                                </button>
                              );
                            })()}
                          </div>

                          {/* Items List */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {currentCart.map(item => (
                              <div key={`${item.product.id}-${item.stockistId}`} className="glass-card" style={{ padding: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1, paddingRight: '0.5rem' }}>
                                  <span style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{item.product.name}</span>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{item.stockistName}</span>
                                  <span style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 'bold' }}>₹{item.product.price}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--surface-overlay)', borderRadius: '6px', padding: '0.25rem 0.5rem' }}>
                                  <button onClick={() => updateCartQty(item.product.id, item.stockistId, -1)} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0.25rem' }}><Minus size={14} /></button>
                                  <span style={{ fontWeight: 'bold', fontSize: '0.9rem', width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                                  <button onClick={() => updateCartQty(item.product.id, item.stockistId, 1)} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0.25rem' }}><Plus size={14} /></button>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Compulsory Pickup Slot Picker (PICKUP only, per store) */}
                          {(() => {
                            if (cartFulfillment !== 'PICKUP') return null;
                            const groups = {};
                            currentCart.forEach(item => { if (!groups[item.stockistId]) groups[item.stockistId] = item.stockistName; });
                            const groupEntries = Object.entries(groups);
                            return (
                              <div className="pickup-slot-picker-block" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', border: slotError ? '1px solid var(--danger)' : '1px solid var(--border-color)', borderRadius: '8px', padding: '1rem', backgroundColor: 'var(--surface-overlay)' }}>
                                <div className="pickup-slot-label" style={{ fontSize: '0.9rem', color: slotError ? 'var(--danger)' : 'white', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 'bold' }}>
                                  <Clock size={14} /> {t('Select Pickup Slot (Required)', 'पिकअप समय चुनें (आवश्यक)', 'পিকআপ সময় নির্বাচন করুন (প্রয়োজনীয়)')}
                                </div>
                                {groupEntries.length === 0 ? (
                                  <div style={{ color: 'var(--danger-text)', fontSize: '0.8rem', padding: '0.25rem 0' }}>{t('Could not determine which shop this order is from. Please remove and re-add your items.', 'यह ऑर्डर किस दुकान से है, पता नहीं चल सका। कृपया अपने आइटम हटाकर फिर से जोड़ें।', 'এই অর্ডারটি কোন দোকানের তা বোঝা যায়নি। অনুগ্রহ করে আইটেম সরিয়ে আবার যোগ করুন।')}</div>
                                ) : (
                                  groupEntries.map(([sid, sName]) => {
                                    const stockist = customerStockists.find(s => s.id === sid) || { id: sid, opening_time: '08:00', closing_time: '20:00', prep_eta_minutes: 10 };
                                    let SLOTS = [];
                                    let slotErr = null;
                                    try { SLOTS = getAvailableSlots(stockist); } catch (err) { slotErr = err; }
                                    if (slotErr) return <div key={sid} style={{ fontSize: '0.8rem', color: 'var(--danger-text)', padding: '0.2rem 0' }}><strong>{sName}:</strong> {t('Could not load pickup times.', 'पिकअप समय लोड नहीं हो सका।', 'পিকআপের সময় লোড করা যায়নি।')}</div>;
                                    if (!SLOTS || SLOTS.length === 0) return <div key={sid} style={{ fontSize: '0.8rem', color: 'var(--danger-text)', padding: '0.2rem 0' }}><strong>{sName}:</strong> {t('This shop has no pickup times available. Please choose Home Delivery or try another shop.', 'इस दुकान के लिए पिकअप समय उपलब्ध नहीं है। कृपया होम डिलीवरी चुनें या दूसरी दुकान देखें।', 'এই দোকানে পিকআপের কোনো সময় নেই। অনুগ্রহ করে হোম ডেলিভারি বেছে নিন বা অন্য দোকান দেখুন।')}</div>;
                                    return (
                                      <div key={sid} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sName}:</div>
                                        <select className="text-input" style={{ fontSize: '0.85rem', padding: '0.6rem' }} value={cartPickupSlots[sid] || ''} onChange={e => { setCartPickupSlots(prev => ({ ...prev, [sid]: e.target.value })); setSlotError(false); }}>
                                          <option value="">{t('-- Pick a time slot --', '-- समय स्लॉट चुनें --', '-- সময় স্লট বেছে নিন --')}</option>
                                          {SLOTS.map(slot => <option key={slot.value} value={slot.value}>{slot.label}</option>)}
                                        </select>
                                      </div>
                                    );
                                  })
                                )}
                              </div>
                            );
                          })()}

                          {/* Complete your order with... Suggestions */}
                          {(() => {
                            const cartProductIds = new Set(currentCart.map(i => i.product.id));
                            const suggestions = customerProducts
                              .filter(p => !cartProductIds.has(p.id))
                              .filter(p => p.is_active !== false && p.is_sellable !== false)
                              .slice(0, 8);
                            
                            if (suggestions.length === 0) return null;
                            
                            return (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <h3 style={{ fontSize: '0.9rem', margin: '0.5rem 0 0.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                  {t('Complete your order with', 'अपना ऑर्डर पूरा करें', 'আপনার অর্ডার সম্পূর্ণ করুন')}
                                </h3>
                                <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
                                  {suggestions.map(p => (
                                    <div key={p.id} style={{ minWidth: '110px', flexShrink: 0, background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.5rem' }}>
                                      <div style={{ width: '100%', aspectRatio: '1', backgroundColor: 'var(--surface-overlay)', borderRadius: '4px', overflow: 'hidden', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <ProductImage
                                          src={p.image_url}
                                          alt={p.name}
                                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                          t={t}
                                        />
                                      </div>
                                      <div style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                                      {p.description && <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.description}</div>}
                                      <div style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>₹{p.price}</div>
                                      <button
                                        className="btn btn-secondary"
                                        style={{ width: '100%', marginTop: '0.3rem', padding: '0.2rem', fontSize: '0.7rem' }}
                                        onClick={() => addToCart(p)}
                                      >
                                        + {t('Add', 'जोड़ें', 'যোগ করুন')}
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })()}

                          {/* Delivery Address (DELIVERY only) */}
                          {cartFulfillment === 'DELIVERY' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1rem', backgroundColor: 'var(--surface-overlay)' }}>
                              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'bold' }}>
                                {t('Delivery Address', 'डिलीवरी का पता', 'ডেলিভারি ঠিকানা')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                              </label>
                              <textarea
                                className="text-input" style={{ height: '70px', fontSize: '0.85rem', width: '100%', resize: 'none' }}
                                placeholder={t('Enter delivery address (minimum 5 characters)...', 'डिलीवरी पता दर्ज करें (कम से कम 5 अक्षर)...', 'ডেলিভারি ঠিকানা লিখুন (কমপক্ষে ৫টি অক্ষর)...')}
                                value={deliveryAddress !== undefined && deliveryAddress !== '' ? deliveryAddress : (profileAddress || currentUser?.address || '')}
                                onChange={e => setDeliveryAddress(e.target.value)}
                              />
                              {((deliveryAddress !== undefined && deliveryAddress !== '' ? deliveryAddress : (profileAddress || currentUser?.address || '')).trim().length < 5) && (
                                <small style={{ color: 'var(--danger-text)', fontSize: '0.7rem' }}>
                                  {t('Address must be at least 5 characters', 'पता कम से कम 5 अक्षरों का होना चाहिए', 'ঠিকানা কমপক্ষে ৫টি অক্ষরের হতে হবে')}
                                </small>
                              )}
                            </div>
                          )}

                          {/* Coupons Section */}
                          {(() => {
                            const storeCount = new Set(currentCart.map(i => i.stockistId)).size;
                            const isSectionDisabled = cartFulfillment === 'DELIVERY' || storeCount > 1;
                            const genericCoupons = availableRewards?.generic || [];
                            
                            if (genericCoupons.length === 0) {
                              return (
                                <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '0.5rem', border: '1px dashed var(--border-color)' }}>
                                  <h3 style={{ fontSize: '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                      <Gift size={16} color="var(--primary)" />
                                      {t('Coupons', 'कूपन', 'কুপন')}
                                    </div>
                                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>
                                      {formatPoints(customerBalance)} {t('available', 'उपलब्ध', 'উপলব্ধ')}
                                    </span>
                                  </h3>
                                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
                                    {t('No coupons available right now.', 'अभी कोई कूपन उपलब्ध नहीं है।', 'এই মুহূর্তে কোনো কুপন উপলব্ধ নেই।')}
                                  </div>
                                </div>
                              );
                            }

                            const sortedCoupons = [...genericCoupons].sort((a, b) => {
                              const isLocked = (coupon) => {
                                if (coupon.is_active === false) return true;
                                if (customerBalance < coupon.point_cost) return true;
                                if (coupon.min_order_value && cartSubtotal < coupon.min_order_value) return true;
                                
                                const latestMatch = (customerOrders || []).filter(o => o.status !== 'CANCELLED' && o.coupon_reward_id === coupon.id).sort((x, y) => new Date(y.created_at) - new Date(x.created_at))[0];
                                if (latestMatch) {
                                  if (coupon.cooldown_type === 'ONCE') return true;
                                  if (coupon.cooldown_type === 'DAYS') {
                                    const cd = parseInt(coupon.cooldown_days, 10);
                                    if (cd > 0 && new Date() < new Date(new Date(latestMatch.created_at).getTime() + cd * 24 * 60 * 60 * 1000)) return true;
                                  }
                                }
                                return false;
                              };
                              const aUsable = !isLocked(a);
                              const bUsable = !isLocked(b);
                              if (aUsable !== bUsable) return aUsable ? -1 : 1;
                              return b.value_rupees - a.value_rupees;
                            });

                            const displayCoupons = couponsExpanded ? sortedCoupons : sortedCoupons.slice(0, 3);
                            const appliedDisc = appliedCouponId && genericCoupons.find(c => c.id === appliedCouponId)
                              ? Math.min(genericCoupons.find(c => c.id === appliedCouponId).value_rupees, cartSubtotal)
                              : 0;

                            return (
                              <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '0.5rem' }}>
                                <h3 style={{ fontSize: '0.95rem', margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <Gift size={16} color="var(--primary)" />
                                    {t('Coupons', 'कूपन', 'কুপন')}
                                  </div>
                                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>
                                    {formatPoints(customerBalance)} {t('available', 'उपलब्ध', 'উপলব্ধ')}
                                  </span>
                                </h3>
                                
                                {isSectionDisabled && (
                                  <div style={{ fontSize: '0.75rem', color: 'var(--warning-text)' }}>
                                    {t('Coupons work on single-shop Store Pickup orders.', 'कूपन सिंगल-शॉप स्टोर पिकअप ऑर्डर पर काम करते हैं।', 'কুপন সিঙ্গেল-শপ স্টোর পিকআপ অর্ডারে কাজ করে।')}
                                  </div>
                                )}

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', opacity: isSectionDisabled ? 0.55 : 1 }}>
                                  {displayCoupons.map(coupon => {
                                    let isLocked = false;
                                    let lockMessage = null;

                                    if (customerBalance < coupon.point_cost) {
                                      isLocked = true;
                                      lockMessage = t('Need', 'जरूरत है', 'প্রয়োজন') + ' ' + formatPoints(coupon.point_cost) + t('. You have ', '. आपके पास है ', '. আপনার আছে ') + formatPoints(customerBalance) + '.';
                                    } else if (coupon.min_order_value && cartSubtotal < coupon.min_order_value) {
                                      isLocked = true;
                                      const diff = (coupon.min_order_value - cartSubtotal);
                                      lockMessage = t('Add ₹', '₹', '₹') + diff + t(' more to use this coupon', ' और जोड़ें इस कूपन का उपयोग करने के लिए', ' আরও যোগ করুন এই কুপনটি ব্যবহার করতে');
                                    } else {
                                      const latestMatch = (customerOrders || []).filter(o => o.status !== 'CANCELLED' && o.coupon_reward_id === coupon.id).sort((x, y) => new Date(y.created_at) - new Date(x.created_at))[0];
                                      if (latestMatch) {
                                        if (coupon.cooldown_type === 'ONCE') {
                                          isLocked = true;
                                          lockMessage = t('Already used', 'पहले ही उपयोग किया जा चुका है', 'ইতিমধ্যেই ব্যবহৃত');
                                        } else if (coupon.cooldown_type === 'DAYS') {
                                          const cd = parseInt(coupon.cooldown_days, 10);
                                          if (cd > 0) {
                                            const nextAllowed = new Date(new Date(latestMatch.created_at).getTime() + cd * 24 * 60 * 60 * 1000);
                                            if (new Date() < nextAllowed) {
                                              isLocked = true;
                                              lockMessage = t('Available again in', 'फिर से उपलब्ध', 'আবার উপলব্ধ') + ' ' + cd + ' ' + t('days', 'दिनों में', 'দিনে');
                                            }
                                          }
                                        }
                                      }
                                    }
                                    
                                    if (coupon.is_active === false) {
                                      isLocked = true;
                                    }

                                    const isApplied = appliedCouponId === coupon.id;
                                    
                                    let terms = [];
                                    if (coupon.min_order_value) terms.push(t('Min order ₹', 'न्यूनतम ऑर्डर ₹', 'ন্যূনতম অর্ডার ₹') + coupon.min_order_value);
                                    if (coupon.valid_until) terms.push(t('Until ', 'तक ', 'পর্যন্ত ') + new Date(coupon.valid_until).toLocaleDateString());
                                    const termsString = terms.join(' · ');

                                    return (
                                      <div 
                                        key={coupon.id}
                                        role="group"
                                        aria-label={coupon.name}
                                        tabIndex={0}
                                        style={{
                                          display: 'flex', 
                                          alignItems: 'stretch',
                                          borderRadius: '8px',
                                          background: isApplied ? 'var(--success-glow)' : 'var(--surface-overlay)',
                                          border: isApplied ? '1px solid var(--accent)' : '1px solid var(--border-color)',
                                          opacity: (isLocked && !isApplied) || coupon.is_active === false ? 0.55 : 1,
                                          overflow: 'hidden'
                                        }}
                                      >
                                        <div style={{ 
                                          minWidth: '64px', 
                                          background: 'var(--success-glow)', 
                                          display: 'flex', 
                                          alignItems: 'center', 
                                          justifyContent: 'center', 
                                          padding: '0.5rem',
                                          borderRight: '1px dashed var(--border-color)'
                                        }}>
                                          <span style={{ color: 'var(--accent)', fontWeight: 'bold', fontSize: '1.05rem' }}>−₹{coupon.value_rupees}</span>
                                        </div>
                                        <div style={{ flex: 1, padding: '0.6rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                          <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{coupon.name}</div>
                                          <div style={{ fontSize: '0.7rem', color: 'var(--accent)' }}>
                                            {t('Uses ', 'उपयोग ', 'ব্যবহার ')}{formatPoints(coupon.point_cost)}
                                          </div>
                                          {termsString && (
                                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                                              {termsString}
                                            </div>
                                          )}
                                          {isLocked && lockMessage && !isApplied && (
                                            <div style={{ fontSize: '0.65rem', color: 'var(--warning-text)', marginTop: '0.2rem' }}>
                                              {lockMessage}
                                            </div>
                                          )}
                                        </div>
                                        <div style={{ padding: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                          {isApplied ? (
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem' }}>
                                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                                <Check size={14} /> {t('Applied', 'लागू', 'প্রয়োগ করা হয়েছে')}
                                              </div>
                                              {!isSectionDisabled && (
                                                <button 
                                                  onClick={() => setAppliedCouponId(null)}
                                                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.7rem', cursor: 'pointer', textDecoration: 'underline' }}
                                                >
                                                  {t('Remove', 'हटाएं', 'সরান')}
                                                </button>
                                              )}
                                            </div>
                                          ) : (
                                            <button 
                                              className="btn btn-primary"
                                              style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                                              disabled={isLocked || isSectionDisabled}
                                              onClick={() => setAppliedCouponId(coupon.id)}
                                            >
                                              {t('Apply', 'लागू करें', 'প্রয়োগ করুন')}
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                                
                                {sortedCoupons.length > 3 && (
                                  <button 
                                    onClick={() => setCouponsExpanded(!couponsExpanded)}
                                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.8rem', cursor: 'pointer', padding: '0.2rem', marginTop: '0.2rem' }}
                                  >
                                    {couponsExpanded ? t('Show less', 'कम दिखाएं', 'কম দেখান') : t('Show all (', 'सभी दिखाएं (', 'সব দেখান (') + sortedCoupons.length + ')'}
                                  </button>
                                )}
                                
                                {appliedDisc > 0 && (
                                  <div style={{ fontSize: '0.75rem', color: 'var(--accent)', textAlign: 'center', marginTop: '0.2rem' }}>
                                    {t('You save ₹', 'आप बचाते हैं ₹', 'আপনি সংরক্ষণ করেন ₹')}{appliedDisc}{t(' with this coupon', ' इस कूपन के साथ', ' এই কুপনের সাথে')}
                                  </div>
                                )}
                              </div>
                            );
                          })()}

                          {/* Payment Method Selector */}
                          <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '0.5rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
                              <CreditCard size={16} color="var(--primary)" />
                              {t('Payment Method', 'भुगतान विधि', 'পেমেন্ট পদ্ধতি')}
                            </label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                              <button
                                type="button"
                                className="btn"
                                style={{
                                  padding: '0.65rem 0.5rem',
                                  fontSize: '0.8rem',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  gap: '0.2rem',
                                  background: checkoutPaymentMethod === 'PAY_AT_HANDOVER' ? 'var(--primary)' : 'var(--surface-overlay)',
                                  color: checkoutPaymentMethod === 'PAY_AT_HANDOVER' ? 'var(--on-primary)' : 'var(--text-main)',
                                  border: checkoutPaymentMethod === 'PAY_AT_HANDOVER' ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                                  borderRadius: '8px'
                                }}
                                onClick={() => setCheckoutPaymentMethod('PAY_AT_HANDOVER')}
                              >
                                <div style={{ fontWeight: 600 }}>{t('Pay at handover', 'हैंडओवर पर भुगतान करें', 'হস্তান্তরে পেমেন্ট করুন')}</div>
                                <div style={{ fontSize: '0.65rem', opacity: 0.85 }}>{t('Cash or UPI', 'नकद या UPI', 'নগদ বা UPI')}</div>
                              </button>

                              <button
                                type="button"
                                className="btn"
                                disabled={paymentsMode === 'off'}
                                style={{
                                  padding: '0.65rem 0.5rem',
                                  fontSize: '0.8rem',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  gap: '0.2rem',
                                  background: checkoutPaymentMethod === 'ONLINE' ? 'var(--primary)' : 'var(--surface-overlay)',
                                  color: checkoutPaymentMethod === 'ONLINE' ? 'var(--on-primary)' : (paymentsMode === 'off' ? 'var(--text-muted)' : 'var(--text-main)'),
                                  border: checkoutPaymentMethod === 'ONLINE' ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                                  borderRadius: '8px',
                                  opacity: paymentsMode === 'off' ? 0.6 : 1,
                                  cursor: paymentsMode === 'off' ? 'not-allowed' : 'pointer'
                                }}
                                onClick={() => {
                                  if (paymentsMode !== 'off') setCheckoutPaymentMethod('ONLINE');
                                }}
                              >
                                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                  {t('Pay online', 'ऑनलाइन भुगतान करें', 'অনলাইনে পেমেন্ট করুন')}
                                </div>
                                {paymentsMode === 'off' ? (
                                  <span className="badge badge-secondary" style={{ fontSize: '0.6rem', padding: '0.1rem 0.35rem' }}>
                                    {t('Coming soon', 'जल्द आ रहा है', 'শীঘ্রই আসছে')}
                                  </span>
                                ) : (
                                  <div style={{ fontSize: '0.65rem', opacity: 0.85 }}>
                                    {paymentsMode === 'test' ? t('Razorpay (Test)', 'रेज़रपे (परीक्षण)', 'রেজারপে (টেস্ট)') : t('Razorpay Instant', 'रेज़रपे तत्काल', 'রেজারপে তাত্ক্ষণিক')}
                                  </div>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Bill Summary */}
                          <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {/* i18n-ignore: Dev-only cart debug line */}
                            {isDevMode && (<div style={{color:'cyan',fontSize:'0.6rem'}}>dev: fulfilment={cartFulfillment} · shops={Object.keys(cartPickupSlots).length}</div>)}
                            <h3 style={{ fontSize: '0.95rem', marginBottom: '0.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>{t('Bill Summary', 'बिल विवरण', 'বিলের সারাংশ')}</h3>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                              <span>{t('Subtotal', 'उप-योग', 'উপ-মোট')}</span>
                              <span>₹{cartSubtotal.toFixed(2)}</span>
                            </div>
                            {cartFulfillment === 'DELIVERY' && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                <span>{t('Delivery Fee', 'डिलिवरी शुल्क', 'ডেলিভারি চার্জ')}</span>
                                <span>₹{cartDeliveryFee.toFixed(2)}</span>
                              </div>
                            )}
                            {couponDiscount > 0 && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--accent)' }}>
                                <span>{t('Coupon Discount', 'कूपन छूट', 'কুপন ডিসকাউন্ট')}</span>
                                <span>-₹{couponDiscount.toFixed(2)}</span>
                              </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                              <span>{t('Est. Rewards', 'अनुमानित पुरस्कार', 'সম্ভাব‍্য পয়েন্ট')}</span>
                              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>+{formatPoints(estimatedEarnPoints)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.05rem', fontWeight: 'bold', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', marginTop: '0.25rem', color: 'var(--text-main)' }}>
                              <span>{t('Total', 'कुल', 'মোট')}</span>
                              <span>₹{cartTotal.toFixed(2)}</span>
                            </div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--warning-text)', marginTop: '0.5rem', textAlign: 'center', lineHeight: '1.4' }}>
                              {t('Note: In case of cancellation, a platform commission is retained as a fee.', 'ध्यान दें: रद्दीकरण के मामले में, शुल्क के रूप में प्लेटफ़ॉर्म कमीशन बरकरार रखा जाता है।', 'দ্রষ্টব্য: বাতিলের ক্ষেত্রে, একটি প্ল্যাটফর্ম কমিশন ফি হিসাবে বজায় রাখা হয়।')}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Fixed Place Order Button */}
                      {currentCart.length > 0 && (
                        <div style={{ position: 'sticky', bottom: '-1rem', margin: '1rem -1rem -1rem -1rem', background: 'var(--bg-surface)', padding: '1rem', borderTop: '1px solid var(--border-color)', zIndex: 'var(--z-sheet)' }}>
                          {(() => {
                            const activeDeliveryAddr = (deliveryAddress !== undefined && deliveryAddress !== '' ? deliveryAddress : (profileAddress || currentUser?.address || '')).trim();
                            const isDeliveryDisabled = cartFulfillment === 'DELIVERY' && activeDeliveryAddr.length < 5;
                            return (
                              <button 
                                className="btn" 
                                style={{ width: '100%', fontSize: '0.95rem', padding: '0.85rem', border: slotError ? '2px solid var(--danger)' : undefined, opacity: isDeliveryDisabled ? 0.6 : 1 }} 
                                onClick={handleCheckout}
                                disabled={isDeliveryDisabled}
                              >
                                {checkoutPaymentMethod === 'ONLINE'
                                  ? <><CreditCard size={16} style={{ marginRight: '0.4rem' }} />{t('Proceed to Pay Online', 'ऑनलाइन भुगतान के लिए आगे बढ़ें', 'অনলাইন পেমেন্টে এগিয়ে যান')}</>
                                  : (cartFulfillment === 'PICKUP'
                                      ? <><Key size={16} style={{ marginRight: '0.4rem' }} />{t('Place Pickup Order', 'पिकअप ऑर्डर दें', 'পিকআপ অর্ডার দিন')}</>
                                      : <><Truck size={16} style={{ marginRight: '0.4rem' }} />{t('Place Delivery Order (COD)', 'डिलीवरी ऑर्डर (COD)', 'ডেলিভারি অর্ডার (COD)')}</>
                                    )
                                }
                              </button>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  )}

    </>
  );
}
