import { useState, useEffect, useCallback, useRef } from 'react';

export const useLeaveGuard = (isDirty, onSave, onDiscard) => {
  const [showModal, setShowModal] = useState(false);
  const pendingActionRef = useRef(null);
  const onSaveRef = useRef(onSave);
  const onDiscardRef = useRef(onDiscard);
  onSaveRef.current = onSave;
  onDiscardRef.current = onDiscard;

  const confirmLeave = useCallback((action) => {
    if (isDirty) {
      pendingActionRef.current = action;
      setShowModal(true);
      return false;
    }
    if (typeof action === 'function') action();
    return true;
  }, [isDirty]);

  const handleAction = useCallback(async (choice) => {
    if (choice === 'stay') {
      setShowModal(false);
      pendingActionRef.current = null;
    } else if (choice === 'discard') {
      if (typeof onDiscardRef.current === 'function') {
        onDiscardRef.current();
      }
      setShowModal(false);
      const action = pendingActionRef.current;
      pendingActionRef.current = null;
      if (typeof action === 'function') action();
    } else if (choice === 'save') {
      let ok = true;
      if (typeof onSaveRef.current === 'function') {
        ok = await onSaveRef.current();
      }
      if (ok !== false) {
        setShowModal(false);
        const action = pendingActionRef.current;
        pendingActionRef.current = null;
        if (typeof action === 'function') action();
      } else {
        setShowModal(false);
      }
    }
  }, []);

  return { showModal, confirmLeave, handleAction };
};
