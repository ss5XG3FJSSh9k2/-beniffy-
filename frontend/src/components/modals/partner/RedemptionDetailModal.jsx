import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function RedemptionDetailModal() {
  const {
    selectedRedemptionDetail, setSelectedRedemptionDetail, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '500px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Redemption Approval Details</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setSelectedRedemptionDetail(null)}><X size={14} /></button>
            </div>

            <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div><strong>Approval ID:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedRedemptionDetail.id}</span></div>
              <div><strong>Status:</strong> <span className="badge badge-primary">{selectedRedemptionDetail.status}</span></div>
              <div><strong>Customer:</strong> {selectedRedemptionDetail.customer_name} ({selectedRedemptionDetail.customer_phone})</div>
              <div><strong>Partner:</strong> {selectedRedemptionDetail.partner_name}</div>
              <div><strong>Package:</strong> {selectedRedemptionDetail.package_name}</div>
              <div><strong>Face Value:</strong> ₹{selectedRedemptionDetail.face_value_rupees}</div>
              <div><strong>Points Deducted:</strong> {selectedRedemptionDetail.points_deducted}</div>
              <div><strong>Ledger ID:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedRedemptionDetail.ledger_id}</span></div>
              {selectedRedemptionDetail.refund_ledger_id && <div><strong>Refund Ledger ID:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedRedemptionDetail.refund_ledger_id}</span></div>}
              {selectedRedemptionDetail.approved_at && <div><strong>Approved At:</strong> {new Date(selectedRedemptionDetail.approved_at).toLocaleString()}</div>}
              {selectedRedemptionDetail.fulfilled_at && <div><strong>Fulfilled At:</strong> {new Date(selectedRedemptionDetail.fulfilled_at).toLocaleString()}</div>}
              {selectedRedemptionDetail.rejected_at && <div><strong>Rejected At:</strong> {new Date(selectedRedemptionDetail.rejected_at).toLocaleString()}</div>}
              {selectedRedemptionDetail.admin_notes && <div><strong>Admin Notes:</strong> {selectedRedemptionDetail.admin_notes}</div>}
              {selectedRedemptionDetail.partner_notes && <div><strong>Partner Notes:</strong> {selectedRedemptionDetail.partner_notes}</div>}
              {selectedRedemptionDetail.rejected_reason && <div><strong>Rejected Reason:</strong> {selectedRedemptionDetail.rejected_reason}</div>}
              {selectedRedemptionDetail.disputed_reason && <div><strong>Disputed Reason:</strong> {selectedRedemptionDetail.disputed_reason}</div>}
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
