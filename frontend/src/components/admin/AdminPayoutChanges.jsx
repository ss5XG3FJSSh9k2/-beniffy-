import React from 'react';
import { useApp } from '../../context/AppContext';

export default function AdminPayoutChanges() {
  const {
    adminFetch, adminPayoutChanges, adminTab, fetchAdminPayoutChanges
  } = useApp();
  return (
    <>
              {adminTab === 'payout_changes' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Payout changes</h2>
                  <div className="table-scroll">
<table className="admin-table">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Role</th>
                        <th>User</th>
                        <th>Fields Changed</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminPayoutChanges.length === 0 ? (
                        <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No payout changes.</td></tr>
                      ) : adminPayoutChanges.map(n => (
                        <tr key={n.id}>
                          <td>{new Date(n.created_at).toLocaleString()}</td>
                          <td>{n.entity_type}</td>
                          <td>{n.entity_id}</td>
                          <td style={{ fontSize: '0.8rem' }}>
                            {n.reason}
                          </td>
                          <td>
                            {n.reviewed_at ? (
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Reviewed by {n.reviewed_by} on {new Date(n.reviewed_at).toLocaleString()}</span>
                            ) : (
                              <button 
                                className="btn btn-primary" 
                                style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}
                                onClick={async () => {
                                  await adminFetch(`/admin/payout-changes/${n.id}/review`, { method: 'POST' });
                                  fetchAdminPayoutChanges();
                                }}
                              >
                                Mark reviewed
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
</div>
                </div>
              )}

    </>
  );
}
