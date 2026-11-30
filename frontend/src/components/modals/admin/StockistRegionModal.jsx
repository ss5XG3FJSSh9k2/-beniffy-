import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { plural } from '../../../lib/format';
import { useApp } from '../../../context/AppContext';

export default function StockistRegionModal() {
  const {
    handleChangeStockistRegion, newStockistRegion, regions, selectedStockistDetail, setNewStockistRegion, setShowStockistRegionModal, stockistBindingsCount, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '420px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Change Stockist Region</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowStockistRegionModal(false)}><X size={14} /></button>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Stockist: <strong>{selectedStockistDetail.name}</strong></p>

            {stockistBindingsCount > 0 && (
              <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid var(--warning)', borderRadius: '6px', padding: '0.65rem', margin: '0.75rem 0', fontSize: '0.75rem', color: 'var(--warning-text)' }}>
                <AlertTriangle size={14} style={{ display: 'inline', marginRight: '0.35rem' }} />
                <strong>Warning:</strong> Moving this stockist will affect <strong>{stockistBindingsCount}</strong> existing customer {plural(stockistBindingsCount, 'binding', 'bindings')}.
              </div>
            )}

            <div className="input-group" style={{ margin: '1rem 0' }}>
              <label className="input-label">Select Target Region</label>
              <select className="text-input" value={newStockistRegion} onChange={e => setNewStockistRegion(e.target.value)}>
                <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowStockistRegionModal(false)}>Cancel</button>
              <button className="btn btn-accent" onClick={handleChangeStockistRegion}>Confirm Region Move</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
