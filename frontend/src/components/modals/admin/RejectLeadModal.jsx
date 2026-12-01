import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function RejectLeadModal() {
  const {
    handleRejectLeadSubmit, rejectLeadReason, setRejectLeadReason, setShowRejectLeadModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Reject Partner Lead</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowRejectLeadModal(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Please provide a reason for not onboarding this lead. This will be recorded in the audit log.
              </p>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem', display: 'block' }}>Rejection Reason (min 5 chars)</label>
                <textarea
                  className="text-input"
                  style={{ width: '100%', minHeight: '80px', fontSize: '0.85rem' }}
                  value={rejectLeadReason}
                  onChange={(e) => setRejectLeadReason(e.target.value)}
                  placeholder="e.g. Area not serviceable, Unresponsive, etc."
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowRejectLeadModal(false)}>Cancel</button>
                <button className="btn btn-danger" onClick={handleRejectLeadSubmit}>Do Not Onboard</button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
