import React from 'react';
import { Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function PartnerQueue() {
  const {
    partnerAppTab, partnerDisputesList, partnerQueueList, partnerQueueSubTab, setPartnerQueueSubTab, setSelectedDisputeItem, setSelectedFulfillItem, setShowDisputeModal, setShowFulfillModal, t
  } = useApp();
  return (
    <>
              {partnerAppTab === 'queue' && (
                <div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                    <button className={`btn ${partnerQueueSubTab === 'to_fulfill' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1, fontSize: '0.75rem' }} onClick={() => setPartnerQueueSubTab('to_fulfill')}>
                      {t('To Activate', 'सक्रिय करने के लिए', 'সক্রিয় করতে হবে')} ({partnerQueueList.length})
                    </button>
                    <button className={`btn ${partnerQueueSubTab === 'disputes' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1, fontSize: '0.75rem' }} onClick={() => setPartnerQueueSubTab('disputes')}>
                      {t('Disputes', 'विवाद', 'বিরোধ')} ({partnerDisputesList.length})
                    </button>
                  </div>

                  {partnerQueueSubTab === 'to_fulfill' ? (
                    <div>
                      <div style={{ overflowX: 'auto' }}>
<table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                            <th style={{ padding: '0.4rem' }}>{t('Customer', 'ग्राहक', 'গ্রাহক')}</th>
                            <th style={{ padding: '0.4rem' }}>{t('Package', 'पैकेज', 'প্যাকেজ')}</th>
                            <th style={{ padding: '0.4rem' }}>{t('Face Value', 'अंकित मूल्य', 'মূল্য')}</th>
                            <th style={{ padding: '0.4rem' }}>{t('Actions', 'कार्रवाई', 'ব্যবস্থা')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {partnerQueueList.map(row => (
                            <tr key={row.id} style={{ borderBottom: '1px dashed var(--border-color)' }}>
                              <td style={{ padding: '0.4rem' }}>
                                <div style={{ fontWeight: 'bold' }}>{row.customer_name}</div>
                                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{row.customer_phone}</div>
                                <a href={`tel:${row.customer_phone}`} className="btn btn-secondary" style={{ padding: '0.15rem 0.4rem', fontSize: '0.6rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} onClick={e => e.stopPropagation()}>
                                  <Phone size={10} /> {t('Call customer', 'ग्राहक को कॉल करें', 'গ্রাহককে কল করুন')}
                                </a>
                              </td>
                              <td style={{ padding: '0.4rem' }}>
                                <div style={{ fontWeight: 'bold' }}>{row.package_name}</div>
                                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{new Date(row.created_at || Date.now()).toLocaleDateString()}</div>
                              </td>
                              <td style={{ padding: '0.4rem', fontWeight: 'bold' }}>₹{row.face_value_rupees}</td>
                              <td style={{ padding: '0.4rem' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                  <button className="btn btn-primary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => { setSelectedFulfillItem(row); setShowFulfillModal(true); }}>
                                    {t('Mark as activated', 'सक्रिय चिह्नित करें', 'সক্রিয় হিসাবে চিহ্নিত করুন')}
                                  </button>
                                  <button className="btn btn-warning" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => { setSelectedDisputeItem(row); setShowDisputeModal(true); }}>
                                    {t('Report a problem', 'समस्या की रिपोर्ट करें', 'সমস্যার রিপোর্ট করুন')}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {partnerQueueList.length === 0 && (
                            <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                              {t("No redemptions waiting. New ones appear here when Beniffy approves them.", "कोई रिडीम लंबित नहीं है। बेनिफ़ी के अनुमोदन पर नए यहां दिखाई देंगे।", "কোনো রিডিম অপেক্ষায় নেই। বেনিফি অনুমোদন করলে নতুনগুলো এখানে দেখাবে।")}
                            </td></tr>
                          )}
                        </tbody>
                      </table>
</div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ background: 'var(--surface-overlay)', padding: '0.5rem 0.75rem', borderRadius: '4px', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                        <em>{t('Waiting on admin to resolve dispute', 'विवाद समाधान के लिए एडमिन की प्रतीक्षा में', 'বিরোধ সমাধানের জন্য অ্যাডমিনের অপেক্ষায়')}</em>
                      </div>
                      <div style={{ overflowX: 'auto' }}>
<table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                            <th style={{ padding: '0.4rem' }}>{t('Customer', 'ग्राहक', 'গ্রাহক')}</th>
                            <th style={{ padding: '0.4rem' }}>{t('Package', 'पैकेज', 'প্যাকেজ')}</th>
                            <th style={{ padding: '0.4rem' }}>{t('Reason', 'कारण', 'কারণ')}</th>
                            <th style={{ padding: '0.4rem' }}>{t('Status', 'स्थिति', 'স্ট্যাটাস')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {partnerDisputesList.map(row => (
                            <tr key={row.id} style={{ borderBottom: '1px dashed var(--border-color)' }}>
                              <td style={{ padding: '0.4rem' }}>{row.customer_name}</td>
                              <td style={{ padding: '0.4rem' }}>{row.package_name}</td>
                              <td style={{ padding: '0.4rem', fontSize: '0.65rem' }}>{row.disputed_reason}</td>
                              <td style={{ padding: '0.4rem' }}><span className="badge badge-warning">{t('Disputed', 'विवादित', 'বিতর্কিত')}</span></td>
                            </tr>
                          ))}
                          {partnerDisputesList.length === 0 && (
                            <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                              {t('No open disputes.', 'कोई खुला विवाद नहीं है।', 'কোনো খোলা বিরোধ নেই।')}
                            </td></tr>
                          )}
                        </tbody>
                      </table>
</div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: PACKAGES */}
    </>
  );
}
