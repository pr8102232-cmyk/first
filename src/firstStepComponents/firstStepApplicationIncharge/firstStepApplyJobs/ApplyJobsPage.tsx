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
  TablePagination,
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
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  fetchApplicationInchargeUsers,
  fetchJobIdsForUser,
  fetchJobsByIds,
  flagJobForUser,
  unflagJobForUser,
  saveJobForUser,
  unsaveJobForUser,
  addToDashboardForUser,
  removeFromDashboardForUser,
  addJobIdsForUser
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

// Real candidates data will be fetched from backend

// Mock profile and experience data - TODO: Replace with real backend data
// const mockProfiles = {
//   1: {
//     summary: "Experienced Data Analyst with 5+ years of expertise in statistical analysis, data visualization, and business intelligence. Proven track record of transforming complex datasets into actionable insights that drive business growth. Skilled in Python, SQL, Tableau, and machine learning algorithms.",
//     experience: [
//       {
//         title: "Senior Data Analyst",
//         company: "TechCorp Inc",
//         duration: "2021 - Present",
//         description: "Led data analysis projects for product optimization, resulting in 25% increase in user engagement. Developed automated reporting systems using Python and SQL, reducing manual reporting time by 60%."
//       },
//       {
//         title: "Data Analyst",
//         company: "Analytics Solutions",
//         duration: "2019 - 2021",
//         description: "Analyzed customer behavior patterns and created predictive models for marketing campaigns. Collaborated with cross-functional teams to implement data-driven strategies."
//       },
//       {
//         title: "Junior Data Analyst",
//         company: "StartupData",
//         duration: "2018 - 2019",
//         description: "Performed statistical analysis on large datasets and created visualizations using Tableau. Assisted in building data pipelines and ETL processes."
//       }
//     ]
//   },
//   2: {
//     summary: "Full-stack developer with 3+ years of experience in modern web technologies. Passionate about creating scalable applications and solving complex technical challenges. Expertise in React, Node.js, Python, and cloud technologies.",
//     experience: [
//       {
//         title: "Full Stack Developer",
//         company: "WebTech Solutions",
//         duration: "2021 - Present",
//         description: "Developed and maintained web applications serving 100K+ users. Implemented microservices architecture and CI/CD pipelines, improving deployment efficiency by 40%."
//       },
//       {
//         title: "Frontend Developer",
//         company: "UI Masters",
//         duration: "2020 - 2021",
//         description: "Built responsive user interfaces using React and TypeScript. Collaborated with UX designers to create intuitive user experiences."
//       }
//     ]
//   },
//   3: {
//     summary: "AI/ML Engineer with 4+ years of experience in machine learning model development and deployment. Specialized in natural language processing and computer vision. Strong background in Python, TensorFlow, and cloud platforms.",
//     experience: [
//       {
//         title: "Machine Learning Engineer",
//         company: "AI Innovations",
//         duration: "2020 - Present",
//         description: "Developed and deployed ML models for recommendation systems, achieving 30% improvement in user satisfaction. Led team of 3 engineers in implementing MLOps practices."
//       },
//       {
//         title: "Data Scientist",
//         company: "Analytics Pro",
//         duration: "2019 - 2020",
//         description: "Built predictive models for customer churn and fraud detection. Created automated data pipelines and model monitoring systems."
//       }
//     ]
//   },
//   4: {
//     summary: "DevOps Engineer with 4+ years of experience in cloud infrastructure and automation. Expert in AWS, Docker, Kubernetes, and infrastructure as code. Passionate about building reliable and scalable systems.",
//     experience: [
//       {
//         title: "DevOps Engineer",
//         company: "CloudOps Inc",
//         duration: "2020 - Present",
//         description: "Managed cloud infrastructure for applications serving 1M+ users. Implemented automated deployment pipelines and monitoring systems, reducing downtime by 50%."
//       },
//       {
//         title: "Cloud DevOps Specialist",
//         company: "CloudFirst",
//         duration: "2019 - 2020",
//         description: "Designed and implemented cloud migration strategies. Automated infrastructure provisioning using Terraform and Ansible."
//       }
//     ]
//   },
//   5: {
//     summary: "Cybersecurity Analyst with 3+ years of experience in security operations and threat analysis. Certified in CISSP and CEH. Expert in security tools, incident response, and risk assessment.",
//     experience: [
//       {
//         title: "Cybersecurity Analyst",
//         company: "SecureNet",
//         duration: "2021 - Present",
//         description: "Monitored security events and responded to incidents. Conducted vulnerability assessments and penetration testing. Implemented security policies and procedures."
//       },
//       {
//         title: "Security Engineer",
//         company: "CyberGuard",
//         duration: "2020 - 2021",
//         description: "Designed and implemented security controls. Managed SIEM systems and conducted security awareness training for employees."
//       }
//     ]
//   }
// };

// Mock jobs data - TODO: Remove when fully integrated with backend
/*
const mockJobs = [
  { id: 'JOB001', title: 'Senior Data Analyst', company: 'TechCorp Inc', url: 'https://techcorp.com/careers/senior-data-analyst', yoe: 5, category: 'data analyst' },
  { id: 'JOB002', title: 'Data Engineer', company: 'DataFlow Solutions', url: 'https://dataflow.com/jobs/data-engineer', yoe: 3, category: 'data engineer' },
  { id: 'JOB003', title: 'Machine Learning Engineer', company: 'AI Innovations', url: 'https://aiinnovations.com/careers/ml-engineer', yoe: 4, category: 'ai/ml' },
  { id: 'JOB004', title: 'Full Stack Developer', company: 'WebTech Solutions', url: 'https://webtech.com/jobs/fullstack-dev', yoe: 2, category: 'full stack' },
  { id: 'JOB005', title: 'Data Scientist', company: 'Analytics Pro', url: 'https://analyticspro.com/careers/data-scientist', yoe: 6, category: 'data scientist' },
  { id: 'JOB006', title: 'Software Engineer', company: 'CodeCraft', url: 'https://codecraft.com/jobs/software-engineer', yoe: 3, category: 'software engineer' },
  { id: 'JOB007', title: 'DevOps Engineer', company: 'CloudOps Inc', url: 'https://cloudops.com/careers/devops-engineer', yoe: 4, category: 'devops' },
  { id: 'JOB008', title: 'Cybersecurity Analyst', company: 'SecureNet', url: 'https://securenet.com/jobs/cybersecurity-analyst', yoe: 3, category: 'cybersecurity' },
  { id: 'JOB009', title: 'Senior Data Engineer', company: 'BigData Corp', url: 'https://bigdata.com/careers/senior-data-engineer', yoe: 7, category: 'data engineer' },
  { id: 'JOB010', title: 'AI Research Scientist', company: 'Future AI Labs', url: 'https://futureai.com/jobs/ai-research-scientist', yoe: 8, category: 'ai/ml' },
  { id: 'JOB011', title: 'Junior Data Analyst', company: 'StartupData', url: 'https://startupdata.com/careers/junior-data-analyst', yoe: 1, category: 'data analyst' },
  { id: 'JOB012', title: 'Cloud DevOps Specialist', company: 'CloudFirst', url: 'https://cloudfirst.com/jobs/devops-specialist', yoe: 5, category: 'devops' },
  { id: 'JOB013', title: 'Frontend Developer', company: 'UI Masters', url: 'https://uimasters.com/careers/frontend-dev', yoe: 2, category: 'software engineer' },
  { id: 'JOB014', title: 'Security Engineer', company: 'CyberGuard', url: 'https://cyberguard.com/jobs/security-engineer', yoe: 4, category: 'cybersecurity' },
  { id: 'JOB015', title: 'Data Science Manager', company: 'Insights Inc', url: 'https://insights.com/careers/data-science-manager', yoe: 8, category: 'data scientist' },
];
*/



const ApplyJobsPage: React.FC = () => {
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
  const [selectedDate, setSelectedDate] = useState<Date | null>(today); // Default to today
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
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
  
  // Notification state
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });
  
  // Fetch candidates from Redux on component mount
  useEffect(() => {
    console.log('🔄 ApplyJobsPage: Dispatching fetchApplicationInchargeUsers thunk');
    dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0 }));
  }, [dispatch]);

  // Fetch jobs with applications when no candidate is selected
  const fetchJobsWithApplications = async () => {
    setIsLoadingJobsWithApplications(true);
    setJobsError(null);
    try {
      console.log('🔄 ApplyJobsPage: Fetching all jobs with applications');
      
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const categoryParam = selectedCategory !== 'all' ? `&category=${selectedCategory}` : '';
      const response = await fetch(`${API_BASE_URL}/api/jobs/with-applications?limit=100&skip=0${categoryParam}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success && result.data?.jobs) {
        console.log('✅ ApplyJobsPage: Fetched jobs with applications:', result.data.jobs.length);
        // Transform jobs to match expected format
        const transformedJobs = result.data.jobs.map((job: any) => ({
          id: job.jobId,
          title: job.jobTitle,
          company: job.companyName,
          url: job.jobUrl,
          category: job.jobCategory,
          job_creation_type: job.job_creation_type,
          applicationCount: job.applicationCount || 0,
          date: job.date,
          createdAt: job.createdAt
        }));
        setJobsWithApplications(transformedJobs);
      } else {
        setJobsWithApplications([]);
      }
    } catch (error: any) {
      console.error('❌ ApplyJobsPage: Error loading jobs with applications:', error);
      setJobsError(error.message || 'Failed to load jobs with applications');
      setJobsWithApplications([]);
    } finally {
      setIsLoadingJobsWithApplications(false);
    }
  };

  // Fetch jobs with applications when no candidate is selected
  useEffect(() => {
    if (!selectedCandidateId) {
      fetchJobsWithApplications();
    }
  }, [selectedCandidateId, selectedCategory]);

  const fetchJobsForUser = async (userId: string) => {
    setIsLoadingJobs(true);
    setJobsError(null);
    try {
      console.log('🔄 ApplyJobsPage: Fetching jobs for user via Redux:', userId);
      
      // First, get the applied jobs data for this user via Redux
      const userJobIdsResponse = await dispatch(fetchJobIdsForUser(userId)).unwrap();
      const appliedJobs = userJobIdsResponse.appliedJobs || [];
      
      if (appliedJobs.length === 0) {
        console.log('ℹ️ ApplyJobsPage: No applied jobs found for user:', userId);
        setJobs([]);
        return;
      }
      
      console.log('📋 ApplyJobsPage: Found applied jobs for user via Redux:', appliedJobs);
      
      // Get unique job IDs to fetch job data
      const uniqueJobIds = [...new Set(appliedJobs.map((job: any) => job.jobId))] as string[];
      
      // Initialize flag, save, and dashboard states from applied jobs data
      // Use job ID + applied date as unique key since same job can be assigned multiple times
      const flaggedJobKeys = appliedJobs.filter((job: any) => job.isFlagged).map((job: any) => `${job.jobId}_${job.appliedAt}`);
      const savedJobKeys = appliedJobs.filter((job: any) => job.isSaved).map((job: any) => `${job.jobId}_${job.appliedAt}`);
      const dashboardJobKeys = appliedJobs.filter((job: any) => job.isDashboard).map((job: any) => `${job.jobId}_${job.appliedAt}`);
      
      setFlaggedJobs(new Set(flaggedJobKeys));
      setSavedJobs(new Set(savedJobKeys));
      setDashboardJobs(new Set(dashboardJobKeys));
      
      // Fetch the actual job data for these IDs via Redux
      const transformedJobs = await dispatch(fetchJobsByIds(uniqueJobIds)).unwrap();
      
      // Note: jobsResponse.jobs is now just transformedJobs from Redux
      const jobsResponse = { jobs: transformedJobs, failedJobs: [] };
      
      // Create jobs with application data - each applied job becomes a separate entry
      const jobsWithApplicationData = appliedJobs.map((appliedJob: any) => {
        const jobData = transformedJobs.find(job => job.id === appliedJob.jobId);
        if (!jobData) {
          console.warn(`⚠️ Job data not found for job ID: ${appliedJob.jobId}`);
          return null;
        }
        return {
          ...jobData,
          appliedAt: appliedJob.appliedAt, // This is the assignment date
          isFlagged: appliedJob.isFlagged || false,
          isSaved: appliedJob.isSaved || false,
          isDashboard: appliedJob.isDashboard || false,
          flaggedAt: appliedJob.flaggedAt,
          savedAt: appliedJob.savedAt,
          dashboardAt: appliedJob.dashboardAt
        };
      }).filter((job: any) => job !== null); // Remove any null entries
      
      setJobs(jobsWithApplicationData);
      
      if (jobsResponse.failedJobs.length > 0) {
        console.warn('⚠️ ApplyJobsPage: Some jobs failed to load (likely deleted):', jobsResponse.failedJobs);
        // Don't show error to user - just log it as these are likely deleted jobs
        // setJobsError(`Some jobs failed to load: ${jobsResponse.failedJobs.map(f => f.jobId).join(', ')}`);
      }
      
    } catch (error: any) {
      console.error('❌ ApplyJobsPage: Error loading jobs for user:', error);
      setJobsError(error.message || 'Failed to load jobs for user');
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
    
    // When a candidate is selected, apply additional filters
    if (selectedCandidateId) {
      // Saved jobs filter - use job ID + applied date as key
      const jobKey = `${job.id}_${job.appliedAt}`;
      const savedMatch = savedFilter === 'all' || 
        (savedFilter === 'saved' && savedJobs.has(jobKey)) ||
        (savedFilter === 'unsaved' && !savedJobs.has(jobKey));
      
      // Date filter - filter by assignment date (appliedAt)
      const dateMatch = job.appliedAt && selectedDate && 
        new Date(job.appliedAt).toISOString().split('T')[0] === selectedDate.toISOString().split('T')[0];
      
      return categoryMatch && searchMatch && createdByMatch && savedMatch && dateMatch;
    }
    
    // When no candidate is selected, apply category, search, and createdBy filters
    return categoryMatch && searchMatch && createdByMatch;
  });
  
  // Paginated jobs
  const paginatedJobs = filteredJobs.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  
  const handleCandidateChange = (candidateId: string | '') => {
    setSelectedCandidateId(candidateId);
    console.log('Candidate selected:', candidateId);
    
    // Fetch jobs for the selected candidate (flag and save states are initialized from applied jobs data)
    if (candidateId) {
      fetchJobsForUser(candidateId);
    } else {
      setJobs([]);
      setJobsError(null);
      setFlaggedJobs(new Set());
      setSavedJobs(new Set());
    }
  };
  
  const handleDateChange = (newDate: any) => {
    setSelectedDate(newDate);
    console.log('Date selected:', newDate);
  };
  
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setPage(0);
    console.log('Category selected:', category);
  };
  
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setPage(0); // Reset to first page when searching
    console.log('Search query:', query);
  };
  
  const handleSavedFilterChange = (filter: string) => {
    setSavedFilter(filter);
    setPage(0); // Reset to first page when filtering
    console.log('Saved filter selected:', filter);
  };
  
  const handleCreatedByFilterChange = (filter: string) => {
    setCreatedByFilter(filter);
    setPage(0); // Reset to first page when filtering
    console.log('Created By filter selected:', filter);
  };
  
  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };
  
  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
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
      date: today.toISOString().split('T')[0], // Today's date in YYYY-MM-DD format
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

          // Show notification that new job was created and assigned
          setNotification({
            open: true,
            message: `New job "${createdJob.jobTitle}" at ${createdJob.companyName} has been created and assigned to the user.`,
            severity: 'success'
          });

        } else if (result.data.existingJobs && result.data.existingJobs.length > 0) {
          // Job already exists (URL duplicate), just assign it to the user
          const existingJob = result.data.existingJobs[0];
          
          setJobCreationProgress(prev => ({
            ...prev,
            progress: 80,
            currentStep: 'Assigning existing job to user...'
          }));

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

          // Show notification that existing job was assigned
          setNotification({
            open: true,
            message: `Existing job "${existingJob.jobTitle}" at ${existingJob.companyName} has been assigned to the user.`,
            severity: 'info'
          });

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
  };

  const handleCreateResume = async () => {
    if (!selectedJobForResume || !selectedCandidateId) return;
    
    setIsCreatingResume(true);
    console.log('Creating tailored resume with:', {
      job: selectedJobForResume,
      candidateId: selectedCandidateId,
      profile: null, // TODO: Fetch real profile data from backend
      extraKeywords
    });
    
    // Simulate LLM processing time
    setTimeout(() => {
      setIsCreatingResume(false);
      setNotification({
        open: true,
        message: 'Resume created successfully! The tailored resume has been generated based on the job requirements and your profile.',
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
                      <CircularProgress size={20} />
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

            {/* Date Selection - Only show when candidate is selected */}
            {selectedCandidateId && (
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Select Date"
                  value={selectedDate}
                  onChange={handleDateChange}
                  minDate={sevenDaysAgo}
                  maxDate={today}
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
            )}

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
              ? `Showing jobs assigned on: ${selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'short', 
                  month: 'short', 
                  day: 'numeric',
                  year: 'numeric'
                })}`
              : selectedCandidateId 
                ? 'Please select a date to view jobs'
                : 'Showing all jobs with at least one application'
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
          
          <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 'none', border: `1px solid ${theme.palette.grey[200]}` }}>
            <Table sx={{ minWidth: 650 }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>Job ID</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>Title</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>Company</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Created By</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }}>URL</TableCell>
                  {!selectedCandidateId && (
                    <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Applications</TableCell>
                  )}
                  {selectedCandidateId && (
                    <>
                      <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Flag</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Save Job</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Add to dashboard</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary }} align="center">Actions</TableCell>
                    </>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {!selectedCandidateId && isLoadingJobsWithApplications ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                        <CircularProgress size={24} />
                        <Typography variant="h6" color="text.secondary">
                          Loading jobs with applications...
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : !selectedCandidateId && jobsError ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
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
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Typography variant="h6" color="text.secondary">
                        No jobs with applications found
                      </Typography>
                      <Typography variant="body2" color="text.disabled">
                        Jobs will appear here once candidates apply to them
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : selectedCandidateId && !selectedDate ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                      <Typography variant="h6" color="text.secondary">
                        Please select a date to view available jobs
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : selectedCandidateId && isLoadingJobs ? (
                   <TableRow>
                     <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                        <CircularProgress size={24} />
                        <Typography variant="h6" color="text.secondary">
                          Loading jobs for {selectedCandidate?.name}...
                         </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                 ) : selectedCandidateId && jobsError ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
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
                    <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                      <Typography variant="h6" color="text.secondary">
                        No jobs found for {selectedCandidate?.name}
                      </Typography>
                      <Typography variant="body2" color="text.disabled">
                        No job IDs have been assigned to this candidate yet
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedJobs.map((job) => (
                    <TableRow key={selectedCandidateId ? `${job.id}_${job.appliedAt}` : job.id} hover sx={{ '&:hover': { backgroundColor: theme.palette.grey[50] } }}>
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
                              Apply
                            </Button>
                          </TableCell>
                        </>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          
          {/* Pagination */}
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredJobs.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{
              borderTop: `1px solid ${theme.palette.grey[200]}`,
              '& .MuiTablePagination-toolbar': {
                paddingLeft: 0,
                paddingRight: 0
              },
              '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                fontSize: '1rem',
                fontWeight: 600
              },
              '& .MuiTablePagination-select': {
                fontSize: '1rem',
                fontWeight: 600
              }
            }}
          />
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
                onChange={(newDate) => handleNewJobChange('date', newDate ? newDate.toISOString().split('T')[0] : '')}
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
              {/* Left Side - Profile Summary & Experience */}
              <Box sx={{ 
                flex: 1, 
                p: 3, 
                borderRight: `1px solid ${theme.palette.grey[200]}`,
                backgroundColor: theme.palette.grey[50]
              }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                  Profile Summary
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
                  <Typography variant="body2" sx={{ 
                    lineHeight: 1.6, 
                    color: theme.palette.text.primary,
                    backgroundColor: 'white',
                    p: 2,
                    borderRadius: 2,
                    border: `1px solid ${theme.palette.grey[200]}`
                  }}>
                    {selectedCandidate?.name ? `${selectedCandidate.name}'s professional summary will be generated based on their profile data.` : 'Professional summary will be generated based on candidate profile data.'}
                  </Typography>
                </Box>

                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                  Professional Experience
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {selectedCandidate?.name ? (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      Professional experience will be generated based on {selectedCandidate.name}'s profile data.
                    </Typography>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      Professional experience will be generated based on candidate profile data.
                    </Typography>
                  )}
                  {/* TODO: Replace with real experience data from backend */}
                  {/* {mockProfiles[selectedCandidateId as keyof typeof mockProfiles]?.experience.map((exp, index) => (
                    <Card key={index} sx={{ 
                      p: 2, 
                      backgroundColor: 'white',
                      border: `1px solid ${theme.palette.grey[200]}`,
                      borderRadius: 2
                    }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
                        {exp.title}
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: theme.palette.text.secondary, mb: 0.5 }}>
                        {exp.company} • {exp.duration}
                      </Typography>
                      <Typography variant="body2" sx={{ lineHeight: 1.5, color: theme.palette.text.primary }}>
                        {exp.description}
                      </Typography>
                    </Card>
                  ))} */}
                </Box>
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
