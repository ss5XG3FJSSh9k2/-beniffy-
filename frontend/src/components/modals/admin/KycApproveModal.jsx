import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { plural } from '../../../lib/format';
import { useApp } from '../../../context/AppContext';

export default function KycApproveModal() {
  const {
    handleApproveKyc, handleSetAdminTab, kycApproveHighFlags, kycApproveSelectedVendor, kycApproveUser, kycApproveVendors, regions, setKycApproveSelectedVendor, setShowKycApproveModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Approve {kycApproveUser.name} as Stockist</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowKycApproveModal(false)}>
                <X size={14} />
              </button>
            </div>

            {kycApproveHighFlags.length > 0 && (
              <div style={{ padding: '0.75rem', marginBottom: '1rem', background: 'rgba(255, 68, 68, 0.1)', borderLeft: '4px solid var(--danger-color)', borderRadius: '4px' }}>
                <strong style={{ color: 'var(--danger-color)', display: 'block', marginBottom: '0.5rem' }}>
                  Warning: {kycApproveHighFlags.length} High-Severity {plural(kycApproveHighFlags.length, 'Flag', 'Flags')}
                </strong>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.85rem' }}>
                  {kycApproveHighFlags.map(f => (
                    <li key={f.id}>{f.flag_type}: {f.detail}</li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="input-group">
                <label className="input-label">Assign Vendor (Region: {regions.find(r => r.id === kycApproveUser.region_id)?.name || kycApproveUser.region_id})</label>
                
                {kycApproveVendors === null ? (
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Loading vendors...</div>
                ) : kycApproveVendors.length === 0 ? (
                  <div style={{ padding: '1rem', background: 'rgba(255, 170, 0, 0.1)', border: '1px solid var(--warning)', borderRadius: '8px' }}>
                    <p style={{ margin: '0 0 0.5rem 0', color: 'var(--warning-text)' }}>No active vendors found in this region.</p>
                    <button className="btn btn-secondary btn-sm" onClick={() => {
                      setShowKycApproveModal(false);
                      handleSetAdminTab('vendors');
                    }}>
                      Go to Wholesalers
                    </button>
                  </div>
                ) : (
                  <select className="text-input"
                    value={kycApproveSelectedVendor} 
                    onChange={e => setKycApproveSelectedVendor(e.target.value)}
                  >
                    {kycApproveVendors.map(v => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.stockist_count} stockist{v.stockist_count !== 1 ? 's' : ''})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowKycApproveModal(false)}>
                  Cancel
                </button>
                <button 
                  className="btn btn-primary"
                  disabled={!kycApproveVendors || kycApproveVendors.length === 0 || !kycApproveSelectedVendor}
                  onClick={() => {
                    handleApproveKyc(kycApproveUser.id, kycApproveSelectedVendor);
                    setShowKycApproveModal(false);
                  }}
                >
                  Approve Application
                </button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
