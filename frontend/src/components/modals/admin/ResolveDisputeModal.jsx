import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function ResolveDisputeModal() {
  const {
    handleResolveDispute, resolveNotes, resolveOutcome, selectedRedemptionToResolve, setResolveNotes, setResolveOutcome, setShowResolveDisputeModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Resolve Partner Dispute</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowResolveDisputeModal(false)}><X size={14} /></button>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Dispute reason from partner: <em>"{selectedRedemptionToResolve.disputed_reason}"</em>
            </p>
            <div className="input-group" style={{ marginBottom: '0.75rem' }}>
              <label className="input-label">Resolution Outcome</label>
              <select className="text-input" value={resolveOutcome} onChange={e => setResolveOutcome(e.target.value)}>
                <option value="fulfill">Override & Mark FULFILLED</option>
                <option value="reject">Accept Dispute & REJECT (Refund Points)</option>
              </select>
            </div>
            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label className="input-label">Resolution Notes</label>
              <textarea className="text-input" rows={3} placeholder="Notes explaining resolution..." value={resolveNotes} onChange={e => setResolveNotes(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowResolveDisputeModal(false)}>Cancel</button>
              <button className="btn btn-accent" onClick={() => handleResolveDispute(selectedRedemptionToResolve.id, resolveOutcome, resolveNotes)}>Submit Resolution</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
