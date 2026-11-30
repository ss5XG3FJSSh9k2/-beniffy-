import React from 'react';
import { ModalLayer } from '../../components/ModalLayer';
import { useApp } from '../../context/AppContext';

export default function ConfirmModal() {
  const {
    confirmModal, confirmTypedText, setConfirmModal, setConfirmTypedText, t
  } = useApp();
  return (
        <ModalLayer>
          <div 
            className="modal-overlay"
            onClick={() => {
              setConfirmModal(null);
              setConfirmTypedText('');
            }}
          >
            <div 
              className="modal-content" 
              style={{
                width: '90%',
                maxWidth: '450px',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
              onClick={(e) => e.stopPropagation()}
            >
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: 0 }}>
              {confirmModal.title}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.4' }}>
              {confirmModal.message}
            </p>
            {confirmModal.requireTypedConfirmation && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {t('Type RESET to confirm:', 'पुष्टि करने के लिए RESET लिखें:', 'নিশ্চিত করতে RESET লিখুন:')}
                </label>
                <input
                  type="text"
                  className="text-input"
                  data-testid="confirm-typed-input"
                  value={confirmTypedText}
                  onChange={(e) => setConfirmTypedText(e.target.value)}
                  // i18n-ignore: Typed RESET confirmation keyword
                  placeholder="RESET"
                  autoFocus
                  style={{ padding: '0.4rem 0.6rem', fontSize: '0.85rem' }}
                />
              </div>
            )}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              {!confirmModal.infoOnly && (
              <button
                className="btn btn-secondary"
                style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                data-testid="confirm-modal-no"
                onClick={() => {
                  setConfirmModal(null);
                  setConfirmTypedText('');
                }}
              >
                {confirmModal.noLabel || t('No', 'नहीं', 'না')}
              </button>
              )}
              <button 
                className={confirmModal.danger ? 'btn btn-danger' : 'btn btn-accent'} 
                style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                data-testid="confirm-modal-yes"
                disabled={Boolean(confirmModal.requireTypedConfirmation && confirmTypedText.trim() !== confirmModal.requireTypedConfirmation)}
                onClick={() => {
                  confirmModal.onConfirm?.();
                  setConfirmModal(null);
                  setConfirmTypedText('');
                }}
              >
                {confirmModal.yesLabel || t('Yes', 'हाँ', 'হ্যাঁ')}
              </button>
            </div>
          </div>
        </div>
        </ModalLayer>
  );
}
