import React from 'react';

export function Input({
  label,
  error,
  helperText,
  icon: Icon,
  style = {},
  inputStyle = {},
  disabled = false,
  required = false,
  id,
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', width: '100%', ...style }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: '0.8125rem',
            fontWeight: 500,
            color: '#334155',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
          }}
        >
          <span>{label}</span>
          {required && <span style={{ color: '#DC2626' }}>*</span>}
        </label>
      )}

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {Icon && (
          <div
            style={{
              position: 'absolute',
              left: '0.75rem',
              color: '#94A3B8',
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Icon size={16} />
          </div>
        )}

        <input
          id={inputId}
          disabled={disabled}
          required={required}
          style={{
            width: '100%',
            padding: Icon ? '0.55rem 0.85rem 0.55rem 2.25rem' : '0.55rem 0.85rem',
            fontSize: '0.875rem',
            fontFamily: 'inherit',
            color: '#0F172A',
            backgroundColor: disabled ? '#F8FAFC' : '#FFFFFF',
            border: `1px solid ${error ? '#DC2626' : '#CBD5E1'}`,
            borderRadius: '6px',
            outline: 'none',
            transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
            ...inputStyle,
          }}
          onFocus={(e) => {
            if (!error) {
              e.currentTarget.style.borderColor = '#2563EB';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
            }
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = error ? '#DC2626' : '#CBD5E1';
            e.currentTarget.style.boxShadow = 'none';
          }}
          {...props}
        />
      </div>

      {error && <span style={{ fontSize: '0.75rem', color: '#DC2626' }}>{error}</span>}
      {!error && helperText && <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{helperText}</span>}
    </div>
  );
}

export function Textarea({
  label,
  error,
  helperText,
  style = {},
  textareaStyle = {},
  disabled = false,
  required = false,
  id,
  rows = 3,
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', width: '100%', ...style }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: '0.8125rem',
            fontWeight: 500,
            color: '#334155',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
          }}
        >
          <span>{label}</span>
          {required && <span style={{ color: '#DC2626' }}>*</span>}
        </label>
      )}

      <textarea
        id={inputId}
        disabled={disabled}
        required={required}
        rows={rows}
        style={{
          width: '100%',
          padding: '0.55rem 0.85rem',
          fontSize: '0.875rem',
          fontFamily: 'inherit',
          color: '#0F172A',
          backgroundColor: disabled ? '#F8FAFC' : '#FFFFFF',
          border: `1px solid ${error ? '#DC2626' : '#CBD5E1'}`,
          borderRadius: '6px',
          outline: 'none',
          resize: 'vertical',
          transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
          ...textareaStyle,
        }}
        onFocus={(e) => {
          if (!error) {
            e.currentTarget.style.borderColor = '#2563EB';
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
          }
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = error ? '#DC2626' : '#CBD5E1';
          e.currentTarget.style.boxShadow = 'none';
        }}
        {...props}
      />

      {error && <span style={{ fontSize: '0.75rem', color: '#DC2626' }}>{error}</span>}
      {!error && helperText && <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{helperText}</span>}
    </div>
  );
}
