import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  useTheme,
  Fade,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Chip,
  Alert,
  IconButton,
  Tooltip,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Avatar,
  Paper,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  ArrowLeft,
  Mic,
  MicOff,
  Play,
  Pause,
  Square,
  Upload,
  Brain,
  Target,
  Clock,
  Star,
  CheckCircle,
  XCircle,
  Volume2,
  VolumeX,
  FileText,
  User
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulse = keyframes`
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7);
  }
  70% {
    transform: scale(1.05);
    box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
`;

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: 6,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  animation: `${fadeIn} 0.6s ease-out`,
}));

const RecordingButton = styled(Button)(({ theme, isRecording }: { theme: any; isRecording: boolean }) => ({
  width: 80,
  height: 80,
  borderRadius: '50%',
  background: isRecording 
    ? `linear-gradient(135deg, #ef4444, #dc2626)`
    : `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
  color: 'white',
  border: 'none',
  animation: isRecording ? `${pulse} 1.5s infinite` : 'none',
  '&:hover': {
    background: isRecording 
      ? `linear-gradient(135deg, #dc2626, #b91c1c)`
      : `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
    transform: 'scale(1.05)',
  },
  '&:disabled': {
    background: '#9ca3af',
    color: '#6b7280',
  }
}));

interface VoiceInterviewConfig {
  targetRole: string;
  difficulty: number;
  interviewDuration: number; // in minutes
  resumeFile: File | null;
  jobDescription: string;
}

interface InterviewQuestion {
  id: string;
  question: string;
  category: string;
  difficulty: number;
  expectedKeywords: string[];
}

interface InterviewSession {
  questions: InterviewQuestion[];
  currentQuestionIndex: number;
  responses: Array<{
    questionId: string;
    audioBlob: Blob | null;
    transcript: string;
    timestamp: number;
  }>;
  startTime: number;
  isActive: boolean;
}

const AIVoiceInterview: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isPremiumUser = useSelector((state: any) => state.userInformation?.premiumSubscription?.type === 'Premium Plan');
  
  const [currentStep, setCurrentStep] = useState<'config' | 'interview' | 'results'>('config');
  const [config, setConfig] = useState<VoiceInterviewConfig>({
    targetRole: '',
    difficulty: 5,
    interviewDuration: 30,
    resumeFile: null,
    jobDescription: ''
  });
  
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [interviewResults, setInterviewResults] = useState<any>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const targetRoles = [
    'Software Developer',
    'Data Engineer',
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'DevOps Engineer',
    'Data Scientist',
    'Product Manager',
    'QA Engineer',
    'System Administrator'
  ];

  // Mock interview questions
  const mockQuestions: InterviewQuestion[] = [
    {
      id: '1',
      question: 'Tell me about yourself and your background.',
      category: 'Introduction',
      difficulty: 2,
      expectedKeywords: ['experience', 'skills', 'education', 'career', 'background']
    },
    {
      id: '2',
      question: 'What interests you most about this role?',
      category: 'Motivation',
      difficulty: 3,
      expectedKeywords: ['challenge', 'growth', 'company', 'technology', 'impact']
    },
    {
      id: '3',
      question: 'Describe a challenging project you worked on and how you overcame the difficulties.',
      category: 'Behavioral',
      difficulty: 4,
      expectedKeywords: ['problem', 'solution', 'teamwork', 'learning', 'outcome']
    },
    {
      id: '4',
      question: 'How do you stay updated with the latest technologies in your field?',
      category: 'Technical',
      difficulty: 3,
      expectedKeywords: ['learning', 'courses', 'blogs', 'conferences', 'practice']
    },
    {
      id: '5',
      question: 'Where do you see yourself in 5 years?',
      category: 'Career Goals',
      difficulty: 2,
      expectedKeywords: ['growth', 'leadership', 'skills', 'contribution', 'goals']
    }
  ];

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (session?.isActive && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            endInterview();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [session?.isActive, timeRemaining]);

  const handleConfigChange = (field: keyof VoiceInterviewConfig, value: any) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setConfig(prev => ({ ...prev, resumeFile: file }));
    }
  };

  const startInterview = async () => {
    if (!isPremiumUser) {
      alert('This feature requires a premium subscription. Please upgrade to access AI Voice Interviews.');
      return;
    }

    try {
      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const questions = mockQuestions.filter(q => 
        Math.abs(q.difficulty - config.difficulty) <= 2
      ).slice(0, 5);

      const newSession: InterviewSession = {
        questions,
        currentQuestionIndex: 0,
        responses: [],
        startTime: Date.now(),
        isActive: true
      };

      setSession(newSession);
      setCurrentStep('interview');
      setTimeRemaining(config.interviewDuration * 60);
      setTranscript('');
      setShowResults(false);

      // Clean up stream
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      alert('Microphone access is required for voice interviews. Please allow microphone access and try again.');
      console.error('Error accessing microphone:', error);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: 'audio/wav' });
        setAudioChunks([audioBlob]);
        
        // Simulate transcription
        setTimeout(() => {
          setTranscript('This is a mock transcription of your response. In a real implementation, this would be processed by a speech-to-text service.');
          setIsProcessing(false);
        }, 2000);
      };

      mediaRecorderRef.current = recorder;
      setMediaRecorder(recorder);
      recorder.start();
      setIsRecording(true);
      setAudioChunks([]);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Error starting recording. Please check your microphone permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsProcessing(true);
      
      // Stop all tracks
      if (mediaRecorderRef.current.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      }
    }
  };

  const playRecording = () => {
    if (audioChunks.length > 0) {
      const audioBlob = audioChunks[0];
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      
      audio.onended = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl);
      };
      
      setCurrentAudio(audio);
      audio.play();
      setIsPlaying(true);
    }
  };

  const pauseRecording = () => {
    if (currentAudio) {
      currentAudio.pause();
      setIsPlaying(false);
    }
  };

  const nextQuestion = () => {
    if (session && session.currentQuestionIndex < session.questions.length - 1) {
      // Save current response
      const currentResponse = {
        questionId: session.questions[session.currentQuestionIndex].id,
        audioBlob: audioChunks[0] || null,
        transcript,
        timestamp: Date.now()
      };

      setSession(prev => prev ? {
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
        responses: [...prev.responses, currentResponse]
      } : null);

      // Reset for next question
      setTranscript('');
      setAudioChunks([]);
      setIsProcessing(false);
    } else {
      endInterview();
    }
  };

  const endInterview = () => {
    if (session) {
      // Save final response
      const finalResponse = {
        questionId: session.questions[session.currentQuestionIndex].id,
        audioBlob: audioChunks[0] || null,
        transcript,
        timestamp: Date.now()
      };

      const finalSession = {
        ...session,
        isActive: false,
        responses: [...session.responses, finalResponse]
      };

      setSession(finalSession);
      
      // Simulate AI analysis
      setTimeout(() => {
        const mockResults = {
          overallScore: Math.floor(Math.random() * 40) + 60, // 60-100
          strengths: [
            'Clear communication',
            'Good technical knowledge',
            'Structured thinking'
          ],
          areasForImprovement: [
            'Provide more specific examples',
            'Elaborate on technical details',
            'Show more enthusiasm'
          ],
          detailedFeedback: [
            {
              question: 'Tell me about yourself',
              score: 85,
              feedback: 'Good overview of background, could include more specific achievements.'
            },
            {
              question: 'What interests you about this role?',
              score: 78,
              feedback: 'Shows genuine interest, but could be more specific about company values.'
            }
          ],
          recommendations: [
            'Practice with more behavioral questions',
            'Prepare specific examples using STAR method',
            'Research the company more thoroughly'
          ]
        };
        
        setInterviewResults(mockResults);
        setShowResults(true);
        setCurrentStep('results');
      }, 3000);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 2) return '#10b981';
    if (difficulty <= 4) return '#f59e0b';
    return '#ef4444';
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  if (!isPremiumUser) {
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
        p: { xs: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '800px', mx: 'auto', textAlign: 'center' }}>
          <Button
            startIcon={<ArrowLeft size={20} />}
            onClick={() => navigate('/interview-prep')}
            sx={{ mb: 3, alignSelf: 'flex-start' }}
          >
            Back to Interview Prep
          </Button>
          
          <Box sx={{ mt: 8 }}>
            <Star size={80} color={theme.palette.primary.main} style={{ margin: '0 auto 24px' }} />
            <Typography variant="h3" sx={{ fontWeight: 700, color: theme.palette.primary.main, mb: 2 }}>
              Premium Feature
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
              AI Voice Interviews are available for premium users only
            </Typography>
            <Button
              variant="contained"
              size="large"
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                py: 2,
                px: 4,
                fontSize: '1.1rem',
                fontWeight: 600
              }}
            >
              Upgrade to Premium
            </Button>
          </Box>
        </Box>
      </Box>
    );
  }

  if (currentStep === 'config') {
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
        p: { xs: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '800px', mx: 'auto' }}>
          {/* Header */}
          <Box sx={{ mb: 4, textAlign: 'center' }}>
            <Button
              startIcon={<ArrowLeft size={20} />}
              onClick={() => navigate('/interview-prep')}
              sx={{ mb: 3, alignSelf: 'flex-start' }}
            >
              Back to Interview Prep
            </Button>
            
            <Typography
              variant="h3"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                color: theme.palette.primary.main,
                mb: 2
              }}
            >
              AI Voice Interview Setup
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Configure your AI-powered mock interview session
            </Typography>
          </Box>

          <StyledCard sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              
              {/* Target Role */}
              <FormControl fullWidth>
                <InputLabel>Target Role</InputLabel>
                <Select
                  value={config.targetRole}
                  onChange={(e) => handleConfigChange('targetRole', e.target.value)}
                  label="Target Role"
                >
                  {targetRoles.map(role => (
                    <MenuItem key={role} value={role}>{role}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Difficulty Level */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Interview Difficulty: {config.difficulty}/10
                </Typography>
                <Slider
                  value={config.difficulty}
                  onChange={(_, value) => handleConfigChange('difficulty', value)}
                  min={1}
                  max={10}
                  step={1}
                  marks={[
                    { value: 1, label: 'Easy' },
                    { value: 5, label: 'Medium' },
                    { value: 10, label: 'Hard' }
                  ]}
                  sx={{ color: theme.palette.primary.main }}
                />
              </Box>

              {/* Interview Duration */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Interview Duration: {config.interviewDuration} minutes
                </Typography>
                <Slider
                  value={config.interviewDuration}
                  onChange={(_, value) => handleConfigChange('interviewDuration', value)}
                  min={15}
                  max={60}
                  step={15}
                  marks={[
                    { value: 15, label: '15 min' },
                    { value: 30, label: '30 min' },
                    { value: 45, label: '45 min' },
                    { value: 60, label: '60 min' }
                  ]}
                  sx={{ color: theme.palette.secondary.main }}
                />
              </Box>

              {/* Resume Upload */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Upload Resume (Optional)
                </Typography>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<Upload size={20} />}
                  sx={{ mb: 2 }}
                >
                  {config.resumeFile ? config.resumeFile.name : 'Choose Resume File'}
                  <input
                    type="file"
                    hidden
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                  />
                </Button>
                <Typography variant="body2" color="text.secondary">
                  Upload your resume to get more personalized questions
                </Typography>
              </Box>

              {/* Job Description */}
              <TextField
                label="Job Description (Optional)"
                multiline
                rows={4}
                value={config.jobDescription}
                onChange={(e) => handleConfigChange('jobDescription', e.target.value)}
                placeholder="Paste the job description here for more targeted questions..."
                fullWidth
              />

              {/* Start Button */}
              <Button
                variant="contained"
                size="large"
                onClick={startInterview}
                disabled={!config.targetRole}
                sx={{
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  py: 2,
                  fontSize: '1.1rem',
                  fontWeight: 600
                }}
              >
                Start AI Voice Interview
              </Button>
            </Box>
          </StyledCard>
        </Box>
      </Box>
    );
  }

  if (currentStep === 'interview' && session) {
    const currentQuestion = session.questions[session.currentQuestionIndex];
    const progress = ((session.currentQuestionIndex + 1) / session.questions.length) * 100;

    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
        p: { xs: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '1000px', mx: 'auto' }}>
          
          {/* Header */}
          <Box sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.primary.main }}>
                AI Voice Interview
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Chip
                  label={`Question ${session.currentQuestionIndex + 1}/${session.questions.length}`}
                  sx={{ background: theme.palette.primary.main, color: 'white' }}
                />
                <Chip
                  label={formatTime(timeRemaining)}
                  sx={{ 
                    background: timeRemaining < 300 ? '#ef4444' : theme.palette.secondary.main, 
                    color: 'white' 
                  }}
                />
              </Box>
            </Box>
            
            <LinearProgress
              variant="determinate"
              value={progress}
              sx={{
                height: 8,
                borderRadius: 4,
                backgroundColor: '#e2e8f0',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                  background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`
                }
              }}
            />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 4 }}>
            
            {/* Question Panel */}
            <StyledCard sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Avatar sx={{ background: theme.palette.primary.main }}>
                  <Brain size={24} color="white" />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    AI Interviewer
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Question {session.currentQuestionIndex + 1}
                  </Typography>
                </Box>
              </Box>
              
              <Box sx={{ mb: 3 }}>
                <Chip
                  label={currentQuestion.category}
                  size="small"
                  sx={{ background: theme.palette.secondary.main, color: 'white', mb: 2 }}
                />
                <Chip
                  label={`Difficulty: ${currentQuestion.difficulty}/10`}
                  size="small"
                  sx={{ 
                    background: getDifficultyColor(currentQuestion.difficulty), 
                    color: 'white',
                    ml: 1
                  }}
                />
              </Box>
              
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, lineHeight: 1.6 }}>
                {currentQuestion.question}
              </Typography>

              <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">
                  <strong>Tips:</strong> Speak clearly and take your time. The AI will analyze your response for clarity, relevance, and technical accuracy.
                </Typography>
              </Alert>
            </StyledCard>

            {/* Recording Panel */}
            <StyledCard sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Avatar sx={{ background: theme.palette.secondary.main }}>
                  <User size={24} color="white" />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Your Response
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Record your answer
                  </Typography>
                </Box>
              </Box>

              {/* Recording Controls */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, mb: 4 }}>
                <RecordingButton
                  theme={theme}
                  isRecording={isRecording}
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isProcessing}
                >
                  {isRecording ? <MicOff size={32} /> : <Mic size={32} />}
                </RecordingButton>

                <Typography variant="body1" sx={{ textAlign: 'center', fontWeight: 600 }}>
                  {isRecording ? 'Recording... Click to stop' : 
                   isProcessing ? 'Processing your response...' :
                   'Click to start recording'}
                </Typography>

                {/* Playback Controls */}
                {audioChunks.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button
                      variant="outlined"
                      startIcon={isPlaying ? <Pause size={20} /> : <Play size={20} />}
                      onClick={isPlaying ? pauseRecording : playRecording}
                    >
                      {isPlaying ? 'Pause' : 'Play'}
                    </Button>
                  </Box>
                )}
              </Box>

              {/* Transcript */}
              {transcript && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Transcript:
                  </Typography>
                  <Paper sx={{ p: 2, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <Typography variant="body2">
                      {transcript}
                    </Typography>
                  </Paper>
                </Box>
              )}

              {/* Navigation */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/interview-prep')}
                >
                  End Interview
                </Button>
                
                <Button
                  variant="contained"
                  onClick={nextQuestion}
                  disabled={!transcript && audioChunks.length === 0}
                  sx={{
                    background: theme.palette.secondary.main,
                    '&:hover': { background: theme.palette.secondary.dark }
                  }}
                >
                  {session.currentQuestionIndex === session.questions.length - 1 ? 'Finish Interview' : 'Next Question'}
                </Button>
              </Box>
            </StyledCard>
          </Box>
        </Box>
      </Box>
    );
  }

  if (currentStep === 'results' && interviewResults) {
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
        p: { xs: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '1000px', mx: 'auto' }}>
          
          {/* Results Header */}
          <Box sx={{ mb: 4, textAlign: 'center' }}>
            <Typography
              variant="h3"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                color: getScoreColor(interviewResults.overallScore),
                mb: 2
              }}
            >
              Interview Complete!
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Here's your AI-powered interview analysis
            </Typography>
          </Box>

          {/* Overall Score */}
          <StyledCard sx={{ p: 4, mb: 4, textAlign: 'center' }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
              <Box sx={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${getScoreColor(interviewResults.overallScore)}, ${getScoreColor(interviewResults.overallScore)}dd)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <Typography variant="h2" sx={{ fontWeight: 700 }}>
                  {interviewResults.overallScore}%
                </Typography>
              </Box>
            </Box>
            
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 2 }}>
              Overall Performance Score
            </Typography>
            
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
              <Button
                variant="contained"
                onClick={() => navigate('/interview-prep')}
                sx={{
                  background: theme.palette.primary.main,
                  '&:hover': { background: theme.palette.primary.dark }
                }}
              >
                Back to Interview Prep
              </Button>
            </Box>
          </StyledCard>

          {/* Detailed Results */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4 }}>
            
            {/* Strengths */}
            <StyledCard sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, color: '#10b981' }}>
                Strengths
              </Typography>
              {interviewResults.strengths.map((strength: string, index: number) => (
                <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <CheckCircle size={20} color="#10b981" />
                  <Typography variant="body1">{strength}</Typography>
                </Box>
              ))}
            </StyledCard>

            {/* Areas for Improvement */}
            <StyledCard sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, color: '#f59e0b' }}>
                Areas for Improvement
              </Typography>
              {interviewResults.areasForImprovement.map((area: string, index: number) => (
                <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <XCircle size={20} color="#f59e0b" />
                  <Typography variant="body1">{area}</Typography>
                </Box>
              ))}
            </StyledCard>
          </Box>

          {/* Detailed Feedback */}
          <StyledCard sx={{ p: 4, mt: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              Question-by-Question Feedback
            </Typography>
            
            {interviewResults.detailedFeedback.map((feedback: any, index: number) => (
              <Box key={index} sx={{ mb: 3, p: 3, background: '#f8fafc', borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  {feedback.question}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography variant="body2">Score:</Typography>
                  <Chip
                    label={`${feedback.score}%`}
                    size="small"
                    sx={{ 
                      background: getScoreColor(feedback.score), 
                      color: 'white' 
                    }}
                  />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {feedback.feedback}
                </Typography>
              </Box>
            ))}
          </StyledCard>

          {/* Recommendations */}
          <StyledCard sx={{ p: 4, mt: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              Recommendations for Next Time
            </Typography>
            
            {interviewResults.recommendations.map((recommendation: string, index: number) => (
              <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.primary.main, minWidth: '20px' }}>
                  {index + 1}.
                </Typography>
                <Typography variant="body1">{recommendation}</Typography>
              </Box>
            ))}
          </StyledCard>
        </Box>
      </Box>
    );
  }

  return null;
};

export default AIVoiceInterview;
