import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { SERVICE_TYPES } from '../../../lib/services';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function PromoteLeadModal() {
  const {
    handlePromoteLeadSubmit, promoteDisplayName, promoteRegionId, promoteServiceTypes, regions, selectedLeadToPromote, setPromoteDisplayName, setPromoteRegionId, setPromoteServiceTypes, setShowPromoteLeadModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Promote Lead to Partner</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowPromoteLeadModal(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="input-group">
                <label className="input-label">Lead Name / Business</label>
                <input type="text" className="text-input" value={selectedLeadToPromote.name || ''} readOnly style={{ opacity: 0.7 }} />
              </div>
              <div className="input-group">
                <label className="input-label">Partner Display Name</label>
                <input type="text" className="text-input" value={promoteDisplayName} onChange={e => setPromoteDisplayName(e.target.value)} placeholder="e.g. Bishnupur Cable Network" />
              </div>
              <div className="input-group">
                <label className="input-label">Service Types Offered</label>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                  {SERVICE_TYPES.map(st => (
                    <label key={st.value} style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={promoteServiceTypes.includes(st.value)}
                        onChange={e => {
                          if (e.target.checked) setPromoteServiceTypes([...promoteServiceTypes, st.value]);
                          else setPromoteServiceTypes(promoteServiceTypes.filter(s => s !== st.value));
                        }}
                      />
                      {st.label}
                    </label>
                  ))}
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Region</label>
                <select className="text-input" value={promoteRegionId} onChange={e => setPromoteRegionId(e.target.value)}>
                  <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                  {regions.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowPromoteLeadModal(false)}>Cancel</button>
                <button className="btn btn-accent" onClick={handlePromoteLeadSubmit}>Promote to Partner</button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
