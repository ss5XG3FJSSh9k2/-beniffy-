import React from 'react';
import { useApp } from '../../context/AppContext';

export default function AdminHealth() {
  const {
    adminTab, fetchDbState, healthData, pendingKyc, regions, setAdminTab
  } = useApp();
  return (
    <>
              {adminTab === 'health' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>System Health Dashboard</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                    Key operational health indicators across customer redemptions, partner fulfillment, stockist volume, and platform fraud signals.
                  </p>

                  {pendingKyc.length > 0 && (
                    <div
                      className="glass-card alert-kyc-pending is-clickable"
                      style={{
                        marginBottom: '1.5rem',
                        padding: '0.85rem 1.25rem',
                        borderColor: 'rgba(239, 68, 68, 0.5)',
                        background: 'var(--danger-bg)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                      onClick={() => { setAdminTab('kyc'); fetchDbState(); }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)', fontWeight: 'bold', fontSize: '0.9rem' }}>
                        <span>⚠️ {pendingKyc.length} stockists awaiting KYC approval</span>
                      </div>
                      <button className="btn btn-danger" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }} onClick={(e) => { e.stopPropagation(); setAdminTab('kyc'); fetchDbState(); }}>
                        Review & Approve KYC Queue →
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '1.5rem' }}>
                    <div className="glass-card" style={{ padding: '1rem' }}>
                      <h4 style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>4.1 Redemption Pipeline</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                          <span>Pending Admin Approval &gt; 24h:</span>
                          <span className="badge badge-warning" style={{ fontSize: '0.8rem' }}>{healthData?.redemption_pipeline?.pending_over_24h_count || 0}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                          <span>Approved Awaiting Partner &gt; 48h:</span>
                          <span className="badge badge-danger" style={{ fontSize: '0.8rem' }}>{healthData?.redemption_pipeline?.approved_over_48h_count || 0}</span>
                        </div>
                      </div>
                    </div>

                    <div className="glass-card" style={{ padding: '1rem' }}>
                      <h4 style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>4.4 New Arrivals (Last 30 Days)</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                          <span>New Stockists Onboarded:</span>
                          <span style={{ fontWeight: 'bold', fontSize: '1rem', color: 'var(--accent)' }}>{healthData?.new_arrivals?.new_stockists_30d || 0}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                          <span>New Partners Onboarded:</span>
                          <span style={{ fontWeight: 'bold', fontSize: '1rem', color: 'var(--accent)' }}>{healthData?.new_arrivals?.new_partners_30d || 0}</span>
                        </div>
                      </div>
                    </div>

                    <div className="glass-card" style={{ padding: '1rem' }}>
                      <h4 style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>4.6 System Stats</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.75rem' }}>
                        <div>Customers: <strong>{healthData?.system_stats?.total_customers || 0}</strong></div>
                        <div>Stockists: <strong>{healthData?.system_stats?.total_stockists || 0}</strong></div>
                        <div>Partners: <strong>{healthData?.system_stats?.total_onboarded_partners || 0}</strong></div>
                        <div>Redemptions: <strong>{healthData?.system_stats?.total_redemption_approvals || 0}</strong></div>
                        <div>Ledger Entries: <strong>{healthData?.system_stats?.total_ledger_entries || 0}</strong></div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div className="glass-card" style={{ padding: '1rem' }}>
                      <h4 style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>4.2 Partner Fulfillment Speed (Slowest First, Top 10)</h4>
                      <div className="table-scroll">
<table className="admin-table" style={{ fontSize: '0.75rem' }}>
                        <thead>
                          <tr>
                            <th>Partner Name</th>
                            <th>Median Hours (Approve → Fulfill)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(healthData?.partner_fulfillment_speed || []).map(p => (
                            <tr key={p.partner_id}>
                              <td>{p.partner_name}</td>
                              <td style={{ fontWeight: 'bold', color: p.median_hours > 48 ? 'var(--danger)' : 'var(--accent)' }}>{p.median_hours} hrs</td>
                            </tr>
                          ))}
                          {(!healthData?.partner_fulfillment_speed || healthData.partner_fulfillment_speed.length === 0) && (
                            <tr><td colSpan="2" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No fulfillment history yet.</td></tr>
                          )}
                        </tbody>
                      </table>
</div>
                    </div>

                    <div className="glass-card" style={{ padding: '1rem' }}>
                      <h4 style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>4.3 Stockist Volume Leaderboard (30d GMV)</h4>
                      <div className="table-scroll">
<table className="admin-table" style={{ fontSize: '0.75rem' }}>
                        <thead>
                          <tr>
                            <th>Stockist Name</th>
                            <th>Region</th>
                            <th>30d GMV (Subtotal Sum)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(healthData?.stockist_volume_leaderboard || []).map(s => (
                            <tr key={s.stockist_id}>
                              <td>{s.stockist_name}</td>
                              <td>{regions.find(r => r.id === s.region_id)?.name || s.region_id || '-'}</td>
                              <td style={{ fontWeight: 'bold', color: 'var(--accent)' }}>₹{(s.gmv_30d || 0).toFixed(2)}</td>
                            </tr>
                          ))}
                          {(!healthData?.stockist_volume_leaderboard || healthData.stockist_volume_leaderboard.length === 0) && (
                            <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No stockist GMV data yet.</td></tr>
                          )}
                        </tbody>
                      </table>
</div>
                    </div>
                  </div>

                  <div className="glass-card" style={{ padding: '1rem', marginTop: '1.5rem' }}>
                    <h4 style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>4.5 Active Fraud Signals (NEW / TRIAGING)</h4>
                    <div className="table-scroll">
<table className="admin-table" style={{ fontSize: '0.75rem' }}>
                      <thead>
                        <tr>
                          <th>Entity Type</th>
                          <th>Entity ID / Name</th>
                          <th>Active Fraud Reports</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(healthData?.fraud_signals || []).map((f, idx) => (
                          <tr key={idx}>
                            <td><span className="badge badge-warning">{f.entity_type}</span></td>
                            <td>{f.entity_name || f.entity_id}</td>
                            <td style={{ fontWeight: 'bold', color: 'var(--danger-text)' }}>{f.active_reports_count}</td>
                          </tr>
                        ))}
                        {(!healthData?.fraud_signals || healthData.fraud_signals.length === 0) && (
                          <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No active fraud signals.</td></tr>
                        )}
                      </tbody>
                    </table>
</div>
                  </div>
                </div>
              )}

    </>
  );
}
