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
  CircularProgress,
  Snackbar,
  Alert,
  Tabs,
  Tab,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  ExternalLink,
  Edit,
  RefreshCw,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSelector } from 'react-redux';
import { FirstStepApplicationInchargeService } from '../../../firstStepServices/firstStepApplicationInchargeService';

const StyledCard = styled(Card)(() => ({
  borderRadius: 8,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
}));

interface RejectedJob {
  _id: string;
  url: string;
  rejected_reason: string;
  attempted_data?: {
    jobTitle?: string;
    companyName?: string;
    jobCategory?: string;
    jobExperience?: number;
  };
  createdAt: string;
  candidateName: string;
  candidateId: string;
}

interface AcceptedJob {
  _id: string;
  jobId: string;
  jobUrl: string;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  jobCategory: string;
  date: string;
  createdBy: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  candidateName: string;
  candidateId: string;
  jobExperience?: number;
}

interface InProgressJob {
  _id: string;
  job_url: string;
  user_id: string;
  date: string;
  isCreated: boolean | null;
  createdAt: string;
  updatedAt: string;
  candidateName: string;
  candidateId: string;
}

interface User {
  userId: string;
  userName: string;
  userEmail: string;
  subscriptionType?: string;
}

const JobSubmissionsPage: React.FC = () => {
  const theme = useTheme();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  
  // Get selected date from Redux (shared across Application Incharge pages)
  const selectedDateISO = useSelector((state: any) => state.userInformation?.applicationIncharge?.selectedDate);
  const today = selectedDateISO ? new Date(selectedDateISO) : new Date();

  const [rejectedJobs, setRejectedJobs] = useState<RejectedJob[]>([]);
  const [acceptedJobs, setAcceptedJobs] = useState<AcceptedJob[]>([]);
  const [inProgressJobs, setInProgressJobs] = useState<InProgressJob[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAccepted, setIsLoadingAccepted] = useState(false);
  const [isLoadingInProgress, setIsLoadingInProgress] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(today);
  const [activeTab, setActiveTab] = useState(0);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editAcceptedModalOpen, setEditAcceptedModalOpen] = useState(false);
  const [approveConfirmModalOpen, setApproveConfirmModalOpen] = useState(false);
  const [denyConfirmModalOpen, setDenyConfirmModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<RejectedJob | null>(null);
  const [selectedAcceptedJob, setSelectedAcceptedJob] = useState<AcceptedJob | null>(null);
  const [selectedInProgressJob, setSelectedInProgressJob] = useState<InProgressJob | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [jobFormData, setJobFormData] = useState({
    jobTitle: '',
    companyName: '',
    jobDescription: '',
    jobCategory: '',
    date: today,
    jobExperience: 0,
  });
  const [isActivating, setIsActivating] = useState(false);
  const [isUpdatingAccepted, setIsUpdatingAccepted] = useState(false);
  const [processingJobId, setProcessingJobId] = useState<string | null>(null);
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info',
  });

  const jobCategories = [
    'Technology',
    'Finance',
    'Healthcare',
    'Education',
    'Marketing',
    'Sales',
    'Operations',
    'Design',
    'Data Analytics',
    'Data Analyst',
    'Data Engineer',
    'Data Scientist',
    'Engineering',
    'AI/ML',
    'Software Engineer',
    'Full Stack',
    'DevOps',
    'Cybersecurity',
  ];

  useEffect(() => {
    // Get AIC user ID with all possible fallbacks
    const currentAicUserId = backendUser?.user_id || backendUser?.id || backendUser?.sub;
    if (currentAicUserId) {
      if (activeTab === 0) {
        fetchRejectedJobs();
      } else if (activeTab === 1) {
        fetchAcceptedJobs();
      } else if (activeTab === 2) {
        fetchInProgressJobs();
      }
    }
  }, [backendUser?.user_id, backendUser?.id, backendUser?.sub, selectedUserId, selectedDate, activeTab]);

  const fetchRejectedJobs = async () => {
    // Get AIC user ID with all possible fallbacks
    const currentAicUserId = backendUser?.user_id || backendUser?.id || backendUser?.sub;

    if (!currentAicUserId) {
      return;
    }

    setIsLoading(true);
    try {
      const dateStr = selectedDate
        ? `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`
        : undefined;

      const response = await FirstStepApplicationInchargeService.getRejectedJobsForAIC(
        currentAicUserId,
        selectedUserId || undefined,
        dateStr
      );

      // Response is sent directly, not wrapped in success/data
      if (response) {
        // Always set users, even if empty array
        const usersList = Array.isArray(response.users) ? response.users : [];
        const jobsList = Array.isArray(response.rejectedJobs) ? response.rejectedJobs : [];

        setRejectedJobs(jobsList);
        setUsers(usersList);
      } else {
        setRejectedJobs([]);
        setUsers([]);
      }
    } catch (error: any) {
      setNotification({
        open: true,
        message: error.message || 'Failed to fetch rejected jobs',
        severity: 'error',
      });
      setRejectedJobs([]);
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAcceptedJobs = async () => {
    // Get AIC user ID with all possible fallbacks
    const currentAicUserId = backendUser?.user_id || backendUser?.id || backendUser?.sub;

    if (!currentAicUserId) {
      return;
    }

    setIsLoadingAccepted(true);
    try {
      const dateStr = selectedDate
        ? `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`
        : undefined;

      const response = await FirstStepApplicationInchargeService.getAcceptedJobsForAIC(
        currentAicUserId,
        selectedUserId || undefined,
        dateStr
      );

      // Response is sent directly, not wrapped in success/data
      if (response) {
        // Always set users, even if empty array
        const usersList = Array.isArray(response.users) ? response.users : [];
        const jobsList = Array.isArray(response.acceptedJobs) ? response.acceptedJobs : [];

        setAcceptedJobs(jobsList);
        setUsers(usersList);
      } else {
        setAcceptedJobs([]);
        setUsers([]);
      }
    } catch (error: any) {
      setNotification({
        open: true,
        message: error.message || 'Failed to fetch accepted jobs',
        severity: 'error',
      });
      setAcceptedJobs([]);
      setUsers([]);
    } finally {
      setIsLoadingAccepted(false);
    }
  };

  const fetchInProgressJobs = async () => {
    // Get AIC user ID with all possible fallbacks
    const currentAicUserId = backendUser?.user_id || backendUser?.id || backendUser?.sub;

    if (!currentAicUserId) {
      return;
    }

    setIsLoadingInProgress(true);
    try {
      const dateStr = selectedDate
        ? `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`
        : undefined;

      const response = await FirstStepApplicationInchargeService.getInProgressJobsForAIC(
        currentAicUserId,
        selectedUserId || undefined,
        dateStr
      );

      // Response is sent directly, not wrapped in success/data
      if (response) {
        // Always set users, even if empty array
        const usersList = Array.isArray(response.users) ? response.users : [];
        const jobsList = Array.isArray(response.inProgressJobs) ? response.inProgressJobs : [];

        setInProgressJobs(jobsList);
        setUsers(usersList);
      } else {
        setInProgressJobs([]);
        setUsers([]);
      }
    } catch (error: any) {
      setNotification({
        open: true,
        message: error.message || 'Failed to fetch in progress jobs',
        severity: 'error',
      });
      setInProgressJobs([]);
      setUsers([]);
    } finally {
      setIsLoadingInProgress(false);
    }
  };

  const handleEditAndActivate = (job: RejectedJob) => {
    setSelectedJob(job);
    setJobFormData({
      jobTitle: job.attempted_data?.jobTitle || '',
      companyName: job.attempted_data?.companyName || '',
      jobDescription: '',
      jobCategory: job.attempted_data?.jobCategory || '',
      date: (() => {
        const d = new Date(job.createdAt);
        return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
      })(),
      jobExperience: job.attempted_data?.jobExperience || 0,
    });
    setEditModalOpen(true);
  };

  const handleEditAcceptedJob = (job: AcceptedJob) => {
    setSelectedAcceptedJob(job);
    setJobFormData({
      jobTitle: job.jobTitle || '',
      companyName: job.companyName || '',
      jobDescription: job.jobDescription || '',
      jobCategory: job.jobCategory || '',
      date: (() => {
        const d = new Date(job.date || job.createdAt);
        return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
      })(),
      jobExperience: job.jobExperience || 0,
    });
    setEditAcceptedModalOpen(true);
  };

  const handleActivateJob = async () => {
    // Get AIC user ID with all possible fallbacks
    const currentAicUserId = backendUser?.user_id || backendUser?.id || backendUser?.sub;

    if (!selectedJob || !currentAicUserId) {
      setNotification({
        open: true,
        message: 'Missing required information. Please refresh the page and try again.',
        severity: 'error',
      });
      return;
    }

    // Validate form
    const trimmedTitle = jobFormData.jobTitle.trim();
    const trimmedCompany = jobFormData.companyName.trim();
    const trimmedDescription = jobFormData.jobDescription.trim();

    if (!trimmedTitle || !trimmedCompany || !trimmedDescription || !jobFormData.jobCategory) {
      setNotification({
        open: true,
        message: 'Please fill in all required fields (Job Title, Company Name, Job Description, and Job Category)',
        severity: 'error',
      });
      return;
    }

    // Validate jobExperience
    const jobExperience = Number(jobFormData.jobExperience);
    if (isNaN(jobExperience) || jobExperience < 0 || jobExperience > 15) {
      setNotification({
        open: true,
        message: 'Job Experience must be a number between 0 and 15 years',
        severity: 'error',
      });
      return;
    }

    setIsActivating(true);
    try {
      const dateStr = `${jobFormData.date.getFullYear()}-${String(jobFormData.date.getMonth() + 1).padStart(2, '0')}-${String(jobFormData.date.getDate()).padStart(2, '0')}`;

      // Ensure we have a valid AIC user ID
      if (!currentAicUserId || currentAicUserId.trim() === '') {
        setNotification({
          open: true,
          message: 'Invalid user ID. Please refresh the page and try again.',
          severity: 'error',
        });
        setIsActivating(false);
        return;
      }

      const response = await FirstStepApplicationInchargeService.activateRejectedJob(
        selectedJob._id,
        currentAicUserId.trim(), // Ensure no whitespace
        {
          jobTitle: trimmedTitle,
          companyName: trimmedCompany,
          jobDescription: trimmedDescription,
          jobCategory: jobFormData.jobCategory,
          date: dateStr,
          jobExperience: jobExperience,
        }
      );

      // Response is sent directly - check for success
      if (response) {
        const successMessage = response.message ||
          (response.job?.action === 'created' ? 'Job created successfully!' :
            response.job?.action === 'updated' ? 'Job updated successfully!' :
              'Job activated successfully!');

        setNotification({
          open: true,
          message: successMessage,
          severity: 'success',
        });
        setEditModalOpen(false);
        // Small delay before refreshing to ensure backend has processed
        setTimeout(() => {
          fetchRejectedJobs(); // Refresh the list
        }, 500);
      } else {
        setNotification({
          open: true,
          message: 'Received empty response from server',
          severity: 'warning',
        });
      }
    } catch (error: any) {
      const errorMessage = error?.message || error?.error || 'Failed to activate job. Please try again.';
      setNotification({
        open: true,
        message: errorMessage,
        severity: 'error',
      });
    } finally {
      setIsActivating(false);
    }
  };

  const handleApproveClick = (job: InProgressJob) => {
    setSelectedInProgressJob(job);
    setApproveConfirmModalOpen(true);
  };

  const handleApproveConfirm = async () => {
    if (!selectedInProgressJob) return;

    const currentAicUserId = backendUser?.user_id || backendUser?.id || backendUser?.sub;

    if (!currentAicUserId) {
      setNotification({
        open: true,
        message: 'Missing user information. Please refresh the page and try again.',
        severity: 'error',
      });
      setApproveConfirmModalOpen(false);
      return;
    }

    setProcessingJobId(selectedInProgressJob._id);
    try {
      const response = await FirstStepApplicationInchargeService.approveInProgressJob(
        selectedInProgressJob._id,
        currentAicUserId
      );

      if (response.success) {
        setNotification({
          open: true,
          message: 'Job approved successfully',
          severity: 'success',
        });
        setApproveConfirmModalOpen(false);
        setSelectedInProgressJob(null);
        // Refresh the in progress jobs list
        fetchInProgressJobs();
      }
    } catch (error: any) {
      setNotification({
        open: true,
        message: error.message || 'Failed to approve job. Please try again.',
        severity: 'error',
      });
    } finally {
      setProcessingJobId(null);
    }
  };

  const handleDenyClick = (job: InProgressJob) => {
    setSelectedInProgressJob(job);
    setRejectionReason('');
    setDenyConfirmModalOpen(true);
  };

  const handleDenyConfirm = async () => {
    if (!selectedInProgressJob) return;

    if (!rejectionReason || rejectionReason.trim() === '') {
      setNotification({
        open: true,
        message: 'Please select a rejection reason',
        severity: 'error',
      });
      return;
    }

    const currentAicUserId = backendUser?.user_id || backendUser?.id || backendUser?.sub;

    if (!currentAicUserId) {
      setNotification({
        open: true,
        message: 'Missing user information. Please refresh the page and try again.',
        severity: 'error',
      });
      setDenyConfirmModalOpen(false);
      return;
    }

    setProcessingJobId(selectedInProgressJob._id);
    try {
      const response = await FirstStepApplicationInchargeService.denyInProgressJob(
        selectedInProgressJob._id,
        currentAicUserId,
        rejectionReason
      );

      // Close modal and show success notification
      setDenyConfirmModalOpen(false);
      setSelectedInProgressJob(null);
      setRejectionReason('');
      
      setNotification({
        open: true,
        message: response.message || 'Job denied successfully',
        severity: 'success',
      });
      
      // Refresh the in progress jobs list
      fetchInProgressJobs();
    } catch (error: any) {
      setNotification({
        open: true,
        message: error.message || 'Failed to deny job. Please try again.',
        severity: 'error',
      });
    } finally {
      setProcessingJobId(null);
    }
  };

  const handleUpdateAcceptedJob = async () => {
    // Get AIC user ID with all possible fallbacks
    const currentAicUserId = backendUser?.user_id || backendUser?.id || backendUser?.sub;

    if (!selectedAcceptedJob || !currentAicUserId) {
      setNotification({
        open: true,
        message: 'Missing required information. Please refresh the page and try again.',
        severity: 'error',
      });
      return;
    }

    // Validate form
    const trimmedTitle = jobFormData.jobTitle.trim();
    const trimmedCompany = jobFormData.companyName.trim();
    const trimmedDescription = jobFormData.jobDescription.trim();

    if (!trimmedTitle || !trimmedCompany || !trimmedDescription || !jobFormData.jobCategory) {
      setNotification({
        open: true,
        message: 'Please fill in all required fields (Job Title, Company Name, Job Description, and Job Category)',
        severity: 'error',
      });
      return;
    }

    // Validate jobExperience
    const jobExperience = Number(jobFormData.jobExperience);
    if (isNaN(jobExperience) || jobExperience < 0 || jobExperience > 15) {
      setNotification({
        open: true,
        message: 'Job Experience must be a number between 0 and 15 years',
        severity: 'error',
      });
      return;
    }

    setIsUpdatingAccepted(true);
    try {
      const dateStr = `${jobFormData.date.getFullYear()}-${String(jobFormData.date.getMonth() + 1).padStart(2, '0')}-${String(jobFormData.date.getDate()).padStart(2, '0')}`;

      // Ensure we have a valid AIC user ID
      if (!currentAicUserId || currentAicUserId.trim() === '') {
        setNotification({
          open: true,
          message: 'Invalid user ID. Please refresh the page and try again.',
          severity: 'error',
        });
        setIsUpdatingAccepted(false);
        return;
      }

      const response = await FirstStepApplicationInchargeService.updateAcceptedJob(
        selectedAcceptedJob.jobId,
        currentAicUserId.trim(),
        {
          jobTitle: trimmedTitle,
          companyName: trimmedCompany,
          jobDescription: trimmedDescription,
          jobCategory: jobFormData.jobCategory,
          date: dateStr,
          jobExperience: jobExperience,
        }
      );

      // Response is sent directly - check for success
      if (response) {
        const successMessage = response.message || 'Job updated successfully!';

        setNotification({
          open: true,
          message: successMessage,
          severity: 'success',
        });
        setEditAcceptedModalOpen(false);
        // Small delay before refreshing to ensure backend has processed
        setTimeout(() => {
          fetchAcceptedJobs(); // Refresh the list
        }, 500);
      } else {
        setNotification({
          open: true,
          message: 'Received empty response from server',
          severity: 'warning',
        });
      }
    } catch (error: any) {
      const errorMessage = error?.message || error?.error || 'Failed to update job. Please try again.';
      setNotification({
        open: true,
        message: errorMessage,
        severity: 'error',
      });
    } finally {
      setIsUpdatingAccepted(false);
    }
  };

  const getReasonColor = (reason: string) => {
    if (reason.includes('Failed') || reason.includes('Unable')) {
      return 'error';
    }
    if (reason.includes('timeout')) {
      return 'warning';
    }
    return 'default';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    // FIX: Use UTC dates to prevent timezone conversion issues
    const utcDate = new Date(Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      date.getUTCHours(),
      date.getUTCMinutes()
    ));
    return utcDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    });
  };

  // Helper function to get subscription chip styling (same as AIC Dashboard)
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

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: theme.palette.text.primary }}>
            On Demand Jobs (ODJ)
          </Typography>
          <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
            Review and activate on-demand jobs submitted by your assigned candidates
          </Typography>
        </Box>

        <StyledCard sx={{ p: 3, mb: 3 }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
            <Tabs value={activeTab} onChange={(_e, newValue) => setActiveTab(newValue)}>
              <Tab label="Rejected Jobs" />
              <Tab label="Accepted Jobs" />
              <Tab label="In Progress Jobs" />
            </Tabs>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', mb: 3 }}>
            <FormControl sx={{ minWidth: 600 }}>
              <InputLabel>Select Candidate</InputLabel>
              <Select
                value={selectedUserId}
                label="Select Candidate"
                onChange={(e) => setSelectedUserId(e.target.value)}
                disabled={isLoading || users.length === 0}
              >
                {users.length === 0 && !isLoading ? (
                  <MenuItem value="" disabled>
                    No candidates assigned
                  </MenuItem>
                ) : (
                  users.map((user) => (
                    <MenuItem key={user.userId} value={user.userId}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', justifyContent: 'space-between' }}>
                        <Typography variant="body2" sx={{ flexGrow: 1 }}>
                          {user.userName}
                        </Typography>
                        {user.subscriptionType && (
                          <Chip
                            label={user.subscriptionType}
                            size="small"
                            sx={getSubscriptionChipStyle(user.subscriptionType)}
                          />
                        )}
                      </Box>
                    </MenuItem>
                  ))
                )}
              </Select>
            </FormControl>

            <DatePicker
              label="Filter by Date"
              value={selectedDate}
              onChange={(newValue: any) => {
                setSelectedDate(newValue instanceof Date ? newValue : null);
              }}
              maxDate={(() => {
                const tomorrow = new Date(today);
                tomorrow.setDate(tomorrow.getDate() + 1);
                return tomorrow;
              })()}
              slotProps={{
                textField: {
                  sx: {
                    minWidth: 280,
                    '& .MuiInputBase-root': {
                      cursor: 'pointer',
                    },
                    '& .MuiInputBase-input': {
                      cursor: 'pointer',
                    },
                  },
                  InputProps: {
                    readOnly: false,
                  },
                },
              }}
            />

            <Button
              variant="outlined"
              startIcon={<RefreshCw size={18} />}
              onClick={() => {
                if (activeTab === 0) {
                  fetchRejectedJobs();
                } else if (activeTab === 1) {
                  fetchAcceptedJobs();
                } else if (activeTab === 2) {
                  fetchInProgressJobs();
                }
              }}
              disabled={isLoading || isLoadingAccepted || isLoadingInProgress}
              sx={{ minWidth: 140 }}
            >
              Refresh
            </Button>
          </Box>

          {activeTab === 0 && (
            // Rejected Jobs Tab
            <>
              {!selectedUserId ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <AlertCircle size={48} color={theme.palette.text.secondary} style={{ opacity: 0.5, marginBottom: 16 }} />
                  <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
                    Please select a candidate to view jobs
                  </Typography>
                </Box>
              ) : isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : users.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <AlertCircle size={48} color={theme.palette.text.secondary} style={{ opacity: 0.5, marginBottom: 16 }} />
                  <Typography variant="body1" sx={{ color: theme.palette.text.secondary, mb: 1 }}>
                    No candidates assigned to you
                  </Typography>
                  <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                    Please contact an administrator to assign candidates to your account.
                  </Typography>
                </Box>
              ) : rejectedJobs.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <AlertCircle size={48} color={theme.palette.text.secondary} style={{ opacity: 0.5, marginBottom: 16 }} />
                  <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
                    No rejected jobs found for the selected filters
                  </Typography>
                </Box>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                        <TableCell sx={{ fontWeight: 600 }}>Candidate</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Job URL</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Reason Failed</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Date Submitted</TableCell>
                        <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rejectedJobs.map((job) => (
                        <TableRow key={job._id} hover>
                          <TableCell>{job.candidateName}</TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography
                                variant="body2"
                                sx={{
                                  maxWidth: 300,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {job.url}
                              </Typography>
                              <IconButton
                                size="small"
                                onClick={() => window.open(job.url, '_blank')}
                                sx={{ color: theme.palette.primary.main }}
                              >
                                <ExternalLink size={16} />
                              </IconButton>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={job.rejected_reason}
                              size="small"
                              color={getReasonColor(job.rejected_reason)}
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>{formatDate(job.createdAt)}</TableCell>
                          <TableCell align="center">
                            <Button
                              variant="contained"
                              size="small"
                              startIcon={<Edit size={16} />}
                              onClick={() => handleEditAndActivate(job)}
                              sx={{ textTransform: 'none' }}
                            >
                              Edit & Activate
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </>
          )}

          {activeTab === 1 && (
            // Accepted Jobs Tab
            <>
              {!selectedUserId ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <CheckCircle size={48} color={theme.palette.text.secondary} style={{ opacity: 0.5, marginBottom: 16 }} />
                  <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
                    Please select a candidate to view jobs
                  </Typography>
                </Box>
              ) : isLoadingAccepted ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : users.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <AlertCircle size={48} color={theme.palette.text.secondary} style={{ opacity: 0.5, marginBottom: 16 }} />
                  <Typography variant="body1" sx={{ color: theme.palette.text.secondary, mb: 1 }}>
                    No candidates assigned to you
                  </Typography>
                  <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                    Please contact an administrator to assign candidates to your account.
                  </Typography>
                </Box>
              ) : acceptedJobs.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <CheckCircle size={48} color={theme.palette.text.secondary} style={{ opacity: 0.5, marginBottom: 16 }} />
                  <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
                    No accepted jobs found for the selected filters
                  </Typography>
                </Box>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                        <TableCell sx={{ fontWeight: 600 }}>Candidate</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Job ID</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Job Title</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Company</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Job URL</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Job Date</TableCell>
                        <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {acceptedJobs.map((job) => (
                        <TableRow key={job._id} hover>
                          <TableCell>{job.candidateName}</TableCell>
                          <TableCell>{job.jobId}</TableCell>
                          <TableCell>{job.jobTitle}</TableCell>
                          <TableCell>{job.companyName}</TableCell>
                          <TableCell>
                            <Chip
                              label={job.jobCategory}
                              size="small"
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography
                                variant="body2"
                                sx={{
                                  maxWidth: 300,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {job.jobUrl}
                              </Typography>
                              <IconButton
                                size="small"
                                onClick={() => window.open(job.jobUrl, '_blank')}
                                sx={{ color: theme.palette.primary.main }}
                              >
                                <ExternalLink size={16} />
                              </IconButton>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={job.status}
                              size="small"
                              color={job.status === 'active' ? 'success' : 'default'}
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>{formatDate(job.date || job.createdAt)}</TableCell>
                          <TableCell align="center">
                            <Button
                              variant="contained"
                              size="small"
                              startIcon={<Edit size={16} />}
                              onClick={() => handleEditAcceptedJob(job)}
                              sx={{ textTransform: 'none' }}
                            >
                              Edit & Activate
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </>
          )}

          {activeTab === 2 && (
            // In Progress Jobs Tab
            <>
              {!selectedUserId ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <AlertCircle size={48} color={theme.palette.text.secondary} style={{ opacity: 0.5, marginBottom: 16 }} />
                  <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
                    Please select a candidate to view jobs
                  </Typography>
                </Box>
              ) : isLoadingInProgress ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : users.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <AlertCircle size={48} color={theme.palette.text.secondary} style={{ opacity: 0.5, marginBottom: 16 }} />
                  <Typography variant="body1" sx={{ color: theme.palette.text.secondary, mb: 1 }}>
                    No candidates assigned to you
                  </Typography>
                  <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                    Please contact an administrator to assign candidates to your account.
                  </Typography>
                </Box>
              ) : inProgressJobs.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <AlertCircle size={48} color={theme.palette.text.secondary} style={{ opacity: 0.5, marginBottom: 16 }} />
                  <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
                    No in progress jobs found for the selected filters
                  </Typography>
                </Box>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                        <TableCell sx={{ fontWeight: 600 }}>Candidate</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Job URL</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Date Submitted</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {inProgressJobs.map((job) => (
                        <TableRow key={job._id} hover>
                          <TableCell>{job.candidateName}</TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography
                                variant="body2"
                                sx={{
                                  maxWidth: 400,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {job.job_url}
                              </Typography>
                              <IconButton
                                size="small"
                                onClick={() => window.open(job.job_url, '_blank')}
                                sx={{ color: theme.palette.primary.main }}
                              >
                                <ExternalLink size={16} />
                              </IconButton>
                            </Box>
                          </TableCell>
                          <TableCell>{formatDate(job.createdAt)}</TableCell>
                          <TableCell>
                            <Chip
                              label="In Progress"
                              size="small"
                              color="warning"
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                              <Button
                                variant="contained"
                                color="success"
                                size="small"
                                onClick={() => handleApproveClick(job)}
                                disabled={processingJobId === job._id}
                                sx={{ textTransform: 'none', minWidth: 80 }}
                                startIcon={<CheckCircle size={14} />}
                              >
                                Approve
                              </Button>
                              <Button
                                variant="contained"
                                color="error"
                                size="small"
                                onClick={() => handleDenyClick(job)}
                                disabled={processingJobId === job._id}
                                sx={{ textTransform: 'none', minWidth: 80 }}
                                startIcon={<AlertCircle size={14} />}
                              >
                                Deny
                              </Button>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </>
          )}
        </StyledCard>

        {/* Edit & Activate Modal for Rejected Jobs */}
        <Dialog
          open={editModalOpen}
          onClose={() => !isActivating && setEditModalOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Edit size={20} />
              <Typography variant="h6">Edit & Activate Job</Typography>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
              <TextField
                label="Job Title *"
                value={jobFormData.jobTitle}
                onChange={(e) => setJobFormData({ ...jobFormData, jobTitle: e.target.value })}
                fullWidth
                required
              />

              <TextField
                label="Company Name *"
                value={jobFormData.companyName}
                onChange={(e) => setJobFormData({ ...jobFormData, companyName: e.target.value })}
                fullWidth
                required
              />

              <FormControl fullWidth required>
                <InputLabel>Job Category *</InputLabel>
                <Select
                  value={jobFormData.jobCategory}
                  label="Job Category *"
                  onChange={(e) => setJobFormData({ ...jobFormData, jobCategory: e.target.value })}
                >
                  {jobCategories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <DatePicker
                label="Job Date *"
                value={jobFormData.date}
                onChange={(newValue: any) => {
                  if (newValue instanceof Date) {
                    setJobFormData({ ...jobFormData, date: newValue });
                  }
                }}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    required: true,
                  },
                }}
              />

              <TextField
                label="Job Experience (Years) *"
                type="number"
                value={jobFormData.jobExperience}
                onChange={(e) => setJobFormData({ ...jobFormData, jobExperience: Number(e.target.value) })}
                fullWidth
                required
                inputProps={{
                  min: 0,
                  max: 15,
                  step: 0.5,
                }}
                helperText="Enter years of experience required (0-15)"
              />

              <TextField
                label="Job Description *"
                value={jobFormData.jobDescription}
                onChange={(e) => setJobFormData({ ...jobFormData, jobDescription: e.target.value })}
                fullWidth
                required
                multiline
                rows={6}
                placeholder="Enter job description..."
              />

              {selectedJob && (
                <Box sx={{ mt: 1 }}>
                  <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
                    Original URL: {selectedJob.url}
                  </Typography>
                </Box>
              )}
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={() => setEditModalOpen(false)}
              disabled={isActivating}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={(e) => {
                e.preventDefault();
                handleActivateJob();
              }}
              disabled={isActivating}
              type="button"
              startIcon={isActivating ? <CircularProgress size={16} /> : <CheckCircle size={16} />}
            >
              {isActivating ? 'Activating...' : 'Activate Job'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Edit & Activate Modal for Accepted Jobs */}
        <Dialog
          open={editAcceptedModalOpen}
          onClose={() => !isUpdatingAccepted && setEditAcceptedModalOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Edit size={20} />
              <Typography variant="h6">Edit & Activate Job</Typography>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
              <TextField
                label="Job Title *"
                value={jobFormData.jobTitle}
                onChange={(e) => setJobFormData({ ...jobFormData, jobTitle: e.target.value })}
                fullWidth
                required
              />

              <TextField
                label="Company Name *"
                value={jobFormData.companyName}
                onChange={(e) => setJobFormData({ ...jobFormData, companyName: e.target.value })}
                fullWidth
                required
              />

              <TextField
                label="Job Category"
                value={jobFormData.jobCategory}
                fullWidth
                InputProps={{
                  readOnly: true,
                }}
                sx={{
                  '& .MuiInputBase-input': {
                    cursor: 'default',
                  },
                }}
              />

              <TextField
                label="Job Date"
                value={jobFormData.date ? new Date(jobFormData.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }) : ''}
                fullWidth
                InputProps={{
                  readOnly: true,
                }}
                sx={{
                  '& .MuiInputBase-input': {
                    cursor: 'default',
                  },
                }}
              />

              <TextField
                label="Job Experience (Years) *"
                type="number"
                value={jobFormData.jobExperience}
                onChange={(e) => setJobFormData({ ...jobFormData, jobExperience: Number(e.target.value) })}
                fullWidth
                required
                inputProps={{
                  min: 0,
                  max: 15,
                  step: 0.5,
                }}
                helperText="Enter years of experience required (0-15)"
              />

              <TextField
                label="Job Description *"
                value={jobFormData.jobDescription}
                onChange={(e) => setJobFormData({ ...jobFormData, jobDescription: e.target.value })}
                fullWidth
                required
                multiline
                rows={6}
                placeholder="Enter job description..."
              />

              {selectedAcceptedJob && (
                <Box sx={{ mt: 1 }}>
                  <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
                    Original URL: {selectedAcceptedJob.jobUrl}
                  </Typography>
                </Box>
              )}
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={() => setEditAcceptedModalOpen(false)}
              disabled={isUpdatingAccepted}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={(e) => {
                e.preventDefault();
                handleUpdateAcceptedJob();
              }}
              disabled={isUpdatingAccepted}
              type="button"
              startIcon={isUpdatingAccepted ? <CircularProgress size={16} /> : <CheckCircle size={16} />}
            >
              {isUpdatingAccepted ? 'Updating...' : 'Activate Job'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Approve Confirmation Modal */}
        <Dialog
          open={approveConfirmModalOpen}
          onClose={() => !processingJobId && setApproveConfirmModalOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CheckCircle size={20} color={theme.palette.success.main} />
              <Typography variant="h6">Approve Job URL</Typography>
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedInProgressJob && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
                <Typography variant="body1">
                  Are you sure you want to approve this job URL?
                </Typography>
                <Box sx={{ p: 2, backgroundColor: theme.palette.grey[50], borderRadius: 2 }}>
                  <Typography variant="body2" sx={{ mb: 1, fontWeight: 600, color: theme.palette.text.secondary }}>
                    Submitted by:
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedInProgressJob.candidateName}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1, fontWeight: 600, color: theme.palette.text.secondary }}>
                    Job URL:
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        flex: 1,
                        wordBreak: 'break-all',
                        color: theme.palette.primary.main
                      }}
                    >
                      {selectedInProgressJob.job_url}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => window.open(selectedInProgressJob.job_url, '_blank')}
                      sx={{ color: theme.palette.primary.main }}
                    >
                      <ExternalLink size={16} />
                    </IconButton>
                  </Box>
                </Box>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={() => {
                setApproveConfirmModalOpen(false);
                setSelectedInProgressJob(null);
              }}
              disabled={processingJobId !== null}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="success"
              onClick={handleApproveConfirm}
              disabled={processingJobId !== null}
              startIcon={processingJobId ? <CircularProgress size={16} /> : <CheckCircle size={16} />}
            >
              {processingJobId ? 'Approving...' : 'Confirm Approve'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Deny Confirmation Modal */}
        <Dialog
          open={denyConfirmModalOpen}
          onClose={() => !processingJobId && setDenyConfirmModalOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AlertCircle size={20} color={theme.palette.error.main} />
              <Typography variant="h6">Deny Job URL</Typography>
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedInProgressJob && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
                <Typography variant="body1">
                  Are you sure you want to deny this job URL?
                </Typography>
                <Box sx={{ p: 2, backgroundColor: theme.palette.grey[50], borderRadius: 2 }}>
                  <Typography variant="body2" sx={{ mb: 1, fontWeight: 600, color: theme.palette.text.secondary }}>
                    Submitted by:
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedInProgressJob.candidateName}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1, fontWeight: 600, color: theme.palette.text.secondary }}>
                    Job URL:
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        flex: 1,
                        wordBreak: 'break-all',
                        color: theme.palette.primary.main
                      }}
                    >
                      {selectedInProgressJob.job_url}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => window.open(selectedInProgressJob.job_url, '_blank')}
                      sx={{ color: theme.palette.primary.main }}
                    >
                      <ExternalLink size={16} />
                    </IconButton>
                  </Box>
                </Box>
                <FormControl fullWidth required>
                  <InputLabel>Rejection Reason *</InputLabel>
                  <Select
                    value={rejectionReason}
                    label="Rejection Reason *"
                    onChange={(e) => setRejectionReason(e.target.value)}
                    sx={{ mt: 1 }}
                  >
                    <MenuItem value="Duplicate job already exists">Duplicate job already exists</MenuItem>
                    <MenuItem value="URL is not accessible">URL is not accessible</MenuItem>
                    <MenuItem value="Failed to extract job details">Failed to extract job details</MenuItem>
                    <MenuItem value="Invalid job URL">Invalid job URL</MenuItem>
                    <MenuItem value="Job posting expired or removed">Job posting expired or removed</MenuItem>
                    <MenuItem value="Unable to scrape job data">Unable to scrape job data</MenuItem>
                    <MenuItem value="AI extraction failed">AI extraction failed</MenuItem>
                    <MenuItem value="Content validation failed">Content validation failed</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                </FormControl>
                {!rejectionReason && (
                  <Typography variant="caption" sx={{ color: theme.palette.error.main, mt: -1 }}>
                    Please select a rejection reason
                  </Typography>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={() => {
                setDenyConfirmModalOpen(false);
                setSelectedInProgressJob(null);
                setRejectionReason('');
              }}
              disabled={processingJobId !== null}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleDenyConfirm}
              disabled={processingJobId !== null || !rejectionReason}
              startIcon={processingJobId ? <CircularProgress size={16} /> : <AlertCircle size={16} />}
            >
              {processingJobId ? 'Denying...' : 'Confirm Deny'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Notification Snackbar */}
        <Snackbar
          open={notification.open}
          autoHideDuration={6000}
          onClose={() => setNotification({ ...notification, open: false })}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setNotification({ ...notification, open: false })}
            severity={notification.severity}
            sx={{ width: '100%' }}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      </Box>
    </LocalizationProvider>
  );
};

export default JobSubmissionsPage;

