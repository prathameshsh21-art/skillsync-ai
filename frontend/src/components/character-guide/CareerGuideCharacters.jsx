import React from 'react';
import CharacterSpeechBubble from './CharacterSpeechBubble';

/**
 * CareerGuideCharacters
 * 
 * Reusable interactive career guide system featuring two professional young mentors:
 * - Female Guide (left)
 * - Male Guide (right)
 * 
 * Renders high-quality vector illustrations (SVG + CSS transforms) that dynamically respond
 * to hover, focus, state changes, and feature discovery targets.
 * 
 * States:
 * - IDLE
 * - GREETING
 * - APPROACHING / MOVING_TO_TARGET
 * - POINTING
 * - EXPLAINING
 * - CELEBRATING
 * - RETURNING
 */

export function FemaleGuideIllustration({ state = 'IDLE', pointing = false, celebrating = false, style = {} }) {
  const isApproaching = state === 'APPROACHING' || state === 'MOVING_TO_TARGET' || pointing;
  const isCelebrating = state === 'CELEBRATING' || celebrating;
  const isGreeting = state === 'GREETING';

  return (
    <div
      style={{
        width: '110px',
        height: '190px',
        transition: 'all 0.35s cubic-bezier(0.34, 1.3, 0.64, 1)',
        transform: isCelebrating
          ? 'translateY(-8px) scale(1.04)'
          : isApproaching
          ? 'translateX(14px) rotate(3deg)'
          : isGreeting
          ? 'translateY(-3px)'
          : 'none',
        userSelect: 'none',
        ...style,
      }}
      aria-label="Female Career Guide"
    >
      <svg
        viewBox="0 0 110 190"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: '100%', overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="femJacketGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="femSkinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#FED7AA" />
          </linearGradient>
          <linearGradient id="femHairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <ellipse id="femShadow" cx="55" cy="184" rx="34" ry="5" fill="#E2E8F0" />
        </defs>

        {/* Floor Shadow */}
        <use href="#femShadow" />

        {/* --- Legs & Slacks --- */}
        <path d="M43 125 L41 178 L49 178 L51 125 Z" fill="#1E293B" />
        <path d="M57 125 L59 178 L67 178 L65 125 Z" fill="#1E293B" />
        {/* Shoes */}
        <path d="M37 178 Q45 176 50 178 L48 183 L36 183 Z" fill="#0F172A" />
        <path d="M58 178 Q63 176 71 178 L72 183 L60 183 Z" fill="#0F172A" />

        {/* --- Torso & Formal Attire --- */}
        {/* White Blouse Base */}
        <path d="M45 66 L65 66 L68 126 L42 126 Z" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="0.8" />
        {/* Blouse V-Neck */}
        <path d="M50 66 L55 82 L60 66" fill="#FED7AA" stroke="#E2E8F0" strokeWidth="0.8" />

        {/* Navy Blazer */}
        <path d="M35 68 C35 62 45 64 55 64 C65 64 75 62 75 68 L78 122 L66 125 L55 88 L44 125 L32 122 Z" fill="url(#femJacketGrad)" />
        {/* Blazer Lapel Left */}
        <path d="M43 65 L55 88 L47 88 Z" fill="#1D4ED8" />
        {/* Blazer Lapel Right */}
        <path d="M67 65 L55 88 L63 88 Z" fill="#1D4ED8" />

        {/* --- Head & Face --- */}
        {/* Neck */}
        <rect x="50" y="54" width="10" height="13" fill="#FED7AA" rx="3" />

        {/* Head */}
        <circle cx="55" cy="42" r="16" fill="#FED7AA" />

        {/* Hair - Base and Style */}
        <path d="M38 42 C38 24 72 24 72 42 C72 45 70 54 68 56 C68 46 66 33 55 33 C44 33 42 46 42 56 C40 54 38 45 38 42 Z" fill="url(#femHairGrad)" />
        {/* Neat Hair Back / Bun */}
        <ellipse cx="55" cy="25" rx="10" ry="7" fill="url(#femHairGrad)" />

        {/* Facial Features */}
        {/* Eyes */}
        <circle cx="49" cy="42" r="1.8" fill="#0F172A" />
        <circle cx="61" cy="42" r="1.8" fill="#0F172A" />
        {/* Eyebrows */}
        <path d="M46 38 Q49 36 52 38" stroke="#334155" strokeWidth="1" strokeLinecap="round" fill="none" />
        <path d="M58 38 Q61 36 64 38" stroke="#334155" strokeWidth="1" strokeLinecap="round" fill="none" />
        {/* Warm Smile */}
        <path d="M50 49 Q55 53 60 49" stroke="#9A3412" strokeWidth="1.4" strokeLinecap="round" fill="none" />

        {/* --- Arms --- */}
        {/* Left Arm (Observer's Left) - Relaxed / Holding Folder */}
        <path d="M35 68 Q28 88 32 108" stroke="#1E3A8A" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cx="32" cy="110" r="4.5" fill="#FED7AA" />
        {/* Digital Career Tablet / Portfolio Folder */}
        <rect x="23" y="100" width="14" height="18" rx="2" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1" transform="rotate(-10 23 100)" />

        {/* Right Arm (Observer's Right) - State Dependent (Pointing vs Relaxed vs Cheering) */}
        {isCelebrating ? (
          /* Both arms raised cheering */
          <g>
            <path d="M75 68 Q90 50 88 32" stroke="#1E3A8A" strokeWidth="7" strokeLinecap="round" fill="none" />
            <circle cx="88" cy="30" r="4.5" fill="#FED7AA" />
          </g>
        ) : isApproaching || pointing ? (
          /* Pointing rightward toward target */
          <g>
            <path d="M75 68 Q88 78 102 78" stroke="#1E3A8A" strokeWidth="7" strokeLinecap="round" fill="none" />
            <circle cx="104" cy="78" r="4.5" fill="#FED7AA" />
            {/* Pointing Index Finger */}
            <path d="M104 78 L111 78" stroke="#FED7AA" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ) : isGreeting ? (
          /* Friendly waving hand */
          <g>
            <path d="M75 68 Q88 60 86 46" stroke="#1E3A8A" strokeWidth="7" strokeLinecap="round" fill="none" />
            <circle cx="86" cy="44" r="4.5" fill="#FED7AA" />
          </g>
        ) : (
          /* Default relaxed posture */
          <g>
            <path d="M75 68 Q80 88 76 108" stroke="#1E3A8A" strokeWidth="7" strokeLinecap="round" fill="none" />
            <circle cx="76" cy="110" r="4.5" fill="#FED7AA" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function MaleGuideIllustration({ state = 'IDLE', pointing = false, celebrating = false, style = {} }) {
  const isApproaching = state === 'APPROACHING' || state === 'MOVING_TO_TARGET' || pointing;
  const isCelebrating = state === 'CELEBRATING' || celebrating;
  const isGreeting = state === 'GREETING';

  return (
    <div
      style={{
        width: '110px',
        height: '190px',
        transition: 'all 0.35s cubic-bezier(0.34, 1.3, 0.64, 1)',
        transform: isCelebrating
          ? 'translateY(-8px) scale(1.04)'
          : isApproaching
          ? 'translateX(-14px) rotate(-3deg)'
          : isGreeting
          ? 'translateY(-3px)'
          : 'none',
        userSelect: 'none',
        ...style,
      }}
      aria-label="Male Career Guide"
    >
      <svg
        viewBox="0 0 110 190"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: '100%', overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="maleVestGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="maleHairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
          <ellipse id="maleShadow" cx="55" cy="184" rx="34" ry="5" fill="#E2E8F0" />
        </defs>

        {/* Floor Shadow */}
        <use href="#maleShadow" />

        {/* --- Legs & Slacks --- */}
        <path d="M42 125 L40 178 L49 178 L51 125 Z" fill="#1E293B" />
        <path d="M58 125 L60 178 L69 178 L67 125 Z" fill="#1E293B" />
        {/* Formal Shoes */}
        <path d="M37 178 Q45 176 50 178 L49 183 L36 183 Z" fill="#0F172A" />
        <path d="M59 178 Q64 176 72 178 L73 183 L61 183 Z" fill="#0F172A" />

        {/* --- Torso & Formal Smart Attire --- */}
        {/* Light Blue Button-down Shirt */}
        <path d="M33 66 C33 60 44 62 55 62 C66 62 77 60 77 66 L78 125 L32 125 Z" fill="#DBEAFE" />
        {/* Shirt Collar */}
        <path d="M46 62 L55 73 L51 62 Z" fill="#BFDBFE" />
        <path d="M64 62 L55 73 L59 62 Z" fill="#BFDBFE" />
        {/* Tie */}
        <path d="M53 71 L57 71 L59 110 L55 116 L51 110 Z" fill="#1D4ED8" />

        {/* Smart Tailored Vest / Sweater */}
        <path d="M34 68 L46 68 L55 90 L64 68 L76 68 L78 122 L32 122 Z" fill="url(#maleVestGrad)" />

        {/* --- Head & Face --- */}
        {/* Neck */}
        <rect x="50" y="52" width="10" height="14" fill="#FED7AA" rx="3" />

        {/* Head */}
        <circle cx="55" cy="40" r="16" fill="#FED7AA" />

        {/* Modern Styled Hair */}
        <path d="M38 38 C38 23 72 23 72 38 C72 39 70 30 55 28 C42 28 38 34 38 38 Z" fill="url(#maleHairGrad)" />

        {/* Facial Features */}
        {/* Eyes */}
        <circle cx="49" cy="40" r="1.8" fill="#0F172A" />
        <circle cx="61" cy="40" r="1.8" fill="#0F172A" />
        {/* Eyebrows */}
        <path d="M46 36 Q49 34 52 36" stroke="#1E293B" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <path d="M58 36 Q61 34 64 36" stroke="#1E293B" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        {/* Confident Smile */}
        <path d="M50 47 Q55 51 60 47" stroke="#9A3412" strokeWidth="1.4" strokeLinecap="round" fill="none" />

        {/* --- Arms --- */}
        {/* Right Arm (Observer's Right) - Relaxed / Smart Note Pad */}
        <path d="M76 68 Q83 88 79 108" stroke="#334155" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cx="79" cy="110" r="4.5" fill="#FED7AA" />

        {/* Left Arm (Observer's Left) - State Dependent (Pointing leftward vs Cheering vs Relaxed) */}
        {isCelebrating ? (
          /* Cheering arm raised */
          <g>
            <path d="M34 68 Q18 50 20 32" stroke="#334155" strokeWidth="7" strokeLinecap="round" fill="none" />
            <circle cx="20" cy="30" r="4.5" fill="#FED7AA" />
          </g>
        ) : isApproaching || pointing ? (
          /* Pointing leftward toward target */
          <g>
            <path d="M34 68 Q21 78 8 78" stroke="#334155" strokeWidth="7" strokeLinecap="round" fill="none" />
            <circle cx="6" cy="78" r="4.5" fill="#FED7AA" />
            {/* Pointing Index Finger */}
            <path d="M6 78 L-1 78" stroke="#FED7AA" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ) : isGreeting ? (
          /* Greeting gesture */
          <g>
            <path d="M34 68 Q21 60 23 46" stroke="#334155" strokeWidth="7" strokeLinecap="round" fill="none" />
            <circle cx="23" cy="44" r="4.5" fill="#FED7AA" />
          </g>
        ) : (
          /* Default relaxed posture */
          <g>
            <path d="M34 68 Q28 88 32 108" stroke="#334155" strokeWidth="7" strokeLinecap="round" fill="none" />
            <circle cx="32" cy="110" r="4.5" fill="#FED7AA" />
          </g>
        )}
      </svg>
    </div>
  );
}

/**
 * Main CareerGuideCharacters Container Component
 */
export default function CareerGuideCharacters({
  state = 'IDLE', // 'IDLE' | 'GREETING' | 'APPROACHING' | 'POINTING' | 'EXPLAINING' | 'CELEBRATING' | 'RETURNING'
  target = null, // 'UPLOAD_RESUME' | 'MANUAL_ENTRY' | 'AI_INTERVIEW' | etc.
  speechText = null,
  speaker = 'both',
  speechVariant = 'default',
  layout = 'flanking', // 'flanking' | 'companion' | 'compact'
  children = null,
  style = {},
}) {
  const isPointing = state === 'POINTING' || state === 'APPROACHING';
  const isCelebrating = state === 'CELEBRATING';

  if (layout === 'companion') {
    // Side-by-side companion pair
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', ...style }}>
        {speechText && (
          <CharacterSpeechBubble
            text={speechText}
            speaker={speaker}
            variant={speechVariant}
          />
        )}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem' }}>
          <FemaleGuideIllustration state={state} pointing={isPointing} celebrating={isCelebrating} />
          <MaleGuideIllustration state={state} pointing={isPointing} celebrating={isCelebrating} />
        </div>
      </div>
    );
  }

  // Flanking layout: Female guide on the left, Children in center, Male guide on the right
  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        ...style,
      }}
    >
      {speechText && (
        <CharacterSpeechBubble
          text={speechText}
          speaker={speaker}
          variant={speechVariant}
        />
      )}

      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1.5rem',
          flexWrap: 'nowrap',
        }}
        className="character-flank-container"
      >
        {/* Left: Female Guide */}
        <div style={{ flexShrink: 0 }} className="guide-left-flank">
          <FemaleGuideIllustration
            state={state}
            pointing={isPointing}
            celebrating={isCelebrating}
          />
        </div>

        {/* Center: Interactive Target Area / Actions */}
        <div style={{ flex: '1 1 auto', maxWidth: '640px', minWidth: '280px' }}>
          {children}
        </div>

        {/* Right: Male Guide */}
        <div style={{ flexShrink: 0 }} className="guide-right-flank">
          <MaleGuideIllustration
            state={state}
            pointing={isPointing}
            celebrating={isCelebrating}
          />
        </div>
      </div>
    </div>
  );
}
