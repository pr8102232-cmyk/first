import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  AppBar,
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
  Button,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  useTheme,
  Tooltip,
  Divider,
  ListItemIcon,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Bell,
  LogOut,
  Home,
  MessageSquare,
  MoreHorizontal,
  GraduationCap,
  User,
  FileText,
  Plus,
  X,
  CreditCard,
  Users,
  Download,
  ExternalLink,
  ClipboardList,
  Star,
  Receipt,
  ShoppingCart,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { 
  useNotificationCount, 
  useNotifications, 
  useMarkAllNotificationsAsRead,
  formatNotificationMessage,
  getNotificationIcon,
  formatRelativeTime,
  Notification
} from '../../firstStepServices/firstStepNotificationService';
import { downloadUserAttachment, getUserAttachments, type UserAttachments } from '../../firstStepServices/firstStepUserAttachmentService';

interface NavbarProps {
  windowProp?: () => Window;   
  userInformation?: any;
  dispatch?: any;
}

const drawerWidth = 280;
const navItems = [
  { label: 'Dashboard', icon: Home, path: '/dashboard', segment: 'dashboard' },
  { label: 'Interview Prep', icon: MessageSquare, path: '/interview-prep', segment: 'interview-prep' },
  { label: 'Learning Center', icon: GraduationCap, path: '/learning-center', segment: 'learning-center' },
  { label: 'Profile', icon: User, path: '/profile', segment: 'profile' },
  { label: 'More', icon: MoreHorizontal, path: '/more', segment: 'more' }
];

// Auth buttons (Login/Signup)
const AuthButtons: React.FC<{ ignoreLoading?: boolean }> = ({ ignoreLoading = false }) => {
  const { loginWithRedirect, isAuthenticated, isLoading } = useAuth0();

  // Don't show buttons if authenticated
  // For mobile menu, ignore loading state to show buttons immediately
  if (isAuthenticated) return null;
  
  // If not ignoring loading and still loading, show a placeholder or return null
  if (!ignoreLoading && isLoading) return null;

  // Both Sign In and Sign Up use the same handler since we're using Google OAuth
  const handleAuth = () => {
    loginWithRedirect({
      appState: { returnTo: window.location.pathname }
    });
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 1.5, sm: 1 }, width: { xs: '100%', sm: 'auto' }, alignItems: 'stretch' }}>
      <Button
        onClick={handleAuth}
        variant="outlined"
        color="primary"
        sx={{ 
          textTransform: "none", 
          fontWeight: 600, 
          borderRadius: 2,
          borderColor: (theme: any) => theme.palette.primary.main,
          color: (theme: any) => `${theme.palette.primary.main} !important`,
          width: { xs: '100%', sm: 'auto' },
          fontSize: { xs: '0.8rem', sm: '0.85rem' },
          py: { xs: 1, sm: 0.6 },
          px: { xs: 2.5, sm: 1.5 },
          display: 'block',
          minWidth: { xs: '100%', sm: 'auto' },
          '&:hover': {
            borderColor: theme => theme.palette.primary.dark,
            backgroundColor: 'rgba(2, 51, 69, 0.04)',
          }
        }}
      >
        Sign In
      </Button>
      <Button
        onClick={handleAuth}
        variant="contained"
        color="primary"
        sx={{ 
          textTransform: "none", 
          fontWeight: 600, 
          borderRadius: 2,
          boxShadow: '0 4px 12px rgba(2, 51, 69, 0.3)',
          width: { xs: '100%', sm: 'auto' },
          fontSize: { xs: '0.8rem', sm: '0.85rem' },
          py: { xs: 1, sm: 0.6 },
          px: { xs: 2.5, sm: 1.5 },
          display: 'block',
          minWidth: { xs: '100%', sm: 'auto' },
          '&:hover': {
            boxShadow: '0 6px 20px rgba(2, 51, 69, 0.4)',
            transform: 'translateY(-1px)',
          }
        }}
      >
        Sign Up
      </Button>
    </Box>
  );
};

const Navbar: React.FC<NavbarProps> = ({ windowProp }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get user data from Redux
  const userInformation = useSelector((state: any) => state.userInformation);
  const { user: mockUser } = userInformation || {};
  const directPremiumSubscription = useSelector((state: any) => state.userInformation?.premiumSubscription);

  const { logout, isAuthenticated, user: auth0User, isLoading: auth0Loading, loginWithRedirect } = useAuth0();
  
  // Use Auth0 user if authenticated, otherwise mock data
  const user = isAuthenticated && auth0User ? auth0User : mockUser;

  // Check if user has paid subscription (Essentials, Elite, or Premium Plan)
  const isPaidUser = ['Premium Plan', 'Elite', 'Essentials', 'Premium'].includes(directPremiumSubscription?.type);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [documentModalOpen, setDocumentModalOpen] = useState(false);
  const [documentAttachments, setDocumentAttachments] = useState<UserAttachments | null>(null);
  const [documentLoading, setDocumentLoading] = useState(false);
  const [notificationAnchor, setNotificationAnchor] = useState<null | HTMLElement>(null);
  const [moreMenuAnchor, setMoreMenuAnchor] = useState<null | HTMLElement>(null);
  const [unauthenticatedMoreMenuAnchor, setUnauthenticatedMoreMenuAnchor] = useState<null | HTMLElement>(null);
  const [hasCompletedInitialAuthCheck, setHasCompletedInitialAuthCheck] = useState(false);
  const isFirstRender = useRef(true);
  const open = Boolean(anchorEl);
  const notificationOpen = Boolean(notificationAnchor);
  const moreMenuOpen = Boolean(moreMenuAnchor);
  const unauthenticatedMoreMenuOpen = Boolean(unauthenticatedMoreMenuAnchor);

  // Get user ID for notifications
  const userId = user?.sub || user?.user_id || user?.id;

  // Notification hooks
  const { data: notificationCount, isLoading: countLoading } = useNotificationCount(userId);
  const { data: notificationsData, isLoading: notificationsLoading } = useNotifications(userId, 10, 0, false);
  const markAllAsReadMutation = useMarkAllNotificationsAsRead();

  // Filter notifications: for JOB_APPLY, only show if isDashboard is true
  const notifications = (notificationsData?.notifications || []).filter((notification: Notification) => {
    if (notification.actionType === 'JOB_APPLY') {
      // Only show JOB_APPLY notifications where isDashboard is true
      return notification.metadata?.isDashboard === true;
    }
    // Include all other notification types
    return true;
  });
  const unreadCount = notificationCount?.count || 0;

  // Track when initial authentication check is complete
  // This prevents the flash of Sign In/Sign Up buttons on page refresh
  useEffect(() => {
    // Mark that we've had at least one render
    isFirstRender.current = false;
    
    // If Auth0 is not loading, check authentication state
    if (!auth0Loading) {
      // If authenticated, wait for Redux store to populate user data
      if (isAuthenticated) {
        // Wait for user info to be loaded in Redux
        if (userInformation?.user || userInformation?.userRole !== undefined) {
          setHasCompletedInitialAuthCheck(true);
        }
      } else {
        // If not authenticated, set immediately to show navbar for landing page
        setHasCompletedInitialAuthCheck(true);
      }
    }
  }, [auth0Loading, isAuthenticated, userInformation?.user, userInformation?.userRole]);

  // Check if user might be admin (Application_Incharge, Job_Collector, or Super_Admin)
  const mightBeAdmin = auth0User?.user_metadata?.role === 'Application_Incharge' || 
                      auth0User?.auth0_data?.user_metadata?.role === 'Application_Incharge' ||
                      auth0User?.user_metadata?.role === 'Job_Collector' || 
                      auth0User?.auth0_data?.user_metadata?.role === 'Job_Collector' ||
                      auth0User?.user_metadata?.role === 'Super_Admin' || 
                      auth0User?.auth0_data?.user_metadata?.role === 'Super_Admin';
  const isDeterminingRole = isAuthenticated && mightBeAdmin && userInformation?.userRole === null;
  
  // Comprehensive loading check - check if we're still determining authentication status
  // Wait for both Auth0 AND Redux user information to be ready
  // For non-authenticated users, don't wait - show navbar immediately
  const isUserInfoLoading = isAuthenticated && (!userInformation?.user || userInformation?.userRole === undefined);
  const isLoadingAuth = isAuthenticated ? (isFirstRender.current || auth0Loading || isUserInfoLoading || !hasCompletedInitialAuthCheck) : false;
  
  // Debug logging

  // Filter nav items by user role

  const filteredNavItems = userInformation?.isAdmin
    ? userInformation?.userRole === 'Application_Incharge'
      ? [
          { label: 'Dashboard', icon: Home, path: '/application-incharge/dashboard', segment: 'dashboard' },
          { label: 'Apply Jobs', icon: FileText, path: '/application-incharge/apply-jobs', segment: 'apply-jobs' },
          { label: 'OD Jobs', icon: ClipboardList, path: '/application-incharge/job-submissions', segment: 'job-submissions' },
          { label: 'Profile', icon: User, path: '/application-incharge/profile', segment: 'profile' },
          { label: 'More', icon: MoreHorizontal, path: '/more', segment: 'more' }
        ]
      : userInformation?.userRole === 'Job_Collector'
      ? [
          { label: 'Dashboard', icon: Home, path: '/job-collector/dashboard', segment: 'dashboard' },
          { label: 'Add Jobs', icon: null, path: '/job-collector/add-jobs', segment: 'add-jobs' },
          { label: 'Profile', icon: User, path: '/job-collector/profile', segment: 'profile' },
          { label: 'More', icon: MoreHorizontal, path: '/more', segment: 'more' }
        ]
      : userInformation?.userRole === 'Super_Admin'
      ? [
          { label: 'Dashboard', icon: Home, path: '/super-admin/dashboard', segment: 'dashboard' },
          { label: 'Automations', icon: FileText, path: '/super-admin/automations', segment: 'automations' },
          { label: 'Communications', icon: MessageSquare, path: '/super-admin/communications', segment: 'communications' },
          { label: 'Prompt Control', icon: FileText, path: '/super-admin/prompt-control', segment: 'prompt-control' },
          { label: 'AIC', icon: Users, path: '/super-admin/aic-dashboard', segment: 'aic-dashboard' },
          { label: 'UDC', icon: Users, path: '/super-admin/udc-dashboard', segment: 'udc-dashboard' },
          { label: 'Orders', icon: ShoppingCart, path: '/super-admin/orders', segment: 'orders' }
        ]
      : navItems
    : isPaidUser
    ? [
        { label: 'Dashboard', icon: Home, path: '/dashboard', segment: 'dashboard' },
        { label: 'Add Job', icon: Plus, path: '/add-job', segment: 'add-job' },
        { label: 'Interview Prep', icon: MessageSquare, path: '/interview-prep', segment: 'interview-prep' },
        { label: 'Learning Center', icon: GraduationCap, path: '/learning-center', segment: 'learning-center' },
        { label: 'Profile', icon: User, path: '/profile', segment: 'profile' },
        { label: 'More', icon: MoreHorizontal, path: '/more', segment: 'more' }
      ]
    : navItems;

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  // Navigation handler
  const handleNavigation = (path: string, event?: React.MouseEvent<HTMLElement>) => {
    // If it's "More", show menu instead of navigating
    if (path === '/more' && event) {
      setMoreMenuAnchor(event.currentTarget);
    } else {
      navigate(path);
    }
  };

  // Handle More menu close
  const handleMoreMenuClose = () => {
    setMoreMenuAnchor(null);
  };

  // Handle Unauthenticated More menu
  const handleUnauthenticatedMoreMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setUnauthenticatedMoreMenuAnchor(event.currentTarget);
  };

  const handleUnauthenticatedMoreMenuClose = () => {
    setUnauthenticatedMoreMenuAnchor(null);
  };

  // Fetch document attachments
  const handleFetchDocumentAttachments = async (userId: string) => {
    try {
      setDocumentLoading(true);
      const attachments = await getUserAttachments(userId);
      setDocumentAttachments(attachments);
    } catch (error: any) {
      setDocumentAttachments({ defaultAttachments: [], additionalDocuments: [] });
    } finally {
      setDocumentLoading(false);
    }
  };

  // Handle More menu item click
  const handleMoreMenuItemClick = async (action: string) => {
    handleMoreMenuClose();
    
    // Get current user ID
    const userId = userInformation?.user?.user_id || userInformation?.user?.sub || userInformation?.user_id;
    
    if (!userId) {
      return;
    }

    // Handle different actions
    switch (action) {
      case 'intake-form':
        try {
          await downloadUserAttachment(userId, 'Intake Form');
        } catch (error: any) {
          alert(`Failed to download Intake Form: ${error.message || 'File not found'}`);
        }
        break;
      case 'payment-details':
        // Add navigation logic here
        break;
      case 'orders':
        navigate('/orders');
        break;
      case 'welcome-letter':
        try {
          await downloadUserAttachment(userId, 'Welcome Letter');
        } catch (error: any) {
          alert(`Failed to download Welcome Letter: ${error.message || 'File not found'}`);
        }
        break;
      case 'terms-and-conditions':
        try {
          await downloadUserAttachment(userId, 'Terms & Conditions');
        } catch (error: any) {
          alert(`Failed to download Terms & Conditions: ${error.message || 'File not found'}`);
        }
        break;
      case 'document':
        setDocumentModalOpen(true);
        // Fetch user attachments when opening the modal
        handleFetchDocumentAttachments(userId);
        break;
      default:
        break;
    }
  };

  const handleNotificationClick = async (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchor(event.currentTarget);
    
    // Automatically mark all notifications as read when opening the panel
    if (userId && unreadCount > 0) {
      try {
        await markAllAsReadMutation.mutateAsync(userId);
      } catch (error) {
      }
    }
  };

  const handleNotificationClose = () => {
    setNotificationAnchor(null);
  };

  // Direct logout - Auth0 handles state clearing and redirect
  // Both Sign In and Sign Up use the same handler since we're using Google OAuth
  const handleAuth = () => {
    loginWithRedirect({
      appState: { returnTo: window.location.pathname }
    });
  };


  const handleSignOut = async () => {
    
    try {
      // Auth0 logout with proper return URL - let Auth0 handle everything
      const returnToUrl = windowProp ? windowProp().location.origin : window.location.origin;
      
      // Perform Auth0 logout which will redirect to the return URL
      // Auth0 will handle clearing the session and redirecting
      await logout({ 
        logoutParams: { 
          returnTo: returnToUrl 
        } 
      });

    } catch (error) {
      
      // Fallback: Force redirect to unauthorized dashboard
      window.location.href = '/';
    }
  };

  const handleDrawerToggle = () => {
    setMobileOpen((prevState) => !prevState);
  };

  const drawer = (
    <Box sx={{ height: '100%', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' }}>
      <Box sx={{ p: 3, textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: 1
          }}
        >
          FirstStep
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Your career journey starts here
        </Typography>
      </Box>

      {isLoadingAuth ? (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={40} sx={{ color: theme.palette.primary.main }} />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Loading...
          </Typography>
        </Box>
      ) : isAuthenticated ? (
        <List sx={{ 
          px: 2, 
          py: 2,
          backgroundColor: 'transparent',
          '& .MuiListItem-root': {
            backgroundColor: 'transparent',
          },
          '& .MuiListItemButton-root': {
            backgroundColor: 'transparent',
            '&.Mui-selected': {
              backgroundColor: 'transparent',
            },
            '&.Mui-focusVisible': {
              backgroundColor: 'transparent',
            },
          }
        }}>
          {isDeterminingRole ? (
            <ListItem sx={{ justifyContent: 'center', py: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Loading navigation...
              </Typography>
            </ListItem>
          ) : (
            <>
              {/* Main Navigation Items - Exclude "More" on mobile */}
              {filteredNavItems
                .filter((item) => item.path !== '/more')
                .map((item) => {
                const IconComponent = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <ListItem key={item.label} disablePadding sx={{ mb: 1 }}>
                    <Tooltip title={item.label} placement="right">
                      <ListItemButton
                        onClick={(e) => handleNavigation(item.path, e)}
                        sx={{
                          borderRadius: 2,
                          backgroundColor: isActive ? `${theme.palette.primary.main} !important` : 'transparent',
                          color: isActive ? 'white !important' : theme.palette.text.primary,
                          '&:hover': {
                            backgroundColor: isActive ? `${theme.palette.primary.dark} !important` : theme.palette.action.hover,
                          },
                          '&.Mui-selected': {
                            backgroundColor: isActive ? `${theme.palette.primary.main} !important` : 'transparent',
                            color: isActive ? 'white !important' : theme.palette.text.primary,
                          },
                          '&.Mui-focusVisible': {
                            backgroundColor: isActive ? `${theme.palette.primary.main} !important` : 'transparent',
                          },
                          px: 2,
                          py: 1.5,
                          width: '100%',
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                          {IconComponent && (
                            <IconComponent 
                              size={20} 
                              style={{ 
                                color: isActive ? 'white' : 'inherit' 
                              }} 
                            />
                          )}
                          <ListItemText
                            primary={item.label}
                            primaryTypographyProps={{
                              style: {
                                textTransform: 'none',
                                fontWeight: isActive ? 600 : 500,
                                color: isActive ? 'white' : 'inherit'
                              }
                            }}
                          />
                        </Box>
                      </ListItemButton>
                    </Tooltip>
                  </ListItem>
                );
              })}
              
              {/* More Menu Items - Show directly on mobile */}
              <Divider sx={{ my: 2 }} />
              
              {/* Payment Details - ONLY for Paid Users */}
              {isPaidUser && (
                <ListItem disablePadding sx={{ mb: 1, backgroundColor: 'transparent' }}>
                  <ListItemButton
                    selected={false}
                    onClick={() => {
                      handleMoreMenuItemClick('payment-details');
                      handleDrawerToggle();
                    }}
                    sx={{
                      borderRadius: 2,
                      backgroundColor: 'transparent !important',
                      color: theme.palette.text.primary,
                      '&:hover': {
                        backgroundColor: `${theme.palette.action.hover} !important`,
                      },
                      '&.Mui-selected': {
                        backgroundColor: 'transparent !important',
                      },
                      '&.Mui-focusVisible': {
                        backgroundColor: 'transparent !important',
                      },
                      '&:focus': {
                        backgroundColor: 'transparent !important',
                      },
                      px: 2,
                      py: 1.5,
                      width: '100%',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      <CreditCard size={20} />
                      <ListItemText
                        primary="Payment Details"
                        primaryTypographyProps={{
                          style: {
                            textTransform: 'none',
                            fontWeight: 500
                          }
                        }}
                      />
                    </Box>
                  </ListItemButton>
                </ListItem>
              )}

              {/* Orders - Available to All Authenticated Users */}
              <ListItem disablePadding sx={{ mb: 1, backgroundColor: 'transparent' }}>
                <ListItemButton
                  selected={false}
                  onClick={() => {
                    handleMoreMenuItemClick('orders');
                    handleDrawerToggle();
                  }}
                  sx={{
                    borderRadius: 2,
                    backgroundColor: 'transparent !important',
                    color: theme.palette.text.primary,
                    '&:hover': {
                      backgroundColor: `${theme.palette.action.hover} !important`,
                    },
                    '&.Mui-selected': {
                      backgroundColor: 'transparent !important',
                    },
                    '&.Mui-focusVisible': {
                      backgroundColor: 'transparent !important',
                    },
                    '&:focus': {
                      backgroundColor: 'transparent !important',
                    },
                    px: 2,
                    py: 1.5,
                    width: '100%',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                    <Receipt size={20} />
                    <ListItemText
                      primary="Orders"
                      primaryTypographyProps={{
                        style: {
                          textTransform: 'none',
                          fontWeight: 500
                        }
                      }}
                    />
                  </Box>
                </ListItemButton>
              </ListItem>

              <Divider sx={{ my: 2 }} />

              {/* Document - Available to Everyone */}
              <ListItem disablePadding sx={{ mb: 1, backgroundColor: 'transparent' }}>
                <ListItemButton
                  selected={false}
                  onClick={() => {
                    handleMoreMenuItemClick('document');
                    handleDrawerToggle();
                  }}
                  sx={{
                    borderRadius: 2,
                    backgroundColor: 'transparent !important',
                    color: theme.palette.text.primary,
                    '&:hover': {
                      backgroundColor: `${theme.palette.action.hover} !important`,
                    },
                    '&.Mui-selected': {
                      backgroundColor: 'transparent !important',
                    },
                    '&.Mui-focusVisible': {
                      backgroundColor: 'transparent !important',
                    },
                    '&:focus': {
                      backgroundColor: 'transparent !important',
                    },
                    px: 2,
                    py: 1.5,
                    width: '100%',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                    <FileText size={20} />
                    <ListItemText
                      primary="Document"
                      primaryTypographyProps={{
                        style: {
                          textTransform: 'none',
                          fontWeight: 500
                        }
                      }}
                    />
                  </Box>
                </ListItemButton>
              </ListItem>
            </>
          )}
        </List>
      ) : (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
            Please sign in to access the menu
          </Typography>
          <AuthButtons />
        </Box>
      )}
    </Box>
  );

  const container = windowProp !== undefined ? () => windowProp().document.body : undefined;

  const navbarContent = (
    <>
      <CssBaseline />
      <AppBar
        position={isAuthenticated ? "fixed" : "relative"}
        sx={{
          backgroundColor: '#f5f9fa !important',
          ...(isAuthenticated ? {
            top: '0 !important',
            left: '0 !important',
            right: '0 !important',
            position: 'fixed !important',
            zIndex: '1300 !important',
          } : {
            position: 'relative !important',
            zIndex: 'auto',
          }),
          boxShadow: 'none',
          width: '100% !important',
        }}
      >
        <Toolbar sx={{ 
          minHeight: { xs: '64px !important', md: '96px !important' },
          px: { xs: isAuthenticated ? 3 : { xs: 2, sm: 3 }, md: '5rem' },
          justifyContent: 'space-between',
          position: 'relative',
        }}>
          {/* Mobile Menu Button - For authenticated users */}
          {isAuthenticated && (
            <IconButton
              color="inherit"
              aria-label="toggle menu"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{
                mr: 2,
                display: { md: 'none' },
                color: '#023345',
                zIndex: 51,
                position: 'relative',
              }}
            >
              {mobileOpen ? <X size={24} /> : <MenuIcon size={24} />}
            </IconButton>
          )}

          {/* Mobile Menu Button - For unauthenticated users */}
          {!isAuthenticated && (
            <IconButton
              color="inherit"
              aria-label="toggle menu"
              edge="start"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              sx={{
                mr: 2,
                display: { md: 'none' },
                color: '#023345',
                zIndex: 51,
                position: 'relative',
              }}
            >
              {mobileMenuOpen ? <X size={24} /> : <MenuIcon size={24} />}
            </IconButton>
          )}

          {/* Logo */}
          <Box
            onClick={() => navigate('/')}
            sx={{
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              ml: { xs: isAuthenticated ? 0 : -2, md: 0 },
              mr: { xs: isAuthenticated ? 0 : 'auto', md: 0 },
              flexGrow: { xs: isAuthenticated ? 1 : 0, md: 1 },
              justifyContent: { xs: isAuthenticated ? 'center' : 'flex-start', md: 'flex-start' },
              height: '150%',
            }}
          >
            <Box
              component="img"
              src="https://raw.githubusercontent.com/adminfirststep/firststep_assets/main/FSTLOGOTB.png"
              alt="FirstStep Logo"
              sx={{
                height: { xs: '5.5rem', md: '7rem' },
                maxHeight: { xs: '64px', md: '96px' },
                width: 'auto',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </Box>

          {/* Desktop Navigation - Show marketing links when not authenticated */}
          {!isLoadingAuth && !isAuthenticated && (
            <Box sx={{
              display: { xs: 'none', md: 'flex' },
              gap: { md: '2rem', lg: '2.5rem' },
              alignItems: 'center',
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              fontWeight: 300,
              fontSize: { md: '0.8rem', lg: '0.85rem' },
            }}>
              <Button
                onClick={() => {
                  const element = document.getElementById('whyfirststep');
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                sx={{
                  color: '#023345',
                  fontWeight: 300,
                  fontSize: { md: '0.8rem', lg: '0.85rem' },
                  textTransform: 'none',
                  letterSpacing: '-0.025em',
                  px: 0,
                  py: 0.5,
                  fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                  '&:hover': {
                    textDecoration: 'underline',
                    backgroundColor: 'transparent',
                  },
                }}
              >
                Why FirstStep
              </Button>
              <Button
                onClick={() => {
                  const element = document.getElementById('products-solutions');
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                sx={{
                  color: '#023345',
                  fontWeight: 300,
                  fontSize: { md: '0.8rem', lg: '0.85rem' },
                  textTransform: 'none',
                  letterSpacing: '-0.025em',
                  px: 0,
                  py: 0.5,
                  fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                  '&:hover': {
                    textDecoration: 'underline',
                    backgroundColor: 'transparent',
                  },
                }}
              >
                Products & Services
              </Button>
              <Button
                onClick={() => {
                  const element = document.getElementById('howitworks');
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                sx={{
                  color: '#023345',
                  fontWeight: 300,
                  fontSize: { md: '0.8rem', lg: '0.85rem' },
                  textTransform: 'none',
                  letterSpacing: '-0.025em',
                  px: 0,
                  py: 0.5,
                  fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                  '&:hover': {
                    textDecoration: 'underline',
                    backgroundColor: 'transparent',
                  },
                }}
              >
                How It Works
              </Button>
              <Button
                onClick={() => {
                  const element = document.getElementById('pricing');
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                sx={{
                  color: '#023345',
                  fontWeight: 300,
                  fontSize: { md: '0.8rem', lg: '0.85rem' },
                  textTransform: 'none',
                  letterSpacing: '-0.025em',
                  px: 0,
                  py: 0.5,
                  fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                  '&:hover': {
                    textDecoration: 'underline',
                    backgroundColor: 'transparent',
                  },
                }}
              >
                Pricing
              </Button>
              <Button
                onClick={handleUnauthenticatedMoreMenuClick}
                endIcon={<MoreHorizontal size={16} style={{ 
                  transform: unauthenticatedMoreMenuOpen ? 'rotate(90deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease'
                }} />}
                sx={{
                  color: unauthenticatedMoreMenuOpen ? 'white' : '#023345',
                  fontWeight: unauthenticatedMoreMenuOpen ? 500 : 300,
                  fontSize: { md: '0.8rem', lg: '0.85rem' },
                  textTransform: 'none',
                  letterSpacing: '-0.025em',
                  px: unauthenticatedMoreMenuOpen ? 2 : 0,
                  py: 0.5,
                  fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                  backgroundColor: unauthenticatedMoreMenuOpen ? '#023345' : 'transparent',
                  borderRadius: 2,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    textDecoration: unauthenticatedMoreMenuOpen ? 'none' : 'underline',
                    backgroundColor: unauthenticatedMoreMenuOpen ? '#034a63' : 'transparent',
                  },
                }}
              >
                More
              </Button>
            </Box>
          )}

          {/* Desktop Navigation - Only show when authenticated and loaded */}
          {!isLoadingAuth && isAuthenticated && (
            <Box sx={{
              display: { xs: 'none', md: 'flex' },
              gap: { md: 0.5, lg: 1 },
              alignItems: 'center',
              flexGrow: 1,
              ml: { md: 1, lg: 2 },
              flexWrap: 'wrap',
              justifyContent: 'center'
            }}>
              {isDeterminingRole ? (
                <Typography variant="body2" color="text.secondary">
                  Loading...
                </Typography>
              ) : (
                filteredNavItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = location.pathname === item.path || (item.path === '/more' && moreMenuOpen);
                return (
                  <Tooltip key={item.label} title={item.label}>
                    <Button
                      onClick={(e) => handleNavigation(item.path, e)}
                      startIcon={IconComponent ? <IconComponent size={18} /> : undefined}
                      sx={{
                        fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                        color: isActive ? theme.palette.primary.main : theme.palette.text.secondary,
                        fontWeight: isActive ? 600 : 500,
                        fontSize: { md: "0.85rem", lg: "0.95rem" },
                        textTransform: "none",
                        px: { md: 1.5, lg: 2 },
                        py: { md: 0.75, lg: 1 },
                        borderRadius: 2,
                        position: "relative",
                        backgroundColor: isActive ? 'rgba(2, 51, 69, 0.08)' : 'transparent',
                        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                        "&:hover": {
                          backgroundColor: "rgba(2, 51, 69, 0.12)",
                          color: theme.palette.primary.main,
                          transform: "translateY(-1px)",
                        },
                      }}
                    >
                      {item.label}
                    </Button>
                  </Tooltip>
                );
              })
              )}
            </Box>
          )}

          {/* Right Side Actions - Mobile (Notification & Profile Icons) */}
          {!isLoadingAuth && isAuthenticated && (
            <Box sx={{ 
              display: { xs: "flex", md: 'none' }, 
              gap: 1, 
              alignItems: "center", 
              ml: "auto"
            }}>
              {/* Notifications - Mobile */}
              <Tooltip title="Notifications">
                <IconButton
                  onClick={handleNotificationClick}
                  sx={{
                    color: theme.palette.text.secondary,
                    '&:hover': {
                      backgroundColor: 'rgba(2, 51, 69, 0.08)',
                      color: theme.palette.primary.main,
                    }
                  }}
                >
                  <Badge 
                    badgeContent={countLoading ? '...' : unreadCount} 
                    color="error"
                    max={99}
                  >
                    <Bell size={20} />
                  </Badge>
                </IconButton>
              </Tooltip>

              {/* User Avatar - Mobile */}
              <Tooltip title="Profile">
                <Avatar
                  alt={user.name || user.email}
                  src={user.picture || user.avatar}
                  sx={{
                    width: 36,
                    height: 36,
                    cursor: "pointer",
                    border: `2px solid ${theme.palette.primary.main}`,
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    "&:hover": {
                      transform: "scale(1.05)",
                      boxShadow: `0 4px 20px ${theme.palette.primary.main}40`,
                    },
                  }}
                  onClick={handleClick}
                />
              </Tooltip>
            </Box>
          )}

          {/* Right Side Actions - Mobile (for non-authenticated users) */}
          {!isLoadingAuth && !isAuthenticated && (
            <Box sx={{ 
              display: { xs: 'flex', md: 'none' }, 
              gap: 1, 
              alignItems: "center", 
              ml: "auto",
              flexWrap: 'nowrap'
            }}>
              <Button
                onClick={handleAuth}
                variant="outlined"
                size="small"
                sx={{
                  borderColor: '#023345',
                  color: '#023345',
                  borderRadius: '0.625rem',
                  px: 1.25,
                  py: 0.4,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  textTransform: 'none',
                  whiteSpace: 'nowrap',
                  minWidth: 'auto',
                  borderWidth: 1.5,
                  '&:hover': {
                    borderColor: '#023345',
                    backgroundColor: 'rgba(2, 51, 69, 0.04)',
                    borderWidth: 1.5,
                  },
                }}
              >
                Sign In
              </Button>
              <Button
                onClick={handleAuth}
                variant="contained"
                size="small"
                sx={{
                  backgroundColor: '#023345',
                  color: 'white',
                  borderRadius: '0.625rem',
                  px: 1.25,
                  py: 0.4,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  textTransform: 'none',
                  whiteSpace: 'nowrap',
                  minWidth: 'auto',
                  boxShadow: '0 2px 8px rgba(2, 51, 69, 0.3)',
                  '&:hover': {
                    backgroundColor: 'rgba(2, 51, 69, 0.9)',
                    boxShadow: '0 4px 12px rgba(2, 51, 69, 0.4)',
                  },
                }}
              >
                Sign Up
              </Button>
            </Box>
          )}

          {/* Right Side Actions - Desktop */}
          <Box sx={{ 
            display: { xs: 'none', md: "flex" }, 
            gap: { md: 1.5, lg: 2 }, 
            alignItems: "center", 
            ml: "auto",
            flexWrap: 'nowrap'
          }}>
            {(() => {
              if (isLoadingAuth) {
                return (
                  /* Show skeleton/placeholder while loading authentication */
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Box 
                      sx={{ 
                        width: 40, 
                        height: 40, 
                        borderRadius: '50%',
                        backgroundColor: 'rgba(0, 0, 0, 0.08)',
                        animation: 'pulse 1.5s ease-in-out infinite',
                        '@keyframes pulse': {
                          '0%, 100%': { opacity: 0.6 },
                          '50%': { opacity: 0.3 }
                        }
                      }} 
                    />
                  </Box>
                );
              } else if (isAuthenticated) {
                return (
              <>
                {/* Notifications - Only show when authenticated */}
                <Tooltip title="Notifications">
                  <IconButton
                    onClick={handleNotificationClick}
                    sx={{
                      color: theme.palette.text.secondary,
                      '&:hover': {
                        backgroundColor: 'rgba(2, 51, 69, 0.08)',
                        color: theme.palette.primary.main,
                      }
                    }}
                  >
                    <Badge 
                      badgeContent={countLoading ? '...' : unreadCount} 
                      color="error"
                      max={99}
                    >
                      <Bell size={20} />
                    </Badge>
                  </IconButton>
                </Tooltip>

                {/* User Avatar - Only show when authenticated */}
                <Tooltip title="Profile">
                  <Avatar
                    alt={user.name || user.email}
                    src={user.picture || user.avatar}
                    sx={{
                      width: { md: 36, lg: 40 },
                      height: { md: 36, lg: 40 },
                      cursor: "pointer",
                      border: `2px solid ${theme.palette.primary.main}`,
                      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                      "&:hover": {
                        transform: "scale(1.05)",
                        boxShadow: `0 4px 20px ${theme.palette.primary.main}40`,
                      },
                    }}
                    onClick={handleClick}
                  />
                </Tooltip>
              </>
                );
              } else {
                // Not authenticated - show Auth buttons
                return (
                  <>
                    <AuthButtons />
                  </>
                );
              }
            })()}
          </Box>

          {/* Mobile Menu Overlay for Unauthenticated Users */}
          {(() => {
            const shouldShow = !isAuthenticated && mobileMenuOpen;
            return shouldShow && (
              <Box
                sx={{
                  display: { md: 'none' },
                  position: 'fixed',
                  top: { xs: '64px', md: '96px' },
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: 'rgba(245, 249, 250, 0.98)',
                  backdropFilter: 'blur(10px)',
                  zIndex: 9999,
                  overflowY: 'auto',
                  WebkitOverflowScrolling: 'touch',
                }}
              >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: { xs: 'flex-start', sm: 'center' },
                  minHeight: '100%',
                  gap: { xs: 2.5, sm: 4 },
                  py: { xs: 4, sm: 8 },
                  px: { xs: 2, sm: 4 },
                  width: '100%',
                }}
              >
                <Button
                  onClick={() => {
                    const element = document.getElementById('whyfirststep');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                    setMobileMenuOpen(false);
                  }}
                  sx={{
                    color: '#023345 !important',
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    fontWeight: 300,
                    textTransform: 'none',
                    letterSpacing: '-0.025em',
                    py: { xs: 1, sm: 1.5 },
                    px: { xs: 2, sm: 3 },
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { xs: '200px', sm: 'auto' },
                    display: 'block',
                    '&:hover': {
                      textDecoration: 'underline',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  Why FirstStep
                </Button>
                <Button
                  onClick={() => {
                    const element = document.getElementById('products-solutions');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                    setMobileMenuOpen(false);
                  }}
                  sx={{
                    color: '#023345 !important',
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    fontWeight: 300,
                    textTransform: 'none',
                    letterSpacing: '-0.025em',
                    py: { xs: 1, sm: 1.5 },
                    px: { xs: 2, sm: 3 },
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { xs: '200px', sm: 'auto' },
                    display: 'block',
                    '&:hover': {
                      textDecoration: 'underline',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  Products & Solutions
                </Button>
                <Button
                  onClick={() => {
                    const element = document.getElementById('howitworks');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                    setMobileMenuOpen(false);
                  }}
                  sx={{
                    color: '#023345 !important',
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    fontWeight: 300,
                    textTransform: 'none',
                    letterSpacing: '-0.025em',
                    py: { xs: 1, sm: 1.5 },
                    px: { xs: 2, sm: 3 },
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { xs: '200px', sm: 'auto' },
                    display: 'block',
                    '&:hover': {
                      textDecoration: 'underline',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  How It Works
                </Button>
                <Button
                  onClick={() => {
                    const element = document.getElementById('pricing');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                    setMobileMenuOpen(false);
                  }}
                  sx={{
                    color: '#023345 !important',
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    fontWeight: 300,
                    textTransform: 'none',
                    letterSpacing: '-0.025em',
                    py: { xs: 1, sm: 1.5 },
                    px: { xs: 2, sm: 3 },
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { xs: '200px', sm: 'auto' },
                    display: 'block',
                    '&:hover': {
                      textDecoration: 'underline',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  Pricing
                </Button>
                <Button
                  onClick={() => {
                    navigate('/community');
                    setMobileMenuOpen(false);
                  }}
                  sx={{
                    color: '#023345 !important',
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    fontWeight: 300,
                    textTransform: 'none',
                    letterSpacing: '-0.025em',
                    py: { xs: 1, sm: 1.5 },
                    px: { xs: 2, sm: 3 },
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { xs: '200px', sm: 'auto' },
                    display: 'block',
                    '&:hover': {
                      textDecoration: 'underline',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  Community
                </Button>
                <Button
                  onClick={() => {
                    navigate('/interview-prep');
                    setMobileMenuOpen(false);
                  }}
                  sx={{
                    color: '#023345 !important',
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    fontWeight: 300,
                    textTransform: 'none',
                    letterSpacing: '-0.025em',
                    py: { xs: 1, sm: 1.5 },
                    px: { xs: 2, sm: 3 },
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { xs: '200px', sm: 'auto' },
                    display: 'block',
                    '&:hover': {
                      textDecoration: 'underline',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  Interview Prep
                </Button>
                <Button
                  onClick={() => {
                    navigate('/learning-center');
                    setMobileMenuOpen(false);
                  }}
                  sx={{
                    color: '#023345 !important',
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    fontWeight: 300,
                    textTransform: 'none',
                    letterSpacing: '-0.025em',
                    py: { xs: 1, sm: 1.5 },
                    px: { xs: 2, sm: 3 },
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { xs: '200px', sm: 'auto' },
                    display: 'block',
                    '&:hover': {
                      textDecoration: 'underline',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  Learning Center
                </Button>
                <Button
                  onClick={() => {
                    const element = document.getElementById('testimonials');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                    setMobileMenuOpen(false);
                  }}
                  sx={{
                    color: '#023345 !important',
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    fontWeight: 300,
                    textTransform: 'none',
                    letterSpacing: '-0.025em',
                    py: { xs: 1, sm: 1.5 },
                    px: { xs: 2, sm: 3 },
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { xs: '200px', sm: 'auto' },
                    display: 'block',
                    '&:hover': {
                      textDecoration: 'underline',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  Testimonials
                </Button>
                <Button
                  onClick={() => {
                    navigate('/faq');
                    setMobileMenuOpen(false);
                  }}
                  sx={{
                    color: '#023345 !important',
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    fontWeight: 300,
                    textTransform: 'none',
                    letterSpacing: '-0.025em',
                    py: { xs: 1, sm: 1.5 },
                    px: { xs: 2, sm: 3 },
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { xs: '200px', sm: 'auto' },
                    display: 'block',
                    '&:hover': {
                      textDecoration: 'underline',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  FAQs
                </Button>
                <Button
                  onClick={() => {
                    navigate('/about');
                    setMobileMenuOpen(false);
                  }}
                  sx={{
                    color: '#023345 !important',
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    fontWeight: 300,
                    textTransform: 'none',
                    letterSpacing: '-0.025em',
                    py: { xs: 1, sm: 1.5 },
                    px: { xs: 2, sm: 3 },
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { xs: '200px', sm: 'auto' },
                    display: 'block',
                    '&:hover': {
                      textDecoration: 'underline',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  About
                </Button>
                <Button
                  onClick={() => {
                    navigate('/careers');
                    setMobileMenuOpen(false);
                  }}
                  sx={{
                    color: '#023345 !important',
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    fontWeight: 300,
                    textTransform: 'none',
                    letterSpacing: '-0.025em',
                    py: { xs: 1, sm: 1.5 },
                    px: { xs: 2, sm: 3 },
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { xs: '200px', sm: 'auto' },
                    display: 'block',
                    '&:hover': {
                      textDecoration: 'underline',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  Careers
                </Button>
                <Box sx={{ mt: { xs: 3, sm: 4 }, display: 'flex', flexDirection: 'column', gap: 2, width: '100%', px: { xs: 2, sm: 4 }, maxWidth: '400px', alignItems: 'stretch' }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, width: '100%' }}>
                    <AuthButtons ignoreLoading={true} />
                  </Box>
                </Box>
              </Box>
            </Box>
            );
          })()}
        </Toolbar>
      </AppBar>

      {/* User Menu */}
            <Menu
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              PaperProps={{
                elevation: 8,
                sx: {
                  borderRadius: 3,
                  minWidth: { xs: 260, sm: 280 },
                  mt: 1,
                  overflow: 'hidden',
                  border: '1px solid #e2e8f0',
                  maxWidth: { xs: '90vw', sm: 'none' }
                },
              }}
            >
              <Box sx={{ px: { xs: 3, sm: 4 }, py: { xs: 2, sm: 3 }, borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 700, 
                    color: theme.palette.text.primary, 
                    mb: 1,
                    fontSize: { xs: '1rem', sm: '1.25rem' }
                  }}
                >
                  {user.username || user.name || user.email?.split('@')[0] || 'User'}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: theme.palette.primary.main,
                    fontWeight: 500,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    wordBreak: 'break-word'
                  }}
                >
                  {user.email}
                </Typography>
              </Box>

              <MenuItem
                onClick={handleSignOut}
                sx={{
                  px: { xs: 3, sm: 4 },
                  py: { xs: 1.5, sm: 2 },
                  gap: 2,
                  color: theme.palette.error.main,
                  justifyContent: 'center',
                  "&:hover": {
                    backgroundColor: 'rgba(211, 47, 47, 0.08)',
                  },
                }}
              >
                <LogOut size={20} />
                <Typography variant="body1" sx={{ fontWeight: 600, fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                  Sign Out
                </Typography>
              </MenuItem>
            </Menu>

            {/* More Menu */}
            <Menu
              anchorEl={moreMenuAnchor}
              open={moreMenuOpen}
              onClose={handleMoreMenuClose}
              PaperProps={{
                elevation: 8,
                sx: {
                  borderRadius: 3,
                  minWidth: { xs: 260, sm: 280 },
                  mt: 1,
                  border: '1px solid #e2e8f0',
                  maxWidth: { xs: '90vw', sm: 'none' }
                },
              }}
            >
              <Box sx={{ px: { xs: 2, sm: 2 }, py: { xs: 1.25, sm: 1.5 }, borderBottom: '1px solid #e2e8f0' }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 600, 
                    color: theme.palette.primary.main,
                    fontSize: { xs: '1rem', sm: '1.25rem' }
                  }}
                >
                  More Options
                </Typography>
              </Box>
              
              {/* Payment Details - ONLY for Paid Users (Essentials/Elite/Premium Plans) */}
              {isPaidUser && (
                <MenuItem
                  onClick={() => handleMoreMenuItemClick('payment-details')}
                  sx={{
                    px: { xs: 2, sm: 3 },
                    py: { xs: 1.5, sm: 2 },
                    gap: { xs: 1.5, sm: 2 },
                    '&:hover': {
                      backgroundColor: 'rgba(2, 51, 69, 0.08)',
                    },
                  }}
                >
                  <CreditCard size={20} color={theme.palette.text.secondary} />
                  <Typography variant="body1" sx={{ fontWeight: 500, fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                    Payment Details
                  </Typography>
                </MenuItem>
              )}

              {/* Orders - Available to All Authenticated Users */}
              <MenuItem
                onClick={() => handleMoreMenuItemClick('orders')}
                sx={{
                  px: { xs: 2, sm: 3 },
                  py: { xs: 1.5, sm: 2 },
                  gap: { xs: 1.5, sm: 2 },
                  '&:hover': {
                    backgroundColor: 'rgba(2, 51, 69, 0.08)',
                  },
                }}
              >
                <Receipt size={20} color={theme.palette.text.secondary} />
                <Typography variant="body1" sx={{ fontWeight: 500, fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                  Orders
                </Typography>
              </MenuItem>

              <Divider />

              {/* Document - Available to Everyone */}
              <MenuItem
                onClick={() => handleMoreMenuItemClick('document')}
                sx={{
                  px: { xs: 2, sm: 3 },
                  py: { xs: 1.5, sm: 2 },
                  gap: { xs: 1.5, sm: 2 },
                  '&:hover': {
                    backgroundColor: 'rgba(2, 51, 69, 0.08)',
                  },
                }}
              >
                <FileText size={20} color={theme.palette.text.secondary} />
                <Typography variant="body1" sx={{ fontWeight: 500, fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                  Document
                </Typography>
              </MenuItem>
            </Menu>

            {/* Unauthenticated More Menu */}
            <Menu
              anchorEl={unauthenticatedMoreMenuAnchor}
              open={unauthenticatedMoreMenuOpen}
              onClose={handleUnauthenticatedMoreMenuClose}
              PaperProps={{
                elevation: 12,
                sx: {
                  borderRadius: 3,
                  minWidth: { xs: 280, sm: 320 },
                  mt: 1.5,
                  border: '1px solid rgba(2, 51, 69, 0.1)',
                  maxWidth: { xs: '90vw', sm: 'none' },
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                  boxShadow: '0 10px 40px rgba(2, 51, 69, 0.15)',
                  overflow: 'hidden',
                },
              }}
            >
              
              
              <Box sx={{ py: 1 }}>
                <MenuItem
                  onClick={() => {
                    navigate('/community');
                    handleUnauthenticatedMoreMenuClose();
                  }}
                  sx={{
                    px: 3,
                    py: 1.5,
                    gap: 2,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(2, 51, 69, 0.06)',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  <Users size={18} color="#023345" />
                  <Typography sx={{ 
                    fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                    fontWeight: 400, 
                    fontSize: '0.9rem',
                    color: '#023345',
                    letterSpacing: '-0.025em',
                  }}>
                    Community
                  </Typography>
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    navigate('/interview-prep');
                    handleUnauthenticatedMoreMenuClose();
                  }}
                  sx={{
                    px: 3,
                    py: 1.5,
                    gap: 2,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(2, 51, 69, 0.06)',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  <MessageSquare size={18} color="#023345" />
                  <Typography sx={{ 
                    fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                    fontWeight: 400, 
                    fontSize: '0.9rem',
                    color: '#023345',
                    letterSpacing: '-0.025em',
                  }}>
                    Interview Prep
                  </Typography>
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    navigate('/learning-center');
                    handleUnauthenticatedMoreMenuClose();
                  }}
                  sx={{
                    px: 3,
                    py: 1.5,
                    gap: 2,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(2, 51, 69, 0.06)',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  <GraduationCap size={18} color="#023345" />
                  <Typography sx={{ 
                    fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                    fontWeight: 400, 
                    fontSize: '0.9rem',
                    color: '#023345',
                    letterSpacing: '-0.025em',
                  }}>
                    Learning Center
                  </Typography>
                </MenuItem>

                <Divider sx={{ my: 1, mx: 2, borderColor: 'rgba(2, 51, 69, 0.08)' }} />

                <MenuItem
                  onClick={() => {
                    const element = document.getElementById('testimonials');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                    handleUnauthenticatedMoreMenuClose();
                  }}
                  sx={{
                    px: 3,
                    py: 1.5,
                    gap: 2,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(2, 51, 69, 0.06)',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  <Star size={18} color="#023345" />
                  <Typography sx={{ 
                    fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                    fontWeight: 400, 
                    fontSize: '0.9rem',
                    color: '#023345',
                    letterSpacing: '-0.025em',
                  }}>
                    Testimonials
                  </Typography>
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    navigate('/faq');
                    handleUnauthenticatedMoreMenuClose();
                  }}
                  sx={{
                    px: 3,
                    py: 1.5,
                    gap: 2,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(2, 51, 69, 0.06)',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  <FileText size={18} color="#023345" />
                  <Typography sx={{ 
                    fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                    fontWeight: 400, 
                    fontSize: '0.9rem',
                    color: '#023345',
                    letterSpacing: '-0.025em',
                  }}>
                    FAQs
                  </Typography>
                </MenuItem>

                <Divider sx={{ my: 1, mx: 2, borderColor: 'rgba(2, 51, 69, 0.08)' }} />

                <MenuItem
                  onClick={() => {
                    navigate('/about');
                    handleUnauthenticatedMoreMenuClose();
                  }}
                  sx={{
                    px: 3,
                    py: 1.5,
                    gap: 2,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(2, 51, 69, 0.06)',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  <User size={18} color="#023345" />
                  <Typography sx={{ 
                    fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                    fontWeight: 400, 
                    fontSize: '0.9rem',
                    color: '#023345',
                    letterSpacing: '-0.025em',
                  }}>
                    About
                  </Typography>
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    navigate('/careers');
                    handleUnauthenticatedMoreMenuClose();
                  }}
                  sx={{
                    px: 3,
                    py: 1.5,
                    gap: 2,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(2, 51, 69, 0.06)',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  <FileText size={18} color="#023345" />
                  <Typography sx={{ 
                    fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                    fontWeight: 400, 
                    fontSize: '0.9rem',
                    color: '#023345',
                    letterSpacing: '-0.025em',
                  }}>
                    Careers
                  </Typography>
                </MenuItem>
              </Box>
            </Menu>

            {/* Notifications Menu */}
            <Menu
              anchorEl={notificationAnchor}
              open={notificationOpen}
              onClose={handleNotificationClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              PaperProps={{
                elevation: 8,
                sx: {
                  borderRadius: { xs: 2, sm: 3 },
                  minWidth: { xs: 'calc(100vw - 32px)', sm: 300, md: 380 },
                  maxWidth: { xs: 'calc(100vw - 32px)', sm: 380, md: 450 },
                  width: { xs: 'calc(100vw - 32px)', sm: 'auto' },
                  mt: { xs: 0.5, sm: 1 },
                  maxHeight: { xs: 'calc(100vh - 100px)', sm: 500 },
                  border: '1px solid #e2e8f0',
                },
              }}
            >
              <Box sx={{ 
                px: { xs: 1.5, sm: 3 }, 
                py: { xs: 1, sm: 2 }, 
                borderBottom: '1px solid #e2e8f0',
                position: 'sticky',
                top: 0,
                backgroundColor: 'white',
                zIndex: 1
              }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 600,
                    fontSize: { xs: '0.875rem', sm: '1.25rem' }
                  }}
                >
                  Notifications
                </Typography>
              </Box>

              <Box sx={{ 
                maxHeight: { xs: 'calc(100vh - 160px)', sm: 350 }, 
                overflowY: 'auto',
                overflowX: 'hidden',
                '&::-webkit-scrollbar': {
                  width: { xs: '4px', sm: '6px' },
                },
                '&::-webkit-scrollbar-track': {
                  backgroundColor: '#f1f1f1',
                },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: '#c1c1c1',
                  borderRadius: '3px',
                },
                '&::-webkit-scrollbar-thumb:hover': {
                  backgroundColor: '#a8a8a8',
                },
              }}>
                {notificationsLoading ? (
                  <Box sx={{ px: { xs: 1.5, sm: 3 }, py: { xs: 2, sm: 4 }, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                      Loading notifications...
                    </Typography>
                  </Box>
                ) : notifications.length === 0 ? (
                  <Box sx={{ px: { xs: 1.5, sm: 3 }, py: { xs: 2, sm: 4 }, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                      No notifications yet
                    </Typography>
                  </Box>
                ) : (
                  notifications.map((notification: Notification) => (
                    <MenuItem 
                      key={notification._id}
                      sx={{ 
                        px: { xs: 1, sm: 3 }, 
                        py: { xs: 0.75, sm: 2 }, 
                        alignItems: 'flex-start',
                        flexDirection: 'row',
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                        minHeight: { xs: 'auto', sm: 'auto' },
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.04)',
                        }
                      }}
                    >
                      <ListItemIcon sx={{ 
                        minWidth: { xs: 24, sm: 40 }, 
                        mt: { xs: 0, sm: 0.5 },
                        flexShrink: 0,
                        mr: { xs: 0.75, sm: 1 }
                      }}>
                        <Typography variant="h6" sx={{ fontSize: { xs: '0.75rem', sm: '1.25rem' } }}>
                          {getNotificationIcon(notification.actionType)}
                        </Typography>
                      </ListItemIcon>
                      <Box sx={{ 
                        flexGrow: 1, 
                        minWidth: 0,
                        width: { xs: 'calc(100% - 32px)', sm: 'auto' },
                        overflow: 'hidden'
                      }}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontWeight: 500, 
                            mb: { xs: 0.25, sm: 0.5 },
                            color: 'text.primary',
                            fontSize: { xs: '0.7rem', sm: '0.875rem' },
                            wordBreak: 'break-word',
                            lineHeight: { xs: 1.3, sm: 1.5 },
                            overflowWrap: 'break-word',
                            display: '-webkit-box',
                            WebkitLineClamp: { xs: 3, sm: 999 },
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}
                        >
                          {formatNotificationMessage(notification)}
                        </Typography>
                        <Typography 
                          variant="caption" 
                          color="text.secondary" 
                          sx={{ 
                            mb: { xs: 0.25, sm: 1 }, 
                            display: 'block',
                            fontSize: { xs: '0.6rem', sm: '0.75rem' },
                            lineHeight: { xs: 1.2, sm: 1.4 }
                          }}
                        >
                          {notification.actionType === 'JOB_APPLY' && notification.metadata?.dashboardAt
                            ? formatRelativeTime(notification.metadata.dashboardAt)
                            : formatRelativeTime(notification.createdAt)}
                        </Typography>
                        {notification.metadata && (
                          <Box sx={{ 
                            display: 'flex', 
                            gap: { xs: 0.375, sm: 1 }, 
                            flexWrap: 'wrap',
                            mt: { xs: 0.25, sm: 0 }
                          }}>
                            {notification.metadata.jobTitle && (
                              <Chip 
                                label={notification.metadata.jobTitle} 
                                size="small" 
                                variant="outlined"
                                sx={{ 
                                  fontSize: { xs: '0.5rem', sm: '0.65rem' }, 
                                  height: { xs: 14, sm: 20 },
                                  maxWidth: { xs: '100%', sm: 'none' },
                                  '& .MuiChip-label': {
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    maxWidth: { xs: '100px', sm: 'none' },
                                    px: { xs: 0.5, sm: 1 }
                                  },
                                  '& .MuiChip-root': {
                                    height: { xs: 14, sm: 20 }
                                  }
                                }}
                              />
                            )}
                            {notification.metadata.companyName && (
                              <Chip 
                                label={notification.metadata.companyName} 
                                size="small" 
                                variant="outlined"
                                sx={{ 
                                  fontSize: { xs: '0.5rem', sm: '0.65rem' }, 
                                  height: { xs: 14, sm: 20 },
                                  maxWidth: { xs: '100%', sm: 'none' },
                                  '& .MuiChip-label': {
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    maxWidth: { xs: '100px', sm: 'none' },
                                    px: { xs: 0.5, sm: 1 }
                                  },
                                  '& .MuiChip-root': {
                                    height: { xs: 14, sm: 20 }
                                  }
                                }}
                              />
                            )}
                          </Box>
                        )}
                      </Box>
                    </MenuItem>
                  ))
                )}
              </Box>

              {notifications.length > 0 && (
                <>
                  <Divider />
                  <Box sx={{ 
                    px: { xs: 1.5, sm: 3 }, 
                    py: { xs: 1, sm: 2 }, 
                    textAlign: 'center',
                    position: 'sticky',
                    bottom: 0,
                    backgroundColor: 'white',
                    borderTop: '1px solid #e2e8f0'
                  }}>
                    <Button
                      size="small"
                      fullWidth={false}
                      sx={{ 
                        textTransform: 'none',
                        color: theme.palette.primary.main,
                        fontSize: { xs: '0.7rem', sm: '0.8rem' },
                        px: { xs: 1.5, sm: 3 },
                        py: { xs: 0.5, sm: 1 },
                        minHeight: { xs: 28, sm: 'auto' }
                      }}
                    >
                      View all notifications
                    </Button>
                  </Box>
                </>
              )}
            </Menu>

      {/* Mobile Drawer */}
      <Drawer
        container={container}
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: { xs: '85vw', sm: drawerWidth },
            maxWidth: drawerWidth,
            boxShadow: '0 8px 40px rgba(0, 0, 0, 0.12)',
          },
        }}
      >
        {drawer}
      </Drawer>

      {/* Document Modal */}
      <Dialog
        open={documentModalOpen}
        onClose={() => setDocumentModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 1,
            m: { xs: 2, sm: 4 },
            maxHeight: { xs: '90vh', sm: 'auto' }
          }
        }}
      >
        <DialogTitle sx={{ 
          textAlign: 'center', 
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 600,
          color: 'primary.main',
          pb: 1,
          fontSize: { xs: '1rem', sm: '1.25rem' },
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative'
        }}>
          <Box sx={{ flex: 1, textAlign: 'center' }}>Document</Box>
          <IconButton
            onClick={() => setDocumentModalOpen(false)}
            size="small"
            sx={{
              position: 'absolute',
              right: { xs: 8, sm: 16 },
              color: theme.palette.text.secondary,
              '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
            }}
          >
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: { xs: 1.5, sm: 2 }, px: { xs: 2, sm: 3 } }}>
          {documentLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
              <CircularProgress size={40} />
            </Box>
          ) : (() => {
            // Show documents that have a fileUrl (regardless of isUploaded flag)
            // This ensures all uploaded documents are shown, including Intake Form
            const defaultDocs = documentAttachments?.defaultAttachments?.filter((doc: any) => doc.fileUrl) || [];
            const additionalDocs = documentAttachments?.additionalDocuments?.filter((doc: any) => doc.fileUrl) || [];
            const allDocs = [...defaultDocs, ...additionalDocs];
            
            return allDocs.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.5, sm: 2 } }}>
                {defaultDocs.length > 0 && (
                  <>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: { xs: '0.8rem', sm: '0.875rem' }, fontWeight: 600 }}>
                      Default Documents:
                    </Typography>
                    {defaultDocs.map((doc: any) => (
                      <Box
                        key={doc.id}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          p: { xs: 1.5, sm: 2 },
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 2,
                          '&:hover': {
                            backgroundColor: 'action.hover',
                            borderColor: 'primary.main',
                          },
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                          <FileText size={24} color={theme.palette.primary.main} />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body1" sx={{ fontWeight: 500, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                              {doc.title}
                            </Typography>
                            {doc.fileName && (
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                {doc.fileName}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<ExternalLink size={16} />}
                            onClick={() => {
                              if (doc.fileUrl) {
                                window.open(doc.fileUrl, '_blank');
                              }
                            }}
                            sx={{
                              textTransform: 'none',
                              fontSize: { xs: '0.75rem', sm: '0.875rem' },
                              minWidth: 'auto',
                            }}
                          >
                            View
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<Download size={16} />}
                            onClick={async () => {
                              try {
                                const userId = userInformation?.user?.user_id || userInformation?.user?.sub || userInformation?.user_id;
                                if (userId) {
                                  await downloadUserAttachment(userId, doc.title);
                                } else {
                                  // Fallback to direct download
                                  if (doc.fileUrl) {
                                    const link = document.createElement('a');
                                    link.href = doc.fileUrl;
                                    link.download = doc.fileName || doc.title || 'document.pdf';
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                  }
                                }
                              } catch (error: any) {
                                alert(`Failed to download document: ${error.message || 'Unknown error'}`);
                              }
                            }}
                            sx={{
                              textTransform: 'none',
                              fontSize: { xs: '0.75rem', sm: '0.875rem' },
                              minWidth: 'auto',
                            }}
                          >
                            Download
                          </Button>
                        </Box>
                      </Box>
                    ))}
                  </>
                )}
                
                {additionalDocs.length > 0 && (
                  <>
                    {defaultDocs.length > 0 && <Divider sx={{ my: 1 }} />}
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: { xs: '0.8rem', sm: '0.875rem' }, fontWeight: 600 }}>
                      Additional Documents:
                    </Typography>
                    {additionalDocs.map((doc: any) => (
                      <Box
                        key={doc.id}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          p: { xs: 1.5, sm: 2 },
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 2,
                          '&:hover': {
                            backgroundColor: 'action.hover',
                            borderColor: 'primary.main',
                          },
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                          <FileText size={24} color={theme.palette.primary.main} />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body1" sx={{ fontWeight: 500, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                              {doc.title}
                            </Typography>
                            {doc.fileName && (
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                {doc.fileName}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<ExternalLink size={16} />}
                            onClick={() => {
                              if (doc.fileUrl) {
                                window.open(doc.fileUrl, '_blank');
                              }
                            }}
                            sx={{
                              textTransform: 'none',
                              fontSize: { xs: '0.75rem', sm: '0.875rem' },
                              minWidth: 'auto',
                            }}
                          >
                            View
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<Download size={16} />}
                            onClick={async () => {
                              try {
                                if (doc.fileUrl) {
                                  const link = document.createElement('a');
                                  link.href = doc.fileUrl;
                                  link.download = doc.fileName || doc.title || 'document.pdf';
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                }
                              } catch (error: any) {
                                alert(`Failed to download document: ${error.message || 'Unknown error'}`);
                              }
                            }}
                            sx={{
                              textTransform: 'none',
                              fontSize: { xs: '0.75rem', sm: '0.875rem' },
                              minWidth: 'auto',
                            }}
                          >
                            Download
                          </Button>
                        </Box>
                      </Box>
                    ))}
                  </>
                )}
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <FileText size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
                <Typography variant="body1" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  No documents available
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Documents will appear here once uploaded
                </Typography>
              </Box>
            );
          })()}
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, sm: 2 }, pt: 0, gap: { xs: 1, sm: 2 } }}>
          <Button 
            onClick={() => setDocumentModalOpen(false)}
            variant="outlined"
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              width: { xs: '100%', sm: 'auto' }
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );

  // Use Portal to render navbar outside the zoom-wrapper transform context
  // For unauthenticated users, render normally (no portal) so it scrolls with content
  // For authenticated users, use portal to avoid zoom transform
  if (!isAuthenticated) {
    return navbarContent;
  }
  return createPortal(navbarContent, document.body);
};

export default Navbar;