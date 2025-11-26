// Service for interviewers API calls

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export interface InterviewerFromDB {
  _id: string;
  name: string;
  position: string;
  expertise: string;
  skills: string[];
  created_at: string;
  updated_at: string;
}

export interface InterviewersResponse {
  success: boolean;
  data: InterviewerFromDB[];
  count: number;
}

export class FirstStepInterviewerService {
  /**
   * Get all interviewers
   */
  static async getAllInterviewers(): Promise<InterviewersResponse> {
    try {
      console.log('🔍 FirstStepInterviewerService: Fetching interviewers');
      
      const response = await fetch(`${API_BASE_URL}/firstStep/interviewers`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Interviewers data received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Failed to get interviewers:', error);
      throw error;
    }
  }

  /**
   * Get interviewer by ID
   */
  static async getInterviewerById(id: string): Promise<{ success: boolean; data: InterviewerFromDB }> {
    try {
      console.log('🔍 FirstStepInterviewerService: Fetching interviewer:', id);
      
      const response = await fetch(`${API_BASE_URL}/firstStep/interviewers/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Interviewer data received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Failed to get interviewer:', error);
      throw error;
    }
  }
}

export default FirstStepInterviewerService;

