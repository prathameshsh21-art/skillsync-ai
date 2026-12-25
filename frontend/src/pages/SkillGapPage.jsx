import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import {
  Target,
  CheckCircle2,
  AlertCircle,
  Bot,
  BookOpen,
  Sparkles,
  Trash2,
  Loader2,
  TrendingUp,
  Info,
  Clock,
} from 'lucide-react';
import { candidateService } from '../services/candidateService';
import { resumeService } from '../services/resumeService';
import { skillGapService } from '../services/skillGapService';

const PRIORITY_BADGE = {
  HIGH: 'amber',
  MEDIUM: 'blue',
  LOW: 'slate',
};

const DIFFICULTY_BADGE = {
  BEGINNER: 'green',
  INTERMEDIATE: 'blue',
  ADVANCED: 'amber',
};

const STATUS_OPTIONS = [
  { value: 'NOT_STARTED', label: 'Not Started' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
];

export default function SkillGapPage() {
  const navigate = useNavigate();

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [focusMode, setFocusMode] = useState('ALL');

  const [analyses, setAnalyses] = useState([]);
  const [activeAnalysis, setActiveAnalysis] = useState(null);

  const [plans, setPlans] = useState([]);
  const [activePlan, setActivePlan] = useState(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoadingInitial(true);
    setError('');
    try {
      const [candidatesRes, resumesRes, gapsRes, plansRes] = await Promise.all([
        candidateService.getCandidates().catch(() => []),
        resumeService.getResumes().catch(() => []),
        skillGapService.getSkillGaps().catch(() => []),
        skillGapService.getLearningPlans().catch(() => []),
      ]);

      const latestCandidate = Array.isArray(candidatesRes) && candidatesRes.length > 0
        ? candidatesRes[candidatesRes.length - 1]
        : null;
      if (latestCandidate?.targetDomain) {
        setTargetRole(latestCandidate.targetDomain);
      }

      const resumeList = Array.isArray(resumesRes) ? resumesRes : [];
      setResumes(resumeList);
      if (resumeList.length > 0) {
        setSelectedResumeId(String(resumeList[0].id));
      }

      const gapList = Array.isArray(gapsRes) ? gapsRes : [];
      setAnalyses(gapList);
      if (gapList.length > 0) {
        setActiveAnalysis(gapList[0]);
      }

      const planList = Array.isArray(plansRes) ? plansRes : [];
      setPlans(planList);
      if (planList.length > 0) {
        setActivePlan(planList[0]);
      }
    } catch (err) {
      setError('Failed to load skill gap and learning roadmap data.');
    } finally {
      setLoadingInitial(false);
    }
  };

  const handleAnalyzeSkillGaps = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!targetRole.trim()) {
      setError('Please enter a target career role before running skill gap analysis.');
      return;
    }

    setAnalyzing(true);
    try {
      const created = await skillGapService.analyzeSkillGaps({
        resumeId: selectedResumeId ? Number(selectedResumeId) : null,
        targetRole: targetRole.trim(),
        jobDescription: jobDescription.trim() || null,
      });
      setAnalyses((prev) => [created, ...prev]);
      setActiveAnalysis(created);
      setSuccessMsg('Skill gap analysis completed and saved.');
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        'Unable to run skill gap analysis right now. Please check your profile/resume and try again.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDeleteAnalysis = async (id) => {
    setError('');
    setSuccessMsg('');
    try {
      await skillGapService.deleteSkillGap(id);
      const remaining = analyses.filter((a) => a.id !== id);
      setAnalyses(remaining);
      if (activeAnalysis?.id === id) {
        setActiveAnalysis(remaining.length > 0 ? remaining[0] : null);
      }
      // Refresh plans so any detached skillGapAnalysisId reflects cleanly while preserving plans
      const refreshedPlans = await skillGapService.getLearningPlans().catch(() => plans);
      setPlans(refreshedPlans);
      if (activePlan) {
        const updatedActive = refreshedPlans.find((p) => p.id === activePlan.id);
        if (updatedActive) setActivePlan(updatedActive);
      }
      setSuccessMsg('Skill gap analysis deleted. Your saved learning plans and progress remain preserved.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete skill gap analysis.');
    }
  };

  const handleGeneratePlan = async () => {
    if (!activeAnalysis) return;
    setError('');
    setSuccessMsg('');
    setGeneratingPlan(true);
    try {
      const createdPlan = await skillGapService.generateLearningPlan({
        skillGapAnalysisId: activeAnalysis.id,
        focusMode,
      });
      setPlans((prev) => [createdPlan, ...prev]);
      setActivePlan(createdPlan);
      setSuccessMsg('Personalized learning roadmap generated.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to generate learning roadmap right now.');
    } finally {
      setGeneratingPlan(false);
    }
  };

  const handleTaskStatusChange = async (taskId, newStatus) => {
    setError('');
    setUpdatingTaskId(taskId);
    try {
      const updatedPlan = await skillGapService.updateTaskStatus(taskId, newStatus);
      setActivePlan(updatedPlan);
      setPlans((prev) => prev.map((p) => (p.id === updatedPlan.id ? updatedPlan : p)));
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update task progress.');
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleDeletePlan = async (planId) => {
    setError('');
    setSuccessMsg('');
    try {
      await skillGapService.deleteLearningPlan(planId);
      const remaining = plans.filter((p) => p.id !== planId);
      setPlans(remaining);
      if (activePlan?.id === planId) {
        setActivePlan(remaining.length > 0 ? remaining[0] : null);
      }
      setSuccessMsg('Learning plan deleted.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete learning plan.');
    }
  };

  const handleAskAiForMissingSkill = (item) => {
    if (!activeAnalysis) return;
    const skillName = item.skill;
    const role = activeAnalysis.targetRole;
    navigate('/chat', {
      state: {
        mentorContext: {
          sourceType: 'MISSING_SKILL',
          skillName,
          targetRole: role,
          priority: item.priority || 'MEDIUM',
          whyItMatters: item.whyItMatters || '',
          currentProficiency: 'UNKNOWN',
          targetProficiency: 'INTERMEDIATE',
          skillGapAnalysisId: activeAnalysis.id,
        },
        suggestedMessage: `I noticed that ${skillName} is one of my missing skills for my target role, ${role}. I would like to learn ${skillName} with a personalized learning plan.`,
      },
    });
  };

  const handleAskAiForUnderdevelopedSkill = (item) => {
    if (!activeAnalysis) return;
    const skillName = item.skill;
    const role = activeAnalysis.targetRole;
    navigate('/chat', {
      state: {
        mentorContext: {
          sourceType: 'UNDERDEVELOPED_SKILL',
          skillName,
          targetRole: role,
          priority: item.priority || 'MEDIUM',
          whyItMatters: item.reason || '',
          currentProficiency: item.currentLevel || 'UNKNOWN',
          targetProficiency: item.targetLevel || 'INTERMEDIATE',
          skillGapAnalysisId: activeAnalysis.id,
        },
        suggestedMessage: `I want to strengthen ${skillName} for my target role, ${role}. Can you help me build a personalized learning path based on my current level?`,
      },
    });
  };

  const handleAskAiForTask = (task) => {
    if (!activePlan) return;
    navigate('/chat', {
      state: {
        mentorContext: {
          sourceType: 'ROADMAP_TASK',
          skillName: task.skillGapAddressed || task.title,
          targetRole: activePlan.targetRole,
          whyItMatters: task.gapConnectionReason || '',
          currentProficiency: 'UNKNOWN',
          targetProficiency: task.difficultyLevel || 'INTERMEDIATE',
          skillGapAnalysisId: activePlan.skillGapAnalysisId || null,
          learningPlanId: activePlan.id,
          learningTaskId: task.id,
          taskTitle: task.title,
          difficultyLevel: task.difficultyLevel,
          milestoneLabel: task.milestoneLabel,
          practicalProjectOrExercise: task.practicalProjectOrExercise,
          gapAddressed: task.skillGapAddressed,
        },
        suggestedMessage: `I am working on "${task.title}" (${task.milestoneLabel || 'roadmap task'}) to address ${task.skillGapAddressed}. Please help me understand my current level and create a learning path that fits me.`,
      },
    });
  };

  if (loadingInitial) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: '#64748B' }}>
        <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', marginBottom: '0.5rem' }} />
        <p style={{ margin: 0, fontSize: '0.875rem' }}>Loading your skill gap analyses and learning plans...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1120px', margin: '0 auto', width: '100%' }}>
      <PageHeader
        title="Skill Gap Analysis & Learning Roadmap"
        description="Compare your profile and resume evidence against target role requirements, then track your personalized study milestones."
        badge={
          activeAnalysis ? (
            <Badge variant="blue" size="sm">{activeAnalysis.targetRole}</Badge>
          ) : (
            <Badge variant="slate" size="sm">AI-Powered</Badge>
          )
        }
        action={
          <Button variant="primary" size="md" icon={Bot} onClick={() => navigate('/chat')}>
            Ask AI Assistant
          </Button>
        }
      />

      {error && (
        <div
          role="alert"
          style={{
            marginBottom: '1.25rem',
            padding: '0.85rem 1rem',
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            borderRadius: '8px',
            color: '#991B1B',
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            marginBottom: '1.25rem',
            padding: '0.85rem 1rem',
            backgroundColor: '#F0FDF4',
            border: '1px solid #BBF7D0',
            borderRadius: '8px',
            color: '#166534',
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <CheckCircle2 size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Analysis Input Form */}
      <Card
        title="Run Skill Gap Analysis"
        subtitle="Reuses your saved candidate profile and structured resume analysis when available."
        style={{ marginBottom: '1.5rem' }}
      >
        <form onSubmit={handleAnalyzeSkillGaps} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                Target Career Role *
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Java Backend Developer"
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  fontSize: '0.875rem',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                Resume Evidence (Optional)
              </label>
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  fontSize: '0.875rem',
                  backgroundColor: '#FFFFFF',
                  boxSizing: 'border-box',
                }}
              >
                <option value="">Use candidate profile skills only</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.originalFilename} ({r.fileType})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
              Target Job Description (Optional — leave blank for role-based industry evaluation)
            </label>
            <textarea
              rows={3}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste a job description to compare requirements directly..."
              style={{
                width: '100%',
                padding: '0.6rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid #CBD5E1',
                fontSize: '0.875rem',
                resize: 'vertical',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
              Proficiency levels without direct evidence are marked as UNKNOWN rather than guessed.
            </span>
            <Button type="submit" variant="primary" size="md" icon={Target} disabled={analyzing}>
              {analyzing ? 'Analyzing Skill Gaps...' : 'Analyze Skill Gaps'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Saved Analyses Switcher */}
      {analyses.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
          <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#475569' }}>Saved Analyses:</span>
          {analyses.map((a) => {
            const isSelected = activeAnalysis?.id === a.id;
            return (
              <div
                key={a.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.35rem 0.65rem',
                  borderRadius: '6px',
                  border: isSelected ? '1px solid #2563EB' : '1px solid #CBD5E1',
                  backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                  fontSize: '0.8125rem',
                }}
              >
                <button
                  type="button"
                  onClick={() => setActiveAnalysis(a)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: isSelected ? '#1D4ED8' : '#334155',
                    fontWeight: isSelected ? 600 : 500,
                  }}
                >
                  {a.targetRole}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteAnalysis(a.id)}
                  title="Delete skill gap analysis"
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: '#94A3B8',
                    display: 'flex',
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Active Skill Gap Results */}
      {!activeAnalysis ? (
        <Card title="No Skill Gap Analysis Yet" subtitle="Run your first analysis above to see matched skills, underdeveloped areas, and missing requirements." style={{ marginBottom: '2rem' }}>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748B' }}>
            Tip: Upload your resume in Profile &amp; Resume or Resume Analysis first for richer evidence-backed results.
          </p>
        </Card>
      ) : (
        <div style={{ marginBottom: '2rem' }}>
          <Card
            title={`Assessment Summary — ${activeAnalysis.targetRole}`}
            subtitle={`Provider: ${activeAnalysis.aiProvider} (${activeAnalysis.aiModel})${activeAnalysis.sourceResumeFilename ? ` • Resume: ${activeAnalysis.sourceResumeFilename}` : ''}`}
            style={{ marginBottom: '1.25rem' }}
          >
            <p style={{ margin: 0, fontSize: '0.875rem', color: '#334155', lineHeight: 1.6 }}>
              {activeAnalysis.summary}
            </p>
          </Card>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: '1.25rem',
              marginBottom: '1.25rem',
            }}
          >
            <Card title="Matched Skills" subtitle="Backed by your profile or resume analysis">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {activeAnalysis.matchedSkills?.length > 0 ? (
                  activeAnalysis.matchedSkills.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '0.65rem 0.75rem',
                        backgroundColor: '#F8FAFC',
                        borderRadius: '6px',
                        border: '1px solid #E2E8F0',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A' }}>
                          <CheckCircle2 size={15} color="#16A34A" />
                          <span>{item.skill}</span>
                        </div>
                        <Badge variant="green" size="sm">{item.currentLevel || 'UNKNOWN'}</Badge>
                      </div>
                      <p style={{ margin: '0.3rem 0 0', fontSize: '0.75rem', color: '#64748B' }}>
                        Evidence: {item.evidenceSource}
                      </p>
                    </div>
                  ))
                ) : (
                  <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>No direct skill matches identified.</p>
                )}
              </div>
            </Card>

            <Card title="Underdeveloped Skills" subtitle="Present but need deeper practice">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {activeAnalysis.underdevelopedSkills?.length > 0 ? (
                  activeAnalysis.underdevelopedSkills.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '0.65rem 0.75rem',
                        backgroundColor: '#F8FAFC',
                        borderRadius: '6px',
                        border: '1px solid #E2E8F0',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A' }}>
                          <TrendingUp size={15} color="#2563EB" />
                          <span>{item.skill}</span>
                        </div>
                        <Badge variant={PRIORITY_BADGE[item.priority] || 'blue'} size="sm">{item.priority}</Badge>
                      </div>
                      <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: '#475569' }}>
                        Level: {item.currentLevel} → {item.targetLevel}
                      </p>
                      <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: '#64748B' }}>
                        {item.reason}
                      </p>
                      <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <Button variant="outline" size="sm" icon={Bot} onClick={() => handleAskAiForUnderdevelopedSkill(item)}>
                          Ask AI
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>No underdeveloped skills flagged.</p>
                )}
              </div>
            </Card>

            <Card title="Missing Target Skills" subtitle="Prioritized gaps for your target role">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {activeAnalysis.missingSkills?.length > 0 ? (
                  activeAnalysis.missingSkills.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '0.65rem 0.75rem',
                        backgroundColor: '#FFFBEB',
                        borderRadius: '6px',
                        border: '1px solid #FEF3C7',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8125rem', fontWeight: 600, color: '#92400E' }}>
                          <AlertCircle size={15} color="#D97706" />
                          <span>{item.skill}</span>
                        </div>
                        <Badge variant={PRIORITY_BADGE[item.priority] || 'amber'} size="sm">{item.priority}</Badge>
                      </div>
                      <p style={{ margin: '0.3rem 0 0', fontSize: '0.75rem', color: '#78350F', lineHeight: 1.45 }}>
                        <strong>Why it matters:</strong> {item.whyItMatters}
                      </p>
                      <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <Button variant="outline" size="sm" icon={Bot} onClick={() => handleAskAiForMissingSkill(item)}>
                          Ask AI
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>No missing skills identified.</p>
                )}
              </div>
            </Card>
          </div>

          {/* Generate Learning Roadmap CTA */}
          <div
            style={{
              padding: '1rem 1.25rem',
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 600, color: '#0F172A' }}>
                Turn these gaps into a step-by-step study plan
              </h3>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.8125rem', color: '#64748B' }}>
                Generate a beginner-to-advanced roadmap with hands-on exercises tied directly to your gaps.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <select
                value={focusMode}
                onChange={(e) => setFocusMode(e.target.value)}
                style={{
                  padding: '0.5rem 0.65rem',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  fontSize: '0.8125rem',
                  backgroundColor: '#FFFFFF',
                }}
              >
                <option value="ALL">All Gaps</option>
                <option value="HIGH_PRIORITY">High Priority Focus</option>
              </select>
              <Button
                variant="primary"
                size="md"
                icon={Sparkles}
                onClick={handleGeneratePlan}
                disabled={generatingPlan}
              >
                {generatingPlan ? 'Generating Roadmap...' : 'Generate Learning Roadmap'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Personalized Learning Roadmap & Progress Tracking */}
      <Card
        title="Personalized Learning Roadmap & Progress"
        subtitle="Track your self-reported progress across beginner, intermediate, and advanced milestones."
      >
        {plans.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#475569' }}>Saved Roadmaps:</span>
            {plans.map((p) => {
              const isSelected = activePlan?.id === p.id;
              return (
                <div
                  key={p.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.35rem 0.65rem',
                    borderRadius: '6px',
                    border: isSelected ? '1px solid #2563EB' : '1px solid #CBD5E1',
                    backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                    fontSize: '0.8125rem',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActivePlan(p)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      color: isSelected ? '#1D4ED8' : '#334155',
                      fontWeight: isSelected ? 600 : 500,
                    }}
                  >
                    {p.title} ({p.completionPercent}%)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePlan(p.id)}
                    title="Delete learning plan"
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      color: '#94A3B8',
                      display: 'flex',
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {!activePlan ? (
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748B' }}>
            No learning roadmap generated yet. Run a skill gap analysis above and click <strong>Generate Learning Roadmap</strong>.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div
              style={{
                padding: '0.75rem 1rem',
                backgroundColor: '#EFF6FF',
                border: '1px solid #BFDBFE',
                borderRadius: '6px',
                fontSize: '0.8125rem',
                color: '#1E3A8A',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <Info size={16} />
              <span>{activePlan.disclaimer}</span>
            </div>

            {/* Progress Bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginBottom: '0.35rem' }}>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>{activePlan.overview}</span>
                <span style={{ fontWeight: 600, color: '#2563EB', whiteSpace: 'nowrap', marginLeft: '1rem' }}>
                  {activePlan.completedTasks} / {activePlan.totalTasks} completed ({activePlan.completionPercent}%)
                </span>
              </div>
              <div style={{ height: '8px', backgroundColor: '#E2E8F0', borderRadius: '999px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${activePlan.completionPercent}%`,
                    height: '100%',
                    backgroundColor: '#2563EB',
                    transition: 'width 0.25s ease',
                  }}
                />
              </div>
            </div>

            {/* Ordered Learning Tasks */}
            {activePlan.tasks?.map((task) => (
              <div
                key={task.id}
                style={{
                  padding: '1rem',
                  backgroundColor: task.status === 'COMPLETED' ? '#F0FDF4' : '#F8FAFC',
                  border: task.status === 'COMPLETED' ? '1px solid #BBF7D0' : '1px solid #E2E8F0',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.55rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: '#2563EB',
                        backgroundColor: '#EFF6FF',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                      }}
                    >
                      STEP {task.stepOrder}
                    </span>
                    <Badge variant={DIFFICULTY_BADGE[task.difficultyLevel] || 'blue'} size="sm">
                      {task.difficultyLevel}
                    </Badge>
                    <Badge variant="slate" size="sm">
                      <Clock size={12} style={{ marginRight: '0.25rem' }} />
                      {task.milestoneLabel}
                    </Badge>
                    <span style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0F172A' }}>
                      {task.title}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <select
                      aria-label={`Status for ${task.title}`}
                      value={task.status}
                      disabled={updatingTaskId === task.id}
                      onChange={(e) => handleTaskStatusChange(task.id, e.target.value)}
                      style={{
                        padding: '0.35rem 0.6rem',
                        borderRadius: '6px',
                        border: '1px solid #CBD5E1',
                        fontSize: '0.8125rem',
                        fontWeight: 500,
                        backgroundColor: '#FFFFFF',
                        cursor: 'pointer',
                      }}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <Button variant="outline" size="sm" icon={Bot} onClick={() => handleAskAiForTask(task)}>
                      Ask AI
                    </Button>
                  </div>
                </div>

                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#334155', lineHeight: 1.5 }}>
                  <strong>Addresses Gap ({task.skillGapAddressed}):</strong> {task.gapConnectionReason}
                </p>
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#475569', lineHeight: 1.5 }}>
                  <BookOpen size={13} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} />
                  <strong>Practical Exercise / Project:</strong> {task.practicalProjectOrExercise}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
