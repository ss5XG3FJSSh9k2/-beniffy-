import React from 'react';
import { useApp } from '../../context/AppContext';

export default function AdminFraud() {
  const {
    adminFraudReports, adminTab, fraudReportTab, setFraudReportAdminNotes, setFraudReportTab, setSelectedFraudReportDetail
  } = useApp();
  return (
    <>
              {(adminTab === 'fraud_reports' || adminTab === 'fraud') && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.4rem', margin: 0 }}>Fraud Reports Queue</h2>
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      {['NEW', 'TRIAGING', 'RESOLVED', 'DISMISSED'].map(st => {
                        const cnt = adminFraudReports.filter(r => r.status === st).length;
                        return (
                          <button 
                            key={st}
                            className={`btn ${fraudReportTab === st ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                            onClick={() => setFraudReportTab(st)}
                          >
                            {st} ({cnt})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="table-scroll">
<table className="admin-table">
                    <thead>
                      <tr>
                        <th>Submitted</th>
                        <th>Reporter ID</th>
                        <th>Subject</th>
                        <th>Linked Entity</th>
                        <th>Description Preview</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminFraudReports
                        .filter(r => r.status === fraudReportTab)
                        .map(r => (
                          <tr key={r.id}>
                            <td>{new Date(r.created_at).toLocaleString()}</td>
                            <td style={{ fontFamily: 'monospace' }}>{r.reporter_customer_id}</td>
                            <td style={{ fontWeight: 'bold' }}>{r.subject}</td>
                            <td>{r.linked_entity_type ? `${r.linked_entity_type}:${r.linked_entity_id}` : 'None'}</td>
                            <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '220px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                              {r.description}
                            </td>
                            <td>
                              <span className={`badge ${r.status === 'NEW' ? 'badge-warning' : r.status === 'TRIAGING' ? 'badge-primary' : r.status === 'RESOLVED' ? 'badge-success' : 'badge-secondary'}`}>
                                {r.status}
                              </span>
                            </td>
                            <td>
                              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.65rem' }} onClick={() => {
                                setSelectedFraudReportDetail(r); setFraudReportAdminNotes(r.admin_notes || '');
                              }}>
                                Review & Action
                              </button>
                            </td>
                          </tr>
                        ))}
                      {adminFraudReports.filter(r => r.status === fraudReportTab).length === 0 && (
                        <tr>
                          <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                            No reports in {fraudReportTab} status.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
</div>
                </div>
              )}

    </>
  );
}
