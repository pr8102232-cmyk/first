
// This file contains service layer functions for subscription API calls

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ;

export class FirstJobSubscriptionDetailService {
  // Get subscription details by user ID
  static async getSubscriptionByUserId(userId: string) {
    try {
      
      const response = await fetch(`${API_BASE_URL}/firstStep/subscription/getByUserId?user_id=${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  // Get all subscriptions (admin function)
  static async getAllSubscriptions(limit: number = 10, skip: number = 0) {
    try {
      
      const response = await fetch(`${API_BASE_URL}/firstStep/subscriptions?limit=${limit}&skip=${skip}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  // Update subscription for a user (Super Admin function)
  static async updateSubscription(userId: string, subscriptionType: string, startDate?: string, endDate?: string, subscriptionStatus?: string) {
    try {
      const requestBody: any = {
        user_id: userId,
        subscription_type: subscriptionType
      };
      if (startDate) requestBody.start_date = startDate;
      if (endDate) requestBody.end_date = endDate;
      if (subscriptionStatus !== undefined) requestBody.subscription_status = subscriptionStatus;
      
      const response = await fetch(`${API_BASE_URL}/firstStep/subscription/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      return data;
    } catch (error) {
      throw error;
    }
  }
}

export default FirstJobSubscriptionDetailService;