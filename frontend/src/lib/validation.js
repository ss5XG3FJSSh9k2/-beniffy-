export const SIGNUP_FIELD_IDS = {
  phone: 'signup-phone-input', email: 'signup-email-input', name: 'signup-name-input', region: 'signup-region-select',
  shopName: 'signup-shop-name-input', kycType: 'signup-kyc-type-select', idNumber: 'signup-id-number-input',
  docPhoto: 'signup-doc-photo-input', address: 'signup-address-input',
  cable: 'signup-cable-select', broadband: 'signup-broadband-yes', broadbandProvider: 'signup-broadband-select', terms: 'customer-terms-checkbox',
};

export const validateKycId = (idType, idNumber, t) => {
  const norm = String(idType || '').toUpperCase();
  const num = String(idNumber || '').trim();
  if (norm.includes('AADHAAR') || norm.includes('AADHAR')) {
    const digits = num.replace(/\D/g, '');
    if (digits.length !== 12) {
      return t('Aadhaar must be exactly 12 digits', 'आधार संख्या में ठीक 12 अंक होने चाहिए', 'আধার নম্বরটি ঠিক ১২ টি সংখ্যার হতে হবে');
    }
    return null;
  }
  if (norm.includes('PAN')) {
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(num)) {
      return t('Enter a valid 10-character PAN (e.g. ABCDE1234F)', 'मान्य 10-अक्षरों का पैन दर्ज करें (उदा. ABCDE1234F)', 'বৈধ ১০ অক্ষরের প্যান লিখুন (উদাঃ ABCDE1234F)');
    }
    return null;
  }
  if (norm.includes('VOTER')) {
    if (!/^[A-Z0-9]{10}$/.test(num)) {
      return t('Voter ID must be 10 letters and digits', 'वोटर आईडी 10 अक्षर और अंक होना चाहिए', 'ভোটার আইডি ১০টি অক্ষর ও সংখ্যা হতে হবে');
    }
    return null;
  }
  if (norm.includes('DRIV')) {
    if (!/^[A-Z0-9]{1,16}$/.test(num)) {
      return t('Driving licence must be up to 16 letters and digits', 'ड्राइविंग लाइसेंस 16 अक्षरों और अंकों तक होना चाहिए', 'ড্রাইভিং লাইসেন্স সর্বোচ্চ ১৬টি অক্ষর ও সংখ্যা হতে হবে');
    }
    return null;
  }
  if (!num || num.length > 20) {
    return t('Document ID must be up to 20 characters', 'दस्तावेज़ आईडी 20 वर्णों तक होनी चाहिए', 'ডকুমেন্ট আইডি সর্বোচ্চ ২০ অক্ষরের হতে হবে');
  }
  return null;
};
