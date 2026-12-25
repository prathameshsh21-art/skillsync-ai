import React from 'react';

export default function Button({
  children,
  variant = 'primary', // primary | secondary | outline | ghost | danger
  size = 'md',        // sm | md | lg
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  className = '',
  style = {},
  onClick,
  type = 'button',
  ...props
}) {
  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.45rem',
    fontWeight: 500,
    borderRadius: '6px',
    border: '1px solid transparent',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.65 : 1,
    transition: 'all 0.15s ease',
    textDecoration: 'none',
    fontFamily: 'inherit',
    lineHeight: 1,
    whiteSpace: 'nowrap',
    boxShadow: 'none',
  };

  const sizeStyles = {
    sm: { padding: '0.4rem 0.75rem', fontSize: '0.8125rem' },
    md: { padding: '0.55rem 1rem', fontSize: '0.875rem' },
    lg: { padding: '0.75rem 1.35rem', fontSize: '0.9375rem' },
  };

  const variantStyles = {
    primary: {
      backgroundColor: '#2563EB',
      color: '#FFFFFF',
      borderColor: '#2563EB',
    },
    secondary: {
      backgroundColor: '#F1F5F9',
      color: '#0F172A',
      borderColor: '#E2E8F0',
    },
    outline: {
      backgroundColor: '#FFFFFF',
      color: '#334155',
      borderColor: '#CBD5E1',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: '#475569',
      borderColor: 'transparent',
    },
    danger: {
      backgroundColor: '#DC2626',
      color: '#FFFFFF',
      borderColor: '#DC2626',
    },
  };

  const computedStyle = {
    ...baseStyle,
    ...sizeStyles[size],
    ...variantStyles[variant],
    ...style,
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      style={computedStyle}
      onMouseOver={(e) => {
        if (disabled || loading) return;
        if (variant === 'primary') e.currentTarget.style.backgroundColor = '#1D4ED8';
        if (variant === 'secondary') e.currentTarget.style.backgroundColor = '#E2E8F0';
        if (variant === 'outline') e.currentTarget.style.backgroundColor = '#F8FAFC';
        if (variant === 'ghost') e.currentTarget.style.backgroundColor = '#F1F5F9';
        if (variant === 'danger') e.currentTarget.style.backgroundColor = '#B91C1C';
      }}
      onMouseOut={(e) => {
        if (disabled || loading) return;
        if (variant === 'primary') e.currentTarget.style.backgroundColor = '#2563EB';
        if (variant === 'secondary') e.currentTarget.style.backgroundColor = '#F1F5F9';
        if (variant === 'outline') e.currentTarget.style.backgroundColor = '#FFFFFF';
        if (variant === 'ghost') e.currentTarget.style.backgroundColor = 'transparent';
        if (variant === 'danger') e.currentTarget.style.backgroundColor = '#DC2626';
      }}
      {...props}
    >
      {loading && (
        <svg
          style={{ width: '14px', height: '14px', animation: 'spin 1s linear infinite' }}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path
            style={{ opacity: 0.75 }}
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      )}
      {!loading && Icon && iconPosition === 'left' && <Icon size={size === 'sm' ? 14 : 16} />}
      <span>{children}</span>
      {!loading && Icon && iconPosition === 'right' && <Icon size={size === 'sm' ? 14 : 16} />}
    </button>
  );
}
