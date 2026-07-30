import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check } from './Icons';

export default function CustomSelect({ value, onChange, options = [], placeholder = 'Select an option', height = '48px', fontSize = '13.5px', background = 'var(--card)' }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(o => (o.value ?? o.id) === value) || options[0];
  const selectedLabel = selectedOption ? (selectedOption.label || selectedOption.name) : placeholder;

  return (
    <div className="custom-select-container" ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      {/* Trigger Button */}
      <button
        type="button"
        className={`custom-select-trigger ${isOpen ? 'is-open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          height: height,
          padding: parseInt(height) <= 38 ? '0 12px' : '0 18px',
          borderRadius: parseInt(height) <= 38 ? '10px' : '14px',
          background: background,
          color: 'var(--ink)',
          border: '1px solid var(--border)',
          fontSize: fontSize,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          outline: 'none',
          transition: 'all 0.15s ease',
          boxShadow: isOpen ? '0 0 0 3px rgba(0,0,0,0.06)' : 'none',
        }}
      >
        <span style={{ fontWeight: 400, fontSize: fontSize, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selectedLabel}
        </span>
        <ChevronDown
          size={16}
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
            color: 'var(--muted)',
            flexShrink: 0,
            marginLeft: 8,
          }}
        />
      </button>

      {/* Floating Options Menu */}
      {isOpen && (
        <div
          className="custom-select-menu"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            zIndex: 1000,
            maxHeight: '260px',
            overflowY: 'auto',
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            boxShadow: '0 12px 32px rgba(0,0,0,0.18)',
            padding: '6px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            animation: 'fadeIn 0.15s ease-out',
          }}
        >
          {options.map(opt => {
            const optVal = opt.value ?? opt.id;
            const optLabel = opt.label || opt.name;
            const isSelected = optVal === value;

            return (
              <button
                key={optVal}
                type="button"
                className={`custom-select-item ${isSelected ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(optVal);
                  setIsOpen(false);
                }}
                style={{
                  width: '100%',
                  padding: '9px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: isSelected ? 'var(--subtle)' : 'transparent',
                  color: 'var(--ink)',
                  fontSize: fontSize || '13.5px',
                  fontWeight: isSelected ? 500 : 400,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.12s ease',
                }}
              >
                <span>{optLabel}</span>
                {isSelected && <Check size={14} style={{ color: 'var(--ink)' }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
