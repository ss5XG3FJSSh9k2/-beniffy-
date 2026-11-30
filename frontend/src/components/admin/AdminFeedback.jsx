import React from 'react';
import { AlertTriangle, ArrowRight, Lock, X } from 'lucide-react';
import { ModalLayer } from '../../components/ModalLayer';
import { PanelErrorBoundary } from '../../components/PanelErrorBoundary';
import { useApp } from '../../context/AppContext';

export default function AdminFeedback() {
  const {
    adminPartnerFeedback, adminTab, allFeedbackReports, feedbackSubTab, handleUpdatePartnerFeedback, partnerFeedbackNotes, partnerFeedbackStatus, partnerFeedbackSubmitting, selectedPartnerFeedback, setFeedbackSubTab, setPartnerFeedbackNotes, setPartnerFeedbackStatus, setPartnerFeedbackSubmitting, setSelectedPartnerFeedback, setShowPartnerFeedbackModal, showPartnerFeedbackModal, t
  } = useApp();
  return (
    <>
              {adminTab === 'feedback' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.4rem', margin: 0 }}>{t('Feedback', 'प्रतिक्रिया', 'ফিডব্যাক')}</h2>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className={`btn ${feedbackSubTab === 'incidents' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFeedbackSubTab('incidents')}>
                        Incident Queue
                      </button>
                      <button className={`btn ${feedbackSubTab === 'partner' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFeedbackSubTab('partner')}>
                        Partner Feedback{adminPartnerFeedback.filter(f => f.status === 'NEW').length > 0 && <span className="badge badge-warning" style={{ marginLeft: '0.3rem', fontSize: '0.65rem' }}>{adminPartnerFeedback.filter(f => f.status === 'NEW').length}</span>}
                      </button>
                    </div>
                  </div>
                  {feedbackSubTab === 'incidents' && (
                    <>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                    View service ratings, wrong items, no-shows, or customer behavioral reports filed by user roles.
                  </p>

                  <div className="table-scroll">
<table className="admin-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Direction</th>
                        <th>Reporter</th>
                        <th>Target (Recipient)</th>
                        <th>Order ID</th>
                        <th>Rating</th>
                        <th>Reason / Incident Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allFeedbackReports.map(fb => (
                        <tr key={fb.id}>
                          <td>{new Date(fb.created_at).toLocaleDateString()}</td>
                          <td>
                            {fb.reporter_role === 'CUSTOMER' ? (
                              <span className="badge badge-success" style={{ fontSize: '0.6rem', padding: '0.15rem 0.35rem' }}>Customer <ArrowRight size={9} style={{ display: 'inline' }} /> Shop</span>
                            ) : (
                              <span className="badge badge-warning" style={{ fontSize: '0.6rem', padding: '0.15rem 0.35rem', background: 'var(--primary-glow)', color: 'var(--primary)' }}>Shop <ArrowRight size={9} style={{ display: 'inline' }} /> Customer</span>
                            )}
                          </td>
                          <td style={{ fontWeight: 'bold' }}>{fb.reporter_name}</td>
                          <td>{fb.target_name} ({fb.target_role === 'STOCKIST' ? 'Shop' : 'Customer'})</td>
                          <td style={{ fontFamily: 'monospace' }}>#{fb.order_id.substring(2).toUpperCase()}</td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                              <span style={{ color: 'var(--warning-text)', fontWeight: 'bold' }}>
                                {'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}
                              </span>
                              {fb.report_flag && (
                                <span className="badge badge-danger" style={{ fontSize: '0.55rem', padding: '0.1rem 0.25rem', display: 'inline-flex', alignItems: 'center', gap: '0.15rem', background: 'var(--danger-bg)', color: 'var(--danger-text)' }}>
                                  <AlertTriangle size={10} /> VIOLATION
                                </span>
                              )}
                            </div>
                          </td>
                          <td>{fb.reason}</td>
                        </tr>
                      ))}
                      {allFeedbackReports.length === 0 && (
                        <tr>
                          <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                            No feedback reports submitted yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
</div>

                    </>
                  )}
                  {feedbackSubTab === 'partner' && (
                    <>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                    {t('View feedback, issues, and requests from onboarded partners.', 'शामिल किए गए पार्टनर से प्रतिक्रिया, समस्याएं और अनुरोध देखें।', 'অনবোর্ড করা পার্টনারদের থেকে ফিডব্যাক, সমস্যা এবং অনুরোধগুলি দেখুন।')}
                  </p>

                  <div className="table-scroll">
<table className="admin-table">
                    <thead>
                      <tr>
                        <th>{t('Date', 'तारीख', 'তারিখ')}</th>
                        <th>{t('Partner', 'पार्टनर', 'পার্টনার')}</th>
                        <th>{t('Category', 'श्रेणी', 'বিভাগ')}</th>
                        <th>{t('Subject', 'विषय', 'বিষয়')}</th>
                        <th>{t('Status', 'स्थिति', 'অবস্থা')}</th>
                        <th>{t('Action', 'कार्रवाई', 'কর্ম')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminPartnerFeedback.map(fb => (
                        <tr key={fb.id}>
                          <td>{new Date(fb.created_at).toLocaleDateString()}</td>
                          <td style={{ fontWeight: 'bold' }}>{fb.partner_name}</td>
                          <td>
                            <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{fb.category}</span>
                          </td>
                          <td style={{ fontWeight: 'bold' }}>{fb.subject}</td>
                          <td>
                            <span className={`badge ${fb.status === 'NEW' ? 'badge-warning' : fb.status === 'REVIEWING' ? 'badge-primary' : fb.status === 'RESOLVED' ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.65rem' }}>
                                {fb.status}
                            </span>
                          </td>
                          <td>
                            <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }} onClick={() => {
                              setSelectedPartnerFeedback(fb);
                              setPartnerFeedbackStatus(fb.status === 'NEW' ? 'REVIEWING' : fb.status);
                              setPartnerFeedbackNotes(fb.admin_notes || '');
                              setShowPartnerFeedbackModal(true);
                            }}>
                                {t('Respond', 'जवाब दें', 'উত্তর দিন')}
                            </button>
                          </td>
                        </tr>
                      ))}
                      {adminPartnerFeedback.length === 0 && (
                        <tr>
                          <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                            {t('No partner feedback submitted yet.', 'अभी तक कोई पार्टनर प्रतिक्रिया सबमिट नहीं की गई है।', 'এখনো কোনো পার্টনার ফিডব্যাক জমা দেওয়া হয়নি।')}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
</div>

                  {showPartnerFeedbackModal && selectedPartnerFeedback && (
                    <ModalLayer>
                    <div className="modal-overlay">
                      <div className="modal-content glass-card" style={{ maxWidth: '520px', width: `calc(90vw / var(--ui-scale))`, maxHeight: `calc(85vh / var(--ui-scale))`, overflowY: 'auto' }}>
                        <PanelErrorBoundary t={t}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h3 style={{ margin: 0 }}>{t('Respond to Partner Feedback', 'पार्टनर प्रतिक्रिया का जवाब दें', 'পার্টনার ফিডব্যাকের উত্তর দিন')}</h3>
                          <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowPartnerFeedbackModal(false)}><X size={14} /></button>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem', marginTop: '0.25rem' }}>
                          {selectedPartnerFeedback.partner_name} &bull; {new Date(selectedPartnerFeedback.created_at).toLocaleString()}
                        </div>
                        
                        <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '8px', marginBottom: '1.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{selectedPartnerFeedback.subject}</h4>
                                <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{selectedPartnerFeedback.category}</span>
                            </div>
                            <div style={{ maxHeight: '140px', overflowY: 'auto', fontSize: '0.85rem', whiteSpace: 'pre-wrap', color: 'var(--text-main)', paddingRight: '0.5rem' }}>
                                {selectedPartnerFeedback.message ? selectedPartnerFeedback.message : <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>{t('No message text', 'कोई संदेश टेक्स्ट नहीं', 'কোন বার্তা টেক্সট নেই')}</span>}
                            </div>
                        </div>

                        <div className="input-group" style={{ marginBottom: '1rem' }}>
                          <label className="input-label">{t('Update Status', 'स्थिति अपडेट करें', 'স্ট্যাটাস আপডেট করুন')}</label>
                          <div role="radiogroup" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            {[
                              { val: 'NEW', label: 'NEW', badge: 'badge-warning' },
                              { val: 'REVIEWING', label: 'REVIEWING', badge: 'badge-primary' },
                              { val: 'RESOLVED', label: 'RESOLVED', badge: 'badge-success' },
                              { val: 'DISMISSED', label: 'DISMISSED', badge: 'badge-danger' }
                            ].map(s => (
                              <button
                                key={s.val}
                                role="radio"
                                aria-checked={partnerFeedbackStatus === s.val}
                                onClick={() => setPartnerFeedbackStatus(s.val)}
                                style={{
                                  padding: '0.4rem 0.8rem',
                                  borderRadius: '20px',
                                  fontSize: '0.75rem',
                                  fontWeight: 'bold',
                                  border: `1px solid ${partnerFeedbackStatus === s.val ? 'var(--text-main)' : 'transparent'}`,
                                  cursor: 'pointer',
                                  opacity: partnerFeedbackStatus === s.val ? 1 : 0.6,
                                  transition: 'transform 0.2s, background-color 0.2s, opacity 0.2s',
                                  outline: 'none'
                                }}
                                className={`badge ${s.badge}`}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    setPartnerFeedbackStatus(s.val);
                                  }
                                }}
                              >
                                {s.label}
                              </button>
                            ))}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                            {partnerFeedbackStatus === 'REVIEWING' && t('In progress', 'प्रगति में है', 'চলমান')}
                            {(partnerFeedbackStatus === 'RESOLVED' || partnerFeedbackStatus === 'DISMISSED') && t('Closes the report and requires a note', 'रिपोर्ट बंद कर देता है और एक नोट की आवश्यकता होती है', 'রিপোর্ট বন্ধ করে এবং একটি নোট প্রয়োজন')}
                          </div>
                        </div>

                        <div className="input-group" style={{ marginBottom: '1.5rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '0.25rem' }}>
                            <label className="input-label" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                              {t('Admin Notes', 'व्यवस्थापक नोट्स', 'অ্যাডমিন নোটস')}
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.2rem', fontWeight: 'normal' }}>
                                <Lock size={12} /> {t('Visible to partner', 'पार्टनर को दिखाई देंगे', 'পার্টনার দেখতে পাবেন')}
                              </span>
                            </label>
                            {['RESOLVED', 'DISMISSED'].includes(partnerFeedbackStatus) && (
                              <span style={{ fontSize: '0.7rem', color: partnerFeedbackNotes.trim().length >= 10 ? 'var(--success)' : 'var(--danger)' }}>
                                {partnerFeedbackNotes.trim().length} / 10 {t('minimum', 'न्यूनतम', 'ন্যূনতম')}
                              </span>
                            )}
                          </div>
                          <textarea 
                            className="text-input" 
                            rows="4" 
                            style={{ resize: 'vertical' }}
                            value={partnerFeedbackNotes}
                            onChange={e => setPartnerFeedbackNotes(e.target.value)}
                            placeholder={t('Add your response or resolution details here...', 'अपना जवाब या समाधान विवरण यहां जोड़ें...', 'আপনার প্রতিক্রিয়া বা সমাধানের বিবরণ এখানে যোগ করুন...')}
                          ></textarea>
                          {selectedPartnerFeedback.admin_notes && selectedPartnerFeedback.updated_at && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                              {t('Last updated:', 'अंतिम अपडेट:', 'শেষ আপডেট:')} {new Date(selectedPartnerFeedback.updated_at).toLocaleString()}
                            </div>
                          )}
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                          <button className="btn btn-secondary" style={{ flex: 1, padding: '0.6rem 0' }} onClick={() => setShowPartnerFeedbackModal(false)} disabled={partnerFeedbackSubmitting}>{t('Cancel', 'रद्द करें', 'বাতিল করুন')}</button>
                          <button className="btn btn-primary" style={{ flex: 1, padding: '0.6rem 0' }} onClick={async () => {
                            setPartnerFeedbackSubmitting(true);
                            await handleUpdatePartnerFeedback();
                            setPartnerFeedbackSubmitting(false);
                          }} disabled={partnerFeedbackSubmitting || (['RESOLVED', 'DISMISSED'].includes(partnerFeedbackStatus) && partnerFeedbackNotes.trim().length < 10)}>
                            {partnerFeedbackSubmitting ? t('Updating...', 'अपडेट हो रहा है...', 'আপডেট হচ্ছে...') : t('Update Feedback', 'प्रतिक्रिया अपडेट करें', 'ফিডব্যাক আপডেট করুন')}
                          </button>
                        </div>
                        </PanelErrorBoundary>
                      </div>
                    </div>
                    </ModalLayer>
                  )}
                  </>
                  )}
                </div>
              )}

    </>
  );
}
