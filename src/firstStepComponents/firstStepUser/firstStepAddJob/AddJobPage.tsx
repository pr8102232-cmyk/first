import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Alert,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Tabs,
  Tab
} from '@mui/material';
import { styled } from '@mui/material/styles';
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  ExternalLink,
  Upload
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSelector, useDispatch } from 'react-redux';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import HistoryTab from './HistoryTab';
import {
  setURLSubmissionFormUrls,
  setURLSubmissionFormParsedUrls,
  setURLSubmissionFormValidUrls,
  setURLSubmissionFormInvalidUrls,
  setURLSubmissionFormUploadProgress,
  resetURLSubmissionForm
} from '../../../firstStepStore/firstStepReducer';
import { dateToBSTISOAtNoon } from '../../../utils/dateUtils';

// Styled Components
const StyledCard = styled(Card)(() => ({
  borderRadius: 16,
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  backdropFilter: 'blur(10px)',
  transition: 'all 0.3s ease',

  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
  },
}));

const StyledTextField = styled(TextField)(() => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    '&:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
    },
    '&.Mui-focused': {
      backgroundColor: 'rgba(255, 255, 255, 1)',
    },
  },
}));

const StyledButton = styled(Button)(({ theme }) => ({
  borderRadius: 8,
  textTransform: 'none',
  fontWeight: 600,
  padding: '12px 32px',
  fontSize: '1rem',
  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
  color: 'white',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
  },
  '&:disabled': {
    background: '#e0e0e0',
    color: '#9e9e9e',
    boxShadow: 'none',
  },
}));

// URL Submission Form Component
interface URLSubmissionFormProps {
  onClose?: () => void;
  isModal?: boolean;
}

const URLSubmissionForm: React.FC<URLSubmissionFormProps> = ({ onClose, isModal = false }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const urlSubmissionForm = useSelector((state: any) => state.userInformation?.urlSubmissionForm);

  // Helper function to get default date (skip Sunday) in local timezone
  const getDefaultDate = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();

    let targetDate = today;

    // If today is Sunday (0), set to next day (Monday)
    if (dayOfWeek === 0) {
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);

      targetDate = tomorrow;
    }

    // Format date in local timezone (YYYY-MM-DD)
    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, '0');
    const day = String(targetDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Form state - now using Redux
  const urls = urlSubmissionForm?.urls || '';
  const date = getDefaultDate(); // Automatically set to current date
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });

  // URL validation state - now using Redux
  const parsedUrls = urlSubmissionForm?.parsedUrls || [];
  const validUrls = urlSubmissionForm?.validUrls || [];
  const invalidUrls = urlSubmissionForm?.invalidUrls || [];

  // Progress tracking state - now using Redux
  const uploadProgress = urlSubmissionForm?.uploadProgress || {
    isUploading: false,
    progress: 0,
    currentStep: '',
    totalUrls: 0,
    processedUrls: 0,
    currentUrl: '',
    status: 'idle' as 'idle' | 'uploading' | 'processing' | 'completed' | 'error'
  };

  // Parse and validate URLs
  const parseAndValidateUrls = (urlText: string) => {
    const urlList = urlText
      .split(/[,\n]/)
      .map(url => url.trim())
      .filter(url => url.length > 0);

    dispatch(setURLSubmissionFormParsedUrls(urlList));

    const valid: string[] = [];
    const invalid: string[] = [];

    urlList.forEach(url => {
      try {
        new URL(url);
        if (url.startsWith('http://') || url.startsWith('https://')) {
          valid.push(url);
        } else {
          invalid.push(url);
        }
      } catch {
        invalid.push(url);
      }
    });

    dispatch(setURLSubmissionFormValidUrls(valid));
    dispatch(setURLSubmissionFormInvalidUrls(invalid));
  };

  // Handle URL input change
  const handleUrlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    dispatch(setURLSubmissionFormUrls(value));
    parseAndValidateUrls(value);
  };


  // Handle form submission - simplified for user submissions
  const handleSubmit = async () => {
    if (!date) {
      setNotification({
        open: true,
        message: 'Please select date',
        severity: 'error'
      });
      return;
    }

    if (validUrls.length === 0) {
      setNotification({
        open: true,
        message: 'Please enter at least one valid URL',
        severity: 'error'
      });
      return;
    }

    if (invalidUrls.length > 0) {
      setNotification({
        open: true,
        message: `Please fix ${invalidUrls.length} invalid URL(s) before submitting`,
        severity: 'error'
      });
      return;
    }

    // Set uploading state
    dispatch(setURLSubmissionFormUploadProgress({
      isUploading: true,
      progress: 0,
      currentStep: 'Submitting URLs...',
      totalUrls: validUrls.length,
      processedUrls: 0,
      currentUrl: '',
      status: 'uploading'
    }));

    // Prepare JSON payload
    const payload = {
      date: dateToBSTISOAtNoon(date),
      category: '', // Category removed from user input
      jobUrls: validUrls,
      createdBy: backendUser?.user_id || backendUser?.sub || 'unknown',
      job_creation_type: 'user' as const
    };

    try {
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

      const result = await response.json();

      if (result.success) {
        const newJobs = result.data?.newJobs || 0;
        const urlDuplicates = result.data?.urlDuplicates || 0;

        if (newJobs === 0 && urlDuplicates > 0) {
          setNotification({
            open: true,
            message: `All ${validUrls.length} URLs were duplicates and already exist`,
            severity: 'error'
          });
        } else {
          setNotification({
            open: true,
            message: `Successfully submitted ${newJobs} new URL(s)${urlDuplicates > 0 ? `, ${urlDuplicates} duplicate(s) found` : ''}`,
            severity: 'success'
          });
        }
      } else {
        throw new Error(result.error || 'Failed to submit URLs');
      }

      // Reset form after success
      handleReset();

    } catch (error: any) {
      dispatch(setURLSubmissionFormUploadProgress({
        isUploading: false,
        progress: 0,
        currentStep: 'Upload failed',
        status: 'error'
      }));

      setNotification({
        open: true,
        message: error.message || 'Failed to submit URLs. Please try again.',
        severity: 'error'
      });
    }
  };

  // Handle reset
  const handleReset = () => {
    dispatch(resetURLSubmissionForm());

    if (isModal && onClose) {
      setTimeout(() => {
        onClose();
      }, 2000);
    }
  };

  // Handle notification close
  const handleNotificationClose = () => {
    setNotification({ ...notification, open: false });
  };

  const formContent = (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Box sx={{ mb: { xs: 2, md: 3 }, textAlign: 'center' }}>
        <Typography
          variant="h5"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: 1,
            fontSize: { xs: '1.25rem', sm: '1.5rem' }
          }}
        >
          Upload Job URLs
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ maxWidth: { xs: '100%', sm: 500 }, mx: 'auto', fontSize: { xs: '0.875rem', sm: '1rem' } }}
        >
          Enter job URLs and submit. Duplicate URLs will be automatically detected.
        </Typography>
      </Box>

      <StyledTextField
        fullWidth
        multiline
        rows={6}
        value={urls}
        onChange={handleUrlChange}
        placeholder="Enter job URLs separated by commas or newlines...&#10;&#10;Example:&#10;https://company1.com/careers/software-engineer,&#10;https://company2.com/jobs/frontend-developer"
        variant="outlined"
        sx={{ mb: { xs: 2, md: 3 } }}
        helperText={`${parsedUrls.length} URL(s) entered • ${validUrls.length} valid • ${invalidUrls.length} invalid`}
        disabled={uploadProgress.isUploading}
        InputProps={{
          sx: {
            fontSize: { xs: '0.875rem', sm: '1rem' }
          }
        }}
      />

      {/* URL Preview */}
      {parsedUrls.length > 0 && (
        <Box sx={{ mb: { xs: 2, md: 3 } }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            URL Preview
          </Typography>

          {/* Valid URLs */}
          {validUrls.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: 'success.main', fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                <CheckCircle size={14} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                Valid URLs ({validUrls.length})
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 0.5, sm: 1 } }}>
                {validUrls.map((url: string, index: number) => (
                  <Chip
                    key={index}
                    label={url}
                    size="small"
                    color="success"
                    variant="outlined"
                    icon={<ExternalLink size={12} />}
                    sx={{
                      maxWidth: { xs: '100%', sm: 300 },
                      fontSize: { xs: '0.7rem', sm: '0.75rem' },
                      '& .MuiChip-label': {
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* Invalid URLs */}
          {invalidUrls.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: 'error.main', fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                <XCircle size={14} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                Invalid URLs ({invalidUrls.length})
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 0.5, sm: 1 } }}>
                {invalidUrls.map((url: string, index: number) => (
                  <Chip
                    key={index}
                    label={url}
                    size="small"
                    color="error"
                    variant="outlined"
                    icon={<AlertCircle size={12} />}
                    sx={{
                      maxWidth: { xs: '100%', sm: 300 },
                      fontSize: { xs: '0.7rem', sm: '0.75rem' },
                      '& .MuiChip-label': {
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Box>
      )}

      {/* Submit Button */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: { xs: 1.5, sm: 2 } }}>
        <StyledButton
          variant="contained"
          onClick={handleSubmit}
          disabled={uploadProgress.isUploading || validUrls.length === 0 || !date || invalidUrls.length > 0}
          startIcon={uploadProgress.isUploading ? <CircularProgress size={18} color="inherit" /> : <Upload size={18} />}
          sx={{
            width: { xs: '100%', sm: 'auto' },
            minWidth: { xs: '100%', sm: 200 },
            fontSize: { xs: '0.875rem', sm: '1rem' },
            py: { xs: 1.5, sm: 1.5 },
            px: { xs: 2, sm: 3 }
          }}
        >
          {uploadProgress.isUploading ? 'Submitting...' : `Submit ${validUrls.length} URL(s)`}
        </StyledButton>
      </Box>
    </Box>
  );

  if (isModal) {
    return (
      <Dialog
        open={true}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            m: { xs: 1, sm: 2 },
            maxHeight: { xs: '95vh', sm: '90vh' }
          }
        }}
      >
        <DialogTitle sx={{ textAlign: 'center', pb: 1, px: { xs: 2, sm: 3 } }}>
          <Typography variant="h5" sx={{ fontWeight: 700, fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
            Submit Job URLs
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 0, overflowY: 'auto' }}>
          {formContent}
        </DialogContent>
        <DialogActions sx={{
          p: { xs: 2, sm: 3 },
          pt: 0,
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button
            onClick={onClose}
            variant="outlined"
            sx={{
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 }
            }}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    );
  }

  return (
    <StyledCard>
      <CardContent sx={{ p: 0 }}>
        {formContent}
      </CardContent>

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={handleNotificationClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{
          '& .MuiSnackbarContent-root': {
            fontSize: { xs: '0.875rem', sm: '1rem' }
          },
          [theme.breakpoints.down('sm')]: {
            left: '50%',
            right: 'auto',
            transform: 'translateX(-50%)'
          }
        }}
      >
        <Alert
          onClose={handleNotificationClose}
          severity={notification.severity}
          sx={{
            width: '100%',
            fontSize: { xs: '0.875rem', sm: '1rem' }
          }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </StyledCard>
  );
};

// Main AddJobPage Component
const AddJobPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        {/* Page Header */}
        <Box sx={{ mb: { xs: 3, md: 4 } }}>
          <Typography variant="h4" sx={{
            fontWeight: 700,
            color: theme => theme.palette.primary.main,
            mb: 1,
            fontFamily: "Rotunda Regular, sans-serif",
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' }
          }}>
            Add Jobs
          </Typography>
          <Typography variant="h6" sx={{
            color: 'text.secondary',
            fontWeight: 500,
            fontSize: { xs: '0.875rem', sm: '1rem', md: '1.1rem' }
          }}>
            Submit job URLs and view your submission history.
          </Typography>
        </Box>

        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: { xs: 2, md: 3 }, overflowX: 'auto' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: { xs: '0.875rem', sm: '1rem' },
                minWidth: { xs: 100, sm: 120 },
                px: { xs: 1.5, sm: 2 }
              }
            }}
          >
            <Tab label="Add Job URLs" />
            <Tab label="History" />
          </Tabs>
        </Box>

        {/* Tab Content */}
        {activeTab === 0 && (
          <Box sx={{ mb: 4 }}>
            <URLSubmissionForm />
          </Box>
        )}

        {activeTab === 1 && (
          <HistoryTab />
        )}
      </Box>
    </LocalizationProvider>
  );
};

export default AddJobPage;