import React from 'react';
import { API_BASE } from '../../../lib/api';
import { ModalLayer } from '../../../components/ModalLayer';
import { OtpInput } from '../../../components/OtpInput';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { PhoneInput } from '../../../components/PhoneInput';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function SelfServicePhoneModal() {
  const {
    currentUser, demoOtpMode, selfServiceLoading, selfServiceNewOtp, selfServiceNewPhone, selfServiceOtp, selfServiceOtpSent, setSelfServiceLoading, setSelfServiceNewOtp, setSelfServiceNewPhone, setSelfServiceOtp, setSelfServiceOtpSent, setShowSelfServicePhoneModal, showToast, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{t('Change Phone Number', 'फ़ोन नंबर बदलें', 'ফোন নম্বর পরিবর্তন করুন')}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowSelfServicePhoneModal(false)}><X size={14} /></button>
            </div>

            {!selfServiceOtpSent ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="input-group">
                  <label className="input-label">{t('Current Phone', 'मौजूदा फ़ोन', 'বর্তমান ফোন')}</label>
                  <input type="text" className="text-input" disabled readOnly value={currentUser?.phone || ''} style={{ opacity: 0.7 }} />
                </div>
                <div className="input-group">
                  <label className="input-label">{t('New 10-Digit Phone Number', 'नया 10 अंकों का फ़ोन नंबर', 'নতুন ১০ সংখ্যার ফোন নম্বর')}</label>
                  <PhoneInput
                    className="text-input" placeholder={t('Enter new phone number', 'नया फ़ोन नंबर दर्ज करें', 'নতুন ফোন নম্বর লিখুন')} value={selfServiceNewPhone} onChange={e => setSelfServiceNewPhone(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <button className="btn btn-secondary" onClick={() => setShowSelfServicePhoneModal(false)}>{t('Cancel', 'रद्द करें', 'বাতিল করুন')}</button>
                  <button
                    className="btn btn-primary"
                    disabled={selfServiceLoading || !selfServiceNewPhone}
                    onClick={async () => {
                      if (!selfServiceNewPhone || selfServiceNewPhone.length !== 10 || !/^[6-9]\d{9}$/.test(selfServiceNewPhone)) {
                        showToast(t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন'), 'error');
                        return;
                      }
                      setSelfServiceLoading(true);
                      try {
                        const res = await fetch(`${API_BASE}/customer/phone-change/request`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ user_id: currentUser.id, new_phone: selfServiceNewPhone })
                        });
                        const data = await res.json().catch(() => ({}));
                        if (res.ok) {
                          setSelfServiceOtpSent(true);
                          showToast(
                            demoOtpMode
                              ? t('OTP sent to new phone number (Mock OTP: 123456)', 'नए फ़ोन नंबर पर OTP भेजा गया (डेमो OTP: 123456)', 'নতুন ফোন নম্বরে OTP পাঠানো হয়েছে (ডেমো OTP: 123456)')
                              : t('OTP sent to both phone numbers', 'दोनों फ़ोन नंबरों पर OTP भेजा गया', 'দুটি ফোন নম্বরেই OTP পাঠানো হয়েছে'),
                            'info'
                          );
                        } else {
                          showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
                        }
                      } catch (err) {
                        showToast(t('Network error sending OTP', 'OTP भेजने में नेटवर्क त्रुटि', 'OTP পাঠাতে নেটওয়ার্ক সমস্যা'), 'error');
                      } finally {
                        setSelfServiceLoading(false);
                      }
                    }}
                  >
                    {t('Send Verification Code', 'सत्यापन कोड भेजें', 'যাচাইকরণ কোড পাঠান')}
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ background: 'var(--primary-glow)', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.8rem', textAlign: 'center', color: 'var(--text-main)' }}>
                  {t('OTP sent to', 'OTP भेजा गया', 'OTP পাঠানো হয়েছে')} <strong>{currentUser?.phone}</strong> {t('and', 'और', 'এবং')} <strong>{selfServiceNewPhone}</strong>
                  {demoOtpMode && <span> · {t('Demo code', 'डेमो कोड', 'ডেমো কোড')}: <strong>123456</strong></span>}
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Verification Code (Current Phone OTP)', 'सत्यापन कोड (मौजूदा फ़ोन OTP)', 'যাচাইকরণ কোড (বর্তমান ফোনের OTP)')}</label>
                  <OtpInput
                    length={6}
                    className="text-input otp-input"
                    placeholder={t('Enter 6-digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')}
                    value={selfServiceOtp}
                    onChange={e => setSelfServiceOtp(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Verification Code (New Phone OTP)', 'सत्यापन कोड (नया फ़ोन OTP)', 'যাচাইকরণ কোড (নতুন ফোনের OTP)')}</label>
                  <OtpInput
                    length={6}
                    className="text-input otp-input"
                    placeholder={t('Enter 6-digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')}
                    value={selfServiceNewOtp}
                    onChange={e => setSelfServiceNewOtp(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <button className="btn btn-secondary" onClick={() => setSelfServiceOtpSent(false)}>{t('Back', 'पीछे', 'পেছনে')}</button>
                  <button
                    className="btn btn-accent"
                    disabled={selfServiceLoading || !selfServiceOtp || !selfServiceNewOtp}
                    onClick={async () => {
                      if (!selfServiceOtp || selfServiceOtp.length !== 6 || !/^\d{6}$/.test(selfServiceOtp) || !selfServiceNewOtp || selfServiceNewOtp.length !== 6 || !/^\d{6}$/.test(selfServiceNewOtp)) {
                        showToast(t('Enter a valid 6-digit OTP', 'मान्य 6-अंकीय ओटीपी दर्ज करें', 'সঠিক ৬ অঙ্কের ওটিপি লিখুন'), 'error');
                        return;
                      }
                      setSelfServiceLoading(true);
                      try {
                        const res = await fetch(`${API_BASE}/customer/phone-change/verify`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ user_id: currentUser.id, new_phone: selfServiceNewPhone, current_otp: selfServiceOtp, new_otp: selfServiceNewOtp })
                        });
                        const data = await res.json().catch(() => ({}));
                        if (res.ok) {
                          currentUser.phone = selfServiceNewPhone;
                          showToast(t('Phone number updated successfully!', 'फ़ोन नंबर सफलतापूर्वक अपडेट हो गया!', 'ফোন নম্বর সফলভাবে আপডেট হয়েছে!'), 'success');
                          setShowSelfServicePhoneModal(false);
                        } else {
                          showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
                        }
                      } catch (err) {
                        showToast(t('Network error verifying code', 'कोड सत्यापित करने में नेटवर्क त्रुटि', 'কোড যাচাই করতে নেটওয়ার্ক সমস্যা'), 'error');
                      } finally {
                        setSelfServiceLoading(false);
                      }
                    }}
                  >
                    {t('Verify & Save', 'सत्यापित करें और सहेजें', 'যাচাই করে সংরক্ষণ করুন')}
                  </button>
                </div>
              </div>
            )}
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
