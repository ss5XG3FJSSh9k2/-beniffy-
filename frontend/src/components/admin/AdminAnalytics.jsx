import React from 'react';
import { RefreshCw } from 'lucide-react';
import { plural } from '../../lib/format';
import { useApp } from '../../context/AppContext';

export default function AdminAnalytics() {
  const {
    adminTab, analyticsData, analyticsError, analyticsLoading, fetchAnalytics
  } = useApp();
  return (
    <>
              {adminTab === 'analytics' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <div>
                      <h2 style={{ fontSize: '1.4rem', margin: 0 }}>Analytics Dashboard</h2>
                      {analyticsData?.generated_at && (
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          Last updated: {new Date(analyticsData.generated_at).toLocaleString()}
                        </span>
                      )}
                    </div>
                    <button className="btn btn-primary" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }} onClick={fetchAnalytics}>
                      <RefreshCw size={14} /> Refresh
                    </button>
                  </div>

                  {analyticsLoading ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Loading analytics data...</div>
                  ) : analyticsError ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--danger-text)' }}>Could not load analytics. Tap Refresh to retry.</div>
                  ) : analyticsData ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      {/* Section 1: Users Overview */}
                      <div>
                        <h3 style={{ fontSize: '1rem', color: 'var(--primary)', marginBottom: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem' }}>Users Overview</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Total Customers</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{analyticsData.users?.total_customers || 0}</div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Approved Stockists</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--success-text)' }}>{analyticsData.users?.total_stockists_approved || 0}</div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Active Partners</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--secondary)' }}>{analyticsData.users?.total_partners_active || 0}</div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>DAU / WAU / MAU</div>
                            <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                              {analyticsData.users?.dau_customers || 0} / {analyticsData.users?.wau_customers || 0} / {analyticsData.users?.mau_customers || 0}
                            </div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>New Customers (Week / Month)</div>
                            <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                              {analyticsData.users?.new_customers_this_week || 0} / {analyticsData.users?.new_customers_this_month || 0}
                            </div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Customers With Bindings</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--secondary)' }}>{analyticsData.users?.customers_with_bindings || 0}</div>
                          </div>
                        </div>
                      </div>

                      {/* Section 2: Orders & Revenue */}
                      <div>
                        <h3 style={{ fontSize: '1rem', color: 'var(--primary)', marginBottom: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem' }}>Orders & Revenue</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Total Orders All-time</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{analyticsData.orders?.total_all_time || 0}</div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Revenue Today / Week / Month</div>
                            <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--success-text)' }}>
                              ₹{analyticsData.orders?.revenue_today_rupees || 0} / ₹{analyticsData.orders?.revenue_this_week_rupees || 0} / ₹{analyticsData.orders?.revenue_this_month_rupees || 0}
                            </div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Average Order Value (Month)</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--primary)' }}>₹{analyticsData.orders?.average_order_value_this_month || 0}</div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Orders Status Breakdown</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-main)', marginTop: '0.2rem' }}>
                              Pending: <strong>{analyticsData.orders?.orders_pending || 0}</strong> | Ready: <strong>{analyticsData.orders?.orders_ready || 0}</strong> | Delivered Week: <strong>{analyticsData.orders?.orders_delivered_this_week || 0}</strong>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Section 3: Redemptions & Payouts */}
                      <div>
                        <h3 style={{ fontSize: '1rem', color: 'var(--primary)', marginBottom: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem' }}>Redemptions & Partner Payouts</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Total Approvals All-time</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{analyticsData.redemptions?.total_approvals_all_time || 0}</div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Pending Admin Approval</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--warning-text)' }}>{analyticsData.redemptions?.pending_approvals || 0}</div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Points Redeemed (Month)</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--accent)' }}>{analyticsData.redemptions?.total_points_redeemed_this_month || 0} {plural(analyticsData.redemptions?.total_points_redeemed_this_month || 0, 'pt', 'pts')}</div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Partner Payout Owed (Month 88%)</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--success-text)' }}>₹{analyticsData.redemptions?.total_partner_payout_owed_this_month || 0}</div>
                          </div>
                        </div>
                      </div>

                      {/* Section 4: Points Ledgers */}
                      <div>
                        <h3 style={{ fontSize: '1rem', color: 'var(--primary)', marginBottom: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem' }}>Points Ledger Breakdown</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Total Points Issued All-time</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--success-text)' }}>{analyticsData.points?.total_points_issued_all_time || 0}</div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Total Points Redeemed All-time</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--danger-text)' }}>{analyticsData.points?.total_points_redeemed_all_time || 0}</div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Total Points Outstanding</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--accent)' }}>{analyticsData.points?.total_points_outstanding || 0}</div>
                          </div>
                          <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Total Referral Bonuses Paid</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--secondary)' }}>{analyticsData.points?.total_referral_bonuses_paid || 0} {plural(analyticsData.points?.total_referral_bonuses_paid || 0, 'pt', 'pts')}</div>
                          </div>
                        </div>
                      </div>

                      {/* Section 5: Top Stockists & Partners Tables */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                          <h3 style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>Top 5 Stockists by GMV (This Month)</h3>
                          <div className="table-scroll">
<table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
                            <thead>
                              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', textAlign: 'left' }}>
                                <th style={{ padding: '0.35rem' }}>Stockist</th>
                                <th style={{ padding: '0.35rem' }}>Region</th>
                                <th style={{ padding: '0.35rem' }}>GMV</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(analyticsData.stockists?.top_5_by_gmv_this_month || []).map((s, idx) => (
                                <tr key={idx} style={{ borderBottom: '1px dashed var(--border-color)' }}>
                                  <td style={{ padding: '0.35rem', fontWeight: 'bold' }}>{s.name}</td>
                                  <td style={{ padding: '0.35rem', color: 'var(--text-muted)' }}>{s.region}</td>
                                  <td style={{ padding: '0.35rem', color: 'var(--success-text)', fontWeight: 'bold' }}>₹{s.gmv}</td>
                                </tr>
                              ))}
                              {(analyticsData.stockists?.top_5_by_gmv_this_month || []).length === 0 && (
                                <tr><td colSpan="3" style={{ padding: '0.5rem', color: 'var(--text-muted)', textAlign: 'center' }}>No stockist sales this month.</td></tr>
                              )}
                            </tbody>
                          </table>
</div>
                        </div>

                        <div>
                          <h3 style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>Top 5 Partners by Redemptions</h3>
                          <div className="table-scroll">
<table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
                            <thead>
                              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', textAlign: 'left' }}>
                                <th style={{ padding: '0.35rem' }}>Partner</th>
                                <th style={{ padding: '0.35rem' }}>Redemptions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(analyticsData.partners?.top_5_by_redemptions_this_month || []).map((p, idx) => (
                                <tr key={idx} style={{ borderBottom: '1px dashed var(--border-color)' }}>
                                  <td style={{ padding: '0.35rem', fontWeight: 'bold' }}>{p.name}</td>
                                  <td style={{ padding: '0.35rem', color: 'var(--secondary)', fontWeight: 'bold' }}>{p.count}</td>
                                </tr>
                              ))}
                              {(analyticsData.partners?.top_5_by_redemptions_this_month || []).length === 0 && (
                                <tr><td colSpan="2" style={{ padding: '0.5rem', color: 'var(--text-muted)', textAlign: 'center' }}>No partner redemptions this month.</td></tr>
                              )}
                            </tbody>
                          </table>
</div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Could not load analytics. Tap Refresh to retry.</div>
                  )}
                </div>
              )}
              
    </>
  );
}
