import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "../firstStepStore/firstStepStore";
import { setUserFromBackend, setUserRole } from "../firstStepStore/firstStepReducer";
import { fetchSubscriptionDataAsync } from "../firstStepStore/firstStepReducer";

// ==================== CONSTANTS ====================
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const HEADERS = {
  'Content-Type': 'application/json',
};

let currentAuthUserInformation: any = {};

// ==================== ROLE MAPPING ====================
// Map display role names to Auth0 metadata role values
const ROLE_MAPPING: { [key: string]: string } = {
  'User': 'user',
  'Job Collector': 'Job_Collector',
  'Application Incharge': 'Application_Incharge',
  'Super Admin': 'Super_Admin',
  // Reverse mapping for display
  'user': 'User',
  'Job_Collector': 'Job Collector',
  'Application_Incharge': 'Application Incharge',
  'Super_Admin': 'Super Admin'
};

// ==================== HELPER FUNCTIONS ====================
/**
 * Generic fetch wrapper with error handling
 */
const fetchWithErrorHandling = async (
  url: string,
  options: RequestInit,
  errorMessage: string
) => {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`${errorMessage}: ${response.statusText}`);
  }

  return await response.json();
};

// ==================== ROLE MANAGEMENT FUNCTIONS ====================
/**
 * Convert display role name to Auth0 metadata role
 */
export const toAuth0Role = (displayRole: string): string => {
  return ROLE_MAPPING[displayRole] || displayRole;
};

/**
 * Convert Auth0 metadata role to display role name
 */
export const toDisplayRole = (auth0Role: string): string => {
  return ROLE_MAPPING[auth0Role] || auth0Role;
};

/**
 * Update user role in Auth0
 */
export const updateUserRole = async (userId: string, displayRole: string): Promise<any> => {
  try {
    console.log('🔄 UserInfoService: Updating role for user:', userId, 'to:', displayRole);
    
    // Convert display role to Auth0 role format
    const auth0Role = toAuth0Role(displayRole);
    console.log('📤 UserInfoService: Converted to Auth0 role:', auth0Role);
    
    const response = await fetch(`${API_BASE_URL}/firstStep/user/updateRole`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: userId,
        role: auth0Role
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to update user role');
    }

    const result = await response.json();
    console.log('✅ UserInfoService: Role updated successfully:', result);
    
    return result;
  } catch (error: any) {
    console.error('❌ UserInfoService: Error updating role:', error);
    throw error;
  }
};

/**
 * Update user details in Auth0 (full update)
 */
export const updateUserInAuth0 = async (userId: string, updateData: any): Promise<any> => {
  try {
    console.log('🔄 UserInfoService: Updating user in Auth0:', userId);
    
    // Convert role to Auth0 format if present
    const payload: any = { user_id: userId, ...updateData };
    if (payload.role) {
      payload.user_metadata = {
        ...payload.user_metadata,
        role: toAuth0Role(payload.role)
      };
      delete payload.role; // Remove from root as it should be in user_metadata
    }
    
    const response = await fetch(`${API_BASE_URL}/firstStep/user/updateAuth0`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to update user');
    }

    const result = await response.json();
    console.log('✅ UserInfoService: User updated successfully:', result);
    
    return result;
  } catch (error: any) {
    console.error('❌ UserInfoService: Error updating user:', error);
    throw error;
  }
};

/**
 * Validate role value
 */
export const isValidRole = (role: string): boolean => {
  const validRoles = ['User', 'Job Collector', 'Application Incharge', 'Super Admin'];
  return validRoles.includes(role);
};

/**
 * Get all valid roles for dropdown
 */
export const getValidRoles = () => [
  { value: 'User', label: 'User', auth0Value: 'user' },
  { value: 'Job Collector', label: 'Job Collector', auth0Value: 'Job_Collector' },
  { value: 'Application Incharge', label: 'Application Incharge', auth0Value: 'Application_Incharge' },
  { value: 'Super Admin', label: 'Super Admin', auth0Value: 'Super_Admin' }
];

// ==================== USER API FUNCTIONS ====================

/**
 * Get user by ID using Auth0 endpoint (different from getUserById)
 */
const getUserByIdFromAuth0 = async (userId: string) => {
  try {
    const url = `${API_BASE_URL}/firstStep/getUserInfoById`;
    const requestBody = { user_id: userId };
    
    console.log('🔗 API Endpoint:', url);
    console.log('📦 Request Payload:', requestBody);
    console.log('⏳ Making API call to fetch user...');
    
    const data = await fetchWithErrorHandling(
      url,
      {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify(requestBody),
      },
      'Failed to fetch user from Auth0'
    );
    
    console.log('📥 API Response received:', data);
    console.log('🔄 Processing response data...');
    
    const processedData = data.user || data;
    console.log('✨ Processed user data:', processedData);
    
    return processedData;
  } catch (error) {
    console.error('❌ Error fetching user from Auth0:', error);
    throw error;
  }
};

/**
 * Get user by email from backend (used internally and exported)
 */
const getUserByEmailInternal = async (email: string) => {
  try {
    console.log('🔄 UserInfoService: Fetching user by email:', email);
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/user/getByEmail`,
      {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({ email }),
      },
      'Failed to fetch user'
    );
    
    console.log('✅ UserInfoService: User fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('❌ UserInfoService: Error fetching user by email:', error);
    throw error;
  }
};

// API Call function - Fetch from backend
const APICALL = async () => {
  try {
    console.log('🔄 FirstStepUserInfoService: Starting API call for user info');
    console.log('📤 Current Auth User:', currentAuthUserInformation);
    
    const userId = currentAuthUserInformation?.sub || currentAuthUserInformation?.user_id;
    const userEmail = currentAuthUserInformation?.email;
    
    if (!userId && !userEmail) {
      throw new Error('No user ID or email available for API call');
    }
    
    let backendUserData = null;
    
    // Try to fetch user data from backend by ID first, then by email
    try {
      if (userId) {
        console.log('📤 Fetching user by ID:', userId);
        backendUserData = await getUserByIdFromAuth0(userId);
        console.log('✅ User data fetched by ID:', backendUserData);
      }
      
      // If no data found by ID and we have email, try by email
      if (!backendUserData && userEmail) {
        console.log('📤 Fetching user by email:', userEmail);
        const data = await getUserByEmailInternal(userEmail);
        backendUserData = data.user || data;
        console.log('✅ User data fetched by email:', backendUserData);
      }
    } catch (backendError) {
      console.warn('⚠️ Backend API call failed, using Auth0 data:', backendError);
    }
    
    // Extract db_user if present, otherwise use backendUserData directly
    const dbUser = backendUserData?.db_user || backendUserData;
    
    // Combine Auth0 data with backend data (backend data takes priority)
    const userInfo = {
      ...currentAuthUserInformation,
      ...backendUserData, // Backend data overrides Auth0 data
      ...dbUser, // db_user data overrides if present
      // Ensure we have the essential fields
      id: dbUser?.user_id || backendUserData?.user_id || currentAuthUserInformation?.sub || currentAuthUserInformation?.user_id,
      email: dbUser?.email || backendUserData?.email || currentAuthUserInformation?.email,
      name: dbUser?.name || backendUserData?.name || currentAuthUserInformation?.name || currentAuthUserInformation?.given_name,
      avatar: dbUser?.picture || backendUserData?.picture || currentAuthUserInformation?.picture,
      // Additional backend fields
      given_name: dbUser?.given_name || backendUserData?.given_name || currentAuthUserInformation?.given_name,
      family_name: dbUser?.family_name || backendUserData?.family_name || currentAuthUserInformation?.family_name,
      nickname: dbUser?.nickname || backendUserData?.nickname || currentAuthUserInformation?.nickname,
      locale: dbUser?.locale || backendUserData?.locale || currentAuthUserInformation?.locale,
      email_verified: dbUser?.email_verified || backendUserData?.email_verified || currentAuthUserInformation?.email_verified,
      last_login: dbUser?.last_login || backendUserData?.last_login,
      created_at: dbUser?.created_at || backendUserData?.created_at,
      updated_at: dbUser?.updated_at || backendUserData?.updated_at,
      // Preserve application_representative_user_id from db_user or backendUserData
      application_representative_user_id: dbUser?.application_representative_user_id || 
                                         backendUserData?.application_representative_user_id || 
                                         undefined,
      // Add subscription data fetching here
      subscriptionData: null // Will be populated by TransformTheData
    };
    
    console.log('✅ FirstJobUserInfoService: User info prepared:', userInfo);
    return userInfo;
  } catch (error) {
    console.error('❌ FirstStepUserInfoService: Error in API call:', error);
    throw error;
  }
};

// Transform the data function (synchronous)
const TransformTheData = (data: any) => {
  console.log('🔄 FirstStepUserInfoService: Transforming user data:', data);
  
  // Return data without mock subscription data
  return {
    ...data,
    subscriptionData: null,
    premiumSubscription: null // Will be populated by backend fetch
  };
};

// React Query Hook
export const RetriveUserInfo = (authUserInformation: any) => {
  currentAuthUserInformation = authUserInformation;
  
  return useQuery({
    queryKey: ["userinfo", authUserInformation?.sub || authUserInformation?.user_id], // Adds cache key with user ID
    queryFn: () => {
      return APICALL();
    }, // Pass function reference
    enabled: !!authUserInformation?.email,
    refetchOnWindowFocus: false,
    select: TransformTheData, // Pass function reference
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Hook to update Redux store with user info and subscription data
export const useUserInfoWithRedux = (authUserInformation: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const isLoggingOut = useSelector((state: any) => state.userInformation?.isLoggingOut);
  const query = RetriveUserInfo(authUserInformation);
  
  // Update Redux store when data changes and fetch subscription data
  React.useEffect(() => {
    if (query.data && query.data.id && !isLoggingOut) {
      // Update user data in Redux store with backend data
      dispatch(setUserFromBackend(query.data));
      
      // Check and set user role immediately from backend data
      const userRole = query.data.user_metadata?.role || query.data.auth0_data?.user_metadata?.role;
      if (userRole) {
        dispatch(setUserRole(userRole));
        console.log('🎯 Role Set Immediately from Backend userinfobyid:', {
          role: userRole,
          isAdmin: userRole === 'Application_Incharge' || userRole === 'Super_Admin' || userRole === 'Super_Admin',
          source: 'backend_userinfobyid',
          timestamp: new Date().toISOString()
        });
      }
      
      // Debug logging for backend user data
      console.log('🔍 Backend User Data Set:', {
        userData: query.data,
        user_metadata: query.data.user_metadata,
        auth0_data: query.data.auth0_data,
        role: userRole,
        isAdmin: userRole === 'Application_Incharge' || userRole === 'Super_Admin'
      });
      
      // Fetch subscription data using async thunk
      dispatch(fetchSubscriptionDataAsync(query.data.id));
    }
  }, [query.data, dispatch, isLoggingOut]);
  
  return query;
};

// ==================== ADDITIONAL USER MANAGEMENT METHODS ====================
// These methods are for Application Incharge / Admin operations

/**
 * Fetch all users from backend for ApplicationIncharge to manage
 * @param limit - Number of users to fetch
 * @param skip - Number of users to skip
 * @param roleFilter - Optional role filter (e.g., 'user' to get only regular users)
 * @param applicationRepresentativeUserId - Optional Application Incharge user ID to filter candidates assigned to them
 */
export const getAllUsers = async (
  limit: number = 50, 
  skip: number = 0, 
  roleFilter?: string,
  applicationRepresentativeUserId?: string
) => {
  try {
    console.log('🔄 UserInfoService: Fetching all users from backend', { limit, skip, roleFilter, applicationRepresentativeUserId });
    
    // Build URL with optional filters
    let url = `${API_BASE_URL}/firstStep/users?limit=${limit}&skip=${skip}`;
    if (roleFilter) {
      url += `&role=${roleFilter}`;
      console.log('🔍 UserInfoService: Applying role filter:', roleFilter);
    }
    if (applicationRepresentativeUserId) {
      url += `&applicationRepresentativeUserId=${encodeURIComponent(applicationRepresentativeUserId)}`;
      console.log('🔍 UserInfoService: Applying applicationRepresentativeUserId filter:', applicationRepresentativeUserId);
      console.log('🔍 UserInfoService: Full URL:', url);
    } else {
      console.log('ℹ️ UserInfoService: No applicationRepresentativeUserId provided, fetching all users with role filter');
    }
    
    const data = await fetchWithErrorHandling(
      url,
      {
        method: 'GET',
        headers: HEADERS,
      },
      'Failed to fetch users'
    );
    
    console.log('✅ UserInfoService: Users fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('❌ UserInfoService: Error fetching users:', error);
    throw error;
  }
};

/**
 * Get user by ID from backend
 */
export const getUserById = async (userId: string) => {
  try {
    console.log('🔄 UserInfoService: Fetching user by ID:', userId);
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/user/getById`,
      {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({ user_id: userId }),
      },
      'Failed to fetch user'
    );
    
    console.log('✅ UserInfoService: User fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('❌ UserInfoService: Error fetching user by ID:', error);
    throw error;
  }
};

/**
 * Get user by email from backend (exported wrapper for internal function)
 */
export const getUserByEmail = getUserByEmailInternal;

/**
 * Update user profile
 */
export const updateUserProfile = async (userId: string, profileData: any) => {
  try {
    console.log('🔄 UserInfoService: Updating user profile:', userId);
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/user/updateProfile`,
      {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({
          user_id: userId,
          ...profileData
        }),
      },
      'Failed to update user profile'
    );
    
    console.log('✅ UserInfoService: User profile updated successfully:', data);
    return data;
  } catch (error) {
    console.error('❌ UserInfoService: Error updating user profile:', error);
    throw error;
  }
};

/**
 * Assign Application Representative to a user
 */
export const assignApplicationRepresentative = async (
  targetUserId: string,
  representativeUserId: string
) => {
  try {
    console.log('🔄 UserInfoService: Assigning Application Representative', { targetUserId, representativeUserId });
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/user/assignApplicationRepresentative`,
      {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({
          target_user_id: targetUserId,
          representative_user_id: representativeUserId
        })
      },
      'Failed to assign Application Representative'
    );
    console.log('✅ UserInfoService: Application Representative assigned successfully');
    return data;
  } catch (error) {
    console.error('❌ UserInfoService: Error assigning Application Representative:', error);
    throw error;
  }
};

/**
 * Transform backend user data to match frontend format
 */
export const transformUserData = (backendUser: any) => {
  // Get role from multiple possible sources
  const role = backendUser.role || // MongoDB role field (primary)
                backendUser.user_metadata?.role || // Auth0 metadata
                backendUser.auth0_data?.user_metadata?.role || // Nested Auth0 data
                'user'; // Default
  
  // Map Auth0 role to display format
  const roleMapping: { [key: string]: string } = {
    'user': 'User',
    'Application_Incharge': 'Application Incharge',
    'Job_Collector': 'Job Collector',
    'Super_Admin': 'Super Admin',
    // Reverse mapping for safety
    'User': 'User',
    'Application Incharge': 'Application Incharge',
    'Job Collector': 'Job Collector',
    'Super Admin': 'Super Admin'
  };
  
  return {
    id: backendUser.user_id || backendUser._id,
    user_id: backendUser.user_id, // Keep user_id for role updates
    name: backendUser.name || `${backendUser.given_name || ''} ${backendUser.family_name || ''}`.trim(),
    email: backendUser.email,
    avatar: backendUser.picture,
    role: roleMapping[role] || 'User', // Convert to display format
    subscription: 'Loading...', // Will be populated by async fetch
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
};

/**
 * Transform multiple users data
 */
export const transformUsersData = (backendUsers: any[]) => {
  return backendUsers.map(user => transformUserData(user));
};

// Export everything as default object and individual exports
export default {
  RetriveUserInfo,
  useUserInfoWithRedux,
  getAllUsers,
  getUserById,
  getUserByEmail,
  updateUserProfile,
  assignApplicationRepresentative,
  transformUserData,
  transformUsersData,
  // Role management functions
  updateUserRole,
  updateUserInAuth0,
  toAuth0Role,
  toDisplayRole,
  isValidRole,
  getValidRoles
};
