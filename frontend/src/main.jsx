import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import React from 'react'

class RootErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    const lastCrash = (() => {
      try {
        const stored = sessionStorage.getItem('beniffy_last_crash') || sessionStorage.getItem('fastnet_last_crash');
        return stored ? JSON.parse(stored) : null;
      } catch { return null; }
    })();
    this.state = { hasError: !!lastCrash, errorMsg: lastCrash?.errorMsg || '', stackLines: lastCrash?.stackLines || [] };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    console.error("RootErrorBoundary caught an error:", error, errorInfo);
    
    const stackStr = (error && error.stack) ? error.stack : '';
    const stackLines = stackStr.split('\n').slice(0, 8);
    const errorMsg = error ? error.toString() : 'Unknown error';

    try {
      sessionStorage.setItem('beniffy_last_crash', JSON.stringify({ errorMsg, stackLines }));
    } catch {}

    this.setState({ errorMsg, stackLines });
  }
  render() {
    if (this.state.hasError) {
      const CRASH_TITLE = ['Something went wrong', 'कुछ गलत हो गया', 'কিছু ভুল হয়েছে'].join(' · ');
      const CRASH_DESC = [
        'A critical error occurred while rendering the application.',
        'ऐप लोड करने में एक गंभीर त्रुटि हुई।',
        'অ্যাপটি লোড করতে একটি গুরুতর ত্রুটি হয়েছে।'
      ].join(' · ');
      const CRASH_DETAILS = ['Show details', 'विवरण देखें', 'বিস্তারিত দেখুন'].join(' · ');
      const CRASH_RELOAD = ['Reload', 'पुनः लोड करें', 'আবার লোড করুন'].join(' · ');
      const CRASH_RESET = [
        'Reset session and reload',
        'सत्र रीसेट करें और पुनः लोड करें',
        'সেশন রিসেট করে আবার লোড করুন'
      ].join(' · ');
      return (
        <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'sans-serif' }}>
          <div className="glass-card" style={{ maxWidth: '600px', margin: '2rem auto', padding: '2rem', borderRadius: '12px', textAlign: 'left' }}>
            {/* i18n-ignore: trilingual static text outside AppContext */}
            <h2 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{CRASH_TITLE}</h2>
            {/* i18n-ignore: trilingual static text outside AppContext */}
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{CRASH_DESC}</p>
            
            <details style={{ marginBottom: '2rem', padding: '1rem', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
              {/* i18n-ignore: trilingual static text outside AppContext */}
              <summary style={{ cursor: 'pointer', color: 'var(--text-muted)', fontWeight: 'bold' }}>{CRASH_DETAILS}</summary>
              <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#ff8888', whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
                <p><strong>{this.state.errorMsg}</strong></p>
                {this.state.stackLines.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
            </details>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <button className="btn btn-primary" onClick={() => {
                sessionStorage.removeItem('beniffy_last_crash');
                sessionStorage.removeItem('fastnet_last_crash');
                window.location.reload();
              }} style={{ padding: '0.75rem' }}>
                {/* i18n-ignore: trilingual static text outside AppContext */}
                {CRASH_RELOAD}
              </button>
              <button className="btn btn-secondary" onClick={() => {
                localStorage.removeItem('currentUser');
                localStorage.removeItem('token');
                localStorage.removeItem('beniffy_partner_session');
                localStorage.removeItem('fastnet_partner_session');
                localStorage.removeItem('beniffy_carts');
                localStorage.removeItem('fastnet_carts');
                sessionStorage.removeItem('beniffy_last_crash');
                sessionStorage.removeItem('fastnet_last_crash');
                window.location.reload();
              }} style={{ padding: '0.75rem' }}>
                {/* i18n-ignore: trilingual static text outside AppContext */}
                {CRASH_RESET}
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>,
)
