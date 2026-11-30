import React, { useRef, useContext } from 'react';
import { ModalLayerContext } from './ModalLayer';
import { normalizeFrontendPhone } from '../lib/format';

export const PhoneInput = ({ value, onChange, onKeyDown, onPaste, ...rest }) => {
  const sanitizedValue = normalizeFrontendPhone(value);
  const handleChange = (e) => {
    const normalized = normalizeFrontendPhone(e.target.value);
    e.target.value = normalized;
    if (onChange) onChange(e);
  };
  const handlePaste = (e) => {
    const pastedText = e.clipboardData ? e.clipboardData.getData('text') : '';
    if (pastedText) {
      e.preventDefault();
      const normalized = normalizeFrontendPhone(pastedText);
      const synthEvent = {
        ...e,
        target: { ...e.target, value: normalized },
        currentTarget: { ...e.currentTarget, value: normalized }
      };
      if (onChange) onChange(synthEvent);
    }
    if (onPaste) onPaste(e);
  };
  return (
    <input
      {...rest}
      className={`text-input ${rest.className || ''}`.trim()}
      type="tel"
      inputMode="numeric"
      autoComplete="tel-national"
      maxLength={10}
      value={sanitizedValue}
      onChange={handleChange}
      onPaste={handlePaste}
      onKeyDown={(e) => {
        if (
          e.key === 'Backspace' ||
          e.key === 'Delete' ||
          e.key === 'Tab' ||
          e.key === 'Escape' ||
          e.key === 'Enter' ||
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight' ||
          e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          (e.ctrlKey || e.metaKey)
        ) {
          if (onKeyDown) onKeyDown(e);
          return;
        }
        if (!/^\d$/.test(e.key) && e.key !== '+') {
          e.preventDefault();
        }
        if (onKeyDown) onKeyDown(e);
      }}
    />
  );
};
