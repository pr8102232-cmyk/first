// Service for overdue payments API calls

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export interface OverduePaymentUser {
  user_id: string;
  userName: string;
  email: string;
  subscriptionType: string;
  startDate: Date;
  totalPaid: number;
  amountOwed: number;
  overdueDays: number;
  paymentStatus: string;
  reminderStatus?: string;
}

export interface OverduePaymentsResponse {
  success: boolean;
  overdueUsers: OverduePaymentUser[];
  count: number;
}

export interface UserOverdueStatusResponse {
  success: boolean;
  isOverdue: boolean;
  overdueDays?: number;
  totalPaid?: number;
  amountOwed?: number;
  paymentStatus?: string;
  showBanner?: boolean;
  message?: string;
  daysSinceStart?: number;
}

export class FirstStepOverduePaymentsService {
  /**
   * Get all overdue payment users
   */
  static async getOverduePayments(): Promise<OverduePaymentsResponse> {
    try {
      console.log('🔍 FirstStepOverduePaymentsService: Fetching overdue payments');
      
      const response = await fetch(`${API_BASE_URL}/firstStep/overdue-payments`, {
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
      console.log('✅ Overdue payments data received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Failed to get overdue payments:', error);
      throw error;
    }
  }

  /**
   * Get overdue status for a specific user
   */
  static async getUserOverdueStatus(userId: string): Promise<UserOverdueStatusResponse> {
    try {
      console.log('🔍 FirstStepOverduePaymentsService: Fetching overdue status for user:', userId);
      
      const response = await fetch(`${API_BASE_URL}/firstStep/overdue-payments/user?user_id=${userId}`, {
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
      console.log('✅ User overdue status received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Failed to get user overdue status:', error);
      throw error;
    }
  }
}

export default FirstStepOverduePaymentsService;


