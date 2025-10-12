// // FirstJob Subscription Detail Service
// // This file contains service layer functions for subscription API calls

// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ;

// export class FirstJobSubscriptionDetailService {
//   // Get subscription details by user ID
//   static async getSubscriptionByUserId(userId: string) {
//     try {
//       console.log('🔍 FirstJobSubscriptionDetailService: Starting getSubscriptionByUserId');
//       console.log('📤 Request URL:', `${API_BASE_URL}/firstStep/subscription/getByUserId?user_id=${userId}`);
//       console.log('📤 Query Parameter:', { user_id: userId });
      
//       const response = await fetch(`${API_BASE_URL}/firstStep/subscription/getByUserId?user_id=${userId}`, {
//         method: 'GET',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//       });
      
//       console.log('📥 Response Status:', response.status);
//       console.log('📥 Response OK:', response.ok);
      
//       if (!response.ok) {
//         console.error('❌ HTTP Error:', response.status, response.statusText);
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
      
//       const data = await response.json();
//       console.log('✅ Subscription Data Received:', data);
      
//       return data;
//     } catch (error) {
//       console.error('❌ Failed to get subscription details by user ID:', error);
//       throw error;
//     }
//   }

//   // Get all subscriptions (admin function)
//   static async getAllSubscriptions(limit: number = 10, skip: number = 0) {
//     try {
//       console.log('🔍 FirstJobSubscriptionDetailService: Starting getAllSubscriptions');
//       console.log('📤 Request URL:', `${API_BASE_URL}/firstStep/subscriptions?limit=${limit}&skip=${skip}`);
//       console.log('📤 Request Params:', { limit, skip });
      
//       const response = await fetch(`${API_BASE_URL}/firstStep/subscriptions?limit=${limit}&skip=${skip}`, {
//         method: 'GET',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//       });
      
//       console.log('📥 Response Status:', response.status);
//       console.log('📥 Response OK:', response.ok);
      
//       if (!response.ok) {
//         console.error('❌ HTTP Error:', response.status, response.statusText);
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
      
//       const data = await response.json();
//       console.log('✅ All Subscriptions Data Received:', data);
      
//       return data;
//     } catch (error) {
//       console.error('❌ Failed to get all subscriptions:', error);
//       throw error;
//     }
//   }
// }

// export default FirstJobSubscriptionDetailService;
// FirstJob Subscription Detail Service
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
}

export default FirstJobSubscriptionDetailService;