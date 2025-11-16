import React, { useState, useEffect, useRef, useCallback, createContext, useContext } from 'react';
import {
  Box, Typography, Card, CardContent, useTheme, Button, Alert, Stack, Paper, Chip, Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress, Fade
} from '@mui/material';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import utc from 'dayjs/plugin/utc';
import { ArrowLeft, Calendar, Crown, Eye, Download, MessageCircle, FileText, Building, MapPin, Clock } from 'lucide-react';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useAuth0 } from '@auth0/auth0-react';
import Navbar from './firstStepNavbar';
import { setUser as setUserAction, setLoggingOut as setLoggingOutAction, setUserRole as setUserRoleAction } from '../../firstStepStore/firstStepReducer';
import type { AppDispatch } from '../../firstStepStore/firstStepStore';
import { useUserInfoWithRedux } from '../../firstStepServices/firstStepUserInfoService';
import { getUserResumesByDate } from '../../firstStepServices/firstStepResumeService';

dayjs.extend(isSameOrAfter);
dayjs.extend(utc);

// Context for sharing data between components
interface DashboardDataContextType {
  userInformation: any;
  applicationState: any;
  resumes: any[];
  userInfoQuery: any;
  isUserInfoLoading: boolean;
  userInfoError: any;
}

const DashboardDataContext = createContext<DashboardDataContextType | undefined>(undefined);

// Hook to use dashboard data
export const useDashboardData = () => {
  const context = useContext(DashboardDataContext);
  if (!context) {
    throw new Error('useDashboardData must be used within a FirstStepUnifiedLayout');
  }
  return context;
};

// Page Layout Props Interface
interface PageLayoutProps {
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  showBackButton?: boolean;
  backButtonText?: string;
  maxWidth?: string;
  // Page type props
  pageType?: 'resumes';
  // Calendar props
  showCalendar?: boolean;
  // Content display props
  showContentSection?: boolean;
  // Support section props
  showSupportSection?: boolean;
}

// Extracted Content Display Component
const ContentDisplay: React.FC<{
  contentConfig: any;
  selectedDate: Dayjs | null;
  isDateSelectable: (date: Dayjs) => boolean;
  premiumStartDate: Dayjs;
  selectedDateItems: any[];
  currentItems: any[];
  hasMoreItems: boolean;
  scrollContainerRef: React.RefObject<HTMLDivElement>;
  handleScroll: () => void;
  renderItemContent: (item: any) => React.ReactNode;
  theme: any;
}> = ({
  contentConfig,
  selectedDate,
  isDateSelectable,
  premiumStartDate,
  selectedDateItems,
  currentItems,
  hasMoreItems,
  scrollContainerRef,
  handleScroll,
  renderItemContent,
  theme
}) => {
     return (
     <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden', minHeight: { xs: 'auto', sm: '1000px' } }}>
       <CardContent sx={{ p: { xs: 2, sm: 3 }, minHeight: { xs: 'auto', sm: '980px' } }}>
        <Typography
          variant="h6"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            fontWeight: 600,
            mb: { xs: 2, sm: 3 },
            color: theme.palette.primary.main,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            fontSize: { xs: '1rem', sm: '1.25rem' },
            flexWrap: 'wrap'
          }}
        >
          {contentConfig.contentIcon}
          {contentConfig.contentTitle}
        </Typography>

        {selectedDate && !isDateSelectable(selectedDate) && (
          <Alert severity="warning" sx={{ mb: { xs: 2, sm: 3 }, borderRadius: 2 }}>
            <Typography 
              variant="body2"
              sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
            >
              This date is not available for selection. Please choose a date on or after {premiumStartDate?.format('MMM DD, YYYY')}.
            </Typography>
          </Alert>
        )}

        {/* Content display */}
        {selectedDateItems.length > 0 ? (
          <Box
            ref={scrollContainerRef}
            onScroll={handleScroll}
            sx={{
              maxHeight: { xs: '60vh', sm: '880px' },
              overflowY: 'auto',
              pr: 1,
              '&::-webkit-scrollbar': {
                width: '0px',
                display: 'none',
              },
              '&::-webkit-scrollbar-track': {
                display: 'none',
              },
              '&::-webkit-scrollbar-thumb': {
                display: 'none',
              },
              scrollbarWidth: 'none', // Firefox
              msOverflowStyle: 'none', // IE and Edge
            }}
          >
            <Stack spacing={{ xs: 1.5, sm: 2 }}>
              {currentItems.map((item: any) => (
                <Paper
                  key={item.id}
                  elevation={1}
                  sx={{
                    p: { xs: 1.5, sm: 2 },
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    '&:hover': {
                      boxShadow: 3,
                      borderColor: 'primary.main'
                    }
                  }}
                >
                  {renderItemContent(item)}
                </Paper>
              ))}
              
              {/* Loading indicator */}
              {hasMoreItems && (
                <Box sx={{ 
                  textAlign: 'center', 
                  py: { xs: 1.5, sm: 2 },
                  color: 'text.secondary'
                }}>
                  <Typography 
                    variant="body2"
                    sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                  >
                    Scroll down to load more...
                  </Typography>
                </Box>
              )}
            </Stack>
          </Box>
        ) : (
          <Box sx={{ 
            textAlign: 'center', 
            py: { xs: 4, sm: 8 },
            color: 'text.secondary'
          }}>
            {contentConfig.emptyStateIcon}
            <Typography 
              variant="h6" 
              sx={{ 
                mb: 1,
                fontSize: { xs: '1rem', sm: '1.25rem' }
              }}
            >
              {contentConfig.emptyStateTitle}
            </Typography>
            <Typography 
              variant="body2"
              sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
            >
              {contentConfig.emptyStateMessage}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Extracted Support Section Component
const SupportSection: React.FC<{
  showContactDialog: boolean;
  handleContactClick: () => void;
  handleCloseDialog: () => void;
  handleSupportChannel: () => void;
  handleWhatsAppGroup: () => void;
  handleReportBug: () => void;
}> = ({
  showContactDialog,
  handleContactClick,
  handleCloseDialog,
  handleSupportChannel,
  handleWhatsAppGroup,
  handleReportBug
}) => {
     return (
     <Box>
       <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden', minHeight: { xs: 'auto', sm: '120px' }, width: '100%' }}>
         <CardContent sx={{ p: { xs: 1.5, sm: 2 }, minHeight: { xs: 'auto', sm: '100px' } }}>
                                <Typography
             variant="h6"
             sx={{
               fontFamily: "Rotunda Regular, sans-serif",
               fontWeight: 600,
               mb: { xs: 1, sm: 1.5 },
               color: 'primary.main',
               textAlign: 'center',
               fontSize: { xs: '0.95rem', sm: '1.1rem' }
             }}
           >
             Need Help?
           </Typography> 
          
                     <Box sx={{ 
             display: 'flex',
             flexDirection: { xs: 'column', md: 'row' },
             gap: { xs: 1, sm: 1 },
             alignItems: 'center',
             justifyContent: 'center',
             minHeight: { xs: 'auto', sm: '60px' }
           }}>
             {/* Contact Button */}
                            <Button
                 variant="contained"
                 color="primary"
                 size="large"
                 onClick={handleContactClick}
                 sx={{
                   minWidth: { xs: '100%', sm: '160px' },
                   py: { xs: 1.25, sm: 1.5 },
                   px: { xs: 2, sm: 3 },
                   borderRadius: 3,
                   textTransform: 'none',
                   fontSize: { xs: '0.9rem', sm: '1rem' },
                   fontWeight: 600
                 }}
               >
                 Contact
               </Button>
             
                           {/* Contact Dialog */}
              <Dialog 
                open={showContactDialog} 
                onClose={handleCloseDialog}
                maxWidth="sm"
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
                  pt: { xs: 2, sm: 3 }
                }}>
                  Choose Contact Method
                </DialogTitle>
                                 <DialogContent sx={{ pt: { xs: 1.5, sm: 2 }, px: { xs: 2, sm: 3 } }}>
                   <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
                                           <Button
                        variant="contained"
                        size="large"
                        onClick={handleSupportChannel}
                        startIcon={<MessageCircle size={24} />}
                        sx={{
                          py: { xs: 2, sm: 3 },
                          px: { xs: 3, sm: 4 },
                          borderRadius: 3,
                          textTransform: 'none',
                          fontSize: { xs: '0.95rem', sm: '1.1rem' },
                          fontWeight: 700,
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                          '&:hover': {
                            boxShadow: '0 6px 20px rgba(0, 0, 0, 0.2)',
                            transform: 'translateY(-2px)'
                          },
                          transition: 'all 0.3s ease-in-out'
                        }}
                      >
                        Support Channel
                      </Button>
                      <Button
                        variant="contained"
                        size="large"
                        onClick={handleWhatsAppGroup}
                        startIcon={<MessageCircle size={24} />}
                        sx={{
                          py: { xs: 2, sm: 3 },
                          px: { xs: 3, sm: 4 },
                          borderRadius: 3,
                          textTransform: 'none',
                          fontSize: { xs: '0.95rem', sm: '1.1rem' },
                          fontWeight: 700,
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                          '&:hover': {
                            boxShadow: '0 6px 20px rgba(0, 0, 0, 0.2)',
                            transform: 'translateY(-2px)'
                          },
                          transition: 'all 0.3s ease-in-out'
                        }}
                      >
                        WhatsApp Group
                      </Button>
                   </Box>
                 </DialogContent>
                <DialogActions sx={{ p: { xs: 2, sm: 2 }, pt: 0, gap: { xs: 1, sm: 2 } }}>
                  <Button 
                    onClick={handleCloseDialog}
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
                    Cancel
                  </Button>
                </DialogActions>
              </Dialog>
             
             {/* Report Bug Button */}
                            <Button
                 variant="outlined"
                 color="error"
                 size="large"
                 onClick={handleReportBug}
                 sx={{
                   minWidth: { xs: '100%', sm: '160px' },
                   py: { xs: 1.25, sm: 1.5 },
                   px: { xs: 2, sm: 3 },
                   borderRadius: 3,
                   textTransform: 'none',
                   fontSize: { xs: '0.9rem', sm: '1rem' },
                   fontWeight: 600,
                   borderWidth: 2,
                   '&:hover': {
                     borderWidth: 2
                   }
                 }}
               >
                 Report a Bug
               </Button>
           </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

// Main Unified Layout Component
const FirstStepUnifiedLayout: React.FC<PageLayoutProps> = ({
  title,
  subtitle,
  icon,
  children,
  showBackButton = false,
  backButtonText = "Back to Dashboard",
  maxWidth = '1400px',
  // Page type props
  pageType,
  // Calendar props
  showCalendar = false,
  // Content display props
  showContentSection = false,
  // Support section props
  showSupportSection = false
}) => {
  console.log(' Unified layout rendering...');
  
  // Check if this is being used as a wrapper component (has explicit props) vs route component (via Outlet)
  // If used as wrapper, don't render Navbar and outer structure - just render the content
  const isWrapperComponent = title !== undefined || showCalendar || showContentSection || pageType !== undefined;

  // Get Redux data
  const userInformation = useSelector((state: any) => state.userInformation);
  const applicationState = useSelector((state: any) => state.applicationState);
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated, isLoading: auth0Loading } = useAuth0();
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Extract data from store
  const resumes = applicationState?.resumes || [];

  // Fetch user info
  const userInfoQuery = useUserInfoWithRedux(user);

  // State management for page layout features
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs());
  const [visibleItems, setVisibleItems] = useState(8);
  const [showContactDialog, setShowContactDialog] = useState(false);
  const itemsPerPage = 8;

  // State for expanded descriptions
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set());

  // Resume data state (for pageType="resumes")
  const [resumeData, setResumeData] = useState<any[]>([]);
  const [isLoadingResumes, setIsLoadingResumes] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  // Premium subscription dates
  const premiumStartDate = dayjs(userInformation?.premiumSubscription?.startDate);
  const premiumEndDate = dayjs(userInformation?.premiumSubscription?.endDate);

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Fetch resume data when pageType is "resumes" and date changes
  useEffect(() => {
    const fetchResumes = async () => {
      const userId = userInformation?.user?.user_id || userInformation?.user?.sub;
      
      if (pageType === 'resumes' && selectedDate && userId) {
        setIsLoadingResumes(true);
        setResumeError(null);
        
        try {
          const dateString = selectedDate.format('YYYY-MM-DD');
          const result = await getUserResumesByDate(userId, dateString);
          
          if (result.success && result.resumes) {
            // Transform resume data to match layout expectations
            const transformedResumes = result.resumes.map((resume: any) => ({
              id: resume._id,
              name: resume.resume_name,
              url: resume.resume_url,
              uploadDate: dayjs(resume.selected_date).utc().format('YYYY-MM-DD'),
              createdBy: resume.created_by,
              createdAt: resume.created_at,
              selectedDate: resume.selected_date
            }));
            setResumeData(transformedResumes);
          } else {
            setResumeError(result.error || 'Failed to fetch resumes');
            setResumeData([]);
          }
        } catch (err) {
          console.error('Error fetching resumes:', err);
          setResumeError('An unexpected error occurred');
          setResumeData([]);
        } finally {
          setIsLoadingResumes(false);
        }
      } else if (pageType === 'resumes') {
        setResumeData([]);
        setResumeError(null);
      }
    };

    fetchResumes();
  }, [pageType, selectedDate, userInformation?.user?.user_id, userInformation?.user?.sub]);

  // Handle Auth0 user data and role check
  useEffect(() => {
    if (isAuthenticated && user && !userInformation.isLoggingOut) {
      const authUser = user as any;
      dispatch(setUserAction(authUser));
      
      // Set user role if not already set
      if (!userInformation.userRole) {
        const userRole = authUser.user_metadata?.role || authUser.auth0_data?.user_metadata?.role;
        if (userRole) {
          dispatch(setUserRoleAction(userRole));
          console.log(' Role set from Auth0:', {
            role: userRole,
            isAdmin: userRole === 'Application_Incharge' || userRole === 'Job_Collector' || userRole === 'Super_Admin',
            source: 'auth0_fallback'
          });
        } else {
          // Default role for normal users
          dispatch(setUserRoleAction('user'));
          console.log(' Default role set:', {
            role: 'user',
            isAdmin: false,
            source: 'default_role'
          });
        }
      } else {
        console.log(' Role already set from backend:', {
          existingRole: userInformation.userRole,
          isAdmin: userInformation.isAdmin,
          source: 'backend_priority'
        });
      }
      
      // Reset logout flag
      if (userInformation.isLoggingOut) {
        dispatch(setLoggingOutAction(false));
      }
      console.log(' Auth0 user authenticated:', {
        user: authUser,
        user_metadata: authUser.user_metadata,
        auth0_data: authUser.auth0_data,
        currentRole: userInformation.userRole,
        currentIsAdmin: userInformation.isAdmin,
        auth0Role: authUser.user_metadata?.role || authUser.auth0_data?.user_metadata?.role
      });
    }
  }, [isAuthenticated, user, dispatch, userInformation.isLoggingOut, userInformation.userRole]);

  // Handle user info query states
  useEffect(() => {
    if (userInfoQuery.isLoading) {
      console.log(' Loading user info...');
    }
    
    if (userInfoQuery.isError) {
      console.error(' Error loading user info:', userInfoQuery.error);
    }
    
    if (userInfoQuery.isSuccess && userInfoQuery.data) {
      console.log(' User info loaded:', userInfoQuery.data);
    }
  }, [userInfoQuery.isLoading, userInfoQuery.isError, userInfoQuery.isSuccess, userInfoQuery.data, userInfoQuery.error]);

  // Check route types
  const isAdminRoute = location.pathname.includes('/application-incharge/');
  const isJobCollectorRoute = location.pathname.includes('/job-collector/');
  const isSuperAdminRoute = location.pathname.includes('/super-admin/');
  const isRootRoute = location.pathname === '/';
  
  // Check if user might be admin (Application_Incharge, Job_Collector, or Super_Admin)
  const mightBeAdmin = user?.user_metadata?.role === 'Application_Incharge' || 
                      user?.auth0_data?.user_metadata?.role === 'Application_Incharge' ||
                      user?.user_metadata?.role === 'Job_Collector' || 
                      user?.auth0_data?.user_metadata?.role === 'Job_Collector' ||
                      user?.user_metadata?.role === 'Super_Admin' || 
                      user?.auth0_data?.user_metadata?.role === 'Super_Admin';
  
  // Show loader for essential loading states
  const shouldShowLoader = 
    auth0Loading ||
    (isAuthenticated === undefined) ||
    userInfoQuery.isLoading ||
    (isAuthenticated && userInformation.userRole === null) ||
    (isAuthenticated && mightBeAdmin && userInformation.userRole !== 'Application_Incharge' && userInformation.userRole !== 'Job_Collector' && userInformation.userRole !== 'Super_Admin');

  // Redirect logic for wrong admin routes
  useEffect(() => {
    if (isAuthenticated && userInformation?.userRole && !shouldShowLoader) {
      const currentPath = location.pathname;
      
      if (userInformation.isAdmin) {
        if (userInformation.userRole === 'Application_Incharge') {
          if (currentPath.includes('/job-collector/') || currentPath.includes('/super-admin/')) {
            console.log(' Layout: Application Incharge user on wrong admin route - redirecting to application incharge dashboard');
            navigate('/application-incharge/dashboard', { replace: true });
          } else if (currentPath === '/profile') {
            console.log(' Layout: Application Incharge user on regular profile route - redirecting to application incharge profile');
            navigate('/application-incharge/profile', { replace: true });
          }
        } else if (userInformation.userRole === 'Job_Collector') {
          if (currentPath.includes('/application-incharge/') || currentPath.includes('/super-admin/')) {
            console.log(' Layout: Job Collector user on wrong admin route - redirecting to job collector dashboard');
            navigate('/job-collector/dashboard', { replace: true });
          }
        } else if (userInformation.userRole === 'Super_Admin') {
          if (currentPath.includes('/application-incharge/') || currentPath.includes('/job-collector/')) {
            console.log(' Layout: Super Admin user on wrong admin route - redirecting to super admin dashboard');
            navigate('/super-admin/dashboard', { replace: true });
          }
        }
      }
    }
  }, [isAuthenticated, userInformation?.userRole, userInformation?.isAdmin, location.pathname, shouldShowLoader, navigate]);

  // Date selection logic
  const isDateSelectable = (date: Dayjs) => {
    return date.isSameOrAfter(premiumStartDate, 'day');
  };

  // Data filtering logic
  const getItemsForDate = (date: Dayjs | null) => {
    if (!date) return [];
    const dateString = date.format('YYYY-MM-DD');
    
    // Use resumeData for pageType="resumes", otherwise use Redux store data
    const dataSource = pageType === 'resumes' ? resumeData : (resumes || []);
    
    return dataSource.filter((item: any) => 
      item.uploadDate === dateString
    );
  };

  const selectedDateItems = getItemsForDate(selectedDate);
  const currentItems = selectedDateItems.slice(0, visibleItems);
  const hasMoreItems = visibleItems < selectedDateItems.length;

     // Reset visible items and expanded descriptions when date changes
   useEffect(() => {
     setVisibleItems(8);
     setExpandedDescriptions(new Set()); // Reset expanded state when date changes
   }, [selectedDate]);

  // Scroll handler for infinite loading
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current || !hasMoreItems) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;

    // Load more items when user scrolls to 80% of the content
    if (scrollPercentage > 0.8) {
      setVisibleItems(prev => Math.min(prev + itemsPerPage, selectedDateItems.length));
    }
  }, [hasMoreItems, selectedDateItems.length]);

  // Event handlers
  const handleDateChange = (value: any) => {
    const date = value ? dayjs(value) : null;
    if (date && isDateSelectable(date)) {
      setSelectedDate(date);
    }
  };

  const handleViewItem = (item: any) => {
    if (pageType === 'resumes') {
      // For resumes, show a preview or open in new tab
      try {
        const newWindow = window.open(item.url, '_blank');
        if (!newWindow) {
          // If popup blocked, show info
          alert(`Resume: ${item.name}\nDescription: ${item.description}\nUpload Date: ${item.uploadDate}\n\nPlease allow popups to view PDF files.`);
        }
      } catch (error) {
        // Fallback: show alert with resume info
        alert(`Resume: ${item.name}\nDescription: ${item.description}\nUpload Date: ${item.uploadDate}`);
      }
    } else {
      // For jobs, open the application URL
      window.open(item.url, '_blank');
    }
  };

  const handleDownloadItem = async (item: any) => {
    if (pageType === 'resumes') {
      try {
        // Import the download function dynamically to avoid circular imports
        const { downloadResume } = await import('../../firstStepServices/firstStepResumeService');
        const result = await downloadResume(item.id, item.name);
        
        if (!result.success) {
          alert(`Download failed: ${result.error}`);
        }
      } catch (error) {
        console.error('Download error:', error);
        // Fallback: show alert with resume info
        alert(`Download: ${item.name}\nDescription: ${item.description}\nUpload Date: ${item.uploadDate}`);
      }
    } else {
      // For jobs, open the application URL
      window.open(item.url, '_blank');
    }
  };

  const handleContactClick = () => {
    setShowContactDialog(true);
  };

  const handleCloseDialog = () => {
    setShowContactDialog(false);
  };

  const handleSupportChannel = () => {
    window.open('mailto:support@firststep.com?subject=Support Request', '_blank');
    setShowContactDialog(false);
  };

  const handleWhatsAppGroup = () => {
    window.open('https://wa.me/1234567890', '_blank');
    setShowContactDialog(false);
  };

  const handleReportBug = () => {
    window.open('mailto:support@firststep.com?subject=Bug Report', '_blank');
  };

  const handleBackToDashboard = () => {
    navigate('/');
  };

  // Toggle description expansion
  const toggleDescription = (itemId: string) => {
    setExpandedDescriptions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  // Truncate text helper
  const truncateText = (text: string, maxLength: number = 200) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Content rendering logic
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Applied':
        return 'primary';
      case 'Under Review':
        return 'warning';
      case 'Interview Scheduled':
        return 'success';
      case 'Rejected':
        return 'error';
      default:
        return 'default';
    }
  };

  const renderItemContent = (item: any) => {
    if (pageType === 'resumes') {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
              {item.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {item.description}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Eye size={16} />}
              onClick={() => handleViewItem(item)}
              sx={{ minWidth: 'auto' }}
              title={`View ${item.name}`}
            >
              View
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<Download size={16} />}
              onClick={() => handleDownloadItem(item)}
              sx={{ minWidth: 'auto' }}
              title={`Download ${item.name}`}
            >
              Download
            </Button>
          </Stack>
        </Box>
      );
    } else {
      const isExpanded = expandedDescriptions.has(item.id);
      const description = item.description || '';
      const shouldTruncate = description.length > 200;
      const displayDescription = shouldTruncate && !isExpanded 
        ? truncateText(description, 200) 
        : description;

      return (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flex: 1, pr: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
              {item.name}
            </Typography>
            
            <Typography 
              variant="body2" 
              color="text.secondary" 
              sx={{ 
                mb: 1,
                lineHeight: 1.6,
                whiteSpace: 'pre-line',
                wordBreak: 'break-word'
              }}
            >
              {displayDescription}
            </Typography>
            
            {shouldTruncate && (
              <Button
                size="small"
                onClick={() => toggleDescription(item.id)}
                sx={{
                  textTransform: 'none',
                  p: 0,
                  minWidth: 'auto',
                  mb: 1,
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  '&:hover': {
                    backgroundColor: 'transparent',
                    textDecoration: 'underline'
                  }
                }}
              >
                {isExpanded ? 'Read Less' : 'Read More'}
              </Button>
            )}
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Building size={16} color={theme.palette.text.secondary} />
                <Typography variant="body2" color="text.secondary">
                  {item.companyName}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <MapPin size={16} color={theme.palette.text.secondary} />
                <Typography variant="body2" color="text.secondary">
                  {item.location}
                </Typography>
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Clock size={16} color={theme.palette.text.secondary} />
              <Typography variant="body2" color="text.secondary">
                Applied: {dayjs(item.applicationDate).format('MMM DD, YYYY')}
              </Typography>
            </Box>
            
            <Chip 
              label={item.status} 
              size="small" 
              color={getStatusColor(item.status) as any}
              variant="outlined"
            />
          </Box>
          
          <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Building size={16} />}
              onClick={() => window.open(`https://${item.companyName?.toLowerCase().replace(/\s+/g, '')}.com`, '_blank')}
              sx={{ minWidth: 'auto' }}
              title={`Visit ${item.companyName} website`}
            >
              Company
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<Eye size={16} />}
              onClick={() => handleViewItem(item)}
              sx={{ minWidth: 'auto' }}
              title={`View job post for ${item.position}`}
            >
              Job Post
            </Button>
          </Stack>
        </Box>
      );
    }
  };

  // Content configuration
  const getContentConfig = () => {
    if (pageType === 'resumes') {
      if (isLoadingResumes) {
        return {
          contentTitle: 'Loading resumes...',
          contentIcon: <FileText size={24} />,
          emptyStateIcon: <CircularProgress size={48} />,
          emptyStateTitle: "Loading resumes",
          emptyStateMessage: 'Please wait while we fetch your resumes...'
        };
      }
      
      if (resumeError) {
        return {
          contentTitle: 'Error loading resumes',
          contentIcon: <FileText size={24} />,
          emptyStateIcon: <FileText size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />,
          emptyStateTitle: "Error loading resumes",
          emptyStateMessage: resumeError
        };
      }
      
      return {
        contentTitle: selectedDate ? `Resumes for ${selectedDate.format('MMMM DD, YYYY')}` : 'Select a date to view resumes',
        contentIcon: <FileText size={24} />,
        emptyStateIcon: <FileText size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />,
        emptyStateTitle: "No resumes found",
        emptyStateMessage: selectedDate 
          ? `No resumes were uploaded on ${selectedDate.format('MMMM DD, YYYY')}`
          : 'Please select a date to view uploaded resumes'
      };
    }
    
    // Default configuration for other page types
    return {
      contentTitle: selectedDate ? `Content for ${selectedDate.format('MMMM DD, YYYY')}` : 'Select a date to view content',
      contentIcon: <FileText size={24} />,
      emptyStateIcon: <FileText size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />,
      emptyStateTitle: "No content found",
      emptyStateMessage: selectedDate 
        ? `No content found for ${selectedDate.format('MMMM DD, YYYY')}`
        : 'Please select a date to view content'
    };
  };

  const contentConfig = getContentConfig();

  // Create context value
  const contextValue: DashboardDataContextType = {
    userInformation,
    applicationState,
    resumes,
    userInfoQuery,
    isUserInfoLoading: userInfoQuery.isLoading,
    userInfoError: userInfoQuery.error
  };

  // Check loader conditions
  console.log(' Loader conditions:', {
    shouldShowLoader,
    isAuthenticated,
    auth0Loading,
    userInfoQueryIsLoading: userInfoQuery.isLoading,
    userRole: userInformation.userRole,
    mightBeAdmin,
    isAdminRoute,
    isJobCollectorRoute,
    isSuperAdminRoute,
    isRootRoute
  });
  
  if (shouldShowLoader) {
    let loadingMessage = "Loading...";
    
    if (auth0Loading) {
      loadingMessage = "Signing in...";
    } else if (isAuthenticated === undefined) {
      loadingMessage = "Initializing...";
    } else if (userInfoQuery.isLoading) {
      loadingMessage = "Loading user information...";
    } else if (isAuthenticated && userInformation.userRole === null) {
      loadingMessage = "Determining user role...";
    } else if (mightBeAdmin && userInformation.userRole !== 'Application_Incharge' && userInformation.userRole !== 'Job_Collector' && userInformation.userRole !== 'Super_Admin') {
      loadingMessage = "Verifying admin access...";
    }

    
    console.log(' Showing loader:', {
      isAuthenticated,
      userRole: userInformation.userRole,
      isAdmin: userInformation.isAdmin,
      auth0Loading,
      isUserInfoLoading: userInfoQuery.isLoading,
      mightBeAdmin,
      isAdminRoute,
      isJobCollectorRoute,
      isSuperAdminRoute,
      isRootRoute,
      loadingMessage,
      shouldShowLoader
    });

    // For admin routes, job collector routes, and super admin routes, show loader only
    if (isAdminRoute || isJobCollectorRoute || isSuperAdminRoute) {
      return (
        <Fade in={true} timeout={800}>
          <Box sx={{
            minHeight: '100vh',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
            gap: 3,
            p: 4,
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 99999
          }}>
            <CircularProgress 
              size={60} 
              thickness={4}
              sx={{ 
                color: '#023345',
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
              Please wait while we verify your access permissions...
            </Typography>
            <Box sx={{
              mt: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              color: '#023345',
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
    
    // For normal routes, return null to let layout render
    return null;
  }

  // Debug when loader is NOT shown
  console.log(' NOT showing loader - rendering layout:', {
    isAuthenticated,
    userRole: userInformation.userRole,
    isAdmin: userInformation.isAdmin,
    auth0Loading,
    isUserInfoLoading: userInfoQuery.isLoading,
    mightBeAdmin,
    isAdminRoute,
    isJobCollectorRoute,
    isRootRoute,
    shouldShowLoader
  });

  // If used as wrapper component (has explicit props), render only content without Navbar
  // This prevents duplicate Navbars when used inside the route layout
  if (isWrapperComponent) {
    return (
      <DashboardDataContext.Provider value={contextValue}>
        <Box sx={{ 
          maxWidth: '100%', 
          mx: 0, 
          pt: 0,
          px: { xs: 2, md: 4 },
          pb: { xs: 1, md: 2 },
          width: '100%',
        }}>
          {/* Page Header */}
          {(title || showBackButton) && (
            <Box sx={{ mb: 2 }}>
              {showBackButton && (
                <Button
                  startIcon={<ArrowLeft size={20} />}
                  onClick={handleBackToDashboard}
                  sx={{ 
                    mb: 2,
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }}
                >
                  {backButtonText}
                </Button>
              )}
              {title && (
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Rotunda Regular, sans-serif",
                    fontWeight: 700,
                    color: theme.palette.primary.main,
                    display: 'flex',
                    alignItems: 'center',
                    gap: { xs: 1, sm: 2 },
                    fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
                    flexWrap: 'wrap'
                  }}
                >
                  {icon}
                  {title}
                </Typography>
              )}
              {subtitle && (
                <Typography 
                  variant="body1" 
                  color="text.secondary" 
                  sx={{ 
                    mt: 1,
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }}
                >
                  {subtitle}
                </Typography>
              )}
            </Box>
          )}

          {/* Calendar and Content Layout */}
          {showCalendar && (
            <Box sx={{ 
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' },
              gap: { xs: 2, sm: 3, md: 4 },
              alignItems: 'start'
            }}>
              <Box>
                <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden' }}>
                  <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontFamily: "Rotunda Regular, sans-serif",
                        fontWeight: 600,
                        mb: { xs: 2, sm: 3 },
                        color: theme.palette.primary.main,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        fontSize: { xs: '1rem', sm: '1.25rem' }
                      }}
                    >
                      <Calendar size={20} style={{ width: '20px', height: '20px' }} />
                      Select Date
                    </Typography>

                    <Alert 
                      severity="info" 
                      icon={<Crown size={20} />}
                      sx={{ 
                        mb: { xs: 2, sm: 3 }, 
                        borderRadius: 2,
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      }}
                    >
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          fontWeight: 600, 
                          mb: 0.5,
                          fontSize: { xs: '0.8rem', sm: '0.875rem' }
                        }}
                      >
                        Premium Subscription Active
                      </Typography>
                      <Typography 
                        variant="caption" 
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                      >
                        Valid from {premiumStartDate?.format('MMM DD, YYYY')} to {premiumEndDate?.format('MMM DD, YYYY')}
                      </Typography>
                    </Alert>
                    
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DateCalendar
                        value={selectedDate}
                        onChange={handleDateChange}
                        shouldDisableDate={(date: any) => !isDateSelectable(date)}
                        sx={{
                          '& .MuiPickersDay-root': {
                            borderRadius: 2,
                            '&.Mui-selected': {
                              backgroundColor: theme.palette.primary.main,
                              color: 'white',
                              '&:hover': {
                                backgroundColor: theme.palette.primary.dark,
                              }
                            },
                            '&.Mui-disabled': {
                              color: theme.palette.text.disabled,
                              backgroundColor: theme.palette.action.disabledBackground,
                            }
                          }
                        }}
                      />
                    </LocalizationProvider>

                    {selectedDate && (
                      <Box sx={{ 
                        mt: { xs: 2, sm: 3 }, 
                        p: { xs: 1.5, sm: 2 }, 
                        bgcolor: 'grey.50', 
                        borderRadius: 2 
                      }}>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                        >
                          Selected: {selectedDate.format('MMMM DD, YYYY')}
                        </Typography>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                        >
                          Resumes: {selectedDateItems.length}
                        </Typography>
                        {!isDateSelectable(selectedDate) && (
                          <Typography 
                            variant="caption" 
                            color="error" 
                            sx={{ 
                              mt: 1, 
                              display: 'block',
                              fontSize: { xs: '0.7rem', sm: '0.75rem' }
                            }}
                          >
                            ⚠️ Date not available (before premium start date)
                          </Typography>
                        )}
                      </Box>
                    )}

                    <Box sx={{ 
                      mt: { xs: 2, sm: 3 }, 
                      p: { xs: 1.5, sm: 2 }, 
                      bgcolor: 'warning.50', 
                      borderRadius: 2, 
                      border: `1px solid ${theme.palette.warning.light}` 
                    }}>
                      <Typography 
                        variant="body2" 
                        color="warning.dark" 
                        sx={{ 
                          fontWeight: 600, 
                          mb: 1,
                          fontSize: { xs: '0.8rem', sm: '0.875rem' }
                        }}
                      >
                        Date Selection Rules:
                      </Typography>
                      <Typography 
                        variant="caption" 
                        color="warning.dark" 
                        sx={{ 
                          display: 'block', 
                          mb: 0.5,
                          fontSize: { xs: '0.7rem', sm: '0.75rem' }
                        }}
                      >
                        • Cannot select dates before premium start ({premiumStartDate?.format('MMM DD, YYYY')})
                      </Typography>
                      <Typography 
                        variant="caption" 
                        color="warning.dark" 
                        sx={{ 
                          display: 'block',
                          fontSize: { xs: '0.7rem', sm: '0.75rem' }
                        }}
                      >
                        • Can select any date from premium start onwards (including past dates)
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>

                {/* Support Section below calendar */}
                {showSupportSection && (
                  <Box sx={{ mt: 3 }}>
                    <SupportSection
                      showContactDialog={showContactDialog}
                      handleContactClick={handleContactClick}
                      handleCloseDialog={handleCloseDialog}
                      handleSupportChannel={handleSupportChannel}
                      handleWhatsAppGroup={handleWhatsAppGroup}
                      handleReportBug={handleReportBug}
                    />
                  </Box>
                )}
              </Box>

              <Box>
                {showContentSection ? (
                  <ContentDisplay
                    contentConfig={contentConfig}
                    selectedDate={selectedDate}
                    isDateSelectable={isDateSelectable}
                    premiumStartDate={premiumStartDate}
                    selectedDateItems={selectedDateItems}
                    currentItems={currentItems}
                    hasMoreItems={hasMoreItems}
                    scrollContainerRef={scrollContainerRef}
                    handleScroll={handleScroll}
                    renderItemContent={renderItemContent}
                    theme={theme}
                  />
                ) : (
                  children
                )}
              </Box>
            </Box>
          )}

          {/* Content without calendar */}
          {!showCalendar && showContentSection && (
            <ContentDisplay
              contentConfig={contentConfig}
              selectedDate={selectedDate}
              isDateSelectable={isDateSelectable}
              premiumStartDate={premiumStartDate}
              selectedDateItems={selectedDateItems}
              currentItems={currentItems}
              hasMoreItems={hasMoreItems}
              scrollContainerRef={scrollContainerRef}
              handleScroll={handleScroll}
              renderItemContent={renderItemContent}
              theme={theme}
            />
          )}

          {/* Regular children content */}
          {!showCalendar && !showContentSection && children}

          {/* Support Section for non-calendar pages */}
          {!showCalendar && showSupportSection && (
            <Box sx={{ mt: 4 }}>
              <SupportSection
                showContactDialog={showContactDialog}
                handleContactClick={handleContactClick}
                handleCloseDialog={handleCloseDialog}
                handleSupportChannel={handleSupportChannel}
                handleWhatsAppGroup={handleWhatsAppGroup}
                handleReportBug={handleReportBug}
              />
            </Box>
          )}
        </Box>
      </DashboardDataContext.Provider>
    );
  }

  // Route component mode - render full layout with Navbar
  return (
    <DashboardDataContext.Provider value={contextValue}>
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Navbar />
        <Box component="main" sx={{ 
          width: '100%',
          flex: 1,
          margin: 0,
          padding: 0,
          mt: 0,
        }}>
            {/* Page Layout Content */}
            <Box sx={{ 
              maxWidth: '100%', 
              mx: 0, 
              pt: 0,
              px: isRootRoute ? 0 : { xs: 2, md: 4 },
              pb: isRootRoute ? 0 : { xs: 1, md: 2 },
              width: '100%',
            }}>
            {/* Page Header */}
            {!isRootRoute && (title || showBackButton) && (
              <Box sx={{ mb: 2 }}>
                {showBackButton && (
                  <Button
                    startIcon={<ArrowLeft size={20} />}
                    onClick={handleBackToDashboard}
                    sx={{ mb: 2 }}
                  >
                    {backButtonText}
                  </Button>
                )}
                {title && (
                  <Typography
                    variant="h4"
                    sx={{
                      fontFamily: "Rotunda Regular, sans-serif",
                      fontWeight: 700,
                      color: theme.palette.primary.main,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2
                    }}
                  >
                    {icon}
                    {title}
                  </Typography>
                )}
                {subtitle && (
                  <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                    {subtitle}
                  </Typography>
                )}
              </Box>
            )}

            {/* Calendar and Content Layout */}
            {showCalendar && (
              <Box sx={{ 
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' },
                gap: 4,
                alignItems: 'start'
              }}>
                <Box>
                  <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden' }}>
                    <CardContent sx={{ p: 3 }}>
                      <Typography
                        variant="h6"
                        sx={{
                          fontFamily: "Rotunda Regular, sans-serif",
                          fontWeight: 600,
                          mb: 3,
                          color: theme.palette.primary.main,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1
                        }}
                      >
                        <Calendar size={24} />
                        Select Date
                      </Typography>

                      <Alert 
                        severity="info" 
                        icon={<Crown size={20} />}
                        sx={{ mb: 3, borderRadius: 2 }}
                      >
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                          Premium Subscription Active
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Valid from {premiumStartDate?.format('MMM DD, YYYY')} to {premiumEndDate?.format('MMM DD, YYYY')}
                        </Typography>
                      </Alert>
                      
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DateCalendar
                          value={selectedDate}
                          onChange={handleDateChange}
                          shouldDisableDate={(date: any) => !isDateSelectable(date)}
                          sx={{
                            '& .MuiPickersDay-root': {
                              borderRadius: 2,
                              '&.Mui-selected': {
                                backgroundColor: theme.palette.primary.main,
                                color: 'white',
                                '&:hover': {
                                  backgroundColor: theme.palette.primary.dark,
                                }
                              },
                              '&.Mui-disabled': {
                                color: theme.palette.text.disabled,
                                backgroundColor: theme.palette.action.disabledBackground,
                              }
                            }
                          }}
                        />
                      </LocalizationProvider>

                      {selectedDate && (
                        <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                          <Typography variant="body2" color="text.secondary">
                            Selected: {selectedDate.format('MMMM DD, YYYY')}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Resumes: {selectedDateItems.length}
                          </Typography>
                          {!isDateSelectable(selectedDate) && (
                            <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                              ⚠️ Date not available (before premium start date)
                            </Typography>
                          )}
                        </Box>
                      )}

                      <Box sx={{ mt: 3, p: 2, bgcolor: 'warning.50', borderRadius: 2, border: `1px solid ${theme.palette.warning.light}` }}>
                        <Typography variant="body2" color="warning.dark" sx={{ fontWeight: 600, mb: 1 }}>
                          Date Selection Rules:
                        </Typography>
                        <Typography variant="caption" color="warning.dark" sx={{ display: 'block', mb: 0.5 }}>
                          • Cannot select dates before premium start ({premiumStartDate?.format('MMM DD, YYYY')})
                        </Typography>
                        <Typography variant="caption" color="warning.dark" sx={{ display: 'block' }}>
                          • Can select any date from premium start onwards (including past dates)
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>

                  {/* Support Section below calendar */}
                  {showSupportSection && (
                    <Box sx={{ mt: 3 }}>
                      <SupportSection
                        showContactDialog={showContactDialog}
                        handleContactClick={handleContactClick}
                        handleCloseDialog={handleCloseDialog}
                        handleSupportChannel={handleSupportChannel}
                        handleWhatsAppGroup={handleWhatsAppGroup}
                        handleReportBug={handleReportBug}
                      />
                    </Box>
                  )}
                </Box>

                <Box>
                  {showContentSection ? (
                    <ContentDisplay
                      contentConfig={contentConfig}
                      selectedDate={selectedDate}
                      isDateSelectable={isDateSelectable}
                      premiumStartDate={premiumStartDate}
                      selectedDateItems={selectedDateItems}
                      currentItems={currentItems}
                      hasMoreItems={hasMoreItems}
                      scrollContainerRef={scrollContainerRef}
                      handleScroll={handleScroll}
                      renderItemContent={renderItemContent}
                      theme={theme}
                    />
                  ) : (
                    children
                  )}
                </Box>
              </Box>
            )}

            {/* Content without calendar */}
            {!showCalendar && showContentSection && (
              <ContentDisplay
                contentConfig={contentConfig}
                selectedDate={selectedDate}
                isDateSelectable={isDateSelectable}
                premiumStartDate={premiumStartDate}
                selectedDateItems={selectedDateItems}
                currentItems={currentItems}
                hasMoreItems={hasMoreItems}
                scrollContainerRef={scrollContainerRef}
                handleScroll={handleScroll}
                renderItemContent={renderItemContent}
                theme={theme}
              />
            )}

            {/* Regular children content */}
            {!showCalendar && !showContentSection && children}

            {/* Support Section for non-calendar pages */}
            {!showCalendar && showSupportSection && (
              <Box sx={{ mt: 4 }}>
                <SupportSection
                  showContactDialog={showContactDialog}
                  handleContactClick={handleContactClick}
                  handleCloseDialog={handleCloseDialog}
                  handleSupportChannel={handleSupportChannel}
                  handleWhatsAppGroup={handleWhatsAppGroup}
                  handleReportBug={handleReportBug}
                />
              </Box>
            )}

            {/* Router Outlet for nested routes */}
            <Outlet />
          </Box>
        </Box>
      </Box>
    </DashboardDataContext.Provider>
  );
};

export default FirstStepUnifiedLayout;


