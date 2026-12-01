import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { useApp } from '../../../context/AppContext';

export default function RedeemSuccessModal() {
  const {
    setCustomerAppTab, setRedeemSuccessModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px', textAlign: 'center' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ color: 'var(--accent)', marginBottom: '0.5rem' }}>
              <CheckCircle2 size={40} style={{ margin: '0 auto' }} />
            </div>
            <h3>{t('Redemption successful!', 'रिडेम्पशन सफल रहा!', 'রিডেম্পশন সফল হয়েছে!')}</h3>
            <p style={{ margin: '1rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {t('Your local cable/internet provider will contact you soon to activate your reward.', 'आपका स्थानीय केबल/इंटरनेट ऑपरेटर आपका इनाम चालू करने के लिए जल्द संपर्क करेगा।', 'আপনার স্থানীয় কেবিল/ইন্টারনেট অপারেটর আপনার পুরস্কার চালু করতে শীঘ্রই যোগাযোগ করবেন।')}
            </p>
            <button 
              className="btn btn-primary" 
              style={{ width: '100%' }} 
              onClick={() => {
                setRedeemSuccessModal(false);
                setCustomerAppTab('ledger');
              }}
            >
              {t('View my points', 'मेरे पॉइंट्स देखें', 'আমার পয়েন্ট দেখুন')}
            </button>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
