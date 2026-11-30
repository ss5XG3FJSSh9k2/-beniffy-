import React from 'react';
import { API_BASE } from '../../lib/api';
import { AlternativeShops } from '../../components/AlternativeShops';
import { ArrowLeft, Plus, Search } from 'lucide-react';
import { ProductImage } from '../../components/ProductImage';
import { plural } from '../../lib/format';
import { useApp } from '../../context/AppContext';

export default function CustomerStore() {
  const {
    addToCart, currentCart, currentUser, customerAppTab, customerProducts, customerSearch, customerStockists, formatPoints, handleStartNewOrder, previousStockistId, selectedStockist, setCustomerSearch, setPreviousStockistId, setSelectedStockist, setShopSearchQuery, shopSearchQuery, t, triggerInfoModal
  } = useApp();
  return (
    <>
                  {customerAppTab === 'store' && (
                    <>
                      {/* Shop Selection discovery cards */}
                      {!selectedStockist ? (
                        <div>
                          {(() => {
                            const prevStockistObj = previousStockistId ? customerStockists.find(s => s.id === previousStockistId) : null;
                            return (
                              <>
                                {prevStockistObj && (
                                  <button 
                                    className="btn btn-secondary" 
                                    style={{ marginBottom: '0.75rem', width: '100%', padding: '0.5rem 0.75rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', borderColor: 'var(--accent)', background: 'var(--primary-glow)' }}
                                    onClick={() => {
                                      setSelectedStockist(prevStockistObj);
                                      setPreviousStockistId(null);
                                    }}
                                  >
                                    <ArrowLeft size={14} /> {t('Continue shopping at', 'यहाँ खरीदारी जारी रखें:', 'এখানে কেনাকাটা চালিয়ে যান:')} {prevStockistObj.name}
                                  </button>
                                )}
                                <h3 style={{ fontSize: '0.95rem', marginBottom: '0.75rem' }}>{t('Select Local Grocery Store', 'स्थानीय किराना दुकान चुनें', 'স্থানীয় মুদি দোকান বেছে নিন')}</h3>
                              </>
                            );
                          })()}

                          {/* Shop search box */}
                          <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
                            <input 
                              type="text" 
                              className="text-input" 
                              style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem 0.4rem 2rem', width: '100%' }}
                              placeholder={t('Search shops by name...', 'नाम से दुकानें खोजें...', 'নাম দিয়ে দোকান খুঁজুন...')}
                              value={shopSearchQuery}
                              onChange={e => setShopSearchQuery(e.target.value)}
                            />
                            <Search size={14} style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {customerStockists
                              .filter(s => s.name.toLowerCase().includes(shopSearchQuery.toLowerCase()))
                              .map(s => {
                                const isOpen = s.is_shop_open !== undefined ? s.is_shop_open : true;

                                const productCountLabel = (s.product_count !== undefined && s.product_count === 0)
                                  ? t('No items listed yet', 'अभी कोई उत्पाद सूचीबद्ध नहीं', 'এখনও কোনো পণ্য তালিকাভুক্ত নয়')
                                  : `${s.product_count || 0} ${t(plural(s.product_count || 0, 'item', 'items'), 'सामान', 'টি পণ্য')}`;

                                return (
                                  <div key={s.id} className="glass-card" style={{ padding: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ flex: 1, paddingRight: '0.5rem' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <h4 style={{ fontSize: '0.85rem', color: 'var(--text-main)', margin: 0 }}>{s.name}</h4>
                                        <span className={`badge ${isOpen ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.55rem', padding: '0.05rem 0.3rem' }}>
                                          {isOpen ? t('Open', 'खुला', 'খোলা') : t('Closed', 'बंद', 'বন্ধ')}
                                        </span>
                                      </div>

                                      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                        {s.rating ? (
                                          <span style={{ fontSize: '0.65rem', color: 'var(--accent)', fontWeight: 'bold' }}>
                                            ⭐ {s.rating} ({s.ratings_count || 0})
                                          </span>
                                        ) : null}
                                        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                          {productCountLabel}
                                        </span>
                                        {s.delivery_radius_km && (
                                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                            • {s.delivery_radius_km} {t('km radius', 'किमी दायरा', 'কিমি এলাকা')}
                                          </span>
                                        )}
                                        {s.min_order_amount && (
                                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                            • {t('Min', 'न्यूनतम', 'সর্বনিম্ন')} ₹{s.min_order_amount}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <button 
                                      className="btn btn-accent" 
                                      style={{ 
                                        padding: '0.35rem 0.75rem', 
                                        fontSize: '0.75rem', 
                                        whiteSpace: 'nowrap',
                                        opacity: isOpen ? 1 : 0.5,
                                        cursor: isOpen ? 'pointer' : 'not-allowed'
                                      }} 
                                      disabled={!isOpen}
                                      onClick={async () => {
                                        if (!isOpen) {
                                          triggerInfoModal(
                                            t('Shop Closed', 'दुकान बंद है', 'দোকান বন্ধ'),
                                            t(`This shop is closed. It reopens at ${s.opening_time || '09:00'}`, `यह दुकान बंद है। यह ${s.opening_time || '09:00'} पर पुनः खुलती है`, `এই দোকানটি বন্ধ। এটি পুনরায় খোলে ${s.opening_time || '09:00'}-এ`)
                                          );
                                          return;
                                        }
                                        try {
                                          const pRes = await fetch(`${API_BASE}/products?regionId=${currentUser.region_id}&stockistId=${s.id}&customer=true`);
                                          const prods = await pRes.json().catch(() => ({}));
                                          if (Array.isArray(prods) && prods.length === 0) {
                                            triggerInfoModal(
                                              t('No Items', 'कोई सामान नहीं', 'কোনো জিনিসপত্র নেই'),
                                              t('This shop has no items available.', 'इस दुकान में कोई सामान उपलब्ध नहीं है।', 'এই দোকানে কোনো জিনিসপত্র উপলব্ধ নেই।')
                                            );
                                            return;
                                          }
                                        } catch (e) {}
                                        setSelectedStockist(s); 
                                        setPreviousStockistId(null); 
                                      }}
                                    >
                                      {isOpen 
                                        ? t('Shop', 'खरीदारी करें', 'বাজার করুন') 
                                        : `${t('Closed', 'बंद', 'বন্ধ')} • ${s.opening_time || '09:00'}`}
                                    </button>
                                  </div>
                                );
                              })}
                            {customerStockists.length === 0 && (
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center', padding: '1rem' }}>
                                {t("No shops are open in your area yet. We're onboarding local stores. Please check back soon.",
                                   "आपके क्षेत्र में अभी कोई दुकान खुली नहीं है। हम स्थानीय दुकानों को जोड़ रहे हैं। कृपया जल्द ही वापस जांचें।",
                                   "আপনার এলাকায় এখনও কোনো দোকান খোলা নেই। আমরা স্থানীয় দোকান অন্তর্ভুক্ত করছি। অনুগ্রহ করে শীঘ্রই আবার দেখুন।")}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <button 
                              className="btn btn-secondary" 
                              style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }} 
                              onClick={() => {
                                if (selectedStockist) {
                                  setPreviousStockistId(selectedStockist.id);
                                }
                                setSelectedStockist(null);
                              }}
                            >
                              ← {t('Other Shops', 'अन्य दुकानें', 'অন্যান্য দোকান')}
                            </button>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-main)', fontWeight: 'bold' }}>{selectedStockist.name}</span>
                          </div>

                          {/* Search bar for customer app catalog */}
                          <div style={{ position: 'relative', margin: '0.5rem 0' }}>
                            <input 
                              type="text" 
                              className="text-input" 
                              style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem 0.4rem 2rem', width: '100%' }}
                              placeholder={t('Search products...', 'उत्पाद खोजें...', 'পণ্য খুঁজুন...')}
                              value={customerSearch}
                              onChange={e => setCustomerSearch(e.target.value)}
                            />
                            <Search size={14} style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                          </div>

                          {/* Catalog List */}
                          <h3 style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>{t('Popular Staples', 'लोकप्रिय स्टेपल्स', 'রোজকার বাজার')}</h3>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingBottom: currentCart.length > 0 ? '80px' : '0' }}>
                            {customerProducts.filter(p => p.name.toLowerCase().includes(customerSearch.toLowerCase())).map(p => {
                              const isOutOfStock = p.stock_qty <= 0;
                              return (
                                <div key={p.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', padding: '0.6rem', gap: '0.5rem' }}>
                                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', width: '100%' }}>
                                    <ProductImage
                                      src={p.image_url}
                                      alt={p.name}
                                      style={{ width: '56px', height: '56px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
                                      t={t}
                                    />
                                    <div style={{ flex: 1 }}>
                                      <h4 style={{ fontSize: '0.75rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                          {p.name}
                                        </h4>
                                      {p.description && p.description.trim() && p.description.trim().toLowerCase() !== p.name.trim().toLowerCase() && (
                                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{p.description}</div>
                                      )}
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                                        <span style={{ fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-main)' }}>₹{p.price}</span>
                                        {typeof p.estimated_points === 'number' ? (
                                          <span className="badge badge-success" style={{ fontSize: '0.55rem', padding: '0.1rem 0.25rem' }}>
                                            {t(`Earn ${formatPoints(p.estimated_points)}`, `कमाएं ${formatPoints(p.estimated_points)}`, `অর্জন করুন ${formatPoints(p.estimated_points)}`)}
                                          </span>
                                        ) : (
                                          <span className="badge badge-success" style={{ fontSize: '0.55rem', padding: '0.1rem 0.25rem' }}>
                                            {t('Earn points', 'अंक अर्जित करें', 'পয়েন্ট অর্জন করুন')}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <button 
                                      className="btn btn-accent" 
                                      style={{ padding: '0.3rem 0.5rem', fontSize: '0.7rem', height: '28px', background: isOutOfStock ? 'var(--surface-overlay)' : '', color: isOutOfStock ? 'var(--text-muted)' : '', border: isOutOfStock ? '1px solid var(--border-color)' : '' }}
                                      disabled={isOutOfStock}
                                      onClick={() => addToCart(p)}
                                    >
                                      {isOutOfStock ? t('Out of Stock', 'स्टॉक में नहीं है', 'স্টকে নেই') : <><Plus size={12} /> {t('Add', 'जोड़ें', 'যুক্ত করুন')}</>}
                                    </button>
                                  </div>
                                  {isOutOfStock && (
                                    <AlternativeShops productName={p.name} regionId={currentUser.region_id} excludeStockistId={selectedStockist.id} onStartNewOrder={handleStartNewOrder} />
                                  )}
                                </div>
                              );
                            })}
                            {customerProducts.filter(p => p.name.toLowerCase().includes(customerSearch.toLowerCase())).length === 0 && (
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center', padding: '1rem' }}>{t('No products found', 'कोई उत्पाद नहीं मिला', 'কোনো পণ্য পাওয়া যায়নি')}</p>
                            )}
                          </div>
                        </>
                      )}

                    </>
                  )}

    </>
  );
}
