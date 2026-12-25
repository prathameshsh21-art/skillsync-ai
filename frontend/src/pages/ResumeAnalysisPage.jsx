import React, { useState, useEffect, useRef } from 'react';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { Textarea } from '../components/ui/Input';
import { resumeService } from '../services/resumeService';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import {
  Upload,
  FileText,
  Download,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  Briefcase,
  Layers,
  Lightbulb,
  AlertTriangle,
  Loader2,
  Info,
} from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatSectionTitle(key) {
  const map = {
    structureAndReadability: 'Structure & Readability',
    technicalSkills: 'Technical Skills',
    projectsAndExperience: 'Projects & Practical Experience',
    educationAndCertifications: 'Education & Certifications',
    keywordsAndClarity: 'Keywords & Bullet Clarity',
  };
  return map[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
}

function getScoreColor(score) {
  if (score >= 75) return '#16A34A';
  if (score >= 50) return '#D97706';
  return '#DC2626';
}

export default function ResumeAnalysisPage() {
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState(null);
  const [analyses, setAnalyses] = useState([]);
  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [jobDescription, setJobDescription] = useState('');

  const [isLoadingResumes, setIsLoadingResumes] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingAnalyses, setIsLoadingAnalyses] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    loadResumes();
  }, [user?.email]);

  const loadResumes = async (preferredId = null) => {
    try {
      setIsLoadingResumes(true);
      setError(null);
      const list = await resumeService.getResumes();
      setResumes(list || []);

      if (list && list.length > 0) {
        const targetId = preferredId && list.some((r) => r.id === preferredId)
          ? preferredId
          : list[0].id;
        setSelectedResumeId(targetId);
        await loadAnalyses(targetId);
      } else {
        setSelectedResumeId(null);
        setAnalyses([]);
        setActiveAnalysis(null);
      }
    } catch (err) {
      console.error('Failed to load resumes:', err);
      setError(err.response?.data?.message || 'Failed to load your uploaded resumes.');
    } finally {
      setIsLoadingResumes(false);
    }
  };

  const loadAnalyses = async (resumeId) => {
    if (!resumeId) return;
    try {
      setIsLoadingAnalyses(true);
      const history = await resumeService.getAnalyses(resumeId);
      setAnalyses(history || []);
      setActiveAnalysis(history && history.length > 0 ? history[0] : null);
    } catch (err) {
      console.error('Failed to load resume analyses:', err);
      setError(err.response?.data?.message || 'Could not load previous analyses for this resume.');
    } finally {
      setIsLoadingAnalyses(false);
    }
  };

  const handleSelectResume = async (resumeId) => {
    setSelectedResumeId(resumeId);
    setError(null);
    await loadAnalyses(resumeId);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsUploading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const uploaded = await resumeService.uploadResume(file);
      authService.setScopedItem('skillsync_resume_uploaded', 'true', user?.email);
      setSuccessMsg(`"${uploaded.originalFilename}" uploaded and parsed (${uploaded.extractedCharacterCount} characters extracted).`);
      await loadResumes(uploaded.id);
    } catch (err) {
      console.error('Resume upload failed:', err);
      setError(err.response?.data?.message || 'Failed to upload or parse resume. Please ensure it is a valid text-based PDF or DOCX under 5 MB.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedResumeId || isAnalyzing) return;

    setIsAnalyzing(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const result = await resumeService.analyzeResume(selectedResumeId, jobDescription);
      setActiveAnalysis(result);
      setAnalyses((prev) => [result, ...prev.filter((a) => a.id !== result.id)]);
      setResumes((prev) =>
        prev.map((r) =>
          r.id === selectedResumeId ? { ...r, analysisCount: (r.analysisCount || 0) + 1 } : r
        )
      );
      setSuccessMsg('Resume analysis completed and saved.');
    } catch (err) {
      console.error('Resume analysis failed:', err);
      setError(err.response?.data?.message || 'AI resume analysis could not be completed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownload = async (resume) => {
    try {
      setError(null);
      await resumeService.downloadResume(resume.id, resume.originalFilename);
    } catch (err) {
      console.error('Download failed:', err);
      setError(err.response?.data?.message || 'Failed to download resume.');
    }
  };

  const handleDelete = async (resume) => {
    if (!window.confirm(`Delete "${resume.originalFilename}" and its saved analyses?`)) {
      return;
    }
    try {
      setError(null);
      setSuccessMsg(null);
      await resumeService.deleteResume(resume.id);
      const remaining = resumes.filter((r) => r.id !== resume.id);
      if (remaining.length === 0) {
        authService.removeScopedItem('skillsync_resume_uploaded', user?.email);
      }
      setSuccessMsg(`Deleted "${resume.originalFilename}".`);
      await loadResumes();
    } catch (err) {
      console.error('Delete failed:', err);
      setError(err.response?.data?.message || 'Failed to delete resume.');
    }
  };

  const selectedResume = resumes.find((r) => r.id === selectedResumeId) || null;

  return (
    <div style={{ padding: '2rem', maxWidth: '1120px', margin: '0 auto', width: '100%' }}>
      <PageHeader
        title="Resume Upload & AI Analysis"
        description="Upload a text-based PDF or DOCX resume to extract its content, run an estimated SkillSync AI assessment, and optionally compare it against a target job description."
        badge={<Badge variant="blue" size="sm">Real Document Parsing</Badge>}
        action={
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            <Button
              variant="primary"
              size="md"
              icon={Upload}
              loading={isUploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {isUploading ? 'Uploading & Parsing...' : 'Upload Resume (PDF/DOCX)'}
            </Button>
          </div>
        }
      />

      {error && (
        <div
          style={{
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            borderRadius: '6px',
            padding: '0.85rem 1rem',
            color: '#B91C1C',
            fontSize: '0.8125rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} color="#DC2626" style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
          <button
            onClick={() => setError(null)}
            style={{ background: 'none', border: 'none', color: '#B91C1C', cursor: 'pointer', fontSize: '0.85rem' }}
          >
            ✕
          </button>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            backgroundColor: '#F0FDF4',
            border: '1px solid #BBF7D0',
            borderRadius: '6px',
            padding: '0.85rem 1rem',
            color: '#15803D',
            fontSize: '0.8125rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={16} color="#16A34A" style={{ flexShrink: 0 }} />
            <span>{successMsg}</span>
          </div>
          <button
            onClick={() => setSuccessMsg(null)}
            style={{ background: 'none', border: 'none', color: '#15803D', cursor: 'pointer', fontSize: '0.85rem' }}
          >
            ✕
          </button>
        </div>
      )}

      {isLoadingResumes ? (
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#475569', padding: '1rem 0' }}>
            <Loader2 size={18} className="animate-spin" />
            <span>Loading your resumes...</span>
          </div>
        </Card>
      ) : resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resumes uploaded yet"
          description="Upload a text-based PDF or DOCX resume (max 5 MB). SkillSync AI will extract the text and generate an honest, structured assessment."
          actionLabel={isUploading ? 'Uploading...' : 'Upload PDF or DOCX Resume'}
          onAction={() => fileInputRef.current?.click()}
          actionIcon={Upload}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
          {/* Left Column: Uploaded Resumes + Job Description & Analyze Trigger */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <Card title="Your Uploaded Resumes" subtitle="Select a resume to view analyses or run a new assessment">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {resumes.map((resume) => {
                  const isSelected = resume.id === selectedResumeId;
                  return (
                    <div
                      key={resume.id}
                      onClick={() => handleSelectResume(resume.id)}
                      style={{
                        padding: '0.85rem',
                        borderRadius: '8px',
                        border: `1.5px solid ${isSelected ? '#2563EB' : '#E2E8F0'}`,
                        backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0F172A', wordBreak: 'break-word' }}>
                            {resume.originalFilename}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.2rem' }}>
                            {resume.fileType} • {formatBytes(resume.fileSize)} • {resume.extractedCharacterCount} chars
                          </div>
                          <div style={{ fontSize: '0.7rem', color: '#94A3B8', marginTop: '0.15rem' }}>
                            Uploaded {formatDate(resume.uploadedAt)}
                          </div>
                        </div>
                        <Badge variant={isSelected ? 'blue' : 'neutral'} size="sm">
                          {resume.analysisCount || 0} {resume.analysisCount === 1 ? 'analysis' : 'analyses'}
                        </Badge>
                      </div>

                      <div
                        style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          icon={Download}
                          onClick={() => handleDownload(resume)}
                        >
                          Download
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          icon={Trash2}
                          onClick={() => handleDelete(resume)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {selectedResume && (
              <Card
                title="Run AI Resume Analysis"
                subtitle={`Selected: ${selectedResume.originalFilename}`}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <Textarea
                    label="Optional Target Job Description"
                    placeholder="Paste a job description here to also evaluate skill alignment, missing keywords, and tailoring tips..."
                    helperText="Leave blank for a general SkillSync AI resume assessment."
                    rows={5}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />

                  <Button
                    variant="primary"
                    size="lg"
                    icon={Sparkles}
                    loading={isAnalyzing}
                    onClick={handleAnalyze}
                    style={{ width: '100%' }}
                  >
                    {isAnalyzing
                      ? 'Analyzing Resume with AI...'
                      : jobDescription.trim()
                      ? 'Analyze & Compare with Job Description'
                      : 'Analyze Resume'}
                  </Button>
                </div>
              </Card>
            )}

            {analyses.length > 0 && (
              <Card title="Previous Analyses" subtitle="Saved assessments for this resume">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {analyses.map((item) => {
                    const isCurrent = activeAnalysis?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveAnalysis(item)}
                        style={{
                          textAlign: 'left',
                          padding: '0.65rem 0.8rem',
                          borderRadius: '6px',
                          border: `1px solid ${isCurrent ? '#2563EB' : '#E2E8F0'}`,
                          backgroundColor: isCurrent ? '#EFF6FF' : '#F8FAFC',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A' }}>
                            Score: {item.overallScore}/100 {item.jobDescriptionProvided ? '• JD Match' : ''}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
                            {formatDate(item.analyzedAt)} • {item.aiProvider}
                          </div>
                        </div>
                        <Clock size={14} color={isCurrent ? '#2563EB' : '#94A3B8'} />
                      </button>
                    );
                  })}
                </div>
              </Card>
            )}
          </div>

          {/* Right Column: Analysis Results */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {isLoadingAnalyses ? (
              <Card>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#475569' }}>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Loading saved analyses...</span>
                </div>
              </Card>
            ) : !activeAnalysis ? (
              <EmptyState
                icon={Sparkles}
                title="No analysis generated for this resume yet"
                description="Click 'Analyze Resume' to run an AI-powered assessment of your resume's structure, technical skills, projects, and improvement areas."
                actionLabel={isAnalyzing ? 'Analyzing...' : 'Analyze Selected Resume'}
                onAction={handleAnalyze}
                actionIcon={Sparkles}
              />
            ) : (
              <>
                {/* 1. Overall SkillSync Score */}
                <Card>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Estimated SkillSync Score
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', marginTop: '0.25rem' }}>
                        <span style={{ fontSize: '2.25rem', fontWeight: 800, color: getScoreColor(activeAnalysis.overallScore) }}>
                          {activeAnalysis.overallScore}
                        </span>
                        <span style={{ fontSize: '1rem', color: '#64748B', fontWeight: 600 }}>/ 100</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.35rem' }}>
                      <Badge variant={activeAnalysis.fallbackUsed ? 'amber' : 'blue'} size="sm">
                        Provider: {activeAnalysis.aiProvider}{activeAnalysis.fallbackUsed ? ' (fallback)' : ''}
                      </Badge>
                      <span style={{ fontSize: '0.72rem', color: '#64748B' }}>
                        Model: {activeAnalysis.aiModel} • {formatDate(activeAnalysis.analyzedAt)}
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: '1rem',
                      padding: '0.65rem 0.85rem',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      color: '#475569',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.45rem',
                      lineHeight: 1.45,
                    }}
                  >
                    <Info size={14} color="#64748B" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{activeAnalysis.scoreDisclaimer}</span>
                  </div>
                </Card>

                {/* 2. Resume Strengths & Weaknesses */}
                <Card title="Resume Strengths" subtitle="What currently stands out in your resume">
                  {activeAnalysis.strengths?.length ? (
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.875rem', color: '#1E293B' }}>
                      {activeAnalysis.strengths.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ fontSize: '0.8125rem', color: '#64748B', margin: 0 }}>No specific strengths listed.</p>
                  )}
                </Card>

                {/* 3. Skills Identified */}
                <Card title="Skills Identified" subtitle="Skills and technologies found directly in your resume text">
                  {activeAnalysis.skillsIdentified?.length ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      {activeAnalysis.skillsIdentified.map((skill, i) => (
                        <Badge key={i} variant="green" size="sm">{skill}</Badge>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: '0.8125rem', color: '#64748B', margin: 0 }}>No explicit technical skills detected.</p>
                  )}
                </Card>

                {/* 4. Missing or Underrepresented Skills & Weaknesses */}
                <Card title="Missing or Underrepresented Skills" subtitle="Gaps or areas not clearly evidenced in your resume">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {activeAnalysis.missingSkills?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                        {activeAnalysis.missingSkills.map((skill, i) => (
                          <Badge key={i} variant="amber" size="sm">{skill}</Badge>
                        ))}
                      </div>
                    )}
                    {activeAnalysis.weaknesses?.length > 0 && (
                      <div>
                        <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <AlertTriangle size={14} color="#D97706" />
                          <span>Key Weaknesses</span>
                        </div>
                        <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem', color: '#475569' }}>
                          {activeAnalysis.weaknesses.map((w, i) => (
                            <li key={i}>{w}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </Card>

                {/* 5. Section-wise Feedback */}
                <Card title="Section-Wise Feedback" subtitle="Detailed review across core resume sections">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {activeAnalysis.sectionFeedback &&
                      Object.entries(activeAnalysis.sectionFeedback).map(([sectionKey, feedback]) => (
                        <div
                          key={sectionKey}
                          style={{
                            padding: '0.75rem 0.9rem',
                            backgroundColor: '#F8FAFC',
                            border: '1px solid #E2E8F0',
                            borderRadius: '6px',
                          }}
                        >
                          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Layers size={14} color="#2563EB" />
                            <span>{formatSectionTitle(sectionKey)}</span>
                          </div>
                          <div style={{ fontSize: '0.8125rem', color: '#475569', lineHeight: 1.5 }}>
                            {feedback}
                          </div>
                        </div>
                      ))}
                  </div>
                </Card>

                {/* 6. Improvement Suggestions */}
                <Card title="Improvement Suggestions" subtitle="Actionable edits to strengthen your resume">
                  {activeAnalysis.improvementSuggestions?.length ? (
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem', color: '#1E293B' }}>
                      {activeAnalysis.improvementSuggestions.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ fontSize: '0.8125rem', color: '#64748B', margin: 0 }}>No additional suggestions returned.</p>
                  )}
                </Card>

                {/* 7. Job Description Match (when provided) */}
                {activeAnalysis.jobMatch && (
                  <Card
                    title="Job Description Match"
                    subtitle={activeAnalysis.jobDescriptionSummary ? `Target JD: ${activeAnalysis.jobDescriptionSummary}` : 'Comparison against your provided job description'}
                    action={<Briefcase size={18} color="#2563EB" />}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div>
                        <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.25rem' }}>
                          Experience Alignment
                        </div>
                        <p style={{ fontSize: '0.8125rem', color: '#475569', margin: 0, lineHeight: 1.5 }}>
                          {activeAnalysis.jobMatch.experienceAlignment}
                        </p>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                        <div>
                          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#15803D', marginBottom: '0.35rem' }}>
                            Matching Skills
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                            {(activeAnalysis.jobMatch.matchingSkills || []).map((s, i) => (
                              <Badge key={i} variant="green" size="sm">{s}</Badge>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#B45309', marginBottom: '0.35rem' }}>
                            Missing / Underrepresented for JD
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                            {(activeAnalysis.jobMatch.missingSkills || []).map((s, i) => (
                              <Badge key={i} variant="amber" size="sm">{s}</Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      {activeAnalysis.jobMatch.relevantKeywords?.length > 0 && (
                        <div>
                          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#1D4ED8', marginBottom: '0.35rem' }}>
                            Relevant JD Keywords
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                            {activeAnalysis.jobMatch.relevantKeywords.map((kw, i) => (
                              <Badge key={i} variant="blue" size="sm">{kw}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {activeAnalysis.jobMatch.tailoringRecommendations?.length > 0 && (
                        <div>
                          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Lightbulb size={14} color="#2563EB" />
                            <span>Tailoring Recommendations</span>
                          </div>
                          <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8125rem', color: '#475569' }}>
                            {activeAnalysis.jobMatch.tailoringRecommendations.map((rec, i) => (
                              <li key={i}>{rec}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
