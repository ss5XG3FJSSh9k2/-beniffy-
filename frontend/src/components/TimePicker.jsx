import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Clock } from 'lucide-react';
import { ModalLayer } from './ModalLayer';
import { useApp } from '../context/AppContext';

export const TimePicker = ({ value, onChange }) => {
  const { t } = useApp() || {};
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState({ hour12: '12', minute: '00', meridiem: 'AM' });
  const selectedHourRef = useRef(null);
  const selectedMinuteRef = useRef(null);
  const selectedMeridiemRef = useRef(null);

  const to12h = (hhmm) => {
    if (!hhmm) return { hour12: '12', minute: '00', meridiem: 'AM' };
    const [h, m] = hhmm.split(':');
    let hour = parseInt(h, 10);
    const minute = m || '00';
    const meridiem = hour >= 12 ? 'PM' : 'AM';
    if (hour === 0) hour = 12;
    if (hour > 12) hour -= 12;
    return { hour12: hour.toString(), minute, meridiem };
  };

  const to24h = (hour12, minute, meridiem) => {
    let h = parseInt(hour12, 10);
    if (meridiem === 'AM' && h === 12) h = 0;
    if (meridiem === 'PM' && h < 12) h += 12;
    return `${h.toString().padStart(2, '0')}:${minute.padStart(2, '0')}`;
  };

  const format12h = (hhmm) => {
    if (!hhmm) return '';
    const { hour12, minute, meridiem } = to12h(hhmm);
    return `${hour12.padStart(2, '0')}:${minute} ${meridiem}`;
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const scrollSelected = () => {
      selectedHourRef.current?.scrollIntoView({ block: 'center' });
      selectedMinuteRef.current?.scrollIntoView({ block: 'center' });
      selectedMeridiemRef.current?.scrollIntoView({ block: 'center' });
    };
    scrollSelected();
    const raf = window.requestAnimationFrame(scrollSelected);
    return () => window.cancelAnimationFrame(raf);
  }, [isOpen]);

  const handleOpen = () => {
    setDraft(to12h(value));
    setIsOpen(true);
  };

  const handleOk = () => {
    onChange(to24h(draft.hour12, draft.minute, draft.meridiem));
    setIsOpen(false);
  };

  const hours = ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
  const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));
  const meridiems = ['AM', 'PM'];

  return (
    <div style={{ position: 'relative' }}>
      <div 
        className="text-input" 
        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        onClick={handleOpen}
        role="button"
        tabIndex={0}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') handleOpen(); }}
      >
        <span>{format12h(value) || 'Select Time'}</span>
        <Clock size={16} style={{ color: 'var(--text-muted)' }} />
      </div>
      
      {isOpen && (
        <ModalLayer>
          <div
            className="modal-overlay"
            onClick={() => setIsOpen(false)}
          >
            <div
              className="modal-content"
              style={{
                width: '300px',
                padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem'
              }}
              onClick={e => e.stopPropagation()}
            >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', height: '180px' }}>
              <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {hours.map(h => {
                  const isSelected = draft.hour12 === h;
                  return (
                    <button 
                      type="button"
                      key={h} 
                      ref={isSelected ? selectedHourRef : null}
                      aria-pressed={isSelected}
                      onClick={() => setDraft({ ...draft, hour12: h })}
                      style={{ 
                        padding: '0.5rem', 
                        margin: 0,
                        textAlign: 'center', 
                        cursor: 'pointer',
                        minHeight: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isSelected ? 'var(--accent)' : 'transparent',
                        borderRadius: '4px',
                        color: isSelected ? 'var(--on-primary)' : 'inherit',
                        border: 'none',
                        font: 'inherit',
                        lineHeight: 'inherit',
                        width: '100%'
                      }}
                    >
                      {h.padStart(2, '0')}
                    </button>
                  );
                })}
              </div>
              <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {minutes.map(m => {
                  const isSelected = draft.minute === m;
                  return (
                    <button 
                      type="button"
                      key={m} 
                      ref={isSelected ? selectedMinuteRef : null}
                      aria-pressed={isSelected}
                      onClick={() => setDraft({ ...draft, minute: m })}
                      style={{ 
                        padding: '0.5rem', 
                        margin: 0,
                        textAlign: 'center', 
                        cursor: 'pointer',
                        minHeight: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isSelected ? 'var(--accent)' : 'transparent',
                        borderRadius: '4px',
                        color: isSelected ? 'var(--on-primary)' : 'inherit',
                        border: 'none',
                        font: 'inherit',
                        lineHeight: 'inherit',
                        width: '100%'
                      }}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
              <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {meridiems.map(m => {
                  const isSelected = draft.meridiem === m;
                  return (
                    <button 
                      type="button"
                      key={m} 
                      ref={isSelected ? selectedMeridiemRef : null}
                      aria-pressed={isSelected}
                      onClick={() => setDraft({ ...draft, meridiem: m })}
                      style={{ 
                        padding: '0.5rem', 
                        margin: 0,
                        textAlign: 'center', 
                        cursor: 'pointer',
                        minHeight: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isSelected ? 'var(--accent)' : 'transparent',
                        borderRadius: '4px',
                        color: isSelected ? 'var(--on-primary)' : 'inherit',
                        border: 'none',
                        font: 'inherit',
                        lineHeight: 'inherit',
                        width: '100%'
                      }}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button className="btn btn-secondary" onClick={() => setIsOpen(false)}>{t ? t('Cancel', 'रद्द करें', 'বাতিল করুন') : 'Cancel'}</button>
              <button className="btn btn-accent" onClick={handleOk}>OK</button>
            </div>
          </div>
        </div>
        </ModalLayer>
      )}
    </div>
  );
};
