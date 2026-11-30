import React from 'react';
import { CALC_AVG_MARGIN_PCT, SERVICE_TYPES } from '../../lib/services';
import { Calculator, ShieldAlert, ShoppingBag, Sparkles } from 'lucide-react';
import { PhoneInput } from '../../components/PhoneInput';
import { ThemeToggle } from '../../components/ThemeToggle';
import { useApp } from '../../context/AppContext';

export default function MarketingView() {
  const {
    calcBill, calcConfig, calcCustomers, calcMarketplace, calculatorCollapsed, handlePartnerSubmit, partnerContactName, partnerEmail, partnerName, partnerPhone, partnerRegionId, partnerServiceTypes, regions, resolve, setCalcBill, setCalcCustomers, setCalcMarketplace, setCalculatorCollapsed, setPartnerContactName, setPartnerEmail, setPartnerName, setPartnerPhone, setPartnerRegionId, setPartnerServiceTypes, switchViewToRole, t, themes, toggleTheme
  } = useApp();
    return (
      <div className="marketing-container">
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '1rem 1rem 0' }}>
          <ThemeToggle theme={resolve(themes.marketing)} appName="B2B Site" onToggle={(e) => toggleTheme('marketing', e)} />
        </div>
        <div className="marketing-hero">
          <div className="badge badge-primary" style={{ alignSelf: 'center', fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
            Hyperlocal Supermarket Network
          </div>
          <h1>Your Neighborhood Grocery Shop, <span className="gradient-text">Subsidized by Beniffy</span></h1>
          <p>
            Welcome to the Beniffy! Shop for fresh produce and daily essentials from your favorite local grocery stores. Every purchase automatically earns points that discount your broadband or cable TV bill.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1rem' }}>
            <button className="btn" onClick={() => switchViewToRole('customer')}>Shop Groceries Now</button>
          </div>
        </div>

        <div className="marketing-grid">
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <ShoppingBag size={24} style={{ color: 'var(--primary)', marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>Support Local Stores</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Buy fresh groceries, vegetables, and daily staples from approved local shopkeepers in your immediate neighborhood.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="glass-card" style={{ padding: '1.5rem', flex: 1 }}>
              <Sparkles size={24} style={{ color: 'var(--secondary)', marginBottom: '1rem' }} />
              <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>ISP loyalty bonus</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Your local shopping commission converts into loyalty points. Use them to redeem WiFi boosters, speed upgrades, or cable channel packs!
              </p>
            </div>
          </div>
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <ShieldAlert size={24} style={{ color: 'var(--accent)', marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>Offline Tolerance</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Built specifically for semi-urban or rural connectivity. Place orders and manage store inventory offline; changes sync when the signal returns.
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
                <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', margin: 0 }}>Business Retention Calculator</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: 0 }}>Churn reduction & commission estimate tool for ISP Operators</p>
              </div>
            </div>
            <button className="badge badge-primary" style={{ border: 'none', cursor: 'pointer', padding: '0.4rem 0.8rem', textTransform: 'none', borderRadius: '8px' }}>
              {calculatorCollapsed ? "Expand Calculator +" : "Collapse Calculator -"}
            </button>
          </div>

          {!calculatorCollapsed && (
            <div className="calc-section" style={{ marginTop: '1.5rem', border: 'none', background: 'transparent', padding: 0 }}>
              <div className="calc-inputs">
                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Calculate Retention Benefits</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  See how opening a hyperlocal daily-needs grocery channel increases operator profitability and loyalty.
                </p>
                
                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'between' }}>
                    <span className="input-label">Active ISP Customers</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 'bold', marginLeft: 'auto' }}>{calcCustomers.toLocaleString()}</span>
                  </div>
                  <input type="range" min={5000} max={100000} step={5000} value={calcCustomers} onChange={e => setCalcCustomers(parseInt(e.target.value))} />
                </div>

                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'between' }}>
                    <span className="input-label">Avg. {t('Monthly', 'मासिक', 'মাসিক')} Broadband Bill</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 'bold', marginLeft: 'auto' }}>₹{calcBill}</span>
                  </div>
                  <input type="range" min={300} max={1500} step={50} value={calcBill} onChange={e => setCalcBill(parseInt(e.target.value))} />
                </div>

                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'between' }}>
                    <span className="input-label">Avg. Marketplace Spend / Customer</span>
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
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Loyalty Points Credited</p>
                          <div className="calc-val" style={{ color: 'var(--primary)' }}>-</div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Directly subsidizing customer broadband bills monthly</p>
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
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Loyalty Points Credited</p>
                        <div className="calc-val" style={{ color: 'var(--primary)' }}>{points.toLocaleString(undefined, {maximumFractionDigits: 0})} pts</div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Directly subsidizing customer broadband bills monthly</p>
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
          <h2 style={{ marginBottom: '1rem' }}>Are you a cable/internet operator?</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 1.5rem', fontSize: '0.9rem' }}>
            Partner with Beniffy and turn your subscriber base into a local marketplace. Leave your details and we'll get in touch.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '400px', margin: '0 auto' }}>
            <input 
              type="text" 
              placeholder="Operator/Company name" 
              className="text-input" 
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
            />
            <input 
              type="text" 
              placeholder="Contact Person Name" 
              className="text-input" 
              value={partnerContactName}
              onChange={(e) => setPartnerContactName(e.target.value)}
            />
            <PhoneInput 
              placeholder="Phone Number" className="text-input" value={partnerPhone} onChange={(e) => setPartnerPhone(e.target.value)} 
            />
            <input 
              type="email" 
              placeholder="Email (Optional)" 
              className="text-input" 
              value={partnerEmail}
              onChange={(e) => setPartnerEmail(e.target.value)}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', margin: '0.25rem 0' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Services Offered:</label>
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
                    {st.label}
                  </label>
                ))}
              </div>
            </div>
            <select className="text-input"
              value={partnerRegionId}
              onChange={(e) => setPartnerRegionId(e.target.value)}
            >
              <option value="">Select Region</option>
              {regions.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <button className="btn" onClick={handlePartnerSubmit} disabled={partnerPhone.length !== 10}>Get in touch</button>
              {partnerPhone.length > 0 && partnerPhone.length !== 10 && <div style={{ color: 'var(--danger-text)', fontSize: '0.75rem', textAlign: 'center' }}>Enter 10 digits</div>}
            </div>
          </div>
        </div>
      </div>
    );
}
