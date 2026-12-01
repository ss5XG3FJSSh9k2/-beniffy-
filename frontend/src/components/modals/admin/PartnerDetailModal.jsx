import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { getServiceTypeLabel } from '../../../lib/services';
import { plural } from '../../../lib/format';
import { useApp } from '../../../context/AppContext';

export default function PartnerDetailModal() {
  const {
    adminRegionsList, regions, selectedPartnerDetail, setSelectedPartnerDetail, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '600px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Partner Details: {selectedPartnerDetail.display_name}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setSelectedPartnerDetail(null)}><X size={14} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.8rem' }}>
              <div className="glass-card" style={{ padding: '0.75rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)' }}>Basics</h4>
                <div>Legal Name: <strong>{selectedPartnerDetail.legal_name}</strong></div>
                <div>Login Phone: <strong>{selectedPartnerDetail.contact_phone}</strong> | Email: <strong>{selectedPartnerDetail.contact_email || 'N/A'}</strong></div>
                <div>Services: <strong>{(selectedPartnerDetail.service_types || []).map(st => getServiceTypeLabel(st)).join(', ')}</strong></div>
                <div>Address: {selectedPartnerDetail.address || 'N/A'} | GST: {selectedPartnerDetail.gst_number || 'N/A'}</div>
              </div>

              <div className="glass-card" style={{ padding: '0.75rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)' }}>Service Regions ({selectedPartnerDetail.region_count ?? [...new Set((selectedPartnerDetail.regions || []).map(r => r.region_id))].length})</h4>
                {(selectedPartnerDetail.regions || []).map(r => (
                  <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0' }}>
                    <span>{(regions.find(reg => reg.id === r.region_id) || adminRegionsList.find(reg => reg.id === r.region_id) || {}).name || r.region_id || '-'} ({getServiceTypeLabel(r.service_type)})</span>
                    <span className={`badge ${r.is_active ? 'badge-success' : 'badge-inactive'}`}>{r.is_active ? 'Active' : 'Inactive'}</span>
                  </div>
                ))}
              </div>

              <div className="glass-card" style={{ padding: '0.75rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)' }}>Packages ({(selectedPartnerDetail.packages || []).length})</h4>
                {(selectedPartnerDetail.packages || []).map(pkg => (
                  <div key={pkg.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', borderBottom: '1px dashed var(--border-color)' }}>
                    <div>
                      <strong>{pkg.package_name}</strong> ({getServiceTypeLabel(pkg.service_type)}) <br/>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Face: ₹{pkg.face_value_rupees} | Cost: {pkg.point_cost} {plural(pkg.point_cost, 'pt', 'pts')}</span>
                    </div>
                    <span className={`badge ${pkg.is_active ? 'badge-success' : 'badge-inactive'}`}>{pkg.is_active ? 'Active' : 'Inactive'}</span>
                  </div>
                ))}
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
