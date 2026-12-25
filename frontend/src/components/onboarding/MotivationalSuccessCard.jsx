import React from 'react';
import { Sparkles, ArrowRight, CheckCircle2, Trophy, Heart } from 'lucide-react';
import Button from '../ui/Button';

/**
 * MotivationalSuccessCard
 * 
 * Interactive motivational career celebration shown after successful onboarding setup.
 */
export default function MotivationalSuccessCard({ onContinue, candidateName = '' }) {
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1.5px solid #BBF7D0',
        borderRadius: '12px',
        padding: '2.5rem 2rem',
        boxShadow: '0 10px 25px -5px rgba(22, 163, 74, 0.1)',
        textAlign: 'center',
        maxWidth: '560px',
        margin: '0 auto',
        animation: 'fadeIn 0.4s ease-out',
      }}
      role="alert"
    >
      {/* Icon Badge */}
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: '#F0FDF4',
          border: '1px solid #86EFAC',
          color: '#16A34A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem auto',
          boxShadow: '0 4px 12px rgba(22, 163, 74, 0.15)',
        }}
      >
        <Trophy size={28} />
      </div>

      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#15803D', fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.5rem' }}>
        <CheckCircle2 size={16} />
        <span>Profile Setup Complete</span>
      </div>

      <h2
        style={{
          fontSize: '1.65rem',
          fontWeight: 800,
          color: '#0F172A',
          letterSpacing: '-0.025em',
          lineHeight: 1.25,
          marginBottom: '1rem',
        }}
      >
        Welcome aboard{candidateName ? `, ${candidateName}` : ''}!
      </h2>

      {/* Motivational Message */}
      <div
        style={{
          backgroundColor: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: '8px',
          padding: '1.25rem 1.5rem',
          marginBottom: '1.75rem',
          textAlign: 'left',
          lineHeight: 1.6,
        }}
      >
        <p style={{ fontSize: '0.9375rem', color: '#1E293B', fontWeight: 600, marginBottom: '0.5rem' }}>
          Grow your career with SkillSync AI.
        </p>
        <p style={{ fontSize: '0.875rem', color: '#475569', margin: 0 }}>
          Don't stop until you reach your dream company — our AI guides and platform tools are here to support you at every stage of your preparation.
        </p>
        <p style={{ fontSize: '0.875rem', color: '#16A34A', fontWeight: 600, marginTop: '0.5rem', margin: 0 }}>
          Have a great preparation journey!
        </p>
      </div>

      {/* Action to proceed to platform */}
      <Button
        variant="primary"
        size="lg"
        icon={ArrowRight}
        iconPosition="right"
        style={{ width: '100%' }}
        onClick={onContinue}
      >
        Enter Your Career Dashboard
      </Button>
    </div>
  );
}
