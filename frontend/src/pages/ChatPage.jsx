import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { chatService } from '../services/chatService';
import Sidebar from '../components/chat/Sidebar';
import ChatMessage from '../components/chat/ChatMessage';
import ChatInput from '../components/chat/ChatInput';
import EmptyChat from '../components/chat/EmptyChat';
import { Loader2, AlertCircle, PanelLeftClose, PanelLeftOpen, ArrowLeft, BookOpen } from 'lucide-react';
import Badge from '../components/ui/Badge';

const PROFICIENCY_OPTIONS = [
  { value: 'Beginner', label: 'Beginner — I am completely new to this.' },
  { value: 'Intermediate', label: 'Intermediate — I know the basics and have some practical experience.' },
  { value: 'Advanced', label: 'Advanced — I understand the concepts and have worked with them.' },
];

const LANGUAGE_OPTIONS = ['English', 'Hindi', 'Kannada'];

export default function ChatPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [currentTitle, setCurrentTitle] = useState('');
  const [conversationType, setConversationType] = useState('GENERAL');
  const [mentorContext, setMentorContext] = useState(null);
  const [prefillText, setPrefillText] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [providerLabel, setProviderLabel] = useState('SkillSync AI');
  const [lastFallbackUsed, setLastFallbackUsed] = useState(false);

  const messagesEndRef = useRef(null);
  const mentorInitStartedRef = useRef(false);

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
    const incomingMentor = location.state?.mentorContext;
    const incomingDraft = location.state?.suggestedMessage;

    if (incomingMentor && !mentorInitStartedRef.current) {
      mentorInitStartedRef.current = true;
      initMentorConversation(incomingMentor, incomingDraft);
      navigate('/chat', { replace: true, state: {} });
    } else if (!incomingMentor) {
      loadConversations();
    }
    loadProviderStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initMentorConversation = async (ctx, suggestedMessage) => {
    try {
      setError(null);
      setIsInitialLoading(true);
      const existingList = await chatService.getConversations().catch(() => []);
      const title = ctx.taskTitle
        ? `Mentor: ${ctx.taskTitle}`.slice(0, 60)
        : `Learn ${ctx.skillName}`.slice(0, 60);

      // Create the new contextual conversation WITHOUT initialMessage so nothing auto-sends
      const created = await chatService.createConversation({
        title,
        mentorContext: ctx,
      });

      setCurrentConversationId(created.id);
      setCurrentTitle(created.title || title);
      setConversationType(created.conversationType || 'LEARNING_MENTOR');
      setMentorContext(created.mentorContext || ctx);
      setMessages(created.messages || []);
      setPrefillText(suggestedMessage || '');

      const updatedList = await chatService.getConversations().catch(() => existingList);
      setConversations(updatedList);
    } catch (err) {
      console.error('Failed to start contextual learning mentor chat:', err);
      setError(err.response?.data?.message || 'Could not start contextual learning conversation.');
      loadConversations();
    } finally {
      setIsInitialLoading(false);
    }
  };

  const handlePrefillConsumed = useCallback(() => {
    setPrefillText('');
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
      setConversationType(data.conversationType || 'GENERAL');
      setMentorContext(data.mentorContext || null);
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
    setConversationType('GENERAL');
    setMentorContext(null);
    setPrefillText('');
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
        if (conversationType === 'LEARNING_MENTOR') {
          const detail = await chatService.getConversation(currentConversationId).catch(() => null);
          if (detail) {
            setMentorContext(detail.mentorContext || null);
          }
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

        {/* Contextual Learning Mentor Bar */}
        {conversationType === 'LEARNING_MENTOR' && mentorContext && (
          <div
            style={{
              backgroundColor: '#EFF6FF',
              borderBottom: '1px solid #BFDBFE',
              padding: '0.6rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.65rem',
              fontSize: '0.8125rem',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', color: '#1E3A8A' }}>
              <BookOpen size={15} />
              <span>
                <strong>Learning Mentor:</strong> {mentorContext.skillName}
                {mentorContext.targetRole ? ` • ${mentorContext.targetRole}` : ''}
              </span>
              {mentorContext.selectedProficiency && (
                <Badge variant="blue" size="sm">{mentorContext.selectedProficiency}</Badge>
              )}
              {mentorContext.preferredLanguage && (
                <Badge variant="slate" size="sm">{mentorContext.preferredLanguage}</Badge>
              )}
            </div>
            <button
              type="button"
              onClick={() => navigate('/skill-gap')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                backgroundColor: '#FFFFFF',
                border: '1px solid #93C5FD',
                borderRadius: '6px',
                padding: '0.3rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#1D4ED8',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={13} />
              Back to Skill Gap &amp; Roadmap
            </button>
          </div>
        )}

        {/* Message Thread Scroll View */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {messages.length === 0 ? (
            conversationType === 'LEARNING_MENTOR' && mentorContext ? (
              <div style={{ maxWidth: '720px', margin: '3rem auto', padding: '1.5rem', textAlign: 'center' }}>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#0F172A', margin: '0 0 0.5rem' }}>
                  Ready to learn {mentorContext.skillName}
                </h2>
                <p style={{ fontSize: '0.875rem', color: '#475569', margin: 0, lineHeight: 1.6 }}>
                  Your introductory message is prefilled below so you can review or edit it before sending.
                  After you send it, I&apos;ll ask about your current proficiency level and preferred learning language.
                </p>
              </div>
            ) : (
              <EmptyChat onSelectPrompt={handleSendMessage} />
            )
          ) : (
            <div style={{ paddingBottom: '1.5rem' }}>
              {messages.map((msg, idx) => (
                <ChatMessage key={msg.id || idx} message={msg} />
              ))}

              {/* Guided Quick-Reply Choices for Learning Mentor */}
              {!isLoading && conversationType === 'LEARNING_MENTOR' && mentorContext?.mentorStage === 'ASK_PROFICIENCY' && (
                <div style={{ maxWidth: '850px', margin: '0.75rem auto 0', padding: '0 1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {PROFICIENCY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSendMessage(opt.label)}
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #93C5FD',
                        color: '#1D4ED8',
                        borderRadius: '6px',
                        padding: '0.45rem 0.75rem',
                        fontSize: '0.8125rem',
                        fontWeight: 500,
                        cursor: 'pointer',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {!isLoading && conversationType === 'LEARNING_MENTOR' && mentorContext?.mentorStage === 'ASK_LANGUAGE' && (
                <div style={{ maxWidth: '850px', margin: '0.75rem auto 0', padding: '0 1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleSendMessage(lang)}
                      style={{
                        backgroundColor: lang === 'English' && mentorContext.languageFallbackOffered ? '#2563EB' : '#FFFFFF',
                        border: '1px solid #93C5FD',
                        color: lang === 'English' && mentorContext.languageFallbackOffered ? '#FFFFFF' : '#1D4ED8',
                        borderRadius: '6px',
                        padding: '0.45rem 0.85rem',
                        fontSize: '0.8125rem',
                        fontWeight: 500,
                        cursor: 'pointer',
                      }}
                    >
                      {lang === 'English' && mentorContext.languageFallbackOffered ? 'Switch to English' : lang}
                    </button>
                  ))}
                </div>
              )}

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
          prefillText={prefillText}
          onPrefillConsumed={handlePrefillConsumed}
        />
      </div>
    </div>
  );
}
