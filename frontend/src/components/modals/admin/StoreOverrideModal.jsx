import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { NumberStepper } from '../../../components/NumberStepper';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function StoreOverrideModal() {
  const {
    adminStockists, handleSaveStoreOverride, overrideCutPct, overridePointsPct, overrideReinvestPct, overrideStockistId, setOverrideCutPct, setOverridePointsPct, setOverrideReinvestPct, setOverrideStockistId, setShowStoreOverrideModal
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="glass-card" style={{ width: '420px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', margin: 0 }}>Configure Store Override</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowStoreOverrideModal(false)}><X size={14} /></button>
            </div>

            <div className="input-group">
              <label className="input-label">Select Stockist Shop</label>
              <select className="text-input" value={overrideStockistId} onChange={e => setOverrideStockistId(e.target.value)}>
                <option value="">-- Select Shop --</option>
                {adminStockists.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.id})</option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label className="input-label">Stockist reinvestment % (of profit)</label>
              <NumberStepper value={overrideReinvestPct} onChange={setOverrideReinvestPct} min={0} max={100} step={0.5} decimals={1} suffix="%" />
            </div>

            <div className="input-group">
              <label className="input-label">Customer points % (of platform pot)</label>
              <NumberStepper value={overridePointsPct} onChange={setOverridePointsPct} min={0} max={100} step={0.5} decimals={1} suffix="%" />
            </div>

            <div className="input-group">
              <label className="input-label">Partner redemption cut % (of face value)</label>
              <NumberStepper value={overrideCutPct} onChange={setOverrideCutPct} min={0} max={100} step={0.5} decimals={1} suffix="%" />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button className="btn btn-secondary" onClick={() => setShowStoreOverrideModal(false)}>Cancel</button>
              <button className="btn btn-accent" onClick={handleSaveStoreOverride}>Save Override</button>
            </div>
          </div>
        </div>
        </ModalLayer>
  );
}
