import React, { useRef } from 'react';

export const OtpInput = ({ length = 6, value, onChange, onKeyDown, onPaste, ...rest }) => {
  const handleChange = (e) => {
    const digits = (e.target.value || '').replace(/\D/g, '').slice(0, length);
    e.target.value = digits;
    if (onChange) onChange(e);
  };
  const handlePaste = (e) => {
    const pastedText = e.clipboardData ? e.clipboardData.getData('text') : '';
    if (pastedText) {
      e.preventDefault();
      const digits = pastedText.replace(/\D/g, '').slice(0, length);
      const synthEvent = {
        ...e,
        target: { ...e.target, value: digits },
        currentTarget: { ...e.currentTarget, value: digits }
      };
      if (onChange) onChange(synthEvent);
    }
    if (onPaste) onPaste(e);
  };
  return (
    <input
      {...rest}
      className={`text-input ${rest.className || ''}`.trim()}
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={length}
      value={value ?? ''}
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
        if (!/^\d$/.test(e.key)) {
          e.preventDefault();
        }
        if (onKeyDown) onKeyDown(e);
      }}
    />
  );
};
