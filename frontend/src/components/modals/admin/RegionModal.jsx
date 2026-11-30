import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function RegionModal() {
  const {
    editingRegion, handleSaveAdminRegion, regionCode, regionCodeUserEdited, regionDeliveryFee, regionModalError, regionName, setRegionCode, setRegionCodeUserEdited, setRegionDeliveryFee, setRegionName, setShowRegionModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px', width: '100%' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{editingRegion ? 'Edit Region' : 'Add New Region'}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowRegionModal(false)}>
                <X size={14} />
              </button>
            </div>

            {regionModalError && (
              <div className="alert alert-danger" style={{ marginBottom: '1rem', fontSize: '0.8rem' }}>
                {regionModalError}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: 'bold' }}>Region Name</label>
                <input
                  type="text"
                  className="text-input"
                  placeholder="e.g. Kolkata South (Garia)"
                  value={regionName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRegionName(val);
                    if (!editingRegion && !regionCodeUserEdited) {
                      setRegionCode(val.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-'));
                    }
                  }}
                />
              </div>
<div className="input-group">
                <label className="input-label" style={{ fontWeight: 'bold' }}>Delivery Fee (₹)</label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  step="0.01"
                  inputMode="decimal"
                  onKeyDown={e => { if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault(); }}
                  className="text-input"
                  placeholder="e.g. 40, leave empty if disabled"
                  value={regionDeliveryFee}
                  onChange={(e) => setRegionDeliveryFee(e.target.value)}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                  {t('Charged to customers for Home Delivery from shops in this region. The full fee goes to the shop. Leave empty to turn Home Delivery off for this region.',
                     'इस क्षेत्र की दुकानों से होम डिलीवरी के लिए ग्राहकों से शुल्क लिया जाता है। पूरा शुल्क दुकान को जाता है। इस क्षेत्र के लिए होम डिलीवरी बंद करने के लिए इसे खाली छोड़ दें।',
                     'এই অঞ্চলের দোকান থেকে হোম ডেলিভারির জন্য গ্রাহকদের থেকে চার্জ নেওয়া হয়। সম্পূর্ণ ফি দোকানে যায়। এই অঞ্চলের জন্য হোম ডেলিভারি বন্ধ করতে এটি খালি ছেড়ে দিন।')}
                </span>
              </div>
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: 'bold' }}>Region Code (URL slug)</label>
                <input
                  type="text"
                  className="text-input"
                  placeholder="e.g. kolkata-south"
                  value={regionCode}
                  onChange={(e) => {
                    setRegionCode(e.target.value);
                    setRegionCodeUserEdited(true);
                  }}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                  Lowercase letters, numbers, and hyphens only.
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button className="btn btn-secondary" onClick={() => setShowRegionModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSaveAdminRegion}>
                {editingRegion ? 'Update Region' : 'Create Region'}
              </button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
