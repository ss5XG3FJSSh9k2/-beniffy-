import React from 'react';
import { RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function PartnerDashboard() {
  const {
    fetchPartnerDashboard, partnerAppTab, partnerDashData, partnerQueueList, setPartnerAppTab, setPartnerQueueSubTab, t
  } = useApp();
  return (
    <>
              {partnerAppTab === 'dashboard' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{t('Dashboard Overview', 'डैशबोर्ड अवलोकन', 'ড্যাশবোর্ড ওভারভিউ')}</h4>
                    <button className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }} onClick={() => fetchPartnerDashboard()}>
                      <RefreshCw size={12} /> {t('Refresh', 'रिफ्रेश', 'রিফ্রেশ')}
                    </button>
                  </div>

                  {/* Hero Card: Waiting Redemptions */}
                  <button 
                    type="button"
                    onClick={() => { setPartnerAppTab('queue'); setPartnerQueueSubTab('to_fulfill'); }}
                    style={{ width: '100%', font: 'inherit', background: 'var(--primary-glow)', border: '1px solid var(--primary)', borderRadius: '8px', padding: '1.25rem', textAlign: 'center', cursor: 'pointer', color: 'var(--text-main)' }}
                  >
                    <div style={{ fontSize: '2.2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                      {partnerQueueList.length}
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-main)', marginTop: '0.25rem' }}>
                      {t('redemptions waiting for activation', 'सक्रियकरण के लिए लंबित रिडीम', 'সক্রিয়করণের অপেক্ষায় থাকা রিডিম')}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {t('Redemptions approved by Beniffy ready for service setup', 'बेनिफ़ी द्वारा अनुमोदित रिडीम सेवा सेटअप के लिए तैयार हैं', 'বেনিফি দ্বারা অনুমোদিত রিডিম সেবা সেটআপের জন্য প্রস্তুত')}
                    </div>
                  </button>

                  {/* Empty State Banner if 0 waiting */}
                  {partnerQueueList.length === 0 && (
                    <div style={{ background: 'var(--success-glow)', border: '1px solid var(--success)', padding: '0.75rem', borderRadius: '6px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--success-text)' }}>
                      {t("Nothing waiting. You're up to date.", "कुछ भी लंबित नहीं है। आप अपडेट हैं।", "কোনো কিছু অপেক্ষায় নেই। আপনি আপ-টু-ডেট।")}
                    </div>
                  )}

                  {/* Month Summary Row */}
                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>
                      {t('This Month', 'इस महीने', 'এই মাসে')}
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginTop: '0.35rem' }}>
                      <div style={{ background: 'var(--surface-overlay)', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--success-text)' }}>{partnerDashData?.month?.fulfilled_count || 0}</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t('Fulfilled this month', 'इस महीने पूरे किए गए', 'এই মাসে সম্পন্ন')}</div>
                      </div>
                      <div style={{ background: 'var(--surface-overlay)', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--primary)' }}>₹{partnerDashData?.month?.face_value_total_rupees || 0}</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t('Total face value', 'कुल अंकित मूल्य', 'মোট মূল্য')}</div>
                      </div>
                      <div style={{ background: 'var(--surface-overlay)', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--accent)' }}>₹{partnerDashData?.month?.expected_payout_rupees || 0}</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t("You'll receive", "आप पाएंगे", "আপনি পাবেন")}</div>
                      </div>
                    </div>
                  </div>

                  {/* Open Disputes */}
                  {(partnerDashData?.disputes?.open_count || 0) > 0 && (
                    <div 
                      onClick={() => { setPartnerAppTab('queue'); setPartnerQueueSubTab('disputes'); }}
                      style={{ background: 'var(--danger-bg)', border: '1px solid rgba(239,68,68,0.3)', padding: '0.75rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--danger-text)' }}>{t('Open Disputes', 'खुले विवाद', 'খোলা বিরোধ')}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t('Redemptions waiting on admin resolution', 'एडमिन समाधान की प्रतीक्षा में रिडीम', 'অ্যাডমিন সমাধানের অপেক্ষায় থাকা রিডিম')}</div>
                      </div>
                      <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--danger-text)' }}>{partnerDashData?.disputes?.open_count || 0}</div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: QUEUE */}
    </>
  );
}
