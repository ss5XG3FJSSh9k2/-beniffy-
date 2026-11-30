import React from 'react';
import { ModalLayer } from '../../components/ModalLayer';
import { PanelErrorBoundary } from '../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function PrivacyPolicyModal() {
  const { lang, setShowPrivacyPolicyModal, t } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay" role="dialog" aria-labelledby="privacy-modal-title" onClick={() => setShowPrivacyPolicyModal(false)}>
          <div className="modal-content" style={{ maxWidth: '650px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 id="privacy-modal-title">{t('Privacy Policy', 'गोपनीयता नीति', 'গোপনীয়তা নীতি')}</h3>
              <button
                type="button"
                aria-label={t('Close', 'बंद करें', 'বন্ধ করুন')}
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0
                }}
                onClick={() => setShowPrivacyPolicyModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-main)' }}>
              {lang !== 'en' && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.75rem' }}>
                  {t(
                    'In case of any difference, the English version of this policy applies.',
                    'किसी भी अंतर की स्थिति में, इस नीति का अंग्रेजी संस्करण लागू होता है।',
                    'কোনো পার্থক্যের ক্ষেত্রে, এই নীতির ইংরেজি সংস্করণ প্রযোজ্য হবে।'
                  )}
                </p>
              )}
              <p><strong>{t('Data Collected:', 'एकत्रित डेटा:', 'সংগৃহীত ডেটা:')}</strong> {t('Phone number, name, delivery address, order history, points ledger.', 'फ़ोन नंबर, नाम, डिलीवरी पता, ऑर्डर इतिहास, पॉइंट्स लेज़र।', 'ফোন নম্বর, নাম, ডেলিভারি ঠিকানা, অর্ডারের ইতিহাস, পয়েন্টস লেজার।')}</p>
              <p><strong>{t('Usage:', 'उपयोग:', 'ব্যবহার:')}</strong> {t('Order processing, telecom service activation, customer support, platform analytics.', 'ऑर्डर प्रोसेसिंग, टेलीकॉम सेवा सक्रियण, ग्राहक सहायता, प्लेटफ़ॉर्म एनालिटिक्स।', 'অর্ডার প্রক্রিয়াকরণ, টেলিকম পরিষেবা সক্রিয়করণ, গ্রাহক সহায়তা, প্ল্যাটফর্ম বিশ্লেষণ।')}</p>
              <p><strong>{t('Data Retention:', 'डेटा प्रतिधारण:', 'ডেটা সংরক্ষণ:')}</strong> {t('Orders retained for 7 years for GST & tax compliance. Points stored until redemption.', 'GST और कर अनुपालन के लिए ऑर्डर 7 वर्षों तक सुरक्षित रखे जाते हैं। पॉइंट्स रिडेम्पशन तक संग्रहीत रहते हैं।', 'GST এবং কর সম্মতির জন্য অর্ডার ৭ বছর ধরে সংরক্ষণ করা হয়। পয়েন্টগুলি রিডেম্পশন পর্যন্ত সংরক্ষিত থাকে।')}</p>
              <p><strong>{t('User Rights:', 'उपयोगकर्ता अधिकार:', 'ব্যবহারকারীর অধিকার:')}</strong> {t('Right to access, correct, and request deletion of personal data via privacy@beniffy.com.', 'privacy@beniffy.com के माध्यम से व्यक्तिगत डेटा तक पहुँचने, उसे सुधारने और हटाने का अनुरोध करने का अधिकार।', 'privacy@beniffy.com-এর মাধ্যমে ব্যক্তিগত ডেটা অ্যাক্সেস, সংশোধন এবং মুছে ফেলার অনুরোধ করার অধিকার।')}</p>
            </div>
            <div style={{ textAlign: 'right', marginTop: '1.5rem' }}>
              <button className="btn btn-primary" onClick={() => setShowPrivacyPolicyModal(false)}>{t('Close', 'बंद करें', 'বন্ধ করুন')}</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}

export function TermsModal() {
  const { lang, setShowTermsModal, t } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay" role="dialog" aria-labelledby="terms-modal-title" onClick={() => setShowTermsModal(false)}>
          <div className="modal-content" style={{ maxWidth: '650px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 id="terms-modal-title">{t('Terms & Conditions', 'नियम एवं शर्तें', 'শর্তাবলী')}</h3>
              <button
                type="button"
                aria-label={t('Close', 'बंद करें', 'বন্ধ করুন')}
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0
                }}
                onClick={() => setShowTermsModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-main)' }}>
              {lang !== 'en' && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.75rem' }}>
                  {t(
                    'In case of any difference, the English version of this policy applies.',
                    'किसी भी अंतर की स्थिति में, इस नीति का अंग्रेजी संस्करण लागू होता है।',
                    'কোনো পার্থক্যের ক্ষেত্রে, এই নীতির ইংরেজি সংস্করণ প্রযোজ্য হবে।'
                  )}
                </p>
              )}
              <p><strong>{t('Eligibility:', 'पात्रता:', 'যোগ্যতা:')}</strong> {t('18+ years, resident of India.', '18+ वर्ष, भारत के निवासी।', '১৮+ বছর, ভারতের বাসিন্দা।')}</p>
              <p><strong>{t('User Responsibilities:', 'उपयोगकर्ता की जिम्मेदारियाँ:', 'ব্যবহারকারীর দায়িত্ব:')}</strong> {t('Provide accurate profile info, maintain account security, no fraudulent activities.', 'सटीक प्रोफ़ाइल जानकारी प्रदान करें, खाता सुरक्षा बनाए रखें, कोई धोखाधड़ी गतिविधि न करें।', 'সঠিক প্রোফাইল তথ্য প্রদান করুন, অ্যাকাউন্টের নিরাপত্তা বজায় রাখুন, কোনো প্রতারণামূলক কার্যকলাপ করবেন না।')}</p>
              <p><strong>{t('Points & Loyalty:', 'पॉइंट्स और लॉयल्टी:', 'পয়েন্টস ও লয়্যালটি:')}</strong> {t('Points earned only on DELIVERED orders. Non-transferable, non-cashable, redeemable only against platform ISP services.', 'पॉइंट्स केवल डिलीवर किए गए ऑर्डर पर अर्जित होते हैं। अहस्तांतरणीय, गैर-नकदीकरणीय, केवल प्लेटफ़ॉर्म इंटरनेट सेवाओं के विरुद्ध रिडीम करने योग्य।', 'পয়েন্ট কেবল ডেলিভারি হওয়া অর্ডারে অর্জিত হয়। অ-হস্তান্তরযোগ্য, নগদযোগ্য নয়, কেবল প্ল্যাটফর্ম ইন্টারনেট পরিষেবার বিপরীতে রিডিমযোগ্য।')}</p>
            </div>
            <div style={{ textAlign: 'right', marginTop: '1.5rem' }}>
              <button className="btn btn-primary" onClick={() => setShowTermsModal(false)}>{t('Close', 'बंद करें', 'বন্ধ করুন')}</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}

export function RefundPolicyModal() {
  const { lang, setShowRefundPolicyModal, supportEmail, supportPhone, t } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay" role="dialog" aria-labelledby="refund-modal-title" onClick={() => setShowRefundPolicyModal(false)}>
          <div className="modal-content" style={{ maxWidth: '650px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 id="refund-modal-title">{t('Refund Policy', 'रिफंड नीति', 'রিফান্ড নীতি')}</h3>
              <button
                type="button"
                aria-label={t('Close', 'बंद करें', 'বন্ধ করুন')}
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0
                }}
                onClick={() => setShowRefundPolicyModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-main)' }}>
              {lang !== 'en' && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.75rem' }}>
                  {t(
                    'In case of any difference, the English version of this policy applies.',
                    'किसी भी अंतर की स्थिति में, इस नीति का अंग्रेजी संस्करण लागू होता है।',
                    'কোনো পার্থক্যের ক্ষেত্রে, এই নীতির ইংরেজি সংস্করণ প্রযোজ্য হবে।'
                  )}
                </p>
              )}
              <p><strong>{t('Cancellation Window:', 'रद्दीकरण समय-सीमा:', 'বাতিল করার সময়সীমা:')}</strong> {t('Orders can be cancelled within 1 minute of placement for a refund (minus platform commission fee).', 'ऑर्डर देने के 1 मिनट के भीतर रद्द किए जा सकते हैं, जिसमें से प्लेटफ़ॉर्म कमीशन शुल्क काटा जाएगा।', 'অর্ডার করার ১ মিনিটের মধ্যে বাতিল করা যেতে পারে (প্ল্যাটফর্ম কমিশন ফি কেটে নেওয়া হবে)।')}</p>
              <p><strong>{t('No-show / Delivery Issues:', 'नो-शो / डिलीवरी समस्याएँ:', 'নো-শো / ডেলিভারি সমস্যা:')}</strong> {t('If stockist or delivery fails, refund processed within 24 hours to original payment method.', 'यदि स्टॉकिस्ट या डिलीवरी विफल होती है, तो मूल भुगतान विधि में 24 घंटे के भीतर रिफंड संसाधित किया जाता है।', 'যদি স্টকিস্ট বা ডেলিভারি ব্যর্থ হয়, তবে মূল পেমেন্ট পদ্ধতিতে ২৪ ঘণ্টার মধ্যে রিফান্ড প্রক্রিয়া করা হয়।')}</p>
              <p>
                <strong>{t('Support Contact:', 'सहायता संपर्क:', 'সহায়তা যোগাযোগ:')}</strong>{' '}
                {supportEmail
                  ? t(`Email ${supportEmail} for refund assistance.`, `रिफंड सहायता के लिए ${supportEmail} पर ईमेल करें।`, `রিফান্ড সহায়তার জন্য ${supportEmail}-এ ইমেল করুন।`)
                  : (supportPhone
                    ? t(`Call ${supportPhone} for refund assistance.`, `रिफंड सहायता के लिए ${supportPhone} पर कॉल करें।`, `রিফান্ড সহায়তার জন্য ${supportPhone}-এ কল করুন।`)
                    : t('Support details coming soon', 'सहायता विवरण जल्द ही उपलब्ध होंगे', 'সহায়তার বিশদ শীঘ্রই আসছে'))}
              </p>
            </div>
            <div style={{ textAlign: 'right', marginTop: '1.5rem' }}>
              <button className="btn btn-primary" onClick={() => setShowRefundPolicyModal(false)}>{t('Close', 'बंद करें', 'বন্ধ করুন')}</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}

export function CookiesPolicyModal() {
  const { lang, setShowCookiesPolicyModal, t } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay" role="dialog" aria-labelledby="cookies-modal-title" onClick={() => setShowCookiesPolicyModal(false)}>
          <div className="modal-content" style={{ maxWidth: '650px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 id="cookies-modal-title">{t('Cookies Policy', 'कुकीज़ नीति', 'কুকিজ নীতি')}</h3>
              <button
                type="button"
                aria-label={t('Close', 'बंद करें', 'বন্ধ করুন')}
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0
                }}
                onClick={() => setShowCookiesPolicyModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-main)' }}>
              {lang !== 'en' && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.75rem' }}>
                  {t(
                    'In case of any difference, the English version of this policy applies.',
                    'किसी भी अंतर की स्थिति में, इस नीति का अंग्रेजी संस्करण लागू होता है।',
                    'কোনো পার্থক্যের ক্ষেত্রে, এই নীতির ইংরেজি সংস্করণ প্রযোজ্য হবে।'
                  )}
                </p>
              )}
              <p><strong>{t('What Cookies Are Used:', 'कौन सी कुकीज़ उपयोग की जाती हैं:', 'কোন কুকিজ ব্যবহার করা হয়:')}</strong> {t('Session security cookies (httpOnly, Secure), analytics preferences, and regional settings.', 'सत्र सुरक्षा कुकीज़ (httpOnly, Secure), एनालिटिक्स प्राथमिकताएँ, और क्षेत्रीय सेटिंग्स।', 'সেশন নিরাপত্তা কুকিজ (httpOnly, Secure), অ্যানালিটিক্স পছন্দ এবং আঞ্চলিক সেটিংস।')}</p>
              <p><strong>{t('Control:', 'नियंत्रण:', 'নিয়ন্ত্রণ:')}</strong> {t('You can manage or decline non-essential cookies via browser settings or the consent banner.', 'आप ब्राउज़र सेटिंग्स या सहमति बैनर के माध्यम से गैर-आवश्यक कुकीज़ को प्रबंधित या अस्वीकार कर सकते हैं।', 'আপনি ব্রাউজার সেটিংস বা সম্মতি ব্যানারের মাধ্যমে অপ্রয়োজনীয় কুকিজ পরিচালনা বা প্রত্যাখ্যান করতে পারেন।')}</p>
            </div>
            <div style={{ textAlign: 'right', marginTop: '1.5rem' }}>
              <button className="btn btn-primary" onClick={() => setShowCookiesPolicyModal(false)}>{t('Close', 'बंद करें', 'বন্ধ করুন')}</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
