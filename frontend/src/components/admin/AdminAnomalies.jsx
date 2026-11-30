import React from 'react';
import { AlertTriangle, CheckCheck, ShieldOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminAnomalies() {
  const {
    adminTab, anomalies, dismissReason, handleDismissAnomaly, handleFlagAnomaly, handleInvestigateAnomaly, setDismissReason
  } = useApp();
  return (
    <>
              {adminTab === 'anomalies' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Suspicious Activity Flags</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                    Platform security engine automatically flags repeat order loops between unique customer-stockist pairs (helps prevent point farming collusion).
                  </p>

                  <div className="table-scroll">
<table className="admin-table">
                    <thead>
                      <tr>
                        <th>Timestamp</th>
                        <th>Customer Name</th>
                        <th>Stockist Store</th>
                        <th>Frequency Metric</th>
                        <th>Flagged Reason</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {anomalies.map(an => (
                        <tr key={an.id}>
                          <td>{new Date(an.created_at).toLocaleTimeString()}</td>
                          <td>{an.customer_name}</td>
                          <td>{an.stockist_name}</td>
                          <td><span className="badge badge-danger">{an.frequency_metric}</span></td>
                          <td style={{ color: 'var(--warning-text)', fontSize: '0.8rem' }}>{an.reason}</td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                              {an.status === 'FLAGGED' ? (
                                <span style={{ color: 'var(--danger-text)', fontWeight: 'bold', fontSize: '0.7rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <AlertTriangle size={12} /> Flagged for Investigation
                                </span>
                              ) : an.status === 'INVESTIGATED' ? (
                                <span style={{ color: 'var(--accent)', fontWeight: 'bold', fontSize: '0.7rem', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                                  <CheckCheck size={10} /> Investigated
                                </span>
                              ) : an.status === 'DISMISSED' ? (
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Dismissed</span>
                              ) : (
                                <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => handleFlagAnomaly(an.id)}>
                                  Flag for Review
                                </button>
                              )}
                              {an.status !== 'DISMISSED' && an.status !== 'INVESTIGATED' && (
                                <>
                                  <button className="btn btn-accent" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }} onClick={() => handleInvestigateAnomaly(an.id)}>
                                    <CheckCheck size={10} /> Mark Investigated
                                  </button>
                                  <div style={{ display: 'flex', gap: '0.2rem' }}>
                                    <input
                                      type="text"
                                      className="text-input"
                                      style={{ fontSize: '0.6rem', padding: '0.2rem 0.3rem', flex: 1 }}
                                      placeholder="Dismiss reason..."
                                      value={dismissReason[an.id] || ''}
                                      onChange={e => setDismissReason(prev => ({ ...prev, [an.id]: e.target.value }))}
                                    />
                                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.6rem' }} onClick={() => handleDismissAnomaly(an.id)} title="Dismiss Flag">
                                      <ShieldOff size={10} />
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {anomalies.length === 0 && (
                        <tr>
                          <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                            No suspicious transaction patterns detected.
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
