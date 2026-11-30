import React from 'react';
import { ModalLayer } from '../../../components/ModalLayer';
import { NumberStepper } from '../../../components/NumberStepper';
import { PanelErrorBoundary } from '../../../components/PanelErrorBoundary';
import { PhoneInput } from '../../../components/PhoneInput';
import { ShieldAlert, X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export default function EditStockistModal() {
  const {
    editStkAddress, editStkClose, editStkEta, editStkIdNumber, editStkIdType, editStkKeepOldVendor, editStkLinkedAccount, editStkMinOrder, editStkName, editStkOpen, editStkOwnerName, editStkPhone, editStkRadius, editStkRegion, editStkVendor, handleEditStockist, paymentsMode, regions, selectedStockistDetail, setEditStkAddress, setEditStkClose, setEditStkEta, setEditStkIdNumber, setEditStkIdType, setEditStkKeepOldVendor, setEditStkLinkedAccount, setEditStkMinOrder, setEditStkName, setEditStkOpen, setEditStkOwnerName, setEditStkPhone, setEditStkRadius, setEditStkRegion, setEditStkVendor, setShowCommissionRateModal, setShowEditStockistModal, t, vendors
  } = useApp();
  return (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '720px', width: `calc(90vw / var(--ui-scale))`, maxHeight: `calc(85vh / var(--ui-scale))`, overflowY: 'auto', overflowX: 'hidden' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{t('Edit Stockist Details', 'स्टॉकिस्ट विवरण संपादित करें', 'স্টকিস্টের বিবরণ সম্পাদনা করুন')}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowEditStockistModal(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="input-group">
                <label htmlFor="edit-stk-name" className="input-label">
                  {t('Shop Name', 'दुकान का नाम', 'দোকানের নাম')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                </label>
                <input 
                  id="edit-stk-name" 
                  type="text" 
                  className="text-input" 
                  value={editStkName} 
                  onChange={e => setEditStkName(e.target.value)} 
                  required
                />
              </div>
              <div className="input-group">
                <label htmlFor="edit-stk-address" className="input-label">
                  {t('Shop Address', 'दुकान का पता', 'দোকানের ঠিকানা')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                </label>
                <input 
                  id="edit-stk-address" 
                  type="text" 
                  className="text-input" 
                  value={editStkAddress} 
                  onChange={e => setEditStkAddress(e.target.value)} 
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', alignItems: 'start' }}>
                <div className="input-group">
                  <label htmlFor="edit-stk-open" className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={t('Opening Time', 'खुलने का समय', 'খোলার সময়')}>
                    {t('Opening Time', 'खुलने का समय', 'খোলার সময়')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                  </label>
                  <input 
                    id="edit-stk-open" 
                    type="text" 
                    placeholder="HH:MM" 
                    className="text-input" 
                    value={editStkOpen} 
                    onChange={e => setEditStkOpen(e.target.value)} 
                    required
                    style={{ height: '44px', boxSizing: 'border-box' }}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-stk-close" className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={t('Closing Time', 'बंद होने का समय', 'বন্ধের সময়')}>
                    {t('Closing Time', 'बंद होने का समय', 'বন্ধের সময়')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                  </label>
                  <input 
                    id="edit-stk-close" 
                    type="text" 
                    placeholder="HH:MM" 
                    className="text-input" 
                    value={editStkClose} 
                    onChange={e => setEditStkClose(e.target.value)} 
                    required
                    style={{ height: '44px', boxSizing: 'border-box' }}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-stk-eta" className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={t('Prep ETA (min)', 'तैयारी का समय (मिनट)', 'প্রস্তুতি সময় (মিনিট)')}>
                    {t('Prep ETA', 'तैयारी का समय', 'প্রস্তুতি সময়')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                  </label>
                  <NumberStepper id="edit-stk-eta" value={editStkEta} onChange={v => setEditStkEta(parseInt(v, 10))} min={5} max={120} step={5} decimals={0} fullWidth />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-stk-radius" className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={t('Delivery Radius (km)', 'डिलीवरी का दायरा (किमी)', 'ডেলিভারি ব্যাসার্ধ (কিমি)')}>
                    {t('Delivery Radius', 'डिलीवरी का दायरा', 'ডেলিভারি ব্যাসার্ধ')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                  </label>
                  <NumberStepper id="edit-stk-radius" value={editStkRadius} onChange={v => setEditStkRadius(parseFloat(v))} min={0.5} step={0.5} decimals={1} suffix="km" fullWidth />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.5rem' }}>
                <div className="input-group">
                  <label className="input-label">{t('Region', 'क्षेत्र', 'অঞ্চল')} <span style={{ color: 'var(--danger-text)' }}>*</span></label>
                  <select className="text-input" value={editStkRegion} onChange={e => setEditStkRegion(e.target.value)}>
                    <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                    {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Wholesaler', 'थोक विक्रेता', 'হোলসেলার')} <span style={{ color: 'var(--danger-text)' }}>*</span></label>
                  <select className="text-input" value={editStkVendor} onChange={e => setEditStkVendor(e.target.value)}>
                    <option value="">{t('Select Wholesaler...', 'थोक विक्रेता चुनें...', 'হোলসেলার নির্বাচন করুন...')}</option>
                    {vendors.filter(v => !editStkRegion || v.region_id === editStkRegion).map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Min Order (₹)', 'न्यूनतम ऑर्डर (₹)', 'সর্বনিম্ন অর্ডার (₹)')}</label>
                  <NumberStepper value={editStkMinOrder} onChange={v => setEditStkMinOrder(parseFloat(v))} min={0} step={50} decimals={0} suffix="₹" />
                </div>
              </div>

              {editStkVendor && selectedStockistDetail?.vendor_id && editStkVendor !== selectedStockistDetail.vendor_id && (() => {
                const oldV = vendors.find(v => v.id === selectedStockistDetail.vendor_id);
                const oldNameEn = oldV?.name || 'old wholesaler';
                const oldNameHi = oldV?.name || 'पुराना थोक विक्रेता';
                const oldNameBn = oldV?.name || 'পুরোনো হোলসেলার';
                return (
                  <div style={{ marginTop: '0.5rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.6rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                    <input
                      type="checkbox"
                      id="keep-old-vendor-checkbox"
                      checked={editStkKeepOldVendor}
                      onChange={e => setEditStkKeepOldVendor(e.target.checked)}
                    />
                    <label htmlFor="keep-old-vendor-checkbox" style={{ fontSize: '0.8rem', cursor: 'pointer', margin: 0, fontWeight: 500 }}>
                      {t(
                        `Keep ${oldNameEn} as an extra supplier`,
                        `${oldNameHi} को एक अतिरिक्त आपूर्तिकर्ता के रूप में रखें`,
                        `${oldNameBn}-কে অতিরিক্ত সরবরাহকারী হিসেবে রাখুন`
                      )}
                    </label>
                  </div>
                );
              })()}

              <div className="input-group" style={{ padding: '0.75rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                <label className="input-label">{t('Commission Rate (Versioned)', 'कमीशन दर (संस्करणित)', 'কমিশন হার (সংস্করণযুক্ত)')}</label>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1rem', color: 'var(--primary)', fontWeight: 'bold' }}>{selectedStockistDetail?.stockist?.commission_rate ?? selectedStockistDetail?.commission_rate ?? 10}%</span>
                  <button type="button" className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }} onClick={() => { setShowEditStockistModal(false); setShowCommissionRateModal(true); }}>
                    {t('Change Rate', 'दर बदलें', 'হার পরিবর্তন করুন')}
                  </button>
                </div>
              </div>

              <div style={{ padding: '0.75rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px solid rgba(255,0,0,0.1)', marginTop: '0.5rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', color: 'var(--warning-text)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <ShieldAlert size={14} /> {t('Identity / KYC (Changes are logged)', 'पहचान / KYC (परिवर्तन लॉग किए जाते हैं)', 'পরিচয় / KYC (পরিবর্তন লগ করা হয়)')}
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div className="input-group">
                    <label className="input-label">{t('Owner Name', 'मालिक का नाम', 'মালিকের নাম')}</label>
                    <input type="text" className="text-input" value={editStkOwnerName} onChange={e => setEditStkOwnerName(e.target.value)} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">{t('Phone', 'फ़ोन', 'ফোন')}</label>
                    <PhoneInput className="text-input" value={editStkPhone} onChange={e => setEditStkPhone(e.target.value)} />
                    {editStkPhone.length > 0 && (editStkPhone.length !== 10 || !/^[6-9]/.test(editStkPhone)) && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger-text)', marginTop: '0.2rem' }}>
                        {t('Enter exactly 10 digits', 'बिल्कुल 10 अंक दर्ज करें', 'ঠিক ১০টি সংখ্যা লিখুন')}
                      </span>
                    )}
                  </div>
                  <div className="input-group">
                    <label className="input-label">{t('ID Type', 'पहचान का प्रकार', 'পরিচয়ের ধরন')}</label>
                    <select className="text-input" value={editStkIdType} onChange={e => setEditStkIdType(e.target.value)}>
                      <option value="AADHAAR">Aadhaar</option>
                      <option value="PAN">PAN</option>
                      <option value="DRIVING_LICENSE">Driving License</option>
                      <option value="VOTER_ID">Voter ID</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">{t('ID Number', 'पहचान संख्या', 'পরিচয় নম্বর')}</label>
                    <input 
                      type="text" 
                      className="text-input" 
                      value={editStkIdNumber} 
                      maxLength={editStkIdType === 'AADHAAR' ? 12 : (editStkIdType === 'PAN' || editStkIdType === 'VOTER_ID') ? 10 : editStkIdType === 'DRIVING_LICENSE' ? 16 : 20} 
                      onChange={e => {
                        let val = e.target.value.trim();
                        if (editStkIdType === 'AADHAAR') {
                          val = val.replace(/\D/g, '').slice(0, 12);
                        } else if (editStkIdType === 'PAN' || editStkIdType === 'VOTER_ID' || editStkIdType === 'DRIVING_LICENSE') {
                          val = val.toUpperCase().replace(/[^A-Z0-9]/g, '');
                          if (editStkIdType === 'PAN' || editStkIdType === 'VOTER_ID') val = val.slice(0, 10);
                          if (editStkIdType === 'DRIVING_LICENSE') val = val.slice(0, 16);
                        } else {
                          val = val.slice(0, 20);
                        }
                        setEditStkIdNumber(val);
                      }} 
                    />
                  </div>
                </div>
              </div>
              <div className="input-group" style={{ padding: '0.75rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px solid var(--border-color)', marginTop: '0.5rem' }}>
                <label className="input-label" htmlFor="edit-stk-linked-account" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: 0 }}>
                  <span>
                    {t('Linked Account ID (Razorpay Route)', 'लिंक्ड अकाउंट आईडी (रेज़रपे रूट)', 'লিঙ্কড অ্যাকাউন্ট আইডি (রেজারপে রুট)')}
                    {paymentsMode === 'live' && <span style={{ color: 'var(--danger-text)' }}> *</span>}
                  </span>
                  {paymentsMode !== 'live' && (
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                      {t('Optional (Required in live mode)', 'वैकल्पिक (लाइव मोड में आवश्यक)', 'ঐচ্ছিক (লাইভ মোডে আবশ্যক)')}
                    </span>
                  )}
                </label>
                <input
                  id="edit-stk-linked-account"
                  type="text"
                  className="text-input"
                  placeholder="acc_..."
                  value={editStkLinkedAccount}
                  onChange={e => setEditStkLinkedAccount(e.target.value)}
                  style={{ marginTop: '0.35rem' }}
                />
                <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>
                  {t('Razorpay Route linked account ID for direct shop payouts on delivery.', 'डिलीवरी पर सीधे दुकान भुगतान के लिए रेज़रपे रूट लिंक्ड अकाउंट आईडी।', 'ডেলিভারিতে সরাসরি দোকানের অর্থপ্রদানের জন্য রেজারপে রুট লিঙ্কযুক্ত অ্যাকাউন্ট আইডি।')}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowEditStockistModal(false)}>
                  {t('Cancel', 'रद्द करें', 'বাতিল করুন')}
                </button>
                <button className="btn btn-accent" onClick={handleEditStockist} disabled={editStkPhone.length > 0 && editStkPhone.length !== 10}>
                  {t('Save Changes', 'बदलाव सहेजें', 'পরিবর্তন সংরক্ষণ করুন')}
                </button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
  );
}
