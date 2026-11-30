import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function StockistDetailModal() {
  const {
    adminRegionsList, formatAadhaar, handleHideUnmaskedId, handleShowUnmaskedId, handleViewDocument, maskAadhaar, regions, renderKycStatusBadge, revealedIds, selectedStockistDetail, setRevealedIds, setShowStockistDetailModal, t, vendors
  } = useApp();
        const phone = selectedStockistDetail.user_phone
          || selectedStockistDetail.user?.phone
          || selectedStockistDetail.phone
          || selectedStockistDetail.stockist?.phone
          || '-';
        const ownerName = selectedStockistDetail.user_name
          || selectedStockistDetail.user?.name
          || '';
        const rate = selectedStockistDetail.stockist?.commission_rate
          ?? selectedStockistDetail.commission_rate
          ?? null;
        const regId = selectedStockistDetail.region_id || selectedStockistDetail.stockist?.region_id;
        const regName = (regions.find(r => r.id === regId) || adminRegionsList.find(r => r.id === regId) || {}).name || regId || '-';
        const vendorId = selectedStockistDetail.vendor_id || selectedStockistDetail.stockist?.vendor_id;
        const vendorName = vendors.find(v => v.id === vendorId)?.name || vendorId || 'N/A';
        const radius = selectedStockistDetail.delivery_radius_km ?? selectedStockistDetail.stockist?.delivery_radius_km ?? 3.0;
        const minOrder = selectedStockistDetail.min_order_value ?? selectedStockistDetail.stockist?.min_order_value ?? 0;
        const productCount = selectedStockistDetail.product_count ?? selectedStockistDetail.inventory?.length ?? selectedStockistDetail.products?.length ?? 0;
        const gmv = selectedStockistDetail.gmv_30d ?? (selectedStockistDetail.orders?.filter(o => o.status === 'DELIVERED').reduce((sum, o) => sum + (parseFloat(o.total) || parseFloat(o.subtotal) || 0), 0)) ?? 0;
        const pendingOrders = selectedStockistDetail.pending_orders_count ?? (selectedStockistDetail.orders?.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.status)).length) ?? 0;
        const kycDate = selectedStockistDetail.created_at || selectedStockistDetail.stockist?.created_at || selectedStockistDetail.user?.created_at;
        const kycStatus = selectedStockistDetail.kyc_status || selectedStockistDetail.stockist?.kyc_status || 'PENDING';
        const isActive = selectedStockistDetail.is_active ?? selectedStockistDetail.stockist?.is_active ?? (kycStatus === 'APPROVED');
        const shopName = selectedStockistDetail.name || selectedStockistDetail.stockist?.name || '-';

        const userId = selectedStockistDetail.user_id
          || selectedStockistDetail.user?.id
          || selectedStockistDetail.stockist?.user_id;
        const kycRaw = selectedStockistDetail.user?.kyc_details
          || selectedStockistDetail.kyc_details
          || {};
        const kyc = typeof kycRaw === 'string'
          ? (() => { try { return JSON.parse(kycRaw); } catch { return {}; } })()
          : kycRaw;
        const idType = kyc.id_type || '-';
        const idNumber = kyc.id_number || '';
        const docUrl = kyc.document_photo_url || '';

        return (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content glass-card" style={{ maxWidth: '550px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }}>
              <PanelErrorBoundary t={t}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Stockist Details: {shopName}</h3>
                <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => { setShowStockistDetailModal(false); setRevealedIds({}); }}><X size={14} /></button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', fontSize: '0.8rem', marginBottom: '1rem' }}>
                <div><strong>Shop Name:</strong> {shopName}</div>
                <div>
                  <strong>Phone / Owner:</strong>{' '}
                  {phone !== '-' ? (
                    <a href={`tel:${phone}`} style={{ color: 'var(--primary)', textDecoration: 'underline' }}>
                      {phone}
                    </a>
                  ) : (
                    '-'
                  )}
                  {ownerName && ownerName !== shopName ? ` (${ownerName})` : ''}
                </div>
                <div><strong>Region:</strong> {regName}</div>
                <div><strong>{t('Wholesaler','थोक विक्रेता','পাইকারি বিক্রেতা')}:</strong> {vendorName}</div>
                <div><strong>Commission Rate:</strong> {rate != null ? `${rate}%` : '-'}</div>
                <div><strong>Delivery Radius:</strong> {radius} km</div>
                <div><strong>Min Order Value:</strong> ₹{minOrder}</div>
                <div><strong>Product Count:</strong> {productCount} SKUs</div>
                <div><strong>30-Day GMV:</strong> ₹{(parseFloat(gmv) || 0).toFixed(2)}</div>
                <div><strong>Pending Orders:</strong> {pendingOrders}</div>
                <div><strong>KYC Date:</strong> {kycDate ? new Date(kycDate).toLocaleDateString() : 'N/A'}</div>
                <div><strong>Status:</strong> {renderKycStatusBadge(kycStatus, isActive)}</div>
                <div><strong>{t('ID Type', 'आईडी प्रकार', 'আইডি প্রকার')}:</strong> {idType}</div>
                <div>
                  <strong>{t('ID Number', 'आईडी नंबर', 'আইডি নম্বর')}:</strong>{' '}
                  {idNumber ? (
                    <>
                      {revealedIds[userId] ? formatAadhaar(revealedIds[userId]) : maskAadhaar(idNumber)}
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.15rem 0.4rem', fontSize: '0.7rem', marginLeft: '0.4rem' }}
                        onClick={() => revealedIds[userId] ? handleHideUnmaskedId(userId) : handleShowUnmaskedId(userId)}
                      >
                        {revealedIds[userId] ? t('Hide', 'छिपाएँ', 'লুকান') : t('Show', 'दिखाएँ', 'দেখান')}
                      </button>
                    </>
                  ) : '-'}
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={!docUrl}
                    onClick={() => handleViewDocument(selectedStockistDetail.user || { id: userId, ...kyc })}
                  >
                    {docUrl ? t('View Document', 'दस्तावेज़ देखें', 'নথি দেখুন') : t('No document', 'कोई दस्तावेज़ नहीं', 'কোনো নথি নেই')}
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button className="btn btn-secondary" onClick={() => { setShowStockistDetailModal(false); setRevealedIds({}); }}>Close</button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        );
}
