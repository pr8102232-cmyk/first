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
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  XCircle,
  RotateCcw,
  Clock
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
  techStack: string;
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
  const navigate = useNavigate();
  const userId = useSelector((state: any) => state?.userInformation?.user?.user_id);
  
  // Debug: Log userId on component mount
  useEffect(() => {
    console.log('MCQ Practice - User ID:', userId);
  }, [userId]);
  
  const [currentStep, setCurrentStep] = useState<'config' | 'quiz' | 'results'>('config');
  const [config, setConfig] = useState<MCQConfig>({
    techStack: '',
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
  const [sessionId] = useState<string>(`session_${Date.now()}`);
  const [results, setResults] = useState<{
    score: number;
    totalQuestions: number;
    correctAnswers: number;
    timeTaken: number;
    detailedResults: MCQResult[];
  } | null>(null);

  // Load tech stacks on component mount
  useEffect(() => {
    const loadTechStacks = async () => {
      try {
        setLoading(true);
        const stacks = await mcqPracticeService.getTechStacks();
        setTechStacks(stacks);
        setLoading(false);
      } catch (error: any) {
        console.error('Error loading tech stacks:', error);
        setError(error.message || 'Failed to load tech stacks');
        setLoading(false);
      }
    };
    
    loadTechStacks();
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

  const handleConfigChange = (field: keyof MCQConfig, value: any) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const startQuiz = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const fetchedQuestions = await mcqPracticeService.getQuestions({
        techStack: config.techStack,
        difficultyLevel: config.difficultyLevel,
        count: config.questionCount,
        userId
      });
      
      if (fetchedQuestions.length === 0) {
        setError('No questions available for the selected criteria. Please try different options.');
        setLoading(false);
        return;
      }
      
      setQuestions(fetchedQuestions);
      setCurrentStep('quiz');
      setQuizStarted(true);
      setTimeRemaining(config.questionCount * 60); // 1 minute per question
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
      const answers: MCQAnswer[] = questions.map(q => ({
        questionId: q._id,
        selectedAnswer: (selectedAnswers[q._id] || 'A') as 'A' | 'B' | 'C' | 'D',
        timeTaken: Math.floor((Date.now() - questionStartTime) / 1000)
      }));
      
      // Validate answers
      if (answers.length === 0) {
        setError('No questions to submit');
        setLoading(false);
        return;
      }
      
      // Submit to backend
      const submitResponse = await mcqPracticeService.submitAnswers({
        userId,
        answers,
        sessionId
      });
      
      // Map results to our component format
      const detailedResults: MCQResult[] = submitResponse.results.map(result => {
        const question = questions.find(q => q._id === result.questionId);
        return {
          question: question!,
          selectedAnswer: result.selectedAnswer,
          correctAnswer: result.correctAnswer,
          isCorrect: result.isCorrect,
          explanation: result.explanation
        };
      });
      
      setResults({
        score: submitResponse.summary.score,
        totalQuestions: submitResponse.summary.totalQuestions,
        correctAnswers: submitResponse.summary.correctAnswers,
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
              MCQ Practice Setup
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Configure your practice session to match your target role and skill level
            </Typography>
          </Box>

          <StyledCard sx={{ p: 4 }}>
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
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                
                {/* Tech Stack */}
                <FormControl fullWidth>
                  <InputLabel>Tech Stack</InputLabel>
                  <Select
                    value={config.techStack}
                    onChange={(e) => handleConfigChange('techStack', e.target.value)}
                    label="Tech Stack"
                  >
                    {techStacks.map(stack => (
                      <MenuItem key={stack} value={stack}>{stack}</MenuItem>
                    ))}
                  </Select>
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
                      { value: 1, label: 'Very Easy' },
                      { value: 2, label: 'Easy' },
                      { value: 3, label: 'Medium' },
                      { value: 4, label: 'Hard' },
                      { value: 5, label: 'Very Hard' }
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
                  disabled={!config.techStack || loading}
                  sx={{
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    py: 2,
                    fontSize: '1.1rem',
                    fontWeight: 600
                  }}
                >
                  {loading ? 'Loading...' : 'Start MCQ Practice'}
                </Button>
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
        p: { xs: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '800px', mx: 'auto' }}>
          
          {/* Quiz Header */}
          <Box sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.primary.main }}>
                MCQ Practice
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Clock size={20} color={theme.palette.primary.main} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {formatTime(timeRemaining)}
                  </Typography>
                </Box>
                <Chip
                  label={`${currentQuestionIndex + 1}/${questions.length}`}
                  sx={{ background: theme.palette.primary.main, color: 'white' }}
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

          <StyledCard sx={{ p: 4 }}>
            {/* Question Header */}
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Chip
                  label={currentQuestion.techStack}
                  size="small"
                  sx={{ background: theme.palette.secondary.main, color: 'white' }}
                />
                <Chip
                  label={getDifficultyLabel(currentQuestion.difficultyLevel)}
                  size="small"
                  sx={{ 
                    background: getDifficultyColor(currentQuestion.difficultyLevel), 
                    color: 'white' 
                  }}
                />
              </Box>
              
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, lineHeight: 1.6 }}>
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
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
              <Button
                startIcon={<ArrowLeft size={20} />}
                onClick={previousQuestion}
                disabled={currentQuestionIndex === 0}
                variant="outlined"
              >
                Previous
              </Button>
              
              <Box sx={{ display: 'flex', gap: 2 }}>
                {currentQuestionIndex === questions.length - 1 ? (
                  <Button
                    variant="contained"
                    onClick={handleSubmitQuiz}
                    sx={{
                      background: theme.palette.secondary.main,
                      '&:hover': { background: theme.palette.secondary.dark }
                    }}
                  >
                    Submit Quiz
                  </Button>
                ) : (
                  <Button
                    endIcon={<ArrowRight size={20} />}
                    onClick={nextQuestion}
                    variant="contained"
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
        p: { xs: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '800px', mx: 'auto' }}>
          
          {/* Results Header */}
          <Box sx={{ mb: 4, textAlign: 'center' }}>
            <Typography
              variant="h3"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                color: getScoreColor(results.score),
                mb: 2
              }}
            >
              Quiz Complete!
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Here's how you performed
            </Typography>
          </Box>

          {/* Score Card */}
          <StyledCard sx={{ p: 4, mb: 4, textAlign: 'center' }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
              <Box sx={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${getScoreColor(results.score)}, ${getScoreColor(results.score)}dd)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <Typography variant="h2" sx={{ fontWeight: 700 }}>
                  {Math.round(results.score)}%
                </Typography>
              </Box>
            </Box>
            
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 2 }}>
              {results.correctAnswers} out of {results.totalQuestions} correct
            </Typography>
            
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Time taken: {formatTime(results.timeTaken)}
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
              <Button
                variant="contained"
                startIcon={<RotateCcw size={20} />}
                onClick={resetQuiz}
                sx={{
                  background: theme.palette.primary.main,
                  '&:hover': { background: theme.palette.primary.dark }
                }}
              >
                Try Again
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate('/interview-prep')}
                sx={{
                  borderColor: theme.palette.primary.main,
                  color: theme.palette.primary.main
                }}
              >
                Back to Interview Prep
              </Button>
            </Box>
          </StyledCard>

          {/* Detailed Results */}
          <StyledCard sx={{ p: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              Detailed Results
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {results.detailedResults.map((result, index) => (
                <Box key={result.question._id} sx={{
                  p: 3,
                  borderRadius: 2,
                  border: '1px solid #e2e8f0',
                  background: result.isCorrect ? '#f0fdf4' : '#fef2f2'
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    {result.isCorrect ? (
                      <CheckCircle size={24} color="#10b981" />
                    ) : (
                      <XCircle size={24} color="#ef4444" />
                    )}
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Question {index + 1}
                    </Typography>
                    <Chip
                      label={result.question.techStack}
                      size="small"
                      sx={{ background: theme.palette.secondary.main, color: 'white' }}
                    />
                  </Box>
                  
                  <Typography variant="body1" sx={{ mb: 2, fontWeight: 500 }}>
                    {result.question.question}
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                      Your Answer:
                    </Typography>
                    <Typography variant="body2" sx={{
                      p: 1,
                      borderRadius: 1,
                      background: result.isCorrect ? '#dcfce7' : '#fee2e2',
                      color: result.isCorrect ? '#166534' : '#dc2626'
                    }}>
                      <strong>{result.selectedAnswer}.</strong> {result.question.options[result.selectedAnswer as 'A' | 'B' | 'C' | 'D']}
                    </Typography>
                  </Box>
                  
                  {!result.isCorrect && (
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
                    <>
                      <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                        Explanation:
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {result.explanation}
                      </Typography>
                    </>
                  )}
                </Box>
              ))}
            </Box>
          </StyledCard>
        </Box>
      </Box>
    );
  }

  return null;
};

export default MCQPractice;
