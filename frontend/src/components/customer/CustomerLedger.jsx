import React from 'react';
import { ShieldAlert, TrendingUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatLedgerDescription } from '../../lib/ledger-text';

export default function CustomerLedger() {
  const {
    customerAppTab, customerBalance, customerHeldBalance, customerLedger, formatPoints, ledgerAmountColor, setShowFraudReportModal, t
  } = useApp();
  return (
    <>
                  {customerAppTab === 'ledger' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      {/* Points Balance Card (Moderated) */}
                      <div className="points-glow-box" style={{ padding: '1.25rem 0.75rem', borderRadius: '12px', textAlign: 'center' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--on-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {t('ACCUMULATED LOYALTY POINTS', 'संचित लॉयल्टी पॉइंट्स', 'সঞ্চিত লয়্যালটি পয়েন্ট')}
                        </span>
                        <h1 style={{ fontSize: '1.75rem', margin: '0.25rem 0', color: 'var(--on-primary)', fontWeight: 'bold' }}>{formatPoints(customerBalance)}</h1>
                        {customerHeldBalance > 0 && (
                          <p style={{ fontSize: '0.75rem', color: 'var(--on-primary)', fontWeight: 600, margin: '0.25rem 0 0' }}>
                            {formatPoints(customerHeldBalance)} {t('pending bill verification', 'बिल सत्यापन लंबित', 'বিল যাচাই মুলতুবি')}
                          </p>
                        )}
                        <p style={{ fontSize: '0.75rem', color: 'var(--on-primary)', margin: '0.25rem 0 0' }}>
                          {t('Closed-loop points redeemable in the Rewards tab.', 'पुरस्कार टैब में रिडीम करने योग्य पॉइंट्स।', 'রিওয়ার্ডস ট্যাবে রিডিম করার যোগ্য পয়েন্ট।')}
                        </p>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem' }}>
                        <h3 style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem', margin: 0 }}>
                          <TrendingUp size={14} style={{ color: 'var(--primary)' }} />
                          {t('Points History', 'पॉइंट इतिहास', 'পয়েন্ট ইতিহাস')}
                        </h3>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.65rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                          onClick={() => setShowFraudReportModal(true)}
                        >
                          <ShieldAlert size={12} style={{ color: 'var(--warning-text)' }} />
                          {t('Report a problem', 'समस्या रिपोर्ट करें', 'সমস্যা রিপোর্ট করুন')}
                        </button>
                      </div>
                      {customerHeldBalance > 0 && (
                        <p style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                          {t('Points are added to your balance once the store\'s bill is verified.',
                             'स्टोर का बिल सत्यापित होने के बाद पॉइंट्स आपके बैलेंस में जुड़ जाते हैं।',
                             'দোকানের বিল যাচাই হওয়ার পরে পয়েন্ট আপনার ব্যালেন্সে যোগ হয়।')}
                        </p>
                      )}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {customerLedger.filter(l => !(l.type === 'EARN_HELD' && l.billing_sync_status === 'RELEASED')).map(l => (
                          <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.45rem 0', borderBottom: '1px dashed var(--border-color)', fontSize: '0.7rem' }}>
                            <div>
                              <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{formatLedgerDescription(l.description, t)}</div>
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.6rem' }}>{new Date(l.created_at).toLocaleDateString()}</div>
                            </div>
                            <div style={{ fontWeight: 'bold', color: ledgerAmountColor(l), fontSize: '0.8rem', textAlign: 'right' }}>
                              {l.amount > 0 ? '+' : ''}{formatPoints(l.amount)}
                              {l.type === 'EARN_HELD' && (
                                <div style={{ fontSize: '0.55rem', color: 'var(--warning-text)', fontWeight: 'normal' }}>{t('pending', 'लंबित', 'মুলতুবি')}</div>
                              )}
                              {l.type === 'MANUAL_CREDIT' && (
                                <div style={{ fontSize: '0.55rem', color: ledgerAmountColor(l), fontWeight: 'normal' }}>{t('from admin', 'एडमिन से', 'অ্যাডমিন থেকে')}</div>
                              )}
                            </div>
                          </div>
                        ))}
                        {customerLedger.length === 0 && (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textAlign: 'center' }}>
                            {t('No transactions recorded.', 'कोई लेन-देन दर्ज नहीं है।', 'কোনো লেনদেন রেকর্ড করা হয়নি।')}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

    </>
  );
}
