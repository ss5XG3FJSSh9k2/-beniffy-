import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { useApp } from '../../../context/AppContext';

export default function RejectBillModal() {
  const {
    handleRejectBill, rejectReasonText, rejectingBill, setRejectReasonText, setShowRejectBillModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <h3>Reject Bill Photo</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Product: {rejectingBill.product_name || rejectingBill.product_id}</p>
            <div className="input-group" style={{ margin: '1rem 0' }}>
              <label className="input-label">Reason for Rejection (min 5 chars) <span style={{ color: 'var(--danger-text)' }}>*</span></label>
              <textarea 
                className="text-input" 
                style={{ height: '80px', fontSize: '0.8rem' }}
                placeholder="e.g., Unclear receipt, wrong product, fake bill..."
                value={rejectReasonText} 
                onChange={e => setRejectReasonText(e.target.value)} 
              />
              <small style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{rejectReasonText.length}/5 chars min</small>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowRejectBillModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleRejectBill}>Reject Bill Photo</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
