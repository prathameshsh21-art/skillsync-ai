import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { Sparkles, Bot, Clock, HelpCircle, CheckCircle2 } from 'lucide-react';

export default function InterviewPrepPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState('Java Backend Developer');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [questionsCount, setQuestionsCount] = useState('10');
  const [interviewType, setInterviewType] = useState('Technical (Core Java & Spring Boot)');

  const handleStartInterview = () => {
    // Navigate to chat with pre-populated prompt
    navigate('/chat');
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      <PageHeader
        title="AI Technical Interview Practice"
        description="Configure structured mock interview sessions tailored to your target domain and experience level."
        badge={<Badge variant="blue" size="sm">Phase 2 Module Preview</Badge>}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem',
        }}
      >
        {/* Setup Card */}
        <Card
          title="Interview Configuration"
          subtitle="Customize role, difficulty, and question topics"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: '#334155', marginBottom: '0.35rem' }}>
                Target Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.55rem 0.85rem',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
                  color: '#0F172A',
                  outline: 'none',
                }}
              >
                <option>Java Backend Developer</option>
                <option>Spring Boot & Microservices Engineer</option>
                <option>Full-Stack Java & React Developer</option>
                <option>Junior Software Engineer</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: '#334155', marginBottom: '0.35rem' }}>
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.55rem 0.85rem',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '6px',
                    fontSize: '0.875rem',
                    color: '#0F172A',
                    outline: 'none',
                  }}
                >
                  <option>Entry Level</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: '#334155', marginBottom: '0.35rem' }}>
                  Questions
                </label>
                <select
                  value={questionsCount}
                  onChange={(e) => setQuestionsCount(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.55rem 0.85rem',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '6px',
                    fontSize: '0.875rem',
                    color: '#0F172A',
                    outline: 'none',
                  }}
                >
                  <option>5 Questions (Quick)</option>
                  <option>10 Questions (Standard)</option>
                  <option>15 Questions (In-depth)</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: '#334155', marginBottom: '0.35rem' }}>
                Interview Focus
              </label>
              <select
                value={interviewType}
                onChange={(e) => setInterviewType(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.55rem 0.85rem',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
                  color: '#0F172A',
                  outline: 'none',
                }}
              >
                <option>Technical (Core Java & Spring Boot)</option>
                <option>System Design & Architecture</option>
                <option>Data Structures & Algorithms</option>
                <option>Behavioral & Scenario-based</option>
              </select>
            </div>

            <Button
              variant="primary"
              size="lg"
              icon={Sparkles}
              onClick={handleStartInterview}
              style={{ marginTop: '0.5rem' }}
            >
              Start Interview Practice
            </Button>
          </div>
        </Card>

        {/* Preparation Guidelines Card */}
        <Card
          title="Interview Tips & Guidelines"
          subtitle="How to get the most out of your preparation"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
              <CheckCircle2 size={16} color="#16A34A" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '0.8125rem', color: '#475569', lineHeight: 1.5 }}>
                <strong>Explain the 'Why':</strong> For Java questions, mention trade-offs (e.g. why ArrayList over LinkedList for random access).
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
              <CheckCircle2 size={16} color="#16A34A" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '0.8125rem', color: '#475569', lineHeight: 1.5 }}>
                <strong>Code Structure:</strong> Discuss exception handling, concurrency considerations, and time/space complexity.
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
              <CheckCircle2 size={16} color="#16A34A" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '0.8125rem', color: '#475569', lineHeight: 1.5 }}>
                <strong>AI Feedback:</strong> You can ask the AI Assistant anytime to grade your answers or provide model responses.
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Honest Empty State for Past Interviews */}
      <EmptyState
        icon={Clock}
        title="No interview history yet"
        description="Complete your first AI technical interview session to see your evaluated performance metrics and question feedback recorded here."
        actionLabel="Start Interview Practice"
        onAction={handleStartInterview}
        actionIcon={Sparkles}
      />
    </div>
  );
}
