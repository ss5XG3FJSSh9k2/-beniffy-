import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { plural } from '../../../lib/format';
import { useApp } from '../../../context/AppContext';

export default function RedeemConfirmModal() {
  const {
    executeRedeemPoints, redeemAmount, setShowRedeemConfirmModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <h3>Confirm Points Redemption</h3>
            <p style={{ margin: '1rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Are you sure you want to redeem {redeemAmount} {plural(redeemAmount, 'point', 'points')} for broadband bill discount?
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowRedeemConfirmModal(false)}>Cancel</button>
              <button className="btn btn-accent" onClick={executeRedeemPoints}>Yes, Redeem</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
