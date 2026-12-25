import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, User as UserIcon, Copy, Check } from 'lucide-react';

export default function ChatMessage({ message }) {
  const isAi = message.sender === 'AI' || message.sender === 'SYSTEM';
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formattedTime = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div
      style={{
        display: 'flex',
        gap: '0.85rem',
        padding: '1.25rem 1.5rem',
        backgroundColor: isAi ? '#FFFFFF' : '#F8FAFC',
        borderBottom: '1px solid #E2E8F0',
        width: '100%',
        maxWidth: '850px',
        margin: '0 auto',
      }}
    >
      {/* Avatar */}
      <div style={{ flexShrink: 0 }}>
        {isAi ? (
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: '2px',
            }}
          >
            <Bot size={18} />
          </div>
        ) : (
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              backgroundColor: '#E2E8F0',
              color: '#475569',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: '2px',
            }}
          >
            <UserIcon size={16} />
          </div>
        )}
      </div>

      {/* Message Body */}
      <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.35rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <span
              style={{
                fontWeight: 600,
                fontSize: '0.875rem',
                color: isAi ? '#2563EB' : '#0F172A',
              }}
            >
              {isAi ? 'SkillSync Career Assistant' : 'You'}
            </span>
            {formattedTime && (
              <span style={{ fontSize: '0.6875rem', color: '#94A3B8' }}>
                {formattedTime}
              </span>
            )}
          </div>

          <button
            onClick={handleCopy}
            title="Copy message text"
            style={{
              background: 'transparent',
              border: 'none',
              color: copied ? '#16A34A' : '#94A3B8',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              padding: '0.2rem 0.4rem',
              borderRadius: '4px',
              fontSize: '0.75rem',
              transition: 'color 0.15s ease',
            }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {/* Content */}
        <div className="markdown-body">
          {isAi ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          ) : (
            <p style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: '#0F172A', margin: 0, fontSize: '0.9375rem' }}>
              {message.content}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
