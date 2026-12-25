import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Target,
  Sparkles,
  Bot,
  Code2,
  Compass,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  TrendingUp,
  BarChart2
} from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

export default function LandingPage() {
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navigation */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid #E2E8F0',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '0 1.5rem',
            height: '68px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.9rem',
              }}
            >
              SS
            </div>
            <span style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em' }}>
              SkillSync <span style={{ color: '#2563EB' }}>AI</span>
            </span>
          </Link>

          {/* Nav Links */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="desktop-nav">
            <button
              onClick={() => scrollToSection('features')}
              style={{ background: 'none', border: 'none', color: '#475569', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer' }}
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              style={{ background: 'none', border: 'none', color: '#475569', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer' }}
            >
              How it Works
            </button>
            <button
              onClick={() => scrollToSection('about')}
              style={{ background: 'none', border: 'none', color: '#475569', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer' }}
            >
              About
            </button>
          </nav>

          {/* Auth Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link to="/register" style={{ textDecoration: 'none' }}>
              <Button variant="primary" size="sm">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ padding: '4.5rem 1.5rem 4rem 1.5rem', backgroundColor: '#FFFFFF', borderBottom: '1px solid #E2E8F0' }}>
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '3.5rem',
            alignItems: 'center',
          }}
        >
          {/* Left Hero Text */}
          <div>
            <Badge variant="blue" size="md" style={{ marginBottom: '1.25rem' }}>
              Career Intelligence & Learning Platform
            </Badge>

            <h1
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.25rem)',
                fontWeight: 800,
                color: '#0F172A',
                letterSpacing: '-0.03em',
                lineHeight: 1.15,
                marginBottom: '1.25rem',
              }}
            >
              Build the skills.<br />
              <span style={{ color: '#2563EB' }}>Build the career.</span>
            </h1>

            <p
              style={{
                fontSize: '1.0625rem',
                color: '#475569',
                lineHeight: 1.6,
                marginBottom: '2rem',
                maxWidth: '520px',
              }}
            >
              SkillSync AI helps students and job seekers understand their career readiness, identify skill gaps, improve resumes, practice interviews, and plan their next steps with persistent guidance.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
              <Link to="/register" style={{ textDecoration: 'none' }}>
                <Button variant="primary" size="lg" icon={ArrowRight} iconPosition="right">
                  Get Started
                </Button>
              </Link>
              <Button variant="outline" size="lg" onClick={() => scrollToSection('features')}>
                Explore Features
              </Button>
            </div>

            {/* Supporting Trust Line */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid #F1F5F9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8125rem', color: '#64748B' }}>
                <CheckCircle2 size={16} color="#16A34A" />
                <span>Persistent AI History</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8125rem', color: '#64748B' }}>
                <CheckCircle2 size={16} color="#16A34A" />
                <span>Personalized Career Roadmaps</span>
              </div>
            </div>
          </div>

          {/* Right Product Preview Mockup */}
          <div>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '10px',
                boxShadow: '0 12px 28px -4px rgba(15, 23, 42, 0.08), 0 4px 10px -2px rgba(15, 23, 42, 0.04)',
                overflow: 'hidden',
              }}
            >
              {/* Mockup Window Header */}
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  borderBottom: '1px solid #E2E8F0',
                  padding: '0.75rem 1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#CBD5E1' }}></div>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#CBD5E1' }}></div>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#CBD5E1' }}></div>
                  <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 500, marginLeft: '0.5rem' }}>
                    SkillSync AI — Dashboard Preview
                  </span>
                </div>
                <Badge variant="neutral" size="sm">
                  Active Session
                </Badge>
              </div>

              {/* Mockup Dashboard Content */}
              <div style={{ padding: '1.25rem', backgroundColor: '#FFFFFF' }}>
                {/* Readiness Top Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{ padding: '0.85rem', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 500 }}>Target Readiness</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0F172A', marginTop: '0.15rem' }}>82%</div>
                    <div style={{ fontSize: '0.7rem', color: '#16A34A', fontWeight: 500, marginTop: '0.15rem' }}>Java Backend Track</div>
                  </div>
                  <div style={{ padding: '0.85rem', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 500 }}>Profile Completeness</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0F172A', marginTop: '0.15rem' }}>90%</div>
                    <div style={{ fontSize: '0.7rem', color: '#2563EB', fontWeight: 500, marginTop: '0.15rem' }}>Resume & Skills Added</div>
                  </div>
                </div>

                {/* Strengths & Recommendations Split */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
                  {/* Top Strengths */}
                  <div style={{ border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.85rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <CheckCircle2 size={13} color="#16A34A" />
                      <span>Identified Strengths</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <div style={{ fontSize: '0.75rem', color: '#475569', backgroundColor: '#F1F5F9', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                        Java Core & OOP Principles
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#475569', backgroundColor: '#F1F5F9', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                        Spring Boot REST APIs
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#475569', backgroundColor: '#F1F5F9', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                        MySQL Relational Schema
                      </div>
                    </div>
                  </div>

                  {/* Recommended Next Actions */}
                  <div style={{ border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.85rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <TrendingUp size={13} color="#2563EB" />
                      <span>Next Recommendations</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <div style={{ fontSize: '0.75rem', color: '#1D4ED8', backgroundColor: '#EFF6FF', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                        Practice Spring Security
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#1D4ED8', backgroundColor: '#EFF6FF', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                        System Design & Indexing
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#1D4ED8', backgroundColor: '#EFF6FF', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                        Mock Technical Interview
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{ padding: '5rem 1.5rem', backgroundColor: '#F8FAFC' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <Badge variant="blue" size="md" style={{ marginBottom: '0.75rem' }}>
              Integrated Career Modules
            </Badge>
            <h2 style={{ fontSize: '2rem', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: '0.75rem' }}>
              Everything you need to become job-ready
            </h2>
            <p style={{ fontSize: '1rem', color: '#64748B', maxWidth: '560px', margin: '0 auto' }}>
              A structured set of tools designed to guide your preparation from skill assessment to interview readiness.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {/* Feature 1: Resume Analysis */}
            <Card title="Resume Analysis" style={{ height: '100%' }}>
              <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.6, marginBottom: '1rem' }}>
                Understand resume strengths and areas that need improvement for specific job domains and ATS systems.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: '#2563EB', fontWeight: 500 }}>
                <FileText size={15} />
                <span>Resume intelligence & feedback</span>
              </div>
            </Card>

            {/* Feature 2: Skill Gap Analysis */}
            <Card title="Skill Gap Analysis" style={{ height: '100%' }}>
              <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.6, marginBottom: '1rem' }}>
                Identify critical skills required for your target career and benchmark them against your current profile.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: '#2563EB', fontWeight: 500 }}>
                <Target size={15} />
                <span>Targeted gap identification</span>
              </div>
            </Card>

            {/* Feature 3: Career Recommendations */}
            <Card title="Career Recommendations" style={{ height: '100%' }}>
              <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.6, marginBottom: '1rem' }}>
                Get relevant career roadmaps and role recommendations based on your degree, skills, and interests.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: '#2563EB', fontWeight: 500 }}>
                <Compass size={15} />
                <span>Actionable learning paths</span>
              </div>
            </Card>

            {/* Feature 4: AI Career Assistant */}
            <Card title="AI Career Assistant" style={{ height: '100%' }}>
              <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.6, marginBottom: '1rem' }}>
                Ask technical, conceptual, and career questions. Get persistent, personalized explanations with code examples.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: '#2563EB', fontWeight: 500 }}>
                <Bot size={15} />
                <span>Persistent multi-turn chat</span>
              </div>
            </Card>

            {/* Feature 5: AI Interview */}
            <Card title="AI Interview Prep" style={{ height: '100%' }}>
              <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.6, marginBottom: '1rem' }}>
                Practice role-specific technical and behavioral interviews with structured question breakdowns.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: '#2563EB', fontWeight: 500 }}>
                <Sparkles size={15} />
                <span>Scenario-based questions</span>
              </div>
            </Card>

            {/* Feature 6: Coding Practice */}
            <Card title="Coding Practice" style={{ height: '100%' }}>
              <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.6, marginBottom: '1rem' }}>
                Get directed to relevant coding and technical practice resources organized by subject and difficulty.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: '#2563EB', fontWeight: 500 }}>
                <Code2 size={15} />
                <span>Topic-based practice tracks</span>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" style={{ padding: '5rem 1.5rem', backgroundColor: '#FFFFFF', borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: '0.75rem' }}>
              How SkillSync AI Works
            </h2>
            <p style={{ fontSize: '1rem', color: '#64748B', maxWidth: '520px', margin: '0 auto' }}>
              A continuous step-by-step cycle from initial onboarding to job readiness.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {[
              { step: '01', title: 'Create Profile', desc: 'Add your education, branch, and target career domain.' },
              { step: '02', title: 'Upload Resume', desc: 'Submit your resume for structured skill extraction.' },
              { step: '03', title: 'Analyze Skills', desc: 'Review existing capabilities and domain alignment.' },
              { step: '04', title: 'Identify Gaps', desc: 'Discover missing proficiencies for your target roles.' },
              { step: '05', title: 'Learn & Practice', desc: 'Follow recommended steps and consult the AI Assistant.' },
              { step: '06', title: 'Prepare for Interviews', desc: 'Practice role-specific questions and solidify readiness.' },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: '1.25rem 1rem',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#2563EB', marginBottom: '0.5rem' }}>
                  {item.step}
                </span>
                <span style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.35rem' }}>
                  {item.title}
                </span>
                <span style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.45 }}>
                  {item.desc}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Value Section */}
      <section id="about" style={{ padding: '5rem 1.5rem', backgroundColor: '#F8FAFC' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.875rem', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: '1rem' }}>
            Your career journey, organized in one place.
          </h2>
          <p style={{ fontSize: '1rem', color: '#475569', lineHeight: 1.7, marginBottom: '2rem' }}>
            Rather than jumping between disconnected job boards, chatbot interfaces, and practice websites, SkillSync AI brings profile context, career guidance, skill evaluation, and interview preparation into a single cohesive workspace.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1rem',
              textAlign: 'left',
            }}
          >
            <div style={{ padding: '1.25rem', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px' }}>
              <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#0F172A', marginBottom: '0.25rem' }}>Personalized Context</div>
              <div style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.5 }}>AI responses incorporate your specific degree, skills, and target domain.</div>
            </div>
            <div style={{ padding: '1.25rem', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px' }}>
              <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#0F172A', marginBottom: '0.25rem' }}>Continuous History</div>
              <div style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.5 }}>All chat sessions are saved securely to your private database account.</div>
            </div>
            <div style={{ padding: '1.25rem', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px' }}>
              <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#0F172A', marginBottom: '0.25rem' }}>Structured Preparation</div>
              <div style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.5 }}>Focused roadmaps prioritize high-impact concepts and interview topics.</div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section style={{ padding: '4rem 1.5rem', backgroundColor: '#FFFFFF', borderTop: '1px solid #E2E8F0', textAlign: 'center' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.75rem' }}>
            Ready to understand your career readiness?
          </h2>
          <p style={{ fontSize: '0.9375rem', color: '#64748B', marginBottom: '1.75rem' }}>
            Create an account to start your personalized career preparation with SkillSync AI.
          </p>
          <Link to="/register" style={{ textDecoration: 'none' }}>
            <Button variant="primary" size="lg" icon={ArrowRight} iconPosition="right">
              Get Started
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ backgroundColor: '#F8FAFC', borderTop: '1px solid #E2E8F0', padding: '2.5rem 1.5rem', marginTop: 'auto' }}>
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.5rem',
          }}
        >
          <div>
            <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#0F172A' }}>
              SkillSync <span style={{ color: '#2563EB' }}>AI</span>
            </div>
            <div style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '0.2rem' }}>
              AI-powered Career Readiness & Learning Platform
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <button onClick={() => scrollToSection('features')} style={{ background: 'none', border: 'none', fontSize: '0.8125rem', color: '#64748B', cursor: 'pointer' }}>
              Features
            </button>
            <button onClick={() => scrollToSection('how-it-works')} style={{ background: 'none', border: 'none', fontSize: '0.8125rem', color: '#64748B', cursor: 'pointer' }}>
              How it Works
            </button>
            <Link to="/login" style={{ fontSize: '0.8125rem', color: '#64748B', textDecoration: 'none' }}>
              Sign In
            </Link>
            <Link to="/register" style={{ fontSize: '0.8125rem', color: '#64748B', textDecoration: 'none' }}>
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
