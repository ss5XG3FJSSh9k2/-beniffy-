import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';

export function UpiQrCode({ upiUrl, size = 120 }) {
  const [svgMarkup, setSvgMarkup] = useState('');
  useEffect(() => {
    let active = true;
    if (!upiUrl) {
      setSvgMarkup('');
      return;
    }
    QRCode.toString(upiUrl, { type: 'svg', margin: 1, width: size })
      .then(svg => {
        if (active) setSvgMarkup(svg);
      })
      .catch(() => {
        if (active) setSvgMarkup('');
      });
    return () => {
      active = false;
    };
  }, [upiUrl, size]);

  if (!svgMarkup) return null;
  return (
    <div
      className="upi-qr-wrapper"
      style={{
        display: 'inline-block',
        background: '#ffffff',
        padding: '0.35rem',
        borderRadius: '8px',
        border: '1px solid var(--border-color)',
        boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
      }}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
}
