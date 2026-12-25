import React from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { Target, CheckCircle2, AlertCircle, ArrowRight, Bot, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

export default function SkillGapPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  React.useEffect(() => {
    authService.setScopedItem('skillsync_skill_analyzed', 'true', user?.email);
  }, [user?.email]);

  return (
    <div style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto', width: '100%' }}>
      <PageHeader
        title="Skill Gap Analysis"
        description="Compare your current capabilities against industry requirements for your target career role."
        badge={<Badge variant="blue" size="sm">Java Backend Track</Badge>}
        action={
          <Button
            variant="primary"
            size="md"
            icon={Bot}
            onClick={() => navigate('/chat')}
          >
            Ask AI Assistant
          </Button>
        }
      />

      {/* Overview Comparison Summary */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem',
        }}
      >
        <Card title="Current Verified Skills" subtitle="Extracted from your candidate profile">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[
              { name: 'Core Java & OOP (Inheritance, Polymorphism)', level: 'Strong' },
              { name: 'Spring Boot REST APIs & Controllers', level: 'Intermediate' },
              { name: 'MySQL Schema Design & CRUD', level: 'Intermediate' },
              { name: 'Git & Version Control', level: 'Proficient' },
            ].map((skill, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.65rem 0.75rem',
                  backgroundColor: '#F8FAFC',
                  borderRadius: '6px',
                  border: '1px solid #E2E8F0',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8125rem', color: '#0F172A', fontWeight: 500 }}>
                  <CheckCircle2 size={15} color="#16A34A" />
                  <span>{skill.name}</span>
                </div>
                <Badge variant="green" size="sm">{skill.level}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Identified Target Gaps" subtitle="Key requirements for junior backend developer roles">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[
              { name: 'Spring Security & JWT Stateless Filters', priority: 'High Priority' },
              { name: 'SQL JOINs, Indexes & Query Optimization', priority: 'High Priority' },
              { name: 'Docker Containerization & Deployment', priority: 'Medium' },
              { name: 'JUnit 5 & MockMvc Unit/Integration Testing', priority: 'Medium' },
            ].map((gap, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.65rem 0.75rem',
                  backgroundColor: '#FFFBEB',
                  borderRadius: '6px',
                  border: '1px solid #FEF3C7',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8125rem', color: '#92400E', fontWeight: 500 }}>
                  <AlertCircle size={15} color="#D97706" />
                  <span>{gap.name}</span>
                </div>
                <Badge variant="amber" size="sm">{gap.priority}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Suggested Action Roadmap */}
      <Card
        title="Recommended Learning Milestones"
        subtitle="Step-by-step roadmap to close target gaps"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div
            style={{
              padding: '1rem',
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2563EB', backgroundColor: '#EFF6FF', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                  STEP 1
                </span>
                <span style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0F172A' }}>
                  Master Spring Security & Stateless JWT Filters
                </span>
              </div>
              <p style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.5, margin: 0 }}>
                Learn how SecurityFilterChain, OncePerRequestFilter, and BCryptPasswordEncoder protect REST API endpoints.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              icon={Bot}
              onClick={() => navigate('/chat')}
            >
              Ask AI
            </Button>
          </div>

          <div
            style={{
              padding: '1rem',
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2563EB', backgroundColor: '#EFF6FF', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                  STEP 2
                </span>
                <span style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0F172A' }}>
                  Database Query Optimization & JPA Relationships
                </span>
              </div>
              <p style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.5, margin: 0 }}>
                Study OneToMany/ManyToOne fetch strategies, cascade options, and writing indexed MySQL queries.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              icon={Bot}
              onClick={() => navigate('/chat')}
            >
              Ask AI
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
