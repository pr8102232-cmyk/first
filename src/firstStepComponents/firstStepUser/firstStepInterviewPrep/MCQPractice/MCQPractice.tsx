import React, { useState, useEffect } from 'react';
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
  Slider,
  Chip,
  LinearProgress,
  Radio,
  RadioGroup,
  FormControlLabel,
  Alert,
  CircularProgress,
  Collapse,
  useMediaQuery,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  XCircle,
  RotateCcw,
  Clock,
  BookOpen,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import mcqPracticeService, { MCQQuestion, MCQAnswer } from '../../../../firstStepServices/firsStepMCQPracticeService';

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

const StyledCard = styled(Card)(() => ({
  borderRadius: 6,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  animation: `${fadeIn} 0.6s ease-out`,
}));

interface MCQConfig {
  techStacks: string[]; // Changed to support multiple tech stacks
  targetRoles: string[]; // Target roles for filtering
  difficultyLevel: number;
  questionCount: number;
}

interface ExtendedMCQQuestion extends MCQQuestion {
  startTime?: number;
}

interface MCQResult {
  question: MCQQuestion;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation?: string;
}

const MCQPractice: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const userId = useSelector((state: any) => state?.userInformation?.user?.user_id);
  
  // Debug: Log userId on component mount
  useEffect(() => {
    console.log('MCQ Practice - User ID:', userId);
  }, [userId]);
  
  const [currentStep, setCurrentStep] = useState<'config' | 'quiz' | 'results'>('config');
  const [config, setConfig] = useState<MCQConfig>({
    techStacks: [], // Initialize as empty array for multiple selections
    targetRoles: [], // Initialize as empty array for target roles
    difficultyLevel: 3,
    questionCount: 10
  });
  
  const [questions, setQuestions] = useState<ExtendedMCQQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: string]: string }>({});
  const [quizStarted, setQuizStarted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [techStacks, setTechStacks] = useState<string[]>([]);
  const [targetRoles, setTargetRoles] = useState<string[]>([]);
  const [sessionId] = useState<string>(`session_${Date.now()}`);
  const [results, setResults] = useState<{
    score: number;
    totalQuestions: number;
    correctAnswers: number;
    timeTaken: number;
    detailedResults: MCQResult[];
  } | null>(null);
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set());
  const [learningExplanations, setLearningExplanations] = useState<{ [key: string]: string }>({});
  const [loadingExplanations, setLoadingExplanations] = useState<Set<string>>(new Set());
  const [seenQuestionTexts, setSeenQuestionTexts] = useState<Set<string>>(new Set()); // Track seen questions to prevent duplicates

  // Load tech stacks and target roles on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [stacks, roles] = await Promise.all([
          mcqPracticeService.getTechStacks(),
          mcqPracticeService.getTargetRoles()
        ]);
        setTechStacks(stacks);
        setTargetRoles(roles);
        setLoading(false);
      } catch (error: any) {
        console.error('Error loading data:', error);
        setError(error.message || 'Failed to load tech stacks and target roles');
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (quizStarted && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [quizStarted, timeRemaining]);

  // Normalize question text to detect duplicates with different example numbers
  const normalizeQuestionText = (text: string): string => {
    return text
      .toLowerCase()
      .trim()
      .replace(/example\s*\d+/gi, 'example')
      .replace(/scenario\s*\d+/gi, 'scenario')
      .replace(/case\s*\d+/gi, 'case')
      .replace(/:\s*/g, '')
      .replace(/\s+/g, ' '); // Normalize whitespace
  };

  const handleConfigChange = (field: keyof MCQConfig, value: any) => {
    // Ensure numeric fields are actually numbers
    const processedValue = (field === 'questionCount' || field === 'difficultyLevel') 
      ? (typeof value === 'number' ? value : parseInt(value) || 10)
      : value;
    
    console.log('⚙️ Config change:', { field, value, processedValue, type: typeof processedValue });
    setConfig(prev => ({ ...prev, [field]: processedValue }));
  };

  const startQuiz = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🎯 Starting quiz with config:', {
        techStacks: config.techStacks,
        targetRoles: config.targetRoles,
        difficultyLevel: config.difficultyLevel,
        questionCount: config.questionCount,
        questionCountType: typeof config.questionCount
      });
      
      const fetchedQuestions = await mcqPracticeService.getQuestions({
        techStacks: config.techStacks, // Pass multiple tech stacks
        targetRoles: config.targetRoles, // Pass multiple target roles
        difficultyLevel: config.difficultyLevel,
        count: config.questionCount,
        userId,
        excludeAnswered: true // Exclude questions the user has already answered
      });
      
      console.log('📦 Received questions:', {
        requested: config.questionCount,
        received: fetchedQuestions.length,
        questions: fetchedQuestions
      });
      
      if (fetchedQuestions.length === 0) {
        setError('No questions available for the selected criteria. Please try different options.');
        setLoading(false);
        return;
      }
      
      // Filter out duplicate questions based on normalized text
      const uniqueQuestions: ExtendedMCQQuestion[] = [];
      const currentSessionSeenTexts = new Set<string>(seenQuestionTexts);
      
      for (const question of fetchedQuestions) {
        const normalizedText = normalizeQuestionText(question.question);
        
        if (!currentSessionSeenTexts.has(normalizedText)) {
          uniqueQuestions.push(question);
          currentSessionSeenTexts.add(normalizedText);
        } else {
          console.log('⚠️ Filtered duplicate question:', question.question.substring(0, 50));
        }
      }
      
      console.log('✅ Unique questions after filtering:', {
        original: fetchedQuestions.length,
        filtered: uniqueQuestions.length,
        duplicatesRemoved: fetchedQuestions.length - uniqueQuestions.length
      });
      
      if (uniqueQuestions.length === 0) {
        setError('All fetched questions were duplicates. Please try again or select different options.');
        setLoading(false);
        return;
      }
      
      // Update seen questions for the session
      setSeenQuestionTexts(currentSessionSeenTexts);
      
      setQuestions(uniqueQuestions);
      setCurrentStep('quiz');
      setQuizStarted(true);
      setTimeRemaining(uniqueQuestions.length * 60); // 1 minute per question
      setCurrentQuestionIndex(0);
      setSelectedAnswers({});
      setQuestionStartTime(Date.now());
      setLoading(false);
    } catch (error: any) {
      console.error('Error starting quiz:', error);
      setError(error.message || 'Failed to load questions');
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionId: string, answer: string) => {
    setSelectedAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setQuestionStartTime(Date.now());
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    try {
      setLoading(true);
      
      // Validate userId
      if (!userId) {
        setError('Please log in to submit your answers');
        setLoading(false);
        return;
      }
      
      // Prepare answers with time taken
      // Only include questions that have been answered
      const answers: MCQAnswer[] = questions
        .filter(q => selectedAnswers[q._id]) // Only include answered questions
        .map(q => ({
          questionId: q._id,
          selectedAnswer: selectedAnswers[q._id] as 'A' | 'B' | 'C' | 'D',
          timeTaken: Math.floor((Date.now() - questionStartTime) / 1000)
        }));
      
      // Validate answers - allow submission even if no questions answered
      if (answers.length === 0) {
        // If no answers provided, create a warning but still show results
        console.warn('No questions answered, showing all as not attempted');
      }
      
      // Submit to backend only for answered questions
      let detailedResults: MCQResult[] = [];
      
      if (answers.length > 0) {
        const submitResponse = await mcqPracticeService.submitAnswers({
          userId,
          answers,
          sessionId
        });
        
        // Map results from backend
        detailedResults = submitResponse.results.map(result => {
          const question = questions.find(q => q._id === result.questionId);
          return {
            question: question!,
            selectedAnswer: result.selectedAnswer,
            correctAnswer: result.correctAnswer,
            isCorrect: result.isCorrect,
            explanation: result.explanation
          };
        });
      }
      
      // Add not attempted questions
      const answeredQuestionIds = new Set(answers.map(a => a.questionId));
      const notAttemptedQuestions = questions.filter(q => !answeredQuestionIds.has(q._id));
      
      // We need to fetch correct answers for not attempted questions
      // For now, mark them as not attempted without revealing the answer
      notAttemptedQuestions.forEach(question => {
        detailedResults.push({
          question: question,
          selectedAnswer: '', // Empty means not attempted
          correctAnswer: '', // Will be hidden in UI for not attempted
          isCorrect: false,
          explanation: 'Question not attempted'
        });
      });
      
      // Calculate results summary
      const correctCount = detailedResults.filter(r => r.isCorrect).length;
      const totalCount = questions.length;
      const scorePercentage = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
      
      setResults({
        score: scorePercentage,
        totalQuestions: totalCount,
        correctAnswers: correctCount,
        timeTaken: (config.questionCount * 60) - timeRemaining,
        detailedResults
      });
      
      setCurrentStep('results');
      setQuizStarted(false);
      setLoading(false);
    } catch (error: any) {
      console.error('Error submitting quiz:', error);
      setError(error.message || 'Failed to submit quiz');
      setLoading(false);
    }
  };

  const resetQuiz = () => {
    setCurrentStep('config');
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setQuizStarted(false);
    setTimeRemaining(0);
    setResults(null);
    setError(null);
    setExpandedQuestions(new Set());
    setLearningExplanations({});
    setLoadingExplanations(new Set());
    setSeenQuestionTexts(new Set()); // Clear seen questions for fresh start
  };

  const handleLearnConcept = async (result: MCQResult) => {
    const questionId = result.question._id;
    
    // If already loaded, just toggle expansion
    if (learningExplanations[questionId]) {
      toggleQuestionExpansion(questionId);
      return;
    }

    try {
      // Mark as loading
      setLoadingExplanations(prev => new Set(prev).add(questionId));
      
      // Get the user's selected role (use first role if multiple)
      const userRole = config.targetRoles.length > 0 ? config.targetRoles[0] : undefined;
      
      // Call the API
      const response = await mcqPracticeService.learnConcept({
        question: result.question.question,
        options: result.question.options,
        techStack: result.question.techStack,
        role: userRole,
        correctAnswer: result.correctAnswer,
        userSelectedAnswer: result.selectedAnswer
      });
      
      // Store the explanation
      setLearningExplanations(prev => ({
        ...prev,
        [questionId]: response.explanation
      }));
      
      // Expand the question
      setExpandedQuestions(prev => new Set(prev).add(questionId));
      
      // Log token usage if available
      if (response.tokenUsage) {
        console.log('Token usage:', response.tokenUsage);
      }
      
    } catch (error: any) {
      console.error('Error learning concept:', error);
      setError(error.message || 'Failed to load concept explanation');
    } finally {
      // Remove from loading
      setLoadingExplanations(prev => {
        const next = new Set(prev);
        next.delete(questionId);
        return next;
      });
    }
  };

  const toggleQuestionExpansion = (questionId: string) => {
    setExpandedQuestions(prev => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty === 1) return '#10b981'; // Very Easy - Green
    if (difficulty === 2) return '#22c55e'; // Easy - Light Green
    if (difficulty === 3) return '#f59e0b'; // Medium - Orange
    if (difficulty === 4) return '#ef4444'; // Hard - Red
    return '#dc2626'; // Very Hard - Dark Red
  };
  
  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty === 1) return 'Very Easy';
    if (difficulty === 2) return 'Easy';
    if (difficulty === 3) return 'Medium';
    if (difficulty === 4) return 'Hard';
    return 'Very Hard';
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  if (currentStep === 'config') {
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
        p: { xs: 2, sm: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
          {/* Header */}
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
              MCQ Practice Setup
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' } }}>
              Select target role and tech stacks to practice relevant questions
            </Typography>
          </Box>

          <StyledCard sx={{ p: { xs: 3, sm: 6, md: 10 } }}>
            {error && (
              <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
                {error}
              </Alert>
            )}
            
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 3, md: 4 } }}>
                
                {/* Target Role - Multiple Selection */}
                <FormControl fullWidth>
                  <InputLabel>Target Roles (Optional - Select one or more)</InputLabel>
                  <Select
                    multiple
                    value={config.targetRoles}
                    onChange={(e) => handleConfigChange('targetRoles', e.target.value)}
                    label="Target Roles (Optional - Select one or more)"
                    sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {(selected as string[]).map((value) => (
                          <Chip 
                            key={value} 
                            label={value} 
                            size="small"
                            sx={{ 
                              background: theme.palette.secondary.main, 
                              color: 'white',
                              fontSize: { xs: '0.7rem', sm: '0.75rem' }
                            }}
                          />
                        ))}
                      </Box>
                    )}
                  >
                    {targetRoles.map(role => (
                      <MenuItem key={role} value={role} sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        {role}
                      </MenuItem>
                    ))}
                  </Select>
                  {config.targetRoles.length > 0 && (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                      ✅ Selected {config.targetRoles.length} target role{config.targetRoles.length > 1 ? 's' : ''}.
                      Questions will be filtered for these roles.
                    </Typography>
                  )}
                </FormControl>

                {/* Tech Stack - Multiple Selection */}
                <FormControl fullWidth>
                  <InputLabel>Tech Stacks (Select one or more)</InputLabel>
                  <Select
                    multiple
                    value={config.techStacks}
                    onChange={(e) => handleConfigChange('techStacks', e.target.value)}
                    label="Tech Stacks (Select one or more)"
                    sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {(selected as string[]).map((value) => (
                          <Chip 
                            key={value} 
                            label={value} 
                            size="small"
                            sx={{ 
                              background: theme.palette.primary.main, 
                              color: 'white',
                              maxWidth: { xs: '100%', sm: '200px' },
                              fontSize: { xs: '0.7rem', sm: '0.75rem' },
                              '& .MuiChip-label': {
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }
                            }}
                          />
                        ))}
                      </Box>
                    )}
                  >
                    {techStacks.map(stack => (
                      <MenuItem key={stack} value={stack} sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        {stack}
                      </MenuItem>
                    ))}
                  </Select>
                  {config.techStacks.length > 0 && (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                      ✅ Selected {config.techStacks.length} tech stack{config.techStacks.length > 1 ? 's' : ''}.
                      Questions will be fetched from all selected stacks without duplicates.
                    </Typography>
                  )}
                  {config.techStacks.length === 0 && config.targetRoles.length === 0 && (
                    <Typography variant="caption" color="error" sx={{ mt: 1, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                      ⚠️ Please select at least one target role or tech stack
                    </Typography>
                  )}
                </FormControl>

                {/* Difficulty Level */}
                <Box>
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Difficulty Level: {getDifficultyLabel(config.difficultyLevel)}
                  </Typography>
                  <Slider
                    value={config.difficultyLevel}
                    onChange={(_, value) => handleConfigChange('difficultyLevel', value)}
                    min={1}
                    max={5}
                    step={1}
                    marks={[
                      { value: 1, label: '1' },
                      { value: 2, label: '2' },
                      { value: 3, label: '3' },
                      { value: 4, label: '4' },
                      { value: 5, label: '5' }
                    ]}
                    sx={{ color: theme.palette.primary.main }}
                  />
                </Box>

                {/* Question Count */}
                <Box>
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Number of Questions: {config.questionCount}
                  </Typography>
                  <Slider
                    value={config.questionCount}
                    onChange={(_, value) => handleConfigChange('questionCount', value)}
                    min={5}
                    max={50}
                    step={5}
                    marks={[
                      { value: 5, label: '5' },
                      { value: 10, label: '10' },
                      { value: 20, label: '20' },
                      { value: 50, label: '50' }
                    ]}
                    sx={{ color: theme.palette.secondary.main }}
                  />
                </Box>

                {/* Start Button */}
                <Button
                  variant="contained"
                  size="large"
                  onClick={startQuiz}
                  disabled={(config.techStacks.length === 0 && config.targetRoles.length === 0) || loading}
                  sx={{
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    py: { xs: 1.5, sm: 2 },
                    fontSize: { xs: '0.875rem', sm: '1rem', md: '1.1rem' },
                    fontWeight: 600,
                    width: { xs: '100%', sm: 'auto' }
                  }}
                  fullWidth={isMobile}
                >
                  {loading ? 'Loading...' : 'Start MCQ Practice'}
                </Button>
                {(config.targetRoles.length > 0 || config.techStacks.length > 0) && (
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      {config.targetRoles.length > 0 && `🎯 ${config.targetRoles.length} Role${config.targetRoles.length > 1 ? 's' : ''}`}
                      {config.targetRoles.length > 0 && config.techStacks.length > 0 && ' • '}
                      {config.techStacks.length > 0 && `💻 ${config.techStacks.length} Stack${config.techStacks.length > 1 ? 's' : ''}`}
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </StyledCard>
        </Box>
      </Box>
    );
  }

  if (currentStep === 'quiz') {
    const currentQuestion = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
        p: { xs: 2, sm: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '800px', mx: 'auto' }}>
          
          {/* Quiz Header */}
          <Box sx={{ mb: { xs: 3, md: 4 } }}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 2, gap: { xs: 1, sm: 0 } }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.primary.main, fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}>
                MCQ Practice
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Clock size={18} color={theme.palette.primary.main} />
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    {formatTime(timeRemaining)}
                  </Typography>
                </Box>
                <Chip
                  label={`${currentQuestionIndex + 1}/${questions.length}`}
                  sx={{ background: theme.palette.primary.main, color: 'white', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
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

          <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
            {/* Question Header */}
            <Box sx={{ mb: { xs: 2, md: 3 } }}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 1 }}>
                <Chip
                  label={currentQuestion.techStack}
                  size="small"
                  sx={{ background: theme.palette.secondary.main, color: 'white', fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                />
                <Chip
                  label={getDifficultyLabel(currentQuestion.difficultyLevel)}
                  size="small"
                  sx={{ 
                    background: getDifficultyColor(currentQuestion.difficultyLevel), 
                    color: 'white',
                    fontSize: { xs: '0.7rem', sm: '0.75rem' }
                  }}
                />
              </Box>
              
              <Typography variant="h5" sx={{ fontWeight: 600, mb: { xs: 2, md: 3 }, lineHeight: 1.6, fontSize: { xs: '1.125rem', sm: '1.5rem', md: '1.75rem' } }}>
                {currentQuestion.question}
              </Typography>
            </Box>

            {/* Answer Options */}
            <FormControl component="fieldset" fullWidth>
              <RadioGroup
                value={selectedAnswers[currentQuestion._id] ?? ''}
                onChange={(e) => handleAnswerSelect(currentQuestion._id, e.target.value)}
              >
                {(['A', 'B', 'C', 'D'] as const).map((optionKey) => (
                  <FormControlLabel
                    key={optionKey}
                    value={optionKey}
                    control={<Radio sx={{ color: theme.palette.primary.main }} />}
                    label={
                      <Typography variant="body1" sx={{ ml: 1, fontSize: '1rem' }}>
                        <strong>{optionKey}.</strong> {currentQuestion.options[optionKey]}
                      </Typography>
                    }
                    sx={{
                      p: 2,
                      mb: 1,
                      borderRadius: 2,
                      border: '1px solid #e2e8f0',
                      '&:hover': {
                        background: '#f8fafc',
                        borderColor: theme.palette.primary.light
                      },
                      ...(selectedAnswers[currentQuestion._id] === optionKey && {
                        background: `${theme.palette.primary.main}10`,
                        borderColor: theme.palette.primary.main
                      })
                    }}
                  />
                ))}
              </RadioGroup>
            </FormControl>

            {/* Navigation */}
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, justifyContent: 'space-between', mt: { xs: 3, md: 4 }, gap: { xs: 2, sm: 0 } }}>
              <Button
                startIcon={<ArrowLeft size={18} />}
                onClick={previousQuestion}
                disabled={currentQuestionIndex === 0}
                variant="outlined"
                sx={{ fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 1.5 } }}
                fullWidth={isMobile}
              >
                Previous
              </Button>
              
              <Box sx={{ display: 'flex', gap: 2, width: { xs: '100%', sm: 'auto' } }}>
                {currentQuestionIndex === questions.length - 1 ? (
                  <Button
                    variant="contained"
                    onClick={handleSubmitQuiz}
                    sx={{
                      background: theme.palette.secondary.main,
                      '&:hover': { background: theme.palette.secondary.dark },
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      py: { xs: 1.5, sm: 1.5 }
                    }}
                    fullWidth={isMobile}
                  >
                    Submit Quiz
                  </Button>
                ) : (
                  <Button
                    endIcon={<ArrowRight size={18} />}
                    onClick={nextQuestion}
                    variant="contained"
                    sx={{ fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 1.5 } }}
                    fullWidth={isMobile}
                  >
                    Next
                  </Button>
                )}
              </Box>
            </Box>
          </StyledCard>
        </Box>
      </Box>
    );
  }

  if (currentStep === 'results' && results) {
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
        p: { xs: 2, sm: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '800px', mx: 'auto' }}>
          
          {/* Results Header */}
          <Box sx={{ mb: { xs: 3, md: 4 }, textAlign: 'center' }}>
            <Typography
              variant="h3"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                color: getScoreColor(results.score),
                mb: 2,
                fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' }
              }}
            >
              Quiz Complete!
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' } }}>
              Here's how you performed
            </Typography>
          </Box>

          {/* Score Card */}
          <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, md: 4 }, textAlign: 'center' }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: { xs: 2, md: 3 } }}>
              <Box sx={{
                width: { xs: 100, sm: 120 },
                height: { xs: 100, sm: 120 },
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${getScoreColor(results.score)}, ${getScoreColor(results.score)}dd)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <Typography variant="h2" sx={{ fontWeight: 700, fontSize: { xs: '2rem', sm: '3rem' } }}>
                  {Math.round(results.score)}%
                </Typography>
              </Box>
            </Box>
            
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 2, fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2.125rem' } }}>
              {results.correctAnswers} out of {results.totalQuestions} correct
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'center', alignItems: 'center', gap: { xs: 1, sm: 3 }, mb: { xs: 2, md: 3 } }}>
              <Typography variant="body1" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Time taken: {formatTime(results.timeTaken)}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                •
              </Typography>
              <Typography variant="body1" sx={{ color: '#f59e0b', fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                {results.detailedResults.filter(r => !r.selectedAnswer).length} Not Attempted
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'center', gap: 2 }}>
              <Button
                variant="contained"
                startIcon={<RotateCcw size={18} />}
                onClick={resetQuiz}
                sx={{
                  background: theme.palette.primary.main,
                  '&:hover': { background: theme.palette.primary.dark },
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  py: { xs: 1.5, sm: 1.5 }
                }}
                fullWidth={isMobile}
              >
                Try Again
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate('/interview-prep')}
                sx={{
                  borderColor: theme.palette.primary.main,
                  color: theme.palette.primary.main,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  py: { xs: 1.5, sm: 1.5 }
                }}
                fullWidth={isMobile}
              >
                Back to Interview Prep
              </Button>
            </Box>
          </StyledCard>

          {/* Detailed Results */}
          <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: { xs: 2, md: 3 }, fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
              Detailed Results
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, md: 3 } }}>
              {results.detailedResults.map((result, index) => {
                const questionId = result.question._id;
                const isExpanded = expandedQuestions.has(questionId);
                const isLoadingExplanation = loadingExplanations.has(questionId);
                const hasExplanation = !!learningExplanations[questionId];
                const isNotAttempted = !result.selectedAnswer;

                return (
                  <Box key={result.question._id} sx={{
                    p: { xs: 2, sm: 3 },
                    borderRadius: 2,
                    border: '1px solid #e2e8f0',
                    background: isNotAttempted ? '#fffbeb' : (result.isCorrect ? '#f0fdf4' : '#fef2f2')
                  }}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: { xs: 1, sm: 2 }, mb: 2 }}>
                      {isNotAttempted ? (
                        <XCircle size={20} color="#f59e0b" />
                      ) : result.isCorrect ? (
                        <CheckCircle size={20} color="#10b981" />
                      ) : (
                        <XCircle size={20} color="#ef4444" />
                      )}
                      <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                        Question {index + 1}
                      </Typography>
                      <Chip
                        label={result.question.techStack}
                        size="small"
                        sx={{ background: theme.palette.secondary.main, color: 'white', fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                      />
                      {isNotAttempted && (
                        <Chip
                          label="Not Attempted"
                          size="small"
                          sx={{ background: '#f59e0b', color: 'white', fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                        />
                      )}
                    </Box>
                    
                    <Typography variant="body1" sx={{ mb: 2, fontWeight: 500, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      {result.question.question}
                    </Typography>
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                        Your Answer:
                      </Typography>
                      {isNotAttempted ? (
                        <Typography variant="body2" sx={{
                          p: 1,
                          borderRadius: 1,
                          background: '#fef3c7',
                          color: '#92400e'
                        }}>
                          <strong>Not Attempted</strong>
                        </Typography>
                      ) : (
                        <Typography variant="body2" sx={{
                          p: 1,
                          borderRadius: 1,
                          background: result.isCorrect ? '#dcfce7' : '#fee2e2',
                          color: result.isCorrect ? '#166534' : '#dc2626'
                        }}>
                          <strong>{result.selectedAnswer}.</strong> {result.question.options[result.selectedAnswer as 'A' | 'B' | 'C' | 'D']}
                        </Typography>
                      )}
                    </Box>
                    
                    {!result.isCorrect && !isNotAttempted && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                          Correct Answer:
                        </Typography>
                        <Typography variant="body2" sx={{
                          p: 1,
                          borderRadius: 1,
                          background: '#dcfce7',
                          color: '#166534'
                        }}>
                          <strong>{result.correctAnswer}.</strong> {result.question.options[result.correctAnswer as 'A' | 'B' | 'C' | 'D']}
                        </Typography>
                      </Box>
                    )}
                    
                    {result.explanation && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                          Explanation:
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {result.explanation}
                        </Typography>
                      </Box>
                    )}

                    {/* Learn Concept Button */}
                    <Box sx={{ mt: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={isLoadingExplanation ? <CircularProgress size={16} /> : <BookOpen size={16} />}
                        endIcon={hasExplanation && (isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />)}
                        onClick={() => handleLearnConcept(result)}
                        disabled={isLoadingExplanation}
                        sx={{
                          borderColor: theme.palette.primary.main,
                          color: theme.palette.primary.main,
                          '&:hover': {
                            borderColor: theme.palette.primary.dark,
                            background: `${theme.palette.primary.main}10`
                          }
                        }}
                      >
                        {isLoadingExplanation ? 'Loading...' : hasExplanation ? (isExpanded ? 'Hide Concept' : 'Show Concept') : 'Learn Concept'}
                      </Button>
                    </Box>

                    {/* Expandable Explanation Section */}
                    <Collapse in={isExpanded && hasExplanation}>
                      <Box sx={{
                        mt: 2,
                        p: 2,
                        borderRadius: 2,
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        '& h2': {
                          fontSize: '1.25rem',
                          fontWeight: 600,
                          color: theme.palette.primary.main,
                          mt: 0,
                          mb: 2
                        },
                        '& h3': {
                          fontSize: '1rem',
                          fontWeight: 600,
                          color: theme.palette.text.primary,
                          mt: 2,
                          mb: 1
                        },
                        '& p': {
                          fontSize: '0.875rem',
                          lineHeight: 1.6,
                          color: theme.palette.text.secondary,
                          mb: 1
                        },
                        '& ul': {
                          pl: 3,
                          mb: 2
                        },
                        '& li': {
                          fontSize: '0.875rem',
                          lineHeight: 1.6,
                          color: theme.palette.text.secondary,
                          mb: 0.5
                        },
                        '& strong': {
                          fontWeight: 600,
                          color: theme.palette.text.primary
                        }
                      }}>
                        <div dangerouslySetInnerHTML={{ __html: learningExplanations[questionId] || '' }} />
                      </Box>
                    </Collapse>
                  </Box>
                );
              })}
            </Box>
          </StyledCard>
        </Box>
      </Box>
    );
  }

  return null;
};

export default MCQPractice;
