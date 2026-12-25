import React, { useState } from 'react';
import { Upload, Edit3, ArrowRight, CheckCircle2, FileText, Sparkles, AlertCircle, X } from 'lucide-react';
import Button from '../ui/Button';
import { Input, Textarea } from '../ui/Input';
import CareerGuideCharacters from '../character-guide/CareerGuideCharacters';
import MotivationalSuccessCard from './MotivationalSuccessCard';
import { authService } from '../../services/authService';
import { candidateService } from '../../services/candidateService';
import { resumeService } from '../../services/resumeService';

/**
 * InteractiveOnboardingModal
 * 
 * Interactive first-time user onboarding component based on the hand-drawn concept:
 * - Two professional guides (female guide on left, male guide on right)
 * - Central action choices (Upload Resume vs Enter Manually)
 * - Real-time character reactions to hover / focus
 * - Seamless persistence to real candidate backend / state
 * - Celebratory motivational transition upon completion
 */
export default function InteractiveOnboardingModal({ onComplete, userEmail = '' }) {
  const [activeTarget, setActiveTarget] = useState(null); // 'UPLOAD_RESUME' | 'MANUAL_ENTRY' | null
  const [guideState, setGuideState] = useState('GREETING'); // 'GREETING' | 'APPROACHING' | 'POINTING' | 'CELEBRATING'
  const [showManualForm, setShowManualForm] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Manual Form State
  const [fullName, setFullName] = useState('');
  const [targetDomain, setTargetDomain] = useState('Java Backend Developer');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [skills, setSkills] = useState('Java, Spring Boot, MySQL');

  // Speech bubble text based on active hover / focus
  const getSpeechText = () => {
    if (isCompleted) {
      return "Fantastic! Your career profile is now configured. Let's begin!";
    }
    if (activeTarget === 'UPLOAD_RESUME') {
      return "Let's start with your resume. We'll extract your strengths and build your customized career roadmap.";
    }
    if (activeTarget === 'MANUAL_ENTRY') {
      return "Prefer entering details directly? Tell us your degree, target domain, and skills.";
    }
    return "Welcome to SkillSync AI! Choose how you'd like to introduce yourself so we can guide your preparation.";
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      // 1. Upload & parse the real PDF/DOCX on the backend first
      const uploaded = await resumeService.uploadResume(file);

      const candidateData = {
        fullName: fullName || (userEmail ? userEmail.split('@')[0] : 'Engineer'),
        targetDomain: targetDomain || 'Java Backend Developer',
        college: college || 'University / College',
        degree: degree || 'B.Tech / Computer Science',
        skills: skills || 'Java, Spring Boot, MySQL, REST APIs',
        resumePath: uploaded.originalFilename,
      };

      // 2. Persist candidate profile metadata alongside the uploaded resume
      const saved = await candidateService.saveCandidate(candidateData);

      // 3. Persist user-scoped local cache only after backend succeeds
      authService.setScopedItem('skillsync_candidate_profile', JSON.stringify(saved || candidateData), userEmail);
      authService.setScopedItem('skillsync_profile_completed', 'true', userEmail);
      authService.setScopedItem('skillsync_resume_uploaded', 'true', userEmail);

      setGuideState('CELEBRATING');
      setIsCompleted(true);
    } catch (err) {
      console.error('Error uploading resume in onboarding:', err);
      const msg = err.response?.data?.message || 'Could not upload or parse resume. Please ensure it is a valid text-based PDF or DOCX under 5 MB.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !targetDomain) {
      setErrorMessage('Please provide your name and target career domain.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const candidateData = {
        fullName,
        targetDomain,
        college: college || 'University / College',
        degree: degree || 'B.Tech / Computer Science',
        skills: skills || 'Java, Spring Boot, MySQL',
      };

      // 1. Persist to real backend candidate endpoint first; fail honestly if unreachable
      const saved = await candidateService.saveCandidate(candidateData);

      // 2. Persist user-scoped local cache only after backend succeeds
      authService.setScopedItem('skillsync_candidate_profile', JSON.stringify(saved || candidateData), userEmail);
      authService.setScopedItem('skillsync_profile_completed', 'true', userEmail);

      setGuideState('CELEBRATING');
      setIsCompleted(true);
    } catch (err) {
      console.error('Error saving manual profile:', err);
      const msg = err.response?.data?.message || 'Failed to save your profile to the server. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '12px',
        padding: '2.5rem 2rem',
        boxShadow: '0 4px 20px rgba(15, 23, 42, 0.06)',
        maxWidth: '1020px',
        margin: '0 auto 2.5rem auto',
      }}
      role="region"
      aria-label="New User Career Onboarding"
    >
      {/* 1. Header Welcome Message */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', color: '#2563EB', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.75rem' }}>
          <Sparkles size={14} />
          <span>Personalized Career Setup</span>
        </div>

        <h2
          style={{
            fontSize: 'clamp(1.5rem, 3vw, 2rem)',
            fontWeight: 800,
            color: '#0F172A',
            letterSpacing: '-0.025em',
            lineHeight: 1.25,
            marginBottom: '0.5rem',
          }}
        >
          You haven't shared your background with us yet.
        </h2>

        <p style={{ fontSize: '1rem', color: '#64748B', maxWidth: '580px', margin: '0 auto', lineHeight: 1.5 }}>
          Let us get to know you so we can personalize your skill assessments, mock interviews, and AI assistance.
        </p>
      </div>

      {errorMessage && (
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
            marginBottom: '1.5rem',
            maxWidth: '560px',
            margin: '0 auto 1.5rem auto',
          }}
        >
          <AlertCircle size={16} color="#DC2626" style={{ flexShrink: 0 }} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 2. Interactive Character System Flanking Content */}
      <CareerGuideCharacters
        state={guideState}
        target={activeTarget}
        speechText={getSpeechText()}
        speechVariant={isCompleted ? 'celebration' : activeTarget ? 'highlight' : 'default'}
      >
        {!isCompleted ? (
          !showManualForm ? (
            /* Choice Cards: Upload Resume vs Enter Manually */
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1.25rem',
              }}
            >
              {/* Option A: Upload Resume (Primary Action) */}
              <label
                onMouseEnter={() => {
                  setActiveTarget('UPLOAD_RESUME');
                  setGuideState('APPROACHING');
                }}
                onMouseLeave={() => {
                  setActiveTarget(null);
                  setGuideState('GREETING');
                }}
                onFocus={() => {
                  setActiveTarget('UPLOAD_RESUME');
                  setGuideState('APPROACHING');
                }}
                onBlur={() => {
                  setActiveTarget(null);
                  setGuideState('GREETING');
                }}
                tabIndex={0}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '2rem 1.5rem',
                  backgroundColor: activeTarget === 'UPLOAD_RESUME' ? '#EFF6FF' : '#F8FAFC',
                  border: `2px dashed ${activeTarget === 'UPLOAD_RESUME' ? '#2563EB' : '#CBD5E1'}`,
                  borderRadius: '10px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  textAlign: 'center',
                  outline: 'none',
                  boxShadow: activeTarget === 'UPLOAD_RESUME' ? '0 8px 20px rgba(37,99,235,0.12)' : 'none',
                  transform: activeTarget === 'UPLOAD_RESUME' ? 'translateY(-2px)' : 'none',
                }}
              >
                <input
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleResumeUpload}
                  style={{ display: 'none' }}
                />
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '12px',
                    backgroundColor: activeTarget === 'UPLOAD_RESUME' ? '#2563EB' : '#E2E8F0',
                    color: activeTarget === 'UPLOAD_RESUME' ? '#FFFFFF' : '#475569',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1rem',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Upload size={24} />
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.35rem' }}>
                  Upload Resume
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.4, marginBottom: '1rem' }}>
                  PDF, DOCX up to 10MB. Fast automated skill & profile extraction.
                </div>
                <span
                  style={{
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: '#2563EB',
                    backgroundColor: '#FFFFFF',
                    padding: '0.4rem 0.85rem',
                    borderRadius: '6px',
                    border: '1px solid #DBEAFE',
                  }}
                >
                  Select File
                </span>
              </label>

              {/* Option B: Enter Information Manually */}
              <div
                onClick={() => setShowManualForm(true)}
                onMouseEnter={() => {
                  setActiveTarget('MANUAL_ENTRY');
                  setGuideState('APPROACHING');
                }}
                onMouseLeave={() => {
                  setActiveTarget(null);
                  setGuideState('GREETING');
                }}
                onFocus={() => {
                  setActiveTarget('MANUAL_ENTRY');
                  setGuideState('APPROACHING');
                }}
                onBlur={() => {
                  setActiveTarget(null);
                  setGuideState('GREETING');
                }}
                tabIndex={0}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '2rem 1.5rem',
                  backgroundColor: activeTarget === 'MANUAL_ENTRY' ? '#F0FDF4' : '#F8FAFC',
                  border: `2px solid ${activeTarget === 'MANUAL_ENTRY' ? '#16A34A' : '#E2E8F0'}`,
                  borderRadius: '10px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  textAlign: 'center',
                  outline: 'none',
                  boxShadow: activeTarget === 'MANUAL_ENTRY' ? '0 8px 20px rgba(22,163,74,0.12)' : 'none',
                  transform: activeTarget === 'MANUAL_ENTRY' ? 'translateY(-2px)' : 'none',
                }}
              >
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '12px',
                    backgroundColor: activeTarget === 'MANUAL_ENTRY' ? '#16A34A' : '#E2E8F0',
                    color: activeTarget === 'MANUAL_ENTRY' ? '#FFFFFF' : '#475569',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1rem',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Edit3 size={24} />
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.35rem' }}>
                  Enter Manually
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.4, marginBottom: '1rem' }}>
                  Quickly specify your target career role, degree, and current tech stack.
                </div>
                <span
                  style={{
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: '#16A34A',
                    backgroundColor: '#FFFFFF',
                    padding: '0.4rem 0.85rem',
                    borderRadius: '6px',
                    border: '1px solid #BBF7D0',
                  }}
                >
                  Enter Details
                </span>
              </div>
            </div>
          ) : (
            /* Manual Entry Sub-Form */
            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '1.75rem',
                animation: 'fadeIn 0.2s ease-out',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  Quick Profile Information
                </h3>
                <button
                  type="button"
                  onClick={() => setShowManualForm(false)}
                  style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '0.25rem' }}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleManualSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <Input
                  label="Full Name"
                  required
                  placeholder="e.g. Alex Carter"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: '#334155', marginBottom: '0.35rem' }}>
                      Target Career Domain
                    </label>
                    <select
                      value={targetDomain}
                      onChange={(e) => setTargetDomain(e.target.value)}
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
                      <option>Full-Stack Java Developer</option>
                      <option>Junior Software Engineer</option>
                    </select>
                  </div>

                  <Input
                    label="College / University"
                    placeholder="e.g. Stanford University"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                  />
                </div>

                <Input
                  label="Current Known Skills"
                  placeholder="e.g. Java, Spring Boot, MySQL, Git"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                />

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowManualForm(false)}
                    style={{ flex: 1 }}
                  >
                    Back to Choices
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    loading={isLoading}
                    icon={ArrowRight}
                    iconPosition="right"
                    style={{ flex: 1 }}
                  >
                    Save & Continue
                  </Button>
                </div>
              </form>
            </div>
          )
        ) : (
          /* Motivational Career Success Card */
          <MotivationalSuccessCard
            candidateName={fullName}
            onContinue={onComplete}
          />
        )}
      </CareerGuideCharacters>
    </div>
  );
}
