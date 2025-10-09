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
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  ArrowRight,
  Activity,
  Award,
  Lock
} from 'lucide-react';
import { useSelector } from 'react-redux';
import QuickActions from '../firstStepQuickActions/QuickActions';
import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';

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

const PremiumLockOverlay = styled(Box)(({ theme }) => ({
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
  const { userInformation } = props || {};
  const { user: mockUser, stats, recentActivity, applicationManager } = userInformation || {};
  const { user: auth0User, isAuthenticated, isLoading, error } = useAuth0();
  
  // Task completion state
  const [taskCompletion, setTaskCompletion] = useState({
    intakeForm: false,
    paymentLink: false,
    customDocument: false
  });
  
  // Get backend data from Redux
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const directPremiumSubscription = useSelector((state: any) => state.userInformation?.premiumSubscription);
  const reduxUserInformation = useSelector((state: any) => state.userInformation);
  
  // Use props or Redux data
  const finalUserInformation = userInformation || reduxUserInformation || {};
  
  // Get user properties (backend data priority)
  const userName = backendUser?.name || auth0User?.name || auth0User?.nickname || auth0User?.email?.split('@')[0] || mockUser?.name || 'User';
  const userEmail = backendUser?.email || auth0User?.email || mockUser?.email || 'user@example.com';
  const userPicture = backendUser?.avatar || backendUser?.picture || auth0User?.picture || auth0User?.avatar || mockUser?.avatar;
  
  const progressPercentage = ((stats.totalDays - stats.daysLeft) / stats.totalDays) * 100;

  // Check if user has premium subscription
  const isPremiumUser = directPremiumSubscription?.type === 'Premium Plan';
  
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

  return (
    <Box sx={{
      minHeight: 'calc(100vh - 80px)',
      background: '#ffffff',
    }}>
      {/* Hero Section with Teal Background */}
      <Box sx={{
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        color: 'white',
        p: { xs: 3, md: 6 },
        pb: { xs: 4, md: 8 }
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
          {isAuthenticated && !isAdmin && 
           (!taskCompletion.intakeForm || !taskCompletion.paymentLink || !taskCompletion.customDocument) && (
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
              
              <Box sx={{ 
                display: 'grid', 
                gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                gap: 3
              }}>
                {/* Intake Form Task - Only show if not completed */}
                {!taskCompletion.intakeForm && (
                  <Box sx={{
                    p: 3,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)',
                    border: `1px solid ${theme.palette.info.light}`,
                    textAlign: 'center',
                    position: 'relative'
                  }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.info.dark, mb: 2 }}>
                      📋 Intake Form
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Complete your intake form to get started
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => {
                        // Handle intake form completion
                        console.log('Opening intake form...');
                        alert('Intake form opened! Complete the form to mark this task as done.');
                        // Simulate task completion after user interaction
                        setTimeout(() => {
                          setTaskCompletion(prev => ({ ...prev, intakeForm: true }));
                          alert('Intake form completed! Task marked as done.');
                        }, 2000);
                      }}
                      sx={{
                        background: theme.palette.info.main,
                        '&:hover': { background: theme.palette.info.dark }
                      }}
                    >
                      Complete Form
                    </Button>
                    {/* Completion indicator */}
                    <Box sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: '#f59e0b',
                    }} />
                  </Box>
                )}

                {/* Payment Link Task - Only show if not completed */}
                {!taskCompletion.paymentLink && (
                  <Box sx={{
                    p: 3,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #f0fdf4 0%, #f7fee7 100%)',
                    border: `1px solid #86efac`,
                    textAlign: 'center',
                    position: 'relative'
                  }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#166534', mb: 2 }}>
                      💳 Payment Link
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Complete your payment to activate premium features
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => {
                        // Handle payment completion
                        console.log('Opening payment link...');
                        alert('Payment link opened! Complete the payment to mark this task as done.');
                        // Simulate payment completion after user interaction
                        setTimeout(() => {
                          setTaskCompletion(prev => ({ ...prev, paymentLink: true }));
                          alert('Payment completed! Task marked as done.');
                        }, 2000);
                      }}
                      sx={{
                        background: '#10b981',
                        '&:hover': { background: '#059669' }
                      }}
                    >
                      Make Payment
                    </Button>
                    {/* Completion indicator */}
                    <Box sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: '#f59e0b',
                    }} />
                  </Box>
                )}

                {/* Custom Document Task - Only show if not completed */}
                {!taskCompletion.customDocument && (
                  <Box sx={{
                    p: 3,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
                    border: `1px solid #c4b5fd`,
                    textAlign: 'center',
                    position: 'relative'
                  }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#7c3aed', mb: 2 }}>
                      📎 Custom Document
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Review and submit required documents
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => {
                        // Handle custom document completion
                        console.log('Opening custom document...');
                        alert('Custom document opened! Review and submit to mark this task as done.');
                        // Simulate document completion after user interaction
                        setTimeout(() => {
                          setTaskCompletion(prev => ({ ...prev, customDocument: true }));
                          alert('Custom document completed! Task marked as done.');
                        }, 2000);
                      }}
                      sx={{
                        background: '#8b5cf6',
                        '&:hover': { background: '#7c3aed' }
                      }}
                    >
                      View Document
                    </Button>
                    {/* Completion indicator */}
                    <Box sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: '#f59e0b',
                    }} />
                  </Box>
                )}
              </Box>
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
                    Job Search Progress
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
                    
                    <Box sx={{ mb: 2 }}>
                      <StyledProgressBar
                        variant="determinate"
                        value={progressPercentage}
                      />
                      <Typography variant="caption" sx={{ mt: 1, color: theme.palette.text.secondary }}>
                        Progress: {progressPercentage.toFixed(0)}%
                      </Typography>
                    </Box>

                    <Box sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <Typography variant="body1" color="text.secondary">
                        {stats.totalDays - stats.daysLeft} of {stats.totalDays} days completed
                      </Typography>
                      <Typography
                        variant="h5"
                        sx={{
                          fontWeight: 700,
                          color: theme.palette.secondary.main
                        }}
                      >
                        {Math.round(progressPercentage)}%
                      </Typography>
                    </Box>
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
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar
                        sx={{
                          width: 50,
                          height: 50,
                          border: `2px solid ${theme.palette.secondary.main}`,
                        }}
                        src={applicationManager.avatar}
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
                          {applicationManager.email}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title="Contact">
                          <Button 
                            variant="outlined" 
                            size="small"
                            sx={{
                              borderColor: theme.palette.secondary.main,
                              color: theme.palette.secondary.main,
                              '&:hover': { 
                                borderColor: theme.palette.secondary.dark,
                                background: `${theme.palette.secondary.main}10`
                              }
                            }}
                          >
                            Contact
                          </Button>
                        </Tooltip>
                        <Tooltip title="About">
                          <Button 
                            variant="contained" 
                            size="small"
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