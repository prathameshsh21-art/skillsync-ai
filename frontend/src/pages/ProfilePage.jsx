import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import { User, GraduationCap, Briefcase, Link2, CheckCircle2, AlertCircle, Save, Upload, FileText, Trash2, Sparkles, Download } from 'lucide-react';
import api from '../services/api';
import { authService } from '../services/authService';
import { candidateService } from '../services/candidateService';
import { resumeService } from '../services/resumeService';

function toNullableNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
}

export default function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    college: '',
    degree: '',
    branch: '',
    cgpa: '',
    graduationYear: '',
    currentDomain: '',
    targetDomain: '',
    experienceYears: '0',
    careerGapYears: '0',
    skills: '',
    linkedinUrl: '',
    githubUrl: '',
    resumePath: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [latestResume, setLatestResume] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProfileData();
  }, [user?.email]);

  const loadProfileData = async () => {
    // 1. Try fetching from backend database
    try {
      const [candidates, resumes] = await Promise.all([
        candidateService.getCandidates(),
        resumeService.getResumes().catch(() => []),
      ]);
      const latestUploaded = resumes && resumes.length > 0 ? resumes[0] : null;
      setLatestResume(latestUploaded);

      if (candidates && candidates.length > 0) {
        const latest = candidates[candidates.length - 1];
        setFormData({
          fullName: latest.fullName || '',
          phone: latest.phone || '',
          college: latest.college || '',
          degree: latest.degree || '',
          branch: latest.branch || '',
          cgpa: latest.cgpa ?? '',
          graduationYear: latest.graduationYear ?? '',
          currentDomain: latest.currentDomain || '',
          targetDomain: latest.targetDomain || '',
          experienceYears: latest.experienceYears ?? '0',
          careerGapYears: latest.careerGapYears ?? '0',
          skills: latest.skills || '',
          linkedinUrl: latest.linkedinUrl || '',
          githubUrl: latest.githubUrl || '',
          resumePath: latestUploaded?.originalFilename || latest.resumePath || '',
        });
      } else {
        setFormData({
          fullName: '',
          phone: '',
          college: '',
          degree: '',
          branch: '',
          cgpa: '',
          graduationYear: '',
          currentDomain: '',
          targetDomain: '',
          experienceYears: '0',
          careerGapYears: '0',
          skills: '',
          linkedinUrl: '',
          githubUrl: '',
          resumePath: latestUploaded?.originalFilename || '',
        });
      }
      return;
    } catch (err) {
      console.error('Failed to load candidate profile from backend:', err);
      setError('Could not load your saved profile from the server. Showing cached data if available.');
    }

    // 2. Fallback to user-scoped localStorage only when backend request fails
    try {
      const stored = authService.getScopedItem('skillsync_candidate_profile', user?.email);
      if (stored) {
        const parsed = JSON.parse(stored);
        setFormData((prev) => ({
          ...prev,
          ...parsed,
          resumePath: parsed.resumePath || '',
        }));
      }
    } catch (e) {
      console.error('Error loading stored profile:', e);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsUploadingResume(true);
    setError(null);
    setSaveSuccess(false);

    try {
      const uploaded = await resumeService.uploadResume(file);
      setLatestResume(uploaded);
      handleChange('resumePath', uploaded.originalFilename);
      authService.setScopedItem('skillsync_resume_uploaded', 'true', user?.email);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error('Resume upload error:', err);
      setError(err.response?.data?.message || 'Failed to upload resume. Please upload a valid text-based PDF or DOCX (max 5 MB).');
    } finally {
      setIsUploadingResume(false);
    }
  };

  const handleRemoveResume = async () => {
    setError(null);
    try {
      if (latestResume?.id) {
        await resumeService.deleteResume(latestResume.id);
        const remaining = await resumeService.getResumes().catch(() => []);
        const nextResume = remaining && remaining.length > 0 ? remaining[0] : null;
        setLatestResume(nextResume);
        handleChange('resumePath', nextResume?.originalFilename || '');
        if (!nextResume) {
          authService.removeScopedItem('skillsync_resume_uploaded', user?.email);
        }
      } else {
        handleChange('resumePath', '');
        authService.removeScopedItem('skillsync_resume_uploaded', user?.email);
      }
    } catch (err) {
      console.error('Remove resume error:', err);
      setError(err.response?.data?.message || 'Failed to delete resume from server.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSaveSuccess(false);

    const payload = {
      fullName: formData.fullName,
      phone: formData.phone,
      college: formData.college,
      degree: formData.degree,
      branch: formData.branch,
      cgpa: toNullableNumber(formData.cgpa),
      graduationYear: toNullableNumber(formData.graduationYear),
      currentDomain: formData.currentDomain,
      targetDomain: formData.targetDomain,
      experienceYears: toNullableNumber(formData.experienceYears),
      careerGapYears: toNullableNumber(formData.careerGapYears),
      skills: formData.skills,
      linkedinUrl: formData.linkedinUrl,
      githubUrl: formData.githubUrl,
      resumePath: formData.resumePath || '',
    };

    try {
      // Save to backend database first; do not report success if this fails
      const saved = await candidateService.saveCandidate(payload);
      const normalizedProfile = {
        ...formData,
        fullName: saved?.fullName ?? formData.fullName,
        phone: saved?.phone ?? formData.phone,
        college: saved?.college ?? formData.college,
        degree: saved?.degree ?? formData.degree,
        branch: saved?.branch ?? formData.branch,
        cgpa: saved?.cgpa ?? formData.cgpa,
        graduationYear: saved?.graduationYear ?? formData.graduationYear,
        currentDomain: saved?.currentDomain ?? formData.currentDomain,
        targetDomain: saved?.targetDomain ?? formData.targetDomain,
        experienceYears: saved?.experienceYears ?? formData.experienceYears,
        careerGapYears: saved?.careerGapYears ?? formData.careerGapYears,
        skills: saved?.skills ?? formData.skills,
        linkedinUrl: saved?.linkedinUrl ?? formData.linkedinUrl,
        githubUrl: saved?.githubUrl ?? formData.githubUrl,
        resumePath: saved?.resumePath || '',
      };

      setFormData(normalizedProfile);
      authService.setScopedItem('skillsync_candidate_profile', JSON.stringify(normalizedProfile), user?.email);
      if (normalizedProfile.fullName && (normalizedProfile.college || normalizedProfile.degree) && normalizedProfile.targetDomain) {
        authService.setScopedItem('skillsync_profile_completed', 'true', user?.email);
      } else {
        authService.removeScopedItem('skillsync_profile_completed', user?.email);
      }
      if (normalizedProfile.resumePath) {
        authService.setScopedItem('skillsync_resume_uploaded', 'true', user?.email);
      } else {
        authService.removeScopedItem('skillsync_resume_uploaded', user?.email);
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error('Save profile error:', err);
      const msg = err.response?.data?.message || 'Failed to save profile to the server. Please check your connection and try again.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      <PageHeader
        title="Profile & Resume Information"
        description="Your profile and resume context are automatically utilized by the SkillSync AI Assistant to provide personalized guidance."
        badge={<Badge variant="blue" size="sm">Career Context</Badge>}
        action={
          <Button
            variant="primary"
            size="md"
            icon={Save}
            loading={isLoading}
            onClick={handleSave}
          >
            Save Changes
          </Button>
        }
      />

      {saveSuccess && (
        <div
          style={{
            backgroundColor: '#F0FDF4',
            border: '1px solid #BBF7D0',
            borderRadius: '6px',
            padding: '0.75rem 1rem',
            color: '#15803D',
            fontSize: '0.8125rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1.5rem',
          }}
        >
          <CheckCircle2 size={16} color="#16A34A" />
          <span>Profile changes saved successfully. SkillSync AI has updated your career context.</span>
        </div>
      )}

      {error && (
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
          }}
        >
          <AlertCircle size={16} color="#DC2626" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Section 1: Resume Upload */}
        <Card title="Resume Document" subtitle="Upload your PDF/Word resume for skill extraction and ATS analysis">
          {formData.resumePath ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.9rem 1.1rem',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '6px',
                    backgroundColor: '#EFF6FF',
                    color: '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FileText size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0F172A' }}>
                    {formData.resumePath}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#16A34A', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.1rem' }}>
                    <CheckCircle2 size={12} />
                    <span>
                      {latestResume
                        ? `Uploaded & parsed (${latestResume.extractedCharacterCount} chars extracted)`
                        : 'Associated with candidate profile'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  icon={Sparkles}
                  onClick={() => navigate('/resumes')}
                >
                  AI Resume Analysis
                </Button>
                {latestResume && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    icon={Download}
                    onClick={() => resumeService.downloadResume(latestResume.id, latestResume.originalFilename)}
                  >
                    Download
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={Trash2}
                  onClick={handleRemoveResume}
                >
                  Remove
                </Button>
              </div>
            </div>
          ) : (
            <div
              style={{
                border: '2px dashed #CBD5E1',
                borderRadius: '8px',
                padding: '2rem 1.5rem',
                textAlign: 'center',
                backgroundColor: '#FAFAFA',
                cursor: isUploadingResume ? 'wait' : 'pointer',
              }}
              onClick={() => !isUploadingResume && document.getElementById('resume-file-input')?.click()}
            >
              <input
                type="file"
                id="resume-file-input"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: '#EFF6FF',
                  color: '#2563EB',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '0.75rem',
                }}
              >
                <Upload size={20} />
              </div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0F172A' }}>
                {isUploadingResume ? 'Uploading & parsing your resume...' : 'Click to upload your resume'}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.25rem' }}>
                Supports text-based PDF or DOCX (max 5 MB)
              </div>
            </div>
          )}
        </Card>

        {/* Section 2: Personal Information */}
        <Card title="Personal Information" subtitle="Your primary contact details">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.1rem' }}>
            <Input
              label="Full Name"
              placeholder="e.g. Alex Carter"
              value={formData.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
            />
            <Input
              label="Email Address"
              disabled
              value={user?.email || ''}
              helperText="Managed by account login"
            />
            <Input
              label="Phone Number"
              placeholder="+91 9876543210"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
            />
          </div>
        </Card>

        {/* Section 3: Education */}
        <Card title="Education" subtitle="Your academic background and degree details">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.1rem' }}>
            <Input
              label="College / University"
              placeholder="e.g. National Institute of Technology"
              value={formData.college}
              onChange={(e) => handleChange('college', e.target.value)}
            />
            <Input
              label="Degree"
              placeholder="e.g. B.Tech / B.E. / BCA / MCA"
              value={formData.degree}
              onChange={(e) => handleChange('degree', e.target.value)}
            />
            <Input
              label="Branch / Specialization"
              placeholder="e.g. Computer Science and Engineering"
              value={formData.branch}
              onChange={(e) => handleChange('branch', e.target.value)}
            />
            <Input
              label="CGPA / Percentage"
              placeholder="e.g. 8.4"
              value={formData.cgpa}
              onChange={(e) => handleChange('cgpa', e.target.value)}
            />
            <Input
              label="Graduation Year"
              placeholder="e.g. 2026"
              value={formData.graduationYear}
              onChange={(e) => handleChange('graduationYear', e.target.value)}
            />
          </div>
        </Card>

        {/* Section 4: Career Goals & Technical Skills */}
        <Card title="Career & Technical Skills" subtitle="Target roles and current proficiencies">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.1rem', marginBottom: '1.1rem' }}>
            <Input
              label="Current Focus Domain"
              placeholder="e.g. Java Backend, Web Development"
              value={formData.currentDomain}
              onChange={(e) => handleChange('currentDomain', e.target.value)}
            />
            <Input
              label="Target Career Domain"
              placeholder="e.g. Java Backend Developer, Cloud Engineer"
              value={formData.targetDomain}
              onChange={(e) => handleChange('targetDomain', e.target.value)}
            />
            <Input
              label="Experience (Years)"
              type="number"
              step="0.5"
              value={formData.experienceYears}
              onChange={(e) => handleChange('experienceYears', e.target.value)}
            />
          </div>

          <Textarea
            label="Current Technical Skills"
            placeholder="e.g. Java, Spring Boot, MySQL, REST APIs, Git, Docker"
            helperText="Separate skills with commas. The AI Assistant references this for skill gap guidance."
            rows={3}
            value={formData.skills}
            onChange={(e) => handleChange('skills', e.target.value)}
          />
        </Card>

        {/* Section 5: Professional Links */}
        <Card title="Professional Links" subtitle="Online portfolios and profiles">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.1rem' }}>
            <Input
              label="LinkedIn URL"
              placeholder="https://linkedin.com/in/username"
              value={formData.linkedinUrl}
              onChange={(e) => handleChange('linkedinUrl', e.target.value)}
            />
            <Input
              label="GitHub URL"
              placeholder="https://github.com/username"
              value={formData.githubUrl}
              onChange={(e) => handleChange('githubUrl', e.target.value)}
            />
          </div>
        </Card>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <Button variant="primary" size="md" type="submit" loading={isLoading} icon={Save}>
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
