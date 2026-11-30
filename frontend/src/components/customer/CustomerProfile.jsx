import React from 'react';
import { API_BASE } from '../../lib/api';
import { Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function CustomerProfile() {
  const {
    currentUser, customerAppTab, customerBindings, handleSaveProfile, lang, profileAddress, profileAvailablePartners, profileBroadbandPartnerId, profileCablePartnerId, profileHasBroadband, profileName, profileNoBroadband, profileNoCable, profileRegion, profileSaving, profileWhatsappOptIn, regions, setLang, setProfileAddress, setProfileBroadbandPartnerId, setProfileCablePartnerId, setProfileHasBroadband, setProfileName, setProfileNoBroadband, setProfileNoCable, setProfileRegion, setProfileWhatsappOptIn, setSelfServiceNewOtp, setSelfServiceNewPhone, setSelfServiceOtp, setSelfServiceOtpSent, setShowSelfServicePhoneModal, showToast, supportHours, supportPhone, t, themes, togglePhoneTheme
  } = useApp();
  return (
    <>
                  {customerAppTab === 'profile' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '6rem' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                        {t('My Profile', 'मेरा प्रोफाइल', 'আমার প্রোফাইল')}
                      </h3>

                      {/* Inactive Provider Warning Banners */}
                      {(() => {
                        const activeCableId = customerBindings?.cable_partner_id;
                        const activeBroadbandId = customerBindings?.broadband_partner_id;
                        const cablePartnerObj = activeCableId ? (profileAvailablePartners.cable || []).find(p => p.id === activeCableId) : null;
                        const broadbandPartnerObj = activeBroadbandId ? (profileAvailablePartners.broadband || []).find(p => p.id === activeBroadbandId) : null;

                        const isCableInactive = activeCableId && !cablePartnerObj;
                        const isBroadbandInactive = activeBroadbandId && !broadbandPartnerObj;

                        return (
                          <>
                            {isCableInactive && (
                              <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger)', color: 'var(--danger-text)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.75rem' }}>
                                {t(
                                  'Your cable provider is currently inactive. Please choose a different provider or wait for their status to update.',
                                  'आपका केबल प्रदाता वर्तमान में निष्क्रिय है। कृपया एक अलग प्रदाता चुनें या उनकी स्थिति अपडेट होने की प्रतीक्षा करें।',
                                  'আপনার ক্যাবল প্রদানকারী বর্তমানে নিষ্ক্রিয়। অনুগ্রহ করে অন্য প্রদানকারী চয়ন করুন বা তাদের স্ট্যাটাস আপডেট হওয়ার অপেক্ষা করুন।'
                                )}
                              </div>
                            )}
                            {isBroadbandInactive && (
                              <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger)', color: 'var(--danger-text)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.75rem' }}>
                                {t(
                                  'Your broadband provider is currently inactive. Please choose a different provider or wait for their status to update.',
                                  'आपका ब्रॉडबैंड प्रदाता वर्तमान में निष्क्रिय है। कृपया एक अलग प्रदाता चुनें या उनकी स्थिति अपडेट होने की प्रतीक्षा करें।',
                                  'আপনার ব্রডব্যান্ড প্রদানকারী বর্তমানে নিষ্ক্রিয়। অনুগ্রহ করে অন্য প্রদানকারী চয়ন করুন বা তাদের স্ট্যাটাস আপডেট হওয়ার অপেক্ষা করুন।'
                                )}
                              </div>
                            )}
                          </>
                        );
                      })()}

                      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                        <div className="input-group">
                          <label className="input-label">{t('Full Name', 'पूरा नाम', 'পুরো নাম')}</label>
                          <input
                            type="text"
                            className="text-input"
                            value={profileName}
                            onChange={e => setProfileName(e.target.value)}
                          />
                        </div>

                        <div className="input-group">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <label className="input-label">{t('Phone Number', 'फ़ोन नंबर', 'ফোন নম্বর')}</label>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ padding: '0.15rem 0.4rem', fontSize: '0.65rem' }}
                              onClick={() => { setSelfServiceNewPhone(''); setSelfServiceOtp(''); setSelfServiceNewOtp(''); setSelfServiceOtpSent(false); setShowSelfServicePhoneModal(true); }}
                            >
                              {t('Change Phone Number', 'फ़ोन नंबर बदलें', 'ফোন নম্বর পরিবর্তন করুন')}
                            </button>
                          </div>
                          <input
                            type="text"
                            className="text-input"
                            disabled
                            readOnly
                            value={currentUser.phone}
                            style={{ opacity: 0.7, cursor: 'not-allowed' }}
                          />
                        </div>

                        <div className="input-group">
                          <label className="input-label">{t('Region', 'क्षेत्र', 'অঞ্চল')}</label>
                          <select className="text-input"
                            value={profileRegion || currentUser?.region_id || ''}
                            onChange={async (e) => {
                              const newReg = e.target.value;
                              if (!newReg) return;
                              setProfileRegion(newReg);
                              try {
                                const res = await fetch(`${API_BASE}/customer/region-change`, {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ user_id: currentUser.id, new_region_id: newReg })
                                });
                                const data = await res.json().catch(() => ({}));
                                if (res.ok) {
                                  currentUser.region_id = newReg;
                                  if (data.cleared_partner_name) {
                                    showToast(
                                      t(
                                        `Region updated. Your binding with ${data.cleared_partner_name} was cleared as they do not serve the new area.`,
                                        `क्षेत्र अपडेट हो गया। ${data.cleared_partner_name} के साथ आपका जुड़ाव हटा दिया गया है क्योंकि वे नए क्षेत्र में सेवा नहीं देते हैं।`,
                                        `অঞ্চল আপডেট হয়েছে। ${data.cleared_partner_name}-এর সাথে আপনার সংযোগ সরানো হয়েছে কারণ তাঁরা নতুন এলাকায় পরিষেবা দেন না।`
                                      ),
                                      'warning'
                                    );
                                  } else {
                                    showToast(t('Region updated successfully', 'क्षेत्र सफलतापूर्वक अपडेट हो गया', 'অঞ্চল সফলভাবে আপডেট হয়েছে'), 'success');
                                  }
                                } else {
                                  showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
                                }
                              } catch (err) {
                                showToast(t('Network error updating region', 'क्षेत्र अपडेट करने में नेटवर्क त्रुटि', 'অঞ্চল আপডেট করতে নেটওয়ার্ক সমস্যা'), 'error');
                              }
                            }}
                          >
                            {!(profileRegion || currentUser?.region_id) && (
                              <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                            )}
                            {regions.map(r => (
                              <option key={r.id} value={r.id}>{r.name}</option>
                            ))}
                          </select>
                          <p style={{ fontSize: '0.65rem', marginTop: '0.35rem', lineHeight: 1.35 }}>
                            {t(
                              "Changing your region means you'll see shops and offers from the new area. Your points stay with you. Any partner you've selected may not serve the new region. You may need to choose again.",
                              "अपना क्षेत्र बदलने का अर्थ है कि आप नए क्षेत्र की दुकानें और ऑफ़र देखेंगे। आपके पॉइंट्स आपके पास ही रहेंगे। आपका चुना गया पार्टनर नए क्षेत्र में सेवा न दे सके। आपको पुनः चयन करना पड़ सकता है।",
                              "আপনার অঞ্চল পরিবর্তন করার অর্থ হলো আপনি নতুন অঞ্চলের দোকান এবং অফার দেখতে পাবেন। আপনার পয়েন্ট আপনার কাছেই থাকবে। আপনার নির্বাচিত পার্টনার নতুন অঞ্চলে পরিষেবা না-ও দিতে পারে। আপনাকে পুনরায় নির্বাচন করতে হতে পারে।"
                            )}
                          </p>
                        </div>

                        <div className="input-group">
                          <label className="input-label">{t('Delivery Address', 'डिलीवरी पता', 'ডেলিভারি ঠিকানা')}</label>
                          <textarea
                            className="text-input"
                            style={{ height: '60px', fontSize: '0.8rem' }}
                            value={profileAddress}
                            onChange={e => setProfileAddress(e.target.value)}
                          />
                        </div>

                        {/* Cable Operator Selection */}
                        <div className="input-group">
                          <label className="input-label" style={{ fontWeight: 'bold', color: 'var(--primary)' }}>
                            {t('CHOOSE YOUR LOCAL CABLE OPERATOR', 'अपने स्थानीय केबल ऑपरेटर को चुनें', 'আপনার স্থানীয় কেবল অপারেটর বাছুন')}
                          </label>
                          <select className="text-input"
                            value={profileNoCable ? 'NOT_LISTED' : (profileCablePartnerId || '')}
                            onChange={e => {
                              const val = e.target.value;
                              if (val === 'NOT_LISTED') {
                                setProfileNoCable(true);
                                setProfileCablePartnerId('');
                              } else {
                                setProfileNoCable(false);
                                setProfileCablePartnerId(val);
                              }
                            }}
                          >
                            <option value="">{t('Select', 'चुनें', 'নির্বাচন করুন')}</option>
                            {(profileAvailablePartners.cable || []).map(p => (
                              <option key={p.id} value={p.id}>{p.display_name}</option>
                            ))}
                            <option value="NOT_LISTED">
                              {t("My provider isn't listed yet", "मेरा प्रदाता अभी सूचीबद्ध नहीं है", "আমার প্রদানকারী এখনও তালিকাভুক্ত নয়")}
                            </option>
                          </select>
                        </div>

                        {/* Broadband Operator Selection */}
                        <div className="input-group">
                          <label className="input-label" style={{ fontWeight: 'bold' }}>
                            {t('Do you have a local internet/wi-fi provider?', 'क्या आपके पास स्थानीय इंटरनेट/वाई-फाई प्रदाता है?', 'আপনার কি কোনো স্থানীয় ইন্টারনেট/ওয়াই-ফাই প্রদানকারী আছে?')}
                          </label>
                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem' }}>
                            <button
                              type="button"
                              className="btn"
                              aria-pressed={profileHasBroadband}
                              style={{
                                flex: 1,
                                background: profileHasBroadband ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                                color: profileHasBroadband ? 'var(--on-primary)' : 'var(--text-main)',
                                border: `1px solid ${profileHasBroadband ? 'var(--primary)' : 'var(--border-color)'}`,
                                fontWeight: profileHasBroadband ? 700 : 500
                              }}
                              onClick={() => {
                                setProfileHasBroadband(true);
                              }}
                            >
                              {t('Yes', 'हाँ', 'হ্যাঁ')}
                            </button>
                            <button
                              type="button"
                              className="btn"
                              aria-pressed={!profileHasBroadband}
                              style={{
                                flex: 1,
                                background: !profileHasBroadband ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                                color: !profileHasBroadband ? 'var(--on-primary)' : 'var(--text-main)',
                                border: `1px solid ${!profileHasBroadband ? 'var(--primary)' : 'var(--border-color)'}`,
                                fontWeight: !profileHasBroadband ? 700 : 500
                              }}
                              onClick={() => {
                                setProfileHasBroadband(false);
                                setProfileBroadbandPartnerId('');
                                setProfileNoBroadband(true);
                              }}
                            >
                              {t('No', 'नहीं', 'না')}
                            </button>
                          </div>

                          {profileHasBroadband && (
                            <div style={{ marginTop: '0.5rem' }}>
                              <select className="text-input"
                                value={profileNoBroadband ? 'NOT_LISTED' : (profileBroadbandPartnerId || '')}
                                onChange={e => {
                                  const val = e.target.value;
                                  if (val === 'NOT_LISTED') {
                                    setProfileNoBroadband(true);
                                    setProfileBroadbandPartnerId('');
                                  } else {
                                    setProfileNoBroadband(false);
                                    setProfileBroadbandPartnerId(val);
                                  }
                                }}
                              >
                                <option value="">{t('Select', 'चुनें', 'নির্বাচন করুন')}</option>
                                {(profileAvailablePartners.broadband || []).map(p => (
                                  <option key={p.id} value={p.id}>{p.display_name}</option>
                                ))}
                                <option value="NOT_LISTED">
                                  {t("My provider isn't listed yet", "मेरा प्रदाता अभी सूचीबद्ध नहीं है", "আমার প্রদানকারী এখনও তালিকাভুক্ত নয়")}
                                </option>
                              </select>
                            </div>
                          )}
                        </div>

                        {/* Appearance Settings */}
                        <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                          <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>{t('Appearance', 'दिखावट', 'চেহারা')}</h4>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Theme', 'थीम', 'থিম')}</span>
                                                  <div style={{ display: 'flex', gap: '0' }}>
                        <button
                          type="button"
                          aria-pressed={themes.customer === 'system' || !themes.customer}
                          onClick={(e) => themes.customer !== 'system' && togglePhoneTheme('customer', 'system', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            background: themes.customer === 'system' || !themes.customer ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.customer === 'system' || !themes.customer ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '8px 0 0 8px',
                            cursor: 'pointer'
                          }}
                        >
                          {t('System', 'सिस्टम', 'সিস্টেম')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={themes.customer === 'light'}
                          onClick={(e) => themes.customer !== 'light' && togglePhoneTheme('customer', 'light', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            borderLeft: 'none',
                            background: themes.customer === 'light' ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.customer === 'light' ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '0',
                            cursor: 'pointer'
                          }}
                        >
                          {t('Light', 'रोशनी', 'হালকা')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={themes.customer === 'dark'}
                          onClick={(e) => themes.customer !== 'dark' && togglePhoneTheme('customer', 'dark', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            borderLeft: 'none',
                            background: themes.customer === 'dark' ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.customer === 'dark' ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '0 8px 8px 0',
                            cursor: 'pointer'
                          }}
                        >
                          {t('Dark', 'अंधेरा', 'অন্ধকার')}
                        </button>
                      </div>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Language', 'भाषा', 'ভাষা')}</span>
                            <div style={{ display: 'flex', gap: '0' }}>
                              <button
                                type="button"
                                aria-pressed={lang === 'en'}
                                onClick={() => setLang('en')}
                                style={{
                                  padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                                  border: '1px solid var(--border-color)',
                                  background: lang === 'en' ? 'var(--primary)' : 'var(--bg-surface)',
                                  color: lang === 'en' ? 'var(--on-primary)' : 'var(--text-main)',
                                  borderRadius: '8px 0 0 8px',
                                  cursor: 'pointer'
                                }}
                              >
                                {/* i18n-ignore: Native language name in language switcher */}
                                English
                              </button>
                              <button
                                type="button"
                                aria-pressed={lang === 'hi'}
                                onClick={() => setLang('hi')}
                                style={{
                                  padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                                  border: '1px solid var(--border-color)',
                                  borderLeft: 'none',
                                  background: lang === 'hi' ? 'var(--primary)' : 'var(--bg-surface)',
                                  color: lang === 'hi' ? 'var(--on-primary)' : 'var(--text-main)',
                                  borderRadius: '0',
                                  cursor: 'pointer'
                                }}
                              >
                                हिंदी
                              </button>
                              <button
                                type="button"
                                aria-pressed={lang === 'bn'}
                                onClick={() => setLang('bn')}
                                style={{
                                  padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                                  border: '1px solid var(--border-color)',
                                  borderLeft: 'none',
                                  background: lang === 'bn' ? 'var(--primary)' : 'var(--bg-surface)',
                                  color: lang === 'bn' ? 'var(--on-primary)' : 'var(--text-main)',
                                  borderRadius: '0 8px 8px 0',
                                  cursor: 'pointer'
                                }}
                              >
                                বাংলা
                              </button>
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0', borderTop: '1px solid var(--border-color)', marginTop: '0.5rem' }}>
                          <div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)' }}>
                              {t('WhatsApp order updates', 'व्हाट्सएप ऑर्डर अपडेट', 'হোয়াটসঅ্যাপ অর্ডার আপডেট')}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {t('Receive notifications for order status and pickup PIN', 'ऑर्डर स्थिति और पिकअप पिन के लिए सूचनाएं प्राप्त करें', 'অর্ডারের অবস্থা এবং পিকআপ পিনের জন্য বিজ্ঞপ্তি পান')}
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            data-testid="profile-whatsapp-optin-checkbox"
                            checked={Boolean(profileWhatsappOptIn)}
                            onChange={e => setProfileWhatsappOptIn(e.target.checked)}
                            style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }}
                          />
                        </div>

                        <button
                          className="btn btn-accent"
                          disabled={profileSaving}
                          onClick={handleSaveProfile}
                          style={{ marginTop: '0.5rem', width: '100%' }}
                        >
                          {profileSaving ? t('Saving...', 'सहेजा जा रहा है...', 'সংরক্ষণ করা হচ্ছে...') : t('Save Profile', 'प्रोफाइल सहेजें', 'প্রোফাইল সংরক্ষণ')}
                        </button>

                        <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', textAlign: 'center' }}>
                          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                            {t('Need help with an order or subscription?', 'ऑर्डर या सदस्यता में सहायता चाहिए?', 'অর্ডার বা সাবস্ক্রিপশনে সহায়তা প্রয়োজন?')}
                          </p>
                          {supportPhone ? (
                            <a 
                              href={`tel:${supportPhone.replace(/[\s\-()]/g, '')}`} 
                              className="btn btn-secondary" 
                              style={{ 
                                display: 'inline-flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                gap: '0.4rem', 
                                fontSize: '0.75rem', 
                                padding: '0.4rem 0.8rem',
                                textDecoration: 'none',
                                width: '100%'
                              }}
                            >
                              <Phone size={14} style={{ color: 'var(--accent)' }} />
                              {supportHours
                                ? t(
                                    `Call Beniffy support: ${supportPhone} (${supportHours})`,
                                    `बेनिफ़ी सहायता को कॉल करें: ${supportPhone} (${supportHours})`,
                                    `বেনিফি সহায়তায় কল করুন: ${supportPhone} (${supportHours})`
                                  )
                                : t(
                                    `Call Beniffy support: ${supportPhone}`,
                                    `बेनिफ़ी सहायता को कॉल करें: ${supportPhone}`,
                                    `বেনিফি সহায়তায় কল করুন: ${supportPhone}`
                                  )}
                            </a>
                          ) : (
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                              {t('Support details coming soon', 'सहायता विवरण जल्द ही उपलब्ध होंगे', 'সহায়তার বিশদ শীঘ্রই আসছে')}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

    </>
  );
}
