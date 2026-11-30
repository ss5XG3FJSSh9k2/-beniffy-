import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function LeadDetailModal() {
  const {
    handleAddLeadNote, newLeadNoteText, selectedLeadDetail, setNewLeadNoteText, setSelectedLeadDetail, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '500px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Lead Details: {selectedLeadDetail.name}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setSelectedLeadDetail(null)}><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.8rem', marginBottom: '1rem' }}>
              <div>Phone: <strong>{selectedLeadDetail.phone}</strong></div>
              <div>Status: <strong>{selectedLeadDetail.status}</strong></div>
              <div>Region: <strong>{selectedLeadDetail.region_id || 'Not set'}</strong></div>
              <div>Created: <strong>{new Date(selectedLeadDetail.created_at).toLocaleDateString()}</strong></div>
            </div>

            <h4 style={{ fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.3rem', marginBottom: '0.5rem' }}>Internal Notes</h4>
            <div style={{ maxHeight: '150px', overflowY: 'auto', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {selectedLeadDetail.notes?.map((n, idx) => (
                <div key={idx} style={{ background: 'var(--surface-overlay)', padding: '0.4rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>{n.admin_user_id || 'Admin'} at {new Date(n.timestamp).toLocaleString()}</div>
                  <div>{n.text}</div>
                </div>
              ))}
              {(!selectedLeadDetail.notes || selectedLeadDetail.notes.length === 0) && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No internal notes recorded.</p>}
            </div>

            <div className="input-group">
              <label className="input-label">Add Note</label>
              <input type="text" className="text-input" placeholder="Enter note text..." value={newLeadNoteText} onChange={e => setNewLeadNoteText(e.target.value)} />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedLeadDetail(null)}>Close</button>
              <button className="btn btn-accent" onClick={handleAddLeadNote}>Add Note</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
