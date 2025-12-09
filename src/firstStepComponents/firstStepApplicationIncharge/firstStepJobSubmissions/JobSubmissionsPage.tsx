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

const StyledCard = styled(Card)(({ theme }) => ({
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
  };
  createdAt: string;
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

  const [rejectedJobs, setRejectedJobs] = useState<RejectedJob[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<RejectedJob | null>(null);
  const [jobFormData, setJobFormData] = useState({
    jobTitle: '',
    companyName: '',
    jobDescription: '',
    jobCategory: '',
    date: new Date(),
  });
  const [isActivating, setIsActivating] = useState(false);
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
    console.log('🔍 AIC User ID:', currentAicUserId, 'Backend user:', backendUser);
    if (currentAicUserId) {
      fetchRejectedJobs();
    } else {
      console.warn('⚠️ No AIC user ID found. Backend user:', backendUser);
    }
  }, [backendUser?.user_id, backendUser?.id, backendUser?.sub, selectedUserId, selectedDate]);

  const fetchRejectedJobs = async () => {
    // Get AIC user ID with all possible fallbacks
    const currentAicUserId = backendUser?.user_id || backendUser?.id || backendUser?.sub;
    
    if (!currentAicUserId) {
      console.warn('⚠️ No AIC user ID available. Backend user:', backendUser);
      return;
    }

    setIsLoading(true);
    try {
      const dateStr = selectedDate 
        ? `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`
        : undefined;

      console.log('📡 Fetching rejected jobs:', { aicUserId: currentAicUserId, selectedUserId, dateStr });

      const response = await FirstStepApplicationInchargeService.getRejectedJobsForAIC(
        currentAicUserId,
        selectedUserId || undefined,
        dateStr
      );

      console.log('📥 Response received:', response);

      // Response is sent directly, not wrapped in success/data
      if (response) {
        // Always set users, even if empty array
        const usersList = Array.isArray(response.users) ? response.users : [];
        const jobsList = Array.isArray(response.rejectedJobs) ? response.rejectedJobs : [];
        
        setRejectedJobs(jobsList);
        setUsers(usersList);
        console.log(`✅ Loaded ${jobsList.length} rejected jobs and ${usersList.length} users`);
        
        if (usersList.length === 0) {
          console.warn('⚠️ No users found for this AIC');
        }
      } else {
        console.warn('⚠️ Empty response received');
        setRejectedJobs([]);
        setUsers([]);
      }
    } catch (error: any) {
      console.error('❌ Error fetching rejected jobs:', error);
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

  const handleEditAndActivate = (job: RejectedJob) => {
    setSelectedJob(job);
    setJobFormData({
      jobTitle: job.attempted_data?.jobTitle || '',
      companyName: job.attempted_data?.companyName || '',
      jobDescription: '',
      jobCategory: job.attempted_data?.jobCategory || '',
      date: new Date(job.createdAt),
    });
    setEditModalOpen(true);
  };

  const handleActivateJob = async () => {
    // Get AIC user ID with all possible fallbacks
    const currentAicUserId = backendUser?.user_id || backendUser?.id || backendUser?.sub;
    
    if (!selectedJob || !currentAicUserId) {
      console.error('❌ Missing required data:', { 
        selectedJob: !!selectedJob, 
        aicUserId: currentAicUserId,
        backendUser: backendUser,
        user_id: backendUser?.user_id,
        id: backendUser?.id,
        sub: backendUser?.sub
      });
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
      console.warn('⚠️ Validation failed:', {
        jobTitle: trimmedTitle,
        companyName: trimmedCompany,
        jobDescription: trimmedDescription,
        jobCategory: jobFormData.jobCategory,
        hasTitle: !!trimmedTitle,
        hasCompany: !!trimmedCompany,
        hasDescription: !!trimmedDescription,
        hasCategory: !!jobFormData.jobCategory,
      });
      setNotification({
        open: true,
        message: 'Please fill in all required fields (Job Title, Company Name, Job Description, and Job Category)',
        severity: 'error',
      });
      return;
    }

    setIsActivating(true);
    try {
      const dateStr = `${jobFormData.date.getFullYear()}-${String(jobFormData.date.getMonth() + 1).padStart(2, '0')}-${String(jobFormData.date.getDate()).padStart(2, '0')}`;

      // Ensure we have a valid AIC user ID
      if (!currentAicUserId || currentAicUserId.trim() === '') {
        console.error('❌ Invalid AIC user ID:', currentAicUserId);
        setNotification({
          open: true,
          message: 'Invalid user ID. Please refresh the page and try again.',
          severity: 'error',
        });
        setIsActivating(false);
        return;
      }

      console.log('🔄 Activating job:', {
        rejectedJobId: selectedJob._id,
        aicUserId: currentAicUserId,
        backendUserFields: {
          user_id: backendUser?.user_id,
          id: backendUser?.id,
          sub: backendUser?.sub
        },
        jobData: {
          jobTitle: trimmedTitle,
          companyName: trimmedCompany,
          jobDescription: trimmedDescription,
          jobCategory: jobFormData.jobCategory,
          date: dateStr,
        }
      });

      const response = await FirstStepApplicationInchargeService.activateRejectedJob(
        selectedJob._id,
        currentAicUserId.trim(), // Ensure no whitespace
        {
          jobTitle: trimmedTitle,
          companyName: trimmedCompany,
          jobDescription: trimmedDescription,
          jobCategory: jobFormData.jobCategory,
          date: dateStr,
        }
      );

      console.log('📥 Activation response:', response);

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
        console.warn('⚠️ Empty response received');
        setNotification({
          open: true,
          message: 'Received empty response from server',
          severity: 'warning',
        });
      }
    } catch (error: any) {
      console.error('❌ Error activating job:', error);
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
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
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
            Job Submissions
          </Typography>
          <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
            Review and activate rejected job submissions from your assigned candidates
          </Typography>
        </Box>

        <StyledCard sx={{ p: 3, mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', mb: 3 }}>
            <FormControl sx={{ minWidth: 600 }}>
              <InputLabel>Select Candidate</InputLabel>
              <Select
                value={selectedUserId}
                label="Select Candidate"
                onChange={(e) => setSelectedUserId(e.target.value)}
                disabled={isLoading || users.length === 0}
              >
                <MenuItem value="">All Candidates</MenuItem>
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
              onClick={fetchRejectedJobs}
              disabled={isLoading}
              sx={{ minWidth: 140 }}
            >
              Refresh
            </Button>
          </Box>

          {isLoading ? (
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
        </StyledCard>

        {/* Edit & Activate Modal */}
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
                console.log('🔘 Activate button clicked');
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

        {/* Notification Snackbar */}
        <Snackbar
          open={notification.open}
          autoHideDuration={6000}
          onClose={() => setNotification({ ...notification, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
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

