import React, { useState, useEffect } from 'react';
import { uploadResumeComplete } from '../../../firstStepServices/firstStepResumeService';
import { addUserResponse } from '../../../firstStepServices/firstStepResponseService';
import { uploadSubmissions } from '../../../firstStepServices/firstStepSubmissionService';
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
  Popover,
  Paper,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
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
import { fetchApplicationInchargeUsers, addJobIdsForUser, setApplicationInchargeSelectedDate } from '../../../firstStepStore/firstStepReducer';
import type { AppDispatch } from '../../../firstStepStore/firstStepStore';
import { FirstStepBannerService, Banner } from '../../../firstStepServices/firstStepBannerService';
import BannerComponent from '../../firstStepCommon/Banner';
import { FirstStepApplicationInchargeService } from '../../../firstStepServices/firstStepApplicationInchargeService';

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
    } else if (lowerSub.includes('elite')) {
      return {
        backgroundColor: '#8b5cf6', // Purple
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
      // Default styling for Free or unknown plans
      return {
        backgroundColor: '#6b7280', // Gray
        color: 'white',
        fontWeight: 500
      };
    }
  };
  
  // Get users data from Redux store
  const users = useSelector((state: any) => state.userInformation?.applicationIncharge?.users || []);
  const isLoadingUsers = useSelector((state: any) => state.userInformation?.applicationIncharge?.usersLoading || false);
  const usersError = useSelector((state: any) => state.userInformation?.applicationIncharge?.usersError || null);
  
  // Get selected date from Redux (used across all Application Incharge pages)
  const selectedDateISO = useSelector((state: any) => state.userInformation?.applicationIncharge?.selectedDate);
  const selectedDate = selectedDateISO ? new Date(selectedDateISO) : new Date();
  
  // Candidate selection state
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | ''>('');
  
  // Calendar popover state
  const [calendarAnchorEl, setCalendarAnchorEl] = useState<HTMLButtonElement | null>(null);
  const calendarOpen = Boolean(calendarAnchorEl);
  
  // Helper function to get a valid date (uses selectedDate from Redux, skips Sunday if selected date is Sunday)
  const getValidInitialDate = () => {
    const dateToUse = selectedDate;
    const dayOfWeek = dateToUse.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    
    // If selected date is Sunday, return Monday
    if (dayOfWeek === 0) {
      return new Date(dateToUse.getTime() + 1 * 24 * 60 * 60 * 1000); // Monday
    }
    
    return dateToUse;
  };
  
  // Handle calendar popover
  const handleOpenCalendar = (event: React.MouseEvent<HTMLButtonElement>) => {
    setCalendarAnchorEl(event.currentTarget);
  };
  
  const handleCloseCalendar = () => {
    setCalendarAnchorEl(null);
  };
  
  // Handle date selection from calendar
  const handleCalendarDateChange = (value: any) => {
    if (value instanceof Date) {
      dispatch(setApplicationInchargeSelectedDate(value.toISOString()));
      handleCloseCalendar();
    } else if (value && typeof value === 'object' && 'toDate' in value) {
      const dateValue = (value as any).toDate();
      dispatch(setApplicationInchargeSelectedDate(dateValue.toISOString()));
      handleCloseCalendar();
    }
  };
  
  
  // Add Response form state
  const [isAddResponseModalOpen, setIsAddResponseModalOpen] = useState(false);
  const [newResponse, setNewResponse] = useState({
    responseType: '',
    companyName: '',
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

  // Add Submissions form state
  const [isAddSubmissionsModalOpen, setIsAddSubmissionsModalOpen] = useState(false);
  const [newSubmission, setNewSubmission] = useState({
    candidateId: '',
    notes: '',
    files: [] as File[]
  });
  const [isUploadingSubmissions, setIsUploadingSubmissions] = useState(false);
  const [submissionUploadProgress, setSubmissionUploadProgress] = useState({
    completed: 0,
    total: 0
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

  // Jobs Applied Today state
  interface UserJobCount {
    userId: string;
    userName: string;
    userEmail: string;
    userAvatar: string;
    jobsAppliedToday: number;
    rejectedJobsCount?: number;
    pendingJobsCount?: number;
    target: number;
    subscriptionType?: string;
  }
  const [jobsAppliedTodayData, setJobsAppliedTodayData] = useState<UserJobCount[]>([]);
  const [jobsAppliedTodayLoading, setJobsAppliedTodayLoading] = useState(false);

  // Fetch users from Redux on component mount (only users with role 'user')
  // Wait for backendUser to be loaded so we can get the Application Incharge user ID
  useEffect(() => {
    if (backendUser?.id || backendUser?.user_id) {

      dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }));
    } else {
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
          setBannersLoading(true);
          const banners = await FirstStepBannerService.getUserBanners(userId);
          setUserBanners(banners || []);
        } catch (error) {
        } finally {
          setBannersLoading(false);
        }
      } else {
      }
    };
    
    fetchBanners();
  }, [backendUser?.user_id, backendUser?.id, backendUser?.sub]);

  // Format selected date for API (YYYY-MM-DD)
  const formatDateForAPI = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Fetch jobs applied today for AIC's users (uses selected date from calendar)
  useEffect(() => {
    const fetchJobsAppliedToday = async () => {
      const aicUserId = backendUser?.user_id || 
                        backendUser?.id || 
                        backendUser?.sub;
      
      if (aicUserId) {
        try {
          setJobsAppliedTodayLoading(true);
          // Use selected date from Redux calendar
          const dateString = formatDateForAPI(selectedDate);
          const result = await FirstStepApplicationInchargeService.getJobsAppliedTodayForAIC(aicUserId, dateString);
          setJobsAppliedTodayData(result?.users || []);
        } catch (error) {
          setJobsAppliedTodayData([]);
        } finally {
          setJobsAppliedTodayLoading(false);
        }
      } else {
      }
    };
    
    fetchJobsAppliedToday();
  }, [backendUser?.user_id, backendUser?.id, backendUser?.sub, selectedDateISO]);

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

  // Get selected candidate
  const selectedCandidate = users.find((user: any) => user.id === selectedCandidateId);

  const handleCandidateChange = (candidateId: string | '') => {
    setSelectedCandidateId(candidateId);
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

    if (newResume.files.length < 1) {
      setNotification({
        open: true,
        message: 'Please upload at least 1 resumes',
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
      
      // Get the current user ID (Application Incharge)
      const currentUserId = 'auth0|68bb21fe7636702154e68483'; // This should come from auth context
      
      let completedCount = 0;
      const results = [];
      
      // Upload files one by one to show progress
      for (const file of newResume.files) {
        setUploadStatus(prev => ({ ...prev, currentFile: file.name }));
        
        const result = await uploadResumeComplete(file, newResume.candidateId, currentUserId, newResume.date);
        
        completedCount++;
        setUploadStatus(prev => ({ ...prev, completed: completedCount }));
        
        if (result.success) {
          results.push({ success: true, fileName: file.name });
        } else {
          results.push({ success: false, fileName: file.name, error: result.error });
        }
      }
      
      // Check results
      const successfulUploads = results.filter(r => r.success);
      const failedUploads = results.filter(r => !r.success);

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
      companyName: '',
      date: getValidInitialDate(), // Valid date (Monday if today is Sunday)
      file: null
    });
    setUploadProgress(0);
  };

  const handleAddSubmissions = () => {
    // Only open modal if a candidate is selected
    if (!selectedCandidateId) {
      setNotification({
        open: true,
        message: 'Please select a candidate first',
        severity: 'warning'
      });
      return;
    }
    
    setIsAddSubmissionsModalOpen(true);
    // Reset form
    setNewSubmission({
      candidateId: selectedCandidateId.toString(),
      notes: '',
      files: []
    });
  };

  const handleCloseAddSubmissionsModal = () => {
    setIsAddSubmissionsModalOpen(false);
    setNewSubmission({
      candidateId: '',
      notes: '',
      files: []
    });
    setIsUploadingSubmissions(false);
    setSubmissionUploadProgress({ completed: 0, total: 0 });
  };

  const handleSubmissionCandidateChange = (candidateId: string) => {
    setNewSubmission(prev => ({
      ...prev,
      candidateId
    }));
  };

  const handleSubmissionNotesChange = (notes: string) => {
    setNewSubmission(prev => ({
      ...prev,
      notes
    }));
  };

  const handleSubmissionFilesUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      // Validate file types (PNG/JPG only)
      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
      const invalidFiles = files.filter(file => !allowedTypes.includes(file.type));
      
      if (invalidFiles.length > 0) {
        setNotification({
          open: true,
          message: 'Please upload only PNG, JPG, or JPEG files',
          severity: 'error'
        });
        return;
      }

      // Validate file sizes (10MB per file)
      const maxSize = 10 * 1024 * 1024; // 10MB
      const oversizedFiles = files.filter(file => file.size > maxSize);
      
      if (oversizedFiles.length > 0) {
        setNotification({
          open: true,
          message: 'File size must be less than 10MB per file',
          severity: 'error'
        });
        return;
      }

      // Check total file count after adding new files (1-25 files required)
      const totalFiles = newSubmission.files.length + files.length;
      
      // Check if total files exceed maximum
      if (totalFiles > 25) {
        setNotification({
          open: true,
          message: 'Maximum 25 files allowed. Please select fewer files.',
          severity: 'error'
        });
        // Reset the input
        event.target.value = '';
        return;
      }

      setNewSubmission(prev => ({
        ...prev,
        files: [...prev.files, ...files]
      }));
    }
  };

  const handleRemoveSubmissionFile = (index: number) => {
    setNewSubmission(prev => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index)
    }));
  };

  const handleAddSubmissionsSubmit = async () => {
    // Validate form
    if (!newSubmission.candidateId) {
      setNotification({
        open: true,
        message: 'Please select a user',
        severity: 'error'
      });
      return;
    }

    // Validate file count (1-25 files required)
    if (newSubmission.files.length < 1) {
      setNotification({
        open: true,
        message: 'Please upload at least 1 screenshot (minimum 1, maximum 25)',
        severity: 'error'
      });
      return;
    }

    if (newSubmission.files.length > 25) {
      setNotification({
        open: true,
        message: 'Maximum 25 files allowed. Please remove some files.',
        severity: 'error'
      });
      return;
    }

    // Get the current user ID (Application Incharge)
    const currentUserId = backendUser?.user_id || backendUser?.id || 'auth0|68bb21fe7636702154e68483';
    
    try {
      setIsUploadingSubmissions(true);
      setSubmissionUploadProgress({ completed: 0, total: newSubmission.files.length });
      
      // Upload submissions to backend
      const result = await uploadSubmissions(
        newSubmission.files,
        newSubmission.candidateId,
        currentUserId,
        newSubmission.notes || undefined
      );

      if (result.success) {
        setSubmissionUploadProgress({ completed: result.uploaded || 0, total: result.total || 0 });
        setNotification({
          open: true,
          message: result.errors && result.errors.length > 0
            ? `Uploaded ${result.uploaded} of ${result.total} submission(s). Some files failed.`
            : `Successfully uploaded ${result.uploaded} submission(s)!`,
          severity: result.errors && result.errors.length > 0 ? 'warning' : 'success'
        });
        
        // Close modal after a short delay
        setTimeout(() => {
          handleCloseAddSubmissionsModal();
        }, 1000);
      } else {
        setNotification({
          open: true,
          message: result.error || 'Failed to upload submissions',
          severity: 'error'
        });
        setIsUploadingSubmissions(false);
      }
    } catch (error) {
      setNotification({
        open: true,
        message: 'Upload process failed. Please try again.',
        severity: 'error'
      });
      setIsUploadingSubmissions(false);
    }
  };

  const handleCloseAddResponseModal = () => {
    setIsAddResponseModalOpen(false);
    setNewResponse({
      responseType: '',
      companyName: '',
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

  const handleCompanyNameChange = (companyName: string) => {
    setNewResponse(prev => ({
      ...prev,
      companyName
    }));
  };

  // Smart date selection logic that considers day of week and skips Sundays
  const getDateConstraints = () => {
    const today = selectedDate; // Use selected date from Redux instead of browser date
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

  const handleAddResponseSubmit = async () => {
    // Validate form
    if (!newResponse.responseType || !newResponse.companyName || !newResponse.file) {
      setNotification({
        open: true,
        message: 'Please fill in all fields and upload a file',
        severity: 'error'
      });
      return;
    }

    // Get the current user ID (Application Incharge)
    const currentUserId = backendUser?.user_id || backendUser?.id || 'auth0|68bb21fe7636702154e68483';
    
    if (!selectedCandidateId) {
      setNotification({
        open: true,
        message: 'Please select a candidate',
        severity: 'error'
      });
      return;
    }

    try {
      // Start upload progress with initial value to show loading state
      setUploadProgress(1);
      
      // Upload response to backend
      const result = await addUserResponse(
        newResponse.file,
        selectedCandidateId.toString(),
        newResponse.companyName,
        newResponse.responseType as 'assessment' | 'phone screening' | 'interview',
        newResponse.date,
        currentUserId
      );

      if (result.success) {
        setUploadProgress(100);
        setNotification({
          open: true,
          message: 'Response added successfully!',
          severity: 'success'
        });
        
        // Close modal and refresh data after a short delay
        setTimeout(() => {
          handleCloseAddResponseModal();
          // Refresh users data to update response counts on dashboard
          if (backendUser?.user_id) {
            dispatch(fetchApplicationInchargeUsers(backendUser.user_id));
          }
        }, 500);
      } else {
        setNotification({
          open: true,
          message: result.error || 'Failed to add response',
          severity: 'error'
        });
        setUploadProgress(0);
      }
    } catch (error: any) {
      setNotification({
        open: true,
        message: error.message || 'Failed to add response. Please try again.',
        severity: 'error'
      });
      setUploadProgress(0);
    }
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

      // Dispatch Redux thunk to add job applications for the user
      const result = await dispatch(addJobIdsForUser({
        userId: newJobIds.candidateId,
        jobIds: jobIdList,
        date: newJobIds.date.toISOString().split('T')[0]
      })).unwrap();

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
      await dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }));
      
      // Refresh jobs applied today data
          const aicUserId = backendUser?.user_id || backendUser?.id || backendUser?.sub;
          if (aicUserId) {
            try {
              // Use selected date from Redux calendar
              const dateString = formatDateForAPI(selectedDate);
              const result = await FirstStepApplicationInchargeService.getJobsAppliedTodayForAIC(aicUserId, dateString);
              setJobsAppliedTodayData(result?.users || []);
            } catch (error) {
            }
          }
      
    } catch (error: any) {
      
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
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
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
              height: { xs: '70vh', sm: '65vh' },
              minHeight: { xs: '300px', sm: '400px' },
              maxHeight: { xs: '80vh', sm: '600px' },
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
      <Box sx={{ mb: { xs: 3, md: 4 } }}>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: { xs: 2, sm: 3 },
          mb: 1
        }}>
          <Typography 
            variant="h4" 
            sx={{ 
              fontFamily: "Rotunda Regular, sans-serif",
              fontWeight: 700, 
              color: theme.palette.text.primary, 
              fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' }
            }}
          >
            Application Incharge Dashboard
          </Typography>
          
          {/* Date Selection Calendar - Clock Style - Beside Heading */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1.5,
            flexWrap: 'wrap'
          }}>
            <Typography 
              variant="body2" 
              sx={{ 
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.text.secondary,
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                fontWeight: 500,
                whiteSpace: 'nowrap'
              }}
            >
              📅 Select Working Date:
            </Typography>
            
            {/* Clock-Style Calendar Button */}
            <Button
              variant="outlined"
              onClick={handleOpenCalendar}
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                borderColor: theme.palette.primary.main,
                color: theme.palette.primary.main,
                borderRadius: 2,
                px: 2,
                py: 0.75,
                minWidth: { xs: 140, sm: 160 },
                textTransform: 'none',
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                fontWeight: 500,
                '&:hover': {
                  borderColor: theme.palette.primary.dark,
                  backgroundColor: theme.palette.primary.light + '10',
                }
              }}
            >
              {selectedDate.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric', 
                year: 'numeric' 
              })}
            </Button>
            
            {/* Calendar Popover */}
            <Popover
              open={calendarOpen}
              anchorEl={calendarAnchorEl}
              onClose={handleCloseCalendar}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'left',
              }}
              PaperProps={{
                sx: {
                  borderRadius: 3,
                  boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
                  overflow: 'hidden',
                  border: `1px solid ${theme.palette.primary.light}`,
                }
              }}
            >
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DateCalendar
                  value={selectedDate}
                  onChange={handleCalendarDateChange}
                  sx={{
                    fontFamily: "Rotunda Regular, sans-serif",
                    '& .MuiPickersCalendarHeader-root': {
                      padding: 2,
                      paddingBottom: 1,
                      backgroundColor: theme.palette.primary.main,
                      color: 'white',
                    },
                    '& .MuiPickersCalendarHeader-label': {
                      fontFamily: "Rotunda Regular, sans-serif",
                      fontWeight: 600,
                      fontSize: '1rem',
                      color: 'white',
                    },
                    '& .MuiPickersArrowSwitcher-root button': {
                      color: 'white',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      }
                    },
                    '& .MuiDayCalendar-header': {
                      padding: 1,
                      '& .MuiTypography-root': {
                        fontFamily: "Rotunda Regular, sans-serif",
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        color: theme.palette.text.secondary,
                      }
                    },
                    '& .MuiPickersDay-root': {
                      fontFamily: "Rotunda Regular, sans-serif",
                      borderRadius: 2,
                      fontSize: '0.875rem',
                      width: 36,
                      height: 36,
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light + '30',
                      },
                      '&.Mui-selected': {
                        backgroundColor: theme.palette.primary.main,
                        color: 'white',
                        fontWeight: 600,
                        '&:hover': {
                          backgroundColor: theme.palette.primary.dark,
                        },
                        '&:focus': {
                          backgroundColor: theme.palette.primary.main,
                        }
                      },
                      '&.Mui-disabled': {
                        color: theme.palette.text.disabled,
                      }
                    },
                    '& .MuiDayCalendar-weekContainer': {
                      margin: '4px 0',
                    }
                  }}
                />
              </LocalizationProvider>
            </Popover>
            
            <Typography 
              variant="caption" 
              sx={{ 
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.text.secondary,
                fontSize: { xs: '0.7rem', sm: '0.75rem' },
                fontStyle: 'italic',
                whiteSpace: 'nowrap'
              }}
            >
              Used across all Sections
            </Typography>
          </Box>
        </Box>
        
        <Typography 
          variant="body1" 
          sx={{ 
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.text.secondary,
            fontSize: { xs: '0.875rem', sm: '1rem' }
          }}
        >
          Welcome back, {userName}! Here's what's happening with your platform.
        </Typography>
      </Box>

      {/* User Profile Card */}
      <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, md: 4 }, background: 'white' }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: { xs: 2, md: 3 },
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' }
          }}
        >
          Your Profile
        </Typography>
        
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'center', sm: 'flex-start' },
          gap: { xs: 2, sm: 4 }, 
          mb: { xs: 3, md: 4 } 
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
          <Box sx={{ flexGrow: 1, textAlign: { xs: 'center', sm: 'left' }, width: '100%' }}>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.text.primary,
                fontWeight: 700,
                mb: 1,
                fontSize: { xs: '1.5rem', sm: '2rem' }
              }}
            >
              {userName}
            </Typography>
            <Typography 
              variant="h6" 
              color="text.secondary" 
              sx={{ 
                mb: 2,
                fontSize: { xs: '0.9rem', sm: '1.25rem' }
              }}
            >
              {backendUser?.email || 'Admin User'}
            </Typography>
            <Box sx={{ 
              display: 'flex', 
              gap: 2, 
              alignItems: 'center', 
              flexWrap: 'wrap',
              justifyContent: { xs: 'center', sm: 'flex-start' }
            }}>
              <Chip 
                label="Application Incharge" 
                sx={{
                  background: theme.palette.secondary.main,
                  color: 'white',
                  fontWeight: 600,
                  fontSize: { xs: '0.8rem', sm: '0.9rem' }
                }}
              />

            </Box>
          </Box>
        </Box>
      </StyledCard>

      {/* Jobs Applied Today Card */}
      <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, md: 4 }, background: 'white' }}>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between', 
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: { xs: 2, sm: 0 },
          mb: { xs: 2, md: 3 } 
        }}>
          <Typography 
            variant="h4"
            sx={{ 
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 700,
              fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2.125rem' }            }}          >
            📊 Jobs Applied Today
          </Typography>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={16} />}
            onClick={async () => {
              const aicUserId = backendUser?.user_id || backendUser?.id || backendUser?.sub;
              if (aicUserId) {
                setJobsAppliedTodayLoading(true);
                try {
                  // Use selected date from Redux calendar
                  const dateString = formatDateForAPI(selectedDate);
                  const result = await FirstStepApplicationInchargeService.getJobsAppliedTodayForAIC(aicUserId, dateString);
                  setJobsAppliedTodayData(result?.users || []);
                } catch (error) {
                } finally {
                  setJobsAppliedTodayLoading(false);
                }
              }
            }}
            disabled={jobsAppliedTodayLoading}
            sx={{
              borderColor: theme.palette.primary.main,
              color: theme.palette.primary.main,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              '&:hover': {
                borderColor: theme.palette.primary.dark,
                backgroundColor: theme.palette.primary.light + '10'
              }
            }}
          >
            {jobsAppliedTodayLoading ? 'Loading...' : 'Refresh'}
          </Button>
        </Box>

        {jobsAppliedTodayLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : jobsAppliedTodayData.length === 0 ? (
          <Alert severity="info" sx={{ mb: 2 }}>
            No users assigned to you yet. Users will appear here once they are assigned to your account.
          </Alert>
        ) : (
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
            gap: { xs: 1.5, sm: 2 } 
          }}>
            {jobsAppliedTodayData.map((user) => {
              // Handle division by zero for users with no daily limit (Free/Normal plans)
              const percentage = user.target > 0 
                ? Math.min((user.jobsAppliedToday / user.target) * 100, 100)
                : 0;
              const isOnTrack = user.target > 0 && user.jobsAppliedToday >= user.target;
              const isWarning = user.target > 0 && user.jobsAppliedToday < user.target && user.jobsAppliedToday >= user.target * 0.5;

              return (
                <Box
                  key={user.userId}
                  sx={{
                    p: { xs: 1.5, sm: 2 },
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                    border: `2px solid ${'#10b981'}`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 16px rgba(0, 0, 0, 0.08)',
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                    <Avatar 
                      src={user.userAvatar} 
                      sx={{ 
                        width: { xs: 32, sm: 36 },
                        height: { xs: 32, sm: 36 },
                        border: `2px solid ${'#10b981'}`
                      }} 
                    />
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          fontWeight: 600,
                          fontSize: { xs: '0.875rem', sm: '0.95rem' },
                          color: theme.palette.text.primary,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {user.userName}
                      </Typography>
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: theme.palette.text.secondary,
                          fontSize: { xs: '0.7rem', sm: '0.75rem' },
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          display: 'block'
                        }}
                      >
                        {user.userEmail}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ mb: 0 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.5 }}>
                      <Typography 
                        variant="h4" 
                        sx={{ 
                          fontWeight: 700,
                          fontSize: { xs: '1.5rem', sm: '1.75rem' },
                          color: '#10b981'
                        }}
                      >
                        {user.jobsAppliedToday} / {user.target > 0 ? user.target : 'N/A'}
                      </Typography>
                      {user.subscriptionType && (
                        <Chip
                          label={user.subscriptionType}
                          size="small"
                          sx={{
                            ...getSubscriptionChipStyle(user.subscriptionType),
                            fontSize: { xs: '0.65rem', sm: '0.7rem' },
                            height: { xs: 20, sm: 22 }
                          }}
                        />
                      )}
                    </Box>
                    {user.target > 0 ? (
                      <LinearProgress 
                        variant="determinate" 
                        value={percentage}
                        sx={{
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: theme.palette.grey[200],
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 3,
                            backgroundColor: isOnTrack ? '#10b981' : isWarning ? '#f59e0b' : '#ef4444',
                            transition: 'all 0.3s ease'
                          }
                        }}
                      />
                    ) : (
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: theme.palette.text.secondary,
                          fontSize: { xs: '0.7rem', sm: '0.75rem' },
                          fontStyle: 'italic'
                        }}
                      >
                        No daily limit for this plan
                      </Typography>
                    )}
                  </Box>

                  {/* Rejected and Pending Jobs Count */}
                  <Box sx={{ 
                    display: 'flex', 
                    gap: 1, 
                    mt: 1.5,
                    flexWrap: 'wrap'
                  }}>
                    {user.rejectedJobsCount !== undefined && (
                      <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        backgroundColor: '#fee2e2',
                        border: '1px solid #fecaca'
                      }}>
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            color: '#dc2626',
                            fontSize: { xs: '0.65rem', sm: '0.7rem' },
                            fontWeight: 600
                          }}
                        >
                          ❌ Rejected: {user.rejectedJobsCount || 0}
                        </Typography>
                      </Box>
                    )}
                    {user.pendingJobsCount !== undefined && (
                      <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        backgroundColor: '#fef3c7',
                        border: '1px solid #fde68a'
                      }}>
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            color: '#d97706',
                            fontSize: { xs: '0.65rem', sm: '0.7rem' },
                            fontWeight: 600
                          }}
                        >
                          ⏳ Pending: {user.pendingJobsCount || 0}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                </Box>
              );
            })}
          </Box>
        )}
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
      <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, md: 4 }, background: 'white' }}>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between', 
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: { xs: 2, sm: 0 },
          mb: { xs: 2, md: 3 } 
        }}>
          <Typography 
            variant="h4"
            sx={{ 
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 700,
              fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' }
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
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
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
            sx={{ mb: { xs: 2, md: 3 } }}
            action={
              <Button 
                color="inherit" 
                size="small" 
                onClick={() => dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }))}
                disabled={isLoadingUsers}
                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              >
                Retry
              </Button>
            }
          >
            Failed to load users: {usersError}
          </Alert>
        )}
        
        <FormControl fullWidth sx={{ mb: { xs: 3, md: 4 } }}>
          <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Select Candidate</InputLabel>
          <Select
            value={selectedCandidateId}
            label="Select Candidate"
            onChange={(e) => handleCandidateChange(e.target.value as string)}
            onOpen={() => {
              // Auto-refresh users when dropdown opens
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
            mb: { xs: 3, md: 4 }, 
            p: { xs: 2, sm: 3 }, 
            borderRadius: 2, 
            background: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)', 
            border: `1px solid ${theme.palette.info.light}`,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'center', sm: 'flex-start' },
            gap: { xs: 2, sm: 3 }
          }}>
            <Avatar 
              src={selectedCandidate.avatar} 
              sx={{ 
                width: { xs: 50, sm: 60 },
                height: { xs: 50, sm: 60 },
                border: `3px solid ${theme.palette.info.main}`
              }} 
            />
            <Box sx={{ flexGrow: 1, textAlign: { xs: 'center', sm: 'left' }, width: '100%' }}>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 600, 
                  color: theme.palette.info.dark, 
                  mb: 0.5,
                  fontSize: { xs: '1rem', sm: '1.25rem' }
                }}
              >
                {selectedCandidate.name}
              </Typography>
              <Typography 
                variant="body2" 
                color="text.secondary" 
                sx={{ 
                  mb: 0.5,
                  fontSize: { xs: '0.8rem', sm: '0.875rem' }
                }}
              >
                {selectedCandidate.email}
              </Typography>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 2,
                justifyContent: { xs: 'center', sm: 'flex-start' },
                flexWrap: 'wrap'
              }}>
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
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
          gap: { xs: 3, sm: 3, md: 4 } 
        }}>
          {/* Add Resume Tile */}
          <StyledCard 
            sx={{ 
              p: { xs: 2, sm: 3, md: 4 }, 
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
                width: { xs: 60, sm: 70, md: 80 }, 
                height: { xs: 60, sm: 70, md: 80 }, 
                borderRadius: '50%', 
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: { xs: 2, md: 3 },
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)'
              }}>
                <FileText size={24} style={{ width: 24, height: 24 }} color="white" />
              </Box>
              <Typography 
                variant="h5" 
                sx={{ 
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 700, 
                  mb: { xs: 1, md: 2 },
                  color: theme.palette.primary.main,
                  fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' }
                }}
              >
                Add Resume
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary" 
                sx={{ 
                  fontWeight: 500,
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }}
              >
                Upload and manage candidate resumes
              </Typography>
            </Box>
          </StyledCard>

          {/* Add URLs Tile */}
          <StyledCard 
            sx={{ 
              p: { xs: 2, sm: 3, md: 4 }, 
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
                width: { xs: 60, sm: 70, md: 80 }, 
                height: { xs: 60, sm: 70, md: 80 }, 
                borderRadius: '50%', 
                background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: { xs: 2, md: 3 },
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)'
              }}>
                <Link size={24} style={{ width: 24, height: 24 }} color="white" />
              </Box>
              <Typography 
                variant="h5" 
                sx={{ 
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 700, 
                  mb: { xs: 1, md: 2 },
                  color: theme.palette.secondary.main,
                  fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' }
                }}
              >
                Add Job IDs
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary" 
                sx={{ 
                  fontWeight: 500,
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }}
              >
                Apply candidate to job postings
              </Typography>
            </Box>
          </StyledCard>

          {/* Add Responses Tile */}
          <StyledCard 
            sx={{ 
              p: { xs: 2, sm: 3, md: 4 }, 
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
                width: { xs: 60, sm: 70, md: 80 }, 
                height: { xs: 60, sm: 70, md: 80 }, 
                borderRadius: '50%', 
                background: 'linear-gradient(135deg, #10b981, #059669)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: { xs: 2, md: 3 },
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)'
              }}>
                <MessageSquare size={24} style={{ width: 24, height: 24 }} color="white" />
              </Box>
              <Typography 
                variant="h5" 
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 700, 
                  mb: { xs: 1, md: 2 },
                  color: '#10b981',
                  fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' }
                }}
              >
                Add Responses
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary" 
                sx={{ 
                  fontWeight: 500,
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }}
              >
                Track application responses and feedback
              </Typography>
            </Box>
          </StyledCard>

          {/* Add Submissions Tile */}
          <StyledCard 
            sx={{ 
              p: { xs: 2, sm: 3, md: 4 }, 
              textAlign: 'center', 
              cursor: 'pointer',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              border: `2px solid #8b5cf6`,
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-8px) scale(1.02)',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
                borderColor: '#7c3aed',
              }
            }}
            onClick={handleAddSubmissions}
          >
            <Box sx={{ position: 'relative', zIndex: 2 }}>
              <Box sx={{ 
                width: { xs: 60, sm: 70, md: 80 }, 
                height: { xs: 60, sm: 70, md: 80 }, 
                borderRadius: '50%', 
                background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: { xs: 2, md: 3 },
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)'
              }}>
                <FileText size={24} style={{ width: 24, height: 24 }} color="white" />
              </Box>
              <Typography 
                variant="h5" 
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 700, 
                  mb: { xs: 1, md: 2 },
                  color: '#8b5cf6',
                  fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' }
                }}
              >
                Add Submissions
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary" 
                sx={{ 
                  fontWeight: 500,
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }}
              >
                Upload submission proof screenshots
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
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            m: { xs: 2, sm: 4 },
            maxHeight: { xs: '90vh', sm: 'auto' }
          }
        }}
      >
        <DialogTitle sx={{ 
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2,
          fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' },
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 }
        }}>
          Add new response for {selectedCandidate?.name}
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            <FormControl fullWidth>
              <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Response Type</InputLabel>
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

            {/* Company Name */}
            <TextField
              fullWidth
              label="Company Name"
              placeholder="Enter company name"
              value={newResponse.companyName}
              onChange={(e) => handleCompanyNameChange(e.target.value)}
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
                '& .MuiInputLabel-root': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                },
                '& .MuiInputBase-input': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }
              }}
            />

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
                      },
                      '& .MuiInputLabel-root': {
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      },
                      '& .MuiInputBase-input': {
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      }
                    }
                  }
                }}
              />
            </LocalizationProvider>
            
            <Box>
              <Typography 
                variant="body2" 
                sx={{ 
                  mb: 1, 
                  fontWeight: 600, 
                  color: theme.palette.text.primary,
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }}
              >
                File Upload (PDF/DOC/Screenshot) *
              </Typography>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                id="file-upload"
              />
              <label htmlFor="file-upload" style={{ width: '100%', display: 'block' }}>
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
                    px: { xs: 2, sm: 3 },
                    py: { xs: 0.75, sm: 1 },
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600,
                    transition: 'all 0.2s ease-in-out',
                    width: { xs: '100%', sm: 'auto' }
                  }}
                >
                  Choose File
                </Button>
              </label>
              {newResponse.file && (
                <Box sx={{ mt: 2, p: { xs: 1.5, sm: 2 }, backgroundColor: theme.palette.grey[50], borderRadius: 2 }}>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 1,
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      wordBreak: 'break-word'
                    }}
                  >
                    <FileText size={16} />
                    {newResponse.file.name}
                  </Typography>
                  <Typography 
                    variant="caption" 
                    color="text.secondary"
                    sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                  >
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
        <DialogActions sx={{ 
          p: { xs: 2, sm: 3 }, 
          pt: { xs: 1, sm: 1 }, 
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button 
            onClick={handleCloseAddResponseModal}
            sx={{ 
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              width: { xs: '100%', sm: 'auto' }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleAddResponseSubmit}
            variant="contained"
            disabled={uploadProgress > 0 && uploadProgress < 100}
            startIcon={uploadProgress > 0 && uploadProgress < 100 ? <CircularProgress size={16} color="inherit" /> : null}
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { 
                background: theme.palette.primary.dark,
                transform: 'translateY(-1px)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
              },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontWeight: 600,
              borderRadius: 2,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              transition: 'all 0.2s ease-in-out',
              width: { xs: '100%', sm: 'auto' }
            }}
          >
            {uploadProgress > 0 && uploadProgress < 100 ? 'Uploading...' : 'Add Response'}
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
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            m: { xs: 2, sm: 4 },
            maxHeight: { xs: '90vh', sm: 'auto' }
          }
        }}
      >
        <DialogTitle sx={{ 
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2,
          fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' },
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 }
        }}>
            Resume Upload
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            {/* Candidate Selection */}
            <FormControl fullWidth>
              <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Select Candidate</InputLabel>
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
              <Typography 
                variant="body2" 
                sx={{ 
                  mb: 1, 
                  fontWeight: 600, 
                  color: theme.palette.text.primary,
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }}
              >
                Upload Resumes (1-25 files) *
              </Typography>
              <Typography 
                variant="caption" 
                color="text.secondary" 
                sx={{ 
                  mb: 2, 
                  display: 'block',
                  fontSize: { xs: '0.7rem', sm: '0.75rem' }
                }}
              >
                Supported formats: PDF, DOC, DOCX. Minimum 1 files, maximum 25 files.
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
                    px: { xs: 2, sm: 3 },
                    py: { xs: 0.75, sm: 1 },
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600,
                    transition: 'all 0.2s ease-in-out',
                    width: { xs: '100%', sm: 'auto' }
                  }}
                >
                  Choose Files ({newResume.files.length}/25)
                </Button>
              </label>
              
              {/* File List */}
              {newResume.files.length > 0 && (
                <Box sx={{ mt: 2, maxHeight: { xs: 150, sm: 200 }, overflowY: 'auto' }}>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      mb: 1, 
                      fontWeight: 600,
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}
                  >
                    Selected Files ({newResume.files.length}):
                  </Typography>
                  {newResume.files.map((file, index) => (
                    <Box key={index} sx={{ 
                      p: { xs: 1, sm: 1.5 }, 
                      mb: 1, 
                      backgroundColor: theme.palette.grey[50], 
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}>
                      <FileText size={16} color={theme.palette.primary.main} />
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontWeight: 500,
                            fontSize: { xs: '0.8rem', sm: '0.875rem' },
                            wordBreak: 'break-word'
                          }}
                        >
                          {file.name}
                        </Typography>
                        <Typography 
                          variant="caption" 
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                        >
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
        <DialogActions sx={{ 
          p: { xs: 2, sm: 3 }, 
          pt: { xs: 1, sm: 1 }, 
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button 
            onClick={handleCloseAddResumeModal}
            sx={{ 
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              width: { xs: '100%', sm: 'auto' }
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
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontWeight: 600,
              borderRadius: 2,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              transition: 'all 0.2s ease-in-out',
              width: { xs: '100%', sm: 'auto' }
            }}
          >
            {isUploading ? 'Uploading...' : 'Upload Resumes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Submissions Modal */}
      <Dialog 
        open={isAddSubmissionsModalOpen} 
        onClose={handleCloseAddSubmissionsModal}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            m: { xs: 2, sm: 4 },
            maxHeight: { xs: '90vh', sm: 'auto' }
          }
        }}
      >
        <DialogTitle sx={{ 
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2,
          fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' },
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 }
        }}>
          Add Submissions
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            {/* User Selection */}
            <FormControl fullWidth>
              <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Select User ⚠ Required</InputLabel>
              <Select
                value={newSubmission.candidateId}
                label="Select User ⚠ Required"
                onChange={(e) => handleSubmissionCandidateChange(e.target.value)}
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

            {/* Upload Screenshots */}
            <Box>
              <Typography 
                variant="body2" 
                sx={{ 
                  mb: 1, 
                  fontWeight: 600, 
                  color: theme.palette.text.primary,
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }}
              >
                Select Screenshots (PNG/JPG) ⚠ Required (1-25 files)
              </Typography>
              <input
                type="file"
                accept=".png,.jpg,.jpeg"
                multiple
                onChange={handleSubmissionFilesUpload}
                style={{ display: 'none' }}
                id="submission-files-upload"
              />
              <label htmlFor="submission-files-upload" style={{ width: '100%', display: 'block' }}>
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
                    px: { xs: 2, sm: 3 },
                    py: { xs: 0.75, sm: 1 },
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600,
                    transition: 'all 0.2s ease-in-out',
                    width: { xs: '100%', sm: 'auto' }
                  }}
                >
                  Select Screenshots
                </Button>
              </label>
              {newSubmission.files.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography 
                    variant="caption" 
                    color={newSubmission.files.length < 1 || newSubmission.files.length > 25 ? 'error' : 'text.secondary'} 
                    sx={{ mb: 1, display: 'block', fontWeight: newSubmission.files.length < 1 || newSubmission.files.length > 25 ? 600 : 400 }}
                  >
                    {newSubmission.files.length} file(s) selected {newSubmission.files.length < 1 ? '(Minimum 1 required)' : newSubmission.files.length > 25 ? '(Maximum 25 allowed)' : ''}
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxHeight: 200, overflowY: 'auto' }}>
                    {newSubmission.files.map((file, index) => (
                      <Box 
                        key={index}
                        sx={{ 
                          p: { xs: 1, sm: 1.5 }, 
                          backgroundColor: theme.palette.grey[50], 
                          borderRadius: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 2
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
                          <FileText size={16} color={theme.palette.text.secondary} />
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              fontWeight: 500,
                              fontSize: { xs: '0.8rem', sm: '0.875rem' },
                              wordBreak: 'break-word',
                              flex: 1
                            }}
                          >
                            {file.name}
                          </Typography>
                          <Typography 
                            variant="caption" 
                            color="text.secondary"
                            sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' }, ml: 'auto' }}
                          >
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </Typography>
                        </Box>
                        <IconButton
                          size="small"
                          onClick={() => handleRemoveSubmissionFile(index)}
                          sx={{ color: theme.palette.error.main }}
                        >
                          <X size={16} />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>

            {/* Notes (optional) */}
            <TextField
              fullWidth
              label="Notes (optional)"
              placeholder="Add any notes about these submissions..."
              value={newSubmission.notes}
              onChange={(e) => handleSubmissionNotesChange(e.target.value)}
              multiline
              rows={3}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
                '& .MuiInputLabel-root': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                },
                '& .MuiInputBase-input': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }
              }}
            />

            {/* Upload Progress */}
            {isUploadingSubmissions && (
              <Box>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Uploading submissions...
                </Typography>
                <Typography variant="caption" sx={{ mb: 1, display: 'block' }}>
                  {submissionUploadProgress.completed} of {submissionUploadProgress.total} files uploaded
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={submissionUploadProgress.total > 0 ? (submissionUploadProgress.completed / submissionUploadProgress.total) * 100 : 0} 
                />
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ 
          p: { xs: 2, sm: 3 }, 
          pt: { xs: 1, sm: 1 }, 
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button 
            onClick={handleCloseAddSubmissionsModal}
            disabled={isUploadingSubmissions}
            sx={{ 
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              width: { xs: '100%', sm: 'auto' }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleAddSubmissionsSubmit}
            variant="contained"
            disabled={isUploadingSubmissions || newSubmission.files.length < 1 || newSubmission.files.length > 25 || !newSubmission.candidateId}
            startIcon={isUploadingSubmissions ? <CircularProgress size={16} color="inherit" /> : <Upload size={16} />}
            sx={{
              background: '#8b5cf6',
              '&:hover': { 
                background: '#7c3aed',
                transform: 'translateY(-1px)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
              },
              '&:disabled': {
                background: theme.palette.grey[300],
                color: theme.palette.grey[500]
              },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontWeight: 600,
              borderRadius: 2,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              transition: 'all 0.2s ease-in-out',
              width: { xs: '100%', sm: 'auto' }
            }}
          >
            {isUploadingSubmissions ? 'Uploading...' : 'Upload Submissions'}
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
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            m: { xs: 2, sm: 4 },
            maxHeight: { xs: '90vh', sm: 'auto' }
          }
        }}
      >
        <DialogTitle sx={{ 
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2,
          fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' },
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          Add Job IDs for {selectedCandidate?.name}
          <IconButton
            onClick={handleCloseAddJobIdsModal}
            size="small"
            sx={{
              color: theme.palette.text.secondary,
              '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
            }}
          >
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            {/* Candidate Selection */}
            <FormControl fullWidth>
              <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Select Candidate</InputLabel>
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
                  fontSize: { xs: '0.875rem', sm: '0.95rem' },
                  '&::placeholder': {
                    color: theme.palette.text.secondary,
                    opacity: 0.8,
                  },
                },
                '& .MuiInputLabel-root': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                },
                '& .MuiFormHelperText-root': {
                  fontSize: { xs: '0.7rem', sm: '0.75rem' }
                }
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ 
          p: { xs: 2, sm: 3 }, 
          pt: { xs: 1, sm: 1 }, 
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button 
            onClick={handleCloseAddJobIdsModal}
            sx={{ 
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              width: { xs: '100%', sm: 'auto' }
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
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontWeight: 600,
              borderRadius: 2,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              transition: 'all 0.2s ease-in-out',
              width: { xs: '100%', sm: 'auto' }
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
        sx={{
          [theme.breakpoints.down('sm')]: {
            left: '50%',
            right: 'auto',
            transform: 'translateX(-50%)'
          }
        }}
      >
        <Alert
          onClose={handleCloseNotification}
          severity={notification.severity}
          sx={{ 
            width: '100%',
            fontSize: { xs: '0.875rem', sm: '1rem' }
          }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminDashboard;
