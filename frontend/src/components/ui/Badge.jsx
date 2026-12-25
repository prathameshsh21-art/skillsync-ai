import React from 'react';

export default function Badge({
  children,
  variant = 'blue', // blue | green | amber | red | neutral | outline
  size = 'sm',      // sm | md
  style = {},
  ...props
}) {
  const variantStyles = {
    blue: {
      backgroundColor: '#EFF6FF',
      color: '#1D4ED8',
      border: '1px solid #DBEAFE',
    },
    green: {
      backgroundColor: '#F0FDF4',
      color: '#15803D',
      border: '1px solid #DCFCE7',
    },
    amber: {
      backgroundColor: '#FFFBEB',
      color: '#B45309',
      border: '1px solid #FEF3C7',
    },
    red: {
      backgroundColor: '#FEF2F2',
      color: '#B91C1C',
      border: '1px solid #FEE2E2',
    },
    neutral: {
      backgroundColor: '#F1F5F9',
      color: '#475569',
      border: '1px solid #E2E8F0',
    },
    outline: {
      backgroundColor: 'transparent',
      color: '#64748B',
      border: '1px solid #CBD5E1',
    },
  };

  const sizeStyles = {
    sm: {
      padding: '0.15rem 0.5rem',
      fontSize: '0.75rem',
      fontWeight: 500,
      borderRadius: '4px',
    },
    md: {
      padding: '0.25rem 0.65rem',
      fontSize: '0.8125rem',
      fontWeight: 500,
      borderRadius: '6px',
    },
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25rem',
        lineHeight: 1.2,
        ...variantStyles[variant],
        ...sizeStyles[size],
        ...style,
      }}
      {...props}
    >
      {children}
    </span>
  );
}
