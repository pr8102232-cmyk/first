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
      // Validate userId before making the request
      if (!userId || (typeof userId === 'string' && !userId.trim())) {
        throw new Error('User ID is required');
      }
      
      console.log('🔄 FirstStepUserHistoryService: Fetching history for user:', userId);
      
      const response = await fetch(`${this.API_BASE_URL}/api/user/history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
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
      // Validate userId before making the request
      if (!userId || (typeof userId === 'string' && !userId.trim())) {
        throw new Error('User ID is required');
      }
      
      console.log('🔄 FirstStepUserHistoryService: Fetching history dates for user:', userId);
      
      const response = await fetch(`${this.API_BASE_URL}/api/user/history/dates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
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
        summary: { total: 0, accepted: 0, rejected: 0, in_progress: 0 }
      };
    }

    const { submissions, groupedByDate, availableDates, summary } = historyData.data;

    return {
      submissions: submissions || [],
      groupedByDate: groupedByDate || {},
      availableDates: availableDates || [],
      summary: summary || { total: 0, accepted: 0, rejected: 0, in_progress: 0 }
    };
  }

  /**
   * Format status for display
   */
  static formatStatus(status: string): string {
    switch (status) {
      case 'accepted':
        return 'Accepted';
      case 'rejected':
        return 'Rejected';
      case 'in_progress':
        return 'In Progress';
      default:
        return 'In Progress'; // Default to In Progress for unknown statuses
    }
  }

  /**
   * Get status color
   */
  static getStatusColor(status: string): 'success' | 'error' | 'warning' {
    switch (status) {
      case 'accepted':
        return 'success';
      case 'rejected':
        return 'error';
      case 'in_progress':
        return 'warning';
      default:
        return 'warning'; // Default to warning for unknown statuses
    }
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

