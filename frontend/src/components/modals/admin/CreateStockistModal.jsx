import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { NumberStepper } from '../../../components/NumberStepper';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { PhoneInput } from '../../../components/PhoneInput';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function CreateStockistModal() {
  const {
    createStkClose, createStkEta, createStkName, createStkOpen, createStkPhone, createStkRadius, createStkRate, createStkRegion, createStkVendor, handleCreateStockist, regions, setCreateStkClose, setCreateStkEta, setCreateStkName, setCreateStkOpen, setCreateStkPhone, setCreateStkRadius, setCreateStkRate, setCreateStkRegion, setCreateStkVendor, setShowCreateStockistModal, t, vendors
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Create New Stockist</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowCreateStockistModal(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="input-group">
                <label className="input-label">Stockist / Shop Name</label>
                <input type="text" className="text-input" placeholder="e.g. Garia Super Mart" value={createStkName} onChange={e => setCreateStkName(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Phone Number (Login user)</label>
                <PhoneInput className="text-input" placeholder="9830011223" value={createStkPhone} onChange={e => setCreateStkPhone(e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="input-group">
                  <label className="input-label">Region</label>
                  <select className="text-input" value={createStkRegion} onChange={e => setCreateStkRegion(e.target.value)}>
                    <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                    {regions.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                  {regions.length === 0 && (
                    <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                      No regions exist. Create one under Advanced → Regions first.
                    </p>
                  )}
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Assigned Wholesaler', 'सौंपा गया थोक विक्रेता', 'নিযুক্ত হোলসেলার')} <span style={{ color: 'var(--danger-text)' }}>*</span></label>
                  <select className="text-input" value={createStkVendor} onChange={e => setCreateStkVendor(e.target.value)}>
                    <option value="">{t('-- Select Wholesaler --', '-- थोक विक्रेता चुनें --', '-- হোলসেলার নির্বাচন করুন --')}</option>
                    {vendors.filter(v => v.is_active !== false && (!createStkRegion || v.region_id === createStkRegion)).map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', alignItems: 'start' }}>
                <div className="input-group">
                  <label className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title="Commission Rate (%)">Commission Rate</label>
                  <NumberStepper value={createStkRate} onChange={setCreateStkRate} min={0} max={100} step={0.5} decimals={1} suffix="%" fullWidth />
                </div>
                <div className="input-group">
                  <label className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title="Open Time">Open Time</label>
                  <input type="text" className="text-input" value={createStkOpen} onChange={e => setCreateStkOpen(e.target.value)} style={{ height: '44px', boxSizing: 'border-box' }} />
                </div>
                <div className="input-group">
                  <label className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title="Close Time">Close Time</label>
                  <input type="text" className="text-input" value={createStkClose} onChange={e => setCreateStkClose(e.target.value)} style={{ height: '44px', boxSizing: 'border-box' }} />
                </div>
                <div className="input-group">
                  <label className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title="Prep ETA (min)">Prep ETA</label>
                  <NumberStepper value={createStkEta} onChange={v => setCreateStkEta(parseInt(v, 10))} min={5} max={120} step={5} decimals={0} fullWidth />
                </div>
                <div className="input-group">
                  <label className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title="Delivery Radius (km)">Delivery Radius</label>
                  <NumberStepper value={createStkRadius} onChange={v => setCreateStkRadius(parseFloat(v))} min={0.5} step={0.5} decimals={1} suffix="km" fullWidth />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowCreateStockistModal(false)}>Cancel</button>
                <button className="btn btn-accent" onClick={handleCreateStockist} disabled={regions.length === 0 || !createStkVendor}>Create Stockist</button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
