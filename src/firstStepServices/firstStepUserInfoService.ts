import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { updatePremiumSubscription, setUserFromBackend, setUserRole } from "../firstStepStore/firstStepReducer";
import { fetchSubscriptionData } from "../firstStepStore/firstStepReducer";

let currentAuthUserInformation: any = {};

// API Call function - Fetch from backend
const APICALL = async () => {
  try {
    console.log('🔄 FirstStepUserInfoService: Starting API call for user info');
    console.log('📤 Current Auth User:', currentAuthUserInformation);
    
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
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
        const response = await fetch(`${API_BASE_URL}/firstStep/getUserInfoById`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ user_id: userId }),
        });
        
        if (response.ok) {
          const data = await response.json();
          backendUserData = data.user || data;
          console.log('✅ User data fetched by ID:', backendUserData);
        }
      }
      
      // If no data found by ID and we have email, try by email
      if (!backendUserData && userEmail) {
        console.log('📤 Fetching user by email:', userEmail);
        const response = await fetch(`${API_BASE_URL}/firstStep/user/getByEmail`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: userEmail }),
        });
        
        if (response.ok) {
          const data = await response.json();
          backendUserData = data.user || data;
          console.log('✅ User data fetched by email:', backendUserData);
        }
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

export default {
  RetriveUserInfo,
  useUserInfoWithRedux
};
