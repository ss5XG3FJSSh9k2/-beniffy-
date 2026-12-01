// Formats English notification titles and bodies into the user's selected language via t(en, hi, bn).
// Notifications remain stored in English in the database.

export function formatNotificationTitle(title, t) {
  if (!title || typeof title !== 'string' || typeof t !== 'function') return title || '';

  if (title === 'New order') return t('New order', 'नया ऑर्डर', 'নতুন অর্ডার');
  if (title === 'New order received') return t('New order received', 'नया ऑर्डर आया है', 'নতুন অর্ডার এসেছে');
  if (title === 'Product out of stock') return t('Product out of stock', 'उत्पाद स्टॉक समाप्त', 'পণ্য স্টক শেষ');
  if (title === 'KYC approved') return t('KYC approved', 'केवाईसी स्वीकृत', 'কেওয়াইসি অনুমোদিত');
  if (title === 'Bill approved') return t('Bill approved', 'बिल स्वीकृत', 'বিল অনুমোদিত');
  if (title === 'Bill rejected') return t('Bill rejected', 'बिल अस्वीकृत', 'বিল প্রত্যাখ্যাত');
  if (title === 'Payout marked paid') return t('Payout marked paid', 'भुगतान चिह्नित', 'পেমেন্ট পরিশোধিত');
  if (title === 'Order cancelled') return t('Order cancelled', 'ऑर्डर रद्द', 'অর্ডার বাতিল');
  if (title === 'New redemption to fulfill') return t('New redemption to fulfill', 'पूरा करने के लिए नया रिडीम', 'সম্পন্ন করার জন্য নতুন রিডিম');
  if (title === 'Dispute resolved') return t('Dispute resolved', 'विवाद सुलझाया गया', 'বিরোধ নিষ্পত্তি হয়েছে');
  if (title === 'Feedback status updated') return t('Feedback status updated', 'फ़ीडबैक स्थिति बदली गई', 'ফিডব্যাকের অবস্থা বদলেছে');

  return title;
}

export function formatNotificationBody(body, t) {
  if (!body || typeof body !== 'string' || typeof t !== 'function') return body || '';

  if (body === 'Your KYC application has been approved') {
    return t(
      'Your KYC application has been approved',
      'आपका केवाईसी आवेदन स्वीकृत हो गया है',
      'আপনার কেওয়াইসি আবেদন অনুমোদিত হয়েছে'
    );
  }
  if (body === 'Cancelled by customer') {
    return t('Cancelled by customer', 'ग्राहक द्वारा रद्द किया गया', 'গ্রাহক দ্বারা বাতিল');
  }

  let m;
  if ((m = body.match(/^Order #([A-Za-z0-9-]+) received$/))) {
    const [, orderId] = m;
    return t(
      `Order #${orderId} received`,
      `ऑर्डर #${orderId} प्राप्त हुआ`,
      `অর্ডার #${orderId} পাওয়া গেছে`
    );
  }
  if ((m = body.match(/^New pickup order ([A-Za-z0-9-]+) received$/))) {
    const [, orderId] = m;
    return t(
      `New pickup order ${orderId} received`,
      `नया पिकअप ऑर्डर ${orderId} प्राप्त हुआ`,
      `নতুন পিকআপ অর্ডার ${orderId} পাওয়া গেছে`
    );
  }
  if ((m = body.match(/^(.+) is out of stock$/))) {
    const [, name] = m;
    return t(
      `${name} is out of stock`,
      `${name} स्टॉक में नहीं है`,
      `${name} স্টকে নেই`
    );
  }
  if ((m = body.match(/^Bill for (.+) approved$/))) {
    const [, name] = m;
    return t(
      `Bill for ${name} approved`,
      `${name} का बिल स्वीकृत हो गया`,
      `${name}-এর বিল অনুমোদিত হয়েছে`
    );
  }
  if ((m = body.match(/^Bill for (.+) rejected: (.+)$/))) {
    const [, name, reason] = m;
    return t(
      `Bill for ${name} rejected: ${reason}`,
      `${name} का बिल अस्वीकृत: ${reason}`,
      `${name}-এর বিল প্রত্যাখ্যাত: ${reason}`
    );
  }
  if ((m = body.match(/^Payout marked paid \(Ref: (.+)\)$/))) {
    const [, ref] = m;
    return t(
      `Payout marked paid (Ref: ${ref})`,
      `भुगतान पूरा चिह्नित किया गया (संदर्भ: ${ref})`,
      `পেমেন্ট পরিশোধিত চিহ্নিত হয়েছে (রেফ: ${ref})`
    );
  }
  if ((m = body.match(/^Customer (.+) \(phone: (.+)\) has redeemed "(.+)"\. Please verify and mark fulfilled in your partner app\. Approval ID: (.+)$/))) {
    const [, custName, custPhone, pkgName, approvalId] = m;
    return t(
      `Customer ${custName} (phone: ${custPhone}) has redeemed "${pkgName}". Please verify and mark fulfilled in your partner app. Approval ID: ${approvalId}`,
      `ग्राहक ${custName} (फ़ोन: ${custPhone}) ने "${pkgName}" रिडीम किया है। कृपया अपने पार्टनर ऐप में जांच कर पूरा चिह्नित करें। स्वीकृति आईडी: ${approvalId}`,
      `গ্রাহক ${custName} (ফোন: ${custPhone}) "${pkgName}" রিডিম করেছেন। অনুগ্রহ করে আপনার পার্টনার অ্যাপে যাচাই করে সম্পন্ন চিহ্নিত করুন। অনুমোদন আইডি: ${approvalId}`
    );
  }
  if ((m = body.match(/^Redemption dispute resolved to (.+)$/))) {
    const [, outcome] = m;
    return t(
      `Redemption dispute resolved to ${outcome}`,
      `रिडीम विवाद का निर्णय: ${outcome}`,
      `রিডিম বিরোধের সিদ্ধান্ত: ${outcome}`
    );
  }
  if ((m = body.match(/^Your feedback status changed to (.+)$/))) {
    const [, status] = m;
    return t(
      `Your feedback status changed to ${status}`,
      `आपके फ़ीडबैक की स्थिति अब ${status} है`,
      `আপনার ফিডব্যাকের অবস্থা এখন ${status}`
    );
  }

  return body;
}

export function formatNotification(notif, t) {
  if (!notif) return { title: '', body: '' };
  return {
    title: formatNotificationTitle(notif.title, t),
    body: formatNotificationBody(notif.body, t)
  };
}
