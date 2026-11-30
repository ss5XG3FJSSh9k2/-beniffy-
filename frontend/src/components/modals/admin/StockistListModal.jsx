import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { useApp } from '../../../context/AppContext';

export default function StockistListModal() {
  const {
    setStockistListModal, setStockistModalSearch, stockistListModal, stockistModalSearch, t
  } = useApp();
  return (
        <ModalLayer>
          <div className="modal-overlay"
               onClick={() => setStockistListModal(null)}>
            <div className="modal-content" style={{ maxWidth: 420, display: 'flex', flexDirection: 'column' }}
                 onClick={e => e.stopPropagation()}>
            <h4 style={{ margin: '0 0 0.25rem' }}>{t('Stockists for','स्टॉकिस्ट','স্টকিস্ট')} {stockistListModal.vendorName}</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '0 0 0.75rem' }}>{stockistListModal.stockists.length} {t('assigned','सौंपे गए','নিযুক্ত')}</p>
            <input type="text" className="text-input" placeholder={t('Search stockists','स्टॉकिस्ट खोजें','স্টকিস্ট খুঁজুন')}
                   value={stockistModalSearch} onChange={e => setStockistModalSearch(e.target.value)}
                   style={{ marginBottom: '0.75rem' }} />
            <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {stockistListModal.stockists
                .filter(s => (s.shop_name || s.name || '').toLowerCase().includes(stockistModalSearch.toLowerCase()))
                .map(s => (
                  <div key={s.id} style={{ padding: '0.4rem 0.5rem', background: 'var(--surface-overlay)', borderRadius: 6, fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{s.shop_name || s.name}</span>
                    {s.is_main && (
                      <span className="badge badge-primary" style={{ fontSize: '0.65rem', padding: '0.1rem 0.35rem', borderRadius: '4px' }}>
                        {t('main', 'मुख्य', 'প্রধান')}
                      </span>
                    )}
                  </div>
                ))}
            </div>
            <button className="btn btn-secondary" style={{ marginTop: '0.75rem' }} onClick={() => setStockistListModal(null)}>{t('Close','बंद करें','বন্ধ করুন')}</button>
          </div>
        </div>
        </ModalLayer>
  );
}
