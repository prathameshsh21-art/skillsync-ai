import React from 'react';
import { Sparkles } from 'lucide-react';

/**
 * CharacterSpeechBubble
 * 
 * Accessible dialogue / explanation bubble displayed with the female & male career guides.
 */
export default function CharacterSpeechBubble({
  text,
  speaker = 'both', // 'female' | 'male' | 'both'
  variant = 'default', // 'default' | 'highlight' | 'celebration'
  style = {},
}) {
  if (!text) return null;

  const getBorderColor = () => {
    if (variant === 'celebration') return '#86EFAC';
    if (variant === 'highlight') return '#93C5FD';
    return '#CBD5E1';
  };

  const getBgColor = () => {
    if (variant === 'celebration') return '#F0FDF4';
    if (variant === 'highlight') return '#EFF6FF';
    return '#FFFFFF';
  };

  const getTextColor = () => {
    if (variant === 'celebration') return '#166534';
    if (variant === 'highlight') return '#1E40AF';
    return '#1E293B';
  };

  return (
    <div
      style={{
        position: 'relative',
        backgroundColor: getBgColor(),
        border: `1.5px solid ${getBorderColor()}`,
        borderRadius: '10px',
        padding: '0.75rem 1rem',
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
        maxWidth: '380px',
        margin: '0 auto 1rem auto',
        transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        zIndex: 20,
        ...style,
      }}
      role="status"
      aria-live="polite"
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
        {variant === 'celebration' && (
          <Sparkles size={16} color="#16A34A" style={{ flexShrink: 0, marginTop: '2px' }} />
        )}
        <div
          style={{
            fontSize: '0.875rem',
            fontWeight: 500,
            color: getTextColor(),
            lineHeight: 1.5,
          }}
        >
          {text}
        </div>
      </div>

      {/* Speech Bubble Pointer Tip */}
      <div
        style={{
          position: 'absolute',
          bottom: '-7px',
          left: speaker === 'female' ? '25%' : speaker === 'male' ? '75%' : '50%',
          transform: 'translateX(-50%) rotate(45deg)',
          width: '12px',
          height: '12px',
          backgroundColor: getBgColor(),
          borderRight: `1.5px solid ${getBorderColor()}`,
          borderBottom: `1.5px solid ${getBorderColor()}`,
        }}
      />
    </div>
  );
}
