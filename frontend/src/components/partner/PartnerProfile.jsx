import React from 'react';
import { PhoneInput } from '../../components/PhoneInput';
import { useApp } from '../../context/AppContext';

export default function PartnerProfile() {
  const {
    confirmPhoneChangeCheck, handleChangePartnerPassword, handleSavePartnerProfile, initialContactPhone, pProfAddress, pProfConfirmNewPass, pProfContactEmail, pProfContactPhone, pProfCounts, pProfCurrentPass, pProfDisplayName, pProfNewPass, pProfPayoutAccountName, pProfPayoutBankAccount, pProfPayoutBankIfsc, pProfPayoutUpiId, partnerAppTab, partnerData, setConfirmPhoneChangeCheck, setPProfAddress, setPProfConfirmNewPass, setPProfContactEmail, setPProfContactPhone, setPProfCurrentPass, setPProfDisplayName, setPProfNewPass, setPProfPayoutAccountName, setPProfPayoutBankAccount, setPProfPayoutBankIfsc, setPProfPayoutUpiId, setShowChangePasswordForm, showChangePasswordForm, t, themes, togglePhoneTheme
  } = useApp();
  return (
    <>
              {partnerAppTab === 'profile' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '6rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{t('Partner Profile', 'साझेदार प्रोफ़ाइल', 'পার্টনার প্রোফাইল')}</h4>

                  <div style={{ background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.75rem' }}>
                    <div><strong>{t('Legal Name', 'कानूनी नाम', 'আইনি নাম')}:</strong> {partnerData?.legal_name || '-'}</div>
                    <div><strong>{t('GST Number', 'जीएसटी नंबर', 'জিএসটি নম্বর')}:</strong> {partnerData?.gst_number || 'N/A'}</div>
                    <div><strong>{t('Services Offered', 'पेश की जाने वाली सेवाएं', 'প্রদত্ত সেবা সমূহ')}:</strong> {(partnerData?.service_types || []).join(', ')}</div>
                  </div>

                  {!partnerData && (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '1rem' }}>
                      {t("No additional profile details saved yet.", "अभी तक कोई अतिरिक्त प्रोफ़ाइल विवरण सहेजा नहीं गया है।", "কোনো অতিরিক্ত প্রোফাইল বিবরণ এখনো সংরক্ষিত হয়নি।")}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div className="input-group">
                      <label className="input-label">{t('Display Name', 'प्रदर्शन नाम', 'প্রদর্শিত নাম')}</label>
                      <input type="text" className="text-input" value={pProfDisplayName} onChange={e => setPProfDisplayName(e.target.value)} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">{t('Contact Phone', 'संपर्क फोन', 'যোগাযোগ ফোন')}</label>
                      <PhoneInput className="text-input" value={pProfContactPhone} onChange={e => setPProfContactPhone(e.target.value)} />
                      {pProfContactPhone !== initialContactPhone && (
                        <div style={{ marginTop: '0.35rem', fontSize: '0.7rem' }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <input type="checkbox" checked={confirmPhoneChangeCheck} onChange={e => setConfirmPhoneChangeCheck(e.target.checked)} />
                            {t('Yes, I want to change my login phone number', 'हां, मैं अपना लॉगिन फोन नंबर बदलना चाहता हूं', 'হ্যাঁ, আমি আমার লগইন ফোন নম্বর পরিবর্তন করতে চাই')}
                          </label>
                        </div>
                      )}
                    </div>
                    <div className="input-group">
                      <label className="input-label">{t('Contact Email', 'संपर्क ईमेल', 'যোগাযোগের ইমেল')}</label>
                      <input type="email" className="text-input" value={pProfContactEmail} onChange={e => setPProfContactEmail(e.target.value)} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">{t('Operating Address', 'कार्य पता', 'কাজের ঠিকানা')}</label>
                      <input type="text" className="text-input" value={pProfAddress} onChange={e => setPProfAddress(e.target.value)} />
                    </div>

                    <h5 style={{ margin: '1rem 0 0.5rem 0', fontSize: '0.85rem' }}>{t('Payout Details', 'पेआउट विवरण', 'পেআউট বিবরণ')}</h5>
                    <div className="input-group">
                      <label className="input-label">{t('UPI ID', 'यूपीआई आईडी', 'ইউপিআই আইডি')}</label>
                      {/* i18n-ignore: Sample UPI ID format placeholder */}
                      <input type="text" className="text-input" placeholder="name@bank" maxLength={50} value={pProfPayoutUpiId} onChange={e => setPProfPayoutUpiId(e.target.value.toLowerCase().replace(/[^a-z0-9.\-_@]/g, ''))} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">{t('Bank Account Number', 'बैंक खाता संख्या', 'ব্যাংক অ্যাকাউন্ট নম্বর')}</label>
                      <input type="text" className="text-input" value={pProfPayoutBankAccount} onChange={e => setPProfPayoutBankAccount(e.target.value.replace(/\D/g, '').slice(0, 18))} maxLength={18} inputMode="numeric" />
                    </div>
                    <div className="input-group">
                      <label className="input-label">{t('IFSC Code', 'आईएफएससी कोड', 'আইএফএসসি কোড')}</label>
                      <input type="text" className="text-input" maxLength={11} value={pProfPayoutBankIfsc} onChange={e => setPProfPayoutBankIfsc(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11))} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">{t('Account Holder Name', 'खाता धारक का नाम', 'অ্যাকাউন্ট হোল্ডারের নাম')}</label>
                      <input type="text" className="text-input" value={pProfPayoutAccountName} onChange={e => setPProfPayoutAccountName(e.target.value)} />
                    </div>

                    <button className="btn btn-primary" onClick={handleSavePartnerProfile}>
                      {t('Save Profile Changes', 'प्रोफ़ाइल बदलाव सहेजें', 'প্রোফাইল পরিবর্তন সংরক্ষণ করুন')}
                    </button>
                  </div>

                  {/* Counts Panel */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '6px', border: '1px dashed var(--border-color)', textAlign: 'center' }}>
                    <div>
                      <div style={{ fontSize: '1rem', fontWeight: 'bold' }}>{pProfCounts?.bound_customers || 0}</div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t('Bound Customers', 'जुड़े ग्राहक', 'যুক্ত গ্রাহক')}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '1rem', fontWeight: 'bold' }}>{pProfCounts?.redemptions_all_time || 0}</div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t('All-Time Redemptions', 'कुल रिडेम्पशन', 'মোট রিডেম্পশন')}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--warning-text)' }}>{pProfCounts?.disputes_open || 0}</div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t('Open Disputes', 'खुले विवाद', 'খোলা বিরোধ')}</div>
                    </div>
                  </div>

                  {/* Change Password Section */}
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                    {!showChangePasswordForm ? (
                      <button className="btn btn-secondary" style={{ fontSize: '0.75rem' }} onClick={() => setShowChangePasswordForm(true)}>
                        {t('Change Password', 'पासवर्ड बदलें', 'পাসওয়ার্ড পরিবর্তন করুন')}
                      </button>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '6px' }}>
                        <h5 style={{ margin: 0 }}>{t('Change Password', 'पासवर्ड बदलें', 'পাসওয়ার্ড পরিবর্তন করুন')}</h5>
                        <div className="input-group">
                          <label className="input-label">{t('Current Password', 'मौजूदा पासवर्ड', 'বর্তমান পাসওয়ার্ড')}</label>
                          <input type="password" className="text-input" value={pProfCurrentPass} onChange={e => setPProfCurrentPass(e.target.value)} />
                        </div>
                        <div className="input-group">
                          <label className="input-label">{t('New Password', 'नया पासवर्ड', 'নতুন পাসওয়ার্ড')}</label>
                          <input type="password" className="text-input" value={pProfNewPass} onChange={e => setPProfNewPass(e.target.value)} />
                        </div>
                        <div className="input-group">
                          <label className="input-label">{t('Confirm New Password', 'नए पासवर्ड की पुष्टि करें', 'নতুন পাসওয়ার্ড নিশ্চিত করুন')}</label>
                          <input type="password" className="text-input" value={pProfConfirmNewPass} onChange={e => setPProfConfirmNewPass(e.target.value)} />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleChangePartnerPassword}>{t('Set Password', 'पासवर्ड सेट करें', 'পাসওয়ার্ড সেট করুন')}</button>
                          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowChangePasswordForm(false)}>{t('Cancel', 'रद्द करें', 'বাতিল করুন')}</button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Appearance Settings */}
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '1rem' }}>
                    <h5 style={{ margin: 0, marginBottom: '0.75rem', color: 'var(--text-main)' }}>{t('Appearance', 'दिखावट', 'চেহারা')}</h5>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Theme', 'थीम', 'থিম')}</span>
                                            <div style={{ display: 'flex', gap: '0' }}>
                        <button
                          type="button"
                          aria-pressed={themes.partner === 'system' || !themes.partner}
                          onClick={(e) => themes.partner !== 'system' && togglePhoneTheme('partner', 'system', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            background: themes.partner === 'system' || !themes.partner ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.partner === 'system' || !themes.partner ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '8px 0 0 8px',
                            cursor: 'pointer'
                          }}
                        >
                          {t('System', 'सिस्टम', 'সিস্টেম')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={themes.partner === 'light'}
                          onClick={(e) => themes.partner !== 'light' && togglePhoneTheme('partner', 'light', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            borderLeft: 'none',
                            background: themes.partner === 'light' ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.partner === 'light' ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '0',
                            cursor: 'pointer'
                          }}
                        >
                          {t('Light', 'रोशनी', 'হালকা')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={themes.partner === 'dark'}
                          onClick={(e) => themes.partner !== 'dark' && togglePhoneTheme('partner', 'dark', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            borderLeft: 'none',
                            background: themes.partner === 'dark' ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.partner === 'dark' ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '0 8px 8px 0',
                            cursor: 'pointer'
                          }}
                        >
                          {t('Dark', 'अंधेरा', 'অন্ধকার')}
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              )}
    </>
  );
}
