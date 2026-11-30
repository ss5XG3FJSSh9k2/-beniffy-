import React from 'react';
import { API_BASE } from '../../lib/api';
import { useApp } from '../../context/AppContext';

export default function AdminStockists() {
  const {
    adminIncludeInactiveStockists, adminRegionFilter, adminStockistLookupLoading, adminStockistLookupResult, adminStockistSearchField, adminStockistSearchText, adminStockists, adminTab, dbState, handleDeleteStockist, handleKycLookup, handleToggleStockistDeactivate, regions, renderKycStatusBadge, setAdminIncludeInactiveStockists, setAdminStockistLookupResult, setAdminStockistSearchField, setAdminStockistSearchText, setAdminTab, setCommissionRatePreview, setCommissionTypedConfirm, setEditStkAddress, setEditStkClose, setEditStkEta, setEditStkIdNumber, setEditStkIdType, setEditStkKeepOldVendor, setEditStkLinkedAccount, setEditStkMinOrder, setEditStkName, setEditStkOpen, setEditStkOwnerName, setEditStkPhone, setEditStkRadius, setEditStkRegion, setEditStkVendor, setNewCommissionRate, setNewStockistRegion, setSelectedStockistDetail, setShowCommissionRateModal, setShowCreateStockistModal, setShowEditStockistModal, setShowStockistDetailModal, setShowStockistRegionModal, setStockistBindingsCount, t, vendors
  } = useApp();
  return (
    <>
              {adminTab === 'stockists' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <select className="text-input" 
                        style={{ fontSize: '0.8rem', width: 'auto' }}
                        value={adminStockistSearchField}
                        onChange={e => {
                          setAdminStockistSearchField(e.target.value);
                          setAdminStockistSearchText('');
                          setAdminStockistLookupResult(null);
                        }}
                      >
                        <option value="ALL">All fields</option>
                        <option value="NAME">Owner name</option>
                        <option value="SHOP">Shop name</option>
                        <option value="PHONE">Phone</option>
                        <option value="KYC_ID">KYC ID number</option>
                      </select>
                      <input 
                        type="text" 
                        className="text-input"
                        placeholder={adminStockistSearchField === 'KYC_ID' ? 'Enter full 12-digit ID' : t('Search...', 'खोजें...', 'খুঁজুন...')}
                        maxLength={adminStockistSearchField === 'KYC_ID' ? 12 : undefined}
                        style={{ fontSize: '0.8rem', padding: '0.35rem 0.5rem', width: '220px', background: 'var(--bg-surface)' }}
                        value={adminStockistSearchText}
                        onChange={e => {
                          if (adminStockistSearchField === 'KYC_ID') {
                            setAdminStockistSearchText(e.target.value.replace(/\D/g, '').slice(0, 12));
                            setAdminStockistLookupResult(null);
                          } else {
                            setAdminStockistSearchText(e.target.value);
                          }
                        }}
                        onKeyDown={e => {
                          if (e.key === 'Enter' && adminStockistSearchField === 'KYC_ID' && adminStockistSearchText.length === 12) {
                            handleKycLookup();
                          }
                        }}
                      />
                      {adminStockistSearchField === 'KYC_ID' && (
                        <button 
                          className="btn btn-primary" 
                          style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
                          disabled={adminStockistSearchText.length < 12 || adminStockistLookupLoading}
                          onClick={handleKycLookup}
                        >
                          {adminStockistLookupLoading ? '...' : 'Lookup'}
                        </button>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={adminIncludeInactiveStockists} 
                          onChange={e => setAdminIncludeInactiveStockists(e.target.checked)} 
                        />
                        Show Inactive
                      </label>
                      <button className="btn btn-accent" style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }} onClick={() => setShowCreateStockistModal(true)}>
                        + Add New Stockist
                      </button>
                    </div>
                  </div>

                  {adminStockistSearchField === 'KYC_ID' ? (
                    <div style={{ background: 'var(--bg-surface-elevated)', padding: '2rem', borderRadius: '8px', textAlign: 'center', marginTop: '1rem', border: '1px solid var(--border-color)' }}>
                      {adminStockistLookupResult === 'NOT_FOUND' ? (
                        <p style={{ color: 'var(--text-muted)' }}>No stockist found with that ID number</p>
                      ) : adminStockistLookupResult ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                          <h3 style={{ margin: 0 }}>Found: {adminStockistLookupResult.name}</h3>
                          <p style={{ margin: 0, color: 'var(--text-muted)' }}>Owner: {adminStockistLookupResult.user_name} | Phone: {adminStockistLookupResult.user_phone}</p>
                          <button 
                            className="btn btn-secondary" 
                            onClick={async () => {
                              const res = await fetch(`${API_BASE}/admin/stockists/${adminStockistLookupResult.id}`);
                              if (res.ok) {
                                setSelectedStockistDetail(await res.json().catch(() => ({})));
                                setShowStockistDetailModal(true);
                              }
                            }}
                          >
                            View Details
                          </button>
                        </div>
                      ) : (
                        <p style={{ color: 'var(--text-muted)' }}>Enter the full 12-digit ID number</p>
                      )}
                    </div>
                  ) : (
                    <div className="table-scroll">
<table className="admin-table stockist-table" style={{ minWidth: '920px' }}>
                      <thead>
                        <tr>
                          <th>Name / Shop</th>
                          <th style={{ minWidth: '95px' }}>Region</th>
                          <th>Vendor</th>
                          <th>Commission Rate</th>
                          <th>30d Earnings (GMV)</th>
                          <th>Pending Orders</th>
                          <th style={{ whiteSpace: 'nowrap', minWidth: '75px' }}>Status</th>
                          <th>Customers can see it</th>
                          <th style={{ whiteSpace: 'nowrap', minWidth: '340px', position: 'static' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          const filteredList = adminStockists
                            .filter(s => adminRegionFilter === 'ALL' || s.region_id === adminRegionFilter)
                            .filter(s => {
                              const ACTIVE_LIST_STATUSES = ['APPROVED'];
                              const INACTIVE_LIST_STATUSES = ['DEACTIVATED', 'PENDING'];
                              const visible = adminIncludeInactiveStockists
                                ? [...ACTIVE_LIST_STATUSES, ...INACTIVE_LIST_STATUSES]
                                : ACTIVE_LIST_STATUSES;
                              return visible.includes(s.kyc_status);
                            })
                            .filter(s => {
                              if (!adminStockistSearchText.trim()) return true;
                              const q = adminStockistSearchText.trim().toLowerCase();
                              const qDigits = q.replace(/\D/g, '');
                              const isMostlyDigits = q.length > 0 && (qDigits.length / q.length) > 0.6;
                              
                              const name = String(s.name || '').toLowerCase();
                              const owner = String(s.user_name || '').toLowerCase();
                              const phoneStr = String(s.user_phone || s.phone || s.contact_phone || '');
                              const phoneDigits = phoneStr.replace(/\D/g, '');

                              if (adminStockistSearchField === 'ALL') {
                                if (name.includes(q) || owner.includes(q)) return true;
                                if (isMostlyDigits && qDigits && phoneDigits.includes(qDigits)) return true;
                                if (!isMostlyDigits && phoneStr.toLowerCase().includes(q)) return true;
                                return false;
                              } else if (adminStockistSearchField === 'NAME') {
                                return owner.includes(q);
                              } else if (adminStockistSearchField === 'SHOP') {
                                return name.includes(q);
                              } else if (adminStockistSearchField === 'PHONE') {
                                return qDigits && phoneDigits.includes(qDigits);
                              }
                              return true;
                            });

                          if (!dbState) {
                            return (
                              <tr>
                                <td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                  Loading stockists...
                                </td>
                              </tr>
                            );
                          }
                          if (filteredList.length === 0) {
                            return (
                              <tr>
                                <td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                  {adminStockistSearchField === 'KYC_ID' ? (
                                    "No stockist found with that ID number."
                                  ) : (
                                    adminIncludeInactiveStockists ? (
                                      "No stockists match your search."
                                    ) : (
                                      <span>
                                        No approved stockists match. Try <button className="btn-link" style={{ padding: 0, border: 'none', background: 'transparent', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setAdminIncludeInactiveStockists(true)}>Show Inactive</button>, or check <button className="btn-link" style={{ padding: 0, border: 'none', background: 'transparent', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setAdminTab('blacklist')}>Blacklisted & Rejected</button>.
                                      </span>
                                    )
                                  )}
                                </td>
                              </tr>
                            );
                          }

                          return filteredList.map(s => {
                            const vName = vendors.find(v => v.id === s.vendor_id)?.name || s.vendor_id || 'N/A';
                            return (
                              <tr key={s.id} style={s.is_active === false || s.kyc_status === 'DEACTIVATED' ? { opacity: 0.6, background: 'var(--surface-overlay)' } : {}}>
                                <td>
                                  <div style={{ fontWeight: 'bold' }}>{s.name}</div>
                                  <div style={{ fontSize: '0.85em', fontWeight: 'normal', opacity: 0.8 }}>
                                    {s.user_name || <span style={{ fontStyle: 'italic' }}>No Owner Record</span>}
                                    {s.user_phone ? ` (${s.user_phone})` : (s.phone ? ` (${s.phone})` : '')}
                                  </div>
                                </td>
                                <td style={{ overflowWrap: 'normal', wordBreak: 'normal', minWidth: '95px' }}>{regions.find(r => r.id === s.region_id)?.name || s.region_id}</td>
                                <td>{vName}</td>
                                <td style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{s.commission_rate}%</td>
                                <td style={{ color: 'var(--accent)', fontWeight: 'bold' }}>₹{(s.gmv_30d || 0).toFixed(2)}</td>
                                <td>{s.pending_orders_count || 0}</td>
                                <td style={{ whiteSpace: 'nowrap', minWidth: '75px' }}>
                                  {renderKycStatusBadge(s.kyc_status, s.is_active)}
                                </td>
                                <td style={{ whiteSpace: 'nowrap' }}>
                                  {s.customer_visible ? (
                                    <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>Yes</span>
                                  ) : (
                                    <span className="badge badge-danger" style={{ fontSize: '0.7rem' }}>
                                      No ({s.customer_visibility_reason || 'inactive'})
                                    </span>
                                  )}
                                </td>
                                <td style={{ whiteSpace: 'nowrap', position: 'static' }}>
                                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'nowrap' }}>
                                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={async () => {
                                      const res = await fetch(`${API_BASE}/admin/stockists/${s.id}`);
                                      if (res.ok) {
                                        setSelectedStockistDetail(await res.json().catch(() => ({})));
                                        setShowStockistDetailModal(true);
                                      }
                                    }}>
                                      Details
                                    </button>
                                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={async () => {
                                      const res = await fetch(`${API_BASE}/admin/stockists/${s.id}`);
                                      if (res.ok) {
                                        const detail = await res.json().catch(() => ({}));
                                        setSelectedStockistDetail(detail);
                                        setEditStkName(detail.name);
                                        setEditStkAddress(detail.address || detail.user?.address || '');
                                        setEditStkOpen(detail.opening_time || '08:00');
                                        setEditStkClose(detail.closing_time || '20:00');
                                        setEditStkEta(detail.prep_eta_minutes || 15);
                                        setEditStkRadius(detail.delivery_radius_km || 3.0);
                                        setEditStkRegion(detail.region_id || '');
                                        setEditStkVendor(detail.vendor_id || '');
                                        setEditStkMinOrder(detail.min_order_value || 0);
                                        
                                        let kyc = detail.user?.kyc_details;
                                        if (typeof kyc === 'string') { try { kyc = JSON.parse(kyc) } catch(e){} }
                                        setEditStkIdType(kyc?.id_type || detail.user?.kyc_id_type || 'AADHAAR');
                                        setEditStkIdNumber(kyc?.id_number || detail.user?.kyc_id_number || '');
                                        setEditStkOwnerName(detail.user?.name || detail.name || '');
                                        setEditStkPhone(detail.user?.phone || detail.phone || '');
                                        setEditStkKeepOldVendor(false);
                                        setEditStkLinkedAccount(detail.linked_account_id || detail.stockist?.linked_account_id || '');
                                        
                                        setShowEditStockistModal(true);
                                      }
                                    }}>
                                      Edit
                                    </button>
                                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => {
                                      setSelectedStockistDetail(s); setNewCommissionRate(s.commission_rate.toString()); setCommissionRatePreview(null); setCommissionTypedConfirm(''); setShowCommissionRateModal(true);
                                    }}>
                                      Commission
                                    </button>
                                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={async () => {
                                      setSelectedStockistDetail(s); setNewStockistRegion(s.region_id);
                                      const ordersRes = await fetch(`${API_BASE}/orders?stockistId=${s.id}`);
                                      if (ordersRes.ok) {
                                        const oList = await ordersRes.json().catch(() => ({}));
                                        setStockistBindingsCount(new Set(oList.map(ord => ord.customer_id)).size);
                                      }
                                      setShowStockistRegionModal(true);
                                    }}>
                                      Region
                                    </button>
                                    <button className={`btn ${s.is_active !== false ? 'btn-warning' : 'btn-secondary'}`} style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => handleToggleStockistDeactivate(s)}>
                                      {s.is_active !== false ? 'Deactivate' : 'Reactivate'}
                                    </button>
                                    {s.hasOrders ? (
                                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem', opacity: 0.4, cursor: 'not-allowed' }} title="Cannot delete: stockist has order history. Deactivate instead." disabled>
                                        Delete
                                      </button>
                                    ) : (
                                      <button className="btn btn-danger" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => handleDeleteStockist(s)}>
                                        Delete
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          });
                        })()}
                      </tbody>
                    </table>
</div>
                  )}
                </div>
              )}

    </>
  );
}
