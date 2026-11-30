import React from 'react';
import { useApp } from '../../context/AppContext';

export default function AdminGenericRewards() {
  const {
    adminGenericRewards, adminTab, setEditingGenericReward, setGenericRewardActive, setGenericRewardCooldownDays, setGenericRewardCooldownMode, setGenericRewardErrors, setGenericRewardMinOrder, setGenericRewardValidUntil, setShowGenericRewardModal
  } = useApp();
  return (
    <>
              {adminTab === 'generic_rewards' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.4rem', margin: 0 }}>Generic Rewards</h2>
                    <button className="btn btn-primary" onClick={() => { 
                      setEditingGenericReward(null); 
                      setGenericRewardActive(true);
                      setGenericRewardCooldownMode('');
                      setGenericRewardCooldownDays('');
                      setGenericRewardValidUntil('');
                      setGenericRewardMinOrder('');
                      setGenericRewardErrors({});
                      setShowGenericRewardModal(true); 
                    }}>+ Add Reward</button>
                  </div>
                  <div className="glass-card" style={{ padding: '0.5rem' }}>
                    <div className="table-scroll">
<table className="admin-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Description</th>
                          <th>Point Cost</th>
                          <th>Value (₹)</th>
                          <th>Min Order (₹)</th>
                          <th>Repeat</th>
                          <th>Until</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminGenericRewards.map(r => {
                          let repeatText = 'Anytime';
                          if (r.cooldown_type === 'ONCE') repeatText = 'One-time';
                          else if (r.cooldown_type === 'DAYS') repeatText = `Every ${r.cooldown_days} days`;

                          let untilText = 'No end date';
                          let isExpired = false;
                          if (r.valid_until) {
                            untilText = new Date(r.valid_until).toLocaleDateString();
                            if (new Date() > new Date(r.valid_until)) isExpired = true;
                          }

                          return (
                          <tr key={r.id}>
                            <td style={{ fontWeight: 'bold' }}>{r.name}</td>
                            <td style={{ fontSize: '0.7rem' }}>{r.description || '-'}</td>
                            <td>{r.point_cost}</td>
                            <td>₹{r.value_rupees}</td>
                            <td>{r.min_order_value ? `₹${r.min_order_value}` : '-'}</td>
                            <td>{repeatText}</td>
                            <td>
                              {untilText}
                              {isExpired && <span className="badge badge-secondary" style={{ marginLeft: '0.35rem' }}>Expired</span>}
                            </td>
                            <td>{r.is_active ? <span className="badge badge-primary">Active</span> : <span className="badge badge-inactive">Inactive</span>}</td>
                            <td>
                              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }} onClick={() => { 
                                setEditingGenericReward(r); 
                                setGenericRewardActive(r.is_active !== false);
                                setGenericRewardCooldownMode(r.cooldown_type === 'ONCE' ? 'ONCE' : (r.cooldown_type === 'DAYS' ? (['30','90','180','365'].includes(String(r.cooldown_days)) ? String(r.cooldown_days) : 'custom') : 'NONE'));
                                setGenericRewardCooldownDays(r.cooldown_type === 'DAYS' ? String(r.cooldown_days) : '');
                                setGenericRewardValidUntil(r.valid_until ? new Date(r.valid_until).toISOString().split('T')[0] : '');
                                setGenericRewardMinOrder(r.min_order_value || '');
                                setGenericRewardErrors({});
                                setShowGenericRewardModal(true); 
                              }}>Edit</button>
                            </td>
                          </tr>
                          );
                        })}
                        {adminGenericRewards.length === 0 && (
                          <tr><td colSpan="9" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No generic rewards found.</td></tr>
                        )}
                      </tbody>
                    </table>
</div>
                  </div>
                </div>
              )}



    </>
  );
}
