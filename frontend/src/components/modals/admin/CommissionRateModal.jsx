import React from 'react';
import { FieldError } from '../../../components/FieldError';
import { ModalLayer } from '../../../components/ModalLayer';
import { NumberStepper } from '../../../components/NumberStepper';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function CommissionRateModal() {
  const {
    commissionConfirmRef, commissionPreviewLoading, commissionRateError, commissionRatePreview, commissionSubmitting, commissionTypedConfirm, handlePreviewCommissionRate, handleSubmitCommissionRate, newCommissionRate, selectedStockistDetail, setCommissionPreviewLoading, setCommissionRateError, setCommissionRatePreview, setCommissionSubmitting, setCommissionTypedConfirm, setNewCommissionRate, setShowCommissionRateModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Change Commission Rate</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => { setShowCommissionRateModal(false); setCommissionPreviewLoading(false); setCommissionSubmitting(false); }}><X size={14} /></button>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Stockist: <strong>{selectedStockistDetail.name}</strong> (Current: {selectedStockistDetail.stockist?.commission_rate ?? selectedStockistDetail.commission_rate ?? 10}%)</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', margin: '1rem 0' }}>
              <div className="input-group">
                <label className="input-label">New Commission Rate (%)</label>
                <NumberStepper value={newCommissionRate} onChange={(v) => { setNewCommissionRate(v); setCommissionRatePreview(null); }} min={0} max={100} step={0.5} decimals={1} suffix="%" />
              </div>
              
              <button className="btn btn-secondary" style={{ fontSize: '0.75rem' }} onClick={handlePreviewCommissionRate} disabled={commissionPreviewLoading}>
                {commissionPreviewLoading ? t('Loading preview...', 'पूर्वावलोकन लोड हो रहा है...', 'প্রিভিউ লোড হচ্ছে...') : 'Calculate 30-Day Earnings Preview'}
              </button>

              {commissionRatePreview && (
                <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '0.75rem', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {Number(commissionRatePreview.orders_count ?? commissionRatePreview.ordersCount ?? 0) === 0 ? (
                    <>
                      <div style={{ color: 'var(--text-muted)' }}>No delivered orders in the last 30 days</div>
                      <div>Earnings at Old Rate ({Number(commissionRatePreview.current_rate ?? commissionRatePreview.oldRate ?? 0).toFixed(2)}%): <strong>₹0.00</strong></div>
                      <div>Earnings at New Rate ({Number(commissionRatePreview.new_rate ?? commissionRatePreview.newRate ?? 0).toFixed(2)}%): <strong style={{ color: 'var(--accent)' }}>₹0.00</strong></div>
                      <div>Difference: <strong>₹0.00</strong></div>
                    </>
                  ) : (
                    <>
                      <div>30-Day Total Orders: <strong>{Number(commissionRatePreview.orders_count ?? commissionRatePreview.ordersCount ?? 0)}</strong></div>
                      <div>30-Day Gross GMV: <strong>₹{Number(commissionRatePreview.gross_gmv ?? commissionRatePreview.grossGMV ?? 0).toFixed(2)}</strong></div>
                      <div>Earnings at Old Rate ({Number(commissionRatePreview.current_rate ?? commissionRatePreview.oldRate ?? 0).toFixed(2)}%): <strong>₹{Number(commissionRatePreview.current_earnings_30d ?? commissionRatePreview.oldEarnings ?? 0).toFixed(2)}</strong></div>
                      <div>Earnings at New Rate ({Number(commissionRatePreview.new_rate ?? commissionRatePreview.newRate ?? 0).toFixed(2)}%): <strong style={{ color: 'var(--accent)' }}>₹{Number(commissionRatePreview.new_earnings_30d ?? commissionRatePreview.newEarnings ?? 0).toFixed(2)}</strong></div>
                      <div>Difference: <strong style={{ color: Number(commissionRatePreview.diff ?? 0) >= 0 ? 'var(--accent)' : 'var(--danger)' }}>₹{Number(commissionRatePreview.diff ?? 0).toFixed(2)}</strong></div>
                    </>
                  )}
                </div>
              )}

              <div className="input-group">
                <label className="input-label" style={{ color: 'var(--warning-text)' }}>Type "CONFIRM" to authorize this change</label>
                <input 
                  ref={commissionConfirmRef}
                  type="text" 
                  className={`text-input ${commissionRateError ? 'input-error' : ''}`} 
                  placeholder="CONFIRM" 
                  value={commissionTypedConfirm} 
                  onChange={e => {
                    setCommissionTypedConfirm(e.target.value);
                    if (commissionRateError) setCommissionRateError('');
                  }} 
                />
                <FieldError error={commissionRateError} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => { setShowCommissionRateModal(false); setCommissionPreviewLoading(false); setCommissionSubmitting(false); }}>Cancel</button>
              <button className="btn btn-accent" onClick={handleSubmitCommissionRate} disabled={commissionTypedConfirm !== 'CONFIRM' || commissionSubmitting}>
                {commissionSubmitting ? 'Applying...' : 'Apply Rate Change'}
              </button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
