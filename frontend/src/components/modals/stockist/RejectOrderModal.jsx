import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { useApp } from '../../../context/AppContext';

export default function RejectOrderModal() {
  const {
    handleUpdateOrderStatus, rejectOrderModal, setRejectOrderModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay" onClick={() => setRejectOrderModal(null)}>
          <div className="modal-content" style={{ maxWidth: '400px', width: '90%' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <h4 style={{ marginTop: 0 }}>{t('Reject this order?', 'इस ऑर्डर को अस्वीकार करें?', 'এই অর্ডার প্রত্যাখ্যান করবেন?')}</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              {t('The customer will be refunded and any points reversed. This cannot be undone.',
                 'ग्राहक को धनवापसी की जाएगी और अंक वापस ले लिए जाएंगे। इसे पूर्ववत नहीं किया जा सकता।',
                 'গ্রাহককে ফেরত দেওয়া হবে এবং পয়েন্ট ফিরিয়ে নেওয়া হবে। এটি পূর্বাবস্থায় ফেরানো যাবে না।')}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setRejectOrderModal(null)}>{t('Keep Order', 'ऑर्डर रखें', 'অর্ডার রাখুন')}</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={async () => { await handleUpdateOrderStatus(rejectOrderModal, 'CANCELLED'); setRejectOrderModal(null); }}>{t('Reject Order', 'ऑर्डर अस्वीकार करें', 'অর্ডার প্রত্যাখ্যান করুন')}</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
