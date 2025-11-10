// This file contains service layer functions for banner API calls

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface CreateBannerRequest {
  target_audience: 'all_users' | 'particular_users';
  user_ids?: string[]; // Required if target_audience is 'particular_users'
  banner_template_type: 'info' | 'warning' | 'danger' | 'success';
  banner_title: string;
  banner_text: string;
  start_date: string; // ISO date string
  end_date: string; // ISO date string
  is_clearable?: boolean;
  created_by: string; // Super Admin ID
}

interface UpdateBannerRequest {
  banner_template_type?: 'info' | 'warning' | 'danger' | 'success';
  banner_title?: string;
  banner_text?: string;
  start_date?: string; // ISO date string
  end_date?: string; // ISO date string
  is_active?: boolean;
  is_clearable?: boolean;
}

interface Banner {
  _id: string;
  user_id: string;
  banner_template_type: 'info' | 'warning' | 'danger' | 'success';
  banner_title: string;
  banner_text: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  is_clearable: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export class FirstStepBannerService {
  /**
   * Create banner(s) for user(s)
   */
  static async createBanner(bannerData: CreateBannerRequest) {
    try {
      console.log('🔍 FirstStepBannerService: Creating banner', bannerData);
      
      const response = await fetch(`${API_BASE_URL}/firstStep/banner/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bannerData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Banner created successfully:', data);
      return data;
    } catch (error: any) {
      console.error('❌ Failed to create banner:', error);
      throw error;
    }
  }

  /**
   * Get active banners for a user
   */
  static async getUserBanners(userId: string) {
    try {
      console.log('🔍 FirstStepBannerService: Fetching banners for user:', userId);
      
      const response = await fetch(`${API_BASE_URL}/firstStep/banner/user?user_id=${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Banners fetched successfully:', data);
      return data.banners || [];
    } catch (error: any) {
      console.error('❌ Failed to fetch user banners:', error);
      throw error;
    }
  }

  /**
   * Dismiss a banner (set is_active to false)
   */
  static async dismissBanner(bannerId: string, userId: string) {
    try {
      console.log('🔍 FirstStepBannerService: Dismissing banner:', bannerId);
      
      const response = await fetch(`${API_BASE_URL}/firstStep/banner/dismiss`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          banner_id: bannerId,
          user_id: userId,
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Banner dismissed successfully:', data);
      return data;
    } catch (error: any) {
      console.error('❌ Failed to dismiss banner:', error);
      throw error;
    }
  }

  /**
   * Get all banners (for Super Admin management)
   */
  static async getAllBanners(limit: number = 50, skip: number = 0, userId?: string, createdBy?: string) {
    try {
      console.log('🔍 FirstStepBannerService: Fetching all banners');
      
      let url = `${API_BASE_URL}/firstStep/banners?limit=${limit}&skip=${skip}`;
      if (userId) {
        url += `&user_id=${userId}`;
      }
      if (createdBy) {
        url += `&created_by=${createdBy}`;
      }
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Banners fetched successfully:', data);
      return data;
    } catch (error: any) {
      console.error('❌ Failed to fetch all banners:', error);
      throw error;
    }
  }

  /**
   * Update a banner
   */
  static async updateBanner(bannerId: string, updateData: UpdateBannerRequest) {
    try {
      console.log('🔍 FirstStepBannerService: Updating banner:', bannerId, updateData);
      
      const response = await fetch(`${API_BASE_URL}/firstStep/banner/${bannerId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Banner updated successfully:', data);
      return data;
    } catch (error: any) {
      console.error('❌ Failed to update banner:', error);
      throw error;
    }
  }

  /**
   * Delete a banner
   */
  static async deleteBanner(bannerId: string) {
    try {
      console.log('🔍 FirstStepBannerService: Deleting banner:', bannerId);
      
      const response = await fetch(`${API_BASE_URL}/firstStep/banner/${bannerId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Banner deleted successfully:', data);
      return data;
    } catch (error: any) {
      console.error('❌ Failed to delete banner:', error);
      throw error;
    }
  }
}

export type { Banner, CreateBannerRequest, UpdateBannerRequest };

