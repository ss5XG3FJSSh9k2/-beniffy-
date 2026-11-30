import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { OtpInput } from '../../../components/OtpInput';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { PhoneInput } from '../../../components/PhoneInput';
import { useApp } from '../../../context/AppContext';

export default function ChangePhoneModal() {
  const {
    changePhoneCurrentOtp, changePhoneMethod, changePhoneNewNumber, changePhoneNewOtp, changePhoneStep, closeCustomerModals, demoOtpMode, handleSendCurrentPhoneOtp, handleSendNewPhoneOtp, handleVerifyCurrentPhoneOtp, handleVerifyNewPhoneOtp, selectedCustomerDetail, setChangePhoneCurrentOtp, setChangePhoneMethod, setChangePhoneNewNumber, setChangePhoneNewOtp, setChangePhoneStep, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <h3>{t('Change Customer Phone', 'ग्राहक फ़ोन बदलें', 'গ্রাহকের ফোন পরিবর্তন করুন')}</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('Current Phone:', 'वर्तमान फ़ोन:', 'বর্তমান ফোন:')} {selectedCustomerDetail.phone}</p>
            
            {changePhoneStep === 'current' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', margin: '1rem 0' }}>
                <div className="input-group">
                  <label className="input-label">{t('Verification Method', 'सत्यापन विधि', 'যাচাই পদ্ধতি')}</label>
                  <select className="text-input" value={changePhoneMethod} onChange={e => setChangePhoneMethod(e.target.value)}>
                    <option value="phone">{t('SMS to Phone', 'फ़ोन पर एसएमएस', 'ফোনে এসএমএস')}</option>
                    <option value="email">{t('Email', 'ईमेल', 'ইমেইল')}</option>
                  </select>
                </div>
                <button className="btn btn-secondary" onClick={handleSendCurrentPhoneOtp} style={{ alignSelf: 'flex-start' }}>{t('Send OTP', 'ओटीपी भेजें', 'ওটিপি পাঠান')}</button>
                
                <div className="input-group" style={{ marginTop: '0.5rem' }}>
                  <label className="input-label">{demoOtpMode ? t('OTP (Demo: 123456)', 'ओटीपी (डेमो: 123456)', 'ওটিপি (ডেমো: 123456)') : t('OTP', 'ओटीपी', 'ওটিপি')}</label>
                  <OtpInput length={6} className="text-input otp-input" placeholder={t('Enter 6-digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')} value={changePhoneCurrentOtp} onChange={e => setChangePhoneCurrentOtp(e.target.value)} />
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button className="btn btn-secondary" onClick={closeCustomerModals}>{t('Cancel', 'रद्द करें', 'বাতিল করুন')}</button>
                  <button className="btn btn-accent" onClick={handleVerifyCurrentPhoneOtp}>{t('Verify', 'सत्यापित करें', 'যাচাই করুন')}</button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', margin: '1rem 0' }}>
                <div className="input-group">
                  <label className="input-label">{t('New Phone Number', 'नया फ़ोन नंबर', 'নতুন ফোন নম্বর')}</label>
                  <PhoneInput className="text-input" placeholder="9830099999" value={changePhoneNewNumber} onChange={e => setChangePhoneNewNumber(e.target.value)} />
                </div>
                <button className="btn btn-secondary" onClick={handleSendNewPhoneOtp} style={{ alignSelf: 'flex-start' }}>{t('Send OTP', 'ओटीपी भेजें', 'ওটিপি পাঠান')}</button>
                
                <div className="input-group" style={{ marginTop: '0.5rem' }}>
                  <label className="input-label">{demoOtpMode ? t('New Phone OTP (Demo: 123456)', 'नए फ़ोन का ओटीपी (डेमो: 123456)', 'নতুন ফোনের ওটিপি (ডেমো: 123456)') : t('New Phone OTP', 'नए फ़ोन का ओटीपी', 'নতুন ফোনের ওটিপি')}</label>
                  <OtpInput length={6} className="text-input otp-input" placeholder={t('Enter 6-digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')} value={changePhoneNewOtp} onChange={e => setChangePhoneNewOtp(e.target.value)} />
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button className="btn btn-secondary" onClick={() => setChangePhoneStep('current')}>{t('Back', 'पीछे', 'পিছনে')}</button>
                  <button className="btn btn-accent" onClick={handleVerifyNewPhoneOtp}>{t('Verify & Change Phone', 'सत्यापित करें और फ़ोन बदलें', 'যাচাই করুন এবং ফোন পরিবর্তন করুন')}</button>
                </div>
              </div>
            )}
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
