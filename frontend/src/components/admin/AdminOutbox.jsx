import React from 'react';
import { Mail, RefreshCw, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminOutbox() {
  const {
    adminOutboxList, adminTab, clearAdminOutbox, fetchAdminOutbox, loadingOutbox, outboxChannelFilter, setOutboxChannelFilter, t
  } = useApp();
  return (
    <>
              {adminTab === 'outbox' && (
                <div data-testid="admin-outbox">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                    <div>
                      <h2 style={{ fontSize: '1.4rem', margin: '0 0 0.25rem 0' }}>
                        {t('Message outbox', 'संदेश आउटबॉक्स', 'বার্তা আউটবক্স')}
                      </h2>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {t('Recent test messages (SMS, Email, WhatsApp)', 'हाल के परीक्षण संदेश (एसएमएस, ईमेल, व्हाट्सएप)', 'সাম্প্রতিক পরীক্ষার বার্তা (এসএমএস, ইমেল, হোয়াটসঅ্যাপ)')}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        className="btn btn-secondary"
                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                        onClick={() => fetchAdminOutbox(outboxChannelFilter)}
                        data-testid="admin-outbox-refresh-btn"
                      >
                        <RefreshCw size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} />
                        {t('Refresh', 'ताज़ा करें', 'রিফ্রেশ করুন')}
                      </button>
                      <button
                        className="btn btn-secondary"
                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                        onClick={clearAdminOutbox}
                        data-testid="admin-outbox-clear-btn"
                      >
                        <Trash2 size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} />
                        {t('Clear outbox', 'आउटबॉक्स साफ़ करें', 'আউটবক্স খালি করুন')}
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                    {['', 'sms', 'email', 'whatsapp'].map(ch => (
                      <button
                        key={ch}
                        className={`btn ${outboxChannelFilter === ch ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', textTransform: 'capitalize' }}
                        onClick={() => {
                          setOutboxChannelFilter(ch);
                          fetchAdminOutbox(ch);
                        }}
                        data-testid={`admin-outbox-filter-${ch || 'all'}`}
                      >
                        {ch ? ch.toUpperCase() : t('All Channels', 'सभी चैनल', 'সমস্ত চ্যানেল')}
                      </button>
                    ))}
                  </div>

                  {loadingOutbox ? (
                    <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      {t('Loading messages...', 'संदेश लोड हो रहे हैं...', 'বার্তা লোড হচ্ছে...')}
                    </div>
                  ) : adminOutboxList.length === 0 ? (
                    <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      <Mail size={32} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                      <div>{t('No messages in outbox', 'आउटबॉक्स में कोई संदेश नहीं है', 'আউটবক্সে কোনো বার্তা নেই')}</div>
                    </div>
                  ) : (
                    <div className="glass-card" style={{ padding: '1rem' }}>
                      <div className="table-scroll">
                        <table className="admin-table" style={{ fontSize: '0.8rem' }} data-testid="outbox-table">
                          <thead>
                            <tr>
                              <th style={{ width: '100px' }}>{t('Channel', 'चैनल', 'চ্যানেল')}</th>
                              <th style={{ width: '140px' }}>{t('Recipient', 'प्राप्तकर्ता', 'প্রাপক')}</th>
                              <th style={{ width: '160px' }}>{t('Subject / Template', 'विषय / टेम्पलेट', 'বিষয় / টেমপ্লেট')}</th>
                              <th>{t('Message Content', 'संदेश सामग्री', 'বার্তার বিষয়বস্তু')}</th>
                              <th style={{ width: '140px' }}>{t('Sent At', 'भेजा गया', 'পাঠানো হয়েছে')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {adminOutboxList.map(msg => (
                              <tr key={msg.id} data-testid={`outbox-row-${msg.id}`}>
                                <td>
                                  <span className={`badge ${msg.channel === 'sms' ? 'badge-primary' : (msg.channel === 'email' ? 'badge-info' : 'badge-success')}`} style={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>
                                    {msg.channel}
                                  </span>
                                </td>
                                <td style={{ fontWeight: 600 }}>{msg.to}</td>
                                <td style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{msg.subject || msg.templateId || '-'}</td>
                                <td style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>{msg.text}</td>
                                <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                  {msg.sent_at ? new Date(msg.sent_at).toLocaleTimeString() : '-'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

    </>
  );
}
