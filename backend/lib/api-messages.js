// Catalogue of non-admin backend API `message` and sentence `error` strings.
// Admin-only routes under `backend/routes/admin/` are intentionally excluded.

const EXACT_MESSAGES = {
  'CAPTCHA token is missing.': {
    hi: 'CAPTCHA टोकन नहीं मिला।',
    bn: 'CAPTCHA টোকেন পাওয়া যায়নি।'
  },
  'CAPTCHA verification failed or score too low.': {
    hi: 'CAPTCHA सत्यापन विफल रहा। कृपया फिर से प्रयास करें।',
    bn: 'CAPTCHA যাচাই ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
  },
  'Phone or email is required': {
    hi: 'फ़ोन नंबर या ईमेल आवश्यक है',
    bn: 'ফোন নম্বর বা ইমেল প্রয়োজন'
  },
  'Invalid email format': {
    hi: 'अमान्य ईमेल पता',
    bn: 'অবৈধ ইমেল ঠিকানা'
  },
  'Too many login attempts. Try again in 15 minutes.': {
    hi: 'बहुत अधिक लॉगिन प्रयास। 15 मिनट बाद पुनः प्रयास करें।',
    bn: 'অনেকবার লগইন চেষ্টা করা হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।'
  },
  'No email address registered for this account': {
    hi: 'इस खाते के लिए कोई ईमेल पता पंजीकृत नहीं है',
    bn: 'এই অ্যাকাউন্টের জন্য কোনো ইমেল ঠিকানা নিবন্ধিত নেই'
  },
  'This account does not have a registered email address.': {
    hi: 'इस खाते में कोई ईमेल पता पंजीकृत नहीं है।',
    bn: 'এই অ্যাকাউন্টে কোনো ইমেল ঠিকানা নিবন্ধিত নেই।'
  },
  'OTP sent by email': {
    hi: 'ईमेल द्वारा OTP भेजा गया',
    bn: 'ইমেলের মাধ্যমে OTP পাঠানো হয়েছে'
  },
  'Failed to send verification email': {
    hi: 'सत्यापन ईमेल भेजने में विफल',
    bn: 'যাচাইকরণ ইমেল পাঠানো যায়নি'
  },
  'OTP sent via SMS': {
    hi: 'SMS द्वारा OTP भेजा गया',
    bn: 'SMS-এর মাধ্যমে OTP পাঠানো হয়েছে'
  },
  'SMS template not approved on DLT': {
    hi: 'SMS टेम्पलेट DLT पर स्वीकृत नहीं है',
    bn: 'SMS টেমপ্লেট DLT-তে অনুমোদিত নয়'
  },
  'Choose a region.': {
    hi: 'क्षेत्र चुनें।',
    bn: 'অঞ্চল নির্বাচন করুন।'
  },
  'Invalid region': {
    hi: 'अमान्य क्षेत्र',
    bn: 'অবৈধ অঞ্চল'
  },
  'Region does not exist.': {
    hi: 'यह क्षेत्र मौजूद नहीं है।',
    bn: 'এই অঞ্চলটি নেই।'
  },
  'Phone already registered': {
    hi: 'यह फ़ोन नंबर पहले से पंजीकृत है',
    bn: 'এই ফোন নম্বরটি আগেই নিবন্ধিত আছে'
  },
  'Invalid cable partner': {
    hi: 'अमान्य केबल पार्टनर',
    bn: 'অবৈধ কেবিল পার্টনার'
  },
  'Cable partner does not serve customer region': {
    hi: 'केबल पार्टनर इस ग्राहक क्षेत्र में सेवा नहीं देता',
    bn: 'কেবিল পার্টনার গ্রাহকের অঞ্চলে পরিষেবা দেন না'
  },
  'Invalid broadband partner': {
    hi: 'अमान्य ब्रॉडबैंड पार्टनर',
    bn: 'অবৈধ ব্রডব্যান্ড পার্টনার'
  },
  'Broadband partner does not serve customer region': {
    hi: 'ब्रॉडबैंड पार्टनर इस ग्राहक क्षेत्र में सेवा नहीं देता',
    bn: 'ব্রডব্যান্ড পার্টনার গ্রাহকের অঞ্চলে পরিষেবা দেন না'
  },
  'Phone/Email and OTP are required': {
    hi: 'फ़ोन/ईमेल और OTP आवश्यक हैं',
    bn: 'ফোন/ইমেল এবং OTP প্রয়োজন'
  },
  'Invalid or expired OTP': {
    hi: 'अमान्य या समाप्त OTP',
    bn: 'অবৈধ বা মেয়াদোত্তীর্ণ OTP'
  },
  'Invalid expected_role parameter': {
    hi: 'अमान्य भूमिका पैरामीटर',
    bn: 'অবৈধ ভূমিকা প্যারামিটার'
  },
  'Too many failed attempts. Try again later.': {
    hi: 'बहुत अधिक विफल प्रयास। कृपया बाद में पुनः प्रयास करें।',
    bn: 'অনেকবার ব্যর্থ চেষ্টা হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।'
  },
  'This account is not registered as an administrator.': {
    hi: 'यह खाता एडमिन के रूप में पंजीकृत नहीं है।',
    bn: 'এই অ্যাকাউন্টটি অ্যাডমিন হিসেবে নিবন্ধিত নয়।'
  },
  'No account found': {
    hi: 'कोई खाता नहीं मिला',
    bn: 'কোনো অ্যাকাউন্ট পাওয়া যায়নি'
  },
  'Account is deactivated. Contact admin.': {
    hi: 'खाता निष्क्रिय है। एडमिन से संपर्क करें।',
    bn: 'অ্যাকাউন্ট নিষ্ক্রিয় করা হয়েছে। অ্যাডমিনের সাথে যোগাযোগ করুন।'
  },
  'No token provided': {
    hi: 'कोई टोकन नहीं मिला',
    bn: 'কোনো টোকেন দেওয়া হয়নি'
  },
  'Empty token': {
    hi: 'खाली टोकन',
    bn: 'খালি টোকেন'
  },
  'Invalid or expired token': {
    hi: 'अमान्य या समाप्त टोकन',
    bn: 'অবৈধ বা মেয়াদোত্তীর্ণ টোকেন'
  },
  'User not found': {
    hi: 'उपयोगकर्ता नहीं मिला',
    bn: 'ব্যবহারকারী পাওয়া যায়নি'
  },
  'Account is deactivated': {
    hi: 'खाता निष्क्रिय है',
    bn: 'অ্যাকাউন্ট নিষ্ক্রিয় করা হয়েছে'
  },
  'Name, phone, and region are required': {
    hi: 'नाम, फ़ोन और क्षेत्र आवश्यक हैं',
    bn: 'নাম, ফোন এবং অঞ্চল প্রয়োজন'
  },
  'An account with this phone number already exists': {
    hi: 'इस फ़ोन नंबर से पहले से एक खाता मौजूद है',
    bn: 'এই ফোন নম্বরে আগেই একটি অ্যাকাউন্ট আছে'
  },
  'Invalid referral code': {
    hi: 'अमान्य रेफरल कोड',
    bn: 'অবৈধ রেফারেল কোড'
  },
  'Cable partner invalid or does not serve region': {
    hi: 'केबल पार्टनर अमान्य है या इस क्षेत्र में सेवा नहीं देता',
    bn: 'কেবিল পার্টনার অবৈধ বা এই অঞ্চলে পরিষেবা দেন না'
  },
  'Broadband partner invalid or does not serve region': {
    hi: 'ब्रॉडबैंड पार्टनर अमान्य है या इस क्षेत्र में सेवा नहीं देता',
    bn: 'ব্রডব্যান্ড পার্টনার অবৈধ বা এই অঞ্চলে পরিষেবা দেন না'
  },
  'All fields are required': {
    hi: 'सभी फ़ील्ड आवश्यक हैं',
    bn: 'সব ঘর পূরণ করা প্রয়োজন'
  },
  'Aadhaar must be 12 digits': {
    hi: 'आधार 12 अंकों का होना चाहिए',
    bn: 'আধার নম্বর ১২ সংখ্যার হতে হবে'
  },
  'Enter a valid 10-character PAN (e.g. ABCDE1234F)': {
    hi: 'मान्य 10-अक्षर का PAN दर्ज करें (जैसे ABCDE1234F)',
    bn: 'সঠিক ১০ অক্ষরের PAN লিখুন (যেমন ABCDE1234F)'
  },
  'Voter ID must be 10 letters and digits': {
    hi: 'वोटर आईडी 10 अक्षरों और अंकों का होना चाहिए',
    bn: 'ভোটার আইডি ১০ অক্ষর ও সংখ্যার হতে হবে'
  },
  'Driving licence must be up to 16 letters and digits': {
    hi: 'ड्राइविंग लाइसेंस अधिकतम 16 अक्षरों और अंकों का होना चाहिए',
    bn: 'ড্রাইভিং লাইসেন্স সর্বোচ্চ ১৬ অক্ষর ও সংখ্যার হতে হবে'
  },
  'Document ID must be up to 20 characters': {
    hi: 'दस्तावेज़ आईडी अधिकतम 20 अक्षरों का होना चाहिए',
    bn: 'নথির আইডি সর্বোচ্চ ২০ অক্ষরের হতে হবে'
  },
  'This phone number is already registered as a stockist. Use a different number.': {
    hi: 'यह फ़ोन नंबर पहले से दुकानदार के रूप में पंजीकृत है। कृपया दूसरा नंबर उपयोग करें।',
    bn: 'এই ফোন নম্বরটি আগেই দোকানদার হিসেবে নিবন্ধিত। অন্য একটি নম্বর ব্যবহার করুন।'
  },
  'This application cannot be processed. Contact support.': {
    hi: 'यह आवेदन संसाधित नहीं किया जा सकता। सहायता से संपर्क करें।',
    bn: 'এই আবেদনটি প্রক্রিয়া করা যাচ্ছে না। সহায়তায় যোগাযোগ করুন।'
  },
  'Registration submitted. Awaiting admin approval.': {
    hi: 'पंजीकरण जमा हो गया। एडमिन की स्वीकृति की प्रतीक्षा है।',
    bn: 'নিবন্ধন জমা হয়েছে। অ্যাডমিনের অনুমোদনের অপেক্ষায় আছে।'
  },
  'Bill photo key required': {
    hi: 'बिल फोटो कुंजी आवश्यक है',
    bn: 'বিল ছবির কী প্রয়োজন'
  },
  'Authentication required': {
    hi: 'लॉगिन आवश्यक है',
    bn: 'লগইন করা প্রয়োজন'
  },
  'Bill photo not found': {
    hi: 'बिल फोटो नहीं मिला',
    bn: 'বিলের ছবি পাওয়া যায়নি'
  },
  'Bill photo not found.': {
    hi: 'बिल फोटो नहीं मिला।',
    bn: 'বিলের ছবি পাওয়া যায়নি।'
  },
  'User ID and new phone number are required': {
    hi: 'उपयोगकर्ता आईडी और नया फ़ोन नंबर आवश्यक हैं',
    bn: 'ব্যবহারকারী আইডি এবং নতুন ফোন নম্বর প্রয়োজন'
  },
  'Phone number already registered': {
    hi: 'फ़ोन नंबर पहले से पंजीकृत है',
    bn: 'ফোন নম্বরটি আগেই নিবন্ধিত আছে'
  },
  'OTP sent to both phone numbers': {
    hi: 'दोनों फ़ोन नंबरों पर OTP भेजा गया',
    bn: 'দুটি ফোন নম্বরেই OTP পাঠানো হয়েছে'
  },
  'User ID and new phone are required': {
    hi: 'उपयोगकर्ता आईडी और नया फ़ोन आवश्यक हैं',
    bn: 'ব্যবহারকারী আইডি এবং নতুন ফোন প্রয়োজন'
  },
  'Both OTPs are required': {
    hi: 'दोनों OTP आवश्यक हैं',
    bn: 'উভয় OTP প্রয়োজন'
  },
  'Too many attempts.': {
    hi: 'बहुत अधिक प्रयास।',
    bn: 'অনেকবার চেষ্টা করা হয়েছে।'
  },
  'Phone number updated successfully': {
    hi: 'फ़ोन नंबर सफलतापूर्वक अपडेट हो गया',
    bn: 'ফোন নম্বর সফলভাবে আপডেট হয়েছে'
  },
  'User ID and new region ID are required': {
    hi: 'उपयोगकर्ता आईडी और नया क्षेत्र आवश्यक हैं',
    bn: 'ব্যবহারকারী আইডি এবং নতুন অঞ্চল প্রয়োজন'
  },
  'Region updated successfully.': {
    hi: 'क्षेत्र सफलतापूर्वक अपडेट हो गया।',
    bn: 'অঞ্চল সফলভাবে আপডেট হয়েছে।'
  },
  'customer_user_id is required': {
    hi: 'ग्राहक आईडी आवश्यक है',
    bn: 'গ্রাহক আইডি প্রয়োজন'
  },
  'Customer not found': {
    hi: 'ग्राहक नहीं मिला',
    bn: 'গ্রাহক পাওয়া যায়নি'
  },
  'region_id is required': {
    hi: 'क्षेत्र आईडी आवश्यक है',
    bn: 'অঞ্চল আইডি প্রয়োজন'
  },
  'Redemption approval not found': {
    hi: 'रिडेम्पशन स्वीकृति नहीं मिली',
    bn: 'রিডেম্পশন অনুমোদন পাওয়া যায়নি'
  },
  'Order ID and rating are required.': {
    hi: 'ऑर्डर आईडी और रेटिंग आवश्यक हैं।',
    bn: 'অর্ডার আইডি এবং রেটিং প্রয়োজন।'
  },
  'Order not found': {
    hi: 'ऑर्डर नहीं मिला',
    bn: 'অর্ডার পাওয়া যায়নি'
  },
  'Shop not found for stockist': {
    hi: 'दुकानदार की दुकान नहीं मिली',
    bn: 'দোকানদারের দোকান পাওয়া যায়নি'
  },
  'Forbidden: order does not belong to your shop': {
    hi: 'अनुमति नहीं: यह ऑर्डर आपकी दुकान का नहीं है',
    bn: 'অনুমতি নেই: এই অর্ডারটি আপনার দোকানের নয়'
  },
  'Forbidden: order does not belong to you': {
    hi: 'अनुमति नहीं: यह ऑर्डर आपका नहीं है',
    bn: 'অনুমতি নেই: এই অর্ডারটি আপনার নয়'
  },
  'Target customer ID is required': {
    hi: 'ग्राहक आईडी आवश्यक है',
    bn: 'গ্রাহক আইডি প্রয়োজন'
  },
  'Reporter customer ID is required': {
    hi: 'रिपोर्टर ग्राहक आईडी आवश्यक है',
    bn: 'রিপোর্টার গ্রাহক আইডি প্রয়োজন'
  },
  'Target stockist ID is required': {
    hi: 'दुकानदार आईडी आवश्यक है',
    bn: 'দোকানদার আইডি প্রয়োজন'
  },
  'Target ID is required': {
    hi: 'लक्ष्य आईडी आवश्यक है',
    bn: 'লক্ষ্য আইডি প্রয়োজন'
  },
  'Stockist not found': {
    hi: 'दुकानदार नहीं मिला',
    bn: 'দোকানদার পাওয়া যায়নি'
  },
  'Subject is required': {
    hi: 'विषय आवश्यक है',
    bn: 'বিষয় প্রয়োজন'
  },
  'Description must be at least 20 characters long': {
    hi: 'विवरण कम से कम 20 अक्षरों का होना चाहिए',
    bn: 'বিবরণ কমপক্ষে ২০ অক্ষরের হতে হবে'
  },
  'KYC document photo not found': {
    hi: 'KYC दस्तावेज़ फोटो नहीं मिला',
    bn: 'KYC নথির ছবি পাওয়া যায়নি'
  },
  'Invalid redemption parameters': {
    hi: 'अमान्य रिडेम्पशन विवरण',
    bn: 'অবৈধ রিডেম্পশন তথ্য'
  },
  'Generic rewards are applied as coupons at checkout.': {
    hi: 'सामान्य इनाम चेकआउट पर कूपन के रूप में लागू होते हैं।',
    bn: 'সাধারণ পুরস্কারগুলি চেকআউটে কুপন হিসেবে প্রয়োগ হয়।'
  },
  'Package missing or inactive': {
    hi: 'पैकेज उपलब्ध नहीं है या निष्क्रिय है',
    bn: 'প্যাকেজটি নেই বা নিষ্ক্রিয়'
  },
  'Already redeemed': {
    hi: 'पहले ही रिडीम किया जा चुका है',
    bn: 'আগেই রিডিম করা হয়েছে'
  },
  'Invalid redemption type.': {
    hi: 'अमान्य रिडेम्पशन प्रकार।',
    bn: 'অবৈধ রিডেম্পশন ধরন।'
  },
  'Insufficient points balance': {
    hi: 'पर्याप्त पॉइंट्स नहीं हैं',
    bn: 'পর্যাপ্ত পয়েন্ট নেই'
  },
  'Points successfully queued for redemption.': {
    hi: 'रिडेम्पशन के लिए पॉइंट्स सफलतापूर्वक कतार में रखे गए।',
    bn: 'রিডেম্পশনের জন্য পয়েন্ট সফলভাবে জমা হয়েছে।'
  },
  'customerId parameter or query is required': {
    hi: 'ग्राहक आईडी आवश्यक है',
    bn: 'গ্রাহক আইডি প্রয়োজন'
  },
  'Internal server error': {
    hi: 'सर्वर में आंतरिक त्रुटि',
    bn: 'সার্ভারে অভ্যন্তরীণ ত্রুটি'
  },
  'Notification not found': {
    hi: 'सूचना नहीं मिली',
    bn: 'বিজ্ঞপ্তি পাওয়া যায়নি'
  },
  'Invalid order request': {
    hi: 'अमान्य ऑर्डर अनुरोध',
    bn: 'অবৈধ অর্ডার অনুরোধ'
  },
  'Invalid fulfillment type': {
    hi: 'अमान्य डिलीवरी/पिकअप प्रकार',
    bn: 'অবৈধ ডেলিভারি/পিকআপ ধরন'
  },
  'Multi-store orders are pickup only. Please switch to Store Pickup.': {
    hi: 'एक से ज़्यादा दुकानों के ऑर्डर केवल पिकअप के लिए हैं। कृपया दुकान से पिकअप चुनें।',
    bn: 'একাধিক দোকানের অর্ডার শুধু পিকআপের জন্য। দয়া করে দোকান থেকে পিকআপ বেছে নিন।'
  },
  'Delivery address is required for home delivery (minimum 5 characters).': {
    hi: 'होम डिलीवरी के लिए पता आवश्यक है (कम से कम 5 अक्षर)।',
    bn: 'হোম ডেলিভারির জন্য ঠিকানা প্রয়োজন (কমপক্ষে ৫ অক্ষর)।'
  },
  'Pickup slot is required for store order. Please select a time slot.': {
    hi: 'दुकान से पिकअप के लिए समय चुनना आवश्यक है। कृपया एक स्लॉट चुनें।',
    bn: 'দোকান থেকে পিকআপের জন্য সময় বেছে নেওয়া প্রয়োজন। দয়া করে একটি সময় বেছে নিন।'
  },
  'Prepaid pickup is restricted due to excessive no-shows. Please choose Home Delivery (COD).': {
    hi: 'अधिक नो-शो के कारण प्रीपेड पिकअप प्रतिबंधित है। कृपया होम डिलीवरी (COD) चुनें।',
    bn: 'অতিরিক্ত নো-শো-এর কারণে প্রিপেইড পিকআপ বন্ধ আছে। দয়া করে হোম ডেলিভারি (COD) বেছে নিন।'
  },
  'Invalid payment method': {
    hi: 'अमान्य भुगतान तरीका',
    bn: 'অবৈধ পেমেন্ট পদ্ধতি'
  },
  'Already used': {
    hi: 'पहले ही उपयोग किया जा चुका है',
    bn: 'আগেই ব্যবহার করা হয়েছে'
  },
  'Available again in N days': {
    hi: 'कुछ दिनों में फिर उपलब्ध होगा',
    bn: 'কিছুদিন পর আবার পাওয়া যাবে'
  },
  'Each store entry must have a stockistId and items': {
    hi: 'हर दुकान के ऑर्डर में दुकान और सामान होना आवश्यक है',
    bn: 'প্রতিটি দোকানের অর্ডারে দোকান ও পণ্য থাকা প্রয়োজন'
  },
  'Missing productId': {
    hi: 'उत्पाद आईडी नहीं मिली',
    bn: 'পণ্য আইডি পাওয়া যায়নি'
  },
  'Invalid quantity': {
    hi: 'अमान्य मात्रा',
    bn: 'অবৈধ পরিমাণ'
  },
  'This shop is no longer accepting orders.': {
    hi: 'यह दुकान अब ऑर्डर नहीं ले रही है।',
    bn: 'এই দোকানটি এখন আর অর্ডার নিচ্ছে না।'
  },
  'This shop is currently closed and not accepting orders.': {
    hi: 'यह दुकान अभी बंद है और ऑर्डर नहीं ले रही है।',
    bn: 'এই দোকানটি এখন বন্ধ আছে এবং অর্ডার নিচ্ছে না।'
  },
  'One or more items are no longer available.': {
    hi: 'एक या अधिक आइटम अब उपलब्ध नहीं हैं।',
    bn: 'এক বা একাধিক জিনিস এখন আর পাওয়া যাচ্ছে না।'
  },
  'Home delivery is not available for this shop yet.': {
    hi: 'इस दुकान के लिए अभी होम डिलीवरी उपलब्ध नहीं है।',
    bn: 'এই দোকানের জন্য এখনো হোম ডেলিভারি চালু হয়নি।'
  },
  'Order total must be positive': {
    hi: 'ऑर्डर की कुल राशि शून्य से अधिक होनी चाहिए',
    bn: 'অর্ডারের মোট মূল্য শূন্যের বেশি হতে হবে'
  },
  'Invalid sync payload': {
    hi: 'अमान्य सिंक डेटा',
    bn: 'অবৈধ সিঙ্ক ডেটা'
  },
  'Invalid update': {
    hi: 'अमान्य अपडेट',
    bn: 'অবৈধ আপডেট'
  },
  'Not authorized for this order': {
    hi: 'इस ऑर्डर के लिए अनुमति नहीं है',
    bn: 'এই অর্ডারের জন্য অনুমতি নেই'
  },
  'Invalid order status': {
    hi: 'अमान्य ऑर्डर स्थिति',
    bn: 'অবৈধ অর্ডার অবস্থা'
  },
  'Direct transition blocked. PIN verification required for handoff completion.': {
    hi: 'सीधा बदलाव संभव नहीं। ऑर्डर पूरा करने के लिए PIN सत्यापन आवश्यक है।',
    bn: 'সরাসরি পরিবর্তন বন্ধ। অর্ডার সম্পন্ন করতে PIN যাচাই প্রয়োজন।'
  },
  'Invalid PIN': {
    hi: 'अमान्य PIN',
    bn: 'অবৈধ PIN'
  },
  'Cancellation locked. Stockists can only cancel orders in CONFIRMING or PENDING states.': {
    hi: 'रद्द करना बंद है। दुकानदार केवल नए या लंबित ऑर्डर ही रद्द कर सकते हैं।',
    bn: 'বাতিল করা বন্ধ। দোকানদার কেবল নতুন বা অপেক্ষমাণ অর্ডারই বাতিল করতে পারেন।'
  },
  'Payment method required (CASH or UPI)': {
    hi: 'भुगतान तरीका चुनें (नकद या UPI)',
    bn: 'পেমেন্ট পদ্ধতি প্রয়োজন (নগদ বা UPI)'
  },
  'Order is already completed or cancelled': {
    hi: 'ऑर्डर पहले ही पूरा हो चुका है या रद्द हो चुका है',
    bn: 'অর্ডারটি আগেই সম্পন্ন বা বাতিল হয়েছে'
  },
  'Order is ready or out for delivery, cancellation locked': {
    hi: 'ऑर्डर तैयार है या डिलीवरी के लिए निकल चुका है, अब रद्द नहीं हो सकता',
    bn: 'অর্ডার তৈরি বা ডেলিভারির জন্য বেরিয়ে গেছে, এখন বাতিল করা যাবে না'
  },
  'Cancellation window has closed. You can no longer cancel this order.': {
    hi: 'रद्द करने का समय समाप्त हो गया है। अब आप यह ऑर्डर रद्द नहीं कर सकते।',
    bn: 'বাতিল করার সময় শেষ হয়ে গেছে। আপনি আর এই অর্ডার বাতিল করতে পারবেন না।'
  },
  'Order status does not allow cancellation': {
    hi: 'ऑर्डर की वर्तमान स्थिति में रद्द करना संभव नहीं है',
    bn: 'অর্ডারের বর্তমান অবস্থায় বাতিল করা সম্ভব নয়'
  },
  'action must be RESCHEDULE or CANCEL': {
    hi: 'कार्रवाई RESCHEDULE या CANCEL होनी चाहिए',
    bn: 'পদক্ষেপটি RESCHEDULE বা CANCEL হতে হবে'
  },
  'No-show actions are only available for orders ready for pickup.': {
    hi: 'नो-शो विकल्प केवल पिकअप के लिए तैयार ऑर्डर पर उपलब्ध हैं।',
    bn: 'নো-শো পদক্ষেপ কেবল পিকআপের জন্য তৈরি অর্ডারেই পাওয়া যায়।'
  },
  'Reschedule already used. You may only reschedule once.': {
    hi: 'समय बदलने का विकल्प पहले ही उपयोग हो चुका है। आप केवल एक बार बदल सकते हैं।',
    bn: 'সময় পরিবর্তনের সুযোগ আগেই ব্যবহার করা হয়েছে। আপনি কেবল একবারই সময় বদলাতে পারেন।'
  },
  'newSlot is required for reschedule': {
    hi: 'समय बदलने के लिए नया स्लॉट चुनना आवश्यक है',
    bn: 'সময় বদলাতে নতুন স্লট নির্বাচন করা প্রয়োজন'
  },
  'Incorrect pickup verification PIN.': {
    hi: 'पिकअप सत्यापन PIN गलत है।',
    bn: 'পিকআপ যাচাইকরণ PIN ভুল।'
  },
  'Already switched to delivery. Cannot switch back.': {
    hi: 'पहले ही डिलीवरी में बदला जा चुका है। वापस नहीं बदला जा सकता।',
    bn: 'আগেই ডেলিভারিতে পরিবর্তন করা হয়েছে। আর ফেরত যাওয়া যাবে না।'
  },
  'Fulfillment is locked once the order is ready.': {
    hi: 'ऑर्डर तैयार होने के बाद डिलीवरी/पिकअप तरीका नहीं बदला जा सकता।',
    bn: 'অর্ডার তৈরি হয়ে গেলে ডেলিভারি/পিকআপের ধরন বদলানো যায় না।'
  },
  'Invalid parameters.': {
    hi: 'अमान्य विवरण।',
    bn: 'অবৈধ তথ্য।'
  },
  'Pickup slot is locked once the order is ready for pickup.': {
    hi: 'ऑर्डर पिकअप के लिए तैयार होने के बाद समय स्लॉट नहीं बदला जा सकता।',
    bn: 'অর্ডার পিকআপের জন্য তৈরি হয়ে গেলে সময় স্লট বদলানো যায় না।'
  },
  'Cannot set pickup slot for delivery orders.': {
    hi: 'डिलीवरी ऑर्डर के लिए पिकअप स्लॉट सेट नहीं किया जा सकता।',
    bn: 'ডেলিভারি অর্ডারের জন্য পিকআপ স্লট সেট করা যায় না।'
  },
  'Password must be at least 8 characters long.': {
    hi: 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।',
    bn: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।'
  },
  'Password set successfully.': {
    hi: 'पासवर्ड सफलतापूर्वक सेट हो गया।',
    bn: 'পাসওয়ার্ড সফলভাবে সেট হয়েছে।'
  },
  'Email and password are required': {
    hi: 'ईमेल और पासवर्ड आवश्यक हैं',
    bn: 'ইমেল এবং পাসওয়ার্ড প্রয়োজন'
  },
  'Invalid credentials': {
    hi: 'अमान्य लॉगिन विवरण',
    bn: 'ভুল লগইন তথ্য'
  },
  'Phone number is required': {
    hi: 'फ़ोन नंबर आवश्यक है',
    bn: 'ফোন নম্বর প্রয়োজন'
  },
  'Too many OTP requests. Try again later.': {
    hi: 'बहुत अधिक OTP अनुरोध। कृपया बाद में प्रयास करें।',
    bn: 'অনেকবার OTP চাওয়া হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।'
  },
  'OTP sent successfully if phone is registered.': {
    hi: 'यदि फ़ोन नंबर पंजीकृत है, तो OTP भेज दिया गया है।',
    bn: 'ফোন নম্বর নিবন্ধিত থাকলে OTP পাঠানো হয়েছে।'
  },
  'Phone and OTP are required': {
    hi: 'फ़ोन और OTP आवश्यक हैं',
    bn: 'ফোন এবং OTP প্রয়োজন'
  },
  'Invalid OTP': {
    hi: 'अमान्य OTP',
    bn: 'অবৈধ OTP'
  },
  'Too many failed attempts.': {
    hi: 'बहुत अधिक विफल प्रयास।',
    bn: 'অনেকবার ব্যর্থ চেষ্টা হয়েছে।'
  },
  'Invalid credentials or OTP': {
    hi: 'अमान्य विवरण या OTP',
    bn: 'ভুল তথ্য বা OTP'
  },
  'Complete setup to continue': {
    hi: 'आगे बढ़ने के लिए सेटअप पूरा करें',
    bn: 'এগিয়ে যেতে সেটআপ সম্পূর্ণ করুন'
  },
  'Authorization setup token required': {
    hi: 'सेटअप टोकन आवश्यक है',
    bn: 'সেটআপ টোকেন প্রয়োজন'
  },
  'Invalid or expired setup token': {
    hi: 'अमान्य या समाप्त सेटअप टोकन',
    bn: 'অবৈধ বা মেয়াদোত্তীর্ণ সেটআপ টোকেন'
  },
  'Invalid setup token': {
    hi: 'अमान्य सेटअप टोकन',
    bn: 'অবৈধ সেটআপ টোকেন'
  },
  'Password must be at least 8 characters long': {
    hi: 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए',
    bn: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে'
  },
  'Email is already registered': {
    hi: 'ईमेल पहले से पंजीकृत है',
    bn: 'ইমেলটি আগেই নিবন্ধিত আছে'
  },
  'Email is required': {
    hi: 'ईमेल आवश्यक है',
    bn: 'ইমেল প্রয়োজন'
  },
  'Email service unavailable': {
    hi: 'ईमेल सेवा उपलब्ध नहीं है',
    bn: 'ইমেল পরিষেবা উপলব্ধ নয়'
  },
  'If email exists, a password reset link has been sent.': {
    hi: 'यदि ईमेल पंजीकृत है, तो पासवर्ड रीसेट लिंक भेजा गया है।',
    bn: 'ইমেল নিবন্ধিত থাকলে পাসওয়ার্ড রিসেট লিঙ্ক পাঠানো হয়েছে।'
  },
  'Invalid token or password too short (min 8 characters).': {
    hi: 'अमान्य टोकन या पासवर्ड बहुत छोटा है (कम से कम 8 अक्षर)।',
    bn: 'অবৈধ টোকেন বা পাসওয়ার্ড খুব ছোট (কমপক্ষে ৮ অক্ষর)।'
  },
  'Password reset successfully.': {
    hi: 'पासवर्ड सफलतापूर्वक रीसेट हो गया।',
    bn: 'পাসওয়ার্ড সফলভাবে রিসেট হয়েছে।'
  },
  'Unauthorized or invalid session': {
    hi: 'अनधिकृत या अमान्य सत्र',
    bn: 'অননুমোদিত বা অবৈধ সেশন'
  },
  'Name and phone are required': {
    hi: 'नाम और फ़ोन आवश्यक हैं',
    bn: 'নাম এবং ফোন প্রয়োজন'
  },
  'Display name cannot exceed 100 characters.': {
    hi: 'प्रदर्शन नाम 100 अक्षरों से अधिक नहीं हो सकता।',
    bn: 'প্রদর্শিত নাম ১০০ অক্ষরের বেশি হতে পারে না।'
  },
  'Address cannot exceed 300 characters.': {
    hi: 'पता 300 अक्षरों से अधिक नहीं हो सकता।',
    bn: 'ঠিকানা ৩০০ অক্ষরের বেশি হতে পারে না।'
  },
  'Partner or user record not found': {
    hi: 'पार्टनर या उपयोगकर्ता रिकॉर्ड नहीं मिला',
    bn: 'পার্টনার বা ব্যবহারকারীর রেকর্ড পাওয়া যায়নি'
  },
  'Email already registered': {
    hi: 'ईमेल पहले से पंजीकृत है',
    bn: 'ইমেলটি আগেই নিবন্ধিত আছে'
  },
  'An unexpected error occurred. Please try again later.': {
    hi: 'एक अनपेक्षित त्रुटि हुई। कृपया बाद में पुनः प्रयास करें।',
    bn: 'একটি অপ্রত্যাশিত ত্রুটি হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।'
  },
  'description must be at least 20 characters': {
    hi: 'विवरण कम से कम 20 अक्षरों का होना चाहिए',
    bn: 'বিবরণ কমপক্ষে ২০ অক্ষরের হতে হবে'
  },
  'linked_redemption_approval_id is required for REDEMPTION linked_type': {
    hi: 'रिडेम्पशन चुनना आवश्यक है',
    bn: 'রিডেম্পশন নির্বাচন করা প্রয়োজন'
  },
  'Forbidden: linked redemption does not belong to this partner': {
    hi: 'अनुमति नहीं: यह रिडेम्पशन इस पार्टनर का नहीं है',
    bn: 'অনুমতি নেই: এই রিডেম্পশনটি এই পার্টনারের নয়'
  },
  'notification_ids array or mark_all flag required': {
    hi: 'सूचना आईडी आवश्यक है',
    bn: 'বিজ্ঞপ্তি আইডি প্রয়োজন'
  },
  'Forbidden: notification does not belong to your partner account': {
    hi: 'अनुमति नहीं: यह सूचना आपके पार्टनर खाते की नहीं है',
    bn: 'অনুমতি নেই: এই বিজ্ঞপ্তিটি আপনার পার্টনার অ্যাকাউন্টের নয়'
  },
  'Cannot create package for a different partner': {
    hi: 'दूसरे पार्टनर के लिए पैकेज नहीं बनाया जा सकता',
    bn: 'অন্য পার্টনারের জন্য প্যাকেজ তৈরি করা যাবে না'
  },
  'Service type must match one of partner service_types': {
    hi: 'सेवा प्रकार पार्टनर की सेवाओं से मेल खाना चाहिए',
    bn: 'পরিষেবার ধরন পার্টনারের পরিষেবার সাথে মিলতে হবে'
  },
  'At least one active region is required for this package': {
    hi: 'इस पैकेज के लिए कम से कम एक सक्रिय क्षेत्र आवश्यक है',
    bn: 'এই প্যাকেজের জন্য কমপক্ষে একটি সক্রিয় অঞ্চল প্রয়োজন'
  },
  'Every active_region must be an active region served by partner for this service_type': {
    hi: 'चुने गए सभी क्षेत्र इस सेवा के लिए पार्टनर द्वारा सक्रिय होने चाहिए',
    bn: 'নির্বাচিত প্রতিটি অঞ্চল এই পরিষেবার জন্য পার্টনারের সক্রিয় অঞ্চল হতে হবে'
  },
  'Cost to Partner must be less than Face Value': {
    hi: 'पार्टनर लागत अंकित मूल्य से कम होनी चाहिए',
    bn: 'পার্টনারের খরচ ফেস ভ্যালুর চেয়ে কম হতে হবে'
  },
  'Duration required for paid/promotional packages': {
    hi: 'पैकेज की अवधि आवश्यक है',
    bn: 'প্যাকেজের সময়কাল প্রয়োজন'
  },
  'Package not found': {
    hi: 'पैकेज नहीं मिला',
    bn: 'প্যাকেজ পাওয়া যায়নি'
  },
  'Reason must be at least 10 characters long': {
    hi: 'कारण कम से कम 10 अक्षरों का होना चाहिए',
    bn: 'কারণ কমপক্ষে ১০ অক্ষরের হতে হবে'
  },
  'region_id and service_types are required': {
    hi: 'क्षेत्र और सेवा प्रकार आवश्यक हैं',
    bn: 'অঞ্চল এবং পরিষেবার ধরন প্রয়োজন'
  },
  'One or more service_types not supported by partner': {
    hi: 'एक या अधिक सेवाएं पार्टनर द्वारा समर्थित नहीं हैं',
    bn: 'এক বা একাধিক পরিষেবা পার্টনার দ্বারা সমর্থিত নয়'
  },
  'region_id does not exist': {
    hi: 'यह क्षेत्र मौजूद नहीं है',
    bn: 'এই অঞ্চলটি নেই'
  },
  'Region mapping already exists for all provided service_types': {
    hi: 'इन सभी सेवाओं के लिए यह क्षेत्र पहले से जुड़ा है',
    bn: 'এই সব পরিষেবার জন্য অঞ্চলটি আগেই যুক্ত আছে'
  },
  'Region mapping not found': {
    hi: 'क्षेत्र मैपिंग नहीं मिली',
    bn: 'অঞ্চল ম্যাপিং পাওয়া যায়নি'
  },
  'Forbidden: region mapping does not belong to your partner account': {
    hi: 'अनुमति नहीं: यह क्षेत्र आपके पार्टनर खाते का नहीं है',
    bn: 'অনুমতি নেই: এই অঞ্চলটি আপনার পার্টনার অ্যাকাউন্টের নয়'
  },
  'Cannot delete region referenced by packages': {
    hi: 'पैकेज में उपयोग हो रहे क्षेत्र को हटाया नहीं जा सकता',
    bn: 'প্যাকেজে ব্যবহৃত অঞ্চল মুছে ফেলা যাবে না'
  },
  'Not found': {
    hi: 'नहीं मिला',
    bn: 'পাওয়া যায়নি'
  },
  'Missing order_id': {
    hi: 'ऑर्डर आईडी नहीं मिली',
    bn: 'অর্ডার আইডি পাওয়া যায়নি'
  },
  'Cannot fail an order that is already paid': {
    hi: 'पहले से भुगतान किए गए ऑर्डर को विफल नहीं किया जा सकता',
    bn: 'আগেই পেমেন্ট হয়ে যাওয়া অর্ডার ব্যর্থ করা যাবে না'
  },
  'Signature verification failed': {
    hi: 'हस्ताक्षर सत्यापन विफल रहा',
    bn: 'স্বাক্ষর যাচাই ব্যর্থ হয়েছে'
  },
  'Missing required payment verification fields': {
    hi: 'भुगतान सत्यापन के आवश्यक विवरण नहीं मिले',
    bn: 'পেমেন্ট যাচাইয়ের প্রয়োজনীয় তথ্য পাওয়া যায়নি'
  },
  'Invalid payment signature': {
    hi: 'अमान्य भुगतान हस्ताक्षर',
    bn: 'অবৈধ পেমেন্ট স্বাক্ষর'
  },
  'order_id is required': {
    hi: 'ऑर्डर आईडी आवश्यक है',
    bn: 'অর্ডার আইডি প্রয়োজন'
  },
  'Invalid webhook signature': {
    hi: 'अमान्य वेबहुक हस्ताक्षर',
    bn: 'অবৈধ ওয়েবহুক স্বাক্ষর'
  },
  'Bill upload service unavailable': {
    hi: 'बिल अपलोड सेवा उपलब्ध नहीं है',
    bn: 'বিল আপলোড পরিষেবা উপলব্ধ নয়'
  },
  'Invalid name': {
    hi: 'अमान्य नाम',
    bn: 'অবৈধ নাম'
  },
  'New SKUs require a bill photo. Send as multipart/form-data with a \'bill_photo\' file field.': {
    hi: 'नए उत्पाद के लिए बिल फोटो आवश्यक है।',
    bn: 'নতুন পণ্যের জন্য বিলের ছবি প্রয়োজন।'
  },
  'Only JPG, PNG, and WebP bill photos are allowed.': {
    hi: 'केवल JPG, PNG और WebP बिल फोटो ही मान्य हैं।',
    bn: 'শুধুমাত্র JPG, PNG এবং WebP বিলের ছবি অনুমোদিত।'
  },
  'Bill photo exceeds 8 MB limit.': {
    hi: 'बिल फोटो 8 MB सीमा से अधिक है।',
    bn: 'বিলের ছবি ৮ MB সীমার বেশি।'
  },
  'Choose a stockist.': {
    hi: 'एक दुकानदार चुनें।',
    bn: 'একজন দোকানদার নির্বাচন করুন।'
  },
  'Stockist is required.': {
    hi: 'दुकानदार आवश्यक है।',
    bn: 'দোকানদার প্রয়োজন।'
  },
  'Stockist record not found': {
    hi: 'दुकानदार रिकॉर्ड नहीं मिला',
    bn: 'দোকানদারের রেকর্ড পাওয়া যায়নি'
  },
  'Stockist record does not exist.': {
    hi: 'दुकानदार रिकॉर्ड मौजूद नहीं है।',
    bn: 'দোকানদারের রেকর্ড নেই।'
  },
  'Missing product fields': {
    hi: 'उत्पाद के आवश्यक विवरण अधूरे हैं',
    bn: 'পণ্যের প্রয়োজনীয় তথ্য অসম্পূর্ণ'
  },
  'Invalid price': {
    hi: 'अमान्य मूल्य',
    bn: 'অবৈধ মূল্য'
  },
  'Invalid cost price': {
    hi: 'अमान्य लागत मूल्य',
    bn: 'অবৈধ ক্রয়মূল্য'
  },
  'Invalid stock': {
    hi: 'अमान्य स्टॉक संख्या',
    bn: 'অবৈধ স্টক সংখ্যা'
  },
  'Product not found': {
    hi: 'उत्पाद नहीं मिला',
    bn: 'পণ্য পাওয়া যায়নি'
  },
  'You do not own this product': {
    hi: 'यह उत्पाद आपका नहीं है',
    bn: 'এই পণ্যটি আপনার নয়'
  },
  'Already deleted': {
    hi: 'पहले ही हटाया जा चुका है',
    bn: 'আগেই মুছে ফেলা হয়েছে'
  },
  'Product deleted successfully': {
    hi: 'उत्पाद सफलतापूर्वक हटाया गया',
    bn: 'পণ্য সফলভাবে মুছে ফেলা হয়েছে'
  },
  'Missing stockistId': {
    hi: 'दुकानदार आईडी नहीं मिली',
    bn: 'দোকানদার আইডি পাওয়া যায়নি'
  },
  'Not the owning stockist': {
    hi: 'आप इस उत्पाद के मालिक नहीं हैं',
    bn: 'আপনি এই পণ্যের মালিক নন'
  },
  'Price must be greater than 0': {
    hi: 'कीमत 0 से अधिक होनी चाहिए',
    bn: 'দাম ০-এর বেশি হতে হবে'
  },
  'Cost price must be between 0 and selling price': {
    hi: 'लागत मूल्य 0 और विक्रय मूल्य के बीच होना चाहिए',
    bn: 'ক্রয়মূল্য ০ ও বিক্রয়মূল্যের মধ্যে হতে হবে'
  },
  'Price change detected. A new bill photo is required.': {
    hi: 'कीमत में बदलाव मिला। नया बिल फोटो आवश्यक है।',
    bn: 'দামের পরিবর্তন হয়েছে। নতুন বিলের ছবি প্রয়োজন।'
  },
  'Missing parameters': {
    hi: 'आवश्यक विवरण अधूरे हैं',
    bn: 'প্রয়োজনীয় তথ্য অসম্পূর্ণ'
  },
  'Failed to check setup status': {
    hi: 'सेटअप स्थिति जांचने में विफल',
    bn: 'সেটআপ অবস্থা যাচাই করা যায়নি'
  },
  'Setup has already been completed.': {
    hi: 'सेटअप पहले ही पूरा हो चुका है।',
    bn: 'সেটআপ আগেই সম্পূর্ণ হয়েছে।'
  },
  'Name is required (max 120 chars).': {
    hi: 'नाम आवश्यक है (अधिकतम 120 अक्षर)।',
    bn: 'নাম প্রয়োজন (সর্বোচ্চ ১২০ অক্ষর)।'
  },
  'Failed to create administrator account.': {
    hi: 'एडमिन खाता बनाने में विफल।',
    bn: 'অ্যাডমিন অ্যাকাউন্ট তৈরি করা যায়নি।'
  },
  'Admin requires explicit stockist id': {
    hi: 'एडमिन के लिए दुकानदार आईडी आवश्यक है',
    bn: 'অ্যাডমিনের জন্য দোকানদার আইডি প্রয়োজন'
  },
  'Forbidden: Cannot edit another stockist profile': {
    hi: 'अनुमति नहीं: दूसरे दुकानदार की प्रोफ़ाइल संपादित नहीं कर सकते',
    bn: 'অনুমতি নেই: অন্য দোকানদারের প্রোফাইল সম্পাদনা করা যাবে না'
  },
  'Invalid delivery radius': {
    hi: 'अमान्य डिलीवरी दायरा',
    bn: 'অবৈধ ডেলিভারি এলাকা'
  },
  'Preparation time must be between 5 and 120 minutes': {
    hi: 'तैयारी का समय 5 से 120 मिनट के बीच होना चाहिए',
    bn: 'প্রস্তুতির সময় ৫ থেকে ১২০ মিনিটের মধ্যে হতে হবে'
  },
  'Invalid opening time': {
    hi: 'खुलने का अमान्य समय',
    bn: 'খোলার অবৈধ সময়'
  },
  'Invalid closing time (24:00 is not allowed)': {
    hi: 'बंद होने का अमान्य समय (24:00 मान्य नहीं है)',
    bn: 'বন্ধ হওয়ার অবৈধ সময় (২৪:০০ অনুমোদিত নয়)'
  },
  'Stockist record not found or pending KYC': {
    hi: 'दुकानदार रिकॉर्ड नहीं मिला या KYC लंबित है',
    bn: 'দোকানদারের রেকর্ড পাওয়া যায়নি বা KYC বাকি আছে'
  },
  'Invalid restock parameters': {
    hi: 'अमान्य स्टॉक विवरण',
    bn: 'অবৈধ স্টক তথ্য'
  },
  'No approved Wholesalers assigned. Please contact Admin.': {
    hi: 'कोई स्वीकृत थोक विक्रेता नहीं जुड़ा है। कृपया एडमिन से संपर्क करें।',
    bn: 'কোনো অনুমোদিত পাইকারি বিক্রেতা যুক্ত নেই। দয়া করে অ্যাডমিনের সাথে যোগাযোগ করুন।'
  },
  'Selected wholesaler is not approved for this store.': {
    hi: 'चुना गया थोक विक्रेता इस दुकान के लिए स्वीकृत नहीं है।',
    bn: 'নির্বাচিত পাইকারি বিক্রেতা এই দোকানের জন্য অনুমোদিত নন।'
  },
  'Stock updated successfully.': {
    hi: 'स्टॉक सफलतापूर्वक अपडेट हो गया।',
    bn: 'স্টক সফলভাবে আপডেট হয়েছে।'
  },
  'Invalid subscription': {
    hi: 'अमान्य सब्सक्रिप्शन',
    bn: 'অবৈধ সাবস্ক্রিপশন'
  },
  'Cannot modify protected fields': {
    hi: 'सुरक्षित फ़ील्ड बदले नहीं जा सकते',
    bn: 'সুরক্ষিত তথ্য পরিবর্তন করা যাবে না'
  },
  'Invalid language': {
    hi: 'अमान्य भाषा',
    bn: 'অবৈধ ভাষা'
  },
  'Invalid region_id': {
    hi: 'अमान्य क्षेत्र आईडी',
    bn: 'অবৈধ অঞ্চল আইডি'
  },
  'Order not sent to shop': {
    hi: 'ऑर्डर दुकान को नहीं भेजा गया है',
    bn: 'অর্ডারটি দোকানে পাঠানো হয়নি'
  },
  'File exceeds size limit.': {
    hi: 'फ़ाइल का आकार सीमा से अधिक है।',
    bn: 'ফাইলের আকার সীমার চেয়ে বেশি।'
  },
  'Failed to upload file.': {
    hi: 'फ़ाइल अपलोड करने में विफल।',
    bn: 'ফাইল আপলোড করা যায়নি।'
  },
  'Enter a valid UPI ID like name@bank.': {
    hi: 'name@bank जैसा सही UPI आईडी दर्ज करें।',
    bn: 'name@bank-এর মতো সঠিক UPI আইডি লিখুন।'
  },
  'IFSC must be 11 characters, like SBIN0000300.': {
    hi: 'IFSC 11 अक्षरों का होना चाहिए, जैसे SBIN0000300।',
    bn: 'IFSC ১১ অক্ষরের হতে হবে, যেমন SBIN0000300।'
  },
  'Bank account number must be 9 to 18 digits.': {
    hi: 'बैंक खाता संख्या 9 से 18 अंकों की होनी चाहिए।',
    bn: 'ব্যাংক অ্যাকাউন্ট নম্বর ৯ থেকে ১৮ সংখ্যার হতে হবে।'
  },
  'Enter the account holder\'s name.': {
    hi: 'खाता धारक का नाम दर्ज करें।',
    bn: 'অ্যাকাউন্ট হোল্ডারের নাম লিখুন।'
  },
  'Too many OTP requests. Try again in 15 minutes.': {
    hi: 'बहुत अधिक OTP अनुरोध। 15 मिनट बाद पुनः प्रयास करें।',
    bn: 'অনেকবার OTP চাওয়া হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।'
  },
  'You must agree to Terms and Privacy Policy': {
    hi: 'आपको नियम एवं शर्तें और गोपनीयता नीति से सहमत होना होगा',
    bn: 'আপনাকে শর্তাবলী এবং গোপনীয়তা নীতিতে সম্মত হতে হবে'
  },
  'Enter a valid 10-digit mobile number.': {
    hi: 'मान्य 10 अंकों का मोबाइल नंबर दर्ज करें।',
    bn: 'সঠিক ১০ সংখ্যার মোবাইল নম্বর লিখুন।'
  },
  'This email is already registered.': {
    hi: 'यह ईमेल पहले से पंजीकृत है।',
    bn: 'এই ইমেলটি আগেই নিবন্ধিত আছে।'
  },
  'Support phone is required.': {
    hi: 'सहायता फ़ोन नंबर आवश्यक है।',
    bn: 'সহায়তা ফোন নম্বর প্রয়োজন।'
  },
  'Support phone must be a 10-digit Indian number or a 1800 toll-free number.': {
    hi: 'सहायता फ़ोन 10 अंकों का भारतीय नंबर या 1800 टोल-फ़्री नंबर होना चाहिए।',
    bn: 'সহায়তা ফোন ১০ সংখ্যার ভারতীয় নম্বর বা ১৮০০ টোল-ফ্রি নম্বর হতে হবে।'
  },
  'WhatsApp number must be a valid 10-digit Indian mobile number.': {
    hi: 'व्हाट्सएप नंबर मान्य 10 अंकों का भारतीय मोबाइल नंबर होना चाहिए।',
    bn: 'হোয়াটসঅ্যাপ নম্বরটি সঠিক ১০ সংখ্যার ভারতীয় মোবাইল নম্বর হতে হবে।'
  },
  'Please enter a valid email address.': {
    hi: 'कृपया सही ईमेल पता दर्ज करें।',
    bn: 'দয়া করে সঠিক ইমেল ঠিকানা লিখুন।'
  },
  'Endpoint disabled in production': {
    hi: 'प्रोडक्शन में यह सेवा बंद है',
    bn: 'প্রোডাকশনে এই পরিষেবা বন্ধ আছে'
  },
  'Too many requests. Please try again later.': {
    hi: 'बहुत अधिक अनुरोध। कृपया बाद में पुनः प्रयास करें।',
    bn: 'অনেক অনুরোধ পাঠানো হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।'
  },
  'Something went wrong. Please try again.': {
    hi: 'कुछ गलत हो गया। कृपया फिर से प्रयास करें।',
    bn: 'কিছু ভুল হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
  }
};

const PATTERN_MESSAGES = [
  {
    re: /^Region updated\. Your binding with (.+) was cleared as they do not serve the new area\.$/,
    hi: (m) => `क्षेत्र अपडेट हो गया। ${m[1]} के साथ आपका जुड़ाव हटा दिया गया क्योंकि वे नए क्षेत्र में सेवा नहीं देते।`,
    bn: (m) => `অঞ্চল আপডেট হয়েছে। ${m[1]}-এর সাথে আপনার সংযোগ সরানো হয়েছে কারণ তাঁরা নতুন এলাকায় পরিষেবা দেন না।`
  },
  {
    re: /^Available again in (\d+|SAMPLE_VAR) days$/,
    hi: (m) => `${m[1]} दिनों में फिर उपलब्ध होगा`,
    bn: (m) => `${m[1]} দিন পর আবার পাওয়া যাবে`
  },
  {
    re: /^This reward costs (.+) points\.$/,
    hi: (m) => `इस इनाम के लिए ${m[1]} पॉइंट्स चाहिए।`,
    bn: (m) => `এই পুরস্কারের জন্য ${m[1]} পয়েন্ট প্রয়োজন।`
  },
  {
    re: /^Stockist (.+) not found$/,
    hi: (m) => `दुकानदार ${m[1]} नहीं मिला`,
    bn: (m) => `দোকানদার ${m[1]} পাওয়া যায়নি`
  },
  {
    re: /^Product (.+) not found$/,
    hi: (m) => `उत्पाद ${m[1]} नहीं मिला`,
    bn: (m) => `পণ্য ${m[1]} পাওয়া যায়নি`
  },
  {
    re: /^(.+) is no longer available\.$/,
    hi: (m) => `${m[1]} अब उपलब्ध नहीं है।`,
    bn: (m) => `${m[1]} এখন আর পাওয়া যাচ্ছে না।`
  },
  {
    re: /^Insufficient stock for (.+)$/,
    hi: (m) => `${m[1]} का पर्याप्त स्टॉक नहीं है`,
    bn: (m) => `${m[1]}-এর পর্যাপ্ত স্টক নেই`
  },
  {
    re: /^Order is already (.+)\.$/,
    hi: (m) => `ऑर्डर पहले ही ${m[1]} स्थिति में है।`,
    bn: (m) => `অর্ডারটি আগেই ${m[1]} অবস্থায় আছে।`
  },
  {
    re: /^Cannot move an order from (.+) back to (.+)\.$/,
    hi: (m) => `ऑर्डर को ${m[1]} से वापस ${m[2]} में नहीं बदला जा सकता।`,
    bn: (m) => `অর্ডারকে ${m[1]} থেকে আবার ${m[2]}-এ ফেরানো যাবে না।`
  },
  {
    re: /^Not enough stock to fulfill — you have (.+), order needs (.+)$/,
    hi: (m) => `पूरा करने के लिए पर्याप्त स्टॉक नहीं — आपके पास ${m[1]} हैं, ऑर्डर के लिए ${m[2]} चाहिए`,
    bn: (m) => `পূরণ করার জন্য পর্যাপ্ত স্টক নেই — আপনার কাছে ${m[1]} আছে, অর্ডারের জন্য ${m[2]} প্রয়োজন`
  },
  {
    re: /^Forbidden field update: (.+) cannot be modified by partner$/,
    hi: (m) => `अनुमति नहीं: पार्टनर ${m[1]} नहीं बदल सकते`,
    bn: (m) => `অনুমতি নেই: পার্টনার ${m[1]} পরিবর্তন করতে পারবেন না`
  },
  {
    re: /^Notification (.+) not found$/,
    hi: (m) => `सूचना ${m[1]} नहीं मिली`,
    bn: (m) => `বিজ্ঞপ্তি ${m[1]} পাওয়া যায়নি`
  },
  {
    re: /^Cannot edit locked field: (.+)$/,
    hi: (m) => `लॉक किया गया फ़ील्ड बदला नहीं जा सकता: ${m[1]}`,
    bn: (m) => `লক করা তথ্য পরিবর্তন করা যাবে না: ${m[1]}`
  },
  {
    re: /^Delivery radius cannot exceed (.+)km$/,
    hi: (m) => `डिलीवरी दायरा ${m[1]} किमी से अधिक नहीं हो सकता`,
    bn: (m) => `ডেলিভারি এলাকা ${m[1]} কিমির বেশি হতে পারে না`
  },
  {
    re: /^Too many OTP requests\. Try again in (.+) minute[^.]*\.$/,
    hi: (m) => `बहुत अधिक OTP अनुरोध। ${m[1]} मिनट बाद पुनः प्रयास करें।`,
    bn: (m) => `অনেকবার OTP চাওয়া হয়েছে। ${m[1]} মিনিট পরে আবার চেষ্টা করুন।`
  },
  {
    re: /^Too many requests, try again in (.+)s$/,
    hi: (m) => `बहुत अधिक अनुरोध, ${m[1]} सेकंड बाद पुनः प्रयास करें`,
    bn: (m) => `অনেক অনুরোধ পাঠানো হয়েছে, ${m[1]} সেকেন্ড পরে আবার চেষ্টা করুন`
  }
];

function translateApiMessage(text, lang) {
  if (!text || typeof text !== 'string' || (lang !== 'hi' && lang !== 'bn')) {
    return text;
  }
  const exact = EXACT_MESSAGES[text];
  if (exact && exact[lang]) return exact[lang];

  for (const entry of PATTERN_MESSAGES) {
    const m = text.match(entry.re);
    if (m && typeof entry[lang] === 'function') {
      return entry[lang](m);
    }
  }
  return text;
}

module.exports = {
  EXACT_MESSAGES,
  PATTERN_MESSAGES,
  translateApiMessage
};
