import React from 'react';
import { useApp } from '../../context/AppContext';

export default function DevToolsFooter() {
  const {
    setShowDevSettings, showDevSettings
  } = useApp();
  return (
        <footer className="dev-toggle-container">
          <label className="dev-toggle-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', userSelect: 'none' }}>
            <input 
              type="checkbox" 
              checked={showDevSettings} 
              onChange={e => setShowDevSettings(e.target.checked)} 
              style={{ cursor: 'pointer' }}
            />
            <span style={{ fontSize: '0.75rem', fontWeight: '500', color: 'var(--text-muted)' }}>
              {/* i18n-ignore: Developer-only toggle */}
              Show Developer Options (Live Gateway Log Stream & DB Row Inspector)
            </span>
          </label>
        </footer>
  );
}
