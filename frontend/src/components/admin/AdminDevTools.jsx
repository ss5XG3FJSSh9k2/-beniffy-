import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminDevTools() {
  const {
    adminTab, dbResetStatus, devToolsEnabled, handleResetDb, t
  } = useApp();
  return (
    <>
              {adminTab === 'devtools' && devToolsEnabled && (
                <div data-testid="admin-devtools-section">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                    <div>
                      <h2 style={{ fontSize: '1.4rem', margin: '0 0 0.25rem 0' }}>
                        {t('Dev Tools', 'डेव टूल्स', 'ডেভ টুলস')}
                      </h2>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {t('Developer and testing tools. Gated behind dev mode.', 'डेवलपर और परीक्षण उपकरण। केवल डेव मोड में उपलब्ध।', 'ডেভেলপার এবং টেস্টিং টুলস। শুধুমাত্র ডেভ মোডে উপলব্ধ।')}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
                    <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-main)' }}>
                          {t('Database Reset', 'डेटाबेस रीसेट', 'ডাটাবেস রিসেট')}
                        </h4>
                        <span className="badge badge-warning" style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}>
                          {dbResetStatus?.enabled ? 'dev only' : 'disabled'}
                        </span>
                      </div>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0, lineHeight: 1.4 }}>
                        {t('Reset all demo data and restore defaults. This will clear all orders and customer carts. Requires typing RESET to confirm.', 'सभी डेमो डेटा रीसेट करें और डिफ़ॉल्ट बहाल करें। इससे सभी ऑर्डर और ग्राहक कार्ट साफ़ हो जाएंगे। पुष्टि करने के लिए RESET टाइप करना आवश्यक है।', 'সমস্ত ডেমো ডাটা রিসেট করুন এবং ডিফল্ট পুনরুদ্ধার করুন। এটি সমস্ত অর্ডার এবং গ্রাহক কার্ট মুছে ফেলবে। নিশ্চিত করতে RESET টাইপ করা আবশ্যক।')}
                      </p>
                      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'flex-start' }}>
                        <button
                          className="btn btn-danger"
                          onClick={handleResetDb}
                          data-testid="reset-db-btn"
                          style={{ fontSize: '0.85rem' }}
                        >
                          <RotateCcw size={14} /> {t('Reset Database', 'डेटाबेस रीसेट करें', 'ডাটাবেস রিসেট করুন')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

    </>
  );
}
