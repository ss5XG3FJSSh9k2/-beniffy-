import React, { useState, useEffect } from 'react';
import { API_BASE } from '../lib/api';
import { useApp } from '../context/AppContext';

export const AlternativeShops = ({ productName, regionId, excludeStockistId, onStartNewOrder }) => {
  const { t } = useApp() || {};
  const [alts, setAlts] = useState([]);
  useEffect(() => {
    fetch(`${API_BASE}/products/search-alternatives?name=${encodeURIComponent(productName)}&regionId=${regionId}&excludeStockistId=${excludeStockistId}`)
      .then(res => res.json())
      .then(data => setAlts(data))
      .catch(err => console.error(err));
  }, [productName, regionId, excludeStockistId]);

  if (alts.length === 0) return null;

  return (
    <div style={{ marginTop: '0.4rem', fontSize: '0.65rem', background: 'var(--warning-glow)', border: '1px dashed var(--warning)', borderRadius: '6px', padding: '0.35rem', width: '100%' }}>
      <span style={{ color: 'var(--warning-text)', fontWeight: 'bold' }}>{t ? t('Also available at:', 'यहाँ भी उपलब्ध:', 'এখানেও পাওয়া যাচ্ছে:') : 'Also available at:'}</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.2rem' }}>
        {alts.map(alt => (
          <div key={alt.shopId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>{alt.shopName} (₹{alt.price})</span>
            <button 
              className="badge badge-warning" 
              style={{ border: 'none', cursor: 'pointer', fontSize: '0.55rem', padding: '0.1rem 0.3rem' }}
              onClick={() => onStartNewOrder && onStartNewOrder(alt.shopId, productName)}
            >
              {t ? t('Order Here', 'यहाँ ऑर्डर करें', 'এখানে অর্ডার করুন') : 'Order Here'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
