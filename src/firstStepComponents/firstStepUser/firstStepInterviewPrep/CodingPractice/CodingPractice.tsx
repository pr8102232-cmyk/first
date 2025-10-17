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
  const navigate = useNavigate();
  
  const [currentStep, setCurrentStep] = useState<'config' | 'coding' | 'results'>('config');
  const [config, setConfig] = useState<CodingConfig>({
    targetRole: '',
    language: 'javascript',
    difficulty: 5,
    problemCount: 1
  });
  
  const [currentProblem, setCurrentProblem] = useState<CodingProblem | null>(null);
  const [userCode, setUserCode] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<Array<{
    testCase: any;
    passed: boolean;
    actualOutput?: string;
    error?: string;
  }> | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  // Mock coding problems
  const mockProblems: CodingProblem[] = [
    {
      id: '1',
      title: 'Two Sum',
      description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.

Example 1:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].

Example 2:
Input: nums = [3,2,4], target = 6
Output: [1,2]

Example 3:
Input: nums = [3,3], target = 6
Output: [0,1]`,
      difficulty: 2,
      category: 'Arrays',
      language: 'javascript',
      starterCode: `function twoSum(nums, target) {
    // Your code here
    return [];
}`,
      testCases: [
        {
          input: '[2,7,11,15], 9',
          expectedOutput: '[0,1]',
          description: 'Basic two sum case'
        },
        {
          input: '[3,2,4], 6',
          expectedOutput: '[1,2]',
          description: 'Different indices'
        },
        {
          input: '[3,3], 6',
          expectedOutput: '[0,1]',
          description: 'Same numbers'
        }
      ],
      hints: [
        'Use a hash map to store numbers and their indices',
        'For each number, check if target - number exists in the map',
        'Return the indices when you find a match'
      ],
      timeLimit: 30
    },
    {
      id: '2',
      title: 'Valid Parentheses',
      description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

Example 1:
Input: s = "()"
Output: true

Example 2:
Input: s = "()[]{}"
Output: true

Example 3:
Input: s = "(]"
Output: false`,
      difficulty: 3,
      category: 'Stack',
      language: 'javascript',
      starterCode: `function isValid(s) {
    // Your code here
    return false;
}`,
      testCases: [
        {
          input: '"()"',
          expectedOutput: 'true',
          description: 'Simple parentheses'
        },
        {
          input: '"()[]{}"',
          expectedOutput: 'true',
          description: 'Multiple bracket types'
        },
        {
          input: '"(]"',
          expectedOutput: 'false',
          description: 'Invalid combination'
        }
      ],
      hints: [
        'Use a stack to keep track of opening brackets',
        'When you encounter a closing bracket, check if it matches the top of the stack',
        'The string is valid if the stack is empty at the end'
      ],
      timeLimit: 25
    },
    {
      id: '3',
      title: 'Binary Tree Inorder Traversal',
      description: `Given the root of a binary tree, return the inorder traversal of its nodes' values.

Example 1:
Input: root = [1,null,2,3]
Output: [1,3,2]

Example 2:
Input: root = []
Output: []

Example 3:
Input: root = [1]
Output: [1]`,
      difficulty: 4,
      category: 'Tree',
      language: 'javascript',
      starterCode: `function inorderTraversal(root) {
    // Your code here
    return [];
}`,
      testCases: [
        {
          input: '[1,null,2,3]',
          expectedOutput: '[1,3,2]',
          description: 'Basic tree traversal'
        },
        {
          input: '[]',
          expectedOutput: '[]',
          description: 'Empty tree'
        },
        {
          input: '[1]',
          expectedOutput: '[1]',
          description: 'Single node'
        }
      ],
      hints: [
        'Inorder traversal: left -> root -> right',
        'Use recursion or a stack for iterative approach',
        'Handle null nodes properly'
      ],
      timeLimit: 35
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

  const handleConfigChange = (field: keyof CodingConfig, value: any) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const startCoding = () => {
    // Filter problems based on config
    const filteredProblems = mockProblems.filter(p => 
      p.language === config.language &&
      Math.abs(p.difficulty - config.difficulty) <= 2
    );
    
    if (filteredProblems.length === 0) {
      alert('No problems found for the selected criteria. Please adjust your settings.');
      return;
    }
    
    const problem = filteredProblems[0]; // For now, just take the first one
    setCurrentProblem(problem);
    setUserCode(problem.starterCode);
    setCurrentStep('coding');
    setTimeRemaining(problem.timeLimit * 60);
    setTestResults(null);
    setShowHints(false);
    setShowSolution(false);
  };

  const runCode = async () => {
    if (!currentProblem) return;
    
    setIsRunning(true);
    
    // Simulate code execution
    setTimeout(() => {
      const results = currentProblem.testCases.map(testCase => {
        // This is a mock implementation - in real app, you'd send code to backend
        const mockPassed = Math.random() > 0.3; // 70% chance of passing for demo
        return {
          testCase,
          passed: mockPassed,
          actualOutput: mockPassed ? testCase.expectedOutput : 'Error: Wrong output',
          error: mockPassed ? undefined : 'Test case failed'
        };
      });
      
      setTestResults(results);
      setIsRunning(false);
    }, 2000);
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
    if (difficulty <= 2) return '#10b981';
    if (difficulty <= 4) return '#f59e0b';
    return '#ef4444';
  };

  const copyCode = () => {
    navigator.clipboard.writeText(userCode);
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
              Coding Practice Setup
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Configure your coding challenge to match your target role and skill level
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

              {/* Problem Count */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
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

              {/* Start Button */}
              <Button
                variant="contained"
                size="large"
                onClick={startCoding}
                disabled={!config.targetRole}
                sx={{
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  py: 2,
                  fontSize: '1.1rem',
                  fontWeight: 600
                }}
              >
                Start Coding Challenge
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
        p: { xs: 2, md: 4 }
      }}>
        <Box sx={{ maxWidth: '1400px', mx: 'auto' }}>
          
          {/* Header */}
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.primary.main }}>
                {currentProblem.title}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Chip
                  label={currentProblem.category}
                  sx={{ background: theme.palette.secondary.main, color: 'white' }}
                />
                <Chip
                  label={`Difficulty: ${currentProblem.difficulty}/10`}
                  sx={{ 
                    background: getDifficultyColor(currentProblem.difficulty), 
                    color: 'white' 
                  }}
                />
                <Chip
                  label={formatTime(timeRemaining)}
                  sx={{ 
                    background: timeRemaining < 300 ? '#ef4444' : theme.palette.primary.main, 
                    color: 'white' 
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

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 3 }}>
            
            {/* Problem Description */}
            <StyledCard sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  Problem Description
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Toggle Hints">
                    <IconButton onClick={() => setShowHints(!showHints)}>
                      {showHints ? <EyeOff size={20} /> : <Lightbulb size={20} />}
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
              
              <Typography variant="body1" sx={{ mb: 3, whiteSpace: 'pre-line', lineHeight: 1.6 }}>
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
            <StyledCard sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  Code Editor
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Copy Code">
                    <IconButton onClick={copyCode}>
                      <Copy size={20} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Reset Code">
                    <IconButton onClick={resetProblem}>
                      <RotateCcw size={20} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
              
              <CodeEditor sx={{ p: 0 }}>
                <textarea
                  value={userCode}
                  onChange={(e) => setUserCode(e.target.value)}
                  placeholder="Write your code here..."
                  style={{ 
                    width: '100%',
                    minHeight: '400px',
                    resize: 'vertical',
                    outline: 'none',
                    border: 'none',
                    background: 'transparent',
                    color: 'inherit',
                    fontFamily: 'inherit',
                    fontSize: 'inherit',
                    lineHeight: 'inherit',
                    padding: '16px'
                  }}
                />
              </CodeEditor>

              {/* Action Buttons */}
              <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                <Button
                  variant="contained"
                  startIcon={<Play size={20} />}
                  onClick={runCode}
                  disabled={isRunning}
                  sx={{
                    background: theme.palette.secondary.main,
                    '&:hover': { background: theme.palette.secondary.dark }
                  }}
                >
                  {isRunning ? 'Running...' : 'Run Code'}
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleSubmitCode}
                  disabled={isRunning}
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
