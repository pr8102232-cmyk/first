import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tooltip,
  CircularProgress,
  Snackbar,
  Alert,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { 
  User,
  ExternalLink,
  Flag,
  LayoutDashboard,
  Plus,
  Search,
  RefreshCw,
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  fetchApplicationInchargeUsers,
  fetchJobIdsForUser,
  flagJobForUser,
  unflagJobForUser,
  saveJobForUser,
  unsaveJobForUser,
  addToDashboardForUser,
  removeFromDashboardForUser,
  addJobIdsForUser,
  fetchProfiles
} from '../../../firstStepStore/firstStepReducer';
import type { AppDispatch } from '../../../firstStepStore/firstStepStore';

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

const ApplyJobsPage: React.FC = () => {
  // Component for managing job applications
  
  // Utility function to format dates in local timezone (avoids timezone conversion issues)
  const formatDateForAPI = (date: Date | any) => {
    // Handle both Date objects and Dayjs objects
    const year = date.getFullYear ? date.getFullYear() : date.year();
    const month = date.getMonth ? String(date.getMonth() + 1).padStart(2, '0') : String(date.month() + 1).padStart(2, '0');
    const day = date.getDate ? String(date.getDate()).padStart(2, '0') : String(date.date()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams] = useSearchParams();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  
  // Get pre-selected candidate from URL params
  const preSelectedCandidateId = searchParams.get('userId');
  
  // Date range for last 7 days
  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 6); // Last 7 days including today
  
  // Get candidates from Redux store
  const candidates = useSelector((state: any) => state.userInformation?.applicationIncharge?.users || []);
  const isLoadingCandidates = useSelector((state: any) => state.userInformation?.applicationIncharge?.usersLoading || false);
  const candidatesError = useSelector((state: any) => state.userInformation?.applicationIncharge?.usersError || null);
  
  // Jobs data state (keep local for now as we need complex filtering)
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const [jobsError, setJobsError] = useState<string | null>(null);
  
  // Jobs with applications (when no candidate is selected)
  const [jobsWithApplications, setJobsWithApplications] = useState<any[]>([]);
  const [isLoadingJobsWithApplications, setIsLoadingJobsWithApplications] = useState(false);
  
  // State management
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | ''>('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null); // Default to show all dates
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
  const [flaggedJobs, setFlaggedJobs] = useState<Set<string>>(new Set());
  const [dashboardJobs, setDashboardJobs] = useState<Set<string>>(new Set());
  const [isAddJobModalOpen, setIsAddJobModalOpen] = useState(false);
  const [newJob, setNewJob] = useState({
    date: '',
    url: '',
    category: ''
  });
  const [isCreatingJob, setIsCreatingJob] = useState(false);
  const [jobCreationProgress, setJobCreationProgress] = useState({
    isProcessing: false,
    progress: 0,
    currentStep: '',
    status: 'idle' as 'idle' | 'processing' | 'completed' | 'error'
  });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [savedFilter, setSavedFilter] = useState<string>('all'); // 'all', 'saved', 'unsaved'
  const [createdByFilter, setCreatedByFilter] = useState<string>('all'); // 'all', 'job_collector', 'user'
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [selectedJobForResume, setSelectedJobForResume] = useState<any>(null);
  const [extraKeywords, setExtraKeywords] = useState<string>('');
  const [isCreatingResume, setIsCreatingResume] = useState(false);
  
  // Profile state from Redux
  const profiles = useSelector((state: any) => state.userInformation?.applicationIncharge?.profiles || []);
  const isLoadingProfiles = useSelector((state: any) => state.userInformation?.applicationIncharge?.profilesLoading || false);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  
  // Notification state
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });
  
  // Test API connectivity
  const testApiConnectivity = async () => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      console.log('🧪 Testing API connectivity to:', API_BASE_URL);
      
      const response = await fetch(`${API_BASE_URL}/firstStep`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(5000) // 5 second timeout
      });
      
      console.log('✅ API connectivity test successful:', response.status);
      return true;
    } catch (error) {
      console.error('❌ API connectivity test failed:', error);
      return false;
    }
  };
  
  // Fetch candidates from Redux on component mount (only users with role 'user')
  useEffect(() => {
    console.log('🔄 ApplyJobsPage: Dispatching fetchApplicationInchargeUsers thunk (filtering for regular users only)');
    dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }));
    
    // Test API connectivity on mount
    testApiConnectivity();
  }, [dispatch]);

  // Fetch all jobs when no candidate is selected
  const fetchAllJobs = async () => {
    setIsLoadingJobsWithApplications(true);
    setJobsError(null);
    try {
      console.log('🔄 ApplyJobsPage: Fetching all jobs from backend');
      
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      console.log('🌐 API_BASE_URL:', API_BASE_URL);
      
      if (!API_BASE_URL) {
        throw new Error('API_BASE_URL is not defined. Please check your environment variables.');
      }
      
      const categoryParam = selectedCategory !== 'all' ? `&category=${selectedCategory}` : '';
      const dateParam = selectedDate ? `&date=${formatDateForAPI(selectedDate)}` : '';
      
      const fullUrl = `${API_BASE_URL}/api/jobs?limit=100&skip=0${categoryParam}${dateParam}`;
      console.log('🔗 Full API URL:', fullUrl);
      console.log('📅 Date filter applied:', selectedDate ? formatDateForAPI(selectedDate) : 'No date filter');
      
      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        // Add timeout to prevent hanging requests
        signal: AbortSignal.timeout(10000) // 10 second timeout
      });
      
      console.log('📡 Response status:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Error Response:', errorText);
        throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
      }
      
      const result = await response.json();
      console.log('📦 API Response:', result);
      
      if (result.success && result.data?.jobs) {
        console.log('✅ ApplyJobsPage: Fetched all jobs:', result.data.jobs.length, 'out of', result.data.pagination?.total || 'unknown', 'total');
        // Transform jobs to match expected format - only include required fields
        const transformedJobs = result.data.jobs.map((job: any) => ({
          id: job.jobId,
          title: job.jobTitle,
          company: job.companyName,
          url: job.jobUrl,
          category: job.jobCategory,
          job_creation_type: job.job_creation_type,
          applicationCount: job.appliedJobs?.length || 0, // Calculate from appliedJobs array
          date: job.date,
          createdAt: job.createdAt
        }));
        setJobsWithApplications(transformedJobs);
      } else {
        console.warn('⚠️ ApplyJobsPage: No jobs data received from API. Response:', result);
        setJobsWithApplications([]);
      }
    } catch (error: any) {
      console.error('❌ ApplyJobsPage: Error loading all jobs:', error);
      
      // Provide more specific error messages
      let errorMessage = 'Failed to load jobs';
      if (error.name === 'AbortError') {
        errorMessage = 'Request timed out. Please check your internet connection and try again.';
      } else if (error.message.includes('Failed to fetch')) {
        errorMessage = 'Unable to connect to the server. Please check if the backend is running and try again.';
      } else if (error.message.includes('API_BASE_URL')) {
        errorMessage = 'Configuration error: API URL not found. Please contact support.';
      } else {
        errorMessage = error.message || errorMessage;
      }
      
      setJobsError(errorMessage);
      setJobsWithApplications([]);
    } finally {
      setIsLoadingJobsWithApplications(false);
    }
  };

  // Fetch all jobs when no candidate is selected
  useEffect(() => {
    if (!selectedCandidateId) {
      fetchAllJobs();
    }
  }, [selectedCandidateId, selectedCategory, selectedDate]);

  const fetchJobsForUser = async (userId: string) => {
    setIsLoadingJobs(true);
    setJobsError(null);
    try {
      console.log('🔄 ApplyJobsPage: Fetching all jobs for candidate filtering:', userId);
      
      // Fetch all jobs from backend (same as fetchAllJobs but for candidate context)
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      if (!API_BASE_URL) {
        throw new Error('API_BASE_URL is not defined. Please check your environment variables.');
      }
      
      const categoryParam = selectedCategory !== 'all' ? `&category=${selectedCategory}` : '';
      // Don't apply date filter on backend when candidate is selected - we'll filter on frontend using appliedAt dates
      const dateParam = ''; // Always empty for candidate context
      
      const fullUrl = `${API_BASE_URL}/api/jobs?limit=100&skip=0${categoryParam}${dateParam}`;
      console.log('🔗 Full API URL for candidate:', fullUrl);
      console.log('📅 Date filter will be applied on frontend using appliedAt dates');
      
      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(10000), // 10 second timeout
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('📦 API Response for candidate:', result);
      
      if (!result.success || !result.data) {
        console.error('❌ Invalid API response:', result);
        throw new Error(`Invalid response format: ${JSON.stringify(result)}`);
      }
      
      // Handle both old format (result.data is array) and new format (result.data.jobs is array)
      let allJobs = Array.isArray(result.data) ? result.data : (result.data.jobs || []);
      console.log('🔍 Response data structure:', {
        isDataArray: Array.isArray(result.data),
        hasJobsProperty: result.data && 'jobs' in result.data,
        jobsCount: allJobs.length,
        dataKeys: result.data ? Object.keys(result.data) : 'no data',
        resultSuccess: result.success,
        resultData: result.data
      });
      
      if (allJobs.length === 0) {
        console.warn('⚠️ No jobs returned from API. This might be due to backend filtering or no jobs in database.');
        console.log('🔍 Full API response:', result);
      }
      
      // Debug: Check first job structure
      if (allJobs.length > 0) {
        console.log('🔍 First job structure:', {
          jobId: allJobs[0].jobId,
          id: allJobs[0].id,
          jobTitle: allJobs[0].jobTitle,
          title: allJobs[0].title,
          allKeys: Object.keys(allJobs[0])
        });
      }
      
      // Debug: Check job types in the fetched data
      const jobTypes = allJobs.reduce((acc: any, job: any) => {
        const type = job.job_creation_type || 'unknown';
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {});
      console.log('📊 Job types in fetched data:', jobTypes);
      
      // Debug: Show user jobs specifically
      const userJobs = allJobs.filter((job: any) => job.job_creation_type === 'user');
      console.log('👤 User jobs found:', userJobs.map((job: any) => ({
        jobId: job.jobId,
        jobTitle: job.jobTitle,
        created_by: job.created_by
      })));
      
      console.log('✅ ApplyJobsPage: Fetched all jobs for candidate filtering:', allJobs.length);
      
      // Get applied jobs data for this user to initialize flag/save/dashboard states
      const userJobIdsResponse = await dispatch(fetchJobIdsForUser(userId)).unwrap();
      const appliedJobs = userJobIdsResponse.appliedJobs || [];
      
      // If no jobs returned from API but we have applied jobs, create job objects from applied jobs
      // This handles the case where jobs were added through job management but the main jobs API doesn't return them
      if (allJobs.length === 0 && appliedJobs.length > 0) {
        console.log('🔄 No jobs from API, but we have applied jobs. Creating job objects from applied jobs data...');
        allJobs = appliedJobs.map((appliedJob: any) => ({
          jobId: appliedJob.jobId,
          jobTitle: appliedJob.jobTitle,
          companyName: appliedJob.companyName,
          jobUrl: appliedJob.jobUrl,
          jobCategory: appliedJob.jobCategory,
          jobDescription: appliedJob.jobDescription || '',
          date: appliedJob.appliedAt || new Date().toISOString().split('T')[0], // Use appliedAt as date if no creation date
          job_creation_type: 'user', // Assume user-created since it's from applied jobs
          createdBy: userId,
          status: 'active',
          appliedJobs: [{
            user_Id: userId,
            appliedAt: appliedJob.appliedAt,
            isFlagged: appliedJob.isFlagged || false,
            isSaved: appliedJob.isSaved || false,
            isDashboard: appliedJob.isDashboard || false,
            flaggedAt: appliedJob.flaggedAt,
            savedAt: appliedJob.savedAt,
            dashboardAt: appliedJob.dashboardAt
          }],
          createdAt: appliedJob.appliedAt || new Date().toISOString(),
          updatedAt: appliedJob.appliedAt || new Date().toISOString()
        }));
        console.log('✅ Created job objects from applied jobs:', allJobs.length);
      }
      
      console.log('🔍 Applied jobs from fetchJobIdsForUser:', appliedJobs);
      console.log('🔍 All jobs from API:', allJobs.map((job: any) => ({
        jobId: job.jobId,
        appliedJobs: job.appliedJobs?.map((app: any) => ({ user_Id: app.user_Id, appliedAt: app.appliedAt })) || []
      })));
      
      // Initialize flag, save, and dashboard states from applied jobs data
      const flaggedJobKeys = appliedJobs.filter((job: any) => job.isFlagged).map((job: any) => `${job.jobId}_${job.appliedAt}`);
      const savedJobKeys = appliedJobs.filter((job: any) => job.isSaved).map((job: any) => `${job.jobId}_${job.appliedAt}`);
      const dashboardJobKeys = appliedJobs.filter((job: any) => job.isDashboard).map((job: any) => `${job.jobId}_${job.appliedAt}`);
      
      setFlaggedJobs(new Set(flaggedJobKeys));
      setSavedJobs(new Set(savedJobKeys));
      setDashboardJobs(new Set(dashboardJobKeys));
      
      // Transform jobs to match expected format and add application data
      const jobsWithApplicationData = allJobs.map((job: any) => {
        // Transform job data to match expected format (same as fetchAllJobs)
        const transformedJob = {
          id: job.jobId,
          title: job.jobTitle,
          company: job.companyName,
          description: job.jobDescription,
          category: job.jobCategory,
          url: job.jobUrl,
          date: job.date,
          createdBy: job.createdBy,
          job_creation_type: job.job_creation_type,
          status: job.status,
          isFlagged: job.isFlagged || false,
          appliedJobs: job.appliedJobs || [],
          createdAt: job.createdAt,
          updatedAt: job.updatedAt,
          _id: job._id
        };
        
        // Check if this user has applied to this job (from appliedJobs array in job data)
        const userApplication = job.appliedJobs?.find((app: any) => app.user_Id === userId);
        
        // Also check the appliedJobs from fetchJobIdsForUser for additional data
        const appliedJob = appliedJobs.find((applied: any) => applied.jobId === job.jobId);
        
        // Debug logging for job transformation
        if (userApplication || appliedJob) {
          console.log(`🔍 Job ${job.jobId} has application data:`, {
            userApplication: userApplication,
            appliedJob: appliedJob,
            userId: userId
          });
        }
        
        if (userApplication || appliedJob) {
          // Use data from userApplication (from job.appliedJobs) as primary source
          // Fall back to appliedJob data if userApplication doesn't have all fields
          const primaryData = userApplication || appliedJob;
          const fallbackData = appliedJob || userApplication;
          
          const result = {
            ...transformedJob,
            appliedAt: primaryData.appliedAt || fallbackData.appliedAt, // This is the assignment date
            isFlagged: primaryData.isFlagged || fallbackData.isFlagged || false,
            isSaved: primaryData.isSaved || fallbackData.isSaved || false,
            isDashboard: primaryData.isDashboard || fallbackData.isDashboard || false,
            flaggedAt: primaryData.flaggedAt || fallbackData.flaggedAt,
            savedAt: primaryData.savedAt || fallbackData.savedAt,
            dashboardAt: primaryData.dashboardAt || fallbackData.dashboardAt
          };
          
          console.log(`✅ Job ${job.jobId} transformed with application data:`, {
            appliedAt: result.appliedAt,
            isFlagged: result.isFlagged,
            isSaved: result.isSaved,
            isDashboard: result.isDashboard
          });
          
          return result;
        } else {
          // Job not applied to by this candidate, but still include it for filtering
          return {
            ...transformedJob,
            appliedAt: null, // No application data
            isFlagged: false,
            isSaved: false,
            isDashboard: false,
            flaggedAt: null,
            savedAt: null,
            dashboardAt: null
          };
        }
      });
      
      console.log('🔍 Final jobs with application data:', jobsWithApplicationData.filter((job: any) => job.appliedAt).map((job: any) => ({
        jobId: job.id,
        appliedAt: job.appliedAt,
        isFlagged: job.isFlagged,
        isSaved: job.isSaved,
        isDashboard: job.isDashboard
      })));
      
      setJobs(jobsWithApplicationData);
      
    } catch (error: any) {
      console.error('❌ ApplyJobsPage: Error loading jobs for candidate:', error);
      setJobsError(error.message || 'Failed to load jobs for candidate');
      setJobs([]);
    } finally {
      setIsLoadingJobs(false);
    }
  };

  
  // Set pre-selected candidate
  useEffect(() => {
    if (preSelectedCandidateId && candidates.length > 0) {
      setSelectedCandidateId(preSelectedCandidateId);
      console.log('🎯 ApplyJobs: Pre-selected candidate from admin dashboard:', preSelectedCandidateId);
    }
  }, [preSelectedCandidateId, candidates]);
  
  // Get selected candidate
  const selectedCandidate = candidates.find((candidate: any) => candidate.id === selectedCandidateId);

  // Determine which jobs to display and filter them
  const displayJobs = selectedCandidateId ? jobs : jobsWithApplications;
  
  const filteredJobs = displayJobs.filter(job => {
    // Category filter
    const categoryMatch = selectedCategory === 'all' || job.category === selectedCategory;
    
    // Search filter - search by job ID, title, or company name
    const searchMatch = !searchQuery || 
      job.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Created By filter - filter by job_creation_type
    const createdByMatch = createdByFilter === 'all' || 
      job.job_creation_type === createdByFilter;
    
    // Date filter - applies to both candidate selected and not selected states
    let dateMatch = true; // Default to show all dates
    if (selectedDate) {
      if (selectedCandidateId) {
        // When candidate is selected, filter by appliedAt date if available, otherwise use job creation date
        const dateToFilter = job.appliedAt ? job.appliedAt : job.date;
        dateMatch = dateToFilter && 
          formatDateForAPI(new Date(dateToFilter)) === formatDateForAPI(selectedDate);
      } else {
        // When no candidate is selected, date filtering is done on backend, so always match
        // The backend already filtered by date, so we don't need to filter again on frontend
        dateMatch = true;
      }
    }
    
    // Debug logging for date filtering
    if (selectedCandidateId && job.id && (job.id.includes('EN') || job.id.includes('TE') || job.id.includes('ED'))) {
      const dateToFilter = job.appliedAt ? job.appliedAt : job.date;
      console.log(`📅 Date filtering for job ${job.id}:`, {
        selectedDate: selectedDate,
        jobDate: job.date,
        appliedAt: job.appliedAt,
        dateToFilter: dateToFilter,
        formattedDateToFilter: dateToFilter ? formatDateForAPI(new Date(dateToFilter)) : 'no date',
        formattedSelectedDate: selectedDate ? formatDateForAPI(selectedDate) : 'no selected date',
        dateMatch: dateMatch,
        usingAppliedAt: !!job.appliedAt
      });
    }
    
    // When a candidate is selected, apply additional filters
    if (selectedCandidateId) {
      // Candidate-specific filtering logic:
      // 1. Job Collector jobs: Show all job_collector jobs for the selected date
      // 2. User jobs: Only show if created_by matches the candidate ID for the selected date
      // 3. Applied jobs: Show jobs that have been applied to by this candidate (regardless of creation type)
      let candidateMatch = true;
      
      // Check if this job has been applied to by the selected candidate
      const hasAppliedToJob = job.appliedJobs && job.appliedJobs.some((app: any) => app.user_Id === selectedCandidateId);
      
      if (hasAppliedToJob) {
        // If candidate has applied to this job, always show it
        candidateMatch = true;
      } else if (job.job_creation_type === 'job_collector') {
        // Show all job_collector jobs (no additional filtering needed)
        candidateMatch = true;
      } else if (job.job_creation_type === 'user') {
        // Only show user jobs where created_by matches the selected candidate ID
        candidateMatch = job.createdBy === selectedCandidateId;
      }
      
      // Debug logging for candidate filtering
      if (job.id && (job.id.includes('EN') || job.id.includes('TE') || job.id.includes('ED'))) {
        console.log(`🔍 Candidate filtering for job ${job.id}:`, {
          job_creation_type: job.job_creation_type,
          created_by: job.created_by,
          selectedCandidateId: selectedCandidateId,
          hasAppliedToJob: hasAppliedToJob,
          candidateMatch: candidateMatch,
          dateMatch: dateMatch,
          categoryMatch: categoryMatch,
          searchMatch: searchMatch,
          createdByMatch: createdByMatch,
          isUserJob: job.job_creation_type === 'user',
          isJobCollectorJob: job.job_creation_type === 'job_collector',
          createdByMatches: job.created_by === selectedCandidateId,
          appliedJobs: job.appliedJobs?.map((app: any) => ({ user_Id: app.user_Id, appliedAt: app.appliedAt })) || []
        });
      }
      
      // Special debug logging for user jobs
      if (job.job_creation_type === 'user') {
        console.log(`👤 USER JOB ${job.id}:`, {
          jobId: job.id,
          jobTitle: job.title,
          created_by: job.created_by,
          selectedCandidateId: selectedCandidateId,
          matches: job.created_by === selectedCandidateId,
          willShow: candidateMatch
        });
      }
      
      // Special debug logging for applied jobs
      if (hasAppliedToJob) {
        console.log(`✅ APPLIED JOB ${job.id}:`, {
          jobId: job.id,
          jobTitle: job.title,
          job_creation_type: job.job_creation_type,
          selectedCandidateId: selectedCandidateId,
          hasApplied: hasAppliedToJob,
          willShow: candidateMatch,
          appliedJobs: job.appliedJobs?.filter((app: any) => app.user_Id === selectedCandidateId) || []
        });
      }
      
      // Saved jobs filter - use job ID + applied date as key
      const jobKey = `${job.id}_${job.appliedAt}`;
      const savedMatch = savedFilter === 'all' || 
        (savedFilter === 'saved' && savedJobs.has(jobKey)) ||
        (savedFilter === 'unsaved' && !savedJobs.has(jobKey));
      
      const finalMatch = categoryMatch && searchMatch && createdByMatch && savedMatch && dateMatch && candidateMatch;
      
      // Debug logging for final match
      if (job.id && (job.id.includes('EN') || job.id.includes('TE') || job.id.includes('ED'))) {
        console.log(`✅ Final match for job ${job.id}:`, finalMatch);
      }
      
      return finalMatch;
    }
    
    // When no candidate is selected, apply category, search, createdBy, and date filters
    return categoryMatch && searchMatch && createdByMatch && dateMatch;
  });
  
  // All filtered jobs (no pagination)
  const paginatedJobs = filteredJobs;
  
  // Debug logging for filtering results
  if (selectedCandidateId) {
    console.log('🔍 Filtering results for candidate:', {
      selectedCandidateId: selectedCandidateId,
      totalJobs: displayJobs.length,
      filteredJobs: filteredJobs.length,
      selectedDate: selectedDate,
      selectedCategory: selectedCategory,
      createdByFilter: createdByFilter,
      searchQuery: searchQuery,
      savedFilter: savedFilter
    });
  }
  
  const handleCandidateChange = (candidateId: string | '') => {
    setSelectedCandidateId(candidateId);
    console.log('Candidate selected:', candidateId);
    
    // Fetch jobs for the selected candidate (flag and save states are initialized from applied jobs data)
    if (candidateId) {
      fetchJobsForUser(candidateId);
      // Fetch profiles for the candidate from Redux
      console.log('🔄 ApplyJobsPage: Fetching profiles for candidate:', candidateId);
      dispatch(fetchProfiles(candidateId));
      setSelectedProfileId(''); // Reset selected profile when candidate changes
    } else {
      setJobs([]);
      setJobsError(null);
      setFlaggedJobs(new Set());
      setSavedJobs(new Set());
      setSelectedProfileId('');
    }
  };
  
  const handleDateChange = (newDate: any) => {
    setSelectedDate(newDate);
    console.log('Date selected:', newDate);
  };
  
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    console.log('Category selected:', category);
  };
  
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    console.log('Search query:', query);
  };
  
  const handleSavedFilterChange = (filter: string) => {
    setSavedFilter(filter);
    console.log('Saved filter selected:', filter);
  };
  
  const handleCreatedByFilterChange = (filter: string) => {
    setCreatedByFilter(filter);
    console.log('Created By filter selected:', filter);
  };
  
  
  const handleApplyJob = (job: any) => {
    setSelectedJobForResume(job);
    setExtraKeywords('');
    setIsResumeModalOpen(true);
    console.log('Opening resume creation modal for job:', job.id);
  };

  const handleToggleSave = async (job: any) => {
    if (!selectedCandidateId) {
      console.error('No candidate selected for saving job');
      return;
    }

    try {
      const jobKey = `${job.id}_${job.appliedAt}`;
      const isCurrentlySaved = savedJobs.has(jobKey);
      
      if (isCurrentlySaved) {
        // Unsave the job via Redux
        await dispatch(unsaveJobForUser({ userId: selectedCandidateId, jobId: job.id, appliedAt: job.appliedAt })).unwrap();
        setSavedJobs(prev => {
          const newSavedJobs = new Set(prev);
          newSavedJobs.delete(jobKey);
          return newSavedJobs;
        });
        // Update the job object in the jobs array
        setJobs(prev => prev.map(j => {
          const jDateStr = j.appliedAt ? new Date(j.appliedAt).toISOString() : null;
          const jobDateStr = job.appliedAt ? new Date(job.appliedAt).toISOString() : null;
          const matches = j.id === job.id && jDateStr === jobDateStr;
          return matches ? { ...j, isSaved: false, savedAt: null } : j;
        }));
      } else {
        // Save the job via Redux
        await dispatch(saveJobForUser({ userId: selectedCandidateId, jobId: job.id, appliedAt: job.appliedAt })).unwrap();
        setSavedJobs(prev => {
          const newSavedJobs = new Set(prev);
          newSavedJobs.add(jobKey);
          return newSavedJobs;
        });
        // Update the job object in the jobs array
        setJobs(prev => prev.map(j => {
          const jDateStr = j.appliedAt ? new Date(j.appliedAt).toISOString() : null;
          const jobDateStr = job.appliedAt ? new Date(job.appliedAt).toISOString() : null;
          const matches = j.id === job.id && jDateStr === jobDateStr;
          return matches ? { ...j, isSaved: true, savedAt: new Date().toISOString() } : j;
        }));
      }
    } catch (error) {
      console.error('Error toggling save:', error);
      // You could add a toast notification here to show the error to the user
    }
  };

  const handleToggleFlag = async (job: any) => {
    if (!selectedCandidateId) {
      console.error('No candidate selected for flagging job');
      return;
    }

    try {
      const jobKey = `${job.id}_${job.appliedAt}`;
      const isCurrentlyFlagged = flaggedJobs.has(jobKey);
      
      if (isCurrentlyFlagged) {
        // Unflag the job via Redux
        await dispatch(unflagJobForUser({ userId: selectedCandidateId, jobId: job.id, appliedAt: job.appliedAt })).unwrap();
        setFlaggedJobs(prev => {
          const newFlaggedJobs = new Set(prev);
          newFlaggedJobs.delete(jobKey);
          return newFlaggedJobs;
        });
        // Update the job object in the jobs array
        setJobs(prev => prev.map(j => {
          const jDateStr = j.appliedAt ? new Date(j.appliedAt).toISOString() : null;
          const jobDateStr = job.appliedAt ? new Date(job.appliedAt).toISOString() : null;
          const matches = j.id === job.id && jDateStr === jobDateStr;
          return matches ? { ...j, isFlagged: false, flaggedAt: null } : j;
        }));
      } else {
        // Flag the job via Redux
        await dispatch(flagJobForUser({ userId: selectedCandidateId, jobId: job.id, appliedAt: job.appliedAt })).unwrap();
        setFlaggedJobs(prev => {
          const newFlaggedJobs = new Set(prev);
          newFlaggedJobs.add(jobKey);
          return newFlaggedJobs;
        });
        // Update the job object in the jobs array
        setJobs(prev => prev.map(j => {
          const jDateStr = j.appliedAt ? new Date(j.appliedAt).toISOString() : null;
          const jobDateStr = job.appliedAt ? new Date(job.appliedAt).toISOString() : null;
          const matches = j.id === job.id && jDateStr === jobDateStr;
          return matches ? { ...j, isFlagged: true, flaggedAt: new Date().toISOString() } : j;
        }));
      }
    } catch (error) {
      console.error('Error toggling flag:', error);
      // You could add a toast notification here to show the error to the user
    }
  };

  const handleToggleDashboard = async (job: any) => {
    if (!selectedCandidateId) {
      console.error('No candidate selected for dashboard toggle');
      return;
    }

    try {
      // Check if job is already applied to by this candidate
      const hasApplied = job.appliedAt !== null;
      
      if (!hasApplied) {
        // Step 1: First apply the job to the candidate
        console.log('🔄 Step 1: Applying job to candidate first...');
        const today = new Date();
        const appliedDate = formatDateForAPI(today);
        
        try {
          await dispatch(addJobIdsForUser({
            userId: selectedCandidateId,
            jobIds: [job.id],
            date: appliedDate
          })).unwrap();
          
          console.log('✅ Step 1: Job applied to candidate successfully');
          
          // Refresh jobs to get updated application status from server
          console.log('🔄 Refreshing jobs to show updated application status...');
          await fetchJobsForUser(selectedCandidateId);
        } catch (error: any) {
          console.error('❌ Error applying job to candidate:', error);
          
          // Check if it's a duplicate assignment error
          if (error.message && error.message.includes('already assigned to this user')) {
            setNotification({
              open: true,
              message: `This job has already been assigned to the user on ${appliedDate}. Please select a different job or date.`,
              severity: 'warning'
            });
            return; // Exit early, don't proceed to dashboard step
          } else {
            // Generic error handling
            setNotification({
              open: true,
              message: `Failed to apply job: ${error.message || 'Unknown error'}`,
              severity: 'error'
            });
            return; // Exit early
          }
        }
        
        // Step 2: Now add to dashboard
        console.log('🔄 Step 2: Adding job to dashboard...');
        const newAppliedAt = today.toISOString();
        const newJobKey = `${job.id}_${newAppliedAt}`;
        await dispatch(addToDashboardForUser({ 
          userId: selectedCandidateId, 
          jobId: job.id, 
          appliedAt: newAppliedAt 
        })).unwrap();
        
        setDashboardJobs(prev => {
          const newDashboardJobs = new Set(prev);
          newDashboardJobs.add(newJobKey);
          return newDashboardJobs;
        });
        
        // Update the job object in the jobs array
        setJobs(prev => prev.map(j => {
          if (j.id === job.id) {
            return { ...j, isDashboard: true, dashboardAt: new Date().toISOString() };
          }
          return j;
        }));
        
        console.log('✅ Step 2: Job added to dashboard successfully');
        
        // Refresh jobs to show updated dashboard status
        console.log('🔄 Refreshing jobs to show updated dashboard status...');
        await fetchJobsForUser(selectedCandidateId);
        
      } else {
        // Job is already applied, just toggle dashboard status
        const jobKey = `${job.id}_${job.appliedAt}`;
        const isCurrentlyInDashboard = dashboardJobs.has(jobKey);
        
        if (isCurrentlyInDashboard) {
          // Remove from dashboard via Redux
          await dispatch(removeFromDashboardForUser({ userId: selectedCandidateId, jobId: job.id, appliedAt: job.appliedAt })).unwrap();
          setDashboardJobs(prev => {
            const newDashboardJobs = new Set(prev);
            newDashboardJobs.delete(jobKey);
            return newDashboardJobs;
          });
          // Update the job object in the jobs array
          setJobs(prev => prev.map(j => {
            const jDateStr = j.appliedAt ? new Date(j.appliedAt).toISOString() : null;
            const jobDateStr = job.appliedAt ? new Date(job.appliedAt).toISOString() : null;
            const matches = j.id === job.id && jDateStr === jobDateStr;
            return matches ? { ...j, isDashboard: false, dashboardAt: null } : j;
          }));
          
          // Refresh jobs to show updated dashboard status
          console.log('🔄 Refreshing jobs after removing from dashboard...');
          await fetchJobsForUser(selectedCandidateId);
        } else {
          // Add to dashboard via Redux
          await dispatch(addToDashboardForUser({ userId: selectedCandidateId, jobId: job.id, appliedAt: job.appliedAt })).unwrap();
          setDashboardJobs(prev => {
            const newDashboardJobs = new Set(prev);
            newDashboardJobs.add(jobKey);
            return newDashboardJobs;
          });
          // Update the job object in the jobs array
          setJobs(prev => prev.map(j => {
            const jDateStr = j.appliedAt ? new Date(j.appliedAt).toISOString() : null;
            const jobDateStr = job.appliedAt ? new Date(job.appliedAt).toISOString() : null;
            const matches = j.id === job.id && jDateStr === jobDateStr;
            return matches ? { ...j, isDashboard: true, dashboardAt: new Date().toISOString() } : j;
          }));
          
          // Refresh jobs to show updated dashboard status
          console.log('🔄 Refreshing jobs after adding to dashboard...');
          await fetchJobsForUser(selectedCandidateId);
        }
      }
    } catch (error) {
      console.error('Error toggling dashboard:', error);
      // You could add a toast notification here to show the error to the user
    }
  };

  const handleOpenAddJobModal = () => {
    // Only open modal if a candidate is selected
    if (!selectedCandidateId) {
      return;
    }
    
    setIsAddJobModalOpen(true);
    // Reset form
    setNewJob({
      date: formatDateForAPI(today), // Today's date in YYYY-MM-DD format
      url: '',
      category: ''
    });
  };

  const handleCloseAddJobModal = () => {
    setIsAddJobModalOpen(false);
    setNewJob({
      date: '',
      url: '',
      category: ''
    });
  };

  // Notification handlers
  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };

  const handleAddJobSubmit = async () => {
    // Validate form
    if (!newJob.date || !newJob.url || !newJob.category) {
      setNotification({
        open: true,
        message: 'Please fill in all fields',
        severity: 'error'
      });
      return;
    }

    if (!selectedCandidateId) {
      setNotification({
        open: true,
        message: 'Please select a candidate first',
        severity: 'error'
      });
      return;
    }

    // Validate URL format
    try {
      new URL(newJob.url.trim());
    } catch {
      setNotification({
        open: true,
        message: 'Please enter a valid URL',
        severity: 'error'
      });
      return;
    }

    setIsCreatingJob(true);
    setJobCreationProgress({
      isProcessing: true,
      progress: 0,
      currentStep: 'Preparing job creation...',
      status: 'processing'
    });

    try {
      console.log('🔄 Creating job from URL:', newJob.url);

      // Step 1: Create job from URL using job collection API
      setJobCreationProgress(prev => ({
        ...prev,
        progress: 20,
        currentStep: 'Processing job URL...'
      }));

      const payload = {
        date: newJob.date,
        category: newJob.category,
        jobUrls: [newJob.url.trim()],
        createdBy: backendUser?.user_id || backendUser?.sub || 'application_incharge' // Use current user (ApplicationIncharge) as creator
      };

      // Call the job collection API
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${API_BASE_URL}/api/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      setJobCreationProgress(prev => ({
        ...prev,
        progress: 60,
        currentStep: 'Job created successfully!'
      }));

      const result = await response.json();
      console.log('✅ Job creation result:', result);

      if (result.success) {
        // Check if new jobs were created
        if (result.data.insertedJobs && result.data.insertedJobs.length > 0) {
          // New job was created
          const createdJob = result.data.insertedJobs[0];
          
          // Step 2: Add the job ID to the selected user's assigned jobs via Redux
          setJobCreationProgress(prev => ({
            ...prev,
            progress: 80,
            currentStep: 'Assigning job to user...'
          }));

          try {
            await dispatch(addJobIdsForUser({
              userId: selectedCandidateId,
              jobIds: [createdJob.jobId],
              date: newJob.date
            })).unwrap();

            setJobCreationProgress(prev => ({
              ...prev,
              progress: 100,
              currentStep: 'Job added successfully!',
              status: 'completed'
            }));

            console.log('✅ Job successfully created and assigned to user:', {
              jobId: createdJob.jobId,
              userId: selectedCandidateId,
              jobTitle: createdJob.jobTitle,
              companyName: createdJob.companyName
            });

            // Refresh jobs to show the newly created and assigned job
            console.log('🔄 Refreshing jobs to show newly created job...');
            await fetchJobsForUser(selectedCandidateId);

            // Show notification that new job was created and assigned
            setNotification({
              open: true,
              message: `New job "${createdJob.jobTitle}" at ${createdJob.companyName} has been created and assigned to the user.`,
              severity: 'success'
            });
          } catch (error: any) {
            console.error('❌ Error assigning created job to user:', error);
            
            setJobCreationProgress(prev => ({
              ...prev,
              progress: 100,
              currentStep: 'Job created but assignment failed',
              status: 'error'
            }));

            // Check if it's a duplicate assignment error
            if (error.message && error.message.includes('already assigned to this user')) {
              setNotification({
                open: true,
                message: `Job "${createdJob.jobTitle}" was created but is already assigned to the user on ${newJob.date}.`,
                severity: 'warning'
              });
            } else {
              setNotification({
                open: true,
                message: `Job "${createdJob.jobTitle}" was created but failed to assign to user: ${error.message || 'Unknown error'}`,
                severity: 'error'
              });
            }
          }

        } else if (result.data.existingJobs && result.data.existingJobs.length > 0) {
          // Job already exists (URL duplicate), just assign it to the user
          const existingJob = result.data.existingJobs[0];
          
          setJobCreationProgress(prev => ({
            ...prev,
            progress: 80,
            currentStep: 'Assigning existing job to user...'
          }));

          try {
            await dispatch(addJobIdsForUser({
              userId: selectedCandidateId,
              jobIds: [existingJob.jobId],
              date: newJob.date
            })).unwrap();

            setJobCreationProgress(prev => ({
              ...prev,
              progress: 100,
              currentStep: 'Existing job assigned successfully!',
              status: 'completed'
            }));

            console.log('✅ Existing job successfully assigned to user:', {
              jobId: existingJob.jobId,
              userId: selectedCandidateId,
              jobTitle: existingJob.jobTitle,
              companyName: existingJob.companyName
            });

            // Refresh jobs to show the assigned existing job
            console.log('🔄 Refreshing jobs to show assigned existing job...');
            await fetchJobsForUser(selectedCandidateId);

            // Show notification that existing job was assigned
            setNotification({
              open: true,
              message: `Existing job "${existingJob.jobTitle}" at ${existingJob.companyName} has been assigned to the user.`,
              severity: 'info'
            });
          } catch (error: any) {
            console.error('❌ Error assigning existing job to user:', error);
            
            setJobCreationProgress(prev => ({
              ...prev,
              progress: 100,
              currentStep: 'Assignment failed',
              status: 'error'
            }));

            // Check if it's a duplicate assignment error
            if (error.message && error.message.includes('already assigned to this user')) {
              setNotification({
                open: true,
                message: `Job "${existingJob.jobTitle}" is already assigned to the user on ${newJob.date}.`,
                severity: 'warning'
              });
            } else {
              setNotification({
                open: true,
                message: `Failed to assign existing job "${existingJob.jobTitle}": ${error.message || 'Unknown error'}`,
                severity: 'error'
              });
            }
          }

        } else if (result.data.contentDuplicateDetails && result.data.contentDuplicateDetails.length > 0) {
          // Job is a content duplicate, assign the existing similar job
          const contentDuplicate = result.data.contentDuplicateDetails[0];
          const existingJob = contentDuplicate.existingJob;
          
          setJobCreationProgress(prev => ({
            ...prev,
            progress: 80,
            currentStep: 'Assigning similar job to user...'
          }));

          await dispatch(addJobIdsForUser({
            userId: selectedCandidateId,
            jobIds: [existingJob.jobId],
            date: newJob.date
          })).unwrap();

          setJobCreationProgress(prev => ({
            ...prev,
            progress: 100,
            currentStep: 'Similar job assigned successfully!',
            status: 'completed'
          }));

          console.log('✅ Similar job successfully assigned to user:', {
            jobId: existingJob.jobId,
            userId: selectedCandidateId,
            jobTitle: existingJob.jobTitle,
            companyName: existingJob.companyName,
            reason: contentDuplicate.reason
          });

          // Show notification that similar job was assigned
          setNotification({
            open: true,
            message: `Similar job "${existingJob.jobTitle}" at ${existingJob.companyName} has been assigned to the user. (${contentDuplicate.reason})`,
            severity: 'info'
          });

        } else {
          // No jobs were created, existing, or found as duplicates
          throw new Error(`No jobs found in response. Response data: ${JSON.stringify(result.data)}`);
        }

        // Step 3: Refresh the jobs list for the user
        setTimeout(async () => {
          await fetchJobsForUser(selectedCandidateId);
          handleCloseAddJobModal();
          setIsCreatingJob(false);
          setJobCreationProgress({
            isProcessing: false,
            progress: 0,
            currentStep: '',
            status: 'idle'
          });
        }, 1000);

      } else {
        throw new Error('Failed to create job from URL');
      }

    } catch (error: any) {
      console.error('❌ Error creating job:', error);
      setJobCreationProgress(prev => ({
        ...prev,
        progress: 0,
        currentStep: `Error: ${error.message}`,
        status: 'error'
      }));
      
      setTimeout(() => {
        setIsCreatingJob(false);
        setJobCreationProgress({
          isProcessing: false,
          progress: 0,
          currentStep: '',
          status: 'idle'
        });
      }, 3000);
    }
  };

  const handleNewJobChange = (field: string, value: string) => {
    setNewJob(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCloseResumeModal = () => {
    setIsResumeModalOpen(false);
    setSelectedJobForResume(null);
    setExtraKeywords('');
    setIsCreatingResume(false);
    setSelectedProfileId(''); // Reset selected profile
  };

  const handleCreateResume = async () => {
    if (!selectedJobForResume || !selectedCandidateId) {
      setNotification({
        open: true,
        message: 'Please select a job and candidate',
        severity: 'error'
      });
      return;
    }
    
    if (!selectedProfileId) {
      setNotification({
        open: true,
        message: 'Please select a profile for resume generation',
        severity: 'warning'
      });
      return;
    }
    
    setIsCreatingResume(true);
    
    // Get the selected profile data
    const selectedProfile = profiles.find((p: any) => p._id === selectedProfileId);
    
    console.log('Creating tailored resume with:', {
      job: selectedJobForResume,
      candidateId: selectedCandidateId,
      profile: selectedProfile,
      extraKeywords
    });
    
    // TODO: Call actual LLM API with JD + Profile data (summary, skills, experience)
    // The LLM will receive:
    // {
    //   jobDescription: selectedJobForResume,
    //   profile: {
    //     profileType: selectedProfile.profileType,
    //     summary: selectedProfile.summary,
    //     skills: selectedProfile.skills,
    //     experience: selectedProfile.experience
    //   },
    //   extraKeywords: extraKeywords
    // }
    
    // Simulate LLM processing time
    setTimeout(() => {
      setIsCreatingResume(false);
      setNotification({
        open: true,
        message: `ATS-friendly resume created successfully using ${selectedProfile?.profileType} profile! The resume includes summary, skills, and experience tailored to the job requirements.`,
        severity: 'success'
      });
      handleCloseResumeModal();
    }, 3000);
  };
  

  return (
    <Box sx={{ p: 3, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontFamily: "Rotunda Regular, sans-serif",
            fontWeight: 700, 
            color: theme.palette.text.primary, 
            mb: 1 
          }}
        >
          Apply Jobs for Candidates
        </Typography>
        <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
          Select a candidate and apply for jobs.
        </Typography>
      </Box>

      {/* Controls Card */}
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
          Filters & Controls
        </Typography>
          
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: selectedCandidateId ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)' }, gap: 3 }}>
            {/* Candidate Selection */}
            <FormControl fullWidth>
              <InputLabel>Select Candidate</InputLabel>
              <Select
                value={selectedCandidateId}
                label="Select Candidate"
                onChange={(e) => handleCandidateChange(e.target.value as string)}
                disabled={isLoadingCandidates}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
                renderValue={(value) => {
                  if (!value) return '';
                  const candidate = candidates.find((c: any) => c.id === value);
                  return candidate ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar src={candidate.avatar} sx={{ width: 28, height: 28 }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {candidate.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {candidate.email}
                        </Typography>
                      </Box>
                    </Box>
                  ) : '';
                }}
              >
                <MenuItem value="">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, opacity: 0.6, py: 1 }}>
                    <User size={20} />
                    <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                      {isLoadingCandidates ? 'Loading candidates...' : 'Choose a candidate...'}
                    </Typography>
                  </Box>
                </MenuItem>
                {isLoadingCandidates ? (
                  <MenuItem disabled>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      <CircularProgress 
                        size={20} 
                        thickness={4}
                        sx={{ color: theme.palette.primary.main }} 
                      />
                      <Typography variant="body2">Loading candidates...</Typography>
                    </Box>
                  </MenuItem>
                ) : candidatesError ? (
                  <MenuItem disabled>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      <Typography variant="body2" color="error">
                        Error loading candidates: {candidatesError}
                      </Typography>
                    </Box>
                  </MenuItem>
                ) : (
                  candidates.map((candidate: any) => (
                  <MenuItem key={candidate.id} value={candidate.id} sx={{ py: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      <Avatar 
                        src={candidate.avatar} 
                        sx={{ 
                          width: 40, 
                          height: 40,
                          border: `2px solid ${theme.palette.primary.main}`
                        }} 
                      />
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.95rem', mb: 0.5 }}>
                          {candidate.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                          {candidate.email}
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                  ))
                )}
              </Select>
            </FormControl>

            {/* Date Selection - Always available */}
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                label="Filter by Job Date"
                  value={selectedDate}
                  onChange={handleDateChange}
                  minDate={sevenDaysAgo}
                  maxDate={today}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                    placeholder: "Select date to filter (clear to show all)",
                    helperText: selectedDate ? "Showing jobs applied/created on selected date" : "Showing all jobs",
                      sx: {
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                        }
                      }
                  },
                  actionBar: {
                    actions: ['clear', 'cancel', 'accept']
                    }
                  }}
                />
              </LocalizationProvider>

            {/* Category Filter */}
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={selectedCategory}
                label="Category"
                onChange={(e) => handleCategoryChange(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="Technology">Technology</MenuItem>
                <MenuItem value="Finance">Finance</MenuItem>
                <MenuItem value="Healthcare">Healthcare</MenuItem>
                <MenuItem value="Education">Education</MenuItem>
                <MenuItem value="Marketing">Marketing</MenuItem>
                <MenuItem value="Sales">Sales</MenuItem>
                <MenuItem value="Operations">Operations</MenuItem>
                <MenuItem value="Design">Design</MenuItem>
                <MenuItem value="Data Analytics">Data Analytics</MenuItem>
                <MenuItem value="Engineering">Engineering</MenuItem>
                <MenuItem value="data analyst">Data Analyst</MenuItem>
                <MenuItem value="data engineer">Data Engineer</MenuItem>
                <MenuItem value="data scientist">Data Scientist</MenuItem>
                <MenuItem value="ai/ml">AI/ML</MenuItem>
                <MenuItem value="software engineer">Software Engineer</MenuItem>
                <MenuItem value="full stack">Full Stack</MenuItem>
                <MenuItem value="devops">DevOps</MenuItem>
                <MenuItem value="cybersecurity">Cybersecurity</MenuItem>
              </Select>
            </FormControl>

            {/* Created By Filter */}
            <FormControl fullWidth>
              <InputLabel>Created By</InputLabel>
              <Select
                value={createdByFilter}
                label="Created By"
                onChange={(e) => handleCreatedByFilterChange(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="job_collector">Job Collector</MenuItem>
                <MenuItem value="user">User</MenuItem>
              </Select>
            </FormControl>
          </Box>
          
          {/* Selected Candidate Display */}
          {selectedCandidateId && (
            <Box sx={{ 
              mt: 3, 
              p: 3, 
              borderRadius: 2, 
              background: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)', 
              border: `1px solid ${theme.palette.info.light}`,
              display: 'flex',
              alignItems: 'center',
              gap: 3
            }}>
              <Avatar 
                src={selectedCandidate?.avatar} 
                sx={{ 
                  width: 60, 
                  height: 60,
                  border: `3px solid ${theme.palette.info.main}`
                }} 
              />
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.info.dark, mb: 0.5 }}>
                  {selectedCandidate?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                  {selectedCandidate?.email}
                </Typography>
                <Chip 
                  label="Candidate" 
                  size="small" 
                  sx={{ 
                    background: theme.palette.info.main, 
                    color: 'white',
                    fontWeight: 500
                  }}
                />
              </Box>
            </Box>
          )}

           {/* Info Text */}
           <Typography variant="body2" color="text.secondary" sx={{ mt: 2, fontStyle: 'italic' }}>
             {selectedCandidateId && selectedDate
              ? `Showing jobs applied/created by candidate on: ${selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'short', 
                  month: 'short', 
                  day: 'numeric',
                  year: 'numeric'
                })} `
              : selectedCandidateId 
                ? 'Showing all jobs applied to by candidate and available job_collector jobs (all dates)'
                : selectedDate
                  ? `Showing jobs posted on: ${selectedDate.toLocaleDateString('en-US', { 
                      weekday: 'short', 
                      month: 'short', 
                      day: 'numeric',
                      year: 'numeric'
                    })}`
                  : 'Showing all jobs from backend'
             }
           </Typography>
      </StyledCard>

      {/* Jobs Table */}
      <StyledCard sx={{ p: 4, background: 'white' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography 
            variant="h4"
            sx={{ 
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 700
            }}
          >
            {selectedCandidateId 
              ? `Available Jobs (${filteredJobs.length})`
              : `Available Jobs (${filteredJobs.length})`
            }
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Tooltip title="Refresh jobs data" arrow>
              <IconButton
                onClick={() => {
                  if (selectedCandidateId) {
                    fetchJobsForUser(selectedCandidateId);
                  } else {
                    fetchAllJobs();
                  }
                }}
                disabled={isLoadingJobs || isLoadingJobsWithApplications}
                sx={{
                  color: theme.palette.primary.main,
                  '&:hover': {
                    backgroundColor: theme.palette.primary.light,
                    color: 'white'
                  }
                }}
              >
                <RefreshCw size={18} />
              </IconButton>
            </Tooltip>
          {selectedCandidateId && (
            <Tooltip 
              title="Add a new job for the selected candidate"
              arrow
            >
              <span>
                <Button
                  variant="contained"
                  startIcon={<Plus size={18} />}
                  onClick={handleOpenAddJobModal}
                  sx={{
                    background: theme.palette.success.main,
                    '&:hover': { 
                      background: theme.palette.success.dark,
                      transform: 'translateY(-1px)',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                    },
                    px: 3,
                    py: 1,
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    borderRadius: 2,
                    transition: 'all 0.2s ease-in-out'
                  }}
                >
                  Add Job
                </Button>
              </span>
            </Tooltip>
          )}
          </Box>
        </Box>

        {/* Search and Filter Bar */}
        <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField
            fullWidth
            placeholder="Search for job ID, title or company name"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <Box sx={{ display: 'flex', alignItems: 'center', mr: 1, color: theme.palette.text.secondary }}>
                  <Search size={20} />
                </Box>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                backgroundColor: theme.palette.grey[50],
                '&:hover': {
                  backgroundColor: theme.palette.grey[100],
                },
                '&.Mui-focused': {
                  backgroundColor: 'white',
                  boxShadow: `0 0 0 2px ${theme.palette.primary.main}20`,
                },
              },
              '& .MuiInputBase-input': {
                fontSize: '1rem',
                fontWeight: 500,
                '&::placeholder': {
                  color: theme.palette.text.secondary,
                  opacity: 0.8,
                },
              },
            }}
          />
          {selectedCandidateId && (
            <FormControl sx={{ minWidth: 180 }}>
              <InputLabel>Filter by Status</InputLabel>
              <Select
                value={savedFilter}
                label="Filter by Status"
                onChange={(e) => handleSavedFilterChange(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    backgroundColor: theme.palette.grey[50],
                    '&:hover': {
                      backgroundColor: theme.palette.grey[100],
                    },
                    '&.Mui-focused': {
                      backgroundColor: 'white',
                      boxShadow: `0 0 0 2px ${theme.palette.primary.main}20`,
                    },
                  },
                }}
              >
                <MenuItem value="all">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ 
                      width: 12, 
                      height: 12, 
                      borderRadius: '50%', 
                      backgroundColor: theme.palette.grey[400] 
                    }} />
                    <Typography variant="body2">All Jobs</Typography>
                  </Box>
                </MenuItem>
                <MenuItem value="saved">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ 
                      width: 12, 
                      height: 12, 
                      borderRadius: '50%', 
                      backgroundColor: theme.palette.success.main 
                    }} />
                    <Typography variant="body2">Saved Jobs</Typography>
                    <Chip 
                      label={savedJobs.size} 
                      size="small" 
                      sx={{ 
                        ml: 'auto',
                        backgroundColor: theme.palette.success.light,
                        color: theme.palette.success.dark,
                        fontSize: '0.75rem',
                        height: 20
                      }} 
                    />
                  </Box>
                </MenuItem>
                <MenuItem value="unsaved">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ 
                      width: 12, 
                      height: 12, 
                      borderRadius: '50%', 
                      backgroundColor: theme.palette.warning.main 
                    }} />
                    <Typography variant="body2">Unsaved Jobs</Typography>
                    <Chip 
                      label={jobs.length - savedJobs.size} 
                      size="small" 
                      sx={{ 
                        ml: 'auto',
                        backgroundColor: theme.palette.warning.light,
                        color: theme.palette.warning.dark,
                        fontSize: '0.75rem',
                        height: 20
                      }} 
                    />
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>
          )}
        </Box>
          
          <TableContainer 
            component={Paper} 
            sx={{ 
              borderRadius: 2, 
              boxShadow: 'none', 
              border: `1px solid ${theme.palette.grey[200]}`,
              maxHeight: '70vh', // Set maximum height for scrolling
              overflow: 'auto' // Enable scrolling
            }}
          >
            <Table sx={{ minWidth: 650 }}>
              <TableHead sx={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: theme.palette.grey[50] }}>
                <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>Job ID</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>Title</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>Company</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Category</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Date</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary, pr: 2 }} align="center">Created By</TableCell>
                  {!selectedCandidateId && (
                    <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Applications</TableCell>
                  )}
                  {selectedCandidateId && (
                    <>
                      <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Flag</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Save Job</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Add to dashboard</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Create Resume</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary, pl: 4 }}>Job URL</TableCell>
                    </>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {!selectedCandidateId && isLoadingJobsWithApplications ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                        <CircularProgress 
                          size={60} 
                          thickness={4}
                          sx={{ color: theme.palette.primary.main, mb: 2 }} 
                        />
                        <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.text.primary }}>
                          Loading all jobs...
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Fetching job applications from the server
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : !selectedCandidateId && jobsError ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <Typography variant="h6" color="error">
                        Error loading jobs: {jobsError}
                      </Typography>
                      <Typography variant="body2" color="text.disabled" sx={{ mt: 1 }}>
                        Please try again or contact support
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : !selectedCandidateId && paginatedJobs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <Typography variant="h6" color="text.secondary">
                        No jobs found
                      </Typography>
                      <Typography variant="body2" color="text.disabled">
                        No jobs are available in the system
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : selectedCandidateId && isLoadingJobs ? (
                   <TableRow>
                     <TableCell colSpan={11} align="center" sx={{ py: 8 }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                        <CircularProgress 
                          size={60} 
                          thickness={4}
                          sx={{ color: theme.palette.primary.main, mb: 2 }} 
                        />
                        <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.text.primary }}>
                          Loading jobs for {selectedCandidate?.name}...
                         </Typography>
                         <Typography variant="body2" color="text.secondary">
                          Fetching job applications
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                 ) : selectedCandidateId && jobsError ? (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
                      <Typography variant="h6" color="error">
                        Error loading jobs: {jobsError}
                         </Typography>
                      <Typography variant="body2" color="text.disabled" sx={{ mt: 1 }}>
                        Please try selecting the candidate again
                      </Typography>
                     </TableCell>
                   </TableRow>
                 ) : selectedCandidateId && paginatedJobs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
                      <Typography variant="h6" color="text.secondary">
                        No jobs found for {selectedCandidate?.name}
                      </Typography>
                      <Typography variant="body2" color="text.disabled">
                        No job IDs have been assigned to this candidate yet
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedJobs.map((job, index) => {
                    const rowKey = selectedCandidateId ? `${job.id}_${job.appliedAt || 'not_applied'}_${index}` : job.id;
                    // Debug logging for key generation
                    if (index < 3) { // Only log first 3 for debugging
                      console.log(`🔑 Row key for job ${job.id}:`, rowKey, 'appliedAt:', job.appliedAt);
                    }
                    return (
                    <TableRow key={rowKey} hover sx={{ '&:hover': { backgroundColor: theme.palette.grey[50] } }}>
                      <TableCell sx={{ py: 2 }}>
                        <Chip 
                          label={job.id} 
                          size="small" 
                          variant="outlined"
                          sx={{ 
                            fontFamily: 'monospace',
                            fontSize: '0.875rem',
                            height: 28,
                            fontWeight: 600
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ py: 2 }}>
                        <Typography variant="body1" sx={{ fontWeight: 700, color: theme.palette.text.primary, fontSize: '0.95rem' }}>
                          {job.title}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 2 }}>
                        <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                          {job.company}
                        </Typography>
                      </TableCell>
                      <TableCell align="center" sx={{ py: 2 }}>
                        <Chip 
                          label={job.category} 
                          size="small" 
                          color="primary"
                          variant="outlined"
                          sx={{ fontSize: '0.875rem', height: 28, fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell align="center" sx={{ py: 2 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                          {job.appliedAt 
                            ? new Date(job.appliedAt).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric', 
                                year: 'numeric' 
                              })
                            : job.date 
                              ? new Date(job.date).toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric', 
                                  year: 'numeric' 
                                })
                              : 'N/A'
                          }
                        </Typography>
                      </TableCell>
                      <TableCell align="center" sx={{ py: 2 }}>
                        <Chip 
                          label={job.job_creation_type === 'user' ? 'User' : 'Job Collector'}
                          size="small"
                          sx={{
                            backgroundColor: job.job_creation_type === 'user' 
                              ? theme.palette.success.light 
                              : theme.palette.primary.light,
                            color: job.job_creation_type === 'user' 
                              ? theme.palette.success.dark 
                              : theme.palette.primary.dark,
                            fontWeight: 600,
                            fontSize: '0.8rem',
                            height: 26,
                            minWidth: 100
                          }}
                        />
                      </TableCell>
                      {!selectedCandidateId && (
                        <TableCell align="center" sx={{ py: 2 }}>
                          <Chip 
                            label={`${job.applicationCount} ${job.applicationCount === 1 ? 'Application' : 'Applications'}`}
                            size="small"
                            sx={{
                              backgroundColor: theme.palette.info.light,
                              color: theme.palette.info.dark,
                              fontWeight: 600,
                              fontSize: '0.875rem'
                            }}
                          />
                        </TableCell>
                      )}
                      {selectedCandidateId && (
                        <>
                          <TableCell align="center" sx={{ py: 2 }}>
                            <Button
                              variant={flaggedJobs.has(`${job.id}_${job.appliedAt}`) ? "contained" : "outlined"}
                              size="small" 
                              onClick={() => handleToggleFlag(job)}
                              startIcon={<Flag size={16} />}
                              sx={{
                                textTransform: 'none',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                px: 1.5,
                                py: 0.5,
                                minWidth: 80,
                                backgroundColor: flaggedJobs.has(`${job.id}_${job.appliedAt}`) ? theme.palette.error.main : 'transparent',
                                color: flaggedJobs.has(`${job.id}_${job.appliedAt}`) ? 'white' : theme.palette.error.main,
                                borderColor: theme.palette.error.main,
                                '&:hover': {
                                  backgroundColor: flaggedJobs.has(`${job.id}_${job.appliedAt}`) ? theme.palette.error.dark : theme.palette.error.light,
                                  borderColor: theme.palette.error.dark,
                                }
                              }}
                            >
                              {flaggedJobs.has(`${job.id}_${job.appliedAt}`) ? 'Flagged' : 'Flag'}
                            </Button>
                          </TableCell>
                          <TableCell align="center" sx={{ py: 2 }}>
                            <Button
                              variant={savedJobs.has(`${job.id}_${job.appliedAt}`) ? "contained" : "outlined"}
                              size="small"
                              onClick={() => handleToggleSave(job)}
                              sx={{
                                background: savedJobs.has(`${job.id}_${job.appliedAt}`) ? theme.palette.success.main : 'transparent',
                                color: savedJobs.has(`${job.id}_${job.appliedAt}`) ? 'white' : theme.palette.text.primary,
                                borderColor: savedJobs.has(`${job.id}_${job.appliedAt}`) ? theme.palette.success.main : theme.palette.grey[400],
                                '&:hover': { 
                                  background: savedJobs.has(`${job.id}_${job.appliedAt}`) ? theme.palette.success.dark : theme.palette.grey[100],
                                  borderColor: savedJobs.has(`${job.id}_${job.appliedAt}`) ? theme.palette.success.dark : theme.palette.grey[600],
                                  transform: 'translateY(-1px)',
                                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                                },
                                minWidth: 'auto',
                                px: 2,
                                py: 0.5,
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                borderRadius: 2,
                                transition: 'all 0.2s ease-in-out'
                              }}
                            >
                              {savedJobs.has(`${job.id}_${job.appliedAt}`) ? 'Saved' : 'Save Job'}
                            </Button>
                          </TableCell>
                          <TableCell align="center" sx={{ py: 2 }}>
                            <Tooltip 
                              title={job.appliedAt === null 
                                ? "Apply job and add to dashboard" 
                                : dashboardJobs.has(`${job.id}_${job.appliedAt}`) 
                                  ? "Remove from dashboard" 
                                  : "Add to dashboard"
                              } 
                              arrow
                            >
                              <IconButton
                                size="small"
                                onClick={() => handleToggleDashboard(job)}
                                sx={{
                                  background: dashboardJobs.has(`${job.id}_${job.appliedAt}`) ? theme.palette.primary.main : theme.palette.grey[100],
                                  color: dashboardJobs.has(`${job.id}_${job.appliedAt}`) ? 'white' : theme.palette.text.secondary,
                                  '&:hover': { 
                                    background: dashboardJobs.has(`${job.id}_${job.appliedAt}`) ? theme.palette.primary.dark : theme.palette.primary.main,
                                    color: 'white',
                                    transform: 'translateY(-1px)',
                                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                                  },
                                  width: 32,
                                  height: 32,
                                  borderRadius: 2,
                                  transition: 'all 0.2s ease-in-out'
                                }}
                              >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <LayoutDashboard size={12} />
                                  {dashboardJobs.has(`${job.id}_${job.appliedAt}`) ? null : <Plus size={10} />}
                                </Box>
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                          <TableCell align="center" sx={{ py: 2 }}>
                            <Button
                              variant="contained"
                              size="small"
                              onClick={() => handleApplyJob(job)}
                              sx={{
                                background: theme.palette.primary.main,
                                '&:hover': { 
                                  background: theme.palette.primary.dark,
                                  transform: 'translateY(-1px)',
                                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                                },
                                minWidth: 'auto',
                                px: 2.5,
                                py: 0.75,
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                borderRadius: 2,
                                transition: 'all 0.2s ease-in-out'
                              }}
                            >
                              Create Resume
                            </Button>
                          </TableCell>
                          <TableCell sx={{ py: 2 }}>
                            <Button
                              size="small"
                              startIcon={<ExternalLink size={16} />}
                              onClick={() => window.open(job.url, '_blank')}
                              sx={{ 
                                textTransform: 'none',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                px: 1.5,
                                py: 0.5
                              }}
                            >
                              View Job
                            </Button>
                          </TableCell>
                        </>
                      )}
                    </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
          
      </StyledCard>

      {/* Add Job Modal */}
      <Dialog 
        open={isAddJobModalOpen} 
        onClose={handleCloseAddJobModal}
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
          Add New Job
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Progress Display */}
            {jobCreationProgress.isProcessing && (
              <Box sx={{ 
                p: 2, 
                borderRadius: 2, 
                backgroundColor: theme.palette.grey[50],
                border: `1px solid ${theme.palette.grey[200]}`
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                  <CircularProgress 
                    size={20} 
                    sx={{ color: theme.palette.primary.main }}
                  />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {jobCreationProgress.currentStep}
                  </Typography>
                </Box>
                <Box sx={{ 
                  width: '100%', 
                  height: 4, 
                  backgroundColor: theme.palette.grey[200], 
                  borderRadius: 2,
                  overflow: 'hidden'
                }}>
                  <Box sx={{
                    width: `${jobCreationProgress.progress}%`,
                    height: '100%',
                    backgroundColor: jobCreationProgress.status === 'error' 
                      ? theme.palette.error.main 
                      : theme.palette.primary.main,
                    transition: 'width 0.3s ease'
                  }} />
                </Box>
                <Typography variant="caption" sx={{ color: theme.palette.text.secondary, mt: 1, display: 'block' }}>
                  {jobCreationProgress.progress}% complete
                </Typography>
              </Box>
            )}

            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Select Date"
                value={newJob.date ? new Date(newJob.date) : null}
                onChange={(newDate) => {
                  handleNewJobChange('date', newDate ? formatDateForAPI(newDate) : '');
                }}
                minDate={sevenDaysAgo}
                maxDate={today}
                disabled={isCreatingJob}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    sx: {
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      }
                    }
                  }
                }}
              />
            </LocalizationProvider>
            <TextField
              fullWidth
              label="Job URL"
              placeholder="https://example.com/job-posting"
              value={newJob.url}
              onChange={(e) => handleNewJobChange('url', e.target.value)}
              disabled={isCreatingJob}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
            />
            <FormControl fullWidth disabled={isCreatingJob}>
              <InputLabel>Category</InputLabel>
              <Select
                value={newJob.category}
                label="Category"
                onChange={(e) => handleNewJobChange('category', e.target.value)}
                sx={{
                  borderRadius: 2
                }}
              >
                <MenuItem value="Technology">Technology</MenuItem>
                <MenuItem value="Finance">Finance</MenuItem>
                <MenuItem value="Healthcare">Healthcare</MenuItem>
                <MenuItem value="Education">Education</MenuItem>
                <MenuItem value="Marketing">Marketing</MenuItem>
                <MenuItem value="Sales">Sales</MenuItem>
                <MenuItem value="Operations">Operations</MenuItem>
                <MenuItem value="Design">Design</MenuItem>
                <MenuItem value="Data Analytics">Data Analytics</MenuItem>
                <MenuItem value="Engineering">Engineering</MenuItem>
                <MenuItem value="data analyst">Data Analytics</MenuItem>
                <MenuItem value="data engineer">Data Engineer</MenuItem>
                <MenuItem value="ai/ml">AI/ML</MenuItem>
                <MenuItem value="full stack">Full Stack</MenuItem>
                <MenuItem value="data scientist">Data Scientist</MenuItem>
                <MenuItem value="software engineer">Software Engineer</MenuItem>
                <MenuItem value="devops">DevOps</MenuItem>
                <MenuItem value="cybersecurity">Cybersecurity</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button 
            onClick={handleCloseAddJobModal}
            disabled={isCreatingJob}
            sx={{ 
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleAddJobSubmit}
            disabled={isCreatingJob}
            variant="contained"
            startIcon={isCreatingJob ? <CircularProgress size={16} color="inherit" /> : <Plus size={16} />}
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { 
                background: theme.palette.primary.dark,
                transform: isCreatingJob ? 'none' : 'translateY(-1px)',
                boxShadow: isCreatingJob ? 'none' : '0 4px 12px rgba(0, 0, 0, 0.15)'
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
            {isCreatingJob ? 'Creating Job...' : 'Add Job'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Resume Creation Modal */}
      <Dialog 
        open={isResumeModalOpen} 
        onClose={handleCloseResumeModal}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            minHeight: '80vh'
          }
        }}
      >
        <DialogTitle sx={{ 
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2,
          borderBottom: `1px solid ${theme.palette.grey[200]}`
        }}>
          Create Tailored Resume
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          {selectedJobForResume && selectedCandidateId && (
            <Box sx={{ display: 'flex', minHeight: '60vh' }}>
              {/* Left Side - Profile Selection & Data */}
              <Box sx={{ 
                flex: 1, 
                p: 3, 
                borderRight: `1px solid ${theme.palette.grey[200]}`,
                backgroundColor: theme.palette.grey[50],
                maxHeight: '70vh',
                overflowY: 'auto'
              }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                  Select Profile
                </Typography>
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Avatar 
                      src={selectedCandidate?.avatar} 
                      sx={{ width: 50, height: 50 }}
                    />
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {selectedCandidate?.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {selectedCandidate?.email}
                      </Typography>
                    </Box>
                  </Box>
                  
                  {/* Profile Dropdown */}
                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Choose Profile</InputLabel>
                    <Select
                      value={selectedProfileId}
                      label="Choose Profile"
                      onChange={(e) => setSelectedProfileId(e.target.value)}
                      disabled={isLoadingProfiles || profiles.length === 0}
                      sx={{
                        backgroundColor: 'white',
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                        }
                      }}
                    >
                      <MenuItem value="">
                        <Typography variant="body2" sx={{ fontStyle: 'italic', color: theme.palette.text.secondary }}>
                          {isLoadingProfiles ? 'Loading profiles...' : profiles.length === 0 ? 'No profiles available' : 'Select a profile...'}
                        </Typography>
                      </MenuItem>
                      {profiles.map((profile: any) => (
                        <MenuItem key={profile._id} value={profile._id}>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {profile.profileType}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Updated: {new Date(profile.updatedAt || profile.createdAt || '').toLocaleDateString()}
                            </Typography>
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  
                  {profiles.length === 0 && !isLoadingProfiles && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                      No profiles found for this candidate. Please create a profile first.
                    </Alert>
                  )}
                </Box>

                {/* Show selected profile data */}
                {selectedProfileId && profiles.find((p: any) => p._id === selectedProfileId) && (
                  <>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                      Profile Summary
                    </Typography>
                    <Typography variant="body2" sx={{ 
                      lineHeight: 1.6, 
                      color: theme.palette.text.primary,
                      backgroundColor: 'white',
                      p: 2,
                      borderRadius: 2,
                      border: `1px solid ${theme.palette.grey[200]}`,
                      mb: 3,
                      whiteSpace: 'pre-wrap'
                    }}>
                      {profiles.find((p: any) => p._id === selectedProfileId)?.summary}
                    </Typography>

                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                      Skills
                    </Typography>
                    <Typography variant="body2" sx={{ 
                      lineHeight: 1.6, 
                      color: theme.palette.text.primary,
                      backgroundColor: 'white',
                      p: 2,
                      borderRadius: 2,
                      border: `1px solid ${theme.palette.grey[200]}`,
                      mb: 3,
                      whiteSpace: 'pre-wrap'
                    }}>
                      {profiles.find((p: any) => p._id === selectedProfileId)?.skills}
                    </Typography>

                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                      Professional Experience
                    </Typography>
                    <Typography variant="body2" sx={{ 
                      lineHeight: 1.6, 
                      color: theme.palette.text.primary,
                      backgroundColor: 'white',
                      p: 2,
                      borderRadius: 2,
                      border: `1px solid ${theme.palette.grey[200]}`,
                      whiteSpace: 'pre-wrap'
                    }}>
                      {profiles.find((p: any) => p._id === selectedProfileId)?.experience}
                    </Typography>
                  </>
                )}
              </Box>

              {/* Right Side - Job Description */}
              <Box sx={{ flex: 1, p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                  Job Description
                </Typography>
                <Card sx={{ 
                  p: 3, 
                  backgroundColor: 'white',
                  border: `1px solid ${theme.palette.grey[200]}`,
                  borderRadius: 2,
                  mb: 3
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Box sx={{ 
                      width: 12, 
                      height: 12, 
                      borderRadius: '50%', 
                      backgroundColor: theme.palette.primary.main 
                    }} />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {selectedJobForResume.title}
                    </Typography>
                  </Box>
                  <Typography variant="body1" sx={{ fontWeight: 500, color: theme.palette.text.secondary, mb: 2 }}>
                    {selectedJobForResume.company}
                  </Typography>
                  <Typography variant="body2" sx={{ lineHeight: 1.6, color: theme.palette.text.primary }}>
                    We are looking for a {selectedJobForResume.title.toLowerCase()} to join our team. 
                    The ideal candidate will have experience in {selectedJobForResume.category} 
                    and be passionate about delivering high-quality solutions. You will work with cross-functional teams 
                    to develop innovative solutions and drive business growth.
                  </Typography>
                  <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip label={selectedJobForResume.category} size="small" color="primary" variant="outlined" />
                    <Chip label={selectedJobForResume.id} size="small" variant="outlined" />
                  </Box>
                </Card>

                {/* Extra Keywords Field */}
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                  Additional Keywords & Notes
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  placeholder="Add any specific keywords, skills, or notes you'd like to emphasize in your resume..."
                  value={extraKeywords}
                  onChange={(e) => setExtraKeywords(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      backgroundColor: 'white',
                      '&:hover': {
                        backgroundColor: theme.palette.grey[50],
                      },
                      '&.Mui-focused': {
                        backgroundColor: 'white',
                        boxShadow: `0 0 0 2px ${theme.palette.primary.main}20`,
                      },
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
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 2, borderTop: `1px solid ${theme.palette.grey[200]}` }}>
          <Button 
            onClick={handleCloseResumeModal}
            sx={{ 
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleCreateResume}
            variant="contained"
            disabled={isCreatingResume}
            startIcon={isCreatingResume ? <CircularProgress size={20} color="inherit" /> : null}
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { 
                background: theme.palette.primary.dark,
                transform: 'translateY(-1px)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
              },
              '&:disabled': {
                background: theme.palette.grey[400],
                color: theme.palette.grey[600]
              },
              px: 3,
              py: 1,
              fontWeight: 600,
              borderRadius: 2,
              transition: 'all 0.2s ease-in-out'
            }}
          >
            {isCreatingResume ? 'Creating Resume...' : 'Create Resume'}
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

export default ApplyJobsPage;
