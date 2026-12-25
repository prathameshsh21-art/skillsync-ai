import React, { useState, useEffect, useRef } from 'react';
import { chatService } from '../services/chatService';
import Sidebar from '../components/chat/Sidebar';
import ChatMessage from '../components/chat/ChatMessage';
import ChatInput from '../components/chat/ChatInput';
import EmptyChat from '../components/chat/EmptyChat';
import { Loader2, AlertCircle, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import Badge from '../components/ui/Badge';

export default function ChatPage() {
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [currentTitle, setCurrentTitle] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [providerLabel, setProviderLabel] = useState('SkillSync AI');
  const [lastFallbackUsed, setLastFallbackUsed] = useState(false);

  const messagesEndRef = useRef(null);

  const formatProviderName = (providerName) => {
    switch ((providerName || '').toLowerCase()) {
      case 'groq':
        return 'Groq';
      case 'gemini':
        return 'Gemini';
      case 'ollama':
        return 'Ollama (Local)';
      case 'rule-based':
        return 'Rule-Based Fallback';
      default:
        return 'SkillSync AI';
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    loadConversations();
    loadProviderStatus();
  }, []);

  const loadProviderStatus = async () => {
    try {
      const status = await chatService.getProviderStatus();
      if (status?.provider) {
        setProviderLabel(formatProviderName(status.provider));
        setLastFallbackUsed(false);
      }
    } catch (err) {
      // Non-blocking metadata check
      console.warn('Could not load AI provider status:', err);
    }
  };

  const loadConversations = async () => {
    try {
      setError(null);
      const data = await chatService.getConversations();
      setConversations(data || []);
      if (data && data.length > 0 && !currentConversationId) {
        selectConversation(data[0].id);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
      setError('Could not load past conversations. Please check your backend connection.');
    } finally {
      setIsInitialLoading(false);
    }
  };

  const selectConversation = async (id) => {
    if (!id) return;
    try {
      setError(null);
      setIsLoading(true);
      setCurrentConversationId(id);
      const data = await chatService.getConversation(id);
      setCurrentTitle(data.title || 'Conversation');
      setMessages(data.messages || []);
    } catch (err) {
      console.error('Failed to load conversation details:', err);
      setError('Failed to load selected conversation messages.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setCurrentConversationId(null);
    setCurrentTitle('');
    setMessages([]);
    setError(null);
  };

  const handleDeleteConversation = async (id) => {
    try {
      await chatService.deleteConversation(id);
      const updated = conversations.filter((c) => c.id !== id);
      setConversations(updated);
      if (currentConversationId === id) {
        if (updated.length > 0) {
          selectConversation(updated[0].id);
        } else {
          handleNewChat();
        }
      }
    } catch (err) {
      console.error('Failed to delete conversation:', err);
      setError('Failed to delete conversation.');
    }
  };

  const handleSendMessage = async (text) => {
    if (!text || isLoading) return;

    setError(null);
    const tempUserMsg = {
      id: Date.now(),
      sender: 'USER',
      content: text,
      timestamp: new Date().toISOString(),
      sequenceNumber: messages.length + 1,
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    setIsLoading(true);

    try {
      if (!currentConversationId) {
        const newConv = await chatService.createConversation({
          initialMessage: text,
        });
        setCurrentConversationId(newConv.id);
        setCurrentTitle(newConv.title);
        const createdMessages = newConv.messages || [];
        setMessages(createdMessages);
        const latestAi = [...createdMessages].reverse().find((m) => m.sender === 'AI' && m.provider);
        if (latestAi) {
          setProviderLabel(formatProviderName(latestAi.provider));
          setLastFallbackUsed(Boolean(latestAi.fallbackUsed));
        }
        const convList = await chatService.getConversations();
        setConversations(convList);
      } else {
        const aiResponse = await chatService.sendMessage(currentConversationId, text);
        setMessages((prev) => [...prev, aiResponse]);
        if (aiResponse?.provider) {
          setProviderLabel(formatProviderName(aiResponse.provider));
          setLastFallbackUsed(Boolean(aiResponse.fallbackUsed));
        }
        const convList = await chatService.getConversations();
        setConversations(convList);
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      // Remove optimistic message because backend rolls back when AI generation fails
      setMessages((prev) => prev.filter((msg) => msg.id !== tempUserMsg.id));
      const errMsg = err.response?.data?.message || 'Error communicating with SkillSync AI. Please try again.';
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%', minHeight: 'calc(100vh - 56px)', backgroundColor: '#F8FAFC' }}>
      {/* Chat History Sidebar */}
      <Sidebar
        conversations={conversations}
        currentConversationId={currentConversationId}
        onSelectConversation={selectConversation}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        isOpen={isSidebarOpen}
      />

      {/* Main Conversation Thread Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100%', overflow: 'hidden' }}>
        {/* Header Bar */}
        <div
          style={{
            height: '52px',
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            padding: '0 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', overflow: 'hidden' }}>
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              title={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
              style={{
                background: 'transparent',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
                padding: '0.35rem',
                color: '#64748B',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isSidebarOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
            </button>

            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentTitle || 'New Career Chat'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Badge variant={lastFallbackUsed ? 'amber' : 'blue'} size="sm">
              {providerLabel}{lastFallbackUsed ? ' (fallback)' : ''} + SkillSync Context
            </Badge>
            {messages.length > 0 && (
              <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                {messages.length} messages
              </span>
            )}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            style={{
              backgroundColor: '#FEF2F2',
              borderBottom: '1px solid #FECACA',
              color: '#B91C1C',
              padding: '0.65rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.8125rem',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={15} color="#DC2626" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => setError(null)}
              style={{ background: 'transparent', border: 'none', color: '#B91C1C', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Message Thread Scroll View */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {messages.length === 0 ? (
            <EmptyChat onSelectPrompt={handleSendMessage} />
          ) : (
            <div style={{ paddingBottom: '1.5rem' }}>
              {messages.map((msg, idx) => (
                <ChatMessage key={msg.id || idx} message={msg} />
              ))}

              {isLoading && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '1.25rem 1.5rem',
                    backgroundColor: '#FFFFFF',
                    borderBottom: '1px solid #E2E8F0',
                    width: '100%',
                    maxWidth: '850px',
                    margin: '0 auto',
                    color: '#2563EB',
                    fontSize: '0.875rem',
                  }}
                >
                  <Loader2 size={16} className="animate-spin" />
                  <span>SkillSync AI is thinking...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Chat Input Bar */}
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          disabled={false}
        />
      </div>
    </div>
  );
}
