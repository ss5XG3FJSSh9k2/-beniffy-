import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { resolveImageUrl } from '../../../lib/images';
import { useApp } from '../../../context/AppContext';

export default function ViewingBillModal() {
  const {
    formatBillDate, formatBillPrice, setViewingBillModal, t, viewingBillModal
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay" onClick={() => setViewingBillModal(null)}>
          <div className="modal-content glass-card" style={{ maxWidth: '600px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', margin: 0 }}>Bill Photo Inspection</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setViewingBillModal(null)}><X size={14} /></button>
            </div>
            {(viewingBillModal.public_url || viewingBillModal.r2_key) ? (
              <img src={resolveImageUrl(viewingBillModal.public_url || (viewingBillModal.r2_key ? `/api/bills/${viewingBillModal.r2_key}` : null))} alt="Full Bill Photo" style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '8px' }} />
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No public preview URL available.</p>
            )}
            <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'left' }}>
              <p>Uploaded: {formatBillDate(viewingBillModal.uploaded_at || viewingBillModal.created_at)}</p>
              <p>Selling Price: {formatBillPrice(viewingBillModal.selling_price_at_upload ?? viewingBillModal.declared_price)} | Cost: {formatBillPrice(viewingBillModal.cost_price_at_upload ?? viewingBillModal.declared_cost_price)}</p>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
