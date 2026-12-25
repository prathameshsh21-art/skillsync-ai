import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';

export default function ChatInput({ onSendMessage, isLoading, disabled, prefillText, onPrefillConsumed }) {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (prefillText) {
      setText(prefillText);
      onPrefillConsumed?.();
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  }, [prefillText, onPrefillConsumed]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [text]);

  const handleSubmit = (e) => {
    e?.preventDefault?.();
    if (!text.trim() || isLoading || disabled) return;
    onSendMessage(text.trim());
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div
      style={{
        padding: '1rem 1.5rem',
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid #E2E8F0',
        width: '100%',
        position: 'relative',
        flexShrink: 0,
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: '850px',
          margin: '0 auto',
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-end',
          backgroundColor: '#FFFFFF',
          border: '1px solid #CBD5E1',
          borderRadius: '8px',
          padding: '0.5rem 0.75rem 0.5rem 0.85rem',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
          transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = '#2563EB';
          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = '#CBD5E1';
          e.currentTarget.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.05)';
        }}
      >
        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a technical, career, interview, or resume question..."
          disabled={isLoading || disabled}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#0F172A',
            fontSize: '0.875rem',
            fontFamily: 'inherit',
            resize: 'none',
            maxHeight: '160px',
            lineHeight: 1.5,
            padding: '0.35rem 0',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '0.5rem' }}>
          <button
            type="submit"
            disabled={!text.trim() || isLoading || disabled}
            title="Send message (Enter)"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              backgroundColor: text.trim() && !isLoading && !disabled ? '#2563EB' : '#F1F5F9',
              color: text.trim() && !isLoading && !disabled ? '#FFFFFF' : '#94A3B8',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: text.trim() && !isLoading && !disabled ? 'pointer' : 'not-allowed',
              transition: 'all 0.15s ease',
            }}
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={15} />
            )}
          </button>
        </div>
      </form>

      <div
        style={{
          maxWidth: '850px',
          margin: '0.35rem auto 0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.6875rem',
          color: '#94A3B8',
        }}
      >
        <span>Shift + Enter for new line • Enter to send</span>
        <span>SkillSync AI Assistant</span>
      </div>
    </div>
  );
}
