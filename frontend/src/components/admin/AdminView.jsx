import React from 'react';
import { AlertTriangle, ArrowRightLeft, CheckCircle2, CreditCard, FileText, Gift, Globe, Home, Mail, MapPin, Settings, ShieldAlert, ShoppingBag, Sparkles, Store, TrendingUp, UserCheck, UserPlus, Wrench } from 'lucide-react';
import { ThemeToggle } from '../../components/ThemeToggle';
import { useApp } from '../../context/AppContext';
import AdminAnalytics from './AdminAnalytics';
import AdminCustomers from './AdminCustomers';
import AdminStockists from './AdminStockists';
import AdminHealth from './AdminHealth';
import AdminOutbox from './AdminOutbox';
import AdminDevTools from './AdminDevTools';
import AdminPartners from './AdminPartners';
import AdminKyc from './AdminKyc';
import AdminBlacklist from './AdminBlacklist';
import AdminRedemptionApprovals from './AdminRedemptionApprovals';
import AdminFraud from './AdminFraud';
import AdminBillPhotos from './AdminBillPhotos';
import AdminPayoutChanges from './AdminPayoutChanges';
import AdminAuditLog from './AdminAuditLog';
import AdminSettings from './AdminSettings';
import AdminFeedback from './AdminFeedback';
import AdminAnomalies from './AdminAnomalies';
import AdminRedemptions from './AdminRedemptions';
import AdminRegions from './AdminRegions';
import AdminVendors from './AdminVendors';
import AdminGenericRewards from './AdminGenericRewards';
import AdminTransactions from './AdminTransactions';

export default function AdminView() {
  const {
    adminBillPhotos, adminContentRef, adminCustomers, adminFraudReports, adminPartnerFeedback, adminPartnerPayouts, adminPayouts, adminRedemptionApprovals, adminRegionFilter, adminRegionsList, adminSettingsSubTab, adminSetupConfirmed, adminSetupDismissed, adminSetupSummary, adminTab, adminUnreadPayoutChangesCount, advancedHasUnread, allFeedbackReports, analyticsData, anomalies, blacklistedUsers, currentUser, dbState, devToolsEnabled, fetchAdminBillPhotos, fetchAdminGenericRewards, fetchAdminIntegrations, fetchAdminOutbox, fetchAdminPartners, fetchAdminPayoutChanges, fetchAdminPayouts, fetchAdminRegions, fetchAdminVendors, fetchAnalytics, fetchDbState, fetchHealthData, fetchRedemptionApprovals, goToAdminTab, handleCompleteAdminSetup, handleSetAdminTab, isCompletingSetup, isUnread, pendingKyc, pendingRedemptions, regions, renderAuthForm, renderSetupSummaryText, resolve, setActiveRole, setAdminRegionFilter, setAdminSettingsSubTab, setAdminSetupDismissed, setAdminTab, setPartnerSubTab, setRedemptionApprovalSubTab, setShowAdvanced, setupCompleteError, setupProgress, showAdvanced, showInactiveVendorsRef, t, themes, toggleTheme, unresolvedLeads, vendors
  } = useApp();
    if (!currentUser || currentUser.role !== 'ADMIN') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          <div className="perspective-banner">
            <span><Settings size={14} style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'middle' }} /> OPERATOR PORTAL: Beniffy</span>
            <ThemeToggle theme={resolve(themes.admin)} appName="Admin Portal" onToggle={(e) => toggleTheme('admin', e)} />
          </div>
          <div style={{ width: '100%', maxWidth: '440px', margin: '2.5rem auto', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '2rem' }}>
            {renderAuthForm('admin')}
          </div>
        </div>
      );
    }

    const refundDueCount = (Array.isArray(dbState?.orders) ? dbState.orders : []).filter(o => o.payment_status === 'REFUND_DUE').length || 0;
    const payoutsDue = (adminPayouts || []).filter(p => !p.is_paid && p.direction === 'OUTGOING' && p.status !== 'CANCELLED');
    const commissionOwed = (adminPayouts || []).filter(p => !p.is_paid && p.source === 'cod_commission_ledger' && p.status !== 'CANCELLED');
    const partnerPayoutsDue = adminPartnerPayouts.filter(p => p.amount_owed > 0);
    const UNPAID = payoutsDue.length + commissionOwed.length + partnerPayoutsDue.length;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
        <div className="perspective-banner">
          <span><Settings size={14} style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'middle' }} /> OPERATOR PORTAL: Beniffy</span>
          <ThemeToggle theme={resolve(themes.admin)} appName="Admin Portal" onToggle={(e) => toggleTheme('admin', e)} />
        </div>

        <div className="admin-container">
          <div className="admin-header">
            <div>
              <h1>Operator Admin Dashboard</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Beniffy Operations</p>
            </div>
          </div>

          {/* Shared Region Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-surface)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '1rem' }}>
            <MapPin size={14} style={{ color: 'var(--primary)' }} />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Region Filter:</span>
            <select className="text-input" 
              style={{ fontSize: '0.8rem', width: 'auto' }}
              value={adminRegionFilter}
              onChange={e => setAdminRegionFilter(e.target.value)}
            >
              <option value="ALL">All Regions</option>
              {regions.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <div className="admin-grid">
            <div className="admin-sidebar">
              {/* Primary Top Section (Always Visible) */}
              <button className={`admin-nav-item ${adminTab === 'home' ? 'active' : ''}`} onClick={() => goToAdminTab('home')}>
                <Home size={16} /> Home
              </button>
              <button className={`admin-nav-item ${adminTab === 'kyc' ? 'active' : ''}`} onClick={() => goToAdminTab('kyc', fetchDbState)}>
                <UserCheck size={16} /> Pending KYC {pendingKyc.length > 0 && <span className="badge badge-danger" style={{ marginLeft: '0.25rem', fontSize: '0.65rem' }}>{pendingKyc.length}</span>}
              </button>
              <button className={`admin-nav-item ${adminTab === 'customers' ? 'active' : ''}`} onClick={() => goToAdminTab('customers')}>
                <UserCheck size={16} /> Customers ({adminCustomers.length})
              </button>
              <button className={`admin-nav-item ${adminTab === 'stockists' ? 'active' : ''}`} onClick={() => goToAdminTab('stockists')}>
                <Store size={16} /> Stockists
              </button>
              <button className={`admin-nav-item ${adminTab === 'redemption_approvals' ? 'active' : ''}`} onClick={() => goToAdminTab('redemption_approvals', fetchRedemptionApprovals)}>
                <Gift size={16} /> Orders {adminRedemptionApprovals.filter(r => r.status === 'PENDING_ADMIN_APPROVAL').length > 0 && <span className="badge badge-danger" style={{ marginLeft: '0.25rem', fontSize: '0.65rem' }}>{adminRedemptionApprovals.filter(r => r.status === 'PENDING_ADMIN_APPROVAL').length}</span>}
                {adminRedemptionApprovals.filter(r => r.status === 'DISPUTED').length > 0 && (
                  <span className="badge badge-warning" style={{ marginLeft: '0.25rem', fontSize: '0.65rem' }}>
                    {adminRedemptionApprovals.filter(r => r.status === 'DISPUTED').length} disputed
                  </span>
                )}
              </button>
              <button className={`admin-nav-item ${adminTab === 'transactions' ? 'active' : ''}`} onClick={() => goToAdminTab('transactions', () => { fetchDbState(); fetchAdminPayouts(); })}>
                <ArrowRightLeft size={16} /> Transactions 
                {refundDueCount > 0 && <span className="badge badge-danger" style={{ marginLeft: '0.25rem', fontSize: '0.65rem' }} title="Refunds Due">{refundDueCount}</span>}
                {UNPAID > 0 && <span className="badge badge-warning" style={{ marginLeft: '0.25rem', fontSize: '0.65rem', background: 'var(--warning)', color: 'black' }} title="Unpaid Payouts">{UNPAID}</span>}
              </button>
              <button className={`admin-nav-item ${adminTab === 'generic_rewards' ? 'active' : ''}`} onClick={() => goToAdminTab('generic_rewards', fetchAdminGenericRewards)}>
                <Gift size={16} /> Generic Rewards
              </button>
              <button 
                className={`admin-nav-item ${adminTab === 'redemptions' || adminTab === 'bills' ? 'active' : ''}`} 
                onClick={() => { 
                  setAdminTab('bills'); 
                  if (typeof window !== 'undefined' && window.history && window.history.pushState) {
                    window.history.pushState(null, '', '/admin/bills');
                  }
                }}
                data-path="/admin/bills"
                data-tab="bills"
              >
                <FileText size={16} /> Bills {pendingRedemptions.filter(r=>r.billing_sync_status==='PENDING').length > 0 && <span className="badge badge-warning" style={{ marginLeft: '0.25rem', fontSize: '0.65rem' }}>{pendingRedemptions.filter(r=>r.billing_sync_status==='PENDING').length}</span>}
              </button>
              <button className={`admin-nav-item ${adminTab === 'bill_photos' ? 'active' : ''}`} onClick={() => goToAdminTab('bill_photos', fetchAdminBillPhotos)}>
                <FileText size={16} /> Bill Photos {adminBillPhotos.filter(b => b.bill_status === 'PENDING').length > 0 && <span className="badge badge-warning" style={{ marginLeft: '0.25rem', fontSize: '0.65rem' }}>{adminBillPhotos.filter(b => b.bill_status === 'PENDING').length}</span>}
              </button>
              <button 
                className={`admin-nav-item ${adminTab === 'fraud_reports' || adminTab === 'fraud' ? 'active' : ''}`} 
                onClick={() => { 
                  setAdminTab('fraud_reports'); 
                  if (typeof window !== 'undefined' && window.history && window.history.pushState) {
                    window.history.pushState(null, '', '/admin/fraud');
                  }
                }}
                data-path="/admin/fraud"
                data-tab="fraud"
              >
                <AlertTriangle size={16} /> Fraud Reports {adminFraudReports.filter(r=>['NEW','TRIAGING'].includes(r.status)).length > 0 && <span className="badge badge-warning" style={{ marginLeft: '0.25rem', fontSize: '0.65rem' }}>{adminFraudReports.filter(r=>['NEW','TRIAGING'].includes(r.status)).length}</span>}
              </button>
              <button 
                className={`admin-nav-item ${adminTab === 'blacklist' ? 'active' : ''}`} 
                onClick={() => { 
                  setAdminTab('blacklist'); 
                  fetchDbState();
                  if (typeof window !== 'undefined' && window.history && window.history.pushState) {
                    window.history.pushState(null, '', '/admin/blacklist');
                  }
                }}
                data-path="/admin/blacklist"
                data-tab="blacklist"
              >
                <ShieldAlert size={16} /> Blacklisted/Rejected {blacklistedUsers.length > 0 && <span className="badge badge-danger" style={{ marginLeft: '0.25rem', fontSize: '0.65rem' }}>{blacklistedUsers.length}</span>}
              </button>
              <button className={`admin-nav-item ${adminTab === 'partners' ? 'active' : ''}`} onClick={() => goToAdminTab('partners', () => { setPartnerSubTab(unresolvedLeads.length > 0 ? 'leads' : 'onboarded'); fetchAdminPartners(); })}>
                <UserPlus size={16} /> {t('Partners / Onboarded Partners', 'पार्टनर / शामिल किए गए पार्टनर', 'অংশীদার / অনবোর্ড করা অংশীদার')} {unresolvedLeads.length > 0 && <span className="badge badge-warning" style={{ marginLeft: '0.25rem', fontSize: '0.65rem' }}>{unresolvedLeads.length}</span>}
              </button>
              <button className={`admin-nav-item ${adminTab === 'analytics' ? 'active' : ''}`} onClick={() => goToAdminTab('analytics', () => { fetchAnalytics(); localStorage.setItem('fastnet_admin_analytics_visited', 'true'); })}>
                <TrendingUp size={16} /> Analytics
              </button>
              <button className={`admin-nav-item ${(adminTab === 'config' || adminTab === 'rates' || adminTab === 'settings') && adminSettingsSubTab !== 'integrations' ? 'active' : ''}`} onClick={() => { setAdminSettingsSubTab('config'); goToAdminTab('config'); }}>
                <Settings size={16} /> Settings
              </button>
              <button className={`admin-nav-item ${adminTab === 'integrations' || adminSettingsSubTab === 'integrations' ? 'active' : ''}`} onClick={() => { setAdminSettingsSubTab('integrations'); goToAdminTab('integrations', fetchAdminIntegrations); }} data-testid="admin-nav-integrations">
                <CreditCard size={16} /> Integrations
              </button>
              <button className={`admin-nav-item ${adminTab === 'outbox' ? 'active' : ''}`} onClick={() => goToAdminTab('outbox', fetchAdminOutbox)} data-testid="admin-nav-outbox">
                <Mail size={16} /> {t('Message outbox', 'संदेश आउटबॉक्स', 'বার্তা আউটবক্স')}
              </button>
              {devToolsEnabled && (
                <button
                  className={`admin-nav-item ${adminTab === 'devtools' ? 'active' : ''}`}
                  onClick={() => goToAdminTab('devtools')}
                  data-testid="admin-nav-devtools"
                >
                  <Wrench size={16} /> {t('Dev Tools', 'डेव टूल्स', 'ডেভ টুলস')}
                </button>
              )}
              
              <button className={`admin-nav-item ${adminTab === 'feedback' ? 'active' : ''}`} onClick={() => goToAdminTab('feedback')}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ShieldAlert size={16} /> Feedback & Reports ({allFeedbackReports.length})
                  {adminPartnerFeedback.filter(f => f.status === 'NEW').length > 0 && <span className="badge badge-warning" style={{ marginLeft: '0.25rem', fontSize: '0.65rem' }}>{adminPartnerFeedback.filter(f => f.status === 'NEW').length}</span>}
                  {isUnread('feedback') && <span className="unread-dot" aria-label="Unread feedback" />}
                </span>
              </button>

              {/* Collapsible Advanced Section */}
              <div style={{ marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
                <button 
                  className="admin-nav-item" 
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  style={{ fontWeight: '600', color: 'var(--text-muted)', width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {showAdvanced ? '▾ Advanced' : '▸ Advanced'}
                    {advancedHasUnread && (
                      <span className="unread-dot" aria-label="Unread items in Advanced" />
                    )}
                  </span>
                </button>

                {showAdvanced && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', marginTop: '0.35rem', paddingLeft: '0.25rem' }}>

                    <button className={`admin-nav-item ${adminTab === 'vendors' ? 'active' : ''}`} onClick={() => goToAdminTab('vendors', () => fetchAdminVendors(showInactiveVendorsRef.current))}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ShoppingBag size={16} /> Wholesalers ({vendors.length})
                        {isUnread('vendors') && <span className="unread-dot" aria-label="Unread wholesalers" />}
                      </span>
                    </button>
                    <button className={`admin-nav-item ${adminTab === 'regions' ? 'active' : ''}`} onClick={() => goToAdminTab('regions', fetchAdminRegions)}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Globe size={16} /> Regions ({adminRegionsList.length})
                        {isUnread('regions') && <span className="unread-dot" aria-label="Unread regions" />}
                      </span>
                    </button>
                    <button className={`admin-nav-item ${adminTab === 'anomalies' ? 'active' : ''}`} onClick={() => goToAdminTab('anomalies')}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ShieldAlert size={16} /> Flagged Store Orders ({anomalies.length})
                        {isUnread('anomalies') && <span className="unread-dot" aria-label="Unread flagged orders" />}
                      </span>
                    </button>

                    <button className={`admin-nav-item ${adminTab === 'payout_changes' ? 'active' : ''}`} onClick={() => goToAdminTab('payout_changes', fetchAdminPayoutChanges)}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <FileText size={16} /> Payout changes
                        {adminUnreadPayoutChangesCount > 0 && <span className="badge badge-warning" style={{ marginLeft: '0.25rem', fontSize: '0.65rem' }}>{adminUnreadPayoutChangesCount}</span>}
                      </span>
                    </button>

                    <button className={`admin-nav-item ${adminTab === 'audit_log' ? 'active' : ''}`} onClick={() => goToAdminTab('audit_log')}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <FileText size={16} /> Audit Log
                      </span>
                    </button>

                    <button className={`admin-nav-item ${adminTab === 'health' ? 'active' : ''}`} onClick={() => goToAdminTab('health', fetchHealthData)}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <TrendingUp size={16} /> System Health
                      </span>
                    </button>
                  </div>
                )}
              </div>

            </div>

            <div className="admin-content">
              {adminRedemptionApprovals.filter(r => r.status === 'DISPUTED').length > 0 && (
                <div 
                  onClick={() => { setAdminTab('redemption_approvals'); setRedemptionApprovalSubTab('disputed'); fetchRedemptionApprovals(); }}
                  style={{ background: 'rgba(234, 179, 8, 0.1)', border: '1px solid var(--warning)', padding: '1rem', borderRadius: '10px', cursor: 'pointer', marginBottom: '1.25rem', color: 'var(--warning-text)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  ⚠️
                  <div>
                    <strong>{t('Open Disputes','खुले विवाद','খোলা বিরোধ')}</strong>: {adminRedemptionApprovals.filter(r => r.status === 'DISPUTED').length} {t('waiting on your resolution','आपके समाधान की प्रतीक्षा','আপনার সমাধানের অপেক্ষায়')}
                  </div>
                </div>
              )}
              {adminPartnerFeedback.filter(f => f.status === 'NEW').length > 0 && (
                <div 
                  onClick={() => { handleSetAdminTab('feedback'); }}
                  style={{ background: 'rgba(234, 179, 8, 0.1)', border: '1px solid var(--warning)', padding: '1rem', borderRadius: '10px', cursor: 'pointer', marginBottom: '1.25rem', color: 'var(--warning-text)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  📝
                  <div>
                    <strong>{t('New Partner Feedback','नई पार्टनर प्रतिक्रिया','নতুন পার্টনার ফিডব্যাক')}</strong>: {adminPartnerFeedback.filter(f => f.status === 'NEW').length} {t('waiting on your resolution','आपके समाधान की प्रतीक्षा','আপনার সমাধানের অপেক্ষায়')}
                  </div>
                </div>
              )}
              {/* Top 3 Admin Summary Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div 
                  onClick={() => { setAdminTab('redemptions'); fetchRedemptionApprovals(); }}
                  style={{ background: 'var(--warning-glow)', border: '1px solid rgba(245,158,11,0.2)', padding: '0.85rem', borderRadius: '10px', cursor: 'pointer', transition: 'transform 0.2s, background-color 0.2s, opacity 0.2s' }}
                >
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
                    {t('Redemptions Pending Admin Approval', 'प्रशासक अनुमोदन लंबित रिडीम', 'অ্যাডমিন অনুমোদনের অপেক্ষায় রিডিম')}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.35rem' }}>
                    <span style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--warning-text)' }}>
                      {adminRedemptionApprovals.filter(r => r.status === 'PENDING_ADMIN_APPROVAL').length}
                    </span>
                    <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>Pending</span>
                  </div>
                </div>

                <div 
                  onClick={() => { setAdminTab('analytics'); fetchAnalytics(); }}
                  style={{ background: 'var(--primary-glow)', border: '1px solid var(--border-color)', padding: '0.85rem', borderRadius: '10px', cursor: 'pointer', transition: 'transform 0.2s, background-color 0.2s, opacity 0.2s' }}
                >
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
                    {t('Orders In Progress Today', 'आज प्रगति में ऑर्डर', 'আজকের প্রসেসিংয়ে থাকা অর্ডার')}
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--primary)', marginTop: '0.35rem' }}>
                    {analyticsData ? (analyticsData?.orders?.total_today ?? 0) : '-'}
                  </div>
                </div>

                <div 
                  onClick={() => { setAdminTab('analytics'); fetchAnalytics(); }}
                  style={{ background: 'var(--success-glow)', border: '1px solid rgba(34,197,94,0.2)', padding: '0.85rem', borderRadius: '10px', cursor: 'pointer', transition: 'transform 0.2s, background-color 0.2s, opacity 0.2s' }}
                >
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
                    {t('Revenue This Week', 'इस सप्ताह का राजस्व', 'এই সপ্তাহের মোট রাজস্ব')}
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--success-text)', marginTop: '0.35rem' }}>
                    {analyticsData ? `₹${analyticsData?.orders?.revenue_this_week_rupees ?? 0}` : '-'}
                  </div>
                </div>
                <div 
                  onClick={() => goToAdminTab('transactions')}
                  style={{ 
                    background: UNPAID > 0 ? 'var(--warning-glow)' : 'var(--success-glow)', 
                    border: UNPAID > 0 ? '1px solid rgba(245,158,11,0.2)' : '1px solid rgba(34,197,94,0.2)', 
                    padding: '0.85rem', borderRadius: '10px', cursor: 'pointer', transition: 'transform 0.2s, background-color 0.2s, opacity 0.2s',
                    display: 'flex', flexDirection: 'column', gap: '0.5rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
                      {t('Payouts Due', 'बकाया भुगतान', 'বকেয়া পেমেন্ট')}
                    </div>
                    <span className={`badge ${payoutsDue.length > 0 ? 'badge-warning' : 'badge-success'}`} style={{ fontSize: '0.65rem' }}>
                      {payoutsDue.length} pending
                    </span>
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: payoutsDue.length > 0 ? 'var(--warning-text)' : 'var(--success-text)' }}>
                    ₹{payoutsDue.reduce((sum, p) => sum + (p.amount || 0), 0).toFixed(2)}
                  </div>
                  
                  <div style={{ height: '1px', background: 'var(--border-color)', margin: '0.25rem 0' }}></div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
                      {t('Commission Owed (Un-offset)', 'कमीशन बकाया (Un-offset)', 'কমিশন বকেয়া (Un-offset)')}
                    </div>
                    <span className={`badge ${commissionOwed.length > 0 ? 'badge-primary' : 'badge-success'}`} style={{ fontSize: '0.65rem' }}>
                      {commissionOwed.length} pending
                    </span>
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: commissionOwed.length > 0 ? 'var(--primary)' : 'var(--success-text)' }}>
                    ₹{commissionOwed.reduce((sum, p) => sum + (p.amount || 0), 0).toFixed(2)}
                  </div>
                  
                  <div style={{ height: '1px', background: 'var(--border-color)', margin: '0.25rem 0' }}></div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
                      {t('Partner Payouts Due', 'पार्टनर भुगतान बकाया', 'পার্টনার পেমেন্ট বকেয়া')}
                    </div>
                    <span className={`badge ${partnerPayoutsDue.length > 0 ? 'badge-warning' : 'badge-success'}`} style={{ fontSize: '0.65rem' }}>
                      {partnerPayoutsDue.length} pending
                    </span>
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: partnerPayoutsDue.length > 0 ? 'var(--warning-text)' : 'var(--success-text)' }}>
                    ₹{partnerPayoutsDue.reduce((sum, p) => sum + (p.amount_owed || 0), 0).toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Round BF5d: Getting Started Guided Setup Checklist */}
              {(() => {
                const step1Done = (setupProgress?.regions || 0) > 0;
                const step2Done = (setupProgress?.wholesalers || 0) > 0;
                const step3Done = (setupProgress?.stockists || 0) > 0;
                const step4Done = (setupProgress?.customers || 0) > 0;

                if (!dbState || !setupProgress) return null;
                if (adminSetupDismissed) return null;

                if (adminSetupConfirmed) {
                  return (
                    <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.25rem', border: '1px solid var(--border-color)', background: 'var(--success-glow)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--success-glow)', color: 'var(--success-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <CheckCircle2 size={24} />
                        </div>
                        <div>
                          <h3 style={{ fontSize: '1.05rem', margin: 0, color: 'var(--text-main)', fontWeight: 'bold' }}>
                            {t('Setup complete!', 'सेटअप पूरा हुआ!', 'সেটআপ সম্পন্ন হয়েছে!')}
                          </h3>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>
                            <span>{renderSetupSummaryText(adminSetupSummary)}. {t('All setup steps are completed.', 'सभी सेटअप चरण पूरे हो गए हैं।', 'সমস্ত সেটআপ ধাপ সম্পন্ন হয়েছে।')}</span>
                          </p>
                        </div>
                      </div>
                      <div style={{ marginTop: '0.85rem' }}>
                        <button
                          className="btn btn-primary"
                          style={{ fontSize: '0.85rem', fontWeight: 'bold', padding: '0.5rem 1.25rem' }}
                          onClick={() => {
                            setAdminSetupDismissed(true);
                            setActiveRole('admin');
                            setAdminTab('analytics');
                          }}
                        >
                          {t('Go to dashboard', 'डैशबोर्ड पर जाएं', 'ড্যাশবোর্ডে যান')} →
                        </button>
                      </div>
                    </div>
                  );
                }

                const allComplete = step1Done && step2Done && step3Done && step4Done;

                return (
                  <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.25rem', border: '1px solid var(--border-color)', background: 'var(--primary-glow)' }}>
                    <h3 style={{ fontSize: '1rem', margin: 0, marginBottom: '0.35rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Sparkles size={16} /> {t('Getting Started: Initial Platform Setup', 'आरंभ करना: प्रारंभिक प्लेटफ़ॉर्म सेटअप', 'শুরু করুন: প্রাথমিক প্ল্যাটফর্ম সেটআপ')}
                    </h3>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                      {t('Follow these steps in order to set up your Beniffy network.', 'अपने बेनिफ़ी नेटवर्क को सेट करने के लिए इन चरणों का पालन करें।', 'আপনার বেনিফি নেটওয়ার্ক সেট আপ করতে নিচের ধাপগুলো অনুসরণ করুন।')}
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      {/* Step 1 */}
                      <div 
                        onClick={() => goToAdminTab('regions', fetchAdminRegions)}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '0.65rem 0.85rem', borderRadius: '8px',
                          background: step1Done ? 'rgba(34,197,94,0.1)' : 'var(--surface-overlay)',
                          border: step1Done ? '1px solid rgba(34,197,94,0.3)' : '1px solid var(--border-color)',
                          cursor: 'pointer'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          {step1Done ? <CheckCircle2 size={16} style={{ color: 'var(--success-text)' }} /> : <span style={{ fontSize: '0.8rem', fontWeight: 'bold', width: '16px', textAlign: 'center' }}>1</span>}
                          <div>
                            <div style={{ fontWeight: '600', fontSize: '0.85rem', color: step1Done ? 'var(--success-text)' : 'var(--text-main)' }}>
                              {t('Create your first service region', 'अपना पहला सेवा क्षेत्र बनाएं', 'আপনার প্রথম পরিষেবা অঞ্চল তৈরি করুন')}
                            </div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                              {t('Advanced', 'उन्नत', 'উন্নত')} → {t('Regions', 'क्षेत्र', 'অঞ্চলসমূহ')}
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-main)', fontWeight: '600' }}>
                          {t('Go', 'जाएं', 'যান')} →
                        </span>
                      </div>

                      {/* Step 2 */}
                      <div 
                        onClick={step1Done ? () => goToAdminTab('vendors') : undefined}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '0.65rem 0.85rem', borderRadius: '8px',
                          background: step2Done ? 'rgba(34,197,94,0.1)' : 'var(--surface-overlay)',
                          border: step2Done ? '1px solid rgba(34,197,94,0.3)' : '1px solid var(--border-color)',
                          opacity: step1Done ? 1 : 0.4,
                          cursor: step1Done ? 'pointer' : 'not-allowed'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          {step2Done ? <CheckCircle2 size={16} style={{ color: 'var(--success-text)' }} /> : <span style={{ fontSize: '0.8rem', fontWeight: 'bold', width: '16px', textAlign: 'center' }}>2</span>}
                          <div>
                            <div style={{ fontWeight: '600', fontSize: '0.85rem', color: step2Done ? 'var(--success-text)' : (step1Done ? 'var(--text-main)' : 'var(--text-muted)') }}>
                              {t('Register a wholesaler for that region', 'उस क्षेत्र के लिए थोक विक्रेता पंजीकृत करें', 'সেই অঞ্চলের জন্য একজন পাইকারী বিক্রেতা রেজিস্টার করুন')}
                            </div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                              {t('Advanced', 'उन्नत', 'উন্নত')} → {t('Wholesalers', 'थोक विक्रेता', 'পাইকারী বিক্রেতা')}
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: step1Done ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: step1Done ? '600' : 'normal' }}>
                          {step1Done ? (<>{t('Go', 'जाएं', 'যান')} →</>) : t('Locked', 'लॉक', 'লক করা')}
                        </span>
                      </div>

                      {/* Step 3 */}
                      <div 
                        onClick={step2Done ? () => goToAdminTab('kyc', fetchDbState) : undefined}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '0.65rem 0.85rem', borderRadius: '8px',
                          background: step3Done ? 'rgba(34,197,94,0.1)' : 'var(--surface-overlay)',
                          border: step3Done ? '1px solid rgba(34,197,94,0.3)' : '1px solid var(--border-color)',
                          opacity: step2Done ? 1 : 0.4,
                          cursor: step2Done ? 'pointer' : 'not-allowed'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          {step3Done ? <CheckCircle2 size={16} style={{ color: 'var(--success-text)' }} /> : <span style={{ fontSize: '0.8rem', fontWeight: 'bold', width: '16px', textAlign: 'center' }}>3</span>}
                          <div>
                            <div style={{ fontWeight: '600', fontSize: '0.85rem', color: step3Done ? 'var(--success-text)' : (step2Done ? 'var(--text-main)' : 'var(--text-muted)') }}>
                              {t('Wait for a shopkeeper to register, then approve them', 'दुकानदार के पंजीकरण की प्रतीक्षा करें, फिर उन्हें स्वीकृत करें', 'দোকানদারের নিবন্ধনের জন্য অপেক্ষা করুন, তারপর তাদের অনুমোদন করুন')}
                            </div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                              {t('Pending KYC', 'लंबित केवाईसी', 'মুলতুবি কেওয়াইসি')}
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: step2Done ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: step2Done ? '600' : 'normal' }}>
                          {step2Done ? (<>{t('Go', 'जाएं', 'যান')} →</>) : t('Locked', 'लॉक', 'লক করা')}
                        </span>
                      </div>

                      {/* Step 4 */}
                      <div 
                        onClick={step3Done ? () => goToAdminTab('customers') : undefined}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '0.65rem 0.85rem', borderRadius: '8px',
                          background: step4Done ? 'rgba(34,197,94,0.1)' : 'var(--surface-overlay)',
                          border: step4Done ? '1px solid rgba(34,197,94,0.3)' : '1px solid var(--border-color)',
                          opacity: step3Done ? 1 : 0.4,
                          cursor: step3Done ? 'pointer' : 'not-allowed'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          {step4Done ? <CheckCircle2 size={16} style={{ color: 'var(--success-text)' }} /> : <span style={{ fontSize: '0.8rem', fontWeight: 'bold', width: '16px', textAlign: 'center' }}>4</span>}
                          <div>
                            <div style={{ fontWeight: '600', fontSize: '0.85rem', color: step4Done ? 'var(--success-text)' : (step3Done ? 'var(--text-main)' : 'var(--text-muted)') }}>
                              {t('Invite customers to sign up', 'ग्राहकों को साइन अप करने के लिए आमंत्रित करें', 'গ্রাহকদের সাইন আপ করতে আমন্ত্রণ জানান')}
                            </div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                              {t('Customers can register via Customer App once a shopkeeper is active.', 'दुकानदार के सक्रिय होने पर ग्राहक ग्राहक ऐप के माध्यम से पंजीकरण कर सकते हैं।', 'একজন দোকানদার সক্রিয় হলে গ্রাহকরা কাস্টমার অ্যাপের মাধ্যমে নিবন্ধন করতে পারেন।')}
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {step4Done ? t('Done', 'पूर्ण', 'সম্পন্ন') : (step3Done ? t('Pending', 'लंबित', 'মুলতুবি') : t('Locked', 'लॉक', 'লক করা'))}
                        </span>
                      </div>
                      {allComplete && (
                        <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                          {setupCompleteError && (
                            <div style={{ background: 'var(--danger-bg)', color: 'var(--danger-text)', padding: '0.5rem', borderRadius: '6px', fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                              {setupCompleteError}
                            </div>
                          )}
                          <button
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '0.65rem', fontWeight: 'bold', fontSize: '0.85rem' }}
                            disabled={isCompletingSetup}
                            onClick={handleCompleteAdminSetup}
                          >
                            {isCompletingSetup ? t('Completing...', 'पूरा किया जा रहा है...', 'সম্পন্ন করা হচ্ছে...') : t('Complete Setup', 'सेटअप पूरा करें', 'সেটআপ সম্পন্ন করুন')}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              <div ref={adminContentRef} id="admin-tab-content" style={{ scrollMarginTop: '16px' }}>
              <AdminAnalytics />
              <AdminCustomers />
              <AdminStockists />
              <AdminHealth />
              <AdminOutbox />
              <AdminDevTools />
              <AdminPartners />
              <AdminKyc />
              <AdminBlacklist />
              <AdminRedemptionApprovals />
              <AdminFraud />
              <AdminBillPhotos />
              <AdminPayoutChanges />
              <AdminAuditLog />
              <AdminSettings />
              <AdminFeedback />
              <AdminAnomalies />
              <AdminRedemptions />
              <AdminRegions />
              <AdminVendors />
              <AdminGenericRewards />
              <AdminTransactions partnerPayoutsDue={partnerPayoutsDue} />

              </div>
            </div>
          </div>
        </div>
      </div>
    );
}
