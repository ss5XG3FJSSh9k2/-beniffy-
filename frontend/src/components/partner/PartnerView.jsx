import React from 'react';
import { AppSplash } from '../../components/AppSplash';
import { BarChart2, Bell, Clock, LogOut, MapPin, MessageSquare, Package, Phone, Store, User } from 'lucide-react';
import { LeaveGuardModal } from '../../components/LeaveGuardModal';
import { ModalLayer } from '../../components/ModalLayer';
import { PanelErrorBoundary } from '../../components/PanelErrorBoundary';
import { UnsavedChangesBar } from '../../components/UnsavedChangesBar';
import { getServiceTypeLabel } from '../../lib/services';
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
    allSystemRegions, costError, currentUser, deactWarnModal, deactWarnPackages, deactWarnRowId, disputeReasonText, editingPkg, fbCategory, fbDescription, fbFulfilledRedemptions, fbRedemptionId, fbSubject, fbTypeRadio, fetchPartnerDashboard, fetchPartnerFeedback, fetchPartnerPackages, fetchPartnerProfile, fetchPartnerQueue, fetchPartnerRegions, fulfillNotes, handleAddRegion, handleCostToPartnerChange, handleDeactivateRegion, handleDiscardPartnerProfile, handleDisputeRedemption, handleFaceValueChange, handleFulfillRedemption, handleMarkNotificationsRead, handleNotificationClick, handlePartnerLogout, handlePartnerTabClick, handlePointCostChange, handleSavePackage, handleSavePartnerFeedback, handleSavePartnerProfile, isPartnerDirty, newRegionId, newRegionServiceTypes, partnerAppTab, partnerData, partnerLeaveGuard, partnerNotifList, partnerRegionsList, pkgActiveRegions, pkgCostToPartner, pkgDesc, pkgDurationDays, pkgDurationMode, pkgFaceValue, pkgName, pkgPointCost, pkgServiceType, resolve, savingPartnerProfile, selectedDisputeItem, selectedFeedbackDetail, selectedFulfillItem, setDeactWarnModal, setDisputeReasonText, setFbCategory, setFbDescription, setFbRedemptionId, setFbSubject, setFbTypeRadio, setFulfillNotes, setNewRegionId, setNewRegionServiceTypes, setPhoneEl, setPkgActiveRegions, setPkgCostTouched, setPkgDesc, setPkgDurationDays, setPkgDurationMode, setPkgName, setPkgServiceType, setShowAddRegionModal, setShowDisputeModal, setShowFeedbackDetailModal, setShowFulfillModal, setShowNewFeedbackModal, setShowNotifDropdown, setShowPkgModal, setSplash, showAddRegionModal, showDisputeModal, showFeedbackDetailModal, showFulfillModal, showNewFeedbackModal, showNotifDropdown, showPkgModal, splash, t, themes, unreadNotifCount
  } = useApp();
    if (!currentUser || currentUser.role !== 'PARTNER_ADMIN') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
          <div className="perspective-banner"><span>Partner Hub: Not logged in</span></div>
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
          <span><Store size={14} style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'middle' }} /> Partner Hub: {partnerData?.display_name || partnerData?.name || 'Partner Account'}</span>
        </div>

        <div className="phone-mockup" ref={setPhoneEl} data-theme={resolve(themes.partner)}>
          <div className="phone-screen" style={{ minHeight: '550px', display: 'flex', flexDirection: 'column' }}>
            
            {/* Header */}
            <div style={{ padding: '0.75rem 1rem', background: 'var(--surface-overlay)', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '0.95rem', margin: 0 }}>Welcome, {partnerData?.display_name || partnerData?.name}</h3>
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
                  <LogOut size={12} /> Log out
                </button>
              </div>
            </div>

            {/* Notifications Dropdown Modal / Popup */}
            {showNotifDropdown && (
              <div style={{ padding: '0.75rem', background: 'var(--bg-surface-elevated)', borderBottom: '2px solid var(--primary)', fontSize: '0.8rem', position: 'relative', zIndex: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <strong>Notifications ({partnerNotifList.length})</strong>
                  <button className="btn btn-secondary" style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem' }} onClick={() => handleMarkNotificationsRead([], true)}>
                    Mark all as read
                  </button>
                </div>
                <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {partnerNotifList.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => handleNotificationClick(n)}
                      style={{ padding: '0.4rem', borderBottom: '1px dashed var(--border-color)', cursor: 'pointer', background: n.is_read ? 'transparent' : 'var(--primary-glow)' }}
                    >
                      <div style={{ fontWeight: 'bold', fontSize: '0.75rem' }}>{n.title} {!n.is_read && <span style={{ color: 'var(--danger-text)' }}>●</span>}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {n.body}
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
                  {partnerNotifList.length === 0 && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0.5rem' }}>No notifications.</div>}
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
                <span style={{ fontSize: '0.65rem' }}>Dashboard</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'queue' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('queue', fetchPartnerQueue)}>
                <Clock size={16} />
                <span style={{ fontSize: '0.65rem' }}>Queue</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'packages' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('packages', fetchPartnerPackages)}>
                <Package size={16} />
                <span style={{ fontSize: '0.65rem' }}>Packages</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'regions' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('regions', fetchPartnerRegions)}>
                <MapPin size={16} />
                <span style={{ fontSize: '0.65rem' }}>Regions</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'feedback' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('feedback', fetchPartnerFeedback)}>
                <MessageSquare size={16} />
                <span style={{ fontSize: '0.65rem' }}>Feedback</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'profile' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('profile', fetchPartnerProfile)}>
                <User size={16} />
                <span style={{ fontSize: '0.65rem' }}>Profile</span>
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
                <textarea className="text-input" placeholder="e.g. Account activated for July" value={fulfillNotes} onChange={e => setFulfillNotes(e.target.value)} />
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
                <textarea className="text-input" placeholder="Reason for dispute (min 10 chars)..." value={disputeReasonText} onChange={e => setDisputeReasonText(e.target.value)} />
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
              <h4>{editingPkg ? 'Edit Package' : 'Add Package'}</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem', marginBottom: '0.75rem' }}>
                Packages are the rewards your customers can redeem with their loyalty points. Customers bound to you will see these in the app's Rewards section.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.5rem' }}>
                <div className="input-group">
                  <label className="input-label">Package Name *</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>What customers will see. Example: '₹250 Cable Basic Monthly'.</div>
                  <input type="text" className="text-input" value={pkgName} onChange={e => setPkgName(e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Description</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>A short line about what's included. Optional.</div>
                  <textarea className="text-input" value={pkgDesc} onChange={e => setPkgDesc(e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Service Type</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>Which of your services this package delivers.</div>
                  <select className="text-input" value={pkgServiceType} onChange={e => setPkgServiceType(e.target.value)}>
                    {(partnerData?.service_types || ['CABLE', 'BROADBAND']).map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', alignItems: 'start' }}>
                  <div className="input-group">
                    <label className="input-label" style={{ whiteSpace: 'nowrap' }}>Face Value ₹ *</label>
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
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '0.25rem' }}>The rupee value the customer perceives. What you'd normally charge them for this.</div>
                  </div>
                  <div className="input-group">
                    <label className="input-label" style={{ whiteSpace: 'nowrap' }}>Cost to Partner ₹ *</label>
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
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '0.25rem' }}>What it costs you to provide this. Must be less than the face value.</div>
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Point Cost *</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>How many loyalty points a customer must spend to redeem this. Usually 1 point = ₹1, so equal to Face Value.</div>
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
                  <label className="input-label">Active Regions</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>Tick the regions where you'll fulfill this package. Customers outside these regions won't see it.</div>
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
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSavePackage}>Save Package</button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowPkgModal(false)}>Cancel</button>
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
              <h4>Add Service Region</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                <div className="input-group">
                  <label className="input-label">Region</label>
                  <select className="text-input" value={newRegionId} onChange={e => setNewRegionId(e.target.value)}>
                    <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                    {allSystemRegions.map(r => (
                      <option key={r.id} value={r.id}>{r.name || r.id} ({r.code || r.id})</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="input-label" style={{ marginBottom: 0 }}>Service Type</label>
                    <div style={{ fontSize: '0.7rem' }}>
                      <a href="#" style={{ color: 'var(--primary)' }} onClick={(e) => { e.preventDefault(); setNewRegionServiceTypes(partnerData?.service_types || []); }}>Select all</a> | <a href="#" style={{ color: 'var(--primary)' }} onClick={(e) => { e.preventDefault(); setNewRegionServiceTypes([]); }}>Clear</a>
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
                          {getServiceTypeLabel(st)}
                          {isAlreadyAdded && <span style={{ fontSize: '0.65rem', marginLeft: 'auto' }}>(Already added)</span>}
                        </label>
                      );
                    })}
                  </div>
                  {((partnerData?.service_types || []).every(st => (partnerRegionsList || []).some(pr => pr.region_id === newRegionId && pr.service_type === st)) && (partnerData?.service_types || []).length > 0) && (
                    <div style={{ fontSize: '0.7rem', color: 'var(--warning-text)', marginTop: '0.75rem', textAlign: 'center' }}>
                      All your services are already added for this region.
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
                  Add {newRegionServiceTypes.filter(st => !(partnerRegionsList || []).some(pr => pr.region_id === newRegionId && pr.service_type === st)).length} services
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAddRegionModal(false)}>Cancel</button>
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
              <h4 style={{ color: 'var(--warning-text)' }}>Region Referenced in Packages</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Deactivating this region will also deactivate or update the following active packages:
              </p>
              <ul style={{ fontSize: '0.75rem', color: 'var(--text-main)', paddingLeft: '1.25rem' }}>
                {deactWarnPackages.map(p => <li key={p.id}>{p.name}</li>)}
              </ul>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-warning" style={{ flex: 1 }} onClick={() => handleDeactivateRegion({ id: deactWarnRowId }, true)}>
                  Confirm Deactivation
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setDeactWarnModal(false)}>
                  Cancel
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
              <h4>Submit Feedback / Issue</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                <div className="input-group">
                  <label className="input-label">Type</label>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem' }}>
                    <label><input type="radio" name="fbType" value="GENERAL" checked={fbTypeRadio === 'GENERAL'} onChange={() => setFbTypeRadio('GENERAL')} /> General</label>
                    <label><input type="radio" name="fbType" value="REDEMPTION" checked={fbTypeRadio === 'REDEMPTION'} onChange={() => setFbTypeRadio('REDEMPTION')} /> About a Redemption</label>
                  </div>
                </div>
                {fbTypeRadio === 'REDEMPTION' && (
                  <div className="input-group">
                    <label className="input-label">Select Fulfilled Redemption</label>
                    <select className="text-input" value={fbRedemptionId} onChange={e => setFbRedemptionId(e.target.value)}>
                      <option value="">-- Select Redemption --</option>
                      {fbFulfilledRedemptions.map(r => (
                        <option key={r.id} value={r.id}>{r.customer_name}: {r.package_name} (₹{r.face_value_rupees})</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="input-group">
                  <label className="input-label">Category</label>
                  <select className="text-input" value={fbCategory} onChange={e => setFbCategory(e.target.value)}>
                    <option value="GENERAL">GENERAL</option>
                    <option value="CUSTOMER_ISSUE">CUSTOMER_ISSUE</option>
                    <option value="TECHNICAL">TECHNICAL</option>
                    <option value="PAYMENT">PAYMENT</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Subject *</label>
                  <input type="text" className="text-input" value={fbSubject} onChange={e => setFbSubject(e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Description (min 20 chars) *</label>
                  <textarea className="text-input" value={fbDescription} onChange={e => setFbDescription(e.target.value)} placeholder="Describe your feedback or issue..." />
                  <div style={{ fontSize: '0.65rem', textAlign: 'right' }}>
                    {fbDescription.length} / 20 chars min
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSavePartnerFeedback}>Submit Feedback</button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowNewFeedbackModal(false)}>Cancel</button>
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
              <h4>Feedback Details</h4>
              <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                <div><strong>Subject:</strong> {selectedFeedbackDetail.subject}</div>
                <div><strong>Category:</strong> <span className="badge badge-secondary">{selectedFeedbackDetail.category}</span></div>
                <div><strong>Status:</strong> <span className={`badge ${selectedFeedbackDetail.status === 'RESOLVED' ? 'badge-success' : 'badge-warning'}`}>{selectedFeedbackDetail.status}</span></div>
                <div><strong>Description:</strong></div>
                <div style={{ background: 'var(--surface-overlay)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}>{selectedFeedbackDetail.description}</div>
                {selectedFeedbackDetail.admin_notes && (
                  <>
                    <div><strong>Admin Notes:</strong></div>
                    <div style={{ background: 'var(--badge-primary-bg)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--primary)' }}>{selectedFeedbackDetail.admin_notes}</div>
                  </>
                )}
              </div>
              <button className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => setShowFeedbackDetailModal(false)}>Close</button>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

      </div>
    );
}
