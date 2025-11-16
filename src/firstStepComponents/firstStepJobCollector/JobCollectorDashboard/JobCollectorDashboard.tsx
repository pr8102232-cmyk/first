import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Avatar,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Modal,
  Backdrop,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  Activity,
  Award,
  ExternalLink,
  Trash2,
  Flag,
  AlertTriangle,
  Shield,
  Search,
  User,
  Power,
  PowerOff,
  RefreshCw
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { connect } from 'react-redux';
import { useSelector, useDispatch } from 'react-redux';
import { AppDispatch } from '../../../firstStepStore/firstStepStore';
import { 
  fetchJobCollectorJobs, 
  deleteJobCollectorJob, 
  flagJobCollectorJob, 
  unflagJobCollectorJob, 
  updateJobCollectorJobStatus 
} from '../../../firstStepStore/firstStepReducer';
import { useEffect } from 'react';
import { FirstStepBannerService, Banner as UserBanner } from '../../../firstStepServices/firstStepBannerService';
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

// Job type definition
interface Job {
  id: string;
  date: Date | string;
  category: string;
  companyName: string;
  jobTitle: string;
  jobUrl: string;
  jobDescription: string;
  isFlagged?: boolean;
  flagReason?: string;
  flaggedAt?: string;
  createdBy?: string; // Backend value directly
  createdByUserId?: string;
  createdByNickname?: string; // User's nickname
  job_creation_type?: 'job_collector' | 'user'; // Type of job creator
  isFromURL?: boolean;
  trustWeight?: number;
  isActive?: boolean;
  lastModified?: string;
}

// Debug: Check if connect is available
console.log('🔧 JobCollectorDashboard: connect function available:', typeof connect);
console.log('🔧 JobCollectorDashboard: useSelector available:', typeof useSelector);

// Styled Card Component for consistent design
const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: 6,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  position: 'relative',
  overflow: 'hidden',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    border: '1px solid rgba(226, 232, 240, 1)',
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '3px',
    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
    opacity: 0,
    transition: 'opacity 0.3s ease',
  },
  '&:hover::before': {
    opacity: 1,
  },
}));

const JobCollectorDashboard: React.FC = () => {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const addedJobs = useSelector((state: any) => state.userInformation?.jobs || []);
  const jobsLoading = useSelector((state: any) => state.userInformation?.jobsLoading || false);
  const jobsError = useSelector((state: any) => state.userInformation?.jobsError || null);
  const userName = backendUser?.name || backendUser?.given_name || 'Job Collector';
  
  // Scroll state
  const [displayedJobs, setDisplayedJobs] = useState(10); // Show 10 jobs initially
  const [isLoading, setIsLoading] = useState(false);
  
  // Filters
  const [createdByFilter, setCreatedByFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Flag dialog state
  const [flagDialog, setFlagDialog] = useState({
    open: false,
    jobId: '',
    jobTitle: '',
    reason: ''
  });

  // View flag dialog state (for viewing existing flag reason)
  const [viewFlagDialog, setViewFlagDialog] = useState({
    open: false,
    jobId: '',
    jobTitle: '',
    reason: ''
  });

  // Banner state
  const [userBanners, setUserBanners] = useState<UserBanner[]>([]);
  const [bannersLoading, setBannersLoading] = useState(false);
  const [dismissedBanners, setDismissedBanners] = useState<Set<string>>(new Set());
  

  // Fetch jobs from backend when component mounts
  useEffect(() => {
    if (!backendUser?.user_id && !backendUser?.sub) {
      console.log('⚠️ No user ID available, skipping job fetch');
      return;
    }

    console.log('🔄 Fetching all jobs from backend for Job Collector dashboard');
    dispatch(fetchJobCollectorJobs({ 
      userId: 'all', // Fetch all jobs, not just current user's jobs
      options: { limit: 100, skip: 0 }
    }));
  }, [backendUser?.user_id, backendUser?.sub, dispatch]);

  // Fetch user banners
  useEffect(() => {
    const fetchBanners = async () => {
      const userId = backendUser?.user_id || 
                     backendUser?.id || 
                     backendUser?.sub;
      
      if (userId) {
        try {
          console.log('🔍 JobCollectorDashboard: Fetching banners for user ID:', userId);
          setBannersLoading(true);
          const banners = await FirstStepBannerService.getUserBanners(userId);
          console.log('✅ JobCollectorDashboard: Banners fetched:', banners);
          setUserBanners(banners || []);
        } catch (error) {
          console.error('❌ JobCollectorDashboard: Error fetching user banners:', error);
        } finally {
          setBannersLoading(false);
        }
      } else {
        console.log('⚠️ JobCollectorDashboard: Cannot fetch banners - missing user ID');
      }
    };
    
    fetchBanners();
  }, [backendUser?.user_id, backendUser?.id, backendUser?.sub]);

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

  // Debug logging for job collector dashboard
  console.log('🎯 Job Collector Dashboard Rendered:', {
    userName,
    backendUser: backendUser ? {
      name: backendUser.name,
      email: backendUser.email,
      role: backendUser.role
    } : null,
    jobsCount: addedJobs.length,
    jobsLoading,
    jobsError
  });

  // Table handlers
  const handleDeleteJob = async (jobId: string) => {
    try {
      console.log('🗑️ Deleting job:', jobId);
      await dispatch(deleteJobCollectorJob(jobId)).unwrap();
      console.log('✅ Job deleted successfully from backend and frontend');
    } catch (error: any) {
      console.error('❌ Error deleting job:', error);
      // You could show a toast notification here
    }
  };

  const handleOpenFlagDialog = (job: Job) => {
    setFlagDialog({
      open: true,
      jobId: job.id,
      jobTitle: job.jobTitle,
      reason: ''
    });
  };

  const handleCloseFlagDialog = () => {
    setFlagDialog({
      open: false,
      jobId: '',
      jobTitle: '',
      reason: ''
    });
  };

  const handleFlagJob = async () => {
    if (flagDialog.reason.trim()) {
      try {
        console.log('🚩 Flagging job:', flagDialog.jobId, 'with reason:', flagDialog.reason);
        await dispatch(flagJobCollectorJob({ jobId: flagDialog.jobId, reason: flagDialog.reason })).unwrap();
        handleCloseFlagDialog();
        console.log('✅ Job flagged successfully');
      } catch (error) {
        console.error('❌ Error flagging job:', error);
      }
    }
  };

  const handleOpenViewFlagDialog = (job: Job) => {
    setViewFlagDialog({
      open: true,
      jobId: job.id,
      jobTitle: job.jobTitle,
      reason: job.flagReason || 'No reason provided'
    });
  };

  const handleCloseViewFlagDialog = () => {
    setViewFlagDialog({
      open: false,
      jobId: '',
      jobTitle: '',
      reason: ''
    });
  };

  const handleUnflagFromDialog = async () => {
    try {
      console.log('🚩 Unflagging job:', viewFlagDialog.jobId);
      await dispatch(unflagJobCollectorJob(viewFlagDialog.jobId)).unwrap();
      handleCloseViewFlagDialog();
      console.log('✅ Job unflagged successfully');
    } catch (error) {
      console.error('❌ Error unflagging job:', error);
    }
  };

  const handleToggleJobStatus = async (jobId: string) => {
    try {
      // Find the current job to get its current status
      const currentJob = addedJobs.find((job: Job) => job.id === jobId);
      if (!currentJob) {
        console.error('❌ Job not found:', jobId);
        return;
      }

      // Determine new status based on current isActive state
      const newStatus = currentJob.isActive === false ? 'active' : 'inactive';
      
      console.log(`🔄 Toggling job status: ${jobId} from ${currentJob.isActive ? 'active' : 'inactive'} to ${newStatus}`);
      
      await dispatch(updateJobCollectorJobStatus({ jobId, status: newStatus })).unwrap();
      console.log('✅ Job status updated successfully');
    } catch (error) {
      console.error('❌ Error updating job status:', error);
    }
  };

  // Load more jobs when scrolling
  const loadMoreJobs = () => {
    if (isLoading) return;
    
    setIsLoading(true);
    
    // Simulate loading delay
    setTimeout(() => {
      setDisplayedJobs(prev => prev + 10); // Load 10 more jobs
      setIsLoading(false);
    }, 500);
  };

  // Handle scroll to load more
  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    
    // Load more when user scrolls to bottom (with 100px threshold)
    if (scrollHeight - scrollTop <= clientHeight + 100) {
      loadMoreJobs();
    }
  };


  // Get visible banners (not dismissed)
  const visibleBanners = userBanners.filter(banner => !dismissedBanners.has(banner._id));

  const handleDismissBanner = async (bannerId: string) => {
    try {
      const userId = backendUser?.user_id || 
                   backendUser?.id || 
                   backendUser?.sub;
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
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Banner Overlay Modal - Blocks interaction with dashboard */}
      {!bannersLoading && visibleBanners.length > 0 && (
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
              width: { xs: '95%', sm: '85%', md: '70%' },
              maxWidth: '900px',
              height: { xs: '80vh', sm: '70vh', md: '65vh' },
              minHeight: { xs: '300px', sm: '400px' },
              maxHeight: { xs: '90vh', sm: '600px' },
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


        {/* Header */}
        <Box sx={{ mb: { xs: 3, sm: 4 } }}>
          <Typography variant="h4" sx={{ 
            fontWeight: 700, 
            color: theme.palette.primary.main,
            mb: 1,
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' }
          }}>
            Job Collector Dashboard
          </Typography>
          <Typography variant="h6" sx={{ 
            color: 'text.secondary',
            fontWeight: 500,
            fontSize: { xs: '0.95rem', sm: '1.25rem' }
          }}>
            Welcome back, {userName}! Manage job postings and collections.
          </Typography>
        </Box>

        {/* User Profile Card */}
        <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, sm: 4 }, background: 'white' }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 700,
              mb: { xs: 2, sm: 3 },
              fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' }
            }}
          >
            Your Profile
          </Typography>
          
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'center', sm: 'flex-start' },
            gap: { xs: 2, sm: 3, md: 4 }, 
            mb: { xs: 3, sm: 4 } 
          }}>
            <Avatar
              sx={{
                width: { xs: 80, sm: 100 },
                height: { xs: 80, sm: 100 },
                border: `4px solid ${theme.palette.secondary.main}`,
              }}
              src={backendUser?.picture || backendUser?.avatar}
              alt={userName}
            />
            <Box sx={{ flexGrow: 1, width: { xs: '100%', sm: 'auto' }, textAlign: { xs: 'center', sm: 'left' } }}>
              <Typography
                variant="h4"
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  color: theme.palette.text.primary,
                  fontWeight: 700,
                  mb: 1,
                  fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' }
                }}
              >
                {userName}
              </Typography>
              <Typography 
                variant="h6" 
                color="text.secondary" 
                sx={{ 
                  mb: 2,
                  fontSize: { xs: '0.9rem', sm: '1.25rem' },
                  wordBreak: 'break-word'
                }}
              >
                {backendUser?.email || 'Job Collector User'}
              </Typography>
              <Box sx={{ 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                gap: { xs: 1.5, sm: 2 }, 
                alignItems: { xs: 'stretch', sm: 'center' }, 
                flexWrap: 'wrap',
                justifyContent: { xs: 'center', sm: 'flex-start' }
              }}>
                <Chip 
                  label="Job Collector" 
                  sx={{
                    background: theme.palette.secondary.main,
                    color: 'white',
                    fontWeight: 600,
                    fontSize: { xs: '0.8rem', sm: '0.9rem' },
                    width: { xs: '100%', sm: 'auto' },
                    justifyContent: 'center'
                  }}
                />
                <Button 
                  variant="contained" 
                  startIcon={<Activity size={16} />}
                  sx={{
                    background: theme.palette.secondary.main,
                    width: { xs: '100%', sm: 'auto' },
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    px: { xs: 2, sm: 3 },
                    py: { xs: 0.75, sm: 1 },
                    '&:hover': { background: theme.palette.secondary.dark }
                  }}
                >
                  Update Profile
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<Award size={16} />}
                  sx={{
                    borderColor: theme.palette.secondary.main,
                    color: theme.palette.secondary.main,
                    width: { xs: '100%', sm: 'auto' },
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    px: { xs: 2, sm: 3 },
                    py: { xs: 0.75, sm: 1 },
                    '&:hover': { 
                      borderColor: theme.palette.secondary.dark,
                      background: `${theme.palette.secondary.main}10`
                    }
                  }}
                >
                  View Achievements
                </Button>
               
              </Box>
            </Box>
          </Box>
        </StyledCard>

        {/* Admin-specific sections showing "Not Applicable" */}
        <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, sm: 4 }, background: 'white' }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 700,
              mb: { xs: 2, sm: 3 },
              fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' }
            }}
          >
            User Features
          </Typography>
          
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            gap: { xs: 2, sm: 2, md: 3 }
          }}>
            {/* Subscription Status */}
            <Box sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: 2,
              background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
              border: `1px solid ${theme.palette.grey[300]}`,
              textAlign: 'center'
            }}>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 600, 
                  color: theme.palette.text.secondary, 
                  mb: 2,
                  fontSize: { xs: '1rem', sm: '1.25rem' }
                }}
              >
                📊 Subscription
              </Typography>
              <Typography 
                variant="body2" 
                color="text.disabled" 
                sx={{ 
                  mb: 2,
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }}
              >
                Not Applicable
              </Typography>
              <Typography 
                variant="caption" 
                color="text.disabled"
                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              >
                Admin users don't have subscriptions
              </Typography>
            </Box>

            {/* Payment Status */}
            <Box sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: 2,
              background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
              border: `1px solid ${theme.palette.grey[300]}`,
              textAlign: 'center'
            }}>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 600, 
                  color: theme.palette.text.secondary, 
                  mb: 2,
                  fontSize: { xs: '1rem', sm: '1.25rem' }
                }}
              >
                💳 Payment
              </Typography>
              <Typography 
                variant="body2" 
                color="text.disabled" 
                sx={{ 
                  mb: 2,
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }}
              >
                Not Applicable
              </Typography>
              <Typography 
                variant="caption" 
                color="text.disabled"
                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              >
                Admin users don't make payments
              </Typography>
            </Box>

            {/* Assigned Tasks */}
            <Box sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: 2,
              background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
              border: `1px solid ${theme.palette.grey[300]}`,
              textAlign: 'center',
              gridColumn: { xs: '1', sm: 'span 2', md: 'auto' }
            }}>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 600, 
                  color: theme.palette.text.secondary, 
                  mb: 2,
                  fontSize: { xs: '1rem', sm: '1.25rem' }
                }}
              >
                📋 Assigned Tasks
              </Typography>
              <Typography 
                variant="body2" 
                color="text.disabled" 
                sx={{ 
                  mb: 2,
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }}
              >
                Not Applicable
              </Typography>
              <Typography 
                variant="caption" 
                color="text.disabled"
                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              >
                Admin users manage tasks, not complete them
              </Typography>
            </Box>
          </Box>
        </StyledCard>

        {/* Added Jobs Section */}
        <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, sm: 4 }, background: 'white' }}>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between', 
            alignItems: { xs: 'flex-start', sm: 'center' }, 
            mb: { xs: 2, sm: 3 },
            gap: { xs: 2, sm: 0 }
          }}>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.primary.main,
                fontWeight: 700,
                fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' }
              }}
            >
              Added Jobs ({addedJobs.length})
            </Typography>
            
            <Button
              variant="outlined"
              startIcon={<RefreshCw size={16} />}
              onClick={() => {
                console.log('🔄 Refreshing all jobs...');
                dispatch(fetchJobCollectorJobs({ 
                  userId: 'all',
                  options: { limit: 100, skip: 0 }
                }));
              }}
              disabled={jobsLoading}
              sx={{
                borderColor: theme.palette.primary.main,
                color: theme.palette.primary.main,
                width: { xs: '100%', sm: 'auto' },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                px: { xs: 2, sm: 3 },
                py: { xs: 0.75, sm: 1 },
                '&:hover': {
                  borderColor: theme.palette.primary.dark,
                  backgroundColor: theme.palette.primary.main + '10'
                },
                '&:disabled': {
                  borderColor: theme.palette.grey[300],
                  color: theme.palette.grey[500]
                }
              }}
            >
              {jobsLoading ? 'Refreshing...' : 'Refresh Jobs'}
            </Button>
          </Box>

          <Typography
            variant="body1"
            sx={{
              color: 'text.secondary',
              mb: { xs: 2, sm: 3 },
              fontSize: { xs: '0.9rem', sm: '1.1rem' }
            }}
          >
            View and manage all the jobs you've added to your collection.
          </Typography>


          {/* Filters */}
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 1.5, sm: 2 }, 
            mb: { xs: 2, sm: 3 }, 
            flexWrap: 'wrap',
            alignItems: { xs: 'stretch', sm: 'center' }
          }}>
            <TextField
              size="small"
              placeholder="Search by job ID, company, title, category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <Search size={20} style={{ marginRight: 8, color: theme.palette.grey[500] }} />
              }}
              sx={{ 
                minWidth: { xs: '100%', sm: 200 },
                flex: { xs: '1 1 100%', sm: '1 1 auto' }
              }}
            />
            
            <FormControl 
              size="small" 
              sx={{ 
                minWidth: { xs: '100%', sm: 150 },
                flex: { xs: '1 1 100%', sm: '0 1 auto' }
              }}
            >
              <InputLabel>Created By</InputLabel>
              <Select
                value={createdByFilter}
                label="Created By"
                onChange={(e) => setCreatedByFilter(e.target.value)}
              >
                <MenuItem value="all">All Jobs</MenuItem>
                <MenuItem value="job_collector">Job Collector</MenuItem>
                <MenuItem value="user">User</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* Loading State */}
          {jobsLoading ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: { xs: 6, sm: 8 } }}>
              <CircularProgress 
                size={60} 
                thickness={4}
                sx={{ 
                  color: theme.palette.primary.main,
                  mb: { xs: 2, sm: 3 }
                }} 
              />
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 600, 
                  color: theme.palette.text.primary, 
                  mb: 1,
                  fontSize: { xs: '1rem', sm: '1.25rem' }
                }}
              >
                Loading jobs...
              </Typography>
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
              >
                Fetching your job data from the server
              </Typography>
            </Box>
          ) : jobsError ? (
            /* Error State */
            <Box sx={{ textAlign: 'center', py: { xs: 3, sm: 4 } }}>
              <Typography 
                variant="h6" 
                color="error" 
                sx={{ 
                  mb: 2,
                  fontSize: { xs: '1rem', sm: '1.25rem' }
                }}
              >
                Error Loading Jobs
              </Typography>
              <Typography 
                variant="body2" 
                color="text.secondary" 
                sx={{ 
                  mb: { xs: 2, sm: 3 },
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  px: { xs: 2, sm: 0 }
                }}
              >
                {jobsError}
              </Typography>
              <Button
                variant="contained"
                onClick={() => {
                  if (backendUser?.user_id || backendUser?.sub) {
                    dispatch(fetchJobCollectorJobs({ 
                      userId: backendUser.user_id || backendUser.sub,
                      options: { limit: 100, skip: 0 }
                    }));
                  }
                }}
                sx={{
                  background: theme.palette.primary.main,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  px: { xs: 2, sm: 3 },
                  py: { xs: 0.75, sm: 1 },
                  '&:hover': { background: theme.palette.primary.dark }
                }}
              >
                Retry
              </Button>
            </Box>
          ) : (() => {
            // Filter jobs based on search and filters
            let filteredJobs = addedJobs;
            
            // Search filter
            if (searchQuery) {
              const query = searchQuery.toLowerCase();
              console.log('🔍 Search Debug:', {
                searchQuery: searchQuery,
                query: query,
                totalJobs: filteredJobs.length,
                sampleJobIds: filteredJobs.slice(0, 3).map((job: Job) => job.id)
              });
              filteredJobs = filteredJobs.filter((job: Job) => {
                const idMatch = job.id.toLowerCase().includes(query);
                const companyMatch = job.companyName.toLowerCase().includes(query);
                const titleMatch = job.jobTitle.toLowerCase().includes(query);
                const categoryMatch = job.category.toLowerCase().includes(query);
                const descriptionMatch = job.jobDescription.toLowerCase().includes(query);
                
                const matches = idMatch || companyMatch || titleMatch || categoryMatch || descriptionMatch;
                
                // Debug specific job ID matching
                if (query.includes('job') || query.includes('9mmu3oe2')) {
                  console.log('🔍 Detailed match check for job:', {
                    jobId: job.id,
                    query: query,
                    idMatch: idMatch,
                    jobIdLower: job.id.toLowerCase(),
                    queryLower: query,
                    companyMatch: companyMatch,
                    titleMatch: titleMatch,
                    categoryMatch: categoryMatch,
                    descriptionMatch: descriptionMatch,
                    finalMatch: matches
                  });
                }
                
                if (idMatch) {
                  console.log('✅ Job ID match found:', job.id, 'for query:', query);
                }
                
                return matches;
              });
              console.log('🔍 Search Results:', {
                filteredCount: filteredJobs.length,
                matchedJobIds: filteredJobs.map((job: Job) => job.id)
              });
            }
            
            // Created by filter (using job_creation_type)
            if (createdByFilter !== 'all') {
              filteredJobs = filteredJobs.filter((job: Job) => 
                job.job_creation_type === createdByFilter
              );
            }
            
            return filteredJobs;
          })().length > 0 ? (
            <TableContainer 
              component={Paper} 
              sx={{ 
                borderRadius: 2, 
                boxShadow: 'none', 
                border: `1px solid ${theme.palette.grey[200]}`,
                maxHeight: { xs: '400px', sm: '500px', md: '600px' },
                overflow: 'auto',
                '& .MuiTable-root': {
                  minWidth: { xs: '800px', sm: 650 }
                }
              }}
              onScroll={handleScroll}
            >
              <Table sx={{ minWidth: { xs: 800, sm: 650 } }}>
                <TableHead>
                  <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>Job ID</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>Category</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>Company</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>Job Title</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary, pr: 4 }}>Created By</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary, pl: 8 }}>URL</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(() => {
                    // Filter jobs based on search and filters
                    let filteredJobs = addedJobs;
                    
                    // Search filter
                    if (searchQuery) {
                      const query = searchQuery.toLowerCase();
                      filteredJobs = filteredJobs.filter((job: Job) => 
                        job.id.toLowerCase().includes(query) ||
                        job.companyName.toLowerCase().includes(query) ||
                        job.jobTitle.toLowerCase().includes(query) ||
                        job.category.toLowerCase().includes(query) ||
                        job.jobDescription.toLowerCase().includes(query)
                      );
                    }
                    
                    // Created by filter (using job_creation_type)
                    if (createdByFilter !== 'all') {
                      filteredJobs = filteredJobs.filter((job: Job) => 
                        job.job_creation_type === createdByFilter
                      );
                    }
                    
                    return filteredJobs;
                  })()
                    .slice(0, displayedJobs) // Show jobs up to displayedJobs count
                    .map((job: Job) => (
                      <TableRow key={job.id} hover sx={{ '&:hover': { backgroundColor: theme.palette.grey[50] } }}>
                        <TableCell sx={{ py: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {job.isActive !== false ? (
                              <Chip 
                                label="Active" 
                                size="small" 
                                color="success"
                                variant="outlined"
                                sx={{ 
                                  fontSize: '0.75rem',
                                  height: 24,
                                  fontWeight: 600
                                }}
                              />
                            ) : (
                              <Chip 
                                label="Inactive" 
                                size="small" 
                                color="default"
                                variant="outlined"
                                sx={{ 
                                  fontSize: '0.75rem',
                                  height: 24,
                                  fontWeight: 600
                                }}
                              />
                            )}
                            <IconButton
                              onClick={() => handleToggleJobStatus(job.id)}
                              size="small"
                              sx={{
                                color: job.isActive !== false ? theme.palette.warning.main : theme.palette.success.main,
                                '&:hover': {
                                  backgroundColor: job.isActive !== false ? theme.palette.warning.main + '10' : theme.palette.success.main + '10'
                                }
                              }}
                              title={job.isActive !== false ? 'Deactivate Job' : 'Activate Job'}
                            >
                              {job.isActive !== false ? (
                                <PowerOff size={16} />
                              ) : (
                                <Power size={16} />
                              )}
                            </IconButton>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ py: 2 }}>
                          <Chip 
                            label={job.id} 
                            size="small" 
                            variant="outlined"
                            sx={{ 
                              fontFamily: 'monospace',
                              fontSize: '1rem',
                              height: 32,
                              fontWeight: 600
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ py: 2 }}>
                          <Typography variant="body1" sx={{ fontWeight: 600, color: theme.palette.text.primary, fontSize: '0.95rem' }}>
                            {new Date(job.date).toLocaleDateString()}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ py: 2 }}>
                          <Chip 
                            label={job.category} 
                            size="small" 
                            color="primary"
                            variant="outlined"
                            sx={{ fontSize: '0.875rem', height: 28, fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell sx={{ py: 2 }}>
                          <Typography variant="body1" sx={{ fontWeight: 700, color: theme.palette.text.primary, fontSize: '0.95rem' }}>
                            {job.companyName}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ py: 2 }}>
                          <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                            {job.jobTitle}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ py: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {(() => {
                              // Use job_creation_type to determine the chip display
                              if (job.job_creation_type === 'job_collector') {
                                return (
                                  <Chip
                                    icon={<Shield size={14} />}
                                    label="Job Collector"
                                    size="small"
                                    color="primary"
                                    variant="filled"
                                    sx={{ fontSize: '0.75rem', height: 24, fontWeight: 600 }}
                                  />
                                );
                              } else if (job.job_creation_type === 'user') {
                                return (
                                  <Chip
                                    icon={<User size={14} />}
                                    label="User"
                                    size="small"
                                    color="secondary"
                                    variant="outlined"
                                    sx={{ fontSize: '0.75rem', height: 24, fontWeight: 600 }}
                                  />
                                );
                              } else {
                                // Fallback if job_creation_type is not set
                                return (
                                  <Chip
                                    icon={<User size={14} />}
                                    label="Unknown"
                                    size="small"
                                    color="default"
                                    variant="outlined"
                                    sx={{ fontSize: '0.75rem', height: 24, fontWeight: 600 }}
                                  />
                                );
                              }
                            })()}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ py: 2 }}>
                          <Button
                            size="small"
                            startIcon={<ExternalLink size={16} />}
                            onClick={() => window.open(job.jobUrl, '_blank')}
                            sx={{
                              textTransform: 'none',
                              fontSize: '0.875rem',
                              fontWeight: 600,
                              color: theme.palette.primary.main,
                              '&:hover': {
                                backgroundColor: theme.palette.primary.main + '10'
                              }
                            }}
                          >
                            View Job
                          </Button>
                        </TableCell>
                        <TableCell align="center" sx={{ py: 2 }}>
                          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                            {job.isFlagged ? (
                              <IconButton
                                onClick={() => handleOpenViewFlagDialog(job)}
                                size="small"
                                sx={{
                                  color: theme.palette.success.main,
                                  '&:hover': {
                                    backgroundColor: theme.palette.success.main + '10'
                                  }
                                }}
                                title="View Flag Reason"
                              >
                                <Flag size={20} />
                              </IconButton>
                            ) : (
                              <IconButton
                                onClick={() => handleOpenFlagDialog(job)}
                                size="small"
                                sx={{
                                  color: theme.palette.warning.main,
                                  '&:hover': {
                                    backgroundColor: theme.palette.warning.main + '10'
                                  }
                                }}
                                title="Flag Job"
                              >
                                <Flag size={20} />
                              </IconButton>
                            )}
                            <IconButton
                              onClick={() => handleDeleteJob(job.id)}
                              size="small"
                              sx={{
                                color: theme.palette.error.main,
                                '&:hover': {
                                  backgroundColor: theme.palette.error.main + '10'
                                }
                              }}
                              title="Delete Job"
                            >
                              <Trash2 size={20} />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box sx={{ textAlign: 'center', py: { xs: 3, sm: 4 } }}>
              <Typography 
                variant="h6" 
                color="text.secondary" 
                sx={{ 
                  mb: 2,
                  fontSize: { xs: '1rem', sm: '1.25rem' }
                }}
              >
                No jobs found
              </Typography>
              <Typography 
                variant="body2" 
                color="text.disabled" 
                sx={{ 
                  mb: { xs: 2, sm: 3 },
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  px: { xs: 2, sm: 0 }
                }}
              >
                {addedJobs.length === 0 
                  ? "You haven't added any jobs yet. Start by adding jobs using the 'Add Jobs' page."
                  : "No jobs match your current filters. Try adjusting your search or filter criteria."
                }
              </Typography>
            </Box>
          )}

          {/* Scroll Loading Indicator */}
          {(() => {
            // Filter jobs based on search and filters
            let filteredJobs = addedJobs;
            
            // Search filter
            if (searchQuery) {
              const query = searchQuery.toLowerCase();
              filteredJobs = filteredJobs.filter((job: Job) => 
                job.id.toLowerCase().includes(query) ||
                job.companyName.toLowerCase().includes(query) ||
                job.jobTitle.toLowerCase().includes(query) ||
                job.category.toLowerCase().includes(query) ||
                job.jobDescription.toLowerCase().includes(query)
              );
            }
            
            // Created by filter (using job_creation_type)
            if (createdByFilter !== 'all') {
              filteredJobs = filteredJobs.filter((job: Job) => 
                job.job_creation_type === createdByFilter
              );
            }
            
            return filteredJobs;
          })().length > displayedJobs && (
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              py: 3,
              borderTop: `1px solid ${theme.palette.grey[200]}`
            }}>
              {isLoading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <CircularProgress 
                    size={20} 
                    thickness={4}
                    sx={{ color: theme.palette.primary.main }} 
                  />
                  <Typography 
                    variant="body2" 
                    color="text.secondary"
                    sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                  >
                    Loading more jobs...
                  </Typography>
                </Box>
              ) : (
                <Button
                  variant="outlined"
                  onClick={loadMoreJobs}
                  sx={{
                    borderColor: theme.palette.primary.main,
                    color: theme.palette.primary.main,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    px: { xs: 2, sm: 3 },
                    py: { xs: 0.75, sm: 1 },
                    '&:hover': {
                      borderColor: theme.palette.primary.dark,
                      backgroundColor: theme.palette.primary.main + '10'
                    }
                  }}
                >
                  Load More Jobs
                </Button>
              )}
            </Box>
          )}
          
          {/* Jobs Count Display */}
          {addedJobs.length > 0 && (
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              py: { xs: 1.5, sm: 2 },
              px: { xs: 2, sm: 3 },
              borderTop: `1px solid ${theme.palette.grey[200]}`,
              backgroundColor: theme.palette.grey[50],
              flexWrap: 'wrap',
              gap: 1
            }}>
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
              >
                Showing {Math.min(displayedJobs, (() => {
                  let filteredJobs = addedJobs;
                  if (searchQuery) {
                    const query = searchQuery.toLowerCase();
                    filteredJobs = filteredJobs.filter((job: Job) => 
                      job.id.toLowerCase().includes(query) ||
                      job.companyName.toLowerCase().includes(query) ||
                      job.jobTitle.toLowerCase().includes(query) ||
                      job.category.toLowerCase().includes(query) ||
                      job.jobDescription.toLowerCase().includes(query)
                    );
                  }
                  if (createdByFilter !== 'all') {
                    filteredJobs = filteredJobs.filter((job: Job) => 
                      job.job_creation_type === createdByFilter
                    );
                  }
                  return filteredJobs.length;
                })())} of {(() => {
                  let filteredJobs = addedJobs;
                  if (searchQuery) {
                    const query = searchQuery.toLowerCase();
                    filteredJobs = filteredJobs.filter((job: Job) => 
                      job.id.toLowerCase().includes(query) ||
                      job.companyName.toLowerCase().includes(query) ||
                      job.jobTitle.toLowerCase().includes(query) ||
                      job.category.toLowerCase().includes(query) ||
                      job.jobDescription.toLowerCase().includes(query)
                    );
                  }
                  if (createdByFilter !== 'all') {
                    filteredJobs = filteredJobs.filter((job: Job) => 
                      job.job_creation_type === createdByFilter
                    );
                  }
                  return filteredJobs.length;
                })()} jobs
              </Typography>
            </Box>
          )}
        </StyledCard>

        {/* View Flag Reason Dialog */}
        <Dialog
          open={viewFlagDialog.open}
          onClose={handleCloseViewFlagDialog}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              border: '1px solid rgba(226, 232, 240, 0.8)',
              m: { xs: 2, sm: 4 },
              maxHeight: { xs: '90vh', sm: 'auto' }
            }
          }}
        >
          <DialogTitle sx={{
            background: `linear-gradient(135deg, ${theme.palette.error.main}, ${theme.palette.error.dark})`,
            color: 'white',
            fontWeight: 700,
            pb: { xs: 2, sm: 3 },
            pt: { xs: 2, sm: 3 },
            px: { xs: 2, sm: 3 },
            fontFamily: "Rotunda Regular, sans-serif",
            fontSize: { xs: '1.1rem', sm: '1.25rem' }
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Flag size={20} />
              Flagged Job Details
            </Box>
          </DialogTitle>
          <DialogContent sx={{ pt: { xs: 3, sm: 5 }, pb: { xs: 2, sm: 3 }, px: { xs: 2, sm: 3 } }}>
            <Typography 
              variant="h6" 
              sx={{ 
                mb: { xs: 1.5, sm: 2 }, 
                mt: { xs: 1, sm: 3 },
                fontWeight: 600,
                color: theme.palette.text.primary,
                fontFamily: "Rotunda Regular, sans-serif",
                fontSize: { xs: '1rem', sm: '1.25rem' }
              }}
            >
              Job: <strong style={{ color: theme.palette.primary.main }}>{viewFlagDialog.jobTitle}</strong>
            </Typography>
            <Typography 
              variant="body1" 
              color="text.secondary" 
              sx={{ 
                mb: { xs: 2, sm: 3 },
                fontSize: { xs: '0.875rem', sm: '0.95rem' },
                lineHeight: 1.6
              }}
            >
              This job has been flagged by a job collector.
            </Typography>
            
            <Box sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: 2,
              backgroundColor: theme.palette.error.light + '15',
              border: `2px solid ${theme.palette.error.light}`,
              mb: { xs: 2, sm: 3 }
            }}>
              <Typography 
                variant="subtitle2" 
                sx={{ 
                  mb: { xs: 1, sm: 1.5 },
                  fontWeight: 700,
                  color: theme.palette.error.dark,
                  fontSize: { xs: '0.85rem', sm: '0.95rem' },
                  textTransform: 'uppercase',
                  letterSpacing: 0.5
                }}
              >
                Flag Reason:
              </Typography>
              <Typography 
                variant="body1" 
                sx={{ 
                  color: theme.palette.text.primary,
                  fontSize: { xs: '0.9rem', sm: '1rem' },
                  fontWeight: 500,
                  lineHeight: 1.6
                }}
              >
                {viewFlagDialog.reason}
              </Typography>
            </Box>

            <Typography 
              variant="body2" 
              color="text.secondary" 
              sx={{ 
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                fontStyle: 'italic'
              }}
            >
              You can unflag this job if the issue has been resolved or if it was flagged by mistake.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ 
            p: { xs: 2, sm: 3 }, 
            pt: { xs: 1, sm: 1 }, 
            gap: { xs: 1, sm: 2 },
            flexDirection: { xs: 'column', sm: 'row' }
          }}>
            <Button 
              onClick={handleCloseViewFlagDialog} 
              variant="outlined"
              sx={{
                borderColor: theme.palette.grey[400],
                color: theme.palette.text.secondary,
                px: { xs: 2, sm: 3 },
                py: { xs: 0.75, sm: 1 },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                fontWeight: 600,
                borderRadius: 2,
                textTransform: 'none',
                width: { xs: '100%', sm: 'auto' },
                '&:hover': {
                  borderColor: theme.palette.grey[600],
                  backgroundColor: theme.palette.grey[50]
                }
              }}
            >
              Close
            </Button>
            <Button
              onClick={handleUnflagFromDialog}
              variant="contained"
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.success.main}, ${theme.palette.success.dark})`,
                px: { xs: 2, sm: 3 },
                py: { xs: 0.75, sm: 1 },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                fontWeight: 600,
                borderRadius: 2,
                textTransform: 'none',
                width: { xs: '100%', sm: 'auto' },
                '&:hover': {
                  background: `linear-gradient(135deg, ${theme.palette.success.dark}, ${theme.palette.success.main})`,
                  transform: 'translateY(-1px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
                }
              }}
            >
              Unflag Job
            </Button>
          </DialogActions>
        </Dialog>

        {/* Flag Job Dialog */}
        <Dialog
          open={flagDialog.open}
          onClose={handleCloseFlagDialog}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              border: '1px solid rgba(226, 232, 240, 0.8)',
              m: { xs: 2, sm: 4 },
              maxHeight: { xs: '90vh', sm: 'auto' }
            }
          }}
        >
          <DialogTitle sx={{
            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
            color: 'white',
            fontWeight: 700,
            pb: { xs: 2, sm: 3 },
            pt: { xs: 2, sm: 3 },
            px: { xs: 2, sm: 3 },
            fontFamily: "Rotunda Regular, sans-serif",
            fontSize: { xs: '1.1rem', sm: '1.25rem' }
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <AlertTriangle size={20} />
              Flag Job
            </Box>
          </DialogTitle>
          <DialogContent sx={{ pt: { xs: 3, sm: 5 }, pb: { xs: 2, sm: 3 }, px: { xs: 2, sm: 3 } }}>
            <Typography 
              variant="h6" 
              sx={{ 
                mb: { xs: 2, sm: 3 }, 
                mt: { xs: 1, sm: 3 },
                fontWeight: 600,
                color: theme.palette.text.primary,
                fontFamily: "Rotunda Regular, sans-serif",
                fontSize: { xs: '1rem', sm: '1.25rem' }
              }}
            >
              Flagging job: <strong style={{ color: theme.palette.primary.main }}>{flagDialog.jobTitle}</strong>
            </Typography>
            <Typography 
              variant="body1" 
              color="text.secondary" 
              sx={{ 
                mb: { xs: 3, sm: 4 },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                lineHeight: 1.6
              }}
            >
              Please provide a reason for flagging this job. This will help identify issues with the job posting.
            </Typography>
            
            <FormControl fullWidth sx={{ mb: { xs: 2, sm: 3 } }}>
              <InputLabel sx={{ 
                fontSize: { xs: '0.875rem', sm: '1rem' },
                fontWeight: 600,
                '&.Mui-focused': {
                  color: theme.palette.primary.main
                }
              }}>
                Reason for Flagging
              </InputLabel>
              <Select
                value={flagDialog.reason}
                onChange={(e) => setFlagDialog(prev => ({ ...prev, reason: e.target.value }))}
                label="Reason for Flagging"
                sx={{
                  borderRadius: 2,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme.palette.primary.main,
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme.palette.primary.main,
                    borderWidth: 2
                  }
                }}
              >
                <MenuItem value="Broken URL" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Broken URL</MenuItem>
                <MenuItem value="Expired Job" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Expired Job</MenuItem>
                <MenuItem value="Incorrect Information" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Incorrect Information</MenuItem>
                <MenuItem value="Duplicate Posting" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Duplicate Posting</MenuItem>
                <MenuItem value="Spam/Fake Job" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Spam/Fake Job</MenuItem>
                <MenuItem value="Other" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Other</MenuItem>
              </Select>
            </FormControl>

            {flagDialog.reason === 'Other' && (
              <TextField
                label="Custom Reason"
                multiline
                rows={3}
                fullWidth
                placeholder="Please specify the reason for flagging this job..."
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: theme.palette.primary.main,
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: theme.palette.primary.main,
                      borderWidth: 2
                    }
                  },
                  '& .MuiInputLabel-root': {
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    fontWeight: 600,
                    '&.Mui-focused': {
                      color: theme.palette.primary.main
                    }
                  }
                }}
                onChange={(e) => setFlagDialog(prev => ({ ...prev, reason: e.target.value }))}
              />
            )}
          </DialogContent>
          <DialogActions sx={{ 
            p: { xs: 2, sm: 3 }, 
            pt: { xs: 1, sm: 1 }, 
            gap: { xs: 1, sm: 2 },
            flexDirection: { xs: 'column', sm: 'row' }
          }}>
            <Button 
              onClick={handleCloseFlagDialog} 
              variant="outlined"
              sx={{
                borderColor: theme.palette.grey[400],
                color: theme.palette.text.secondary,
                px: { xs: 2, sm: 3 },
                py: { xs: 0.75, sm: 1 },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                fontWeight: 600,
                borderRadius: 2,
                textTransform: 'none',
                width: { xs: '100%', sm: 'auto' },
                '&:hover': {
                  borderColor: theme.palette.grey[600],
                  backgroundColor: theme.palette.grey[50]
                }
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleFlagJob}
              variant="contained"
              disabled={!flagDialog.reason.trim()}
              startIcon={<Flag size={20} />}
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                px: { xs: 2, sm: 3 },
                py: { xs: 0.75, sm: 1 },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                fontWeight: 600,
                borderRadius: 2,
                textTransform: 'none',
                width: { xs: '100%', sm: 'auto' },
                '&:hover': {
                  background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                  transform: 'translateY(-1px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
                },
                '&:disabled': {
                  background: theme.palette.grey[300],
                  color: theme.palette.grey[500]
                }
              }}
            >
              Flag Job
            </Button>
          </DialogActions>
        </Dialog>

    </Box>
  );
};

export default JobCollectorDashboard;
