import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

export interface MCQQuestion {
  _id: string;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  techStack: string;
  difficultyLevel: number;
}

export interface MCQAnswer {
  questionId: string;
  selectedAnswer: 'A' | 'B' | 'C' | 'D';
  timeTaken?: number;
}

export interface MCQSubmitResponse {
  success: boolean;
  results: Array<{
    questionId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation?: string;
  }>;
  summary: {
    totalQuestions: number;
    correctAnswers: number;
    incorrectAnswers: number;
    score: number;
    sessionId?: string;
  };
}

export interface MCQHistory {
  _id: string;
  questionId: {
    question: string;
    options: {
      A: string;
      B: string;
      C: string;
      D: string;
    };
    correctAnswer: string;
  };
  selectedAnswer: string;
  isCorrect: boolean;
  techStack: string;
  difficultyLevel: number;
  timeTaken?: number;
  attemptedAt: Date;
}

export interface MCQStats {
  overall: {
    totalAttempts: number;
    correctAnswers: number;
    incorrectAnswers: number;
    accuracy: number;
    averageTime: number;
  };
  byTechStack: Array<{
    techStack: string;
    totalAttempts: number;
    correctAnswers: number;
    incorrectAnswers: number;
    accuracy: number;
    averageTime: number;
  }>;
}

export interface QuestionCount {
  techStack: string;
  total: number;
  byDifficulty: {
    easy: number;
    medium: number;
    hard: number;
  };
}

class MCQPracticeService {
  
  /**
   * Get list of available tech stacks
   */
  async getTechStacks(): Promise<string[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/mcq-practice/tech-stacks`);
      return response.data.techStacks || [];
    } catch (error: any) {
      console.error('Error fetching tech stacks:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch tech stacks');
    }
  }

  /**
   * Get list of available target roles
   */
  async getTargetRoles(): Promise<string[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/mcq-practice/target-roles`);
      return response.data.targetRoles || [];
    } catch (error: any) {
      console.error('Error fetching target roles:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch target roles');
    }
  }

  /**
   * Get MCQ questions based on filters
   * Supports both single tech stack and multiple tech stacks
   * Supports filtering by target roles
   */
  async getQuestions(params: {
    techStack?: string; // Single tech stack (deprecated, use techStacks)
    techStacks?: string[]; // Multiple tech stacks (recommended)
    targetRole?: string; // Single target role
    targetRoles?: string[]; // Multiple target roles
    difficultyLevel?: number;
    count?: number;
    userId?: string;
    excludeAnswered?: boolean; // Set to true to exclude previously answered questions
  }): Promise<MCQQuestion[]> {
    try {
      console.log('📡 Service sending request:', {
        url: `${API_BASE_URL}/api/mcq-practice/questions`,
        params,
        count: params.count,
        countType: typeof params.count
      });
      
      const response = await axios.post(`${API_BASE_URL}/api/mcq-practice/questions`, params);
      
      console.log('📡 Service received response:', {
        questionCount: response.data.questions?.length,
        fullResponse: response.data
      });
      
      return response.data.questions || [];
    } catch (error: any) {
      console.error('Error fetching questions:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch questions');
    }
  }

  /**
   * Submit MCQ answers
   */
  async submitAnswers(params: {
    userId: string;
    answers: MCQAnswer[];
    sessionId?: string;
  }): Promise<MCQSubmitResponse> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/mcq-practice/submit`, params);
      return response.data;
    } catch (error: any) {
      console.error('Error submitting answers:', error);
      throw new Error(error.response?.data?.message || 'Failed to submit answers');
    }
  }

  /**
   * Get user's MCQ practice history
   */
  async getUserHistory(userId: string, techStack?: string, limit?: number): Promise<MCQHistory[]> {
    try {
      const body: any = { userId };
      if (techStack) body.techStack = techStack;
      if (limit) body.limit = limit;
      
      const response = await axios.post(
        `${API_BASE_URL}/api/mcq-practice/history`,
        body
      );
      return response.data.history || [];
    } catch (error: any) {
      console.error('Error fetching history:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch history');
    }
  }

  /**
   * Get user's MCQ practice statistics
   */
  async getUserStats(userId: string): Promise<MCQStats> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/mcq-practice/stats`, {
        userId
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching stats:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch statistics');
    }
  }

  /**
   * Get question counts by tech stack
   */
  async getQuestionCounts(): Promise<QuestionCount[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/mcq-practice/question-count`);
      return response.data.counts || [];
    } catch (error: any) {
      console.error('Error fetching question counts:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch question counts');
    }
  }

  /**
   * Get concept explanation for an MCQ question
   */
  async learnConcept(params: {
    question: string;
    options: {
      A: string;
      B: string;
      C: string;
      D: string;
    };
    techStack: string;
    role?: string;
    correctAnswer?: string;
    userSelectedAnswer?: string;
  }): Promise<{ explanation: string; tokenUsage?: { promptTokens: number; completionTokens: number; totalTokens: number } }> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/mcq-practice/learn-concept`, params);
      return {
        explanation: response.data.explanation,
        tokenUsage: response.data.tokenUsage
      };
    } catch (error: any) {
      console.error('Error fetching concept explanation:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch concept explanation');
    }
  }
}

export default new MCQPracticeService();

