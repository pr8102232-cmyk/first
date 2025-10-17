import React, { useState, useEffect } from 'react';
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
  LinearProgress,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel,
  Alert,
  IconButton,
  Tooltip,
  Divider,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  XCircle,
  RotateCcw,
  BookOpen,
  Target,
  Brain,
  Trophy,
  Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: 6,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  animation: `${fadeIn} 0.6s ease-out`,
}));

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: number;
  category: string;
}

interface MCQConfig {
  targetRole: string;
  techStacks: string[];
  difficulty: number;
  questionCount: number;
}

const MCQPractice: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  const [currentStep, setCurrentStep] = useState<'config' | 'quiz' | 'results'>('config');
  const [config, setConfig] = useState<MCQConfig>({
    targetRole: '',
    techStacks: [],
    difficulty: 5,
    questionCount: 10
  });
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: string]: number }>({});
  const [quizStarted, setQuizStarted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [results, setResults] = useState<{
    score: number;
    totalQuestions: number;
    correctAnswers: number;
    timeTaken: number;
    detailedResults: Array<{
      question: Question;
      selectedAnswer: number;
      isCorrect: boolean;
    }>;
  } | null>(null);

  // Mock questions data - In real app, this would come from API
  const mockQuestions: Question[] = [
    {
      id: '1',
      question: 'What is the time complexity of binary search?',
      options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
      correctAnswer: 1,
      explanation: 'Binary search has O(log n) time complexity because it eliminates half of the search space in each iteration.',
      difficulty: 3,
      category: 'Algorithms'
    },
    {
      id: '2',
      question: 'Which React hook is used for side effects?',
      options: ['useState', 'useEffect', 'useContext', 'useReducer'],
      correctAnswer: 1,
      explanation: 'useEffect is used for side effects like data fetching, subscriptions, or manually changing the DOM.',
      difficulty: 2,
      category: 'React'
    },
    {
      id: '3',
      question: 'What does SQL stand for?',
      options: ['Structured Query Language', 'Simple Query Language', 'Standard Query Language', 'System Query Language'],
      correctAnswer: 0,
      explanation: 'SQL stands for Structured Query Language, used for managing and manipulating relational databases.',
      difficulty: 1,
      category: 'Database'
    },
    {
      id: '4',
      question: 'Which design pattern ensures only one instance of a class exists?',
      options: ['Factory', 'Observer', 'Singleton', 'Strategy'],
      correctAnswer: 2,
      explanation: 'The Singleton pattern ensures that a class has only one instance and provides global access to it.',
      difficulty: 4,
      category: 'Design Patterns'
    },
    {
      id: '5',
      question: 'What is the purpose of Docker containers?',
      options: ['Code compilation', 'Application virtualization', 'Database management', 'Network routing'],
      correctAnswer: 1,
      explanation: 'Docker containers provide application virtualization, packaging applications and their dependencies into portable units.',
      difficulty: 3,
      category: 'DevOps'
    }
  ];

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

  const techStacks = [
    'JavaScript',
    'Python',
    'Java',
    'React',
    'Node.js',
    'SQL',
    'MongoDB',
    'AWS',
    'Docker',
    'Kubernetes',
    'TypeScript',
    'Angular',
    'Vue.js',
    'Spring Boot',
    'Django',
    'Flask',
    'PostgreSQL',
    'Redis',
    'GraphQL',
    'REST API'
  ];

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

  const startQuiz = () => {
    // Filter questions based on config
    const filteredQuestions = mockQuestions.filter(q => 
      config.techStacks.some(tech => q.category.toLowerCase().includes(tech.toLowerCase())) ||
      config.techStacks.length === 0
    ).slice(0, config.questionCount);
    
    setQuestions(filteredQuestions);
    setCurrentStep('quiz');
    setQuizStarted(true);
    setTimeRemaining(config.questionCount * 60); // 1 minute per question
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
  };

  const handleAnswerSelect = (questionId: string, answerIndex: number) => {
    setSelectedAnswers(prev => ({ ...prev, [questionId]: answerIndex }));
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmitQuiz = () => {
    const correctAnswers = questions.filter(q => 
      selectedAnswers[q.id] === q.correctAnswer
    ).length;
    
    const score = (correctAnswers / questions.length) * 100;
    const timeTaken = (config.questionCount * 60) - timeRemaining;
    
    const detailedResults = questions.map(q => ({
      question: q,
      selectedAnswer: selectedAnswers[q.id] ?? -1,
      isCorrect: selectedAnswers[q.id] === q.correctAnswer
    }));

    setResults({
      score,
      totalQuestions: questions.length,
      correctAnswers,
      timeTaken,
      detailedResults
    });
    
    setCurrentStep('results');
    setQuizStarted(false);
  };

  const resetQuiz = () => {
    setCurrentStep('config');
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setQuizStarted(false);
    setTimeRemaining(0);
    setResults(null);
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

              {/* Tech Stacks */}
              <FormControl fullWidth>
                <InputLabel>Tech Stacks (Optional)</InputLabel>
                <Select
                  multiple
                  value={config.techStacks}
                  onChange={(e) => handleConfigChange('techStacks', e.target.value)}
                  label="Tech Stacks (Optional)"
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {(selected as string[]).map((value) => (
                        <Chip key={value} label={value} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {techStacks.map(tech => (
                    <MenuItem key={tech} value={tech}>{tech}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Difficulty Level */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Difficulty Level: {config.difficulty}/10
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

              {/* Question Count */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Number of Questions: {config.questionCount}
                </Typography>
                <Slider
                  value={config.questionCount}
                  onChange={(_, value) => handleConfigChange('questionCount', value)}
                  min={5}
                  max={20}
                  step={5}
                  marks={[
                    { value: 5, label: '5' },
                    { value: 10, label: '10' },
                    { value: 15, label: '15' },
                    { value: 20, label: '20' }
                  ]}
                  sx={{ color: theme.palette.secondary.main }}
                />
              </Box>

              {/* Start Button */}
              <Button
                variant="contained"
                size="large"
                onClick={startQuiz}
                disabled={!config.targetRole}
                sx={{
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  py: 2,
                  fontSize: '1.1rem',
                  fontWeight: 600
                }}
              >
                Start MCQ Practice
              </Button>
            </Box>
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
                  label={currentQuestion.category}
                  size="small"
                  sx={{ background: theme.palette.secondary.main, color: 'white' }}
                />
                <Chip
                  label={`Difficulty: ${currentQuestion.difficulty}/10`}
                  size="small"
                  sx={{ 
                    background: getDifficultyColor(currentQuestion.difficulty), 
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
                value={selectedAnswers[currentQuestion.id] ?? ''}
                onChange={(e) => handleAnswerSelect(currentQuestion.id, parseInt(e.target.value))}
              >
                {currentQuestion.options.map((option, index) => (
                  <FormControlLabel
                    key={index}
                    value={index}
                    control={<Radio sx={{ color: theme.palette.primary.main }} />}
                    label={
                      <Typography variant="body1" sx={{ ml: 1, fontSize: '1rem' }}>
                        {option}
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
                      '&.Mui-checked': {
                        background: `${theme.palette.primary.main}10`,
                        borderColor: theme.palette.primary.main
                      }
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
                <Box key={result.question.id} sx={{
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
                      label={result.question.category}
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
                      {result.selectedAnswer >= 0 
                        ? result.question.options[result.selectedAnswer]
                        : 'No answer selected'
                      }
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
                        {result.question.options[result.question.correctAnswer]}
                      </Typography>
                    </Box>
                  )}
                  
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                    Explanation:
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {result.question.explanation}
                  </Typography>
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
