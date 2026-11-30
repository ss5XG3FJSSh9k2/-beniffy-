import React from 'react';
import { API_BASE } from '../../lib/api';
import { useApp } from '../../context/AppContext';

export default function AdminCustomers() {
  const {
    adminCustomerSearch, adminCustomers, adminIncludeInactiveCustomers, adminRegionFilter, adminTab, formatPoints, handleToggleCustomerDeactivate, regions, setAdminCustomerSearch, setAdminIncludeInactiveCustomers, setChangePhoneNewNumber, setEditCustomerEmail, setEditCustomerName, setPointsCreditAmount, setPointsCreditReason, setSelectedCustomerDetail, setShowChangePhoneModal, setShowCustomerDetailModal, setShowEditCustomerModal, setShowPointsCreditModal
  } = useApp();
  return (
    <>
              {adminTab === 'customers' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.4rem', margin: 0 }}>All Customers</h2>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      <input 
                        type="text" 
                        placeholder="Search by name or phone..." 
                        className="text-input" 
                        style={{ width: '220px', fontSize: '0.8rem', padding: '0.3rem 0.6rem' }} 
                        value={adminCustomerSearch}
                        onChange={e => setAdminCustomerSearch(e.target.value)}
                      />
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={adminIncludeInactiveCustomers} 
                          onChange={e => setAdminIncludeInactiveCustomers(e.target.checked)} 
                        />
                        Show Deactivated
                      </label>
                    </div>
                  </div>

                  <div className="table-scroll">
<table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Phone</th>
                        <th>Region</th>
                        <th>Points Balance</th>
                        <th>Total Orders</th>
                        <th>Joined Date</th>
                        <th>Status</th>
                        <th style={{ whiteSpace: 'nowrap', minWidth: '340px' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminCustomers
                        .filter(c => adminRegionFilter === 'ALL' || c.region_id === adminRegionFilter)
                        .filter(c => adminIncludeInactiveCustomers ? true : c.is_active !== false)
                        .filter(c => (c.name || '').toLowerCase().includes(adminCustomerSearch.toLowerCase()) || (c.phone || '').includes(adminCustomerSearch))
                        .map(c => (
                          <tr key={c.id} style={c.is_active === false ? { opacity: 0.6, background: 'var(--surface-overlay)' } : {}}>
                            <td style={{ fontWeight: 'bold' }}>{c.name}</td>
                            <td>{c.phone}</td>
                            <td>{regions.find(r => r.id === c.region_id)?.name || c.region_id}</td>
                            <td style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{formatPoints(c.points_balance || 0)}</td>
                            <td>{c.total_orders || 0}</td>
                            <td>{c.created_at ? new Date(c.created_at).toLocaleDateString() : 'N/A'}</td>
                            <td>
                              <span className={`badge ${c.is_active !== false ? 'badge-success' : 'badge-inactive'}`}>
                                {c.is_active !== false ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'nowrap' }}>
                                <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={async () => {
                                  const res = await fetch(`${API_BASE}/admin/customers/${c.id}`);
                                  if (res.ok) {
                                    setSelectedCustomerDetail(await res.json().catch(() => ({})));
                                    setShowCustomerDetailModal(true);
                                  }
                                }}>
                                  Details
                                </button>
                                <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => {
                                  setSelectedCustomerDetail(c); setEditCustomerName(c.name || ''); setEditCustomerEmail(c.email || ''); setShowEditCustomerModal(true);
                                }}>
                                  Edit
                                </button>
                                <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => {
                                  setSelectedCustomerDetail(c); setChangePhoneNewNumber(c.phone || ''); setShowChangePhoneModal(true);
                                }}>
                                  Change Phone
                                </button>
                                <button className="btn btn-accent" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => {
                                  setSelectedCustomerDetail(c); setPointsCreditAmount(''); setPointsCreditReason(''); setShowPointsCreditModal(true);
                                }}>
                                  + Points
                                </button>
                                <button className={`btn ${c.is_active !== false ? 'btn-danger' : 'btn-secondary'}`} style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => handleToggleCustomerDeactivate(c)}>
                                  {c.is_active !== false ? 'Deactivate' : 'Reactivate'}
                                </button>
                              </div>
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
