import React from 'react';
import { BeniffyWordmark } from '../../components/BeniffyWordmark';
import { useApp } from '../../context/AppContext';

export default function AppFooter() {
  const {
    setShowCookiesPolicyModal, setShowPrivacyPolicyModal, setShowRefundPolicyModal, setShowTermsModal, supportEmail, t
  } = useApp();
  return (
      <footer style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border-color)', padding: '1.5rem 1rem', marginTop: '2rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <BeniffyWordmark size={22} />
            <p style={{ margin: 0 }}>{t('Shop local. Pay less for everything else.', 'स्थानीय दुकान से खरीदें। बाकी सब पर कम भुगतान करें।', 'স্থানীয় দোকান থেকে কিনুন। বাকি সব কিছুতে কম খরচ করুন।')}</p>
          </div>
          {/* TODO(owner): registered company name, CIN, address, phone required before public launch. */}
          {supportEmail && <p style={{ margin: 0 }}>{t('Email:', 'ईमेल:', 'ইমেল:')} {supportEmail}</p>}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
            <button style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setShowPrivacyPolicyModal(true)}>
              {t('Privacy Policy', 'गोपनीयता नीति', 'গোপনীয়তা নীতি')}
            </button>
            <button style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setShowTermsModal(true)}>
              {t('Terms & Conditions', 'नियम एवं शर्तें', 'শর্তাবলী')}
            </button>
            <button style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setShowRefundPolicyModal(true)}>
              {t('Refund Policy', 'रिफंड नीति', 'রিফান্ড নীতি')}
            </button>
            <button style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setShowCookiesPolicyModal(true)}>
              {t('Cookies Policy', 'कुकीज़ नीति', 'কুকিজ নীতি')}
            </button>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            {t(
              'Your data is encrypted. Points redeemable for WiFi and broadband services.',
              'आपका डेटा एन्क्रिप्टेड है। पॉइंट्स वाई-फ़ाई और ब्रॉडबैंड सेवाओं के लिए रिडीम किए जा सकते हैं।',
              'আপনার ডেটা এনক্রিপ্ট করা আছে। পয়েন্টগুলি ওয়াই-ফাই এবং ব্রডব্যান্ড পরিষেবার জন্য রিডিম করা যাবে।'
            )}
          </p>
        </div>
      </footer>
  );
}
