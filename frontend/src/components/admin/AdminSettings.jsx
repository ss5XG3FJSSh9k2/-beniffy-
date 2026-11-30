import React from 'react';
import { Check, Phone } from 'lucide-react';
import { NumberStepper } from '../../components/NumberStepper';
import { useApp } from '../../context/AppContext';

export default function AdminSettings() {
  const {
    adminSettingsSubTab, adminStockists, adminSupportEmail, adminSupportHours, adminSupportPhone, adminSupportWhatsapp, adminTab, commissionConfigs, dbResetStatus, devToolsEnabled, fetchAdminIntegrations, globalConfigDirty, globalCutPct, globalPointsPct, globalReinvestPct, goToAdminTab, handleClearRateLimits, handleSaveGlobalConfig, handleSaveSupportSettings, integrationsList, paymentsMode, savingSupportSettings, setAdminSettingsSubTab, setAdminSupportEmail, setAdminSupportHours, setAdminSupportPhone, setAdminSupportWhatsapp, setAdminTab, setGlobalConfigDirty, setGlobalCutPct, setGlobalPointsPct, setGlobalReinvestPct, setOverrideCutPct, setOverridePointsPct, setOverrideReinvestPct, setOverrideStockistId, setOverrideToDelete, setShowRemoveOverrideConfirmModal, setShowStoreOverrideModal, setSupportSettingsDirty, supportSettingsDirty, supportSettingsError, supportSettingsSuccess, t
  } = useApp();
  return (
    <>
              {(adminTab === 'config' || adminTab === 'rates' || adminTab === 'integrations') && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                    <div>
                      <h2 style={{ fontSize: '1.4rem', margin: '0 0 0.25rem 0' }}>
                        {adminSettingsSubTab === 'integrations' || adminTab === 'integrations' ? 'Integrations' : 'Settings'}
                      </h2>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Settings &gt; {adminSettingsSubTab === 'integrations' || adminTab === 'integrations' ? 'Integrations' : 'Commission & Defaults'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        className={`btn ${adminSettingsSubTab === 'config' && adminTab !== 'integrations' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                        onClick={() => { setAdminSettingsSubTab('config'); if (adminTab === 'integrations') setAdminTab('config'); }}
                      >
                        {t('Commission & Defaults', 'कमीशन और डिफॉल्ट', 'কমিশন এবং ডিফল্ট')}
                      </button>
                      <button
                        className={`btn ${adminSettingsSubTab === 'integrations' || adminTab === 'integrations' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                        onClick={() => { setAdminSettingsSubTab('integrations'); fetchAdminIntegrations(); }}
                      >
                        {t('Integrations', 'इंटीग्रेशन', 'ইন্টিগ্রেশন')}
                      </button>
                      {devToolsEnabled && (
                        <button
                          className={`btn ${adminTab === 'devtools' ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                          onClick={() => goToAdminTab('devtools')}
                        >
                          {t('Dev Tools', 'डेव टूल्स', 'ডেভ টুলস')}
                        </button>
                      )}
                    </div>
                  </div>

                  {(adminSettingsSubTab === 'integrations' || adminTab === 'integrations') ? (
                    <div data-testid="integrations-screen">
                      <div style={{ marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.15rem', margin: '0 0 0.25rem 0' }}>
                          {t('Service Integrations', 'सर्विस इंटीग्रेशन', 'সার্ভিস ইন্টিগ্রেশন')}
                        </h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                          {t('External services status and production readiness. Secret keys are never displayed in the portal.', 'बाहरी सेवाओं की स्थिति और उत्पादन तत्परता। पोर्टल में कभी भी गुप्त कुंजियाँ प्रदर्शित नहीं की जाती हैं।', 'বাহ্যিক পরিষেবাগুলির স্থিতি এবং প্রস্তুতির বিবরণ। পোর্টালে গোপন কীগুলি কখনও প্রদর্শিত হয় না।')}
                        </p>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                        {(integrationsList.length > 0 ? integrationsList : [
                          { id: 'payments', name: 'Payments', provider: 'Razorpay', mode: paymentsMode || 'test', missing: paymentsMode === 'live' ? ['RAZORPAY_KEY_ID not set'] : [] },
                          { id: 'sms', name: 'SMS', provider: 'MSG91', mode: 'test', missing: ['MSG91_AUTH_KEY not set'] },
                          { id: 'email', name: 'Email', provider: 'SendGrid', mode: 'test', missing: ['SENDGRID_API_KEY not set'] },
                          { id: 'whatsapp', name: 'WhatsApp', provider: 'Meta Cloud API', mode: 'off', missing: ['WHATSAPP_API_KEY not set'] }
                        ]).map(item => {
                          const isLive = item.mode === 'live';
                          const isTest = item.mode === 'test';
                          const badgeClass = isLive ? 'badge-success' : (isTest ? 'badge-warning' : 'badge-secondary');

                          return (
                            <div key={item.id} className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }} data-testid={`integration-${item.id}`}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                  <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-main)' }}>
                                    {item.name}: <span style={{ textTransform: 'lowercase' }}>{item.mode}</span>
                                  </h4>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    {t('Provider', 'प्रदाता', 'প্রদানকারী')}: {item.provider}
                                  </div>
                                </div>
                                <span className={`badge ${badgeClass}`} style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', textTransform: 'uppercase' }}>
                                  {item.mode}
                                </span>
                              </div>

                              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                                <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
                                  {t('Requirements to go live', 'लाइव जाने की आवश्यकताएं', 'লাইভ যাওয়ার প্রয়োজনীয়তা')}:
                                </div>
                                {item.missing && item.missing.length > 0 ? (
                                  <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.8rem', color: 'var(--danger-text)' }}>
                                    {item.missing.map((m, idx) => (
                                      <li key={idx} style={{ marginBottom: '0.2rem' }}>{m}</li>
                                    ))}
                                  </ul>
                                ) : (
                                  <div style={{ fontSize: '0.8rem', color: 'var(--success-text)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <Check size={14} /> {t('Ready for live', 'लाइव के लिए तैयार', 'লাইভের জন্য প্রস্তুত')}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="glass-card" style={{ padding: '1.25rem', marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} data-testid="integration-db-reset">
                        <div>
                          <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-main)' }}>
                            {t('Database Reset Status', 'डेटाबेस रीसेट स्थिति', 'ডাটাবেস রিসেট স্থিতি')}
                          </h4>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                            {dbResetStatus?.status_text || 'Database reset: disabled'}
                          </div>
                        </div>
                        <span className={`badge ${dbResetStatus?.enabled ? 'badge-warning' : 'badge-secondary'}`} style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}>
                          {dbResetStatus?.enabled ? 'dev only' : 'disabled'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Commission & Points Config</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                    Configure profit-sharing reinvestment ratios, customer points percentages, and partner redemption cuts across global defaults and store overrides.
                  </p>

                  <div className="glass-card" style={{ marginBottom: '1.5rem', padding: '0.75rem 1rem', borderColor: 'rgba(234, 179, 8, 0.4)', background: 'var(--warning-glow)' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--warning-text)', margin: 0 }}>
                      Legacy per-order commission rates are no longer used for new orders. Historical orders retain their original math.
                    </p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                    {/* LEFT COLUMN: GLOBAL DEFAULTS & LIVE WORKED EXAMPLE */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', margin: 0 }}>Global Config Defaults</h4>
                        
                        <div className="input-group">
                          <label className="input-label">Stockist reinvestment % (of profit)</label>
                      <NumberStepper value={globalReinvestPct} onChange={(val) => { setGlobalReinvestPct(val); setGlobalConfigDirty(true); }} min={0} max={100} step={0.5} decimals={1} suffix="%" />
                          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>
                            Portion of profit reinvested back to the stockist. The remainder is the platform pot.
                          </p>
                        </div>

                        <div className="input-group">
                          <label className="input-label">Customer points % (of platform pot)</label>
                      <NumberStepper value={globalPointsPct} onChange={(val) => { setGlobalPointsPct(val); setGlobalConfigDirty(true); }} min={0} max={100} step={0.5} decimals={1} suffix="%" />
                          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>
                            Portion of the platform pot credited to customer as points. The remainder is company commission.
                          </p>
                        </div>

                        <div className="input-group">
                          <label className="input-label">Partner redemption cut % (of face value)</label>
                      <NumberStepper value={globalCutPct} onChange={(val) => { setGlobalCutPct(val); setGlobalConfigDirty(true); }} min={0} max={100} step={0.5} decimals={1} suffix="%" />
                          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>
                            When a customer redeems a partner reward, the platform keeps this percentage. The partner receives the rest.
                          </p>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <button className="btn btn-accent" onClick={handleSaveGlobalConfig}>
                            Save Global Defaults
                          </button>
                          {globalConfigDirty && (
                            <button className="btn btn-ghost" onClick={() => {
                              const gRow = (Array.isArray(commissionConfigs) ? commissionConfigs : []).find(c => c.scope === 'GLOBAL');
                              if (gRow) {
                                setGlobalReinvestPct(gRow.stockist_reinvest_pct);
                                setGlobalPointsPct(gRow.points_from_pot_pct);
                                setGlobalCutPct(gRow.partner_redemption_cut_pct);
                              } else {
                                setGlobalReinvestPct(40);
                                setGlobalPointsPct(12);
                                setGlobalCutPct(50);
                              }
                              setGlobalConfigDirty(false);
                            }}>
                              {t('Reset', 'रीसेट करें', 'রিসেট')}
                            </button>
                          )}
                        </div>
                        {globalConfigDirty && (
                          <p style={{ fontSize: '0.75rem', color: 'var(--warning-text)', margin: 0 }}>
                            {t('Unsaved changes', 'सहेजे नहीं गए बदलाव', 'অসংরক্ষিত পরিবর্তন')}
                          </p>
                        )}
                      </div>

                      {/* LIVE WORKED EXAMPLE PANEL */}
                      {(() => {
                        const rPct = parseFloat(globalReinvestPct) || 0;
                        const pPct = parseFloat(globalPointsPct) || 0;
                        const cPct = parseFloat(globalCutPct) || 0;

                        const sampleProfit = 20;
                        const stockistReinvest = sampleProfit * (rPct / 100);
                        const stockistPayout = 80 + stockistReinvest;
                        const platformPot = sampleProfit - stockistReinvest;
                        const customerPoints = Math.round(platformPot * (pPct / 100) * 100) / 100;
                        const companyCommission = Math.round((platformPot - customerPoints) * 100) / 100;

                        const sampleRedemption = 250;
                        const platformCut = Math.round(sampleRedemption * (cPct / 100) * 100) / 100;
                        const partnerPayout = Math.round((sampleRedemption - platformCut) * 100) / 100;

                        return (
                          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'var(--bg-surface)' }}>
                            <h4 style={{ fontSize: '0.9rem', color: 'var(--accent)', margin: 0 }}>Live Worked Example Calculation</h4>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                              <p style={{ margin: '0 0 0.4rem 0', fontWeight: 'bold', color: 'var(--text-main)' }}>For ₹100 sale with ₹80 cost (₹20 profit margin):</p>
                              <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                                <li>Stockist keeps: <strong>₹{stockistPayout}</strong> (Cost ₹80 + ₹{stockistReinvest} reinvest)</li>
                                <li>Platform pot: <strong>₹{platformPot}</strong></li>
                                <li>Customer points: <strong>₹{customerPoints}</strong> ({pPct}% of pot)</li>
                                <li>Company commission: <strong>₹{companyCommission}</strong> ({100 - pPct}% of pot)</li>
                              </ul>
                              <p style={{ margin: '0.6rem 0 0.4rem 0', fontWeight: 'bold', color: 'var(--text-main)' }}>For ₹250 partner reward redemption:</p>
                              <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                                <li>Partner receives: <strong>₹{partnerPayout}</strong> ({100 - cPct}%)</li>
                                <li>Platform keeps: <strong>₹{platformCut}</strong> ({cPct}%)</li>
                              </ul>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* RIGHT COLUMN: PER-STORE OVERRIDES VIEW */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', margin: 0 }}>Per-Store Commission Overrides</h4>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                            onClick={() => {
                              setOverrideStockistId('');
                              setOverrideReinvestPct(globalReinvestPct);
                              setOverridePointsPct(globalPointsPct);
                              setOverrideCutPct(globalCutPct);
                              setShowStoreOverrideModal(true);
                            }}
                          >
                            + Add Store Override
                          </button>
                        </div>

                        <div className="table-scroll" >
                          <table className="admin-table">
                            <thead>
                              <tr>
                                <th>Shop Name</th>
                                <th>Scope</th>
                                <th>Reinvest %</th>
                                <th>Points %</th>
                                <th>Partner Cut %</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {adminStockists.map(s => {
                                const storeCfg = commissionConfigs.find(c => c.scope === 'STORE' && c.stockist_id === s.id);
                                const isOverride = !!storeCfg;
                                const reinvest = isOverride ? storeCfg.stockist_reinvest_pct : globalReinvestPct;
                                const points = isOverride ? storeCfg.points_from_pot_pct : globalPointsPct;
                                const cut = isOverride ? storeCfg.partner_redemption_cut_pct : globalCutPct;

                                return (
                                  <tr key={s.id}>
                                    <td>
                                      <strong>{s.name}</strong>
                                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{s.id}</div>
                                    </td>
                                    <td>
                                      {isOverride ? (
                                        <span className="badge badge-success" style={{ fontSize: '0.6rem' }}>Override</span>
                                      ) : (
                                        <span className="badge badge-secondary" style={{ fontSize: '0.6rem' }}>Global</span>
                                      )}
                                    </td>
                                    <td>{reinvest}%</td>
                                    <td>{points}%</td>
                                    <td>{cut}%</td>
                                    <td>
                                      <div style={{ display: 'flex', gap: '0.3rem' }}>
                                        <button 
                                          className="btn btn-secondary" 
                                          style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }}
                                          onClick={() => {
                                            setOverrideStockistId(s.id);
                                            setOverrideReinvestPct(reinvest);
                                            setOverridePointsPct(points);
                                            setOverrideCutPct(cut);
                                            setShowStoreOverrideModal(true);
                                          }}
                                        >
                                          {isOverride ? 'Edit' : 'Override'}
                                        </button>
                                        {isOverride && (
                                          <button 
                                            className="btn btn-danger" 
                                            style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }}
                                            onClick={() => {
                                              setOverrideToDelete(storeCfg);
                                              setShowRemoveOverrideConfirmModal(true);
                                            }}
                                          >
                                            Remove
                                          </button>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card" style={{ marginTop: '1.5rem', padding: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Phone size={20} />
                      {t('Customer Support & Contact Info', 'ग्राहक सहायता और संपर्क जानकारी', 'গ্রাহক সহায়তা ও যোগাযোগের তথ্য')}
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                      {t(
                        'Configure official customer support channels shown to customers across help pages, orders, and receipts.',
                        'सहायता पृष्ठों, आदेशों और रसीदों पर ग्राहकों को दिखाए जाने वाले आधिकारिक ग्राहक सहायता चैनल कॉन्फ़िगर करें।',
                        'সহায়তা পৃষ্ঠা, অর্ডার এবং রসিদে গ্রাহকদের প্রদর্শিত অফিসিয়াল গ্রাহক সহায়তা চ্যানেলগুলি কনফিগার করুন।'
                      )}
                    </p>
                    {supportSettingsError && (
                      <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
                        {supportSettingsError}
                      </div>
                    )}
                    {supportSettingsSuccess && (
                      <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
                        {supportSettingsSuccess}
                      </div>
                    )}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', fontWeight: 600 }}>
                          {t('Support Phone', 'सहायता फ़ोन', 'সহায়তা ফোন')}
                        </label>
                        <input
                          type="text"
                          className="input"
                          placeholder="+91 98765 43210"
                          value={adminSupportPhone}
                          onChange={e => {
                            setAdminSupportPhone(e.target.value);
                            setSupportSettingsDirty(true);
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', fontWeight: 600 }}>
                          {t('WhatsApp Support', 'व्हाट्सएप सहायता', 'হোয়াটসঅ্যাপ সহায়তা')}
                        </label>
                        <input
                          type="text"
                          className="input"
                          placeholder="+91 98765 43210"
                          value={adminSupportWhatsapp}
                          onChange={e => {
                            setAdminSupportWhatsapp(e.target.value);
                            setSupportSettingsDirty(true);
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', fontWeight: 600 }}>
                          {t('Support Email', 'सहायता ईमेल', 'সহায়তা ইমেল')}
                        </label>
                        <input
                          type="email"
                          className="input"
                          placeholder="support@beniffy.com"
                          value={adminSupportEmail}
                          onChange={e => {
                            setAdminSupportEmail(e.target.value);
                            setSupportSettingsDirty(true);
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', fontWeight: 600 }}>
                          {t('Support Hours', 'सहायता के घंटे', 'সহায়তার সময়')}
                        </label>
                        <input
                          type="text"
                          className="input"
                          placeholder="9:00 AM - 9:00 PM"
                          value={adminSupportHours}
                          onChange={e => {
                            setAdminSupportHours(e.target.value);
                            setSupportSettingsDirty(true);
                          }}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button
                        className="btn btn-primary"
                        onClick={handleSaveSupportSettings}
                        disabled={savingSupportSettings || !supportSettingsDirty}
                      >
                        {savingSupportSettings
                          ? t('Saving...', 'सहेजा जा रहा है...', 'সংরক্ষণ করা হচ্ছে...')
                          : t('Save Support Settings', 'सहायता सेटिंग्स सहेजें', 'সহায়তা সেটিংস সংরক্ষণ করুন')}
                      </button>
                    </div>
                  </div>
                  {process.env.NODE_ENV !== 'production' && (
                    <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                      <button 
                        className="btn btn-secondary" 
                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', border: '1px solid var(--warning)', color: 'var(--warning-text)' }} 
                        onClick={handleClearRateLimits}
                      >
                        {t('Clear Rate Limits', 'दर सीमाएँ साफ़ करें', 'রেট সীমা মুছুন')}
                      </button>
                    </div>
                  )}
                </div>
              )}
                </div>
              )}

    </>
  );
}
