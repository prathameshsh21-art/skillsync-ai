import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import SkillSyncIntroReveal from '../components/intro/SkillSyncIntroReveal';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Check if intro should play on first visit
  const [showIntro, setShowIntro] = useState(() => {
    return sessionStorage.getItem('skillsync_intro_seen') !== 'true';
  });

  const { register, login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const regRes = await register({ name, email, password });
      if (!regRes?.token) {
        await login({ email, password });
      }
      navigate('/dashboard');
    } catch (err) {
      console.error('Registration error:', err);
      const msg = err.response?.data?.message || 'Registration failed. Email might already be registered.';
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

      {/* 2. Registration Container */}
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
              Get started with SkillSync AI today.
            </h2>

            <p style={{ fontSize: '0.9375rem', color: '#94A3B8', lineHeight: 1.6, marginBottom: '2.5rem', maxWidth: '420px' }}>
              Create your account to unlock continuous AI career coaching, skill assessment tools, and personalized roadmaps.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', color: '#CBD5E1' }}>
                <CheckCircle2 size={16} color="#60A5FA" />
                <span>Full access to AI Career Assistant & persistent history</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', color: '#CBD5E1' }}>
                <CheckCircle2 size={16} color="#60A5FA" />
                <span>Interactive guidance for resume and skill analysis</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', color: '#CBD5E1' }}>
                <CheckCircle2 size={16} color="#60A5FA" />
                <span>Personalized technical interview readiness</span>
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
                onClick={() => navigate('/login')}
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
                Sign In
              </button>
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
                Create Account
              </button>
            </div>

            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: '0.35rem' }}>
              Create an account
            </h1>
            <p style={{ fontSize: '0.875rem', color: '#64748B', marginBottom: '1.75rem' }}>
              Join SkillSync AI to start your guided career readiness path.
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
                label="Full name"
                type="text"
                required
                icon={User}
                placeholder="e.g. Alex Carter"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <Input
                label="Email address"
                type="email"
                required
                icon={Mail}
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <Input
                label="Password"
                type="password"
                required
                icon={Lock}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isLoading}
                icon={ArrowRight}
                iconPosition="right"
                style={{ width: '100%', marginTop: '0.5rem' }}
              >
                Create Account
              </Button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.8125rem', color: '#64748B' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'none' }}>
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
