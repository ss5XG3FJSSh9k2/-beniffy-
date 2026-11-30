import React from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminRedemptions() {
  const {
    adminTab, exportRedemptionsCsv, formatPoints, handleCompleteRedemption, pendingRedemptions
  } = useApp();
  return (
    <>
              {(adminTab === 'redemptions' || adminTab === 'bills') && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div>
                      <h2 style={{ fontSize: '1.4rem' }}>Subscriber Bill Discounts</h2>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        Approve and synchronize redeemed bill discounts with Beniffy billing system.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem', fontSize: '0.8rem' }} onClick={exportRedemptionsCsv}>
                        <Download size={14} /> Export CSV
                      </button>
                    </div>
                  </div>

                  <div className="table-scroll">
<table className="admin-table">
                    <thead>
                      <tr>
                        <th>Discount Reference ID</th>
                        <th>Date</th>
                        <th>Subscriber Name</th>
                        <th>Subscriber Phone</th>
                        <th>Subscriber Discount</th>
                        <th>Redemption Type</th>
                        <th>Sync Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingRedemptions.map(r => (
                        <tr key={r.id}>
                          <td style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{r.id}</td>
                          <td>{new Date(r.created_at).toLocaleDateString()}</td>
                          <td>{r.customer_name}</td>
                          <td>{r.customer_phone}</td>
                          <td style={{ fontWeight: 'bold', color: 'var(--accent)' }}>{formatPoints(Math.abs(r.amount))}</td>
                          <td>{r.description || 'N/A'}</td>
                          <td>
                            <span className={`badge ${r.billing_sync_status === 'SYNCED' ? 'badge-success' : 'badge-warning'}`}>
                              {r.billing_sync_status || 'PENDING'}
                            </span>
                          </td>
                          <td>
                            {r.billing_sync_status !== 'SYNCED' ? (
                              <button className="btn btn-accent" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleCompleteRedemption(r.id)}>
                                Approve & Sync Bill Discount
                              </button>
                            ) : (
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Synced to Billing</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {pendingRedemptions.length === 0 && (
                        <tr>
                          <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                            No subscriber redemptions logged.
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
