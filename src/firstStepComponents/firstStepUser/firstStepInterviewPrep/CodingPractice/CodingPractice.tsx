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
  Alert,
  IconButton,
  Tooltip,
  Divider,
  Paper,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  useMediaQuery,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  ArrowLeft,
  Play,
  RotateCcw,
  Code,
  Target,
  Brain,
  CheckCircle,
  XCircle,
  Lightbulb,
  Copy,
  Download,
  Eye,
  EyeOff
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import firstStepCodingPracticeService from '../../../../firstStepServices/firstStepCodingPracticeService';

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

const CodeEditor = styled(Paper)(({ theme }) => ({
  background: '#1e293b',
  color: '#e2e8f0',
  fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
  fontSize: '14px',
  lineHeight: '1.5',
  padding: '16px',
  borderRadius: '8px',
  border: '1px solid #334155',
  minHeight: '300px',
  '&:focus-within': {
    borderColor: theme.palette.primary.main,
    boxShadow: `0 0 0 2px ${theme.palette.primary.main}20`
  }
}));

interface CodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: number;
  category: string;
  language: string;
  starterCode: string;
  testCases: Array<{
    input: string;
    expectedOutput: string;
    description: string;
  }>;
  hints: string[];
  timeLimit: number; // in minutes
}

interface CodingConfig {
  targetRole: string;
  language: string;
  difficulty: number;
  problemCount: number;
}

const CodingPractice: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  
  // Get user from Redux store
  const user = useSelector((state: any) => state.firstStepReducer?.user);
  const userId = user?.id || user?.user_id || user?._id || user?.userId || 'guest';
  
  const [currentStep, setCurrentStep] = useState<'config' | 'coding' | 'results'>('config');
  const [config, setConfig] = useState<CodingConfig>({
    targetRole: '',
    language: 'javascript',
    difficulty: 3,
    problemCount: 1
  });
  
  const [problemSet, setProblemSet] = useState<CodingProblem[]>([]);
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [currentProblem, setCurrentProblem] = useState<CodingProblem | null>(null);
  const [userCode, setUserCode] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState({ current: 0, total: 0 });
  const [testResults, setTestResults] = useState<Array<{
    testCase: any;
    passed: boolean;
    actualOutput?: string;
    error?: string;
  }> | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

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

  const languages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' },
    { value: 'typescript', label: 'TypeScript' }
  ];

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (currentStep === 'coding' && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleSubmitCode();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [currentStep, timeRemaining]);

  // Sync code when problem changes
  useEffect(() => {
    if (currentProblem && currentStep === 'coding') {
      console.log('🔄 Problem changed, updating code to:', currentProblem.title);
      setUserCode(currentProblem.starterCode);
    }
  }, [currentProblemIndex, currentProblem?.id]);

  const handleConfigChange = (field: keyof CodingConfig, value: any) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const startCoding = async () => {
    try {
      setIsGenerating(true);
      setErrorMessage('');
      setGenerationProgress({ current: 0, total: config.problemCount });
      
      console.log('Generating problems with config:', config);
      console.log(`Difficulty: ${config.difficulty}, Problem Count: ${config.problemCount}`);
      
      const problems: CodingProblem[] = [];
      
      // Generate multiple problems based on problemCount
      for (let i = 0; i < config.problemCount; i++) {
        try {
          setGenerationProgress({ current: i + 1, total: config.problemCount });
          console.log(`Generating problem ${i + 1}/${config.problemCount}...`);
          
          const problem = await firstStepCodingPracticeService.generateProblem({
            language: config.language,
            difficulty: config.difficulty,
            targetRole: config.targetRole,
            userId
          });
          
          problems.push(problem);
          console.log(`Problem ${i + 1} generated:`, problem.title);
        } catch (error) {
          console.error(`Failed to generate problem ${i + 1}:`, error);
          // Continue generating other problems even if one fails
        }
      }
      
      if (problems.length === 0) {
        throw new Error('Failed to generate any problems. Please try again.');
      }
      
      console.log(`Successfully generated ${problems.length} problems`);
      
      // Set up the problem set
      setProblemSet(problems);
      setCurrentProblemIndex(0);
      setCurrentProblem(problems[0]);
      setUserCode(problems[0].starterCode);
      setCurrentStep('coding');
      setTimeRemaining(problems[0].timeLimit * 60);
      setTestResults(null);
      setShowHints(false);
      setShowSolution(false);
      
    } catch (error: any) {
      console.error('Error generating problems:', error);
      setErrorMessage(error.message || 'Failed to generate problems. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };
  
  const goToNextProblem = () => {
    console.log('🔄 Going to next problem...');
    console.log('Current index:', currentProblemIndex);
    console.log('Problem set length:', problemSet.length);
    
    if (currentProblemIndex < problemSet.length - 1) {
      const nextIndex = currentProblemIndex + 1;
      const nextProblem = problemSet[nextIndex];
      
      console.log('✅ Moving to index:', nextIndex);
      console.log('Next problem:', nextProblem.title);
      
      setCurrentProblemIndex(nextIndex);
      setCurrentProblem(nextProblem);
      setUserCode(nextProblem.starterCode);
      setTimeRemaining(nextProblem.timeLimit * 60);
      setTestResults(null);
      setShowHints(false);
      setShowSolution(false);
    } else {
      console.log('⚠️ Already at last problem');
    }
  };
  
  const goToPreviousProblem = () => {
    console.log('🔄 Going to previous problem...');
    console.log('Current index:', currentProblemIndex);
    
    if (currentProblemIndex > 0) {
      const prevIndex = currentProblemIndex - 1;
      const prevProblem = problemSet[prevIndex];
      
      console.log('✅ Moving to index:', prevIndex);
      console.log('Previous problem:', prevProblem.title);
      
      setCurrentProblemIndex(prevIndex);
      setCurrentProblem(prevProblem);
      setUserCode(prevProblem.starterCode);
      setTimeRemaining(prevProblem.timeLimit * 60);
      setTestResults(null);
      setShowHints(false);
      setShowSolution(false);
    } else {
      console.log('⚠️ Already at first problem');
    }
  };

  const runCode = async () => {
    if (!currentProblem) return;
    
    try {
      setIsRunning(true);
      setErrorMessage('');
      
      console.log('Executing code...');
      
      // Call API to execute code
      const results = await firstStepCodingPracticeService.executeCode({
        code: userCode,
        language: config.language,
        testCases: currentProblem.testCases
      });
      
      console.log('Execution results:', results);
      
      setTestResults(results);
      
    } catch (error: any) {
      console.error('Error executing code:', error);
      setErrorMessage(error.message || 'Failed to execute code. Please try again.');
      setTestResults([{
        testCase: currentProblem.testCases[0],
        passed: false,
        error: error.message || 'Execution failed'
      }]);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitCode = () => {
    runCode();
  };

  const resetProblem = () => {
    if (currentProblem) {
      setUserCode(currentProblem.starterCode);
      setTestResults(null);
      setShowHints(false);
      setShowSolution(false);
      setTimeRemaining(currentProblem.timeLimit * 60);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 2) return '#10b981'; // Easy (1-2) - Green
    if (difficulty <= 3) return '#f59e0b'; // Medium (3) - Orange
    return '#ef4444'; // Hard (4-5) - Red
  };

  const copyCode = () => {
    navigator.clipboard.writeText(userCode);
  };

  if (currentStep === 'config') {
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
        p: { xs: 2, sm: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '800px', mx: 'auto' }}>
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
              Coding Practice Setup
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' } }}>
              Configure your coding challenge to match your target role and skill level
            </Typography>
          </Box>

          <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 3, md: 4 } }}>
              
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

              {/* Programming Language */}
              <FormControl fullWidth>
                <InputLabel>Programming Language</InputLabel>
                <Select
                  value={config.language}
                  onChange={(e) => handleConfigChange('language', e.target.value)}
                  label="Programming Language"
                >
                  {languages.map(lang => (
                    <MenuItem key={lang.value} value={lang.value}>{lang.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Difficulty Level */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                  Difficulty Level: {config.difficulty}/5
                </Typography>
                <Slider
                  value={config.difficulty}
                  onChange={(_, value) => handleConfigChange('difficulty', value)}
                  min={1}
                  max={5}
                  step={1}
                  marks={[
                    { value: 1, label: 'Easy' },
                    { value: 3, label: 'Medium' },
                    { value: 5, label: 'Hard' }
                  ]}
                  sx={{ color: theme.palette.primary.main }}
                />
              </Box>

              {/* Problem Count */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                  Number of Problems: {config.problemCount}
                </Typography>
                <Slider
                  value={config.problemCount}
                  onChange={(_, value) => handleConfigChange('problemCount', value)}
                  min={1}
                  max={5}
                  step={1}
                  marks={[
                    { value: 1, label: '1' },
                    { value: 3, label: '3' },
                    { value: 5, label: '5' }
                  ]}
                  sx={{ color: theme.palette.secondary.main }}
                />
              </Box>

              {/* Error Message */}
              {errorMessage && (
                <Alert severity="error" onClose={() => setErrorMessage('')}>
                  {errorMessage}
                </Alert>
              )}

              {/* Start Button */}
              <Button
                variant="contained"
                size="large"
                onClick={startCoding}
                disabled={!config.targetRole || isGenerating}
                sx={{
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  py: { xs: 1.5, sm: 2 },
                  fontSize: { xs: '0.875rem', sm: '1rem', md: '1.1rem' },
                  fontWeight: 600,
                  width: { xs: '100%', sm: 'auto' }
                }}
                fullWidth={isMobile}
              >
                {isGenerating ? (
                  <>
                    <CircularProgress size={18} sx={{ color: 'white', mr: 1 }} />
                    {config.problemCount > 1 
                      ? `Generating Problems... (${generationProgress.current}/${generationProgress.total})`
                      : 'Generating Problem...'}
                  </>
                ) : (
                  'Start Coding Challenge'
                )}
              </Button>
            </Box>
          </StyledCard>
        </Box>
      </Box>
    );
  }

  if (currentStep === 'coding' && currentProblem) {
    const progress = ((currentProblem.timeLimit * 60 - timeRemaining) / (currentProblem.timeLimit * 60)) * 100;

    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
        p: { xs: 1, sm: 2, md: 4 }
      }}>
        <Box sx={{ maxWidth: '1400px', mx: 'auto' }}>
          
          {/* Header */}
          <Box sx={{ mb: { xs: 2, md: 3 } }}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 2, gap: { xs: 1, sm: 0 } }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.primary.main, fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2.125rem' } }}>
                  {currentProblem.title}
                </Typography>
                {problemSet.length > 1 && (
                  <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Problem {currentProblemIndex + 1} of {problemSet.length}
                  </Typography>
                )}
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: { xs: 1, sm: 2 }, mt: { xs: 1, sm: 0 } }}>
                {problemSet.length > 1 && (
                  <>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={goToPreviousProblem}
                      disabled={currentProblemIndex === 0}
                      sx={{ minWidth: { xs: 80, sm: 100 }, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                    >
                      ← Previous
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={goToNextProblem}
                      disabled={currentProblemIndex === problemSet.length - 1}
                      sx={{ minWidth: { xs: 80, sm: 100 }, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                    >
                      Next →
                    </Button>
                  </>
                )}
                <Chip
                  label={currentProblem.category}
                  sx={{ background: theme.palette.secondary.main, color: 'white', fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                />
                <Chip
                  label={`Difficulty: ${currentProblem.difficulty}/5`}
                  sx={{ 
                    background: getDifficultyColor(currentProblem.difficulty), 
                    color: 'white',
                    fontSize: { xs: '0.7rem', sm: '0.75rem' }
                  }}
                />
                <Chip
                  label={formatTime(timeRemaining)}
                  sx={{ 
                    background: timeRemaining < 300 ? '#ef4444' : theme.palette.primary.main, 
                    color: 'white',
                    fontSize: { xs: '0.7rem', sm: '0.75rem' }
                  }}
                />
              </Box>
            </Box>
            
            <LinearProgress
              variant="determinate"
              value={progress}
              sx={{
                height: 6,
                borderRadius: 3,
                backgroundColor: '#e2e8f0',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 3,
                  background: timeRemaining < 300 ? '#ef4444' : theme.palette.primary.main
                }
              }}
            />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: { xs: 2, md: 3 } }}>
            
            {/* Problem Description */}
            <StyledCard key={`problem-desc-${currentProblem?.id || currentProblemIndex}`} sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: { xs: 2, md: 3 } }}>
                <Typography variant="h5" sx={{ fontWeight: 600, fontSize: { xs: '1.125rem', sm: '1.25rem', md: '1.5rem' } }}>
                  Problem Description
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Toggle Hints">
                    <IconButton onClick={() => setShowHints(!showHints)} size="small">
                      {showHints ? <EyeOff size={18} /> : <Lightbulb size={18} />}
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
              
              <Typography variant="body1" sx={{ mb: { xs: 2, md: 3 }, whiteSpace: 'pre-line', lineHeight: 1.6, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                {currentProblem.description}
              </Typography>

              {showHints && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Hints:
                  </Typography>
                  {currentProblem.hints.map((hint, index) => (
                    <Alert key={index} severity="info" sx={{ mb: 1 }}>
                      {index + 1}. {hint}
                    </Alert>
                  ))}
                </Box>
              )}

              {/* Test Cases */}
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Test Cases:
                </Typography>
                {currentProblem.testCases.map((testCase, index) => (
                  <Box key={index} sx={{ mb: 2, p: 2, background: '#f8fafc', borderRadius: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                      Test Case {index + 1}: {testCase.description}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Input:</strong> {testCase.input}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Expected Output:</strong> {testCase.expectedOutput}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </StyledCard>

            {/* Code Editor */}
            <StyledCard key={`code-section-${currentProblem?.id || currentProblemIndex}`} sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: { xs: 2, md: 3 } }}>
                <Typography variant="h5" sx={{ fontWeight: 600, fontSize: { xs: '1.125rem', sm: '1.25rem', md: '1.5rem' } }}>
                  Code Editor
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Copy Code">
                    <IconButton onClick={copyCode} size="small">
                      <Copy size={18} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Reset Code">
                    <IconButton onClick={resetProblem} size="small">
                      <RotateCcw size={18} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
              
              <CodeEditor sx={{ p: 0, minHeight: { xs: '300px', sm: '400px' } }}>
                <textarea
                  key={`code-editor-${currentProblem?.id || currentProblemIndex}`}
                  value={userCode}
                  onChange={(e) => setUserCode(e.target.value)}
                  placeholder="Write your code here..."
                  style={{ 
                    width: '100%',
                    minHeight: 'inherit',
                    resize: 'vertical',
                    outline: 'none',
                    border: 'none',
                    background: 'transparent',
                    color: 'inherit',
                    fontFamily: 'inherit',
                    fontSize: '14px',
                    lineHeight: 'inherit',
                    padding: '16px'
                  }}
                />
              </CodeEditor>

              {/* Error Message */}
              {errorMessage && (
                <Alert severity="error" onClose={() => setErrorMessage('')} sx={{ mt: 2 }}>
                  {errorMessage}
                </Alert>
              )}

              {/* Action Buttons */}
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, mt: 3 }}>
                <Button
                  variant="contained"
                  startIcon={isRunning ? <CircularProgress size={14} sx={{ color: 'white' }} /> : <Play size={18} />}
                  onClick={runCode}
                  disabled={isRunning}
                  sx={{
                    background: theme.palette.secondary.main,
                    '&:hover': { background: theme.palette.secondary.dark },
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    py: { xs: 1.5, sm: 1.5 }
                  }}
                  fullWidth={isMobile}
                >
                  {isRunning ? 'Running...' : 'Run Code'}
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleSubmitCode}
                  disabled={isRunning}
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 1.5 } }}
                  fullWidth={isMobile}
                >
                  Submit Solution
                </Button>
              </Box>

              {/* Test Results */}
              {testResults && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Test Results:
                  </Typography>
                  {testResults.map((result, index) => (
                    <Box key={index} sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 2,
                      mb: 1,
                      borderRadius: 2,
                      background: result.passed ? '#f0fdf4' : '#fef2f2',
                      border: `1px solid ${result.passed ? '#10b981' : '#ef4444'}`
                    }}>
                      {result.passed ? (
                        <CheckCircle size={20} color="#10b981" />
                      ) : (
                        <XCircle size={20} color="#ef4444" />
                      )}
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          Test Case {index + 1}: {result.passed ? 'PASSED' : 'FAILED'}
                        </Typography>
                        {result.error && (
                          <Typography variant="body2" color="error">
                            {result.error}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  ))}
                  
                  <Box sx={{ mt: 2 }}>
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
                </Box>
              )}
            </StyledCard>
          </Box>
        </Box>
      </Box>
    );
  }

  return null;
};

export default CodingPractice;
