import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Loader2,
  AlertCircle,
  RotateCcw,
  Award,
  LogOut,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { interviewService } from '../services/interviewService';

const CRITERIA_LABELS = {
  technicalCorrectness: 'Technical Correctness',
  relevance: 'Relevance',
  clarityStructure: 'Clarity & Structure',
  problemSolving: 'Problem Solving',
  communication: 'Communication',
};

export default function FaceToFaceInterviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialConfig = location.state?.config || null;
  const querySessionId = searchParams.get('sessionId');

  const [stage, setStage] = useState(querySessionId ? 'LOADING' : 'MODE_SELECT'); // LOADING | MODE_SELECT | ROOM | REPORT
  const [interactionMode, setInteractionMode] = useState('FULL_VOICE'); // FULL_VOICE | CAMERA_VOICE
  const [session, setSession] = useState(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [transcript, setTranscript] = useState('');

  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [evalError, setEvalError] = useState('');
  const [reportError, setReportError] = useState('');

  // Media & Speech states
  const [ttsSupported] = useState(() => typeof window !== 'undefined' && 'speechSynthesis' in window);
  const [sttSupported] = useState(() =>
    typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsMuted, setTtsMuted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [micStatus, setMicStatus] = useState('idle'); // idle | granted | denied | unsupported
  const [camStatus, setCamStatus] = useState('off'); // off | granted | denied | unsupported
  const [speechNotice, setSpeechNotice] = useState('');

  const mediaStreamRef = useRef(null);
  const videoRef = useRef(null);
  const recognitionRef = useRef(null);

  const stopAllMedia = useCallback(() => {
    try {
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    } catch (_) {
      // ignore cleanup error
    }
    setIsListening(false);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCamStatus((prev) => (prev === 'granted' ? 'off' : prev));
  }, []);

  // Ensure all media tracks & speech stop on unmount
  useEffect(() => {
    return () => {
      stopAllMedia();
    };
  }, [stopAllMedia]);

  // Resume session if ?sessionId=... is present (supports page refresh)
  useEffect(() => {
    if (!querySessionId) return;
    let active = true;
    (async () => {
      setStage('LOADING');
      setError('');
      try {
        const detail = await interviewService.getSession(querySessionId);
        if (!active) return;
        setSession(detail);
        const mode = detail.interactionMode === 'CAMERA_VOICE' ? 'CAMERA_VOICE' : 'FULL_VOICE';
        setInteractionMode(mode);
        if (detail.status === 'COMPLETED' || detail.status === 'ABANDONED') {
          setStage('REPORT');
        } else {
          const nextIdx = Math.min(
            Math.max(0, detail.currentQuestionIndex || 0),
            Math.max(0, (detail.questions?.length || 1) - 1)
          );
          setActiveIdx(nextIdx);
          setTranscript(detail.questions?.[nextIdx]?.candidateAnswer || '');
          setStage('ROOM');
        }
      } catch (err) {
        if (!active) return;
        setError(err?.response?.data?.message || 'Unable to load face-to-face interview session.');
        setStage('MODE_SELECT');
      }
    })();
    return () => {
      active = false;
    };
  }, [querySessionId]);

  // Attach active video stream when video element mounts
  useEffect(() => {
    if (videoRef.current && mediaStreamRef.current) {
      videoRef.current.srcObject = mediaStreamRef.current;
    }
  }, [stage, camStatus]);

  const speakQuestion = useCallback((text) => {
    if (!ttsSupported || ttsMuted || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.98;
      utterance.pitch = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch (_) {
      setIsSpeaking(false);
    }
  }, [ttsSupported, ttsMuted]);

  const requestMedia = async (mode) => {
    if (!navigator?.mediaDevices?.getUserMedia) {
      setMicStatus('unsupported');
      if (mode === 'CAMERA_VOICE') setCamStatus('unsupported');
      setSpeechNotice('Your browser does not support microphone/camera capture. You can still type and submit your answers.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: mode === 'CAMERA_VOICE',
      });
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      mediaStreamRef.current = stream;
      setMicStatus('granted');
      if (mode === 'CAMERA_VOICE') {
        setCamStatus('granted');
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } else {
        setCamStatus('off');
      }
      setSpeechNotice('');
    } catch (err) {
      const name = err?.name || '';
      if (mode === 'CAMERA_VOICE') {
        // Attempt audio-only fallback if camera was denied/missing
        try {
          const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
          mediaStreamRef.current = audioOnly;
          setMicStatus('granted');
          setCamStatus('denied');
          setSpeechNotice('Camera permission was denied or unavailable. Microphone is active so you can continue with voice.');
          return;
        } catch (_) {
          setMicStatus('denied');
          setCamStatus('denied');
        }
      } else {
        setMicStatus('denied');
      }
      setSpeechNotice(
        name === 'NotAllowedError'
          ? 'Microphone/camera permission denied. You can edit and submit your answers manually below.'
          : 'Could not access microphone/camera. You can type your answers manually below.'
      );
    }
  };

  const toggleCamera = async () => {
    if (camStatus === 'granted' && mediaStreamRef.current) {
      mediaStreamRef.current.getVideoTracks().forEach((t) => t.stop());
      setCamStatus('off');
      return;
    }
    if (!navigator?.mediaDevices?.getUserMedia) {
      setCamStatus('unsupported');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      const newVideoTrack = stream.getVideoTracks()[0];
      if (mediaStreamRef.current) {
        mediaStreamRef.current.addTrack(newVideoTrack);
      } else {
        mediaStreamRef.current = stream;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStreamRef.current;
      }
      setCamStatus('granted');
    } catch (_) {
      setCamStatus('denied');
      setSpeechNotice('Camera access was denied. You can continue with voice or text.');
    }
  };

  const startListening = () => {
    if (!sttSupported) {
      setSpeechNotice('Speech recognition is not supported in this browser (try Chrome or Edge). Please type your answer below.');
      return;
    }
    if (isListening) return;
    setSpeechNotice('');
    try {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      let finalText = transcript ? `${transcript.trim()} ` : '';
      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalText += `${piece} `;
          } else {
            interim += piece;
          }
        }
        setTranscript(`${finalText}${interim}`.trim());
      };
      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setMicStatus('denied');
          setSpeechNotice('Microphone permission denied. Please type your answer manually.');
        } else if (event.error === 'no-speech') {
          setSpeechNotice('No speech detected. Try speaking closer to the microphone or edit your answer manually.');
        } else {
          setSpeechNotice('Speech recognition interrupted. Review/edit your transcript before submitting.');
        }
      };
      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (_) {
      setIsListening(false);
      setSpeechNotice('Unable to start speech recognition. Please type your answer manually.');
    }
  };

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch (_) {
      // ignore
    }
    setIsListening(false);
  };

  const handleSelectAndStart = async (mode) => {
    setError('');
    setEvalError('');
    setInteractionMode(mode);

    if (!initialConfig) {
      setError('Interview configuration is missing. Please configure your interview first.');
      return;
    }

    setIsBusy(true);
    try {
      await requestMedia(mode);
      const created = await interviewService.createSession({
        ...initialConfig,
        interactionMode: mode,
      });
      setSession(created);
      setActiveIdx(0);
      setTranscript('');
      setSearchParams({ sessionId: String(created.id) }, { replace: true });
      setStage('ROOM');
      const firstQ = created.questions?.[0]?.questionText;
      if (firstQ) {
        setTimeout(() => speakQuestion(firstQ), 250);
      }
    } catch (err) {
      stopAllMedia();
      setError(err?.response?.data?.message || 'Unable to start face-to-face interview session.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleSubmitTranscript = async (isRetry = false) => {
    if (!session) return;
    stopListening();
    const currentQ = session.questions?.[activeIdx];
    if (!currentQ) return;

    const payloadAnswer = isRetry ? (currentQ.candidateAnswer || transcript) : transcript;
    if (!payloadAnswer || !payloadAnswer.trim()) {
      setEvalError('Transcript is empty. Please speak or type your answer before submitting.');
      return;
    }

    setEvalError('');
    setIsBusy(true);
    try {
      const evaluated = await interviewService.submitAnswer(session.id, currentQ.id, payloadAnswer.trim());
      const updatedQuestions = session.questions.map((q) => (q.id === evaluated.id ? evaluated : q));
      setSession({
        ...session,
        questions: updatedQuestions,
        currentQuestionIndex: Math.max(session.currentQuestionIndex || 0, evaluated.questionOrder),
      });
    } catch (err) {
      const updatedQuestions = session.questions.map((q) =>
        q.id === currentQ.id ? { ...q, candidateAnswer: payloadAnswer.trim() } : q
      );
      setSession({ ...session, questions: updatedQuestions });
      setEvalError(
        err?.response?.data?.message ||
        'Your transcript is saved, but AI evaluation failed. Click "Retry Evaluation" to try again.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleNextQuestion = () => {
    if (!session) return;
    const nextIdx = activeIdx + 1;
    if (nextIdx < session.questions.length) {
      setEvalError('');
      setActiveIdx(nextIdx);
      const nextQ = session.questions[nextIdx];
      setTranscript(nextQ?.candidateAnswer || '');
      speakQuestion(nextQ?.questionText);
    }
  };

  const handleComplete = async () => {
    if (!session) return;
    setReportError('');
    setIsBusy(true);
    try {
      const completed = await interviewService.completeSession(session.id);
      stopAllMedia();
      setSession(completed);
      setStage('REPORT');
    } catch (err) {
      setReportError(
        err?.response?.data?.message ||
        'All evaluations are preserved, but final report generation failed. Please retry.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleExitToInterviews = () => {
    stopAllMedia();
    navigate('/interview');
  };

  const handleAbandon = async () => {
    if (!session) return;
    if (!window.confirm('Abandon this face-to-face interview session?')) return;
    setIsBusy(true);
    try {
      await interviewService.abandonSession(session.id);
      stopAllMedia();
      navigate('/interview');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to abandon session.');
    } finally {
      setIsBusy(false);
    }
  };

  if (stage === 'LOADING') {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: '#4F46E5' }}>
        <Loader2 size={28} className="animate-spin" style={{ marginBottom: '0.65rem' }} />
        <p style={{ margin: 0, fontSize: '0.9rem' }}>Preparing your Face-to-Face interview room...</p>
      </div>
    );
  }

  // ===== STEP 1: DEDICATED FACE-TO-FACE MODE SELECTION =====
  if (stage === 'MODE_SELECT') {
    return (
      <div
        style={{
          minHeight: 'calc(100vh - 56px)',
          background: 'linear-gradient(160deg, #F8FAFC 0%, #EEF2FF 55%, #F5F3FF 100%)',
          padding: '2.5rem 2rem',
        }}
      >
        <div style={{ maxWidth: '980px', margin: '0 auto' }}>
          <PageHeader
            title="Face-to-Face Voice Interview"
            description={
              initialConfig
                ? `Choose your environment for ${initialConfig.targetRole} (${initialConfig.interviewType} • ${initialConfig.difficulty} • ${initialConfig.questionCount} questions).`
                : 'Choose how you want to practise speaking with your AI interviewer.'
            }
            badge={<Badge variant="blue" size="sm">Voice Experience</Badge>}
            action={
              <Button variant="outline" size="sm" icon={ArrowLeft} onClick={handleExitToInterviews}>
                Back to Setup
              </Button>
            }
          />

          {error && (
            <div role="alert" style={{ marginBottom: '1.25rem', padding: '0.85rem 1rem', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', color: '#991B1B', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {!initialConfig && (
            <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '8px', color: '#92400E', fontSize: '0.875rem' }}>
              Please configure your target role and interview options on the Interview Prep page before starting a new Face-to-Face session.
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
            {/* Option A: Full Voice */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                border: '1px solid #C7D2FE',
                padding: '1.75rem',
                boxShadow: '0 8px 24px rgba(79,70,229,0.08)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.25rem',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 14px 30px rgba(79,70,229,0.16)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(79,70,229,0.08)';
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #2563EB, #6366F1)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Mic size={24} />
                  </div>
                  <span title="Choose this if you want to practise speaking confidently without using a camera.">
                    <Info size={18} color="#6366F1" />
                  </span>
                </div>
                <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.2rem', fontWeight: 700, color: '#0F172A' }}>
                  Full Voice Interview
                </h2>
                <p style={{ margin: '0 0 0.9rem', fontSize: '0.875rem', color: '#475569', lineHeight: 1.55 }}>
                  Have a natural conversation with your AI interviewer. Listen to questions and answer using your voice.
                </p>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.8125rem', color: '#334155', lineHeight: 1.65 }}>
                  <li>AI speaks each question aloud (Text-to-Speech)</li>
                  <li>Answer through your microphone with live transcript</li>
                  <li>Edit &amp; confirm transcript before AI evaluation</li>
                  <li>No camera required</li>
                </ul>
              </div>
              <Button variant="primary" size="lg" icon={Mic} disabled={!initialConfig || isBusy} onClick={() => handleSelectAndStart('FULL_VOICE')}>
                {isBusy && interactionMode === 'FULL_VOICE' ? 'Preparing Voice Room...' : 'Start Full Voice Interview'}
              </Button>
            </div>

            {/* Option B: Camera + Voice */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                border: '1px solid #DDD6FE',
                padding: '1.75rem',
                boxShadow: '0 8px 24px rgba(109,40,217,0.08)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.25rem',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 14px 30px rgba(109,40,217,0.16)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(109,40,217,0.08)';
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Video size={24} />
                  </div>
                  <span title="Choose this if you want to practise speaking while appearing on camera, similar to a video interview.">
                    <Info size={18} color="#7C3AED" />
                  </span>
                </div>
                <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.2rem', fontWeight: 700, color: '#0F172A' }}>
                  Camera + Voice Interview
                </h2>
                <p style={{ margin: '0 0 0.9rem', fontSize: '0.875rem', color: '#475569', lineHeight: 1.55 }}>
                  Experience a video interview environment while speaking with your AI interviewer.
                </p>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.8125rem', color: '#334155', lineHeight: 1.65 }}>
                  <li>Everything in Full Voice Interview</li>
                  <li>Live local webcam preview for self-practice</li>
                  <li>Toggle camera on/off anytime</li>
                  <li>Never recorded or sent to AI</li>
                </ul>
              </div>
              <Button variant="primary" size="lg" icon={Video} disabled={!initialConfig || isBusy} onClick={() => handleSelectAndStart('CAMERA_VOICE')}>
                {isBusy && interactionMode === 'CAMERA_VOICE' ? 'Preparing Video Room...' : 'Start Camera + Voice'}
              </Button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', padding: '0.85rem 1rem', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.8rem', color: '#475569' }}>
            <ShieldCheck size={16} color="#16A34A" style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              <strong>Privacy Note:</strong> Camera previews stay strictly local in your browser and are never recorded or uploaded.
              Facial expressions, eye contact, and body language are <strong>not</strong> evaluated by AI. Only the text transcript you confirm is submitted.
              {!sttSupported && ' (Speech recognition is unavailable in this browser; manual typing fallback is ready.)'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ===== STEP 3: FINAL REPORT VIEW =====
  if (stage === 'REPORT' && session) {
    return (
      <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
        <PageHeader
          title={`Face-to-Face Report — ${session.targetRole}`}
          description={`${session.interviewType} • ${session.difficulty} • Mode: ${session.interactionMode === 'CAMERA_VOICE' ? 'Camera + Voice' : 'Full Voice'}`}
          badge={<Badge variant="green" size="sm">{session.overallScore !== null && session.overallScore !== undefined ? `Score: ${session.overallScore} / 100` : session.status}</Badge>}
          action={<Button variant="outline" size="sm" icon={ArrowLeft} onClick={handleExitToInterviews}>Back to Interviews</Button>}
        />
        <div style={{ padding: '0.75rem 1rem', backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '8px', fontSize: '0.8125rem', color: '#1E3A8A', marginBottom: '1.25rem' }}>
          {session.scoreDisclaimer}
        </div>
        {session.finalReport && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
            <Card title="Strongest Areas">
              <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.85rem', color: '#166534', lineHeight: 1.6 }}>
                {session.finalReport.strongestAreas?.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </Card>
            <Card title="Areas to Improve">
              <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.85rem', color: '#92400E', lineHeight: 1.6 }}>
                {session.finalReport.areasToImprove?.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </Card>
            <Card title="Recommended Next Steps">
              <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.85rem', color: '#1E3A8A', lineHeight: 1.6 }}>
                {session.finalReport.recommendedNextSteps?.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </Card>
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {session.questions?.map((q) => (
            <Card key={q.id} title={`Q${q.questionOrder}: ${q.topic}`} subtitle={q.evaluated ? `Score: ${q.score} / 10` : 'Not evaluated'}>
              <p style={{ margin: '0 0 0.45rem', fontWeight: 500, color: '#0F172A' }}>{q.questionText}</p>
              {q.candidateAnswer && <p style={{ margin: '0 0 0.45rem', fontSize: '0.8125rem', color: '#475569' }}><strong>Your Confirmed Transcript:</strong> {q.candidateAnswer}</p>}
              {q.suggestedAnswer && <p style={{ margin: 0, fontSize: '0.8125rem', color: '#1E3A8A' }}><strong>Suggested Improved Answer:</strong> {q.suggestedAnswer}</p>}
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // ===== STEP 2: ACTIVE FACE-TO-FACE INTERVIEW ROOM =====
  const currentQ = session?.questions?.[activeIdx];
  const evaluatedCount = session?.questions?.filter((q) => q.evaluated).length || 0;
  const allEvaluated = session?.questions?.length > 0 && session.questions.every((q) => q.evaluated);
  const isLast = session ? activeIdx >= session.questions.length - 1 : false;

  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', background: 'linear-gradient(160deg, #F8FAFC 0%, #EEF2FF 55%, #F5F3FF 100%)', padding: '1.75rem 2rem' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <PageHeader
          title={`${session?.targetRole || 'Face-to-Face Interview'}`}
          description={`${interactionMode === 'CAMERA_VOICE' ? 'Camera + Voice' : 'Full Voice'} • Question ${activeIdx + 1} of ${session?.totalQuestions || 0} (${evaluatedCount} evaluated)`}
          badge={<Badge variant={isListening ? 'green' : isSpeaking ? 'blue' : 'slate'} size="sm">{isListening ? 'Listening…' : isSpeaking ? 'AI Speaking…' : 'Ready'}</Badge>}
          action={
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <Button variant="outline" size="sm" icon={ArrowLeft} onClick={handleExitToInterviews}>Exit &amp; Save</Button>
              <Button variant="outline" size="sm" icon={LogOut} onClick={handleAbandon} disabled={isBusy}>Abandon</Button>
            </div>
          }
        />

        {speechNotice && (
          <div style={{ marginBottom: '1rem', padding: '0.75rem 1rem', backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '8px', fontSize: '0.8125rem', color: '#92400E' }}>
            {speechNotice}
          </div>
        )}

        {evalError && (
          <div role="alert" style={{ marginBottom: '1rem', padding: '0.85rem 1rem', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', color: '#991B1B', fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span>{evalError}</span>
            <Button variant="primary" size="sm" icon={RotateCcw} onClick={() => handleSubmitTranscript(true)} disabled={isBusy}>
              Retry Evaluation
            </Button>
          </div>
        )}

        {reportError && (
          <div role="alert" style={{ marginBottom: '1rem', padding: '0.85rem 1rem', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', color: '#991B1B', fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span>{reportError}</span>
            <Button variant="primary" size="sm" icon={RotateCcw} onClick={handleComplete} disabled={isBusy}>
              Retry Final Report
            </Button>
          </div>
        )}

        {/* Stage Grid: AI Interviewer + Optional Local Camera Preview */}
        <div style={{ display: 'grid', gridTemplateColumns: interactionMode === 'CAMERA_VOICE' ? 'repeat(auto-fit, minmax(300px, 1fr))' : '1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
          <div style={{ background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 100%)', borderRadius: '14px', padding: '1.75rem', color: '#FFFFFF', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', minHeight: '220px' }}>
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: isSpeaking ? 'radial-gradient(circle, #818CF8, #4F46E5)' : 'rgba(255,255,255,0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.85rem',
                boxShadow: isSpeaking ? '0 0 0 12px rgba(129,140,248,0.22)' : 'none',
                transition: 'box-shadow 0.25s ease',
              }}
            >
              <Sparkles size={30} color="#FFFFFF" />
            </div>
            <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '0.25rem' }}>SkillSync AI Interviewer</div>
            <div style={{ fontSize: '0.8rem', color: '#C7D2FE', marginBottom: '0.9rem' }}>
              {isSpeaking ? 'Speaking question aloud…' : isListening ? 'Listening to your response…' : 'Ready for your answer'}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Button variant="outline" size="sm" icon={Volume2} onClick={() => speakQuestion(currentQ?.questionText)} disabled={!ttsSupported || ttsMuted}>
                Replay Question
              </Button>
              <Button variant="outline" size="sm" icon={ttsMuted ? VolumeX : Volume2} onClick={() => { window.speechSynthesis?.cancel(); setTtsMuted(!ttsMuted); }}>
                {ttsMuted ? 'Unmute Voice' : 'Mute Voice'}
              </Button>
            </div>
          </div>

          {interactionMode === 'CAMERA_VOICE' && (
            <div style={{ backgroundColor: '#0F172A', borderRadius: '14px', overflow: 'hidden', minHeight: '220px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative' }}>
              {camStatus === 'granted' ? (
                <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '220px', objectFit: 'cover', transform: 'scaleX(-1)' }} />
              ) : (
                <div style={{ height: '220px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', padding: '1rem', textAlign: 'center', fontSize: '0.8125rem' }}>
                  <VideoOff size={28} style={{ marginBottom: '0.5rem' }} />
                  <span>{camStatus === 'denied' ? 'Camera permission denied (local preview off).' : 'Camera is currently turned off.'}</span>
                </div>
              )}
              <div style={{ padding: '0.55rem 0.85rem', backgroundColor: 'rgba(15,23,42,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem', color: '#E2E8F0' }}>
                <span>Local preview only — not recorded</span>
                <Button variant="outline" size="sm" icon={camStatus === 'granted' ? VideoOff : Video} onClick={toggleCamera}>
                  {camStatus === 'granted' ? 'Stop Camera' : 'Start Camera'}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Current Question & Editable Transcript */}
        {currentQ && (
          <Card title={`Question ${currentQ.questionOrder}: ${currentQ.topic}`} subtitle={currentQ.evaluationFocus || 'Speak naturally, then review and edit your transcript before submitting.'} style={{ marginBottom: '1.25rem' }}>
            <p style={{ fontSize: '1.05rem', fontWeight: 500, color: '#0F172A', lineHeight: 1.6, margin: '0 0 1rem' }}>
              {currentQ.questionText}
            </p>

            {!currentQ.evaluated && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <Button
                  variant={isListening ? 'outline' : 'primary'}
                  size="sm"
                  icon={isListening ? MicOff : Mic}
                  onClick={isListening ? stopListening : startListening}
                  disabled={isBusy}
                >
                  {isListening ? 'Stop Listening' : 'Start Voice Answer'}
                </Button>
                <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                  Mic status: <strong>{micStatus}</strong>
                </span>
              </div>
            )}

            <textarea
              rows={5}
              value={currentQ.evaluated ? (currentQ.candidateAnswer || '') : transcript}
              disabled={currentQ.evaluated || isBusy}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Your spoken transcript appears here — you can edit or type your answer before submitting..."
              style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.9rem', lineHeight: 1.5, resize: 'vertical', boxSizing: 'border-box', backgroundColor: currentQ.evaluated ? '#F8FAFC' : '#FFFFFF' }}
            />

            {!currentQ.evaluated && (
              <div style={{ marginTop: '0.85rem', display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <Button variant="primary" size="md" icon={Sparkles} onClick={() => handleSubmitTranscript(false)} disabled={isBusy}>
                  {isBusy ? 'Evaluating Answer...' : 'Confirm & Submit Answer'}
                </Button>
              </div>
            )}
          </Card>
        )}

        {/* Evaluation Feedback */}
        {currentQ?.evaluated && (
          <Card title={`AI Feedback — Score: ${currentQ.score} / 10`} subtitle={currentQ.disclaimer || session.scoreDisclaimer}>
            {currentQ.criteriaScores && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.65rem', marginBottom: '1rem' }}>
                {Object.entries(currentQ.criteriaScores).map(([key, val]) => (
                  <div key={key} style={{ padding: '0.55rem 0.75rem', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{CRITERIA_LABELS[key] || key}</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A' }}>{val} / 10</div>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1rem', fontSize: '0.8125rem' }}>
              <div>
                <strong style={{ color: '#166534' }}>Strengths</strong>
                <ul style={{ margin: '0.3rem 0 0', paddingLeft: '1.15rem', color: '#334155' }}>{currentQ.strengths?.map((s, i) => <li key={i}>{s}</li>)}</ul>
              </div>
              <div>
                <strong style={{ color: '#991B1B' }}>Weaknesses</strong>
                <ul style={{ margin: '0.3rem 0 0', paddingLeft: '1.15rem', color: '#334155' }}>{currentQ.weaknesses?.map((w, i) => <li key={i}>{w}</li>)}</ul>
              </div>
            </div>
            <div style={{ padding: '0.8rem 1rem', backgroundColor: '#EFF6FF', borderRadius: '6px', border: '1px solid #BFDBFE', marginBottom: '1rem', fontSize: '0.8125rem', color: '#1E293B' }}>
              <strong style={{ color: '#1E3A8A' }}>Suggested Improved Answer: </strong>{currentQ.suggestedAnswer}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              {!isLast ? (
                <Button variant="primary" size="md" icon={ArrowRight} onClick={handleNextQuestion}>Next Question</Button>
              ) : allEvaluated ? (
                <Button variant="primary" size="md" icon={Award} onClick={handleComplete} disabled={isBusy}>
                  {isBusy ? 'Generating Report...' : 'Finish & View Report'}
                </Button>
              ) : null}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
