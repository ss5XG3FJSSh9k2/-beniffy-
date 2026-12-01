import React from 'react';
import { AppSplash } from '../../components/AppSplash';
import { BarChart2, Bell, Clock, LogOut, MapPin, MessageSquare, Package, Phone, Store, User } from 'lucide-react';
import { LeaveGuardModal } from '../../components/LeaveGuardModal';
import { ModalLayer } from '../../components/ModalLayer';
import { PanelErrorBoundary } from '../../components/PanelErrorBoundary';
import { UnsavedChangesBar } from '../../components/UnsavedChangesBar';
import { getServiceTypeLabel } from '../../lib/services';
import { formatNotificationTitle, formatNotificationBody } from '../../lib/notification-text';
import { useApp } from '../../context/AppContext';
import PartnerAuthForm from './PartnerAuthForm';
import PartnerDashboard from './PartnerDashboard';
import PartnerQueue from './PartnerQueue';
import PartnerPackages from './PartnerPackages';
import PartnerRegions from './PartnerRegions';
import PartnerFeedback from './PartnerFeedback';
import PartnerProfile from './PartnerProfile';

export default function PartnerView() {
  const {
    allSystemRegions, costError, currentUser, deactWarnModal, deactWarnPackages, deactWarnRowId, disputeReasonText, editingPkg, fbCategory, fbDescription, fbFulfilledRedemptions, fbRedemptionId, fbSubject, fbTypeRadio, fetchPartnerDashboard, fetchPartnerFeedback, fetchPartnerPackages, fetchPartnerProfile, fetchPartnerQueue, fetchPartnerRegions, fulfillNotes, handleAddRegion, handleCostToPartnerChange, handleDeactivateRegion, handleDiscardPartnerProfile, handleDisputeRedemption, handleFaceValueChange, handleFulfillRedemption, handleMarkNotificationsRead, handleNotificationClick, handlePartnerLogout, handlePartnerTabClick, handlePointCostChange, handleSavePackage, handleSavePartnerFeedback, handleSavePartnerProfile, isPartnerDirty, lang, newRegionId, newRegionServiceTypes, partnerAppTab, partnerData, partnerLeaveGuard, partnerNotifList, partnerRegionsList, pkgActiveRegions, pkgCostToPartner, pkgDesc, pkgDurationDays, pkgDurationMode, pkgFaceValue, pkgName, pkgPointCost, pkgServiceType, resolve, savingPartnerProfile, selectedDisputeItem, selectedFeedbackDetail, selectedFulfillItem, setDeactWarnModal, setDisputeReasonText, setFbCategory, setFbDescription, setFbRedemptionId, setFbSubject, setFbTypeRadio, setFulfillNotes, setNewRegionId, setNewRegionServiceTypes, setPhoneEl, setPkgActiveRegions, setPkgCostTouched, setPkgDesc, setPkgDurationDays, setPkgDurationMode, setPkgName, setPkgServiceType, setShowAddRegionModal, setShowDisputeModal, setShowFeedbackDetailModal, setShowFulfillModal, setShowNewFeedbackModal, setShowNotifDropdown, setShowPkgModal, setSplash, showAddRegionModal, showDisputeModal, showFeedbackDetailModal, showFulfillModal, showNewFeedbackModal, showNotifDropdown, showPkgModal, splash, t, themes, unreadNotifCount
  } = useApp();
    if (!currentUser || currentUser.role !== 'PARTNER_ADMIN') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
          <div className="perspective-banner"><span>{t('Partner Hub', 'पार्टनर हब', 'পার্টনার হাব')}: {t('Not logged in', 'लॉग इन नहीं है', 'লগইন করা নেই')}</span></div>
          <div className="phone-mockup" ref={setPhoneEl} data-theme={resolve(themes.partner)}>
            <div className="phone-screen">
              {splash.app === 'partner' && <AppSplash theme={resolve(themes.partner)} key={splash.key} role="PARTNER" onDone={() => setSplash(s => ({ ...s, app: null }))} />}
              <PartnerAuthForm />
            </div>
          </div>
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
        {/* Perspective Banner */}
        <div className="perspective-banner">
          <span><Store size={14} style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'middle' }} /> {t('Partner Hub', 'पार्टनर हब', 'পার্টনার হাব')}: {partnerData?.display_name || partnerData?.name || t('Partner Account', 'पार्टनर खाता', 'পার্টনার অ্যাকাউন্ট')}</span>
        </div>

        <div className="phone-mockup" ref={setPhoneEl} data-theme={resolve(themes.partner)}>
          <div className="phone-screen" style={{ minHeight: '550px', display: 'flex', flexDirection: 'column' }}>
            
            {/* Header */}
            <div style={{ padding: '0.75rem 1rem', background: 'var(--surface-overlay)', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '0.95rem', margin: 0 }}>{t('Welcome,', 'स्वागत है,', 'স্বাগতম,')} {partnerData?.display_name || partnerData?.name}</h3>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{partnerData?.contact_email || partnerData?.contact_phone}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {/* Notifications Bell */}
                <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => setShowNotifDropdown(!showNotifDropdown)}>
                  <Bell size={20} style={{ color: unreadNotifCount > 0 ? 'var(--primary)' : 'var(--text-muted)' }} />
                  {unreadNotifCount > 0 && (
                    <span style={{ position: 'absolute', top: '-4px', right: '-6px', background: 'var(--danger-bg)', color: 'var(--danger-text)', borderRadius: '50%', padding: '0.1rem 0.35rem', fontSize: '0.6rem', fontWeight: 'bold' }}>
                      {unreadNotifCount}
                    </span>
                  )}
                </div>
                <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }} onClick={handlePartnerLogout}>
                  <LogOut size={12} /> {t('Log out', 'लॉग आउट', 'লগ আউট')}
                </button>
              </div>
            </div>

            {/* Notifications Dropdown Modal / Popup */}
            {showNotifDropdown && (
              <div style={{ padding: '0.75rem', background: 'var(--bg-surface-elevated)', borderBottom: '2px solid var(--primary)', fontSize: '0.8rem', position: 'relative', zIndex: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <strong>{t('Notifications', 'सूचनाएं', 'বিজ্ঞপ্তি')} ({partnerNotifList.length})</strong>
                  <button className="btn btn-secondary" style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem' }} onClick={() => handleMarkNotificationsRead([], true)}>
                    {t('Mark all as read', 'सभी को पढ़ा चिह्नित करें', 'সব পঠিত হিসেবে চিহ্নিত করুন')}
                  </button>
                </div>
                <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {partnerNotifList.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => handleNotificationClick(n)}
                      style={{ padding: '0.4rem', borderBottom: '1px dashed var(--border-color)', cursor: 'pointer', background: n.is_read ? 'transparent' : 'var(--primary-glow)' }}
                    >
                      <div style={{ fontWeight: 'bold', fontSize: '0.75rem' }}>{formatNotificationTitle(n.title, t)} {!n.is_read && <span style={{ color: 'var(--danger-text)' }}>●</span>}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {formatNotificationBody(n.body, t)}
                        {(n.customer_phone || n.phone) && (
                          <div style={{ marginTop: '0.25rem' }}>
                            <a href={`tel:${n.customer_phone || n.phone}`} className="btn btn-secondary" style={{ fontSize: '0.6rem', padding: '0.15rem 0.4rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} onClick={e => e.stopPropagation()}>
                              <Phone size={11} /> {t('Call', 'कॉल करें', 'কল করুন')}
                            </a>
                          </div>
                        )}
                      </div>
                      <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'right' }}>{new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                  ))}
                  {partnerNotifList.length === 0 && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0.5rem' }}>{t('No notifications.', 'कोई सूचना नहीं है।', 'কোনো বিজ্ঞপ্তি নেই।')}</div>}
                </div>
              </div>
            )}

            {/* Main Content Area */}
            <div style={{ flex: 1, padding: '1rem', overflowY: 'auto' }}>
              
              {/* TAB 1: DASHBOARD */}
              <PartnerDashboard />
              <PartnerQueue />
              <PartnerPackages />
              <PartnerRegions />
              <PartnerFeedback />
              <PartnerProfile />
            </div>

            {/* Bottom Nav Bar (6 Tabs) */}
            <div className="phone-footer phone-bottom-nav" style={{ background: 'var(--bg-surface-elevated)', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-around', padding: '0.5rem 0' }}>
              <button className={`phone-nav-btn ${partnerAppTab === 'dashboard' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('dashboard', fetchPartnerDashboard)}>
                <BarChart2 size={16} />
                <span style={{ fontSize: '0.65rem' }}>{t('Dashboard', 'डैशबोर्ड', 'ড্যাশবোর্ড')}</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'queue' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('queue', fetchPartnerQueue)}>
                <Clock size={16} />
                <span style={{ fontSize: '0.65rem' }}>{t('Queue', 'कतार', 'সারি')}</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'packages' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('packages', fetchPartnerPackages)}>
                <Package size={16} />
                <span style={{ fontSize: '0.65rem' }}>{t('Packages', 'पैकेज', 'প্যাকেজ')}</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'regions' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('regions', fetchPartnerRegions)}>
                <MapPin size={16} />
                <span style={{ fontSize: '0.65rem' }}>{t('Regions', 'क्षेत्र', 'অঞ্চল')}</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'feedback' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('feedback', fetchPartnerFeedback)}>
                <MessageSquare size={16} />
                <span style={{ fontSize: '0.65rem' }}>{t('Feedback', 'प्रतिक्रिया', 'মতামত')}</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'profile' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('profile', fetchPartnerProfile)}>
                <User size={16} />
                <span style={{ fontSize: '0.65rem' }}>{t('Profile', 'प्रोफ़ाइल', 'প্রোফাইল')}</span>
              </button>
            </div>

          </div>

          {/* Unsaved changes bar */}
          <UnsavedChangesBar
            isDirty={partnerAppTab === 'profile' && isPartnerDirty}
            saving={savingPartnerProfile}
            onSave={handleSavePartnerProfile}
            onDiscard={handleDiscardPartnerProfile}
            t={t}
          />

          {/* Leave Guard Modal */}
          <LeaveGuardModal
            show={partnerLeaveGuard.showModal}
            onAction={partnerLeaveGuard.handleAction}
            saving={savingPartnerProfile}
            t={t}
          />
        </div>

        {/* FULFILL MODAL */}
        {showFulfillModal && selectedFulfillItem && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '400px' }}>
              <PanelErrorBoundary t={t}>
              <h4>{t('Confirm Activation', 'सक्रियकरण की पुष्टि करें', 'সক্রিয়করণ নিশ্চিত করুন')}</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {t('Confirm you\'ve activated the package for customer', 'पुष्टि करें कि आपने पैकेज सक्रिय कर दिया है', 'প্যাকেজ সক্রিয় নিশ্চিত করুন')} <strong>{selectedFulfillItem.package_name}</strong> {t('for', 'के लिए', 'জন্য')} <strong>{selectedFulfillItem.customer_name}</strong> ({selectedFulfillItem.customer_phone})?
              </p>
              <div className="input-group">
                <label className="input-label">{t('Optional Partner Notes', 'वैकल्पिक पार्टनर नोट्स', 'ঐচ্ছিক পার্টনার নোট')}</label>
                <textarea className="text-input" placeholder={t('e.g. Account activated for July', 'जैसे: जुलाई के लिए खाता सक्रिय किया गया', 'যেমন: জুলাই মাসের জন্য অ্যাকাউন্ট সক্রিয় করা হয়েছে')} value={fulfillNotes} onChange={e => setFulfillNotes(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleFulfillRedemption}>
                  {t('Mark as activated', 'सक्रिय चिह्नित करें', 'সক্রিয় হিসাবে চিহ্নিত করুন')}
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowFulfillModal(false)}>
                  {t('Cancel', 'रद्द करें', 'বাতিল')}
                </button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

        {/* DISPUTE MODAL */}
        {showDisputeModal && selectedDisputeItem && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '400px' }}>
              <PanelErrorBoundary t={t}>
              <h4>{t('Report a problem', 'समस्या की रिपोर्ट करें', 'সমস্যার রিপোর্ট করুন')}</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {t('Reporting problem for redemption by', 'के द्वारा रिडीम की गई समस्या की रिपोर्ट कर रहे हैं', 'দ্বারা রিডিম করা সমস্যার রিপোর্ট করছেন')} <strong>{selectedDisputeItem.customer_name}</strong>. {t('Provide a reason for admin review (min 10 chars):', 'एडमिन समीक्षा के लिए कारण बताएं (न्यूनतम 10 अक्षर):', 'অ্যাডমিন পর্যালোচনার জন্য কারণ দিন (কমপক্ষে ১০ টি অক্ষর):')}
              </p>
              <div className="input-group">
                <label className="input-label">{t('Dispute Reason *', 'विवाद का कारण *', 'বিরোধের কারণ *')}</label>
                <textarea className="text-input" placeholder={t('Reason for dispute (min 10 chars)...', 'विवाद का कारण (कम से कम 10 अक्षर)...', 'বিরোধের কারণ (কমপক্ষে ১০টি অক্ষর)...')} value={disputeReasonText} onChange={e => setDisputeReasonText(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-warning" style={{ flex: 1 }} onClick={handleDisputeRedemption}>
                  {t('Submit Dispute', 'विवाद जमा करें', 'বিরোধ জমা দিন')}
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowDisputeModal(false)}>
                  {t('Cancel', 'रद्द करें', 'বাতিল')}
                </button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

        {/* PACKAGE MODAL */}
        {showPkgModal && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '480px' }}>
              <PanelErrorBoundary t={t}>
              <h4>{editingPkg ? t('Edit Package', 'पैकेज संपादित करें', 'প্যাকেজ সম্পাদনা করুন') : t('Add Package', 'पैकेज जोड़ें', 'প্যাকেজ যোগ করুন')}</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem', marginBottom: '0.75rem' }}>
                {t('Packages are the rewards your customers can redeem with their loyalty points. Customers bound to you will see these in the app\'s Rewards section.', 'पैकेज वे इनाम हैं जिन्हें आपके ग्राहक अपने लॉयल्टी अंकों से ले सकते हैं। आपसे जुड़े ग्राहक इन्हें ऐप के इनाम सेक्शन में देखेंगे।', 'প্যাকেজ হলো সেই পুরস্কার যা আপনার গ্রাহকরা তাঁদের লয়্যালটি পয়েন্ট দিয়ে নিতে পারবেন। আপনার সাথে যুক্ত গ্রাহকরা অ্যাপের রিওয়ার্ডস বিভাগে এগুলি দেখবেন।')}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.5rem' }}>
                <div className="input-group">
                  <label className="input-label">{t('Package Name *', 'पैकेज का नाम *', 'প্যাকেজের নাম *')}</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>{t('What customers will see. Example: \'₹250 Cable Basic Monthly\'.', 'ग्राहकों को यही नाम दिखेगा। जैसे: \'₹250 Cable Basic Monthly\'।', 'গ্রাহকরা এটিই দেখবেন। যেমন: \'₹২৫০ কেবিল বেসিক মাসিক\'।')}</div>
                  <input type="text" className="text-input" value={pkgName} onChange={e => setPkgName(e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Description', 'विवरण', 'বিবরণ')}</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>{t('A short line about what\'s included. Optional.', 'इसमें क्या शामिल है, इसकी छोटी जानकारी। वैकल्पिक।', 'এতে কী কী থাকছে তার সংক্ষিপ্ত বিবরণ। ঐচ্ছিক।')}</div>
                  <textarea className="text-input" value={pkgDesc} onChange={e => setPkgDesc(e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Service Type', 'सेवा का प्रकार', 'পরিষেবার ধরন')}</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>{t('Which of your services this package delivers.', 'यह पैकेज आपकी कौन-सी सेवा देता है।', 'এই প্যাকেজটি আপনার কোন পরিষেবা দেয়।')}</div>
                  <select className="text-input" value={pkgServiceType} onChange={e => setPkgServiceType(e.target.value)}>
                    {(partnerData?.service_types || ['CABLE', 'BROADBAND']).map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', alignItems: 'start' }}>
                  <div className="input-group">
                    <label className="input-label" style={{ whiteSpace: 'nowrap' }}>{t('Face Value ₹ *', 'अंकित मूल्य ₹ *', 'ফেস ভ্যালু ₹ *')}</label>
                    <input 
                      type="number" 
                      inputMode="numeric" 
                      min="1" 
                      max="100000" 
                      step="1" 
                      onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} 
                      className="text-input" 
                      value={pkgFaceValue} 
                      onChange={handleFaceValueChange} 
                    />
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '0.25rem' }}>{t('The rupee value the customer perceives. What you\'d normally charge them for this.', 'ग्राहक को मिलने वाली रुपये की कीमत। सामान्यतः आप इसके लिए जितना शुल्क लेते हैं।', 'গ্রাহক যে টাকার মূল্য পাবেন। সাধারণত আপনি এর জন্য যা চার্জ করেন।')}</div>
                  </div>
                  <div className="input-group">
                    <label className="input-label" style={{ whiteSpace: 'nowrap' }}>{t('Cost to Partner ₹ *', 'पार्टनर की लागत ₹ *', 'পার্টনারের খরচ ₹ *')}</label>
                    <input 
                      type="number" 
                      inputMode="numeric" 
                      min="0" 
                      max="100000" 
                      step="1" 
                      onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} 
                      className="text-input" 
                      value={pkgCostToPartner} 
                      onChange={handleCostToPartnerChange}
                      onBlur={() => setPkgCostTouched(true)}
                    />
                    {costError && (
                      <div id="pkg-cost-error" className="field-error-text inline-error" style={{ color: 'var(--danger-text)', fontSize: '0.72rem', marginTop: '0.25rem' }}>
                        {costError}
                      </div>
                    )}
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '0.25rem' }}>{t('What it costs you to provide this. Must be less than the face value.', 'इसे देने में आपकी लागत। यह अंकित मूल्य से कम होनी चाहिए।', 'এটি দিতে আপনার যে খরচ হয়। এটি ফেস ভ্যালুর চেয়ে কম হতে হবে।')}</div>
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Point Cost *', 'अंक लागत *', 'পয়েন্ট খরচ *')}</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>{t('How many loyalty points a customer must spend to redeem this. Usually 1 point = ₹1, so equal to Face Value.', 'इसे लेने के लिए ग्राहक को कितने अंक खर्च करने होंगे। आम तौर पर 1 अंक = ₹1, यानी अंकित मूल्य के बराबर।', 'এটি নিতে গ্রাহককে কত পয়েন্ট খরচ করতে হবে। সাধারণত ১ পয়েন্ট = ₹১, অর্থাৎ ফেস ভ্যালুর সমান।')}</div>
                  <input 
                    type="number" 
                    inputMode="numeric" 
                    min="1" 
                    max="100000" 
                    step="1" 
                    onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} 
                    className="text-input" 
                    value={pkgPointCost} 
                    onChange={handlePointCostChange} 
                  />
                </div>
                
                <div className="input-group">
                  <label className="input-label">{t('Subscription Duration', 'सदस्यता अवधि', 'সাবস্ক্রিপশন সময়কাল')}</label>
                  <select className="text-input"
                    value={pkgDurationMode === 'custom' ? 'custom' : pkgDurationDays}
                    onChange={e => {
                      if (e.target.value === 'custom') {
                        setPkgDurationMode('custom');
                      } else {
                        setPkgDurationMode('preset');
                        setPkgDurationDays(e.target.value);
                      }
                    }}
                  >
                    <option value="30">{t('1 month (30 days)', '1 महीना (30 दिन)', '1 মাস (30 দিন)')}</option>
                    <option value="90">{t('3 months (90 days)', '3 महीने (90 दिन)', '3 মাস (90 দিন)')}</option>
                    <option value="180">{t('6 months (180 days)', '6 महीने (180 दिन)', '6 মাস (180 দিন)')}</option>
                    <option value="365">{t('1 year (365 days)', '1 साल (365 दिन)', '1 বছর (365 দিন)')}</option>
                    <option value="custom">{t('Custom…', 'कस्टम…', 'কাস্টম…')}</option>
                  </select>
                  {pkgDurationMode === 'custom' && (
                    <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <input
                        type="number"
                        className="text-input"
                        style={{ width: '90px' }}
                        min="1" max="3650"
                        step="1"
                        onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }}
                        placeholder={t('Days', 'दिन', 'দিন')}
                        value={pkgDurationDays}
                        onChange={e => setPkgDurationDays(e.target.value)}
                      />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('days', 'दिन', 'দিন')}</span>
                    </div>
                  )}
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                    {t('Customers can\'t redeem this package again until the duration ends.',
                       'ग्राहक अवधि समाप्त होने तक इस पैकेज को दोबारा रिडीम नहीं कर सकते।',
                       'সময়কাল শেষ না হওয়া পর্যন্ত গ্রাহকরা এই প্যাকেজটি পুনরায় রিডিম করতে পারবেন না।')}
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Active Regions', 'सक्रिय क्षेत्र', 'সক্রিয় অঞ্চল')}</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>{t('Tick the regions where you\'ll fulfill this package. Customers outside these regions won\'t see it.', 'उन क्षेत्रों को चुनें जहाँ आप यह पैकेज देंगे। बाहर के ग्राहकों को यह नहीं दिखेगा।', 'যে অঞ্চলগুলিতে আপনি এই প্যাকেজ দেবেন সেগুলি টিক দিন। বাইরের গ্রাহকরা এটি দেখতে পাবেন না।')}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.25rem' }}>
                    {(partnerRegionsList || []).filter(r => r.service_type === pkgServiceType).map(r => {
                      const rCode = r.region_id;
                      const checked = pkgActiveRegions.includes(rCode);
                      return (
                        <label key={r.id} style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <input 
                            type="checkbox" 
                            checked={checked} 
                            onChange={e => {
                              if (e.target.checked) setPkgActiveRegions(prev => [...prev, rCode]);
                              else setPkgActiveRegions(prev => prev.filter(c => c !== rCode));
                            }} 
                          />
                          {r.region_name || r.region_code || rCode} ({rCode})
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSavePackage}>{t('Save Package', 'पैकेज सहेजें', 'প্যাকেজ সংরক্ষণ করুন')}</button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowPkgModal(false)}>{t('Cancel', 'रद्द करें', 'বাতিল করুন')}</button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

        {/* ADD REGION MODAL */}
        {showAddRegionModal && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '400px' }}>
              <PanelErrorBoundary t={t}>
              <h4>{t('Add Service Region', 'सेवा क्षेत्र जोड़ें', 'পরিষেবা অঞ্চল যোগ করুন')}</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                <div className="input-group">
                  <label className="input-label">{t('Region', 'क्षेत्र', 'অঞ্চল')}</label>
                  <select className="text-input" value={newRegionId} onChange={e => setNewRegionId(e.target.value)}>
                    <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                    {allSystemRegions.map(r => (
                      <option key={r.id} value={r.id}>{r.name || r.id} ({r.code || r.id})</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="input-label" style={{ marginBottom: 0 }}>{t('Service Type', 'सेवा का प्रकार', 'পরিষেবার ধরন')}</label>
                    <div style={{ fontSize: '0.7rem' }}>
                      <a href="#" style={{ color: 'var(--primary)' }} onClick={(e) => { e.preventDefault(); setNewRegionServiceTypes(partnerData?.service_types || []); }}>{t('Select all', 'सभी चुनें', 'সব নির্বাচন করুন')}</a> | <a href="#" style={{ color: 'var(--primary)' }} onClick={(e) => { e.preventDefault(); setNewRegionServiceTypes([]); }}>{t('Clear', 'साफ़ करें', 'মুছুন')}</a>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.5rem' }}>
                    {(partnerData?.service_types || ['CABLE', 'BROADBAND']).map(st => {
                      const isAlreadyAdded = (partnerRegionsList || []).some(pr => pr.region_id === newRegionId && pr.service_type === st);
                      return (
                        <label key={st} style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem', color: isAlreadyAdded ? 'var(--text-muted)' : 'inherit' }}>
                          <input 
                            type="checkbox"
                            disabled={isAlreadyAdded}
                            checked={isAlreadyAdded ? false : newRegionServiceTypes.includes(st)}
                            onChange={(e) => {
                              if (e.target.checked) setNewRegionServiceTypes(prev => [...prev, st]);
                              else setNewRegionServiceTypes(prev => prev.filter(v => v !== st));
                            }}
                          />
                          {getServiceTypeLabel(st, lang)}
                          {isAlreadyAdded && <span style={{ fontSize: '0.65rem', marginLeft: 'auto' }}>({t('Already added', 'पहले से जुड़ा है', 'আগে থেকেই যোগ করা আছে')})</span>}
                        </label>
                      );
                    })}
                  </div>
                  {((partnerData?.service_types || []).every(st => (partnerRegionsList || []).some(pr => pr.region_id === newRegionId && pr.service_type === st)) && (partnerData?.service_types || []).length > 0) && (
                    <div style={{ fontSize: '0.7rem', color: 'var(--warning-text)', marginTop: '0.75rem', textAlign: 'center' }}>
                      {t('All your services are already added for this region.', 'इस क्षेत्र के लिए आपकी सभी सेवाएं पहले से जुड़ी हैं।', 'এই অঞ্চলের জন্য আপনার সব পরিষেবা আগেই যোগ করা হয়েছে।')}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button 
                  className="btn btn-primary" 
                  style={{ flex: 1 }} 
                  onClick={handleAddRegion}
                  disabled={
                    (partnerData?.service_types || []).every(st => (partnerRegionsList || []).some(pr => pr.region_id === newRegionId && pr.service_type === st)) ||
                    newRegionServiceTypes.filter(st => !(partnerRegionsList || []).some(pr => pr.region_id === newRegionId && pr.service_type === st)).length === 0
                  }
                >
                  {t('Add', 'जोड़ें', 'যোগ করুন')} {newRegionServiceTypes.filter(st => !(partnerRegionsList || []).some(pr => pr.region_id === newRegionId && pr.service_type === st)).length} {t('services', 'सेवाएं', 'টি পরিষেবা')}
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAddRegionModal(false)}>{t('Cancel', 'रद्द करें', 'বাতিল করুন')}</button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

        {/* REGION DEACTIVATION WARNING MODAL */}
        {deactWarnModal && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '400px' }}>
              <PanelErrorBoundary t={t}>
              <h4 style={{ color: 'var(--warning-text)' }}>{t('Region Referenced in Packages', 'पैकेज में यह क्षेत्र जुड़ा है', 'প্যাকেজে এই অঞ্চলটি যুক্ত আছে')}</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {t('Deactivating this region will also deactivate or update the following active packages:', 'इस क्षेत्र को बंद करने से ये सक्रिय पैकेज भी बंद या अपडेट हो जाएंगे:', 'এই অঞ্চলটি বন্ধ করলে নিচের সক্রিয় প্যাকেজগুলিও বন্ধ বা আপডেট হয়ে যাবে:')}
              </p>
              <ul style={{ fontSize: '0.75rem', color: 'var(--text-main)', paddingLeft: '1.25rem' }}>
                {deactWarnPackages.map(p => <li key={p.id}>{p.name}</li>)}
              </ul>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-warning" style={{ flex: 1 }} onClick={() => handleDeactivateRegion({ id: deactWarnRowId }, true)}>
                  {t('Confirm Deactivation', 'बंद करने की पुष्टि करें', 'বন্ধ করা নিশ্চিত করুন')}
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setDeactWarnModal(false)}>
                  {t('Cancel', 'रद्द करें', 'বাতিল করুন')}
                </button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

        {/* NEW FEEDBACK MODAL */}
        {showNewFeedbackModal && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '450px' }}>
              <PanelErrorBoundary t={t}>
              <h4>{t('Submit Feedback / Issue', 'प्रतिक्रिया / समस्या भेजें', 'মতামত / সমস্যা জানান')}</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                <div className="input-group">
                  <label className="input-label">{t('Type', 'प्रकार', 'ধরন')}</label>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem' }}>
                    <label><input type="radio" name="fbType" value="GENERAL" checked={fbTypeRadio === 'GENERAL'} onChange={() => setFbTypeRadio('GENERAL')} /> {t('General', 'सामान्य', 'সাধারণ')}</label>
                    <label><input type="radio" name="fbType" value="REDEMPTION" checked={fbTypeRadio === 'REDEMPTION'} onChange={() => setFbTypeRadio('REDEMPTION')} /> {t('About a Redemption', 'रिडेम्पशन के बारे में', 'রিডেম্পশন সংক্রান্ত')}</label>
                  </div>
                </div>
                {fbTypeRadio === 'REDEMPTION' && (
                  <div className="input-group">
                    <label className="input-label">{t('Select Fulfilled Redemption', 'पूरा हुआ रिडेम्पशन चुनें', 'সম্পন্ন রিডেম্পশন বেছে নিন')}</label>
                    <select className="text-input" value={fbRedemptionId} onChange={e => setFbRedemptionId(e.target.value)}>
                      <option value="">{t('-- Select Redemption --', '-- रिडेम्पशन चुनें --', '-- রিডেম্পশন নির্বাচন করুন --')}</option>
                      {fbFulfilledRedemptions.map(r => (
                        <option key={r.id} value={r.id}>{r.customer_name}: {r.package_name} (₹{r.face_value_rupees})</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="input-group">
                  <label className="input-label">{t('Category', 'श्रेणी', 'বিভাগ')}</label>
                  <select className="text-input" value={fbCategory} onChange={e => setFbCategory(e.target.value)}>
                    <option value="GENERAL">{t('General', 'सामान्य', 'সাধারণ')}</option>
                    <option value="CUSTOMER_ISSUE">{t('Customer Issue', 'ग्राहक समस्या', 'ক্রেতার সমস্যা')}</option>
                    <option value="TECHNICAL">{t('Technical', 'तकनीकी', 'প্রযুক্তিগত')}</option>
                    <option value="PAYMENT">{t('Payment', 'भुगतान', 'পেমেন্ট')}</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Subject *', 'विषय *', 'বিষয় *')}</label>
                  <input type="text" className="text-input" value={fbSubject} onChange={e => setFbSubject(e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Description (min 20 chars) *', 'विवरण (कम से कम 20 अक्षर) *', 'বিবরণ (কমপক্ষে ২০টি অক্ষর) *')}</label>
                  <textarea className="text-input" value={fbDescription} onChange={e => setFbDescription(e.target.value)} placeholder={t('Describe your feedback or issue...', 'अपनी प्रतिक्रिया या समस्या लिखें...', 'আপনার মতামত বা সমস্যা লিখুন...')} />
                  <div style={{ fontSize: '0.65rem', textAlign: 'right' }}>
                    {fbDescription.length} {t('/ 20 chars min', '/ कम से कम 20 अक्षर', '/ কমপক্ষে ২০ অক্ষর')}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSavePartnerFeedback}>{t('Submit Feedback', 'प्रतिक्रिया भेजें', 'মতামত পাঠান')}</button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowNewFeedbackModal(false)}>{t('Cancel', 'रद्द करें', 'বাতিল করুন')}</button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

        {/* FEEDBACK DETAIL MODAL */}
        {showFeedbackDetailModal && selectedFeedbackDetail && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '450px' }}>
              <PanelErrorBoundary t={t}>
              <h4>{t('Feedback Details', 'प्रतिक्रिया विवरण', 'মতামতের বিবরণ')}</h4>
              <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                <div><strong>{t('Subject:', 'विषय:', 'বিষয়:')}</strong> {selectedFeedbackDetail.subject}</div>
                <div><strong>{t('Category:', 'श्रेणी:', 'বিভাগ:')}</strong> <span className="badge badge-secondary">{selectedFeedbackDetail.category}</span></div>
                <div><strong>{t('Status:', 'स्थिति:', 'অবস্থা:')}</strong> <span className={`badge ${selectedFeedbackDetail.status === 'RESOLVED' ? 'badge-success' : 'badge-warning'}`}>{selectedFeedbackDetail.status}</span></div>
                <div><strong>{t('Description:', 'विवरण:', 'বিবরণ:')}</strong></div>
                <div style={{ background: 'var(--surface-overlay)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}>{selectedFeedbackDetail.description}</div>
                {selectedFeedbackDetail.admin_notes && (
                  <>
                    <div><strong>{t('Admin Notes:', 'एडमिन नोट्स:', 'অ্যাডমিন নোট:')}</strong></div>
                    <div style={{ background: 'var(--badge-primary-bg)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--primary)' }}>{selectedFeedbackDetail.admin_notes}</div>
                  </>
                )}
              </div>
              <button className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => setShowFeedbackDetailModal(false)}>{t('Close', 'बंद करें', 'বন্ধ করুন')}</button>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

      </div>
    );
}
