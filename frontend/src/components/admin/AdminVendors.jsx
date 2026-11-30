import React from 'react';
import { ModalLayer } from '../../components/ModalLayer';
import { PanelErrorBoundary } from '../../components/PanelErrorBoundary';
import { useApp } from '../../context/AppContext';

export default function AdminVendors() {
  const {
    adminNewVendor, adminRegionsList, adminStockists, adminTab, editingVendor, editingVendorName, editingVendorRegionId, handleAssignVendorToStockist, handleCreateVendor, handleDeactivateVendor, handleEditVendorSave, handleReactivateVendor, handleRemoveVendor, regions, selectedRegionId, setAdminNewVendor, setEditingVendor, setEditingVendorName, setEditingVendorRegionId, setSelectedRegionId, setShowInactiveVendors, setStockistListModal, setStockistModalSearch, setVendorAdminStockistId, setVendorAdminVendorId, showInactiveVendors, t, vendorAdminStockistId, vendorAdminVendorId, vendors
  } = useApp();
  return (
    <>
              {adminTab === 'vendors' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Approved Wholesalers List</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                    Configure wholesalers and approve them for local shopkeepers to buy stock from.
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', border: 'none', boxShadow: 'none', background: 'var(--bg-surface-elevated)', borderRadius: '12px', padding: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.25rem' }}>Register Wholesaler</h3>
                        <div className="input-group">
                          <label className="input-label">Wholesaler Name</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Garia Staples Wholesale Hub" 
                            className="text-input" 
                            value={adminNewVendor}
                            onChange={e => setAdminNewVendor(e.target.value)}
                          />
                        </div>
                        <div className="input-group">
                          <label className="input-label">Region Area</label>
                          <select className="text-input" value={selectedRegionId || ''} onChange={e => setSelectedRegionId(e.target.value)}>
                            <option value="">-- Select Region --</option>
                            {regions.map(r => (
                              <option key={r.id} value={r.id}>{r.name}</option>
                            ))}
                          </select>
                          {regions.length === 0 && (
                            <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                              No regions exist. Create one under Advanced → Regions first.
                            </p>
                          )}
                        </div>
                        <button className="btn" style={{ width: '100%', marginTop: '0.5rem' }} onClick={handleCreateVendor} disabled={regions.length === 0}>Register Wholesaler</button>
                      </div>

                      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', border: 'none', boxShadow: 'none', background: 'var(--bg-surface-elevated)', borderRadius: '12px', padding: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.25rem' }}>Approve Wholesaler for Store</h3>
                        <div className="input-group">
                          <label className="input-label">Select Shop</label>
                          <select className="text-input" value={vendorAdminStockistId} onChange={e => setVendorAdminStockistId(e.target.value)}>
                            <option value="">-- Select Shop --</option>
                            {adminStockists.map(s => {
                              const reg = regions.find(r => r.id === s.region_id);
                              const regName = reg ? reg.name : (s.region_id || 'No Region');
                              let label = `${s.name} (${regName})`;
                              if (s.kyc_status === 'PENDING' || (s.kyc_status && s.kyc_status !== 'APPROVED' && s.kyc_status !== 'DEACTIVATED')) {
                                label += ' (KYC pending)';
                              } else if (s.is_active === false || s.kyc_status === 'DEACTIVATED') {
                                label += ' (inactive)';
                              }
                              return (
                                <option key={s.id} value={s.id}>{label}</option>
                              );
                            })}
                          </select>
                        </div>
                        <div className="input-group">
                          <label className="input-label">Select Wholesaler</label>
                          <select className="text-input" value={vendorAdminVendorId} onChange={e => setVendorAdminVendorId(e.target.value)}>
                            <option value="">-- Select Wholesaler --</option>
                            {vendors.filter(v => v.is_active !== false).map(v => (
                              <option key={v.id} value={v.id}>{v.name}</option>
                            ))}
                          </select>
                        </div>
                        <button className="btn" style={{ width: '100%', marginTop: '0.5rem' }} onClick={() => handleAssignVendorToStockist(vendorAdminStockistId, vendorAdminVendorId)} disabled={!vendorAdminStockistId || !vendorAdminVendorId}>
                          Approve Association
                        </button>
                      </div>
                    </div>

                    <div style={{ minWidth: 0, overflowX: 'auto' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ margin: 0 }}>Wholesalers List</h3>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                          <input type="checkbox" checked={showInactiveVendors} onChange={e => setShowInactiveVendors(e.target.checked)} />
                          Show inactive
                        </label>
                      </div>
                      <div className="table-scroll">
<table className="admin-table">
                        <thead>
                          <tr>
                            <th>Wholesaler ID</th>
                            <th style={{ minWidth: '160px' }}>Name</th>
                            <th>Region Area</th>
                            <th>Assigned Stockists</th>
                            <th>Status</th>
                            <th style={{ whiteSpace: 'nowrap', minWidth: '150px' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {vendors.map(v => (
                            <tr key={v.id}>
                              <td style={{ fontFamily: 'monospace' }}>{v.id}</td>
                              <td style={{ color: v.is_active === false ? 'var(--text-muted)' : 'inherit' }}>{v.name}</td>
                              <td style={{ color: v.is_active === false ? 'var(--text-muted)' : 'inherit' }}>{(regions.find(r => r.id === v.region_id) || adminRegionsList.find(r => r.id === v.region_id) || {}).name || v.region_id || '-'}</td>
                              <td>
                                {v.approved_count > 0 ? (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                      <button
                                        type="button"
                                        className="btn btn-secondary"
                                        style={{ padding: '0.15rem 0.4rem', fontSize: '0.7rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                                        onClick={() => {
                                          setStockistModalSearch('');
                                          setStockistListModal({ vendorName: v.name, stockists: v.approved_stockists });
                                        }}
                                      >
                                        <span className="badge" style={{ background: 'var(--accent)', color: 'var(--on-primary)', borderRadius: '999px', padding: '0 0.4rem' }}>{v.approved_count}</span>
                                        {t('View', 'देखें', 'দেখুন')}
                                      </button>
                                    </div>
                                    <div style={{ fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                                      {(v.approved_stockists || []).slice(0, 3).map(s => (
                                        <span key={s.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                          <span>{s.shop_name || s.name}</span>
                                          {s.is_main && (
                                            <span className="badge badge-primary" style={{ fontSize: '0.65rem', padding: '0.05rem 0.3rem', borderRadius: '4px' }}>
                                              {t('main', 'मुख्य', 'প্রধান')}
                                            </span>
                                          )}
                                        </span>
                                      ))}
                                      {(v.approved_stockists || []).length > 3 && (
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>+{v.approved_stockists.length - 3} {t('more', 'और', 'আরও')}</span>
                                      )}
                                    </div>
                                  </div>
                                ) : (
                                  <span style={{ color: 'var(--text-muted)' }}>{t('None','कोई नहीं','কোনোটি নয়')}</span>
                                )}
                              </td>
                              <td>
                                {v.is_active === false ? (
                                  <span className="badge badge-inactive">INACTIVE</span>
                                ) : (
                                  <span className="badge badge-success">ACTIVE</span>
                                )}
                              </td>
                              <td style={{ whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'nowrap' }}>
                                  <button className="btn btn-outline" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => {
                                    setEditingVendor(v);
                                    setEditingVendorName(v.name);
                                    setEditingVendorRegionId(v.region_id);
                                  }}>{t('Edit', 'संपादित करें', 'সম্পাদনা করুন')}</button>
                                  {v.is_active === false ? (
                                    <button className="btn btn-outline" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', borderColor: 'var(--success)', color: 'var(--success-text)' }} onClick={() => handleReactivateVendor(v)}>{t('Reactivate', 'पुनः सक्रिय करें', 'পুনরায় সক্রিয় করুন')}</button>
                                  ) : (
                                    <button className="btn btn-outline" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', borderColor: 'var(--warning)', color: 'var(--warning-text)' }} onClick={() => handleDeactivateVendor(v)}>{t('Deactivate', 'निष्क्रिय करें', 'নিষ্ক্রিয় করুন')}</button>
                                  )}
                                  <button className="btn btn-outline" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', borderColor: 'var(--danger)', color: 'var(--danger-text)' }} onClick={() => handleRemoveVendor(v)}>{t('Delete', 'हटाएं', 'মুছে ফেলুন')}</button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
</div>
                      
                      {editingVendor && (
                        <ModalLayer>
                        <div className="modal-overlay">
                          <div className="modal-content" style={{ maxWidth: '400px' }}>
                            <PanelErrorBoundary t={t}>
                            <h3 style={{ marginTop: 0 }}>Edit Wholesaler</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                              <div className="input-group">
                                <label className="input-label">Name</label>
                                <input type="text" className="text-input" value={editingVendorName} onChange={e => setEditingVendorName(e.target.value)} />
                              </div>
                              <div className="input-group">
                                <label className="input-label">Region</label>
                                <select className="text-input" value={editingVendorRegionId || ''} onChange={e => setEditingVendorRegionId(e.target.value)}>
                                  <option value="">-- Select Region --</option>
                                  {regions.map(r => (
                                    <option key={r.id} value={r.id}>{r.name}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                              <button className="btn btn-outline" onClick={() => setEditingVendor(null)}>Cancel</button>
                              <button className="btn btn-primary" onClick={handleEditVendorSave}>Save Changes</button>
                            </div>
                            </PanelErrorBoundary>
                          </div>
                        </div>
                        </ModalLayer>
                      )}
                    </div>
                  </div>
                </div>
              )}

    </>
  );
}
