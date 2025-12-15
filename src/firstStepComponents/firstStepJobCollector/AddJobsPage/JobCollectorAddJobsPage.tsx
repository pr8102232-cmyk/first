import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Snackbar,
  Alert,
  LinearProgress,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { 
  Upload,
  Plus,
  CheckCircle,
  AlertCircle,
  Loader,
  ArrowLeft
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AppDispatch } from '../../../firstStepStore/firstStepStore';
import { createManualJob } from '../../../firstStepStore/firstStepReducer';
import { dateToBSTISOAtNoon } from '../../../utils/dateUtils';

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

const AddJobsPage: React.FC = () => {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const userName = backendUser?.name || backendUser?.given_name || 'Job Collector';
  
  // Helper function to get next available date (skip Sunday)
  const getNextAvailableDate = (): Date => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    
    // If today is Sunday (0), return Monday
    if (dayOfWeek === 0) {
      return new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000); // Monday
    }
    
    return today;
  };

  // Helper function to format date in local timezone (fixes timezone issues)
  const formatDateLocal = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  // Upload Jobs form state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    date: getNextAvailableDate(),
    category: '',
    urls: ''
  });
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });

  // Progress tracking state
  const [uploadProgress, setUploadProgress] = useState({
    isUploading: false,
    progress: 0,
    currentStep: '',
    totalUrls: 0,
    processedUrls: 0,
    currentUrl: '',
    status: 'idle' as 'idle' | 'uploading' | 'processing' | 'completed' | 'error'
  });

  // Manual Add Jobs state
  const [manualForm, setManualForm] = useState({
    date: getNextAvailableDate(),
    category: '',
    companyName: '',
    jobTitle: '',
    jobUrl: '',
    jobDescription: '',
    jobExperience: ''
  });

  // Debug logging for add jobs page

  // Helper function to handle job upload results
  const handleJobUploadResult = (result: any) => {

    // Update progress - completed with detailed information
    // Handle both response structures: newJobs/urlDuplicates and newUrls/duplicateUrls
    const newJobs = result.data?.newJobs || result.data?.newUrls || 0;
    const urlDuplicates = result.data?.urlDuplicates || result.data?.duplicateUrls || 0;
    const contentDuplicates = result.data?.contentDuplicates || 0;
    const totalDuplicates = urlDuplicates + contentDuplicates;
    
    // Determine if all URLs were duplicates
    const allDuplicates = newJobs === 0 && totalDuplicates > 0;
    
    setUploadProgress(prev => ({
      ...prev,
      progress: 100,
      currentStep: allDuplicates 
        ? `All ${uploadProgress.totalUrls} URLs were duplicates!`
        : `Upload completed! ${newJobs} new jobs created, ${totalDuplicates} duplicates found`,
      processedUrls: uploadProgress.totalUrls,
      status: allDuplicates ? 'error' : 'completed'
    }));

    // Show success notification after a brief delay
    setTimeout(() => {
      // Check if all URLs were duplicates
      if (newJobs === 0 && totalDuplicates > 0) {
        // All URLs were duplicates - show error message
        setNotification({
          open: true,
          message: `All ${uploadProgress.totalUrls} URLs were duplicates and already exist in the database`,
          severity: 'error'
        });
      } else if (newJobs > 0) {
        // Some or all URLs created new jobs - show success message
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
      } else {
        // Fallback case - this should not happen with proper backend responses
        setNotification({
          open: true,
          message: `Processed ${uploadProgress.totalUrls} job URLs to the server`,
          severity: 'info'
        });
      }
      handleCloseUploadModal();
    }, 1500);
  };

  // Form handlers for Upload Jobs
  const handleOpenUploadModal = () => {
    setIsUploadModalOpen(true);
    setUploadForm({
      date: getNextAvailableDate(),
      category: '',
      urls: ''
    });
  };

  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
    setUploadForm({
      date: getNextAvailableDate(),
      category: '',
      urls: ''
    });
    // Reset progress state
    setUploadProgress({
      isUploading: false,
      progress: 0,
      currentStep: '',
      totalUrls: 0,
      processedUrls: 0,
      currentUrl: '',
      status: 'idle'
    });
  };

  const handleFormChange = (field: string, value: any) => {
    setUploadForm(prev => ({ ...prev, [field]: value }));
  };

  const validateUrl = (url: string): boolean => {
    try {
      new URL(url.trim());
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmitUpload = async () => {
    if (!uploadForm.category || !uploadForm.urls.trim()) {
      setNotification({
        open: true,
        message: 'Please fill in all required fields',
        severity: 'error'
      });
      return;
    }

    // Split URLs by comma or newline and clean them
    const urlList = uploadForm.urls
      .split(/[,\n]/)
      .map(url => url.trim())
      .filter(url => url.length > 0);

    if (urlList.length === 0) {
      setNotification({
        open: true,
        message: 'Please provide at least one URL',
        severity: 'error'
      });
      return;
    }

    const validUrls: string[] = [];
    const failedUrls: string[] = [];

    urlList.forEach(url => {
      if (validateUrl(url)) {
        validUrls.push(url);
      } else {
        failedUrls.push(url);
      }
    });

    if (failedUrls.length > 0) {
      const failedUrlsList = failedUrls.join(', ');
      setNotification({
        open: true,
        message: `Invalid URLs found: ${failedUrlsList}`,
        severity: 'error'
      });
      return;
    }

    // Initialize progress tracking
    setUploadProgress({
      isUploading: true,
      progress: 0,
      currentStep: 'Preparing upload...',
      totalUrls: validUrls.length,
      processedUrls: 0,
      currentUrl: '',
      status: 'uploading'
    });

    // Prepare JSON payload
    const payload = {
      date: dateToBSTISOAtNoon(uploadForm.date), // Convert to BST ISO timestamp
      category: uploadForm.category,
      jobUrls: validUrls,
      createdBy: backendUser?.user_id || backendUser?.sub || 'unknown',
      job_creation_type: 'job_collector' as const // Job collector creating jobs
    };

    let progressInterval: NodeJS.Timeout | undefined;

    try {
      // Update progress - starting upload
      setUploadProgress(prev => ({
        ...prev,
        progress: 5,
        currentStep: 'Sending URLs to server...',
        status: 'uploading'
      }));

      // Send to API with Server-Sent Events for real-time progress
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      
      // Use fetch with Accept: text/event-stream header to get SSE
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
        // Handle SSE stream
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
                      setUploadProgress(prev => ({
                        ...prev,
                        progress: progressData.progress,
                        currentStep: progressData.currentStep,
                        status: progressData.status,
                        processedUrls: progressData.processedUrls || prev.processedUrls,
                        currentUrl: progressData.currentUrl || prev.currentUrl
                      }));
                    }
                    
                    // If this is the final completion message
                    if (progressData.success !== undefined) {
                      handleJobUploadResult(progressData);
                      return;
                    }
                  } catch (parseError) {
                  }
                }
              }
            }
          } finally {
            reader.releaseLock();
          }
        }
      } else {
        // Fallback to regular JSON response
        const result = await response.json();
        handleJobUploadResult(result);
      }
      
      // Clear the progress simulation
      if (progressInterval) {
        clearInterval(progressInterval);
      }

      // Show success notification after a brief delay
      setTimeout(() => {
        // Check if all URLs were duplicates
        if (false) {
          // All URLs were duplicates - show error message
          setNotification({
            open: true,
            message: ` ${validUrls.length} URLs were duplicates and already exist in the database`,
            severity: 'error'
          });
        } else if (false) {
          // Some or all URLs created new jobs - show success message
          let message = `Successfully processed ${validUrls.length} job URLs`;
          if (false) {
            message += `: 0 new jobs created`;
          }
          if (false) {
            message += `, 0 duplicates found`;
          }
          message += ' to the server';
          
          setNotification({
            open: true,
            message: message,
            severity: 'success'
          });
        } else {
          // Fallback case - this should not happen with proper backend responses
          setNotification({
            open: true,
            message: `Processed ${validUrls.length} job URLs to the server`,
            severity: 'info'
          });
        }
        handleCloseUploadModal();
      }, 1500);

    } catch (error) {
      
      // Clear any running progress intervals
      if (progressInterval) {
        clearInterval(progressInterval);
      }
      
      // Update progress - error
      setUploadProgress(prev => ({
        ...prev,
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

  const handleCloseNotification = () => {
    setNotification(prev => ({ ...prev, open: false }));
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

  // Reusable Smart DatePicker component
  const SmartDatePicker = ({ value, onChange, label = "Date *" }: { 
    value: Date | null; 
    onChange: (date: any) => void; 
    label?: string; 
  }) => {
    const constraints = getDateConstraints();
    
    return (
      <DatePicker
        label={label}
        value={value}
        onChange={onChange}
        minDate={constraints.minDate}
        maxDate={constraints.maxDate}
        shouldDisableDate={(date) => {
          // Block Sundays (day 0)
          const dayOfWeek = date instanceof Date ? date.getDay() : date.day();
          return dayOfWeek === 0;
        }}
        slotProps={{
          textField: {
            fullWidth: true,
            variant: 'outlined',
            helperText: "Select a date",
            sx: {
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: theme.palette.primary.main,
                },
              }
            }
          }
        }}
      />
    );
  };

  // Manual Add Jobs handlers
  const handleManualFormChange = (field: string, value: any) => {
    setManualForm(prev => ({ ...prev, [field]: value }));
  };

  const handleAddJobRow = async () => {
    if (!manualForm.companyName || !manualForm.jobTitle || !manualForm.jobUrl) {
      setNotification({
        open: true,
        message: 'Please fill in Company Name, Job Title, and Job URL',
        severity: 'error'
      });
      return;
    }

    if (!manualForm.category) {
      setNotification({
        open: true,
        message: 'Please select a category',
        severity: 'error'
      });
      return;
    }

    try {
      // Prepare job data for API
      const jobData = {
        date: dateToBSTISOAtNoon(manualForm.date), // Convert to BST ISO timestamp
        category: manualForm.category,
        companyName: manualForm.companyName,
        jobTitle: manualForm.jobTitle,
        jobUrl: manualForm.jobUrl,
        jobDescription: manualForm.jobDescription || '',
        createdBy: backendUser?.user_id || backendUser?.sub || 'unknown',
        job_creation_type: 'job_collector' as const, // Job collector creating manual jobs
        jobExperience: manualForm.jobExperience ? Number(manualForm.jobExperience) : undefined
      };

      // Use Redux action to create job
      await dispatch(createManualJob(jobData)).unwrap();

      // Reset form except date and category
      setManualForm(prev => ({
        ...prev,
        companyName: '',
        jobTitle: '',
        jobUrl: '',
        jobDescription: '',
        jobExperience: ''
      }));

      setNotification({
        open: true,
        message: 'Job added successfully and saved to database! You can view it in the Job Collector Dashboard.',
        severity: 'success'
      });
    } catch (error: any) {
      
      let errorMessage = 'Failed to create job. Please try again.';
      
      if (error.message.includes('already exists')) {
        errorMessage = 'A job with this URL already exists in the database.';
      } else if (error.message.includes('Invalid')) {
        errorMessage = error.message;
      }

      setNotification({
        open: true,
        message: errorMessage,
        severity: 'error'
      });
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        {/* Back to Dashboard Button */}
        <Box sx={{ mb: { xs: 2, sm: 3 } }}>
          <Button
            startIcon={<ArrowLeft size={20} />}
            onClick={() => navigate('/job-collector/dashboard')}
            sx={{
              textTransform: 'none',
              color: theme.palette.primary.main,
              fontWeight: 500,
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.04)',
              },
            }}
          >
            Back to Dashboard
          </Button>
        </Box>

        {/* Header */}
        <Box sx={{ mb: { xs: 3, sm: 4 } }}>
          <Typography variant="h4" sx={{
            fontWeight: 700,
            color: theme.palette.primary.main,
            mb: 1,
            fontFamily: "Rotunda Regular, sans-serif",
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' }
          }}>
            Add Jobs
          </Typography>
          <Typography variant="h6" sx={{
            color: 'text.secondary',
            fontWeight: 500,
            fontSize: { xs: '0.95rem', sm: '1.1rem' }
          }}>
            Add new job postings and opportunities to your collection, {userName}.
          </Typography>
        </Box>

        {/* Main Add Jobs Section */}

        <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, sm: 4 }, background: 'white' }}>
          {/* Upload Jobs Subsection */}
          <Box sx={{ mb: { xs: 4, sm: 6 } }}>
            <Typography
              variant="h5"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.secondary.main,
                fontWeight: 700,
                mb: 2,
                fontSize: { xs: '1.25rem', sm: '1.5rem' }
              }}
            >
              Upload Jobs
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: 'text.secondary',
                mb: { xs: 2, sm: 3 },
                fontSize: { xs: '0.875rem', sm: '1rem' }
              }}
            >
              Bulk upload job URLs with category and date information. URLs will be sent to the server for processing.
            </Typography>

            <Button
              variant="outlined"
              size="large"
              startIcon={<Upload size={20} />}
              onClick={handleOpenUploadModal}
              sx={{
                borderColor: theme.palette.secondary.main,
                color: theme.palette.secondary.main,
                px: { xs: 3, sm: 4 },
                py: { xs: 1.25, sm: 1.5 },
                fontSize: { xs: '0.95rem', sm: '1.1rem' },
                fontWeight: 600,
                width: { xs: '100%', sm: 'auto' },
                '&:hover': {
                  borderColor: theme.palette.secondary.dark,
                  background: `${theme.palette.secondary.main}10`,
                  transform: 'translateY(-2px)'
                }
              }}
            >
              Upload Jobs
            </Button>
          </Box>
          </StyledCard>

          {/* Manual Add Jobs Subsection */}

          <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, sm: 4 }, background: 'white' }}>
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.primary.main,
                fontWeight: 700,
                mb: 2,
                fontSize: { xs: '1.25rem', sm: '1.5rem' }
              }}
            >
              Manual Add Jobs
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: 'text.secondary',
                mb: { xs: 2, sm: 3 },
                fontSize: { xs: '0.875rem', sm: '1rem' }
              }}
            >
              Add individual job postings with detailed information.
            </Typography>

             {/* Form Fields */}
             <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 }, mb: { xs: 3, sm: 4 } }}>
               <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 2 }, flexWrap: 'wrap' }}>
                 <Box sx={{ minWidth: { xs: '100%', sm: 200 }, flex: 1 }}>
                   <SmartDatePicker
                     value={manualForm.date}
                     onChange={(date) => handleManualFormChange('date', date)}
                   />
                 </Box>

                 <FormControl sx={{ minWidth: { xs: '100%', sm: 200 }, flex: 1 }}>
                   <InputLabel>Category *</InputLabel>
                   <Select
                     value={manualForm.category}
                     onChange={(e) => handleManualFormChange('category', e.target.value)}
                     label="Category *"
                     sx={{
                       borderRadius: 2,
                       '&:hover .MuiOutlinedInput-notchedOutline': {
                         borderColor: theme.palette.primary.main,
                       },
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
                     <MenuItem value="Data Analyst">Data Analyst</MenuItem>
                     <MenuItem value="Data Engineer">Data Engineer</MenuItem>
                     <MenuItem value="Data Scientist">Data Scientist</MenuItem>
                     <MenuItem value="AI/ML">AI/ML</MenuItem>
                     <MenuItem value="Software Engineer">Software Engineer</MenuItem>
                     <MenuItem value="Full Stack">Full Stack</MenuItem>
                     <MenuItem value="DevOps">DevOps</MenuItem>
                     <MenuItem value="Cybersecurity">Cybersecurity</MenuItem>
                   </Select>
                 </FormControl>
               </Box>

               <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 2 }, flexWrap: 'wrap' }}>
                 <TextField
                   label="Company Name *"
                   value={manualForm.companyName}
                   onChange={(e) => handleManualFormChange('companyName', e.target.value)}
                   fullWidth
                   variant="outlined"
                   sx={{ 
                     minWidth: { xs: '100%', sm: 200 },
                     flex: 1,
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       '&:hover .MuiOutlinedInput-notchedOutline': {
                         borderColor: theme.palette.primary.main,
                       },
                     }
                   }}
                 />
                 <TextField
                   label="Job Title *"
                   value={manualForm.jobTitle}
                   onChange={(e) => handleManualFormChange('jobTitle', e.target.value)}
                   fullWidth
                   variant="outlined"
                   sx={{ 
                     minWidth: { xs: '100%', sm: 200 },
                     flex: 1,
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       '&:hover .MuiOutlinedInput-notchedOutline': {
                         borderColor: theme.palette.primary.main,
                       },
                     }
                   }}
                 />
               </Box>

               <TextField
                 label="Job URL *"
                 value={manualForm.jobUrl}
                 onChange={(e) => handleManualFormChange('jobUrl', e.target.value)}
                 fullWidth
                 variant="outlined"
                 placeholder="https://company.com/careers/job-title"
                 sx={{
                   '& .MuiOutlinedInput-root': {
                     borderRadius: 2,
                     '&:hover .MuiOutlinedInput-notchedOutline': {
                       borderColor: theme.palette.primary.main,
                     },
                   }
                 }}
               />

               <TextField
                 label="Job Description"
                 value={manualForm.jobDescription}
                 onChange={(e) => handleManualFormChange('jobDescription', e.target.value)}
                 multiline
                 rows={3}
                 fullWidth
                 variant="outlined"
                 placeholder="Enter job description, requirements, and other details..."
                 sx={{
                   '& .MuiOutlinedInput-root': {
                     borderRadius: 2,
                     '&:hover .MuiOutlinedInput-notchedOutline': {
                       borderColor: theme.palette.primary.main,
                     },
                   }
                 }}
               />

               <TextField
                 label="Years of Experience"
                 type="number"
                 value={manualForm.jobExperience}
                 onChange={(e) => handleManualFormChange('jobExperience', e.target.value)}
                 fullWidth
                 variant="outlined"
                 placeholder="e.g., 2, 3, 5"
                 inputProps={{ min: 0, max: 15, step: 1 }}
                 helperText="Enter the number of years of experience required (0-15)"
                 sx={{
                   '& .MuiOutlinedInput-root': {
                     borderRadius: 2,
                     '&:hover .MuiOutlinedInput-notchedOutline': {
                       borderColor: theme.palette.primary.main,
                     },
                   }
                 }}
               />
            </Box>
        
            {/* Add Row Button */}
            <Box sx={{ display: 'flex', justifyContent: { xs: 'center', sm: 'flex-end' }, mb: { xs: 2, sm: 3 } }}>
              <Button
                variant="contained"
                startIcon={<Plus size={16} />}
                onClick={handleAddJobRow}
                sx={{
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                  px: { xs: 3, sm: 3 },
                  py: { xs: 1.25, sm: 1.5 },
                  fontSize: { xs: '0.9rem', sm: '1rem' },
                  fontWeight: 600,
                  width: { xs: '100%', sm: 'auto' },
                  '&:hover': {
                    background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                Add Job
              </Button>
            </Box>
            </Box>
        </StyledCard>

        {/* Upload Jobs Modal */}
        <Dialog
          open={isUploadModalOpen}
          onClose={handleCloseUploadModal}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              m: { xs: 2, sm: 4 },
              maxHeight: { xs: '90vh', sm: 'auto' }
            }
          }}
        >
          <DialogTitle sx={{
            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
            color: 'white',
            fontWeight: 700,
            pb: { xs: 2, sm: 2 },
            fontSize: { xs: '1.1rem', sm: '1.25rem' },
            px: { xs: 2, sm: 3 },
            pt: { xs: 2, sm: 3 }
          }}>
            Upload Jobs
          </DialogTitle>
           <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
             <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 }, mt: { xs: 1, sm: 2 } }}>
               <Box>
                 <SmartDatePicker
                   value={uploadForm.date}
                   onChange={(date) => handleFormChange('date', date)}
                 />
               </Box>

               <FormControl fullWidth>
                 <InputLabel>Category *</InputLabel>
                 <Select
                   value={uploadForm.category}
                   onChange={(e) => handleFormChange('category', e.target.value)}
                   label="Category *"
                   sx={{
                     borderRadius: 2,
                     '&:hover .MuiOutlinedInput-notchedOutline': {
                       borderColor: theme.palette.primary.main,
                     },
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
                   <MenuItem value="Data Analyst">Data Analyst</MenuItem>
                   <MenuItem value="Data Engineer">Data Engineer</MenuItem>
                   <MenuItem value="Data Scientist">Data Scientist</MenuItem>
                   <MenuItem value="AI/ML">AI/ML</MenuItem>
                   <MenuItem value="Software Engineer">Software Engineer</MenuItem>
                   <MenuItem value="Full Stack">Full Stack</MenuItem>
                   <MenuItem value="DevOps">DevOps</MenuItem>
                   <MenuItem value="Cybersecurity">Cybersecurity</MenuItem>
                 </Select>
               </FormControl>

               <TextField
                 label="Job URLs *"
                 multiline
                 rows={6}
                 value={uploadForm.urls}
                 onChange={(e) => handleFormChange('urls', e.target.value)}
                 placeholder="Enter job URLs separated by commas or newlines&#10;Example:&#10;https://company1.com/jobs/software-engineer,&#10;https://company2.com/careers/data-analyst&#10;https://company3.com/positions/product-manager"
                 fullWidth
                 variant="outlined"
                 helperText="Enter job URLs separated by commas or newlines. Each URL will be validated and sent to the server."
                 sx={{
                   '& .MuiOutlinedInput-root': {
                     borderRadius: 2,
                     fontSize: { xs: '0.875rem', sm: '1rem' },
                     '&:hover .MuiOutlinedInput-notchedOutline': {
                       borderColor: theme.palette.primary.main,
                     },
                   },
                   '& .MuiInputLabel-root': {
                     fontSize: { xs: '0.875rem', sm: '1rem' }
                   },
                   '& .MuiFormHelperText-root': {
                     fontSize: { xs: '0.75rem', sm: '0.875rem' }
                   }
                 }}
               />
             </Box>

             {/* Progress Display */}
             {uploadProgress.isUploading && (
               <Box sx={{ mt: { xs: 2, sm: 3 }, p: { xs: 2, sm: 3 }, backgroundColor: theme.palette.grey[50], borderRadius: 2 }}>
                 <Typography 
                   variant="h6" 
                   sx={{ 
                     mb: { xs: 1.5, sm: 2 }, 
                     fontWeight: 600, 
                     color: theme.palette.primary.main,
                     fontSize: { xs: '1rem', sm: '1.25rem' }
                   }}
                 >
                   Upload Progress
                 </Typography>
                 
                 {/* Progress Bar */}
                 <Box sx={{ mb: { xs: 1.5, sm: 2 } }}>
                   <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, flexWrap: 'wrap', gap: 1 }}>
                     <Typography 
                       variant="body2" 
                       color="text.secondary"
                       sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' }, flex: 1, minWidth: 0 }}
                     >
                       {uploadProgress.currentStep}
                     </Typography>
                     <Typography 
                       variant="body2" 
                       color="text.secondary"
                       sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                     >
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
                 <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 0.75, sm: 1 } }}>
                   <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                     <Typography 
                       variant="body2" 
                       color="text.secondary"
                       sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                     >
                       URLs to process:
                     </Typography>
                     <Typography 
                       variant="body2" 
                       fontWeight={600}
                       sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                     >
                       {uploadProgress.totalUrls}
                     </Typography>
                   </Box>
                   
                   <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                     <Typography 
                       variant="body2" 
                       color="text.secondary"
                       sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                     >
                       Status:
                     </Typography>
                     <Typography 
                       variant="body2" 
                       fontWeight={600}
                       sx={{ 
                         fontSize: { xs: '0.8rem', sm: '0.875rem' },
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

                   {uploadProgress.status === 'processing' && uploadProgress.progress > 20 && (
                     <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                       <Typography 
                         variant="body2" 
                         color="text.secondary"
                         sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                       >
                         Estimated Time:
                       </Typography>
                       <Typography 
                         variant="body2" 
                         fontWeight={600}
                         sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                       >
                         {(() => {
                           const totalUrls = uploadProgress.totalUrls;
                           const progress = uploadProgress.progress;
                           
                           if (totalUrls <= 5) {
                             return progress < 60 ? '1-2 minutes' : 
                                    progress < 85 ? '30 seconds' : 
                                    '15 seconds';
                           } else if (totalUrls <= 15) {
                             return progress < 60 ? '2-3 minutes' : 
                                    progress < 85 ? '1-2 minutes' : 
                                    '30 seconds';
                           } else if (totalUrls <= 30) {
                             return progress < 60 ? '3-5 minutes' : 
                                    progress < 85 ? '2-3 minutes' : 
                                    '1 minute';
                           } else {
                             return progress < 60 ? '5-8 minutes' : 
                                    progress < 85 ? '3-5 minutes' : 
                                    '2 minutes';
                           }
                         })()}
                       </Typography>
                     </Box>
                   )}

                   {uploadProgress.currentUrl && (
                     <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                       <Typography 
                         variant="body2" 
                         color="text.secondary"
                         sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                       >
                         Current URL:
                       </Typography>
                       <Typography 
                         variant="body2" 
                         sx={{ 
                           maxWidth: { xs: '100%', sm: '60%' }, 
                           overflow: 'hidden', 
                           textOverflow: 'ellipsis',
                           whiteSpace: 'nowrap',
                           fontSize: { xs: '0.8rem', sm: '0.875rem' }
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
                       gap: 1,
                       color: theme.palette.success.main,
                       fontWeight: 600,
                       flexWrap: 'wrap',
                       justifyContent: 'center'
                     }}>
                       <CheckCircle size={20} />
                       <Typography 
                         variant="body2"
                         sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                       >
                         Upload completed successfully!
                       </Typography>
                     </Box>
                   )}
                   {uploadProgress.status === 'error' && (
                     <Box sx={{ 
                       display: 'flex', 
                       alignItems: 'center', 
                       gap: 1,
                       color: theme.palette.error.main,
                       fontWeight: 600,
                       flexWrap: 'wrap',
                       justifyContent: 'center'
                     }}>
                       <AlertCircle size={20} />
                       <Typography 
                         variant="body2"
                         sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                       >
                         Upload failed. Please try again.
                       </Typography>
                     </Box>
                   )}
                   {uploadProgress.status === 'uploading' && (
                     <Box sx={{ 
                       display: 'flex', 
                       alignItems: 'center', 
                       gap: 1,
                       color: theme.palette.primary.main,
                       fontWeight: 600,
                       flexWrap: 'wrap',
                       justifyContent: 'center'
                     }}>
                       <Upload size={20} />
                       <Typography 
                         variant="body2"
                         sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                       >
                         Uploading to server...
                       </Typography>
                     </Box>
                   )}
                   {uploadProgress.status === 'processing' && (
                     <Box sx={{ 
                       display: 'flex', 
                       alignItems: 'center', 
                       gap: 1,
                       color: theme.palette.primary.main,
                       fontWeight: 600,
                       flexWrap: 'wrap',
                       justifyContent: 'center'
                     }}>
                       <Loader size={20} />
                       <Typography 
                         variant="body2"
                         sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                       >
                         Processing and scraping URLs...
                       </Typography>
                     </Box>
                   )}
                 </Box>
               </Box>
             )}
           </DialogContent>
          <DialogActions sx={{ 
            p: { xs: 2, sm: 3 }, 
            gap: { xs: 1, sm: 2 },
            flexDirection: { xs: 'column', sm: 'row' }
          }}>
            <Button 
              onClick={handleCloseUploadModal} 
              color="inherit"
              disabled={uploadProgress.isUploading}
              sx={{
                width: { xs: '100%', sm: 'auto' },
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                px: { xs: 2, sm: 3 },
                py: { xs: 0.75, sm: 1 }
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitUpload}
              variant="contained"
              startIcon={<Upload size={16} />}
              disabled={uploadProgress.isUploading}
              sx={{
                width: { xs: '100%', sm: 'auto' },
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                px: { xs: 2, sm: 3 },
                py: { xs: 0.75, sm: 1 }
              }}
            >
              {uploadProgress.isUploading ? 'Uploading...' : 'Upload Jobs'}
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
      
    </LocalizationProvider>
   
  );
};

export default AddJobsPage;