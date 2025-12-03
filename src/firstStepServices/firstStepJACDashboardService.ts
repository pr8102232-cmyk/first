import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

export interface JACDashboardData {
  userId: string;
  userName: string;
  userEmail: string;
  subscription: string;
  totalJobsApplied: number;
  appliedJobs: Array<{
    jobId: string;
    appliedAt: string | Date;
  }>;
  lastLogin: string;
  status: 'active' | 'inactive';
}

/**
 * Fetches JAC dashboard data for all subscribed users
 * @returns Promise with array of JAC dashboard data
 */
export const getJACDashboardData = async (): Promise<JACDashboardData[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/firstStep/super-admin/jac-dashboard`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    return response.data;
  } catch (error: any) {
    console.error('Error fetching JAC dashboard data:', error);
    throw error;
  }
};

export type { JACDashboardData };

