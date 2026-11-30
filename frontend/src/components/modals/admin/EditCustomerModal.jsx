import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { useApp } from '../../../context/AppContext';

export default function EditCustomerModal() {
  const {
    closeCustomerModals, editCustomerEmail, editCustomerName, handleSaveEditCustomer, setEditCustomerEmail, setEditCustomerName, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <h3>Edit Customer Contact</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', margin: '1rem 0' }}>
              <div className="input-group">
                <label className="input-label">Name</label>
                <input type="text" className="text-input" value={editCustomerName} onChange={e => setEditCustomerName(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Email</label>
                <input type="email" className="text-input" value={editCustomerEmail} onChange={e => setEditCustomerEmail(e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={closeCustomerModals}>Cancel</button>
              <button className="btn btn-accent" onClick={handleSaveEditCustomer}>Save Changes</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
