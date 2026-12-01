import React from 'react';
import { API_BASE } from '../../lib/api';
import { AlertCircle, AlertTriangle, BarChart2, Check, CheckCircle2, Edit, Package, UserCheck } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { isWithinOpeningHours } from '../../lib/hours';
import { plural } from '../../lib/format';
import { resizeImageToSquare } from '../../lib/images';
import { useApp } from '../../context/AppContext';

export default function StockistAnalytics() {
  const {
    analyticsRange, currentUser, editProdBillFile, editProdCostPrice, editProdDescription, editProdImagePreview, editProdName, editProdPrice, editingProduct, feedbackRating, feedbackReason, handleAddNewProduct, handleSaveEditProduct, handleSaveFeedback, newProdBillFile, newProdCategory, newProdCostPrice, newProdDescription, newProdImagePreview, newProdInitialStock, newProdName, newProdPrice, priceChanged, reportFlag, setAnalyticsRange, setBillHistoryData, setBillHistoryProduct, setEditProdBillFile, setEditProdCostPrice, setEditProdDescription, setEditProdImageFile, setEditProdImagePreview, setEditProdName, setEditProdPrice, setEditingProduct, setFeedbackRating, setFeedbackReason, setNewProdBillFile, setNewProdCategory, setNewProdCostPrice, setNewProdDescription, setNewProdImageFile, setNewProdImagePreview, setNewProdInitialStock, setNewProdName, setNewProdPrice, setReportFlag, setSettingsDraft, setShowAddProductModal, setShowBillHistoryModal, setStockistProfile, setSubmittingFeedbackOrder, showAddProductModal, showToast, stockistActiveTab, stockistAnalytics, stockistProfile, submittingFeedbackOrder, t
  } = useApp();
  return (
    <>
                  {stockistActiveTab === 'analytics' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                      <h3 style={{ fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <BarChart2 size={14} style={{ color: 'var(--primary)' }} />
                        {t("Performance Analytics", "प्रदर्शन विश्लेषण", "পারফরম্যান্স অ্যানালিটিক্স")}
                      </h3>

                      {stockistAnalytics ? (
                        <>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                            <div className="glass-card" style={{ padding: '0.75rem', textAlign: 'center' }}>
                              <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t("Today's Sales", "आज की बिक्री", "আজকের বিক্রি")}</span>
                              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: '0.15rem 0' }}>₹{stockistAnalytics.today_earnings.toFixed(2)}</h3>
                              <span style={{ fontSize: '0.55rem', color: 'var(--accent)', fontWeight: 'bold' }}>{stockistAnalytics.today_order_count} {t(plural(stockistAnalytics.today_order_count, 'order', 'orders'), 'ऑर्डर', 'অর্ডার')}</span>
                              <button
                                type="button"
                                className={`shop-toggle ${(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? 'is-open' : 'is-closed'}`}
                                style={{ margin: '1rem auto' }}
                                onClick={async () => {
                                  const withinHours = isWithinOpeningHours(stockistProfile);
                                  if (withinHours || stockistProfile.manual_closed) {
                                    const next = !stockistProfile.manual_closed;
                                    setStockistProfile(prev => ({ ...prev, manual_closed: next }));
                                    try {
                                      const res = await fetch(`${API_BASE}/stockist/profile`, {
                                        method: 'PATCH',
                                        headers: { 'Content-Type': 'application/json', 'X-User-Id': currentUser.id },
                                        body: JSON.stringify({ manual_closed: next })
                                      });
                                      const data = await res.json();
                                      if (data.stockist) {
                                  setStockistProfile(data.stockist);
                                  setSettingsDraft(prev => prev ? ({ ...prev, manual_closed: data.stockist.manual_closed }) : prev);
                                }
                                      showToast(next ? t('Shop closed', 'दुकान बंद', 'দোকান বন্ধ') : t('Shop opened', 'दुकान खुली', 'দোকান খোলা'), 'success');
                                    } catch (e) {
                                      setStockistProfile(prev => ({ ...prev, manual_closed: !next }));
                                      showToast(t("Couldn't update shop status. Try again", "दुकान की स्थिति अपडेट नहीं हो सकी. पुनः प्रयास करें", "দোকানের অবস্থা আপডেট করা যায়নি. আবার চেষ্টা করুন"), 'error');
                                    }
                                  } else {
                                    showToast(
                                      t(`Your shop is outside its opening hours (${stockistProfile.opening_time}–${stockistProfile.closing_time}). Update your hours in Operational Settings to open now.`,
                                        `आपकी दुकान खुलने के समय के बाहर है (${stockistProfile.opening_time}–${stockistProfile.closing_time})। अभी खोलने के लिए Operational Settings में अपना समय बदलें।`,
                                        `আপনার দোকান খোলার সময়ের বাইরে (${stockistProfile.opening_time}–${stockistProfile.closing_time})। এখন খুলতে Operational Settings-এ আপনার সময় পরিবর্তন করুন।`),
                                      'error'
                                    );
                                  }
                                }}
                                aria-pressed={(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed)}
                                aria-label={(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? t('Shop open, tap to close', 'दुकान खुली है, बंद करने के लिए टैप करें', 'দোকান খোলা, বন্ধ করতে ট্যাপ করুন') : t('Shop closed, tap to open', 'दुकान बंद है, खोलने के लिए टैप करें', 'দোকান বন্ধ, খুলতে ট্যাপ করুন')}
                              >
                                <span className="shop-toggle-label">{(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? t('OPEN','खुला','খোলা') : t('CLOSED','बंद','বন্ধ')}</span>
                                <span className="shop-toggle-knob"></span>
                              </button>
                            </div>
                            <div className="glass-card" style={{ padding: '0.75rem', textAlign: 'center' }}>
                              <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t("Avg Order Value", "औसत ऑर्डर मूल्य", "গড় অর্ডার মূল্য")}</span>
                              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: '0.15rem 0' }}>₹{stockistAnalytics.avg_order_value.toFixed(2)}</h3>
                              <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>{t("fulfilled orders", "पूरे किए गए ऑर्डर", "সম্পন্ন অর্ডার")}</span>
                            </div>
                          </div>

                          <div className="glass-card" style={{ padding: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                              <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {analyticsRange === 'weekly' ? t('7-Day Sales Trend (₹)', '7-दिवसीय बिक्री रुझान (₹)', '৭-দিনের সেলস ট্রেন্ড (₹)') : t('4-Week Sales Trend (₹)', '4-सप्ताह बिक्री रुझान (₹)', '৪-সপ্তাহের সেলস ট্রেন্ড (₹)')}
                              </span>
                              <div style={{ display: 'flex', background: 'var(--surface-overlay)', borderRadius: '4px', padding: '0.1rem' }}>
                                <button
                                  type="button"
                                  onClick={() => setAnalyticsRange('weekly')}
                                  aria-pressed={analyticsRange === 'weekly'}
                                  style={{
                                    border: 'none',
                                    fontSize: '0.7rem',
                                    padding: '0.25rem 0.6rem',
                                    borderRadius: '3px',
                                    cursor: 'pointer',
                                    background: analyticsRange === 'weekly' ? 'var(--primary)' : 'transparent',
                                    color: analyticsRange === 'weekly' ? 'var(--on-primary)' : 'var(--text-main)',
                                    fontWeight: 'bold'
                                  }}
                                >
                                  {t('Weekly', 'साप्ताहिक', 'সাপ্তাহিক')}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setAnalyticsRange('monthly')}
                                  aria-pressed={analyticsRange === 'monthly'}
                                  style={{
                                    border: 'none',
                                    fontSize: '0.7rem',
                                    padding: '0.25rem 0.6rem',
                                    borderRadius: '3px',
                                    cursor: 'pointer',
                                    background: analyticsRange === 'monthly' ? 'var(--primary)' : 'transparent',
                                    color: analyticsRange === 'monthly' ? 'var(--on-primary)' : 'var(--text-main)',
                                    fontWeight: 'bold'
                                  }}
                                >
                                  {t('Monthly', 'मासिक', 'মাসিক')}
                                </button>
                              </div>
                            </div>
                            <div style={{ height: 130, width: '100%', marginTop: '0.5rem' }}>
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analyticsRange === 'weekly' ? stockistAnalytics.weekly_data : (stockistAnalytics.monthly_data || [])} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                                  <CartesianGrid strokeDasharray="3 3" stroke='var(--surface-overlay)' />
                                  <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={8} tickLine={false} />
                                  <YAxis stroke="var(--text-muted)" fontSize={8} tickLine={false} />
                                  <Tooltip 
                                    contentStyle={{ background: 'var(--bg-main)', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '9px' }}
                                  />
                                  <Bar dataKey="earnings" fill="var(--primary)" radius={[2, 2, 0, 0]} />
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                          </div>

                          <div className="glass-card" style={{ padding: '0.75rem' }}>
                            <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('Fulfillment Status', 'पूर्ति स्थिति', 'ডেলিভারি ও পিকআপ অবস্থা')}</span>
                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'center' }}>
                              <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', marginBottom: '0.15rem' }}>
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.15rem' }}><CheckCircle2 size={10} style={{ color: 'var(--accent)' }} /> {t('Fulfilled:', 'पूर्ण:', 'সম্পন্ন:')} <strong>{stockistAnalytics.total_fulfilled}</strong></span>
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.15rem' }}><AlertCircle size={10} style={{ color: 'var(--danger-text)' }} /> {t('Cancelled:', 'रद्द:', 'বাতিল:')} <strong>{stockistAnalytics.total_cancelled}</strong></span>
                                </div>
                                <div style={{ height: '6px', background: 'var(--surface-overlay)', borderRadius: '3px', overflow: 'hidden', display: 'flex' }}>
                                  {stockistAnalytics.total_fulfilled + stockistAnalytics.total_cancelled > 0 ? (
                                    <>
                                      <div style={{ width: `${(stockistAnalytics.total_fulfilled / (stockistAnalytics.total_fulfilled + stockistAnalytics.total_cancelled)) * 100}%`, background: 'var(--accent)' }} />
                                      <div style={{ width: `${(stockistAnalytics.total_cancelled / (stockistAnalytics.total_fulfilled + stockistAnalytics.total_cancelled)) * 100}%`, background: 'var(--danger)' }} />
                                    </>
                                  ) : (
                                    <div style={{ width: '100%', background: 'var(--border-color)' }} />
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="glass-card" style={{ padding: '0.75rem' }}>
                            <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('Top Selling Products', 'सबसे ज़्यादा बिकने वाले उत्पाद', 'সবচেয়ে বেশি বিক্রি হওয়া পণ্য')}</span>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.5rem' }}>
                              {stockistAnalytics.top_products.map((p, idx) => (
                                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', paddingBottom: '0.2rem', borderBottom: '1px solid var(--border-color)' }}>
                                  <span style={{ color: 'var(--text-main)' }}>{idx + 1}. {p.name}</span>
                                  <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{p.qty} {t('sold', 'बिका', 'বিক্রি')}</span>
                                </div>
                              ))}
                              {stockistAnalytics.top_products.length === 0 && (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.65rem', textAlign: 'center' }}>{t('No products sold yet.', 'अभी कोई उत्पाद नहीं बिका है।', 'এখনো কোনো পণ্য বিক্রি হয়নি।')}</p>
                              )}
                            </div>
                          </div>
                        </>
                      ) : (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center' }}>{t('Loading analytics...', 'विश्लेषण लोड हो रहा है...', 'হিসাব লোড হচ্ছে...')}</p>
                      )}
                    </div>
                  )}

                  

                  

                  {/* Stockist-Side Rate Customer Modal Overlay */}
                  {submittingFeedbackOrder && currentUser.role === 'STOCKIST' && (
                    <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', padding: '1.5rem', justifyContent: 'center' }}>
                      <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <UserCheck size={16} style={{ color: 'var(--accent)' }} />
                          {t('Rate Customer', 'ग्राहक को रेट करें', 'ক্রেতাকে রেটিং দিন')}
                        </h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                          {t('Rate behavior of', 'व्यवहार को रेट करें', 'ব্যবহারের রেটিং দিন')}: <strong>{submittingFeedbackOrder.customer_name || t('Customer', 'ग्राहक', 'ক্রেতা')}</strong>
                        </p>
                        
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
                          <label className="input-label">{t('Details / Comment', 'विवरण / टिप्पणी', 'মন্তব্য / বিবরণ')}</label>
                          <textarea 
                            className="text-input" 
                            style={{ height: '60px', fontSize: '0.75rem' }} 
                            placeholder={t('e.g. Abusive behavior, pickup no-show', 'जैसे: अभद्र व्यवहार, पिकअप नो-शो', 'যেমন: খারাপ ব্যবহার বা পিকআপ করতে না আসা')}
                            value={feedbackReason}
                            onChange={e => setFeedbackReason(e.target.value)}
                          />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                          <input 
                            type="checkbox" 
                            id="reportCustomerFlag" 
                            checked={reportFlag} 
                            onChange={e => setReportFlag(e.target.checked)} 
                          />
                          <label htmlFor="reportCustomerFlag" style={{ fontSize: '0.75rem', color: 'var(--text-main)', cursor: 'pointer' }}>
                            {t('Report Customer for serious violation', 'गंभीर उल्लंघन के लिए रिपोर्ट करें', 'গুরুতর নিয়ম লঙ্ঘনের জন্য রিপোর্ট করুন')}
                          </label>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-accent" style={{ flex: 1 }} onClick={() => handleSaveFeedback('STOCKIST')}>
                            {t('Submit', 'जमा करें', 'জমা দিন')}
                          </button>
                          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { setSubmittingFeedbackOrder(null); setFeedbackRating(5); setFeedbackReason(''); setReportFlag(false); }}>
                            {t('Skip for now', 'अभी छोड़ें', 'আপাতত এড়িয়ে যান')}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {showAddProductModal && (
                    <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', padding: '1rem', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
                      <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Package size={16} style={{ color: 'var(--accent)' }} />
                          {t('Add New SKU', 'नया SKU जोड़ें', 'নতুন SKU যোগ করুন')}
                        </h3>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Product Name', 'उत्पाद का नाम', 'পণ্যের নাম')} *</label>
                          <input 
                            type="text" 
                            className="text-input" 
                            value={newProdName} 
                            onChange={e => setNewProdName(e.target.value)} 
                            placeholder={t('e.g. Basmati Rice 1kg', 'उदा. बासमती चावल 1 किग्रा', 'যেমন বাসমতী চাল ১ কেজি')}
                            maxLength={80}
                            required
                          />
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Description (optional)', 'विवरण (वैकल्पिक)', 'বিবরণ (ঐচ্ছিক)')}</label>
                          <textarea className="text-input" rows={2} maxLength={200}
                            placeholder={t('Describe this product for customers…','ग्राहकों के लिए इस उत्पाद का वर्णन करें…','গ্রাহকদের জন্য এই পণ্যটি বর্ণনা করুন…')}
                            value={newProdDescription} onChange={e => setNewProdDescription(e.target.value)} />
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Selling Price (₹)', 'विक्रय मूल्य (₹)', 'বিক্রয় মূল্য (₹)')}</label>
                          <input type="number" inputMode="numeric" min="1" max="100000" step="1" onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} className="text-input" value={newProdPrice} onChange={e => setNewProdPrice(e.target.value)} />
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Cost Price (₹)', 'लागत मूल्य (₹)', 'ক্রয় মূল্য (₹)')}</label>
                          <input type="number" inputMode="numeric" min="0" max="100000" step="1" onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} className="text-input" value={newProdCostPrice} onChange={e => setNewProdCostPrice(e.target.value)} />
                          <small style={{ color: 'var(--text-muted)', fontSize: '0.65rem', display: 'block', marginTop: '0.2rem' }}>
                            {t('Points customers earn are based on your margin', 'ग्राहकों द्वारा अर्जित अंक आपके मार्जिन पर आधारित होते हैं', 'গ্রাহকদের অর্জিত পয়েন্ট আপনার মার্জিনের ওপর ভিত্তি করে নির্ধারিত হয়')}
                          </small>
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Category', 'श्रेणी', 'বিভাগ')}</label>
                          <select className="text-input" value={newProdCategory} onChange={e => setNewProdCategory(e.target.value)}>
                            <option value="groceries">{t('Groceries', 'किराना', 'মুদিখানা')}</option>
                            <option value="broadband">{t('Broadband', 'ब्रॉडबैंड', 'ব্রডব্যান্ড')}</option>
                            <option value="electronics">{t('Electronics', 'इलेक्ट्रॉनिक्स', 'ইলেকট্রনিক্স')}</option>
                            <option value="utilities">{t('Utilities', 'उपयोगिताएँ', 'ইউটিলিটি')}</option>
                          </select>
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Initial Stock', 'प्रारंभिक स्टॉक', 'প্রাথমিক স্টক')}</label>
                          <input type="number" inputMode="numeric" min="0" max="100000" step="1" onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} className="text-input" value={newProdInitialStock} onChange={e => setNewProdInitialStock(e.target.value)} />
                        </div>

                        <div className="input-group">
                          <label className="input-label">{t('Product Image', 'उत्पाद की फोटो', 'পণ্যের ছবি')}</label>
                          <p style={{ fontSize: '0.65rem', margin: '0 0 0.35rem 0' }}>
                            {t('Square image works best. At least 400×400 pixels. JPG, PNG or WebP. Maximum 5 MB.', 'चौकोर फोटो सबसे अच्छी दिखती है। कम से कम 400×400 पिक्सल। JPG, PNG या WebP। अधिकतम 5 MB।', 'চৌকো ছবি সবচেয়ে ভালো হয়। অন্তত ৪০০×৪০০ পিক্সেল। JPG, PNG বা WebP। সর্বোচ্চ ৫ MB।')}
                          </p>
                          <input 
                            type="file" 
                            accept=".jpg,.jpeg,.png,.webp"
                            className="text-input" 
                            onChange={async e => {
                              const file = e.target.files[0];
                              if (!file) { setNewProdImageFile(null); setNewProdImagePreview(null); return; }
                              if (file.size > 5 * 1024 * 1024) {
                                const sizeMb = (file.size / (1024 * 1024)).toFixed(1).replace('.0', '');
                                showToast(t(`That image is ${sizeMb} MB. Please use one under 5 MB.`, `यह फोटो ${sizeMb} MB की है। कृपया 5 MB से कम की फोटो डालें।`, `এই ছবিটি ${sizeMb} MB-এর। দয়া করে ৫ MB-এর কম ছবি দিন।`), 'error');
                                return;
                              }
                              if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                                showToast(t('Please use a JPG, PNG or WebP image.', 'कृपया JPG, PNG या WebP फोटो चुनें।', 'দয়া করে JPG, PNG বা WebP ছবি ব্যবহার করুন।'), 'error');
                                return;
                              }
                              // read dimensions first for the sane floor
                              const dims = await new Promise(res => {
                                const u = URL.createObjectURL(file); const im = new window.Image();
                                im.onload = () => { res({ w: im.width, h: im.height }); URL.revokeObjectURL(u); };
                                im.onerror = () => { res(null); URL.revokeObjectURL(u); };
                                im.src = u;
                              });
                              if (!dims) { showToast(t('Please use a JPG, PNG or WebP image.', 'कृपया JPG, PNG या WebP फोटो चुनें।', 'দয়া করে JPG, PNG বা WebP ছবি ব্যবহার করুন।'), 'error'); return; }
                              if (dims.w < 200 || dims.h < 200) {
                                showToast(t(`That image is ${dims.w}×${dims.h}. Please use one at least 200×200.`, `यह फोटो ${dims.w}×${dims.h} है। कृपया कम से कम 200×200 की फोटो चुनें।`, `এই ছবিটি ${dims.w}×${dims.h}। দয়া করে অন্তত ২০০×২০০ মাপের ছবি দিন।`), 'error');
                                return;
                              }
                              try {
                                const { blob, previewUrl } = await resizeImageToSquare(file, 512, 0.85);
                                // wrap blob as a File so the existing formData.append sends exactly what it expects
                                const processed = new window.File([blob], (file.name.replace(/\.[^.]+$/, '') || 'product') + '.jpg', { type: 'image/jpeg' });
                                setNewProdImageFile(processed);
                                setNewProdImagePreview(previewUrl);
                              } catch {
                                showToast(t('Could not process that image. Try another.', 'यह फोटो प्रोसेस नहीं हो सकी। कोई दूसरी फोटो आज़माएं।', 'এই ছবিটি প্রসেস করা যায়নি। অন্য ছবি দিন।'), 'error');
                              }
                            }}
                          />
                          {newProdImagePreview && (
                            <div style={{ marginTop: '0.5rem', textAlign: 'center' }}>
                              <img src={newProdImagePreview} alt={t('Preview', 'पूर्वावलोकन', 'প্রিভিউ')} style={{ width: '90px', height: '90px', objectFit: 'cover', objectPosition: 'center', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                {t('This is how it will appear. Use a square image if anything important is cut off.', 'यह ऐसे दिखेगी। अगर कोई ज़रूरी हिस्सा कट रहा हो तो चौकोर फोटो डालें।', 'এটি এমন দেখাবে। জরুরি অংশ কেটে গেলে চৌকো ছবি দিন।')}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="input-group">
                          <label className="input-label">
                            {t('Wholesale bill / invoice (photo)', 'थोक बिल / चालान (फोटो)', 'পাইকারি বিল / ইনভয়েস (ছবি)')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                          </label>
                          <input 
                            type="file" 
                            accept=".jpg,.jpeg,.png,.webp"
                            className="text-input" 
                            onChange={e => {
                              const file = e.target.files[0];
                              if (file && file.size > 8 * 1024 * 1024) {
                                showToast(t('Bill photo exceeds 8 MB limit', 'बिल फोटो 8 MB से बड़ी है', 'বিলের ছবি ৮ MB-এর বেশি'), 'error');
                                return;
                              }
                              setNewProdBillFile(file || null);
                            }}
                          />
                          {newProdBillFile && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Check size={14} style={{ color: 'var(--success-text)', flexShrink: 0 }} />
                              <span>{t('Selected:', 'चुना गया:', 'নির্বাচিত:')} {newProdBillFile.name} ({(newProdBillFile.size / 1024).toFixed(1)} {t('KB', 'KB', 'KB')})</span>
                            </div>
                          )}
                          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: '0.35rem 0 0 0' }}>
                            {t(
                              'Upload a photo of the wholesaler\'s bill or invoice showing you paid the cost price for this stock. This helps us verify prices are honest. Bills are only visible to Beniffy admin.',
                              'थोक विक्रेता के बिल या रसीद की फोटो डालें जिसमें इस सामान की खरीद कीमत दिखे। इससे सही कीमत की जांच होती है। बिल केवल Beniffy एडमिन को दिखता है।',
                              'পাইকারি বিক্রেতার বিল বা রসিদের ছবি দিন যাতে এই স্টকের ক্রয়মূল্য দেখা যায়। এতে দাম সঠিক আছে কিনা যাচাই করা যায়। বিল শুধু Beniffy অ্যাডমিন দেখতে পাবেন।'
                            )}
                          </p>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                          <button 
                            className="btn btn-accent" 
                            style={{ flex: 1 }} 
                            onClick={handleAddNewProduct}
                            disabled={!newProdName || newProdName.trim().length < 2}
                          >
                            {t('Add Product', 'उत्पाद जोड़ें', 'পণ্য যোগ করুন')}
                          </button>
                          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAddProductModal(false)}>
                            {t('Cancel', 'रद्द करें', 'বাতিল করুন')}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {editingProduct && (
                    <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', padding: '1rem', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
                      <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Edit size={16} style={{ color: 'var(--accent)' }} />
                          {t('Edit SKU details', 'SKU विवरण संपादित करें', 'SKU বিবরণ সংশোধন করুন')}
                        </h3>

                        {(Math.abs(parseFloat(editProdPrice || 0) - editingProduct.price) > 0.001 || Math.abs(parseFloat(editProdCostPrice || 0) - editingProduct.cost_price) > 0.001) && (
                          <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger)', padding: '0.5rem', borderRadius: '6px', fontSize: '0.75rem', color: 'var(--danger-text)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <AlertTriangle size={14} style={{ flexShrink: 0 }} />
                            <span>{t('Price change detected. A new bill is required.', 'कीमत में बदलाव का पता चला। नया बिल ज़रूरी है।', 'দাম পরিবর্তন হয়েছে। নতুন বিল আপলোড করতে হবে।')}</span>
                          </div>
                        )}
                        
                        <div className="input-group">
                          <label className="input-label">{t('Product Name', 'उत्पाद का नाम', 'পণ্যের নাম')}</label>
                          <input type="text" className="text-input" value={editProdName} onChange={e => setEditProdName(e.target.value)} />
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Description (optional)', 'विवरण (वैकल्पिक)', 'বিবরণ (ঐচ্ছিক)')}</label>
                          <textarea className="text-input" rows={2} maxLength={200}
                            placeholder={t('Describe this product for customers…','ग्राहकों के लिए इस उत्पाद का वर्णन करें…','গ্রাহকদের জন্য এই পণ্যটি বর্ণনা করুন…')}
                            value={editProdDescription} onChange={e => setEditProdDescription(e.target.value)} />
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Selling Price (₹)', 'विक्रय मूल्य (₹)', 'বিক্রয় মূল্য (₹)')}</label>
                          <input type="number" inputMode="numeric" min="1" max="100000" step="1" onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} className="text-input" value={editProdPrice} onChange={e => setEditProdPrice(e.target.value)} />
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Cost Price (₹)', 'लागत मूल्य (₹)', 'ক্রয় মূল্য (₹)')}</label>
                          <input type="number" inputMode="numeric" min="0" max="100000" step="1" onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} className="text-input" value={editProdCostPrice} onChange={e => setEditProdCostPrice(e.target.value)} />
                          <small style={{ color: 'var(--text-muted)', fontSize: '0.65rem', display: 'block', marginTop: '0.2rem' }}>
                            {t('Points customers earn are based on your margin', 'ग्राहकों द्वारा अर्जित अंक आपके मार्जिन पर आधारित होते हैं', 'গ্রাহকদের অর্জিত পয়েন্ট আপনার মার্জিনের ওপর ভিত্তি করে নির্ধারিত হয়')}
                          </small>
                        </div>

                        <div className="input-group">
                          <label className="input-label">{t('Product Image', 'उत्पाद की फोटो', 'পণ্যের ছবি')}</label>
                          <p style={{ fontSize: '0.65rem', margin: '0 0 0.35rem 0' }}>
                            {t('Square image works best. At least 400×400 pixels. JPG, PNG or WebP. Maximum 5 MB.', 'चौकोर फोटो सबसे अच्छी दिखती है। कम से कम 400×400 पिक्सल। JPG, PNG या WebP। अधिकतम 5 MB।', 'চৌকো ছবি সবচেয়ে ভালো হয়। অন্তত ৪০০×৪০০ পিক্সেল। JPG, PNG বা WebP। সর্বোচ্চ ৫ MB।')}
                          </p>
                          <input 
                            type="file" 
                            accept=".jpg,.jpeg,.png,.webp"
                            className="text-input" 
                            onChange={async e => {
                              const file = e.target.files[0];
                              if (!file) {
                                setEditProdImageFile(null);
                                setEditProdImagePreview(editingProduct?.image_url || null);
                                return;
                              }
                              if (file.size > 5 * 1024 * 1024) {
                                const sizeMb = (file.size / (1024 * 1024)).toFixed(1).replace('.0', '');
                                showToast(t(`That image is ${sizeMb} MB. Please use one under 5 MB.`, `यह फोटो ${sizeMb} MB की है। कृपया 5 MB से कम की फोटो डालें।`, `এই ছবিটি ${sizeMb} MB-এর। দয়া করে ৫ MB-এর কম ছবি দিন।`), 'error');
                                return;
                              }
                              if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                                showToast(t('Please use a JPG, PNG or WebP image.', 'कृपया JPG, PNG या WebP फोटो चुनें।', 'দয়া করে JPG, PNG বা WebP ছবি ব্যবহার করুন।'), 'error');
                                return;
                              }
                              // read dimensions first for the sane floor
                              const dims = await new Promise(res => {
                                const u = URL.createObjectURL(file); const im = new window.Image();
                                im.onload = () => { res({ w: im.width, h: im.height }); URL.revokeObjectURL(u); };
                                im.onerror = () => { res(null); URL.revokeObjectURL(u); };
                                im.src = u;
                              });
                              if (!dims) { showToast(t('Please use a JPG, PNG or WebP image.', 'कृपया JPG, PNG या WebP फोटो चुनें।', 'দয়া করে JPG, PNG বা WebP ছবি ব্যবহার করুন।'), 'error'); return; }
                              if (dims.w < 200 || dims.h < 200) {
                                showToast(t(`That image is ${dims.w}×${dims.h}. Please use one at least 200×200.`, `यह फोटो ${dims.w}×${dims.h} है। कृपया कम से कम 200×200 की फोटो चुनें।`, `এই ছবিটি ${dims.w}×${dims.h}। দয়া করে অন্তত ২০০×২০০ মাপের ছবি দিন।`), 'error');
                                return;
                              }
                              try {
                                const { blob, previewUrl } = await resizeImageToSquare(file, 512, 0.85);
                                // wrap blob as a File so the existing formData.append sends exactly what it expects
                                const processed = new window.File([blob], (file.name.replace(/\.[^.]+$/, '') || 'product') + '.jpg', { type: 'image/jpeg' });
                                setEditProdImageFile(processed);
                                setEditProdImagePreview(previewUrl);
                              } catch {
                                showToast(t('Could not process that image. Try another.', 'यह फोटो प्रोसेस नहीं हो सकी। कोई दूसरी फोटो आज़माएं।', 'এই ছবিটি প্রসেস করা যায়নি। অন্য ছবি দিন।'), 'error');
                              }
                            }}
                          />
                          {editProdImagePreview && (
                            <div style={{ marginTop: '0.5rem', textAlign: 'center' }}>
                              <img src={editProdImagePreview} alt={t('Preview', 'पूर्वावलोकन', 'প্রিভিউ')} style={{ width: '90px', height: '90px', objectFit: 'cover', objectPosition: 'center', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                {t('This is how it will appear. Use a square image if anything important is cut off.', 'यह ऐसे दिखेगी। अगर कोई ज़रूरी हिस्सा कट रहा हो तो चौकोर फोटो डालें।', 'এটি এমন দেখাবে। জরুরি অংশ কেটে গেলে চৌকো ছবি দিন।')}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="input-group">
                          {!editProdBillFile && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                              <Check size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                              <span>{t('A bill photo is already on file. You only need to upload a new one if you change the price.', 'बिल फोटो पहले से मौजूद है। कीमत बदलने पर ही नया बिल अपलोड करना होगा।', 'বিলের ছবি আগে থেকেই আছে। শুধু দাম বদলালে নতুন ছবি আপলোড করতে হবে।')}</span>
                            </div>
                          )}
                          <label className="input-label">
                            {t('Replace wholesale bill photo', 'थोक बिल फोटो बदलें', 'পাইকারি বিলের ছবি পরিবর্তন করুন')} {priceChanged && <span style={{ color: 'var(--danger-text)' }}>*</span>}
                          </label>
                          <input 
                            type="file" 
                            accept=".jpg,.jpeg,.png,.webp"
                            className="text-input" 
                            onChange={e => {
                              const file = e.target.files[0];
                              if (file && file.size > 8 * 1024 * 1024) {
                                showToast(t('Bill photo exceeds 8 MB limit', 'बिल फोटो 8 MB से बड़ी है', 'বিলের ছবি ৮ MB-এর বেশি'), 'error');
                                return;
                              }
                              setEditProdBillFile(file || null);
                            }}
                          />
                          {editProdBillFile && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Check size={14} style={{ color: 'var(--success-text)', flexShrink: 0 }} />
                              <span>{t('Selected:', 'चुना गया:', 'নির্বাচিত:')} {editProdBillFile.name} ({(editProdBillFile.size / 1024).toFixed(1)} {t('KB', 'KB', 'KB')})</span>
                            </div>
                          )}
                          {!priceChanged && !editProdBillFile && (
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                              {t('Optional. Only required if you change the price.', 'वैकल्पिक। कीमत बदलने पर ही ज़रूरी है।', 'ঐচ্ছিক। শুধু দাম বদলালে প্রয়োজন হবে।')}
                            </div>
                          )}
                        </div>

                        <button 
                          type="button"
                          className="btn btn-secondary" 
                          style={{ fontSize: '0.7rem', marginTop: '0.2rem' }}
                          onClick={() => {
                            setBillHistoryProduct(editingProduct);
                            fetch(`${API_BASE}/products/${editingProduct.id}/bill-history`)
                              .then(res => res.json())
                              .then(data => setBillHistoryData(data));
                            setShowBillHistoryModal(true);
                          }}
                        >
                          {t('View bill history for this SKU', 'इस SKU का बिल इतिहास देखें', 'এই SKU-এর বিল ইতিহাস দেখুন')}
                        </button>
                        
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                          <button className="btn btn-accent" style={{ flex: 1 }} onClick={handleSaveEditProduct}>
                            {t('Save Changes', 'परिवर्तन सहेजें', 'পরিবর্তন সংরক্ষণ করুন')}
                          </button>
                          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { setEditingProduct(null); setEditProdImageFile(null); setEditProdImagePreview(null); }}>
                            {t('Cancel', 'रद्द करें', 'বাতিল করুন')}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

    </>
  );
}
