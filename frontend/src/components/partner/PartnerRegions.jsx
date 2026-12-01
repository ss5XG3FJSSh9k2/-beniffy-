import React from 'react';
import { getServiceTypeLabel } from '../../lib/services';
import { useApp } from '../../context/AppContext';

export default function PartnerRegions() {
  const {
    groupedPartnerRegions, handleDeactivateRegion, handleDeleteRegion, handleReactivateRegion, lang, partnerAppTab, partnerData, regionCardOpenState, setNewRegionServiceTypes, setShowAddRegionModal, t, toggleRegionCard
  } = useApp();
  return (
    <>
              {partnerAppTab === 'regions' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{t('Service Regions', 'सेवा क्षेत्र', 'সেবা এলাকা')}</h4>
                    <button className="btn btn-primary" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }} onClick={() => { setNewRegionServiceTypes(partnerData?.service_types || []); setShowAddRegionModal(true); }}>
                      + {t('Add Region', 'क्षेत्र जोड़ें', 'এলাকা যোগ করুন')}
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {groupedPartnerRegions.map(group => {
                      const total = group.services.length;
                      const live = group.services.filter(s => s.is_active).length;
                      const isAutoOpen = groupedPartnerRegions.length <= 3;
                      const isOpen = regionCardOpenState[group.region_id] !== undefined ? regionCardOpenState[group.region_id] : isAutoOpen;
                      
                      return (
                        <div key={group.region_id} style={{ background: 'var(--bg-surface-elevated)', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
                          <div 
                            onClick={() => toggleRegionCard(group.region_id)}
                            style={{ padding: '0.75rem 1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: isOpen ? '1px solid var(--border-color)' : 'none' }}
                          >
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{group.region_name}</div>
                                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{group.region_code}</div>
                              </div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                                {t(`${live} of ${total} live`, `${total} में से ${live} चालू`, `${total} টির মধ্যে ${live} টি লাইভ`)}
                              </div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                                {group.services.map(s => (
                                  <span key={s.id} className={`badge ${s.is_active ? 'badge-success' : ''}`} style={s.is_active ? {} : { background: 'var(--surface-overlay)', color: 'var(--text-muted)' }}>
                                    {getServiceTypeLabel(s.service_type, lang)}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', paddingLeft: '0.5rem' }}>
                              {isOpen ? '▼' : '▶'}
                            </div>
                          </div>
                          
                          {isOpen && (
                            <div style={{ padding: '0 1rem' }}>
                              {group.services.map((r, i) => (
                                <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: i < group.services.length - 1 ? '1px dashed var(--border-color)' : 'none' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <span className="badge badge-secondary" style={{ fontSize: '0.7rem', background: 'var(--surface-overlay)', color: 'var(--text-muted)' }}>{getServiceTypeLabel(r.service_type, lang)}</span>
                                    <span className={`badge ${r.is_active ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.65rem' }}>
                                      {r.is_active ? t('Live', 'लाइव', 'লাইভ') : t('Inactive', 'निष्क्रिय', 'নিষ্ক্রিয়')}
                                    </span>
                                  </div>
                                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                                    {r.is_active ? (
                                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={(e) => { e.stopPropagation(); handleDeactivateRegion(r, false); }}>
                                        {t('Deactivate', 'निष्क्रिय करें', 'নিষ্ক্রিয় করুন')}
                                      </button>
                                    ) : (
                                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={(e) => { e.stopPropagation(); handleReactivateRegion(r); }}>
                                        {t('Reactivate', 'पुनः सक्रिय करें', 'পুনরায় সক্রিয় করুন')}
                                      </button>
                                    )}
                                    <button className="btn btn-danger" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={(e) => { e.stopPropagation(); handleDeleteRegion(r); }}>
                                      {t('Delete', 'हटाएं', 'মুছুন')}
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {groupedPartnerRegions.length === 0 && (
                      <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 1rem', border: '1px dashed var(--border-color)', borderRadius: '8px' }}>
                        {t("No service regions added yet. Add regions to allow local subscribers to see your packages.", "अभी तक कोई सेवा क्षेत्र नहीं जोड़ा गया है। स्थानीय ग्राहकों को आपके पैकेज देखने की अनुमति देने के लिए क्षेत्र जोड़ें।", "কোনো সেবা এলাকা যোগ করা হয়নি। গ্রাহকদের আপনার প্যাকেজ দেখাতে এলাকা যোগ করুন।")}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 5: FEEDBACK */}
    </>
  );
}
