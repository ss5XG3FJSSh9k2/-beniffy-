import React from 'react';
import { AppSplash } from '../../components/AppSplash';
import { ArrowRightLeft, BarChart2, Package, Settings, ShieldAlert, Store } from 'lucide-react';
import { LeaveGuardModal } from '../../components/LeaveGuardModal';
import { NotificationPanel } from '../../components/NotificationPanel';
import { UnsavedChangesBar } from '../../components/UnsavedChangesBar';
import { useApp } from '../../context/AppContext';
import StockistOrders from './StockistOrders';
import StockistInventory from './StockistInventory';
import StockistAnalytics from './StockistAnalytics';
import StockistSettings from './StockistSettings';

export default function StockistView() {
  const {
    currentUser, handleDiscardSettings, handleLogout, handleMarkAllNotificationsRead, handleMarkNotificationRead, handleOpenNotificationLink, handleSaveSettings, handleStockistTabClick, isSettingsDirty, loadStockistData, notifications, regions, renderAuthForm, resolve, savingSettings, setPhoneEl, setShowNotificationPanel, setSplash, showNotificationPanel, splash, stockistActiveTab, stockistLeaveGuard, stockistOrders, stockistProducts, stockistProfile, t, themes
  } = useApp();
    const isLoggedOut = !currentUser || currentUser.role !== 'STOCKIST';
    const activeRegionName = currentUser ? (regions.find(r => r.id === currentUser.region_id)?.name || 'Kolkata South (Garia)') : 'Kolkata South (Garia)';

    // Compute today's earnings (sum of stockist_amount for DELIVERED orders)
    const todaysEarnings = stockistOrders
      .filter(o => o.status === 'DELIVERED')
      .reduce((sum, o) => sum + (parseFloat(o.stockist_amount) || 0), 0);

    const rejectedBillCount = (stockistProducts || []).filter(p => p.is_sellable === false).length;

    const renderOrderProgressBar = (status, fulfillmentType = 'DELIVERY') => {
      const isPickup = fulfillmentType === 'PICKUP';
      const steps = [
        { key: 'CONFIRMING', label: t('Order Placed', 'ऑर्डर दिया गया', 'অর্ডার দেওয়া হয়েছে') },
        { key: 'RECEIVED', label: t('Received', 'प्राप्त', 'গৃহীত') },
        { key: 'READY', label: isPickup ? t('Ready for Pickup', 'पिकअप के लिए तैयार', 'পিকআপের জন্য প্রস্তুত') : t('Ready for Delivery', 'वितरण के लिए तैयार', 'ডেলিভারির জন্য প্রস্তুত') },
        { key: 'DELIVERED', label: isPickup ? t('Picked Up', 'पिकअप किया गया', 'পিকআপ সম্পন্ন') : t('Delivered', 'वितरित', 'ডেলিভারি সম্পন্ন') }
      ];

      const currentIndex = steps.findIndex(s => s.key === status);
      const fillPercent = currentIndex === -1 ? 0 : (currentIndex / (steps.length - 1)) * 100;

      return (
        <div className="order-progress-container" style={{ margin: '0.4rem 0 0.8rem 0' }}>
          <div className="order-progress-line-bg"></div>
          <div className="order-progress-line-fill" style={{ width: `${fillPercent}%` }}></div>
          {steps.map((s, idx) => {
            let stepClass = 'order-progress-step';
            if (idx === currentIndex) stepClass += ' active';
            else if (idx < currentIndex) stepClass += ' completed';

            return (
              <div key={s.key} className={stepClass}>
                <div className="order-progress-dot"></div>
                <span className="order-progress-label" style={{ fontSize: '0.5rem' }}>{s.label}</span>
              </div>
            );
          })}
        </div>
      );
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
        <div className="perspective-banner">
          <span><Store size={14} style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'middle' }} /> {t('SHOPKEEPER VIEW', 'दुकानदार मोड', 'দোকানদার মোড')}: {isLoggedOut ? t('Not logged in', 'लॉग इन नहीं है', 'লগইন করা নেই') : `${stockistProfile?.name || currentUser.name} (${activeRegionName})`}</span>
        </div>

        <div className="phone-mockup" ref={setPhoneEl} data-theme={resolve(themes.stockist)}>
          <div className="phone-screen">
            {splash.app === 'stockist' && <AppSplash theme={resolve(themes.stockist)} key={splash.key} role="STOCKIST" onDone={() => setSplash(s => ({ ...s, app: null }))} />}
            {isLoggedOut ? (
              renderAuthForm('stockist')
            ) : !stockistProfile ? (
              <div style={{ padding: '2rem 1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justify: 'center', height: '100%', gap: '1rem' }}>
                <ShieldAlert size={48} style={{ color: 'var(--warning-text)', alignSelf: 'center' }} />
                <h3>{t('KYC Pending / Approved Profile Missing', 'KYC लंबित / स्वीकृत प्रोफ़ाइल नहीं मिली', 'KYC বাকি / অনুমোদিত প্রোফাইল নেই')}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  {t('Your KYC is either pending approval from the Super Admin, or your stockist profile has not been initialized.', 'आपका KYC सुपर एडमिन की स्वीकृति के लिए लंबित है, या आपकी दुकान प्रोफ़ाइल अभी शुरू नहीं हुई है।', 'আপনার KYC সুপার অ্যাডমিনের অনুমোদনের অপেক্ষায় আছে, অথবা আপনার দোকানের প্রোফাইল এখনও তৈরি হয়নি।')}
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', background: 'var(--bg-surface)', padding: '0.5rem', borderRadius: '4px' }}>
                  {t('Go to the Admin Dashboard tab to approve pending KYC and assign a Vendor first.', 'लंबित KYC स्वीकृत करने और विक्रेता जोड़ने के लिए पहले एडमिन डैशबोर्ड टैब पर जाएं।', 'বাকি থাকা KYC অনুমোদন করতে ও ভেন্ডার যোগ করতে আগে অ্যাডমিন ড্যাশবোর্ড ট্যাবে যান।')}
                </p>
                <button className="btn btn-secondary" onClick={handleLogout}>{t('Log Out', 'लॉग आउट', 'লগ আউট')}</button>
              </div>
            ) : (
              <>
                <div style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', flex: 1, overflowY: 'auto' }}>
                  
                  <StockistOrders renderOrderProgressBar={renderOrderProgressBar} rejectedBillCount={rejectedBillCount} todaysEarnings={todaysEarnings} />
                  <StockistInventory />
                  <StockistAnalytics />
                </div>
                  <StockistSettings />
                <div className="phone-footer">
                  <button className={`phone-nav-btn ${stockistActiveTab === 'orders' ? 'active' : ''}`} onClick={() => handleStockistTabClick('orders')}>
                    <ArrowRightLeft size={18} />
                    {t("Orders", "ऑर्डर", "অর্ডার")}
                  </button>
                  <button className={`phone-nav-btn ${stockistActiveTab === 'inventory' ? 'active' : ''}`} onClick={() => handleStockistTabClick('inventory')} style={{ position: 'relative' }}>
                    <Package size={18} />
                    {t("Inventory", "इन्वेंट्री", "ইনভেন্টরি")}
                    {rejectedBillCount > 0 && (
                      <span className="badge badge-danger" style={{ position: 'absolute', top: '2px', right: '10px', padding: '0.1rem 0.3rem', fontSize: '0.5rem', borderRadius: '10px' }}>
                        {rejectedBillCount}
                      </span>
                    )}
                  </button>
                  <button className={`phone-nav-btn ${stockistActiveTab === 'analytics' ? 'active' : ''}`} onClick={() => handleStockistTabClick('analytics', loadStockistData)}>
                    <BarChart2 size={18} />
                    {t("Analytics", "विश्लेषण", "অ্যানালিটিক্স")}
                  </button>
                  <button className={`phone-nav-btn ${stockistActiveTab === 'settings' ? 'active' : ''}`} onClick={() => handleStockistTabClick('settings')}>
                    <Settings size={18} />
                    {t("Settings", "सेटिंग्स", "সেটিংস")}
                  </button>
                </div>
              </>

            )}

            {/* Stockist Notification Panel */}
            <NotificationPanel
              show={showNotificationPanel}
              onClose={() => setShowNotificationPanel(false)}
              notifications={notifications}
              onMarkRead={handleMarkNotificationRead}
              onMarkAllRead={handleMarkAllNotificationsRead}
              onOpenLink={handleOpenNotificationLink}
              t={t}
            />
          </div>

                    {/* Unsaved changes bar */}
          <UnsavedChangesBar
            isDirty={stockistActiveTab === 'settings' && isSettingsDirty}
            saving={savingSettings}
            onSave={handleSaveSettings}
            onDiscard={handleDiscardSettings}
            t={t}
          />

          {/* Leave Guard Modal */}
          <LeaveGuardModal
            show={stockistLeaveGuard.showModal}
            onAction={stockistLeaveGuard.handleAction}
            saving={savingSettings}
            t={t}
          />
        </div>
      </div>
    );
}
