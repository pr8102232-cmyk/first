import React, { useState, useEffect, useRef } from 'react';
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
} from '@mui/material';
import {
  Menu as MenuIcon,
  Bell,
  Search,
  LogOut,
  Home,
  MessageSquare,
  MoreHorizontal,
  GraduationCap,
  User,
  FileText,
  Plus,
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
const AuthButtons: React.FC = () => {
  const { loginWithRedirect, isAuthenticated, isLoading } = useAuth0();

  // Don't show buttons while loading or if authenticated
  if (isLoading || isAuthenticated) return null;

  const handleSignUp = () => {
    loginWithRedirect({
      appState: { returnTo: window.location.pathname },
      authorizationParams: {
        screen_hint: 'signup'
      }
    });
  };

  const handleSignIn = () => {
    loginWithRedirect({
      appState: { returnTo: window.location.pathname }
    });
  };

  return (
    <Box sx={{ display: 'flex', gap: 1 }}>
      <Button
        onClick={handleSignIn}
        variant="outlined"
        color="primary"
        sx={{ 
          textTransform: "none", 
          fontWeight: 600, 
          borderRadius: 2,
          borderColor: theme => theme.palette.primary.main,
          color: theme => theme.palette.primary.main,
          '&:hover': {
            borderColor: theme => theme.palette.primary.dark,
            backgroundColor: 'rgba(2, 51, 69, 0.04)',
          }
        }}
      >
        Sign In
      </Button>
      <Button
        onClick={handleSignUp}
        variant="contained"
        color="primary"
        sx={{ 
          textTransform: "none", 
          fontWeight: 600, 
          borderRadius: 2,
          boxShadow: '0 4px 12px rgba(2, 51, 69, 0.3)',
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

  const { logout, isAuthenticated, user: auth0User, isLoading: auth0Loading } = useAuth0();
  
  // Use Auth0 user if authenticated, otherwise mock data
  const user = isAuthenticated && auth0User ? auth0User : mockUser;

  // Check if user has premium subscription
  const isPremiumUser = directPremiumSubscription?.type === 'Premium Plan';

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationAnchor, setNotificationAnchor] = useState<null | HTMLElement>(null);
  const [hasCompletedInitialAuthCheck, setHasCompletedInitialAuthCheck] = useState(false);
  const isFirstRender = useRef(true);
  const open = Boolean(anchorEl);
  const notificationOpen = Boolean(notificationAnchor);

  // Get user ID for notifications
  const userId = user?.sub || user?.user_id || user?.id;

  // Notification hooks
  const { data: notificationCount, isLoading: countLoading } = useNotificationCount(userId);
  const { data: notificationsData, isLoading: notificationsLoading } = useNotifications(userId, 10, 0, false);
  const markAllAsReadMutation = useMarkAllNotificationsAsRead();

  const notifications = notificationsData?.notifications || [];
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
        // If not authenticated, wait a bit to ensure session restoration had a chance
        const timer = setTimeout(() => {
          setHasCompletedInitialAuthCheck(true);
        }, 1000);
        return () => clearTimeout(timer);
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
  const isUserInfoLoading = isAuthenticated && (!userInformation?.user || userInformation?.userRole === undefined);
  const isLoadingAuth = isFirstRender.current || auth0Loading || isUserInfoLoading || !hasCompletedInitialAuthCheck;
  
  // Debug logging
  console.log('🔍 Navbar Loading State:', {
    isAuthenticated,
    userRole: userInformation?.userRole,
    isAdmin: userInformation?.isAdmin,
    auth0Loading,
    isUserInfoLoading,
    hasCompletedInitialAuthCheck,
    isFirstRender: isFirstRender.current,
    hasReduxUser: !!userInformation?.user,
    isLoadingAuth,
    willShowButtons: !isLoadingAuth && !isAuthenticated,
    willShowAuthUI: !isLoadingAuth && isAuthenticated
  });
  
  // Filter nav items by user role
  console.log(' Navbar Debug:', {
    isAdmin: userInformation?.isAdmin,
    userRole: userInformation?.userRole,
    mightBeAdmin,
    isDeterminingRole,
    auth0User: auth0User ? {
      user_metadata: auth0User.user_metadata,
      auth0_data: auth0User.auth0_data
    } : null
  });
  
  const filteredNavItems = userInformation?.isAdmin
    ? userInformation?.userRole === 'Application_Incharge'
      ? [
          { label: 'Dashboard', icon: Home, path: '/application-incharge/dashboard', segment: 'dashboard' },
          { label: 'Apply Jobs', icon: FileText, path: '/application-incharge/apply-jobs', segment: 'apply-jobs' },
          { label: 'Profile', icon: User, path: '/application-incharge/profile', segment: 'profile' },
          { label: 'More', icon: MoreHorizontal, path: '/more', segment: 'more' }
        ]
      : userInformation?.userRole === 'Job_Collector'
      ? [
          { label: 'Dashboard', icon: Home, path: '/job-collector/dashboard', segment: 'dashboard' },
          { label: 'Add Jobs', icon: null, path: '/job-collector/add-jobs', segment: 'add-jobs' },
          { label: 'Profile', icon: User, path: '/profile', segment: 'profile' },
          { label: 'More', icon: MoreHorizontal, path: '/more', segment: 'more' }
        ]
      : userInformation?.userRole === 'Super_Admin'
      ? [
          { label: 'Dashboard', icon: Home, path: '/super-admin/dashboard', segment: 'dashboard' },
          { label: 'Automations', icon: FileText, path: '/super-admin/automations', segment: 'automations' },
          { label: 'Communications', icon: MessageSquare, path: '/super-admin/communications', segment: 'communications' },
          { label: 'Profile', icon: User, path: '/profile', segment: 'profile' },
          { label: 'More', icon: MoreHorizontal, path: '/more', segment: 'more' }
        ]
      : navItems
    : isPremiumUser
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
  const handleNavigation = (path: string) => {
    navigate(path);
  };

  const handleNotificationClick = async (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchor(event.currentTarget);
    
    // Automatically mark all notifications as read when opening the panel
    if (userId && unreadCount > 0) {
      try {
        await markAllAsReadMutation.mutateAsync(userId);
        console.log('✅ All notifications automatically marked as read on panel open');
      } catch (error) {
        console.error('❌ Error auto-marking notifications as read:', error);
      }
    }
  };

  const handleNotificationClose = () => {
    setNotificationAnchor(null);
  };

  // Direct logout - Auth0 handles state clearing and redirect
  const handleSignOut = async () => {
    console.log('🚪 Sign out from:', window.location.pathname);
    console.log('🚪 User role:', userInformation?.userRole);
    console.log('🚪 Is admin:', userInformation?.isAdmin);
    
    try {
      // Auth0 logout with proper return URL - let Auth0 handle everything
      const returnToUrl = windowProp ? windowProp().location.origin : window.location.origin;
      console.log('🚪 Logging out with return URL:', returnToUrl);
      
      // Perform Auth0 logout which will redirect to the return URL
      // Auth0 will handle clearing the session and redirecting
      await logout({ 
        logoutParams: { 
          returnTo: returnToUrl 
        } 
      });
      
      console.log('🚪 Auth0 logout completed');
      
    } catch (error) {
      console.error('🚪 Error during logout:', error);
      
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
            fontFamily: "Rotunda Regular, sans-serif",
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
        <List sx={{ px: 2, py: 2 }}>
          {isDeterminingRole ? (
            <ListItem sx={{ justifyContent: 'center', py: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Loading navigation...
              </Typography>
            </ListItem>
          ) : (
            filteredNavItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <ListItem key={item.label} disablePadding sx={{ mb: 1 }}>
                <Tooltip title={item.label} placement="right">
                  <ListItemButton
                    onClick={() => handleNavigation(item.path)}
                    sx={{
                      borderRadius: 2,
                      backgroundColor: isActive ? theme.palette.primary.main : 'transparent',
                      color: isActive ? 'white' : theme.palette.text.primary,
                      '&:hover': {
                        backgroundColor: isActive ? theme.palette.primary.dark : theme.palette.action.hover,
                      },
                      px: 2,
                      py: 1.5,
                      width: '100%',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      {IconComponent && <IconComponent size={20} />}
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          style: {
                            textTransform: 'none',
                            fontWeight: isActive ? 600 : 500
                          }
                        }}
                      />
                    </Box>
                  </ListItemButton>
                </Tooltip>
              </ListItem>
            );
          })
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

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          backgroundColor: 'rgba(248, 250, 252, 0.95)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          zIndex: theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ minHeight: '70px !important', px: { xs: 2, md: 4 } }}>
          {/* Mobile Menu Button - Only show when authenticated and loaded */}
          {!isLoadingAuth && isAuthenticated && (
            <Tooltip title="Menu">
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{
                  mr: 2,
                  display: { md: 'none' },
                  color: theme.palette.primary.main
                }}
              >
                <MenuIcon size={24} />
              </IconButton>
            </Tooltip>
          )}

          {/* Logo */}
          <Typography
            variant="h4"
            component="div"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              fontWeight: 700,
              color: theme.palette.primary.main,
              flexGrow: { xs: 1, md: 0 },
              mr: { md: 4 }
            }}
          >
            FirstStep
          </Typography>

          {/* Desktop Navigation - Only show when authenticated and loaded */}
          {!isLoadingAuth && isAuthenticated && (
            <Box sx={{
              display: { xs: 'none', md: 'flex' },
              gap: 1,
              alignItems: 'center',
              flexGrow: 1,
              ml: 2
            }}>
              {isDeterminingRole ? (
                <Typography variant="body2" color="text.secondary">
                  Loading...
                </Typography>
              ) : (
                filteredNavItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Tooltip key={item.label} title={item.label}>
                    <Button
                      onClick={() => handleNavigation(item.path)}
                      startIcon={IconComponent ? <IconComponent size={18} /> : undefined}
                      sx={{
                        fontFamily: "Rotunda Regular, sans-serif",
                        color: isActive ? theme.palette.primary.main : theme.palette.text.secondary,
                        fontWeight: isActive ? 600 : 500,
                        fontSize: "0.95rem",
                        textTransform: "none",
                        px: 2,
                        py: 1,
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

          {/* Right Side Actions */}
          <Box sx={{ display: "flex", gap: 2, alignItems: "center", ml: "auto" }}>
            {(() => {
              if (isLoadingAuth) {
                console.log('🔄 SHOWING LOADER - still loading authentication state');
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
                console.log('✅ SHOWING AUTH UI - user is authenticated and loaded');
                return (
              <>
                {/* Search Button - Only show when authenticated */}
                <Tooltip title="Search">
                  <IconButton
                    sx={{
                      color: theme.palette.text.secondary,
                      '&:hover': {
                        backgroundColor: 'rgba(2, 51, 69, 0.08)',
                        color: theme.palette.primary.main,
                      }
                    }}
                  >
                    <Search size={20} />
                  </IconButton>
                </Tooltip>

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
                      width: 40,
                      height: 40,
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
                console.log('🔓 NOT showing loader - rendering layout:', {
                  isAuthenticated,
                  userRole: userInformation?.userRole,
                  isAdmin: userInformation?.isAdmin,
                  auth0Loading,
                  isUserInfoLoading,
                  hasCompletedInitialAuthCheck,
                  isFirstRender: isFirstRender.current,
                  hasReduxUser: !!userInformation?.user,
                  isLoadingAuth
                });
                return (
                  /* Auth Buttons - Only show when not authenticated and not loading */
                  <AuthButtons />
                );
              }
            })()}

            {/* User Menu */}
            <Menu
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              PaperProps={{
                elevation: 8,
                sx: {
                  borderRadius: 3,
                  minWidth: 280,
                  mt: 1,
                  overflow: 'hidden',
                  border: '1px solid #e2e8f0'
                },
              }}
            >
              <Box sx={{ px: 4, py: 3, borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, color: theme.palette.text.primary, mb: 1 }}>
                  {user.username || user.name || user.email?.split('@')[0] || 'User'}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: theme.palette.primary.main,
                    fontWeight: 500,
                    fontSize: '1rem',
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {user.email}
                </Typography>
              </Box>

              <MenuItem
                onClick={handleSignOut}
                sx={{
                  px: 4,
                  py: 2,
                  gap: 2,
                  color: theme.palette.error.main,
                  justifyContent: 'center',
                  "&:hover": {
                    backgroundColor: 'rgba(211, 47, 47, 0.08)',
                  },
                }}
              >
                <LogOut size={20} />
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  Sign Out
                </Typography>
              </MenuItem>
            </Menu>

            {/* Notifications Menu */}
            <Menu
              anchorEl={notificationAnchor}
              open={notificationOpen}
              onClose={handleNotificationClose}
              PaperProps={{
                elevation: 8,
                sx: {
                  borderRadius: 3,
                  minWidth: 380,
                  mt: 1,
                  maxHeight: 500,
                  border: '1px solid #e2e8f0'
                },
              }}
            >
              <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #e2e8f0' }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Notifications
                </Typography>
              </Box>

              <Box sx={{ maxHeight: 350, overflow: 'auto' }}>
                {notificationsLoading ? (
                  <Box sx={{ px: 3, py: 4, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Loading notifications...
                    </Typography>
                  </Box>
                ) : notifications.length === 0 ? (
                  <Box sx={{ px: 3, py: 4, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      No notifications yet
                    </Typography>
                  </Box>
                ) : (
                  notifications.map((notification: Notification) => (
                    <MenuItem 
                      key={notification._id}
                      sx={{ 
                        px: 3, 
                        py: 2, 
                        alignItems: 'flex-start',
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.04)',
                        }
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 40, mt: 0.5 }}>
                        <Typography variant="h6">
                          {getNotificationIcon(notification.actionType)}
                        </Typography>
                      </ListItemIcon>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontWeight: 500, 
                            mb: 0.5,
                            color: 'text.primary'
                          }}
                        >
                          {formatNotificationMessage(notification)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                          {formatRelativeTime(notification.createdAt)}
                        </Typography>
                        {notification.metadata && (
                          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            {notification.metadata.jobTitle && (
                              <Chip 
                                label={notification.metadata.jobTitle} 
                                size="small" 
                                variant="outlined"
                                sx={{ fontSize: '0.65rem', height: 20 }}
                              />
                            )}
                            {notification.metadata.companyName && (
                              <Chip 
                                label={notification.metadata.companyName} 
                                size="small" 
                                variant="outlined"
                                sx={{ fontSize: '0.65rem', height: 20 }}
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
                  <Box sx={{ px: 3, py: 2, textAlign: 'center' }}>
                    <Button
                      size="small"
                      sx={{ 
                        textTransform: 'none',
                        color: theme.palette.primary.main,
                        fontSize: '0.8rem'
                      }}
                    >
                      View all notifications
                    </Button>
                  </Box>
                </>
              )}
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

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
            width: drawerWidth,
            boxShadow: '0 8px 40px rgba(0, 0, 0, 0.12)',
          },
        }}
      >
        {drawer}
      </Drawer>
    </Box>
  );
};

export default Navbar;

