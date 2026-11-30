import React from 'react';
import { AlertCircle, Mail, Store, UserPlus } from 'lucide-react';
import { BeniffyWordmark } from '../../components/BeniffyWordmark';
import { FieldError } from '../../components/FieldError';
import { OtpInput } from '../../components/OtpInput';
import { PhoneInput } from '../../components/PhoneInput';
import { normalizeFrontendPhone } from '../../lib/format';
import { useApp } from '../../context/AppContext';

export default function AuthForm({ appRole }) {
  const {
    aadhaarDisplay, aadhaarError, availablePartners, customerSignupMissing, customerTermsAgreed, customerWhatsappOptIn, demoOtpMode, handleCustomerRegister, handleOpenCustomerSignup, handleOpenStockistSignup, handleSendOtp, handleStockistRegister, handleVerifyOtp, hasBroadband, hasBroadbandAnswered, isDevMode, lang, loginErrorMessage, loginOtp, loginPhone, noBroadbandProvider, noCableProvider, onAadhaarChange, otpDeliveryInfo, otpSent, regAddress, regDocPhoto, regEmail, regKycNumber2, regKycType2, regName, regPhone, regPhoneError, regRegion, regShopName, regions, resetAuthForm, setAadhaarDigits, setAadhaarDisplay, setAadhaarError, setCustomerTermsAgreed, setCustomerWhatsappOptIn, setHasBroadband, setHasBroadbandAnswered, setLang, setLoginErrorMessage, setLoginOtp, setLoginPhone, setNoBroadbandProvider, setNoCableProvider, setOtpSent, setRegAddress, setRegDocPhoto, setRegEmail, setRegKycNumber2, setRegKycType2, setRegName, setRegPhone, setRegPhoneError, setRegRegion, setRegShopName, setShowPrivacyPolicyModal, setShowTermsModal, setSignupBroadbandPartnerId, setSignupCablePartnerId, setSignupReferralCode, showCustomerSignup, showStockistSignup, signupBroadbandPartnerId, signupCablePartnerId, signupIdentifierType, signupReferralCode, signupShowMissing, signupSubmitting, smsMode, stockistSignupMissing, t
  } = useApp();
    const isCustomerApp = appRole === 'customer';
    const isStockistApp = appRole === 'stockist';
    const isAdminApp = appRole === 'admin';

    const loginTitle = isStockistApp
      ? t('Shopkeeper Login', 'दुकानदार लॉगिन', 'দোকানদার লগইন')
      : isAdminApp
      ? t('Admin Login', 'प्रशासक लॉगिन', 'অ্যাডমিন লগইন')
      : t('Customer Login', 'ग्राहक लॉगिन', 'ক্রেতা লগইন');

    const loginSubtitle = isStockistApp
      ? t('Stockist & Store Manager Login', 'स्टॉकिस्ट और स्टोर प्रबंधक लॉगिन', 'স্টকিস্ট ও স্টোর ম্যানেজার লগইন')
      : isAdminApp
      ? t('Platform Administrator Operations', 'प्लेटफ़ॉर्म प्रशासक संचालन', 'প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেটর অপারেশনস')
      : null;

    const renderCustomerSignupBtn = () => (
      <button className="btn btn-secondary" style={{ width: '100%', fontSize: '0.7rem', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
        onClick={handleOpenCustomerSignup}>
        <UserPlus size={12} /> {t("Sign Up (Customer)", "साइन अप (ग्राहक)", "সাইন আপ (ক্রেতা)")}
      </button>
    );

    const renderStockistSignupBtn = () => (
      <button className="btn btn-secondary" style={{ width: '100%', fontSize: '0.7rem', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
        onClick={handleOpenStockistSignup}>
        <Store size={12} /> {t("Open a Shop", "दुकान खोलें", "দোকান খুলুন")}
      </button>
    );

    // Sign-up identifier fields (customer + stockist). The login identifier's field renders first, the other below the name.
    const signupIdentifierValue = signupIdentifierType === 'email' ? regEmail : (/^\d{10}$/.test(regPhone) ? regPhone : '');
    // Empty required fields after a failed submit; a field's mark clears as soon as it has a value.
    const signupMissing = !signupShowMissing ? [] : showStockistSignup ? stockistSignupMissing() : customerSignupMissing();
    const missingBorder = (key) => (signupMissing.includes(key) ? { borderColor: 'var(--danger-text)' } : undefined);
    const renderMissing = (key) => (signupMissing.includes(key) ? (
      <div className="field-error-text" style={{ color: 'var(--danger-text)' }}><AlertCircle size={12} /> {t('Required', 'आवश्यक', 'আবশ্যক')}</div>
    ) : null);
    const signupSubmitLabel = (label) => (signupSubmitting ? t('Submitting…', 'सबमिट हो रहा है…', 'জমা দেওয়া হচ্ছে…') : label);
    const renderSignupPhoneField = () => (
      <div className="input-group">
        <label className="input-label" htmlFor="signup-phone-input">{t('Phone Number (10 digits)', 'फ़ोन नंबर (10 अंक)', 'ফোন নম্বর (১০ সংখ্যা)')}</label>
        <PhoneInput
          id="signup-phone-input"
          className={regPhoneError ? 'input-error' : ''}
          style={missingBorder('phone')}
          placeholder="e.g. 9876543210"
          required
          aria-invalid={regPhoneError ? 'true' : undefined}
          value={regPhone}
          onChange={e => { setRegPhone(e.target.value); setRegPhoneError(''); }}
        />
        <FieldError error={regPhoneError} />
        {renderMissing('phone')}
      </div>
    );
    const renderSignupEmailField = () => (
      <div className="input-group">
        <label className="input-label" htmlFor="signup-email-input">{t('Email Address', 'ईमेल पता', 'ইমেল ঠিকানা')}</label>
        {/* i18n-ignore: Email format placeholder */}
        <input id="signup-email-input" type="email" required placeholder="example@beniffy.com" className="text-input" style={missingBorder('email')} value={regEmail} onChange={e => setRegEmail(e.target.value.trim().toLowerCase())} />
        {renderMissing('email')}
      </div>
    );

    return (
      <div className="login-content-container" style={{ padding: isAdminApp ? '1.5rem' : '2.5rem 1.5rem 1.5rem', display: 'flex', flexDirection: 'column', gap: (isCustomerApp || isStockistApp) ? 0 : '1.25rem', justifyContent: 'flex-start', minHeight: '100%', overflowY: 'auto' }}>
        <div style={{ textAlign: 'center', marginBottom: (isCustomerApp || isStockistApp) ? '28px' : '1rem', paddingTop: isAdminApp ? '1rem' : 0 }}>
          <div style={{ marginBottom: (isCustomerApp || isStockistApp) ? '12px' : '1rem', display: 'flex', justifyContent: 'center' }}>
            {isStockistApp ? <BeniffyWordmark size={40} role="STOCKIST" /> : <BeniffyWordmark size={40} />}
          </div>
          <h2 className="login-heading" style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>{loginTitle}</h2>
          {loginSubtitle && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px', marginBottom: 0 }}>{loginSubtitle}</p>
          )}
        </div>

        {(!showCustomerSignup && !showStockistSignup && !otpSent) ? (
          <>
            <div className="input-group">
              <label className="input-label">{t('Phone Number or Email', 'फ़ोन नंबर या ईमेल', 'ফোন নম্বর বা ইমেল')}</label>
              <input 
                type="text" 
                placeholder={t('Enter 10-digit mobile or email', '10-अंकीय मोबाइल या ईमेल दर्ज करें', '10-অঙ্কের মোবাইল বা ইমেল লিখুন')} 
                className="text-input" 
                value={loginPhone}
                autoComplete="username"
                onChange={e => { const raw = e.target.value; const looksLikeEmail = /[a-z@]/i.test(raw); setLoginPhone(looksLikeEmail ? raw.trim().toLowerCase().slice(0, 254) : normalizeFrontendPhone(raw)); setLoginErrorMessage(''); }}
              />
            </div>
            {loginErrorMessage && (
              <div style={{ color: 'var(--danger-text)', fontSize: '0.8rem', marginBottom: '0.75rem', background: 'var(--danger-bg)', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--danger)', lineHeight: 1.4 }}>
                {loginErrorMessage}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: (isCustomerApp || isStockistApp) ? '1rem' : 0 }}>
              <button className="btn" onClick={() => handleSendOtp('sms')} data-testid="send-otp-btn">
                {t('Send One-Time Password', 'वन-टाइम पासवर्ड भेजें', 'এককালীন পাসওয়ার্ড পাঠান')}
              </button>
              {smsMode !== 'live' ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontSize: '0.85rem' }}
                  onClick={() => handleSendOtp('email')}
                  data-testid="send-code-by-email-btn"
                >
                  <Mail size={15} />
                  {t('Send code by email', 'ईमेल द्वारा कोड भेजें', 'ইমেলের মাধ্যমে কোড পাঠান')}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn"
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.8rem', cursor: 'pointer', textAlign: 'center', padding: '0.2rem' }}
                  onClick={() => handleSendOtp('email')}
                  data-testid="send-code-by-email-btn"
                >
                  {t('Send code by email instead', 'इसके बजाय ईमेल द्वारा कोड भेजें', 'এর পরিবর্তে ইমেলের মাধ্যমে কোড পাঠান')}
                </button>
              )}
            </div>
            
            {isDevMode && (
              <div style={{ background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '6px', fontSize: '0.7rem', border: '1px dashed var(--border-color)', color: 'var(--text-muted)', marginBottom: (isCustomerApp || isStockistApp) ? '1rem' : 0 }}>
                {/* i18n-ignore: Dev-only demo phone list */}
                <strong>Demo Phone Options:</strong>
                {isCustomerApp && (
                  <>
                    {/* i18n-ignore: Dev-only demo phone list */}
                    <div style={{ marginTop: '0.25rem' }}>• 9876543210 (Amit Sen: Customer Garia)</div>
                    {/* i18n-ignore: Dev-only demo phone list */}
                    <div>• 8765432109 (Radha Roy: Customer Bishnupur)</div>
                  </>
                )}
                {isStockistApp && (
                  <>
                    {/* i18n-ignore: Dev-only demo phone list */}
                    <div style={{ marginTop: '0.25rem' }}>• 7654321098 (Madan Shaw: Stockist Garia, Approved)</div>
                    {/* i18n-ignore: Dev-only demo phone list */}
                    <div>• 9432109876 (Soumik Banerjee: Stockist Garia, Approved)</div>
                    {/* i18n-ignore: Dev-only demo phone list */}
                    <div>• 6543210987 (Prabhat Sarkar: Stockist Bishnupur, Approved)</div>
                    {/* i18n-ignore: Dev-only demo phone list */}
                    <div>• 8432109876 (Gopal Joy: Stockist Bishnupur, Pending KYC)</div>
                    {/* i18n-ignore: Dev-only demo phone list */}
                    <div>• 8432109999 (Ramesh Kumar: Stockist Garia, Pending KYC)</div>
                  </>
                )}
                {isAdminApp && (
                  <>
                    {/* i18n-ignore: Dev-only demo phone list */}
                    <div style={{ marginTop: '0.25rem' }}>• 9999999999 (Super Admin)</div>
                  </>
                )}
                {!isCustomerApp && !isStockistApp && !isAdminApp && (
                  <>
                    {/* i18n-ignore: Dev-only demo phone list */}
                    <div style={{ marginTop: '0.25rem' }}>• 9876543210 (Customer Garia)</div>
                    {/* i18n-ignore: Dev-only demo phone list */}
                    <div>• 7654321098 (Stockist Garia)</div>
                  </>
                )}
              </div>
            )}

            {/* New account? signup links role-gated */}
            {isCustomerApp && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                  {t('New here? Create an account', 'नए हैं? खाता बनाएं', 'নতুন? অ্যাকাউন্ট তৈরি করুন')}
                </p>
                {renderCustomerSignupBtn()}
              </div>
            )}
            {isCustomerApp && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.25rem', marginTop: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: lang === 'en' ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: lang === 'en' ? 700 : 400,
                    minHeight: '44px',
                    padding: '0 0.5rem',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  {/* i18n-ignore: Native language name in language switcher */}
                  English
                </button>
                <span style={{ color: 'var(--text-muted)' }}>·</span>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  aria-pressed={lang === 'hi'}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: lang === 'hi' ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: lang === 'hi' ? 700 : 400,
                    minHeight: '44px',
                    padding: '0 0.5rem',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  हिंदी
                </button>
                <span style={{ color: 'var(--text-muted)' }}>·</span>
                <button
                  type="button"
                  onClick={() => setLang('bn')}
                  aria-pressed={lang === 'bn'}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: lang === 'bn' ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: lang === 'bn' ? 700 : 400,
                    minHeight: '44px',
                    padding: '0 0.5rem',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  বাংলা
                </button>
              </div>
            )}
            {isStockistApp && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                  {t('Want to sell on Beniffy? Register your shop', 'बेनिफ़ी पर बेचना चाहते हैं? अपनी दुकान पंजीकृत करें', 'বেনিফিে বিক্রি করতে চান? আপনার দোকান নিবন্ধন করুন')}
                </p>
                {renderStockistSignupBtn()}
              </div>
            )}
          </>
        ) : (isCustomerApp && showCustomerSignup) ? (
          /* Customer Sign Up Flow */
          <>
            <div style={{ background: 'var(--primary-glow)', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.75rem', textAlign: 'center' }}>
              <UserPlus size={14} style={{ color: 'var(--primary)', marginRight: '0.35rem', verticalAlign: 'middle' }} />
              {t('New Customer Registration', 'नया ग्राहक पंजीकरण', 'নতুন ক্রেতা নিবন্ধন')}{signupIdentifierValue ? `: ${signupIdentifierValue}` : ''}
            </div>
            {signupIdentifierType === 'email' ? renderSignupEmailField() : renderSignupPhoneField()}
            <div className="input-group">
              <label className="input-label">{t('Full Name', 'पूरा नाम', 'পুরো নাম')}</label>
              <input id="signup-name-input" type="text" placeholder={t('e.g. Joy Dev', 'जैसे: जय देव', 'যেমন: জয় দেব')} className="text-input" style={missingBorder('name')} value={regName} onChange={e => setRegName(e.target.value)} />
              {renderMissing('name')}
            </div>
            {signupIdentifierType === 'email' ? renderSignupPhoneField() : renderSignupEmailField()}
            <div className="input-group">
              <label className="input-label">{t('Select Region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</label>
              <select id="signup-region-select" className="text-input" style={missingBorder('region')} value={regRegion} onChange={e => setRegRegion(e.target.value)}>
                <option value="">{t('Select Region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                {regions.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              {renderMissing('region')}
              {regions.length === 0 && (
                <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  {t('No service areas are available yet. Please check back soon.', 'कोई सेवा क्षेत्र अभी उपलब्ध नहीं है। कृपया जल्द ही पुनः प्रयास करें।', 'এখনও কোনো পরিষেবা ক্ষেত্র উপলব্ধ নেই। দয়া করে শীঘ্রই আবার পরীক্ষা করুন।')}
                </p>
              )}
            </div>

            {/* Step A: Choose your local cable operator */}
            <div className="input-group">
              <label className="input-label" style={{ fontWeight: 'bold', color: 'var(--primary)' }}>
                {t('CHOOSE YOUR LOCAL CABLE OPERATOR', 'अपने स्थानीय केबल ऑपरेटर को चुनें', 'আপনার স্থানীয় কেবল অপারেটর বাছুন')}
              </label>
              <select id="signup-cable-select" className="text-input" style={missingBorder('cable')}
                value={noCableProvider ? 'NOT_LISTED' : signupCablePartnerId}
                onChange={e => {
                  const val = e.target.value;
                  if (val === 'NOT_LISTED') {
                    setNoCableProvider(true);
                    setSignupCablePartnerId('');
                  } else {
                    setNoCableProvider(false);
                    setSignupCablePartnerId(val);
                  }
                }}
              >
                <option value="">{t('Select', 'चुनें', 'নির্বাচন করুন')}</option>
                {(availablePartners.cable || []).map(p => (
                  <option key={p.id} value={p.id}>{p.display_name}</option>
                ))}
                <option value="NOT_LISTED">
                  {t("My provider isn't listed yet", "मेरा प्रदाता अभी सूचीबद्ध नहीं है", "আমার প্রদানকারী এখনও তালিকাভুক্ত নয়")}
                </option>
              </select>
              {renderMissing('cable')}
              {noCableProvider && (
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem', fontStyle: 'italic' }}>
                  {t(
                    "You'll earn points and redeem stockist rewards. Cable recharge rewards will unlock when your provider joins.",
                    "आप अंक अर्जित करेंगे और स्टॉकिस्ट पुरस्कार रिडीम करेंगे। आपके प्रदाता के शामिल होने पर केबल रीचार्ज पुरस्कार अनलॉक हो जाएंगे।",
                    "আপনি পয়েন্ট অর্জন করবেন এবং স্টকিস্ট পুরস্কার রিডিম করবেন। আপনার প্রদানকারী যোগ দিলে কেবল রিচার্জ পুরষ্কার আনলক হবে।"
                  )}
                </p>
              )}
            </div>

            {/* Step B: Do you have a local internet/wi-fi provider? */}
            <div className="input-group">
              <label className="input-label" style={{ fontWeight: 'bold' }}>
                {t('Do you have a local internet/wi-fi provider?', 'क्या आपके पास स्थानीय इंटरनेट/वाई-फाई प्रदाता है?', 'আপনার কি কোনো স্থানীয় ইন্টারনেট/ওয়াই-ফাই প্রদানকারী আছে?')}
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem', ...(signupMissing.includes('broadband') ? { outline: '1px solid var(--danger-text)', outlineOffset: '2px', borderRadius: '6px' } : {}) }}>
                <button
                  id="signup-broadband-yes"
                  type="button"
                  className="btn"
                  aria-pressed={hasBroadbandAnswered && hasBroadband}
                  style={{
                    flex: 1,
                    background: (hasBroadbandAnswered && hasBroadband) ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                    color: (hasBroadbandAnswered && hasBroadband) ? 'var(--on-primary)' : 'var(--text-main)',
                    border: `1px solid ${(hasBroadbandAnswered && hasBroadband) ? 'var(--primary)' : 'var(--border-color)'}`,
                    fontWeight: (hasBroadbandAnswered && hasBroadband) ? 700 : 500
                  }}
                  onClick={() => {
                    setHasBroadbandAnswered(true);
                    setHasBroadband(true);
                  }}
                >
                  {t('Yes', 'हाँ', 'হ্যাঁ')}
                </button>
                <button
                  type="button"
                  className="btn"
                  aria-pressed={hasBroadbandAnswered && !hasBroadband}
                  style={{
                    flex: 1,
                    background: (hasBroadbandAnswered && !hasBroadband) ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                    color: (hasBroadbandAnswered && !hasBroadband) ? 'var(--on-primary)' : 'var(--text-main)',
                    border: `1px solid ${(hasBroadbandAnswered && !hasBroadband) ? 'var(--primary)' : 'var(--border-color)'}`,
                    fontWeight: (hasBroadbandAnswered && !hasBroadband) ? 700 : 500
                  }}
                  onClick={() => {
                    setHasBroadbandAnswered(true);
                    setHasBroadband(false);
                    setSignupBroadbandPartnerId('');
                    setNoBroadbandProvider(false);
                  }}
                >
                  {t('No', 'नहीं', 'না')}
                </button>
              </div>
              {renderMissing('broadband')}

              {hasBroadbandAnswered && hasBroadband && (
                <div style={{ marginTop: '0.5rem' }}>
                  <select id="signup-broadband-select" className="text-input" style={missingBorder('broadbandProvider')}
                    value={noBroadbandProvider ? 'NOT_LISTED' : signupBroadbandPartnerId}
                    onChange={e => {
                      const val = e.target.value;
                      if (val === 'NOT_LISTED') {
                        setNoBroadbandProvider(true);
                        setSignupBroadbandPartnerId('');
                      } else {
                        setNoBroadbandProvider(false);
                        setSignupBroadbandPartnerId(val);
                      }
                    }}
                  >
                    <option value="">{t('Select', 'चुनें', 'নির্বাচন করুন')}</option>
                    {(availablePartners.broadband || []).map(p => (
                      <option key={p.id} value={p.id}>{p.display_name}</option>
                    ))}
                    <option value="NOT_LISTED">
                      {t("My provider isn't listed yet", "मेरा प्रदाता अभी सूचीबद्ध नहीं है", "আমার প্রদানকারী এখনও তালিকাভুক্ত নয়")}
                    </option>
                  </select>
                  {renderMissing('broadbandProvider')}
                </div>
              )}
            </div>
            <div className="input-group">
              <label className="input-label">{t('Delivery Address (optional, you can add this at checkout)', 'डिलीवरी का पता (वैकल्पिक, आप इसे चेकआउट पर जोड़ सकते हैं)', 'ডেলিভারি ঠিকানা (ঐচ্ছিক, আপনি চেকআউটে এটি যোগ করতে পারেন)')}</label>
              <input type="text" placeholder={t('e.g. 12 Main Road, Garia', 'जैसे: 12 मेन रोड, गरिया', 'যেমন: ১২ মেন রোড, গড়িয়া')} className="text-input" value={regAddress} onChange={e => setRegAddress(e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">{t('Referral Code (Optional)', 'रेफरल कोड (वैकल्पिक)', 'রেফারেল কোড (ঐচ্ছিক)')}</label>
              <input type="text" placeholder={t('e.g. ABC123', 'जैसे: ABC123', 'যেমন: ABC123')} className="text-input" value={signupReferralCode} onChange={e => setSignupReferralCode(e.target.value.toUpperCase())} />
            </div>

            <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
              <input 
                type="checkbox" 
                id="customer-terms-checkbox"
                checked={customerTermsAgreed} 
                onChange={(e) => setCustomerTermsAgreed(e.target.checked)} 
                style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer', ...(signupMissing.includes('terms') ? { outline: '2px solid var(--danger-text)', outlineOffset: '1px' } : {}) }}
              />
              <label htmlFor="customer-terms-checkbox" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {t('I agree to the ', 'मैं ', 'আমি ')}
                <span onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowTermsModal(true); }} style={{ color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}>{t('Terms & Conditions', 'नियम और शर्तें', 'নিয়ম ও শর্তাবলী')}</span>
                {t(' and ', ' और ', ' এবং ')}
                <span onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowPrivacyPolicyModal(true); }} style={{ color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}>{t('Privacy Policy', 'गोपनीयता नीति', 'গোপনীয়তা নীতি')}</span>
                {t('', ' से सहमत हूँ।', ' তে সম্মত।')}
              </label>
            </div>
            {renderMissing('terms')}

            <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
              <input 
                type="checkbox" 
                id="customer-whatsapp-optin-checkbox"
                data-testid="customer-whatsapp-optin-checkbox"
                checked={customerWhatsappOptIn} 
                onChange={(e) => setCustomerWhatsappOptIn(e.target.checked)} 
                style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }}
              />
              <label htmlFor="customer-whatsapp-optin-checkbox" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {t('Send order updates on WhatsApp', 'व्हाट्सएप पर ऑर्डर अपडेट प्राप्त करें', 'হোয়াটসঅ্যাপে অর্ডার আপডেট পান')}
              </label>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={resetAuthForm}>← {t('Back', 'वापस', 'ফিরে')}</button>
              <div style={{ flex: 2, position: 'relative' }}>
                <button 
                  id="signup-customer-submit-btn"
                  className="btn btn-accent" 
                  onClick={handleCustomerRegister}
                  disabled={signupSubmitting}
                  style={{ width: '100%', height: '100%' }}
                >
                  {signupSubmitLabel(t('Create Account', 'खाता बनाएं', 'অ্যাকাউন্ট তৈরি'))}
                </button>
              </div>
            </div>
          </>
        ) : (isStockistApp && showStockistSignup) ? (
          /* Stockist Sign Up Flow */
          <>
            <div style={{ background: 'var(--warning-glow)', padding: '0.75rem', borderRadius: '6px', border: '1px solid rgba(245,158,11,0.2)', fontSize: '0.75rem', textAlign: 'center' }}>
              <Store size={14} style={{ color: 'var(--warning-text)', marginRight: '0.35rem', verticalAlign: 'middle' }} />
              {t('Register Local Shop (KYC Required)', 'स्थानीय दुकान पंजीकरण (KYC आवश्यक)', 'স্থানীয় দোকান নিবন্ধন (KYC প্রয়োজন)')}{signupIdentifierValue ? `: ${signupIdentifierValue}` : ''}
            </div>
            {signupIdentifierType === 'email' ? renderSignupEmailField() : renderSignupPhoneField()}
            <div className="input-group">
              <label className="input-label">{t('Owner Name', 'मालिक का नाम', 'মালিকের নাম')}</label>
              <input id="signup-name-input" type="text" placeholder={t('e.g. Rafiq Ahmed', 'जैसे: रफ़ीक अहमद', 'যেমন: রফিক আহমেদ')} className="text-input" style={missingBorder('name')} value={regName} onChange={e => setRegName(e.target.value)} />
              {renderMissing('name')}
            </div>
            {signupIdentifierType === 'email' ? renderSignupPhoneField() : renderSignupEmailField()}
            <div className="input-group">
              <label className="input-label">{t('Shop Name', 'दुकान का नाम', 'দোকানের নাম')}</label>
              <input id="signup-shop-name-input" type="text" placeholder={t('e.g. Ahmed General Store', 'जैसे: अहमद जनरल स्टोर', 'যেমন: আহমেদ জেনারেল স্টোর')} className="text-input" style={missingBorder('shopName')} value={regShopName} onChange={e => setRegShopName(e.target.value)} />
              {renderMissing('shopName')}
            </div>
            <div className="input-group">
              <label className="input-label">{t('Region', 'क्षेत्र', 'অঞ্চল')}</label>
              <select id="signup-region-select" className="text-input" style={missingBorder('region')} value={regRegion} onChange={e => setRegRegion(e.target.value)}>
                <option value="">{t('Select Region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                {regions.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              {renderMissing('region')}
              {regions.length === 0 && (
                <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  {t('No service areas are available yet. Please check back soon.', 'कोई सेवा क्षेत्र अभी उपलब्ध नहीं है। कृपया जल्द ही पुनः प्रयास करें।', 'এখনও কোনো পরিষেবা ক্ষেত্র উপলব্ধ নেই। দয়া করে শীঘ্রই আবার পরীক্ষা করুন।')}
                </p>
              )}
            </div>
            <div className="input-group">
              <label className="input-label">{t('KYC Document Type', 'KYC दस्तावेज़ प्रकार', 'KYC ডকুমেন্ট ধরন')} *</label>
              <select id="signup-kyc-type-select" className="text-input" style={missingBorder('kycType')} value={regKycType2} onChange={e => { setRegKycType2(e.target.value); setAadhaarDigits(''); setAadhaarDisplay(''); setAadhaarError(''); setRegKycNumber2(''); }}>
                <option value="Aadhaar">{t('Aadhaar Card', 'आधार कार्ड', 'আধার কার্ড')}</option>
                <option value="Voter ID">{t('Voter ID', 'वोटर आईडी', 'ভোটার আইডি')}</option>
                <option value="Trade License">{t('Trade License', 'ट्रेड लाइसेंस', 'ট্রেড লাইসেন্স')}</option>
              </select>
              {renderMissing('kycType')}
            </div>
            {regKycType2 === 'Aadhaar' ? (
              <div className="input-group">
                <label className="input-label">{t('Aadhaar Number', 'आधार नंबर', 'আধার নম্বর')} *</label>
                <input 
                  id="signup-id-number-input"
                  type="text" 
                  placeholder="1234-5678-9012" 
                  className="text-input" 
                  style={missingBorder('idNumber')}
                  value={aadhaarDisplay} 
                  onChange={onAadhaarChange} 
                  maxLength={14}
                />
                {renderMissing('idNumber')}
                {aadhaarError && <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>{aadhaarError}</p>}
              </div>
            ) : (
              <div className="input-group">
                <label className="input-label">{t('Document ID Number', 'दस्तावेज़ नंबर', 'ডকুমেন্ট নম্বর')} *</label>
                <input 
                  id="signup-id-number-input"
                  type="text" 
                  placeholder={t('Enter ID Number', 'आईडी दर्ज करें', 'আইডি লিখুন')} 
                  className="text-input" 
                  style={missingBorder('idNumber')}
                  value={regKycNumber2} 
                  maxLength={regKycType2 === 'PAN' || regKycType2 === 'Voter ID' ? 10 : regKycType2 === 'Driving Licence' ? 16 : 20} 
                  onChange={e => {
                    const norm = String(regKycType2 || '').toUpperCase();
                    let val = e.target.value.trim();
                    if (norm.includes('PAN') || norm.includes('VOTER') || norm.includes('DRIV')) {
                      val = val.toUpperCase();
                    }
                    setRegKycNumber2(val);
                  }} 
                />
                {renderMissing('idNumber')}
              </div>
            )}
            <div className="input-group">
              <label className="input-label">{t('Document Photo', 'दस्तावेज़ फोटो', 'ডকুমেন্ট ফটো')} *</label>
              <input 
                id="signup-doc-photo-input"
                type="file" 
                accept="image/*" 
                className="text-input" 
                style={missingBorder('docPhoto')}
                onChange={e => setRegDocPhoto(e.target.files ? e.target.files[0] : null)} 
              />
              {renderMissing('docPhoto')}
              {!regDocPhoto && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '0.25rem' }}>
                  {t('Photo upload is required for verification', 'सत्यापन के लिए फोटो अपलोड आवश्यक है', 'যাচাইয়ের জন্য ছবি আপলোড বাধ্যতামূলক')}
                </p>
              )}
            </div>
            <div className="input-group">
              <label className="input-label">{t('Shop Address', 'दुकान का पता', 'দোকানের ঠিকানা')} *</label>
              <input id="signup-address-input" type="text" placeholder={t('e.g. Shop 5, Market Road', 'जैसे: दुकान 5, मार्केट रोड', 'যেমন: দোকান ৫, মার্কেট রোড')} className="text-input" style={missingBorder('address')} value={regAddress} onChange={e => setRegAddress(e.target.value)} />
              {renderMissing('address')}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--accent)', background: 'var(--success-glow)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '0.5rem', margin: '0.5rem 0' }}>
              {t(
                'Please enter these details carefully. You cannot change them yourself later. To correct any detail, you\'ll need to contact Beniffy support.',
                'कृपया ये विवरण सावधानी से भरें। आप इन्हें बाद में स्वयं नहीं बदल सकते। किसी भी विवरण को ठीक करने के लिए आपको Beniffy सहायता से संपर्क करना होगा।',
                'অনুগ্রহ করে এই বিবরণগুলি সাবধানে লিখুন। আপনি পরে নিজে এগুলি পরিবর্তন করতে পারবেন না। কোনো বিবরণ সংশোধন করতে Beniffy সহায়তার সাথে যোগাযোগ করতে হবে।'
              ).replace('পঞ্চাশ', 'পারবেন না')}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={resetAuthForm}>← {t('Back', 'वापस', 'ফিরে')}</button>
              <button 
                id="signup-stockist-submit-btn"
                className="btn btn-accent" 
                style={{ flex: 2 }} 
                onClick={handleStockistRegister}
                disabled={signupSubmitting}
              >
                {signupSubmitLabel(t('Submit for KYC Review', 'KYC समीक्षा सबमिट', 'KYC পর্যালোচনায় জমা'))}
              </button>
            </div>
          </>
        ) : (
          <>
            <div style={{ background: 'var(--primary-glow)', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.8rem', textAlign: 'center', color: 'var(--text-main)', marginBottom: '1rem' }} data-testid="otp-sent-banner">
              {otpDeliveryInfo?.channel === 'email' ? (
                <>
                  {t('OTP sent by email to', 'ईमेल द्वारा OTP भेजा गया', 'ইমেলের মাধ্যমে OTP পাঠানো হয়েছে')}{' '}
                  <strong>{otpDeliveryInfo?.destination || loginPhone}</strong>
                </>
              ) : (
                <>
                  {t('OTP sent via SMS to', 'एसएमएस द्वारा OTP भेजा गया', 'এসএমএসের মাধ্যমে OTP পাঠানো হয়েছে')}{' '}
                  <strong>{otpDeliveryInfo?.destination || loginPhone}</strong>
                </>
              )}
              {demoOtpMode && <span> · {t('Demo code', 'डेमो कोड', 'ডেমো কোড')}: <strong>123456</strong></span>}
            </div>
            <div className="input-group">
              <label className="input-label">{t('Enter 6-Digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')}</label>
              <OtpInput 
                length={6}
                placeholder={t('Enter 6-digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')} 
                className="text-input otp-input" 
                value={loginOtp}
                onChange={e => setLoginOtp(e.target.value)}
                style={{ textAlign: 'center', letterSpacing: '0.5em', fontSize: '1.2rem', fontWeight: 'bold' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setOtpSent(false)}>{t('Back', 'वापस', 'ফিরে')}</button>
              <button className="btn" style={{ flex: 2 }} onClick={handleVerifyOtp}>{t('Verify & Login', 'सत्यापित करें और लॉगिन करें', 'যাচাই করুন এবং লগইন করুন')}</button>
            </div>
            <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
              {otpDeliveryInfo?.channel === 'email' ? (
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', padding: '0.2rem' }}
                  onClick={() => handleSendOtp('sms')}
                  data-testid="resend-otp-by-sms-btn"
                >
                  {t('Send code via SMS instead', 'इसके बजाय एसएमएस द्वारा कोड भेजें', 'এর পরিবর্তে এসএমএসের মাধ্যমে কোড পাঠান')}
                </button>
              ) : (
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', padding: '0.2rem' }}
                  onClick={() => handleSendOtp('email')}
                  data-testid="resend-otp-by-email-btn"
                >
                  {t('Send code by email instead', 'इसके बजाय ईमेल द्वारा कोड भेजें', 'এর পরিবর্তে ইমেলের মাধ্যমে কোড পাঠান')}
                </button>
              )}
            </div>

            {/* Don't have an account? */}
            {!isAdminApp && (
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '0.5rem' }}>
                  {t("Don't have an account?", "खाता नहीं है?", "অ্যাকাউন্ট নেই?")}
                </p>
                {isCustomerApp && renderCustomerSignupBtn()}
                {isStockistApp && renderStockistSignupBtn()}
              </div>
            )}
          </>
        )}
      </div>
    );
}
