import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { plural } from '../../../lib/format';
import { useApp } from '../../../context/AppContext';

export default function CustomerDetailModal() {
  const {
    closeCustomerModals, ledgerAmountColor, selectedCustomerDetail, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '600px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Customer Detail: {selectedCustomerDetail.name}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={closeCustomerModals}><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem', fontSize: '0.85rem' }}>
              <div><strong>Phone:</strong> {selectedCustomerDetail.phone}</div>
              <div><strong>Email:</strong> {selectedCustomerDetail.email || 'N/A'}</div>
              <div><strong>{t('Region','क्षेत्र','অঞ্চল')}:</strong> {selectedCustomerDetail.region_id}</div>
              <div><strong>Status:</strong> {selectedCustomerDetail.is_active !== false ? 'Active' : 'Deactivated'}</div>
              <div><strong>Points Balance:</strong> {selectedCustomerDetail.points_balance || 0} {plural(selectedCustomerDetail.points_balance || 0, 'pt', 'pts')}</div>
              <div><strong>Joined:</strong> {new Date(selectedCustomerDetail.created_at).toLocaleDateString()}</div>
            </div>

            <h4 style={{ fontSize: '0.95rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.3rem', marginBottom: '0.5rem' }}>Order History ({selectedCustomerDetail.orders?.length || 0})</h4>
            <div style={{ maxHeight: '150px', overflowY: 'auto', marginBottom: '1rem' }}>
              {selectedCustomerDetail.orders?.map(o => (
                <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', padding: '0.3rem 0', borderBottom: '1px dashed var(--border-color)' }}>
                  <span>Order #{o.id.substring(2).toUpperCase()} ({o.stockist_name})</span>
                  <span>₹{o.total_price} - <strong style={{ color: 'var(--accent)' }}>{o.status}</strong></span>
                </div>
              ))}
              {(!selectedCustomerDetail.orders || selectedCustomerDetail.orders.length === 0) && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No orders placed.</p>}
            </div>

            <h4 style={{ fontSize: '0.95rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.3rem', marginBottom: '0.5rem' }}>Points Ledger ({selectedCustomerDetail.ledger?.length || 0})</h4>
            <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
              {selectedCustomerDetail.ledger?.map(l => (
                <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', padding: '0.3rem 0', borderBottom: '1px dashed var(--border-color)' }}>
                  <span>{l.description} ({new Date(l.created_at).toLocaleDateString()})</span>
                  <span style={{ color: ledgerAmountColor(l), fontWeight: 'bold' }}>{l.amount > 0 ? '+' : ''}{l.amount}</span>
                </div>
              ))}
              {(!selectedCustomerDetail.ledger || selectedCustomerDetail.ledger.length === 0) && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No points entries.</p>}
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
