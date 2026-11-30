import React from 'react';
import { API_BASE } from '../../lib/api';
import { Share2, Signal, Tv } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function CustomerPointShop() {
  const {
    availableRewards, currentUser, customerAppTab, customerBalance, customerRedemptions, fetchAvailableRewards, formatPoints, loadCustomerData, setRedemptionSuccessModal, showToast, t, triggerConfirmModal
  } = useApp();
  return (
    <>
                  {(customerAppTab === 'pointshop' || customerAppTab === 'rewards') && (() => {
                          const cableItems = availableRewards?.cable || [];
                          const broadbandItems = availableRewards?.broadband || [];
                          const genericItems = availableRewards?.generic || [];
                          const emptyReasons = availableRewards?.empty_reasons || {};
                          const bindingsObj = availableRewards?.bindings || {};

                          const handleRedeemPackage = (pkg, partner) => {
                            if (customerBalance < pkg.point_cost) {
                              showToast(
                                `${t('Need', 'चाहिए', 'দরকার')} ${formatPoints(pkg.point_cost)}. ${t('You have', 'आपके पास हैं', 'আপনার কাছে আছে')} ${formatPoints(customerBalance)}`,
                                'error'
                              );
                              return;
                            }

                            triggerConfirmModal(
                              t('Redeem Package', 'पैकेज रिडीम करें', 'প্যাকেজ রিডিম করুন'),
                              t(
                                `Redeem ${formatPoints(pkg.point_cost)} for ${pkg.name}?`,
                                `क्या आप ${pkg.name} के लिए ${formatPoints(pkg.point_cost)} रिडीम करना चाहते हैं?`,
                                `আপনি কি ${pkg.name} এর জন্য ${formatPoints(pkg.point_cost)} রিডিম করতে চান?`
                              ),
                              async () => {
                                try {
                                  const res = await fetch(`${API_BASE}/ledger/redeem`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                      customerId: currentUser.id,
                                      amount: pkg.point_cost,
                                      redemptionType: pkg.service_type,
                                      partner_package_id: pkg.service_type === 'generic' ? undefined : pkg.id,
                                      generic_reward_id: pkg.service_type === 'generic' ? pkg.id : undefined
                                    })
                                  });

                                  const data = await res.json().catch(() => ({}));
                                  if (res.ok) {
                                    setRedemptionSuccessModal({
                                      partnerName: partner.display_name,
                                      pkgName: pkg.name
                                    });
                                    loadCustomerData();
                                    fetchAvailableRewards();
                                  } else {
                                    showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
                                  }
                                } catch (err) {
                                  showToast(t('Redemption error', 'रिडीम करने में गड़बड़ी', 'রিডিম করতে সমস্যা হয়েছে'), 'error');
                                }
                              },
                              false,
                              t('Redeem', 'रिडीम', 'রিডিম'),
                              t('Cancel', 'रद्द करें', 'বাতিল')
                            );
                          };

                          const durationLabel = (days) => {
                            const n = Number(days);
                            if (n === 30) return t('1 month', '1 महीना', '1 মাস');
                            if (n === 90) return t('3 months', '3 महीने', '3 মাস');
                            if (n === 180) return t('6 months', '6 महीने', '6 মাস');
                            if (n === 365) return t('1 year', '1 साल', '1 বছর');
                            return t(`${n} days`, `${n} दिन`, `${n} দিন`);
                          };

                          const renderRewardSection = (title, color, items, emptyReason, partnerName, serviceTypeKey) => {
                            const isCable = serviceTypeKey === 'cable';
                            const typeLabelEn = isCable ? 'cable' : 'broadband';
                            const typeLabelHi = isCable ? 'केबल' : 'ब्रॉडबैंड';
                            const typeLabelBn = isCable ? 'কেবল' : 'ব্রডব্যান্ড';

                            return (
                              <div style={{ marginBottom: '1.25rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
                                  <div style={{ width: '3px', height: '14px', borderRadius: '2px', background: color }} />
                                  <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{title}</span>
                                </div>

                                {emptyReason ? (
                                  <div style={{ padding: '0.85rem', borderRadius: '10px', background: 'var(--surface-overlay)', border: '1px dashed var(--border-color)', fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.4, marginBottom: items.length > 0 ? '0.75rem' : '0' }}>
                                    {emptyReason === 'no_binding' && (
                                      <span>
                                        {t(
                                          `Link a ${typeLabelEn} partner in My Profile to redeem your points for bill discounts.`,
                                          `बिल छूट के लिए अपने पॉइंट्स रिडीम करने के लिए 'मेरी प्रोफ़ाइल' में एक ${typeLabelHi} पार्टनर लिंक करें।`,
                                          `বিল ডিসকাউন্টের জন্য আপনার পয়েন্ট রিডিম করতে 'আমার প্রোফাইল'-এ একটি ${typeLabelBn} পার্টনার লিঙ্ক করুন।`
                                        )}
                                      </span>
                                    )}
                                    {emptyReason === 'partner_inactive' && (
                                      <span>
                                        {t(
                                          `Your ${typeLabelEn} provider (${partnerName || t('your provider', 'आपका प्रदाता', 'আপনার প্রদানকারী')}) is currently paused. Please contact Beniffy support or select a different provider in Profile > Partners.`,
                                          `आपका ${typeLabelHi} प्रदाता (${partnerName || t('आपका प्रदाता', 'आपका प्रदाता', 'আপনার প্রদানকারী')}) वर्तमान में रुका हुआ है। कृपया बेनिफ़ी सहायता से संपर्क करें या प्रोफाइल > पार्टनर्स में एक अलग प्रदाता चुनें।`,
                                          `আপনার ${typeLabelBn} প্রদানকারী (${partnerName || t('আপনার প্রদানকারী', 'आपका प्रदाता', 'আপনার প্রদানকারী')}) বর্তমানে সাময়িকভাবে বন্ধ রয়েছে। অনুগ্রহ করে বেনিফি সহায়তার সাথে যোগাযোগ করুন অথবা প্রোফাইল > পার্টনার্সে অন্য প্রদানকারী বাছুন।`
                                        )}
                                      </span>
                                    )}
                                    {emptyReason === 'no_packages' && (
                                      <span>
                                        {t(
                                          "Your provider hasn't added recharge packages yet. They'll appear here once available.",
                                          "आपके प्रदाता ने अभी तक रिचार्ज पैकेज नहीं जोड़े हैं। उपलब्ध होने पर वे यहां दिखाई देंगे।",
                                          "আপনার প্রদানকারী এখনও রিচার্জ প্যাকেজ যোগ করেননি। উপলব্ধ হলে সেগুলি এখানে দেখাবে।"
                                        )}
                                      </span>
                                    )}
                                  </div>
                                ) : null}
                                {items.length > 0 && (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    {items.map(entry => {
                                      const pkg = entry.package;
                                      const partner = entry.partner;
                                      const canAfford = customerBalance >= pkg.point_cost;
                                      const isTimed = pkg.service_type !== 'generic' && (pkg.is_timed || (pkg.duration_days && pkg.duration_days > 0));
                                      const activeStatuses = ['PENDING_ADMIN_APPROVAL', 'APPROVED', 'APPROVED_AWAITING_PARTNER', 'DISPUTED', 'FULFILLED'];
                                      const baseLock = (customerRedemptions || []).find(r => 
                                        r.partner_package_id === pkg.id && 
                                        activeStatuses.includes(r.status)
                                      );

                                      let isLocked = false;
                                      let lockMessage = null;
                                      
                                      if (pkg.service_type === 'generic') {
                                        if (pkg.cooldown_type === 'ONCE') {
                                          if (baseLock) {
                                            isLocked = true;
                                            lockMessage = t('Already redeemed', 'पहले ही भुनाया जा चुका है', 'ইতিমধ্যেই রিডিম করা হয়েছে');
                                          }
                                        } else if (pkg.cooldown_type === 'DAYS') {
                                          if (baseLock && baseLock.next_redemption_allowed_at && new Date(baseLock.next_redemption_allowed_at) > new Date()) {
                                            isLocked = true;
                                            const daysLeft = Math.ceil((new Date(baseLock.next_redemption_allowed_at) - new Date()) / (1000 * 60 * 60 * 24));
                                            lockMessage = t(`Available again in ${daysLeft} days`, 
                                                             `${daysLeft} दिनों में फिर से उपलब्ध`, 
                                                             `আবার ${daysLeft} দিনের মধ্যে উপলব্ধ`);
                                          }
                                        }
                                      } else {
                                        if (baseLock && baseLock.next_redemption_allowed_at && new Date(baseLock.next_redemption_allowed_at) > new Date()) {
                                          isLocked = true;
                                          const daysLeft = Math.ceil((new Date(baseLock.next_redemption_allowed_at) - new Date()) / (1000 * 60 * 60 * 24));
                                          lockMessage = t(`Available again in ${daysLeft} days`, 
                                                             `${daysLeft} दिनों में फिर से उपलब्ध`, 
                                                             `আবার ${daysLeft} দিনের মধ্যে উপলব্ধ`);
                                        }
                                      }
                                      
                                      let bottomText = null;
                                      if (pkg.service_type === 'generic') {
                                        let durText = '';
                                        if (pkg.cooldown_type === 'ONCE') durText = t('One-time', 'एक बार', 'এককালীন');
                                        else if (pkg.cooldown_type === 'DAYS') durText = t('Repeat after', 'के बाद दोहराएं', 'পরে পুনরাবৃত্তি করুন') + ' ' + durationLabel(pkg.cooldown_days);
                                        
                                        let untilText = '';
                                        if (pkg.valid_until) {
                                          untilText = t('Until', 'तक', 'পর্যন্ত') + ' ' + new Date(pkg.valid_until).toLocaleDateString();
                                        }
                                        
                                        if (durText || untilText) {
                                          bottomText = (
                                            <span style={{ fontSize: '0.65rem', color: 'var(--accent)' }}>
                                              &middot; {[durText, untilText].filter(Boolean).join(' • ')}
                                            </span>
                                          );
                                        }
                                      } else {
                                        bottomText = (
                                          <span style={{ fontSize: '0.65rem', color: 'var(--accent)' }}>
                                            &middot; {durationLabel(pkg.duration_days || 30)}
                                          </span>
                                        );
                                      }

                                      return (
                                        <div
                                          key={pkg.id}
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.65rem',
                                            padding: '0.65rem 0.75rem',
                                            borderRadius: '10px',
                                            background: canAfford ? 'var(--bg-surface-elevated)' : 'var(--surface-overlay)',
                                            border: `1px solid ${canAfford ? color + '33' : 'var(--surface-overlay)'}`,
                                            opacity: canAfford ? 1 : 0.55,
                                            transition: 'transform 0.2s, background-color 0.2s, opacity 0.2s'
                                          }}
                                        >
                                          <div style={{ flexShrink: 0, width: '32px', display: 'flex', justifyContent: 'center' }}>
                                            {isCable ? <Tv size={20} style={{ color }} /> : <Signal size={20} style={{ color }} />}
                                          </div>
                                          <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-main)', lineHeight: 1.2, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                              <span>{pkg.name}</span>
                                              {isTimed && (
                                                <span className="badge badge-primary" style={{ fontSize: '0.55rem', padding: '0.05rem 0.35rem' }}>
                                                  ⏱ {pkg.duration_days} {t('Days', 'दिन', 'দিন')}
                                                </span>
                                              )}
                                            </div>
                                            {pkg.description && (
                                              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{pkg.description}</div>
                                            )}
                                            <div style={{ fontSize: '0.6rem', color: 'var(--secondary)', marginTop: '0.15rem' }}>
                                              {t(`from ${partner.display_name}`, `प्रदाता: ${partner.display_name}`, `প্রদানকারী: ${partner.display_name}`)}
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.2rem' }}>
                                              <span style={{ fontSize: '0.7rem', fontWeight: 'bold', color }}>{formatPoints(pkg.point_cost)}</span>
                                              <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                                                {t(`worth ₹${pkg.face_value_rupees}`, `मूल्य ₹${pkg.face_value_rupees}`, `মূল্য ₹${pkg.face_value_rupees}`)}
                                              </span>
                                              {bottomText}
                                            </div>
                                            {isLocked && (
                                              <div style={{ fontSize: '0.65rem', color: 'var(--accent)', marginTop: '0.2rem' }}>
                                                {lockMessage}
                                              </div>
                                            )}
                                          </div>
                                          <button
                                            id={`redeem-${pkg.id}`}
                                            disabled={!canAfford || isLocked || emptyReason === 'no_binding'}
                                            onClick={() => handleRedeemPackage(pkg, partner)}
                                            title={emptyReason === 'no_binding' ? t('Requires a linked partner', 'लिंक किया गया पार्टनर आवश्यक है', 'একটি লিঙ্ক করা পার্টনার প্রয়োজন') : undefined}
                                            style={{
                                              flexShrink: 0,
                                              padding: '0.35rem 0.6rem',
                                              fontSize: '0.65rem',
                                              fontWeight: 'bold',
                                              borderRadius: '8px',
                                              border: 'none',
                                              cursor: (!canAfford || isLocked || emptyReason === 'no_binding') ? 'not-allowed' : 'pointer',
                                              background: (!canAfford || isLocked || emptyReason === 'no_binding') ? 'var(--border-color)' : color,
                                              color: (!canAfford || isLocked || emptyReason === 'no_binding') ? 'var(--text-muted)' : 'white',
                                              transition: 'transform 0.2s, background-color 0.2s, opacity 0.2s'
                                            }}
                                          >
                                            {t('Redeem', 'रिडीम', 'রিডিম')}
                                          </button>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          };

                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                              {/* Header Hero */}
                              <div style={{ background: 'var(--bg-surface-elevated)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1rem', textAlign: 'center' }}>
                                <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.2rem' }}>{t('Your Balance', 'आपका बैलेंस', 'আপনার ব্যালেন্স')}</div>
                                <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-main)', lineHeight: 1 }}>{formatPoints(customerBalance)}</div>
                                <div style={{ fontSize: '0.6rem', color: 'var(--secondary)', marginTop: '0.35rem' }}>{t('Redeemable across Beniffy broadband, wifi, and cable TV plans', 'बेनिफ़ी ब्रॉडबैंड, वाईफाई और केबल टीवी प्लान में रिडीम करने योग्य', 'বেনিফি ব্রডব্যান্ড, ওয়াইফাই এবং কেবল টিভি প্ল্যানে রিডিম করার যোগ্য')}</div>
                              </div>

                              {/* Refer a friend Tile */}
                              <div className="referral-tile" style={{ background: 'var(--bg-surface-elevated)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '0.85rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                                  <Share2 size={16} style={{ color: 'var(--success-text)' }} />
                                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                                    {t('Refer a friend', 'रेफर करें और कमाएं', 'বন্ধুকে রেফার করুন')}
                                  </span>
                                </div>
                                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                                  {t(
                                    'Share your code with friends. You both get +50 points when they complete their first order!',
                                    'अपने दोस्तों के साथ अपना कोड साझा करें। उनके पहला ऑर्डर पूरा करने पर आप दोनों को +50 अंक मिलते हैं!',
                                    'বন্ধুদের সাথে আপনার কোড শেয়ার করুন। তাদের প্রথম অর্ডার সম্পন্ন হলে আপনারা দুজনই +৫০ পয়েন্ট পাবেন!'
                                  )}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--surface-overlay)', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px dashed rgba(34,197,94,0.4)' }}>
                                  <div>
                                    <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{t('Your Referral Code', 'आपका रेफरल कोड', 'আপনার রেফারেল কোড')}</div>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 'bold', letterSpacing: '0.1em', color: 'var(--success-text)' }}>
                                      {currentUser?.referral_code || '------'}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => {
                                      if (currentUser?.referral_code) {
                                        navigator.clipboard.writeText(currentUser.referral_code);
                                        showToast(t('Referral code copied!', 'रेफरल कोड कॉपी हो गया!', 'রেফারেল কোড কপি হয়েছে!'));
                                      }
                                    }}
                                    style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid #22c55e', color: 'var(--success-text)', padding: '0.3rem 0.6rem', borderRadius: '6px', fontSize: '0.65rem', cursor: 'pointer', fontWeight: '600' }}
                                  >
                                    {t('Copy Code', 'कोड कॉपी करें', 'কোড কপি করুন')}
                                  </button>
                                </div>
                              </div>

                              {/* Cable Recharges Section */}
                              {renderRewardSection(
                                t('Cable Recharges', 'केबल रिचार्ज', 'কেবল রিচার্জ'),
                                'var(--primary)',
                                cableItems,
                                emptyReasons.cable,
                                bindingsObj.cable_partner_name,
                                'cable'
                              )}

                              {/* Broadband Recharges Section */}
                              {renderRewardSection(
                                t('Broadband Recharges', 'ब्रॉडबैंड रिचार्ज', 'ব্রডব্যান্ড রিচার্জ'),
                                'var(--primary)',
                                broadbandItems,
                                emptyReasons.broadband,
                                bindingsObj.broadband_partner_name,
                                'broadband'
                              )}
                              {/* My Redemptions Section */}
                              <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                                  <div style={{ width: '3px', height: '14px', borderRadius: '2px', background: 'var(--primary)' }} />
                                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                                    {t('My Redemptions', 'मेरे रिडेम्पशन', 'আমার রিডেম্পশন')}
                                  </span>
                                </div>
                                {customerRedemptions.length === 0 ? (
                                  <div style={{ padding: '1rem', borderRadius: '10px', background: 'var(--surface-overlay)', border: '1px dashed var(--border-color)', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                                    {t("You haven't redeemed any rewards yet.", "आपने अभी तक कोई इनाम भुनाया नहीं है।", "আপনি এখনও কোনো পুরষ্কার রিডিম করেননি।")}
                                  </div>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                    {customerRedemptions.map(item => {
                                      const partnerDisplayName = item.partner_display_name || item.partner_name || t('Partner', 'साझेदार', 'পার্টনার');
                                      let statusLabel = item.status;
                                      if (item.status === 'PENDING_ADMIN_APPROVAL') {
                                        statusLabel = t('Waiting for Beniffy approval', 'बेनिफ़ी की मंजूरी का इंतजार', 'বেনিফি অনুমোদনের জন্য অপেক্ষা করা হচ্ছে');
                                      } else if (item.status === 'APPROVED_AWAITING_PARTNER') {
                                        statusLabel = t(`${partnerDisplayName} will contact you soon`, `${partnerDisplayName} आपसे जल्द ही संपर्क करेंगे`, `${partnerDisplayName} শীঘ্রই আপনার সাথে যোগাযোগ করবে`);
                                      } else if (item.status === 'FULFILLED') {
                                        statusLabel = t('Delivered ✓', 'डिलिवर हुआ ✓', 'ডেলিভার করা হয়েছে ✓');
                                      } else if (item.status === 'REJECTED') {
                                        statusLabel = t('Rejected. Points refunded', 'अस्वीकृत. अंक वापस किए गए', 'বাতিল. পয়েন্ট ফেরত দেওয়া হয়েছে');
                                      } else if (item.status === 'DISPUTED') {
                                        statusLabel = t('Under review', 'समीक्षाधीन', 'পর্যালোচনাধীন');
                                      }

                                      const statusColor = item.status === 'FULFILLED' ? '#22c55e' : item.status === 'REJECTED' ? '#9ca3af' : item.status === 'APPROVED_AWAITING_PARTNER' ? '#3b82f6' : '#eab308';
                                      
                                      let timestamp = item.created_at;
                                      if (item.status === 'APPROVED_AWAITING_PARTNER' && item.approved_at) timestamp = item.approved_at;
                                      else if (item.status === 'FULFILLED' && item.fulfilled_at) timestamp = item.fulfilled_at;
                                      else if (item.status === 'REJECTED' && item.rejected_at) timestamp = item.rejected_at;
                                      else if (item.status === 'DISPUTED' && item.disputed_at) timestamp = item.disputed_at;

                                      const formattedTime = timestamp ? new Date(timestamp).toLocaleString() : '';

                                      return (
                                        <div key={item.id} className="glass-card" style={{ padding: '0.75rem 0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                          <div>
                                            <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                                              <span>{item.package_name || 'Package'}</span>
                                              {item.partner_id !== 'GENERIC' && (
                                                <span className="badge badge-primary" style={{ fontSize: '0.55rem', padding: '0.05rem 0.35rem' }}>
                                                  ⏱ {durationLabel(item.package_duration_days || 30)}
                                                </span>
                                              )}
                                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>• {partnerDisplayName}</span>
                                            </div>
                                            <div style={{ fontSize: '0.7rem', color: statusColor, marginTop: '0.2rem', fontWeight: '600' }}>
                                              {statusLabel}
                                            </div>
                                            {formattedTime && (
                                              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                                                {formattedTime}
                                              </div>
                                            )}
                                          </div>
                                          <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                              -{formatPoints(item.points_deducted || item.amount || 0)}
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>

                              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                                {t(
                                  'Points earned from Beniffy grocery orders · Redeemable on Beniffy services and as coupons at checkout · Non-transferable',
                                  'बेनिफ़ी ग्रोसरी ऑर्डर से अर्जित पॉइंट्स · बेनिफ़ी सेवाओं पर और चेकआउट के समय कूपन के रूप में रिडीम करने योग्य · अहस्तांतरणीय',
                                  'বেনিফি মুদিখানা অর্ডার থেকে অর্জিত পয়েন্ট · বেনিফি পরিষেবা এবং চেকআউটের সময় কুপন হিসেবে রিডিম করার যোগ্য · হস্তান্তরযোগ্য নয়'
                                )}
                              </div>
                            </div>
                          );
                        })()}

    </>
  );
}
