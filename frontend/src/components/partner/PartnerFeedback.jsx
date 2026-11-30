import React from 'react';
import { useApp } from '../../context/AppContext';

export default function PartnerFeedback() {
  const {
    partnerAppTab, partnerFeedbackList, setSelectedFeedbackDetail, setShowFeedbackDetailModal, setShowNewFeedbackModal, t
  } = useApp();
  return (
    <>
              {partnerAppTab === 'feedback' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{t('Feedback & Issues', 'प्रतिक्रिया और मुद्दे', 'ফিডব্যাক ও সমস্যা')}</h4>
                    <button className="btn btn-primary" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }} onClick={() => setShowNewFeedbackModal(true)}>
                      + {t('New Feedback', 'नई प्रतिक्रिया', 'নতুন ফিডব্যাক')}
                    </button>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
<table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '0.4rem' }}>{t('Date', 'दिनांक', 'তারিখ')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Category', 'श्रेणी', 'শ্রেণী')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Subject', 'विषय', 'বিষয়')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Status', 'स्थिति', 'স্ট্যাটাস')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partnerFeedbackList.map(fb => (
                        <tr key={fb.id} style={{ borderBottom: '1px dashed var(--border-color)', cursor: 'pointer' }} onClick={() => { setSelectedFeedbackDetail(fb); setShowFeedbackDetailModal(true); }}>
                          <td style={{ padding: '0.4rem', fontSize: '0.65rem' }}>{new Date(fb.created_at).toLocaleDateString()}</td>
                          <td style={{ padding: '0.4rem' }}><span className="badge badge-secondary">{fb.category}</span></td>
                          <td style={{ padding: '0.4rem', fontWeight: 'bold' }}>{fb.subject}</td>
                          <td style={{ padding: '0.4rem' }}>
                            <span className={`badge ${fb.status === 'RESOLVED' ? 'badge-success' : 'badge-warning'}`}>
                              {fb.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {partnerFeedbackList.length === 0 && (
                        <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                          {t("No feedback or issues reported yet.", "अभी तक कोई प्रतिक्रिया या समस्या दर्ज नहीं की गई है।", "কোনো ফিডব্যাক বা সমস্যা এখনো রিপোর্ট করা হয়নি।")}
                        </td></tr>
                      )}
                    </tbody>
                  </table>
</div>
                </div>
              )}

              {/* TAB 6: PROFILE */}
    </>
  );
}
