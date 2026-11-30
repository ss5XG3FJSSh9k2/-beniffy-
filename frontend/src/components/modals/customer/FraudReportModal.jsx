import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { plural } from '../../../lib/format';
import { useApp } from '../../../context/AppContext';

export default function FraudReportModal() {
  const {
    customerLedger, customerOrders, fraudDescription, fraudLinkedEntityId, fraudSubject, handleSubmitFraudReport, setFraudDescription, setFraudLinkedEntityId, setFraudLinkedEntityType, setFraudSubject, setShowFraudReportModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Report a Problem</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowFraudReportModal(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="input-group">
                <label className="input-label">Subject</label>
                <select className="text-input" value={fraudSubject} onChange={e => setFraudSubject(e.target.value)}>
                  <option value="Stockist issue">Stockist issue</option>
                  <option value="Redemption issue">Redemption issue</option>
                  <option value="Points not credited">Points not credited</option>
                  <option value="Suspicious activity">Suspicious activity</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Description (min 20 chars)</label>
                <textarea 
                  className="text-input" 
                  rows={4}
                  placeholder="Provide details of the problem..." 
                  value={fraudDescription} 
                  onChange={e => setFraudDescription(e.target.value)} 
                />
                <small style={{ fontSize: '0.65rem' }}>
                  {fraudDescription.trim().length}/20 chars min
                </small>
              </div>
              <div className="input-group">
                <label className="input-label">Linked Order or Ledger Entry (Optional)</label>
                <select className="text-input" value={fraudLinkedEntityId} onChange={e => {
                  const val = e.target.value;
                  setFraudLinkedEntityId(val);
                  if (val.startsWith('o-') || val.startsWith('ord-')) setFraudLinkedEntityType('order');
                  else if (val.startsWith('l-') || val.startsWith('pl-')) setFraudLinkedEntityType('ledger');
                  else setFraudLinkedEntityType('');
                }}>
                  <option value="">-- None --</option>
                  <optgroup label="Recent Orders">
                    {customerOrders.slice(0, 10).map(o => (
                      <option key={o.id} value={o.id}>Order #{o.id.substring(2).toUpperCase()} - ₹{o.total_price}</option>
                    ))}
                  </optgroup>
                  <optgroup label="Points Ledger Entries">
                    {customerLedger.slice(0, 10).map(l => (
                      <option key={l.id} value={l.id}>{l.type} - {l.amount} {plural(l.amount, 'pt', 'pts')} ({new Date(l.created_at).toLocaleDateString()})</option>
                    ))}
                  </optgroup>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowFraudReportModal(false)}>Cancel</button>
                <button className="btn btn-accent" onClick={handleSubmitFraudReport}>Submit Report</button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
