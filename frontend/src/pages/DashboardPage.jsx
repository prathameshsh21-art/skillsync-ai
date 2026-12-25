import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  Bot,
  FileText,
  Target,
  Code2,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Award,
  Layers,
  Clock,
  Compass,
  UserCheck
} from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import CareerJourneyIllustration from '../components/dashboard/CareerJourneyIllustration';
import OnboardingProgress from '../components/dashboard/OnboardingProgress';
import InteractiveOnboardingModal from '../components/onboarding/InteractiveOnboardingModal';
import api from '../services/api';
import { authService } from '../services/authService';
import { candidateService } from '../services/candidateService';
import { skillGapService } from '../services/skillGapService';
import { interviewService } from '../services/interviewService';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [hasProfile, setHasProfile] = useState(false);
  const [hasResume, setHasResume] = useState(false);
  const [hasSkillAnalysis, setHasSkillAnalysis] = useState(false);
  const [hasInterview, setHasInterview] = useState(false);
  const [candidateProfile, setCandidateProfile] = useState(null);
  const [conversationsCount, setConversationsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const getGreetingTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    loadUserContext();
  }, [user?.email]);

  const loadUserContext = async () => {
    try {
      setLoading(true);

      // 1. Fetch real candidates from backend database
      let dbCandidate = null;
      let backendCheckFailed = false;
      try {
        const candidates = await candidateService.getCandidates();
        if (candidates && candidates.length > 0) {
          dbCandidate = candidates[candidates.length - 1]; // Latest candidate record
        }
      } catch (candidateErr) {
        backendCheckFailed = true;
        console.warn('Backend candidate check failed:', candidateErr);
      }

      // 2. Check user-scoped local state for onboarding milestones
      const profileCompleted = authService.getScopedItem('skillsync_profile_completed', user?.email) === 'true';
      const resumeUploaded = authService.getScopedItem('skillsync_resume_uploaded', user?.email) === 'true';
      const skillAnalyzed = authService.getScopedItem('skillsync_skill_analyzed', user?.email) === 'true';
      const interviewDone = authService.getScopedItem('skillsync_interview_completed', user?.email) === 'true';

      let parsedLocal = null;
      if (backendCheckFailed) {
        const storedProfile = authService.getScopedItem('skillsync_candidate_profile', user?.email);
        if (storedProfile) {
          try {
            parsedLocal = JSON.parse(storedProfile);
          } catch (e) {
            console.error(e);
          }
        }
      }

      const activeCandidate = dbCandidate || parsedLocal;

      if (activeCandidate) {
        setCandidateProfile(activeCandidate);
        setHasProfile(Boolean(activeCandidate.fullName && (activeCandidate.college || activeCandidate.degree || activeCandidate.targetDomain)));
        setHasResume(Boolean(activeCandidate.resumePath || (backendCheckFailed && resumeUploaded)));
      } else {
        setCandidateProfile(null);
        setHasProfile(backendCheckFailed ? profileCompleted : false);
        setHasResume(backendCheckFailed ? resumeUploaded : false);
      }

      let hasBackendSkillAnalysis = false;
      try {
        const gaps = await skillGapService.getSkillGaps();
        hasBackendSkillAnalysis = Array.isArray(gaps) && gaps.length > 0;
      } catch (gapErr) {
        console.warn('Skill gap check:', gapErr);
      }

      let hasBackendInterview = false;
      try {
        const interviews = await interviewService.listSessions();
        hasBackendInterview = Array.isArray(interviews) && interviews.some((s) => s.status === 'COMPLETED');
      } catch (intErr) {
        console.warn('Interview check:', intErr);
      }

      setHasSkillAnalysis(backendCheckFailed ? skillAnalyzed : hasBackendSkillAnalysis);
      setHasInterview(backendCheckFailed ? interviewDone : hasBackendInterview);

      // 3. Fetch real active conversation count from MySQL backend
      try {
        const convRes = await api.get('/conversations');
        if (convRes.data && Array.isArray(convRes.data)) {
          setConversationsCount(convRes.data.length);
        }
      } catch (err) {
        console.log('Conversations count check:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  // Determine active milestone in career journey
  // 0: Profile, 1: Resume, 2: Skills, 3: Interview, 4: Career Ready
  let activeStep = 0;
  if (!hasProfile) {
    activeStep = 0;
  } else if (!hasResume) {
    activeStep = 1;
  } else if (!hasSkillAnalysis) {
    activeStep = 2;
  } else if (!hasInterview) {
    activeStep = 3;
  } else {
    activeStep = 4;
  }

  const completedCount = [hasProfile, hasResume, hasSkillAnalysis, hasInterview].filter(Boolean).length;
  const isBrandNewUser = completedCount === 0 && conversationsCount === 0;

  // Extract friendly display name
  const displayName = candidateProfile?.fullName || (user?.email ? user.email.split('@')[0] : 'there');

  return (
    <div style={{ padding: '2rem 1.5rem', maxWidth: '1150px', margin: '0 auto', width: '100%' }}>
      {/* 1. Brand New User Interactive Onboarding (Based on Hand-drawn concept) */}
      {isBrandNewUser && (
        <InteractiveOnboardingModal
          userEmail={user?.email || ''}
          onComplete={() => {
            loadUserContext();
          }}
        />
      )}

      {/* 2. Context-Aware Hero Section */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '10px',
          padding: '2.25rem 2rem',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
          marginBottom: '2rem',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2.5rem',
            alignItems: 'center',
          }}
        >
          {/* Hero Left Content */}
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#2563EB', backgroundColor: '#EFF6FF', padding: '0.2rem 0.6rem', borderRadius: '4px', border: '1px solid #DBEAFE' }}>
                Career Preparation Journey
              </span>
            </div>

            <h1
              style={{
                fontSize: 'clamp(1.5rem, 3vw, 2rem)',
                fontWeight: 800,
                color: '#0F172A',
                letterSpacing: '-0.025em',
                lineHeight: 1.25,
                marginBottom: '0.75rem',
              }}
            >
              {getGreetingTime()}, {displayName} 👋
            </h1>

            {/* Dynamic Stage Narrative */}
            {!hasProfile ? (
              <>
                <p style={{ fontSize: '1rem', fontWeight: 600, color: '#2563EB', marginBottom: '0.35rem' }}>
                  Your career journey starts here.
                </p>
                <p style={{ fontSize: '0.9375rem', color: '#64748B', lineHeight: 1.6, marginBottom: '1.75rem', maxWidth: '480px' }}>
                  Build your profile, understand your skills, improve your resume, and prepare for the engineering roles you want.
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={() => navigate('/profile')}
                >
                  Complete My Profile
                </Button>
              </>
            ) : !hasResume ? (
              <>
                <p style={{ fontSize: '1rem', fontWeight: 600, color: '#2563EB', marginBottom: '0.35rem' }}>
                  Your profile is ready.
                </p>
                <p style={{ fontSize: '0.9375rem', color: '#64748B', lineHeight: 1.6, marginBottom: '1.75rem', maxWidth: '480px' }}>
                  Next, upload your resume so SkillSync can analyze your strengths and identify skill gaps for your target domain.
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={() => navigate('/resumes')}
                >
                  Upload Your Resume
                </Button>
              </>
            ) : !hasSkillAnalysis ? (
              <>
                <p style={{ fontSize: '1rem', fontWeight: 600, color: '#2563EB', marginBottom: '0.35rem' }}>
                  Your resume is uploaded.
                </p>
                <p style={{ fontSize: '0.9375rem', color: '#64748B', lineHeight: 1.6, marginBottom: '1.75rem', maxWidth: '480px' }}>
                  Compare your current profile skills against industry requirements to discover your next learning milestones.
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={() => navigate('/skill-gap')}
                >
                  Review Skill Analysis
                </Button>
              </>
            ) : !hasInterview ? (
              <>
                <p style={{ fontSize: '1rem', fontWeight: 600, color: '#2563EB', marginBottom: '0.35rem' }}>
                  Your preparation roadmap is set.
                </p>
                <p style={{ fontSize: '0.9375rem', color: '#64748B', lineHeight: 1.6, marginBottom: '1.75rem', maxWidth: '480px' }}>
                  Practice technical mock interview questions tailored to your target domain and receive structured AI guidance.
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  icon={Sparkles}
                  onClick={() => navigate('/interview')}
                >
                  Practice First Interview
                </Button>
              </>
            ) : (
              <>
                <p style={{ fontSize: '1rem', fontWeight: 600, color: '#16A34A', marginBottom: '0.35rem' }}>
                  Your career readiness is taking shape.
                </p>
                <p style={{ fontSize: '0.9375rem', color: '#64748B', lineHeight: 1.6, marginBottom: '1.75rem', maxWidth: '480px' }}>
                  Continue strengthening key concepts, practicing scenario-based questions, or consulting your AI Assistant.
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  icon={Bot}
                  onClick={() => navigate('/chat')}
                >
                  Ask AI Career Assistant
                </Button>
              </>
            )}
          </div>

          {/* Hero Right: Career Journey Visual Illustration */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <CareerJourneyIllustration activeStep={activeStep} />
          </div>
        </div>
      </div>

      {/* 3. Onboarding Setup Checklist */}
      <div style={{ marginBottom: '2rem' }}>
        <OnboardingProgress
          hasProfile={hasProfile}
          hasResume={hasResume}
          hasSkillAnalysis={hasSkillAnalysis}
          hasInterview={hasInterview}
        />
      </div>

      {/* 4. Progressive Content: New User Discovery vs Active Analytics */}
      {isBrandNewUser ? (
        /* Discovery Row for New Users */
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#0F172A', margin: 0 }}>
              Discover what SkillSync AI can help you with
            </h3>
            <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '0.2rem', margin: 0 }}>
              Integrated career development tools designed to build your job readiness step by step.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1rem',
            }}
          >
            <div
              onClick={() => navigate('/resumes')}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '1.25rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseOver={(e) => { e.currentTarget.style.borderColor = '#93C5FD'; e.currentTarget.style.backgroundColor = '#F8FAFC'; }}
              onMouseOut={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.backgroundColor = '#FFFFFF'; }}
            >
              <div style={{ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                <FileText size={18} />
              </div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.25rem' }}>
                Resume Analysis
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.5 }}>
                Upload your resume to benchmark strengths and keyword alignment for target job roles.
              </div>
            </div>

            <div
              onClick={() => navigate('/skill-gap')}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '1.25rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseOver={(e) => { e.currentTarget.style.borderColor = '#93C5FD'; e.currentTarget.style.backgroundColor = '#F8FAFC'; }}
              onMouseOut={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.backgroundColor = '#FFFFFF'; }}
            >
              <div style={{ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: '#F0FDF4', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                <Target size={18} />
              </div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.25rem' }}>
                Skill Gap Analysis
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.5 }}>
                Compare current proficiencies against target junior and mid-level developer requirements.
              </div>
            </div>

            <div
              onClick={() => navigate('/chat')}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '1.25rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseOver={(e) => { e.currentTarget.style.borderColor = '#93C5FD'; e.currentTarget.style.backgroundColor = '#F8FAFC'; }}
              onMouseOut={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.backgroundColor = '#FFFFFF'; }}
            >
              <div style={{ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: '#F5F3FF', color: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                <Bot size={18} />
              </div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.25rem' }}>
                AI Career Assistant
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.5 }}>
                Ask technical Java questions, request roadmaps, and receive code explanations.
              </div>
            </div>

            <div
              onClick={() => navigate('/interview')}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '1.25rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseOver={(e) => { e.currentTarget.style.borderColor = '#93C5FD'; e.currentTarget.style.backgroundColor = '#F8FAFC'; }}
              onMouseOut={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.backgroundColor = '#FFFFFF'; }}
            >
              <div style={{ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: '#FFFBEB', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                <Sparkles size={18} />
              </div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.25rem' }}>
                Mock Interviews
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.5 }}>
                Practice scenario-based interview questions and build confidence before real interviews.
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* State-Aware Career Readiness Metrics for Advancing Users */
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#0F172A', margin: 0 }}>
              Career Readiness Overview
            </h3>
            <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '0.2rem', margin: 0 }}>
              Progressive status based on your profile inputs and learning activities.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1.25rem',
              marginBottom: '1.5rem',
            }}
          >
            {/* Metric 1: ATS Resume Score */}
            <Card noPadding>
              <div style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#64748B' }}>
                    ATS Resume Score
                  </span>
                  <Badge variant={hasResume ? 'green' : 'neutral'} size="sm">
                    {hasResume ? 'Resume Added' : 'Pending'}
                  </Badge>
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
                  {hasResume ? 'Ready for Evaluation' : 'Awaiting Resume'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.4rem' }}>
                  {hasResume ? `Selected file: ${candidateProfile?.resumePath || 'Not specified'}` : 'Add your resume in Profile to calculate'}
                </div>
              </div>
            </Card>

            {/* Metric 2: Target Skill Domain */}
            <Card noPadding>
              <div style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#64748B' }}>
                    Target Career Domain
                  </span>
                  <Badge variant={hasProfile ? 'blue' : 'neutral'} size="sm">
                    {hasProfile ? 'Configured' : 'Setup'}
                  </Badge>
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
                  {candidateProfile?.targetDomain || 'Java Backend Developer'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.4rem' }}>
                  {candidateProfile?.skills ? `Skills: ${candidateProfile.skills.slice(0, 30)}...` : 'Defined in candidate profile'}
                </div>
              </div>
            </Card>

            {/* Metric 3: AI Learning Sessions (Real MySQL Data) */}
            <Card noPadding>
              <div style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#64748B' }}>
                    AI Learning Sessions
                  </span>
                  <Badge variant="blue" size="sm">Persistent</Badge>
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#2563EB', lineHeight: 1.2 }}>
                  {conversationsCount} {conversationsCount === 1 ? 'chat saved' : 'chats saved'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.4rem' }}>
                  Continuous database chat history
                </div>
              </div>
            </Card>

            {/* Metric 4: Interview Readiness */}
            <Card noPadding>
              <div style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#64748B' }}>
                    Mock Interviews
                  </span>
                  <Badge variant={hasInterview ? 'green' : 'neutral'} size="sm">
                    {hasInterview ? 'Active' : 'Not Started'}
                  </Badge>
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
                  {hasInterview ? '1 Session Completed' : '0 Completed'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.4rem' }}>
                  Role-specific technical questions
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
