import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Avatar,
  LinearProgress,
  Button,
  Chip,
  CircularProgress,
  useTheme,
  Tooltip,
  Fade,
  IconButton,
  Modal,
  Backdrop,
  Dialog,
  DialogContent,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  ArrowRight,
  Activity,
  Award,
  Lock,
  X,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import QuickActions from '../firstStepQuickActions/QuickActions';
import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';
import { getUserById } from '../../../firstStepServices/firstStepUserInfoService';
import { setApplicationManager } from '../../../firstStepStore/firstStepReducer';
import { FirstStepBannerService, Banner } from '../../../firstStepServices/firstStepBannerService';
import BannerComponent from '../../firstStepCommon/Banner';

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulse = keyframes`
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
`;

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: 6,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  position: 'relative',
  overflow: 'visible',
  animation: `${fadeIn} 0.6s ease-out`,
  '&:hover': {
    transform: 'translateY(-8px) scale(1.02)',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
    '& .card-icon': {
      animation: `${pulse} 1s ease-in-out infinite`,
    },
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '4px',
    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
    borderRadius: '50px 50px 0 0',
  },
}));

const StyledProgressBar = styled(LinearProgress)(({ theme }) => ({
  height: 16,
  borderRadius: 8,
  backgroundColor: '#e2e8f0',
  overflow: 'hidden',
  '& .MuiLinearProgress-bar': {
    borderRadius: 8,
    backgroundColor: theme.palette.secondary.main,
    background: `linear-gradient(90deg, #10b981, ${theme.palette.secondary.main})`,
    transition: 'transform 0.4s ease-in-out',
  },
}));

const PremiumLockOverlay = styled(Box)(() => ({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(255, 255, 255, 0.5)',
  backdropFilter: 'blur(3px)',
  WebkitBackdropFilter: 'blur(3px)', // Safari support
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 'inherit',
  zIndex: 10,
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  border: '1px solid rgba(0, 0, 0, 0.1)',
  '&:hover': {
    background: 'rgba(255, 255, 255, 0.6)',
    backdropFilter: 'blur(6px)',
    WebkitBackdropFilter: 'blur(6px)',
    transform: 'scale(1.01)',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
  },
}));


const Dashboard: React.FC<{ userInformation?: any; applicationState?: any }> = (props: any) => {
  console.log(" Dashboard rendered");
  console.log(" Props:", props);
  
  const theme = useTheme();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userInformation } = props || {};
  const { user: mockUser, stats, recentActivity } = userInformation || {};
  const { user: auth0User, isAuthenticated, isLoading, error } = useAuth0();
  
  // Task state - fetch from backend
  const [userTasks, setUserTasks] = useState<any[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasksError, setTasksError] = useState<string | null>(null);
  
  // Task completion state (for backward compatibility)
  const [taskCompletion, setTaskCompletion] = useState({
    intakeForm: false,
    paymentLink: false,
    customDocument: false
  });

  // Task iframe dialog state
  const [showTaskIframe, setShowTaskIframe] = useState(false);
  const [selectedTaskUrl, setSelectedTaskUrl] = useState<string>('');
  const [selectedTaskTitle, setSelectedTaskTitle] = useState<string>('');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [selectedTaskFormPerma, setSelectedTaskFormPerma] = useState<string>('');
  const [isSubmittingTask, setIsSubmittingTask] = useState(false);
  
  // Application Incharge loading state
  const [applicationManagerLoading, setApplicationManagerLoading] = useState(false);
  const [applicationManagerError, setApplicationManagerError] = useState<string | null>(null);
  
  // Banner state
  const [userBanners, setUserBanners] = useState<Banner[]>([]);
  const [bannersLoading, setBannersLoading] = useState(false);
  const [dismissedBanners, setDismissedBanners] = useState<Set<string>>(new Set());
  
  // Get backend data from Redux
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const directPremiumSubscription = useSelector((state: any) => state.userInformation?.premiumSubscription);
  const reduxUserInformation = useSelector((state: any) => state.userInformation);
  const applicationManager = useSelector((state: any) => state.userInformation?.applicationManager);
  
  // Use props or Redux data
  const finalUserInformation = userInformation || reduxUserInformation || {};
  
  // Get user properties (backend data priority)
  const userName = backendUser?.name || auth0User?.name || auth0User?.nickname || auth0User?.email?.split('@')[0] || mockUser?.name || 'User';
  const userEmail = backendUser?.email || auth0User?.email || mockUser?.email || 'user@example.com';
  const userPicture = backendUser?.avatar || backendUser?.picture || auth0User?.picture || auth0User?.avatar || mockUser?.avatar;
  

  // Check if user has premium subscription
  const isPremiumUser = ['Premium Plan', 'Elite', 'Essentials', 'Premium'].includes(directPremiumSubscription?.type);
  
  // Calculate subscription progress based on start and end dates
  const getSubscriptionProgress = () => {
    if (!directPremiumSubscription?.startDate || !directPremiumSubscription?.endDate) {
      return {
        percentage: 0,
        daysElapsed: 0,
        totalDays: 0,
        daysRemaining: 0,
        startDate: null,
        endDate: null
      };
    }
    
    const startDate = new Date(directPremiumSubscription.startDate);
    const endDate = new Date(directPremiumSubscription.endDate);
    const today = new Date();
    
    // Reset time to compare dates only
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const daysElapsed = Math.max(0, Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
    const daysRemaining = Math.max(0, totalDays - daysElapsed);
    
    // Calculate percentage (capped at 100%)
    const percentage = totalDays > 0 ? Math.min(100, (daysElapsed / totalDays) * 100) : 0;
    
    return {
      percentage,
      daysElapsed,
      totalDays,
      daysRemaining,
      startDate: startDate,
      endDate: endDate
    };
  };
  
  const subscriptionProgress = getSubscriptionProgress();
  
  // Premium Lock Component - Blur Effect with Lock Icon
  const PremiumLock = ({ children }: { children: React.ReactNode }) => {
    if (isPremiumUser) {
      return <>{children}</>;
    }
    
    return (
      <Box sx={{ position: 'relative' }}>
        {children}
        <PremiumLockOverlay>
          <Box sx={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            opacity: 0.9,
            mb: 2
          }}>
            <Lock size={24} color="white" />
          </Box>
          <Typography 
            variant="body2" 
            sx={{ 
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              textAlign: 'center',
              fontWeight: 600,
              fontSize: '0.9rem',
              opacity: 0.9
            }}
          >
            Upgrade plan to unlock
          </Typography>
        </PremiumLockOverlay>
      </Box>
    );
  };


  // Check admin status (Application_Incharge, Job_Collector, or Super_Admin)
  const isAdmin = auth0User?.user_metadata?.role === 'Application_Incharge' || 
  auth0User?.auth0_data?.user_metadata?.role === 'Application_Incharge' ||
  backendUser?.user_metadata?.role === 'Application_Incharge' || 
  backendUser?.auth0_data?.user_metadata?.role === 'Application_Incharge' ||
  auth0User?.user_metadata?.role === 'Job_Collector' || 
  auth0User?.auth0_data?.user_metadata?.role === 'Job_Collector' ||
  backendUser?.user_metadata?.role === 'Job_Collector' || 
  backendUser?.auth0_data?.user_metadata?.role === 'Job_Collector' ||
  auth0User?.user_metadata?.role === 'Super_Admin' || 
  auth0User?.auth0_data?.user_metadata?.role === 'Super_Admin' ||
  backendUser?.user_metadata?.role === 'Super_Admin' || 
  backendUser?.auth0_data?.user_metadata?.role === 'Super_Admin';

  // Fetch Application Incharge data when user has application_representative_user_id
  useEffect(() => {
    const fetchApplicationManager = async () => {
      // Get application_representative_user_id from multiple possible sources
      const applicationRepUserId = 
        backendUser?.application_representative_user_id || 
        reduxUserInformation?.user?.application_representative_user_id ||
        reduxUserInformation?.user?.db_user?.application_representative_user_id ||
        backendUser?.db_user?.application_representative_user_id;
      
      // Debug logging to help diagnose issues
      console.log('🔍 Dashboard: Checking for Application Incharge:', {
        isAuthenticated,
        backendUser: backendUser ? {
          user_id: backendUser.user_id,
          id: backendUser.id,
          application_representative_user_id: backendUser.application_representative_user_id,
          hasDbUser: !!backendUser.db_user,
          dbUserApplicationRepId: backendUser.db_user?.application_representative_user_id
        } : null,
        reduxUserInformation: reduxUserInformation?.user ? {
          user_id: reduxUserInformation.user.user_id,
          id: reduxUserInformation.user.id,
          application_representative_user_id: reduxUserInformation.user.application_representative_user_id,
          hasDbUser: !!reduxUserInformation.user.db_user,
          dbUserApplicationRepId: reduxUserInformation.user.db_user?.application_representative_user_id
        } : null,
        applicationRepUserId,
        hasApplicationManager: !!applicationManager,
        applicationManagerLoading
      });
      
      // Check if user doesn't have an assigned Application Incharge (valid state, not an error)
      if (isAuthenticated && !applicationRepUserId) {
        // Only clear if we already have data (user's Application Incharge was removed)
        if (applicationManager) {
          dispatch(setApplicationManager(null as any));
        }
        setApplicationManagerError(null);
        setApplicationManagerLoading(false);
        console.log('ℹ️ Dashboard: User does not have an assigned Application Incharge');
        return;
      }
      
      // Only fetch if:
      // 1. User is authenticated
      // 2. We have application_representative_user_id
      // 3. We haven't already fetched the application manager (or it's null)
      // 4. We're not already loading
      if (
        isAuthenticated && 
        applicationRepUserId && 
        applicationRepUserId.trim() !== '' &&
        !applicationManager && 
        !applicationManagerLoading
      ) {
        try {
          console.log('🔄 Dashboard: Fetching Application Incharge data for user ID:', applicationRepUserId);
          setApplicationManagerLoading(true);
          setApplicationManagerError(null);
          
          // Fetch Application Incharge details from backend
          const applicationInchargeData = await getUserById(applicationRepUserId);
          
          console.log('🔍 Dashboard: Application Incharge API response:', applicationInchargeData);
          
          // Handle different response formats - could be direct object, wrapped in user property, or db_user
          const userData = applicationInchargeData?.user || 
                          applicationInchargeData?.db_user || 
                          applicationInchargeData;
          
          if (userData && (userData.user_id || userData._id || userData.email)) {
            // Format the data for Redux state
            const managerData = {
              name: userData.name || 
                    `${userData.given_name || ''} ${userData.family_name || ''}`.trim() || 
                    userData.email?.split('@')[0] || 
                    'Application Incharge',
              email: userData.email || 'N/A',
              avatar: userData.picture || 
                      userData.avatar || 
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name || userData.email?.split('@')[0] || 'AI')}&background=random`
            };
            
            console.log('✅ Dashboard: Application Incharge data fetched and formatted:', managerData);
            
            // Update Redux state with fetched data
            dispatch(setApplicationManager(managerData as any));
            setApplicationManagerError(null);
          } else {
            throw new Error('Application Incharge data not found in response');
          }
        } catch (error: any) {
          console.error('❌ Dashboard: Error fetching Application Incharge data:', error);
          setApplicationManagerError('Unable to load Application Incharge information');
          // Don't set fallback data on error - let it show the error state
        } finally {
          setApplicationManagerLoading(false);
        }
      }
    };

    fetchApplicationManager();
  }, [
    isAuthenticated, 
    backendUser?.application_representative_user_id, 
    applicationManager, 
    applicationManagerLoading,
    dispatch,
    reduxUserInformation?.user?.application_representative_user_id
  ]);

  // Fetch user banners on login
  useEffect(() => {
    const fetchBanners = async () => {
      // Try to get user_id from multiple possible sources
      const userId = backendUser?.user_id || 
                     backendUser?.id || 
                     backendUser?.sub || 
                     auth0User?.sub ||
                     reduxUserInformation?.user?.user_id ||
                     reduxUserInformation?.user?.id ||
                     reduxUserInformation?.user?.sub;
      
      if (isAuthenticated && userId) {
        try {
          console.log('🔍 Dashboard: Fetching banners for user ID:', userId);
          setBannersLoading(true);
          const banners = await FirstStepBannerService.getUserBanners(userId);
          console.log('✅ Dashboard: Banners fetched:', banners);
          setUserBanners(banners || []);
        } catch (error) {
          console.error('❌ Dashboard: Error fetching user banners:', error);
        } finally {
          setBannersLoading(false);
        }
      } else {
        console.log('⚠️ Dashboard: Cannot fetch banners - missing user ID', {
          isAuthenticated,
          hasBackendUser: !!backendUser,
          backendUserId: backendUser?.user_id || backendUser?.id || backendUser?.sub,
          auth0UserId: auth0User?.sub
        });
      }
    };
    
    fetchBanners();
  }, [isAuthenticated, backendUser?.user_id, backendUser?.id, backendUser?.sub, auth0User?.sub, reduxUserInformation?.user?.user_id]);

  // Block body scroll when banners are visible
  useEffect(() => {
    const visibleBanners = userBanners.filter(banner => !dismissedBanners.has(banner._id));
    if (visibleBanners.length > 0 && !bannersLoading) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [userBanners, dismissedBanners, bannersLoading]);

  // Fetch user tasks from backend
  useEffect(() => {
    const fetchTasks = async () => {
      const userId = backendUser?.user_id || 
                     backendUser?.id || 
                     backendUser?.sub || 
                     auth0User?.sub ||
                     reduxUserInformation?.user?.user_id ||
                     reduxUserInformation?.user?.id ||
                     reduxUserInformation?.user?.sub;
      
      if (isAuthenticated && userId && !isAdmin) {
        try {
          console.log('🔍 Dashboard: Fetching tasks for user ID:', userId);
          setTasksLoading(true);
          setTasksError(null);
          
          const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
          const response = await fetch(`${API_BASE_URL}/firstStep/task/user`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ user_id: userId }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
          }

          const result = await response.json();
          console.log('✅ Dashboard: Tasks fetched:', result);
          
          if (result.success && result.data) {
            setUserTasks(result.data || []);
            // Update taskCompletion state based on fetched tasks for backward compatibility
            const completedTasks = result.data.filter((task: any) => task.task_status === 'COMPLETED');
            setTaskCompletion({
              intakeForm: completedTasks.some((task: any) => task.task_type === 'intake-form'),
              paymentLink: completedTasks.some((task: any) => task.task_type === 'payment-link'),
              customDocument: completedTasks.some((task: any) => task.task_type === 'custom-document')
            });
          } else {
            setUserTasks([]);
          }
        } catch (error: any) {
          console.error('❌ Dashboard: Error fetching tasks:', error);
          setTasksError(error.message || 'Failed to load tasks');
          setUserTasks([]);
        } finally {
          setTasksLoading(false);
        }
      }
    };
    
    fetchTasks();
  }, [isAuthenticated, backendUser?.user_id, backendUser?.id, backendUser?.sub, auth0User?.sub, reduxUserInformation?.user?.user_id, isAdmin]);

  // Function to get URL for task type from backend proxy
  const getTaskUrl = async (task: any): Promise<{ url: string; formPerma: string; formName: string } | null> => {
    // First check if task has a URL field (for backward compatibility)
    if (task.task_url) {
      return {
        url: task.task_url,
        formPerma: '',
        formName: task.task_title || 'Task'
      };
    }
    
    try {
      const userId = backendUser?.user_id || 
                     backendUser?.id || 
                     backendUser?.sub || 
                     auth0User?.sub ||
                     reduxUserInformation?.user?.user_id ||
                     reduxUserInformation?.user?.id ||
                     reduxUserInformation?.user?.sub;
      
      if (!userId) {
        console.error('❌ User ID not available for form URL request');
        return null;
      }

      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${API_BASE_URL}/firstStep/form/getUrl`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          task_type: task.task_type,
          user_id: userId
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Form URL fetched from proxy:', result);
      
      if (result.success && result.data) {
        return {
          url: result.data.url,
          formPerma: result.data.formPerma || '',
          formName: result.data.formName || task.task_title || 'Task'
        };
      }
      
      return null;
    } catch (error: any) {
      console.error('❌ Error fetching form URL from proxy:', error);
      return null;
    }
  };

  // Function to handle task button click - opens iframe dialog
  const handleTaskButtonClick = async (task: any) => {
    console.log('🔄 Task button clicked:', {
      taskType: task.task_type,
      taskTitle: task.task_title
    });
    
    try {
      const formData = await getTaskUrl(task);
      
      if (formData && formData.url) {
        setSelectedTaskUrl(formData.url);
        setSelectedTaskTitle(formData.formName);
        setSelectedTask(task);
        setSelectedTaskFormPerma(formData.formPerma || '');
        setShowTaskIframe(true);
        console.log('✅ Task dialog opened with formPerma:', formData.formPerma);
      } else {
        alert('Task URL not available. Please contact support.');
      }
    } catch (error: any) {
      console.error('❌ Error opening task:', error);
      alert('Failed to load task. Please try again.');
    }
  };

  // Function to handle task completion - marks task as completed and closes iframe
  const handleTaskComplete = async () => {
    if (!selectedTask) {
      console.error('❌ No task selected for completion');
      return;
    }

    try {
      setIsSubmittingTask(true);
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${API_BASE_URL}/firstStep/task/${selectedTask._id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ task_status: 'COMPLETED' }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Task marked as completed:', result);

      // Update local state - mark as completed (it will disappear from display)
      setUserTasks((prevTasks: any[]) =>
        prevTasks.map((t: any) =>
          t._id === selectedTask._id ? { ...t, task_status: 'COMPLETED' } : t
        )
      );

      // Update taskCompletion state for backward compatibility
      if (selectedTask.task_type === 'intake-form') {
        setTaskCompletion((prev: any) => ({ ...prev, intakeForm: true }));
      } else if (selectedTask.task_type === 'payment-link') {
        setTaskCompletion((prev: any) => ({ ...prev, paymentLink: true }));
      } else if (selectedTask.task_type === 'custom-document') {
        setTaskCompletion((prev: any) => ({ ...prev, customDocument: true }));
      }

      // Close the dialog
      setShowTaskIframe(false);
      setSelectedTask(null);
      setSelectedTaskUrl('');
      setSelectedTaskTitle('');
      setSelectedTaskFormPerma('');
      
      console.log('✅ Task completed and iframe closed');
    } catch (error: any) {
      console.error('❌ Failed to update task status:', error);
      // Don't show alert, just log the error
    } finally {
      setIsSubmittingTask(false);
    }
  };

  // Redirect logic for authenticated users
  useEffect(() => {
    if (isAuthenticated && finalUserInformation?.userRole) {
      const currentPath = window.location.pathname;
      
      // Handle root route redirects
      if (currentPath === '/') {
        if (finalUserInformation?.isAdmin) {
          if (finalUserInformation?.userRole === 'Application_Incharge') {
            console.log(' Application Incharge user - redirecting to application incharge dashboard');
            navigate('/application-incharge/dashboard', { replace: true });
          } else if (finalUserInformation?.userRole === 'Job_Collector') {
            console.log(' Job Collector user - redirecting to job collector dashboard');
            navigate('/job-collector/dashboard', { replace: true });
          } else if (finalUserInformation?.userRole === 'Super_Admin') {
            console.log(' Super Admin user - redirecting to super admin dashboard');
            navigate('/super-admin/dashboard', { replace: true });
          }
        } else if (!finalUserInformation?.isAdmin && finalUserInformation?.userRole !== null) {
          console.log(' Normal user - redirecting to dashboard');
          navigate('/dashboard', { replace: true });
        }
      }
      
      // Handle wrong route redirects for admin users
      if (finalUserInformation?.isAdmin) {
        if (finalUserInformation?.userRole === 'Application_Incharge' && (currentPath.includes('/job-collector/') || currentPath.includes('/super-admin/'))) {
          console.log(' Application Incharge user on wrong admin route - redirecting to application incharge dashboard');
          navigate('/application-incharge/dashboard', { replace: true });
        } else if (finalUserInformation?.userRole === 'Job_Collector' && (currentPath.includes('/application-incharge/') || currentPath.includes('/super-admin/'))) {
          console.log(' Job Collector user on wrong admin route - redirecting to job collector dashboard');
          navigate('/job-collector/dashboard', { replace: true });
        } else if (finalUserInformation?.userRole === 'Super_Admin' && (currentPath.includes('/application-incharge/') || currentPath.includes('/job-collector/'))) {
          console.log(' Super Admin user on wrong admin route - redirecting to super admin dashboard');
          navigate('/super-admin/dashboard', { replace: true });
        }
      }
    }
  }, [isAuthenticated, finalUserInformation?.isAdmin, finalUserInformation?.userRole, navigate]);

  // Debug admin role check
  const isWaitingForRole = isAuthenticated && finalUserInformation.userRole === null;
  console.log(' Admin role check:', {
    isAuthenticated,
    isLoading,
    isWaitingForRole,
    reduxIsAdmin: finalUserInformation.isAdmin,
    reduxUserRole: finalUserInformation.userRole,
    isAdmin
  });

  // Check if should show redirect loader
  const shouldShowRedirectLoader = isAuthenticated && window.location.pathname === '/' && 
    ((finalUserInformation?.isAdmin) || (!finalUserInformation?.isAdmin && finalUserInformation?.userRole !== null));

  // Show loading state
  const shouldShowLoading = isLoading || (isAuthenticated && finalUserInformation.userRole === null);
  
  // Show welcome page when not authenticated
  const shouldShowWelcome = isAuthenticated === false;

  // Dynamic iframe creation and postMessage listener for intake form
  useEffect(() => {
    if (!showTaskIframe || !selectedTaskUrl) {
      return;
    }

    // If no formPerma, use simple iframe approach
    if (!selectedTaskFormPerma) {
      console.log('⚠️ No formPerma found, using simple iframe');
      return;
    }

    const formPerma = selectedTaskFormPerma;
    const containerId = `zf_div_${formPerma}`;

    console.log('🔄 Creating iframe for form:', formPerma, 'Container ID:', containerId);

    // Wait for the container to be available in the DOM
    let retryCount = 0;
    const maxRetries = 20; // Max 2 seconds of retries

    const createIframe = () => {
      const container = document.getElementById(containerId);

      if (!container) {
        retryCount++;
        if (retryCount < maxRetries) {
          // Retry after a short delay if container not found
          setTimeout(createIframe, 100);
        } else {
          console.error('❌ Container not found after retries:', containerId);
        }
        return;
      }

      console.log('✅ Container found, creating iframe');

      // Clear any existing iframe
      container.innerHTML = '';

      // Create iframe dynamically
      try {
        const iframe = document.createElement('iframe');
        let ifrmSrc = `${selectedTaskUrl}?zf_rszfm=1`;

        // Handle UTM parameters (if needed in future)
        try {
          if (typeof (window as any).ZFAdvLead !== "undefined" && typeof (window as any).zfutm_zfAdvLead !== "undefined") {
            const ZFAdvLead = (window as any).ZFAdvLead;
            const zfutm_zfAdvLead = (window as any).zfutm_zfAdvLead;
            for (let prmIdx = 0; prmIdx < ZFAdvLead.utmPNameArr.length; prmIdx++) {
              const utmPm = ZFAdvLead.utmPNameArr[prmIdx];
              const utmPmName = (ZFAdvLead.isSameDomian && (ZFAdvLead.utmcustPNameArr.indexOf(utmPm) == -1)) ? "zf_" + utmPm : utmPm;
              const utmVal = zfutm_zfAdvLead.zfautm_gC_enc(ZFAdvLead.utmPNameArr[prmIdx]);
              if (typeof utmVal !== "undefined" && utmVal != "") {
                if (ifrmSrc.indexOf('?') > 0) {
                  ifrmSrc = ifrmSrc + '&' + utmPmName + '=' + utmVal;
                } else {
                  ifrmSrc = ifrmSrc + '?' + utmPmName + '=' + utmVal;
                }
              }
            }
          }
          if (typeof (window as any).ZFLead !== "undefined" && typeof (window as any).zfutm_zfLead !== "undefined") {
            const ZFLead = (window as any).ZFLead;
            const zfutm_zfLead = (window as any).zfutm_zfLead;
            for (let prmIdx = 0; prmIdx < ZFLead.utmPNameArr.length; prmIdx++) {
              const utmPm = ZFLead.utmPNameArr[prmIdx];
              const utmVal = zfutm_zfLead.zfutm_gC_enc(ZFLead.utmPNameArr[prmIdx]);
              if (typeof utmVal !== "undefined" && utmVal != "") {
                if (ifrmSrc.indexOf('?') > 0) {
                  ifrmSrc = ifrmSrc + '&' + utmPm + '=' + utmVal;
                } else {
                  ifrmSrc = ifrmSrc + '?' + utmPm + '=' + utmVal;
                }
              }
            }
          }
        } catch (e) {
          console.log('UTM parameter handling error:', e);
        }

        iframe.src = ifrmSrc;
        // Styles are handled by Box CSS ('& iframe'), only set essential attributes
        iframe.setAttribute("aria-label", selectedTaskTitle || 'Premium Intake Form');
        iframe.setAttribute("allow", "geolocation;");
        iframe.setAttribute("frameborder", "0");
        
        // Container styles are handled by Box CSS ('& > div')

        container.appendChild(iframe);
        console.log('✅ Iframe created successfully for form:', formPerma);
      } catch (e) {
        console.error('❌ Error creating dynamic iframe:', e);
      }
    };

    // Start creating iframe after a delay to ensure Dialog is fully rendered
    // Use requestAnimationFrame for better timing
    const timeoutId = setTimeout(() => {
      requestAnimationFrame(() => {
        createIframe();
      });
    }, 100);

    // PostMessage listener for dynamic height adjustment and form completion detection
    const handleMessage = (event: MessageEvent) => {
      try {
        const evntData = event.data;
        if (evntData && typeof evntData === 'string') {
          const zf_ifrm_data = evntData.split("|");
          
          // Check for form completion message (Zoho Forms sends completion messages)
          // Format: "formperma|status|message" or similar completion indicators
          if (zf_ifrm_data.length >= 2) {
            const zf_perma = zf_ifrm_data[0];
            const status = zf_ifrm_data[1]?.toLowerCase();
            
            // Check if this is a completion message for our form
            if (zf_perma === formPerma && selectedTask) {
              // Check for completion indicators
              const completionIndicators = ['submitted', 'completed', 'success', 'thank you', 'thankyou'];
              const isCompleted = completionIndicators.some(indicator => 
                status.includes(indicator) || 
                evntData.toLowerCase().includes(indicator)
              );
              
              if (isCompleted) {
                console.log('✅ Form completion detected via postMessage:', evntData);
                // Auto-complete the task
                handleTaskComplete();
                return;
              }
            }
          }
          
          // Handle height adjustment messages - make iframe match form content size
          if (zf_ifrm_data.length == 2 || zf_ifrm_data.length == 3) {
            const zf_perma = zf_ifrm_data[0];
            const formHeight = parseInt(zf_ifrm_data[1], 10);
            const zf_ifrm_ht_nw = (formHeight + 15) + "px"; // Add small buffer
            
            const container = document.getElementById(containerId);
            const iframeElement = container?.getElementsByTagName("iframe")[0] as HTMLIFrameElement;

            if (iframeElement && iframeElement.src.indexOf('formperma') > 0 && iframeElement.src.indexOf(zf_perma) > 0) {
              const prevIframeHeight = iframeElement.style.height;
              let zf_tout = false;

              if (zf_ifrm_data.length == 3) {
                iframeElement.scrollIntoView();
                zf_tout = true;
              }

              // Update iframe height to match form content
              if (prevIframeHeight != zf_ifrm_ht_nw) {
                if (zf_tout) {
                  setTimeout(() => {
                    iframeElement.style.height = zf_ifrm_ht_nw;
                    // Also update container height to match
                    if (container) {
                      container.style.height = zf_ifrm_ht_nw;
                    }
                  }, 500);
                } else {
                  iframeElement.style.height = zf_ifrm_ht_nw;
                  // Also update container height to match
                  if (container) {
                    container.style.height = zf_ifrm_ht_nw;
                  }
                }
              }
            }
          }
        }
        
        // Also check for JSON completion messages
        if (evntData && typeof evntData === 'object') {
          const data = evntData as any;
          if (data.type === 'form-submit' || data.type === 'form-complete' || data.status === 'completed' || data.status === 'submitted') {
            console.log('✅ Form completion detected via JSON postMessage:', data);
            if (selectedTask) {
              handleTaskComplete();
            }
          }
        }
      } catch (e) {
        console.log('PostMessage handling error:', e);
      }
    };

    window.addEventListener('message', handleMessage);

    // Cleanup function
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('message', handleMessage);
      const container = document.getElementById(containerId);
      if (container) {
        container.innerHTML = '';
      }
    };
  }, [showTaskIframe, selectedTaskFormPerma, selectedTaskUrl, selectedTaskTitle, selectedTask]);
  
  console.log(' Loading conditions:', {
    isLoading,
    isAuthenticated,
    isAdmin,
    userRole: finalUserInformation.userRole,
    shouldShowLoading,
    shouldShowWelcome,
    auth0Error: error
  });
  
  // Show redirect loader for authenticated users
  if (shouldShowRedirectLoader) {
    console.log(' Showing redirect loader');
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
        gap: 3,
        p: 4,
      }}>
        <CircularProgress 
          size={60} 
          thickness={4}
          sx={{ 
            color: theme.palette.primary.main,
            mb: 1
          }} 
        />
        <Typography 
          variant="h4" 
          color="text.secondary"
          sx={{ 
            textAlign: 'center',
            fontWeight: 600,
            maxWidth: '500px',
            mb: 1
          }}
        >
          Redirecting...
        </Typography>
        <Typography 
          variant="h6" 
          color="text.disabled"
          sx={{ 
            textAlign: 'center',
            maxWidth: '600px',
            fontWeight: 400
          }}
        >
          Please wait while we redirect you to your dashboard...
        </Typography>
        <Box sx={{
          mt: 4,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          color: theme.palette.primary.main,
          opacity: 0.7
        }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            FirstStep
          </Typography>
        </Box>
      </Box>
    );
  }

  if (shouldShowLoading) {
    console.log(' Showing loading state');
    let loadingMessage = 'Loading...';
    
    if (finalUserInformation.isLoggingOut) {
      loadingMessage = 'Signing out...';
    } else if (isWaitingForRole) {
      loadingMessage = 'Determining user role...';
    } else if (isLoading) {
      loadingMessage = 'Signing in...';
    }
    
    // Debug for role determination
    if (isWaitingForRole) {
      console.log(' Waiting for role determination:', {
        isAuthenticated,
        userRole: finalUserInformation.userRole,
        isAdmin: finalUserInformation.isAdmin
      });
    }
    
    return (
      <Fade in={true} timeout={800}>
        <Box sx={{
          minHeight: 'calc(100vh - 80px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
          gap: 3,
          p: 4,
        }}>
          <CircularProgress 
            size={60} 
            thickness={4}
            sx={{ 
              color: theme.palette.primary.main,
            mb: 1
          }} 
        />
        <Typography 
          variant="h4" 
          color="text.secondary"
          sx={{ 
            textAlign: 'center',
            fontWeight: 600,
            maxWidth: '500px',
            mb: 1
          }}
        >
          {loadingMessage}
        </Typography>
        <Typography 
          variant="h6" 
          color="text.disabled"
          sx={{ 
            textAlign: 'center',
            maxWidth: '600px',
            fontWeight: 400
          }}
        >
          Please wait while we process your request...
        </Typography>
        <Box sx={{
          mt: 4,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          color: theme.palette.primary.main,
          opacity: 0.7
        }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            FirstStep
          </Typography>
        </Box>
        </Box>
      </Fade>
    );
  }

  // Show welcome page for non-authenticated users
  console.log(' Welcome conditions:', {
    isAuthenticated,
    isLoading,
    shouldShowWelcome
  });
  
  if (shouldShowWelcome) {
    console.log(' Showing welcome message');
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: '#ffffff',
      }}>
        {/* Hero Section */}
        <Box sx={{
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: 'white',
          p: { xs: 3, md: 6 },
          pb: { xs: 4, md: 8 }
        }}>
          <Box sx={{ maxWidth: '1200px', mx: 'auto', textAlign: 'center' }}>
            <Typography
              variant="h2"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                mb: 2,
                fontSize: { xs: '2rem', md: '3rem' }
              }}
            >
              Welcome to FirstStep!
            </Typography>
            <Typography
              variant="h5"
              sx={{
                color: 'rgba(255, 255, 255, 0.9)',
                fontWeight: 400,
                mb: 4,
                maxWidth: '600px',
                mx: 'auto'
              }}
            >
              Your personalized dashboard to track your job search progress and achievements.
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: 'rgba(255, 255, 255, 0.8)',
                fontWeight: 400,
                mb: 4
              }}
            >
              Please sign in to access your personalized dashboard and start your job search journey.
            </Typography>
          </Box>
        </Box>

        {/* Features Section */}
        <Box sx={{ p: { xs: 3, md: 6 } }}>
          <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
            <Typography
              variant="h3"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.primary.main,
                fontWeight: 700,
                mb: 4,
                textAlign: 'center'
              }}
            >
              Why Choose FirstStep?
            </Typography>
            
            <Box sx={{ 
              display: 'grid', 
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
              gap: 4,
              mb: 6 
            }}>
              <StyledCard sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 2, color: theme.palette.primary.main }}>
                  Track Progress
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Monitor your job applications and track your success rate with detailed analytics.
                </Typography>
              </StyledCard>

              <StyledCard sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 2, color: theme.palette.primary.main }}>
                  Save Time
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Automate your job search process and save hours of manual application work.
                </Typography>
              </StyledCard>

              <StyledCard sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 2, color: theme.palette.primary.main }}>
                  Get Support
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Connect with our application managers for personalized job search assistance.
                </Typography>
              </StyledCard>
            </Box>
          </Box>
        </Box>
      </Box>
    );
  }

  // Redirect admin users to the admin dashboard route
  if (isAuthenticated && isAdmin) {
    console.log(' Admin User Detected - Redirecting to /application-incharge/dashboard');
    navigate('/application-incharge/dashboard');
    return null; // Prevent rendering while redirecting
  }

  // Get visible banners (not dismissed)
  const visibleBanners = userBanners.filter(banner => !dismissedBanners.has(banner._id));

  const handleDismissBanner = async (bannerId: string) => {
    try {
      const userId = backendUser?.user_id || 
                   backendUser?.id || 
                   backendUser?.sub || 
                   auth0User?.sub ||
                   reduxUserInformation?.user?.user_id;
      if (userId) {
        await FirstStepBannerService.dismissBanner(bannerId, userId);
        setDismissedBanners(prev => new Set([...prev, bannerId]));
        // Refresh banners
        const banners = await FirstStepBannerService.getUserBanners(userId);
        setUserBanners(banners || []);
      }
    } catch (error) {
      console.error('Error dismissing banner:', error);
    }
  };


  return (
    <Box sx={{
      minHeight: 'calc(100vh - 80px)',
      background: '#ffffff',
    }}>
      {/* Banner Overlay Modal - Blocks interaction with dashboard */}
      {isAuthenticated && !bannersLoading && visibleBanners.length > 0 && (
        <Modal
          open={true}
          onClose={() => {}} // Prevent closing by clicking backdrop unless banner is dismissible
          closeAfterTransition
          slots={{ backdrop: Backdrop }}
          slotProps={{
            backdrop: {
              timeout: 500,
              sx: {
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
              }
            }
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
          }}
        >
          <Box
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside banner
            sx={{
              position: 'relative',
              width: { xs: '90%', sm: '80%', md: '70%' },
              maxWidth: '900px',
              height: '65vh',
              minHeight: '400px',
              maxHeight: '600px',
              outline: 'none',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: '100%',
                minHeight: 0,
                borderRadius: 4,
                background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
                animation: `${fadeIn} 0.6s ease-out`,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box sx={{
                width: '100%',
                flex: 1,
                minHeight: 0,
                p: { xs: 2, md: 2.5 },
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto',
                overflowX: 'hidden',
                gap: 2,
                boxSizing: 'border-box',
                '&::-webkit-scrollbar': {
                  display: 'none',
                  width: 0,
                },
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
              }}>
                {visibleBanners.map((banner) => (
                  <Box
                    key={banner._id}
                    sx={{
                      width: '100%',
                      flexShrink: 0,
                    }}
                  >
                    <BannerComponent
                      type={banner.banner_template_type as 'info' | 'warning' | 'danger' | 'success'}
                      title={banner.banner_title}
                      message={banner.banner_text}
                      isDismissible={banner.is_clearable}
                      onClose={() => handleDismissBanner(banner._id)}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Modal>
      )}

      {/* Hero Section with Teal Background */}
      <Box sx={{
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        color: 'white',
        p: { xs: 3, md: 6 },
        pb: { xs: 4, md: 8 },
        mt: isAuthenticated && userBanners.length > 0 ? 0 : 0
      }}>
        <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
          <Box sx={{ mb: 4 }}>
            <Typography
              variant="h2"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                mb: 2,
                fontSize: { xs: '2rem', md: '3rem' }
              }}
            >
              Welcome back, {userName.split(' ')[0]}!
            </Typography>
            <Typography
              variant="h5"
              sx={{
                color: 'rgba(255, 255, 255, 0.9)',
                fontWeight: 400,
                mb: 4,
                maxWidth: '600px'
              }}
            >
              Your personalized dashboard to track your job search progress and achievements.
            </Typography>
          </Box>


        </Box>
      </Box>

      {/* Main Content Section */}
      <Box sx={{ p: { xs: 3, md: 6 }, mt: -4 }}>
        <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>

          {/* Profile Section - Moved to Top */}
          <StyledCard sx={{ p: 4, mb: 6, background: 'white' }}>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.primary.main,
                fontWeight: 700,
                mb: 3
              }}
            >
              Your Profile
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 4 }}>
              <Avatar
                sx={{
                  width: 100,
                  height: 100,
                  border: `4px solid ${theme.palette.secondary.main}`,
                }}
                src={userPicture}
                alt={userName}
              />
              <Box sx={{ flexGrow: 1 }}>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Rotunda Regular, sans-serif",
                    color: theme.palette.text.primary,
                    fontWeight: 700,
                    mb: 1
                  }}
                >
                  {userName}
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                  {userEmail}
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Chip 
                    label={directPremiumSubscription?.type || 'Normal Plan'} 
                    sx={{
                      background: theme.palette.secondary.main,
                      color: 'white',
                      fontWeight: 600,
                      fontSize: '0.9rem'
                    }}
                  />
                  <Tooltip title="Update Profile">
                    <Button 
                      variant="contained" 
                      startIcon={<Activity size={16} />}
                      sx={{
                        background: theme.palette.secondary.main,
                        '&:hover': { background: theme.palette.secondary.dark }
                      }}
                    >
                      Update Profile
                    </Button>
                  </Tooltip>
                  <Tooltip title="View Achievements">
                    <Button 
                      variant="outlined" 
                      startIcon={<Award size={16} />}
                      sx={{
                        borderColor: theme.palette.secondary.main,
                        color: theme.palette.secondary.main,
                        '&:hover': { 
                          borderColor: theme.palette.secondary.dark,
                          background: `${theme.palette.secondary.main}10`
                        }
                      }}
                    >
                      View Achievements
                    </Button>
                  </Tooltip>
                </Box>
              </Box>
            </Box>
          </StyledCard>


          {/* Assigned Tasks Section - Only for normal users */}
          {isAuthenticated && !isAdmin && (
            <PremiumLock>
              <StyledCard sx={{ p: 4, mb: 6, background: 'white' }}>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Rotunda Regular, sans-serif",
                    color: theme.palette.primary.main,
                    fontWeight: 700,
                    mb: 3
                  }}
                >
                  Assigned Tasks
                </Typography>

                {tasksLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                    <CircularProgress />
                  </Box>
                ) : tasksError ? (
                  <Box sx={{ p: 3, textAlign: 'center' }}>
                    <AlertTriangle size={24} color={theme.palette.error.main} style={{ marginBottom: 8 }} />
                    <Typography variant="body2" color="error">
                      {tasksError}
                    </Typography>
                  </Box>
                ) : (() => {
                  // Filter out completed tasks - they should disappear from dashboard
                  const activeTasks = userTasks.filter((task: any) => task.task_status !== 'COMPLETED');
                  
                  if (activeTasks.length === 0) {
                    return (
                      <Box sx={{ p: 3, textAlign: 'center' }}>
                        <Typography variant="body1" color="text.secondary">
                          {'No tasks assigned yet'}
                        </Typography>
                      </Box>
                    );
                  }
                  
                  return (
                    <Box sx={{ 
                      display: 'grid', 
                      gridTemplateColumns: { xs: '1fr', md: 'repeat(auto-fill, minmax(300px, 1fr))' },
                      gap: 3
                    }}>
                      {activeTasks.map((task: any) => {
                      // Helper function to get task type display info
                      const getTaskTypeInfo = (taskType: string) => {
                        const typeMap: Record<string, { name: string; icon: string; colors: { bg: string; border: string; text: string; button: string } }> = {
                          'intake-form': {
                            name: 'Intake Form',
                            icon: '📋',
                            colors: { bg: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)', border: theme.palette.info.light, text: theme.palette.info.dark, button: theme.palette.info.main }
                          },
                          'payment-link': {
                            name: 'Payment Link',
                            icon: '💳',
                            colors: { bg: 'linear-gradient(135deg, #f0fdf4 0%, #f7fee7 100%)', border: '#86efac', text: '#166534', button: '#10b981' }
                          },
                          'custom-document': {
                            name: 'Custom Document',
                            icon: '📎',
                            colors: { bg: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)', border: '#c4b5fd', text: '#7c3aed', button: '#8b5cf6' }
                          },
                          'survey': {
                            name: 'Survey',
                            icon: '📊',
                            colors: { bg: 'linear-gradient(135deg, #fff7ed 0%, #fffbeb 100%)', border: '#fcd34d', text: '#92400e', button: '#f59e0b' }
                          },
                          'document': {
                            name: 'Document Review',
                            icon: '📄',
                            colors: { bg: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', border: '#fbbf24', text: '#78350f', button: '#f59e0b' }
                          },
                          'meeting': {
                            name: 'Meeting',
                            icon: '📅',
                            colors: { bg: 'linear-gradient(135deg, #fce7f3 0%, #fdf2f8 100%)', border: '#f9a8d4', text: '#9f1239', button: '#ec4899' }
                          }
                        };
                        return typeMap[taskType] || {
                          name: taskType.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
                          icon: '📌',
                          colors: { bg: 'linear-gradient(135deg, #f1f5f9 0%, #f8fafc 100%)', border: theme.palette.grey[300], text: theme.palette.text.primary, button: theme.palette.primary.main }
                        };
                      };

                      const taskInfo = getTaskTypeInfo(task.task_type);
                      const isCompleted = task.task_status === 'COMPLETED';
                      const isRejected = task.task_status === 'REJECTED';
                      const isTodo = task.task_status === 'TODO';

                      // Format due date
                      const formatDueDate = (dateStr: string) => {
                        if (!dateStr) return null;
                        try {
                          const date = new Date(dateStr);
                          return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
                        } catch {
                          return dateStr;
                        }
                      };

                      const dueDate = task.task_duedate ? formatDueDate(task.task_duedate) : null;
                      const isOverdue = dueDate && new Date(task.task_duedate) < new Date() && isTodo;

                      return (
                        <Box
                          key={task._id}
                          sx={{
                            p: 3,
                            borderRadius: 2,
                            background: isCompleted ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' : isRejected ? 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)' : taskInfo.colors.bg,
                            border: `1px solid ${isCompleted ? '#86efac' : isRejected ? '#fca5a5' : taskInfo.colors.border}`,
                            textAlign: 'center',
                            position: 'relative',
                            opacity: isCompleted ? 0.7 : 1
                          }}
                        >
                         

                          <Typography variant="h6" sx={{ fontWeight: 600, color: taskInfo.colors.text, mb: 1, mt: 1 }}>
                            {taskInfo.icon} {task.task_title || taskInfo.name}
                          </Typography>

                          {task.task_description && (
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 40 }}>
                              {task.task_description}
                            </Typography>
                          )}

                          {dueDate && (
                            <Typography variant="caption" sx={{ 
                              display: 'block', 
                              mb: 2,
                              color: isOverdue ? '#ef4444' : 'text.secondary',
                              fontWeight: isOverdue ? 600 : 400
                            }}>
                              {isOverdue ? '⚠️ Overdue: ' : '📅 Due: '}{dueDate}
                            </Typography>
                          )}

                          {!isCompleted && !isRejected && (
                            <Button
                              variant="contained"
                              onClick={() => handleTaskButtonClick(task)}
                              sx={{
                                background: taskInfo.colors.button,
                                '&:hover': { background: taskInfo.colors.button, opacity: 0.9 }
                              }}
                            >
                              {task.task_type === 'intake-form' ? 'Complete Form' :
                               task.task_type === 'payment-link' ? 'Make Payment' :
                               task.task_type === 'custom-document' ? 'View Document' :
                               task.task_type === 'survey' ? 'Take Survey' :
                               task.task_type === 'document' ? 'Review Document' :
                               task.task_type === 'meeting' ? 'Schedule Meeting' :
                               'Complete Task'}
                            </Button>
                          )}

                          {isCompleted && (
                            <Chip 
                              icon={<CheckCircle size={16} />}
                              label="Task Completed" 
                              sx={{ 
                                backgroundColor: '#10b981',
                                color: 'white',
                                fontWeight: 600
                              }} 
                            />
                          )}

                          {isRejected && (
                            <Chip 
                              icon={<X size={16} />}
                              label="Task Rejected" 
                              sx={{ 
                                backgroundColor: '#ef4444',
                                color: 'white',
                                fontWeight: 600
                              }} 
                            />
                          )}
                        </Box>
                      );
                      })}
                    </Box>
                  );
                })()}
              </StyledCard>
            </PremiumLock>
          )}

          {/* Stats Overview - Website Style Cards - Only show when authenticated */}
          {isAuthenticated && (
            <Box sx={{ 
              display: 'grid', 
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' },
              gap: 4,
              mb: 6 
            }}>
              {/* Jobs Applied - Premium Feature */}
              <PremiumLock>
                <StyledCard sx={{
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                  color: 'white',
                  p: 4,
                  textAlign: 'center'
                }}>
                  <Typography variant="h3" sx={{ fontWeight: 700, mb: 2, fontSize: '3rem' }}>
                    {stats.jobsApplied}
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                    Jobs Applied
                  </Typography>
                  <Typography variant="body1" sx={{ opacity: 0.9 }}>
                    Applications submitted this month
                  </Typography>
                </StyledCard>
              </PremiumLock>

              {/* Time Saved - Premium Feature */}
              <PremiumLock>
                <StyledCard sx={{
                  background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
                  color: 'white',
                  p: 4,
                  textAlign: 'center'
                }}>
                  <Typography variant="h3" sx={{ fontWeight: 700, mb: 2, fontSize: '3rem' }}>
                    {stats.timeSaved}
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                    Time Saved
                  </Typography>
                  <Typography variant="body1" sx={{ opacity: 0.9 }}>
                    Through automated applications
                  </Typography>
                </StyledCard>
              </PremiumLock>

              {/* Success Rate - Premium Feature */}
              <PremiumLock>
                <StyledCard sx={{
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: 'white',
                  p: 4,
                  textAlign: 'center'
                }}>
                  <Typography variant="h3" sx={{ fontWeight: 700, mb: 2, fontSize: '3rem' }}>
                    {stats.successRate}%
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                    Success Rate
                  </Typography>
                  <Typography variant="body1" sx={{ opacity: 0.9 }}>
                    Interview to offer conversion
                  </Typography>
                </StyledCard>
              </PremiumLock>
            </Box>
          )}

          {/* Main Content - Two Column Layout - Only show when authenticated */}
          {isAuthenticated && (
            <Box sx={{ 
              display: 'grid', 
              gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
              gap: 6 
            }}>
              {/* Left Column - Progress - Premium Feature */}
              <PremiumLock>
                <StyledCard sx={{ p: 4, background: 'white' }}>
                  <Typography
                    variant="h4"
                    sx={{
                      fontFamily: "Rotunda Regular, sans-serif",
                      color: theme.palette.primary.main,
                      fontWeight: 700,
                      mb: 3
                    }}
                  >
                    Subscription Progress
                  </Typography>
                  
                  <Box sx={{ mb: 4 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontFamily: "Rotunda Regular, sans-serif",
                        color: theme.palette.text.primary,
                        fontWeight: 600,
                        mb: 2
                      }}
                    >
                      Progress Tracking
                    </Typography>
                    
                    {subscriptionProgress.startDate && subscriptionProgress.endDate ? (
                      <>
                        <Box sx={{ mb: 2 }}>
                          <StyledProgressBar
                            variant="determinate"
                            value={subscriptionProgress.percentage}
                          />
                          <Typography variant="caption" sx={{ mt: 1, color: theme.palette.text.secondary }}>
                            Progress: {subscriptionProgress.percentage.toFixed(1)}%
                          </Typography>
                        </Box>

                        <Box sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          mb: 2
                        }}>
                          <Typography variant="body1" color="text.secondary">
                            {subscriptionProgress.daysElapsed} of {subscriptionProgress.totalDays} days completed
                          </Typography>
                          <Typography
                            variant="h5"
                            sx={{
                              fontWeight: 700,
                              color: theme.palette.secondary.main
                            }}
                          >
                            {Math.round(subscriptionProgress.percentage)}%
                          </Typography>
                        </Box>

                        <Box sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 2,
                          mt: 3,
                          p: 2,
                          borderRadius: 2,
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0'
                        }}>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                              Start Date
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {subscriptionProgress.startDate.toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric' 
                              })}
                            </Typography>
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                              End Date
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {subscriptionProgress.endDate.toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric' 
                              })}
                            </Typography>
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                              Days Remaining
                            </Typography>
                            <Typography 
                              variant="body2" 
                              sx={{ 
                                fontWeight: 600,
                                color: subscriptionProgress.daysRemaining <= 30 ? theme.palette.error.main : theme.palette.text.primary
                              }}
                            >
                              {subscriptionProgress.daysRemaining} days
                            </Typography>
                          </Box>
                        </Box>
                      </>
                    ) : (
                      <Box sx={{ 
                        p: 3, 
                        borderRadius: 2, 
                        background: '#f8fafc', 
                        border: '1px solid #e2e8f0',
                        textAlign: 'center'
                      }}>
                        <Typography variant="body1" color="text.secondary">
                          No subscription dates available
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  {/* Application Manager Card */}
                  <Box sx={{ mt: 4, p: 3, borderRadius: 3, background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', border: '1px solid #e2e8f0' }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontFamily: "Rotunda Regular, sans-serif",
                        color: theme.palette.primary.main,
                        fontWeight: 600,
                        mb: 2
                      }}
                    >
                      Application Incharge
                    </Typography>
                    
                    {/* Loading State */}
                    {applicationManagerLoading && (
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 3 }}>
                        <CircularProgress size={24} sx={{ color: theme.palette.secondary.main, mr: 2 }} />
                        <Typography variant="body2" color="text.secondary">
                          Loading Application Incharge...
                        </Typography>
                      </Box>
                    )}
                    
                    {/* Error State - Only show if we tried to fetch but failed */}
                    {!applicationManagerLoading && applicationManagerError && (
                      <Box sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="body2" color="error" sx={{ mb: 1 }}>
                          {applicationManagerError}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Please try refreshing the page or contact support if the issue persists
                        </Typography>
                      </Box>
                    )}
                    
                    {/* Success State - Application Manager Data */}
                    {!applicationManagerLoading && applicationManager && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            width: 50,
                            height: 50,
                            border: `2px solid ${theme.palette.secondary.main}`,
                          }}
                          src={applicationManager.avatar}
                          alt={applicationManager.name}
                        />
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontFamily: "Rotunda Regular, sans-serif",
                              color: theme.palette.text.primary,
                              fontWeight: 600,
                              mb: 0.5
                            }}
                          >
                            {applicationManager.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {applicationManager.email !== 'N/A' ? (
                              <a 
                                href={`mailto:${applicationManager.email}`}
                                style={{ 
                                  color: 'inherit', 
                                  textDecoration: 'none',
                                  cursor: 'pointer'
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.textDecoration = 'underline';
                                  e.currentTarget.style.color = theme.palette.secondary.main;
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.textDecoration = 'none';
                                  e.currentTarget.style.color = 'inherit';
                                }}
                              >
                                {applicationManager.email}
                              </a>
                            ) : (
                              applicationManager.email
                            )}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Tooltip title={applicationManager.email !== 'N/A' ? `Email ${applicationManager.name}` : 'No email available'}>
                            <Button 
                              variant="outlined" 
                              size="small"
                              disabled={applicationManager.email === 'N/A'}
                              onClick={() => {
                                if (applicationManager.email !== 'N/A') {
                                  window.location.href = `mailto:${applicationManager.email}?subject=Contact from FirstStep Dashboard`;
                                }
                              }}
                              sx={{
                                borderColor: theme.palette.secondary.main,
                                color: theme.palette.secondary.main,
                                '&:hover': { 
                                  borderColor: theme.palette.secondary.dark,
                                  background: `${theme.palette.secondary.main}10`
                                },
                                '&:disabled': {
                                  borderColor: theme.palette.text.disabled,
                                  color: theme.palette.text.disabled
                                }
                              }}
                            >
                              Contact
                            </Button>
                          </Tooltip>
                          <Tooltip title="View details">
                            <Button 
                              variant="contained" 
                              size="small"
                              onClick={() => {
                                alert(`Application Incharge Details:\n\nName: ${applicationManager.name}\nEmail: ${applicationManager.email !== 'N/A' ? applicationManager.email : 'Not available'}\n\nThis is your assigned Application Incharge who will help you with your job search journey.`);
                              }}
                              sx={{
                                background: theme.palette.secondary.main,
                                '&:hover': { 
                                  background: theme.palette.secondary.dark
                                }
                              }}
                            >
                              About
                            </Button>
                          </Tooltip>
                        </Box>
                      </Box>
                    )}
                    
                    {/* No Application Incharge Assigned */}
                    {!applicationManagerLoading && !applicationManagerError && !applicationManager && (
                      <Box sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                          No Application Incharge assigned yet
                        </Typography>
                        <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 1 }}>
                          Your Application Incharge will be assigned soon
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </StyledCard>
              </PremiumLock>

              {/* Right Column - Recent Activity - Premium Feature */}
              <PremiumLock>
                <StyledCard sx={{ p: 4, height: 'fit-content', background: 'white' }}>
                  <Typography
                    variant="h5"
                    sx={{
                      fontFamily: "Rotunda Regular, sans-serif",
                      fontWeight: 600,
                      mb: 3,
                      color: theme.palette.primary.main,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2
                    }}
                  >
                    <Activity size={24} />
                    Recent Activity
                  </Typography>
                
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {recentActivity.map((activity: any) => (
                      <Box key={activity.id} sx={{ 
                        display: 'flex', 
                        gap: 3, 
                        p: 2, 
                        borderRadius: 2,
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0'
                      }}>
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            backgroundColor: theme.palette.secondary.main,
                            mt: 1,
                            flexShrink: 0
                          }}
                        />
                        <Box>
                          <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
                            {activity.action}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {activity.time}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                                                     
                  <Tooltip title="View All Activity">
                    <Button 
                      variant="contained" 
                      endIcon={<ArrowRight size={16} />}
                      sx={{ 
                        mt: 4, 
                        width: '100%',
                        background: theme.palette.primary.main,
                        '&:hover': { background: theme.palette.primary.dark }
                      }}
                      >
                      View All Activity
                    </Button>
                  </Tooltip>
                </StyledCard>
              </PremiumLock>
            </Box>
          )}
        </Box>
      </Box>

      {/* QuickActions Component - Only show when authenticated */}
      {isAuthenticated && <QuickActions />}


      {/* Floating Create Ticket Button - Only for Premium Users */}
      {isAuthenticated && isPremiumUser && (
        <Button
          variant="contained"
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            minWidth: 140,
            height: 48,
            borderRadius: 8,
            background: `linear-gradient(135deg, #2D5A6B 0%, #1A3A47 100%)`,
            color: 'white',
            zIndex: theme.zIndex.speedDial,
            padding: '0 16px',
            fontFamily: "Rotunda Regular, sans-serif",
            fontWeight: 700,
            fontSize: '0.9rem',
            textTransform: 'none',
            letterSpacing: '0.6px',
            overflow: 'hidden',
            '&:hover': {
              background: `linear-gradient(135deg, #1A3A47 0%, #0F252E 100%)`,
              transform: 'translateY(-3px) scale(1.02)',
              boxShadow: `0 12px 32px rgba(0, 0, 0, 0.18), 0 4px 16px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.2)`,
              border: `1px solid rgba(255, 255, 255, 0.2)`,
            },
            '&:active': {
              transform: 'translateY(-1px) scale(0.98)',
              boxShadow: `0 6px 20px rgba(0, 0, 0, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1)`,
            },
            transition: theme.transitions.create(['transform', 'box-shadow', 'background', 'border'], {
              duration: theme.transitions.duration.standard,
              easing: theme.transitions.easing.easeInOut,
            }),
            '& .MuiTouchRipple-root': {
              borderRadius: 8,
            },
          }}
          onClick={() => {
            console.log('Create Ticket clicked');
            // Add your ticket creation logic here
            alert('Create Ticket functionality will be implemented here');
          }}
          aria-label="Create Support Ticket"
        >
          Create Ticket
        </Button>
      )}

      {/* Task Iframe Dialog - Similar to QuickActions */}
      <Dialog
  open={showTaskIframe}
  onClose={() => setShowTaskIframe(false)}
  maxWidth={false}
  PaperProps={{
    sx: {
      borderRadius: 0,
      background: '#ffffff',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
      height: '90vh',
      width: '35%',
      maxWidth: '45%',
      margin: 'auto',
      marginTop: '4vh',
      position: 'relative',
      overflow: 'hidden', // 🔹 Important: remove inner scrolls & gaps
      padding: 0,
    }
  }}
  BackdropProps={{
    sx: {
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    }
  }}
  sx={{
    '& .MuiDialog-container': {
      alignItems: 'flex-start',
      justifyContent: 'center',
    
      paddingTop: 0,
    }
  }}
>
  <DialogContent
    sx={{
      p: 0,
      height: '100%',
      overflow: 'auto', // Enable scrolling
      position: 'relative',
      background: '#ffffff',
      // Hide scrollbar but keep scrolling functionality
      '&::-webkit-scrollbar': {
        display: 'none',
        width: 0,
        height: 0,
        background: 'transparent',
      },
      scrollbarWidth: 'none', // Firefox
      msOverflowStyle: 'none', // IE and Edge
    }}
  >
    <IconButton
      onClick={() => setShowTaskIframe(false)}
      sx={{
        position: 'absolute',
        top: 16,
        right: 16,
        zIndex: 1000,
        background: 'rgba(0, 0, 0, 0.7)',
        color: 'white',
        '&:hover': {
          background: 'rgba(0, 0, 0, 0.9)',
          transform: 'scale(1.1)',
        },
        transition: 'all 0.2s ease-in-out',
      }}
    >
      <X size={24} />
    </IconButton>

    <Box
      sx={{
        flex: 1,
        width: '100%',
        height: '100%',
        p: 0,
        m: 0,
        overflow: 'auto', // Enable scrolling
        background: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        // Hide scrollbar but keep scrolling functionality
        '&::-webkit-scrollbar': {
          display: 'none',
          width: 0,
          height: 0,
          background: 'transparent',
        },
        scrollbarWidth: 'none', // Firefox
        msOverflowStyle: 'none', // IE and Edge
        '& > div': {
          margin: 0,
          padding: 0,
          width: '100%',
          height: 'auto', // Allow dynamic height adjustment
          minHeight: '100%', // Start at full height
          display: 'block',
          // Hide scrollbar on child divs
          '&::-webkit-scrollbar': {
            display: 'none',
            width: 0,
            height: 0,
          },
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        },
        '& iframe': {
          width: '100%',
          height: 'auto', // Allow dynamic height adjustment
          minHeight: '100%', // Start at full height
          border: 'none',
          margin: 0,
          padding: 0,
          display: 'block',
          verticalAlign: 'top',
          background: '#ffffff',
          // Hide scrollbar inside iframe (note: can't control iframe content scrollbar due to cross-origin)
          '&::-webkit-scrollbar': {
            display: 'none',
            width: 0,
            height: 0,
          },
        },
      }}
    >
      {selectedTaskFormPerma ? (
        <Box
          id={`zf_div_${selectedTaskFormPerma}`}
          sx={{
            width: '100%',
            height: 'auto', // Allow dynamic height adjustment
            minHeight: '100%', // Start at full height
            margin: 0,
            padding: 0,
            display: 'block',
          }}
        />
      ) : (
        <iframe
          src={selectedTaskUrl}
          title={selectedTaskTitle}
          allow="geolocation;"
          scrolling="no"
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            margin: 0,
            padding: 0,
            display: 'block',
            verticalAlign: 'top',
            overflow: 'hidden',
            background: '#ffffff',
          }}
        />
      )}
    </Box>
  </DialogContent>
</Dialog>


    </Box>
  );
  console.log(isAuthenticated);
};

// Removed mapStateToProps and mapDispatchToProps - now using hooks

// Use hooks instead of connect for better compatibility
const DashboardWithRedux = () => {
  const userInformation = useSelector((state: any) => state.userInformation);
  const applicationState = useSelector((state: any) => state.applicationState);
  
  return <Dashboard userInformation={userInformation} applicationState={applicationState} />;
};

export default DashboardWithRedux;