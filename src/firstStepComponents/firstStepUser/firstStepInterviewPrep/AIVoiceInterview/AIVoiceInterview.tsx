import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  useTheme,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  IconButton,
  Tooltip,
  TextField,
  Avatar,
  Paper,
  CircularProgress,
  Snackbar,
  useMediaQuery,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  ArrowLeft,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Upload,
  Brain,
  User,
  Star,
  CheckCircle,
  Settings,
  AlertCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  getInitialQuestion,
  getFollowUpQuestion,
  extractTextFromPDF,
  isN8nConfigured,
  SpeechToTextService,
  TextToSpeechService,
} from '../../../../firstStepServices/firstStepAIInterviewService';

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

const StyledCard = styled(Card)(() => ({
  borderRadius: 6,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  animation: `${fadeIn} 0.6s ease-out`,
}));

// Use transient prop ($isRecording) to avoid passing to DOM
const RecordingButton = styled(Button, {
  shouldForwardProp: (prop) => prop !== 'isRecording',
})<{ isRecording?: boolean }>(({ theme, isRecording }) => ({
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
  resumeFile: File | null;
  resumeText: string;
  jobDescription: string;
}

interface InterviewState {
  currentQuestion: string;
  conversationHistory: string;
  questionCount: number;
  responses: Array<{
    question: string;
    answer: string;
    timestamp: number;
  }>;
  startTime: number;
  isActive: boolean;
}

const AIVoiceInterview: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  // Elite users do NOT have access to AI Interview
  const isPremiumUser = useSelector((state: any) => ['Premium Plan', 'Premium'].includes(state.userInformation?.premiumSubscription?.type));
  
  const [currentStep, setCurrentStep] = useState<'config' | 'interview' | 'complete'>('config');
  const [config, setConfig] = useState<VoiceInterviewConfig>({
    targetRole: '',
    resumeFile: null,
    resumeText: '',
    jobDescription: ''
  });
  
  const [interview, setInterview] = useState<InterviewState | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const speechToTextRef = useRef<SpeechToTextService | null>(null);
  const textToSpeechRef = useRef<TextToSpeechService | null>(null);
  const interimTranscriptRef = useRef<string>(''); // Track interim transcript for onEnd callback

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
    'System Administrator',
    'ML Engineer',
    'Cloud Architect',
  ];

  // Initialize speech services
  useEffect(() => {
    speechToTextRef.current = new SpeechToTextService();
    textToSpeechRef.current = new TextToSpeechService();

    return () => {
      speechToTextRef.current?.stopListening();
      textToSpeechRef.current?.stop();
    };
  }, []);

  const handleConfigChange = (field: keyof VoiceInterviewConfig, value: any) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setConfig(prev => ({ ...prev, resumeFile: file }));
      setError(null);
      
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      
      // Try to extract text from the file
      try {
        console.log(`📄 Processing ${file.name}...`);
        const text = await extractTextFromPDF(file);
        
        if (text && text.trim().length > 0) {
          setConfig(prev => ({ ...prev, resumeText: text }));
          setSnackbarOpen(true);
          console.log(`✅ Successfully extracted ${text.length} characters from ${fileExtension?.toUpperCase()} file`);
        } else {
          setError(`No text extracted from ${fileExtension?.toUpperCase()} file. Please verify the file contains text or paste your resume manually.`);
        }
      } catch (error: any) {
        console.error('❌ Error extracting text:', error);
        setError(`Failed to extract text from ${fileExtension?.toUpperCase()} file. ${error.message}. You can manually paste your resume text in the field below.`);
      }
    }
  };

  const startInterview = async () => {
    if (!isPremiumUser) {
      setError('This feature requires a premium subscription. Please upgrade to access AI Voice Interviews.');
      return;
    }

    if (!isN8nConfigured()) {
      setError('AI Interview service is not configured. Please set up the n8n webhook URL in the service file.');
      return;
    }

    if (!config.targetRole || !config.resumeText || !config.jobDescription) {
      setError('Please fill in all required fields: Target Role, Resume Text, and Job Description.');
      return;
    }

    if (!speechToTextRef.current?.isSupported()) {
      setError('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (!textToSpeechRef.current?.isSupported()) {
      setError('Speech synthesis is not supported in your browser. Please use a modern browser.');
      return;
    }

    setIsLoadingQuestion(true);
    setError(null);

    try {
      // Get the first question from n8n workflow
      const response = await getInitialQuestion({
        jobTitle: config.targetRole,
        jobDescription: config.jobDescription,
        resumeText: config.resumeText,
      });

      // Log token usage if available
      if (response.tokenUsage) {
        console.log('Token usage:', response.tokenUsage);
      }

      const newInterview: InterviewState = {
        currentQuestion: response.question,
        conversationHistory: response.conversationHistory,
        questionCount: 1,
        responses: [],
        startTime: Date.now(),
        isActive: true,
      };

      setInterview(newInterview);
      setCurrentStep('interview');
      setIsLoadingQuestion(false);

      // Speak the first question
      speakQuestion(response.question);

    } catch (error: any) {
      console.error('Error starting interview:', error);
      setError(error.message || 'Failed to start interview. Please check your n8n webhook configuration.');
      setIsLoadingQuestion(false);
    }
  };

  const speakQuestion = (question: string) => {
    if (!textToSpeechRef.current) return;

    setIsSpeaking(true);
    textToSpeechRef.current.speak(question, {
      rate: 0.95,
      pitch: 1.0,
      volume: 1.0,
      onEnd: () => {
        setIsSpeaking(false);
      },
      onError: (error: any) => {
        // 'interrupted' is normal behavior, not an actual error
        if (error.error !== 'interrupted') {
          console.error('TTS error:', error.error);
        }
        setIsSpeaking(false);
      }
    });
  };

  const startListening = () => {
    if (!speechToTextRef.current || !interview) return;

    // Stop any ongoing speech
    if (isSpeaking) {
      textToSpeechRef.current?.stop();
      setIsSpeaking(false);
    }

    setCurrentTranscript('');
    interimTranscriptRef.current = '';
    setIsListening(true);

    speechToTextRef.current.startListening(
      (transcript, isFinal) => {
        if (isFinal) {
          console.log('✅ Final transcript received:', transcript);
          setFinalTranscript(prev => (prev + ' ' + transcript).trim());
          setCurrentTranscript('');
          interimTranscriptRef.current = '';
        } else {
          console.log('📝 Interim transcript:', transcript);
          setCurrentTranscript(transcript);
          interimTranscriptRef.current = transcript;
        }
      },
      (error) => {
        console.error('Speech recognition error:', error);
        setError('Speech recognition error. Please try again.');
        setIsListening(false);
        interimTranscriptRef.current = '';
      },
      () => {
        // onEnd callback - capture any remaining interim transcript as final
        console.log('🛑 Speech recognition ended');
        const remainingText = interimTranscriptRef.current;
        if (remainingText) {
          console.log('💾 Capturing final interim transcript:', remainingText);
          setFinalTranscript(prev => (prev + ' ' + remainingText).trim());
          setCurrentTranscript('');
          interimTranscriptRef.current = '';
        }
        setIsListening(false);
      }
    );
  };

  const stopListening = () => {
    if (!speechToTextRef.current) return;
    
    console.log('Stopping speech recognition...');
    speechToTextRef.current.stopListening();
    // Don't set isListening here - let the onEnd callback handle it
  };

  const submitAnswer = async () => {
    if (!interview) return;

    const fullAnswer = (finalTranscript + ' ' + currentTranscript).trim();
    
    if (!fullAnswer) {
      setError('Please record your answer before submitting.');
      return;
    }

    // Save the current Q&A
    const newResponse = {
      question: interview.currentQuestion,
      answer: fullAnswer,
      timestamp: Date.now(),
    };

    setIsLoadingQuestion(true);
    setError(null);

    try {
      // Get next question from n8n
      const response = await getFollowUpQuestion({
        jobTitle: config.targetRole,
        conversationHistory: interview.conversationHistory,
        lastQuestion: interview.currentQuestion,
        answer: fullAnswer,
      });

      // Log token usage if available
      if (response.tokenUsage) {
        console.log('Token usage:', response.tokenUsage);
      }

      setInterview(prev => prev ? {
        ...prev,
        currentQuestion: response.question,
        conversationHistory: response.conversationHistory,
        questionCount: prev.questionCount + 1,
        responses: [...prev.responses, newResponse],
      } : null);

      setFinalTranscript('');
      setCurrentTranscript('');
      setIsLoadingQuestion(false);

      // Speak the next question
      speakQuestion(response.question);

    } catch (error: any) {
      console.error('Error getting next question:', error);
      setError(error.message || 'Failed to get next question.');
      setIsLoadingQuestion(false);
    }
  };

  const endInterview = () => {
    if (interview) {
      const finalResponse = {
        question: interview.currentQuestion,
        answer: (finalTranscript + ' ' + currentTranscript).trim(),
        timestamp: Date.now(),
      };

      setInterview(prev => prev ? {
        ...prev,
        isActive: false,
        responses: [...prev.responses, finalResponse],
      } : null);

      speechToTextRef.current?.stopListening();
      textToSpeechRef.current?.stop();
      setIsListening(false);
      setIsSpeaking(false);
      setCurrentStep('complete');
    }
  };

  const toggleSpeech = () => {
    if (isSpeaking) {
      textToSpeechRef.current?.stop();
      setIsSpeaking(false);
    } else if (interview?.currentQuestion) {
      speakQuestion(interview.currentQuestion);
    }
  };

  const restartInterview = () => {
    setCurrentStep('config');
    setInterview(null);
    setFinalTranscript('');
    setCurrentTranscript('');
    setError(null);
    speechToTextRef.current?.stopListening();
    textToSpeechRef.current?.stop();
    setIsListening(false);
    setIsSpeaking(false);
  };

  // Premium check screen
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
              AI Voice Interviews with real-time AI feedback are available for premium users only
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

  // Configuration Step
  if (currentStep === 'config') {
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
        p: { xs: 2, sm: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '800px', mx: 'auto' }}>
          <Box sx={{ mb: { xs: 3, md: 4 }, textAlign: 'center' }}>
            <Button
              startIcon={<ArrowLeft size={18} />}
              onClick={() => navigate('/interview-prep')}
              sx={{ mb: { xs: 2, md: 3 }, alignSelf: 'flex-start', fontSize: { xs: '0.875rem', sm: '1rem' } }}
            >
              Back to Interview Prep
            </Button>
            
            <Typography
              variant="h3"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                color: theme.palette.primary.main,
                mb: 2,
                fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' }
              }}
            >
              AI Voice Interview Setup
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' } }}>
              Configure your AI-powered mock interview with real-time voice interaction
            </Typography>
          </Box>

          {!isN8nConfigured() && (
            <Alert severity="warning" icon={<Settings size={20} />} sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                Configuration Required
              </Typography>
              <Typography variant="body2">
                Please configure the n8n webhook URL in <code>firstStepAIInterviewService.ts</code> to enable this feature.
                Follow the instructions in the n8n workflow to set up your backend.
              </Typography>
            </Alert>
          )}

          {error && (
            <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 3, md: 4 } }}>
              
              {/* Target Role */}
              <FormControl fullWidth required>
                <InputLabel>Target Role</InputLabel>
                <Select
                  value={config.targetRole}
                  onChange={(e) => handleConfigChange('targetRole', e.target.value)}
                  label="Target Role"
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  {targetRoles.map(role => (
                    <MenuItem key={role} value={role} sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{role}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Resume Upload */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                  Upload Resume <Chip label="Required" size="small" color="primary" sx={{ ml: 1, fontSize: { xs: '0.7rem', sm: '0.75rem' } }} />
                </Typography>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<Upload size={18} />}
                  sx={{ mb: 2, fontSize: { xs: '0.875rem', sm: '1rem' }, width: { xs: '100%', sm: 'auto' } }}
                  fullWidth={isMobile}
                >
                  {config.resumeFile ? (config.resumeFile.name.length > 30 ? config.resumeFile.name.substring(0, 30) + '...' : config.resumeFile.name) : 'Choose Resume File'}
                  <input
                    type="file"
                    hidden
                    accept=".pdf,.doc,.docx,.txt,.sde"
                    onChange={handleFileUpload}
                  />
                </Button>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Upload your resume (PDF, DOC, DOCX, TXT, SDE) - text will be extracted automatically
                </Typography>
              </Box>

              {/* Resume Text */}
              <TextField
                label="Resume Text"
                multiline
                rows={6}
                required
                value={config.resumeText}
                onChange={(e) => handleConfigChange('resumeText', e.target.value)}
                placeholder="Paste your resume text here..."
                fullWidth
                helperText="This will be used to generate personalized interview questions"
                InputProps={{
                  sx: { fontSize: { xs: '0.875rem', sm: '1rem' } }
                }}
              />

              {/* Job Description */}
              <TextField
                label="Job Description"
                multiline
                rows={6}
                required
                value={config.jobDescription}
                onChange={(e) => handleConfigChange('jobDescription', e.target.value)}
                placeholder="Paste the job description here..."
                fullWidth
                helperText="The AI will ask questions specific to this role"
                InputProps={{
                  sx: { fontSize: { xs: '0.875rem', sm: '1rem' } }
                }}
              />

              {/* Browser Compatibility Info */}
              <Alert severity="info" icon={<AlertCircle size={20} />}>
                <Typography variant="body2">
                  <strong>Requirements:</strong> This feature uses voice recognition and synthesis. 
                  Works best in Chrome, Edge, or Safari. Please allow microphone access when prompted.
                </Typography>
              </Alert>

              {/* Start Button */}
              <Button
                variant="contained"
                size="large"
                onClick={startInterview}
                disabled={!config.targetRole || !config.resumeText || !config.jobDescription || isLoadingQuestion}
                sx={{
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  py: { xs: 1.5, sm: 2 },
                  fontSize: { xs: '0.875rem', sm: '1rem', md: '1.1rem' },
                  fontWeight: 600,
                  width: { xs: '100%', sm: 'auto' }
                }}
                fullWidth={isMobile}
              >
                {isLoadingQuestion ? <CircularProgress size={20} color="inherit" /> : 'Start AI Voice Interview'}
              </Button>
            </Box>
          </StyledCard>
        </Box>
      </Box>
    );
  }

  // Interview Step
  if (currentStep === 'interview' && interview) {
    const displayTranscript = (finalTranscript + ' ' + currentTranscript).trim();

    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
        p: { xs: 2, sm: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '1000px', mx: 'auto' }}>
          
          {/* Header */}
          <Box sx={{ mb: { xs: 3, md: 4 } }}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 2, gap: { xs: 1, sm: 0 } }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.primary.main, fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}>
                AI Voice Interview in Progress
              </Typography>
                <Chip
                label={`Question ${interview.questionCount}`}
                  sx={{ background: theme.palette.primary.main, color: 'white', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                />
              </Box>
            </Box>
            
          {error && (
            <Alert severity="error" onClose={() => setError(null)} sx={{ mb: { xs: 2, md: 3 }, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              {error}
            </Alert>
          )}

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: { xs: 2, md: 4 } }}>
            
            {/* Question Panel */}
            <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, mb: { xs: 2, md: 3 } }}>
                <Avatar sx={{ background: theme.palette.primary.main, width: { xs: 36, sm: 40 }, height: { xs: 36, sm: 40 } }}>
                  <Brain size={20} color="white" />
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    AI Interviewer 
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Question {interview.questionCount}
                  </Typography>
                </Box>
                <Tooltip title={isSpeaking ? "Stop speaking" : "Repeat question"}>
                  <IconButton onClick={toggleSpeech} color="primary" size="small" sx={{ p: { xs: 1, sm: 1.5 } }}>
                    {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
                  </IconButton>
                </Tooltip>
              </Box>
              
              {isLoadingQuestion ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: { xs: 150, md: 200 } }}>
                  <CircularProgress size={32} />
                </Box>
              ) : (
                <>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: { xs: 2, md: 3 }, lineHeight: 1.6, fontSize: { xs: '1.125rem', sm: '1.5rem', md: '1.75rem' } }}>
                    {interview.currentQuestion}
              </Typography>

                  <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                      <strong>Tips:</strong> Speak clearly and naturally. The AI is listening and will ask follow-up questions based on your answers.
                </Typography>
              </Alert>

                  {isSpeaking && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <CircularProgress size={16} />
                      <Typography variant="body2" color="primary">
                        AI is speaking...
                      </Typography>
                    </Box>
                  )}
                </>
              )}
            </StyledCard>

            {/* Recording Panel */}
            <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, mb: { xs: 2, md: 3 } }}>
                <Avatar sx={{ background: theme.palette.secondary.main, width: { xs: 36, sm: 40 }, height: { xs: 36, sm: 40 } }}>
                  <User size={20} color="white" />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    Your Response
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    {isListening ? 'Listening...' : 'Ready to record'}
                  </Typography>
                </Box>
              </Box>

              {/* Recording Controls */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: { xs: 2, md: 3 }, mb: { xs: 3, md: 4 } }}>
                <RecordingButton
                  isRecording={isListening}
                  onClick={isListening ? stopListening : startListening}
                  disabled={isLoadingQuestion || isSpeaking}
                  sx={{
                    width: { xs: 70, sm: 80 },
                    height: { xs: 70, sm: 80 }
                  }}
                >
                  {isListening ? <MicOff size={28} /> : <Mic size={28} />}
                </RecordingButton>

                <Typography variant="body1" sx={{ textAlign: 'center', fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  {isListening ? 'Recording... Click to stop' : 
                   isSpeaking ? 'AI is speaking...' :
                   'Click to start recording your answer'}
                </Typography>
              </Box>

              {/* Transcript */}
              {displayTranscript && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Your Answer:
                  </Typography>
                  <Paper sx={{ p: 2, background: '#f8fafc', border: '1px solid #e2e8f0', minHeight: 100 }}>
                    <Typography variant="body1">
                      {displayTranscript}
                    </Typography>
                  </Paper>
                </Box>
              )}

              {/* Navigation */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant="contained"
                  onClick={submitAnswer}
                  disabled={!finalTranscript.trim() || isLoadingQuestion}
                  sx={{
                    background: theme.palette.secondary.main,
                    '&:hover': { background: theme.palette.secondary.dark },
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    py: { xs: 1.5, sm: 1.5 }
                  }}
                  fullWidth
                >
                  {isLoadingQuestion ? <CircularProgress size={20} color="inherit" /> : 'Submit Answer & Get Next Question'}
                </Button>
                
                <Button
                  variant="outlined"
                  onClick={endInterview}
                  disabled={isLoadingQuestion}
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 1.5 } }}
                  fullWidth
                >
                  End Interview
                </Button>
              </Box>
            </StyledCard>
          </Box>
        </Box>
      </Box>
    );
  }

  // Complete Step
  if (currentStep === 'complete' && interview) {
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
        p: { xs: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '1000px', mx: 'auto' }}>
          
          {/* Header */}
          <Box sx={{ mb: 4, textAlign: 'center' }}>
            <Typography
              variant="h3"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                color: theme.palette.primary.main,
                mb: 2
              }}
            >
              Interview Complete!
            </Typography>
            <Typography variant="h6" color="text.secondary">
              You completed {interview.questionCount} questions in this session
            </Typography>
          </Box>

          {/* Summary Card */}
          <StyledCard sx={{ p: 4, mb: 4, textAlign: 'center' }}>
            <CheckCircle size={80} color={theme.palette.primary.main} style={{ margin: '0 auto 24px' }} />
            
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 3 }}>
              Great Job!
                </Typography>
            
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              You've completed your AI voice interview session. The conversation has been recorded for your review.
            </Typography>
            
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                onClick={restartInterview}
                sx={{
                  background: theme.palette.primary.main,
                  '&:hover': { background: theme.palette.primary.dark }
                }}
              >
                Start New Interview
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate('/interview-prep')}
              >
                Back to Interview Prep
              </Button>
            </Box>
          </StyledCard>

          {/* Interview Transcript */}
            <StyledCard sx={{ p: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              Interview Transcript
              </Typography>
            
            {interview.responses.map((response, index) => (
              <Box key={index} sx={{ mb: 4, pb: 3, borderBottom: index < interview.responses.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
                  <Avatar sx={{ background: theme.palette.primary.main, width: 32, height: 32 }}>
                    <Brain size={16} color="white" />
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Question {index + 1}
              </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {response.question}
                    </Typography>
                </Box>
          </Box>

                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, ml: 5 }}>
                  <Avatar sx={{ background: theme.palette.secondary.main, width: 32, height: 32 }}>
                    <User size={16} color="white" />
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Your Answer
            </Typography>
                    <Paper sx={{ p: 2, background: '#f8fafc' }}>
                      <Typography variant="body1">
                        {response.answer || '(No answer recorded)'}
                </Typography>
                    </Paper>
                </Box>
              </Box>
              </Box>
            ))}
          </StyledCard>
        </Box>

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={3000}
          onClose={() => setSnackbarOpen(false)}
          message="Resume text extracted successfully"
        />
      </Box>
    );
  }

  return null;
};

export default AIVoiceInterview;
