import React from 'react';
import { Bot, ArrowUpRight, Code2, Compass, BookOpen, FileText } from 'lucide-react';

const SUGGESTED_PROMPTS = [
  {
    title: "Explain Java Collections",
    desc: "Understand differences between List, Set, Map, and internal workings of HashMap.",
    prompt: "Explain the Java Collections Framework, specifically HashMap vs ConcurrentHashMap with code examples.",
    icon: Code2,
  },
  {
    title: "Review my career skills",
    desc: "Evaluate current tech stack readiness against junior backend developer roles.",
    prompt: "Based on my profile, what core skills should I improve to become a stronger Java backend candidate?",
    icon: Compass,
  },
  {
    title: "Prepare me for a Java interview",
    desc: "Generate expected technical and Spring Boot interview questions with answers.",
    prompt: "Give me 10 essential Java and Spring Boot interview questions with clear concept explanations.",
    icon: BookOpen,
  },
  {
    title: "Help me improve my resume",
    desc: "Constructive feedback on project descriptions, keywords, and technical impact.",
    prompt: "How can I improve my technical project descriptions on my resume to make them more impactful?",
    icon: FileText,
  },
];

export default function EmptyChat({ onSelectPrompt }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '65vh',
        padding: '2rem 1.5rem',
        textAlign: 'center',
        maxWidth: '780px',
        margin: '0 auto',
        width: '100%',
      }}
    >
      {/* Subtle Avatar */}
      <div
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '8px',
          backgroundColor: '#EFF6FF',
          color: '#2563EB',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1rem',
          border: '1px solid #DBEAFE',
        }}
      >
        <Bot size={22} />
      </div>

      <h2
        style={{
          fontSize: '1.5rem',
          fontWeight: 700,
          color: '#0F172A',
          letterSpacing: '-0.02em',
          marginBottom: '0.4rem',
        }}
      >
        How can I help with your career today?
      </h2>

      <p
        style={{
          fontSize: '0.9375rem',
          color: '#64748B',
          maxWidth: '480px',
          lineHeight: 1.5,
          marginBottom: '2rem',
        }}
      >
        Ask questions about Java, Spring Boot, career roadmaps, resume improvements, interview preparation, or specific code examples.
      </p>

      {/* Suggestion Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '0.85rem',
          width: '100%',
        }}
      >
        {SUGGESTED_PROMPTS.map((item, index) => {
          const IconComponent = item.icon;
          return (
            <button
              key={index}
              onClick={() => onSelectPrompt(item.prompt)}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                textAlign: 'left',
                padding: '0.9rem 1rem',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                gap: '0.75rem',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.borderColor = '#93C5FD';
                e.currentTarget.style.backgroundColor = '#F8FAFC';
                e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.04)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.borderColor = '#E2E8F0';
                e.currentTarget.style.backgroundColor = '#FFFFFF';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  backgroundColor: '#F1F5F9',
                  color: '#475569',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '0.1rem',
                }}
              >
                <IconComponent size={16} />
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    color: '#0F172A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{item.title}</span>
                  <ArrowUpRight size={14} color="#94A3B8" />
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.2rem', lineHeight: 1.4 }}>
                  {item.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
