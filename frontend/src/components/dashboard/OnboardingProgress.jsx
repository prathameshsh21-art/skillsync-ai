import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Circle, ArrowRight, Sparkles } from 'lucide-react';
import Button from '../ui/Button';

export default function OnboardingProgress({
  hasProfile = false,
  hasResume = false,
  hasSkillAnalysis = false,
  hasInterview = false,
}) {
  const navigate = useNavigate();

  const steps = [
    {
      id: 1,
      title: 'Complete your profile',
      desc: 'Add your education, target domain, and current skills',
      completed: hasProfile,
      link: '/profile',
      actionLabel: 'Complete Profile',
    },
    {
      id: 2,
      title: 'Upload your resume',
      desc: 'Submit your resume to evaluate ATS readiness and strengths',
      completed: hasResume,
      link: '/profile',
      actionLabel: 'Upload Resume',
    },
    {
      id: 3,
      title: 'Review your skill analysis',
      desc: 'Identify critical skills required for your target role',
      completed: hasSkillAnalysis,
      link: '/skill-gap',
      actionLabel: 'Analyze Skills',
    },
    {
      id: 4,
      title: 'Practice your first interview',
      desc: 'Answer scenario-based questions and get structured feedback',
      completed: hasInterview,
      link: '/interview',
      actionLabel: 'Practice Interview',
    },
  ];

  const completedCount = steps.filter((s) => s.completed).length;
  const progressPercent = (completedCount / steps.length) * 100;
  const nextStep = steps.find((s) => !s.completed) || steps[steps.length - 1];

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '8px',
        padding: '1.5rem',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
      }}
    >
      {/* Header & Progress Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '0.85rem',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#0F172A', margin: 0 }}>
            Career Setup Progress
          </h3>
          <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '0.2rem', margin: 0 }}>
            Follow these foundational steps to personalize your SkillSync experience.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#2563EB' }}>
            {completedCount} of {steps.length} completed
          </span>
        </div>
      </div>

      {/* Slim Progress Bar */}
      <div
        style={{
          width: '100%',
          height: '6px',
          backgroundColor: '#F1F5F9',
          borderRadius: '9999px',
          overflow: 'hidden',
          marginBottom: '1.25rem',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPercent}%`,
            backgroundColor: progressPercent === 100 ? '#16A34A' : '#2563EB',
            borderRadius: '9999px',
            transition: 'width 0.4s ease',
          }}
        />
      </div>

      {/* Steps List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {steps.map((step) => {
          const isNext = !step.completed && nextStep.id === step.id;

          return (
            <div
              key={step.id}
              onClick={() => navigate(step.link)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 0.9rem',
                backgroundColor: isNext ? '#EFF6FF' : step.completed ? '#F8FAFC' : '#FFFFFF',
                border: `1px solid ${isNext ? '#BFDBFE' : '#E2E8F0'}`,
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseOver={(e) => {
                if (!isNext) e.currentTarget.style.backgroundColor = '#F8FAFC';
              }}
              onMouseOut={(e) => {
                if (!isNext) e.currentTarget.style.backgroundColor = step.completed ? '#F8FAFC' : '#FFFFFF';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {step.completed ? (
                  <CheckCircle2 size={18} color="#16A34A" style={{ flexShrink: 0 }} />
                ) : (
                  <Circle size={18} color={isNext ? '#2563EB' : '#CBD5E1'} style={{ flexShrink: 0 }} />
                )}

                <div>
                  <div
                    style={{
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      color: step.completed ? '#334155' : isNext ? '#1D4ED8' : '#0F172A',
                      textDecoration: step.completed ? 'line-through' : 'none',
                    }}
                  >
                    {step.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.1rem' }}>
                    {step.desc}
                  </div>
                </div>
              </div>

              {isNext && (
                <Button variant="primary" size="sm" icon={ArrowRight} iconPosition="right">
                  {step.actionLabel}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
