import React from 'react';
import { getServiceTypeLabel } from '../../lib/services';
import { plural } from '../../lib/format';
import { useApp } from '../../context/AppContext';

export default function PartnerPackages() {
  const {
    handleTogglePackageActive, lang, openAddPackageModal, openEditPackageModal, partnerAppTab, partnerPackagesList, t
  } = useApp();
  return (
    <>
              {partnerAppTab === 'packages' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{t('My Packages', 'मेरे पैकेज', 'আমার প্যাকেজ')}</h4>
                    <button className="btn btn-primary" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }} onClick={openAddPackageModal}>
                      + {t('Add Package', 'पैकेज जोड़ें', 'প্যাকেজ যোগ করুন')}
                    </button>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
<table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '0.4rem' }}>{t('Name', 'नाम', 'নাম')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Type', 'प्रकार', 'ধরন')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Duration', 'अवधि', 'সময়কাল')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Value', 'मूल्य', 'মূল্য')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Points', 'अंक', 'পয়েন্ট')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Status', 'स्थिति', 'স্ট্যাটাস')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Actions', 'कार्रवाई', 'ব্যবস্থা')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partnerPackagesList.map(pkg => (
                        <tr key={pkg.id} style={{ borderBottom: '1px dashed var(--border-color)' }}>
                          <td style={{ padding: '0.4rem', fontWeight: 'bold' }}>{pkg.name}</td>
                          <td style={{ padding: '0.4rem' }}><span className="badge badge-secondary">{getServiceTypeLabel(pkg.service_type, lang)}</span></td>
                          <td style={{ padding: '0.4rem' }}>{pkg.duration_days ? `${pkg.duration_days} ${t('days','दिन','দিন')}` : t('One-time','एक बार','একবার')}</td>
                          <td style={{ padding: '0.4rem' }}>₹{pkg.face_value_rupees}</td>
                          <td style={{ padding: '0.4rem' }}>{pkg.point_cost} {plural(pkg.point_cost, 'pt', 'pts')}</td>
                          <td style={{ padding: '0.4rem' }}>
                            <span className={`badge ${pkg.is_active ? 'badge-success' : 'badge-danger'}`}>
                              {pkg.is_active ? t('Live', 'लाइव', 'লাইভ') : t('Inactive', 'निष्क्रिय', 'নিষ্ক্রিয়')}
                            </span>
                          </td>
                          <td style={{ padding: '0.4rem' }}>
                            <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                              <button className="btn btn-secondary" style={{ padding: '0.15rem 0.35rem', fontSize: '0.65rem' }} onClick={() => openEditPackageModal(pkg)}>
                                {t('Edit', 'संपादित करें', 'সম্পাদনা')}
                              </button>
                              <button className="btn btn-secondary" style={{ padding: '0.15rem 0.35rem', fontSize: '0.65rem' }} onClick={() => handleTogglePackageActive(pkg)}>
                                {pkg.is_active ? t('Deactivate', 'निष्क्रिय करें', 'নিষ্ক্রিয় করুন') : t('Reactivate', 'पुनः सक्रिय करें', 'পুনরায় সক্রিয় করুন')}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {partnerPackagesList.length === 0 && (
                        <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                          <p style={{ margin: '0 0 0.75rem 0' }}>
                            {t("You haven't added any packages yet. Customers can only redeem what you list here.", "आपने अभी तक कोई पैकेज नहीं जोड़ा है। ग्राहक केवल वही रिडीम कर सकते हैं जो आप सूचीबद्ध करते हैं।", "আপনি এখনো কোনো প্যাকেজ যোগ করেননি। গ্রাহকরা কেবল আপনার তালিকাবদ্ধ অফারই রিডিম করতে পারবে।")}
                          </p>
                          <button className="btn btn-primary" style={{ fontSize: '0.75rem' }} onClick={openAddPackageModal}>
                            + {t('Add Package', 'पैकेज जोड़ें', 'প্যাকেজ যোগ করুন')}
                          </button>
                        </td></tr>
                      )}
                    </tbody>
                  </table>
</div>
                </div>
              )}

              {/* TAB 4: REGIONS */}
    </>
  );
}
