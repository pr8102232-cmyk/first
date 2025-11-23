import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

interface AICDashboardData {
  name: string;
  subscription: string;
  jobsAppliedToday: number;
  totalResponses: number;
  aicName: string;
  lastLogin: string;
  status: 'active' | 'inactive';
}

/**
 * Fetches AIC dashboard data for a specific date
 * @param date - Date in YYYY-MM-DD format (EST timezone)
 * @returns Promise with array of AIC dashboard data
 */
export const getAICDashboardData = async (date: string): Promise<AICDashboardData[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/firstStep/super-admin/aic-dashboard`, {
      params: { date },
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    return response.data;
  } catch (error) {
    console.error('Error fetching AIC dashboard data:', error);
    
    // Return mock data for development/testing if API fails
    if (import.meta.env.DEV) {
      return getMockAICDashboardData();
    }
    
    throw error;
  }
};

/**
 * Mock data for development/testing
 */
const getMockAICDashboardData = (): AICDashboardData[] => {
  return [
    {
      name: 'John Doe',
      subscription: 'Premium Plan',
      jobsAppliedToday: 15,
      totalResponses: 45,
      aicName: 'Sarah Johnson',
      lastLogin: new Date().toISOString(),
      status: 'active',
    },
    {
      name: 'Jane Smith',
      subscription: 'Essentials',
      jobsAppliedToday: 8,
      totalResponses: 23,
      aicName: 'Michael Brown',
      lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      status: 'active',
    },
    {
      name: 'Robert Johnson',
      subscription: 'Normal Plan',
      jobsAppliedToday: 5,
      totalResponses: 12,
      aicName: 'Sarah Johnson',
      lastLogin: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
    },
    {
      name: 'Emily Davis',
      subscription: 'Free',
      jobsAppliedToday: 2,
      totalResponses: 5,
      aicName: 'Michael Brown',
      lastLogin: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      status: 'inactive',
    },
    {
      name: 'Michael Wilson',
      subscription: 'Premium Plan',
      jobsAppliedToday: 12,
      totalResponses: 38,
      aicName: 'Sarah Johnson',
      lastLogin: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      status: 'active',
    },
    {
      name: 'Sarah Martinez',
      subscription: 'Elite',
      jobsAppliedToday: 9,
      totalResponses: 27,
      aicName: 'Lisa Anderson',
      lastLogin: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      status: 'active',
    },
    {
      name: 'David Taylor',
      subscription: 'Normal Plan',
      jobsAppliedToday: 4,
      totalResponses: 10,
      aicName: 'Michael Brown',
      lastLogin: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
      status: 'inactive',
    },
    {
      name: 'Jennifer Anderson',
      subscription: 'Premium Plan',
      jobsAppliedToday: 18,
      totalResponses: 52,
      aicName: 'Sarah Johnson',
      lastLogin: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      status: 'active',
    },
    {
      name: 'Christopher Thomas',
      subscription: 'Essentials',
      jobsAppliedToday: 7,
      totalResponses: 19,
      aicName: 'Lisa Anderson',
      lastLogin: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      status: 'active',
    },
    {
      name: 'Amanda Jackson',
      subscription: 'Free',
      jobsAppliedToday: 1,
      totalResponses: 3,
      aicName: 'Michael Brown',
      lastLogin: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
      status: 'inactive',
    },
    {
      name: 'Matthew White',
      subscription: 'Elite',
      jobsAppliedToday: 16,
      totalResponses: 48,
      aicName: 'Sarah Johnson',
      lastLogin: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      status: 'active',
    },
    {
      name: 'Jessica Harris',
      subscription: 'Normal Plan',
      jobsAppliedToday: 6,
      totalResponses: 15,
      aicName: 'Lisa Anderson',
      lastLogin: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      status: 'active',
    },
  ];
};

export type { AICDashboardData };

