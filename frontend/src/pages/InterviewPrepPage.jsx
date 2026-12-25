import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import {
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Play,
  Trash2,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Award,
  FileText,
  LogOut,
  Mic,
  Keyboard,
  Info,
} from 'lucide-react';
import { candidateService } from '../services/candidateService';
import { resumeService } from '../services/resumeService';
import { interviewService } from '../services/interviewService';

const CRITERIA_LABELS = {
  technicalCorrectness: 'Technical Correctness',
  relevance: 'Relevance',
  clarityStructure: 'Clarity & Structure',
  problemSolving: 'Problem Solving',
  communication: 'Communication',
};

const STATUS_BADGE = {
  IN_PROGRESS: 'blue',
  COMPLETED: 'green',
  ABANDONED: 'slate',
};

export default function InterviewPrepPage() {
  const navigate = useNavigate();
  const [view, setView] = useState('SETUP'); // SETUP | ACTIVE | REPORT
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [evalError, setEvalError] = useState('');
  const [reportError, setReportError] = useState('');

  // Setup state
  const [targetRole, setTargetRole] = useState('Java Backend Developer');
  const [interviewType, setInterviewType] = useState('TECHNICAL');
  const [difficulty, setDifficulty] = useState('INTERMEDIATE');
  const [questionCount, setQuestionCount] = useState(5);
  const [resumeId, setResumeId] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [selectedMode, setSelectedMode] = useState('TEXT'); // TEXT | FACE_TO_FACE

  // Data state
  const [resumes, setResumes] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [answerText, setAnswerText] = useState('');

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoadingInitial(true);
    setError('');
    try {
      const [candidatesRes, resumesRes, sessionsRes] = await Promise.all([
        candidateService.getCandidates().catch(() => []),
        resumeService.getResumes().catch(() => []),
        interviewService.listSessions().catch(() => []),
      ]);

      const latestCandidate = Array.isArray(candidatesRes) && candidatesRes.length > 0
        ? candidatesRes[candidatesRes.length - 1]
        : null;
      if (latestCandidate?.targetDomain) {
        setTargetRole(latestCandidate.targetDomain);
      }

      setResumes(Array.isArray(resumesRes) ? resumesRes : []);
      setSessions(Array.isArray(sessionsRes) ? sessionsRes : []);
    } catch (err) {
      setError('Failed to load interview configuration and history.');
    } finally {
      setLoadingInitial(false);
    }
  };

  const refreshHistory = async () => {
    try {
      const list = await interviewService.listSessions();
      setSessions(Array.isArray(list) ? list : []);
    } catch (err) {
      // non-blocking
    }
  };

  const handleStartInterview = async (e) => {
    e.preventDefault();
    setError('');
    setEvalError('');
    setReportError('');
    if (!targetRole.trim()) {
      setError('Please enter a target job role.');
      return;
    }

    if (selectedMode === 'FACE_TO_FACE') {
      navigate('/interview/face-to-face', {
        state: {
          config: {
            targetRole: targetRole.trim(),
            interviewType,
            difficulty,
            questionCount: Number(questionCount),
            resumeId: resumeId ? Number(resumeId) : null,
            jobDescription: jobDescription.trim() || null,
          },
        },
      });
      return;
    }

    setIsBusy(true);
    try {
      const created = await interviewService.createSession({
        targetRole: targetRole.trim(),
        interviewType,
        difficulty,
        interactionMode: 'TEXT',
        questionCount: Number(questionCount),
        resumeId: resumeId ? Number(resumeId) : null,
        jobDescription: jobDescription.trim() || null,
      });
      setActiveSession(created);
      setActiveQuestionIdx(0);
      setAnswerText('');
      setView('ACTIVE');
      await refreshHistory();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to start mock interview. Please try again.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleOpenSession = async (sessionId) => {
    setError('');
    setEvalError('');
    setReportError('');
    setIsBusy(true);
    try {
      const detail = await interviewService.getSession(sessionId);
      if (detail.status === 'IN_PROGRESS' && (detail.interactionMode === 'FULL_VOICE' || detail.interactionMode === 'CAMERA_VOICE')) {
        navigate(`/interview/face-to-face?sessionId=${detail.id}`);
        return;
      }
      setActiveSession(detail);
      if (detail.status === 'COMPLETED') {
        setView('REPORT');
      } else if (detail.status === 'IN_PROGRESS') {
        const nextIdx = Math.min(
          Math.max(0, detail.currentQuestionIndex || 0),
          Math.max(0, (detail.questions?.length || 1) - 1)
        );
        setActiveQuestionIdx(nextIdx);
        const q = detail.questions?.[nextIdx];
        setAnswerText(q?.candidateAnswer || '');
        setView('ACTIVE');
      } else {
        setView('REPORT');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not load interview session.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleSubmitAnswer = async (isRetry = false) => {
    if (!activeSession) return;
    const question = activeSession.questions?.[activeQuestionIdx];
    if (!question) return;

    const payloadAnswer = isRetry ? (question.candidateAnswer || answerText) : answerText;
    if (!payloadAnswer || !payloadAnswer.trim()) {
      setEvalError('Please enter your answer before submitting.');
      return;
    }

    setEvalError('');
    setIsBusy(true);
    try {
      const evaluatedQuestion = await interviewService.submitAnswer(
        activeSession.id,
        question.id,
        payloadAnswer.trim()
      );
      const updatedQuestions = activeSession.questions.map((q) =>
        q.id === evaluatedQuestion.id ? evaluatedQuestion : q
      );
      const nextIdx = Math.min(activeSession.totalQuestions, evaluatedQuestion.questionOrder);
      setActiveSession({
        ...activeSession,
        questions: updatedQuestions,
        currentQuestionIndex: Math.max(activeSession.currentQuestionIndex || 0, nextIdx),
      });
      await refreshHistory();
    } catch (err) {
      // Preserve saved answer in UI state so candidate never has to retype
      const updatedQuestions = activeSession.questions.map((q) =>
        q.id === question.id ? { ...q, candidateAnswer: payloadAnswer.trim() } : q
      );
      setActiveSession({ ...activeSession, questions: updatedQuestions });
      setEvalError(
        err?.response?.data?.message ||
        'Your answer is saved, but AI evaluation failed. Click "Retry Evaluation" to try again.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleNextQuestion = () => {
    if (!activeSession) return;
    setEvalError('');
    const nextIdx = activeQuestionIdx + 1;
    if (nextIdx < activeSession.questions.length) {
      setActiveQuestionIdx(nextIdx);
      setAnswerText(activeSession.questions[nextIdx]?.candidateAnswer || '');
    }
  };

  const handleCompleteInterview = async () => {
    if (!activeSession) return;
    setReportError('');
    setIsBusy(true);
    try {
      const completed = await interviewService.completeSession(activeSession.id);
      setActiveSession(completed);
      setView('REPORT');
      await refreshHistory();
    } catch (err) {
      setReportError(
        err?.response?.data?.message ||
        'Completed evaluations are safe, but final report generation failed. Please retry.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleAbandonSession = async () => {
    if (!activeSession) return;
    if (!window.confirm('Are you sure you want to abandon this interview session?')) return;
    setIsBusy(true);
    try {
      await interviewService.abandonSession(activeSession.id);
      await refreshHistory();
      setActiveSession(null);
      setView('SETUP');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to abandon interview session.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm('Delete this interview session permanently?')) return;
    setError('');
    try {
      await interviewService.deleteSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (activeSession?.id === sessionId) {
        setActiveSession(null);
        setView('SETUP');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete interview session.');
    }
  };

  if (loadingInitial) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: '#64748B' }}>
        <Loader2 size={24} className="animate-spin" style={{ marginBottom: '0.5rem' }} />
        <p style={{ margin: 0, fontSize: '0.875rem' }}>Loading AI Mock Interview workspace...</p>
      </div>
    );
  }

  // ===== ACTIVE INTERVIEW VIEW =====
  if (view === 'ACTIVE' && activeSession) {
    const currentQ = activeSession.questions?.[activeQuestionIdx];
    const allEvaluated = activeSession.questions?.length > 0 && activeSession.questions.every((q) => q.evaluated);
    const isLastQuestion = activeQuestionIdx >= (activeSession.questions?.length || 1) - 1;
    const evaluatedCount = activeSession.questions?.filter((q) => q.evaluated).length || 0;
    const progressPct = Math.round((evaluatedCount / Math.max(1, activeSession.totalQuestions)) * 100);

    return (
      <div style={{ padding: '2rem', maxWidth: '960px', margin: '0 auto', width: '100%' }}>
        <PageHeader
          title={`Mock Interview — ${activeSession.targetRole}`}
          description={`${activeSession.interviewType} • ${activeSession.difficulty} • Question ${activeQuestionIdx + 1} of ${activeSession.totalQuestions}`}
          badge={<Badge variant="blue" size="sm">{evaluatedCount}/{activeSession.totalQuestions} evaluated</Badge>}
          action={
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => setView('SETUP')}>
                Pause &amp; History
              </Button>
              <Button variant="outline" size="sm" icon={LogOut} onClick={handleAbandonSession} disabled={isBusy}>
                Abandon
              </Button>
            </div>
          }
        />

        {/* Progress Bar */}
        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ height: '8px', backgroundColor: '#E2E8F0', borderRadius: '999px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                backgroundColor: '#2563EB',
                transition: 'width 0.25s ease',
              }}
            />
          </div>
        </div>

        {evalError && (
          <div
            role="alert"
            style={{
              marginBottom: '1rem',
              padding: '0.85rem 1rem',
              backgroundColor: '#FEF2F2',
              border: '1px solid #FECACA',
              borderRadius: '8px',
              color: '#991B1B',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={16} />
              <span>{evalError}</span>
            </div>
            <Button variant="primary" size="sm" icon={RotateCcw} onClick={() => handleSubmitAnswer(true)} disabled={isBusy}>
              Retry Evaluation
            </Button>
          </div>
        )}

        {reportError && (
          <div
            role="alert"
            style={{
              marginBottom: '1rem',
              padding: '0.85rem 1rem',
              backgroundColor: '#FEF2F2',
              border: '1px solid #FECACA',
              borderRadius: '8px',
              color: '#991B1B',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <span>{reportError}</span>
            <Button variant="primary" size="sm" icon={RotateCcw} onClick={handleCompleteInterview} disabled={isBusy}>
              Retry Final Report
            </Button>
          </div>
        )}

        {currentQ && (
          <Card
            title={`Question ${currentQ.questionOrder}: ${currentQ.topic}`}
            subtitle={currentQ.evaluationFocus ? `Focus: ${currentQ.evaluationFocus}` : 'Provide a clear, structured response.'}
            style={{ marginBottom: '1.25rem' }}
          >
            <p style={{ fontSize: '1rem', fontWeight: 500, color: '#0F172A', lineHeight: 1.6, margin: '0 0 1rem' }}>
              {currentQ.questionText}
            </p>

            <textarea
              rows={6}
              value={currentQ.evaluated ? (currentQ.candidateAnswer || '') : answerText}
              disabled={currentQ.evaluated || isBusy}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder="Write your answer here..."
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '6px',
                border: '1px solid #CBD5E1',
                fontSize: '0.9rem',
                lineHeight: 1.5,
                resize: 'vertical',
                boxSizing: 'border-box',
                backgroundColor: currentQ.evaluated ? '#F8FAFC' : '#FFFFFF',
              }}
            />

            {!currentQ.evaluated && (
              <div style={{ marginTop: '0.85rem', display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                {evalError && (
                  <Button variant="outline" size="md" icon={RotateCcw} onClick={() => handleSubmitAnswer(true)} disabled={isBusy}>
                    Retry Evaluation
                  </Button>
                )}
                <Button variant="primary" size="md" icon={Sparkles} onClick={() => handleSubmitAnswer(false)} disabled={isBusy}>
                  {isBusy ? 'Evaluating Answer...' : 'Submit Answer'}
                </Button>
              </div>
            )}
          </Card>
        )}

        {/* Evaluation Feedback Card */}
        {currentQ?.evaluated && (
          <Card
            title={`AI Feedback — Score: ${currentQ.score} / 10`}
            subtitle={currentQ.disclaimer || activeSession.scoreDisclaimer}
          >
            {currentQ.criteriaScores && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
                {Object.entries(currentQ.criteriaScores).map(([key, val]) => (
                  <div key={key} style={{ padding: '0.6rem 0.75rem', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{CRITERIA_LABELS[key] || key}</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A' }}>{val} / 10</div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <h4 style={{ margin: '0 0 0.4rem', fontSize: '0.875rem', color: '#166534' }}>Strengths</h4>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.8125rem', color: '#334155', lineHeight: 1.5 }}>
                  {currentQ.strengths?.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
              <div>
                <h4 style={{ margin: '0 0 0.4rem', fontSize: '0.875rem', color: '#991B1B' }}>Weaknesses</h4>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.8125rem', color: '#334155', lineHeight: 1.5 }}>
                  {currentQ.weaknesses?.map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              </div>
            </div>

            {currentQ.missingConcepts?.length > 0 && (
              <div style={{ marginBottom: '0.85rem' }}>
                <h4 style={{ margin: '0 0 0.35rem', fontSize: '0.875rem', color: '#92400E' }}>Missing Concepts</h4>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {currentQ.missingConcepts.map((mc, i) => <Badge key={i} variant="amber" size="sm">{mc}</Badge>)}
                </div>
              </div>
            )}

            {currentQ.suggestions?.length > 0 && (
              <div style={{ marginBottom: '0.85rem' }}>
                <h4 style={{ margin: '0 0 0.35rem', fontSize: '0.875rem', color: '#1E3A8A' }}>Improvement Tips</h4>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.8125rem', color: '#334155', lineHeight: 1.5 }}>
                  {currentQ.suggestions.map((tip, i) => <li key={i}>{tip}</li>)}
                </ul>
              </div>
            )}

            <div style={{ padding: '0.85rem 1rem', backgroundColor: '#EFF6FF', borderRadius: '6px', border: '1px solid #BFDBFE', marginBottom: '1.1rem' }}>
              <h4 style={{ margin: '0 0 0.35rem', fontSize: '0.875rem', color: '#1E3A8A' }}>Suggested Improved Answer</h4>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: '#1E293B', lineHeight: 1.55 }}>{currentQ.suggestedAnswer}</p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              {!isLastQuestion ? (
                <Button variant="primary" size="md" icon={ArrowRight} onClick={handleNextQuestion}>
                  Next Question
                </Button>
              ) : allEvaluated ? (
                <Button variant="primary" size="md" icon={Award} onClick={handleCompleteInterview} disabled={isBusy}>
                  {isBusy ? 'Generating Final Report...' : 'Finish & View Report'}
                </Button>
              ) : null}
            </div>
          </Card>
        )}
      </div>
    );
  }

  // ===== FINAL REPORT VIEW =====
  if (view === 'REPORT' && activeSession) {
    return (
      <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
        <PageHeader
          title={`Interview Report — ${activeSession.targetRole}`}
          description={`${activeSession.interviewType} • ${activeSession.difficulty} • Status: ${activeSession.status}`}
          badge={
            <Badge variant={STATUS_BADGE[activeSession.status] || 'slate'} size="sm">
              {activeSession.overallScore !== null && activeSession.overallScore !== undefined
                ? `Score: ${activeSession.overallScore} / 100`
                : activeSession.status}
            </Badge>
          }
          action={
            <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => setView('SETUP')}>
              Back to Interviews
            </Button>
          }
        />

        <div style={{ padding: '0.75rem 1rem', backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '8px', fontSize: '0.8125rem', color: '#1E3A8A', marginBottom: '1.5rem' }}>
          {activeSession.scoreDisclaimer}
        </div>

        {activeSession.finalReport && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
            <Card title="Strongest Areas">
              <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.85rem', color: '#166534', lineHeight: 1.6 }}>
                {activeSession.finalReport.strongestAreas?.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </Card>
            <Card title="Areas to Improve">
              <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.85rem', color: '#92400E', lineHeight: 1.6 }}>
                {activeSession.finalReport.areasToImprove?.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </Card>
            <Card title="Recommended Next Steps">
              <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.85rem', color: '#1E3A8A', lineHeight: 1.6 }}>
                {activeSession.finalReport.recommendedNextSteps?.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </Card>
          </div>
        )}

        <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#0F172A', margin: '0 0 0.85rem' }}>
          Question-by-Question Breakdown
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {activeSession.questions?.map((q) => (
            <Card
              key={q.id}
              title={`Q${q.questionOrder}: ${q.topic}`}
              subtitle={q.evaluated ? `Score: ${q.score} / 10` : 'Not evaluated'}
            >
              <p style={{ margin: '0 0 0.5rem', fontWeight: 500, color: '#0F172A', fontSize: '0.9rem' }}>{q.questionText}</p>
              {q.candidateAnswer && (
                <p style={{ margin: '0 0 0.65rem', fontSize: '0.8125rem', color: '#475569' }}>
                  <strong>Your Answer:</strong> {q.candidateAnswer}
                </p>
              )}
              {q.suggestedAnswer && (
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#1E3A8A' }}>
                  <strong>Suggested Improved Answer:</strong> {q.suggestedAnswer}
                </p>
              )}
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // ===== SETUP & HISTORY VIEW =====
  return (
    <div style={{ padding: '2rem', maxWidth: '1050px', margin: '0 auto', width: '100%' }}>
      <PageHeader
        title="AI Mock Interview Practice"
        description="Configure structured mock interviews tailored to your target role, receive criterion-based AI feedback, and track your history."
        badge={<Badge variant="blue" size="sm">Persistent AI Interview</Badge>}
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <Card title="Interview Configuration" subtitle="Generate tailored questions using SkillSync AI">
          <form onSubmit={handleStartInterview} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: '#334155', marginBottom: '0.3rem' }}>
                Target Job Role *
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Java Backend Developer"
                style={{ width: '100%', padding: '0.55rem 0.75rem', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '0.875rem', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: '#334155', marginBottom: '0.3rem' }}>
                  Interview Type
                </label>
                <select
                  value={interviewType}
                  onChange={(e) => setInterviewType(e.target.value)}
                  style={{ width: '100%', padding: '0.55rem 0.7rem', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '0.875rem', backgroundColor: '#FFFFFF' }}
                >
                  <option value="TECHNICAL">Technical</option>
                  <option value="HR">HR</option>
                  <option value="BEHAVIORAL">Behavioral</option>
                  <option value="MIXED">Mixed</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: '#334155', marginBottom: '0.3rem' }}>
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  style={{ width: '100%', padding: '0.55rem 0.7rem', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '0.875rem', backgroundColor: '#FFFFFF' }}
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: '#334155', marginBottom: '0.3rem' }}>
                  Questions (3–10)
                </label>
                <input
                  type="number"
                  min={3}
                  max={10}
                  value={questionCount}
                  onChange={(e) => setQuestionCount(e.target.value)}
                  style={{ width: '100%', padding: '0.55rem 0.75rem', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '0.875rem', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: '#334155', marginBottom: '0.3rem' }}>
                  Resume Context (Optional)
                </label>
                <select
                  value={resumeId}
                  onChange={(e) => setResumeId(e.target.value)}
                  style={{ width: '100%', padding: '0.55rem 0.7rem', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '0.875rem', backgroundColor: '#FFFFFF' }}
                >
                  <option value="">None</option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>{r.originalFilename}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: '#334155', marginBottom: '0.3rem' }}>
                Job Description (Optional)
              </label>
              <textarea
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste a job description to tailor interview questions..."
                style={{ width: '100%', padding: '0.55rem 0.75rem', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '0.875rem', resize: 'vertical', boxSizing: 'border-box' }}
              />
            </div>

            {/* Interview Mode Selection */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: '#334155', marginBottom: '0.45rem' }}>
                Interview Mode
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.7rem' }}>
                <button
                  type="button"
                  onClick={() => setSelectedMode('FACE_TO_FACE')}
                  style={{
                    textAlign: 'left',
                    padding: '0.85rem',
                    borderRadius: '10px',
                    border: selectedMode === 'FACE_TO_FACE' ? '2px solid #4F46E5' : '1px solid #CBD5E1',
                    background: selectedMode === 'FACE_TO_FACE'
                      ? 'linear-gradient(135deg, #EEF2FF 0%, #F5F3FF 100%)'
                      : '#FFFFFF',
                    cursor: 'pointer',
                    transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
                    boxShadow: selectedMode === 'FACE_TO_FACE' ? '0 4px 12px rgba(79,70,229,0.14)' : 'none',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, fontSize: '0.875rem', color: '#1E1B4B' }}>
                      <Mic size={16} color="#4F46E5" /> Face-to-Face
                    </span>
                    <span title="Practise speaking aloud using Full Voice or Camera + Voice with live speech-to-text.">
                      <Info size={14} color="#6366F1" />
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: '#475569', lineHeight: 1.45 }}>
                    Practise speaking confidently and experience a more natural job interview.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMode('TEXT')}
                  style={{
                    textAlign: 'left',
                    padding: '0.85rem',
                    borderRadius: '10px',
                    border: selectedMode === 'TEXT' ? '2px solid #2563EB' : '1px solid #CBD5E1',
                    backgroundColor: selectedMode === 'TEXT' ? '#EFF6FF' : '#FFFFFF',
                    cursor: 'pointer',
                    transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
                    boxShadow: selectedMode === 'TEXT' ? '0 4px 12px rgba(37,99,235,0.12)' : 'none',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, fontSize: '0.875rem', color: '#0F172A' }}>
                      <Keyboard size={16} color="#2563EB" /> Text-Based
                    </span>
                    <span title="Standard written mock interview where you type answers at your own pace.">
                      <Info size={14} color="#2563EB" />
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: '#475569', lineHeight: 1.45 }}>
                    Practise answering questions in writing, at your own pace.
                  </p>
                </button>
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" icon={selectedMode === 'FACE_TO_FACE' ? Mic : Sparkles} disabled={isBusy}>
              {isBusy
                ? 'Generating Interview Questions...'
                : selectedMode === 'FACE_TO_FACE'
                  ? 'Continue to Face-to-Face Setup'
                  : 'Start Text Mock Interview'}
            </Button>
          </form>
        </Card>

        <Card title="How It Works" subtitle="Structured practice with persistent progress">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.8125rem', color: '#475569', lineHeight: 1.55 }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <CheckCircle2 size={16} color="#16A34A" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>Questions are generated one session at a time based on your role, difficulty, and optional resume analysis.</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <CheckCircle2 size={16} color="#16A34A" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>Your answers are saved immediately before AI evaluation, so you can retry failed evaluations without retyping.</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <CheckCircle2 size={16} color="#16A34A" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>Scores are AI-generated practice guidance (0–10 per question, 0–100 overall) — not objective hiring assessments.</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Interview History */}
      <Card title="Interview History" subtitle="Resume in-progress sessions or review past reports">
        {sessions.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No interview history yet"
            description="Start your first AI mock interview above to save questions, answers, feedback, and reports."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {sessions.map((s) => (
              <div
                key={s.id}
                style={{
                  padding: '0.9rem 1rem',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, color: '#0F172A', fontSize: '0.9375rem' }}>{s.targetRole}</span>
                    <Badge variant={STATUS_BADGE[s.status] || 'slate'} size="sm">{s.status}</Badge>
                    {s.interactionMode && s.interactionMode !== 'TEXT' && (
                      <Badge variant="blue" size="sm">
                        {s.interactionMode === 'CAMERA_VOICE' ? 'Camera + Voice' : 'Full Voice'}
                      </Badge>
                    )}
                    {s.overallScore !== null && s.overallScore !== undefined && (
                      <Badge variant="green" size="sm">{s.overallScore} / 100</Badge>
                    )}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.25rem' }}>
                    {s.interviewType} • {s.difficulty} • {s.evaluatedQuestions}/{s.totalQuestions} evaluated •{' '}
                    {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {s.status === 'IN_PROGRESS' ? (
                    <Button variant="primary" size="sm" icon={Play} onClick={() => handleOpenSession(s.id)} disabled={isBusy}>
                      Resume
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" icon={FileText} onClick={() => handleOpenSession(s.id)} disabled={isBusy}>
                      View Report
                    </Button>
                  )}
                  <Button variant="outline" size="sm" icon={Trash2} onClick={() => handleDeleteSession(s.id)} disabled={isBusy}>
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
