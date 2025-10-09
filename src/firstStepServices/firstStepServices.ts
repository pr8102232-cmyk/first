// // FirstJob Services
// // This file contains service layer functions for API calls and business logic

// const API_BASE_URL = 'http://localhost:3001';

// export class FirstJobServices {
//   // Health check
//   static async healthCheck() {
//     try {
//       const response = await fetch(`${API_BASE_URL}/firstStep`);
//       return await response.json();
//     } catch (error) {
//       console.error('Health check failed:', error);
//       throw error;
//     }
//   }

//   // Get Auth0 access token
//   static async getAuthAccessToken() {
//     try {
//       const response = await fetch(`${API_BASE_URL}/firstStep/getAuthAccessToken`);
//       return await response.json();
//     } catch (error) {
//       console.error('Failed to get auth token:', error);
//       throw error;
//     }
//   }

//   // Get user info by ID
//   static async getUserInfoById(userId: string) {
//     try {
//       const response = await fetch(`${API_BASE_URL}/firstStep/getUserInfoById`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ user_id: userId }),
//       });
//       return await response.json();
//     } catch (error) {
//       console.error('Failed to get user info by ID:', error);
//       throw error;
//     }
//   }

//   // Get user info by email
//   static async getUserInfoByEmail(email: string) {
//     try {
//       const response = await fetch(`${API_BASE_URL}/firstStep/getUserInfoByEmail`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ email }),
//       });
//       return await response.json();
//     } catch (error) {
//       console.error('Failed to get user info by email:', error);
//       throw error;
//     }
//   }

//   // Legacy method for backward compatibility
//   static async fetchData() {
//     return this.healthCheck();
//   }
// }

// export default FirstJobServices;
