import React, { useState, useEffect } from 'react';
import { resolveImageUrl } from '../lib/images';

export const ProductImage = ({ src, alt, style, t, className, containerStyle }) => {
  const [hasError, setHasError] = useState(false);
  const resolved = resolveImageUrl(src);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!resolved || hasError) {
    return (
      <div
        className={className}
        style={{
          width: style?.width || '100%',
          height: style?.height || '100%',
          borderRadius: style?.borderRadius || '6px',
          backgroundColor: 'var(--surface-overlay)',
          color: 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.65rem',
          textAlign: 'center',
          padding: '0.2rem',
          userSelect: 'none',
          boxSizing: 'border-box',
          flexShrink: style?.flexShrink !== undefined ? style.flexShrink : 0,
          ...containerStyle
        }}
      >
        <span>{t ? t('No photo', 'कोई फ़ोटो नहीं', 'ছবি নেই') : 'No photo'}</span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt || ''}
      className={className}
      style={style}
      onError={() => setHasError(true)}
    />
  );
};
