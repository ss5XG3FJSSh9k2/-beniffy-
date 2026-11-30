import React from 'react';
import { Bell, X, CheckCheck } from 'lucide-react';

export const NotificationPanel = ({
  show,
  onClose,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onOpenLink,
  t
}) => {
  if (!show) return null;

  const unreadCount = (notifications || []).filter(n => !n.read_at).length;

  const getTranslatedContent = (notif) => {
    let title = notif.title;
    let body = notif.body;
    if (notif.type === 'new_order') {
      title = t('New order', 'नया ऑर्डर', 'নতুন অর্ডার');
      if (notif.body === 'Cancelled by customer') {
        body = t('Cancelled by customer', 'ग्राहक द्वारा रद्द किया गया', 'গ্রাহক দ্বারা বাতিল');
      }
    } else if (notif.type === 'order_cancelled') {
      title = t('Order cancelled', 'ऑर्डर रद्द', 'অর্ডার বাতিল');
      if (notif.body === 'Cancelled by customer') {
        body = t('Cancelled by customer', 'ग्राहक द्वारा रद्द किया गया', 'গ্রাহক দ্বারা বাতিল');
      }
    } else if (notif.type === 'bill_approved') {
      title = t('Bill approved', 'बिल स्वीकृत', 'বিল অনুমোদিত');
    } else if (notif.type === 'bill_rejected') {
      title = t('Bill rejected', 'बिल अस्वीकृत', 'বিল প্রত্যাখ্যাত');
    } else if (notif.type === 'product_out_of_stock') {
      title = t('Product out of stock', 'उत्पाद स्टॉक समाप्त', 'পণ্য স্টক শেষ');
    } else if (notif.type === 'payout_paid') {
      title = t('Payout marked paid', 'भुगतान चिह्नित', 'পেমেন্ট পরিশোধিত');
    } else if (notif.type === 'kyc_approved') {
      title = t('KYC approved', 'केवाईसी स्वीकृत', 'কেওয়াইসি অনুমোদিত');
    }
    return { title, body };
  };

  return (
    <div
      data-testid="notification-panel-overlay"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'var(--scrim)',
        zIndex: 'var(--z-sheet)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end'
      }}
      onClick={onClose}
    >
      <div
        data-testid="notification-panel"
        style={{
          background: 'var(--bg-surface)',
          borderTopLeftRadius: '16px',
          borderTopRightRadius: '16px',
          padding: '1.25rem',
          paddingBottom: '2rem',
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          animation: 'slideUp 0.3s ease-out'
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ width: '40px', height: '4px', background: 'var(--border-color)', borderRadius: '2px', margin: '0 auto 1rem' }} />

        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <strong style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>
            {t('Notifications', 'सूचनाएं', 'বিজ্ঞপ্তি')}
          </strong>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {unreadCount > 0 && (
              <button
                type="button"
                data-testid="mark-all-read-btn"
                onClick={onMarkAllRead}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0
                }}
              >
                {t('Mark all read', 'सभी पढ़े गए चिह्नित करें', 'সব পঠিত হিসেবে চিহ্নিত করুন')}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '0.2rem',
                display: 'flex',
                alignItems: 'center'
              }}
              aria-label={t('Close', 'बंद करें', 'বন্ধ করুন')}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* List or Empty State */}
        <div
          data-testid="notification-list"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
            overflowY: 'auto',
            maxHeight: 'calc(65vh / var(--ui-scale))'
          }}
        >
          {(!notifications || notifications.length === 0) ? (
            <div
              data-testid="notification-empty"
              style={{
                textAlign: 'center',
                padding: '2.5rem 1rem',
                color: 'var(--text-muted)',
                fontSize: '0.9rem'
              }}
            >
              {t('No notifications yet', 'अभी तक कोई सूचना नहीं', 'এখনও কোনো বিজ্ঞপ্তি নেই')}
            </div>
          ) : (
            notifications.map(item => {
              const { title, body } = getTranslatedContent(item);
              const isUnread = !item.read_at;
              return (
                <div
                  key={item.id}
                  data-testid={`notification-item-${item.id}`}
                  className="glass-card"
                  onClick={() => {
                    if (isUnread && onMarkRead) onMarkRead(item.id);
                    if (item.link && onOpenLink) onOpenLink(item.link);
                    onClose();
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 0.85rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                    background: isUnread ? 'var(--bg-surface-elevated)' : 'var(--bg-surface)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', flex: 1, minWidth: 0 }}>
                    {isUnread && (
                      <span
                        data-testid="unread-dot"
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--accent)',
                          marginTop: '0.35rem',
                          flexShrink: 0
                        }}
                      />
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', minWidth: 0, flex: 1 }}>
                      <span
                        style={{
                          fontSize: '0.88rem',
                          fontWeight: isUnread ? 700 : 500,
                          color: 'var(--text-main)',
                          wordBreak: 'break-word'
                        }}
                      >
                        {title}
                      </span>
                      {body && (
                        <span
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--text-muted)',
                            wordBreak: 'break-word'
                          }}
                        >
                          {body}
                        </span>
                      )}
                      {item.created_at && (
                        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                          {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
