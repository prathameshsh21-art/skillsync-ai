import React, { useState } from 'react';
import { Plus, MessageSquare, Trash2, Search } from 'lucide-react';
import Button from '../ui/Button';

function formatRelativeTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;

  const isToday = now.toDateString() === date.toDateString();
  if (isToday) return 'Today';

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (yesterday.toDateString() === date.toDateString()) return 'Yesterday';

  const diffInDays = Math.floor(diffInSeconds / 86400);
  if (diffInDays < 7) return `${diffInDays}d ago`;

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function Sidebar({
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  isOpen,
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.lastMessagePreview && c.lastMessagePreview.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <aside
      style={{
        width: isOpen ? '280px' : '0px',
        minWidth: isOpen ? '280px' : '0px',
        maxWidth: isOpen ? '280px' : '0px',
        height: '100%',
        backgroundColor: '#FFFFFF',
        borderRight: isOpen ? '1px solid #E2E8F0' : 'none',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transition: 'width 0.2s ease, min-width 0.2s ease, max-width 0.2s ease',
        flexShrink: 0,
      }}
    >
      {/* Top Action Header */}
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', borderBottom: '1px solid #F1F5F9' }}>
        <Button
          variant="primary"
          size="md"
          icon={Plus}
          onClick={onNewChat}
          style={{ width: '100%' }}
        >
          New Chat
        </Button>

        {/* Search Filter */}
        {conversations.length > 2 && (
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: '0.65rem' }} />
            <input
              type="text"
              placeholder="Filter conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '0.4rem 0.65rem 0.4rem 2rem',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
                color: '#0F172A',
                fontSize: '0.8125rem',
                outline: 'none',
                fontFamily: 'inherit',
              }}
            />
          </div>
        )}
      </div>

      {/* Conversations Section Header */}
      <div
        style={{
          padding: '0.65rem 1rem 0.35rem 1rem',
          fontSize: '0.6875rem',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: '#94A3B8',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span>Conversations</span>
        <span
          style={{
            backgroundColor: '#F1F5F9',
            color: '#475569',
            padding: '0.1rem 0.4rem',
            borderRadius: '4px',
            fontSize: '0.6875rem',
          }}
        >
          {conversations.length}
        </span>
      </div>

      {/* Conversation List */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0.35rem 0.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem',
        }}
      >
        {filteredConversations.length === 0 ? (
          <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
            {searchTerm ? 'No matching chats found' : 'No past conversations yet.'}
          </div>
        ) : (
          filteredConversations.map((conv) => {
            const isActive = currentConversationId === conv.id;
            return (
              <div
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.55rem 0.65rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  backgroundColor: isActive ? '#EFF6FF' : 'transparent',
                  border: `1px solid ${isActive ? '#DBEAFE' : 'transparent'}`,
                  transition: 'background-color 0.12s ease',
                  position: 'relative',
                }}
                onMouseOver={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = '#F8FAFC';
                  const delBtn = e.currentTarget.querySelector('.delete-btn');
                  if (delBtn) delBtn.style.opacity = '1';
                }}
                onMouseOut={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                  const delBtn = e.currentTarget.querySelector('.delete-btn');
                  if (delBtn) delBtn.style.opacity = '0';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', overflow: 'hidden', flex: 1 }}>
                  <MessageSquare
                    size={15}
                    color={isActive ? '#2563EB' : '#94A3B8'}
                    style={{ flexShrink: 0, marginTop: '0.15rem' }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', width: '100%' }}>
                    <span
                      style={{
                        fontSize: '0.8125rem',
                        fontWeight: isActive ? 600 : 500,
                        color: isActive ? '#1D4ED8' : '#334155',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {conv.title || 'Untitled Conversation'}
                    </span>
                    {conv.lastMessagePreview && (
                      <span
                        style={{
                          fontSize: '0.75rem',
                          color: '#64748B',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          marginTop: '0.1rem',
                        }}
                      >
                        {conv.lastMessagePreview}
                      </span>
                    )}
                    <span style={{ fontSize: '0.6875rem', color: '#94A3B8', marginTop: '0.15rem' }}>
                      {formatRelativeTime(conv.updatedAt)}
                    </span>
                  </div>
                </div>

                <button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`Delete conversation "${conv.title}"?`)) {
                      onDeleteConversation(conv.id);
                    }
                  }}
                  title="Delete conversation"
                  style={{
                    opacity: 0,
                    background: 'transparent',
                    border: 'none',
                    padding: '0.25rem',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginLeft: '0.25rem',
                    transition: 'opacity 0.15s ease, color 0.15s ease',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.color = '#DC2626';
                    e.currentTarget.style.backgroundColor = '#FEF2F2';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.color = '#94A3B8';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
