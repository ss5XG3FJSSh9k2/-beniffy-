import React from 'react';
import { AlertTriangle, Edit, Package, Search, Trash2, X } from 'lucide-react';
import { NumberStepper } from '../../components/NumberStepper';
import { useApp } from '../../context/AppContext';

export default function StockistInventory() {
  const {
    handleDeleteProduct, handlePurchaseStock, handleStartEditProduct, highlightedProductId, lowStockThreshold, restockQuantities, selectedRestockVendorId, setLowStockThreshold, setRestockQuantities, setSelectedRestockVendorId, setShowAddProductModal, setStockistProductSearch, stockistActiveTab, stockistApprovedVendors, stockistProductSearch, stockistProducts, t
  } = useApp();
  return (
    <>
                  {stockistActiveTab === 'inventory' && (
                    <>
                      {/* Inventory Restock Panel */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem' }}>
                        <h3 style={{ fontSize: '0.9rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Package size={14} style={{ color: 'var(--primary)' }} /> {t("Inventory SKU list", "इन्वेंट्री SKU सूची", "ইনভেন্টরি SKU তালিকা")}
                        </h3>
                        <button 
                          className="btn btn-accent" 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.65rem', height: '28px', minHeight: '28px' }} 
                          onClick={() => setShowAddProductModal(true)}
                        >
                          {t("+ Add SKU", "+ SKU जोड़ें", "+ SKU যোগ করুন")}
                        </button>
                      </div>

                      {/* Stockist Inventory Search Bar (#5) */}
                      <div style={{ position: 'relative' }}>
                        <input 
                          type="text" 
                          placeholder={t("Search stock inventory...", "स्टॉक इन्वेंट्री खोजें...", "ইনভেন্টরি খুঁজুন...")}
                          className="text-input" 
                          style={{ width: '100%', paddingLeft: '2.25rem', height: '36px', minHeight: '36px', fontSize: '0.75rem' }}
                          value={stockistProductSearch}
                          onChange={e => setStockistProductSearch(e.target.value)}
                        />
                        <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '11px', color: 'var(--text-muted)' }} />
                        {stockistProductSearch && (
                          <button 
                            onClick={() => setStockistProductSearch('')}
                            style={{ position: 'absolute', right: '0.75rem', top: '10px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', background: 'var(--surface-overlay)', padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t("Low Stock Threshold:", "कम स्टॉक सीमा:", "কম স্টক থ্রেশহোল্ড:")}</span>
                              <NumberStepper value={lowStockThreshold} onChange={v => setLowStockThreshold(parseInt(v, 10))} min={0} step={1} decimals={0} size="sm" />
                      </div>
                      
                      <div className="input-group" style={{ margin: 0 }}>
                        <label className="input-label" style={{ fontSize: '0.65rem' }}>{t('Select Wholesaler', 'थोक विक्रेता चुनें', 'পাইকারি বিক্রেতা নির্বাচন করুন')}</label>
                        <select className="text-input" 
                          value={selectedRestockVendorId} 
                          onChange={e => setSelectedRestockVendorId(e.target.value)}
                          style={{ fontSize: '0.7rem', }}
                        >
                          {stockistApprovedVendors.map(v => (
                            <option key={v.id} value={v.id}>{v.name}</option>
                          ))}
                          {stockistApprovedVendors.length === 0 && (
                            <option value="">{t("No Approved Wholesalers", "कोई स्वीकृत थोक विक्रेता नहीं", "কোনো অনুমোদিত পাইকারি বিক্রেতা নেই")}</option>
                          )}
                        </select>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                        {stockistProducts
                          .filter(p => p.name.toLowerCase().includes(stockistProductSearch.toLowerCase()))
                          .map(p => {
                            const isLowStock = p.stock_qty < parseInt(lowStockThreshold || '15', 10);
                            return (
                              <div key={p.id} ref={el => { if (el && p.id === highlightedProductId) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', background: p.id === highlightedProductId ? 'rgba(76, 175, 80, 0.2)' : 'var(--bg-surface)', padding: '0.5rem 0.75rem', borderRadius: '6px', border: isLowStock ? '1px dashed var(--warning)' : '1px solid var(--border-color)', fontSize: '0.75rem', position: 'relative', transition: 'background-color 1s' }}>
                                <div style={{ flex: 1 }}>
                                  <div style={{ fontWeight: '600', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                    {p.name}
                                    {p.bill_status === 'PENDING' && (
                                      <span style={{ fontSize: '0.65rem', background: 'var(--warning)', color: 'var(--bg-main)', padding: '2px 6px', borderRadius: 10 }}>
                                        {t('Awaiting bill check', 'बिल की जांच की प्रतीक्षा', 'বিলের চেকের অপেক্ষায়')}
                                      </span>
                                    )}
                                    {p.bill_status === 'VERIFIED' && (
                                      <span style={{ fontSize: '0.65rem', background: 'var(--accent)', color: 'var(--on-primary)', padding: '2px 6px', borderRadius: 10 }}>
                                        {t('Verified', 'सत्यापित', 'যাচাইকৃত')}
                                      </span>
                                    )}
                                    {p.bill_status === 'REJECTED' && (
                                      <span style={{ fontSize: '0.65rem', background: 'var(--danger-bg)', color: 'var(--danger-text)', padding: '2px 6px', borderRadius: 10 }} title={p.rejection_reason}>
                                        {t('Rejected', 'अस्वीकृत', 'প্রত্যাখ্যাত')}{p.rejection_reason ? `: ${p.rejection_reason}` : ''}
                                      </span>
                                    )}
                                    {p.is_sellable === false && (
                                      <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger)', padding: '0.2rem 0.5rem', borderRadius: '4px', marginTop: '0.25rem', color: 'var(--danger-text)', fontSize: '0.65rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                          <AlertTriangle size={12} />
                                          <strong>{t("Not selling. Bill rejected", "बिक्री बंद. बिल अस्वीकृत", "বিক্রি বন্ধ. বিল প্রত্যাখ্যাত")}</strong>
                                        </div>
                                        {p.rejection_reason && <div>{t("Reason:", "कारण:", "কারণ:")} {p.rejection_reason}</div>}
                                        <button className="btn btn-secondary" style={{ fontSize: '0.6rem', padding: '0.15rem 0.4rem', alignSelf: 'flex-start', marginTop: '0.15rem', color: 'var(--text-main)', borderColor: 'var(--danger)' }} onClick={() => handleStartEditProduct(p)}>
                                          {t("Re-upload Bill", "बिल फिर से अपलोड करें", "বিল পুনরায় আপলোড করুন")}
                                        </button>
                                      </div>
                                    )}
                                    <Edit 
                                      size={12} 
                                      style={{ color: 'var(--text-muted)', cursor: 'pointer', verticalAlign: 'middle' }} 
                                      onClick={() => handleStartEditProduct(p)}
                                    />
                                    <button
                                      className="btn btn-danger"
                                      style={{ padding: '0.15rem 0.4rem', fontSize: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                                      onClick={() => handleDeleteProduct(p)}
                                    >
                                      <Trash2 size={12} /> {t('Delete', 'हटाएं', 'মুছে ফেলুন')}
                                    </button>
                                  </div>
                                  <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                                    <span>{t("Stock qty:", "स्टॉक मात्रा:", "স্টক পরিমাণ:")}</span>
                                    <strong style={{ color: p.stock_qty > 0 ? 'var(--accent)' : 'var(--danger)' }}>{p.stock_qty}</strong>
                                    {isLowStock && (
                                      <span style={{ color: 'var(--warning-text)', display: 'inline-flex', alignItems: 'center', gap: '0.15rem', fontWeight: 'bold' }}>
                                        <AlertTriangle size={10} /> {t("Low Stock", "कम स्टॉक", "কম স্টক")}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                          <NumberStepper value={restockQuantities[p.id] || 20} onChange={v => setRestockQuantities(prev => ({ ...prev, [p.id]: parseInt(v, 10) }))} min={1} step={1} decimals={0} size="sm" />
                                  <button 
                                    className="btn btn-accent" 
                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', minHeight: '28px', height: '28px' }}
                                    onClick={() => handlePurchaseStock(p.id, restockQuantities[p.id] || 20, selectedRestockVendorId)}
                                  >
                                    {t('Buy', 'खरीदें', 'কিনুন')}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        {stockistProducts.filter(p => p.name.toLowerCase().includes(stockistProductSearch.toLowerCase())).length === 0 && (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center', padding: '1rem' }}>{t("No matching inventory products.", "कोई मिलान वाले इन्वेंट्री उत्पाद नहीं।", "কোনো মিলতি ইনভেন্টরি পণ্য নেই।")}</p>
                        )}
                      </div>
                    </>
                  )}

    </>
  );
}
