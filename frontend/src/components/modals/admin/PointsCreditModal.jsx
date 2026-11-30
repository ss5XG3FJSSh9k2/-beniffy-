import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { useApp } from '../../../context/AppContext';

export default function PointsCreditModal() {
  const {
    closeCustomerModals, handleIssuePointsCredit, pointsCreditAmount, pointsCreditReason, selectedCustomerDetail, setPointsCreditAmount, setPointsCreditReason, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <h3>Manual Points Credit</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Customer: {selectedCustomerDetail.name} ({selectedCustomerDetail.phone})</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', margin: '1rem 0' }}>
              <div className="input-group">
                <label className="input-label">Points Amount (positive integer)</label>
                <input type="number" inputMode="numeric" min="1" max="1000" step="1" onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} className="text-input" placeholder="100" value={pointsCreditAmount} onChange={e => setPointsCreditAmount(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Reason (Required for audit log)</label>
                <input type="text" className="text-input" placeholder="Goodwill credit / Support compensation" value={pointsCreditReason} onChange={e => setPointsCreditReason(e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={closeCustomerModals}>Cancel</button>
              <button className="btn btn-accent" onClick={handleIssuePointsCredit}>Credit Points</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
