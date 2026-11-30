import React from 'react';
import { API_BASE } from '../../lib/api';
import { SERVICE_TYPES, getServiceTypeLabel } from '../../lib/services';
import { useApp } from '../../context/AppContext';

export default function AdminPartners() {
  const {
    UNRESOLVED_LEAD_STATUSES, adminPartners, adminTab, fetchAdminPartners, handleReconsiderLead, openPromoteLeadModal, partnerActiveFilter, partnerLeads, partnerRegionFilter, partnerServiceFilter, partnerSubTab, regions, setPartnerActiveFilter, setPartnerRegionFilter, setPartnerServiceFilter, setPartnerSubTab, setRejectLeadId, setSelectedPartnerDetail, setShowRejectLeadModal, setShowRejectedLeads, showRejectedLeads
  } = useApp();
  return (
    <>
              {(adminTab === 'partners' || adminTab === 'leads') && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.4rem', margin: 0 }}>All Partners Management</h2>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className={`btn ${partnerSubTab === 'leads' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setPartnerSubTab('leads')}>
                        Partner Leads ({partnerLeads.length})
                      </button>
                      <button className={`btn ${partnerSubTab === 'onboarded' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setPartnerSubTab('onboarded'); fetchAdminPartners(); }}>
                        Onboarded Partners ({adminPartners.length})
                      </button>
                    </div>
                  </div>

                  {partnerSubTab === 'leads' && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                          Partner lead inquiries submitted from local cable operators and internet service providers.
                        </p>
                        <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                          <input type="checkbox" checked={showRejectedLeads} onChange={e => setShowRejectedLeads(e.target.checked)} />
                          Show rejected
                        </label>
                      </div>
                      <div className="table-scroll">
<table className="admin-table">
                        <thead>
                          <tr>
                            <th>Lead ID</th>
                            <th>Company Name</th>
                            <th>Contact Person</th>
                            <th>Phone</th>
                            <th>Service Type</th>
                            <th>Region</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {partnerLeads.filter(l => {
                            const validStatuses = ['NEW', 'CONTACTED', 'NEGOTIATING', 'ONBOARDED'];
                            if (showRejectedLeads) return validStatuses.includes(l.status || 'NEW') || l.status === 'REJECTED';
                            return validStatuses.includes(l.status || 'NEW');
                          }).map(lead => (
                            <tr key={lead.id} style={{ opacity: lead.status === 'REJECTED' ? 0.6 : 1 }}>
                              <td style={{ fontFamily: 'monospace' }}>{lead.id}</td>
                              <td style={{ fontWeight: 'bold' }}>{lead.name}</td>
                              <td>{lead.contact_name || '-'}</td>
                              <td>{lead.phone}</td>
                              <td>{(Array.isArray(lead.service_types) && lead.service_types.length > 0 ? lead.service_types : [lead.service_type || 'CABLE']).map(st => getServiceTypeLabel(st)).join(', ')}</td>
                              <td>{regions.find(r => r.id === lead.region_id)?.name || lead.region_id || '-'}</td>
                              <td>
                                <span className={`badge ${lead.status === 'ONBOARDED' ? 'badge-success' : lead.status === 'REJECTED' ? 'badge-danger' : lead.status === 'CONTACTED' ? 'badge-primary' : 'badge-warning'}`}>
                                  {lead.status || 'NEW'}
                                </span>
                              </td>
                              <td>
                                {lead.status === 'REJECTED' ? (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Reason: {lead.reason || 'Unknown'}</span>
                                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem', alignSelf: 'flex-start' }} onClick={() => handleReconsiderLead(lead.id)}>
                                      Reconsider
                                    </button>
                                  </div>
                                ) : (
                                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                                    {UNRESOLVED_LEAD_STATUSES.includes(lead.status || 'NEW') && (
                                      <>
                                        <button className="btn btn-accent" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => openPromoteLeadModal(lead)}>
                                          Promote to Partner
                                        </button>
                                        <button className="btn btn-danger" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => { setRejectLeadId(lead.id); setShowRejectLeadModal(true); }}>
                                          Do Not Onboard
                                        </button>
                                      </>
                                    )}
                                    {lead.status === 'ONBOARDED' && (
                                      <span style={{ fontSize: '0.65rem', color: 'var(--accent)' }}>Onboarded</span>
                                    )}
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                          {partnerLeads.length === 0 && (
                            <tr><td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No partner leads submitted.</td></tr>
                          )}
                        </tbody>
                      </table>
</div>
                    </div>
                  )}

                  {partnerSubTab === 'onboarded' && (
                    <div>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                        Onboarded cable and broadband partners providing bill discount redemption packages.
                      </p>

                      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'center' }}>
                        <div>
                          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: '0.35rem' }}>Region:</label>
                          <select className="text-input" style={{ width: 'auto', fontSize: '0.75rem', }} value={partnerRegionFilter} onChange={e => setPartnerRegionFilter(e.target.value)}>
                            <option value="ALL">All Regions</option>
                            {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: '0.35rem' }}>Service:</label>
                          <select className="text-input" style={{ width: 'auto', fontSize: '0.75rem', }} value={partnerServiceFilter} onChange={e => setPartnerServiceFilter(e.target.value)}>
                            <option value="ALL">All Services</option>
                            {SERVICE_TYPES.map(st => (
                              <option key={st.value} value={st.value}>{st.label}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: '0.35rem' }}>Active Status:</label>
                          <select className="text-input" style={{ width: 'auto', fontSize: '0.75rem', }} value={partnerActiveFilter} onChange={e => setPartnerActiveFilter(e.target.value)}>
                            <option value="ALL">All Statuses</option>
                            <option value="ACTIVE">Active Only</option>
                            <option value="INACTIVE">Inactive Only</option>
                          </select>
                        </div>
                      </div>

                      <div className="table-scroll">
<table className="admin-table">
                        <thead>
                          <tr>
                            <th>Partner Name</th>
                            <th>Contact Phone</th>
                            <th>Services</th>
                            <th>Regions</th>
                            <th>Packages</th>
                            <th>Bound Customers</th>
                            <th>Status</th>
                            <th>Onboarded Date</th>
                            <th style={{ whiteSpace: 'nowrap', minWidth: '150px' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {adminPartners
                            .filter(p => partnerServiceFilter === 'ALL' || (p.service_types || []).includes(partnerServiceFilter))
                            .filter(p => partnerActiveFilter === 'ALL' ? true : partnerActiveFilter === 'ACTIVE' ? p.is_active !== false : p.is_active === false)
                            .map(p => (
                              <tr key={p.id} style={p.is_active === false ? { opacity: 0.6, background: 'var(--surface-overlay)' } : {}}>
                                <td style={{ fontWeight: 'bold' }}>{p.display_name} <br/><span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{p.legal_name}</span></td>
                                <td>{p.contact_phone}</td>
                                <td>{(p.service_types || []).map(st => getServiceTypeLabel(st)).join(', ')}</td>
                                <td>{p.region_count ?? [...new Set((p.regions || []).map(r => r.region_id))].length}</td>
                                <td>{(p.packages || []).length}</td>
                                <td>{p.bound_customers_count || 0}</td>
                                <td><span className={`badge ${p.is_active !== false ? 'badge-success' : 'badge-inactive'}`}>{p.is_active !== false ? 'Active' : 'Inactive'}</span></td>
                                <td style={{ fontSize: '0.7rem' }}>{p.onboarded_at ? new Date(p.onboarded_at).toLocaleDateString() : 'N/A'}</td>
                                <td style={{ whiteSpace: 'nowrap' }}>
                                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'nowrap' }}>
                                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={async () => {
                                      const res = await fetch(`${API_BASE}/admin/partners/${p.id}`);
                                      if (res.ok) setSelectedPartnerDetail(await res.json().catch(() => ({})));
                                      else setSelectedPartnerDetail(p);
                                    }}>
                                      Details
                                    </button>
                                    <button className={`btn ${p.is_active !== false ? 'btn-danger' : 'btn-secondary'}`} style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={async () => {
                                      const endpoint = p.is_active !== false ? 'deactivate' : 'reactivate';
                                      await fetch(`${API_BASE}/admin/partners/${p.id}/${endpoint}`, { method: 'POST' });
                                      fetchAdminPartners();
                                    }}>
                                      {p.is_active !== false ? 'Deactivate' : 'Reactivate'}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          {adminPartners.length === 0 && (
                            <tr><td colSpan="9" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No onboarded partners found.</td></tr>
                          )}
                        </tbody>
                      </table>
</div>
                    </div>
                  )}
                </div>
              )}

    </>
  );
}
