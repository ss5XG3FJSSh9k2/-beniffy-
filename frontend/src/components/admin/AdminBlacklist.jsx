import React from 'react';
import { PanelErrorBoundary } from '../../components/PanelErrorBoundary';
import { useApp } from '../../context/AppContext';

export default function AdminBlacklist() {
  const {
    adminTab, blacklistFilter, blacklistSearch, blacklistedUsers, handleRemoveAccountRequest, handleRestoreAccount, renderKycStatusBadge, setBlacklistFilter, setBlacklistSearch
  } = useApp();
  return (
    <>
              {adminTab === 'blacklist' && (
                <PanelErrorBoundary>
                  <div>
                    <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Blacklisted & Rejected Accounts</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                      View accounts blocked or rejected due to fraudulent documentation, duplicate phone numbers, or platform policy decisions.
                    </p>

                    <div className="blacklist-filters" style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
                      <input 
                        type="text"
                        placeholder="Search by phone or name..." 
                        className="text-input"
                        style={{ flex: 1, maxWidth: '300px' }}
                        value={blacklistSearch} 
                        onChange={e => setBlacklistSearch(e.target.value)} 
                      />
                      <select className="text-input"
                        style={{ width: '180px' }}
                        value={blacklistFilter} 
                        onChange={e => setBlacklistFilter(e.target.value)}
                      >
                        <option value="all">All</option>
                        <option value="FRAUD">Fraud</option>
                        <option value="DUPLICATE">Duplicate Phone</option>
                        <option value="DISPUTED">Disputed Document</option>
                        <option value="REJECTED">Rejected</option>
                        <option value="BLACKLISTED">Blacklisted</option>
                      </select>
                    </div>

                    <div className="table-scroll">
<table className="admin-table">
                      <thead>
                        <tr>
                          <th>Type</th>
                          <th>Phone</th>
                          <th>Name</th>
                          <th>Reason</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(Array.isArray(blacklistedUsers) ? blacklistedUsers : [])
                          .filter(u => {
                            const searchLower = (blacklistSearch || '').toLowerCase();
                            const matchesSearch = !searchLower || 
                              (u.phone && String(u.phone).toLowerCase().includes(searchLower)) ||
                              (u.name && String(u.name).toLowerCase().includes(searchLower)) ||
                              (u.type && String(u.type).toLowerCase().includes(searchLower));
                            const filterUpper = (blacklistFilter || 'all').toUpperCase();
                            const matchesFilter = filterUpper === 'ALL' || 
                              (u.reason && String(u.reason).toUpperCase().includes(filterUpper)) ||
                              (u.kyc_status && String(u.kyc_status).toUpperCase().includes(filterUpper));
                            return matchesSearch && matchesFilter;
                          })
                          .map(u => {
                            const reasonText = u.reason || u.kyc_blacklist_reason || u.kyc_rejection_reason || 'No reason recorded';

                            return (
                              <tr key={`${u.source}-${u.user_id || u.id}`}>
                                <td><span className="badge badge-secondary">{u.type || (u.role === 'PARTNER_LEAD' ? 'Partner Lead' : 'Stockist')}</span></td>
                                <td>{u.phone || '-'}</td>
                                <td><strong>{u.name || 'Unnamed'}</strong></td>
                                <td style={{ color: 'var(--danger-text)', fontSize: '0.8rem' }}>{reasonText}</td>
                                <td>{renderKycStatusBadge(u.kyc_status || 'BLACKLISTED', true)}</td>
                                <td>
                                  <div style={{ display: 'flex', gap: '0.3rem' }}>
                                    <button className="btn btn-accent" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleRestoreAccount(u)}>
                                      Restore Account
                                    </button>
                                    <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleRemoveAccountRequest(u)}>
                                      Remove Account
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        {(!blacklistedUsers || !Array.isArray(blacklistedUsers) || blacklistedUsers.length === 0) && (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                              No blacklisted or rejected users currently on record.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
</div>
                  </div>
                </PanelErrorBoundary>
              )}



    </>
  );
}
