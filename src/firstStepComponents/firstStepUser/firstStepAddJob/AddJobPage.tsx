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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  LinearProgress,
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
  Upload,
  Loader
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSelector, useDispatch } from 'react-redux';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import HistoryTab from './HistoryTab';
import { 
  setURLSubmissionFormUrls,
  setURLSubmissionFormCategory,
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
      console.log('📅 Today is Sunday, setting default date to Monday:', tomorrow.toDateString());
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
  const category = urlSubmissionForm?.category || '';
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

  // Helper function to handle job upload results
  const handleJobUploadResult = (result: any) => {
    console.log('✅ Jobs uploaded successfully:', result);
    
    const newJobs = result.data?.newJobs || result.data?.newUrls || 0;
    const urlDuplicates = result.data?.urlDuplicates || result.data?.duplicateUrls || 0;
    const contentDuplicates = result.data?.contentDuplicates || 0;
    const totalDuplicates = urlDuplicates + contentDuplicates;
    
    const allDuplicates = newJobs === 0 && totalDuplicates > 0;
    
    dispatch(setURLSubmissionFormUploadProgress({
      progress: 100,
      currentStep: allDuplicates 
        ? `All ${uploadProgress.totalUrls} URLs were duplicates!`
        : `Upload completed! ${newJobs} new jobs created, ${totalDuplicates} duplicates found`,
      processedUrls: uploadProgress.totalUrls,
      status: allDuplicates ? 'error' : 'completed'
    }));

    setTimeout(() => {
      if (newJobs === 0 && totalDuplicates > 0) {
        setNotification({
          open: true,
          message: `All ${uploadProgress.totalUrls} URLs were duplicates and already exist in the database`,
          severity: 'error'
        });
      } else if (newJobs > 0) {
        let message = `Successfully processed ${uploadProgress.totalUrls} job URLs`;
        if (newJobs > 0) {
          message += `: ${newJobs} new jobs created`;
        }
        if (totalDuplicates > 0) {
          message += `, ${totalDuplicates} duplicates found`;
        }
        message += ' to the server';
        
        setNotification({
          open: true,
          message: message,
          severity: 'success'
        });
      }
      handleReset();
    }, 1500);
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!category || !date) {
      setNotification({
        open: true,
        message: 'Please select both category and date',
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

    // Initialize progress tracking
    dispatch(setURLSubmissionFormUploadProgress({
      isUploading: true,
      progress: 0,
      currentStep: 'Preparing upload...',
      totalUrls: validUrls.length,
      processedUrls: 0,
      currentUrl: '',
      status: 'uploading'
    }));

    // Prepare JSON payload
    const payload = {
      date: dateToBSTISOAtNoon(date), // Convert to BST ISO timestamp
      category: category,
      jobUrls: validUrls,
      createdBy: backendUser?.user_id || backendUser?.sub || 'unknown',
      job_creation_type: 'user' as const // Normal user creating jobs
    };

    try {
      dispatch(setURLSubmissionFormUploadProgress({
        progress: 5,
        currentStep: 'Sending URLs to server...',
        status: 'uploading'
      }));

      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      
      const response = await fetch(`${API_BASE_URL}/api/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Check if we got SSE response
      if (response.headers.get('content-type')?.includes('text/event-stream')) {
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        
        if (reader) {
          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              
              const chunk = decoder.decode(value);
              const lines = chunk.split('\n');
              
              for (const line of lines) {
                if (line.startsWith('data: ')) {
                  try {
                    const progressData = JSON.parse(line.slice(6));
                    
                    if (progressData.progress !== undefined) {
                      dispatch(setURLSubmissionFormUploadProgress({
                        progress: progressData.progress,
                        currentStep: progressData.currentStep,
                        status: progressData.status,
                        processedUrls: progressData.processedUrls || uploadProgress.processedUrls,
                        currentUrl: progressData.currentUrl || uploadProgress.currentUrl
                      }));
                    }
                    
                    if (progressData.success !== undefined) {
                      handleJobUploadResult(progressData);
                      return;
                    }
                  } catch (parseError) {
                    console.error('Error parsing SSE data:', parseError);
                  }
                }
              }
            }
          } finally {
            reader.releaseLock();
          }
        }
      } else {
        const result = await response.json();
        handleJobUploadResult(result);
      }

    } catch (error) {
      console.error('❌ Failed to upload jobs:', error);
      
      dispatch(setURLSubmissionFormUploadProgress({
        progress: 0,
        currentStep: 'Upload failed',
        status: 'error'
      }));

      setNotification({
        open: true,
        message: 'Failed to upload jobs. Please try again.',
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
          Enter job URLs with category and date. 
        </Typography>
      </Box>

      {/* Category Selection */}
      <FormControl fullWidth sx={{ mb: { xs: 2, md: 3 } }}>
        <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Category *</InputLabel>
        <Select
          value={category}
          onChange={(e) => dispatch(setURLSubmissionFormCategory(e.target.value))}
          label="Category *"
          sx={{
            borderRadius: 2,
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            fontSize: { xs: '0.875rem', sm: '1rem' }
          }}
        >
          <MenuItem value="Technology" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Technology</MenuItem>
          <MenuItem value="Finance" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Finance</MenuItem>
          <MenuItem value="Healthcare" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Healthcare</MenuItem>
          <MenuItem value="Education" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Education</MenuItem>
          <MenuItem value="Marketing" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Marketing</MenuItem>
          <MenuItem value="Sales" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Sales</MenuItem>
          <MenuItem value="Operations" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Operations</MenuItem>
          <MenuItem value="Design" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Design</MenuItem>
          <MenuItem value="Data Analytics" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Data Analytics</MenuItem>
          <MenuItem value="Engineering" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Engineering</MenuItem>
          <MenuItem value="data analyst" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Data Analytics</MenuItem>
          <MenuItem value="data engineer" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Data Engineer</MenuItem>
          <MenuItem value="ai/ml" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>AI/ML</MenuItem>
          <MenuItem value="full stack" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Full Stack</MenuItem>
          <MenuItem value="data scientist" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Data Scientist</MenuItem>
          <MenuItem value="software engineer" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Software Engineer</MenuItem>
          <MenuItem value="devops" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>DevOps</MenuItem>
          <MenuItem value="cybersecurity" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Cybersecurity</MenuItem>
        </Select>
      </FormControl>
      
      {/* Date Info Display */}
      <Alert severity="info" sx={{ mb: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
          <strong>Submission Date:</strong> {new Date(date).toLocaleDateString('en-US', { 
            weekday: 'short', 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
          })}
        </Typography>
      </Alert>

      <StyledTextField
        fullWidth
        multiline
        rows={6}
        value={urls}
        onChange={handleUrlChange}
        placeholder="Enter job URLs separated by commas or newlines...&#10;&#10;Example:&#10;https://company1.com/careers/software-engineer,&#10;https://company2.com/jobs/frontend-developer,&#10;https://company3.com/positions/data-analyst"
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

      {/* Progress Display */}
      {uploadProgress.isUploading && (
        <Box sx={{ mb: { xs: 2, md: 3 }, p: { xs: 2, sm: 3 }, backgroundColor: theme.palette.grey[50], borderRadius: 2 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: theme.palette.primary.main, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Upload Progress
          </Typography>
          
          {/* Progress Bar */}
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                {uploadProgress.currentStep}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {Math.round(uploadProgress.progress)}%
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={uploadProgress.progress}
              sx={{
                height: 8,
                borderRadius: 4,
                backgroundColor: theme.palette.grey[200],
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                  backgroundColor: uploadProgress.status === 'error' 
                    ? theme.palette.error.main 
                    : theme.palette.primary.main
                }
              }}
            />
          </Box>

          {/* Status Details */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                URLs to process:
              </Typography>
              <Typography variant="body2" fontWeight={600}>
                {uploadProgress.totalUrls}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Status:
              </Typography>
              <Typography 
                variant="body2" 
                fontWeight={600}
                sx={{ 
                  color: uploadProgress.status === 'error' 
                    ? theme.palette.error.main 
                    : uploadProgress.status === 'completed'
                    ? theme.palette.success.main
                    : theme.palette.primary.main
                }}
              >
                {uploadProgress.status.charAt(0).toUpperCase() + uploadProgress.status.slice(1)}
              </Typography>
            </Box>

            {uploadProgress.currentUrl && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                  Current URL:
                </Typography>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    maxWidth: '60%', 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {uploadProgress.currentUrl}
                </Typography>
              </Box>
            )}
          </Box>

          {/* Status Icon */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: { xs: 1.5, sm: 2 } }}>
            {uploadProgress.status === 'completed' && (
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: { xs: 0.5, sm: 1 },
                color: theme.palette.success.main,
                fontWeight: 600
              }}>
                <CheckCircle size={20} />
                <Typography 
                  variant="body2"
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  Upload completed successfully!
                </Typography>
              </Box>
            )}
            {uploadProgress.status === 'error' && (
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: { xs: 0.5, sm: 1 },
                color: theme.palette.error.main,
                fontWeight: 600
              }}>
                <AlertCircle size={20} />
                <Typography 
                  variant="body2"
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  All URLs were duplicates or upload failed
                </Typography>
              </Box>
            )}
            {uploadProgress.status === 'uploading' && (
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: { xs: 0.5, sm: 1 },
                color: theme.palette.primary.main,
                fontWeight: 600
              }}>
                <Upload size={20} />
                <Typography 
                  variant="body2"
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  Uploading to server...
                </Typography>
              </Box>
            )}
            {uploadProgress.status === 'processing' && (
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: { xs: 0.5, sm: 1 },
                color: theme.palette.primary.main,
                fontWeight: 600
              }}>
                <Loader size={20} />
                <Typography 
                  variant="body2"
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  Processing and scraping URLs...
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      )}

      {/* Submit Button */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: { xs: 1.5, sm: 2 } }}>
        <StyledButton
          variant="contained"
          onClick={handleSubmit}
          disabled={uploadProgress.isUploading || validUrls.length === 0 || !category || !date}
          startIcon={uploadProgress.isUploading ? <CircularProgress size={18} color="inherit" /> : <Upload size={18} />}
          sx={{ 
            width: { xs: '100%', sm: 'auto' },
            minWidth: { xs: '100%', sm: 200 },
            fontSize: { xs: '0.875rem', sm: '1rem' },
            py: { xs: 1.5, sm: 1.5 },
            px: { xs: 2, sm: 3 }
          }}
        >
          {uploadProgress.isUploading ? 'Uploading...' : `Upload ${validUrls.length} URL(s)`}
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