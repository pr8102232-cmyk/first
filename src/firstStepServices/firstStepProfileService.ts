// firstStepProfileService.ts - Service for managing user profiles

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export interface ProfileData {
  _id?: string;
  profileType: string;
  summary: string;
  skills: string;
  experience: string;
  techStack?: string;
  certifications?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateProfileRequest {
  user_id: string;
  profileType: string;
  summary: string;
  skills: string;
  experience: string;
  techStack?: string;
  certifications?: string;
}

export interface UpdateProfileRequest {
  user_id: string;
  profile_id: string;
  profileType?: string;
  summary?: string;
  skills?: string;
  experience?: string;
  techStack?: string;
  certifications?: string;
}

export interface DeleteProfileRequest {
  user_id: string;
  profile_id: string;
}

/**
 * Create a new profile for a user
 */
export const createProfile = async (data: CreateProfileRequest): Promise<any> => {
  try {
    console.log('🔄 ProfileService: Creating profile:', data.profileType);
    
    const response = await fetch(`${API_BASE_URL}/firstStep/user/profile/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to create profile');
    }

    const result = await response.json();
    console.log('✅ ProfileService: Profile created successfully');
    return result;
  } catch (error: any) {
    console.error('❌ ProfileService: Error creating profile:', error);
    throw error;
  }
};

/**
 * Get all profiles for a user
 */
export const getProfiles = async (user_id: string): Promise<ProfileData[]> => {
  try {
    console.log('🔄 ProfileService: Fetching profiles for user:', user_id);
    
    const response = await fetch(`${API_BASE_URL}/firstStep/user/profile/list?user_id=${user_id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to fetch profiles');
    }

    const result = await response.json();
    console.log('✅ ProfileService: Fetched profiles:', result.profiles?.length || 0);
    return result.profiles || [];
  } catch (error: any) {
    console.error('❌ ProfileService: Error fetching profiles:', error);
    throw error;
  }
};

/**
 * Get a specific profile by ID
 */
export const getProfileById = async (user_id: string, profile_id: string): Promise<ProfileData> => {
  try {
    console.log('🔄 ProfileService: Fetching profile:', profile_id);
    
    const response = await fetch(`${API_BASE_URL}/firstStep/user/profile/get?user_id=${user_id}&profile_id=${profile_id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to fetch profile');
    }

    const result = await response.json();
    console.log('✅ ProfileService: Profile fetched successfully');
    return result.profile;
  } catch (error: any) {
    console.error('❌ ProfileService: Error fetching profile:', error);
    throw error;
  }
};

/**
 * Update an existing profile
 */
export const updateProfile = async (data: UpdateProfileRequest): Promise<any> => {
  try {
    console.log('🔄 ProfileService: Updating profile:', data.profile_id);
    
    const response = await fetch(`${API_BASE_URL}/firstStep/user/profile/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to update profile');
    }

    const result = await response.json();
    console.log('✅ ProfileService: Profile updated successfully');
    return result;
  } catch (error: any) {
    console.error('❌ ProfileService: Error updating profile:', error);
    throw error;
  }
};

/**
 * Delete a profile
 */
export const deleteProfile = async (data: DeleteProfileRequest): Promise<any> => {
  try {
    console.log('🔄 ProfileService: Deleting profile:', data.profile_id);
    
    const response = await fetch(`${API_BASE_URL}/firstStep/user/profile/delete`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to delete profile');
    }

    const result = await response.json();
    console.log('✅ ProfileService: Profile deleted successfully');
    return result;
  } catch (error: any) {
    console.error('❌ ProfileService: Error deleting profile:', error);
    throw error;
  }
};

