import React, { useRef } from 'react';
import { createPortal } from 'react-dom';

export const ModalLayerContext = React.createContext({ phoneEl: null, inPhone: false });
export const ModalLayer = ({ children }) => {
  const { phoneEl, inPhone } = React.useContext(ModalLayerContext);
  return inPhone && phoneEl ? createPortal(children, phoneEl) : children;
};
