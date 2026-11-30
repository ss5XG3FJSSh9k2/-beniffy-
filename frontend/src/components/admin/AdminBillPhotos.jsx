import React from 'react';
import { plural } from '../../lib/format';
import { resolveImageUrl } from '../../lib/images';
import { useApp } from '../../context/AppContext';

export default function AdminBillPhotos() {
  const {
    adminBillPhotos, adminStockists, adminTab, billImgErrors, billPhotoDateFrom, billPhotoDateTo, billPhotoStockistFilter, fetchAdminBillPhotos, formatBillDate, formatBillPrice, formatPoints, handleVerifyBill, handleViewSignedUrl, setBillImgErrors, setBillPhotoDateFrom, setBillPhotoDateTo, setBillPhotoStockistFilter, setRejectReasonText, setRejectingBill, setShowRejectBillModal, setViewingBillModal, t
  } = useApp();
  return (
    <>
              {adminTab === 'bill_photos' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.4rem', margin: 0 }}>SKU Bill Photos Audit Queue</h2>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Total Uploaded Bills: {adminBillPhotos.length}
                    </span>
                  </div>

                  {/* Filter Controls */}
                  <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center', background: 'var(--bg-surface)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <div>
                      <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Stockist:</label>
                      <select className="text-input" 
                        style={{ fontSize: '0.75rem', width: '160px' }}
                        value={billPhotoStockistFilter}
                        onChange={e => setBillPhotoStockistFilter(e.target.value)}
                      >
                        <option value="ALL">All Stockists</option>
                        {adminStockists.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>From Date:</label>
                      <input 
                        type="date" 
                        className="text-input"
                        style={{ fontSize: '0.75rem', padding: '0.2rem 0.4rem', width: '130px' }}
                        value={billPhotoDateFrom}
                        onChange={e => setBillPhotoDateFrom(e.target.value)}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>To Date:</label>
                      <input 
                        type="date" 
                        className="text-input"
                        style={{ fontSize: '0.75rem', padding: '0.2rem 0.4rem', width: '130px' }}
                        value={billPhotoDateTo}
                        onChange={e => setBillPhotoDateTo(e.target.value)}
                      />
                    </div>

                    <div style={{ marginTop: 'auto' }}>
                      <button className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }} onClick={fetchAdminBillPhotos}>
                        Apply Filters
                      </button>
                    </div>
                  </div>

                  {/* Table */}
                  <div className="table-scroll">
<table className="admin-table">
                    <thead>
                      <tr>
                        <th>Uploaded Date</th>
                        <th>Stockist</th>
                        <th>Product</th>
                        <th>Pricing & Margin</th>
                        <th>Held Points</th>
                        <th>Status</th>
                        <th>Preview</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminBillPhotos
                        .filter(b => billPhotoStockistFilter === 'ALL' || b.stockist_id === billPhotoStockistFilter)
                        .map(b => (
                          <tr key={b.id}>
                            <td style={{ fontSize: '0.75rem' }}>{formatBillDate(b.uploaded_at || b.created_at)}</td>
                            <td style={{ fontWeight: 'bold' }}>{b.stockist_name || b.stockist_id}</td>
                            <td>{b.product_name || b.product_id}</td>
                            <td>
                              <div style={{ fontWeight: 'bold' }}>S: {formatBillPrice(b.selling_price_at_upload ?? b.declared_price)} / C: {formatBillPrice(b.cost_price_at_upload ?? b.declared_cost_price)}</div>
                              <div style={{ fontSize: '0.7rem', color: (b.margin_pct > b.margin_threshold) ? 'var(--warning)' : 'var(--text-muted)' }}>Margin: {b.margin_pct ? b.margin_pct.toFixed(1) : 0}% (Max {b.margin_threshold ? b.margin_threshold.toFixed(1) : 50}%)</div>
                            </td>
                            <td>
                              {b.held_points > 0 ? (
                                <div style={{ color: 'var(--warning-text)', fontWeight: 'bold' }}>{formatPoints(b.held_points)}</div>
                              ) : <div style={{ color: 'var(--text-muted)' }}>0</div>}
                              {b.affected_orders > 0 && <div style={{ fontSize: '0.65rem' }}>{b.affected_orders} {t(plural(b.affected_orders, 'order', 'orders'), 'ऑर्डर', 'অর্ডার')}</div>}
                            </td>
                            <td>
                              <span className={`badge ${b.bill_status === 'REJECTED' ? 'badge-danger' : b.bill_status === 'VERIFIED' ? 'badge-success' : 'badge-warning'}`}>
                                {b.bill_status || 'PENDING'}
                              </span>
                            </td>
                            <td>
                              {billImgErrors[b.id] ? (
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Image unavailable</span>
                              ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                                  <img 
                                    src={resolveImageUrl(b.public_url || (b.r2_key ? `/api/bills/${b.r2_key}` : null))} 
                                    alt="Bill thumbnail" 
                                    style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', cursor: 'pointer', border: '1px solid var(--border-color)' }}
                                    onClick={() => setViewingBillModal(b)}
                                    onError={() => setBillImgErrors(prev => ({ ...prev, [b.id]: true }))}
                                  />
                                  {b.margin_pct > (b.margin_threshold || 50) && (
                                    <span className="badge badge-danger" style={{ fontSize: '0.55rem', padding: '0.15rem 0.3rem' }}>IMPLAUSIBLE_MARGIN</span>
                                  )}
                                </div>
                              )}
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                                {(b.bill_status === 'PENDING' || !b.bill_status) && (
                                  <>
                                    <button className="btn btn-success" style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem' }} onClick={() => handleVerifyBill(b)}>
                                      Verify
                                    </button>
                                    <button className="btn btn-danger" style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem' }} onClick={() => { setRejectingBill(b); setRejectReasonText(''); setShowRejectBillModal(true); }}>
                                      Reject
                                    </button>
                                  </>
                                )}
                                <button className="btn btn-secondary" style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem' }} onClick={() => handleViewSignedUrl(b)}>
                                  Private Link
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      {adminBillPhotos.length === 0 && (
                        <tr>
                          <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                            No bill photos found for selected filters.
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
