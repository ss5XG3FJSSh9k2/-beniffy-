import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { plural } from '../../../lib/format';
import { useApp } from '../../../context/AppContext';

export default function RedeemConfirmModal() {
  const {
    executeRedeemPoints, redeemAmount, setShowRedeemConfirmModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <h3>{t('Confirm Points Redemption', 'पॉइंट्स रिडेम्पशन की पुष्टि करें', 'পয়েন্ট রিডেম্পশন নিশ্চিত করুন')}</h3>
            <p style={{ margin: '1rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {t('Are you sure you want to redeem', 'क्या आप वाकई रिडीम करना चाहते हैं', 'আপনি কি নিশ্চিত যে আপনি রিডিম করতে চান')} {redeemAmount} {t(plural(redeemAmount, 'point', 'points'), 'अंक', 'পয়েন্ট')} {t('for broadband bill discount?', 'ब्रॉडबैंड बिल छूट के लिए?', 'ব্রডব্যান্ড বিল ছাড়ের জন্য?')}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowRedeemConfirmModal(false)}>{t('Cancel', 'रद्द करें', 'বাতিল করুন')}</button>
              <button className="btn btn-accent" onClick={executeRedeemPoints}>{t('Yes, Redeem', 'हाँ, रिडीम करें', 'হ্যাঁ, রিডিম করুন')}</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
