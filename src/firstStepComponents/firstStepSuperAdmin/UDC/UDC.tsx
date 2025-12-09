import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { 
  Box, 
  Button, 
  Tooltip, 
  Typography, 
  TextField, 
  InputAdornment, 
  useTheme,
  Paper,
  Chip,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Popper,
  Card,
  CardContent,
  Stack,
  Alert,
  IconButton,
  useMediaQuery,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Briefcase, FileText, Image, MessageCircle, Search, Eye, Download, X, Calendar, Building, Clock, ChevronDown, User, AlertCircle } from 'lucide-react';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { useQuery } from '@tanstack/react-query';
import { getUDCDashboardData, UDCDashboardData } from '../../../firstStepServices/firstStepUDCService';
import { FirstStepUserDashboardService } from '../../../firstStepServices/firstStepAppliedJobService';
import { getUserResumesByDate, getResumeViewUrl } from '../../../firstStepServices/firstStepResumeService';
import { getUserSubmissions } from '../../../firstStepServices/firstStepSubmissionService';
import dayjs, { Dayjs } from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';

dayjs.extend(isSameOrAfter);

// UserDataView Component - Shows data for selected user
interface UserDataViewProps {
  userId: string;
  userName: string;
  viewType: 'appliedJobs' | 'resumes' | 'submissions' | 'responses';
  onClose: () => void;
}

const UserDataView: React.FC<UserDataViewProps> = ({ userId, userName, viewType, onClose }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs());
  const [appliedJobs, setAppliedJobs] = useState<any[]>([]);
  const [resumes, setResumes] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [responses, setResponses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set());
  const [visibleItems, setVisibleItems] = useState(8);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [selectedResumeUrl, setSelectedResumeUrl] = useState<string | null>(null);
  const [selectedResumeName, setSelectedResumeName] = useState<string>('');
  const [isLoadingResume, setIsLoadingResume] = useState(false);
  const [resumeLoadError, setResumeLoadError] = useState<string | null>(null);
  const [currentResumeItem, setCurrentResumeItem] = useState<any | null>(null);
  const itemsPerPage = 8;

  // Fetch Applied Jobs
  useEffect(() => {
    if (viewType === 'appliedJobs' && selectedDate) {
      const fetchAppliedJobs = async () => {
        setLoading(true);
        setError(null);
        try {
          const dateStr = selectedDate.format('YYYY-MM-DD');
          const result = await FirstStepUserDashboardService.getAppliedJobsWithDetails(userId, dateStr);
          if (result.success) {
            setAppliedJobs(result.jobs || []);
          } else {
            setError('Failed to fetch applied jobs');
          }
        } catch (err: any) {
          setError(err.message || 'Failed to fetch applied jobs');
        } finally {
          setLoading(false);
        }
      };
      fetchAppliedJobs();
    }
  }, [viewType, userId, selectedDate]);

  // Fetch Resumes
  useEffect(() => {
    if (viewType === 'resumes' && selectedDate) {
      const fetchResumes = async () => {
        setLoading(true);
        setError(null);
        try {
          const dateStr = selectedDate.format('YYYY-MM-DD');
          const result = await getUserResumesByDate(userId, dateStr);
          if (result.success) {
            setResumes(result.resumes || []);
          } else {
            setError(result.error || 'Failed to fetch resumes');
          }
        } catch (err: any) {
          setError(err.message || 'Failed to fetch resumes');
        } finally {
          setLoading(false);
        }
      };
      fetchResumes();
    }
  }, [viewType, userId, selectedDate]);

  // Fetch Submissions
  useEffect(() => {
    if (viewType === 'submissions') {
      const fetchSubmissions = async () => {
        setLoading(true);
        setError(null);
        try {
          const result = await getUserSubmissions(userId, 50, 0);
          if (result.success) {
            setSubmissions(result.submissions || []);
          } else {
            setError(result.error || 'Failed to fetch submissions');
          }
        } catch (err: any) {
          setError(err.message || 'Failed to fetch submissions');
        } finally {
          setLoading(false);
        }
      };
      fetchSubmissions();
    }
  }, [viewType, userId]);

  // Fetch Responses
  useEffect(() => {
    if (viewType === 'responses') {
      const fetchResponses = async () => {
        setLoading(true);
        setError(null);
        try {
          const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
          const response = await fetch(`${API_BASE_URL}/firstStep/responses/user`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: userId }),
          });
          if (response.ok) {
            const result = await response.json();
            setResponses(result.data || []);
          } else {
            setError('Failed to fetch responses');
          }
        } catch (err: any) {
          setError(err.message || 'Failed to fetch responses');
        } finally {
          setLoading(false);
        }
      };
      fetchResponses();
    }
  }, [viewType, userId]);

  // Helper functions for Applied Jobs
  const truncateText = (text: string, maxLength: number = 200) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const toggleDescription = (jobId: string) => {
    setExpandedDescriptions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(jobId)) {
        newSet.delete(jobId);
      } else {
        newSet.add(jobId);
      }
      return newSet;
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Applied':
        return 'primary';
      case 'Under Review':
        return 'warning';
      case 'Interview Scheduled':
        return 'success';
      case 'Rejected':
        return 'error';
      default:
        return 'default';
    }
  };

  const handleDateChange = (value: any) => {
    const date = value ? dayjs(value) : null;
    if (date) {
      setSelectedDate(date);
      setVisibleItems(8);
      setExpandedDescriptions(new Set());
    }
  };

  const handleViewJob = (job: any) => {
    window.open(job.url || job.jobUrl, '_blank');
  };

  const handleViewResume = async (resume: any) => {
    setIsLoadingResume(true);
    setResumeLoadError(null);
    setSelectedResumeName(resume.resume_name);
    setCurrentResumeItem(resume);
    setShowResumeModal(true);
    setSelectedResumeUrl(null); // Clear previous URL
    
    try {
      // Use backend proxy endpoint to avoid CORS issues
      const result = await getResumeViewUrl(resume._id);
      
      if (result.success && result.blobUrl) {
        setSelectedResumeUrl(result.blobUrl);
        setResumeLoadError(null);
      } else {
        throw new Error(result.error || 'Failed to load resume');
      }
    } catch (error: any) {
      console.error('Error loading resume:', error);
      setResumeLoadError(error.message || 'Failed to load resume. Please try again or contact support.');
      setSelectedResumeUrl(null);
    } finally {
      setIsLoadingResume(false);
    }
  };

  const handleCloseResumeModal = () => {
    // Clean up blob URL to free memory
    if (selectedResumeUrl && selectedResumeUrl.startsWith('blob:')) {
      URL.revokeObjectURL(selectedResumeUrl);
    }
    setShowResumeModal(false);
    setSelectedResumeUrl(null);
    setSelectedResumeName('');
    setCurrentResumeItem(null);
    setResumeLoadError(null);
    setIsLoadingResume(false);
  };

  // Get jobs for selected date
  const selectedDateJobs = useMemo(() => {
    if (!selectedDate || appliedJobs.length === 0) return [];
    const dateString = selectedDate.format('YYYY-MM-DD');
    return appliedJobs.filter((job: any) => {
      const jobDate = dayjs(job.appliedAt).format('YYYY-MM-DD');
      return jobDate === dateString;
    });
  }, [appliedJobs, selectedDate]);

  const currentItems = selectedDateJobs.slice(0, visibleItems);
  const hasMoreItems = visibleItems < selectedDateJobs.length;

  // Scroll handler for infinite loading
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current || !hasMoreItems) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;
    if (scrollPercentage > 0.8) {
      setVisibleItems(prev => Math.min(prev + itemsPerPage, selectedDateJobs.length));
    }
  }, [hasMoreItems, selectedDateJobs.length, itemsPerPage]);

  // Reset visible items when date changes
  useEffect(() => {
    if (viewType === 'appliedJobs') {
      setVisibleItems(8);
      setExpandedDescriptions(new Set());
    }
  }, [selectedDate, viewType]);

  // Render job card (matching user dashboard)
  const renderJobCard = (job: any) => {
    const isExpanded = expandedDescriptions.has(job.id || job.jobId);
    const description = job.description || job.jobDescription || '';
    const shouldTruncate = description.length > 200;

    return (
      <Paper
        key={job.id || job.jobId}
        elevation={1}
        sx={{
          p: { xs: 1.25, sm: 1.5, md: 2 },
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          '&:hover': {
            boxShadow: 3,
            borderColor: 'primary.main'
          }
        }}
      >
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' }, 
          justifyContent: 'space-between', 
          alignItems: { xs: 'flex-start', sm: 'flex-start' }, 
          mb: { xs: 1.5, sm: 2 }, 
          gap: { xs: 1.5, sm: 0 } 
        }}>
          <Box sx={{ flex: 1, width: '100%', minWidth: 0 }}>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 600, 
                mb: { xs: 0.75, sm: 1 }, 
                fontSize: { xs: '0.9rem', sm: '1rem', md: '1.25rem' },
                wordBreak: 'break-word',
                lineHeight: 1.3
              }}
            >
              {job.position || job.name || job.title || job.jobTitle}
            </Typography>
            <Stack 
              direction="row" 
              spacing={{ xs: 1, sm: 2 }} 
              sx={{ 
                mb: { xs: 0.75, sm: 1 }, 
                flexWrap: 'wrap', 
                gap: { xs: 0.75, sm: 1 } 
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
                <Building size={isMobile ? 12 : 14} style={{ flexShrink: 0 }} />
                <Typography 
                  variant="body2" 
                  color="text.secondary" 
                  sx={{ 
                    fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' },
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {job.companyName || job.company || 'N/A'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                <Clock size={isMobile ? 12 : 14} />
                <Typography 
                  variant="body2" 
                  color="text.secondary" 
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' } }}
                >
                  {dayjs(job.appliedAt || job.applicationDate).format('MMM DD, YYYY')}
                </Typography>
              </Box>
            </Stack>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 0.5, sm: 1 }, mb: { xs: 1, sm: 0 } }}>
              {job.category && (
                <Chip
                  label={job.category}
                  size="small"
                  sx={{ 
                    fontSize: { xs: '0.65rem', sm: '0.75rem' },
                    height: { xs: 20, sm: 24 }
                  }}
                  color="primary"
                  variant="outlined"
                />
              )}
              {job.status && (
                <Chip
                  label={job.status}
                  size="small"
                  color={getStatusColor(job.status)}
                  sx={{ 
                    fontSize: { xs: '0.65rem', sm: '0.75rem' },
                    height: { xs: 20, sm: 24 }
                  }}
                />
              )}
            </Box>
          </Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Eye size={isMobile ? 12 : 14} />}
            onClick={() => handleViewJob(job)}
            sx={{ 
              minWidth: 'auto', 
              ml: { xs: 0, sm: 2 },
              mt: { xs: 0, sm: 0 },
              fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' },
              width: { xs: '100%', sm: 'auto' },
              py: { xs: 0.75, sm: 1 },
              px: { xs: 1.5, sm: 2 }
            }}
            fullWidth={isMobile}
            title={`View job post for ${job.position || job.title || job.jobTitle}`}
          >
            Job Post
          </Button>
        </Box>
        
        {description && (
          <Box>
            <Typography 
              variant="body2" 
              color="text.secondary" 
              sx={{ 
                mb: { xs: 0.75, sm: 1 },
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                lineHeight: 1.5
              }}
            >
              {isExpanded ? description : truncateText(description, 200)}
            </Typography>
            {shouldTruncate && (
              <Button
                size="small"
                onClick={() => toggleDescription(job.id || job.jobId)}
                sx={{ 
                  mt: 0.5,
                  textTransform: 'none',
                  fontWeight: 600,
                  p: 0,
                  minWidth: 'auto',
                  fontSize: { xs: '0.7rem', sm: '0.75rem' }
                }}
              >
                {isExpanded ? 'Show Less' : 'Show More'}
              </Button>
            )}
          </Box>
        )}
      </Paper>
    );
  };

  const renderAppliedJobs = () => (
    <Box sx={{ 
      maxWidth: '1400px', 
      mx: 'auto', 
      width: '100%',
      p: { xs: 1.5, sm: 2, md: 3 }
    }}>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              fontWeight: 700,
              color: theme.palette.primary.main,
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 1, sm: 2 },
              fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2rem', lg: '2.125rem' },
              flexWrap: 'wrap'
            }}
          >
            <Briefcase size={isMobile ? 24 : 28} style={{ minWidth: isMobile ? 24 : 28 }} />
            Applied Jobs for {userName}
          </Typography>
          <IconButton onClick={onClose} size="small">
            <X />
          </IconButton>
        </Box>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1, fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>
          Select a date to view jobs applied to on that day
        </Typography>
      </Box>

      {/* Calendar Section - Mobile: Top, Desktop: Side */}
      <Box sx={{ 
        mb: { xs: 2, lg: 0 },
        display: { xs: 'block', lg: 'none' }
      }}>
        <Card elevation={2} sx={{ borderRadius: 1.5, overflow: 'visible' }}>
          <CardContent sx={{ 
            p: { xs: 0.75, sm: 1 }, 
            '&:last-child': { pb: { xs: 0.75, sm: 1 } },
            overflow: 'visible',
            maxHeight: 'none'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: { xs: 0.5, sm: 0.75 } }}>
              <Typography
                variant="subtitle2"
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 600,
                  color: theme.palette.primary.main,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  fontSize: { xs: '0.75rem', sm: '0.8rem' }
                }}
              >
                <Calendar size={14} />
                Select Date
              </Typography>
              {selectedDate && (
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                  {selectedDateJobs.length} jobs
                </Typography>
              )}
            </Box>
            
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateCalendar
                value={selectedDate}
                onChange={handleDateChange}
                sx={{
                  width: '100%',
                  maxHeight: 'none',
                  overflow: 'visible',
                  '& .MuiPickersCalendarHeader-root': {
                    paddingLeft: 0,
                    paddingRight: 0,
                    marginBottom: 0.25,
                    marginTop: 0,
                    minHeight: '28px'
                  },
                  '& .MuiPickersCalendarHeader-label': {
                    fontSize: '0.65rem',
                    fontWeight: 600,
                    lineHeight: 1.2
                  },
                  '& .MuiPickersArrowSwitcher-root': {
                    '& button': {
                      padding: '2px',
                      minWidth: '20px',
                      width: '20px',
                      height: '20px',
                      '& svg': {
                        fontSize: '0.75rem'
                      }
                    }
                  },
                  '& .MuiDayCalendar-header': {
                    padding: 0,
                    marginBottom: 0.25
                  },
                  '& .MuiDayCalendar-weekContainer': {
                    margin: '0',
                    padding: 0
                  },
                  '& .MuiPickersDay-root': {
                    borderRadius: 0.5,
                    fontSize: '0.6rem',
                    width: 'calc(14.28% - 2px)',
                    height: 22,
                    minWidth: 0,
                    maxWidth: 'none',
                    padding: 0,
                    margin: '1px',
                    '&.Mui-selected': {
                      backgroundColor: theme.palette.primary.main,
                      color: 'white',
                      fontWeight: 600,
                      '&:hover': {
                        backgroundColor: theme.palette.primary.dark,
                      }
                    },
                    '&.Mui-disabled': {
                      color: theme.palette.text.disabled,
                      backgroundColor: theme.palette.action.disabledBackground,
                    }
                  },
                  '& .MuiDayCalendar-weekDayLabel': {
                    fontSize: '0.6rem',
                    width: 'calc(14.28% - 2px)',
                    height: 20,
                    fontWeight: 500,
                    margin: '1px',
                    padding: 0
                  },
                  '& .MuiDayCalendar-monthContainer': {
                    padding: 0
                  }
                }}
              />
            </LocalizationProvider>
          </CardContent>
        </Card>
      </Box>

      {/* Jobs Content Section - Mobile */}
      <Box sx={{ display: { xs: 'block', lg: 'none' } }}>
        <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
            <Typography
              variant="h6"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 600,
                mb: { xs: 2 },
                color: theme.palette.primary.main,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                fontSize: { xs: '0.9rem', sm: '1rem' },
                flexWrap: 'wrap'
              }}
            >
              <Briefcase size={isMobile ? 18 : 20} style={{ minWidth: isMobile ? 18 : 20 }} />
              <Box component="span" sx={{ wordBreak: 'break-word' }}>
                {selectedDate ? `Jobs Applied on ${selectedDate.format('MMMM DD, YYYY')}` : 'Select a date to view applied jobs'}
              </Box>
            </Typography>

            {/* Loading state */}
            {loading ? (
              <Box sx={{ 
                textAlign: 'center', 
                py: { xs: 4, sm: 6 },
                color: 'text.secondary'
              }}>
                <CircularProgress size={isMobile ? 36 : 48} sx={{ mb: 2 }} />
                <Typography variant="h6" sx={{ mb: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                  Loading jobs...
                </Typography>
                <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Fetching applied jobs from the server
                </Typography>
              </Box>
            ) : error ? (
              /* Error state */
              <Box sx={{ 
                textAlign: 'center', 
                py: { xs: 4, sm: 6 }
              }}>
                <Alert severity="error" sx={{ mb: 2 }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    Failed to load applied jobs
                  </Typography>
                  <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    {error}
                  </Typography>
                </Alert>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Please try selecting a different date or contact support if the issue persists.
                </Typography>
              </Box>
            ) : selectedDateJobs.length > 0 ? (
              /* Jobs list */
              <Box
                ref={scrollContainerRef}
                onScroll={handleScroll}
                sx={{
                  maxHeight: { xs: '500px', sm: '600px' },
                  overflowY: 'auto',
                  pr: { xs: 0.5, sm: 1 },
                  '&::-webkit-scrollbar': {
                    display: 'none',
                    width: 0,
                  },
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                }}
              >
                <Stack spacing={{ xs: 1.5, sm: 2 }}>
                  {currentItems.map((job: any) => renderJobCard(job))}
                  
                  {hasMoreItems && (
                    <Box sx={{ 
                      textAlign: 'center', 
                      py: 2,
                      color: 'text.secondary'
                    }}>
                      <CircularProgress size={isMobile ? 20 : 24} />
                      <Typography variant="body2" sx={{ mt: 1, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                        Loading more jobs...
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </Box>
            ) : (
              /* Empty state */
              <Box sx={{ 
                textAlign: 'center', 
                py: { xs: 4, sm: 6 },
                color: 'text.secondary'
              }}>
                <Briefcase size={isMobile ? 36 : 48} style={{ opacity: 0.5, marginBottom: '16px' }} />
                <Typography variant="h6" sx={{ mb: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                  No jobs found
                </Typography>
                <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  {selectedDate 
                    ? `No jobs were applied to on ${selectedDate.format('MMMM DD, YYYY')}`
                    : 'Please select a date to view applied jobs'}
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Calendar and Content Layout - Desktop */}
      <Box sx={{ 
        display: { xs: 'none', lg: 'grid' },
        gridTemplateColumns: '1fr 2fr',
        gap: 4
      }}>
        {/* Calendar Section - Desktop */}
        <Box>
          <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <CardContent sx={{ p: { sm: 2, md: 3 } }}>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 600,
                  mb: { sm: 2, md: 3 },
                  color: theme.palette.primary.main,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  fontSize: { sm: '1rem', md: '1.25rem' }
                }}
              >
                <Calendar size={20} style={{ minWidth: 20 }} />
                Select Date
              </Typography>
                  
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateCalendar
                  value={selectedDate}
                  onChange={handleDateChange}
                  sx={{
                    width: '100%',
                    '& .MuiPickersCalendarHeader-root': {
                      paddingLeft: 2,
                      paddingRight: 2,
                      marginBottom: 2
                    },
                    '& .MuiPickersCalendarHeader-label': {
                      fontSize: '1rem'
                    },
                    '& .MuiDayCalendar-weekContainer': {
                      margin: '8px 0'
                    },
                    '& .MuiPickersDay-root': {
                      borderRadius: 2,
                      fontSize: '0.875rem',
                      width: 36,
                      height: 36,
                      '&.Mui-selected': {
                        backgroundColor: theme.palette.primary.main,
                        color: 'white',
                        '&:hover': {
                          backgroundColor: theme.palette.primary.dark,
                        }
                      },
                      '&.Mui-disabled': {
                        color: theme.palette.text.disabled,
                        backgroundColor: theme.palette.action.disabledBackground,
                      }
                    }
                  }}
                />
              </LocalizationProvider>

              {selectedDate && (
                <Box sx={{ 
                  mt: 3, 
                  p: 2, 
                  bgcolor: 'grey.50', 
                  borderRadius: 2 
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem', mb: 0.5 }}>
                    Selected: {selectedDate.format('MMMM DD, YYYY')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                    Jobs Applied: {selectedDateJobs.length}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>

        {/* Jobs Content Section - Desktop */}
        <Box>
          <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden', minHeight: '1000px' }}>
            <CardContent sx={{ p: { sm: 2, md: 3 }, minHeight: '980px' }}>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 600,
                  mb: 3,
                  color: theme.palette.primary.main,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  fontSize: { sm: '1rem', md: '1.25rem' },
                  flexWrap: 'wrap'
                }}
              >
                <Briefcase size={20} style={{ minWidth: 20 }} />
                <Box component="span" sx={{ wordBreak: 'break-word' }}>
                  {selectedDate ? `Jobs Applied on ${selectedDate.format('MMMM DD, YYYY')}` : 'Select a date to view applied jobs'}
                </Box>
              </Typography>

              {/* Loading state */}
              {loading ? (
                <Box sx={{ 
                  textAlign: 'center', 
                  py: 8,
                  color: 'text.secondary'
                }}>
                  <CircularProgress size={48} sx={{ mb: 2 }} />
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    Loading jobs...
                  </Typography>
                  <Typography variant="body2">
                    Fetching applied jobs from the server
                  </Typography>
                </Box>
              ) : error ? (
                /* Error state */
                <Box sx={{ 
                  textAlign: 'center', 
                  py: 8
                }}>
                  <Alert severity="error" sx={{ mb: 2 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>
                      Failed to load applied jobs
                    </Typography>
                    <Typography variant="body2">
                      {error}
                    </Typography>
                  </Alert>
                  <Typography variant="body2" color="text.secondary">
                    Please try selecting a different date or contact support if the issue persists.
                  </Typography>
                </Box>
              ) : selectedDateJobs.length > 0 ? (
                /* Jobs list */
                <Box
                  ref={scrollContainerRef}
                  onScroll={handleScroll}
                  sx={{
                    maxHeight: '880px',
                    overflowY: 'auto',
                    pr: 1,
                    '&::-webkit-scrollbar': {
                      display: 'none',
                      width: 0,
                    },
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                  }}
                >
                  <Stack spacing={2}>
                    {currentItems.map((job: any) => renderJobCard(job))}
                    
                    {hasMoreItems && (
                      <Box sx={{ 
                        textAlign: 'center', 
                        py: 2,
                        color: 'text.secondary'
                      }}>
                        <CircularProgress size={24} />
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          Loading more jobs...
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                </Box>
              ) : (
                /* Empty state */
                <Box sx={{ 
                  textAlign: 'center', 
                  py: 8,
                  color: 'text.secondary'
                }}>
                  <Briefcase size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    No jobs found
                  </Typography>
                  <Typography variant="body2">
                    {selectedDate 
                      ? `No jobs were applied to on ${selectedDate.format('MMMM DD, YYYY')}`
                      : 'Please select a date to view applied jobs'}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );

  // Get resumes for selected date
  const selectedDateResumes = useMemo(() => {
    if (!selectedDate || resumes.length === 0) return [];
    const dateString = selectedDate.format('YYYY-MM-DD');
    return resumes.filter((resume: any) => {
      const resumeDate = dayjs(resume.selected_date).format('YYYY-MM-DD');
      return resumeDate === dateString;
    });
  }, [resumes, selectedDate]);

  const currentResumeItems = selectedDateResumes.slice(0, visibleItems);

  const renderResumes = () => (
    <Box sx={{ 
      maxWidth: '1400px', 
      mx: 'auto', 
      width: '100%',
      p: { xs: 1.5, sm: 2, md: 3 }
    }}>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              fontWeight: 700,
              color: theme.palette.primary.main,
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 1, sm: 2 },
              fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2rem', lg: '2.125rem' },
              flexWrap: 'wrap'
            }}
          >
            <FileText size={isMobile ? 24 : 28} style={{ minWidth: isMobile ? 24 : 28 }} />
            Resumes for {userName}
          </Typography>
          <IconButton onClick={onClose} size="small">
            <X />
          </IconButton>
        </Box>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1, fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>
          Select a date to view resumes uploaded on that day
        </Typography>
      </Box>

      {/* Calendar Section - Mobile: Top, Desktop: Side */}
      <Box sx={{ 
        mb: { xs: 2, md: 0 },
        display: { xs: 'block', md: 'none' }
      }}>
        <Card elevation={2} sx={{ borderRadius: 1.5, overflow: 'visible' }}>
          <CardContent sx={{ 
            p: { xs: 0.75, sm: 1 }, 
            '&:last-child': { pb: { xs: 0.75, sm: 1 } },
            overflow: 'visible',
            maxHeight: 'none'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: { xs: 0.5, sm: 0.75 } }}>
              <Typography
                variant="subtitle2"
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 600,
                  color: theme.palette.primary.main,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  fontSize: { xs: '0.75rem', sm: '0.8rem' }
                }}
              >
                <Calendar size={14} />
                Select Date
              </Typography>
              {selectedDate && (
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                  {selectedDateResumes.length} resumes
                </Typography>
              )}
            </Box>
            
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateCalendar
                value={selectedDate}
                onChange={handleDateChange}
                sx={{
                  width: '100%',
                  maxHeight: 'none',
                  overflow: 'visible',
                  '& .MuiPickersCalendarHeader-root': {
                    paddingLeft: 0,
                    paddingRight: 0,
                    marginBottom: 0.25,
                    marginTop: 0,
                    minHeight: '28px'
                  },
                  '& .MuiPickersCalendarHeader-label': {
                    fontSize: '0.65rem',
                    fontWeight: 600,
                    lineHeight: 1.2
                  },
                  '& .MuiPickersArrowSwitcher-root': {
                    '& button': {
                      padding: '2px',
                      minWidth: '20px',
                      width: '20px',
                      height: '20px',
                      '& svg': {
                        fontSize: '0.75rem'
                      }
                    }
                  },
                  '& .MuiDayCalendar-header': {
                    padding: 0,
                    marginBottom: 0.25
                  },
                  '& .MuiDayCalendar-weekContainer': {
                    margin: '0',
                    padding: 0
                  },
                  '& .MuiPickersDay-root': {
                    borderRadius: 0.5,
                    fontSize: '0.6rem',
                    width: 'calc(14.28% - 2px)',
                    height: 22,
                    minWidth: 0,
                    maxWidth: 'none',
                    padding: 0,
                    margin: '1px',
                    '&.Mui-selected': {
                      backgroundColor: theme.palette.primary.main,
                      color: 'white',
                      fontWeight: 600,
                      '&:hover': {
                        backgroundColor: theme.palette.primary.dark,
                      }
                    },
                    '&.Mui-disabled': {
                      color: theme.palette.text.disabled,
                      backgroundColor: theme.palette.action.disabledBackground,
                    }
                  },
                  '& .MuiDayCalendar-weekDayLabel': {
                    fontSize: '0.6rem',
                    width: 'calc(14.28% - 2px)',
                    height: 20,
                    fontWeight: 500,
                    margin: '1px',
                    padding: 0
                  },
                  '& .MuiDayCalendar-monthContainer': {
                    padding: 0
                  }
                }}
              />
            </LocalizationProvider>
          </CardContent>
        </Card>
      </Box>

      {/* Calendar and Content Layout - Desktop */}
      <Box
        sx={{
          display: { xs: 'none', md: 'grid' },
          gridTemplateColumns: { md: '1fr 2fr', lg: '1fr 2.5fr' },
          gap: { md: 3, lg: 4 },
          alignItems: 'start',
        }}
      >
        {/* Calendar Section - Desktop */}
        <Box>
          <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <CardContent sx={{ p: { sm: 2, md: 3 } }}>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 600,
                  mb: { sm: 2, md: 3 },
                  color: theme.palette.primary.main,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  fontSize: { sm: '1rem', md: '1.25rem' },
                }}
              >
                <Calendar size={20} style={{ width: '20px', height: '20px' }} />
                Select Date
              </Typography>
                  
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateCalendar
                  value={selectedDate}
                  onChange={handleDateChange}
                  sx={{
                    '& .MuiPickersDay-root': {
                      borderRadius: 2,
                      '&.Mui-selected': {
                        backgroundColor: theme.palette.primary.main,
                        color: 'white',
                        '&:hover': {
                          backgroundColor: theme.palette.primary.dark,
                        },
                      },
                      '&.Mui-disabled': {
                        color: theme.palette.text.disabled,
                        backgroundColor: theme.palette.action.disabledBackground,
                      },
                    },
                  }}
                />
              </LocalizationProvider>

              {selectedDate && (
                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    bgcolor: 'grey.50',
                    borderRadius: 2,
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontSize: '0.875rem' }}
                  >
                    Selected: {selectedDate.format('MMMM DD, YYYY')}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontSize: '0.875rem' }}
                  >
                    Resumes: {selectedDateResumes.length}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>

        {/* Content Section - Mobile */}
        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
          <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              {loading ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '300px',
                    gap: 2,
                  }}
                >
                  <CircularProgress size={isMobile ? 36 : 48} />
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    Loading resumes...
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Please wait while we fetch resumes...
                  </Typography>
                </Box>
              ) : error ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '300px',
                    gap: 2,
                    textAlign: 'center',
                  }}
                >
                  <FileText size={isMobile ? 36 : 48} style={{ opacity: 0.5, marginBottom: '16px' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    Error loading resumes
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    {error}
                  </Typography>
                </Box>
              ) : !selectedDate ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '300px',
                    gap: 2,
                    textAlign: 'center',
                  }}
                >
                  <FileText size={isMobile ? 36 : 48} style={{ opacity: 0.5, marginBottom: '16px' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    No date selected
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Please select a date to view uploaded resumes
                  </Typography>
                </Box>
              ) : currentResumeItems.length === 0 ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '300px',
                    gap: 2,
                    textAlign: 'center',
                  }}
                >
                  <FileText size={isMobile ? 36 : 48} style={{ opacity: 0.5, marginBottom: '16px' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    No resumes found
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    No resumes were uploaded on {selectedDate.format('MMMM DD, YYYY')}
                  </Typography>
                </Box>
              ) : (
                <Box>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      mb: { xs: 2, sm: 3 },
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      fontSize: { xs: '0.9rem', sm: '1rem', md: '1.25rem' },
                      flexWrap: 'wrap'
                    }}
                  >
                    <FileText size={isMobile ? 18 : 24} />
                    Resumes for {selectedDate.format('MMMM DD, YYYY')}
                  </Typography>

                  <Box
                    ref={scrollContainerRef}
                    onScroll={handleScroll}
                    sx={{
                      maxHeight: { xs: 'calc(100vh - 400px)', sm: '600px', md: '70vh' },
                      overflowY: 'auto',
                      pr: { xs: 0.5, sm: 1 },
                      '&::-webkit-scrollbar': {
                        display: 'none',
                        width: 0,
                      },
                      scrollbarWidth: 'none',
                      msOverflowStyle: 'none',
                    }}
                  >
                    <Stack spacing={{ xs: 1.5, sm: 2 }}>
                      {currentResumeItems.map((resume: any) => (
                        <Card
                          key={resume._id}
                          elevation={2}
                          sx={{
                            borderRadius: 2,
                            p: { xs: 1.25, sm: 1.5, md: 2 },
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              boxShadow: 4,
                            },
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: { xs: 'column', sm: 'row' },
                              justifyContent: 'space-between',
                              alignItems: { xs: 'flex-start', sm: 'flex-start' },
                              gap: { xs: 1.5, sm: 0 },
                              mb: { xs: 1, sm: 2 },
                            }}
                          >
                            <Box sx={{ flex: 1, width: '100%', minWidth: 0 }}>
                              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '0.9rem', sm: '1rem', md: '1.25rem' }, wordBreak: 'break-word' }}>
                                {resume.resume_name}
                              </Typography>
                              {resume.description && (
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                                  {resume.description}
                                </Typography>
                              )}
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                Uploaded: {dayjs(resume.selected_date).format('MMMM DD, YYYY')}
                              </Typography>
                            </Box>
                            <Stack 
                              direction="row" 
                              spacing={{ xs: 1, sm: 1.5 }} 
                              sx={{ 
                                width: { xs: '100%', sm: 'auto' },
                                mt: { xs: 1, sm: 0 }
                              }}
                            >
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<Eye size={isMobile ? 14 : 16} />}
                                onClick={() => handleViewResume(resume)}
                                sx={{ 
                                  minWidth: { xs: 'auto', sm: '100px' },
                                  fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' },
                                  py: { xs: 0.75, sm: 1 },
                                  px: { xs: 1, sm: 2 },
                                  flex: { xs: 1, sm: 'none' },
                                  whiteSpace: 'nowrap'
                                }}
                                title={`View ${resume.resume_name}`}
                              >
                                View
                              </Button>
                              <Button
                                variant="contained"
                                size="small"
                                startIcon={<Download size={isMobile ? 14 : 16} />}
                                onClick={() => window.open(resume.resume_url, '_blank')}
                                sx={{ 
                                  minWidth: { xs: 'auto', sm: '120px' },
                                  fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' },
                                  py: { xs: 0.75, sm: 1 },
                                  px: { xs: 1, sm: 2 },
                                  flex: { xs: 1, sm: 'none' },
                                  whiteSpace: 'nowrap'
                                }}
                                title={`Download ${resume.resume_name}`}
                              >
                                Download
                              </Button>
                            </Stack>
                          </Box>
                        </Card>
                      ))}
                    </Stack>
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>

        {/* Content Section - Desktop */}
        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
          <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden', minHeight: '400px' }}>
            <CardContent sx={{ p: { sm: 2, md: 3 } }}>
              {loading ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '300px',
                    gap: 2,
                  }}
                >
                  <CircularProgress size={48} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Loading resumes...
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Please wait while we fetch resumes...
                  </Typography>
                </Box>
              ) : error ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '300px',
                    gap: 2,
                    textAlign: 'center',
                  }}
                >
                  <FileText size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Error loading resumes
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {error}
                  </Typography>
                </Box>
              ) : !selectedDate ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '300px',
                    gap: 2,
                    textAlign: 'center',
                  }}
                >
                  <FileText size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    No date selected
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Please select a date to view uploaded resumes
                  </Typography>
                </Box>
              ) : currentResumeItems.length === 0 ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '300px',
                    gap: 2,
                    textAlign: 'center',
                  }}
                >
                  <FileText size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    No resumes found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    No resumes were uploaded on {selectedDate.format('MMMM DD, YYYY')}
                  </Typography>
                </Box>
              ) : (
                <Box>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      mb: 3,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <FileText size={24} />
                    Resumes for {selectedDate.format('MMMM DD, YYYY')}
                  </Typography>

                  <Box
                    ref={scrollContainerRef}
                    onScroll={handleScroll}
                    sx={{
                      maxHeight: { xs: '60vh', sm: '70vh' },
                      overflowY: 'auto',
                      pr: 1,
                      '&::-webkit-scrollbar': {
                        width: '8px',
                      },
                      '&::-webkit-scrollbar-track': {
                        background: theme.palette.mode === 'dark' ? '#1e293b' : '#f1f5f9',
                        borderRadius: '4px',
                      },
                      '&::-webkit-scrollbar-thumb': {
                        background: theme.palette.mode === 'dark' ? '#475569' : '#cbd5e1',
                        borderRadius: '4px',
                        '&:hover': {
                          background: theme.palette.mode === 'dark' ? '#64748b' : '#94a3b8',
                        },
                      },
                    }}
                  >
                    <Stack spacing={2}>
                      {currentResumeItems.map((resume: any) => (
                        <Card
                          key={resume._id}
                          elevation={2}
                          sx={{
                            borderRadius: 2,
                            p: 2,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              boxShadow: 4,
                            },
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              mb: 2,
                            }}
                          >
                            <Box>
                              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                                {resume.resume_name}
                              </Typography>
                              {resume.description && (
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                  {resume.description}
                                </Typography>
                              )}
                              <Typography variant="caption" color="text.secondary">
                                Uploaded: {dayjs(resume.selected_date).format('MMMM DD, YYYY')}
                              </Typography>
                            </Box>
                            <Stack direction="row" spacing={1}>
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<Eye size={16} />}
                                onClick={() => handleViewResume(resume)}
                                sx={{ minWidth: 'auto' }}
                                title={`View ${resume.resume_name}`}
                              >
                                View
                              </Button>
                              <Button
                                variant="contained"
                                size="small"
                                startIcon={<Download size={16} />}
                                onClick={() => window.open(resume.resume_url, '_blank')}
                                sx={{ minWidth: 'auto' }}
                                title={`Download ${resume.resume_name}`}
                              >
                                Download
                              </Button>
                            </Stack>
                          </Box>
                        </Card>
                      ))}
                    </Stack>
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );

  const renderSubmissions = () => {
    const handleViewSubmission = (submission: any) => {
      window.open(submission.file_url, '_blank');
    };

    const handleDownloadSubmission = (submission: any) => {
      const link = document.createElement('a');
      link.href = submission.file_url;
      link.download = submission.file_name || 'submission';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    return (
      <Box sx={{ 
        maxWidth: '1400px', 
        mx: 'auto', 
        width: '100%',
        p: { xs: 1.5, sm: 2, md: 3 }
      }}>
        {/* Header */}
        <Box sx={{ mb: { xs: 3, sm: 4 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                color: theme.palette.primary.main,
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 1, sm: 2 },
                fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2rem', lg: '2.125rem' },
                flexWrap: 'wrap'
              }}
            >
              <Image size={isMobile ? 24 : 28} style={{ minWidth: isMobile ? 24 : 28 }} />
              Submissions for {userName}
            </Typography>
            <IconButton onClick={onClose} size="small">
              <X />
            </IconButton>
          </Box>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1, fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>
            View and download your submission proofs
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ 
            textAlign: 'center', 
            py: { xs: 6, sm: 8 },
            color: 'text.secondary'
          }}>
            <CircularProgress size={isMobile ? 36 : 48} sx={{ mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              Loading submissions...
            </Typography>
            <Typography variant="body2" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Fetching your submissions from the server
            </Typography>
          </Box>
        ) : error ? (
          <Box sx={{ 
            textAlign: 'center', 
            py: { xs: 6, sm: 8 }
          }}>
            <Alert severity="error" sx={{ mb: 2 }}>
              <Typography variant="body1" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Failed to load submissions
              </Typography>
              <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                {error}
              </Typography>
            </Alert>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
              Please try again later or contact support if the issue persists.
            </Typography>
          </Box>
        ) : submissions.length === 0 ? (
          <Box sx={{ 
            textAlign: 'center', 
            py: { xs: 6, sm: 8 },
            color: 'text.secondary'
          }}>
            <Image size={isMobile ? 36 : 48} style={{ opacity: 0.5, marginBottom: '16px' }} />
            <Typography variant="h6" sx={{ mb: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              No submissions yet
            </Typography>
            <Typography variant="body2" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Submission proofs will appear here once they are uploaded.
            </Typography>
          </Box>
        ) : (
          <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
              {isMobile ? (
                /* Mobile Card Layout */
                <Stack spacing={1.5}>
                  {submissions.map((submission: any) => {
                    const addedDate = new Date(submission.created_at).toLocaleDateString('en-US', {
                      timeZone: 'America/New_York',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    });

                    return (
                      <Card
                        key={submission._id}
                        elevation={2}
                        sx={{
                          borderRadius: 2,
                          '&:hover': {
                            boxShadow: 4,
                          },
                        }}
                      >
                        <CardContent sx={{ p: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5, gap: 1 }}>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography 
                                variant="body1" 
                                sx={{ 
                                  fontWeight: 600, 
                                  fontSize: '0.875rem',
                                  wordBreak: 'break-word',
                                  mb: 1
                                }}
                              >
                                {submission.file_name}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                                <Calendar size={14} color={theme.palette.text.secondary} />
                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                                  {addedDate}
                                </Typography>
                              </Box>
                              {submission.notes && (
                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', mt: 1 }}>
                                  {submission.notes}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                          <Stack direction="row" spacing={1}>
                            <Button
                              variant="outlined"
                              size="small"
                              fullWidth
                              startIcon={<Eye size={16} />}
                              onClick={() => handleViewSubmission(submission)}
                              sx={{
                                textTransform: 'none',
                                fontWeight: 600,
                                fontSize: '0.75rem',
                                py: 0.75
                              }}
                            >
                              View
                            </Button>
                            <Button
                              variant="contained"
                              size="small"
                              fullWidth
                              startIcon={<Download size={16} />}
                              onClick={() => handleDownloadSubmission(submission)}
                              sx={{
                                textTransform: 'none',
                                fontWeight: 600,
                                fontSize: '0.75rem',
                                py: 0.75
                              }}
                            >
                              Download
                            </Button>
                          </Stack>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Stack>
              ) : (
                /* Desktop Table Layout */
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, boxShadow: 'none' }}>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                        <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>File Name</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Added Date</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }} align="center" width="100px">View</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }} align="center" width="100px">Download</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {submissions.map((submission: any) => {
                        const addedDate = new Date(submission.created_at).toLocaleDateString('en-US', {
                          timeZone: 'America/New_York',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        });

                        return (
                          <TableRow key={submission._id} hover>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, wordBreak: 'break-word' }}>
                              {submission.file_name}
                            </TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                              {addedDate}
                            </TableCell>
                            <TableCell align="center">
                              <Tooltip title="View">
                                <IconButton
                                  size="small"
                                  onClick={() => handleViewSubmission(submission)}
                                  sx={{
                                    color: theme.palette.primary.main,
                                    '&:hover': {
                                      backgroundColor: theme.palette.primary.light,
                                      color: theme.palette.primary.dark,
                                    },
                                  }}
                                >
                                  <Eye size={18} />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                            <TableCell align="center">
                              <Tooltip title="Download">
                                <IconButton
                                  size="small"
                                  onClick={() => handleDownloadSubmission(submission)}
                                  sx={{
                                    color: theme.palette.primary.main,
                                    '&:hover': {
                                      backgroundColor: theme.palette.primary.light,
                                      color: theme.palette.primary.dark,
                                    },
                                  }}
                                >
                                  <Download size={18} />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        )}
      </Box>
    );
  };

  // Helper functions for Responses
  const getResponseTypeIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'interview':
        return <MessageCircle size={20} />;
      case 'phone screening':
        return <MessageCircle size={20} />;
      case 'assessment':
        return <FileText size={20} />;
      default:
        return <MessageCircle size={20} />;
    }
  };

  const getResponseTypeColor = (type: string): 'success' | 'error' | 'warning' | 'info' | 'default' => {
    switch (type?.toLowerCase()) {
      case 'interview':
        return 'success';
      case 'phone screening':
        return 'info';
      case 'assessment':
        return 'warning';
      default:
        return 'default';
    }
  };

  const formatResponseType = (type: string): string => {
    switch (type?.toLowerCase()) {
      case 'interview':
        return 'Interview';
      case 'phone screening':
        return 'Phone Screening';
      case 'assessment':
        return 'Assessment';
      default:
        return type || 'Response';
    }
  };

  const handleDownloadAttachment = (response: any) => {
    if (response.attachmentUrl) {
      const link = document.createElement('a');
      link.href = response.attachmentUrl;
      link.download = response.attachmentName || 'attachment';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const renderResponses = () => (
    <Box sx={{ 
      maxWidth: '1400px', 
      mx: 'auto', 
      width: '100%',
      p: { xs: 1.5, sm: 2, md: 3 }
    }}>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              fontWeight: 700,
              color: theme.palette.primary.main,
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 1, sm: 2 },
              fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2rem', lg: '2.125rem' },
              flexWrap: 'wrap'
            }}
          >
            <MessageCircle size={isMobile ? 24 : 28} style={{ minWidth: isMobile ? 24 : 28 }} />
            Responses for {userName}
          </Typography>
          <IconButton onClick={onClose} size="small">
            <X />
          </IconButton>
        </Box>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1, fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>
          View responses from companies
        </Typography>
      </Box>

      {loading ? (
        <Box sx={{ 
          textAlign: 'center', 
          py: { xs: 6, sm: 8 },
          color: 'text.secondary'
        }}>
          <CircularProgress size={isMobile ? 36 : 48} sx={{ mb: 2 }} />
          <Typography variant="h6" sx={{ mb: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Loading responses...
          </Typography>
          <Typography variant="body2" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
            Fetching your responses from the server
          </Typography>
        </Box>
      ) : error ? (
        <Box sx={{ 
          textAlign: 'center', 
          py: { xs: 6, sm: 8 }
        }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            <Typography variant="body1" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Failed to load responses
            </Typography>
            <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
              {error}
            </Typography>
          </Alert>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
            Please try again later or contact support if the issue persists.
          </Typography>
        </Box>
      ) : responses.length > 0 ? (
        <>
          {/* Mobile Card Layout */}
          {isMobile ? (
            <Stack spacing={1.5}>
              {responses.map((response: any) => (
                <Card
                  key={response._id}
                  elevation={2}
                  sx={{
                    borderRadius: 2,
                    '&:hover': {
                      boxShadow: 4,
                    },
                  }}
                >
                  <CardContent sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5, gap: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
                        <Building size={18} color={theme.palette.primary.main} />
                        <Typography 
                          variant="body1" 
                          sx={{ 
                            fontWeight: 600, 
                            fontSize: '0.875rem',
                            wordBreak: 'break-word'
                          }}
                        >
                          {response.companyName || 'Unknown Company'}
                        </Typography>
                      </Box>
                      <Chip
                        icon={getResponseTypeIcon(response.responseType)}
                        label={formatResponseType(response.responseType)}
                        color={getResponseTypeColor(response.responseType)}
                        size="small"
                        sx={{ fontWeight: 600, fontSize: '0.7rem', flexShrink: 0 }}
                      />
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}>
                      <Calendar size={14} color={theme.palette.text.secondary} />
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                        {dayjs(response.dateAdded || response.created_at).format('MMM DD, YYYY')}
                      </Typography>
                    </Box>

                    {response.attachmentUrl ? (
                      <Button
                        variant="outlined"
                        size="small"
                        fullWidth
                        startIcon={<Download size={16} />}
                        onClick={() => handleDownloadAttachment(response)}
                        sx={{
                          textTransform: 'none',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          py: 0.75
                        }}
                      >
                        Download Attachment
                      </Button>
                    ) : (
                      <Typography variant="body2" color="text.disabled" sx={{ fontSize: '0.75rem', textAlign: 'center', py: 1 }}>
                        No attachment available
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              ))}
            </Stack>
          ) : (
            /* Desktop Table Layout */
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{
                maxHeight: { xs: 'calc(95vh - 250px)', sm: 'calc(90vh - 200px)' },
                overflowY: 'auto',
                overflowX: 'auto',
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 2,
                '&::-webkit-scrollbar': {
                  width: '8px',
                },
                '&::-webkit-scrollbar-track': {
                  background: '#f1f1f1',
                  borderRadius: '10px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#888',
                  borderRadius: '10px',
                  '&:hover': {
                    background: '#555',
                  }
                },
              }}
            >
              <Table stickyHeader sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow>
                    <TableCell
                      sx={{
                        fontWeight: 700,
                        backgroundColor: theme.palette.grey[50],
                        borderBottom: `2px solid ${theme.palette.divider}`,
                        fontFamily: "Rotunda Regular, sans-serif",
                        fontSize: { sm: '0.875rem', md: '1rem' },
                        py: { sm: 1.25, md: 1.5 }
                      }}
                    >
                      Company
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 700,
                        backgroundColor: theme.palette.grey[50],
                        borderBottom: `2px solid ${theme.palette.divider}`,
                        fontFamily: "Rotunda Regular, sans-serif",
                        fontSize: { sm: '0.875rem', md: '1rem' },
                        py: { sm: 1.25, md: 1.5 }
                      }}
                    >
                      Response Type
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 700,
                        backgroundColor: theme.palette.grey[50],
                        borderBottom: `2px solid ${theme.palette.divider}`,
                        fontFamily: "Rotunda Regular, sans-serif",
                        fontSize: { sm: '0.875rem', md: '1rem' },
                        py: { sm: 1.25, md: 1.5 }
                      }}
                    >
                      Date
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 700,
                        backgroundColor: theme.palette.grey[50],
                        borderBottom: `2px solid ${theme.palette.divider}`,
                        fontFamily: "Rotunda Regular, sans-serif",
                        fontSize: { sm: '0.875rem', md: '1rem' },
                        py: { sm: 1.25, md: 1.5 }
                      }}
                    >
                      View Attachment
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {responses.map((response: any) => (
                    <TableRow
                      key={response._id}
                      sx={{
                        '&:hover': {
                          backgroundColor: theme.palette.action.hover,
                        },
                        '&:last-child td': {
                          borderBottom: 0,
                        },
                      }}
                    >
                      <TableCell sx={{ py: { sm: 1.25, md: 1.5 } }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Building size={16} color={theme.palette.text.secondary} />
                          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: { sm: '0.875rem', md: '1rem' } }}>
                            {response.companyName || 'Unknown Company'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: { sm: 1.25, md: 1.5 } }}>
                        <Chip
                          icon={getResponseTypeIcon(response.responseType)}
                          label={formatResponseType(response.responseType)}
                          color={getResponseTypeColor(response.responseType)}
                          size="small"
                          sx={{ fontWeight: 600, fontSize: { sm: '0.75rem', md: '0.875rem' } }}
                        />
                      </TableCell>
                      <TableCell sx={{ py: { sm: 1.25, md: 1.5 } }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Calendar size={14} color={theme.palette.text.secondary} />
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { sm: '0.875rem', md: '1rem' } }}>
                            {dayjs(response.dateAdded || response.created_at).format('MMM DD, YYYY')}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: { sm: 1.25, md: 1.5 } }}>
                        {response.attachmentUrl ? (
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<Download size={14} />}
                            onClick={() => handleDownloadAttachment(response)}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 600,
                              fontSize: { sm: '0.875rem', md: '1rem' }
                            }}
                          >
                            Download
                          </Button>
                        ) : (
                          <Typography variant="body2" color="text.disabled" sx={{ fontSize: { sm: '0.875rem', md: '1rem' } }}>
                            No attachment
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      ) : (
        <Box sx={{ 
          textAlign: 'center', 
          py: { xs: 6, sm: 8 },
          color: 'text.secondary'
        }}>
          <MessageCircle size={isMobile ? 36 : 48} style={{ opacity: 0.5, marginBottom: '16px' }} />
          <Typography variant="h6" sx={{ mb: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            No responses yet
          </Typography>
          <Typography variant="body2" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
            Responses from companies will appear here once they are received.
          </Typography>
        </Box>
      )}
    </Box>
  );

  return (
    <Box sx={{ 
      mt: 4, 
      width: '100%',
      maxWidth: '100%',
      mx: 'auto',
      p: 3,
      backgroundColor: 'white',
      borderRadius: 2,
      boxShadow: 2
    }}>
      {viewType === 'appliedJobs' && renderAppliedJobs()}
      {viewType === 'resumes' && renderResumes()}
      {viewType === 'submissions' && renderSubmissions()}
      {viewType === 'responses' && renderResponses()}

      {/* Resume View Modal */}
      <Dialog
        open={showResumeModal}
        onClose={handleCloseResumeModal}
        maxWidth="lg"
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: 3 },
            height: { xs: '100%', sm: '90vh' },
            maxHeight: { xs: '100%', sm: '90vh' },
            m: { xs: 0, sm: 2 },
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 1,
            borderBottom: '1px solid',
            borderColor: 'divider',
            fontWeight: 600,
            fontSize: { xs: '1rem', sm: '1.25rem' },
            '& > span': {
              flex: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            },
          }}
        >
          <span>{selectedResumeName}</span>
          <Button
            onClick={handleCloseResumeModal}
            sx={{ minWidth: 'auto', ml: 2 }}
            size="small"
          >
            Close
          </Button>
        </DialogTitle>
        <DialogContent
          sx={{
            p: { xs: 1, sm: 2 },
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {isLoadingResume ? (
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: { xs: 'calc(100vh - 120px)', sm: '500px' },
                gap: 2,
              }}
            >
              <CircularProgress size={48} />
              <Typography variant="body1" color="text.secondary">
                Loading resume...
              </Typography>
            </Box>
          ) : resumeLoadError ? (
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: { xs: 'calc(100vh - 120px)', sm: '500px' },
                gap: 2,
                p: 3,
                textAlign: 'center',
              }}
            >
              <FileText size={48} style={{ opacity: 0.5 }} />
              <Typography variant="h6" color="error">
                Failed to Load Resume
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {resumeLoadError}
              </Typography>
              {currentResumeItem && (
                <Button
                  variant="contained"
                  onClick={() => handleViewResume(currentResumeItem)}
                  sx={{ mt: 2 }}
                >
                  Try Again
                </Button>
              )}
            </Box>
          ) : selectedResumeUrl ? (
            <Box
              sx={{
                flex: 1,
                width: '100%',
                height: '100%',
                minHeight: { xs: 'calc(100vh - 120px)', sm: '500px' },
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
              }}
            >
              <iframe
                src={selectedResumeUrl}
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                }}
                title={selectedResumeName}
                allow="fullscreen; autoplay; encrypted-media"
              />
            </Box>
          ) : null}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

const UDC: React.FC = () => {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<UDCDashboardData | null>(null);
  const [activeView, setActiveView] = useState<'appliedJobs' | 'resumes' | 'submissions' | 'responses' | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [selectDropdownOpen, setSelectDropdownOpen] = useState(false);
  const [showSelectUserModal, setShowSelectUserModal] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Fetch data using React Query
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['udcDashboard'],
    queryFn: () => getUDCDashboardData(),
  });

  // Filter data based on search query
  const filteredData = useMemo(() => {
    if (!data) return [];
    
    const query = searchQuery.toLowerCase().trim();
    if (!query) return [];
    
    return data.filter((row: UDCDashboardData) => {
      return (
        row.userName.toLowerCase().includes(query) ||
        row.userEmail.toLowerCase().includes(query)
      );
    }).slice(0, 10); // Limit to 10 results for dropdown
  }, [data, searchQuery]);

  // Handle search input focus
  useEffect(() => {
    if (searchInputRef.current) {
      setAnchorEl(searchInputRef.current);
    }
  }, []);

  const open = Boolean(anchorEl) && searchQuery.length > 0 && filteredData.length > 0;

  const handleUserSelect = (user: UDCDashboardData) => {
    setSelectedUser(user);
    setSearchQuery(user.userName);
    setAnchorEl(null);
  };

  const handleSelectUserChange = (userId: string) => {
    const user = data?.find((u: UDCDashboardData) => u.userId === userId);
    if (user) {
      handleUserSelect(user);
      setSelectDropdownOpen(false);
    }
  };

  const handleViewAppliedJobs = () => {
    if (!selectedUser) {
      setShowSelectUserModal(true);
      return;
    }
    setActiveView('appliedJobs');
  };

  const handleViewResumes = () => {
    if (!selectedUser) {
      setShowSelectUserModal(true);
      return;
    }
    setActiveView('resumes');
  };

  const handleViewSubmissions = () => {
    if (!selectedUser) {
      setShowSelectUserModal(true);
      return;
    }
    setActiveView('submissions');
  };

  const handleViewResponses = () => {
    if (!selectedUser) {
      setShowSelectUserModal(true);
      return;
    }
    setActiveView('responses');
  };

  return (
    <Box sx={{ p: 3, maxWidth: '100%', backgroundColor: theme.palette.background.default, minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 700,
            color: theme.palette.primary.main,
            mb: 1,
          }}
        >
          UDC - User Dashboard Controls
        </Typography>
      </Box>

      {/* View Actions Row */}
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
        gap: { xs: 1.5, sm: 2 },
        maxWidth: '1200px',
        mx: 'auto'
      }}>
        <Tooltip 
          title="View the complete list of jobs applied on your behalf" 
          arrow 
          placement="top"
          slotProps={{
            tooltip: {
              sx: {
                fontSize: { xs: '0.8rem', sm: '0.9rem' },
                padding: { xs: '8px 12px', sm: '12px 16px' },
                maxWidth: { xs: '250px', sm: '400px' },
                lineHeight: 1.5
              }
            }
          }}
        >
          <Button
            variant="contained"
            startIcon={<Briefcase size={18} style={{ width: '18px', height: '18px' }} />}
            onClick={handleViewAppliedJobs}
            sx={{
              py: { xs: 2, sm: 3 },
              px: { xs: 1.5, sm: 2 },
              borderRadius: 2,
              background: theme.palette.primary.main,
              border: `1px solid ${theme.palette.primary.main}`,
              color: 'white',
              fontWeight: 600,
              fontSize: { xs: '0.75rem', sm: '0.85rem' },
              textTransform: 'none',
              justifyContent: 'center',
              minHeight: { xs: '56px', sm: '64px' },
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
              '&:hover': {
                background: theme.palette.primary.dark,
                transform: 'translateY(-3px)',
                boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                borderColor: theme.palette.primary.dark,
              },
              '& .MuiButton-startIcon': {
                marginRight: { xs: 0.5, sm: 1 }
              }
            }}
          >
            View Applied Jobs
          </Button>
        </Tooltip>
        
        <Tooltip 
          title="View and download the resumes we use to apply for jobs on your behalf." 
          arrow 
          placement="top"
          slotProps={{
            tooltip: {
              sx: {
                fontSize: { xs: '0.8rem', sm: '0.9rem' },
                padding: { xs: '8px 12px', sm: '12px 16px' },
                maxWidth: { xs: '250px', sm: '400px' },
                lineHeight: 1.5
              }
            }
          }}
        >
          <Button
            variant="contained"
            startIcon={<FileText size={18} style={{ width: '18px', height: '18px' }} />}
            onClick={handleViewResumes}
            sx={{
              py: { xs: 2, sm: 3 },
              px: { xs: 1.5, sm: 2 },
              borderRadius: 2,
              background: theme.palette.primary.main,
              border: `1px solid ${theme.palette.primary.main}`,
              color: 'white',
              fontWeight: 600,
              fontSize: { xs: '0.75rem', sm: '0.85rem' },
              textTransform: 'none',
              justifyContent: 'center',
              minHeight: { xs: '56px', sm: '64px' },
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
              '&:hover': {
                background: theme.palette.primary.dark,
                transform: 'translateY(-3px)',
                boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                borderColor: theme.palette.primary.dark,
              },
              '& .MuiButton-startIcon': {
                marginRight: { xs: 0.5, sm: 1 }
              }
            }}
          >
            View Resumes
          </Button>
        </Tooltip>
        
        <Tooltip 
          title="View uploaded screenshots and submission proofs" 
          arrow 
          placement="top"
          slotProps={{
            tooltip: {
              sx: {
                fontSize: { xs: '0.8rem', sm: '0.9rem' },
                padding: { xs: '8px 12px', sm: '12px 16px' },
                maxWidth: { xs: '250px', sm: '400px' },
                lineHeight: 1.5
              }
            }
          }}
        >
          <Button
            variant="contained"
            startIcon={<Image size={18} style={{ width: '18px', height: '18px' }} />}
            onClick={handleViewSubmissions}
            sx={{
              py: { xs: 2, sm: 3 },
              px: { xs: 1.5, sm: 2 },
              borderRadius: 2,
              background: theme.palette.primary.main,
              border: `1px solid ${theme.palette.primary.main}`,
              color: 'white',
              fontWeight: 600,
              fontSize: { xs: '0.75rem', sm: '0.85rem' },
              textTransform: 'none',
              justifyContent: 'center',
              minHeight: { xs: '56px', sm: '64px' },
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
              '&:hover': {
                background: theme.palette.primary.dark,
                transform: 'translateY(-3px)',
                boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                borderColor: theme.palette.primary.dark,
              },
              '& .MuiButton-startIcon': {
                marginRight: { xs: 0.5, sm: 1 }
              }
            }}
          >
            View Submissions
          </Button>
        </Tooltip>
        
        <Tooltip 
          title="View responses from companies including interviews, phone calls, and other communications" 
          arrow 
          placement="top"
          slotProps={{
            tooltip: {
              sx: {
                fontSize: { xs: '0.8rem', sm: '0.9rem' },
                padding: { xs: '8px 12px', sm: '12px 16px' },
                maxWidth: { xs: '250px', sm: '400px' },
                lineHeight: 1.5
              }
            }
          }}
        >
          <Button
            variant="contained"
            startIcon={<MessageCircle size={18} style={{ width: '18px', height: '18px' }} />}
            onClick={handleViewResponses}
            sx={{
              py: { xs: 2, sm: 3 },
              px: { xs: 1.5, sm: 2 },
              borderRadius: 2,
              background: theme.palette.primary.main,
              border: `1px solid ${theme.palette.primary.main}`,
              color: 'white',
              fontWeight: 600,
              fontSize: { xs: '0.75rem', sm: '0.85rem' },
              textTransform: 'none',
              justifyContent: 'center',
              minHeight: { xs: '56px', sm: '64px' },
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
              '&:hover': {
                background: theme.palette.primary.dark,
                transform: 'translateY(-3px)',
                boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                borderColor: theme.palette.primary.dark,
              },
              '& .MuiButton-startIcon': {
                marginRight: { xs: 0.5, sm: 1 }
              }
            }}
          >
            View Responses
          </Button>
        </Tooltip>
      </Box>

      {/* Search Bar and Select User Dropdown */}
      <Box sx={{ 
        mt: 4, 
        maxWidth: '1200px', 
        mx: 'auto',
        position: 'relative',
        display: 'flex',
        gap: 2,
        flexDirection: { xs: 'column', sm: 'row' }
      }}>
        {/* Search Bar */}
        <TextField
          inputRef={searchInputRef}
          fullWidth
          variant="outlined"
          placeholder="Search user by name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => {
            if (searchInputRef.current) {
              setAnchorEl(searchInputRef.current);
            }
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search size={20} color={theme.palette.text.secondary} />
              </InputAdornment>
            ),
          }}
          sx={{
            flex: { xs: 1, sm: 2 },
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              backgroundColor: 'white !important',
              '&:hover': {
                backgroundColor: 'white !important',
              },
              '&.Mui-focused': {
                backgroundColor: 'white !important',
              },
              '& input': {
                backgroundColor: 'white !important',
                '&:-webkit-autofill': {
                  WebkitBoxShadow: '0 0 0 100px white inset !important',
                  WebkitTextFillColor: 'inherit',
                },
                '&:-webkit-autofill:hover': {
                  WebkitBoxShadow: '0 0 0 100px white inset !important',
                },
                '&:-webkit-autofill:focus': {
                  WebkitBoxShadow: '0 0 0 100px white inset !important',
                },
              },
              '&:hover fieldset': {
                borderColor: theme.palette.primary.main,
              },
              '&.Mui-focused fieldset': {
                borderColor: theme.palette.primary.main,
                borderWidth: 2,
              },
            },
          }}
        />

        {/* Select User Dropdown */}
        <FormControl 
          fullWidth 
          variant="outlined"
          sx={{ 
            flex: { xs: 1, sm: 1 },
            minWidth: { xs: '100%', sm: '250px' }
          }}
        >
          <InputLabel id="select-user-label">
            Select User
          </InputLabel>
          <Select
            labelId="select-user-label"
            id="select-user"
            value={selectedUser?.userId || ''}
            onChange={(e) => handleSelectUserChange(e.target.value)}
            onOpen={() => setSelectDropdownOpen(true)}
            onClose={() => setSelectDropdownOpen(false)}
            open={selectDropdownOpen}
            label="Select User"
            displayEmpty
            renderValue={(value) => {
              if (!value) return '';
              const user = data?.find((u: UDCDashboardData) => u.userId === value);
              return user ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <User size={18} />
                  <span>{user.userName}</span>
                </Box>
              ) : '';
            }}
            IconComponent={() => <ChevronDown size={20} style={{ marginRight: 8, color: theme.palette.text.secondary }} />}
            sx={{
              borderRadius: 2,
              backgroundColor: 'white',
              '& .MuiSelect-select': {
                display: 'flex',
                alignItems: 'center',
              },
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: theme.palette.divider,
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: theme.palette.primary.main,
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: theme.palette.primary.main,
                borderWidth: 2,
              },
            }}
            MenuProps={{
              PaperProps: {
                sx: {
                  maxHeight: 400,
                  borderRadius: 2,
                  mt: 1,
                  boxShadow: 4,
                }
              }
            }}
          >
            {isLoading ? (
              <MenuItem disabled>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%', justifyContent: 'center', py: 2 }}>
                  <CircularProgress size={20} />
                  <Typography variant="body2" color="text.secondary">
                    Loading users...
                  </Typography>
                </Box>
              </MenuItem>
            ) : isError ? (
              <MenuItem disabled>
                <Typography variant="body2" color="error" sx={{ p: 2, textAlign: 'center' }}>
                  Error loading users
                </Typography>
              </MenuItem>
            ) : !data || data.length === 0 ? (
              <MenuItem disabled>
                <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
                  No subscribed users found
                </Typography>
              </MenuItem>
            ) : (
              data.map((user: UDCDashboardData) => (
                <MenuItem 
                  key={user.userId} 
                  value={user.userId}
                  sx={{
                    py: 1.5,
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    '&:last-child': {
                      borderBottom: 'none',
                    },
                    '&:hover': {
                      backgroundColor: theme.palette.action.hover,
                    },
                  }}
                >
                  <Box sx={{ width: '100%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                      <Typography variant="body1" sx={{ fontWeight: 600, flex: 1, minWidth: 0 }}>
                        {user.userName}
                      </Typography>
                      <Chip
                        label={user.subscription}
                        size="small"
                        color={
                          user.subscription === 'Premium' || user.subscription === 'Premium Plan' ? 'primary' :
                          user.subscription === 'Essentials' ? 'success' :
                          user.subscription === 'Elite' ? 'info' :
                          'default'
                        }
                        sx={{ height: 20, fontSize: '0.7rem' }}
                      />
                      <Chip
                        label={user.status === 'active' ? 'Active' : 'Inactive'}
                        size="small"
                        color={user.status === 'active' ? 'success' : 'default'}
                        sx={{ height: 20, fontSize: '0.7rem' }}
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                      {user.userEmail}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem', display: 'block', mt: 0.5 }}>
                      {user.totalJobsApplied} jobs applied
                    </Typography>
                  </Box>
                </MenuItem>
              ))
            )}
          </Select>
        </FormControl>

        {/* Dropdown Results */}
        {isLoading && searchQuery.length > 0 && (
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            py: 2,
            mt: 1,
            backgroundColor: 'white',
            borderRadius: 2,
            boxShadow: 2
          }}>
            <CircularProgress size={24} />
          </Box>
        )}

        {isError && searchQuery.length > 0 && (
          <Box sx={{ 
            p: 2, 
            textAlign: 'center',
            mt: 1,
            backgroundColor: 'white',
            borderRadius: 2,
            boxShadow: 2
          }}>
            <Typography color="error" variant="body2">
              Error loading data: {error instanceof Error ? error.message : 'Unknown error'}
            </Typography>
          </Box>
        )}

        <Popper
          open={open}
          anchorEl={anchorEl}
          placement="bottom-start"
          style={{ 
            width: anchorEl ? anchorEl.offsetWidth : 'auto',
            zIndex: 1300
          }}
        >
          <Paper
            sx={{
              width: '100%',
              maxHeight: 400,
              overflow: 'auto',
              mt: 0.5,
              boxShadow: 4,
              borderRadius: 2,
            }}
          >
            <List sx={{ p: 0 }}>
              {filteredData.length === 0 ? (
                <ListItem>
                  <ListItemText>
                    <Typography color="text.secondary" variant="body2">
                      No users found matching "{searchQuery}"
                    </Typography>
                  </ListItemText>
                </ListItem>
              ) : (
                filteredData.map((row: UDCDashboardData) => (
                  <ListItemButton
                    key={row.userId}
                    onClick={() => handleUserSelect(row)}
                    sx={{
                      borderBottom: `1px solid ${theme.palette.divider}`,
                      '&:hover': {
                        backgroundColor: theme.palette.action.hover,
                      },
                      '&:last-child': {
                        borderBottom: 'none',
                      },
                    }}
                  >
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {row.userName}
                          </Typography>
                          <Chip
                            label={row.subscription}
                            size="small"
                            color={
                              row.subscription === 'Premium' || row.subscription === 'Premium Plan' ? 'primary' :
                              row.subscription === 'Essentials' ? 'success' :
                              row.subscription === 'Elite' ? 'info' :
                              'default'
                            }
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                          <Chip
                            label={row.status === 'active' ? 'Active' : 'Inactive'}
                            size="small"
                            color={row.status === 'active' ? 'success' : 'default'}
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {row.userEmail}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Jobs Applied: {row.totalJobsApplied} • Last Login: {row.lastLogin ? dayjs(row.lastLogin).format('MMM DD, YYYY') : 'Never'}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItemButton>
                ))
              )}
            </List>
          </Paper>
        </Popper>
      </Box>

      {/* Content Area - Show selected view */}
      {selectedUser && activeView && (
        <UserDataView 
          userId={selectedUser.userId}
          userName={selectedUser.userName}
          viewType={activeView}
          onClose={() => setActiveView(null)}
        />
      )}

      {/* Select User Modal */}
      <Dialog
        open={showSelectUserModal}
        onClose={() => setShowSelectUserModal(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 1,
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            pb: 2,
            pt: 3,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: '50%',
              backgroundColor: theme.palette.warning.light,
              color: theme.palette.warning.main,
            }}
          >
            <AlertCircle size={24} />
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              fontWeight: 600,
              color: theme.palette.text.primary,
            }}
          >
            User Selection Required
          </Typography>
        </DialogTitle>
       
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={() => setShowSelectUserModal(false)}
            variant="contained"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              px: 3,
            }}
          >
            Got it
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UDC;
