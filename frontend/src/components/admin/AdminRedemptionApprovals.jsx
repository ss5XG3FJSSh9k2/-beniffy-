import React from 'react';
import { API_BASE } from '../../lib/api';
import { useApp } from '../../context/AppContext';

export default function AdminRedemptionApprovals() {
  const {
    adminRedemptionApprovals, adminTab, formatPoints, fulfilledSearchText, redemptionApprovalSubTab, setApproveNotes, setFulfilledSearchText, setRedemptionApprovalSubTab, setRejectReason, setResolveNotes, setResolveOutcome, setSelectedRedemptionDetail, setSelectedRedemptionToApprove, setSelectedRedemptionToReject, setSelectedRedemptionToResolve, setShowApproveRedemptionModal, setShowRejectRedemptionModal, setShowResolveDisputeModal
  } = useApp();
  return (
    <>
              {adminTab === 'redemption_approvals' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.4rem', margin: 0 }}>Redemption Approvals Queue</h2>
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      <button className={`btn ${redemptionApprovalSubTab === 'pending' ? 'btn-primary' : 'btn-secondary'}`} style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }} onClick={() => setRedemptionApprovalSubTab('pending')}>
                        Pending ({adminRedemptionApprovals.filter(r => r.status === 'PENDING_ADMIN_APPROVAL').length})
                      </button>
                      <button className={`btn ${redemptionApprovalSubTab === 'approved' ? 'btn-primary' : 'btn-secondary'}`} style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }} onClick={() => setRedemptionApprovalSubTab('approved')}>
                        Approved ({adminRedemptionApprovals.filter(r => r.status === 'APPROVED_AWAITING_PARTNER').length})
                      </button>
                      <button className={`btn ${redemptionApprovalSubTab === 'fulfilled' ? 'btn-primary' : 'btn-secondary'}`} style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }} onClick={() => setRedemptionApprovalSubTab('fulfilled')}>
                        Fulfilled ({adminRedemptionApprovals.filter(r => r.status === 'FULFILLED').length})
                      </button>
                      <button className={`btn ${redemptionApprovalSubTab === 'rejected' ? 'btn-primary' : 'btn-secondary'}`} style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }} onClick={() => setRedemptionApprovalSubTab('rejected')}>
                        Rejected ({adminRedemptionApprovals.filter(r => r.status === 'REJECTED').length})
                      </button>
                      <button className={`btn ${redemptionApprovalSubTab === 'disputed' ? 'btn-primary' : 'btn-secondary'}`} style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }} onClick={() => setRedemptionApprovalSubTab('disputed')}>
                        Disputed ({adminRedemptionApprovals.filter(r => r.status === 'DISPUTED').length})
                        {adminRedemptionApprovals.filter(r => r.status === 'DISPUTED').length > 0 && <span className="badge badge-warning" style={{ marginLeft: '0.3rem' }}>{adminRedemptionApprovals.filter(r => r.status === 'DISPUTED').length} action needed</span>}
                      </button>
                    </div>
                  </div>

                  {redemptionApprovalSubTab === 'pending' && (
                    <div className="table-scroll">
<table className="admin-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Customer</th>
                          <th>Partner</th>
                          <th>Package</th>
                          <th>Face Value</th>
                          <th>Points Deducted</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminRedemptionApprovals.filter(r => r.status === 'PENDING_ADMIN_APPROVAL').map(r => (
                          <tr key={r.id}>
                            <td style={{ fontSize: '0.7rem' }}>{new Date(r.created_at).toLocaleString()}</td>
                            <td style={{ fontWeight: 'bold' }}>{r.customer_name}<br/><span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{r.customer_phone}</span></td>
                            <td>{r.partner_name}</td>
                            <td>{r.package_name}</td>
                            <td>₹{r.face_value_rupees}</td>
                            <td style={{ fontWeight: 'bold', color: 'var(--accent)' }}>{formatPoints(r.points_deducted)}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.35rem' }}>
                                <button className="btn btn-accent" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => { setSelectedRedemptionToApprove(r); setApproveNotes(''); setShowApproveRedemptionModal(true); }}>
                                  Approve
                                </button>
                                <button className="btn btn-danger" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => { setSelectedRedemptionToReject(r); setRejectReason(''); setShowRejectRedemptionModal(true); }}>
                                  Reject
                                </button>
                                <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={async () => {
                                  const res = await fetch(`${API_BASE}/admin/redemption-approvals/${r.id}`);
                                  if (res.ok) setSelectedRedemptionDetail(await res.json().catch(() => ({})));
                                }}>
                                  Details
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {adminRedemptionApprovals.filter(r => r.status === 'PENDING_ADMIN_APPROVAL').length === 0 && (
                          <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No pending redemption approvals.</td></tr>
                        )}
                      </tbody>
                    </table>
</div>
                  )}

                  {redemptionApprovalSubTab === 'approved' && (
                    <div className="table-scroll">
<table className="admin-table">
                      <thead>
                        <tr>
                          <th>Approved Date</th>
                          <th>Customer</th>
                          <th>Partner</th>
                          <th>Package</th>
                          <th>Face Value</th>
                          <th>Points</th>
                          <th>Status</th>
                          <th>Admin ID</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminRedemptionApprovals.filter(r => r.status === 'APPROVED_AWAITING_PARTNER').map(r => (
                          <tr key={r.id}>
                            <td style={{ fontSize: '0.7rem' }}>{r.approved_at ? new Date(r.approved_at).toLocaleString() : 'N/A'}</td>
                            <td>{r.customer_name}</td>
                            <td>{r.partner_name}</td>
                            <td>{r.package_name}</td>
                            <td>₹{r.face_value_rupees}</td>
                            <td>{formatPoints(r.points_deducted)}</td>
                            <td><span className="badge badge-primary">AWAITING PARTNER</span></td>
                            <td style={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>{r.admin_id}</td>
                          </tr>
                        ))}
                        {adminRedemptionApprovals.filter(r => r.status === 'APPROVED_AWAITING_PARTNER').length === 0 && (
                          <tr><td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No approved redemptions awaiting partner action.</td></tr>
                        )}
                      </tbody>
                    </table>
</div>
                  )}

                  {redemptionApprovalSubTab === 'fulfilled' && (
                    <div>
                      <div style={{ marginBottom: '1rem' }}>
                        <input type="text" placeholder="Search by customer name or phone..." className="text-input" style={{ width: '250px', fontSize: '0.8rem', padding: '0.3rem 0.6rem' }} value={fulfilledSearchText} onChange={e => setFulfilledSearchText(e.target.value)} />
                      </div>
                      <div className="table-scroll">
<table className="admin-table">
                        <thead>
                          <tr>
                            <th>Fulfilled Date</th>
                            <th>Customer</th>
                            <th>Partner</th>
                            <th>Package</th>
                            <th>Face Value</th>
                            <th>Points</th>
                            <th>Partner Notes</th>
                          </tr>
                        </thead>
                        <tbody>
                          {adminRedemptionApprovals
                            .filter(r => r.status === 'FULFILLED')
                            .filter(r => !fulfilledSearchText || (r.customer_name || '').toLowerCase().includes(fulfilledSearchText.toLowerCase()) || (r.customer_phone || '').includes(fulfilledSearchText))
                            .map(r => (
                              <tr key={r.id}>
                                <td style={{ fontSize: '0.7rem' }}>{r.fulfilled_at ? new Date(r.fulfilled_at).toLocaleString() : 'N/A'}</td>
                                <td>{r.customer_name}</td>
                                <td>{r.partner_name}</td>
                                <td>{r.package_name}</td>
                                <td>₹{r.face_value_rupees}</td>
                                <td>{formatPoints(r.points_deducted)}</td>
                                <td style={{ fontSize: '0.7rem' }}>{r.partner_notes || 'N/A'}</td>
                              </tr>
                            ))}
                          {adminRedemptionApprovals.filter(r => r.status === 'FULFILLED').length === 0 && (
                            <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No fulfilled redemptions recorded.</td></tr>
                          )}
                        </tbody>
                      </table>
</div>
                    </div>
                  )}

                  {redemptionApprovalSubTab === 'rejected' && (
                    <div className="table-scroll">
<table className="admin-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Customer</th>
                          <th>Partner</th>
                          <th>Package</th>
                          <th>Status</th>
                          <th>Reason / Details</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminRedemptionApprovals.filter(r => r.status === 'REJECTED').map(r => (
                          <tr key={r.id}>
                            <td style={{ fontSize: '0.7rem' }}>{new Date(r.updated_at || r.created_at).toLocaleString()}</td>
                            <td>{r.customer_name}</td>
                            <td>{r.partner_name}</td>
                            <td>{r.package_name}</td>
                            <td><span className="badge badge-danger">{r.status}</span></td>
                            <td style={{ fontSize: '0.7rem', maxWidth: '250px' }}>
                              {r.rejected_reason}
                            </td>
                            <td>
                              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Points Refunded</span>
                            </td>
                          </tr>
                        ))}
                        {adminRedemptionApprovals.filter(r => r.status === 'REJECTED').length === 0 && (
                          <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No rejected redemptions.</td></tr>
                        )}
                      </tbody>
                    </table>
</div>
                  )}

                  {redemptionApprovalSubTab === 'disputed' && (
                    <div className="table-scroll">
<table className="admin-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Customer</th>
                          <th>Partner</th>
                          <th>Package</th>
                          <th>Status</th>
                          <th>Reason / Details</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminRedemptionApprovals.filter(r => r.status === 'DISPUTED').map(r => (
                          <tr key={r.id} style={{ background: 'var(--warning-glow)' }}>
                            <td style={{ fontSize: '0.7rem' }}>{new Date(r.updated_at || r.created_at).toLocaleString()}</td>
                            <td>{r.customer_name}</td>
                            <td>{r.partner_name}</td>
                            <td>{r.package_name}</td>
                            <td><span className="badge badge-warning">{r.status}</span></td>
                            <td style={{ fontSize: '0.7rem', maxWidth: '250px' }}>
                              {r.disputed_reason}
                            </td>
                            <td>
                              <button className="btn btn-warning" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => { setSelectedRedemptionToResolve(r); setResolveOutcome('fulfill'); setResolveNotes(''); setShowResolveDisputeModal(true); }}>
                                Resolve Dispute
                              </button>
                            </td>
                          </tr>
                        ))}
                        {adminRedemptionApprovals.filter(r => r.status === 'DISPUTED').length === 0 && (
                          <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No disputed redemptions.</td></tr>
                        )}
                      </tbody>
                    </table>
</div>
                  )}
                </div>
              )}

    </>
  );
}
