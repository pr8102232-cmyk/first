import axios from 'axios';

// Get API URL from environment or use default
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

export interface GenerateProblemConfig {
  language: string;
  difficulty: number;
  targetRole?: string;
  category?: string;
  userId?: string;
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  description: string;
}

export interface CodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: number;
  category: string;
  language: string;
  starterCode: string;
  testCases: TestCase[];
  hints: string[];
  timeLimit: number;
}

export interface ExecuteCodeRequest {
  code: string;
  language: string;
  testCases: TestCase[];
}

export interface TestResult {
  testCase: TestCase;
  passed: boolean;
  actualOutput?: string;
  error?: string;
  executionTime?: number;
}

export interface SubmitSolutionRequest {
  problemId: string;
  code: string;
  language: string;
  userId: string;
}

export interface CodeSubmission {
  id: string;
  allTestsPassed: boolean;
  testResults: TestResult[];
  score: number;
  totalExecutionTime: number;
}

class FirstStepCodingPracticeService {
  
  /**
   * Generate a new coding problem
   */
  async generateProblem(config: GenerateProblemConfig): Promise<CodingProblem> {
    try {
      console.log('Generating problem with config:', config);
      
      const response = await axios.post(`${API_BASE_URL}/api/code-practice/generate`, config);
      
      if (response.data.success) {
        return response.data.problem;
      } else {
        throw new Error(response.data.message || 'Failed to generate problem');
      }
    } catch (error: any) {
      console.error('Failed to generate problem:', error);
      const message = error.response?.data?.message || error.message || 'Failed to generate problem';
      throw new Error(message);
    }
  }
  
  /**
   * Execute code with test cases
   */
  async executeCode(request: ExecuteCodeRequest): Promise<TestResult[]> {
    try {
      console.log('Executing code:', { language: request.language, testCases: request.testCases.length });
      
      const response = await axios.post(`${API_BASE_URL}/api/code-practice/execute`, request);
      
      if (response.data.success) {
        return response.data.results;
      } else {
        throw new Error(response.data.message || 'Failed to execute code');
      }
    } catch (error: any) {
      console.error('Failed to execute code:', error);
      const message = error.response?.data?.message || error.message || 'Failed to execute code';
      throw new Error(message);
    }
  }
  
  /**
   * Submit a solution
   */
  async submitSolution(request: SubmitSolutionRequest): Promise<CodeSubmission> {
    try {
      console.log('Submitting solution:', { problemId: request.problemId, language: request.language });
      
      const response = await axios.post(`${API_BASE_URL}/api/code-practice/submit`, request);
      
      if (response.data.success) {
        return response.data.submission;
      } else {
        throw new Error(response.data.message || 'Failed to submit solution');
      }
    } catch (error: any) {
      console.error('Failed to submit solution:', error);
      const message = error.response?.data?.message || error.message || 'Failed to submit solution';
      throw new Error(message);
    }
  }
  
  /**
   * Get submission history for a user
   */
  async getHistory(userId: string, limit: number = 50): Promise<any[]> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/code-practice/history`, {
        userId,
        limit
      });
      
      if (response.data.success) {
        return response.data.submissions;
      } else {
        throw new Error(response.data.message || 'Failed to get history');
      }
    } catch (error: any) {
      console.error('Failed to get history:', error);
      const message = error.response?.data?.message || error.message || 'Failed to get history';
      throw new Error(message);
    }
  }
  
  /**
   * Get statistics for a user
   */
  async getStatistics(userId: string): Promise<any> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/code-practice/stats`, {
        userId
      });
      
      if (response.data.success) {
        return response.data.stats;
      } else {
        throw new Error(response.data.message || 'Failed to get statistics');
      }
    } catch (error: any) {
      console.error('Failed to get statistics:', error);
      const message = error.response?.data?.message || error.message || 'Failed to get statistics';
      throw new Error(message);
    }
  }
  
  /**
   * Get problem by ID
   */
  async getProblemById(problemId: string): Promise<CodingProblem> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/code-practice/problem`, {
        problemId
      });
      
      if (response.data.success) {
        return response.data.problem;
      } else {
        throw new Error(response.data.message || 'Failed to get problem');
      }
    } catch (error: any) {
      console.error('Failed to get problem:', error);
      const message = error.response?.data?.message || error.message || 'Failed to get problem';
      throw new Error(message);
    }
  }
}

export default new FirstStepCodingPracticeService();


