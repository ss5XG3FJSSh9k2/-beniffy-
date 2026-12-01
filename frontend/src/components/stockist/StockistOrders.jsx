import React from 'react';
import { AlertCircle, AlertTriangle, ArrowRightLeft, Bell, Clock, Languages, MapPin, Phone, Signal, Store, UserCheck, WifiOff } from 'lucide-react';
import { OtpInput } from '../../components/OtpInput';
import { UpiQrCode } from '../../components/UpiQrCode';
import { plural } from '../../lib/format';
import { useApp } from '../../context/AppContext';

export default function StockistOrders({ renderOrderProgressBar, rejectedBillCount, todaysEarnings }) {
  const {
    customerStockists, devToolsEnabled, enteredPins, formatOrderStatusDisplay, getShopUpiUri, handleRejectOrder, handleSyncOfflineQueue, handleUpdateOrderStatus, handleVerifyPickupPIN, handoverPaymentMethods, lang, offlineMode, offlineQueue, setEnteredPins, setFeedbackRating, setFeedbackReason, setHandoverPaymentMethods, setLang, setReportFlag, setShowNotificationPanel, setStockistActiveTab, setSubmittingFeedbackOrder, stockistActiveTab, stockistAnalytics, stockistOrders, stockistProfile, t, toggleOfflineMode, unreadNotificationsCount
  } = useApp();
  return (
    <>
                  {stockistActiveTab === 'orders' && (
                    <>
                      {/* §J: Stockist language selector */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '-0.35rem' }}>
                        {/* LEFT: Notification bell */}
                        <button
                          type="button"
                          data-testid="notification-bell"
                          onClick={() => setShowNotificationPanel(true)}
                          style={{ position: 'relative', background: 'none', border: 'none', cursor: 'pointer', padding: '0.15rem', display: 'flex', alignItems: 'center' }}
                          aria-label={t('Notifications', 'सूचनाएं', 'বিজ্ঞপ্তি')}
                        >
                          <Bell size={24} style={{ color: unreadNotificationsCount > 0 ? 'var(--accent)' : 'var(--text-muted)' }} />
                          {unreadNotificationsCount > 0 && (
                            <span data-testid="notification-badge" style={{
                              position: 'absolute', top: -3, right: -3,
                              background: 'var(--danger-bg)', color: 'var(--danger-text)',
                              borderRadius: '50%', minWidth: 17, height: 17,
                              fontSize: '0.62rem', fontWeight: 700,
                              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 3px'
                            }}>
                              {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                            </span>
                          )}
                        </button>

                        {/* RIGHT: Language selector (existing, unchanged) */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.65rem' }}>
                          <Languages size={12} style={{ color: 'var(--text-muted)' }} />
                          <select className="text-input" style={{ fontSize: '0.65rem', width: 'auto' }} value={lang} onChange={e => setLang(e.target.value)}>
                            {/* i18n-ignore: Native language name in language switcher */}
                            <option value="en">English</option>
                            <option value="hi">हिंदी</option>
                            <option value="bn">বাংলা</option>
                          </select>
                        </div>
                      </div>

                      {rejectedBillCount > 0 && (
                        <div 
                          style={{ 
                            background: 'var(--danger)', 
                            border: '1px solid var(--danger)', 
                            borderRadius: '8px', 
                            padding: '0.75rem', 
                            color: 'var(--danger-text)', 
                            fontSize: '0.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            cursor: 'pointer'
                          }}
                          onClick={() => setStockistActiveTab('inventory')}
                        >
                          <AlertTriangle size={16} />
                          <span style={{ fontWeight: 600 }}>
                            {rejectedBillCount} {t(plural(rejectedBillCount, 'product', 'products'), 'उत्पाद', 'টি পণ্য')} {t('not selling. Bill rejected.', 'बिक्री पर नहीं। बिल अस्वीकृत।', 'বিক্রি বন্ধ। বিল বাতিল হয়েছে।')} 
                            <span style={{ textDecoration: 'underline', marginLeft: '0.25rem', fontWeight: 'normal' }}>{t('Tap to fix.', 'ठीक करने के लिए टैप करें।', 'ঠিক করতে ট্যাপ করুন।')}</span>
                          </span>
                        </div>
                      )}

                      {/* Grid layout for Today's Earnings & COD Commission */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                        {/* Today's Earnings Summary Widget */}
                        <div style={{ background: 'var(--card-strong-bg)', color: 'var(--card-strong-text)', border: '1px solid var(--card-strong-bg)', borderRadius: '12px', padding: '0.85rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.3rem', minWidth: 0 }}>
                          <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--card-strong-text)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                            <Store size={10} style={{ color: 'var(--card-strong-text)' }} /> {t("Today's Earnings", "आज की कमाई", "আজকের আয়")}
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span style={{ width: '8px', height: '8px', minWidth: '8px', minHeight: '8px', borderRadius: '50%', background: stockistProfile.is_shop_open ? '#34D399' : '#F87171', display: 'inline-block', flexShrink: 0 }} />
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--card-strong-text)' }}>
                              {stockistProfile.is_shop_open ? t('Open', 'खुला', 'খোলা') : t('Closed', 'बंद', 'বন্ধ')}
                            </span>
                          </div>
                          {!stockistProfile.is_shop_open && !stockistProfile.manual_closed && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--card-strong-muted)', display: 'block', lineHeight: 1.2 }}>
                              {t('Closed now (outside opening hours)', 'अभी बंद (खुलने के समय के बाहर)', 'এখন বন্ধ (খোলার সময়ের বাইরে)')}
                            </span>
                          )}
                          {stockistProfile.manual_closed && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--card-strong-muted)', display: 'block', lineHeight: 1.2 }}>
                              {t('Manually closed', 'मैन्युअल रूप से बंद', 'ম্যানুয়ালি বন্ধ')}
                            </span>
                          )}
                          <span style={{ fontSize: '1.4rem', fontWeight: 'bold', fontFamily: 'var(--font-display)', color: 'var(--card-strong-text)' }}>
                            ₹{todaysEarnings.toFixed(2)}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--card-strong-muted)' }}>{t("Settlement to bank", "बैंक में निपटान", "ব্যাংক সেটেলমেন্ট")}</span>
                        </div>

                        {/* Commission Owed Widget */}
                        <div style={{ background: 'var(--bg-surface-elevated)', borderRadius: '12px', padding: '0.85rem 1rem', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '0.15rem', border: '1px solid var(--border-color)', boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)', minWidth: 0 }}>
                          <span style={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                            <AlertCircle size={10} style={{ color: 'var(--warning-text)' }} /> {t('Commission owed to Beniffy', 'Beniffy को देय कमीशन', 'Beniffy-কে দেয় কমিশন')}
                          </span>
                          <span style={{ fontSize: '1.4rem', fontWeight: 'bold', fontFamily: 'var(--font-display)', color: 'var(--warning-text)' }}>
                            ₹{stockistAnalytics?.cod_commission_outstanding !== undefined ? stockistAnalytics.cod_commission_outstanding.toFixed(2) : '0.00'}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t("Pay at handover", "हैंडओवर पर भुगतान", "হ্যান্ডওভারে পেমেন্ট")}</span>
                        </div>
                      </div>

                      {/* Offline banner */}
                      {offlineMode && (
                        <div
                          data-testid="offline-banner"
                          style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid var(--danger)',
                            borderRadius: '8px',
                            padding: '0.6rem 0.85rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '0.78rem',
                            color: 'var(--danger-text)',
                            fontWeight: 500
                          }}
                        >
                          <WifiOff size={16} style={{ flexShrink: 0 }} />
                          <span>{t("You're offline. Actions will sync when you reconnect.", "आप ऑफ़लाइन हैं। दोबारा कनेक्ट होने पर कार्रवाइयां सिंक होंगी।", "আপনি অফলাইনে আছেন। পুনরায় সংযোগ হলে কাজগুলি সিঙ্ক হবে।")}</span>
                        </div>
                      )}

                      {/* Sync bar if offline queue has items */}
                      {offlineQueue.length > 0 && (
                        <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid var(--warning)', borderRadius: '6px', padding: '0.5rem 0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
                          <span><strong>{offlineQueue.length}</strong> {t("updates pending sync", "अपडेट सिंक लंबित", "আপডেট সিঙ্ক পেন্ডিং")}</span>
                          {!offlineMode && (
                            <button className="badge badge-warning" style={{ border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '0.25rem 0.5rem' }} onClick={handleSyncOfflineQueue}>
                              {t("Sync Now", "अभी सिंक करें", "এখনই সিঙ্ক করুন")}
                            </button>
                          )}
                        </div>
                      )}

                      {/* Offline toggle control (dev-tools only) */}
                      {devToolsEnabled && (
                        <div
                          data-testid="offline-test-card"
                          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-surface)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                        >
                          <div>
                            <h4 style={{ fontSize: '0.8rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Signal size={14} /> {t("Network Signal", "नेटवर्क सिग्नल", "নেটওয়ার্ক সিগন্যাল")}
                            </h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>{t("Test offline rural store state", "ऑफ़लाइन ग्रामीण स्टोर स्थिति का परीक्षण करें", "অফলাইন গ্রামীণ স্টোর পরীক্ষা")}</p>
                          </div>
                          <button 
                            onClick={toggleOfflineMode} 
                            className={`badge ${offlineMode ? 'badge-danger' : 'badge-success'}`}
                            style={{ border: 'none', cursor: 'pointer', padding: '0.4rem 0.6rem', textTransform: 'uppercase' }}
                          >
                            {offlineMode ? t('Connect', 'कनेक्ट करें', 'কানেক্ট করুন') : t('Disconnect', 'डिस्कनेक्ट करें', 'ডিসকানেক্ট করুন')}
                          </button>
                        </div>
                      )}

                      {/* Active Orders Queue */}
                      <h3 style={{ fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <ArrowRightLeft size={14} style={{ color: 'var(--primary)' }} />
                        {t("New Orders", "नए ऑर्डर", "নতুন অর্ডার")}
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {stockistOrders
                          .filter(o => ['PENDING', 'RECEIVED', 'READY'].includes(o.status))
                          .map(o => {
                          const isNew = o.status === 'PENDING';
                          return (
                            <div 
                              key={o.id} 
                              id={`order-${o.id}`}
                              data-order-id={o.id}
                              className={`glass-card ${isNew ? 'new-order-card' : ''}`} 
                              style={{ 
                                padding: '0.75rem', 
                                fontSize: '0.75rem', 
                                display: 'flex', 
                                flexDirection: 'column', 
                                gap: '0.5rem',
                                border: isNew ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                                transition: 'transform 0.3s ease, background-color 0.3s ease, opacity 0.3s ease'
                              }}
                            >
                              {/* Order Header / New Badge */}
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 'bold', fontSize: '0.75rem', color: 'var(--text-main)' }}>
                                  {t('Order #', 'ऑर्डर #', 'অর্ডার #')}{o.id.substring(2).toUpperCase()}
                                </span>
                                <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                                  {isNew && (
                                    <span className="badge badge-primary" style={{ fontSize: '0.55rem', background: 'var(--primary)', color: 'var(--on-primary)', padding: '0.15rem 0.35rem', animation: 'pulse 1s infinite', fontWeight: 'bold' }}>
                                      {t('NEW', 'नया', 'নতুন')}
                                    </span>
                                  )}
                                  <span className={`badge ${o.status === 'DELIVERED' ? 'badge-success' : o.status === 'CANCELLED' ? 'badge-danger' : o.status === 'PENDING' ? 'badge-primary' : 'badge-warning'}`} style={{ fontSize: '0.6rem' }}>
                                    {o.status === 'PENDING' ? t('RECEIVED', 'प्राप्त हुआ', 'পাওয়া গেছে') : formatOrderStatusDisplay(o.status, o.fulfillment_type)}
                                  </span>
                                  {/* Pickup slot badge */}
                                  {o.pickup_slot && (
                                    <span className="badge" style={{ fontSize: '0.55rem', background: 'rgba(16,185,129,0.15)', color: 'var(--accent)', border: '1px solid rgba(16,185,129,0.3)' }}>
                                      <Clock size={8} style={{ marginRight: '0.15rem', verticalAlign: 'middle' }} />
                                      {o.pickup_slot}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Basic Customer Context */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem', background: 'var(--surface-overlay)', padding: '0.45rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 'bold', color: 'var(--text-main)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <UserCheck size={12} style={{ color: 'var(--primary)' }} /> {o.customer_name}
                                  </span>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.15rem' }}>
                                    <MapPin size={10} /> {o.region_id === 'r2' ? 'Bishnupur Rural' : 'Garia Urban'}
                                  </span>
                                </div>
                                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <Phone size={10} /> {o.customer_phone || 'N/A'}
                                </span>
                              </div>

                              {/* Visual Step Progress Bar */}
                              {renderOrderProgressBar(o.status, o.fulfillment_type)}

                              {/* Order Items List */}
                              <div style={{ background: 'var(--surface-overlay)', padding: '0.4rem 0.5rem', borderRadius: '4px' }}>
                                <div style={{ fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.65rem', marginBottom: '0.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.2rem' }}>{t("ITEMS TO PACK:", "पैकिंग के लिए आइटम:", "প্যাকিং এর জিনিসপত্র:")}</div>
                                {o.items && o.items.map(item => (
                                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-main)', fontSize: '0.7rem' }}>
                                    <span>• {item.name} x {item.quantity}</span>
                                    <span style={{ color: 'var(--text-muted)' }}>₹{item.price * item.quantity}</span>
                                  </div>
                                ))}
                              </div>

                              {/* Split Payout Breakdown */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0.5rem', background: 'var(--primary-glow)', borderRadius: '6px', border: '1px dashed var(--border-color)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                  <span>{t('Split Settlements:', 'कमीशन विभाजन:', 'প্রাপ্য কমিশন ভাগ:')}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                  <span style={{ color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <Store size={12} /> {t("Payout to You:", "आपका भुगतान:", "আপনার পাওনা:")}
                                  </span>
                                  <span style={{ color: 'var(--accent)' }}>₹{parseFloat(o.stockist_amount || 0).toFixed(2)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                  <span>{t("Commission Split:", "कमीशन विभाजन:", "কমিশন স্প্লিট:")}</span>
                                  <span>₹{parseFloat(o.platform_amount || 0).toFixed(2)}</span>
                                </div>
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)', padding: '0 0.1rem' }}>
                                <span>{t("Basket Subtotal", "बास्केट उप-योग", "ঝুড়ির উপ-মোট")}: ₹{o.subtotal}</span>
                                <span>{t("Total Price", "कुल मूल्य", "মোট মূল্য")}: ₹{o.total_price}</span>
                              </div>

                              {/* Action Buttons */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.25rem' }}>
                                <div style={{ display: 'flex', gap: '0.25rem' }}>
                                  {o.status === 'PENDING' && (
                                    <>
                                      <button className="btn" style={{ flex: 1, padding: '0.35rem 0', fontSize: '0.7rem' }} onClick={() => handleUpdateOrderStatus(o.id, 'RECEIVED')}>
                                        {t('Accept Order', 'स्वीकार करें', 'গ্রহণ করুন')}
                                      </button>
                                      <button className="btn btn-danger" style={{ flex: 1, padding: '0.35rem 0', fontSize: '0.7rem' }} onClick={() => handleRejectOrder(o.id)}>
                                        {t('Reject', 'अस्वीकार करें', 'প্রত্যাখ্যান করুন')}
                                      </button>
                                    </>
                                  )}
                                  {o.status === 'RECEIVED' && (
                                    <button className="btn btn-accent" style={{ flex: 1, padding: '0.35rem 0', fontSize: '0.7rem' }} onClick={() => handleUpdateOrderStatus(o.id, 'READY')}>
                                      {o.fulfillment_type === 'PICKUP' ? t('Mark Ready', 'तैयार चिह्नित करें', 'রেডি চিহ্নিত করুন') : t('Mark Ready for Delivery', 'वितरण के लिए तैयार', 'ডেলিভারির জন্য তৈরি')}
                                    </button>
                                  )}
                                  {o.status === 'READY' && (() => {
                                    const stockistUpiUri = getShopUpiUri(o, customerStockists);
                                    const currentMethod = handoverPaymentMethods[o.id] || (o.payment_status === 'PAID' ? (o.payment_received_method || 'CASH') : '');
                                    return (
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', width: '100%', marginTop: '0.2rem' }}>
                                        {stockistUpiUri && (
                                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.5rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                                            <UpiQrCode upiUrl={stockistUpiUri} size={110} />
                                            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem', textAlign: 'center' }}>
                                              {t('Scan to pay shop directly via UPI', 'दुकानदार को सीधे UPI से भुगतान करने के लिए स्कैन करें', 'সরাসরি দোকানে UPI মাধ্যমে পেমেন্ট করতে স্ক্যান করুন')}
                                            </span>
                                          </div>
                                        )}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                          <span style={{ fontSize: '0.7rem', fontWeight: '600', color: 'var(--text-main)' }}>
                                            {t('Payment received?', 'भुगतान प्राप्त हुआ?', 'পেমেন্ট পাওয়া গেছে?')}
                                          </span>
                                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button 
                                              type="button" 
                                              className={`btn ${currentMethod === 'CASH' ? 'btn-accent' : ''}`}
                                              style={{ 
                                                flex: 1, 
                                                padding: '0.3rem 0.5rem', 
                                                fontSize: '0.7rem',
                                                border: currentMethod === 'CASH' ? 'none' : '1px solid var(--border-color)',
                                                background: currentMethod === 'CASH' ? 'var(--accent)' : 'var(--bg-surface)',
                                                color: currentMethod === 'CASH' ? '#fff' : 'var(--text-main)',
                                                cursor: 'pointer',
                                                borderRadius: '4px'
                                              }}
                                              onClick={() => setHandoverPaymentMethods(prev => ({ ...prev, [o.id]: 'CASH' }))}
                                            >
                                              {t('Cash', 'नकद', 'নগদ')}
                                            </button>
                                            <button 
                                              type="button" 
                                              className={`btn ${currentMethod === 'UPI' ? 'btn-accent' : ''}`}
                                              style={{ 
                                                flex: 1, 
                                                padding: '0.3rem 0.5rem', 
                                                fontSize: '0.7rem',
                                                border: currentMethod === 'UPI' ? 'none' : '1px solid var(--border-color)',
                                                background: currentMethod === 'UPI' ? 'var(--accent)' : 'var(--bg-surface)',
                                                color: currentMethod === 'UPI' ? '#fff' : 'var(--text-main)',
                                                cursor: 'pointer',
                                                borderRadius: '4px'
                                              }}
                                              onClick={() => setHandoverPaymentMethods(prev => ({ ...prev, [o.id]: 'UPI' }))}
                                            >
                                              {t('UPI', 'UPI', 'ইউপিআই')}
                                            </button>
                                          </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.25rem', width: '100%', marginTop: '0.25rem' }}>
                                          <OtpInput 
                                            length={4}
                                            placeholder={o.fulfillment_type === 'DELIVERY' ? t("Enter Delivery PIN", "डिलीवरी पिन दर्ज करें", "ডেলিভারি পিন লিখুন") : t("Enter PIN", "पिन दर्ज करें", "পিন লিখুন")} 
                                            title={t("Enter customer's PIN to confirm handoff", "हैंडऑफ की पुष्टि के लिए ग्राहक का PIN दर्ज करें", "হ্যান্ডঅফ নিশ্চিত করতে গ্রাহকের পিন লিখুন")} 
                                            style={{ flex: 1, padding: '0.25rem', fontSize: '0.7rem', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-main)', borderRadius: '4px', textAlign: 'center' }} 
                                            value={enteredPins[o.id] || ''} 
                                            onChange={e => setEnteredPins(prev => ({ ...prev, [o.id]: e.target.value }))} 
                                          />
                                          <button 
                                            className="btn btn-accent" 
                                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}
                                            onClick={() => handleVerifyPickupPIN(o.id)}
                                          >
                                            {t('Verify', 'सत्यापित करें', 'যাচাই করুন')}
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })()}

                                </div>
                              </div>
                            </div>
                          );
                        })}
                        {stockistOrders.filter(o => ['PENDING', 'RECEIVED', 'READY'].includes(o.status)).length === 0 && (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center' }}>{t('No orders in queue.', 'कतार में कोई ऑर्डर नहीं है।', 'সারিতে কোনো অর্ডার নেই।')}</p>
                        )}
                      </div>

                      {/* Order History */}
                      <div style={{ marginTop: '1.5rem' }}>
                        <details style={{ background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                          <summary style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-muted)', cursor: 'pointer', outline: 'none' }}>
                            {t('Order History', 'ऑर्डर इतिहास', 'অর্ডার ইতিহাস')}
                          </summary>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem' }}>
                            {stockistOrders
                              .filter(o => o.status === 'DELIVERED' || (o.status === 'CANCELLED' && o.cancelled_from_status !== 'CONFIRMING'))
                              .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                              .map(o => (
                                <div key={o.id} id={`order-${o.id}`} data-order-id={o.id} style={{ padding: '0.6rem', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                                    <span style={{ fontWeight: 'bold', fontSize: '0.75rem' }}>{t('Order #', 'ऑर्डर #', 'অর্ডার #')}{o.id.substring(2).toUpperCase()}</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                      {o.status === 'DELIVERED' && !o.stockist_reviewed && (
                                        <span className="badge" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--warning-text)', fontSize: '0.6rem' }}>
                                          {t('Needs Review', 'समीक्षा आवश्यक', 'রিভিউ প্রয়োজন')}
                                        </span>
                                      )}
                                      {o.status === 'DELIVERED' ? (
                                        <span className="badge badge-success" style={{ fontSize: '0.6rem' }}>{t('DELIVERED', 'डिलीवर हुआ', 'ডেলিভারি হয়েছে')}</span>
                                      ) : (
                                        <span className="badge badge-danger" style={{ fontSize: '0.6rem' }}>{t('CANCELLED', 'रद्द', 'বাতিল')}</span>
                                      )}
                                    </div>
                                  </div>
                                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                    <div>{o.customer_name || t('Customer', 'ग्राहक', 'ক্রেতা')} • {o.items ? o.items.length : 0} {t(plural(o.items ? o.items.length : 0, 'item', 'items'), 'आइटम', 'আইটেম')}</div>
                                    <div style={{ color: 'var(--text-main)', marginTop: '0.1rem' }}>{t('Total:', 'कुल:', 'মোট:')} ₹{parseFloat(o.total_price || 0).toFixed(2)}</div>
                                    {o.status === 'CANCELLED' && o.cancelled_by && (
                                      <div style={{ marginTop: '0.2rem', color: 'var(--danger-text)' }}>
                                        {t('Cancelled by', 'द्वारा रद्द', 'বাতিল করেছেন')} {o.cancelled_by}
                                      </div>
                                    )}
                                  </div>
                                  {(o.status === 'DELIVERED' || o.status === 'CANCELLED') && (
                                    <button 
                                      className="btn btn-secondary" 
                                      style={{ width: '100%', padding: '0.25rem 0', marginTop: '0.5rem', fontSize: '0.65rem', background: 'rgba(245,158,11,0.06)', color: 'var(--warning-text)', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}
                                      onClick={() => {
                                        setSubmittingFeedbackOrder(o);
                                        setFeedbackRating(5);
                                        setFeedbackReason('');
                                        setReportFlag(false);
                                      }}
                                    >
                                      <UserCheck size={12} /> {t('Rate Customer', 'ग्राहक को रेट करें', 'ক্রেতাকে রেটিং দিন')}
                                    </button>
                                  )}
                                </div>
                              ))}
                            {stockistOrders.filter(o => o.status === 'DELIVERED' || (o.status === 'CANCELLED' && o.cancelled_from_status !== 'CONFIRMING')).length === 0 && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0.5rem 0' }}>
                                {t('No history', 'कोई इतिहास नहीं', 'কোনো ইতিহাস নেই')}
                              </div>
                            )}
                          </div>
                        </details>
                      </div>
                    </>
                  )}

    </>
  );
}
