import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ModalLayerContext } from './ModalLayer';

export const ToastView = ({ toast, onDismiss, onPointerEnter, onPointerLeave, toastPaused, signedIn = true, t }) => {
  const { inPhone } = React.useContext(ModalLayerContext);
  if (!toast) return null;

  return (
    <div 
      className={`toast-msg ${inPhone ? 'toast-msg--phone' : ''} ${!signedIn ? 'toast-msg--signed-out' : ''}`}
      role={toast.type === 'error' ? 'alert' : 'status'}
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      style={{
        pointerEvents: 'auto',
        borderLeft: `4px solid ${toast.type === 'error' ? 'var(--danger)' : 'var(--accent)'}`,
        zIndex: 'var(--z-toast)',
        background: 'var(--bg-surface)',
        boxSizing: 'border-box',
        ...(inPhone ? { paddingLeft: '44px', minHeight: '44px' } : {})
      }}>
      <button
        type="button"
        className="toast-dismiss-btn"
        aria-label={t ? t('Dismiss', 'बंद करें', 'বন্ধ করুন') : 'Dismiss'}
        onClick={(e) => {
          e.stopPropagation();
          if (onDismiss) onDismiss();
        }}
      >
        <X size={14} />
      </button>
      <div className="toast-body">
        {toast.type === 'error' ? (
          <AlertCircle size={18} style={{ color: 'var(--danger)', flexShrink: 0 }} />
        ) : toast.type === 'info' ? (
          <Info size={18} style={{ color: 'var(--primary)', flexShrink: 0 }} />
        ) : (
          <CheckCircle2 size={18} style={{ color: 'var(--success-text)', flexShrink: 0 }} />
        )}
        <span role={toast.type === 'error' ? 'alert' : undefined} className="toast-text">{toast.message}</span>
      </div>
      {toast.action && (
        <button 
          type="button"
          onClick={(e) => { 
            e.stopPropagation(); 
            toast.action.onClick(); 
            if (onDismiss) onDismiss(); 
          }} 
          className="toast-action-btn"
        >
          {toast.action.label}
        </button>
      )}
      <div
        key={toast.id}
        className="toast-countdown-bar"
        style={{
          backgroundColor: toast.type === 'error' ? 'var(--danger)' : 'var(--primary)',
          animationDuration: `${toast.duration}ms`,
          animationPlayState: toastPaused ? 'paused' : undefined
        }}
      />
    </div>
  );
};
