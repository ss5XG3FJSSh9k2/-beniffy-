import React from 'react';
import { BeniffyWordmark } from '../../components/BeniffyWordmark';
import { useApp } from '../../context/AppContext';

export default function SimulatorHeader() {
  const {
    activeRole, devToolsEnabled, setActiveRole, showDevSettings, switchViewToRole
  } = useApp();
  return (
      <header className="simulator-header">
        <div className="brand" onClick={() => setActiveRole('marketing')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div>
            <BeniffyWordmark size={24} />
            {/* i18n-ignore: Simulator-only dev chrome */}
            <span style={{ fontSize: '0.65rem', display: 'block', color: 'var(--primary)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Pilot Platform Simulator</span>
          
            </div>
          </div>


        {/* Global Surface Switcher */}
        <div className="role-switcher">
          <button className={`role-tab ${activeRole === 'marketing' ? 'active' : ''}`} onClick={() => switchViewToRole('marketing')}>
            {/* i18n-ignore: Simulator-only dev chrome */}
            B2B Site
          </button>
          <button className={`role-tab ${activeRole === 'customer' ? 'active' : ''}`} onClick={() => switchViewToRole('customer')}>
            {/* i18n-ignore: Simulator-only dev chrome */}
            Customer App
          </button>
          <button className={`role-tab ${activeRole === 'stockist' ? 'active' : ''}`} onClick={() => switchViewToRole('stockist')}>
            {/* i18n-ignore: Simulator-only dev chrome */}
            Stockist App
          </button>
          <button className={`role-tab ${activeRole === 'admin' ? 'active' : ''}`} onClick={() => switchViewToRole('admin')}>
            {/* i18n-ignore: Simulator-only dev chrome */}
            Admin Portal
          </button>
          <button className={`role-tab ${activeRole === 'partner' ? 'active' : ''}`} onClick={() => switchViewToRole('partner')}>
            {/* i18n-ignore: Simulator-only dev chrome */}
            Partner App
          </button>
          {devToolsEnabled && showDevSettings && (
            <button className={`role-tab ${activeRole === 'db' ? 'active' : ''}`} onClick={() => switchViewToRole('db')}>
              {/* i18n-ignore: Simulator-only dev chrome */}
              DB Inspector
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent)' }}></div>
          {/* i18n-ignore: Simulator-only dev chrome */}
          <span>API Connected</span>
        </div>
      </header>
  );
}
