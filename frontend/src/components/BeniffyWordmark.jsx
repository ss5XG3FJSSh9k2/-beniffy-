import React from 'react';

export const BeniffyWordmark = ({ size = 24, role }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: role ? '0.25em' : '0', fontSize: `${size}px` }}>
      <span aria-label="Beniffy" style={{
        position: 'relative',
        display: 'inline-block',
        fontWeight: 800,
        letterSpacing: '-0.035em',
        lineHeight: 1,
        color: 'var(--text-main)',
        fontFamily: '"Bricolage Grotesque", "Trebuchet MS", system-ui, sans-serif'
      }}>
        {/* i18n-ignore: Brand wordmark syllable */}
        <span aria-hidden="true">ben</span>
        <span aria-hidden="true" style={{ position: 'relative', display: 'inline-block' }}>
          ı
          <span style={{
            position: 'absolute',
            left: '50%',
            top: '0.08em',
            width: '0.21em',
            height: '0.21em',
            marginLeft: '-0.105em',
            borderRadius: '50%',
            background: '#EE6E4D'
          }}></span>
        </span>
        {/* i18n-ignore: Brand wordmark syllable */}
        <span aria-hidden="true">ffy</span>
      </span>
      {role && (
        <span aria-hidden="true" style={{
          fontSize: '0.275em',
          fontWeight: 800,
          letterSpacing: '0.34em',
          marginRight: '-0.34em',
          lineHeight: 1,
          color: 'var(--text-main)',
          textTransform: 'uppercase'
        }}>
          {role}
        </span>
      )}
    </div>
  );
};
