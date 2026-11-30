import React from 'react';
import { useApp } from '../../context/AppContext';

export default function CookieBanner() {
  const {
    cookieBannerRef, setCookieConsent, setShowCookiesPolicyModal, t
  } = useApp();
  return (
        <div ref={cookieBannerRef} className="cookie-banner" role="region" aria-label={t('Cookie Consent', 'कुकी सहमति', 'কুকি সম্মতি')}>
          <p className="cookie-banner-text">
            {t(
              'We use cookies to improve your experience on our platform.',
              'हम अपने प्लेटफ़ॉर्म पर आपके अनुभव को बेहतर बनाने के लिए कुकीज़ का उपयोग करते हैं।',
              'আমাদের প্ল্যাটফর্মে আপনার অভিজ্ঞতা উন্নত করতে আমরা কুকিজ ব্যবহার করি।'
            )}
            {' '}
            <button style={{ background: 'none', border: 'none', color: 'inherit', textDecoration: 'underline', cursor: 'pointer', padding: 0 }} onClick={() => setShowCookiesPolicyModal(true)}>
              {t('Cookies Policy', 'कुकीज़ नीति', 'কুকিজ নীতি')}
            </button>
          </p>
          <div className="cookie-banner-actions">
            <button className="cookie-btn-accept" onClick={() => { localStorage.setItem('beniffy_cookie_consent', 'accepted'); setCookieConsent('accepted'); }}>
              {t('Accept', 'स्वीकार करें', 'গ্রহণ করুন')}
            </button>
            <button className="cookie-btn-decline" onClick={() => { localStorage.setItem('beniffy_cookie_consent', 'declined'); setCookieConsent('declined'); }}>
              {t('Decline', 'अस्वीकार करें', 'প্রত্যাখ্যান করুন')}
            </button>
          </div>
        </div>
  );
}
