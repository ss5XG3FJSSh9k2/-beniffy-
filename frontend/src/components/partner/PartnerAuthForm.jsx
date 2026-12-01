import React from 'react';
import { ArrowLeft, ArrowRight, Key } from 'lucide-react';
import { BeniffyWordmark } from '../../components/BeniffyWordmark';
import { ModalLayer } from '../../components/ModalLayer';
import { OtpInput } from '../../components/OtpInput';
import { PanelErrorBoundary } from '../../components/PanelErrorBoundary';
import { PhoneInput } from '../../components/PhoneInput';
import { SERVICE_TYPES, getServiceTypeLabel } from '../../lib/services';
import { useApp } from '../../context/AppContext';

export default function PartnerAuthForm() {
  const {
    demoOtpMode, handlePartnerEmailLogin, handlePartnerForgotPassword, handlePartnerResetPasswordLanding, handlePartnerSendOtp, handlePartnerSetupComplete, handlePartnerSubmit, handlePartnerVerifyOtp, isDevMode, lang, partnerConfirmPasswordLanding, partnerContactName, partnerEmail, partnerForgotEmail, partnerLoginEmail, partnerLoginOtp, partnerLoginPassword, partnerLoginPhone, partnerLoginTab, partnerName, partnerNewPasswordLanding, partnerOtpSent, partnerPhone, partnerRegionId, partnerResetToken, partnerServiceTypes, regions, setPartnerConfirmPasswordLanding, setPartnerContactName, setPartnerEmail, setPartnerForgotEmail, setPartnerLoginEmail, setPartnerLoginOtp, setPartnerLoginPassword, setPartnerLoginPhone, setPartnerLoginTab, setPartnerName, setPartnerNewPasswordLanding, setPartnerOtpSent, setPartnerPhone, setPartnerRegionId, setPartnerServiceTypes, setSetupConfirmPassword, setSetupEmail, setSetupPassword, setSetupStep, setShowPartnerApply, setShowPartnerForgotForm, setupConfirmPassword, setupEmail, setupPassword, setupStep, showFirstTimeSetupFlow, showPartnerApply, showPartnerForgotForm, t
  } = useApp();
    if (partnerResetToken) {
      return (
        <div style={{ padding: '1.5rem 1.25rem' }}>
          <h3>{t('Set New Password', 'नया पासवर्ड सेट करें', 'নতুন পাসওয়ার্ড সেট করুন')}</h3>
          <div className="input-group" style={{ marginTop: '1rem' }}>
            <label className="input-label">{t('New Password', 'नया पासवर्ड', 'নতুন পাসওয়ার্ড')}</label>
            <input type="password" className="text-input" value={partnerNewPasswordLanding} onChange={e => setPartnerNewPasswordLanding(e.target.value)} />
          </div>
          <div className="input-group" style={{ marginTop: '0.75rem' }}>
            <label className="input-label">{t('Confirm New Password', 'नए पासवर्ड की पुष्टि करें', 'নতুন পাসওয়ার্ড নিশ্চিত করুন')}</label>
            <input type="password" className="text-input" value={partnerConfirmPasswordLanding} onChange={e => setPartnerConfirmPasswordLanding(e.target.value)} />
          </div>
          <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={handlePartnerResetPasswordLanding}>{t('Set New Password', 'नया पासवर्ड सेट करें', 'নতুন পাসওয়ার্ড সেট করুন')}</button>
        </div>
      );
    }

    if (showPartnerApply) {
      return (
        <div style={{ padding: '1.25rem 1rem', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <button 
              type="button"
              className="btn btn-secondary" 
              style={{ fontSize: '0.75rem', padding: '0.35rem 0.6rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }} 
              onClick={() => setShowPartnerApply(false)}
            >
              <ArrowLeft size={14} /> {t('Back', 'पीछे', 'পেছনে')}
            </button>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              {t('Partner Application', 'पार्टनर आवेदन', 'পার্টনার আবেদন')}
            </span>
          </div>
          <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
            <BeniffyWordmark size={36} role="PARTNER" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginTop: '0.75rem', marginBottom: '0.35rem' }}>
              {t('Partner with Beniffy', 'Beniffy के साथ पार्टनर बनें', 'Beniffy-র সাথে পার্টনার হন')}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: 0 }}>
              {t("Turn your subscriber base into a local marketplace. Leave your details and we'll get in touch.",
                "अपने ग्राहक आधार को एक स्थानीय बाज़ार में बदलें। अपना विवरण छोड़ें और हम आपसे संपर्क करेंगे।",
                "আপনার গ্রাহক ভিত্তিকে একটি স্থানীয় বাজারে রূপান্তর করুন। আপনার বিবরণ দিন এবং আমরা যোগাযোগ করব।")}
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="input-group">
              <label className="input-label">{t('Operator / Company Name', 'ऑपरेटर / कंपनी का नाम', 'অপারেটর / কোম্পানির নাম')} *</label>
              <input 
                type="text" 
                placeholder={t('e.g. Metro Cable Network', 'उदा. मेट्रो केबल नेटवर्क', 'যেমন মেট্রো কেবল নেটওয়ার্ক')} 
                className="text-input" 
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label className="input-label">{t('Contact Person Name', 'संपर्क व्यक्ति का नाम', 'যোগাযোগের ব্যক্তির নাম')}</label>
              <input 
                type="text" 
                placeholder={t('e.g. Ramesh Kumar', 'उदा. रमेश कुमार', 'যেমন রমেশ কুমার')} 
                className="text-input" 
                value={partnerContactName}
                onChange={(e) => setPartnerContactName(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label className="input-label">{t('Phone Number (10 digits)', 'फ़ोन नंबर (10 अंक)', 'ফোন নম্বর (১০ সংখ্যা)')} *</label>
              <PhoneInput 
                placeholder={t('10-digit mobile number', '10 अंकों का मोबाइल नंबर', '১০ সংখ্যার মোবাইল নম্বর')} 
                className="text-input" 
                value={partnerPhone} 
                onChange={(e) => setPartnerPhone(e.target.value)} 
              />
            </div>
            <div className="input-group">
              <label className="input-label">{t('Email Address (Optional)', 'ईमेल पता (वैकल्पिक)', 'ইমেল ঠিকানা (ঐচ্ছিক)')}</label>
              <input 
                type="email" 
                // i18n-ignore: Email format placeholder
                placeholder="partner@example.com" 
                className="text-input" 
                value={partnerEmail}
                onChange={(e) => setPartnerEmail(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', margin: '0.25rem 0' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                {t('Services Offered:', 'दी जाने वाली सेवाएं:', 'প্রদত্ত পরিষেবা:')}
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {SERVICE_TYPES.map(st => (
                  <label key={st.value} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.8rem' }}>
                    <input
                      type="checkbox"
                      value={st.value}
                      checked={partnerServiceTypes.includes(st.value)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPartnerServiceTypes([...partnerServiceTypes, st.value]);
                        } else {
                          setPartnerServiceTypes(partnerServiceTypes.filter(s => s !== st.value));
                        }
                      }}
                    />
                    {getServiceTypeLabel(st.value, lang)}
                  </label>
                ))}
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">{t('Region', 'क्षेत्र', 'অঞ্চল')}</label>
              <select className="text-input"
                value={partnerRegionId}
                onChange={(e) => setPartnerRegionId(e.target.value)}
              >
                <option value="">{t('Select Region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                {regions.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} onClick={handlePartnerSubmit} disabled={partnerPhone.length !== 10}>
              {t('Get in touch', 'संपर्क करें', 'যোগাযোগ করুন')}
            </button>
            <button className="btn btn-secondary" style={{ width: '100%', fontSize: '0.75rem' }} onClick={() => setShowPartnerApply(false)}>
              {t('Back to Login', 'लॉगिन पर वापस जाएं', 'লগইনে ফিরে যান')}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div style={{ padding: '1.5rem 1.25rem', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <BeniffyWordmark size={40} role="PARTNER" />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', marginTop: '1rem' }}>{t('Partner Login', 'पार्टनर लॉगिन', 'পার্টনার লগইন')}</h2>
        </div>

        {partnerLoginTab === 'password' ? (
          <>
            <div className="input-group">
              <label className="input-label">{t('Partner Email', 'पार्टनर ईमेल', 'পার্টনার ইমেল')}</label>
              {/* i18n-ignore: Email format placeholder */}
              <input type="email" placeholder="partner@example.com" className="text-input" value={partnerLoginEmail} onChange={e => setPartnerLoginEmail(e.target.value)} />
            </div>
            <div className="input-group" style={{ marginTop: '0.75rem' }}>
              <label className="input-label">{t('Password', 'पासवर्ड', 'পাসওয়ার্ড')}</label>
              <input type="password" placeholder="••••••••" className="text-input" value={partnerLoginPassword} onChange={e => setPartnerLoginPassword(e.target.value)} />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={handlePartnerEmailLogin}>
              {t('Log in', 'लॉग इन करें', 'লগ ইন করুন')}
            </button>

            <div style={{ textAlign: 'center', marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
              <button style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setShowPartnerForgotForm(!showPartnerForgotForm)}>
                {t('Forgot password?', 'पासवर्ड भूल गए?', 'পাসওয়ার্ড ভুলে গেছেন?')}
              </button>
              <button style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setPartnerLoginTab('otp')}>
                {t("Back to phone login", "फ़ोन लॉगिन पर वापस जाएं", "ফোন লগইনে ফিরে যান")}
              </button>
            </div>

            {showPartnerForgotForm && (
              <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px dashed var(--border-color)' }}>
                <label className="input-label" style={{ fontSize: '0.75rem' }}>{t('Registered Email', 'पंजीकृत ईमेल', 'নিবন্ধিত ইমেল')}</label>
                <input type="email" placeholder={t('Enter email for reset link', 'रीसेट लिंक के लिए ईमेल दर्ज करें', 'রিসেট লিঙ্কের জন্য ইমেল লিখুন')} className="text-input" style={{ fontSize: '0.75rem', margin: '0.35rem 0' }} value={partnerForgotEmail} onChange={e => setPartnerForgotEmail(e.target.value)} />
                <button className="btn btn-secondary" style={{ width: '100%', fontSize: '0.75rem' }} onClick={handlePartnerForgotPassword}>
                  {t('Send reset link', 'रीसेट लिंक भेजें', 'রিসেট লিঙ্ক পাঠান')}
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            {!partnerOtpSent ? (
              <>
                <div className="input-group">
                  <label className="input-label">{t('Registered Phone Number', 'पंजीकृत फ़ोन नंबर', 'নিবন্ধিত ফোন নম্বর')}</label>
                  <PhoneInput placeholder={t('10-digit mobile number', '10 अंकों का मोबाइल नंबर', '১০ সংখ্যার মোবাইল নম্বর')} className="text-input" value={partnerLoginPhone} onChange={e => setPartnerLoginPhone(e.target.value)} />
                </div>
                <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={handlePartnerSendOtp}>
                  {t('Send One-Time Password', 'OTP भेजें', 'OTP পাঠান')}
                </button>
                <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                  <button 
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }} 
                    onClick={() => setPartnerLoginTab('password')}
                  >
                    {t("Already set up email login? Sign in with email", "क्या पहले से ईमेल लॉगिन सेट किया है? ईमेल से साइन इन करें", "ইতিমধ্যে ইমেল লগইন সেট করেছেন? ইমেল দিয়ে সাইন ইন করুন")}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="input-group">
                  <label className="input-label">{demoOtpMode ? t('Enter OTP (Demo: 123456)', 'OTP दर्ज करें (डेमो: 123456)', 'OTP লিখুন (ডেমো: 123456)') : t('Enter OTP', 'OTP दर्ज करें', 'OTP লিখুন')}</label>
                  <OtpInput length={6} placeholder={t('Enter 6-digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')} className="text-input otp-input" value={partnerLoginOtp} onChange={e => setPartnerLoginOtp(e.target.value)} />
                </div>
                <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={handlePartnerVerifyOtp}>
                  {t('Verify', 'सत्यापित करें', 'যাচাই করুন')}
                </button>
                <button className="btn btn-secondary" style={{ width: '100%', marginTop: '0.5rem', fontSize: '0.75rem' }} onClick={() => setPartnerOtpSent(false)}>
                  {t('Back', 'पीछे', 'পেছনে')}
                </button>
              </>
            )}
          </>
        )}

        {showFirstTimeSetupFlow && (
          <ModalLayer>
            <div className="modal-overlay">
              <div className="modal-content" style={{ maxWidth: '450px', width: '100%' }}>
                <PanelErrorBoundary t={t}>
                  <h3 style={{ marginTop: 0, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Key size={20} style={{ color: 'var(--primary)' }} />
                    {t('Set up your partner account', 'अपना पार्टनर खाता सेट करें', 'আপনার পার্টনার অ্যাকাউন্ট সেট আপ করুন')}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                    {setupStep === 1
                      ? `${t('Step 1 of 2', 'चरण 1 का 2', 'ধাপ ১ এর ২')}: ${t('Set account email', 'खाता ईमेल सेट करें', 'অ্যাকাউন্ট ইমেল সেট করুন')}`
                      : `${t('Step 2 of 2', 'चरण 2 का 2', 'ধাপ ২ এর ২')}: ${t('Set account password', 'खाता पासवर्ड सेट करें', 'অ্যাকাউন্ট পাসওয়ার্ড সেট করুন')}`}
                  </p>

                  {setupStep === 1 ? (
                    <div className="setup-step-1">
                      <div className="input-group">
                        <label className="input-label">{t('Email address', 'ईमेल पता', 'ইমেল ঠিকানা')}</label>
                        <input 
                          type="email" 
                          // i18n-ignore: Email format placeholder
                          placeholder="partner@example.com" 
                          className="text-input" 
                          value={setupEmail} 
                          onChange={e => setSetupEmail(e.target.value)} 
                        />
                      </div>
                      <button className="btn btn-primary" style={{ width: '100%', marginTop: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }} onClick={handlePartnerSetupComplete}>
                        {t('Next', 'आगे', 'পরবর্তী')} <ArrowRight size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="setup-step-2">
                      <div className="input-group">
                        <label className="input-label">{t('Password (min 8 characters)', 'पासवर्ड (न्यूनतम 8 वर्ण)', 'পাসওয়ার্ড (কমপক্ষে ৮টি অক্ষর)')}</label>
                        <input 
                          type="password" 
                          placeholder="••••••••" 
                          className="text-input" 
                          value={setupPassword} 
                          onChange={e => setSetupPassword(e.target.value)} 
                        />
                      </div>
                      <div className="input-group" style={{ marginTop: '0.75rem' }}>
                        <label className="input-label">{t('Confirm password', 'पासवर्ड की पुष्टि करें', 'পাসওয়ার্ড নিশ্চিত করুন')}</label>
                        <input 
                          type="password" 
                          placeholder="••••••••" 
                          className="text-input" 
                          value={setupConfirmPassword} 
                          onChange={e => setSetupConfirmPassword(e.target.value)} 
                        />
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem' }}>
                        <button className="btn btn-secondary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }} onClick={() => setSetupStep(1)}>
                          <ArrowLeft size={16} /> {t('Back', 'पीछे', 'পেছনে')}
                        </button>
                        <button className="btn btn-primary" style={{ flex: 2 }} onClick={handlePartnerSetupComplete}>
                          {t('Complete Setup', 'सेटअप पूरा करें', 'সেটআপ সম্পন্ন করুন')}
                        </button>
                      </div>
                    </div>
                  )}
                </PanelErrorBoundary>
              </div>
            </div>
          </ModalLayer>
        )}


        {isDevMode && (
          <div style={{ marginTop: '1rem', background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '6px', fontSize: '0.7rem', border: '1px dashed var(--border-color)', color: 'var(--text-muted)' }}>
            {/* i18n-ignore: Dev-only demo partner list */}
            <strong>Demo Partner Accounts:</strong>
            {/* i18n-ignore: Dev-only demo partner list */}
            <div style={{ marginTop: '0.25rem' }}>• 9876500000 (Adhya Cable: Phone + OTP)</div>
            {/* i18n-ignore: Dev-only demo partner list */}
            <div>• 9876500001 (Jio Broadband: Phone + OTP)</div>
          </div>
        )}

        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '1.25rem', textAlign: 'center' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
            {t("Are you a cable or broadband operator?", "क्या आप केबल या ब्रॉडबैंड ऑपरेटर हैं?", "আপনি কি কেবল বা ব্রডব্যান্ড অপারেটর?")}{' '}
            <button 
              style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline', padding: 0, fontSize: '0.75rem', fontWeight: 'bold' }}
              onClick={() => {
                if (partnerLoginPhone.includes('@')) {
                  setPartnerEmail(partnerLoginPhone.trim().toLowerCase());
                } else {
                  setPartnerPhone(partnerLoginPhone);
                }
                setShowPartnerApply(true);
              }}
            >
              {t("Apply to partner with us", "हमारे साथ पार्टनर बनने के लिए आवेदन करें", "আমাদের সাথে পার্টনার হওয়ার জন্য আবেদন করুন")}
            </button>
          </p>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>
            {t("Partner accounts are created by Beniffy after your application is approved.", "आपकी अर्ज़ी मंज़ूर होने के बाद बेनिफ़ी द्वारा पार्टनर खाते बनाए जाते हैं।", "আপনার আবেদন অনুমোদিত হওয়ার পর বেনিফি দ্বারা পার্টনার অ্যাকাউন্ট তৈরি করা হয়।")}
          </p>
        </div>
      </div>
    );
}
