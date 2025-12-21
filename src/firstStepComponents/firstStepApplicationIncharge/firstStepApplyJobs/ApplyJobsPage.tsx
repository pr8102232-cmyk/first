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
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const QuillEditor = ReactQuill as any;

import {
  User,
  ExternalLink,
  Flag,
  LayoutDashboard,
  Plus,
  Search,
  RefreshCw,
  AlertTriangle,
  Book,
  Save,
  FileText,
  Building2,
  Eye,
  ChevronRight,
  Edit,
  X,
  Copy,
  Check,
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
import { generateTailoredResume } from '../../../firstStepServices/firstStepResumeService';
import { generateAndDownloadResumePDF, transformResumeDataForPDF } from '../../../firstStepServices/pdfGenerationService';
import { dateToBSTISOAtNoon } from '../../../utils/dateUtils';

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
  const formatDateForAPI = (date: Date | any) => {
    const year = date.getFullYear ? date.getFullYear() : date.year();
    const month = date.getMonth ? String(date.getMonth() + 1).padStart(2, '0') : String(date.month() + 1).padStart(2, '0');
    const day = date.getDate ? String(date.getDate()).padStart(2, '0') : String(date.date()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams] = useSearchParams();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const preSelectedCandidateId = searchParams.get('userId');

  // Get selected date from Redux (shared across Application Incharge pages)
  const selectedDateISO = useSelector((state: any) => state.userInformation?.applicationIncharge?.selectedDate);
  const today = selectedDateISO ? new Date(selectedDateISO) : new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 6);

  const candidates = useSelector((state: any) => state.userInformation?.applicationIncharge?.users || []);
  const isLoadingCandidates = useSelector((state: any) => state.userInformation?.applicationIncharge?.usersLoading || false);
  const candidatesError = useSelector((state: any) => state.userInformation?.applicationIncharge?.usersError || null);

  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const [jobsError, setJobsError] = useState<string | null>(null);
  const [jobsWithApplications, setJobsWithApplications] = useState<any[]>([]);
  const [isLoadingJobsWithApplications, setIsLoadingJobsWithApplications] = useState(false);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | ''>('');
  // Use selectedDate from Redux, but allow local filtering with this state
  const [selectedDate, setSelectedDate] = useState<Date | null>(today);
  const [selectedCategory, setSelectedCategory] = useState<string[]>([]);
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
  const [savedFilter, setSavedFilter] = useState<string>('all');
  const [createdByFilter, setCreatedByFilter] = useState<string>('all');
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [selectedJobForResume, setSelectedJobForResume] = useState<any>(null);
  const [extraKeywords, setExtraKeywords] = useState<string>('');
  const [isCreatingResume, setIsCreatingResume] = useState(false);
  const [generatedResume, setGeneratedResume] = useState<any>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editorContent, setEditorContent] = useState<string>('');
  const [isJobDescriptionModalOpen, setIsJobDescriptionModalOpen] = useState(false);
  const [isEditingJobDescription, setIsEditingJobDescription] = useState(false);
  const [editedJobDescription, setEditedJobDescription] = useState('');
  const [isSavingJobDescription, setIsSavingJobDescription] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isPersonalInfoAndProjectsCopied, setIsPersonalInfoAndProjectsCopied] = useState(false);
  const [copiedJobUrls, setCopiedJobUrls] = useState<Set<string>>(new Set());
  const [isResumeSectionsCopied, setIsResumeSectionsCopied] = useState(false);
  const [isCopyingPrompt, setIsCopyingPrompt] = useState(false);
  const [isPromptCopied, setIsPromptCopied] = useState(false);
  const [errorModal, setErrorModal] = useState({
    open: false,
    title: '',
    message: ''
  });
  const profiles = useSelector((state: any) => state.userInformation?.applicationIncharge?.profiles || []);
  const isLoadingProfiles = useSelector((state: any) => state.userInformation?.applicationIncharge?.profilesLoading || false);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [isLoadingProfileData, setIsLoadingProfileData] = useState(false);

  // Manual input fields for resume
  const [manualInputs, setManualInputs] = useState({
    name: '',
    phone: '',
    email: '',
    location: '',
    linkedin: '',
    github: '',
    portfolio: '',
    projects: ''
  });
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });
  const [flagDialog, setFlagDialog] = useState({
    open: false,
    jobId: '',
    jobTitle: '',
    appliedAt: '',
    reason: ''
  });
  const [viewFlagDialog, setViewFlagDialog] = useState({
    open: false,
    jobId: '',
    jobTitle: '',
    appliedAt: '',
    reason: ''
  });
  const [dashboardConfirmDialog, setDashboardConfirmDialog] = useState({
    open: false,
    job: null as any,
    action: 'add' as 'add' | 'remove'
  });

  // Fetch candidates on component mount
  // Wait for backendUser to be loaded so we can get the Application Incharge user ID
  useEffect(() => {
    if (backendUser?.id || backendUser?.user_id) {
      dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }));
    } else {
    }
  }, [dispatch, backendUser?.id, backendUser?.user_id]);

  // Suppress react-quill's findDOMNode deprecation warning
  useEffect(() => {
    // Warning suppression removed per user request
  }, []);

  const fetchAllJobs = async () => {
    setIsLoadingJobsWithApplications(true);
    setJobsError(null);
    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

      if (!API_BASE_URL) {
        throw new Error('API_BASE_URL is not defined. Please check your environment variables.');
      }

      const categoryParam = selectedCategory.length > 0
        ? `&category=${selectedCategory.join(',')}`
        : '';
      const dateParam = selectedDate ? `&date=${formatDateForAPI(selectedDate)}` : '';
      const statusParam = '&status=active'; // Only show active jobs to ApplicationIncharge
      const fullUrl = `${API_BASE_URL}/api/jobs?limit=100&skip=0${categoryParam}${dateParam}${statusParam}`;

      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(10000)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
      }

      const result = await response.json();
      if (result.success && result.data?.jobs) {
        const transformedJobs = result.data.jobs.map((job: any) => ({
          id: job.jobId,
          title: job.jobTitle,
          company: job.companyName,
          url: job.jobUrl,
          category: job.jobCategory,
          job_creation_type: job.job_creation_type,
          applicationCount: job.appliedJobs?.length || 0,
          date: job.date,
          jobExperience: job.jobExperience,
          createdAt: job.createdAt
        }));
        setJobsWithApplications(transformedJobs);
      } else {
        setJobsWithApplications([]);
      }
    } catch (error: any) {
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

  useEffect(() => {
    if (!selectedCandidateId) {
      fetchAllJobs();
    } else {
      // Refetch jobs when date or category changes for selected candidate
      fetchJobsForUser(selectedCandidateId);
    }
  }, [selectedCandidateId, selectedCategory, selectedDate]);

  const fetchJobsForUser = async (userId: string) => {
    setIsLoadingJobs(true);
    setJobsError(null);
    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      if (!API_BASE_URL) {
        throw new Error('API_BASE_URL is not defined. Please check your environment variables.');
      }

      const categoryParam = selectedCategory.length > 0
        ? `&category=${selectedCategory.join(',')}`
        : '';
      const dateParam = selectedDate ? `&date=${formatDateForAPI(selectedDate)}` : '';
      const statusParam = '&status=active'; // Only show active jobs to ApplicationIncharge
      const fullUrl = `${API_BASE_URL}/api/jobs?limit=100&skip=0${categoryParam}${dateParam}${statusParam}`;

      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (!result.success || !result.data) {
        throw new Error(`Invalid response format: ${JSON.stringify(result)}`);
      }

      let allJobs = Array.isArray(result.data) ? result.data : (result.data.jobs || []);
      const userJobIdsResponse = await dispatch(fetchJobIdsForUser(userId)).unwrap();
      const appliedJobs = userJobIdsResponse.appliedJobs || [];

      if (allJobs.length === 0 && appliedJobs.length > 0) {
        allJobs = appliedJobs.map((appliedJob: any) => ({
          jobId: appliedJob.jobId,
          jobTitle: appliedJob.jobTitle,
          companyName: appliedJob.companyName,
          jobUrl: appliedJob.jobUrl,
          jobCategory: appliedJob.jobCategory,
          jobDescription: appliedJob.jobDescription || '',
          date: appliedJob.appliedAt || today.toISOString().split('T')[0],
          job_creation_type: 'user',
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
          createdAt: appliedJob.appliedAt || today.toISOString(),
          updatedAt: appliedJob.appliedAt || today.toISOString()
        }));
      }

      const flaggedJobKeys = new Set<string>();
      const savedJobKeys = new Set<string>();
      const dashboardJobKeys = new Set<string>();

      // Add flagged/saved/dashboard jobs from applied jobs
      appliedJobs.forEach((job: any) => {
        if (job.isFlagged) {
          flaggedJobKeys.add(`${job.jobId}_${job.appliedAt}`);
        }
        if (job.isSaved) {
          savedJobKeys.add(`${job.jobId}_${job.appliedAt}`);
        }
        if (job.isDashboard) {
          dashboardJobKeys.add(`${job.jobId}_${job.appliedAt}`);
        }
      });

      // Add flagged/saved/dashboard jobs from allJobs (global flags) that might not be in appliedJobs
      allJobs.forEach((job: any) => {
        const isApplied = appliedJobs.some((app: any) => app.jobId === job.jobId);

        if (!isApplied) {
          const key = `${job.jobId}_${job.appliedAt || null}`;
          if (job.isFlagged) {
            flaggedJobKeys.add(key);
          }
          if (job.isSaved) {
            savedJobKeys.add(key);
          }
          if (job.isDashboard) {
            dashboardJobKeys.add(key);
          }
        }
      });

      setFlaggedJobs(flaggedJobKeys);
      setSavedJobs(new Set(savedJobKeys));
      setDashboardJobs(new Set(dashboardJobKeys));

      const jobsWithApplicationData = allJobs.map((job: any) => {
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
          jobExperience: job.jobExperience,
          appliedJobs: job.appliedJobs || [],
          createdAt: job.createdAt,
          updatedAt: job.updatedAt,
          _id: job._id
        };

        const userApplication = job.appliedJobs?.find((app: any) => app.user_Id === userId);
        const appliedJob = appliedJobs.find((applied: any) => applied.jobId === job.jobId);

        if (userApplication || appliedJob) {
          const primaryData = userApplication || appliedJob;
          const fallbackData = appliedJob || userApplication;

          return {
            ...transformedJob,
            appliedAt: primaryData.appliedAt || fallbackData.appliedAt,
            // Prioritize global job flag status and reason
            isFlagged: job.isFlagged || primaryData.isFlagged || fallbackData.isFlagged || false,
            flagReason: job.flagReason || primaryData.flagReason || fallbackData.flagReason || '',
            flaggedAt: job.flaggedAt || primaryData.flaggedAt || fallbackData.flaggedAt,

            isSaved: primaryData.isSaved || fallbackData.isSaved || false,
            isDashboard: primaryData.isDashboard || fallbackData.isDashboard || false,
            savedAt: primaryData.savedAt || fallbackData.savedAt,
            dashboardAt: primaryData.dashboardAt || fallbackData.dashboardAt
          };
        } else {
          return {
            ...transformedJob,
            appliedAt: null,
            // Source global flag status and reason even for unapplied jobs
            isFlagged: job.isFlagged || false,
            flagReason: job.flagReason || '',
            flaggedAt: job.flaggedAt || null,

            isSaved: false,
            isDashboard: false,
            savedAt: null,
            dashboardAt: null
          };
        }
      });

      setJobs(jobsWithApplicationData);
    } catch (error: any) {
      setJobsError(error.message || 'Failed to load jobs for candidate');
      setJobs([]);
    } finally {
      setIsLoadingJobs(false);
    }
  };

  useEffect(() => {
    if (preSelectedCandidateId && candidates.length > 0) {
      setSelectedCandidateId(preSelectedCandidateId);
    }
  }, [preSelectedCandidateId, candidates]);

  const selectedCandidate = candidates.find((candidate: any) => candidate.id === selectedCandidateId);
  const displayJobs = selectedCandidateId ? jobs : jobsWithApplications;

  const matchesJobDates = (job1Date: string | null, job2Date: string | null): boolean => {
    if (job1Date === job2Date) return true;
    if (!job1Date || !job2Date) return false;
    return new Date(job1Date).toISOString() === new Date(job2Date).toISOString();
  };

  const filteredJobs = displayJobs.filter(job => {
    const categoryMatch = selectedCategory.length === 0 || selectedCategory.includes(job.category);
    const searchMatch = !searchQuery ||
      job.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase());
    const createdByMatch = createdByFilter === 'all' || job.job_creation_type === createdByFilter;

    // Date matching logic
    let dateMatch = true;
    if (selectedDate) {
      if (selectedCandidateId) {
        // When candidate is selected, check the appliedAt date from their application
        const candidateApplication = job.appliedJobs?.find((app: any) => app.user_Id === selectedCandidateId);
        if (candidateApplication?.appliedAt) {
          // FIX: Use UTC dates to prevent timezone conversion issues
          const appliedDate = new Date(candidateApplication.appliedAt);
          const appliedDateUTC = `${appliedDate.getUTCFullYear()}-${String(appliedDate.getUTCMonth() + 1).padStart(2, '0')}-${String(appliedDate.getUTCDate()).padStart(2, '0')}`;
          dateMatch = appliedDateUTC === formatDateForAPI(selectedDate);
        } else {
          // If no application found, check job.date (for job_collector or user-created jobs)
          const jobDate = new Date(job.date);
          const jobDateUTC = `${jobDate.getUTCFullYear()}-${String(jobDate.getUTCMonth() + 1).padStart(2, '0')}-${String(jobDate.getUTCDate()).padStart(2, '0')}`;
          dateMatch = jobDateUTC === formatDateForAPI(selectedDate);
        }
      } else {
        // When no candidate is selected, check job.date
        const jobDate = new Date(job.date);
        const jobDateUTC = `${jobDate.getUTCFullYear()}-${String(jobDate.getUTCMonth() + 1).padStart(2, '0')}-${String(jobDate.getUTCDate()).padStart(2, '0')}`;
        dateMatch = jobDateUTC === formatDateForAPI(selectedDate);
      }
    }

    if (!selectedCandidateId) {
      return categoryMatch && searchMatch && createdByMatch && dateMatch;
    }

    const hasAppliedToJob = job.appliedJobs?.some((app: any) => app.user_Id === selectedCandidateId);
    const candidateMatch = hasAppliedToJob ||
      job.job_creation_type === 'job_collector' ||
      (job.job_creation_type === 'user' && job.createdBy === selectedCandidateId);

    // Use the candidate's application date for the jobKey to ensure status filter works correctly
    const candidateApplication = job.appliedJobs?.find((app: any) => app.user_Id === selectedCandidateId);
    const appliedAtForKey = candidateApplication?.appliedAt || job.appliedAt || '';
    const jobKey = `${job.id}_${appliedAtForKey}`;
    const savedMatch = savedFilter === 'all' ||
      (savedFilter === 'saved' && savedJobs.has(jobKey)) ||
      (savedFilter === 'unsaved' && !savedJobs.has(jobKey));

    return categoryMatch && searchMatch && createdByMatch && savedMatch && dateMatch && candidateMatch;
  });

  const paginatedJobs = filteredJobs;

  const handleCandidateChange = (candidateId: string | '') => {
    setSelectedCandidateId(candidateId);
    if (candidateId) {
      fetchJobsForUser(candidateId);
      dispatch(fetchProfiles(candidateId));
      setSelectedProfileId('');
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
  };

  const handleCategoryChange = (categories: string[]) => {
    setSelectedCategory(categories);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleSavedFilterChange = (filter: string) => {
    setSavedFilter(filter);
  };

  const handleCreatedByFilterChange = (filter: string) => {
    setCreatedByFilter(filter);
  };

  const updateJobState = (jobId: string, appliedAt: string, updates: any) => {
    setJobs(prev => prev.map(j =>
      j.id === jobId && matchesJobDates(j.appliedAt, appliedAt) ? { ...j, ...updates } : j
    ));
  };

  const showNotification = (message: string, severity: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    setNotification({ open: true, message, severity });
  };

  const handleCopyResumePrompt = async () => {
    if (!selectedJobForResume || !selectedCandidateId) {
      setErrorModal({
        open: true,
        title: 'Missing Selection',
        message: 'Please select a job and candidate first before copying the AI prompt.'
      });
      return;
    }

    if (!selectedProfileId || selectedProfileId.trim() === '') {
      setErrorModal({
        open: true,
        title: 'Profile Not Selected',
        message: 'Please select a canidate profile first.'
      });
      return;
    }

    setIsCopyingPrompt(true);
    setIsPromptCopied(false);

    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      if (!API_BASE_URL) {
        throw new Error('API_BASE_URL is not defined');
      }

      const selectedProfile = profiles.find((p: any) => p._id === selectedProfileId);

      if (!selectedProfile) {
        setIsCopyingPrompt(false);
        setErrorModal({
          open: true,
          title: 'Profile Error',
          message: 'Selected profile not found. Please select a valid profile from the dropdown.'
        });
        return;
      }

      // Build the same job description that will be sent to AI
      const jobDescription = `
Job Title: ${selectedJobForResume.title || 'N/A'}
Company: ${selectedJobForResume.company || 'N/A'}
Category: ${selectedJobForResume.category || 'N/A'}
Description: ${selectedJobForResume.description || 'Please apply for this position'}
      `.trim();

      // Build comprehensive candidate experience from manual inputs, profile, and candidate data
      const candidateData = candidates.find((c: any) => c.id === selectedCandidateId);

      let candidateExperience = `Profile Type: ${selectedProfile.profileType}\n\n`;

      // Add Name if manually entered
      if (manualInputs.name) {
        candidateExperience += `NAME: ${manualInputs.name}\n\n`;
      }

      // Contact Information - Prioritize manual inputs, fallback to profile/candidate data
      candidateExperience += `CONTACT INFORMATION:\n`;
      const phone = manualInputs.phone || candidateData?.phone || selectedProfile.phone;
      const email = manualInputs.email || candidateData?.email;
      const location = manualInputs.location || selectedProfile.location;
      const linkedin = manualInputs.linkedin || selectedProfile.linkedin;
      const github = manualInputs.github || selectedProfile.github;
      const portfolio = manualInputs.portfolio || selectedProfile.portfolio;

      if (phone) candidateExperience += `Phone: ${phone}\n`;
      if (email) candidateExperience += `Email: ${email}\n`;
      if (location) candidateExperience += `Location: ${location}\n`;
      if (linkedin) candidateExperience += `LinkedIn: ${linkedin}\n`;
      if (github) candidateExperience += `GitHub: ${github}\n`;
      if (portfolio) candidateExperience += `Portfolio: ${portfolio}\n`;
      candidateExperience += `\n`;

      // Professional Summary
      candidateExperience += `PROFESSIONAL SUMMARY:\n${selectedProfile.summary || 'Experienced professional'}\n\n`;

      // Education
      if (selectedProfile.education) {
        candidateExperience += `EDUCATION:\n${selectedProfile.education}\n\n`;
      }

      // Skills
      candidateExperience += `SKILLS:\n${Array.isArray(selectedProfile.skills) ? selectedProfile.skills.join(', ') : selectedProfile.skills || 'Various technical skills'}\n\n`;

      // Experience/Internships
      if (selectedProfile.experience) {
        candidateExperience += `PROFESSIONAL EXPERIENCE:\n${selectedProfile.experience}\n\n`;
      }

      // Projects - Prioritize manual input, then profile
      const projectsData = manualInputs.projects || selectedProfile.projects;
      if (projectsData) {
        candidateExperience += `PROJECTS:\n${projectsData}\n\n`;
      }

      // Achievements
      if (selectedProfile.achievements) {
        candidateExperience += `ACHIEVEMENTS:\n${selectedProfile.achievements}\n\n`;
      }

      // Additional Info (Coursework, Problem Solving Stats, etc.)
      if (selectedProfile.coursework) {
        candidateExperience += `COURSEWORK:\n${selectedProfile.coursework}\n\n`;
      }
      if (selectedProfile.problemsSolved) {
        candidateExperience += `PROBLEM SOLVING:\n${selectedProfile.problemsSolved}\n\n`;
      }

      candidateExperience = candidateExperience.trim();

      // Fetch the actual prompt that will be sent to AI
      const response = await fetch(`${API_BASE_URL}/firstStep/resumeBuilder/build-prompt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobDescription,
          candidateExperience,
          customUserPrompts: extraKeywords || undefined,
          techStack: selectedProfile?.techStack || undefined,
          improvementType: 'initial'
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to build resume prompt: ${response.status}`);
      }

      const data = await response.json();

      // Format the prompt for copying
      const promptText = [
        '=== SYSTEM PROMPT (Sent to AI) ===',
        data.systemPrompt || '',
        '',
        '',
        '=== MAIN PROMPT (Sent to AI) ===',
        data.mainPrompt || '',
        '',
        '',
        '=== ADDITIONAL INFO ===',
        `Tech Stack: ${selectedProfile?.techStack || 'Not specified'}`,
        `Additional Keywords & Notes: ${extraKeywords || 'None'}`,
        `Improvement Type: initial`,
      ].join('\n');

      await navigator.clipboard.writeText(promptText);
      setIsPromptCopied(true);
      showNotification('Complete AI prompt copied to clipboard!', 'success');
      setTimeout(() => setIsPromptCopied(false), 2000);
    } catch (error: any) {
      console.error('Error copying resume prompt:', error);
      setErrorModal({
        open: true,
        title: 'Copy Failed',
        message: error.message || 'Failed to copy the AI prompt. Please try again or check your network connection.'
      });
    } finally {
      setIsCopyingPrompt(false);
    }
  };

  const handleCopyJobDescription = async () => {
    if (!selectedJobForResume) return;

    const jobDescription = selectedJobForResume.description || selectedJobForResume.jobDescription || '';

    if (!jobDescription.trim()) {
      showNotification('No job description available to copy', 'warning');
      return;
    }

    try {
      await navigator.clipboard.writeText(jobDescription);
      setIsCopied(true);
      showNotification('Job description copied to clipboard!', 'success');
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      showNotification('Failed to copy job description', 'error');
    }
  };

  const handleCopyJobUrl = async (jobUrl: string, jobId: string) => {
    if (!jobUrl || !jobUrl.trim()) {
      showNotification('No job URL available to copy', 'warning');
      return;
    }

    try {
      await navigator.clipboard.writeText(jobUrl);
      setCopiedJobUrls(prev => new Set(prev).add(jobId));
      showNotification('Job URL copied to clipboard!', 'success');
      setTimeout(() => {
        setCopiedJobUrls(prev => {
          const newSet = new Set(prev);
          newSet.delete(jobId);
          return newSet;
        });
      }, 2000);
    } catch (error) {
      showNotification('Failed to copy job URL', 'error');
    }
  };

  const handleCopyResumeSections = async () => {
    if (!generatedResume || !generatedResume.output) {
      showNotification('No resume content available to copy', 'warning');
      return;
    }

    try {
      let copyText = '';

      // Extract Professional Summary
      if (generatedResume.output.summary) {
        copyText += 'PROFESSIONAL SUMMARY\n';
        copyText += '────────────────────\n';
        copyText += generatedResume.output.summary + '\n\n';
      }

      // Extract Professional Experience
      if (generatedResume.output.experience && generatedResume.output.experience.length > 0) {
        copyText += 'PROFESSIONAL EXPERIENCE\n';
        copyText += '───────────────────────\n';

        generatedResume.output.experience.forEach((exp: any, index: number) => {
          copyText += `${exp.title || 'Position'}\n`;
          copyText += `${exp.company || 'Company'}`;
          if (exp.location) copyText += ` | ${exp.location}`;
          if (exp.type) copyText += ` | ${exp.type}`;
          copyText += '\n';
          if (exp.duration) copyText += `${exp.duration}\n`;

          if (exp.achievements && exp.achievements.length > 0) {
            exp.achievements.forEach((achievement: string) => {
              copyText += `• ${achievement}\n`;
            });
          }

          if (index < generatedResume.output.experience.length - 1) {
            copyText += '\n';
          }
        });
      }

      if (copyText.trim()) {
        await navigator.clipboard.writeText(copyText.trim());
        setIsResumeSectionsCopied(true);
        showNotification('Professional Summary and Experience copied to clipboard!', 'success');
        setTimeout(() => {
          setIsResumeSectionsCopied(false);
        }, 2000);
      } else {
        showNotification('No summary or experience found in resume', 'warning');
      }
    } catch (error) {
      showNotification('Failed to copy resume sections', 'error');
    }
  };

  const handleCopyProfileDetails = async (profile: any) => {
    if (!profile) {
      showNotification('No profile data available to copy', 'warning');
      return;
    }

    try {
      let profileText = `PROFILE: ${profile.profileType || 'Professional Profile'}\n`;
      profileText += '='.repeat(50) + '\n\n';

      // Full Name
      if (profile.fullName) {
        profileText += `FULL NAME: ${profile.fullName}\n\n`;
      }

      // Contact Information
      const contactInfo = [];
      if (profile.phone) contactInfo.push(`Phone: ${profile.phone}`);
      if (profile.location) contactInfo.push(`Location: ${profile.location}`);
      if (profile.linkedin) contactInfo.push(`LinkedIn: ${profile.linkedin}`);
      if (profile.github) contactInfo.push(`GitHub: ${profile.github}`);
      if (profile.portfolio) contactInfo.push(`Portfolio: ${profile.portfolio}`);

      if (contactInfo.length > 0) {
        profileText += `CONTACT INFORMATION:\n${contactInfo.join('\n')}\n\n`;
      }

      // Professional Summary
      if (profile.summary) {
        profileText += `PROFESSIONAL SUMMARY:\n${profile.summary}\n\n`;
      }

      // Education
      if (profile.education) {
        profileText += `EDUCATION:\n${profile.education}\n\n`;
      }

      // Skills
      if (profile.skills) {
        const skillsText = Array.isArray(profile.skills)
          ? profile.skills.join(', ')
          : profile.skills;
        profileText += `SKILLS:\n${skillsText}\n\n`;
      }

      // Professional Experience
      if (profile.experience) {
        profileText += `PROFESSIONAL EXPERIENCE:\n${profile.experience}\n\n`;
      }

      // Projects
      if (profile.projects) {
        profileText += `PROJECTS:\n${profile.projects}\n\n`;
      }

      // Achievements
      if (profile.achievements) {
        profileText += `ACHIEVEMENTS:\n${profile.achievements}\n\n`;
      }

      // Certifications
      if (profile.certifications) {
        profileText += `CERTIFICATIONS:\n${profile.certifications}\n\n`;
      }

      await navigator.clipboard.writeText(profileText);
      showNotification('Profile details copied to clipboard!', 'success');
    } catch (error) {
      showNotification('Failed to copy profile details', 'error');
    }
  };

  const handleCopyPersonalInformationAndProjects = async () => {
    const personalInfo = [
      `Full Name: ${manualInputs.name || 'N/A'}`,
      `Phone: ${manualInputs.phone || 'N/A'}`,
      `Email: ${manualInputs.email || 'N/A'}`,
      `Location: ${manualInputs.location || 'N/A'}`,
      `LinkedIn: ${manualInputs.linkedin || 'N/A'}`,
      `GitHub: ${manualInputs.github || 'N/A'}`,
      `Portfolio: ${manualInputs.portfolio || 'N/A'}`
    ].join('\n');

    const projects = manualInputs.projects || '';

    // Combine both sections
    let combinedText = '';

    if (personalInfo && !personalInfo.split('\n').every(line => line.includes('N/A'))) {
      combinedText += 'PERSONAL INFORMATION:\n' + personalInfo;
    }

    if (projects.trim()) {
      if (combinedText) combinedText += '\n\n';
      combinedText += 'PROJECTS:\n' + projects;
    }

    if (!combinedText.trim()) {
      showNotification('No personal information or projects available to copy', 'warning');
      return;
    }

    try {
      await navigator.clipboard.writeText(combinedText);
      setIsPersonalInfoAndProjectsCopied(true);
      showNotification('Personal information and projects copied to clipboard!', 'success');
      setTimeout(() => setIsPersonalInfoAndProjectsCopied(false), 2000);
    } catch (error) {
      showNotification('Failed to copy personal information and projects', 'error');
    }
  };

  const handleApplyJob = async (job: any) => {
    setSelectedJobForResume(job);
    setExtraKeywords('');
    setGeneratedResume(null);

    // Get candidate data as fallback
    const candidateData = candidates.find((c: any) => c.id === selectedCandidateId);

    // Initialize with candidate data (email comes from candidate, not profile)
    const initialInputs = {
      name: candidateData?.name || '',
      phone: candidateData?.phone || '',
      email: candidateData?.email || '',
      location: '',
      linkedin: '',
      github: '',
      portfolio: '',
      projects: ''
    };

    // Fetch personal profile data from Personal_profile collection
    if (selectedCandidateId) {
      setIsLoadingProfileData(true);
      try {
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

        const response = await fetch(`${API_BASE_URL}/firstStep/personal-profile/get`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ user_id: selectedCandidateId }),
        });

        if (response.ok) {
          const result = await response.json();
          const profile = result.profile;

          if (profile) {
            // Map Personal_profile fields to manualInputs
            setManualInputs({
              name: profile.fullName || initialInputs.name,
              phone: profile.phoneNumber || initialInputs.phone,
              email: initialInputs.email, // Email comes from candidate, not profile
              location: profile.address || initialInputs.location,
              linkedin: profile.linkedin || initialInputs.linkedin,
              github: profile.github || initialInputs.github,
              portfolio: initialInputs.portfolio, // Portfolio not in Personal_profile
              projects: profile.personalProjects || initialInputs.projects // Personal Projects from Personal_profile
            });
          } else {
            setManualInputs(initialInputs);
          }
        } else {
          setManualInputs(initialInputs);
        }
      } catch (error) {
        setManualInputs(initialInputs);
      } finally {
        setIsLoadingProfileData(false);
      }
    } else {
      setManualInputs(initialInputs);
    }

    setIsResumeModalOpen(true);
  };

  const handleToggleSave = async (job: any) => {
    if (!selectedCandidateId) return;

    try {
      const jobKey = `${job.id}_${job.appliedAt}`;
      const isCurrentlySaved = savedJobs.has(jobKey);

      if (isCurrentlySaved) {
        await dispatch(unsaveJobForUser({ userId: selectedCandidateId, jobId: job.id, appliedAt: job.appliedAt })).unwrap();
        setSavedJobs(prev => {
          const updated = new Set(prev);
          updated.delete(jobKey);
          return updated;
        });
        updateJobState(job.id, job.appliedAt, { isSaved: false, savedAt: null });
      } else {
        await dispatch(saveJobForUser({ userId: selectedCandidateId, jobId: job.id, appliedAt: job.appliedAt })).unwrap();
        setSavedJobs(prev => new Set(prev).add(jobKey));
        updateJobState(job.id, job.appliedAt, { isSaved: true, savedAt: new Date().toISOString() });
      }
    } catch (error) {
    }
  };

  const handleOpenFlagDialog = (job: any) => {
    setFlagDialog({ open: true, jobId: job.id, jobTitle: job.title, appliedAt: job.appliedAt, reason: '' });
  };

  const handleCloseFlagDialog = () => {
    setFlagDialog({ open: false, jobId: '', jobTitle: '', appliedAt: '', reason: '' });
  };

  const handleFlagJob = async () => {
    if (!selectedCandidateId || !flagDialog.reason.trim()) return;

    try {
      await dispatch(flagJobForUser({
        userId: selectedCandidateId,
        jobId: flagDialog.jobId,
        appliedAt: flagDialog.appliedAt,
        reason: flagDialog.reason
      })).unwrap();

      setFlaggedJobs(prev => new Set(prev).add(`${flagDialog.jobId}_${flagDialog.appliedAt}`));
      updateJobState(flagDialog.jobId, flagDialog.appliedAt, {
        isFlagged: true,
        flagReason: flagDialog.reason,
        flaggedAt: today.toISOString()
      });
      handleCloseFlagDialog();
    } catch (error) {
    }
  };

  const handleOpenViewFlagDialog = (job: any) => {
    setViewFlagDialog({
      open: true,
      jobId: job.id,
      jobTitle: job.title,
      appliedAt: job.appliedAt,
      reason: job.flagReason || 'No reason provided'
    });
  };

  const handleCloseViewFlagDialog = () => {
    setViewFlagDialog({ open: false, jobId: '', jobTitle: '', appliedAt: '', reason: '' });
  };

  const handleUnflagFromDialog = async () => {
    if (!selectedCandidateId) return;

    try {
      await dispatch(unflagJobForUser({
        userId: selectedCandidateId,
        jobId: viewFlagDialog.jobId,
        appliedAt: viewFlagDialog.appliedAt
      })).unwrap();

      const jobKey = `${viewFlagDialog.jobId}_${viewFlagDialog.appliedAt}`;
      setFlaggedJobs(prev => {
        const updated = new Set(prev);
        updated.delete(jobKey);
        return updated;
      });
      updateJobState(viewFlagDialog.jobId, viewFlagDialog.appliedAt, {
        isFlagged: false,
        flagReason: '',
        flaggedAt: null
      });
      handleCloseViewFlagDialog();
    } catch (error) {
    }
  };

  const handleToggleFlag = async (job: any) => {
    if (!selectedCandidateId) {
      return;
    }

    try {
      const jobKey = `${job.id}_${job.appliedAt}`;
      const isCurrentlyFlagged = flaggedJobs.has(jobKey);

      if (isCurrentlyFlagged) {
        handleOpenViewFlagDialog(job);
      } else {
        handleOpenFlagDialog(job);
      }
    } catch (error) {
    }
  };

  const handleOpenDashboardConfirm = (job: any) => {
    if (!selectedCandidateId) {
      return;
    }

    const hasApplied = job.appliedAt !== null;
    const jobKey = `${job.id}_${job.appliedAt}`;
    const isCurrentlyInDashboard = dashboardJobs.has(jobKey);

    setDashboardConfirmDialog({
      open: true,
      job: job,
      action: !hasApplied || !isCurrentlyInDashboard ? 'add' : 'remove'
    });
  };

  const handleCloseDashboardConfirm = () => {
    setDashboardConfirmDialog({
      open: false,
      job: null,
      action: 'add'
    });
  };

  const handleConfirmDashboardAction = async () => {
    if (!selectedCandidateId || !dashboardConfirmDialog.job) {
      return;
    }

    const job = dashboardConfirmDialog.job;
    const action = dashboardConfirmDialog.action;

    try {
      if (action === 'add') {
        const hasApplied = job.appliedAt !== null;

        // Use selectedDate if available, otherwise use today from Redux
        const dateToUse = selectedDate || today;
        const appliedDate = formatDateForAPI(dateToUse);

        if (!hasApplied) {
          try {
            await dispatch(addJobIdsForUser({
              userId: selectedCandidateId,
              jobIds: [job.id],
              date: appliedDate,
              isDashboard: true
            })).unwrap();
          } catch (error: any) {
            if (error.message?.includes('already assigned to this user')) {
              // Job is already assigned, so we can proceed to add it to dashboard
              console.log('Job already assigned, proceeding to add to dashboard');
            } else {
              showNotification(`Failed to apply job: ${error.message || 'Unknown error'}`, 'error');
              handleCloseDashboardConfirm();
              return;
            }
          }

          // Use midnight UTC for the selected date to match what backend creates from YYYY-MM-DD
          const newAppliedAt = new Date(appliedDate + 'T00:00:00.000Z').toISOString();
          const newJobKey = `${job.id}_${newAppliedAt}`;

          // Create dashboardAt in UTC midnight for the selected date
          const dashboardAtUTC = new Date(appliedDate + 'T00:00:00.000Z').toISOString();

          await dispatch(addToDashboardForUser({
            userId: selectedCandidateId,
            jobId: job.id,
            appliedAt: newAppliedAt,
            dashboardDate: appliedDate
          })).unwrap();

          setDashboardJobs(prev => new Set(prev).add(newJobKey));

          // Manual state update since updateJobState relies on matching existing dates
          const updateFn = (prev: any[]) => prev.map(j =>
            j.id === job.id ? {
              ...j,
              appliedAt: newAppliedAt,
              isDashboard: true,
              dashboardAt: dashboardAtUTC
            } : j
          );

          setJobs(updateFn);
          setJobsWithApplications(updateFn);

          await fetchJobsForUser(selectedCandidateId);
          showNotification(`Job "${job.title}" at ${job.company} has been added to dashboard for ${selectedCandidate?.name}`, 'success');
        } else {
          // For existing applications, update appliedAt to selected date and use it for dashboardAt
          const newAppliedAt = new Date(appliedDate + 'T00:00:00.000Z').toISOString();
          const dashboardAtUTC = new Date(appliedDate + 'T00:00:00.000Z').toISOString();
          const newJobKey = `${job.id}_${newAppliedAt}`;
          
          // Remove old job key from dashboard set if it exists
          if (job.appliedAt) {
            const oldJobKey = `${job.id}_${job.appliedAt}`;
            setDashboardJobs(prev => {
              const updated = new Set(prev);
              updated.delete(oldJobKey);
              return updated;
            });
          }
          
          await dispatch(addToDashboardForUser({ 
            userId: selectedCandidateId, 
            jobId: job.id, 
            appliedAt: newAppliedAt,
            dashboardDate: appliedDate
          })).unwrap();
          
          setDashboardJobs(prev => new Set(prev).add(newJobKey));
          
          // Manual state update since we're changing appliedAt
          const updateFn = (prev: any[]) => prev.map(j =>
            j.id === job.id ? {
              ...j,
              appliedAt: newAppliedAt,
              isDashboard: true,
              dashboardAt: dashboardAtUTC
            } : j
          );
          
          setJobs(updateFn);
          setJobsWithApplications(updateFn);
          
          await fetchJobsForUser(selectedCandidateId);
          showNotification(`Job "${job.title}" at ${job.company} has been added to dashboard for ${selectedCandidate?.name}`, 'success');
        }
      } else {
        // Remove action
        const jobKey = `${job.id}_${job.appliedAt}`;
        await dispatch(removeFromDashboardForUser({ userId: selectedCandidateId, jobId: job.id, appliedAt: job.appliedAt })).unwrap();
        setDashboardJobs(prev => {
          const updated = new Set(prev);
          updated.delete(jobKey);
          return updated;
        });
        updateJobState(job.id, job.appliedAt, { isDashboard: false, dashboardAt: null });
        await fetchJobsForUser(selectedCandidateId);
        showNotification(`Job "${job.title}" at ${job.company} has been removed from dashboard for ${selectedCandidate?.name}`, 'success');
      }

      handleCloseDashboardConfirm();
    } catch (error: any) {
      showNotification(`Failed to ${action === 'add' ? 'add' : 'remove'} job from dashboard: ${error.message || 'Unknown error'}`, 'error');
      handleCloseDashboardConfirm();
    }
  };

  // Keep the old function name for backward compatibility, but it now opens the confirmation dialog
  const handleToggleDashboard = handleOpenDashboardConfirm;

  const handleOpenAddJobModal = () => {
    if (!selectedCandidateId) {
      return;
    }

    setIsAddJobModalOpen(true);
    setNewJob({
      date: formatDateForAPI(today),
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

  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };

  const handleEditJobDescription = () => {
    setEditedJobDescription(selectedJobForResume?.description || selectedJobForResume?.jobDescription || '');
    setIsEditingJobDescription(true);
  };

  const handleCancelEditJobDescription = () => {
    setIsEditingJobDescription(false);
    setEditedJobDescription('');
  };

  const handleSaveJobDescription = async () => {
    if (!selectedJobForResume || !editedJobDescription.trim()) {
      showNotification('Job description cannot be empty', 'error');
      return;
    }

    setIsSavingJobDescription(true);

    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${API_BASE_URL}/api/jobs/updateDescription`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId: selectedJobForResume.id || selectedJobForResume.jobId,
          jobDescription: editedJobDescription.trim()
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update job description');
      }

      const result = await response.json();

      // Update the local job object
      setSelectedJobForResume((prev: any) => ({
        ...prev,
        description: editedJobDescription.trim(),
        jobDescription: editedJobDescription.trim()
      }));

      // Update the job in the jobs list
      setJobs(prevJobs =>
        prevJobs.map(job =>
          (job.id === selectedJobForResume.id || job.jobId === selectedJobForResume.jobId)
            ? { ...job, description: editedJobDescription.trim(), jobDescription: editedJobDescription.trim() }
            : job
        )
      );

      // Also update in jobsWithApplications if it exists there
      setJobsWithApplications(prevJobs =>
        prevJobs.map(job =>
          (job.id === selectedJobForResume.id || job.jobId === selectedJobForResume.jobId)
            ? { ...job, description: editedJobDescription.trim(), jobDescription: editedJobDescription.trim() }
            : job
        )
      );

      setIsEditingJobDescription(false);
      showNotification('Job description updated successfully!', 'success');

    } catch (error) {
      showNotification('Failed to update job description', 'error');
    } finally {
      setIsSavingJobDescription(false);
    }
  };

  const handleAddJobSubmit = async () => {
    if (!newJob.date || !newJob.url || !newJob.category) {
      showNotification('Please fill in all fields', 'error');
      return;
    }

    if (!selectedCandidateId) {
      showNotification('Please select a candidate first', 'error');
      return;
    }

    try {
      new URL(newJob.url.trim());
    } catch {
      showNotification('Please enter a valid URL', 'error');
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
      setJobCreationProgress(prev => ({
        ...prev,
        progress: 20,
        currentStep: 'Processing job URL...'
      }));

      const payload = {
        date: dateToBSTISOAtNoon(newJob.date), // Convert to BST ISO timestamp
        category: newJob.category,
        jobUrls: [newJob.url.trim()],
        createdBy: backendUser?.user_id || backendUser?.sub || 'application_incharge'
      };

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

      if (result.success) {
        if (result.data.insertedJobs && result.data.insertedJobs.length > 0) {
          const createdJob = result.data.insertedJobs[0];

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

            showNotification(`New job "${createdJob.jobTitle}" at ${createdJob.companyName} has been created and assigned to the user.`);
          } catch (error: any) {

            setJobCreationProgress(prev => ({
              ...prev,
              progress: 100,
              currentStep: 'Job created but assignment failed',
              status: 'error'
            }));

            if (error.message && error.message.includes('already assigned to this user')) {
              showNotification(`Job "${createdJob.jobTitle}" was created but is already assigned to the user on ${newJob.date}.`, 'warning');
            } else {
              showNotification(`Job "${createdJob.jobTitle}" was created but failed to assign to user: ${error.message || 'Unknown error'}`, 'error');
            }
          }

        } else if (result.data.existingJobs && result.data.existingJobs.length > 0) {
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

            showNotification(`Existing job "${existingJob.jobTitle}" at ${existingJob.companyName} has been assigned to the user.`, 'info');
          } catch (error: any) {

            setJobCreationProgress(prev => ({
              ...prev,
              progress: 100,
              currentStep: 'Assignment failed',
              status: 'error'
            }));

            if (error.message && error.message.includes('already assigned to this user')) {
              showNotification(`Job "${existingJob.jobTitle}" is already assigned to the user on ${newJob.date}.`, 'warning');
            } else {
              showNotification(`Failed to assign existing job "${existingJob.jobTitle}": ${error.message || 'Unknown error'}`, 'error');
            }
          }

        } else if (result.data.contentDuplicateDetails && result.data.contentDuplicateDetails.length > 0) {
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

          showNotification(`Similar job "${existingJob.jobTitle}" at ${existingJob.companyName} has been assigned to the user. (${contentDuplicate.reason})`, 'info');

        } else {
          throw new Error(`No jobs found in response. Response data: ${JSON.stringify(result.data)}`);
        }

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
    setGeneratedResume(null);
  };

  // Removed old HTML to PDF conversion - now using React PDF renderer

  const handleDownloadResume = async () => {
    if (!generatedResume) return;

    try {
      // Get the selected profile
      const selectedProfile = profiles.find((p: any) => p._id === selectedProfileId);

      // Get candidate name from manual input or profile
      const candidateName = manualInputs.name || selectedProfile?.fullName || 'Professional Resume';

      // Generate filename
      const jobTitle = selectedJobForResume?.title?.replace(/[^a-z0-9]/gi, '_') || 'resume';
      const fileName = `${jobTitle}_${candidateName.replace(/\s+/g, '_')}_${today.getTime()}.pdf`;

      // If edited, parse HTML back to structured data and use React-PDF template
      let resumeData;
      if (generatedResume.output?.isCustom && generatedResume.output?.htmlContent) {
        // Parse the edited HTML back to structured format
        const parsedData = parseHTMLToStructured(generatedResume.output.htmlContent);

        // Extract candidate name from HTML if available
        const parser = new DOMParser();
        const doc = parser.parseFromString(generatedResume.output.htmlContent, 'text/html');
        const h1Element = doc.querySelector('h1');
        const extractedName = h1Element?.textContent?.trim() || candidateName;

        // Check if parsing found actual content (not just default empty values)
        const hasParsedSummary = parsedData.summary && parsedData.summary.trim().length > 0;
        const hasParsedEducation = parsedData.education && Array.isArray(parsedData.education) && parsedData.education.length > 0;
        const hasParsedExperience = parsedData.experience && Array.isArray(parsedData.experience) && parsedData.experience.length > 0;
        const hasParsedProjects = parsedData.projects && Array.isArray(parsedData.projects) && parsedData.projects.length > 0;
        const hasParsedSkills = parsedData.technicalSkills && Object.keys(parsedData.technicalSkills).length > 0;
        const hasParsedContact = parsedData.contactInfo && Object.keys(parsedData.contactInfo).length > 0;

        // Merge parsed data with original - use parsed data if it has content, otherwise keep original
        // This ensures user edits are reflected while preserving data that wasn't in HTML
        const mergedOutput = {
          ...generatedResume.output,
          // Override with parsed data only if parsing found actual content
          contactInfo: hasParsedContact
            ? { ...generatedResume.output.contactInfo, ...parsedData.contactInfo }
            : (generatedResume.output.contactInfo || {}),
          summary: hasParsedSummary
            ? parsedData.summary
            : (generatedResume.output.summary || ''),
          education: hasParsedEducation
            ? parsedData.education
            : (generatedResume.output.education || []),
          experience: hasParsedExperience
            ? parsedData.experience
            : (generatedResume.output.experience || []),
          projects: hasParsedProjects
            ? parsedData.projects
            : (generatedResume.output.projects || []),
          technicalSkills: hasParsedSkills
            ? { ...generatedResume.output.technicalSkills, ...parsedData.technicalSkills }
            : (generatedResume.output.technicalSkills || {}),
          achievements: parsedData.achievements && Array.isArray(parsedData.achievements) && parsedData.achievements.length > 0
            ? parsedData.achievements
            : (generatedResume.output.achievements || []),
          certifications: parsedData.certifications && Array.isArray(parsedData.certifications) && parsedData.certifications.length > 0
            ? parsedData.certifications
            : (generatedResume.output.certifications || []),
          additionalInfo: parsedData.additionalInfo && Object.keys(parsedData.additionalInfo).length > 0
            ? { ...generatedResume.output.additionalInfo, ...parsedData.additionalInfo }
            : (generatedResume.output.additionalInfo || {}),
          // Preserve htmlContent and isCustom flags
          htmlContent: generatedResume.output.htmlContent,
          isCustom: true
        };

        // Create updated resume object with merged output
        const updatedResume = {
          ...generatedResume,
          output: mergedOutput
        };
        resumeData = transformResumeDataForPDF(updatedResume, extractedName);
      } else {
        // Use original structured data with React-PDF template
        resumeData = transformResumeDataForPDF(generatedResume, candidateName);
      }

      // Always use React-PDF template for consistent, professional output
      await generateAndDownloadResumePDF(resumeData, fileName);

      showNotification('Professional resume downloaded successfully!');
    } catch (error) {
      showNotification('Failed to download resume as PDF. Please try again.', 'error');
    }
  };

  const handleEditResume = () => {
    if (generatedResume && generatedResume.output) {
      // If already has custom HTML content, use it
      if (generatedResume.output.htmlContent && generatedResume.output.isCustom) {
        setEditorContent(generatedResume.output.htmlContent);
      }
      // Otherwise, generate styled HTML from structured data
      else {
        const styledHTML = generateStyledHTMLForEditor(generatedResume.output);
        setEditorContent(styledHTML);
      }
    }
    setIsEditorOpen(true);
  };

  // Generate beautifully styled HTML that matches PDF design - LATEX QUALITY TYPOGRAPHY
  // Note: Styles are applied externally via Material-UI sx prop, so HTML is clean and editable
  const generateStyledHTMLForEditor = (output: any): string => {
    const candidateName = manualInputs.name || selectedCandidate?.name || 'Professional Resume';

    let html = '';

    // Header - Clean HTML with semantic classes for external styling
    html += `<h1>${candidateName}</h1>`;

    // Contact Info
    if (output.contactInfo) {
      const contact = output.contactInfo;
      const contactItems = [];

      if (contact.email) contactItems.push(contact.email);
      if (contact.phone) contactItems.push(contact.phone);
      if (contact.location) contactItems.push(contact.location);
      if (contact.linkedin) contactItems.push(`<a href="${contact.linkedin}" target="_blank">LinkedIn</a>`);
      if (contact.github) contactItems.push(`<a href="${contact.github}" target="_blank">GitHub</a>`);
      if (contact.portfolio) contactItems.push(`<a href="${contact.portfolio}" target="_blank">Portfolio</a>`);

      if (contactItems.length > 0) {
        html += `<div class="contact-info">${contactItems.join(' | ')}</div>`;
      }
    }

    // Professional Summary
    if (output.summary) {
      html += `<div class="section">`;
      html += `<h2>Professional Summary</h2>`;
      html += `<p>${output.summary}</p>`;
      html += `</div>`;
    }

    // Technical Skills
    if (output.technicalSkills && Object.keys(output.technicalSkills).length > 0) {
      html += `<div class="section">`;
      html += `<h2>Technical Skills</h2>`;
      html += `<div class="skills-grid">`;

      if (output.technicalSkills.languages?.length > 0) {
        html += `<div class="skill-row"><span class="skill-label">Languages:</span><span class="skill-value">${output.technicalSkills.languages.join(', ')}</span></div>`;
      }
      if (output.technicalSkills.frameworks?.length > 0) {
        html += `<div class="skill-row"><span class="skill-label">Frameworks:</span><span class="skill-value">${output.technicalSkills.frameworks.join(', ')}</span></div>`;
      }
      if (output.technicalSkills.developerTools?.length > 0) {
        html += `<div class="skill-row"><span class="skill-label">Developer Tools:</span><span class="skill-value">${output.technicalSkills.developerTools.join(', ')}</span></div>`;
      }
      if (output.technicalSkills.databases?.length > 0) {
        html += `<div class="skill-row"><span class="skill-label">Databases:</span><span class="skill-value">${output.technicalSkills.databases.join(', ')}</span></div>`;
      }
      if (output.technicalSkills.cloudPlatforms?.length > 0) {
        html += `<div class="skill-row"><span class="skill-label">Cloud Platforms:</span><span class="skill-value">${output.technicalSkills.cloudPlatforms.join(', ')}</span></div>`;
      }
      if (output.technicalSkills.concepts?.length > 0) {
        html += `<div class="skill-row"><span class="skill-label">Concepts:</span><span class="skill-value">${output.technicalSkills.concepts.join(', ')}</span></div>`;
      }

      html += `</div></div>`;
    }

    // Professional Experience - Enhanced Professional Layout
    if (output.experience && output.experience.length > 0) {
      html += `<div class="section">`;
      html += `<h2>Professional Experience</h2>`;

      output.experience.forEach((exp: any) => {
        html += `<div class="item">`;
        html += `<div class="header-row">`;
        html += `<div style="flex: 1;">`;
        html += `<div><strong>${exp.title || exp.position || 'Position'}</strong></div>`;
        html += `<div class="company-info">${exp.company || exp.organization || 'Company'}`;
        if (exp.location) html += ` | ${exp.location}`;
        if (exp.type) html += ` | ${exp.type}`;
        html += `</div>`;
        html += `</div>`;
        html += `<div class="duration">${exp.duration || ''}</div>`;
        html += `</div>`;

        if (exp.achievements && exp.achievements.length > 0) {
          html += `<ul>`;
          exp.achievements.forEach((achievement: string) => {
            html += `<li>${achievement}</li>`;
          });
          html += `</ul>`;
        }
        html += `</div>`;
      });

      html += `</div>`;
    }

    // Projects - Enhanced Professional Layout
    if (output.projects && output.projects.length > 0) {
      html += `<div class="section">`;
      html += `<h2>Projects</h2>`;

      output.projects.forEach((project: any) => {
        html += `<div class="item">`;
        html += `<div class="header-row">`;
        html += `<div style="flex: 1;">`;
        html += `<div><strong>${project.name || 'Project'}</strong></div>`;
        if (project.technologies) html += `<div class="project-tech">${project.technologies}</div>`;
        html += `</div>`;
        if (project.duration) html += `<div class="duration">${project.duration}</div>`;
        html += `</div>`;

        if (project.description && project.description.length > 0) {
          html += `<ul>`;
          project.description.forEach((desc: string) => {
            html += `<li>${desc}</li>`;
          });
          html += `</ul>`;
        }

        if (project.githubUrl || project.liveUrl) {
          html += `<div style="margin: 2px 0 0 15px; font-size: 9pt;">`;
          if (project.githubUrl) html += `<a href="${project.githubUrl}" target="_blank">GitHub Repository</a>`;
          if (project.githubUrl && project.liveUrl) html += ` | `;
          if (project.liveUrl) html += `<a href="${project.liveUrl}" target="_blank">Live Demo</a>`;
          html += `</div>`;
        }

        html += `</div>`;
      });

      html += `</div>`;
    }

    // Education - Enhanced Professional Layout
    if (output.education && output.education.length > 0) {
      html += `<div class="section">`;
      html += `<h2>Education</h2>`;

      output.education.forEach((edu: any) => {
        html += `<div class="item">`;
        html += `<div><strong>${edu.degree || edu.qualification || 'Degree'}</strong></div>`;
        html += `<div class="company-info">${edu.institution || 'Institution'}`;
        if (edu.location) html += ` | ${edu.location}`;
        html += `</div>`;

        const eduDetails = [];
        if (edu.duration) eduDetails.push(edu.duration);
        if (edu.cgpa) eduDetails.push(`CGPA: ${edu.cgpa}`);
        if (edu.gpa) eduDetails.push(`GPA: ${edu.gpa}`);

        if (eduDetails.length > 0) {
          html += `<div class="education-details">${eduDetails.join(' | ')}</div>`;
        }

        if (edu.achievements && edu.achievements.length > 0) {
          html += `<ul>`;
          edu.achievements.forEach((achievement: string) => {
            html += `<li>${achievement}</li>`;
          });
          html += `</ul>`;
        }

        html += `</div>`;
      });

      html += `</div>`;
    }

    // Achievements - Enhanced Professional Layout
    if (output.achievements && output.achievements.length > 0) {
      html += `<div class="section">`;
      html += `<h2>Achievements</h2>`;

      output.achievements.forEach((achievement: any) => {
        html += `<div class="achievement-item">`;
        html += `<div class="achievement-title">${achievement.title || 'Achievement'}`;
        if (achievement.date) html += ` | ${achievement.date}`;
        html += `</div>`;
        html += `<div class="achievement-org">${achievement.organization || ''}</div>`;
        if (achievement.description) {
          html += `<div class="achievement-desc">${achievement.description}</div>`;
        }
        html += `</div>`;
      });

      html += `</div>`;
    }

    // Certifications - Enhanced Professional Layout (matching other sections)
    if (output.certifications && output.certifications.length > 0) {
      html += `<div class="section">`;
      html += `<h2>Certifications</h2>`;

      output.certifications.forEach((cert: any) => {
        html += `<div class="item">`;
        html += `<div class="header-row">`;
        html += `<div style="flex: 1;">`;
        html += `<div><strong>${cert.name || 'Certification'}</strong></div>`;
        if (cert.issuer) {
          html += `<div class="company-info">${cert.issuer}`;
          if (cert.credentialUrl) html += ` | <a href="${cert.credentialUrl}" target="_blank">View Credential</a>`;
          html += `</div>`;
        }
        html += `</div>`;
        if (cert.date) html += `<div class="duration">${cert.date}</div>`;
        html += `</div>`;
        html += `</div>`;
      });

      html += `</div>`;
    }

    // Additional Information - Enhanced Professional Layout
    if (output.additionalInfo) {
      const hasAdditional = output.additionalInfo.problemsSolved ||
        (output.additionalInfo.coursework?.length > 0) ||
        (output.additionalInfo.languages?.length > 0) ||
        (output.additionalInfo.interests?.length > 0);

      if (hasAdditional) {
        html += `<div class="section">`;
        html += `<h2>Additional Information</h2>`;

        if (output.additionalInfo.problemsSolved) {
          html += `<div class="additional-row">`;
          html += `<span class="additional-label">Coding:</span>`;
          html += `<span class="additional-value">${output.additionalInfo.problemsSolved}</span>`;
          html += `</div>`;
        }
        if (output.additionalInfo.coursework?.length > 0) {
          html += `<div class="additional-row">`;
          html += `<span class="additional-label">Coursework:</span>`;
          html += `<span class="additional-value">${output.additionalInfo.coursework.join(', ')}</span>`;
          html += `</div>`;
        }
        if (output.additionalInfo.languages?.length > 0) {
          html += `<div class="additional-row">`;
          html += `<span class="additional-label">Languages:</span>`;
          html += `<span class="additional-value">${output.additionalInfo.languages.join(', ')}</span>`;
          html += `</div>`;
        }
        if (output.additionalInfo.interests?.length > 0) {
          html += `<div class="additional-row">`;
          html += `<span class="additional-label">Interests:</span>`;
          html += `<span class="additional-value">${output.additionalInfo.interests.join(', ')}</span>`;
          html += `</div>`;
        }

        html += `</div>`;
      }
    }

    return html;
  };

  // Parse HTML content back to structured data for PDF generation
  // This parser handles both React Quill editor HTML and generateStyledHTMLForEditor HTML
  const parseHTMLToStructured = (htmlContent: string): any => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');

    const result: any = {
      contactInfo: {},
      summary: '',
      education: [],
      experience: [],
      projects: [],
      technicalSkills: {},
      achievements: [],
      certifications: [],
      additionalInfo: {}
    };

    // Extract text content helper (strips HTML tags)
    const getTextContent = (element: Element | null): string => {
      if (!element) return '';
      return element.textContent?.trim() || element.innerHTML?.replace(/<[^>]*>/g, '').trim() || '';
    };

    // Extract contact info - try both .contact-info div and first <p> after h1
    let contactDiv = doc.querySelector('.contact-info');
    if (!contactDiv) {
      // React Quill structure: h1 followed by p with contact info
      const h1 = doc.querySelector('h1');
      if (h1?.nextElementSibling?.tagName === 'P') {
        contactDiv = h1.nextElementSibling as Element;
      }
    }

    if (contactDiv) {
      // Extract all links first
      const links = contactDiv.querySelectorAll('a');
      links.forEach(link => {
        const href = link.getAttribute('href') || '';
        const text = getTextContent(link).toLowerCase();
        if (text.includes('linkedin') || href.includes('linkedin')) {
          // Ensure full URL for React-PDF Link component
          result.contactInfo.linkedin = href.startsWith('http') ? href : `https://${href.replace(/^https?:\/\//, '')}`;
        } else if (text.includes('github') || href.includes('github')) {
          result.contactInfo.github = href.startsWith('http') ? href : `https://${href.replace(/^https?:\/\//, '')}`;
        } else if (text.includes('portfolio') || href.includes('portfolio')) {
          result.contactInfo.portfolio = href.startsWith('http') ? href : `https://${href.replace(/^https?:\/\//, '')}`;
        }
      });

      // Extract text content (excluding links)
      const contactText = getTextContent(contactDiv);
      const contactParts = contactText.split('|').map(p => p.trim()).filter(p => p);
      contactParts.forEach(part => {
        const lowerPart = part.toLowerCase();
        // Skip if it's a link text (already processed)
        if (lowerPart.includes('linkedin') || lowerPart.includes('github') || lowerPart.includes('portfolio')) {
          return;
        }

        if (lowerPart.includes('@')) {
          result.contactInfo.email = part;
        } else if (/\d{3}[-.]?\d{3}[-.]?\d{4}/.test(part) || /\+\d+/.test(part)) {
          result.contactInfo.phone = part;
        } else if (part && !lowerPart.includes('http') && part.length > 2) {
          result.contactInfo.location = part;
        }
      });
    }

    // Parse by h2 headings directly (works for both React Quill and structured HTML)
    const h2s = doc.querySelectorAll('h2');

    h2s.forEach((heading, index) => {
      const sectionTitle = getTextContent(heading).toLowerCase();
      const nextH2 = h2s[index + 1];
      let currentElement = heading.nextElementSibling;

      // Professional Summary
      if (sectionTitle.includes('summary') || sectionTitle.includes('objective')) {
        if (currentElement && currentElement.tagName === 'P') {
          result.summary = getTextContent(currentElement);
        }
      }

      // Technical Skills - React Quill format: <p>Label:value</p>
      else if (sectionTitle.includes('skill') || sectionTitle.includes('technical')) {
        while (currentElement && currentElement !== nextH2) {
          if (currentElement.tagName === 'P') {
            const text = getTextContent(currentElement);
            const colonIndex = text.indexOf(':');
            if (colonIndex > 0) {
              const label = text.substring(0, colonIndex).toLowerCase().trim();
              const value = text.substring(colonIndex + 1).trim();
              const skills = value.split(',').map(s => s.trim()).filter(s => s);

              if (label.includes('language')) {
                result.technicalSkills.languages = skills;
              } else if (label.includes('framework')) {
                result.technicalSkills.frameworks = skills;
              } else if (label.includes('tool') || label.includes('developer')) {
                result.technicalSkills.developerTools = skills;
              } else if (label.includes('database')) {
                result.technicalSkills.databases = skills;
              } else if (label.includes('cloud') || label.includes('platform')) {
                result.technicalSkills.cloudPlatforms = skills;
              } else if (label.includes('concept')) {
                result.technicalSkills.concepts = skills;
              }
            }
          }
          currentElement = currentElement.nextElementSibling;
        }
      }

      // Professional Experience - React Quill format
      else if (sectionTitle.includes('experience') || sectionTitle.includes('internship')) {
        let currentExp: any = null;
        while (currentElement && currentElement !== nextH2) {
          if (currentElement.tagName === 'P') {
            const strong = currentElement.querySelector('strong');
            if (strong) {
              if (currentExp && (currentExp.title || currentExp.company)) {
                result.experience.push(currentExp);
              }
              currentExp = { achievements: [] };
              currentExp.title = getTextContent(strong);
            } else {
              const text = getTextContent(currentElement);
              if (text && currentExp) {
                if (text.includes('|')) {
                  const parts = text.split('|').map(p => p.trim());
                  currentExp.company = parts[0] || '';
                  if (parts.length > 1) currentExp.location = parts[1];
                  if (parts.length > 2) currentExp.type = parts[2];
                } else if (text.length > 0 && !currentExp.duration) {
                  currentExp.duration = text;
                }
              }
            }
          } else if (currentElement.tagName === 'UL' && currentExp) {
            currentExp.achievements = Array.from(currentElement.querySelectorAll('li')).map(li => getTextContent(li));
          }
          currentElement = currentElement.nextElementSibling;
        }
        if (currentExp && (currentExp.title || currentExp.company)) {
          result.experience.push(currentExp);
        }
      }

      // Education - React Quill format
      else if (sectionTitle.includes('education')) {
        let currentEdu: any = null;
        while (currentElement && currentElement !== nextH2) {
          if (currentElement.tagName === 'P') {
            const strong = currentElement.querySelector('strong');
            if (strong) {
              if (currentEdu && (currentEdu.degree || currentEdu.institution)) {
                result.education.push(currentEdu);
              }
              currentEdu = { achievements: [] };
              currentEdu.degree = getTextContent(strong);
            } else {
              const text = getTextContent(currentElement);
              if (text && currentEdu) {
                if (text.includes('|')) {
                  const parts = text.split('|').map(p => p.trim());
                  currentEdu.institution = parts[0] || '';
                  if (parts.length > 1) currentEdu.location = parts[1];
                } else if (text.length > 0 && !currentEdu.duration) {
                  const parts = text.split('|').map(p => p.trim());
                  if (parts.length > 0) currentEdu.duration = parts[0];
                  parts.forEach(part => {
                    if (part.includes('CGPA')) {
                      currentEdu.cgpa = part.replace(/CGPA:?\s*/i, '').trim();
                    } else if (part.includes('GPA')) {
                      currentEdu.gpa = part.replace(/GPA:?\s*/i, '').trim();
                    }
                  });
                }
              }
            }
          } else if (currentElement.tagName === 'UL' && currentEdu) {
            currentEdu.achievements = Array.from(currentElement.querySelectorAll('li')).map(li => getTextContent(li));
          }
          currentElement = currentElement.nextElementSibling;
        }
        if (currentEdu && (currentEdu.degree || currentEdu.institution)) {
          result.education.push(currentEdu);
        }
      }

      // Additional Information - React Quill format: <p>Label:value</p>
      else if (sectionTitle.includes('additional')) {
        while (currentElement && currentElement !== nextH2) {
          if (currentElement.tagName === 'P') {
            const text = getTextContent(currentElement);
            const colonIndex = text.indexOf(':');
            if (colonIndex > 0) {
              const label = text.substring(0, colonIndex).toLowerCase().trim();
              const value = text.substring(colonIndex + 1).trim();

              if (label.includes('coding') || label.includes('problem')) {
                result.additionalInfo.problemsSolved = value;
              } else if (label.includes('coursework')) {
                result.additionalInfo.coursework = value.split(',').map(s => s.trim());
              } else if (label.includes('language')) {
                result.additionalInfo.languages = value.split(',').map(s => s.trim());
              } else if (label.includes('interest')) {
                result.additionalInfo.interests = value.split(',').map(s => s.trim());
              }
            }
          }
          currentElement = currentElement.nextElementSibling;
        }
      }
    });

    // Also try structured format if .section divs exist (for backwards compatibility)
    const sections = doc.querySelectorAll('.section');
    sections.forEach(section => {
      const heading = section.querySelector('h2');
      if (!heading) return;

      const sectionTitle = getTextContent(heading).toLowerCase();

      // Professional Summary
      if (sectionTitle.includes('summary') || sectionTitle.includes('objective')) {
        const p = section.querySelector('p');
        if (p) {
          result.summary = getTextContent(p);
        }
      }

      // Technical Skills - handle both .skill-row structure and React Quill <p> structure
      else if (sectionTitle.includes('skill') || sectionTitle.includes('technical')) {
        // Try structured format first (.skill-row)
        const skillRows = section.querySelectorAll('.skill-row');
        if (skillRows.length > 0) {
          skillRows.forEach(row => {
            const label = row.querySelector('.skill-label')?.textContent?.trim().toLowerCase() || '';
            const value = row.querySelector('.skill-value')?.textContent?.trim() || '';
            const skills = value.split(',').map(s => s.trim()).filter(s => s);

            if (label.includes('language')) {
              result.technicalSkills.languages = skills;
            } else if (label.includes('framework')) {
              result.technicalSkills.frameworks = skills;
            } else if (label.includes('tool') || label.includes('developer')) {
              result.technicalSkills.developerTools = skills;
            } else if (label.includes('database')) {
              result.technicalSkills.databases = skills;
            } else if (label.includes('cloud') || label.includes('platform')) {
              result.technicalSkills.cloudPlatforms = skills;
            } else if (label.includes('concept')) {
              result.technicalSkills.concepts = skills;
            }
          });
        } else {
          // React Quill format: <p>Languages:value</p>, <p>Frameworks:value</p>, etc.
          const paragraphs = section.querySelectorAll('p');
          paragraphs.forEach(p => {
            const text = getTextContent(p);
            const colonIndex = text.indexOf(':');
            if (colonIndex > 0) {
              const label = text.substring(0, colonIndex).toLowerCase().trim();
              const value = text.substring(colonIndex + 1).trim();
              const skills = value.split(',').map(s => s.trim()).filter(s => s);

              if (label.includes('language')) {
                result.technicalSkills.languages = skills;
              } else if (label.includes('framework')) {
                result.technicalSkills.frameworks = skills;
              } else if (label.includes('tool') || label.includes('developer')) {
                result.technicalSkills.developerTools = skills;
              } else if (label.includes('database')) {
                result.technicalSkills.databases = skills;
              } else if (label.includes('cloud') || label.includes('platform')) {
                result.technicalSkills.cloudPlatforms = skills;
              } else if (label.includes('concept')) {
                result.technicalSkills.concepts = skills;
              }
            }
          });
        }
      }

      // Professional Experience - handle both .item structure and React Quill structure
      else if (sectionTitle.includes('experience') || sectionTitle.includes('internship')) {
        // Try structured format first (.item)
        const items = section.querySelectorAll('.item');
        if (items.length > 0) {
          items.forEach(item => {
            const exp: any = {
              achievements: []
            };

            // Get title from strong tag
            const titleEl = item.querySelector('strong');
            if (titleEl) {
              exp.title = getTextContent(titleEl);
            }

            // Get company info
            const companyEl = item.querySelector('.company-info');
            if (companyEl) {
              const companyText = getTextContent(companyEl);
              const parts = companyText.split('|').map(p => p.trim());
              exp.company = parts[0] || '';
              if (parts.length > 1) exp.location = parts[1];
              if (parts.length > 2) exp.type = parts[2];
            }

            // Get duration
            const durationEl = item.querySelector('.duration');
            if (durationEl) {
              exp.duration = getTextContent(durationEl);
            }

            // Get achievements from ul
            const ul = item.querySelector('ul');
            if (ul) {
              exp.achievements = Array.from(ul.querySelectorAll('li')).map(li => getTextContent(li));
            }

            if (exp.title || exp.company) {
              result.experience.push(exp);
            }
          });
        } else {
          // React Quill format: <p><strong>Title</strong></p>, <p>Company | Location | Type</p>, <p>Duration</p>, <ul><li>...</li></ul>
          let currentExp: any = null;
          let currentElement = section.firstElementChild;

          while (currentElement) {
            if (currentElement.tagName === 'P') {
              const strong = currentElement.querySelector('strong');
              if (strong) {
                // New experience entry
                if (currentExp && (currentExp.title || currentExp.company)) {
                  result.experience.push(currentExp);
                }
                currentExp = { achievements: [] };
                currentExp.title = getTextContent(strong);
              } else {
                const text = getTextContent(currentElement);
                if (text && currentExp) {
                  // Check if it's company info (contains |)
                  if (text.includes('|')) {
                    const parts = text.split('|').map(p => p.trim());
                    currentExp.company = parts[0] || '';
                    if (parts.length > 1) currentExp.location = parts[1];
                    if (parts.length > 2) currentExp.type = parts[2];
                  } else if (text.length > 0 && !currentExp.duration) {
                    // Likely duration
                    currentExp.duration = text;
                  }
                }
              }
            } else if (currentElement.tagName === 'UL' && currentExp) {
              currentExp.achievements = Array.from(currentElement.querySelectorAll('li')).map(li => getTextContent(li));
            }
            currentElement = currentElement.nextElementSibling;
          }

          // Add last experience
          if (currentExp && (currentExp.title || currentExp.company)) {
            result.experience.push(currentExp);
          }
        }
      }

      // Projects
      else if (sectionTitle.includes('project')) {
        const items = section.querySelectorAll('.item');
        items.forEach(item => {
          const project: any = {
            description: []
          };

          // Get name from strong tag
          const nameEl = item.querySelector('strong');
          if (nameEl) {
            project.name = getTextContent(nameEl);
          }

          // Get technologies
          const techEl = item.querySelector('.project-tech');
          if (techEl) {
            project.technologies = getTextContent(techEl);
          }

          // Get duration
          const durationEl = item.querySelector('.duration');
          if (durationEl) {
            project.duration = getTextContent(durationEl);
          }

          // Get description from ul
          const ul = item.querySelector('ul');
          if (ul) {
            project.description = Array.from(ul.querySelectorAll('li')).map(li => getTextContent(li));
          }

          // Get links
          const links = item.querySelectorAll('a');
          links.forEach(link => {
            const href = link.getAttribute('href');
            const text = getTextContent(link).toLowerCase();
            if (text.includes('github')) {
              project.githubUrl = href || '';
            } else if (text.includes('live') || text.includes('demo')) {
              project.liveUrl = href || '';
            }
          });

          if (project.name) {
            result.projects.push(project);
          }
        });
      }

      // Education - handle both .item structure and React Quill structure
      else if (sectionTitle.includes('education')) {
        // Try structured format first (.item)
        const items = section.querySelectorAll('.item');
        if (items.length > 0) {
          items.forEach(item => {
            const edu: any = {
              achievements: []
            };

            // Get degree from strong tag
            const degreeEl = item.querySelector('strong');
            if (degreeEl) {
              edu.degree = getTextContent(degreeEl);
            }

            // Get institution from company-info
            const companyEl = item.querySelector('.company-info');
            if (companyEl) {
              const companyText = getTextContent(companyEl);
              const parts = companyText.split('|').map(p => p.trim());
              edu.institution = parts[0] || '';
              if (parts.length > 1) edu.location = parts[1];
            }

            // Get education details (duration, CGPA, GPA)
            const detailsEl = item.querySelector('.education-details');
            if (detailsEl) {
              const detailsText = getTextContent(detailsEl);
              const parts = detailsText.split('|').map(p => p.trim());
              if (parts.length > 0) edu.duration = parts[0];
              parts.forEach(part => {
                if (part.includes('CGPA')) {
                  edu.cgpa = part.replace(/CGPA:?\s*/i, '').trim();
                } else if (part.includes('GPA')) {
                  edu.gpa = part.replace(/GPA:?\s*/i, '').trim();
                }
              });
            }

            // Get achievements from ul
            const ul = item.querySelector('ul');
            if (ul) {
              edu.achievements = Array.from(ul.querySelectorAll('li')).map(li => getTextContent(li));
            }

            if (edu.degree || edu.institution) {
              result.education.push(edu);
            }
          });
        } else {
          // React Quill format: <p><strong>Degree</strong></p>, <p>Institution | Location</p>, <p>Duration</p>, <ul><li>...</li></ul>
          let currentEdu: any = null;
          let currentElement = section.firstElementChild;

          while (currentElement) {
            if (currentElement.tagName === 'P') {
              const strong = currentElement.querySelector('strong');
              if (strong) {
                // New education entry
                if (currentEdu && (currentEdu.degree || currentEdu.institution)) {
                  result.education.push(currentEdu);
                }
                currentEdu = { achievements: [] };
                currentEdu.degree = getTextContent(strong);
              } else {
                const text = getTextContent(currentElement);
                if (text && currentEdu) {
                  // Check if it's institution info (contains |)
                  if (text.includes('|')) {
                    const parts = text.split('|').map(p => p.trim());
                    currentEdu.institution = parts[0] || '';
                    if (parts.length > 1) currentEdu.location = parts[1];
                  } else if (text.length > 0 && !currentEdu.duration) {
                    // Likely duration (may contain CGPA/GPA)
                    const parts = text.split('|').map(p => p.trim());
                    if (parts.length > 0) currentEdu.duration = parts[0];
                    parts.forEach(part => {
                      if (part.includes('CGPA')) {
                        currentEdu.cgpa = part.replace(/CGPA:?\s*/i, '').trim();
                      } else if (part.includes('GPA')) {
                        currentEdu.gpa = part.replace(/GPA:?\s*/i, '').trim();
                      }
                    });
                  }
                }
              }
            } else if (currentElement.tagName === 'UL' && currentEdu) {
              currentEdu.achievements = Array.from(currentElement.querySelectorAll('li')).map(li => getTextContent(li));
            }
            currentElement = currentElement.nextElementSibling;
          }

          // Add last education
          if (currentEdu && (currentEdu.degree || currentEdu.institution)) {
            result.education.push(currentEdu);
          }
        }
      }

      // Achievements
      else if (sectionTitle.includes('achievement')) {
        const items = section.querySelectorAll('.achievement-item');
        items.forEach(item => {
          const achievement: any = {};

          const titleEl = item.querySelector('.achievement-title');
          if (titleEl) {
            const titleText = getTextContent(titleEl);
            const parts = titleText.split('|').map(p => p.trim());
            achievement.title = parts[0] || '';
            if (parts.length > 1) achievement.date = parts[1];
          }

          const orgEl = item.querySelector('.achievement-org');
          if (orgEl) {
            achievement.organization = getTextContent(orgEl);
          }

          const descEl = item.querySelector('.achievement-desc');
          if (descEl) {
            achievement.description = getTextContent(descEl);
          }

          if (achievement.title) {
            result.achievements.push(achievement);
          }
        });
      }

      // Certifications
      else if (sectionTitle.includes('certification')) {
        const items = section.querySelectorAll('.cert-item');
        items.forEach(item => {
          const cert: any = {};

          const nameEl = item.querySelector('.cert-name');
          if (nameEl) {
            const nameText = getTextContent(nameEl);
            const parts = nameText.split('|').map(p => p.trim());
            cert.name = parts[0] || '';
            if (parts.length > 1) cert.date = parts[1];
          }

          const issuerEl = item.querySelector('.cert-issuer');
          if (issuerEl) {
            cert.issuer = getTextContent(issuerEl);
          }

          if (cert.name) {
            result.certifications.push(cert);
          }
        });
      }

      // Additional Information - handle both .additional-row structure and React Quill <p> structure
      else if (sectionTitle.includes('additional')) {
        // Try structured format first (.additional-row)
        const rows = section.querySelectorAll('.additional-row');
        if (rows.length > 0) {
          rows.forEach(row => {
            const label = row.querySelector('.additional-label')?.textContent?.trim().toLowerCase() || '';
            const value = row.querySelector('.additional-value')?.textContent?.trim() || '';

            if (label.includes('coding') || label.includes('problem')) {
              result.additionalInfo.problemsSolved = value;
            } else if (label.includes('coursework')) {
              result.additionalInfo.coursework = value.split(',').map(s => s.trim());
            } else if (label.includes('language')) {
              result.additionalInfo.languages = value.split(',').map(s => s.trim());
            } else if (label.includes('interest')) {
              result.additionalInfo.interests = value.split(',').map(s => s.trim());
            }
          });
        } else {
          // React Quill format: <p>Label:value</p>
          const paragraphs = section.querySelectorAll('p');
          paragraphs.forEach(p => {
            const text = getTextContent(p);
            const colonIndex = text.indexOf(':');
            if (colonIndex > 0) {
              const label = text.substring(0, colonIndex).toLowerCase().trim();
              const value = text.substring(colonIndex + 1).trim();

              if (label.includes('coding') || label.includes('problem')) {
                result.additionalInfo.problemsSolved = value;
              } else if (label.includes('coursework')) {
                result.additionalInfo.coursework = value.split(',').map(s => s.trim());
              } else if (label.includes('language')) {
                result.additionalInfo.languages = value.split(',').map(s => s.trim());
              } else if (label.includes('interest')) {
                result.additionalInfo.interests = value.split(',').map(s => s.trim());
              }
            }
          });
        }
      }
    });

    // Ensure all arrays and objects are properly initialized to match React-PDF template structure
    // This ensures the data structure exactly matches what ProfessionalResumeTemplate expects

    // Ensure experience has required fields
    result.experience = result.experience.map((exp: any) => ({
      title: exp.title || '',
      company: exp.company || '',
      location: exp.location || undefined,
      duration: exp.duration || '',
      type: exp.type || undefined,
      achievements: Array.isArray(exp.achievements) ? exp.achievements.filter((a: string) => a && a.trim()) : []
    })).filter((exp: any) => exp.title || exp.company);

    // Ensure projects have required fields
    result.projects = result.projects.map((project: any) => ({
      name: project.name || '',
      technologies: project.technologies || '',
      duration: project.duration || undefined,
      description: Array.isArray(project.description) ? project.description.filter((d: string) => d && d.trim()) : [],
      githubUrl: project.githubUrl || undefined,
      liveUrl: project.liveUrl || undefined
    })).filter((project: any) => project.name);

    // Ensure education has required fields
    result.education = result.education.map((edu: any) => ({
      degree: edu.degree || '',
      institution: edu.institution || '',
      location: edu.location || undefined,
      duration: edu.duration || '',
      cgpa: edu.cgpa || undefined,
      gpa: edu.gpa || undefined,
      achievements: Array.isArray(edu.achievements) ? edu.achievements.filter((a: string) => a && a.trim()) : []
    })).filter((edu: any) => edu.degree || edu.institution);

    // Ensure achievements have required fields
    result.achievements = result.achievements.map((achievement: any) => ({
      title: achievement.title || '',
      organization: achievement.organization || '',
      date: achievement.date || undefined,
      description: achievement.description || '',
      certificateUrl: achievement.certificateUrl || undefined
    })).filter((achievement: any) => achievement.title);

    // Ensure certifications have required fields
    result.certifications = result.certifications.map((cert: any) => ({
      name: cert.name || '',
      issuer: cert.issuer || '',
      date: cert.date || '',
      credentialUrl: cert.credentialUrl || undefined
    })).filter((cert: any) => cert.name);

    // Ensure technicalSkills arrays are properly formatted
    if (result.technicalSkills) {
      Object.keys(result.technicalSkills).forEach(key => {
        if (Array.isArray(result.technicalSkills[key])) {
          result.technicalSkills[key] = result.technicalSkills[key].filter((s: string) => s && s.trim());
        }
      });
    }

    // Ensure additionalInfo arrays are properly formatted
    if (result.additionalInfo) {
      if (result.additionalInfo.coursework && Array.isArray(result.additionalInfo.coursework)) {
        result.additionalInfo.coursework = result.additionalInfo.coursework.filter((c: string) => c && c.trim());
      }
      if (result.additionalInfo.languages && Array.isArray(result.additionalInfo.languages)) {
        result.additionalInfo.languages = result.additionalInfo.languages.filter((l: string) => l && l.trim());
      }
      if (result.additionalInfo.interests && Array.isArray(result.additionalInfo.interests)) {
        result.additionalInfo.interests = result.additionalInfo.interests.filter((i: string) => i && i.trim());
      }
    }

    return result;
  };

  const generateHTMLFromStructured = (output: any): string => {
    let html = '';

    // Name at the top (large heading)
    const candidateName = manualInputs.name || selectedCandidate?.name || 'Candidate Name';
    html += '<div style="text-align: center; margin-bottom: 10px;">';
    html += `<h1 style="font-size: 2rem; font-weight: 700; margin: 0; color: #1a1a1a;">${candidateName}</h1>`;
    html += '</div>';

    // Contact Information
    if (output.contactInfo) {
      const contact = output.contactInfo;
      const contactItems = [];

      if (contact.phone) contactItems.push(contact.phone);
      if (contact.email) contactItems.push(contact.email);
      if (contact.location) contactItems.push(contact.location);
      if (contact.linkedin) contactItems.push(`<a href="https://${contact.linkedin}" target="_blank">${contact.linkedin}</a>`);
      if (contact.github) contactItems.push(`<a href="https://${contact.github}" target="_blank">${contact.github}</a>`);
      if (contact.portfolio) contactItems.push(`<a href="${contact.portfolio}" target="_blank">Portfolio</a>`);
      if (contact.website) contactItems.push(`<a href="${contact.website}" target="_blank">Website</a>`);

      if (contactItems.length > 0) {
        html += '<div style="text-align: center; margin-bottom: 20px; font-size: 0.9rem;">';
        html += contactItems.join(' | ');
        html += '</div>';
        html += '<hr style="border: 0; border-top: 1px solid #ddd; margin: 20px 0;" />';
      }
    }

    // Professional Summary
    if (output.summary) {
      html += '<h2>Professional Summary</h2>';
      html += `<p>${output.summary}</p>`;
      html += '<p><br></p>';
    }

    // Education
    if (output.education && Array.isArray(output.education) && output.education.length > 0) {
      html += '<h2>Education</h2>';
      output.education.forEach((edu: any) => {
        html += `<p><strong>${edu.degree || edu.qualification || 'Degree'}</strong></p>`;

        const eduDetails = [];
        if (edu.institution) eduDetails.push(edu.institution);
        if (edu.location) eduDetails.push(edu.location);
        if (eduDetails.length > 0) {
          html += `<p>${eduDetails.join(', ')}</p>`;
        }

        const eduInfo = [];
        if (edu.duration) eduInfo.push(edu.duration);
        if (edu.cgpa) eduInfo.push(`CGPA: ${edu.cgpa}`);
        if (edu.gpa) eduInfo.push(`GPA: ${edu.gpa}`);
        if (eduInfo.length > 0) {
          html += `<p><em>${eduInfo.join(' | ')}</em></p>`;
        }

        if (edu.achievements && Array.isArray(edu.achievements) && edu.achievements.length > 0) {
          html += '<ul>';
          edu.achievements.forEach((achievement: string) => {
            html += `<li>${achievement}</li>`;
          });
          html += '</ul>';
        }
        html += '<p><br></p>';
      });
    }

    // Professional Experience (Full-time & Internships)
    if (output.experience && Array.isArray(output.experience) && output.experience.length > 0) {
      // Separate internships from full-time experience
      const internships = output.experience.filter((exp: any) =>
        exp.type?.toLowerCase().includes('intern') || exp.title?.toLowerCase().includes('intern')
      );
      const fullTimeExperience = output.experience.filter((exp: any) =>
        !exp.type?.toLowerCase().includes('intern') && !exp.title?.toLowerCase().includes('intern')
      );

      // Render Internships section
      if (internships.length > 0) {
        html += '<h2>Internships</h2>';
        internships.forEach((exp: any) => {
          html += `<p><strong>${exp.company || exp.organization || 'Company'}</strong></p>`;
          html += `<p><em>${exp.title || exp.position || 'Position'}</em></p>`;

          const expDetails = [];
          if (exp.duration) expDetails.push(exp.duration);
          if (exp.location) expDetails.push(exp.location);
          if (expDetails.length > 0) {
            html += `<p>${expDetails.join(' | ')}</p>`;
          }

          if (exp.achievements && Array.isArray(exp.achievements)) {
            html += '<ul>';
            exp.achievements.forEach((achievement: string) => {
              html += `<li>${achievement}</li>`;
            });
            html += '</ul>';
          } else if (exp.description) {
            html += `<p>${exp.description}</p>`;
          }
          html += '<p><br></p>';
        });
      }

      // Render Professional Experience section
      if (fullTimeExperience.length > 0) {
        html += '<h2>Professional Experience</h2>';
        fullTimeExperience.forEach((exp: any) => {
          html += `<p><strong>${exp.company || exp.organization || 'Company'}</strong></p>`;
          html += `<p><em>${exp.title || exp.position || 'Position'}</em></p>`;

          const expDetails = [];
          if (exp.duration) expDetails.push(exp.duration);
          if (exp.location) expDetails.push(exp.location);
          if (expDetails.length > 0) {
            html += `<p>${expDetails.join(' | ')}</p>`;
          }

          if (exp.achievements && Array.isArray(exp.achievements)) {
            html += '<ul>';
            exp.achievements.forEach((achievement: string) => {
              html += `<li>${achievement}</li>`;
            });
            html += '</ul>';
          } else if (exp.description) {
            html += `<p>${exp.description}</p>`;
          }
          html += '<p><br></p>';
        });
      }
    }

    // Projects
    if (output.projects && Array.isArray(output.projects) && output.projects.length > 0) {
      html += '<h2>Projects</h2>';
      output.projects.forEach((project: any) => {
        const projectTitle = project.name || 'Project';
        const techStack = project.technologies || project.techStack || '';

        if (techStack) {
          html += `<p><strong>${projectTitle}</strong> | <em>${techStack}</em></p>`;
        } else {
          html += `<p><strong>${projectTitle}</strong></p>`;
        }

        if (project.duration) {
          html += `<p><em>${project.duration}</em></p>`;
        }

        if (project.description && Array.isArray(project.description)) {
          html += '<ul>';
          project.description.forEach((desc: string) => {
            html += `<li>${desc}</li>`;
          });
          html += '</ul>';
        } else if (project.description) {
          html += `<p>${project.description}</p>`;
        }

        const projectLinks = [];
        if (project.githubUrl) {
          projectLinks.push(`<a href="${project.githubUrl.startsWith('http') ? project.githubUrl : 'https://' + project.githubUrl}" target="_blank">GitHub Repository</a>`);
        }
        if (project.liveUrl) {
          projectLinks.push(`<a href="${project.liveUrl.startsWith('http') ? project.liveUrl : 'https://' + project.liveUrl}" target="_blank">Live Demo</a>`);
        }
        if (projectLinks.length > 0) {
          html += `<p>${projectLinks.join(' | ')}</p>`;
        }

        html += '<p><br></p>';
      });
    }

    // Technical Skills (Categorized)
    if (output.technicalSkills) {
      html += '<h2>Technical Skills</h2>';
      const skills = output.technicalSkills;

      if (skills.languages && Array.isArray(skills.languages) && skills.languages.length > 0) {
        html += `<p><strong>Languages:</strong> ${skills.languages.join(', ')}</p>`;
      }
      if (skills.frameworks && Array.isArray(skills.frameworks) && skills.frameworks.length > 0) {
        html += `<p><strong>Frameworks:</strong> ${skills.frameworks.join(', ')}</p>`;
      }
      if (skills.developerTools && Array.isArray(skills.developerTools) && skills.developerTools.length > 0) {
        html += `<p><strong>Developer Tools:</strong> ${skills.developerTools.join(', ')}</p>`;
      }
      if (skills.databases && Array.isArray(skills.databases) && skills.databases.length > 0) {
        html += `<p><strong>Databases:</strong> ${skills.databases.join(', ')}</p>`;
      }
      if (skills.cloudPlatforms && Array.isArray(skills.cloudPlatforms) && skills.cloudPlatforms.length > 0) {
        html += `<p><strong>Cloud/Platforms:</strong> ${skills.cloudPlatforms.join(', ')}</p>`;
      }
      if (skills.concepts && Array.isArray(skills.concepts) && skills.concepts.length > 0) {
        html += `<p><strong>Concepts:</strong> ${skills.concepts.join(', ')}</p>`;
      }
      html += '<p><br></p>';
    }
    // Fallback for simple skills array (legacy format)
    else if (output.skills && Array.isArray(output.skills) && output.skills.length > 0) {
      html += '<h2>Skills</h2>';
      html += `<p>${output.skills.join(', ')}</p>`;
      html += '<p><br></p>';
    }

    // Achievements
    if (output.achievements && Array.isArray(output.achievements) && output.achievements.length > 0) {
      html += '<h2>Achievements</h2>';
      output.achievements.forEach((achievement: any) => {
        html += `<p><strong>${achievement.title || 'Achievement'}</strong></p>`;

        const achDetails = [];
        if (achievement.organization) achDetails.push(achievement.organization);
        if (achievement.date) achDetails.push(achievement.date);
        if (achDetails.length > 0) {
          html += `<p><em>${achDetails.join(' | ')}</em></p>`;
        }

        if (achievement.description) {
          html += `<p>${achievement.description}</p>`;
        }

        if (achievement.certificateUrl) {
          html += `<p><a href="${achievement.certificateUrl.startsWith('http') ? achievement.certificateUrl : 'https://' + achievement.certificateUrl}" target="_blank">View Certificate</a></p>`;
        }

        html += '<p><br></p>';
      });
    }

    // Certifications (matching achievements style)
    if (output.certifications && Array.isArray(output.certifications) && output.certifications.length > 0) {
      html += '<h2>Certifications</h2>';
      output.certifications.forEach((cert: any) => {
        html += `<p><strong>${cert.name || 'Certification'}</strong></p>`;

        const certDetails = [];
        if (cert.issuer) certDetails.push(cert.issuer);
        if (cert.date) certDetails.push(cert.date);
        if (certDetails.length > 0) {
          html += `<p><em>${certDetails.join(' | ')}</em></p>`;
        }

        if (cert.credentialUrl) {
          html += `<p><a href="${cert.credentialUrl.startsWith('http') ? cert.credentialUrl : 'https://' + cert.credentialUrl}" target="_blank">View Credential</a></p>`;
        }

        html += '<p><br></p>';
      });
    }

    // Additional Information
    if (output.additionalInfo) {
      const addInfo = output.additionalInfo;
      const hasAnyInfo = addInfo.problemsSolved ||
        (addInfo.coursework && Array.isArray(addInfo.coursework) && addInfo.coursework.length > 0) ||
        (addInfo.languages && Array.isArray(addInfo.languages) && addInfo.languages.length > 0) ||
        (addInfo.interests && Array.isArray(addInfo.interests) && addInfo.interests.length > 0);

      if (hasAnyInfo) {
        html += '<h2>Additional Information</h2>';

        if (addInfo.problemsSolved) {
          html += `<p><strong>Problem Solving:</strong> ${addInfo.problemsSolved}</p>`;
        }
        if (addInfo.coursework && Array.isArray(addInfo.coursework) && addInfo.coursework.length > 0) {
          html += `<p><strong>Coursework:</strong> ${addInfo.coursework.join(', ')}</p>`;
        }
        if (addInfo.languages && Array.isArray(addInfo.languages) && addInfo.languages.length > 0) {
          html += `<p><strong>Languages:</strong> ${addInfo.languages.join(', ')}</p>`;
        }
        if (addInfo.interests && Array.isArray(addInfo.interests) && addInfo.interests.length > 0) {
          html += `<p><strong>Interests:</strong> ${addInfo.interests.join(', ')}</p>`;
        }
        html += '<p><br></p>';
      }
    }

    return html;
  };

  const formatEducationToHTML = (education: any): string => {
    if (typeof education === 'string') {
      return `<p>${education}</p>`;
    }

    if (Array.isArray(education)) {
      return education.map((edu) => {
        let html = '<div style="margin-bottom: 15px;">';
        html += `<p><strong>${edu.degree || edu.qualification || 'Degree'}</strong></p>`;
        html += `<p>${edu.institution || edu.school || 'Institution'} â€¢ ${edu.year || edu.graduation || 'Year'}</p>`;
        html += '</div>';
        return html;
      }).join('');
    }

    return '<p></p>';
  };

  const formatExperienceToHTML = (experience: any): string => {
    if (typeof experience === 'string') {
      return experience.replace(/\n/g, '<br/>');
    }

    if (Array.isArray(experience)) {
      return experience.map((exp) => {
        let html = '<div style="margin-bottom: 20px;">';
        html += `<h3>${exp.title || exp.position || 'Position'}</h3>`;
        html += `<p><strong>${exp.company || exp.organization || 'Company'}</strong> â€¢ ${exp.duration || exp.period || 'Duration'}</p>`;

        if (exp.achievements && Array.isArray(exp.achievements)) {
          html += '<ul>';
          exp.achievements.forEach((achievement: string) => {
            html += `<li>${achievement}</li>`;
          });
          html += '</ul>';
        } else if (exp.description) {
          html += `<p>${exp.description}</p>`;
        }

        html += '</div>';
        return html;
      }).join('');
    }

    return '';
  };

  // Helper function to parse certifications text into array format
  const parseCertifications = (certificationsText: string): any[] => {
    if (!certificationsText || !certificationsText.trim()) {
      return [];
    }

    const lines = certificationsText.split('\n').filter(line => line.trim());
    const certifications: any[] = [];

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) return;

      // Try to parse formats like:
      // "Certification Name - Issuer - Date"
      // "Certification Name | Issuer | Date"
      // "Certification Name"
      const dashMatch = trimmed.match(/^(.+?)\s*-\s*(.+?)\s*-\s*(.+)$/);
      const pipeMatch = trimmed.match(/^(.+?)\s*\|\s*(.+?)\s*\|\s*(.+)$/);

      if (dashMatch) {
        certifications.push({
          name: dashMatch[1].trim(),
          issuer: dashMatch[2].trim(),
          date: dashMatch[3].trim()
        });
      } else if (pipeMatch) {
        certifications.push({
          name: pipeMatch[1].trim(),
          issuer: pipeMatch[2].trim(),
          date: pipeMatch[3].trim()
        });
      } else {
        // Just the name, use defaults
        certifications.push({
          name: trimmed,
          issuer: '',
          date: ''
        });
      }
    });

    return certifications;
  };

  const handleCreateResume = async () => {
    if (!selectedJobForResume || !selectedCandidateId) {
      showNotification('Please select a job and candidate', 'error');
      return;
    }

    if (!selectedProfileId) {
      showNotification('Please select a profile for resume generation', 'warning');
      return;
    }

    setIsCreatingResume(true);

    const selectedProfile = profiles.find((p: any) => p._id === selectedProfileId);

    try {
      const jobDescription = `
Job Title: ${selectedJobForResume.title || 'N/A'}
Company: ${selectedJobForResume.company || 'N/A'}
Category: ${selectedJobForResume.category || 'N/A'}
Description: ${selectedJobForResume.description || 'Please apply for this position'}
      `.trim();

      // Build comprehensive candidate experience from manual inputs, profile, and candidate data
      const candidateData = candidates.find((c: any) => c.id === selectedCandidateId);

      let candidateExperience = `Profile Type: ${selectedProfile.profileType}\n\n`;

      // Add Name if manually entered
      if (manualInputs.name) {
        candidateExperience += `NAME: ${manualInputs.name}\n\n`;
      }

      // Contact Information - Prioritize manual inputs, fallback to profile/candidate data
      candidateExperience += `CONTACT INFORMATION:\n`;
      const phone = manualInputs.phone || candidateData?.phone || selectedProfile.phone;
      const email = manualInputs.email || candidateData?.email;
      const location = manualInputs.location || selectedProfile.location;
      const linkedin = manualInputs.linkedin || selectedProfile.linkedin;
      const github = manualInputs.github || selectedProfile.github;
      const portfolio = manualInputs.portfolio || selectedProfile.portfolio;

      if (phone) candidateExperience += `Phone: ${phone}\n`;
      if (email) candidateExperience += `Email: ${email}\n`;
      if (location) candidateExperience += `Location: ${location}\n`;
      if (linkedin) candidateExperience += `LinkedIn: ${linkedin}\n`;
      if (github) candidateExperience += `GitHub: ${github}\n`;
      if (portfolio) candidateExperience += `Portfolio: ${portfolio}\n`;
      candidateExperience += `\n`;

      // Professional Summary
      candidateExperience += `PROFESSIONAL SUMMARY:\n${selectedProfile.summary || 'Experienced professional'}\n\n`;

      // Education
      if (selectedProfile.education) {
        candidateExperience += `EDUCATION:\n${selectedProfile.education}\n\n`;
      }

      // Skills
      candidateExperience += `SKILLS:\n${Array.isArray(selectedProfile.skills) ? selectedProfile.skills.join(', ') : selectedProfile.skills || 'Various technical skills'}\n\n`;

      // Experience/Internships
      if (selectedProfile.experience) {
        candidateExperience += `PROFESSIONAL EXPERIENCE:\n${selectedProfile.experience}\n\n`;
      }

      // Projects - Prioritize manual input, then profile
      const projectsData = manualInputs.projects || selectedProfile.projects;
      if (projectsData) {
        candidateExperience += `PROJECTS:\n${projectsData}\n\n`;
      }

      // Achievements
      if (selectedProfile.achievements) {
        candidateExperience += `ACHIEVEMENTS:\n${selectedProfile.achievements}\n\n`;
      }

      // Certifications - NOT sent to LLM, will be injected directly into resume output

      // Additional Info (Coursework, Problem Solving Stats, etc.)
      if (selectedProfile.coursework) {
        candidateExperience += `COURSEWORK:\n${selectedProfile.coursework}\n\n`;
      }
      if (selectedProfile.problemsSolved) {
        candidateExperience += `PROBLEM SOLVING:\n${selectedProfile.problemsSolved}\n\n`;
      }

      candidateExperience = candidateExperience.trim();

      const result = await generateTailoredResume({
        jobDescription,
        candidateExperience,
        customUserPrompts: extraKeywords || undefined,
        techStack: selectedProfile?.techStack || undefined,
        improvementType: 'initial'
      });

      if (result.success && result.resume) {
        // Parse certifications from profile and inject directly into output
        const profileCertifications = selectedProfile.certifications
          ? parseCertifications(selectedProfile.certifications)
          : [];

        // Merge certifications: profile certifications take precedence
        const mergedOutput = {
          ...result.resume.output,
          certifications: profileCertifications.length > 0
            ? profileCertifications
            : ((result.resume.output as any).certifications || [])
        };

        // Generate professional LaTeX-quality HTML for preview and editing
        const htmlContent = generateStyledHTMLForEditor(mergedOutput);

        setGeneratedResume({
          ...result.resume,
          candidateId: selectedCandidateId,
          jobId: selectedJobForResume.id,
          profileType: selectedProfile.profileType,
          output: {
            ...mergedOutput,
            htmlContent,
            isCustom: false
          }
        });

        setIsCreatingResume(false);
        showNotification(`ATS-friendly resume created successfully using ${selectedProfile?.profileType} profile!`);
      } else {
        throw new Error(result.error || 'Failed to generate resume');
      }
    } catch (error: any) {
      setIsCreatingResume(false);
      showNotification(error.message || 'Failed to generate resume. Please try again.', 'error');
    }
  };

  const handleRegenerateResume = async () => {
    if (!selectedJobForResume || !selectedCandidateId || !generatedResume) {
      showNotification('Missing required data for regeneration', 'error');
      return;
    }

    if (!selectedProfileId) {
      showNotification('Please select a profile for resume regeneration', 'warning');
      return;
    }

    setIsCreatingResume(true);

    const selectedProfile = profiles.find((p: any) => p._id === selectedProfileId);

    try {
      const jobDescription = `
Job Title: ${selectedJobForResume.title || 'N/A'}
Company: ${selectedJobForResume.company || 'N/A'}
Category: ${selectedJobForResume.category || 'N/A'}
Description: ${selectedJobForResume.description || 'Please apply for this position'}
      `.trim();

      // Build comprehensive candidate experience from manual inputs, profile, and candidate data
      const candidateData = candidates.find((c: any) => c.id === selectedCandidateId);

      let candidateExperience = `Profile Type: ${selectedProfile.profileType}\n\n`;

      // Add Name if manually entered
      if (manualInputs.name) {
        candidateExperience += `NAME: ${manualInputs.name}\n\n`;
      }

      // Contact Information - Prioritize manual inputs, fallback to profile/candidate data
      candidateExperience += `CONTACT INFORMATION:\n`;
      const phone = manualInputs.phone || candidateData?.phone || selectedProfile.phone;
      const email = manualInputs.email || candidateData?.email;
      const location = manualInputs.location || selectedProfile.location;
      const linkedin = manualInputs.linkedin || selectedProfile.linkedin;
      const github = manualInputs.github || selectedProfile.github;
      const portfolio = manualInputs.portfolio || selectedProfile.portfolio;

      if (phone) candidateExperience += `Phone: ${phone}\n`;
      if (email) candidateExperience += `Email: ${email}\n`;
      if (location) candidateExperience += `Location: ${location}\n`;
      if (linkedin) candidateExperience += `LinkedIn: ${linkedin}\n`;
      if (github) candidateExperience += `GitHub: ${github}\n`;
      if (portfolio) candidateExperience += `Portfolio: ${portfolio}\n`;
      candidateExperience += `\n`;

      // Professional Summary
      candidateExperience += `PROFESSIONAL SUMMARY:\n${selectedProfile.summary || 'Experienced professional'}\n\n`;

      // Education
      if (selectedProfile.education) {
        candidateExperience += `EDUCATION:\n${selectedProfile.education}\n\n`;
      }

      // Skills
      candidateExperience += `SKILLS:\n${Array.isArray(selectedProfile.skills) ? selectedProfile.skills.join(', ') : selectedProfile.skills || 'Various technical skills'}\n\n`;

      // Experience/Internships
      if (selectedProfile.experience) {
        candidateExperience += `PROFESSIONAL EXPERIENCE:\n${selectedProfile.experience}\n\n`;
      }

      // Projects - Prioritize manual input, then profile
      const projectsData = manualInputs.projects || selectedProfile.projects;
      if (projectsData) {
        candidateExperience += `PROJECTS:\n${projectsData}\n\n`;
      }

      // Achievements
      if (selectedProfile.achievements) {
        candidateExperience += `ACHIEVEMENTS:\n${selectedProfile.achievements}\n\n`;
      }

      // Certifications - NOT sent to LLM, will be injected directly into resume output

      // Additional Info (Coursework, Problem Solving Stats, etc.)
      if (selectedProfile.coursework) {
        candidateExperience += `COURSEWORK:\n${selectedProfile.coursework}\n\n`;
      }
      if (selectedProfile.problemsSolved) {
        candidateExperience += `PROBLEM SOLVING:\n${selectedProfile.problemsSolved}\n\n`;
      }

      candidateExperience = candidateExperience.trim();

      const existingResumeText = JSON.stringify(generatedResume.output, null, 2);

      const result = await generateTailoredResume({
        jobDescription,
        candidateExperience,
        existingResume: existingResumeText,
        improvementType: 'full_regeneration',
        customUserPrompts: extraKeywords || undefined,
        techStack: selectedProfile?.techStack || undefined
      });

      if (result.success && result.resume) {
        // Parse certifications from profile and inject directly into output
        const profileCertifications = selectedProfile.certifications
          ? parseCertifications(selectedProfile.certifications)
          : [];

        // Merge certifications: profile certifications take precedence
        const mergedOutput = {
          ...result.resume.output,
          certifications: profileCertifications.length > 0
            ? profileCertifications
            : ((result.resume.output as any).certifications || [])
        };

        // Generate professional LaTeX-quality HTML for preview and editing
        const htmlContent = generateStyledHTMLForEditor(mergedOutput);

        setGeneratedResume({
          ...result.resume,
          candidateId: selectedCandidateId,
          jobId: selectedJobForResume.id,
          profileType: selectedProfile.profileType,
          output: {
            ...mergedOutput,
            htmlContent,
            isCustom: false
          }
        });

        setIsCreatingResume(false);
        showNotification(`Resume regenerated successfully using ${selectedProfile?.profileType} profile!`);
      } else {
        throw new Error(result.error || 'Failed to regenerate resume');
      }
    } catch (error: any) {
      setIsCreatingResume(false);
      showNotification(error.message || 'Failed to regenerate resume. Please try again.', 'error');
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, md: 4 } }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            fontWeight: 700,
            color: theme.palette.text.primary,
            mb: 1,
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' }
          }}
        >
          Apply Jobs for Candidates
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: theme.palette.text.secondary,
            fontSize: { xs: '0.875rem', sm: '1rem' }
          }}
        >
          Select a candidate and apply for jobs.
        </Typography>
      </Box>

      {/* Controls Card */}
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
          Filters & Controls
        </Typography>

        <Box sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: selectedCandidateId ? 'repeat(2, 1fr)' : 'repeat(2, 1fr)',
            md: selectedCandidateId ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)'
          },
          gap: { xs: 2, sm: 2, md: 3 }
        }}>
          {/* Candidate Selection */}
          <FormControl fullWidth>
            <InputLabel>Select Candidate</InputLabel>
            <Select
              value={selectedCandidateId}
              label="Select Candidate"
              onChange={(e) => handleCandidateChange(e.target.value as string)}
              onOpen={() => {
                // Auto-refresh candidates when dropdown opens
                dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }));
              }}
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
              maxDate={tomorrow}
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

          {/* Category Filter - Multi-Select */}
          <FormControl fullWidth>
            <InputLabel>Category</InputLabel>
            <Select
              multiple
              value={selectedCategory}
              label="Category"
              onChange={(e) => handleCategoryChange(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
              renderValue={(selected) => (selected as string[]).join(', ')}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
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
            mt: { xs: 2, md: 3 },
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
              src={selectedCandidate?.avatar}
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
                {selectedCandidate?.name}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  mb: 0.5,
                  fontSize: { xs: '0.8rem', sm: '0.875rem' }
                }}
              >
                {selectedCandidate?.email}
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: { xs: 'center', sm: 'flex-start' } }}>
                <Chip
                  label="Candidate"
                  size="small"
                  sx={{
                    background: theme.palette.info.main,
                    color: 'white',
                    fontWeight: 500,
                    fontSize: { xs: '0.75rem', sm: '0.875rem' }
                  }}
                />
              </Box>
            </Box>
          </Box>
        )}

        {/* Info Text */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mt: 2,
            fontStyle: 'italic',
            fontSize: { xs: '0.8rem', sm: '0.875rem' }
          }}
        >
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
      <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, background: 'white' }}>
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
            {selectedCandidateId
              ? `Available Jobs (${filteredJobs.length})`
              : `Available Jobs (${filteredJobs.length})`
            }
          </Typography>
          <Box sx={{ display: 'flex', gap: { xs: 1, sm: 2 }, alignItems: 'center', width: { xs: '100%', sm: 'auto' } }}>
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
                      px: { xs: 2, sm: 3 },
                      py: { xs: 0.75, sm: 1 },
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      fontWeight: 600,
                      borderRadius: 2,
                      transition: 'all 0.2s ease-in-out',
                      width: { xs: '100%', sm: 'auto' }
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
        <Box sx={{
          mb: { xs: 2, md: 3 },
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 2, sm: 2 },
          alignItems: { xs: 'stretch', sm: 'center' }
        }}>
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
                fontSize: { xs: '0.875rem', sm: '1rem' },
                fontWeight: 500,
                '&::placeholder': {
                  color: theme.palette.text.secondary,
                  opacity: 0.8,
                },
              },
            }}
          />
          {selectedCandidateId && (
            <FormControl sx={{ minWidth: { xs: '100%', sm: 180 } }}>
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
            maxHeight: { xs: '60vh', sm: '70vh' },
            overflowX: 'auto',
            overflowY: 'auto'
          }}
        >
          <Table sx={{ minWidth: { xs: 800, sm: 650 } }}>
            <TableHead sx={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: theme.palette.grey[50] }}>
              <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                <TableCell sx={{
                  fontWeight: 600,
                  fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                  color: theme.palette.text.primary,
                  px: { xs: 1, sm: 2 }
                }}>Job ID</TableCell>
                <TableCell sx={{
                  fontWeight: 600,
                  fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                  color: theme.palette.text.primary,
                  px: { xs: 1, sm: 2 }
                }}>Title</TableCell>
                <TableCell sx={{
                  fontWeight: 600,
                  fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                  color: theme.palette.text.primary,
                  px: { xs: 1, sm: 2 }
                }}>Company</TableCell>
                {selectedCandidateId && (
                  <TableCell sx={{
                    fontWeight: 600,
                    fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                    color: theme.palette.text.primary,
                    px: { xs: 1, sm: 2 }
                  }} align="center">YOE</TableCell>
                )}
                <TableCell sx={{
                  fontWeight: 600,
                  fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                  color: theme.palette.text.primary,
                  px: { xs: 1, sm: 2 }
                }} align="center">Date</TableCell>
                <TableCell sx={{
                  fontWeight: 600,
                  fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                  color: theme.palette.text.primary,
                  pr: { xs: 1, sm: 2 },
                  px: { xs: 1, sm: 2 }
                }} align="center">Created By</TableCell>
                {!selectedCandidateId && (
                  <TableCell sx={{
                    fontWeight: 600,
                    fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                    color: theme.palette.text.primary,
                    px: { xs: 1, sm: 2 }
                  }} align="center">Applications</TableCell>
                )}
                {selectedCandidateId && (
                  <>
                    <TableCell sx={{
                      fontWeight: 600,
                      fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                      color: theme.palette.text.primary,
                      px: { xs: 1, sm: 2 }
                    }} align="center">Flag</TableCell>
                    <TableCell sx={{
                      fontWeight: 600,
                      fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                      color: theme.palette.text.primary,
                      px: { xs: 1, sm: 2 }
                    }} align="center">Save</TableCell>
                    <TableCell sx={{
                      fontWeight: 600,
                      fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                      color: theme.palette.text.primary,
                      px: { xs: 1, sm: 2 }
                    }} align="center">Dashboard</TableCell>
                    <TableCell sx={{
                      fontWeight: 600,
                      fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                      color: theme.palette.text.primary,
                      px: { xs: 1, sm: 2 }
                    }} align="center">Resume</TableCell>
                    <TableCell sx={{
                      fontWeight: 600,
                      fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                      color: theme.palette.text.primary,
                      pl: { xs: 2, sm: 4 },
                      px: { xs: 1, sm: 2 }
                    }}>Job URL</TableCell>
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
                  <TableCell colSpan={12} align="center" sx={{ py: 8 }}>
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
                  <TableCell colSpan={12} align="center" sx={{ py: 4 }}>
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
                  <TableCell colSpan={12} align="center" sx={{ py: 4 }}>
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
                  return (
                    <TableRow key={rowKey} hover sx={{ '&:hover': { backgroundColor: theme.palette.grey[50] } }}>
                      <TableCell sx={{ py: { xs: 1, sm: 2 }, px: { xs: 1, sm: 2 } }}>
                        <Chip
                          label={job.id}
                          size="small"
                          variant="outlined"
                          sx={{
                            fontFamily: 'monospace',
                            fontSize: { xs: '0.7rem', sm: '0.875rem' },
                            height: { xs: 24, sm: 28 },
                            fontWeight: 600
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ py: { xs: 1, sm: 2 }, px: { xs: 1, sm: 2 } }}>
                        <Typography
                          variant="body1"
                          sx={{
                            fontWeight: 700,
                            color: theme.palette.text.primary,
                            fontSize: { xs: '0.8rem', sm: '0.95rem' },
                            wordBreak: 'break-word'
                          }}
                        >
                          {job.title}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: { xs: 1, sm: 2 }, px: { xs: 1, sm: 2 } }}>
                        <Typography
                          variant="body1"
                          color="text.secondary"
                          sx={{
                            fontWeight: 600,
                            fontSize: { xs: '0.8rem', sm: '0.95rem' },
                            wordBreak: 'break-word'
                          }}
                        >
                          {job.company}
                        </Typography>
                      </TableCell>
                      {selectedCandidateId && (
                        <TableCell align="center" sx={{ py: { xs: 1, sm: 2 }, px: { xs: 1, sm: 2 } }}>
                          {job.jobExperience !== undefined && job.jobExperience !== null ? (
                            <Chip
                              label={`${job.jobExperience} yrs`}
                              size="small"
                              color="info"
                              variant="outlined"
                              sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' }, height: { xs: 24, sm: 28 }, fontWeight: 600 }}
                            />
                          ) : (
                            <Typography variant="body2" color="text.disabled" sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                              -
                            </Typography>
                          )}
                        </TableCell>
                      )}
                      <TableCell align="center" sx={{ py: { xs: 1, sm: 2 }, px: { xs: 1, sm: 2 } }}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                        >
                          {job.date
                            ? (() => {
                              // FIX: Use UTC dates to prevent timezone conversion issues
                              const date = new Date(job.date);
                              const utcDate = new Date(Date.UTC(
                                date.getUTCFullYear(),
                                date.getUTCMonth(),
                                date.getUTCDate()
                              ));
                              return utcDate.toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                timeZone: 'UTC'
                              });
                            })()
                            : 'N/A'
                          }
                        </Typography>
                      </TableCell>
                      <TableCell align="center" sx={{ py: { xs: 1, sm: 2 }, px: { xs: 1, sm: 2 } }}>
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
                            fontSize: { xs: '0.7rem', sm: '0.8rem' },
                            height: { xs: 22, sm: 26 },
                            minWidth: { xs: 70, sm: 100 }
                          }}
                        />
                      </TableCell>
                      {!selectedCandidateId && (
                        <TableCell align="center" sx={{ py: { xs: 1, sm: 2 }, px: { xs: 1, sm: 2 } }}>
                          <Chip
                            label={`${job.applicationCount} ${job.applicationCount === 1 ? 'App' : 'Apps'}`}
                            size="small"
                            sx={{
                              backgroundColor: theme.palette.info.light,
                              color: theme.palette.info.dark,
                              fontWeight: 600,
                              fontSize: { xs: '0.7rem', sm: '0.875rem' },
                              height: { xs: 24, sm: 28 }
                            }}
                          />
                        </TableCell>
                      )}
                      {selectedCandidateId && (
                        <>
                          <TableCell align="center" sx={{ py: { xs: 1, sm: 2 }, px: { xs: 0.5, sm: 2 } }}>
                            <Button
                              variant={flaggedJobs.has(`${job.id}_${job.appliedAt}`) ? "contained" : "outlined"}
                              size="small"
                              onClick={() => handleToggleFlag(job)}
                              startIcon={<Flag size={14} />}
                              sx={{
                                textTransform: 'none',
                                fontSize: { xs: '0.7rem', sm: '0.875rem' },
                                fontWeight: 600,
                                px: { xs: 1, sm: 1.5 },
                                py: { xs: 0.25, sm: 0.5 },
                                minWidth: { xs: 60, sm: 80 },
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
                          <TableCell align="center" sx={{ py: { xs: 1, sm: 2 }, px: { xs: 0.5, sm: 2 } }}>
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
                                px: { xs: 1, sm: 2 },
                                py: { xs: 0.25, sm: 0.5 },
                                fontSize: { xs: '0.7rem', sm: '0.875rem' },
                                fontWeight: 600,
                                borderRadius: 2,
                                transition: 'all 0.2s ease-in-out'
                              }}
                            >
                              {savedJobs.has(`${job.id}_${job.appliedAt}`) ? 'Saved' : 'Save'}
                            </Button>
                          </TableCell>
                          <TableCell align="center" sx={{ py: { xs: 1, sm: 2 }, px: { xs: 0.5, sm: 2 } }}>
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
                                  width: { xs: 28, sm: 32 },
                                  height: { xs: 28, sm: 32 },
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
                          <TableCell align="center" sx={{ py: { xs: 1, sm: 2 }, px: { xs: 0.5, sm: 2 } }}>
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
                                px: { xs: 1, sm: 2.5 },
                                py: { xs: 0.25, sm: 0.75 },
                                fontSize: { xs: '0.7rem', sm: '0.875rem' },
                                fontWeight: 600,
                                borderRadius: 2,
                                transition: 'all 0.2s ease-in-out'
                              }}
                            >
                              Resume
                            </Button>
                          </TableCell>
                          <TableCell sx={{ py: { xs: 1, sm: 2 }, px: { xs: 1, sm: 2 } }}>
                            <Tooltip title={copiedJobUrls.has(job.id) ? 'Copied!' : 'Copy job URL'}>
                              <Button
                                size="small"
                                startIcon={copiedJobUrls.has(job.id) ? <Check size={14} /> : <Copy size={14} />}
                                onClick={() => handleCopyJobUrl(job.url, job.id)}
                                sx={{
                                  textTransform: 'none',
                                  fontSize: { xs: '0.7rem', sm: '0.875rem' },
                                  fontWeight: 600,
                                  px: { xs: 1, sm: 1.5 },
                                  py: { xs: 0.25, sm: 0.5 },
                                  color: copiedJobUrls.has(job.id)
                                    ? theme.palette.success.main
                                    : theme.palette.primary.main,
                                  '&:hover': {
                                    backgroundColor: copiedJobUrls.has(job.id)
                                      ? theme.palette.success.light + '20'
                                      : theme.palette.primary.light + '20',
                                  }
                                }}
                              >
                                {copiedJobUrls.has(job.id) ? 'Copied' : 'Copy'}
                              </Button>
                            </Tooltip>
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
          Add New Job
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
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
        <DialogActions sx={{ p: { xs: 2, sm: 3 }, pt: { xs: 1, sm: 1 }, gap: { xs: 1, sm: 2 } }}>
          <Button
            onClick={handleCloseAddJobModal}
            disabled={isCreatingJob}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 }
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
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontWeight: 600,
              borderRadius: 2,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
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
            minHeight: { xs: '90vh', sm: '80vh' },
            m: { xs: 1, sm: 4 },
            maxHeight: { xs: '95vh', sm: '90vh' }
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2,
          borderBottom: `1px solid ${theme.palette.grey[200]}`,
          fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' },
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <Box>Create Tailored Resume</Box>
          <Tooltip title={isPromptCopied ? "Copied!" : "Copy AI Prompt (What will be sent to AI)"}>
            <IconButton
              onClick={handleCopyResumePrompt}
              disabled={isCopyingPrompt}
              sx={{
                color: theme.palette.primary.main,
                '&:hover': {
                  backgroundColor: theme.palette.primary.light + '20',
                },
                '&:disabled': {
                  opacity: 0.5
                }
              }}
            >
              {isCopyingPrompt ? (
                <CircularProgress size={20} />
              ) : isPromptCopied ? (
                <Check size={20} />
              ) : (
                <Copy size={20} />
              )}
            </IconButton>
          </Tooltip>
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          {selectedJobForResume && selectedCandidateId && (
            <Box sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              minHeight: { xs: 'auto', md: '60vh' }
            }}>
              {/* Left Side - All Inputs */}
              <Box sx={{
                flex: 1,
                p: { xs: 2, sm: 3 },
                borderRight: { xs: 'none', md: `1px solid ${theme.palette.grey[200]}` },
                borderBottom: { xs: `1px solid ${theme.palette.grey[200]}`, md: 'none' },
                backgroundColor: theme.palette.grey[50],
                maxHeight: { xs: '50vh', md: '70vh' },
                overflowY: 'auto',
                '&::-webkit-scrollbar': {
                  display: 'none'
                },
                scrollbarWidth: 'none', // Firefox
                msOverflowStyle: 'none' // IE and Edge
              }}>
                {/* Candidate Info */}
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                  Candidate
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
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

                {/* Manual Input Fields */}
                {!generatedResume && (
                  <>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                      Personal Information
                    </Typography>

                    {isLoadingProfileData && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, p: 1.5, backgroundColor: theme.palette.info.light, borderRadius: 1 }}>
                        <CircularProgress size={16} />
                        <Typography variant="body2" color="text.secondary">
                          Loading profile data...
                        </Typography>
                      </Box>
                    )}

                    <TextField
                      fullWidth
                      label="Full Name"
                      value={manualInputs.name}
                      onChange={(e) => setManualInputs(prev => ({ ...prev, name: e.target.value }))}
                      sx={{ mb: 2, backgroundColor: 'white', borderRadius: 2 }}
                      placeholder="Enter full name for resume"
                      disabled={isLoadingProfileData}
                    />

                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
                      <TextField
                        label="Phone"
                        value={manualInputs.phone}
                        onChange={(e) => setManualInputs(prev => ({ ...prev, phone: e.target.value }))}
                        sx={{ backgroundColor: 'white', borderRadius: 2 }}
                        placeholder="+91-1234567890"
                        disabled={isLoadingProfileData}
                      />
                      <TextField
                        label="Email"
                        value={manualInputs.email}
                        onChange={(e) => setManualInputs(prev => ({ ...prev, email: e.target.value }))}
                        sx={{ backgroundColor: 'white', borderRadius: 2 }}
                        placeholder="email@example.com"
                        disabled={isLoadingProfileData}
                      />
                    </Box>

                    <TextField
                      fullWidth
                      label="Location"
                      value={manualInputs.location}
                      onChange={(e) => setManualInputs(prev => ({ ...prev, location: e.target.value }))}
                      sx={{ mb: 2, backgroundColor: 'white', borderRadius: 2 }}
                      placeholder="City, State, Country"
                      disabled={isLoadingProfileData}
                    />

                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: theme.palette.text.primary }}>
                      Social Links
                    </Typography>
                    <TextField
                      fullWidth
                      label="LinkedIn"
                      value={manualInputs.linkedin}
                      onChange={(e) => setManualInputs(prev => ({ ...prev, linkedin: e.target.value }))}
                      sx={{ mb: 2, backgroundColor: 'white', borderRadius: 2 }}
                      placeholder="linkedin.com/in/username"
                      disabled={isLoadingProfileData}
                    />
                    <TextField
                      fullWidth
                      label="GitHub"
                      value={manualInputs.github}
                      onChange={(e) => setManualInputs(prev => ({ ...prev, github: e.target.value }))}
                      sx={{ mb: 2, backgroundColor: 'white', borderRadius: 2 }}
                      placeholder="github.com/username"
                      disabled={isLoadingProfileData}
                    />
                    <TextField
                      fullWidth
                      label="Portfolio/Website"
                      value={manualInputs.portfolio}
                      onChange={(e) => setManualInputs(prev => ({ ...prev, portfolio: e.target.value }))}
                      sx={{ mb: 3, backgroundColor: 'white', borderRadius: 2 }}
                      placeholder="https://portfolio.com"
                      disabled={isLoadingProfileData}
                    />

                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                      Projects
                    </Typography>
                    <TextField
                      fullWidth
                      multiline
                      rows={6}
                      label="Projects Details"
                      value={manualInputs.projects}
                      onChange={(e) => setManualInputs(prev => ({ ...prev, projects: e.target.value }))}
                      sx={{ mb: 3, backgroundColor: 'white', borderRadius: 2 }}
                      placeholder="Enter project details with tech stack, description, and links. Example:&#10;&#10;Project Name | Tech Stack&#10;- Feature or achievement&#10;- GitHub: url&#10;- Live: url"
                      helperText="Include project name, technologies used, key features, and links"
                      disabled={isLoadingProfileData}
                    />
                  </>
                )}

                {/* Profile Selection */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
                    Select Profile
                  </Typography>
                  <Tooltip title="Copy profile details">
                    <IconButton
                      size="small"
                      onClick={() => {
                        if (!selectedProfileId) {
                          showNotification('Please select a profile first', 'warning');
                          return;
                        }
                        const selectedProfile = profiles.find((p: any) => p._id === selectedProfileId);
                        if (!selectedProfile) {
                          showNotification('Profile not found', 'error');
                          return;
                        }
                        handleCopyProfileDetails(selectedProfile);
                      }}
                      sx={{
                        color: theme.palette.primary.main,
                        '&:hover': {
                          backgroundColor: theme.palette.primary.light + '20',
                        }
                      }}
                    >
                      <Copy size={18} />
                    </IconButton>
                  </Tooltip>
                </Box>
                <FormControl fullWidth sx={{ mb: 3 }}>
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
                            Updated: {(() => {
                              // FIX: Use UTC dates to prevent timezone conversion issues
                              const dateStr = profile.updatedAt || profile.createdAt || '';
                              if (!dateStr) return 'N/A';
                              const date = new Date(dateStr);
                              const utcDate = new Date(Date.UTC(
                                date.getUTCFullYear(),
                                date.getUTCMonth(),
                                date.getUTCDate()
                              ));
                              return utcDate.toLocaleDateString('en-US', { timeZone: 'UTC' });
                            })()}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {profiles.length === 0 && !isLoadingProfiles && (
                  <Alert severity="warning" sx={{ mb: 3 }}>
                    No profiles found for this candidate. Please create a profile first.
                  </Alert>
                )}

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
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}>
                      {profiles.find((p: any) => p._id === selectedProfileId)?.summary}
                    </Typography>

                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
                        Skills
                      </Typography>
                      <Tooltip title="Copy skills and professional experience">
                        <IconButton
                          size="small"
                          onClick={async () => {
                            const selectedProfile = profiles.find((p: any) => p._id === selectedProfileId);
                            if (!selectedProfile?.skills && !selectedProfile?.experience) {
                              showNotification('No skills or professional experience available to copy', 'warning');
                              return;
                            }
                            try {
                              let copyText = '';
                              if (selectedProfile?.skills) {
                                copyText += 'SKILLS:\n' + selectedProfile.skills + '\n\n';
                              }
                              if (selectedProfile?.experience) {
                                copyText += 'PROFESSIONAL EXPERIENCE:\n' + selectedProfile.experience;
                              }
                              await navigator.clipboard.writeText(copyText.trim());
                              showNotification('Skills and professional experience copied to clipboard!', 'success');
                            } catch (error) {
                              showNotification('Failed to copy', 'error');
                            }
                          }}
                          sx={{
                            color: theme.palette.primary.main,
                            '&:hover': {
                              backgroundColor: theme.palette.primary.light + '20',
                            }
                          }}
                        >
                          <Copy size={18} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <Typography variant="body2" sx={{
                      lineHeight: 1.6,
                      color: theme.palette.text.primary,
                      backgroundColor: 'white',
                      p: 2,
                      borderRadius: 2,
                      border: `1px solid ${theme.palette.grey[200]}`,
                      mb: 3,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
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
                      mb: 3,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}>
                      {profiles.find((p: any) => p._id === selectedProfileId)?.experience}
                    </Typography>

                    {profiles.find((p: any) => p._id === selectedProfileId)?.techStack && (
                      <>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                          Tech Stack
                        </Typography>
                        <Box sx={{
                          backgroundColor: 'white',
                          p: 2,
                          borderRadius: 2,
                          border: `1px solid ${theme.palette.grey[200]}`,
                          mb: 3,
                        }}>
                          <Chip
                            label={profiles.find((p: any) => p._id === selectedProfileId)?.techStack}
                            color="primary"
                            variant="outlined"
                            sx={{
                              fontWeight: 600,
                              borderWidth: 1.5,
                              fontSize: '0.95rem',
                              px: 1,
                              py: 2.5
                            }}
                          />
                        </Box>
                      </>
                    )}

                    {profiles.find((p: any) => p._id === selectedProfileId)?.certifications && (
                      <>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                          Certifications
                        </Typography>
                        <Typography variant="body2" sx={{
                          lineHeight: 1.6,
                          color: theme.palette.text.primary,
                          backgroundColor: 'white',
                          p: 2,
                          borderRadius: 2,
                          border: `1px solid ${theme.palette.grey[200]}`,
                          mb: 3,
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                        }}>
                          {profiles.find((p: any) => p._id === selectedProfileId)?.certifications}
                        </Typography>
                      </>
                    )}
                  </>
                )}

                {/* Job Description - Shown after generation in left panel */}
                {generatedResume && (
                  <>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <FileText size={20} />
                      Job Description
                    </Typography>
                    <Card
                      onClick={() => setIsJobDescriptionModalOpen(true)}
                      sx={{
                        p: 2.5,
                        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                        border: `1.5px solid ${theme.palette.grey[200]}`,
                        borderRadius: 3,
                        mb: 3,
                        cursor: 'pointer',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: '3px',
                          background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary?.main || theme.palette.primary.light})`,
                          opacity: 0,
                          transition: 'opacity 0.3s ease',
                        },
                        '&:hover': {
                          borderColor: theme.palette.primary.main,
                          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                          transform: 'translateY(-4px)',
                          '&::before': {
                            opacity: 1,
                          }
                        }
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 1.5 }}>
                        <Box sx={{
                          width: 40,
                          height: 40,
                          borderRadius: 2,
                          backgroundColor: `${theme.palette.primary.main}15`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}>
                          <FileText size={18} color={theme.palette.primary.main} />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5, color: theme.palette.text.primary, fontSize: '0.95rem' }}>
                            {selectedJobForResume.title}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                            <Building2 size={12} color={theme.palette.text.secondary} />
                            <Typography variant="caption" sx={{ color: theme.palette.text.secondary, fontWeight: 500 }}>
                              {selectedJobForResume.company}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{
                          fontSize: '0.875rem',
                          lineHeight: 1.6,
                          color: theme.palette.text.secondary,
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          mb: 1.5,
                          pl: 6.5
                        }}
                      >
                        {selectedJobForResume.description || selectedJobForResume.jobDescription || `We are looking for a ${selectedJobForResume.title?.toLowerCase()} to join our team. The ideal candidate will have experience in ${selectedJobForResume.category}.`}
                      </Typography>
                      <Box sx={{ mt: 1.5, display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', pl: 6.5 }}>
                        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                          <Chip
                            label={selectedJobForResume.category}
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{
                              fontSize: '0.7rem',
                              height: 22,
                              fontWeight: 500,
                              borderWidth: 1.5
                            }}
                          />
                          <Chip
                            label={selectedJobForResume.id}
                            size="small"
                            variant="outlined"
                            sx={{
                              fontSize: '0.7rem',
                              height: 22,
                              fontWeight: 500,
                              borderWidth: 1.5
                            }}
                          />
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: theme.palette.primary.main }}>
                          <Eye size={14} />
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem'
                            }}
                          >
                            View Full
                          </Typography>
                          <ChevronRight size={14} />
                        </Box>
                      </Box>
                    </Card>

                    {/* Additional Keywords & Notes - Shown after generation in left panel */}
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                      Additional Keywords & Notes
                    </Typography>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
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
                          fontSize: '0.9rem',
                          '&::placeholder': {
                            color: theme.palette.text.secondary,
                            opacity: 0.8,
                          },
                        },
                      }}
                    />
                  </>
                )}
              </Box>

              {/* Right Side - Job Description (before) or Generated Resume (after) */}
              <Box sx={{
                flex: 1,
                p: { xs: 2, sm: 3 },
                maxHeight: { xs: '50vh', md: '70vh' },
                overflowY: 'auto',
                '&::-webkit-scrollbar': {
                  display: 'none'
                },
                scrollbarWidth: 'none', // Firefox
                msOverflowStyle: 'none' // IE and Edge
              }}>
                {!generatedResume ? (
                  <>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.primary.main, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FileText size={22} />
                        Job Description
                      </Typography>
                      <Tooltip title={isCopied ? 'Copied!' : 'Copy job description'}>
                        <IconButton
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyJobDescription();
                          }}
                          size="small"
                          sx={{
                            color: isCopied ? theme.palette.success.main : theme.palette.primary.main,
                            '&:hover': {
                              backgroundColor: isCopied ? theme.palette.success.light + '20' : theme.palette.primary.light + '20',
                            },
                            transition: 'all 0.2s ease'
                          }}
                        >
                          {isCopied ? <Check size={18} /> : <Copy size={18} />}
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <Card
                      onClick={() => setIsJobDescriptionModalOpen(true)}
                      sx={{
                        p: 3.5,
                        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                        border: `1.5px solid ${theme.palette.grey[200]}`,
                        borderRadius: 3,
                        mb: 3,
                        cursor: 'pointer',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: '4px',
                          background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary?.main || theme.palette.primary.light})`,
                          opacity: 0,
                          transition: 'opacity 0.3s ease',
                        },
                        '&:hover': {
                          borderColor: theme.palette.primary.main,
                          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.15)',
                          transform: 'translateY(-4px)',
                          '&::before': {
                            opacity: 1,
                          }
                        }
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2.5 }}>
                        <Box sx={{
                          width: 56,
                          height: 56,
                          borderRadius: 2.5,
                          background: `linear-gradient(135deg, ${theme.palette.primary.main}15 0%, ${theme.palette.primary.main}08 100%)`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          border: `1.5px solid ${theme.palette.primary.main}20`
                        }}>
                          <FileText size={24} color={theme.palette.primary.main} />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, color: theme.palette.text.primary, fontSize: '1.15rem' }}>
                            {selectedJobForResume.title}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <Building2 size={16} color={theme.palette.text.secondary} />
                            <Typography variant="body1" sx={{ fontWeight: 500, color: theme.palette.text.secondary }}>
                              {selectedJobForResume.company}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{
                          lineHeight: 1.7,
                          color: theme.palette.text.secondary,
                          display: '-webkit-box',
                          WebkitLineClamp: 4,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          mb: 2.5,
                          pl: 9
                        }}
                      >
                        {selectedJobForResume.description || selectedJobForResume.jobDescription || `We are looking for a ${selectedJobForResume.title?.toLowerCase()} to join our team. The ideal candidate will have experience in ${selectedJobForResume.category} and be passionate about delivering high-quality solutions. You will work with cross-functional teams to develop innovative solutions and drive business growth.`}
                      </Typography>
                      <Box sx={{
                        mt: 2.5,
                        pt: 2.5,
                        borderTop: `1px solid ${theme.palette.grey[200]}`,
                        display: 'flex',
                        gap: 1.5,
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        pl: 9
                      }}>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          <Chip
                            label={selectedJobForResume.category}
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{
                              fontWeight: 600,
                              borderWidth: 1.5,
                              height: 26
                            }}
                          />
                          <Chip
                            label={selectedJobForResume.id}
                            size="small"
                            variant="outlined"
                            sx={{
                              fontWeight: 500,
                              borderWidth: 1.5,
                              height: 26
                            }}
                          />
                        </Box>
                        <Box sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.75,
                          color: theme.palette.primary.main,
                          px: 2,
                          py: 0.75,
                          borderRadius: 2,
                          backgroundColor: `${theme.palette.primary.main}08`,
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            backgroundColor: `${theme.palette.primary.main}15`,
                          }
                        }}>
                          <Eye size={16} />
                          <Typography
                            variant="body2"
                            sx={{
                              color: theme.palette.primary.main,
                              fontWeight: 600,
                              fontSize: '0.875rem'
                            }}
                          >
                            View Full Description
                          </Typography>
                          <ChevronRight size={16} />
                        </Box>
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
                  </>
                ) : (
                  generatedResume && (
                    <>
                      <Box sx={{
                        backgroundColor: 'white',
                        border: `1px solid ${theme.palette.grey[300]}`,
                        borderRadius: 2,
                        p: 3,
                        mb: 3,
                        position: 'relative'
                      }}>
                        {/* Copy Button at Top Right */}
                        <Tooltip title={isResumeSectionsCopied ? 'Copied!' : 'Copy Professional Summary & Experience'}>
                          <IconButton
                            onClick={handleCopyResumeSections}
                            size="small"
                            sx={{
                              position: 'absolute',
                              top: 16,
                              right: 16,
                              zIndex: 10,
                              backgroundColor: isResumeSectionsCopied ? theme.palette.success.main : 'white',
                              color: isResumeSectionsCopied ? 'white' : theme.palette.primary.main,
                              border: `1px solid ${isResumeSectionsCopied ? theme.palette.success.main : theme.palette.grey[300]}`,
                              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                              '&:hover': {
                                backgroundColor: isResumeSectionsCopied ? theme.palette.success.dark : theme.palette.primary.light + '20',
                                borderColor: isResumeSectionsCopied ? theme.palette.success.dark : theme.palette.primary.main,
                                transform: 'scale(1.05)',
                              },
                              transition: 'all 0.2s ease'
                            }}
                          >
                            {isResumeSectionsCopied ? <Check size={18} /> : <Copy size={18} />}
                          </IconButton>
                        </Tooltip>
                        {/* UNIVERSAL: Always show HTML content with Professional LaTeX-Quality Typography */}
                        {generatedResume.output.htmlContent ? (
                          <Box
                            className="professional-resume-preview"
                            sx={{
                              // EXACT styles from ProfessionalResumeTemplate.tsx - Applied externally
                              fontFamily: "'Helvetica', 'Arial', sans-serif",
                              lineHeight: 1.4,
                              color: '#1a1a1a',
                              backgroundColor: '#ffffff',
                              fontSize: '10pt',
                              padding: '43.2pt 43.2pt 36pt 43.2pt', // 0.6in, 0.5in top/bottom
                              maxWidth: '850px',
                              margin: '0 auto',

                              // Headers
                              '& h1': {
                                textAlign: 'center',
                                fontSize: '26pt',
                                fontWeight: 700,
                                margin: '0 0 6px 0',
                                color: '#111827',
                                letterSpacing: '-0.5px',
                                paddingBottom: '12px'
                              },

                              // Section Titles
                              '& h2': {
                                fontSize: '11.5pt',
                                fontWeight: 700,
                                color: '#1f2937',
                                marginTop: '14px',
                                marginBottom: '8px',
                                paddingBottom: '3px',
                                paddingLeft: '2px',
                                borderBottom: '2pt solid #3b82f6',
                                textTransform: 'uppercase',
                                letterSpacing: '1.2px'
                              },

                              // Paragraphs
                              '& p': {
                                margin: '8px 0',
                                color: '#374151',
                                fontSize: '10pt',
                                lineHeight: 1.5,
                                letterSpacing: '0.1px'
                              },

                              // Strong/Bold
                              '& strong, & b': {
                                fontWeight: 700,
                                color: '#111827',
                                fontSize: '11.5pt',
                                letterSpacing: '0.1px'
                              },

                              // Emphasis/Italic
                              '& em, & i': {
                                fontStyle: 'italic',
                                color: '#6b7280',
                                fontSize: '10pt',
                                fontWeight: 600
                              },

                              // Lists
                              '& ul': {
                                margin: '5px 0 0 16px',
                                padding: 0,
                                listStyleType: 'none'
                              },

                              '& li': {
                                margin: '4px 0',
                                color: '#374151',
                                lineHeight: 1.45,
                                fontSize: '9.5pt',
                                letterSpacing: '0.1px',
                                paddingLeft: '10px',
                                position: 'relative',
                                '&:before': {
                                  content: '"−"',
                                  position: 'absolute',
                                  left: '-10px',
                                  color: '#3b82f6',
                                  fontWeight: 700,
                                  fontSize: '9pt'
                                }
                              },

                              // Links
                              '& a': {
                                color: '#3b82f6',
                                textDecoration: 'underline',
                                textDecorationColor: '#93c5fd',
                                '&:hover': {
                                  color: '#2563eb',
                                  textDecorationColor: '#3b82f6'
                                }
                              },

                              // Custom classes
                              '& .contact-info': {
                                textAlign: 'center',
                                fontSize: '9.5pt',
                                color: '#4b5563',
                                marginBottom: '18px',
                                paddingBottom: '12px',
                                borderBottom: '1.5pt solid #e5e7eb',
                                lineHeight: 1.4
                              },

                              '& .section': {
                                marginBottom: '14px'
                              },

                              '& .item': {
                                marginBottom: '11px',
                                paddingBottom: '8px',
                                borderBottom: '0.5pt solid #f3f4f6',
                                '&:last-child': {
                                  borderBottom: 'none'
                                }
                              },

                              '& .header-row': {
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                marginBottom: '4px'
                              },

                              '& .duration': {
                                fontSize: '9.5pt',
                                color: '#9ca3af',
                                fontStyle: 'italic',
                                textAlign: 'right',
                                minWidth: '120px'
                              },

                              '& .skills-grid': {
                                background: '#f9fafb',
                                padding: '10px 12px',
                                borderRadius: '4px',
                                marginBottom: '0px'
                              },

                              '& .skill-row': {
                                margin: '5px 0',
                                display: 'flex',
                                alignItems: 'flex-start'
                              },

                              '& .skill-label': {
                                fontWeight: 700,
                                color: '#374151',
                                display: 'inline-block',
                                minWidth: '110px',
                                fontSize: '9.5pt',
                                letterSpacing: '0.3px'
                              },

                              '& .skill-value': {
                                color: '#4b5563',
                                fontSize: '9.5pt',
                                lineHeight: 1.4,
                                flex: 1
                              },

                              '& .company-info': {
                                fontSize: '10pt',
                                color: '#6b7280',
                                marginTop: '2px',
                                fontWeight: 600
                              },

                              '& .education-details': {
                                fontSize: '9.5pt',
                                color: '#9ca3af',
                                marginTop: '2px'
                              },

                              '& .achievement-item, & .cert-item': {
                                marginBottom: '7px',
                                paddingBottom: '5px'
                              },

                              '& .achievement-title, & .cert-name': {
                                fontSize: '10pt',
                                fontWeight: 700,
                                color: '#111827',
                                letterSpacing: '0.1px'
                              },

                              '& .achievement-org, & .cert-issuer': {
                                fontSize: '9pt',
                                color: '#6b7280',
                                marginTop: '1px'
                              },

                              '& .achievement-desc': {
                                fontSize: '9pt',
                                marginTop: '2px',
                                lineHeight: 1.4,
                                color: '#4b5563'
                              },

                              '& .additional-row': {
                                marginBottom: '4px',
                                display: 'flex'
                              },

                              '& .additional-label': {
                                fontSize: '9.5pt',
                                fontWeight: 700,
                                minWidth: '100px',
                                color: '#374151',
                                letterSpacing: '0.2px'
                              },

                              '& .additional-value': {
                                fontSize: '9.5pt',
                                flex: 1,
                                color: '#4b5563',
                                lineHeight: 1.4
                              },

                              '& .project-tech': {
                                fontSize: '9pt',
                                color: '#6b7280',
                                fontStyle: 'italic',
                                marginTop: '1px'
                              }
                            }}
                            dangerouslySetInnerHTML={{ __html: generatedResume.output.htmlContent }}
                          />
                        ) : (
                          <Typography variant="body1" color="text.secondary">
                            No resume content available. Please regenerate the resume.
                          </Typography>
                        )}
                      </Box>
                    </>
                  )
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{
          p: { xs: 2, sm: 3 },
          pt: { xs: 1, sm: 2 },
          borderTop: `1px solid ${theme.palette.grey[200]}`,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          gap: { xs: 2, sm: 0 }
        }}>
          <Button
            onClick={handleCloseResumeModal}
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

          <Box sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 1, sm: 2 },
            width: { xs: '100%', sm: 'auto' }
          }}>
            {!generatedResume ? (
              <Button
                onClick={handleCreateResume}
                variant="contained"
                disabled={isCreatingResume || !selectedProfileId}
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
                  px: { xs: 2, sm: 3 },
                  py: { xs: 0.75, sm: 1 },
                  fontWeight: 600,
                  borderRadius: 2,
                  fontSize: { xs: '0.8rem', sm: '0.875rem' },
                  transition: 'all 0.2s ease-in-out',
                  width: { xs: '100%', sm: 'auto' }
                }}
              >
                {isCreatingResume ? 'Creating Resume...' : 'Create Resume'}
              </Button>
            ) : (
              <>
                <Button
                  onClick={() => {
                    showNotification('ATS Check feature coming soon!', 'info');
                  }}
                  variant="outlined"
                  sx={{
                    borderColor: theme.palette.info.main,
                    color: theme.palette.info.main,
                    fontWeight: 600,
                    borderRadius: 2,
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    px: { xs: 2, sm: 3 },
                    py: { xs: 0.75, sm: 1 },
                    width: { xs: '100%', sm: 'auto' },
                    '&:hover': {
                      borderColor: theme.palette.info.dark,
                      backgroundColor: theme.palette.info.main + '10'
                    }
                  }}
                >
                  Run ATS Check
                </Button>
                <Button
                  onClick={handleRegenerateResume}
                  variant="outlined"
                  disabled={isCreatingResume}
                  startIcon={isCreatingResume ? <CircularProgress size={20} color="inherit" /> : <RefreshCw size={16} />}
                  sx={{
                    borderColor: theme.palette.secondary.main,
                    color: theme.palette.secondary.main,
                    fontWeight: 600,
                    borderRadius: 2,
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    px: { xs: 2, sm: 3 },
                    py: { xs: 0.75, sm: 1 },
                    width: { xs: '100%', sm: 'auto' },
                    '&:hover': {
                      borderColor: theme.palette.secondary.dark,
                      backgroundColor: theme.palette.secondary.main + '10'
                    },
                    '&:disabled': {
                      borderColor: theme.palette.grey[300],
                      color: theme.palette.grey[500]
                    }
                  }}
                >
                  {isCreatingResume ? 'Regenerating...' : 'Regenerate Resume'}
                </Button>
                <Button
                  onClick={handleDownloadResume}
                  variant="outlined"
                  sx={{
                    borderColor: theme.palette.success.main,
                    color: theme.palette.success.main,
                    fontWeight: 600,
                    borderRadius: 2,
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    px: { xs: 2, sm: 3 },
                    py: { xs: 0.75, sm: 1 },
                    width: { xs: '100%', sm: 'auto' },
                    '&:hover': {
                      borderColor: theme.palette.success.dark,
                      backgroundColor: theme.palette.success.main + '10'
                    }
                  }}
                >
                  Download Resume
                </Button>
                <Button
                  onClick={handleEditResume}
                  variant="contained"
                  sx={{
                    background: theme.palette.primary.main,
                    fontWeight: 600,
                    borderRadius: 2,
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    px: { xs: 2, sm: 3 },
                    py: { xs: 0.75, sm: 1 },
                    width: { xs: '100%', sm: 'auto' },
                    '&:hover': {
                      background: theme.palette.primary.dark,
                      transform: 'translateY(-1px)',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                    }
                  }}
                >
                  Edit Resume
                </Button>
              </>
            )}
          </Box>
        </DialogActions>
      </Dialog>

      {/* Job Description Modal */}
      <Dialog
        open={isJobDescriptionModalOpen}
        onClose={() => setIsJobDescriptionModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            maxHeight: '90vh',
            m: { xs: 1, sm: 4 },
            overflow: 'hidden'
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          background: `linear-gradient(135deg, ${theme.palette.primary.main}08 0%, ${theme.palette.primary.main}03 100%)`,
          color: theme.palette.primary.main,
          pb: 2.5,
          borderBottom: `2px solid ${theme.palette.grey[200]}`,
          fontSize: { xs: '1.2rem', sm: '1.4rem' },
          px: { xs: 3, sm: 4 },
          pt: { xs: 3, sm: 4 },
          display: 'flex',
          alignItems: 'center',
          gap: 1.5
        }}>
          <Box sx={{
            width: 48,
            height: 48,
            borderRadius: 2.5,
            background: `linear-gradient(135deg, ${theme.palette.primary.main}20 0%, ${theme.palette.primary.main}10 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `1.5px solid ${theme.palette.primary.main}30`
          }}>
            <FileText size={24} color={theme.palette.primary.main} />
          </Box>
          <Box sx={{ flex: 1 }}>
            {selectedJobForResume?.title || 'Job Description'}
          </Box>
        </DialogTitle>
        <DialogContent sx={{ p: { xs: 3, sm: 4 }, pt: 4 }}>
          {selectedJobForResume && (
            <>
              <Box sx={{
                mb: 4,
                pb: 3,
                borderBottom: `1.5px solid ${theme.palette.grey[200]}`
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Building2 size={20} color={theme.palette.text.secondary} />
                  <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.text.primary }}>
                    {selectedJobForResume.company}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', ml: 4.5 }}>
                  {selectedJobForResume.category && (
                    <Chip
                      label={selectedJobForResume.category}
                      size="medium"
                      color="primary"
                      variant="outlined"
                      sx={{
                        fontWeight: 600,
                        borderWidth: 1.5,
                        height: 32,
                        fontSize: '0.875rem'
                      }}
                    />
                  )}
                  {selectedJobForResume.id && (
                    <Chip
                      label={selectedJobForResume.id}
                      size="medium"
                      variant="outlined"
                      sx={{
                        fontWeight: 500,
                        borderWidth: 1.5,
                        height: 32,
                        fontSize: '0.875rem'
                      }}
                    />
                  )}
                </Box>
              </Box>
              <Box sx={{
                backgroundColor: theme.palette.grey[50],
                borderRadius: 3,
                p: 3,
                border: `1px solid ${theme.palette.grey[200]}`
              }}>
                {isEditingJobDescription ? (
                  <TextField
                    fullWidth
                    multiline
                    rows={15}
                    value={editedJobDescription}
                    onChange={(e) => setEditedJobDescription(e.target.value)}
                    variant="outlined"
                    placeholder="Enter job description..."
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: 'white',
                        fontSize: '0.95rem',
                        lineHeight: 1.9,
                        fontFamily: 'inherit',
                      }
                    }}
                  />
                ) : (
                  <Typography
                    variant="body1"
                    sx={{
                      lineHeight: 1.9,
                      color: theme.palette.text.primary,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      fontSize: '0.95rem'
                    }}
                  >
                    {selectedJobForResume.description || selectedJobForResume.jobDescription || 'No job description available.'}
                  </Typography>
                )}
              </Box>
            </>
          )}
        </DialogContent>
        <DialogActions sx={{
          p: { xs: 2.5, sm: 3.5 },
          pt: { xs: 2, sm: 2.5 },
          borderTop: `1.5px solid ${theme.palette.grey[200]}`,
          background: theme.palette.grey[50],
          display: 'flex',
          justifyContent: 'space-between',
          gap: 2
        }}>
          {isEditingJobDescription ? (
            <>
              <Button
                onClick={handleCancelEditJobDescription}
                variant="outlined"
                startIcon={<X size={18} />}
                disabled={isSavingJobDescription}
                sx={{
                  color: theme.palette.text.secondary,
                  borderColor: theme.palette.grey[300],
                  px: { xs: 2.5, sm: 3.5 },
                  py: { xs: 1, sm: 1.25 },
                  fontWeight: 600,
                  borderRadius: 2.5,
                  fontSize: { xs: '0.875rem', sm: '0.95rem' },
                  textTransform: 'none',
                  '&:hover': {
                    borderColor: theme.palette.grey[400],
                    backgroundColor: theme.palette.grey[100],
                  },
                  transition: 'all 0.2s ease'
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveJobDescription}
                variant="contained"
                startIcon={isSavingJobDescription ? <CircularProgress size={18} sx={{ color: 'white' }} /> : <Save size={18} />}
                disabled={isSavingJobDescription}
                sx={{
                  backgroundColor: theme.palette.success.main,
                  color: 'white',
                  px: { xs: 3, sm: 4 },
                  py: { xs: 1, sm: 1.25 },
                  fontWeight: 600,
                  borderRadius: 2.5,
                  fontSize: { xs: '0.875rem', sm: '0.95rem' },
                  textTransform: 'none',
                  boxShadow: `0 4px 14px ${theme.palette.success.main}40`,
                  '&:hover': {
                    backgroundColor: theme.palette.success.dark,
                    boxShadow: `0 6px 20px ${theme.palette.success.main}50`,
                    transform: 'translateY(-1px)'
                  },
                  '&:disabled': {
                    backgroundColor: theme.palette.grey[300],
                  },
                  transition: 'all 0.2s ease'
                }}
              >
                {isSavingJobDescription ? 'Saving...' : 'Save Changes'}
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={handleEditJobDescription}
                variant="outlined"
                startIcon={<Edit size={18} />}
                sx={{
                  color: theme.palette.primary.main,
                  borderColor: theme.palette.primary.main,
                  px: { xs: 2.5, sm: 3.5 },
                  py: { xs: 1, sm: 1.25 },
                  fontWeight: 600,
                  borderRadius: 2.5,
                  fontSize: { xs: '0.875rem', sm: '0.95rem' },
                  textTransform: 'none',
                  '&:hover': {
                    borderColor: theme.palette.primary.dark,
                    backgroundColor: `${theme.palette.primary.main}10`,
                  },
                  transition: 'all 0.2s ease'
                }}
              >
                Edit
              </Button>
              <Button
                onClick={() => {
                  setIsJobDescriptionModalOpen(false);
                  setIsEditingJobDescription(false);
                  setEditedJobDescription('');
                }}
                variant="contained"
                startIcon={<Eye size={18} />}
                sx={{
                  backgroundColor: theme.palette.primary.main,
                  color: 'white',
                  px: { xs: 3, sm: 4 },
                  py: { xs: 1, sm: 1.25 },
                  fontWeight: 600,
                  borderRadius: 2.5,
                  fontSize: { xs: '0.875rem', sm: '0.95rem' },
                  textTransform: 'none',
                  boxShadow: `0 4px 14px ${theme.palette.primary.main}40`,
                  '&:hover': {
                    backgroundColor: theme.palette.primary.dark,
                    boxShadow: `0 6px 20px ${theme.palette.primary.main}50`,
                    transform: 'translateY(-1px)'
                  },
                  transition: 'all 0.2s ease'
                }}
              >
                Close
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* Resume Editor Modal - React Quill Rich Text Editor */}
      <Dialog
        open={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        maxWidth="xl"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            height: { xs: '95vh', sm: '90vh' },
            m: { xs: 1, sm: 4 }
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2,
          borderBottom: `1px solid ${theme.palette.grey[200]}`,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 }
        }}>
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                mb: 0.5,
                fontSize: { xs: '1.1rem', sm: '1.5rem' }
              }}
            >
              Professional Resume Editor <Book size={20} />
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: theme.palette.text.secondary,
                fontWeight: 400,
                fontSize: { xs: '0.8rem', sm: '0.875rem' }
              }}
            >
              Full-featured rich text editor with formatting capabilities
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{
          p: 0,
          height: { xs: 'calc(95vh - 200px)', sm: 'calc(90vh - 180px)' },
          overflowY: 'auto',
          overflowX: 'hidden',
          '&::-webkit-scrollbar': {
            width: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: theme.palette.grey[100],
          },
          '&::-webkit-scrollbar-thumb': {
            background: theme.palette.grey[400],
            borderRadius: '4px',
            '&:hover': {
              background: theme.palette.grey[500],
            },
          },
        }}>
          <Box sx={{
            height: '100%',
            '& .ql-container': {
              height: 'auto',
              minHeight: 'calc(100% - 42px)',
              fontSize: '15px',
              fontFamily: '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
              overflow: 'visible'
            },
            '& .ql-editor': {
              padding: '30px 40px',
              lineHeight: 1.7,
              minHeight: '100%',
              height: 'auto',
              overflow: 'visible',
              '& h1, & h2, & h3': {
                fontWeight: 700,
                marginTop: '20px',
                marginBottom: '10px',
                color: theme.palette.primary.main
              },
              '& h1': { fontSize: '28px' },
              '& h2': { fontSize: '22px' },
              '& h3': { fontSize: '18px' },
              '& p': {
                marginBottom: '12px'
              },
              '& ul, & ol': {
                paddingLeft: '20px',
                marginBottom: '12px'
              },
              '& li': {
                marginBottom: '6px'
              },
              '& strong': {
                fontWeight: 700
              }
            },
            '& .ql-toolbar': {
              borderTop: 'none',
              borderLeft: 'none',
              borderRight: 'none',
              borderBottom: `1px solid ${theme.palette.grey[300]}`,
              backgroundColor: theme.palette.grey[50],
              padding: '12px 20px',
              '& .ql-stroke': {
                stroke: theme.palette.text.primary
              },
              '& .ql-fill': {
                fill: theme.palette.text.primary
              },
              '& .ql-picker-label': {
                color: theme.palette.text.primary
              },
              '& button:hover, & button:focus': {
                color: theme.palette.primary.main,
                '& .ql-stroke': {
                  stroke: theme.palette.primary.main
                },
                '& .ql-fill': {
                  fill: theme.palette.primary.main
                }
              },
              '& .ql-active': {
                color: theme.palette.primary.main,
                '& .ql-stroke': {
                  stroke: theme.palette.primary.main
                },
                '& .ql-fill': {
                  fill: theme.palette.primary.main
                }
              }
            }
          }}>
            <Box
              className="professional-resume-editor"
              sx={{
                // EXACT styles from ProfessionalResumeTemplate.tsx - Applied to editor
                height: '100%',
                '& .ql-container': {
                  fontFamily: "'Helvetica', 'Arial', sans-serif !important",
                  fontSize: '10pt !important',
                  border: 'none !important'
                },
                '& .ql-editor': {
                  // EXACT Professional LaTeX-Quality Resume Styling from template
                  fontFamily: "'Helvetica', 'Arial', sans-serif !important",
                  lineHeight: '1.4 !important',
                  color: '#1a1a1a !important',
                  fontSize: '10pt !important',
                  padding: '43.2pt 43.2pt 36pt 43.2pt !important', // 0.6in, 0.5in top/bottom
                  minHeight: '600px',

                  // Headers
                  '& h1': {
                    textAlign: 'center',
                    fontSize: '26pt !important',
                    fontWeight: '700 !important',
                    margin: '0 0 6px 0 !important',
                    color: '#111827 !important',
                    letterSpacing: '-0.5px',
                    paddingBottom: '12px'
                  },

                  // Section Titles
                  '& h2': {
                    fontSize: '11.5pt !important',
                    fontWeight: '700 !important',
                    color: '#1f2937 !important',
                    marginTop: '14px !important',
                    marginBottom: '8px !important',
                    paddingBottom: '3px',
                    paddingLeft: '2px',
                    borderBottom: '2pt solid #3b82f6 !important',
                    textTransform: 'uppercase',
                    letterSpacing: '1.2px'
                  },

                  // Paragraphs
                  '& p': {
                    margin: '8px 0 !important',
                    color: '#374151 !important',
                    fontSize: '10pt !important',
                    lineHeight: '1.5 !important',
                    letterSpacing: '0.1px'
                  },

                  // Strong/Bold
                  '& strong, & b': {
                    fontWeight: '700 !important',
                    color: '#111827 !important',
                    fontSize: '11.5pt !important',
                    letterSpacing: '0.1px'
                  },

                  // Emphasis/Italic
                  '& em, & i': {
                    fontStyle: 'italic !important',
                    color: '#6b7280 !important',
                    fontSize: '10pt !important',
                    fontWeight: '600 !important'
                  },

                  // Lists
                  '& ul, & ol': {
                    margin: '5px 0 0 16px !important',
                    padding: '0 !important'
                  },

                  '& li': {
                    margin: '4px 0 !important',
                    color: '#374151 !important',
                    lineHeight: '1.45 !important',
                    fontSize: '9.5pt !important',
                    letterSpacing: '0.1px'
                  },

                  // Links
                  '& a': {
                    color: '#3b82f6 !important',
                    textDecoration: 'underline'
                  },

                  // Custom classes maintained during editing
                  '& .contact-info': {
                    textAlign: 'center',
                    fontSize: '9.5pt !important',
                    color: '#4b5563 !important',
                    marginBottom: '18px',
                    paddingBottom: '12px',
                    borderBottom: '1.5pt solid #e5e7eb'
                  },

                  '& .skills-grid': {
                    background: '#f9fafb !important',
                    padding: '10px 12px !important',
                    borderRadius: '4px'
                  },

                  '& .skill-label': {
                    fontWeight: '700 !important',
                    color: '#374151 !important',
                    fontSize: '9.5pt !important'
                  },

                  '& .skill-value': {
                    color: '#4b5563 !important',
                    fontSize: '9.5pt !important'
                  },

                  '& .company-info': {
                    fontSize: '10pt !important',
                    color: '#6b7280 !important',
                    fontWeight: '600 !important'
                  },

                  '& .duration': {
                    fontSize: '9.5pt !important',
                    color: '#9ca3af !important',
                    fontStyle: 'italic !important'
                  },

                  '& .project-tech': {
                    fontSize: '9pt !important',
                    color: '#6b7280 !important',
                    fontStyle: 'italic !important'
                  }
                }
              }}
            >
              <QuillEditor
                theme="snow"
                value={editorContent}
                onChange={setEditorContent}
                modules={{
                  toolbar: [
                    [{ 'header': [1, 2, 3, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                    [{ 'indent': '-1' }, { 'indent': '+1' }],
                    [{ 'color': [] }, { 'background': [] }],
                    [{ 'align': [] }],
                    ['link'],
                    ['clean']
                  ]
                }}
                formats={[
                  'header',
                  'bold', 'italic', 'underline', 'strike',
                  'list', 'bullet', 'indent',
                  'color', 'background',
                  'align',
                  'link'
                ]}
                style={{ height: '100%', border: 'none' }}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{
          p: { xs: 2, sm: 3 },
          pt: { xs: 1, sm: 2 },
          borderTop: `1px solid ${theme.palette.grey[200]}`,
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button
            onClick={() => setIsEditorOpen(false)}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              width: { xs: '100%', sm: 'auto' }
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={() => {
              if (generatedResume && editorContent) {
                try {

                  // Keep original structured data and mark as custom with HTML content
                  const originalOutput = generatedResume.output;

                  const updatedResume = {
                    model: generatedResume.model,
                    improvementType: generatedResume.improvementType,
                    candidateId: generatedResume.candidateId,
                    jobId: generatedResume.jobId,
                    profileType: generatedResume.profileType,
                    generationContext: generatedResume.generationContext,
                    output: {
                      ...originalOutput, // Keep original structured data
                      htmlContent: editorContent, // Store HTML edits
                      isCustom: true, // Mark as edited
                      text: editorContent
                    }
                  };

                  setGeneratedResume(updatedResume);

                  showNotification('Resume changes saved successfully! Your edits will appear exactly in the PDF.');
                  setIsEditorOpen(false);
                } catch (error) {
                  showNotification('Error saving changes. Please try again.', 'error');
                }
              } else {
                showNotification('No changes to save.', 'warning');
              }
            }}
            sx={{
              background: theme.palette.success.main,
              color: 'white',
              fontWeight: 600,
              borderRadius: 2,
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              width: { xs: '100%', sm: 'auto' },
              '&:hover': {
                background: theme.palette.success.dark,
                transform: 'translateY(-1px)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
              }
            }}
          >
            Save Changes <Save size={20} />
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Snackbar */}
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
          fontSize: { xs: '1rem', sm: '1.25rem' }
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
              mb: 2,
              mt: 3,
              fontWeight: 600,
              color: theme.palette.text.primary,
              fontFamily: "Rotunda Regular, sans-serif"
            }}
          >
            Job: <strong style={{ color: theme.palette.primary.main }}>{viewFlagDialog.jobTitle}</strong>
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{
              mb: 3,
              fontSize: '0.95rem',
              lineHeight: 1.6
            }}
          >
            This job has been flagged by the application incharge.
          </Typography>

          <Box sx={{
            p: 3,
            borderRadius: 2,
            backgroundColor: theme.palette.error.light + '15',
            border: `2px solid ${theme.palette.error.light}`,
            mb: 3
          }}>
            <Typography
              variant="subtitle2"
              sx={{
                mb: 1.5,
                fontWeight: 700,
                color: theme.palette.error.dark,
                fontSize: '0.95rem',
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
                fontSize: '1rem',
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
              fontSize: '0.875rem',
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
              fontSize: { xs: '0.8rem', sm: '1rem' },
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
              fontSize: { xs: '0.8rem', sm: '1rem' },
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
          fontSize: { xs: '1rem', sm: '1.25rem' }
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
              mb: 3,
              mt: 3,
              fontWeight: 600,
              color: theme.palette.text.primary,
              fontFamily: "Rotunda Regular, sans-serif"
            }}
          >
            Flagging job: <strong style={{ color: theme.palette.primary.main }}>{flagDialog.jobTitle}</strong>
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{
              mb: 4,
              fontSize: '1rem',
              lineHeight: 1.6
            }}
          >
            Please provide a reason for flagging this job. This will help identify issues with the job posting.
          </Typography>

          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel sx={{
              fontSize: '1rem',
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
                fontSize: '1rem',
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: theme.palette.primary.main,
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: theme.palette.primary.main,
                  borderWidth: 2
                }
              }}
            >
              <MenuItem value="Broken URL" sx={{ fontSize: '1rem' }}>Broken URL</MenuItem>
              <MenuItem value="Expired Job" sx={{ fontSize: '1rem' }}>Expired Job</MenuItem>
              <MenuItem value="Incorrect Information" sx={{ fontSize: '1rem' }}>Incorrect Information</MenuItem>
              <MenuItem value="Duplicate Posting" sx={{ fontSize: '1rem' }}>Duplicate Posting</MenuItem>
              <MenuItem value="Spam/Fake Job" sx={{ fontSize: '1rem' }}>Spam/Fake Job</MenuItem>
              <MenuItem value="Other" sx={{ fontSize: '1rem' }}>Other</MenuItem>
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
                  fontSize: '1rem',
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme.palette.primary.main,
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme.palette.primary.main,
                    borderWidth: 2
                  }
                },
                '& .MuiInputLabel-root': {
                  fontSize: '1rem',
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
              fontSize: { xs: '0.8rem', sm: '1rem' },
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
              fontSize: { xs: '0.8rem', sm: '1rem' },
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

      {/* Error Modal */}
      <Dialog
        open={errorModal.open}
        onClose={() => setErrorModal({ open: false, title: '', message: '' })}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)'
          }
        }}
      >
        <DialogTitle sx={{
          background: `linear-gradient(135deg, ${theme.palette.error.main}, ${theme.palette.error.dark})`,
          color: 'white',
          fontWeight: 700,
          fontSize: { xs: '1.1rem', sm: '1.3rem' },
          py: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <AlertTriangle size={24} />
          {errorModal.title}
        </DialogTitle>
        <DialogContent sx={{ mt: 3, mb: 2 }}>
          <Typography sx={{
            fontSize: { xs: '0.95rem', sm: '1rem' },
            color: theme.palette.text.primary,
            lineHeight: 1.6
          }}>
            {errorModal.message}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={() => setErrorModal({ open: false, title: '', message: '' })}
            variant="contained"
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              px: 4,
              py: 1,
              fontSize: '1rem',
              fontWeight: 600,
              borderRadius: 2,
              textTransform: 'none',
              '&:hover': {
                background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                transform: 'translateY(-1px)',
                boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
              }
            }}
          >
            Got it
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dashboard Confirmation Dialog */}
      <Dialog
        open={dashboardConfirmDialog.open}
        onClose={handleCloseDashboardConfirm}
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
          background: dashboardConfirmDialog.action === 'add'
            ? `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`
            : `linear-gradient(135deg, ${theme.palette.warning.main}, ${theme.palette.warning.dark})`,
          color: 'white',
          fontWeight: 700,
          fontSize: { xs: '1.1rem', sm: '1.3rem' },
          py: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5
        }}>
          <LayoutDashboard size={24} />
          {dashboardConfirmDialog.action === 'add' ? 'Add to Dashboard' : 'Remove from Dashboard'}
        </DialogTitle>
        <DialogContent sx={{ pt: { xs: 3, sm: 4 }, pb: { xs: 2, sm: 3 }, px: { xs: 2, sm: 3 } }}>
          {dashboardConfirmDialog.job && (
            <Box>
              <Typography sx={{
                fontSize: { xs: '1rem', sm: '1.1rem' },
                fontWeight: 600,
                color: theme.palette.text.primary,
                mb: 2,
                lineHeight: 1.6
              }}>
                {dashboardConfirmDialog.action === 'add'
                  ? `Are you sure you want to add this job to the dashboard?`
                  : `Are you sure you want to remove this job from the dashboard?`
                }
              </Typography>

              <Box sx={{
                backgroundColor: theme.palette.grey[50],
                borderRadius: 2,
                p: 2.5,
                border: `1px solid ${theme.palette.grey[200]}`,
                mb: 2
              }}>
                <Typography sx={{
                  fontSize: { xs: '0.85rem', sm: '0.9rem' },
                  fontWeight: 600,
                  color: theme.palette.text.secondary,
                  mb: 1.5,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5
                }}>
                  Candidate
                </Typography>
                <Typography sx={{
                  fontSize: { xs: '1rem', sm: '1.1rem' },
                  fontWeight: 700,
                  color: theme.palette.text.primary,
                  mb: 2.5
                }}>
                  {selectedCandidate?.name || 'Unknown Candidate'}
                </Typography>

                <Typography sx={{
                  fontSize: { xs: '0.85rem', sm: '0.9rem' },
                  fontWeight: 600,
                  color: theme.palette.text.secondary,
                  mb: 1.5,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5
                }}>
                  Job Details
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Box>
                    <Typography sx={{
                      fontSize: { xs: '0.8rem', sm: '0.85rem' },
                      fontWeight: 600,
                      color: theme.palette.text.secondary,
                      mb: 0.5
                    }}>
                      Job Title
                    </Typography>
                    <Typography sx={{
                      fontSize: { xs: '0.95rem', sm: '1rem' },
                      fontWeight: 700,
                      color: theme.palette.text.primary
                    }}>
                      {dashboardConfirmDialog.job.title}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography sx={{
                      fontSize: { xs: '0.8rem', sm: '0.85rem' },
                      fontWeight: 600,
                      color: theme.palette.text.secondary,
                      mb: 0.5
                    }}>
                      Company
                    </Typography>
                    <Typography sx={{
                      fontSize: { xs: '0.95rem', sm: '1rem' },
                      fontWeight: 600,
                      color: theme.palette.text.primary
                    }}>
                      {dashboardConfirmDialog.job.company}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography sx={{
                      fontSize: { xs: '0.8rem', sm: '0.85rem' },
                      fontWeight: 600,
                      color: theme.palette.text.secondary,
                      mb: 0.5
                    }}>
                      Job ID
                    </Typography>
                    <Typography sx={{
                      fontSize: { xs: '0.9rem', sm: '0.95rem' },
                      fontFamily: 'monospace',
                      fontWeight: 600,
                      color: theme.palette.primary.main,
                      backgroundColor: theme.palette.primary.light + '20',
                      px: 1.5,
                      py: 0.5,
                      borderRadius: 1,
                      display: 'inline-block'
                    }}>
                      {dashboardConfirmDialog.job.id}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Typography sx={{
                fontSize: { xs: '0.85rem', sm: '0.9rem' },
                color: theme.palette.text.secondary,
                fontStyle: 'italic',
                lineHeight: 1.6
              }}>
                {dashboardConfirmDialog.action === 'add'
                  ? `This candidate will see this job "${dashboardConfirmDialog.job.title}" at ${dashboardConfirmDialog.job.company} on their dashboard.`
                  : `This job will be removed from the candidate's dashboard and they will no longer see it.`
                }
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{
          p: { xs: 2, sm: 3 },
          pt: { xs: 1, sm: 2 },
          borderTop: `1px solid ${theme.palette.grey[200]}`,
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button
            onClick={handleCloseDashboardConfirm}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              width: { xs: '100%', sm: 'auto' },
              border: `1px solid ${theme.palette.grey[300]}`,
              '&:hover': {
                backgroundColor: theme.palette.grey[100],
                borderColor: theme.palette.grey[400]
              }
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleConfirmDashboardAction}
            sx={{
              background: dashboardConfirmDialog.action === 'add'
                ? `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`
                : `linear-gradient(135deg, ${theme.palette.warning.main}, ${theme.palette.warning.dark})`,
              color: 'white',
              fontWeight: 600,
              borderRadius: 2,
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              width: { xs: '100%', sm: 'auto' },
              '&:hover': {
                background: dashboardConfirmDialog.action === 'add'
                  ? `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`
                  : `linear-gradient(135deg, ${theme.palette.warning.dark}, ${theme.palette.warning.main})`,
                transform: 'translateY(-1px)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
              }
            }}
          >
            {dashboardConfirmDialog.action === 'add' ? 'Confirm & Add' : 'Confirm & Remove'}
          </Button>
        </DialogActions>
      </Dialog>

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