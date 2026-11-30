import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { plural } from '../../../lib/format';
import { useApp } from '../../../context/AppContext';

export default function RejectRedemptionModal() {
  const {
    handleRejectRedemption, rejectReason, selectedRedemptionToReject, setRejectReason, setShowRejectRedemptionModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0, color: 'var(--danger-text)' }}>Reject Redemption Request</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowRejectRedemptionModal(false)}><X size={14} /></button>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Rejecting will credit back <strong>{selectedRedemptionToReject.points_deducted} {plural(selectedRedemptionToReject.points_deducted, 'point', 'points')}</strong> to customer {selectedRedemptionToReject.customer_name}'s ledger as REDEEM_REFUND.
            </p>
            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label className="input-label">Rejection Reason (Mandatory, min 10 chars)</label>
              <textarea className="text-input" rows={3} placeholder="State reason for rejection..." value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowRejectRedemptionModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleRejectRedemption(selectedRedemptionToReject.id, rejectReason)}>Confirm Rejection & Refund Points</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
