import React from 'react';

export default function PageHeader({
  title,
  description,
  badge,
  action,
  style = {},
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: '1.5rem',
        marginBottom: '1.75rem',
        flexWrap: 'wrap',
        ...style,
      }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <h1
            style={{
              fontSize: '1.5rem',
              fontWeight: 700,
              color: '#0F172A',
              letterSpacing: '-0.02em',
              margin: 0,
            }}
          >
            {title}
          </h1>
          {badge && <div>{badge}</div>}
        </div>
        {description && (
          <p
            style={{
              fontSize: '0.875rem',
              color: '#64748B',
              marginTop: '0.35rem',
              margin: 0,
            }}
          >
            {description}
          </p>
        )}
      </div>

      {action && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {action}
        </div>
      )}
    </div>
  );
}
