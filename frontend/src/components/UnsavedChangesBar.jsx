import React from 'react';

export const UnsavedChangesBar = ({ isDirty, saving, onSave, onDiscard, t }) => {
  if (!isDirty) return null;
  return (
    <div
      className="settings-unsaved-bar unsaved-changes-bar"
      role="region"
      aria-label={t('Unsaved changes bar', 'बिना सहेजे बदलाव बार', 'অসংরক্ষিত পরিবর্তন বার')}
    >
      <div className="settings-unsaved-bar-text">
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>
          {t('Unsaved changes', 'बदलाव सहेजे नहीं गए', 'পরিবর্তন সংরক্ষিত হয়নি')}
        </span>
      </div>
      <div className="settings-unsaved-bar-actions">
        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', minHeight: '32px' }}
          onClick={onDiscard}
        >
          {t('Discard', 'खारिज करें', 'বাতিল করুন')}
        </button>
        <button
          type="button"
          className="btn btn-accent"
          disabled={saving}
          style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', minHeight: '32px' }}
          onClick={onSave}
        >
          {saving ? t('Saving...', 'सहेजा जा रहा है...', 'সংরক্ষণ করা হচ্ছে...') : t('Save', 'सहेजें', 'সংরক্ষণ করুন')}
        </button>
      </div>
    </div>
  );
};
