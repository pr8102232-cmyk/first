import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { updatePremiumSubscription, setUserFromBackend, setUserRole } from "../firstStepStore/firstStepReducer";
import { fetchSubscriptionData } from "../firstStepStore/firstStepReducer";

// ==================== CONSTANTS ====================
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const HEADERS = {
  'Content-Type': 'application/json',
};

let currentAuthUserInformation: any = {};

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

// ==================== USER API FUNCTIONS ====================

/**
 * Get user by ID using Auth0 endpoint (different from getUserById)
 */
const getUserByIdFromAuth0 = async (userId: string) => {
  try {
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/getUserInfoById`,
      {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({ user_id: userId }),
      },
      'Failed to fetch user from Auth0'
    );
    return data.user || data;
  } catch (error) {
    console.error('Error fetching user from Auth0:', error);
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
    
    // Combine Auth0 data with backend data (backend data takes priority)
    const userInfo = {
      ...currentAuthUserInformation,
      ...backendUserData, // Backend data overrides Auth0 data
      // Ensure we have the essential fields
      id: backendUserData?.user_id || currentAuthUserInformation?.sub || currentAuthUserInformation?.user_id,
      email: backendUserData?.email || currentAuthUserInformation?.email,
      name: backendUserData?.name || currentAuthUserInformation?.name || currentAuthUserInformation?.given_name,
      avatar: backendUserData?.picture || currentAuthUserInformation?.picture,
      // Additional backend fields
      given_name: backendUserData?.given_name || currentAuthUserInformation?.given_name,
      family_name: backendUserData?.family_name || currentAuthUserInformation?.family_name,
      nickname: backendUserData?.nickname || currentAuthUserInformation?.nickname,
      locale: backendUserData?.locale || currentAuthUserInformation?.locale,
      email_verified: backendUserData?.email_verified || currentAuthUserInformation?.email_verified,
      last_login: backendUserData?.last_login,
      created_at: backendUserData?.created_at,
      updated_at: backendUserData?.updated_at,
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
  const dispatch = useDispatch();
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
      
      // Fetch subscription data
      fetchSubscriptionData(query.data.id)
        .then(subscriptionData => {
          if (subscriptionData) {
            dispatch(updatePremiumSubscription(subscriptionData));
          }
        })
        .catch(error => {
          console.error('❌ FirstStepUserInfoService: Error fetching subscription data:', error);
        });
    }
  }, [query.data, dispatch, isLoggingOut]);
  
  return query;
};

// ==================== ADDITIONAL USER MANAGEMENT METHODS ====================
// These methods are for Application Incharge / Admin operations

/**
 * Fetch all users from backend for ApplicationIncharge to manage
 */
export const getAllUsers = async (limit: number = 50, skip: number = 0) => {
  try {
    console.log('🔄 UserInfoService: Fetching all users from backend');
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/users?limit=${limit}&skip=${skip}`,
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
 * Transform backend user data to match frontend format
 */
export const transformUserData = (backendUser: any) => {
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
  transformUserData,
  transformUsersData
};
