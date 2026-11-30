import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { plural } from '../../../lib/format';
import { useApp } from '../../../context/AppContext';

export default function ApproveRedemptionModal() {
  const {
    approveNotes, handleApproveRedemption, selectedRedemptionToApprove, setApproveNotes, setShowApproveRedemptionModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Approve Redemption Request</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowApproveRedemptionModal(false)}><X size={14} /></button>
            </div>
            <div style={{ fontSize: '0.85rem', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div><strong>Customer:</strong> {selectedRedemptionToApprove.customer_name} ({selectedRedemptionToApprove.customer_phone})</div>
              <div><strong>Partner:</strong> {selectedRedemptionToApprove.partner_name}</div>
              <div><strong>Package:</strong> {selectedRedemptionToApprove.package_name}</div>
              <div><strong>Face Value:</strong> ₹{selectedRedemptionToApprove.face_value_rupees} ({selectedRedemptionToApprove.points_deducted} {plural(selectedRedemptionToApprove.points_deducted, 'point', 'points')})</div>
            </div>
            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label className="input-label">Admin Notes (Optional)</label>
              <textarea className="text-input" rows={3} placeholder="Verification notes or authorization code..." value={approveNotes} onChange={e => setApproveNotes(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowApproveRedemptionModal(false)}>Cancel</button>
              <button className="btn btn-accent" onClick={() => handleApproveRedemption(selectedRedemptionToApprove.id, approveNotes)}>Approve Request</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
