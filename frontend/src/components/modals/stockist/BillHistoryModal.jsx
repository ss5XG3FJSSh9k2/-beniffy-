import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { resolveImageUrl } from '../../../lib/images';
import { useApp } from '../../../context/AppContext';

export default function BillHistoryModal() {
  const {
    billHistoryData, billHistoryProduct, formatBillDate, formatBillPrice, setShowBillHistoryModal, setViewingBillModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '550px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{t('Bill Photo History:', 'बिल फोटो इतिहास:', 'বিল ছবির ইতিহাস:')} {billHistoryProduct?.name}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowBillHistoryModal(false)}><X size={14} /></button>
            </div>
            <div className="table-scroll">
<table className="admin-table">
              <thead>
                <tr>
                  <th>{t('Date', 'तारीख', 'তারিখ')}</th>
                  <th>{t('Selling Price', 'विक्रय मूल्य', 'বিক্রয় মূল্য')}</th>
                  <th>{t('Cost Price', 'लागत मूल्य', 'ক্রয় মূল্য')}</th>
                  <th>{t('Status', 'स्थिति', 'অবস্থা')}</th>
                  <th>{t('Preview', 'पूर्वावलोकन', 'প্রিভিউ')}</th>
                </tr>
              </thead>
              <tbody>
                {billHistoryData.map(b => (
                  <tr key={b.id}>
                    <td style={{ fontSize: '0.75rem' }}>{formatBillDate(b.uploaded_at || b.created_at)}</td>
                    <td>{formatBillPrice(b.selling_price_at_upload ?? b.declared_price)}</td>
                    <td>{formatBillPrice(b.cost_price_at_upload ?? b.declared_cost_price)}</td>
                    <td>
                      <span className={`badge ${b.bill_status === 'REJECTED' ? 'badge-danger' : b.bill_status === 'VERIFIED' ? 'badge-success' : 'badge-warning'}`}>
                        {b.bill_status || 'PENDING'}
                      </span>
                    </td>
                    <td>
                      {(b.public_url || b.r2_key) && (
                        <img 
                          src={resolveImageUrl(b.public_url || (b.r2_key ? `/api/bills/${b.r2_key}` : null))} 
                          alt={t('Bill', 'बिल', 'বিল')} 
                          style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', cursor: 'pointer' }}
                          onClick={() => setViewingBillModal(b)}
                        />
                      )}
                    </td>
                  </tr>
                ))}
                {billHistoryData.length === 0 && (
                  <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{t('No bill history found.', 'कोई बिल इतिहास नहीं मिला।', 'কোনো বিলের ইতিহাস পাওয়া যায়নি।')}</td></tr>
                )}
              </tbody>
            </table>
</div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
