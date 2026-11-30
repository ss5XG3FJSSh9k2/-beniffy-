import React from 'react';

export class PanelErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("PanelErrorBoundary caught an error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      const t = this.props.t || ((en, hi, bn) => en);
      return (
        <div style={{ padding: '2rem', background: 'var(--danger-bg)', border: '1px solid var(--danger)', borderRadius: '8px', color: 'var(--danger-text)', margin: '1rem 0' }}>
          <h3 style={{ marginBottom: '0.5rem' }}>{t('Unable to load panel', 'पैनल लोड करने में असमर्थ', 'প্যানেল লোড করতে অক্ষম')}</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            {t('An unexpected error occurred while rendering this view', 'यह दृश्य प्रस्तुत करते समय एक अप्रत्याशित त्रुटि हुई', 'এই ভিউ রেন্ডার করার সময় একটি অপ্রত্যাশিত ত্রুটি ঘটেছে')} ({this.state.error?.message || t('Unknown error', 'अज्ञात त्रुटि', 'অজানা ত্রুটি')}).
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-secondary" onClick={() => this.setState({ hasError: false, error: null })}>
              {t('Try Again', 'पुनः प्रयास करें', 'আবার চেষ্টা করুন')}
            </button>
            <button className="btn btn-primary" onClick={() => window.location.reload()}>
              {t('Reload', 'पुनः लोड करें', 'রিলোড করুন')}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
