import React from 'react';
import { CheckCircle2, Sparkles, Star } from 'lucide-react';
import { ModalLayer } from '../../components/ModalLayer';
import { useApp } from '../../context/AppContext';

export default function DeliveredModal() {
  const {
    deliveredComment, deliveredModalOrder, deliveredRating, formatPoints, handleDeliveredSkipReview, handleDeliveredSubmitReview, setDeliveredComment, setDeliveredModalOrder, setDeliveredRating, t
  } = useApp();
  return (
        <ModalLayer>
          <div 
            className="modal-overlay"
            onClick={() => setDeliveredModalOrder(null)}
          >
            <div 
              className="modal-content" 
              style={{
                width: '90%',
                maxWidth: '400px',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '1rem',
                border: '1px solid var(--accent)',
                borderRadius: '16px',
              }}
              onClick={(e) => e.stopPropagation()}
            >
            <div style={{ padding: '0.75rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent)' }}>
              <CheckCircle2 size={48} />
            </div>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', margin: 0 }}>
              {t('Order Delivered!', 'ऑर्डर डिलीवर हो गया!', 'অর্ডার ডেলিভারড হয়েছে!')}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
              {t('Order #', 'ऑर्डर #', 'অর্ডার #')}{deliveredModalOrder.id.substring(2).toUpperCase()}
            </p>
            <div className="points-glow-box" style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', width: '100%', margin: '0.25rem 0' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--on-primary)' }}>
                {t('Reward Points Earned', 'अर्जित रिवॉर्ड अंक', 'অর্জিত রিওয়ার্ড পয়েন্ট')}
              </span>
              <h2 style={{ fontSize: '1.8rem', color: 'var(--on-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', margin: '0.25rem 0' }}>
                <Sparkles size={20} style={{ color: 'var(--on-primary)' }} />
                +{formatPoints(deliveredModalOrder.points_credited || 0)}
              </h2>
            </div>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.25rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {t('Rate your experience', 'अपना अनुभव रेट करें', 'আপনার অভিজ্ঞতা রেট করুন')}
              </span>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem' }}
                    onClick={() => setDeliveredRating(star)}
                  >
                    <Star
                      size={24}
                      fill={star <= deliveredRating ? '#F59E0B' : 'transparent'}
                      style={{ color: star <= deliveredRating ? '#F59E0B' : 'var(--text-muted)' }}
                    />
                  </button>
                ))}
              </div>
              <textarea
                className="text-input"
                rows="2"
                placeholder={t('Optional comment...', 'वैकल्पिक टिप्पणी...', 'ঐচ্ছিক মন্তব্য...')}
                value={deliveredComment}
                onChange={(e) => setDeliveredComment(e.target.value)}
                style={{ width: '100%', fontSize: '0.75rem', padding: '0.5rem', borderRadius: '8px', resize: 'none' }}
              />
              <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                <button 
                  className="btn btn-accent" 
                  style={{ flex: 1, padding: '0.6rem', fontSize: '0.85rem', fontWeight: 'bold' }}
                  onClick={handleDeliveredSubmitReview}
                >
                  {t('Submit Review', 'समीक्षा भेजें', 'রিভিউ জমা দিন')}
                </button>
                <button 
                  className="btn btn-secondary" 
                  style={{ flex: 1, padding: '0.6rem', fontSize: '0.85rem', fontWeight: 'bold' }}
                  onClick={handleDeliveredSkipReview}
                >
                  {t('Skip', 'छोड़ें', 'এড়িয়ে যান')}
                </button>
              </div>
            </div>
          </div>
        </div>
        </ModalLayer>
  );
}
