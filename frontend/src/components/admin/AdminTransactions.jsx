import React from 'react';
import { Banknote, Check, Lock } from 'lucide-react';
import { ModalLayer } from '../../components/ModalLayer';
import { PanelErrorBoundary } from '../../components/PanelErrorBoundary';
import { useApp } from '../../context/AppContext';

export default function AdminTransactions({ partnerPayoutsDue }) {
  const {
    adminPartnerPayouts, adminPayoutChanges, adminPayouts, adminTab, dbState, formatFulfillmentPayment, formatOrderStatusDisplay, formatPoints, handleAdminRefund, handleMarkPartnerPayoutPaid, handleMarkPayoutsPaid, handleReleaseSplit, markingPartnerId, paymentRefModalOpen, paymentRefValue, pointsToRupees, setMarkingPartnerId, setPaymentRefModalOpen, setPaymentRefValue, setSelectedPayoutIds, setTransactionsSubTab, t, transactionsSubTab, triggerConfirmModal
  } = useApp();
  return (
    <>
              {adminTab === 'transactions' && (
                <div>
                  {(paymentRefModalOpen || markingPartnerId) && (
                    <ModalLayer>
                    <div className="modal-overlay">
                      <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
                        <PanelErrorBoundary t={t}>
                        <h3 style={{ marginTop: 0 }}>Mark as Paid / Received</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                          Please provide the transaction ID, UPI reference, or check number used for this payment.
                        </p>
                        <div className="input-group">
                          <label className="input-label">Payment Reference (min 4 chars)</label>
                          <input 
                            type="text" 
                            className="text-input" 
                            placeholder="e.g., UPI-123456789" 
                            value={paymentRefValue}
                            onChange={e => setPaymentRefValue(e.target.value)}
                          />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { setPaymentRefModalOpen(false); setMarkingPartnerId(null); setSelectedPayoutIds([]); }}>Cancel</button>
                          <button className="btn btn-primary" style={{ flex: 1 }} onClick={markingPartnerId ? handleMarkPartnerPayoutPaid : handleMarkPayoutsPaid}>Confirm Payment</button>
                        </div>
                        </PanelErrorBoundary>
                      </div>
                    </div>
                    </ModalLayer>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <h2 style={{ fontSize: '1.4rem', margin: 0 }}>{t('Transactions & Payouts', 'लेन-देन और भुगतान', 'লেনদেন ও পেমেন্ট')}</h2>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className={`btn ${transactionsSubTab === 'stockist' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTransactionsSubTab('stockist')}>
                        Stockist Payouts
                      </button>
                      <button className={`btn ${transactionsSubTab === 'partner' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTransactionsSubTab('partner')}>
                        Partner Payouts{partnerPayoutsDue.length > 0 && <span className="badge badge-warning" style={{ marginLeft: '0.3rem', fontSize: '0.65rem' }}>{partnerPayoutsDue.length}</span>}
                      </button>
                    </div>
                  </div>
                  {transactionsSubTab === 'partner' && (
                    <>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                    Outstanding payouts owed to partners for fulfilled redemptions.
                  </p>
                  
                  <div className="table-scroll" >
                  <table className="admin-table" style={{ marginBottom: '3rem' }}>
                    <thead>
                      <tr>
                        <th>Partner</th>
                        <th>Payout Details</th>
                        <th>Redemptions</th>
                        <th>Amount Owed</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminPartnerPayouts.length === 0 ? (
                        <tr>
                          <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                            No outstanding partner payouts.
                          </td>
                        </tr>
                      ) : adminPartnerPayouts.map(p => (
                        <tr key={p.partner_id}>
                          <td>{p.partner_name}</td>
                          <td style={{ fontSize: '0.8rem' }}>
                            UPI: {p.payout_upi_id || 'N/A'}<br/>
                            Bank: {p.payout_bank_account ? `${p.payout_bank_account} (IFSC: ${p.payout_bank_ifsc})` : 'N/A'}
                            {adminPayoutChanges.some(n => n.entity_type === 'partner' && n.entity_id === p.partner_id && !n.reviewed_at) && (
                                <><br/><span className="badge badge-warning" style={{ marginTop: '0.25rem', display: 'inline-block', fontSize: '0.65rem' }}>Changed on {new Date(adminPayoutChanges.find(n => n.entity_type === 'partner' && n.entity_id === p.partner_id && !n.reviewed_at).created_at).toLocaleDateString()}, not yet reviewed</span></>
                            )}
                          </td>
                          <td>{p.redemption_count}</td>
                          <td style={{ fontWeight: 'bold' }}>₹{p.amount_owed}</td>
                          <td>
                            <button 
                                className="btn btn-primary" 
                                style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }}
                                onClick={() => {
                                    setMarkingPartnerId(p.partner_id);
                                }}
                            >
                                Mark Paid
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>

                    </>
                  )}
                  {transactionsSubTab === 'stockist' && (
                    <>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                    Full visibility into orders, split commissions, and points generated across Garia & Bishnupur regions.
                  </p>



                  <div className="table-scroll" >
                  <table className="admin-table" style={{ minWidth: '1100px' }}>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Store</th>
                        <th>Order Status</th>
                        <th>Fulfillment - Payment</th>
                        <th>Total Amount</th>
                        <th>Subtotal</th>
                        <th>Delivery Fee</th>
                        <th>Shop Share</th>
                        <th>Company Share</th>
                        <th>Points</th>
                        <th>Payment / Release</th>
                        <th>Status</th>
                        <th style={{ whiteSpace: 'nowrap', minWidth: '150px' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(Array.isArray(dbState?.orders) ? dbState.orders : []).map(o => {
                        const isRefundDue = o.payment_status === 'REFUND_DUE';
                        const platformCommission = o.platform_amount || 0;
                        const orderAmountPaid = o.amount_paid !== undefined && o.amount_paid !== null ? o.amount_paid : o.total_price;
                        const netRefundAmount = parseFloat(o.refund_amount) || 0;
                        
                        const isCod = o.payment_method?.includes('COD');
                        const correspondingPayout = isCod 
                          ? (adminPayouts || []).find(p => p.order_id === o.id && p.source === 'cod_commission_ledger')
                          : (adminPayouts || []).find(p => p.order_id === o.id && p.source === 'split_payouts' && p.status !== 'PENDING_COD');

                        const isPaid = correspondingPayout?.is_paid;
                        
                        return (
                          <tr key={o.id} style={isRefundDue ? { background: 'var(--danger-bg)', borderLeft: '3px solid var(--danger)' } : {}}>
                            <td style={{ fontFamily: 'monospace' }}>#{o.id.substring(2).toUpperCase()}</td>
                            <td>{o.stockist_name}</td>
                            <td><span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{formatOrderStatusDisplay(o.status, o.fulfillment_type)}</span></td>
                            <td style={{ fontSize: '0.75rem' }}>{formatFulfillmentPayment(o)}</td>
                            <td style={{ fontWeight: 'bold' }}>
                              {o.coupon_discount ? (
                                <>
                                  <div style={{ color: 'var(--text-muted)', textDecoration: 'line-through', fontSize: '0.8em' }}>₹{o.total_price.toFixed(2)}</div>
                                  <div style={{ color: 'var(--primary)' }}>Paid ₹{orderAmountPaid.toFixed(2)}</div>
                                  <div style={{ color: 'var(--accent)', fontSize: '0.7em' }}>Coupon -₹{o.coupon_discount.toFixed(2)}</div>
                                </>
                              ) : (
                                `₹${o.total_price.toFixed(2)}`
                              )}
                            </td>
                            <td>₹{o.subtotal.toFixed(2)}</td>
                            <td>₹{o.delivery_fee.toFixed(2)}</td>
                            <td style={{ color: 'var(--accent)' }}>₹{(o.stockist_amount || 0).toFixed(2)}</td>
                            <td style={{ color: 'var(--primary)' }}>
                              ₹{((Number(o.platform_amount) || 0) + pointsToRupees(o.points_credited)).toFixed(2)}
                              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                                {t('Margin','मार्जिन','মার্জিন')} ₹{(Number(o.platform_amount) || 0).toFixed(2)} &middot; {t('Points held','अंक धारित','পয়েন্ট ধৃত')} ₹{pointsToRupees(o.points_credited).toFixed(2)}
                                {o.coupon_discount > 0 && <span> &middot; Coupon cost -₹{o.coupon_discount.toFixed(2)}</span>}
                              </div>
                            </td>
                            <td>{formatPoints(o.points_credited || 0)}</td>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-start' }}>
                                <span className={`badge ${o.payment_status === 'PAID' || o.payment_status === 'RELEASED' ? 'badge-success' : o.payment_status === 'UNPAID' || o.payment_status === 'COD' ? 'badge-warning' : o.payment_status === 'REFUNDED' || o.payment_status === 'CANCELLED_UNPAID' ? 'badge-secondary' : o.payment_status === 'REFUND_DUE' ? 'badge-danger' : 'badge-primary'}`} style={{ fontSize: '0.55rem', display: 'inline-flex', alignItems: 'center', gap: '0.15rem' }}>
                                  {o.payment_status === 'HELD' ? <><Lock size={9} /> HELD</> : 
                                   o.payment_status === 'PAID' ? <><Check size={9} /> PAID ({o.payment_received_method || 'CASH'})</> : 
                                   o.payment_status === 'UNPAID' ? 'UNPAID' : 
                                   o.payment_status === 'CANCELLED_UNPAID' ? 'CANCELLED (UNPAID)' :
                                   o.payment_status === 'RELEASED' ? <><Check size={9} /> RELEASED</> : 
                                   o.payment_status === 'COD' ? <><Banknote size={9} /> COD</> : 
                                   o.payment_status === 'REFUND_DUE' ? 'REFUND DUE' :
                                   o.payment_status || 'N/A'}
                                </span>
                                {isRefundDue && (
                                  <button 
                                    className="btn btn-danger" 
                                    style={{ padding: '0.15rem 0.35rem', fontSize: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.15rem', marginTop: '0.25rem' }} 
                                    onClick={() => {
                                      triggerConfirmModal(
                                        'Confirm Refund',
                                        `Process refund of ₹${netRefundAmount.toFixed(2)} to customer?`,
                                        () => handleAdminRefund(o.id)
                                      );
                                    }}
                                  >
                                    Refund Customer (₹{netRefundAmount.toFixed(2)})
                                  </button>
                                )}
                                {o.payment_status === 'HELD' && o.status === 'DELIVERED' && !o.split_released && (
                                  <button className="btn btn-accent" style={{ padding: '0.15rem 0.35rem', fontSize: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.15rem' }} onClick={() => handleReleaseSplit(o.id)}>
                                    <Banknote size={10} /> Release Split
                                  </button>
                                )}
                                {o.payment_status === 'COD' && o.status === 'DELIVERED' && (
                                  <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>COD: commission via ledger</span>
                                )}
                                {o.split_released && (
                                  <span style={{ fontSize: '0.6rem', color: 'var(--accent)' }}><Check size={9} style={{ display: 'inline' }} /> Released</span>
                                )}
                              </div>
                            </td>
                            <td>
                                {correspondingPayout ? (
                                    isPaid ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                                            <span className="badge badge-success" style={{ fontSize: '0.65rem' }}><Check size={10} style={{ display: 'inline', marginRight: '2px' }}/> PAID</span>
                                            {correspondingPayout.settled_method === 'split_offset' && (
                                                <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>
                                                    Auto-settled via offset (#{correspondingPayout.settled_via?.substring(2)?.toUpperCase()})
                                                </span>
                                            )}
                                        </div>
                                    ) : correspondingPayout.status === 'CANCELLED' ? (
                                        <span className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>CANCELLED</span>
                                    ) : (
                                        <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>UNPAID</span>
                                    )
                                ) : (
                                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>N/A</span>
                                )}
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                                {correspondingPayout && !isPaid && correspondingPayout.status !== 'CANCELLED' && (
                                    <button 
                                        className="btn btn-primary" 
                                        style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }}
                                        onClick={() => {
                                            setSelectedPayoutIds([correspondingPayout.id]);
                                            setPaymentRefModalOpen(true);
                                        }}
                                    >
                                        {isCod ? 'Mark Received' : 'Mark Paid'}
                                    </button>
                                )}
                            </td>
                          </tr>
                        );
                      })}
                      {(!dbState?.orders || dbState.orders.length === 0) && (
                        <tr>
                          <td colSpan="13" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                            No transactions recorded.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  </div>
                  </>
                  )}
                </div>
              )}
    </>
  );
}
