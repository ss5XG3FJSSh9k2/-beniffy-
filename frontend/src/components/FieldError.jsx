import React from 'react';
import { AlertCircle } from 'lucide-react';

export const FieldError = ({ error }) => {
  if (!error) return null;
  return (
    <div className="field-error-text">
      <AlertCircle size={12} /> {error}
    </div>
  );
};
