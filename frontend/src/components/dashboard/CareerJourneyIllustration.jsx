import React from 'react';

/**
 * CareerJourneyIllustration - Professional SVG Illustration
 * 
 * Visualizes the student/job seeker progression:
 * Student -> Profile -> Resume -> Skills -> Interview -> Career Ready
 * 
 * @param {number} activeStep - Current progress milestone index (0 to 5)
 */
export default function CareerJourneyIllustration({ activeStep = 0 }) {
  const steps = [
    { label: 'Profile', x: 190, y: 220, icon: 'user' },
    { label: 'Resume', x: 270, y: 175, icon: 'file' },
    { label: 'Skills', x: 350, y: 130, icon: 'target' },
    { label: 'Interview', x: 425, y: 90, icon: 'sparkle' },
    { label: 'Career Ready', x: 495, y: 55, icon: 'briefcase' },
  ];

  return (
    <div style={{ width: '100%', maxWidth: '520px', margin: '0 auto', userSelect: 'none' }}>
      <svg
        viewBox="0 0 540 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: 'auto', overflow: 'visible' }}
      >
        <defs>
          {/* Subtle Gradients */}
          <linearGradient id="deskGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>

          <linearGradient id="pathGrad" x1="120" y1="260" x2="500" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>

          <linearGradient id="chairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>

          <linearGradient id="laptopGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          <linearGradient id="activeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
        </defs>

        {/* 1. Environment Floor Shadow */}
        <ellipse cx="105" cy="295" rx="85" ry="14" fill="#F1F5F9" />

        {/* 2. Office Chair */}
        <rect x="52" y="210" width="8" height="60" rx="4" fill="#94A3B8" />
        <rect x="35" y="260" width="42" height="6" rx="3" fill="#64748B" />
        <rect x="25" y="180" width="42" height="48" rx="8" fill="url(#chairGrad)" />

        {/* 3. Student / Professional at Desk */}
        {/* Head */}
        <circle cx="68" cy="148" r="16" fill="#334155" />
        {/* Torso / Clothes */}
        <path d="M50 170 C50 164 56 160 68 160 C80 160 86 164 86 170 L90 220 L46 220 Z" fill="#2563EB" />
        {/* Arms working on laptop */}
        <path d="M54 185 Q75 200 95 198" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
        <path d="M78 185 Q90 198 105 198" stroke="#334155" strokeWidth="6" strokeLinecap="round" />

        {/* 4. Sleek Minimalist Desk */}
        <rect x="85" y="195" width="80" height="8" rx="4" fill="url(#deskGrad)" stroke="#CBD5E1" strokeWidth="1" />
        <rect x="95" y="203" width="6" height="85" rx="3" fill="#CBD5E1" />
        <rect x="150" y="203" width="6" height="85" rx="3" fill="#CBD5E1" />

        {/* Laptop on desk */}
        <rect x="100" y="192" width="28" height="3" rx="1.5" fill="#64748B" />
        <path d="M104 192 L108 174 L126 174 L124 192 Z" fill="url(#laptopGrad)" />
        <rect x="110" y="177" width="12" height="9" rx="1" fill="#EFF6FF" opacity="0.9" />

        {/* Floating Coffee Mug */}
        <rect x="145" y="188" width="10" height="7" rx="2" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1" />
        <path d="M142 191 Q140 193 142 195" stroke="#CBD5E1" strokeWidth="1.5" fill="none" strokeLinecap="round" />

        {/* 5. Ascending Career Path */}
        {/* Base connecting line */}
        <path
          d="M125 185 C160 185 150 220 190 220 C230 220 230 175 270 175 C310 175 310 130 350 130 C390 130 390 90 425 90 C460 90 460 55 495 55"
          stroke="#E2E8F0"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />

        {/* Animated progressive journey path */}
        <path
          d="M125 185 C160 185 150 220 190 220 C230 220 230 175 270 175 C310 175 310 130 350 130 C390 130 390 90 425 90 C460 90 460 55 495 55"
          stroke="url(#pathGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          className="anim-path-flow"
        />

        {/* 6. Milestones along the Career Journey */}
        {steps.map((step, idx) => {
          const isCompleted = activeStep > idx;
          const isCurrent = activeStep === idx;
          const isUpcoming = activeStep < idx;

          return (
            <g key={idx} transform={`translate(${step.x}, ${step.y})`}>
              {/* Outer Pulse Ring for Current Active Step */}
              {isCurrent && (
                <circle
                  cx="0"
                  cy="0"
                  r="22"
                  fill="#EFF6FF"
                  stroke="#BFDBFE"
                  strokeWidth="1.5"
                  className="anim-pulse-subtle"
                />
              )}

              {/* Milestone Node Circle */}
              <circle
                cx="0"
                cy="0"
                r="14"
                fill={isCompleted ? '#16A34A' : isCurrent ? '#2563EB' : '#FFFFFF'}
                stroke={isCompleted ? '#16A34A' : isCurrent ? '#2563EB' : '#CBD5E1'}
                strokeWidth={isCurrent ? '2.5' : '1.5'}
                filter={isCurrent ? 'drop-shadow(0 4px 8px rgba(37,99,235,0.25))' : 'none'}
              />

              {/* Node Icon / Check */}
              {isCompleted ? (
                /* Checkmark */
                <path d="M-4 0 L-1 3 L4 -3" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ) : isCurrent ? (
                /* Step Number / Dot */
                <circle cx="0" cy="0" r="4" fill="#FFFFFF" />
              ) : (
                /* Upcoming Step Number */
                <text x="0" y="3.5" textAnchor="middle" fill="#94A3B8" fontSize="9" fontWeight="600" fontFamily="Inter, sans-serif">
                  {idx + 1}
                </text>
              )}

              {/* Milestone Label Badge Below Node */}
              <g transform="translate(0, 24)">
                <rect
                  x="-38"
                  y="-10"
                  width="76"
                  height="20"
                  rx="4"
                  fill={isCurrent ? '#EFF6FF' : '#FFFFFF'}
                  stroke={isCurrent ? '#BFDBFE' : '#E2E8F0'}
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="3.5"
                  textAnchor="middle"
                  fill={isCurrent ? '#1D4ED8' : isCompleted ? '#0F172A' : '#64748B'}
                  fontSize="9.5"
                  fontWeight={isCurrent ? '700' : '500'}
                  fontFamily="Inter, sans-serif"
                >
                  {step.label}
                </text>
              </g>
            </g>
          );
        })}

        {/* 7. Subtle Floating Career Artifacts */}
        {/* Floating Mini Document near Resume milestone */}
        <g transform="translate(250, 125)" className="anim-float-subtle">
          <rect x="0" y="0" width="18" height="24" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <line x1="4" y1="6" x2="14" y2="6" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="4" y1="11" x2="14" y2="11" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="4" y1="16" x2="10" y2="16" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* Floating Career Briefcase near destination */}
        <g transform="translate(485, 10)" className="anim-float-subtle" style={{ animationDelay: '1.5s' }}>
          <rect x="0" y="5" width="24" height="17" rx="3" fill="#0F172A" />
          <path d="M7 5 V2 A2 2 0 0 1 9 0 H15 A2 2 0 0 1 17 2 V5" stroke="#0F172A" strokeWidth="1.5" fill="none" />
          <rect x="10" y="11" width="4" height="4" rx="1" fill="#F59E0B" />
        </g>
      </svg>
    </div>
  );
}
