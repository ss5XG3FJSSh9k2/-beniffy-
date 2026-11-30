import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { useApp } from '../../../context/AppContext';

export default function RemoveOverrideConfirmModal() {
  const {
    handleRemoveStoreOverride, overrideToDelete, setOverrideToDelete, setShowRemoveOverrideConfirmModal
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="glass-card" style={{ width: '380px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', margin: 0 }}>Remove Store Override</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
              This stockist will revert to global rates: 50/40/12.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button className="btn btn-secondary" onClick={() => { setShowRemoveOverrideConfirmModal(false); setOverrideToDelete(null); }}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={() => handleRemoveStoreOverride(overrideToDelete.id)}>
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
        </ModalLayer>
  );
}
