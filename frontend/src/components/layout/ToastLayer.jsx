import React from 'react';
import { ModalLayer } from '../../components/ModalLayer';
import { ToastView } from '../../components/ToastView';
import { useApp } from '../../context/AppContext';

export default function ToastLayer() {
  const {
    currentUser, handleToastPointerEnter, handleToastPointerLeave, setToast, setToastPaused, t, toast, toastPaused, toastTimerRef
  } = useApp();
  return (
        <ModalLayer>
          <ToastView
            toast={toast}
            onDismiss={() => {
              if (toastTimerRef.current) {
                clearTimeout(toastTimerRef.current);
                toastTimerRef.current = null;
              }
              setToastPaused(false);
              setToast(null);
            }}
            onPointerEnter={handleToastPointerEnter}
            onPointerLeave={handleToastPointerLeave}
            toastPaused={toastPaused}
            signedIn={!!currentUser}
            t={t}
          />
        </ModalLayer>
  );
}
