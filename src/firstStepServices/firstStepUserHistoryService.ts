/**
 * FirstStep User History Service
 * Service for user job submission history operations
 */

export class FirstStepUserHistoryService {
  private static API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  /**
   * Get user's job submission history
   * Returns both accepted and rejected jobs grouped by date
   * 
   * @param userId - The user ID
   * @returns User's job submission history
   */
  static async getUserHistory(userId: string) {
    try {
      console.log('🔄 FirstStepUserHistoryService: Fetching history for user:', userId);
      
      const response = await fetch(`${this.API_BASE_URL}/api/user/history/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch user history');
      }

      const data = await response.json();
      console.log('✅ FirstStepUserHistoryService: History retrieved successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepUserHistoryService: Error fetching history:', error);
      throw error;
    }
  }

  /**
   * Get only the dates when user submitted jobs
   * Lighter endpoint for just getting available dates
   * 
   * @param userId - The user ID
   * @returns List of dates with submissions
   */
  static async getUserHistoryDates(userId: string) {
    try {
      console.log('🔄 FirstStepUserHistoryService: Fetching history dates for user:', userId);
      
      const response = await fetch(`${this.API_BASE_URL}/api/user/history/${userId}/dates`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch history dates');
      }

      const data = await response.json();
      console.log('✅ FirstStepUserHistoryService: History dates retrieved successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepUserHistoryService: Error fetching history dates:', error);
      throw error;
    }
  }

  /**
   * Transform history data for UI display
   */
  static transformHistoryForUI(historyData: any) {
    if (!historyData || !historyData.data) {
      return {
        submissions: [],
        groupedByDate: {},
        availableDates: [],
        summary: { total: 0, accepted: 0, rejected: 0 }
      };
    }

    const { submissions, groupedByDate, availableDates, summary } = historyData.data;

    return {
      submissions: submissions || [],
      groupedByDate: groupedByDate || {},
      availableDates: availableDates || [],
      summary: summary || { total: 0, accepted: 0, rejected: 0 }
    };
  }

  /**
   * Format status for display
   */
  static formatStatus(status: string): string {
    return status === 'accepted' ? 'Accepted' : 'Rejected';
  }

  /**
   * Get status color
   */
  static getStatusColor(status: string): 'success' | 'error' {
    return status === 'accepted' ? 'success' : 'error';
  }

  /**
   * Format date for display
   */
  static formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  /**
   * Format date time for display
   */
  static formatDateTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

export default FirstStepUserHistoryService;

