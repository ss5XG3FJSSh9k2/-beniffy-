import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { X } from 'lucide-react';
import { plural } from '../../../lib/format';
import { useApp } from '../../../context/AppContext';

export default function FraudReportModal() {
  const {
    customerLedger, customerOrders, fraudDescription, fraudLinkedEntityId, fraudSubject, handleSubmitFraudReport, setFraudDescription, setFraudLinkedEntityId, setFraudLinkedEntityType, setFraudSubject, setShowFraudReportModal, t
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{t('Report a Problem', 'समस्या की रिपोर्ट करें', 'সমস্যার রিপোর্ট করুন')}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowFraudReportModal(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="input-group">
                <label className="input-label">{t('Subject', 'विषय', 'বিষয়')}</label>
                <select className="text-input" value={fraudSubject} onChange={e => setFraudSubject(e.target.value)}>
                  <option value="Stockist issue">{t('Stockist issue', 'दुकान से जुड़ी समस्या', 'দোকান সংক্রান্ত সমস্যা')}</option>
                  <option value="Redemption issue">{t('Redemption issue', 'रिडेम्पशन की समस्या', 'রিডেম্পশন সংক্রান্ত সমস্যা')}</option>
                  <option value="Points not credited">{t('Points not credited', 'अंक नहीं जुड़े', 'পয়েন্ট যোগ হয়নি')}</option>
                  <option value="Suspicious activity">{t('Suspicious activity', 'संदिग्ध गतिविधि', 'সন্দেহজনক কার্যকলাপ')}</option>
                  <option value="Other">{t('Other', 'अन्य', 'অন্যান্য')}</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">{t('Description (min 20 chars)', 'विवरण (कम से कम 20 अक्षर)', 'বিবরণ (কমপক্ষে ২০ অক্ষর)')}</label>
                <textarea 
                  className="text-input" 
                  rows={4}
                  placeholder={t('Provide details of the problem...', 'समस्या का विवरण लिखें...', 'সমস্যার বিবরণ লিখুন...')} 
                  value={fraudDescription} 
                  onChange={e => setFraudDescription(e.target.value)} 
                />
                <small style={{ fontSize: '0.65rem' }}>
                  {fraudDescription.trim().length}{t('/20 chars min', '/20 अक्षर कम से कम', '/২০ অক্ষর কমপক্ষে')}
                </small>
              </div>
              <div className="input-group">
                <label className="input-label">{t('Linked Order or Ledger Entry (Optional)', 'जुड़ा ऑर्डर या लेज़र एंट्री (वैकल्पिक)', 'যুক্ত অর্ডার বা লেজার এন্ট্রি (ঐচ্ছিক)')}</label>
                <select className="text-input" value={fraudLinkedEntityId} onChange={e => {
                  const val = e.target.value;
                  setFraudLinkedEntityId(val);
                  if (val.startsWith('o-') || val.startsWith('ord-')) setFraudLinkedEntityType('order');
                  else if (val.startsWith('l-') || val.startsWith('pl-')) setFraudLinkedEntityType('ledger');
                  else setFraudLinkedEntityType('');
                }}>
                  <option value="">{t('-- None --', '-- कोई नहीं --', '-- কোনোটিই নয় --')}</option>
                  <optgroup label={t('Recent Orders', 'हाल के ऑर्डर', 'সাম্প্রতিক অর্ডার')}>
                    {customerOrders.slice(0, 10).map(o => (
                      <option key={o.id} value={o.id}>{t('Order #', 'ऑर्डर #', 'অর্ডার #')}{o.id.substring(2).toUpperCase()} - ₹{o.total_price}</option>
                    ))}
                  </optgroup>
                  <optgroup label={t('Points Ledger Entries', 'पॉइंट्स लेज़र एंट्री', 'পয়েন্ট লেজার এন্ট্রি')}>
                    {customerLedger.slice(0, 10).map(l => (
                      <option key={l.id} value={l.id}>{l.type} - {l.amount} {plural(l.amount, 'pt', 'pts')} ({new Date(l.created_at).toLocaleDateString()})</option>
                    ))}
                  </optgroup>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowFraudReportModal(false)}>{t('Cancel', 'रद्द करें', 'বাতিল করুন')}</button>
                <button className="btn btn-accent" onClick={handleSubmitFraudReport}>{t('Submit Report', 'रिपोर्ट भेजें', 'রিপোর্ট পাঠান')}</button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
