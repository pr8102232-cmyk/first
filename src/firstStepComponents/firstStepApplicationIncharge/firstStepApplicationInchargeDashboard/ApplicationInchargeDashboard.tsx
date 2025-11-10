import React, { useState, useEffect } from 'react';
import { uploadResumeComplete } from '../../../firstStepServices/firstStepResumeService';
import {
  Box,
  Typography,
  Card,
  Avatar,
  Chip,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  TextField,
  Alert,
  CircularProgress,
  Snackbar,
  IconButton,
  Modal,
  Backdrop,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { styled, keyframes } from '@mui/material/styles';
import { 
  Activity,
  Award,
  FileText,
  Link,
  MessageSquare,
  User,
  Upload,
  RefreshCw,
  X,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { connect } from 'react-redux';
import { useSelector, useDispatch } from 'react-redux';
import { fetchApplicationInchargeUsers, addJobIdsForUser } from '../../../firstStepStore/firstStepReducer';
import type { AppDispatch } from '../../../firstStepStore/firstStepStore';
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

// Debug: Check if connect is available
console.log('🔧 AdminDashboard: connect function available:', typeof connect);
console.log('🔧 AdminDashboard: useSelector available:', typeof useSelector);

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

const AdminDashboard: React.FC = () => {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const userName = backendUser?.name || backendUser?.given_name || 'Admin User';
  
  // Helper function to get subscription chip styling
  const getSubscriptionChipStyle = (subscription: string) => {
    const lowerSub = (subscription || '').toLowerCase();
    
    if (lowerSub.includes('premium')) {
      return {
        backgroundColor: '#10b981', // Green
        color: 'white',
        fontWeight: 600
      };
    } else if (lowerSub.includes('essentials')) {
      return {
        backgroundColor: '#3b82f6', // Blue
        color: 'white',
        fontWeight: 500
      };
    } else if (lowerSub.includes('normal')) {
      return {
        backgroundColor: '#f59e0b', // Orange/Amber
        color: 'white',
        fontWeight: 500
      };
    } else {
      if (lowerSub.includes('li')) {
      return {
        backgroundColor: '#6b7280', // Gray
          color: 'white',
          fontWeight: 500
        };
      }
    }
  };
  
  // Get users data from Redux store
  const users = useSelector((state: any) => state.userInformation?.applicationIncharge?.users || []);
  const isLoadingUsers = useSelector((state: any) => state.userInformation?.applicationIncharge?.usersLoading || false);
  const usersError = useSelector((state: any) => state.userInformation?.applicationIncharge?.usersError || null);
  
  // Candidate selection state
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | ''>('');
  
  // Helper function to get a valid date (skips Sunday if today is Sunday)
  const getValidInitialDate = () => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    
    // If today is Sunday, return Monday
    if (dayOfWeek === 0) {
      return new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000); // Monday
    }
    
    return today;
  };

  // Add Response form state
  const [isAddResponseModalOpen, setIsAddResponseModalOpen] = useState(false);
  const [newResponse, setNewResponse] = useState({
    responseType: '',
    date: getValidInitialDate(),
    file: null as File | null
  });
  const [uploadProgress, setUploadProgress] = useState(0);

  // Add Resume form state
  const [isAddResumeModalOpen, setIsAddResumeModalOpen] = useState(false);
  const [newResume, setNewResume] = useState({
    candidateId: '',
    date: getValidInitialDate(),
    files: [] as File[]
  });
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    completed: number;
    total: number;
    currentFile?: string;
  }>({ completed: 0, total: 0 });

  // Add Job IDs form state
  const [isAddJobIdsModalOpen, setIsAddJobIdsModalOpen] = useState(false);
  const [newJobIds, setNewJobIds] = useState({
    candidateId: '',
    date: getValidInitialDate(),
    jobIds: ''
  });

  // Notification state
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });

  // Banner state
  const [userBanners, setUserBanners] = useState<Banner[]>([]);
  const [bannersLoading, setBannersLoading] = useState(false);
  const [dismissedBanners, setDismissedBanners] = useState<Set<string>>(new Set());

  // Fetch users from Redux on component mount (only users with role 'user')
  // Wait for backendUser to be loaded so we can get the Application Incharge user ID
  useEffect(() => {
    if (backendUser?.id || backendUser?.user_id) {
      console.log('🔄 AdminDashboard: Dispatching fetchApplicationInchargeUsers thunk (filtering for regular users only)');
      console.log('🔄 AdminDashboard: Current user ID:', backendUser?.user_id || backendUser?.id);
      dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }));
    } else {
      console.log('⏳ AdminDashboard: Waiting for user to load before fetching candidates...');
    }
  }, [dispatch, backendUser?.id, backendUser?.user_id]);

  // Fetch user banners
  useEffect(() => {
    const fetchBanners = async () => {
      const userId = backendUser?.user_id || 
                     backendUser?.id || 
                     backendUser?.sub;
      
      if (userId) {
        try {
          console.log('🔍 ApplicationInchargeDashboard: Fetching banners for user ID:', userId);
          setBannersLoading(true);
          const banners = await FirstStepBannerService.getUserBanners(userId);
          console.log('✅ ApplicationInchargeDashboard: Banners fetched:', banners);
          setUserBanners(banners || []);
        } catch (error) {
          console.error('❌ ApplicationInchargeDashboard: Error fetching user banners:', error);
        } finally {
          setBannersLoading(false);
        }
      } else {
        console.log('⚠️ ApplicationInchargeDashboard: Cannot fetch banners - missing user ID');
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

  // Debug logging for admin dashboard
  console.log('🎯 Admin Dashboard Rendered:', {
    userName,
    backendUser: backendUser ? {
      name: backendUser.name,
      email: backendUser.email,
      user_metadata: backendUser.user_metadata,
      auth0_data: backendUser.auth0_data,
      role: backendUser.user_metadata?.role || backendUser.auth0_data?.user_metadata?.role
    } : null,
    usersCount: users.length,
    timestamp: new Date().toISOString()
  });

  // Get selected candidate
  const selectedCandidate = users.find((user: any) => user.id === selectedCandidateId);

  const handleCandidateChange = (candidateId: string | '') => {
    setSelectedCandidateId(candidateId);
    console.log('Candidate selected:', candidateId);
  };

  // Notification handlers
  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };
  
  const handleAddResume = () => {
    // Only open modal if a candidate is selected
    if (!selectedCandidateId) {
      return;
    }
    
    setIsAddResumeModalOpen(true);
    // Reset form
    setNewResume({
      candidateId: selectedCandidateId.toString(),
      date: getValidInitialDate(), // Valid date (Monday if today is Sunday)
      files: []
    });
  };

  const handleCloseAddResumeModal = () => {
    setIsAddResumeModalOpen(false);
    setNewResume({
      candidateId: '',
      date: getValidInitialDate(),
      files: []
    });
    setIsUploading(false);
    setUploadStatus({ completed: 0, total: 0 });
  };

  const handleResumeCandidateChange = (candidateId: string) => {
    setNewResume(prev => ({
      ...prev,
      candidateId
    }));
  };

  const handleResumeDateChange = (date: any) => {
    if (date) {
      setNewResume(prev => ({
        ...prev,
        date: date instanceof Date ? date : new Date(date)
      }));
    }
  };

  const handleMultipleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      // Validate file types
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      const invalidFiles = files.filter(file => !allowedTypes.includes(file.type));
      
      if (invalidFiles.length > 0) {
        setNotification({
          open: true,
          message: 'Please upload only PDF, DOC, or DOCX files',
          severity: 'error'
        });
        return;
      }

      // Limit to 25 files
      if (files.length > 25) {
        setNotification({
          open: true,
          message: 'Maximum 25 files allowed',
          severity: 'error'
        });
        return;
      }

      setNewResume(prev => ({
        ...prev,
        files: files
      }));
    }
  };

  const handleAddResumeSubmit = () => {
    // Validate form
    if (!newResume.candidateId || !newResume.date || newResume.files.length === 0) {
      setNotification({
        open: true,
        message: 'Please fill in all fields and upload at least one file',
        severity: 'error'
      });
      return;
    }

    if (newResume.files.length < 20) {
      setNotification({
        open: true,
        message: 'Please upload at least 20 resumes',
        severity: 'error'
      });
      return;
    }

    // Start actual upload process
    setIsUploading(true);
    setUploadStatus({ completed: 0, total: newResume.files.length });
    handleActualUpload();
  };

  // Handle actual file upload to backend
  const handleActualUpload = async () => {
    try {
      console.log('Starting actual upload process...');
      
      // Get the current user ID (Application Incharge)
      const currentUserId = 'auth0|68bb21fe7636702154e68483'; // This should come from auth context
      
      let completedCount = 0;
      const results = [];
      
      // Upload files one by one to show progress
      for (const file of newResume.files) {
        console.log(`Uploading file: ${file.name}`);
        setUploadStatus(prev => ({ ...prev, currentFile: file.name }));
        
        const result = await uploadResumeComplete(file, newResume.candidateId, currentUserId, newResume.date);
        
        completedCount++;
        setUploadStatus(prev => ({ ...prev, completed: completedCount }));
        
        if (result.success) {
          console.log(`✅ File uploaded successfully: ${file.name}`);
          results.push({ success: true, fileName: file.name });
        } else {
          console.error(`❌ File upload failed: ${file.name}`, result.error);
          results.push({ success: false, fileName: file.name, error: result.error });
        }
      }
      
      // Check results
      const successfulUploads = results.filter(r => r.success);
      const failedUploads = results.filter(r => !r.success);
      
      console.log(`Upload complete: ${successfulUploads.length} successful, ${failedUploads.length} failed`);
      
      // Show completion notification
      if (failedUploads.length === 0) {
        setNotification({
          open: true,
          message: `Successfully uploaded ${successfulUploads.length} resumes!`,
          severity: 'success'
        });
      } else if (successfulUploads.length > 0) {
        setNotification({
          open: true,
          message: `Uploaded ${successfulUploads.length} resumes successfully, ${failedUploads.length} failed.`,
          severity: 'warning'
        });
      } else {
        setNotification({
          open: true,
          message: `All ${failedUploads.length} uploads failed. Please try again.`,
          severity: 'error'
        });
      }
      
      // Reset upload state
      setIsUploading(false);
      setUploadStatus({ completed: 0, total: 0 });
      
      // Close modal and reset form
      handleCloseAddResumeModal();
      
    } catch (error) {
      console.error('Error during upload process:', error);
      setIsUploading(false);
      setUploadStatus({ completed: 0, total: 0 });
      setNotification({
        open: true,
        message: 'Upload process failed. Please try again.',
        severity: 'error'
      });
    }
  };
  
  const handleAddURLs = () => {
    // Only open modal if a candidate is selected
    if (!selectedCandidateId) {
      return;
    }
    
    setIsAddJobIdsModalOpen(true);
    // Reset form
    setNewJobIds({
      candidateId: selectedCandidateId.toString(),
      date: getValidInitialDate(), // Valid date (Monday if today is Sunday)
      jobIds: ''
    });
  };
  
  const handleAddResponses = () => {
    // Only open modal if a candidate is selected
    if (!selectedCandidateId) {
      return;
    }
    
    setIsAddResponseModalOpen(true);
    // Reset form
    setNewResponse({
      responseType: '',
      date: getValidInitialDate(), // Valid date (Monday if today is Sunday)
      file: null
    });
    setUploadProgress(0);
  };

  const handleCloseAddResponseModal = () => {
    setIsAddResponseModalOpen(false);
    setNewResponse({
      responseType: '',
      date: getValidInitialDate(),
      file: null
    });
    setUploadProgress(0);
  };

  const handleResponseTypeChange = (responseType: string) => {
    setNewResponse(prev => ({
      ...prev,
      responseType
    }));
  };

  // Smart date selection logic that considers day of week and skips Sundays
  const getDateConstraints = () => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    
    let minDate, maxDate;
    
    if (dayOfWeek === 1) { // Monday
      // Previous 2 days (Friday, Saturday), next day (Tuesday)
      minDate = new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000); // Friday
      maxDate = new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000); // Tuesday
    } else if (dayOfWeek === 6) { // Saturday
      // Previous 2 days (Thursday, Friday), next day (Monday - skip Sunday)
      minDate = new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000); // Thursday
      maxDate = new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000); // Monday
    } else if (dayOfWeek === 0) { // Sunday
      // Previous 2 days (Friday, Saturday), next day (Monday)
      minDate = new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000); // Friday
      maxDate = new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000); // Monday
    } else {
      // Tuesday-Friday: Previous 2 days (skip Sunday), next day (but skip Sunday if it's the next day)
      let daysBack = 2;
      minDate = new Date(today.getTime() - daysBack * 24 * 60 * 60 * 1000);
      
      // If the previous day is Sunday, go back one more day
      if (minDate.getDay() === 0) {
        daysBack = 3;
        minDate = new Date(today.getTime() - daysBack * 24 * 60 * 60 * 1000);
      }
      
      const nextDay = new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000);
      
      // If next day is Sunday, skip to Monday
      if (nextDay.getDay() === 0) {
        maxDate = new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000); // Monday
      } else {
        maxDate = nextDay;
      }
    }
    
    return { minDate, maxDate };
  };

  const handleResponseDateChange = (date: any) => {
    setNewResponse(prev => ({
      ...prev,
      date: date || getValidInitialDate()
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/png', 'image/jpeg', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        setNotification({
          open: true,
          message: 'Please upload a PDF, DOC, DOCX, or image file',
          severity: 'error'
        });
        return;
      }
      
      setNewResponse(prev => ({
        ...prev,
        file
      }));
    }
  };

  const handleAddResponseSubmit = () => {
    // Validate form
    if (!newResponse.responseType || !newResponse.file) {
      setNotification({
        open: true,
        message: 'Please fill in all fields and upload a file',
        severity: 'error'
      });
      return;
    }

    // Simulate file upload progress
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          // Here you would typically send the data to your backend
          console.log('Adding new response:', newResponse);
          handleCloseAddResponseModal();
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleCloseAddJobIdsModal = () => {
    setIsAddJobIdsModalOpen(false);
    setNewJobIds({
      candidateId: '',
      date: getValidInitialDate(),
      jobIds: ''
    });
  };

  const handleJobIdsCandidateChange = (candidateId: string) => {
    setNewJobIds(prev => ({
      ...prev,
      candidateId
    }));
  };

  const handleJobIdsDateChange = (date: any) => {
    if (date) {
      setNewJobIds(prev => ({
        ...prev,
        date: date instanceof Date ? date : new Date(date)
      }));
    }
  };

  const handleJobIdsChange = (jobIds: string) => {
    setNewJobIds(prev => ({
      ...prev,
      jobIds
    }));
  };

  const handleAddJobIdsSubmit = async () => {
    // Validate form
    if (!newJobIds.candidateId || !newJobIds.date || !newJobIds.jobIds.trim()) {
      setNotification({
        open: true,
        message: 'Please fill in all fields and enter at least one Job ID',
        severity: 'error'
      });
      return;
    }

    // Parse and validate Job IDs
    const jobIdList = newJobIds.jobIds.split(',').map(id => id.trim()).filter(id => id.length > 0);
    
    if (jobIdList.length === 0) {
      setNotification({
        open: true,
        message: 'Please enter valid Job IDs separated by commas',
        severity: 'error'
      });
      return;
    }

    try {
      console.log('🔄 Adding Job IDs to backend via Redux:', {
        userId: newJobIds.candidateId,
        jobIds: jobIdList,
        date: newJobIds.date.toISOString().split('T')[0]
      });

      // Dispatch Redux thunk to add job applications for the user
      const result = await dispatch(addJobIdsForUser({
        userId: newJobIds.candidateId,
        jobIds: jobIdList,
        date: newJobIds.date.toISOString().split('T')[0]
      })).unwrap();

      console.log('✅ Job applications added successfully via Redux:', result);
      const response = result;
      
      // Show success message with validated job details
      const validatedJobs = response.validatedJobs || [];
      const addedCount = response.addedJobIds?.length || 0;
      const duplicateCount = response.totalDuplicates || 0;
      const jobDetails = validatedJobs.map((job: any) => `${job.jobId} (${job.jobTitle} at ${job.companyName})`).join(', ');
      
      let message = `Successfully applied to ${addedCount} job(s) for ${selectedCandidate?.name}`;
      if (duplicateCount > 0) {
        message += `. ${duplicateCount} job(s) were already assigned on this date and were skipped.`;
      }
      if (jobDetails) {
        message += ` Applied jobs: ${jobDetails}`;
      }
      
      setNotification({
        open: true,
        message: message,
        severity: 'success'
      });
      
      // Close modal and reset form
      handleCloseAddJobIdsModal();
      
      // Refresh users data to show updated job counts
      console.log('🔄 Refreshing users data after job assignment...');
      await dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }));
      
    } catch (error: any) {
      console.error('❌ Error adding Job IDs:', error);
      
      // Show detailed error message for different error types
      const errorMessage = error.message || 'Unknown error';
      if (errorMessage.includes('do not exist in the system')) {
        setNotification({
          open: true,
          message: `Invalid Job IDs: ${errorMessage}. Please verify the Job IDs and try again.`,
          severity: 'error'
        });
      } else if (errorMessage.includes('already assigned to this user on')) {
        setNotification({
          open: true,
          message: `Duplicate Assignment: ${errorMessage}`,
          severity: 'error'
        });
      } else {
        setNotification({
          open: true,
          message: `Failed to apply to jobs: ${errorMessage}`,
          severity: 'error'
        });
      }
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
    <Box sx={{ p: 3, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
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

      {/* Header */}
      <Box sx={{ mb: 4 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.text.primary, mb: 1 }}>
                Application Incharge Dashboard
              </Typography>
        <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
          Welcome back, {userName}! Here's what's happening with your platform.
        </Typography>
      </Box>

      {/* User Profile Card */}
      <StyledCard sx={{ p: 4, mb: 4, background: 'white' }}>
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
            src={backendUser?.picture || backendUser?.avatar}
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
              {backendUser?.email || 'Admin User'}
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <Chip 
                label="Application Incharge" 
                sx={{
                  background: theme.palette.secondary.main,
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.9rem'
                }}
              />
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
            </Box>
          </Box>
        </Box>
      </StyledCard>
{/*  
      Admin-specific sections showing "Not Applicable"
      <StyledCard sx={{ p: 4, mb: 4, background: 'white' }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: 3
          }}
        >
          User Features
        </Typography>
        
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 3
        }}>
         
          <Box sx={{
            p: 3,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            border: `1px solid ${theme.palette.grey[300]}`,
            textAlign: 'center'
          }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.text.secondary, mb: 2 }}>
              📊 Subscription
            </Typography>
            <Typography variant="body2" color="text.disabled" sx={{ mb: 2 }}>
              Not Applicable
            </Typography>
            <Typography variant="caption" color="text.disabled">
              Admin users don't have subscriptions
            </Typography>
          </Box>

     
          <Box sx={{
            p: 3,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            border: `1px solid ${theme.palette.grey[300]}`,
            textAlign: 'center'
          }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.text.secondary, mb: 2 }}>
              💳 Payment
            </Typography>
            <Typography variant="body2" color="text.disabled" sx={{ mb: 2 }}>
              Not Applicable
            </Typography>
            <Typography variant="caption" color="text.disabled">
              Admin users don't make payments
            </Typography>
          </Box>

        
          <Box sx={{
            p: 3,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            border: `1px solid ${theme.palette.grey[300]}`,
            textAlign: 'center'
          }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.text.secondary, mb: 2 }}>
              📋 Assigned Tasks
            </Typography>
            <Typography variant="body2" color="text.disabled" sx={{ mb: 2 }}>
              Not Applicable
            </Typography>
            <Typography variant="caption" color="text.disabled">
              Admin users manage tasks, not complete them
            </Typography>
          </Box>
        </Box>
      </StyledCard> */}


      {/* Candidate Management */}
      <StyledCard sx={{ p: 4, mb: 4, background: 'white' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography 
            variant="h4"
            sx={{ 
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 700,
            }}
          >
            Candidate Management
          </Typography>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={16} />}
            onClick={() => dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }))}
            disabled={isLoadingUsers}
            sx={{
              borderColor: theme.palette.primary.main,
              color: theme.palette.primary.main,
              '&:hover': {
                borderColor: theme.palette.primary.dark,
                backgroundColor: theme.palette.primary.light + '10'
              }
            }}
          >
            {isLoadingUsers ? 'Loading...' : 'Refresh Users'}
          </Button>
        </Box>

        {/* Error Display */}
        {usersError && (
          <Alert 
            severity="error" 
            sx={{ mb: 3 }}
            action={
              <Button 
                color="inherit" 
                size="small" 
                onClick={() => dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }))}
                disabled={isLoadingUsers}
              >
                Retry
              </Button>
            }
          >
            Failed to load users: {usersError}
          </Alert>
        )}
        
        <FormControl fullWidth sx={{ mb: 4 }}>
          <InputLabel>Select Candidate</InputLabel>
          <Select
            value={selectedCandidateId}
            label="Select Candidate"
            onChange={(e) => handleCandidateChange(e.target.value as string)}
            onOpen={() => {
              // Auto-refresh users when dropdown opens
              console.log('🔄 Dropdown opened - refreshing users...');
              dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }));
            }}
            disabled={isLoadingUsers}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              }
            }}
            renderValue={(value) => {
              if (!value) return '';
              const candidate = users.find((c: any) => c.id === value);
              return candidate ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar src={candidate.avatar} sx={{ width: 28, height: 28 }} />
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {candidate.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {candidate.role}
                    </Typography>
                  </Box>
                </Box>
              ) : '';
            }}
          >
            <MenuItem value="">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, opacity: 0.6 }}>
                <User size={20} />
                <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                  {isLoadingUsers ? 'Loading users...' : 'Choose a candidate...'}
                </Typography>
              </Box>
            </MenuItem>
            {isLoadingUsers ? (
              <MenuItem disabled>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                  <CircularProgress size={20} />
                  <Typography variant="body2">Loading users...</Typography>
                </Box>
              </MenuItem>
            ) : usersError ? (
              <MenuItem disabled>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                  <Typography variant="body2" color="error">
                    Error loading users: {usersError}
                  </Typography>
                  <Button 
                    size="small" 
                    startIcon={<RefreshCw size={16} />}
                    onClick={(e) => {
                      e.stopPropagation();
                      dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }));
                    }}
                  >
                    Retry
                  </Button>
                </Box>
              </MenuItem>
            ) : (
              users.map((candidate: any) => (
                <MenuItem key={candidate.id} value={candidate.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                    <Avatar src={candidate.avatar} sx={{ width: 32, height: 32 }} />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {candidate.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {candidate.email}
                      </Typography>
                    </Box>
                    <Chip 
                      label={candidate.subscription || 'No Subscription'} 
                      size="small" 
                      sx={getSubscriptionChipStyle(candidate.subscription)}
                    />
                  </Box>
                </MenuItem>
              ))
            )}
          </Select>
        </FormControl>

        {/* Selected Candidate Display */}
        {selectedCandidateId && selectedCandidate && (
          <Box sx={{ 
            mb: 4, 
            p: 3, 
            borderRadius: 2, 
            background: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)', 
            border: `1px solid ${theme.palette.info.light}`,
            display: 'flex',
            alignItems: 'center',
            gap: 3
          }}>
            <Avatar 
              src={selectedCandidate.avatar} 
              sx={{ 
                width: 60, 
                height: 60,
                border: `3px solid ${theme.palette.info.main}`
              }} 
            />
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.info.dark, mb: 0.5 }}>
                {selectedCandidate.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                {selectedCandidate.email}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Chip 
                  label={selectedCandidate.role || 'User'} 
                  size="small" 
                  sx={{ 
                    background: theme.palette.info.main, 
                    color: 'white',
                    fontWeight: 500
                  }}
                />
                <Chip 
                  label={selectedCandidate.subscription || 'No Subscription'} 
                  size="small" 
                  sx={getSubscriptionChipStyle(selectedCandidate.subscription)}
                />
              </Box>
            </Box>
          </Box>
        )}

        {/* Three Action Tiles */}
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 4 
        }}>
          {/* Add Resume Tile */}
          <StyledCard 
            sx={{ 
              p: 4, 
              textAlign: 'center', 
              cursor: 'pointer',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              border: `2px solid ${theme.palette.primary.light}`,
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-8px) scale(1.02)',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
                borderColor: theme.palette.primary.main,
              }
            }}
            onClick={handleAddResume}
          >
            <Box sx={{ position: 'relative', zIndex: 2 }}>
              <Box sx={{ 
                width: 80, 
                height: 80, 
                borderRadius: '50%', 
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)'
              }}>
                <FileText size={32} color="white" />
              </Box>
              <Typography 
                variant="h5" 
                sx={{ 
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 700, 
                  mb: 2,
                  color: theme.palette.primary.main
                }}
              >
                Add Resume
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>
                Upload and manage candidate resumes
              </Typography>
            </Box>
          </StyledCard>

          {/* Add URLs Tile */}
          <StyledCard 
            sx={{ 
              p: 4, 
              textAlign: 'center', 
              cursor: 'pointer',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              border: `2px solid ${theme.palette.secondary.light}`,
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-8px) scale(1.02)',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
                borderColor: theme.palette.secondary.main,
              }
            }}
            onClick={handleAddURLs}
          >
            <Box sx={{ position: 'relative', zIndex: 2 }}>
              <Box sx={{ 
                width: 80, 
                height: 80, 
                borderRadius: '50%', 
                background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)'
              }}>
                <Link size={32} color="white" />
              </Box>
              <Typography 
                variant="h5" 
                sx={{ 
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 700, 
                  mb: 2,
                  color: theme.palette.secondary.main
                }}
              >
                Add Job IDs
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>
                Apply candidate to job postings
              </Typography>
            </Box>
          </StyledCard>

          {/* Add Responses Tile */}
          <StyledCard 
            sx={{ 
              p: 4, 
              textAlign: 'center', 
              cursor: 'pointer',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              border: `2px solid #10b981`,
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-8px) scale(1.02)',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
                borderColor: '#059669',
              }
            }}
            onClick={handleAddResponses}
          >
            <Box sx={{ position: 'relative', zIndex: 2 }}>
              <Box sx={{ 
                width: 80, 
                height: 80, 
                borderRadius: '50%', 
                background: 'linear-gradient(135deg, #10b981, #059669)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)'
              }}>
                <MessageSquare size={32} color="white" />
              </Box>
              <Typography 
                variant="h5" 
                        sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 700, 
                  mb: 2,
                  color: '#10b981'
                }}
              >
                Add Responses
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>
                Track application responses and feedback
              </Typography>
            </Box>
          </StyledCard>
        </Box>
      </StyledCard>

      {/* Add Response Modal */}
      <Dialog 
        open={isAddResponseModalOpen} 
        onClose={handleCloseAddResponseModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }
        }}
      >
        <DialogTitle sx={{ 
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2
        }}>
          Add new response for {selectedCandidate?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Response Type</InputLabel>
              <Select
                value={newResponse.responseType}
                label="Response Type"
                onChange={(e) => handleResponseTypeChange(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="assessment">Assessment</MenuItem>
                <MenuItem value="phone screening">Phone Screening</MenuItem>
                <MenuItem value="interview">Interview</MenuItem>
              </Select>
            </FormControl>

            {/* Date Selection */}
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Upload Date"
                value={newResponse.date}
                onChange={handleResponseDateChange}
                minDate={getDateConstraints().minDate}
                maxDate={getDateConstraints().maxDate}
                shouldDisableDate={(date) => {
                  // Block Sundays (day 0)
                  const dayOfWeek = date instanceof Date ? date.getDay() : date.day();
                  return dayOfWeek === 0;
                }}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    sx: {
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2
                      }
                    }
                  }
                }}
              />
            </LocalizationProvider>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 600, color: theme.palette.text.primary }}>
                File Upload (PDF/DOC/Screenshot) *
              </Typography>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                id="file-upload"
              />
              <label htmlFor="file-upload">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<Upload size={18} />}
                  sx={{
                    borderColor: theme.palette.grey[400],
                    color: theme.palette.text.primary,
                    '&:hover': {
                      borderColor: theme.palette.primary.main,
                      backgroundColor: theme.palette.primary.light + '10'
                    },
                    borderRadius: 2,
                    px: 3,
                    py: 1,
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    transition: 'all 0.2s ease-in-out'
                  }}
                >
                  Choose File
                </Button>
              </label>
              {newResponse.file && (
                <Box sx={{ mt: 2, p: 2, backgroundColor: theme.palette.grey[50], borderRadius: 2 }}>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <FileText size={16} />
                    {newResponse.file.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {(newResponse.file.size / 1024 / 1024).toFixed(2)} MB
                  </Typography>
                </Box>
              )}
            </Box>

            {uploadProgress > 0 && uploadProgress < 100 && (
              <Box>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Uploading... {uploadProgress}%
                </Typography>
                <LinearProgress variant="determinate" value={uploadProgress} />
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button 
            onClick={handleCloseAddResponseModal}
            sx={{ 
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleAddResponseSubmit}
            variant="contained"
            disabled={uploadProgress > 0 && uploadProgress < 100}
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { 
                background: theme.palette.primary.dark,
                transform: 'translateY(-1px)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
              },
              px: 3,
              py: 1,
              fontWeight: 600,
              borderRadius: 2,
              transition: 'all 0.2s ease-in-out'
            }}
          >
            Add Response
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Resume Modal */}
      <Dialog 
        open={isAddResumeModalOpen} 
        onClose={handleCloseAddResumeModal}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }
        }}
      >
        <DialogTitle sx={{ 
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2
        }}>
            Resume Upload
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Candidate Selection */}
            <FormControl fullWidth>
              <InputLabel>Select Candidate</InputLabel>
              <Select
                value={newResume.candidateId}
                label="Select Candidate"
                onChange={(e) => handleResumeCandidateChange(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                {users.map((candidate: any) => (
                  <MenuItem key={candidate.id} value={candidate.id.toString()}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      <Avatar src={candidate.avatar} sx={{ width: 32, height: 32 }} />
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {candidate.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {candidate.email}
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Date Selection */}
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Upload Date"
                value={newResume.date}
                onChange={handleResumeDateChange}
                minDate={getDateConstraints().minDate}
                maxDate={getDateConstraints().maxDate}
                shouldDisableDate={(date) => {
                  // Block Sundays (day 0)
                  const dayOfWeek = date instanceof Date ? date.getDay() : date.day();
                  return dayOfWeek === 0;
                }}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    sx: {
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2
                      }
                    }
                  }
                }}
              />
            </LocalizationProvider>
            
            {/* Multiple File Upload */}
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 600, color: theme.palette.text.primary }}>
                Upload Resumes (20-25 files) *
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                Supported formats: PDF, DOC, DOCX. Minimum 20 files, maximum 25 files.
              </Typography>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                multiple
                onChange={handleMultipleFileUpload}
                style={{ display: 'none' }}
                id="resume-file-upload"
              />
              <label htmlFor="resume-file-upload">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<Upload size={18} />}
                  sx={{
                    borderColor: theme.palette.grey[400],
                    color: theme.palette.text.primary,
                    '&:hover': {
                      borderColor: theme.palette.primary.main,
                      backgroundColor: theme.palette.primary.light + '10'
                    },
                    borderRadius: 2,
                    px: 3,
                    py: 1,
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    transition: 'all 0.2s ease-in-out'
                  }}
                >
                  Choose Files ({newResume.files.length}/25)
                </Button>
              </label>
              
              {/* File List */}
              {newResume.files.length > 0 && (
                <Box sx={{ mt: 2, maxHeight: 200, overflowY: 'auto' }}>
                  <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                    Selected Files ({newResume.files.length}):
                  </Typography>
                  {newResume.files.map((file, index) => (
                    <Box key={index} sx={{ 
                      p: 1.5, 
                      mb: 1, 
                      backgroundColor: theme.palette.grey[50], 
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}>
                      <FileText size={16} color={theme.palette.primary.main} />
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {file.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>

            {/* Upload Progress */}
            {isUploading && (
              <Box>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  {uploadStatus.currentFile ? (
                    <>Uploading: {uploadStatus.currentFile}</>
                  ) : (
                    <>Preparing upload...</>
                  )}
                </Typography>
                <Typography variant="caption" sx={{ mb: 1, display: 'block' }}>
                  {uploadStatus.completed} of {uploadStatus.total} files uploaded
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={uploadStatus.total > 0 ? (uploadStatus.completed / uploadStatus.total) * 100 : 0} 
                />
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button 
            onClick={handleCloseAddResumeModal}
            sx={{ 
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleAddResumeSubmit}
            variant="contained"
            disabled={isUploading}
            startIcon={isUploading ? <CircularProgress size={16} color="inherit" /> : <Upload size={16} />}
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { 
                background: theme.palette.primary.dark,
                transform: 'translateY(-1px)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
              },
              '&:disabled': {
                background: theme.palette.grey[300],
                color: theme.palette.grey[500]
              },
              px: 3,
              py: 1,
              fontWeight: 600,
              borderRadius: 2,
              transition: 'all 0.2s ease-in-out'
            }}
          >
            {isUploading ? 'Uploading...' : 'Upload Resumes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Job IDs Modal */}
      <Dialog 
        open={isAddJobIdsModalOpen} 
        onClose={handleCloseAddJobIdsModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }
        }}
      >
        <DialogTitle sx={{ 
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2
        }}>
          Add Job IDs for {selectedCandidate?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Candidate Selection */}
            <FormControl fullWidth>
              <InputLabel>Select Candidate</InputLabel>
              <Select
                value={newJobIds.candidateId}
                label="Select Candidate"
                onChange={(e) => handleJobIdsCandidateChange(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                {users.map((candidate: any) => (
                  <MenuItem key={candidate.id} value={candidate.id.toString()}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      <Avatar src={candidate.avatar} sx={{ width: 32, height: 32 }} />
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {candidate.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {candidate.email}
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Date Selection */}
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Upload Date"
                value={newJobIds.date}
                onChange={handleJobIdsDateChange}
                minDate={getDateConstraints().minDate}
                maxDate={getDateConstraints().maxDate}
                shouldDisableDate={(date) => {
                  // Block Sundays (day 0)
                  const dayOfWeek = date instanceof Date ? date.getDay() : date.day();
                  return dayOfWeek === 0;
                }}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    sx: {
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2
                      }
                    }
                  }
                }}
              />
            </LocalizationProvider>
            
            {/* Job IDs Input */}
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Job IDs"
              placeholder="Enter job IDs separated by commas (e.g., JOB001, JOB002, JOB003)"
              value={newJobIds.jobIds}
              onChange={(e) => handleJobIdsChange(e.target.value)}
              helperText="Separate multiple job IDs with commas. Example: JOB001, JOB002, JOB003"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
                '& .MuiInputBase-input': {
                  fontSize: '0.95rem',
                  '&::placeholder': {
                    color: theme.palette.text.secondary,
                    opacity: 0.8,
                  },
                },
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button 
            onClick={handleCloseAddJobIdsModal}
            sx={{ 
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleAddJobIdsSubmit}
            variant="contained"
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { 
                background: theme.palette.primary.dark,
                transform: 'translateY(-1px)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
              },
              px: 3,
              py: 1,
              fontWeight: 600,
              borderRadius: 2,
              transition: 'all 0.2s ease-in-out'
            }}
          >
            Add Job IDs
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseNotification}
          severity={notification.severity}
          sx={{ width: '100%' }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminDashboard;