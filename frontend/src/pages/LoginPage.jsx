import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, ArrowRight, AlertCircle, CheckCircle2, RotateCcw, HelpCircle, X } from 'lucide-react';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import SkillSyncIntroReveal from '../components/intro/SkillSyncIntroReveal';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Check if intro should play on first visit
  const [showIntro, setShowIntro] = useState(() => {
    return sessionStorage.getItem('skillsync_intro_seen') !== 'true';
  });

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in both email and password.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      const msg = err.response?.data?.message || 'Invalid email or password. Please verify your credentials.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReplayIntro = () => {
    setShowIntro(true);
  };

  return (
    <>
      {/* 1. SkillSync AI Intro Reveal Animation (First Visit Experience) */}
      {showIntro && (
        <SkillSyncIntroReveal
          onComplete={() => {
            setShowIntro(false);
          }}
        />
      )}

      {/* 2. Authentication Container */}
      <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: '#F8FAFC' }}>
        {/* Left Branding Panel (Desktop) */}
        <div
          style={{
            flex: '1 1 45%',
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '3.5rem 3rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
          className="desktop-sidebar"
        >
          <div>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4rem' }}>
              <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '8px',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    boxShadow: '0 2px 8px rgba(37,99,235,0.4)',
                  }}
                >
                  SS
                </div>
                <span style={{ fontSize: '1.2rem', fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
                  SkillSync <span style={{ color: '#60A5FA' }}>AI</span>
                </span>
              </Link>

              <button
                onClick={handleReplayIntro}
                title="Replay SkillSync Introduction"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#94A3B8',
                  padding: '0.35rem 0.65rem',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  transition: 'all 0.15s ease',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.color = '#FFFFFF';
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.12)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.color = '#94A3B8';
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)';
                }}
              >
                <RotateCcw size={12} />
                <span>Replay Intro</span>
              </button>
            </div>

            <h2 style={{ fontSize: '2.1rem', fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.25, marginBottom: '1rem' }}>
              Your career development journey starts here.
            </h2>

            <p style={{ fontSize: '0.9375rem', color: '#94A3B8', lineHeight: 1.6, marginBottom: '2.5rem', maxWidth: '420px' }}>
              Access your persistent AI Career Assistant, review your skill readiness, and prepare for your target software engineering roles.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', color: '#CBD5E1' }}>
                <CheckCircle2 size={16} color="#60A5FA" />
                <span>Interactive career guides & skill roadmap discovery</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', color: '#CBD5E1' }}>
                <CheckCircle2 size={16} color="#60A5FA" />
                <span>Persistent MySQL conversation history with AI</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', color: '#CBD5E1' }}>
                <CheckCircle2 size={16} color="#60A5FA" />
                <span>Real candidate profile & resume contextual guidance</span>
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
            SkillSync AI — Student & Job-Seeker Career Readiness Platform
          </div>
        </div>

        {/* Right Form Panel */}
        <div
          style={{
            flex: '1 1 55%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2.5rem 1.5rem',
          }}
        >
          <div style={{ width: '100%', maxWidth: '420px' }}>
            {/* Mobile Header Bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }} className="mobile-header-bar">
              <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                  }}
                >
                  SS
                </div>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A' }}>
                  SkillSync AI
                </span>
              </Link>

              <button
                onClick={handleReplayIntro}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748B',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                }}
              >
                <RotateCcw size={12} />
                <span>Intro</span>
              </button>
            </div>

            {/* Auth Navigation Tabs */}
            <div
              style={{
                display: 'flex',
                backgroundColor: '#F1F5F9',
                padding: '0.25rem',
                borderRadius: '8px',
                marginBottom: '1.75rem',
              }}
            >
              <button
                style={{
                  flex: 1,
                  padding: '0.55rem',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                  cursor: 'default',
                }}
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/register')}
                style={{
                  flex: 1,
                  padding: '0.55rem',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#64748B',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseOver={(e) => (e.currentTarget.style.color = '#0F172A')}
                onMouseOut={(e) => (e.currentTarget.style.color = '#64748B')}
              >
                Create Account
              </button>
            </div>

            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: '0.35rem' }}>
              Welcome back
            </h1>
            <p style={{ fontSize: '0.875rem', color: '#64748B', marginBottom: '1.75rem' }}>
              Sign in to continue your career preparation and AI coaching sessions.
            </p>

            {error && (
              <div
                style={{
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  borderRadius: '6px',
                  padding: '0.75rem 1rem',
                  color: '#B91C1C',
                  fontSize: '0.8125rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '1.25rem',
                }}
              >
                <AlertCircle size={15} color="#DC2626" style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <Input
                label="Email address"
                type="email"
                required
                icon={Mail}
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#334155' }}>
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#2563EB',
                      fontSize: '0.8125rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
                <Input
                  type="password"
                  required
                  icon={Lock}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isLoading}
                icon={ArrowRight}
                iconPosition="right"
                style={{ width: '100%', marginTop: '0.5rem' }}
              >
                Sign In to Platform
              </Button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.8125rem', color: '#64748B' }}>
              Don't have an account yet?{' '}
              <Link to="/register" style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'none' }}>
                Create New Account
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            backdropFilter: 'blur(4px)',
          }}
          onClick={() => setShowForgotModal(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '10px',
              maxWidth: '440px',
              width: '100%',
              padding: '2rem',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              position: 'relative',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowForgotModal(false)}
              aria-label="Close password recovery dialog"
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'none',
                border: 'none',
                color: '#94A3B8',
                cursor: 'pointer',
                padding: '0.25rem',
              }}
            >
              <X size={18} />
            </button>

            <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#FFFBEB', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <HelpCircle size={20} />
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.5rem' }}>
              Password Recovery Unavailable
            </h3>

            <p style={{ fontSize: '0.875rem', color: '#475569', lineHeight: 1.6, marginBottom: '1rem' }}>
              Automated password reset is not implemented yet in this version of SkillSync AI. No email will be sent and no reset request is recorded.
            </p>

            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
                padding: '0.85rem',
                fontSize: '0.8125rem',
                color: '#64748B',
                lineHeight: 1.5,
                marginBottom: '1.25rem',
              }}
            >
              To access the platform, sign in with your registered password, ask a project administrator for assistance, or create a new account if you are testing.
            </div>

            <Button
              variant="primary"
              style={{ width: '100%' }}
              onClick={() => setShowForgotModal(false)}
            >
              Return to Sign In
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
