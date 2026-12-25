import React from 'react';

export default function Card({
  children,
  title,
  subtitle,
  action,
  className = '',
  style = {},
  headerStyle = {},
  bodyStyle = {},
  footer,
  footerStyle = {},
  noPadding = false,
  ...props
}) {
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '8px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        ...style,
      }}
      {...props}
    >
      {(title || action) && (
        <div
          style={{
            padding: '1rem 1.25rem',
            borderBottom: '1px solid #F1F5F9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            ...headerStyle,
          }}
        >
          <div>
            {title && (
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0F172A', margin: 0 }}>
                {title}
              </h3>
            )}
            {subtitle && (
              <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '0.2rem', margin: 0 }}>
                {subtitle}
              </p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}

      <div
        style={{
          padding: noPadding ? '0' : '1.25rem',
          flex: 1,
          ...bodyStyle,
        }}
      >
        {children}
      </div>

      {footer && (
        <div
          style={{
            padding: '0.75rem 1.25rem',
            borderTop: '1px solid #F1F5F9',
            backgroundColor: '#FAFAFA',
            ...footerStyle,
          }}
        >
          {footer}
        </div>
      )}
    </div>
  );
}
