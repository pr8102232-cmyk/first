// Service for ApplicationIncharge specific operations
export class ApplicationInchargeService {
  private static API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  /**
   * Fetch all users from backend for ApplicationIncharge to manage
   */
  static async getAllUsers(limit: number = 50, skip: number = 0) {
    try {
      console.log('🔄 ApplicationInchargeService: Fetching all users from backend');
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/users?limit=${limit}&skip=${skip}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch users: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ ApplicationInchargeService: Users fetched successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ ApplicationInchargeService: Error fetching users:', error);
      throw error;
    }
  }

  /**
   * Get user by ID from backend
   */
  static async getUserById(userId: string) {
    try {
      console.log('🔄 ApplicationInchargeService: Fetching user by ID:', userId);
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/getById`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: userId }),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch user: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ ApplicationInchargeService: User fetched successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ ApplicationInchargeService: Error fetching user by ID:', error);
      throw error;
    }
  }

  /**
   * Get user by email from backend
   */
  static async getUserByEmail(email: string) {
    try {
      console.log('🔄 ApplicationInchargeService: Fetching user by email:', email);
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/getByEmail`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch user: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ ApplicationInchargeService: User fetched successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ ApplicationInchargeService: Error fetching user by email:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  static async updateUserProfile(userId: string, profileData: any) {
    try {
      console.log('🔄 ApplicationInchargeService: Updating user profile:', userId);
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/updateProfile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          ...profileData
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update user profile: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ ApplicationInchargeService: User profile updated successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ ApplicationInchargeService: Error updating user profile:', error);
      throw error;
    }
  }

  /**
   * Transform backend user data to match frontend format
   */
  static transformUserData(backendUser: any) {
    return {
      id: backendUser.user_id || backendUser._id,
      name: backendUser.name || `${backendUser.given_name || ''} ${backendUser.family_name || ''}`.trim(),
      email: backendUser.email,
      avatar: backendUser.picture,
      role: backendUser.user_metadata?.role || 'User',
      status: backendUser.email_verified ? 'Active' : 'Pending',
      given_name: backendUser.given_name,
      family_name: backendUser.family_name,
      nickname: backendUser.nickname,
      locale: backendUser.locale,
      email_verified: backendUser.email_verified,
      last_login: backendUser.last_login,
      created_at: backendUser.created_at,
      updated_at: backendUser.updated_at,
      // Keep original backend data for reference
      _backendData: backendUser
    };
  }

  /**
   * Transform multiple users data
   */
  static transformUsersData(backendUsers: any[]) {
    return backendUsers.map(user => this.transformUserData(user));
  }
}

export default ApplicationInchargeService;
