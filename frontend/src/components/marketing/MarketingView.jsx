import React from 'react';
import { CALC_AVG_MARGIN_PCT, SERVICE_TYPES, getServiceTypeLabel } from '../../lib/services';
import { Calculator, ShieldAlert, ShoppingBag, Sparkles } from 'lucide-react';
import { PhoneInput } from '../../components/PhoneInput';
import { ThemeToggle } from '../../components/ThemeToggle';
import { useApp } from '../../context/AppContext';

export default function MarketingView() {
  const {
    calcBill, calcConfig, calcCustomers, calcMarketplace, calculatorCollapsed, handlePartnerSubmit, lang, partnerContactName, partnerEmail, partnerName, partnerPhone, partnerRegionId, partnerServiceTypes, regions, resolve, setCalcBill, setCalcCustomers, setCalcMarketplace, setCalculatorCollapsed, setPartnerContactName, setPartnerEmail, setPartnerName, setPartnerPhone, setPartnerRegionId, setPartnerServiceTypes, switchViewToRole, t, themes, toggleTheme
  } = useApp();
    return (
      <div className="marketing-container">
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '1rem 1rem 0' }}>
          <ThemeToggle theme={resolve(themes.marketing)} appName="B2B Site" onToggle={(e) => toggleTheme('marketing', e)} />
        </div>
        <div className="marketing-hero">
          <div className="badge badge-primary" style={{ alignSelf: 'center', fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
            {t('Hyperlocal Supermarket Network', 'स्थानीय सुपरमार्केट नेटवर्क', 'স্থানীয় সুপারমার্কেট নেটওয়ার্ক')}
          </div>
          <h1>{t('Your Neighborhood Grocery Shop,', 'आपकी पड़ोस की किराना दुकान,', 'আপনার পাড়ার মুদি দোকান,')} <span className="gradient-text">{t('Subsidized by Beniffy', 'Beniffy की छूट के साथ', 'Beniffy-এর ছাড়ে')}</span></h1>
          <p>
            {t(
              'Welcome to the Beniffy! Shop for fresh produce and daily essentials from your favorite local grocery stores. Every purchase automatically earns points that discount your broadband or cable TV bill.',
              'Beniffy में आपका स्वागत है! अपनी पसंदीदा स्थानीय किराना दुकानों से ताज़ा सब्ज़ी और रोज़मर्रा का सामान खरीदें। हर खरीदारी पर अपने आप अंक मिलते हैं जिनसे आपका ब्रॉडबैंड या केबल टीवी बिल कम होता है।',
              'Beniffy-তে স্বাগতম! আপনার পছন্দের স্থানীয় মুদি দোকান থেকে তাজা সবজি ও নিত্যপ্রয়োজনীয় জিনিস কিনুন। প্রতিটি কেনাকাটায় স্বয়ংক্রিয়ভাবে পয়েন্ট পাবেন যা আপনার ব্রডব্যান্ড বা কেবিল টিভির বিল কমিয়ে দেবে।'
            )}
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1rem' }}>
            <button className="btn" onClick={() => switchViewToRole('customer')}>{t('Shop Groceries Now', 'अभी किराना खरीदें', 'এখনই বাজার করুন')}</button>
          </div>
        </div>

        <div className="marketing-grid">
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <ShoppingBag size={24} style={{ color: 'var(--primary)', marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>{t('Support Local Stores', 'स्थानीय दुकानों का साथ दें', 'স্থানীয় দোকানের পাশে থাকুন')}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {t(
                'Buy fresh groceries, vegetables, and daily staples from approved local shopkeepers in your immediate neighborhood.',
                'अपने पड़ोस के स्वीकृत स्थानीय दुकानदारों से ताज़ा किराना, सब्ज़ियाँ और रोज़ाना का सामान खरीदें।',
                'আপনার পাড়ার অনুমোদিত স্থানীয় দোকানদারদের থেকে তাজা মুদি, সবজি ও নিত্যপ্রয়োজনীয় জিনিস কিনুন।'
              )}
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="glass-card" style={{ padding: '1.5rem', flex: 1 }}>
              <Sparkles size={24} style={{ color: 'var(--secondary)', marginBottom: '1rem' }} />
              <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>{t('ISP loyalty bonus', 'ISP लॉयल्टी बोनस', 'ISP লয়্যালটি বোনাস')}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {t(
                  'Your local shopping commission converts into loyalty points. Use them to redeem WiFi boosters, speed upgrades, or cable channel packs!',
                  'आपकी स्थानीय खरीदारी का कमीशन लॉयल्टी अंकों में बदलता है। इनका उपयोग WiFi बूस्टर, स्पीड अपग्रेड या केबल चैनल पैक लेने में करें!',
                  'আপনার স্থানীয় কেনাকাটার কমিশন লয়্যালটি পয়েন্টে বদলে যায়। এগুলি দিয়ে WiFi বুস্টার, স্পিড আপগ্রেড বা কেবিল চ্যানেল প্যাক নিন!'
                )}
              </p>
            </div>
          </div>
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <ShieldAlert size={24} style={{ color: 'var(--accent)', marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>{t('Offline Tolerance', 'बिना नेटवर्क के भी चले', 'নেটওয়ার্ক ছাড়াও চলে')}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {t(
                'Built specifically for semi-urban or rural connectivity. Place orders and manage store inventory offline; changes sync when the signal returns.',
                'खास तौर पर कस्बों और गाँवों के नेटवर्क के लिए बनाया गया। बिना इंटरनेट के ऑर्डर करें और दुकान का स्टॉक संभालें; सिग्नल आते ही सब सिंक हो जाएगा।',
                'বিশেষত মফস্বল ও গ্রামের নেটওয়ার্কের জন্য তৈরি। ইন্টারনেট ছাড়াই অর্ডার করুন ও দোকানের স্টক সামলান; সিগন্যাল এলেই সব সিঙ্ক হয়ে যাবে।'
              )}
            </p>
          </div>
        </div>

        {/* Collapsible B2B Retention Calculator (De-emphasized for the pilot stockist/wholesaler audience) */}
        {calcConfig && (
        <div className="glass-card" style={{ background: 'var(--bg-surface)', padding: '1.5rem', border: '1px solid var(--border-color)', borderRadius: '1rem' }}>
          <div 
            onClick={() => setCalculatorCollapsed(!calculatorCollapsed)} 
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Calculator size={22} style={{ color: 'var(--primary)' }} />
              <div style={{ textAlign: 'left' }}>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', margin: 0 }}>{t('Business Retention Calculator', 'व्यवसाय प्रतिधारण कैलकुलेटर', 'ব্যবসা রিটেইনশন ক্যালকুলেটর')}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: 0 }}>{t('Churn reduction & commission estimate tool for ISP Operators', 'ISP ऑपरेटरों के लिए ग्राहक बनाए रखने और कमीशन का अनुमान टूल', 'ISP অপারেটরদের জন্য গ্রাহক ধরে রাখা ও কমিশন হিসাবের টুল')}</p>
              </div>
            </div>
            <button className="badge badge-primary" style={{ border: 'none', cursor: 'pointer', padding: '0.4rem 0.8rem', textTransform: 'none', borderRadius: '8px' }}>
              {calculatorCollapsed ? t('Expand Calculator +', 'कैलकुलेटर खोलें +', 'ক্যালকুলেটর খুলুন +') : t('Collapse Calculator -', 'कैलकुलेटर बंद करें -', 'ক্যালকুলেটর বন্ধ করুন -')}
            </button>
          </div>

          {!calculatorCollapsed && (
            <div className="calc-section" style={{ marginTop: '1.5rem', border: 'none', background: 'transparent', padding: 0 }}>
              <div className="calc-inputs">
                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{t('Calculate Retention Benefits', 'ग्राहक प्रतिधारण लाभ गिनें', 'গ্রাহক ধরে রাখার সুবিধা হিসাব করুন')}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  {t(
                    'See how opening a hyperlocal daily-needs grocery channel increases operator profitability and loyalty.',
                    'देखें कि स्थानीय दैनिक किराना सेवा शुरू करने से ऑपरेटर की कमाई और ग्राहकों का जुड़ाव कैसे बढ़ता है।',
                    'দেখুন কীভাবে স্থানীয় নিত্যপ্রয়োজনীয় মুদি পরিষেবা চালু করলে অপারেটরের আয় ও গ্রাহকদের আনুগত্য বাড়ে।'
                  )}
                </p>
                
                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'between' }}>
                    <span className="input-label">{t('Active ISP Customers', 'सक्रिय ISP ग्राहक', 'সক্রিয় ISP গ্রাহক')}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 'bold', marginLeft: 'auto' }}>{calcCustomers.toLocaleString()}</span>
                  </div>
                  <input type="range" min={5000} max={100000} step={5000} value={calcCustomers} onChange={e => setCalcCustomers(parseInt(e.target.value))} />
                </div>

                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'between' }}>
                    <span className="input-label">{t('Avg. Monthly Broadband Bill', 'औसत मासिक ब्रॉडबैंड बिल', 'গড় মাসিক ব্রডব্যান্ড বিল')}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 'bold', marginLeft: 'auto' }}>₹{calcBill}</span>
                  </div>
                  <input type="range" min={300} max={1500} step={50} value={calcBill} onChange={e => setCalcBill(parseInt(e.target.value))} />
                </div>

                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'between' }}>
                    <span className="input-label">{t('Avg. Marketplace Spend / Customer', 'प्रति ग्राहक औसत खरीदारी खर्च', 'প্রতি গ্রাহক গড় বাজার খরচ')}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 'bold', marginLeft: 'auto' }}>₹{calcMarketplace}</span>
                  </div>
                  <input type="range" min={500} max={5000} step={100} value={calcMarketplace} onChange={e => setCalcMarketplace(parseInt(e.target.value))} />
                </div>
              </div>

              <div className="calc-outputs">
                {(() => {
                  if (!calcConfig) {
                    return (
                      <>
                        <div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('Platform Commissions Retained', 'प्लेटफ़ॉर्म कमीशन बरकरार', 'প্ল্যাটফর্ম কমিশন ধরে রাখা হয়েছে')}</p>
                          <div className="calc-val">-</div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{t('Per month, assuming {margin}% average product margin', 'प्रति माह, {margin}% औसत उत्पाद मार्जिन मानते हुए', 'প্রতি মাসে, {margin}% গড় পণ্য মার্জিন ধরে').replace('{margin}', CALC_AVG_MARGIN_PCT)}</p>
                        </div>
                        <hr style={{ borderColor: 'var(--border-color)' }} />
                        <div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('Total Loyalty Points Credited', 'कुल लॉयल्टी अंक जमा', 'মোট লয়্যালটি পয়েন্ট জমা')}</p>
                          <div className="calc-val" style={{ color: 'var(--primary)' }}>-</div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{t('Directly subsidizing customer broadband bills monthly', 'हर महीने ग्राहकों के ब्रॉडबैंड बिल में सीधी छूट', 'প্রতি মাসে সরাসরি গ্রাহকদের ব্রডব্যান্ড বিলে ছাড়')}</p>
                        </div>
                        <hr style={{ borderColor: 'var(--border-color)' }} />
                        <div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('Avg. broadband discount per customer / month', 'प्रति ग्राहक / माह औसत ब्रॉडबैंड छूट', 'প্রতি গ্রাহক / মাসে গড় ব্রডব্যান্ড ডিসকাউন্ট')}</p>
                          <div className="calc-val" style={{ color: 'var(--primary)' }}>-</div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>-</p>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.65rem', textAlign: 'center', marginTop: '1rem' }}>-</p>
                      </>
                    );
                  }

                  const totalSpend = calcCustomers * calcMarketplace;
                  const margin = totalSpend * CALC_AVG_MARGIN_PCT / 100;
                  const platformPot = margin * (1 - calcConfig.stockist_reinvest_pct / 100);
                  const points = platformPot * calcConfig.points_from_pot_pct / 100;
                  const commission = platformPot - points;
                  
                  const pointsPerCustomer = calcCustomers > 0 ? points / calcCustomers : 0;
                  const pct = calcBill > 0 ? Math.round(100 * pointsPerCustomer / calcBill) : 0;

                  return (
                    <>
                      <div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('Platform Commissions Retained', 'प्लेटफ़ॉर्म कमीशन बरकरार', 'প্ল্যাটফর্ম কমিশন ধরে রাখা হয়েছে')}</p>
                        <div className="calc-val">₹{commission.toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{t('Per month, assuming {margin}% average product margin', 'प्रति माह, {margin}% औसत उत्पाद मार्जिन मानते हुए', 'প্রতি মাসে, {margin}% গড় পণ্য মার্জিন ধরে').replace('{margin}', CALC_AVG_MARGIN_PCT)}</p>
                      </div>
                      <hr style={{ borderColor: 'var(--border-color)' }} />
                      <div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('Total Loyalty Points Credited', 'कुल लॉयल्टी अंक जमा', 'মোট লয়্যালটি পয়েন্ট জমা')}</p>
                        <div className="calc-val" style={{ color: 'var(--primary)' }}>{points.toLocaleString(undefined, {maximumFractionDigits: 0})} {t('pts', 'अंक', 'পয়েন্ট')}</div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{t('Directly subsidizing customer broadband bills monthly', 'हर महीने ग्राहकों के ब्रॉडबैंड बिल में सीधी छूट', 'প্রতি মাসে সরাসরি গ্রাহকদের ব্রডব্যান্ড বিলে ছাড়')}</p>
                      </div>
                      <hr style={{ borderColor: 'var(--border-color)' }} />
                      <div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('Avg. broadband discount per customer / month', 'प्रति ग्राहक / माह औसत ब्रॉडबैंड छूट', 'প্রতি গ্রাহক / মাসে গড় ব্রডব্যান্ড ডিসকাউন্ট')}</p>
                        <div className="calc-val" style={{ color: 'var(--primary)' }}>₹{Math.round(pointsPerCustomer).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{t('= {pct}% of the average monthly broadband bill', '= औसत मासिक ब्रॉडबैंड बिल का {pct}%', '= গড় মাসিক ব্রডব্যান্ড বিলের {pct}%').replace('{pct}', pct)}</p>
                      </div>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.65rem', textAlign: 'center', marginTop: '1rem' }}>
                        {t('Based on {reinvest}% of product profit to the shop and {points}% of the platform share credited as points.', 'दुकान को उत्पाद लाभ के {reinvest}% और अंक के रूप में प्लेटफ़ॉर्म शेयर के {points}% पर आधारित।', 'দোকানের পণ্য লাভের {reinvest}% এবং পয়েন্ট হিসাবে প্ল্যাটফর্ম শেয়ারের {points}% এর উপর ভিত্তি করে।').replace('{reinvest}', calcConfig.stockist_reinvest_pct).replace('{points}', calcConfig.points_from_pot_pct)}
                      </p>
                    </>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
        )}

        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '1rem', padding: '2rem', textAlign: 'center' }}>
          <h2 style={{ marginBottom: '1rem' }}>{t('Are you a cable/internet operator?', 'क्या आप केबल या इंटरनेट ऑपरेटर हैं?', 'আপনি কি কেবিল বা ইন্টারনেট অপারেটর?')}</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 1.5rem', fontSize: '0.9rem' }}>
            {t(
              'Partner with Beniffy and turn your subscriber base into a local marketplace. Leave your details and we\'ll get in touch.',
              'Beniffy के साथ जुड़ें और अपने ग्राहकों को स्थानीय बाज़ार से जोड़ें। अपना विवरण दें, हम आपसे संपर्क करेंगे।',
              'Beniffy-এর সাথে যুক্ত হন এবং আপনার গ্রাহকদের স্থানীয় বাজারের সাথে যুক্ত করুন। আপনার তথ্য দিন, আমরা যোগাযোগ করব।'
            )}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '400px', margin: '0 auto' }}>
            <input 
              type="text" 
              placeholder={t('Operator/Company name', 'ऑपरेटर/कंपनी का नाम', 'অপারেটার/কোম্পানির নাম')} 
              className="text-input" 
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
            />
            <input 
              type="text" 
              placeholder={t('Contact Person Name', 'संपर्क व्यक्ति का नाम', 'যোগাযোগকারীর নাম')} 
              className="text-input" 
              value={partnerContactName}
              onChange={(e) => setPartnerContactName(e.target.value)}
            />
            <PhoneInput 
              placeholder={t('Phone Number', 'फ़ोन नंबर', 'ফোন নম্বর')} className="text-input" value={partnerPhone} onChange={(e) => setPartnerPhone(e.target.value)} 
            />
            <input 
              type="email" 
              placeholder={t('Email (Optional)', 'ईमेल (वैकल्पिक)', 'ইমেল (ঐচ্ছিক)')} 
              className="text-input" 
              value={partnerEmail}
              onChange={(e) => setPartnerEmail(e.target.value)}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', margin: '0.25rem 0' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>{t('Services Offered:', 'दी जाने वाली सेवाएं:', 'প্রদত্ত পরিষেবা:')}</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {SERVICE_TYPES.map(st => (
                  <label key={st.value} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.8rem' }}>
                    <input
                      type="checkbox"
                      value={st.value}
                      checked={partnerServiceTypes.includes(st.value)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPartnerServiceTypes([...partnerServiceTypes, st.value]);
                        } else {
                          setPartnerServiceTypes(partnerServiceTypes.filter(s => s !== st.value));
                        }
                      }}
                    />
                    {getServiceTypeLabel(st.value, lang)}
                  </label>
                ))}
              </div>
            </div>
            <select className="text-input"
              value={partnerRegionId}
              onChange={(e) => setPartnerRegionId(e.target.value)}
            >
              <option value="">{t('Select Region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
              {regions.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <button className="btn" onClick={handlePartnerSubmit} disabled={partnerPhone.length !== 10}>{t('Get in touch', 'संपर्क करें', 'যোগাযোগ করুন')}</button>
              {partnerPhone.length > 0 && partnerPhone.length !== 10 && <div style={{ color: 'var(--danger-text)', fontSize: '0.75rem', textAlign: 'center' }}>{t('Enter 10 digits', '10 अंक दर्ज करें', '১০টি সংখ্যা লিখুন')}</div>}
            </div>
          </div>
        </div>
      </div>
    );
}
