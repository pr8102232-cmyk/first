
// This file contains service layer functions for subscription API calls

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ;

export class FirstJobSubscriptionDetailService {
  // Get subscription details by user ID
  static async getSubscriptionByUserId(userId: string) {
    try {
      console.log('🔍 FirstJobSubscriptionDetailService: Starting getSubscriptionByUserId');
      console.log('📤 Request URL:', `${API_BASE_URL}/firstStep/subscription/getByUserId?user_id=${userId}`);
      console.log('📤 Query Parameter:', { user_id: userId });
      
      const response = await fetch(`${API_BASE_URL}/firstStep/subscription/getByUserId?user_id=${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      console.log('📥 Response Status:', response.status);
      console.log('📥 Response OK:', response.ok);
      
      if (!response.ok) {
        console.error('❌ HTTP Error:', response.status, response.statusText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Subscription Data Received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Failed to get subscription details by user ID:', error);
      throw error;
    }
  }

  // Get all subscriptions (admin function)
  static async getAllSubscriptions(limit: number = 10, skip: number = 0) {
    try {
      console.log('🔍 FirstJobSubscriptionDetailService: Starting getAllSubscriptions');
      console.log('📤 Request URL:', `${API_BASE_URL}/firstStep/subscriptions?limit=${limit}&skip=${skip}`);
      console.log('📤 Request Params:', { limit, skip });
      
      const response = await fetch(`${API_BASE_URL}/firstStep/subscriptions?limit=${limit}&skip=${skip}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      console.log('📥 Response Status:', response.status);
      console.log('📥 Response OK:', response.ok);
      
      if (!response.ok) {
        console.error('❌ HTTP Error:', response.status, response.statusText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ All Subscriptions Data Received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Failed to get all subscriptions:', error);
      throw error;
    }
  }

  // Update subscription for a user (Super Admin function)
  static async updateSubscription(userId: string, subscriptionType: string, startDate?: string, endDate?: string, subscriptionStatus?: string) {
    try {
      console.log('🔍 FirstJobSubscriptionDetailService: Starting updateSubscription');
      console.log('📤 Request URL:', `${API_BASE_URL}/firstStep/subscription/update`);
      const requestBody: any = {
        user_id: userId,
        subscription_type: subscriptionType
      };
      if (startDate) requestBody.start_date = startDate;
      if (endDate) requestBody.end_date = endDate;
      if (subscriptionStatus !== undefined) requestBody.subscription_status = subscriptionStatus;
      console.log('📤 Request Body:', requestBody);
      
      const response = await fetch(`${API_BASE_URL}/firstStep/subscription/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });
      
      console.log('📥 Response Status:', response.status);
      console.log('📥 Response OK:', response.ok);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ HTTP Error:', response.status, errorData);
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Subscription Updated:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Failed to update subscription:', error);
      throw error;
    }
  }
}

export default FirstJobSubscriptionDetailService;