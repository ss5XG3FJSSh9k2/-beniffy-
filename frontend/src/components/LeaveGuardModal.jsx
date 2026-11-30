import React from 'react';
import { ModalLayer } from './ModalLayer';

export const LeaveGuardModal = ({ show, onAction, saving, t }) => {
  if (!show) return null;
  return (
    <ModalLayer>
      <div className="modal-overlay" onClick={() => onAction('stay')}>
        <div
          className="modal-content"
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-guard-title"
          style={{
            width: '90%',
            maxWidth: '340px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
            background: 'var(--bg-surface-elevated)',
            color: 'var(--text-main)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px'
          }}
          onClick={e => e.stopPropagation()}
        >
          <h3 id="leave-guard-title" style={{ fontSize: '1.05rem', margin: 0, color: 'var(--text-main)', fontWeight: 600 }}>
            {t('Save your changes?', 'क्या आप अपने बदलाव सहेजना चाहते हैं?', 'আপনি কি আপনার পরিবর্তন সংরক্ষণ করতে চান?')}
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.4 }}>
            {t(
              'You have unsaved changes. Do you want to save them before leaving?',
              'आपके पास बिना सहेजे गए बदलाव हैं। क्या आप छोड़ने से पहले उन्हें सहेजना चाहते हैं?',
              'আপনার সংরক্ষিত না হওয়া পরিবর্তন রয়েছে। আপনি কি প্রস্থান করার আগে সেগুলি সংরক্ষণ করতে চান?'
            )}
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem' }}
              onClick={() => onAction('stay')}
            >
              {t('Stay', 'यहीं रहें', 'এখানে থাকুন')}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem', color: 'var(--danger-text)' }}
              onClick={() => onAction('discard')}
            >
              {t('Discard', 'खारिज करें', 'বাতিল করুন')}
            </button>
            <button
              type="button"
              className="btn btn-accent"
              disabled={saving}
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem' }}
              onClick={() => onAction('save')}
            >
              {saving ? t('Saving...', 'सहेजा जा रहा है...', 'সংরক্ষণ করা হচ্ছে...') : t('Save', 'सहेजें', 'সংরক্ষণ করুন')}
            </button>
          </div>
        </div>
      </div>
    </ModalLayer>
  );
};
