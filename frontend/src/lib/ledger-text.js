// Formats English points_ledger descriptions into the user's selected language via t(en, hi, bn).
// Ledger rows remain stored in English in the database.

export function formatLedgerDescription(desc, t) {
  if (!desc || typeof desc !== 'string' || typeof t !== 'function') return desc || '';

  let base = desc;
  let verified = false;
  if (base.endsWith(' (Verified)')) {
    verified = true;
    base = base.slice(0, -' (Verified)'.length);
  }

  const translateBase = (text) => {
    if (text === 'Welcome signup bonus points') {
      return t('Welcome signup bonus points', 'नए खाते का बोनस पॉइंट्स', 'নতুন অ্যাকাউন্টের বোনাস পয়েন্ট');
    }
    if (text === 'WiFi Speed Booster 48h (100 Mbps)') {
      return t('WiFi Speed Booster 48h (100 Mbps)', 'वाई-फ़ाई स्पीड बूस्टर 48 घंटे (100 Mbps)', 'ওয়াই-ফাই স্পিড বুস্টার ৪৮ ঘণ্টা (100 Mbps)');
    }
    if (text === 'WiFi Data Top-up 10 GB') {
      return t('WiFi Data Top-up 10 GB', 'वाई-फ़ाई डेटा टॉप-अप 10 GB', 'ওয়াই-ফাই ডেটা টপ-আপ ১০ GB');
    }
    if (text === 'Cable TV Basic Pack - 1 Month Free') {
      return t('Cable TV Basic Pack - 1 Month Free', 'केबल टीवी बेसिक पैक - 1 महीना मुफ़्त', 'কেবল টিভি বেসিক প্যাক - ১ মাস ফ্রি');
    }
    if (text === 'Cable TV HD Premium Pack - 1 Month') {
      return t('Cable TV HD Premium Pack - 1 Month', 'केबल टीवी HD प्रीमियम पैक - 1 महीना', 'কেবল টিভি HD প্রিমিয়াম প্যাক - ১ মাস');
    }
    if (text === 'Cable TV Kids & Family Bundle') {
      return t('Cable TV Kids & Family Bundle', 'केबल टीवी किड्स और फ़ैमिली पैक', 'কেবল টিভি কিডস ও ফ্যামিলি প্যাক');
    }
    if (text === 'Cable TV Recharge Package') {
      return t('Cable TV Recharge Package', 'केबल टीवी रिचार्ज पैक', 'কেবল টিভি রিচার্জ প্যাক');
    }
    if (text === 'Redeemed points against Broadband Bill') {
      return t('Redeemed points against Broadband Bill', 'ब्रॉडबैंड बिल के लिए पॉइंट्स रिडीम किए गए', 'ব্রডব্যান্ড বিলের জন্য পয়েন্ট ব্যবহার হয়েছে');
    }
    if (text === 'Reward redemption refunded: coupon change') {
      return t('Reward redemption refunded: coupon change', 'इनाम रिडीम पॉइंट्स वापस: कूपन बदला गया', 'রিওয়ার্ড পয়েন্ট ফেরত: কুপন পরিবর্তন');
    }

    let m;
    if ((m = text.match(/^Earned from Order #([A-Za-z0-9-]+) at (.+)$/))) {
      const [, orderId, store] = m;
      return t(
        `Earned from Order #${orderId} at ${store}`,
        `${store} के ऑर्डर #${orderId} से मिले पॉइंट्स`,
        `${store}-এর অর্ডার #${orderId} থেকে অর্জিত পয়েন্ট`
      );
    }
    if ((m = text.match(/^Coupon: (.+)$/))) {
      const [, name] = m;
      return t(`Coupon: ${name}`, `कूपन: ${name}`, `কুপন: ${name}`);
    }
    if ((m = text.match(/^Reward Redemption: (.+)$/))) {
      const [, name] = m;
      return t(`Reward Redemption: ${name}`, `इनाम रिडीम: ${name}`, `রিওয়ার্ড ব্যবহার: ${name}`);
    }
    if ((m = text.match(/^Broadband Bill Discount - ₹(\d+)$/))) {
      const [, amt] = m;
      return t(`Broadband Bill Discount - ₹${amt}`, `ब्रॉडबैंड बिल छूट - ₹${amt}`, `ব্রডব্যান্ড বিল ছাড় - ₹${amt}`);
    }
    if ((m = text.match(/^Reversal of points earned from Cancelled Order #([A-Za-z0-9-]+)$/))) {
      const [, orderId] = m;
      return t(
        `Reversal of points earned from Cancelled Order #${orderId}`,
        `रद्द ऑर्डर #${orderId} से मिले पॉइंट्स वापस लिए गए`,
        `বাতিল অর্ডার #${orderId} থেকে পাওয়া পয়েন্ট ফেরত নেওয়া হয়েছে`
      );
    }
    if ((m = text.match(/^Coupon points returned: cancelled order #([A-Za-z0-9-]+)$/))) {
      const [, orderId] = m;
      return t(
        `Coupon points returned: cancelled order #${orderId}`,
        `कूपन के पॉइंट्स वापस: रद्द ऑर्डर #${orderId}`,
        `কুপনের পয়েন্ট ফেরত: বাতিল অর্ডার #${orderId}`
      );
    }
    if ((m = text.match(/^Held points \((.+)\) voided: cancelled order #([A-Za-z0-9-]+)$/))) {
      const [, pts, orderId] = m;
      return t(
        `Held points (${pts}) voided: cancelled order #${orderId}`,
        `रुके हुए पॉइंट्स (${pts}) रद्द: ऑर्डर #${orderId}`,
        `মুলতুবি পয়েন্ট (${pts}) বাতিল: অর্ডার #${orderId}`
      );
    }
    if ((m = text.match(/^Points voided for Order #([A-Za-z0-9-]+) \((.+) pts\): (.+)$/))) {
      const [, orderId, pts, reason] = m;
      return t(
        `Points voided for Order #${orderId} (${pts} pts): ${reason}`,
        `ऑर्डर #${orderId} के पॉइंट्स (${pts}) रद्द: ${reason}`,
        `অর্ডার #${orderId}-এর পয়েন্ট (${pts}) বাতিল: ${reason}`
      );
    }
    if ((m = text.match(/^Referral bonus for inviting (.+)$/))) {
      const [, who] = m;
      return t(
        `Referral bonus for inviting ${who}`,
        `${who} को आमंत्रित करने का रेफरल बोनस`,
        `${who}-কে আমন্ত্রণ জানানোর রেফারেল বোনাস`
      );
    }
    if ((m = text.match(/^Welcome bonus for joining via referral from (.+)$/))) {
      const [, who] = m;
      return t(
        `Welcome bonus for joining via referral from ${who}`,
        `${who} के रेफरल से जुड़ने का स्वागत बोनस`,
        `${who}-এর রেফারেলে যোগ দেওয়ার স্বাগত বোনাস`
      );
    }
    if ((m = text.match(/^Manual admin credit: (.+)$/))) {
      const [, reason] = m;
      return t(
        `Manual admin credit: ${reason}`,
        `एडमिन द्वारा दिए गए पॉइंट्स: ${reason}`,
        `অ্যাডমিন থেকে দেওয়া পয়েন্ট: ${reason}`
      );
    }
    if ((m = text.match(/^Refund for rejected redemption approval (.+)$/))) {
      const [, id] = m;
      return t(
        `Refund for rejected redemption approval ${id}`,
        `अस्वीकृत रिडीम अनुरोध ${id} के पॉइंट्स वापस`,
        `বাতিল হওয়া রিডিম অনুরোধ ${id}-এর পয়েন্ট ফেরত`
      );
    }

    return text;
  };

  const translated = translateBase(base);
  if (!verified) return translated;
  return `${translated} ${t('(Verified)', '(सत्यापित)', '(যাচাইকৃত)')}`;
}
