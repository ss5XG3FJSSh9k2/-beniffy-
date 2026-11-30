import React from 'react';
import { useApp } from '../../context/AppContext';

export default function AdminRegions() {
  const {
    adminRegionsList, adminTab, handleDeleteAdminRegion, setEditingRegion, setRegionCode, setRegionCodeUserEdited, setRegionDeliveryFee, setRegionModalError, setRegionName, setShowRegionModal
  } = useApp();
  return (
    <>
              {adminTab === 'regions' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <div>
                      <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0 }}>Region Management</h2>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.25rem 0 0 0' }}>
                        Manage platform coverage areas, codes, and entity assignment counts.
                      </p>
                    </div>
                    <button
                      className="btn btn-primary"
                      onClick={() => {
                        setEditingRegion(null);
                            setRegionName('');
                            setRegionCode('');
                            setRegionDeliveryFee('');
                            setRegionCodeUserEdited(false);
                        setRegionModalError('');
                        setShowRegionModal(true);
                      }}
                    >
                      + Add Region
                    </button>
                  </div>

                  <div className="table-scroll glass-card" style={{ padding: '1rem' }}>
                    <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                          <th style={{ padding: '0.75rem 0.5rem' }}>Name</th>
                          <th style={{ padding: '0.75rem 0.5rem' }}>Code</th>
                          <th style={{ padding: '0.75rem 0.5rem' }}>Delivery fee</th>
                          <th style={{ padding: '0.75rem 0.5rem' }}>Users</th>
                          <th style={{ padding: '0.75rem 0.5rem' }}>Stockists</th>
                          <th style={{ padding: '0.75rem 0.5rem' }}>Partners</th>
                          <th style={{ padding: '0.75rem 0.5rem' }}>Products</th>
                          <th style={{ padding: '0.75rem 0.5rem' }}>Created</th>
                          <th style={{ padding: '0.75rem 0.5rem', whiteSpace: 'nowrap', minWidth: '150px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminRegionsList.length === 0 ? (
                          <tr>
                            <td colSpan="9" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                              No regions configured yet. Click "+ Add Region" to create one.
                            </td>
                          </tr>
                        ) : (
                          adminRegionsList.map(r => (
                            <tr key={r.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                              <td style={{ padding: '0.75rem 0.5rem', fontWeight: 'bold' }}>{r.name}</td>
                              <td style={{ padding: '0.75rem 0.5rem' }}><code>{r.code}</code></td>
<td style={{ padding: '0.75rem 0.5rem' }}>{r.delivery_fee !== null && r.delivery_fee !== undefined ? '₹' + parseFloat(r.delivery_fee).toFixed(2) : <span style={{color: 'var(--text-muted)'}}>Not set. Delivery off</span>}</td>
                              <td style={{ padding: '0.75rem 0.5rem' }}>{r.counts?.users || 0}</td>
                              <td style={{ padding: '0.75rem 0.5rem' }}>{r.counts?.stockists || 0}</td>
                              <td style={{ padding: '0.75rem 0.5rem' }}>{r.counts?.partners || 0}</td>
                              <td style={{ padding: '0.75rem 0.5rem' }}>{r.counts?.products || 0}</td>
                              <td style={{ padding: '0.75rem 0.5rem' }}>{r.created_at ? new Date(r.created_at).toLocaleDateString() : 'N/A'}</td>
                              <td style={{ padding: '0.75rem 0.5rem', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'nowrap' }}>
                                  <button
                                    className="btn btn-secondary"
                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                                    onClick={() => {
                                      setEditingRegion(r);
                                      setRegionName(r.name);
                                      setRegionCode(r.code);
                                      setRegionDeliveryFee(r.delivery_fee !== null && r.delivery_fee !== undefined ? r.delivery_fee : '');
                                      setRegionCodeUserEdited(true);
                                      setRegionModalError('');
                                      setShowRegionModal(true);
                                    }}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    className="btn btn-danger"
                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                                    onClick={() => handleDeleteAdminRegion(r)}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                    </div>
                  )}

    </>
  );
}
