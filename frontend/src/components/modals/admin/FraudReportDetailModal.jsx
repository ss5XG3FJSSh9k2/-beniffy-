import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function FraudReportDetailModal() {
  const {
    fraudReportAdminNotes, handleUpdateFraudReportStatus, selectedFraudReportDetail, setFraudReportAdminNotes, setSelectedFraudReportDetail, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '600px', maxHeight: `calc(85vh / var(--ui-scale))`, overflowY: 'auto' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Review Fraud Report</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setSelectedFraudReportDetail(null)}><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.8rem', marginBottom: '1rem' }}>
              <div>Reporter ID: <strong>{selectedFraudReportDetail.reporter_customer_id}</strong></div>
              <div>Status: <strong>{selectedFraudReportDetail.status}</strong></div>
              <div>Subject: <strong>{selectedFraudReportDetail.subject}</strong></div>
              <div>Linked Entity: <strong>{selectedFraudReportDetail.linked_entity_type || 'None'}: {selectedFraudReportDetail.linked_entity_id || 'N/A'}</strong></div>
            </div>

            <div style={{ background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.8rem' }}>
              <strong>Description:</strong>
              <p style={{ margin: '0.35rem 0 0 0', color: 'var(--text-main)' }}>{selectedFraudReportDetail.description}</p>
            </div>

            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label className="input-label">Admin Notes (min 10 chars required for Resolve/Dismiss)</label>
              <textarea 
                className="text-input" 
                rows={3}
                placeholder="Document investigation outcome..."
                value={fraudReportAdminNotes}
                onChange={e => setFraudReportAdminNotes(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedFraudReportDetail(null)}>Close</button>
              {selectedFraudReportDetail.status === 'NEW' && (
                <button className="btn btn-primary" onClick={() => handleUpdateFraudReportStatus(selectedFraudReportDetail.id, 'TRIAGING', fraudReportAdminNotes)}>
                  Move to Triaging
                </button>
              )}
              <button className="btn btn-accent" onClick={() => handleUpdateFraudReportStatus(selectedFraudReportDetail.id, 'RESOLVED', fraudReportAdminNotes)}>
                Resolve
              </button>
              <button className="btn btn-danger" onClick={() => handleUpdateFraudReportStatus(selectedFraudReportDetail.id, 'DISMISSED', fraudReportAdminNotes)}>
                Dismiss
              </button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
