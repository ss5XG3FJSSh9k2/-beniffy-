import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function KycDocumentModal() {
  const {
    formatAadhaar, selectedKycDocument, setShowKycDocumentModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay" onClick={() => setShowKycDocumentModal(false)}>
          <div className="modal-content" style={{ maxWidth: '600px', width: '90%' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
                KYC Document: {selectedKycDocument.userName}
              </h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowKycDocumentModal(false)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <strong>{selectedKycDocument.idType}:</strong> {selectedKycDocument.idNumber ? formatAadhaar(selectedKycDocument.idNumber) : 'N/A'}
            </div>
            <div style={{ textAlign: 'center', background: 'var(--bg-main)', padding: '1rem', borderRadius: '8px', maxHeight: `calc(60vh / var(--ui-scale))`, overflow: 'auto' }}>
              <img 
                src={selectedKycDocument.url} 
                alt="KYC Document" 
                style={{ maxWidth: '100%', maxHeight: `calc(50vh / var(--ui-scale))`, objectFit: 'contain', display: 'block', margin: '0 auto' }} 
                onError={(e) => {
                  e.target.style.display = 'none';
                  const msg = document.createElement('div');
                  msg.style.color = '#ef4444';
                  msg.style.padding = '2rem';
                  msg.textContent = t('Document could not be loaded', 'दस्तावेज़ लोड नहीं किया जा सका', 'ডকুমেন্ট লোড করা যায়নি');
                  e.target.parentNode.appendChild(msg);
                }}
              />
            </div>
            <div style={{ marginTop: '1rem', textAlign: 'right' }}>
              <button className="btn btn-secondary" onClick={() => setShowKycDocumentModal(false)}>
                Close
              </button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
