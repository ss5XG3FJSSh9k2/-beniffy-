import React from 'react';
import { FieldError } from '../../../components/FieldError';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function KycActionModal() {
  const {
    handleBlacklistKycUser, handleRejectKyc, kycActionError, kycActionReason, kycActionReasonRef, kycActionType, kycActionUserId, setKycActionError, setKycActionReason, setShowKycActionModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>
                {kycActionType === 'BLACKLIST' ? 'Blacklist User' : 'Reject KYC Application'}
              </h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowKycActionModal(false)}>
                <X size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="input-group">
                <label className="input-label">Reason *</label>
                <textarea 
                  ref={kycActionReasonRef}
                  className={`text-input ${kycActionError ? 'input-error' : ''}`} 
                  rows={3}
                  placeholder={kycActionType === 'BLACKLIST' ? 'Reason for blacklisting account...' : 'Reason for rejection...'}
                  value={kycActionReason}
                  onChange={e => {
                    setKycActionReason(e.target.value);
                    if (kycActionError) setKycActionError('');
                  }}
                />
                <FieldError error={kycActionError} />
              </div>



              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowKycActionModal(false)}>
                  Cancel
                </button>
                <button 
                  className={kycActionType === 'BLACKLIST' ? 'btn btn-danger' : 'btn btn-primary'}
                  onClick={() => {
                    if (kycActionType === 'BLACKLIST') {
                      handleBlacklistKycUser(kycActionUserId, kycActionReason);
                    } else {
                      handleRejectKyc(kycActionUserId, kycActionReason);
                    }
                  }}
                >
                  {kycActionType === 'BLACKLIST' ? 'Confirm Blacklist' : 'Submit Rejection'}
                </button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
