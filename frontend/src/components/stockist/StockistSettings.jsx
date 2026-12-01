import React from 'react';
import { API_BASE } from '../../lib/api';
import { ModalLayer } from '../../components/ModalLayer';
import { NumberStepper } from '../../components/NumberStepper';
import { Settings } from 'lucide-react';
import { TimePicker } from '../../components/TimePicker';
import { isWithinOpeningHours } from '../../lib/hours';
import { useApp } from '../../context/AppContext';

export default function StockistSettings() {
  const {
    closedUntilDraft, closedUntilPreset, currentUser, devToolsEnabled, enablePushAlerts, handleLogout, handleSaveSettings, lang, offlineMode, regions, resolve, savingSettings, setClosedUntilDraft, setClosedUntilPreset, setLang, setSelfServiceNewOtp, setSelfServiceNewPhone, setSelfServiceOtp, setSelfServiceOtpSent, setSettingsDraft, setSettingsErrors, setShowCustomDate, setShowPersonalDetails, setShowSelfServicePhoneModal, setStockistProfile, settingsDraft, settingsErrors, showCustomDate, showDevSettings, showPersonalDetails, showToast, stockistActiveTab, stockistApprovedVendors, stockistAvailableVendors, stockistProfile, t, themes, toggleOfflineMode, togglePhoneTheme
  } = useApp();
  return (
    <>
                  {stockistActiveTab === 'settings' && stockistProfile && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '6rem' }}>
                      <h3 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem', margin: 0 }}>
                        <Settings size={16} style={{ color: 'var(--primary)' }} />
                        {t("Shop Settings", "दुकान सेटिंग", "দোকান সেটিংস")}
                      </h3>

                      {/* Manual Closure */}
                      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', borderLeft: (isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? '3px solid var(--toggle-on)' : '3px solid var(--danger-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-main)' }}>{t('Shop Status', 'दुकान की स्थिति', 'দোকানের অবস্থা')}: {!(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? <span style={{color: 'var(--danger-text)'}}>{t('Closed','बंद','বন্ধ')}</span> : <span style={{color: 'var(--success-text)'}}>{t('Open','खुला','খোলা')}</span>}</h4>
                          <button
                            type="button"
                            className={`shop-toggle ${(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? 'is-open' : 'is-closed'}`}
                            onClick={async () => {
                              const withinHours = isWithinOpeningHours(stockistProfile);
                              if (withinHours || stockistProfile.manual_closed) {
                                const next = !stockistProfile.manual_closed;
                                setStockistProfile(prev => ({ ...prev, manual_closed: next, closed_until: '' }));
                                setSettingsDraft(prev => prev ? ({ ...prev, manual_closed: next, closed_until: '' }) : prev);
                                setShowCustomDate(false);
                                setClosedUntilPreset(null);
                                try {
                                  const res = await fetch(`${API_BASE}/stockist/profile`, {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json', 'X-User-Id': currentUser.id },
                                    body: JSON.stringify({ manual_closed: next, closed_until: '' })
                                  });
                                  if (!res.ok) throw new Error('save-failed');
                                  const data = await res.json();
                                  if (data.stockist) setStockistProfile(data.stockist);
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
                        
                        {stockistProfile.manual_closed && (
                          <div className="input-group" style={{ margin: 0 }}>
                            <label className="input-label">{t('Closed until (Optional)', 'तक बंद (वैकल्पिक)', 'পর্যন্ত বন্ধ (ঐচ্ছিক)')}</label>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.5rem' }}>
                              <button
                                className={`btn ${closedUntilPreset === 'next' ? 'btn-accent' : 'btn-outline'}`}
                                onClick={() => { setClosedUntilDraft(''); setClosedUntilPreset('next'); setShowCustomDate(false); }}
                                style={{ textAlign: 'left', padding: '0.5rem' }}
                              >
                                {t('Until next opening', 'अगले खुलने तक', 'পরবর্তী খোলা পর্যন্ত')} <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>({t('Shop reopens automatically at your next opening time', 'आपकी अगली खुलने के समय दुकान अपने आप खुल जाएगी', 'আপনার পরবর্তী খোলার সময়ে দোকানটি স্বয়ংক্রিয়ভাবে খুলে যাবে')})</span>
                              </button>
                              
                              <button
                                className={`btn ${closedUntilPreset === '2h' ? 'btn-accent' : 'btn-outline'}`}
                                onClick={() => { setClosedUntilDraft(new Date(Date.now() + 2 * 3600 * 1000).toISOString()); setClosedUntilPreset('2h'); setShowCustomDate(false); }}
                                style={{ textAlign: 'left', padding: '0.5rem' }}
                              >
                                {t('2 hours', '2 घंटे', '২ ঘন্টা')}
                              </button>
                              

                              <button
                                className={`btn ${closedUntilPreset === 'tomorrow' ? 'btn-accent' : 'btn-outline'}`}
                                onClick={() => {
                                  const d = new Date();
                                  d.setDate(d.getDate() + 1);
                                  const op = stockistProfile.opening_time || '09:00';
                                  const [h, m] = op.split(':');
                                  d.setHours(parseInt(h, 10), parseInt(m, 10), 0, 0);
                                  setClosedUntilDraft(d.toISOString());
                                  setClosedUntilPreset('tomorrow');
                                  setShowCustomDate(false);
                                }}
                                style={{ textAlign: 'left', padding: '0.5rem' }}
                              >
                                {t('Tomorrow morning', 'कल सुबह', 'আগামীকাল সকালে')}
                              </button>

                              <button
                                className={`btn ${closedUntilPreset === 'custom' ? 'btn-accent' : 'btn-outline'}`}
                                onClick={() => { setShowCustomDate(true); setClosedUntilPreset('custom'); }}
                                style={{ textAlign: 'left', padding: '0.5rem' }}
                              >
                                {t('Specific date', 'विशिष्ट तिथि', 'নির্দিষ্ট তারিখ')} <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>({t('e.g. back from vacation', 'जैसे छुट्टी से वापसी', 'যেমন ছুটি থেকে ফেরা')})</span>
                              </button>

                              {showCustomDate && (
                                <input
                                  type="date"
                                  className="text-input"
                                  min={(() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0,10); })()}
                                  max={(() => { const d = new Date(); d.setDate(d.getDate() + 90); return d.toISOString().slice(0,10); })()}
                                  onChange={e => {
                                    if (!e.target.value) return;
                                    const [y, mo, dd] = e.target.value.split('-').map(Number);
                                    const op = stockistProfile.opening_time || '09:00';
                                    const [h, m] = op.split(':').map(Number);
                                    const d = new Date(y, mo - 1, dd, h, m, 0, 0);
                                    setClosedUntilDraft(d.toISOString());
                                    setClosedUntilPreset('custom');
                                  }}
                                  style={{ marginTop: '0.25rem' }}
                                />
                              )}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-surface-elevated)', padding: '0.75rem', borderRadius: '4px', color: 'var(--text-main)' }}>
                              <div style={{ fontSize: '0.85rem' }}>
                                <strong>{t('Selected:', 'चयनित:', 'নির্বাচিত:')} </strong>
                                {(closedUntilDraft !== null ? closedUntilDraft : stockistProfile.closed_until) ? new Date(closedUntilDraft !== null ? closedUntilDraft : stockistProfile.closed_until).toLocaleString() : t('Reopens at next opening time', 'अगले खुलने के समय खुलेगा', 'পরবর্তী খোলার সময়ে পুনরায় খুলবে')}
                                {closedUntilDraft !== null && <span style={{ color: 'var(--warning-text)', marginLeft: '0.5rem', fontSize: '0.75rem' }}>{t('(Unsaved)', '(सहेजा नहीं गया)', '(সংরক্ষিত নয়)')}</span>}
                              </div>
                              {closedUntilDraft !== null && (
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  <button className="btn btn-secondary" onClick={() => { setClosedUntilDraft(null); setShowCustomDate(false); setClosedUntilPreset(null); }} style={{ padding: '0.4rem 0.8rem' }}>{t('Cancel', 'रद्द करें', 'বাতিল করুন')}</button>
                                  <button className="btn btn-accent" onClick={() => {
                                    setSettingsDraft(prev => ({ ...(prev || stockistProfile), closed_until: closedUntilDraft ?? (prev?.closed_until || '') }));
                                    setClosedUntilDraft(null);
                                    setShowCustomDate(false);
                                    setClosedUntilPreset(null);
                                  }} style={{ padding: '0.4rem 0.8rem' }}>{t('OK', 'ठीक है', 'ঠিক আছে')}</button>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Operational Settings */}
                      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-main)' }}>{t('Operational Settings', 'परिचालन सेटिंग', 'পরিচালন সেটিংস')}</h4>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                          <div className="input-group" style={{ margin: 0 }}>
                            <label className="input-label">{t('Opening Time', 'खुलने का समय', 'খোলার সময়')}</label>
                            <TimePicker value={(settingsDraft || stockistProfile).opening_time || '09:00'} onChange={(v) => setSettingsDraft(prev => ({ ...(prev || stockistProfile), opening_time: v }))} />
                          </div>
                          <div className="input-group" style={{ margin: 0 }}>
                            <label className="input-label">{t('Closing Time', 'बंद होने का समय', 'বন্ধের সময়')}</label>
                            <TimePicker value={(settingsDraft || stockistProfile).closing_time || '17:00'} onChange={(v) => setSettingsDraft(prev => ({ ...(prev || stockistProfile), closing_time: v }))} />
                          </div>
                        </div>

                        <div className="input-group" style={{ margin: 0 }}>
                          <label className="input-label">{t('Preparation Time (minutes)', 'तैयारी का समय (मिनट)', 'প্রস্তুতির সময় (মিনিট)')}</label>
                          <NumberStepper value={(settingsDraft || stockistProfile).prep_eta_minutes ?? 15} onChange={v => setSettingsDraft(prev => ({ ...(prev || stockistProfile), prep_eta_minutes: parseInt(v, 10) }))} min={5} max={120} step={5} decimals={0} />
                        </div>

                        <div className="input-group" style={{ margin: 0 }}>
                          <label className="input-label">{t('Delivery Radius (km)', 'डिलीवरी का दायरा (किमी)', 'ডেলিভারি ব্যাসার্ধ (কিমি)')}</label>
                          <NumberStepper value={(settingsDraft || stockistProfile).delivery_radius_km ?? 5.0} onChange={v => setSettingsDraft(prev => ({ ...(prev || stockistProfile), delivery_radius_km: parseFloat(v) }))} min={0.5} max={stockistProfile.max_delivery_radius_km || 5.0} step={0.5} decimals={1} suffix="km" />
                          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>{t('Maximum allowed', 'अधिकतम अनुमत', 'সর্বাধিক অনুমোদিত')}: {stockistProfile.max_delivery_radius_km || 5.0} {t('km', 'किमी', 'কিমি')}</p>
                        </div>
                      </div>

                      {/* Payout Details */}
                      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-main)' }}>{t('Payout Details', 'भुगतान विवरण', 'পেআউট বিবরণ')}</h4>
                        
                        <div className="input-group" style={{ margin: 0 }}>
                          <label className="input-label">{t('UPI ID (Primary)', 'UPI आईडी (प्राथमिक)', 'UPI আইডি (প্রাথমিক)')}</label>
                          <input 
                            id="settings-field-payout_upi_id"
                            type="text" 
                            // i18n-ignore: Sample UPI ID format placeholder
                            placeholder="name@bank" 
                            maxLength={50} 
                            className={`text-input ${settingsErrors.payout_upi_id ? 'input-error' : ''}`} 
                            value={(settingsDraft || stockistProfile).payout_upi_id || ''} 
                            onChange={e => {
                              const val = e.target.value.toLowerCase().replace(/[^a-z0-9.\-_@]/g, '');
                              setSettingsDraft(prev => ({ ...(prev || stockistProfile), payout_upi_id: val }));
                              if (settingsErrors.payout_upi_id) setSettingsErrors(prev => ({ ...prev, payout_upi_id: null }));
                            }} 
                          />
                          {settingsErrors.payout_upi_id && (
                            <p className="field-error-text" style={{ color: 'var(--danger-text)', fontSize: '0.7rem', margin: '0.2rem 0 0 0' }}>{settingsErrors.payout_upi_id}</p>
                          )}
                        </div>

                        <div style={{ borderTop: '1px dashed var(--border-color)', margin: '0.5rem 0' }}></div>

                        <div className="input-group" style={{ margin: 0 }}>
                          <label className="input-label">{t('Bank Account Number (Fallback)', 'बैंक खाता संख्या (वैकल्पिक)', 'ব্যাংক অ্যাকাউন্ট নম্বর (বিকল্প)')}</label>
                          <input 
                            id="settings-field-payout_bank_account"
                            type="text" 
                            className={`text-input ${settingsErrors.payout_bank_account ? 'input-error' : ''}`} 
                            maxLength={18} 
                            inputMode="numeric" 
                            value={(settingsDraft || stockistProfile).payout_bank_account || ''} 
                            onChange={e => {
                              const val = e.target.value.replace(/\D/g, '').slice(0, 18);
                              setSettingsDraft(prev => ({ ...(prev || stockistProfile), payout_bank_account: val }));
                              if (settingsErrors.payout_bank_account) setSettingsErrors(prev => ({ ...prev, payout_bank_account: null }));
                            }} 
                          />
                          {settingsErrors.payout_bank_account && (
                            <p className="field-error-text" style={{ color: 'var(--danger-text)', fontSize: '0.7rem', margin: '0.2rem 0 0 0' }}>{settingsErrors.payout_bank_account}</p>
                          )}
                        </div>
                        <div className="input-group" style={{ margin: 0 }}>
                          <label className="input-label">{t('IFSC Code', 'IFSC कोड', 'IFSC কোড')}</label>
                          <input 
                            id="settings-field-payout_ifsc"
                            type="text" 
                            // i18n-ignore: Sample IFSC code format placeholder
                            placeholder="ABCD0123456" 
                            maxLength={11} 
                            className={`text-input ${settingsErrors.payout_ifsc ? 'input-error' : ''}`} 
                            value={(settingsDraft || stockistProfile).payout_ifsc || ''} 
                            onChange={e => {
                              const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
                              setSettingsDraft(prev => ({ ...(prev || stockistProfile), payout_ifsc: val }));
                              if (settingsErrors.payout_ifsc) setSettingsErrors(prev => ({ ...prev, payout_ifsc: null }));
                            }} 
                          />
                          {settingsErrors.payout_ifsc && (
                            <p className="field-error-text" style={{ color: 'var(--danger-text)', fontSize: '0.7rem', margin: '0.2rem 0 0 0' }}>{settingsErrors.payout_ifsc}</p>
                          )}
                        </div>
                        <div className="input-group" style={{ margin: 0 }}>
                          <label className="input-label">{t('Account Holder Name', 'खाताधारक का नाम', 'অ্যাকাউন্ট হোল্ডারের নাম')}</label>
                          <input 
                            id="settings-field-payout_account_name"
                            type="text" 
                            className="text-input" 
                            value={(settingsDraft || stockistProfile).payout_account_name || ''} 
                            onChange={e => {
                              const val = e.target.value;
                              setSettingsDraft(prev => ({ ...(prev || stockistProfile), payout_account_name: val }));
                            }} 
                          />
                        </div>
                      </div>

                      {/* Read-Only Information */}
                      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', opacity: 0.8 }}>
                        <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-main)' }}>{t('Account Information', 'खाता जानकारी', 'অ্যাকাউন্ট তথ্য')}</h4>
                        
                        <div style={{ fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <div><span style={{color: 'var(--text-muted)'}}>{t('Region','क्षेत्र','অঞ্চল')}: </span><strong>{regions.find(r => r.id === stockistProfile.region_id)?.name || stockistProfile.region_id}</strong></div>
                          <div><span style={{color: 'var(--text-muted)'}}>{t('Wholesaler','थोक विक्रेता','পাইকারি বিক্রেতা')}: </span><strong>{(stockistAvailableVendors.length > 0 ? stockistAvailableVendors : stockistApprovedVendors).find(v => v.id === stockistProfile.vendor_id)?.name || stockistProfile.vendor_id}</strong></div>
                          <div><span style={{color: 'var(--text-muted)'}}>{t('Current Commission Rate','वर्तमान कमीशन दर','বর্তমান কমিশন হার')}: </span><strong>{stockistProfile.commission_rate != null ? `${stockistProfile.commission_rate}%` : '-'}</strong></div>
                          <div><span style={{color: 'var(--text-muted)'}}>{t('Minimum Order','न्यूनतम ऑर्डर','সর্বনিম্ন অর্ডার')}: </span><strong>₹{stockistProfile.min_order_value}</strong></div>
                          <p style={{ fontSize: '0.65rem', color: 'var(--accent)', marginTop: '0.2rem', marginBottom: 0 }}>
                            {t('Contact Beniffy support to change any of these details.', 'इन विवरणों को बदलने के लिए Beniffy सहायता से संपर्क करें।', 'এই বিবরণগুলি পরিবর্তন করতে Beniffy সহায়তার সাথে যোগাযোগ করুন।')}
                          </p>
                        </div>
                      </div>

                      {/* Consolidated App Preferences */}
                      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-main)' }}>{t('App Preferences', 'ऐप प्राथमिकताएं', 'অ্যাপ পছন্দসমূহ')}</h4>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Order Alerts (Push)', 'ऑर्डर अलर्ट (पुश)', 'অর্ডার সতর্কতা (পুশ)')}</span>
                          <button type="button" className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.7rem' }} onClick={enablePushAlerts}>
                            {t('Enable','सक्षम करें','সক্ষম করুন')}
                          </button>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Language','भाषा','ভাষা')}</span>
                          <select className="text-input" style={{ fontSize: '0.75rem', padding: '0.2rem 0.4rem', width: 'auto' }} value={lang} onChange={e => setLang(e.target.value)}>
                            {/* i18n-ignore: Native language name in language switcher */}
                            <option value="en">English</option>
                            <option value="hi">हिंदी</option>
                            <option value="bn">বাংলা</option>
                          </select>
                        </div>

                        {/* Appearance Settings */}
                        <div style={{ marginTop: '0.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                          <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>{t('Appearance', 'दिखावट', 'চেহারা')}</h4>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Theme', 'थीम', 'থিম')}</span>
                                                  <div style={{ display: 'flex', gap: '0' }}>
                        <button
                          type="button"
                          aria-pressed={themes.stockist === 'system' || !themes.stockist}
                          onClick={(e) => themes.stockist !== 'system' && togglePhoneTheme('stockist', 'system', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            background: themes.stockist === 'system' || !themes.stockist ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.stockist === 'system' || !themes.stockist ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '8px 0 0 8px',
                            cursor: 'pointer'
                          }}
                        >
                          {t('System', 'सिस्टम', 'সিস্টেম')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={themes.stockist === 'light'}
                          onClick={(e) => themes.stockist !== 'light' && togglePhoneTheme('stockist', 'light', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            borderLeft: 'none',
                            background: themes.stockist === 'light' ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.stockist === 'light' ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '0',
                            cursor: 'pointer'
                          }}
                        >
                          {t('Light', 'रोशनी', 'হালকা')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={themes.stockist === 'dark'}
                          onClick={(e) => themes.stockist !== 'dark' && togglePhoneTheme('stockist', 'dark', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            borderLeft: 'none',
                            background: themes.stockist === 'dark' ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.stockist === 'dark' ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '0 8px 8px 0',
                            cursor: 'pointer'
                          }}
                        >
                          {t('Dark', 'अंधेरा', 'অন্ধকার')}
                        </button>
                      </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Phone Number','फ़ोन नंबर','ফোন নম্বর')}</span>
                          <button type="button" className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.7rem' }} onClick={() => { setSelfServiceNewPhone(''); setSelfServiceOtp(''); setSelfServiceNewOtp(''); setSelfServiceOtpSent(false); setShowSelfServicePhoneModal(true); }}>
                            {t('Change','बदलें','পরিবর্তন')}
                          </button>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Personal Details', 'व्यक्तिगत विवरण', 'ব্যক্তিগত বিবরণ')}</span>
                          <button type="button" className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.7rem' }} onClick={() => setShowPersonalDetails(true)}>
                            {t('View', 'देखें', 'দেখুন')}
                          </button>
                        </div>

                        {showPersonalDetails && (
                          <ModalLayer>
                            <div data-theme={resolve(themes.stockist)} style={{ color: 'var(--text-main)' }}>
                              <div className="modal-overlay" onClick={() => setShowPersonalDetails(false)}>
                                <div className="modal-content" style={{ maxWidth: '360px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }} onClick={e => e.stopPropagation()}>
                              <h4 style={{ margin: 0, color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>{t('Personal Details', 'व्यक्तिगत विवरण', 'ব্যক্তিগত বিবরণ')}</h4>
                              <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <div><span style={{color:'var(--text-muted)'}}>{t('Name','नाम','নাম')}: </span><strong>{stockistProfile.personal_name || stockistProfile.name}</strong></div>
                                <div><span style={{color:'var(--text-muted)'}}>{t('Phone','फ़ोन','ফোন')}: </span><strong>{stockistProfile.phone || currentUser.phone}</strong></div>
                                <div><span style={{color:'var(--text-muted)'}}>{t('Region','क्षेत्र','অঞ্চল')}: </span><strong>{regions.find(r => r.id === stockistProfile.region_id)?.name || stockistProfile.region_id}</strong></div>
                                <div><span style={{color:'var(--text-muted)'}}>{t('ID Type','आईडी प्रकार','আইডি ধরন')}: </span><strong>{stockistProfile.id_type}</strong></div>
                                <div><span style={{color:'var(--text-muted)'}}>{t('ID Number','आईडी नंबर','আইডি নম্বর')}: </span><strong>{stockistProfile.id_number}</strong></div>
                                <div><span style={{color:'var(--text-muted)'}}>{t('Shop Name','दुकान का नाम','দোকানের নাম')}: </span><strong>{stockistProfile.shop_name || stockistProfile.name}</strong></div>
                                <div><span style={{color:'var(--text-muted)'}}>{t('Address','पता','ঠিকানা')}: </span><strong>{stockistProfile.shop_address}</strong></div>
                              </div>
                              <p style={{ fontSize: '0.7rem', color: 'var(--accent)', marginTop: '0.75rem' }}>
                                {t(
                                  'These details cannot be edited here. If you want to change any detail, please contact Beniffy support.',
                                  'इन विवरणों को यहां संपादित नहीं किया जा सकता। किसी भी विवरण को बदलने के लिए, कृपया Beniffy सहायता से संपर्क करें।',
                                  'এই বিবরণগুলি এখানে সম্পাদনা করা যাবে না। কোনো বিবরণ পরিবর্তন করতে চাইলে, অনুগ্রহ করে Beniffy সহায়তার সাথে যোগাযোগ করুন।'
                                )}
                              </p>
                              <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => setShowPersonalDetails(false)}>{t('Close','बंद करें','বন্ধ করুন')}</button>
                            </div>
                          </div>
                          </div>
                          </ModalLayer>
                        )}

                        {devToolsEnabled && showDevSettings && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', borderTop: '1px dashed var(--border-color)', paddingTop: '0.5rem' }}>
                            <div>
                              {/* i18n-ignore: Dev-only network signal toggle */}
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Test Network Signal</span>
                            </div>
                            <button type="button" onClick={toggleOfflineMode} className={`shop-toggle ${offlineMode ? 'is-closed' : 'is-open'}`}>
                              <span className="shop-toggle-label">{offlineMode ? 'OFF' : 'ON'}</span>
                              <span className="shop-toggle-knob"></span>
                            </button>
                          </div>
                        )}
                      </div>

                      <button 
                        className="btn btn-accent" 
                        disabled={savingSettings}
                        style={{ width: '100%', minHeight: '40px', marginTop: '0.5rem' }}
                        onClick={() => handleSaveSettings()}
                      >
                        {savingSettings ? t('Saving...', 'सहेजा जा रहा है...', 'সংরক্ষণ করা হচ্ছে...') : t('Save Settings', 'सेटिंग्स सहेजें', 'সেটিংস সংরক্ষণ করুন')}
                      </button>

                      <button className="btn btn-danger" style={{ width: '100%', marginTop: '0.5rem', fontSize: '0.8rem', minHeight: '36px', height: '36px' }} onClick={handleLogout}>{t('Log Out', 'लॉग आउट', 'লগ আউট')}</button>
                    </div>
                  )}
    </>
  );
}
