import React from 'react';
import { API_BASE } from '../../../lib/api';
import { Gift, X } from 'lucide-react';
import { ModalLayer } from '../../../components/ModalLayer';
import { useApp } from '../../../context/AppContext';

export default function GenericRewardModal() {
  const {
    FormData, editingGenericReward, fetchAdminGenericRewards, genericRewardActive, genericRewardCooldownDays, genericRewardCooldownMode, genericRewardErrors, genericRewardValidUntil, savingGenericReward, setGenericRewardActive, setGenericRewardCooldownDays, setGenericRewardCooldownMode, setGenericRewardErrors, setGenericRewardValidUntil, setSavingGenericReward, setShowGenericRewardModal, showToast, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay" onClick={(e) => {
          if (e.target.className === 'modal-overlay') {
            // Esc closes it, but clicking overlay does not
          }
        }}>
          <div 
            className="modal-content reward-modal glass-card" 
            role="dialog" 
            aria-modal="true" 
            aria-labelledby="reward-modal-title"
          >
            <div style={{ padding: '1.5rem 1.5rem 1rem', position: 'relative' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '0.75rem', background: 'var(--primary-glow)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <Gift size={20} />
              </div>
              <h3 id="reward-modal-title" style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>
                {editingGenericReward ? 'Edit Generic Reward' : 'Add Generic Reward'}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.25rem 0 0 0' }}>
                Create a reward customers can redeem with points.
              </p>
              <button 
                type="button"
                className="btn btn-secondary" 
                style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', padding: '0.4rem', border: 'none', background: 'transparent' }} 
                onClick={() => !savingGenericReward && setShowGenericRewardModal(false)}
                disabled={savingGenericReward}
                aria-label={t('Close', 'बंद करें', 'বন্ধ করুন')}
              >
                <X size={18} />
              </button>
            </div>

            <form noValidate style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }} onSubmit={async (e) => {
              e.preventDefault();
              if (savingGenericReward) return;

              const formData = new FormData(e.target);
              const name = formData.get('name')?.toString().trim();
              const point_cost_str = formData.get('point_cost');
              const point_cost = parseFloat(point_cost_str);
              const value_rupees_str = formData.get('value_rupees');
              
              const newErrors = {};
              if (!name) newErrors.name = "Enter a name.";
              if (!point_cost_str || isNaN(point_cost) || point_cost < 1 || !Number.isInteger(point_cost)) {
                newErrors.point_cost = "Enter a whole number of points, 1 or more.";
              }
              if (value_rupees_str) {
                const value = parseFloat(value_rupees_str);
                if (value < 0) newErrors.value_rupees = "Value can't be negative.";
              }
              const minOrderStr = formData.get('min_order_value');
              let minOrderVal = null;
              if (minOrderStr) {
                minOrderVal = parseFloat(minOrderStr);
                if (minOrderVal < 0) newErrors.min_order_value = "Value can't be negative.";
              }

              let finalCooldownType = 'NONE';
              let finalCooldownDays = null;
              if (!genericRewardCooldownMode) {
                newErrors.cooldown_mode = "Select when this reward can be redeemed again.";
              } else if (genericRewardCooldownMode === 'ONCE') {
                finalCooldownType = 'ONCE';
              } else if (genericRewardCooldownMode === 'NONE') {
                finalCooldownType = 'NONE';
              } else {
                finalCooldownType = 'DAYS';
                finalCooldownDays = genericRewardCooldownMode === 'custom' ? parseInt(genericRewardCooldownDays, 10) : parseInt(genericRewardCooldownMode, 10);
                if (isNaN(finalCooldownDays) || finalCooldownDays < 1 || finalCooldownDays > 3650) {
                  newErrors.cooldown_days = "Enter a valid number of days (1-3650).";
                }
              }

              if (genericRewardValidUntil) {
                const today = new Date();
                today.setHours(0,0,0,0);
                const selDate = new Date(genericRewardValidUntil);
                if (selDate < today && !editingGenericReward) {
                  newErrors.valid_until = "Date cannot be in the past.";
                }
              }

              if (Object.keys(newErrors).length > 0) {
                setGenericRewardErrors(newErrors);
                const firstInvalid = Object.keys(newErrors)[0];
                const el = document.getElementById(`reward_${firstInvalid}`);
                if (el) el.focus();
                return;
              }

              setSavingGenericReward(true);
              try {
                const payload = Object.fromEntries(formData);
                payload.is_active = formData.get('is_active') === 'true';
                payload.cooldown_type = finalCooldownType;
                payload.cooldown_days = finalCooldownDays;
                payload.valid_until = genericRewardValidUntil || null;
                payload.min_order_value = minOrderVal !== null && !isNaN(minOrderVal) ? minOrderVal : null;

                const url = editingGenericReward 
                  ? `${API_BASE}/admin/generic-rewards/${editingGenericReward.id}`
                  : `${API_BASE}/admin/generic-rewards`;
                const method = editingGenericReward ? 'PATCH' : 'POST';

                const res = await fetch(url, {
                  method,
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(payload)
                });
                
                if (res.ok) {
                  showToast('Generic reward saved');
                  setShowGenericRewardModal(false);
                  fetchAdminGenericRewards();
                } else {
                  showToast('Error saving reward', 'error');
                }
              } catch (err) {
                showToast('Network error', 'error');
              } finally {
                setSavingGenericReward(false);
              }
            }}>
              
              <div className="reward-modal-body">
                <div className="input-group">
                  <label className="input-label" htmlFor="reward_name">{t('Name', 'नाम', 'নাম')}</label>
                  <input 
                    type="text" 
                    id="reward_name"
                    className="text-input" 
                    name="name" 
                    maxLength={80}
                    placeholder="e.g. Free Router Check-up"
                    defaultValue={editingGenericReward?.name} 
                    aria-invalid={!!genericRewardErrors.name}
                    aria-describedby={genericRewardErrors.name ? "reward_name_error" : undefined}
                    onChange={() => setGenericRewardErrors(prev => ({...prev, name: null}))}
                    autoFocus
                  />
                  {genericRewardErrors.name && <div id="reward_name_error" style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.name}</div>}
                </div>

                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="input-label" htmlFor="reward_description">{t('Description', 'विवरण', 'বিবরণ')}</label>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('optional', 'वैकल्पिक', 'ঐচ্ছিক')}</span>
                  </div>
                  <textarea 
                    id="reward_description"
                    className="text-input" 
                    name="description" 
                    defaultValue={editingGenericReward?.description} 
                  />
                </div>

                <div className="reward-modal-grid">
                  <div className="input-group">
                    <label className="input-label" htmlFor="reward_point_cost">{t('Point Cost', 'अंक लागत', 'পয়েন্ট খরচ')}</label>
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="number" 
                        id="reward_point_cost"
                        className="text-input" 
                        name="point_cost" 
                        inputMode="numeric"
                        min="1"
                        max="100000"
                        step="1"
                        onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }}
                        defaultValue={editingGenericReward?.point_cost} 
                        style={{ paddingRight: '2.5rem' }}
                        aria-invalid={!!genericRewardErrors.point_cost}
                        aria-describedby={genericRewardErrors.point_cost ? "reward_point_cost_error" : undefined}
                        onChange={() => setGenericRewardErrors(prev => ({...prev, point_cost: null}))}
                      />
                      <span style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '0.9rem', pointerEvents: 'none' }}>pts</span>
                    </div>
                    {genericRewardErrors.point_cost && <div id="reward_point_cost_error" style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.point_cost}</div>}
                  </div>
                  
                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="input-label" htmlFor="reward_value_rupees">Value (₹)</label>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('optional', 'वैकल्पिक', 'ঐচ্ছিক')}</span>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '0.9rem', pointerEvents: 'none' }}>₹</span>
                      <input 
                        type="number" 
                        id="reward_value_rupees"
                        className="text-input" 
                        name="value_rupees" 
                        inputMode="decimal"
                        min="0"
                        max="100000"
                        step="0.01"
                        onKeyDown={e => { if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault(); }}
                        defaultValue={editingGenericReward?.value_rupees} 
                        style={{ paddingLeft: '1.5rem' }}
                        aria-invalid={!!genericRewardErrors.value_rupees}
                        aria-describedby={genericRewardErrors.value_rupees ? "reward_value_rupees_error" : undefined}
                        onChange={() => setGenericRewardErrors(prev => ({...prev, value_rupees: null}))}
                      />
                    </div>
                    {genericRewardErrors.value_rupees && <div id="reward_value_rupees_error" style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.value_rupees}</div>}
                  </div>

                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="input-label" htmlFor="reward_min_order_value">Minimum Order (₹)</label>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>optional</span>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>₹</span>
                      <input 
                        type="number" 
                        id="reward_min_order_value"
                        name="min_order_value"
                        className="text-input"
                        style={{ paddingLeft: '1.8rem' }}
                        defaultValue={editingGenericReward ? editingGenericReward.min_order_value : ''}
                        step="1"
                        min="0"
                        max="100000"
                        onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }}
                        placeholder="e.g. 500"
                        aria-invalid={!!genericRewardErrors.min_order_value}
                      />
                    </div>
                    {genericRewardErrors.min_order_value && <div style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.min_order_value}</div>}
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      Orders of exactly this amount or more qualify. Leave empty for no minimum.
                    </div>
                  </div>
                </div>

                <div className="reward-modal-grid">
                  <div className="input-group">
                    <label className="input-label" htmlFor="reward_cooldown_mode">Redeem again after</label>
                    <select className="text-input"
                      id="reward_cooldown_mode"
                      value={genericRewardCooldownMode}
                      onChange={e => {
                        const val = e.target.value;
                        setGenericRewardCooldownMode(val);
                        setGenericRewardErrors(prev => ({...prev, cooldown_mode: null, cooldown_days: null}));
                      }}
                      aria-invalid={!!genericRewardErrors.cooldown_mode}
                      aria-describedby={genericRewardErrors.cooldown_mode ? "reward_cooldown_mode_error" : undefined}
                    >
                      <option value="" disabled>Choose…</option>
                      <option value="30">1 month (30 days)</option>
                      <option value="90">3 months (90 days)</option>
                      <option value="180">6 months (180 days)</option>
                      <option value="365">1 year (365 days)</option>
                      <option value="custom">Custom…</option>
                      <option value="NONE">Anytime (no waiting)</option>
                      <option value="ONCE">One-time only</option>
                    </select>
                    {genericRewardCooldownMode === 'custom' && (
                      <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <input
                          type="number"
                          className="text-input"
                          style={{ width: '90px' }}
                          min="1" max="3650"
                          step="1"
                          onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }}
                          placeholder="Days"
                          value={genericRewardCooldownDays}
                          onChange={e => {
                            setGenericRewardCooldownDays(e.target.value);
                            setGenericRewardErrors(prev => ({...prev, cooldown_days: null}));
                          }}
                          aria-invalid={!!genericRewardErrors.cooldown_days}
                        />
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>days</span>
                      </div>
                    )}
                    {genericRewardErrors.cooldown_mode && <div id="reward_cooldown_mode_error" style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.cooldown_mode}</div>}
                    {genericRewardErrors.cooldown_days && <div style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.cooldown_days}</div>}
                  </div>

                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="input-label" htmlFor="reward_valid_until">Available until</label>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>optional</span>
                    </div>
                    <input
                      type="date"
                      id="reward_valid_until"
                      className="text-input"
                      value={genericRewardValidUntil}
                      min={!editingGenericReward ? new Date().toISOString().split('T')[0] : undefined}
                      onChange={e => {
                        setGenericRewardValidUntil(e.target.value);
                        setGenericRewardErrors(prev => ({...prev, valid_until: null}));
                      }}
                      aria-invalid={!!genericRewardErrors.valid_until}
                      aria-describedby={genericRewardErrors.valid_until ? "reward_valid_until_error" : "reward_valid_until_desc"}
                    />
                    <div id="reward_valid_until_desc" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      Customers can't redeem after this date. Leave empty for no end date.
                    </div>
                    {genericRewardErrors.valid_until && <div id="reward_valid_until_error" style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.valid_until}</div>}
                  </div>
                </div>

                {editingGenericReward ? (
                  <div className="input-group" style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <label className="input-label" htmlFor="reward_is_active" style={{ marginBottom: 0 }}>{t('Active', 'सक्रिय', 'সক্রিয়')}</label>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>Visible to customers when on.</div>
                    </div>
                    <input type="hidden" name="is_active" value={genericRewardActive ? 'true' : 'false'} />
                    <input 
                      type="checkbox" 
                      id="reward_is_active"
                      role="switch"
                      className="reward-switch"
                      checked={genericRewardActive}
                      onChange={(e) => setGenericRewardActive(e.target.checked)}
                      aria-label={t('Active', 'सक्रिय', 'সক্রিয়')}
                    />
                  </div>
                ) : (
                  <input type="hidden" name="is_active" value="true" />
                )}
              </div>

              <div className="reward-modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowGenericRewardModal(false)}
                  disabled={savingGenericReward}
                >
                  {t('Cancel', 'रद्द करें', 'বাতিল')}
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={savingGenericReward}
                >
                  {savingGenericReward ? 'Saving…' : (editingGenericReward ? t('Save Changes', 'परिवर्तन सहेजें', 'পরিবর্তন সংরক্ষণ করুন') : 'Add Reward')}
                </button>
              </div>
            </form>
          </div>
        </div>
        </ModalLayer>
  );
}
