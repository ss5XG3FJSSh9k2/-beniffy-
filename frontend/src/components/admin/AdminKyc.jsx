import React from 'react';
import { Ban, Check, FileText, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminKyc() {
  const {
    adminTab, expandedKycRow, flagClearData, flagClearError, flagClearNote, formatAadhaar, handleClearFlag, handleHideUnmaskedId, handleShowUnmaskedId, handleViewDocument, maskAadhaar, openKycApproveModal, pendingKyc, regions, revealedIds, setExpandedKycRow, setFlagClearData, setFlagClearError, setFlagClearNote, setKycActionReason, setKycActionType, setKycActionUserId, setShowKycActionModal
  } = useApp();
  return (
    <>
              {adminTab === 'kyc' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Pending KYC Approvals</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                    Verify local grocery stores applying to open shops on the Beniffy Marketplace. Approve to assign local wholesale suppliers, or reject/blacklist fraud applications.
                  </p>

                  <div className="table-scroll">
<table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Phone</th>
                        <th>Region</th>
                        <th>Risk</th>
                        <th>ID Type</th>
                        <th>ID Number</th>
                        <th>Document</th>
                        <th>Shop Name</th>
                        <th>Shop Address</th>
                        <th style={{ minWidth: '260px' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...pendingKyc].sort((a, b) => {
                        const aActive = (a.flags || []).filter(f => !f.cleared_at).length;
                        const bActive = (b.flags || []).filter(f => !f.cleared_at).length;
                        return bActive - aActive;
                      }).map(u => {
                        let kyc = u.kyc_details || {};
                        if (typeof kyc === 'string') {
                          try { kyc = JSON.parse(kyc); } catch (e) { kyc = {}; }
                        }
                        const hasDocument = Boolean(kyc.document_photo_url || u.document_photo_url);
                        const activeFlags = (u.flags || []).filter(f => !f.cleared_at);
                        const hasHigh = activeFlags.some(f => f.severity === 'HIGH');
                        const hasMedium = activeFlags.some(f => f.severity === 'MEDIUM');
                        let badgeClass = 'badge-secondary';
                        if (hasHigh) badgeClass = 'badge-danger';
                        else if (hasMedium) badgeClass = 'badge-warning';
                        return (
                          <React.Fragment key={u.id}>
                            <tr>
                              <td style={{ whiteSpace: 'nowrap' }}>{u.name}</td>
                              <td style={{ whiteSpace: 'nowrap' }}>{u.phone}</td>
                              <td style={{ whiteSpace: 'nowrap' }}>{regions.find(r => r.id === u.region_id)?.name || u.region_id || '-'}</td>
                              <td style={{ whiteSpace: 'nowrap' }}>
                                {activeFlags.length > 0 ? (
                                  <span className={`badge ${badgeClass}`} style={{ cursor: 'pointer' }} onClick={() => setExpandedKycRow(expandedKycRow === u.id ? null : u.id)}>
                                    {activeFlags.length} Flag{activeFlags.length > 1 ? 's' : ''} {expandedKycRow === u.id ? '▼' : '▶'}
                                  </span>
                                ) : (
                                  <span className="badge badge-success">Clean</span>
                                )}
                              </td>
                              <td style={{ whiteSpace: 'nowrap' }}>{kyc.id_type || u.kyc_id_type || '-'}</td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <span>{revealedIds[u.id] ? formatAadhaar(revealedIds[u.id]) : maskAadhaar(kyc.id_number || u.kyc_id_number)}</span>
                                {revealedIds[u.id] ? (
                                  <button className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap', fontSize: '0.75rem', padding: '0.35rem 0.6rem' }} onClick={() => handleHideUnmaskedId(u.id)}>
                                    Hide
                                  </button>
                                ) : (
                                  <button className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap', fontSize: '0.75rem', padding: '0.35rem 0.6rem' }} onClick={() => handleShowUnmaskedId(u.id)}>
                                    Show
                                  </button>
                                )}
                              </div>
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              {hasDocument ? (
                                <button className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap', fontSize: '0.75rem', padding: '0.35rem 0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => handleViewDocument(u)}>
                                  <FileText size={13} style={{ flexShrink: 0 }} /> View Document
                                </button>
                              ) : (
                                <button className="btn btn-secondary btn-sm" disabled style={{ whiteSpace: 'nowrap', fontSize: '0.75rem', padding: '0.35rem 0.6rem', opacity: 0.5, cursor: 'not-allowed', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                  <FileText size={13} style={{ flexShrink: 0 }} /> No document
                                </button>
                              )}
                            </td>
                            <td>{kyc.shop_name || u.shop_name || `${u.name} Store`}</td>
                            <td>{kyc.shop_address || u.shop_address || u.address || '-'}</td>
                            <td style={{ minWidth: '260px' }}>
                              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                                <button className="btn btn-accent" style={{ whiteSpace: 'nowrap', fontSize: '0.75rem', padding: '0.35rem 0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => {
                                  const highFlags = hasHigh ? activeFlags.filter(f => f.severity === 'HIGH') : [];
                                  openKycApproveModal(u, highFlags);
                                }}>
                                  <Check size={13} style={{ flexShrink: 0 }} /> Approve
                                </button>
                                <button className="btn btn-secondary" style={{ whiteSpace: 'nowrap', fontSize: '0.75rem', padding: '0.35rem 0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => {
                                  setKycActionUserId(u.id);
                                  setKycActionType('REJECT_APPEAL');
                                  setKycActionReason('');
                                  setShowKycActionModal(true);
                                }}>
                                  <X size={13} style={{ flexShrink: 0 }} /> Reject
                                </button>
                                <button className="btn btn-danger" style={{ whiteSpace: 'nowrap', fontSize: '0.75rem', padding: '0.35rem 0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => {
                                  setKycActionUserId(u.id);
                                  setKycActionType('BLACKLIST');
                                  setKycActionReason('');
                                  setShowKycActionModal(true);
                                }}>
                                  <Ban size={13} style={{ flexShrink: 0 }} /> Blacklist
                                </button>
                              </div>
                            </td>
                          </tr>
                          {expandedKycRow === u.id && (
                            <tr className="flags-panel" style={{ background: 'var(--surface-overlay)' }}>
                              <td colSpan="10" style={{ padding: '1rem' }}>
                                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>Risk Flags</h4>
                                {u.flags && u.flags.length > 0 ? (
                                  <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.85rem' }}>
                                    {u.flags.map(f => (
                                      <li key={f.id} style={{ marginBottom: '0.6rem', opacity: f.cleared_at ? 0.6 : 1, textDecoration: f.cleared_at ? 'line-through' : 'none' }}>
                                        <strong style={{ color: f.severity === 'HIGH' ? 'var(--danger-color)' : (f.severity === 'MEDIUM' ? 'var(--warning-text)' : 'inherit') }}>[{f.severity}] {f.flag_type}</strong>: {f.detail}
                                        {f.related_user_ids && f.related_user_ids.length > 0 && (
                                          <span style={{ marginLeft: '0.5rem', fontStyle: 'italic' }}>
                                            (Matches: {f.related_user_ids.join(', ')})
                                          </span>
                                        )}
                                        {!f.cleared_at ? (
                                          <button
                                            className="btn btn-secondary btn-sm"
                                            style={{ fontSize: '0.75rem', padding: '0.3rem 0.7rem', marginLeft: '0.75rem' }}
                                            onClick={() => {
                                              setFlagClearData({ userId: u.id, flagId: f.id });
                                              setFlagClearNote('');
                                              setFlagClearError(null);
                                            }}
                                          >
                                            Clear
                                          </button>
                                        ) : (
                                          <span style={{ marginLeft: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Cleared by {f.cleared_by} – {f.cleared_note}</span>
                                        )}
                                        {flagClearData && flagClearData.flagId === f.id && (
                                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem', maxWidth: '650px' }}>
                                            <label htmlFor={'flag-note-' + f.id} className="input-label" style={{ width: '100%', marginBottom: 0 }}>
                                              Reason for clearing (required)
                                            </label>
                                            <input
                                              type="text"
                                              className="text-input"
                                              id={'flag-note-' + f.id}
                                              placeholder="e.g. ID verified in person"
                                              value={flagClearNote}
                                              onChange={e => {
                                                setFlagClearNote(e.target.value);
                                                if (flagClearError) setFlagClearError(null);
                                              }}
                                              onKeyDown={e => {
                                                if (e.key === 'Enter') {
                                                  e.preventDefault();
                                                  if (flagClearNote.replace(/\s/g, '').length >= 5) {
                                                    handleClearFlag();
                                                  }
                                                } else if (e.key === 'Escape') {
                                                  e.preventDefault();
                                                  setFlagClearData(null);
                                                  setFlagClearNote('');
                                                  setFlagClearError(null);
                                                }
                                              }}
                                              maxLength={300}
                                              autoFocus
                                              style={{
                                                fontSize: '0.85rem',
                                                padding: '0.5rem 0.75rem',
                                                flex: '1 1 260px',
                                                minWidth: 0
                                              }}
                                            />
                                            <button
                                              type="button"
                                              className="btn btn-primary"
                                              disabled={flagClearNote.replace(/\s/g, '').length < 5}
                                              style={{ fontSize: '0.8rem', padding: '0.45rem 0.9rem' }}
                                              onClick={handleClearFlag}
                                            >
                                              Confirm
                                            </button>
                                            <button
                                              type="button"
                                              className="btn btn-secondary"
                                              style={{ fontSize: '0.8rem', padding: '0.45rem 0.9rem' }}
                                              onClick={() => {
                                                setFlagClearData(null);
                                                setFlagClearNote('');
                                                setFlagClearError(null);
                                              }}
                                            >
                                              Cancel
                                            </button>
                                            {flagClearError && (
                                              <div style={{ color: 'var(--danger-text)', fontSize: '0.8rem', width: '100%', marginTop: '0.25rem' }}>
                                                {flagClearError}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No flags recorded.</div>
                                )}
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                      {pendingKyc.length === 0 && (
                        <tr>
                          <td colSpan="10" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                            No stockists awaiting KYC approval right now.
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
