import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Compass } from 'lucide-react';

/**
 * SkillSyncIntroReveal
 * 
 * Progressive, elegant brand reveal animation for first-time visitors before authentication.
 * 
 * Sequence (2.8 seconds total):
 * 1. Career trajectory paths and skill nodes glide inward from both sides (0.0s - 1.2s)
 * 2. Visual elements converge and illuminate the SkillSync AI emblem (1.2s - 2.2s)
 * 3. Logotype & tagline resolve with smooth glow (2.2s - 2.8s)
 * 4. Graceful transition to authentication experience
 */
export default function SkillSyncIntroReveal({ onComplete, forcePlay = false }) {
  const [stage, setStage] = useState('converging'); // 'converging' | 'revealed' | 'fading'
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      sessionStorage.setItem('skillsync_intro_seen', 'true');
      onComplete?.();
      return;
    }

    // Stage 1 -> 2: Convergence to Logo Reveal (at 1.3s)
    const t1 = setTimeout(() => {
      setStage('revealed');
    }, 1300);

    // Stage 2 -> 3: Begin Fade out to Auth (at 2.7s)
    const t2 = setTimeout(() => {
      setStage('fading');
    }, 2700);

    // Stage 3 -> Complete: Trigger Auth display (at 3.1s)
    const t3 = setTimeout(() => {
      sessionStorage.setItem('skillsync_intro_seen', 'true');
      onComplete?.();
    }, 3100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setSkipped(true);
    sessionStorage.setItem('skillsync_intro_seen', 'true');
    onComplete?.();
  };

  if (skipped) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: '#0B0F19',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        color: '#FFFFFF',
        opacity: stage === 'fading' ? 0 : 1,
        transition: 'opacity 0.45s ease-out',
        pointerEvents: stage === 'fading' ? 'none' : 'auto',
      }}
      role="region"
      aria-label="SkillSync AI Platform Introduction"
    >
      {/* Background Subtle Ambience */}
      <div
        style={{
          position: 'absolute',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, rgba(15,23,42,0) 70%)',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }}
      />

      {/* Skip Button */}
      <button
        onClick={handleSkip}
        style={{
          position: 'absolute',
          top: '1.5rem',
          right: '1.5rem',
          background: 'rgba(255, 255, 255, 0.08)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          color: '#94A3B8',
          fontSize: '0.8125rem',
          fontWeight: 500,
          padding: '0.45rem 0.9rem',
          borderRadius: '9999px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          transition: 'all 0.15s ease',
          backdropFilter: 'blur(6px)',
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.color = '#FFFFFF';
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.color = '#94A3B8';
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
        }}
      >
        <span>Skip</span>
        <ArrowRight size={14} />
      </button>

      {/* Main SVG Vector Canvas for Visual Reveal */}
      <div style={{ position: 'relative', width: '380px', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg
          viewBox="0 0 380 180"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: '100%', height: '100%', overflow: 'visible' }}
        >
          <defs>
            {/* Gradients */}
            <linearGradient id="leftPathGrad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0" />
              <stop offset="60%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#60A5FA" />
            </linearGradient>

            <linearGradient id="rightPathGrad" x1="100%" y1="50%" x2="0%" y2="50%">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0" />
              <stop offset="60%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>

            <linearGradient id="emblemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>

            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Converging Career Trajectory 1: Left to Center */}
          <path
            d="M 20 110 Q 110 40 190 90"
            stroke="url(#leftPathGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            style={{
              strokeDasharray: 240,
              strokeDashoffset: stage === 'converging' ? 0 : 240,
              transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          />

          {/* Converging Career Trajectory 2: Right to Center */}
          <path
            d="M 360 110 Q 270 40 190 90"
            stroke="url(#rightPathGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            style={{
              strokeDasharray: 240,
              strokeDashoffset: stage === 'converging' ? 0 : 240,
              transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          />

          {/* Moving Skill Nodes - Left */}
          <circle
            cx={stage === 'converging' ? '120' : '190'}
            cy={stage === 'converging' ? '65' : '90'}
            r="4"
            fill="#60A5FA"
            filter="url(#glow)"
            style={{
              transition: 'all 1.1s cubic-bezier(0.34, 1.56, 0.64, 1)',
              opacity: stage === 'revealed' ? 0 : 0.9,
            }}
          />

          {/* Moving Skill Nodes - Right */}
          <circle
            cx={stage === 'converging' ? '260' : '190'}
            cy={stage === 'converging' ? '65' : '90'}
            r="4"
            fill="#93C5FD"
            filter="url(#glow)"
            style={{
              transition: 'all 1.1s cubic-bezier(0.34, 1.56, 0.64, 1)',
              opacity: stage === 'revealed' ? 0 : 0.9,
            }}
          />

          {/* Center Convergence Glow Pulse */}
          <circle
            cx="190"
            cy="90"
            r={stage === 'revealed' ? '36' : '0'}
            fill="none"
            stroke="#3B82F6"
            strokeWidth="1.5"
            style={{
              transition: 'all 0.8s ease-out',
              opacity: stage === 'revealed' ? 0.6 : 0,
            }}
          />

          {/* Center Emblem - SkillSync Mark */}
          <g
            transform="translate(190, 90)"
            style={{
              transformOrigin: '190px 90px',
              transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
              opacity: stage === 'revealed' ? 1 : 0,
              transform: stage === 'revealed' ? 'scale(1)' : 'scale(0.6)',
            }}
          >
            {/* Hexagonal / Rounded Square Emblem Frame */}
            <rect
              x="-26"
              y="-26"
              width="52"
              height="52"
              rx="12"
              fill="url(#emblemGrad)"
              stroke="#60A5FA"
              strokeWidth="1.5"
            />
            {/* Two Synchronized S Curves */}
            <path
              d="M -10 -8 C -10 -14 0 -14 6 -10 C 11 -7 11 0 5 3 L -5 7 C -11 10 -11 17 -5 20 C 1 23 10 21 10 15"
              stroke="#FFFFFF"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        </svg>
      </div>

      {/* Brand Title and Tagline Reveal */}
      <div
        style={{
          marginTop: '1.25rem',
          textAlign: 'center',
          transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
          opacity: stage === 'revealed' ? 1 : 0,
          transform: stage === 'revealed' ? 'translateY(0)' : 'translateY(12px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem', marginBottom: '0.5rem' }}>
          <h1
            style={{
              fontSize: '2.25rem',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
              margin: 0,
            }}
          >
            SkillSync <span style={{ color: '#60A5FA' }}>AI</span>
          </h1>
        </div>

        <p
          style={{
            fontSize: '0.9375rem',
            color: '#94A3B8',
            fontWeight: 400,
            letterSpacing: '0.02em',
            margin: 0,
          }}
        >
          Your Interactive Career Preparation Journey
        </p>

        {/* Progress Line */}
        <div
          style={{
            width: '120px',
            height: '2px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '9999px',
            margin: '1.25rem auto 0 auto',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: '#3B82F6',
              transform: stage === 'revealed' ? 'translateX(0%)' : 'translateX(-100%)',
              transition: 'transform 1.2s ease-in-out',
            }}
          />
        </div>
      </div>
    </div>
  );
}
