import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box, Typography, Card, CardContent, useTheme, Button, Alert, Stack, Paper, Chip, CircularProgress, useMediaQuery
} from '@mui/material';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import { Calendar, Crown, Eye, Briefcase, Building, MapPin, Clock } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { useAuth0 } from '@auth0/auth0-react';
import { fetchAppliedJobsWithDetails } from '../../../../firstStepStore/firstStepReducer';
import type { AppDispatch } from '../../../../firstStepStore/firstStepStore';

dayjs.extend(isSameOrAfter);

const AppliedJobs: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useAuth0();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  // Redux state
  const userInformation = useSelector((state: any) => state.userInformation);
  const backendAppliedJobs = useSelector((state: any) => state.userInformation?.userDashboard?.appliedJobs || []);
  const isLoadingJobs = useSelector((state: any) => state.userInformation?.userDashboard?.appliedJobsLoading || false);
  const jobsError = useSelector((state: any) => state.userInformation?.userDashboard?.appliedJobsError || null);

  // Local state
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs());
  const [visibleItems, setVisibleItems] = useState(8);
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set());
  
  const itemsPerPage = 8;
  
  // Premium subscription dates
  const premiumStartDate = userInformation?.premiumSubscription?.startDate 
    ? dayjs(userInformation.premiumSubscription.startDate) 
    : dayjs();
  const premiumEndDate = userInformation?.premiumSubscription?.endDate 
    ? dayjs(userInformation.premiumSubscription.endDate) 
    : dayjs().add(100, 'days');

  // Fetch applied jobs from Redux when date or user changes
  useEffect(() => {
    const userId = userInformation?.user?.user_id || 
                   userInformation?.user?.sub || 
                   userInformation?.user?.id ||
                   user?.sub;
    
    if (!selectedDate || !userId) {
      console.log('🔍 Skipping fetch - missing requirements:', { 
        hasSelectedDate: !!selectedDate,
        userId,
        userInfo: userInformation?.user
      });
      return;
    }

    if (!userInformation?.premiumSubscription) {
      console.log('ℹ️ User does not have premium subscription');
      return;
    }

    const dateStr = selectedDate.format('YYYY-MM-DD');
    
    console.log('🔄 Dispatching fetchAppliedJobsWithDetails Redux thunk:', { userId, appliedAt: dateStr });
    
    dispatch(fetchAppliedJobsWithDetails({ userId, appliedAt: dateStr }));
  }, [selectedDate, userInformation?.user?.user_id, userInformation?.user?.sub, userInformation?.user?.id, userInformation?.premiumSubscription, user?.sub, dispatch]);

  // Date selection logic
  const isDateSelectable = (date: Dayjs) => {
    return date.isSameOrAfter(premiumStartDate, 'day');
  };

  // Get jobs for selected date
  const getJobsForDate = (date: Dayjs | null) => {
    if (!date) return [];
    const dateString = date.format('YYYY-MM-DD');
    
    if (backendAppliedJobs && backendAppliedJobs.length > 0) {
      return backendAppliedJobs.filter((job: any) => {
        const jobDate = dayjs(job.applicationDate).format('YYYY-MM-DD');
        return jobDate === dateString;
      });
    }
    
    return [];
  };

  const selectedDateJobs = getJobsForDate(selectedDate);
  const currentItems = selectedDateJobs.slice(0, visibleItems);
  const hasMoreItems = visibleItems < selectedDateJobs.length;

  // Reset visible items and expanded descriptions when date changes
  useEffect(() => {
    setVisibleItems(8);
    setExpandedDescriptions(new Set());
  }, [selectedDate]);

  // Scroll handler for infinite loading
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current || !hasMoreItems) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;

    if (scrollPercentage > 0.8) {
      setVisibleItems(prev => Math.min(prev + itemsPerPage, selectedDateJobs.length));
    }
  }, [hasMoreItems, selectedDateJobs.length]);

  // Event handlers
  const handleDateChange = (value: any) => {
    const date = value ? dayjs(value) : null;
    if (date && isDateSelectable(date)) {
      setSelectedDate(date);
    }
  };

  const handleViewJob = (job: any) => {
    window.open(job.url, '_blank');
  };

  // Toggle description expansion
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

  // Truncate text helper
  const truncateText = (text: string, maxLength: number = 200) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Get status color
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

  // Render job card
  const renderJobCard = (job: any) => {
    const isExpanded = expandedDescriptions.has(job.id);
    const description = job.description || job.jobDescription || '';
    const shouldTruncate = description.length > 200;

    return (
      <Paper
        key={job.id}
        elevation={1}
        sx={{
          p: { xs: 1.5, sm: 2 },
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          '&:hover': {
            boxShadow: 3,
            borderColor: 'primary.main'
          }
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'flex-start' }, mb: 2, gap: { xs: 1, sm: 0 } }}>
          <Box sx={{ flex: 1, width: '100%' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              {job.position || job.name || job.title || job.jobTitle}
            </Typography>
            <Stack direction="row" spacing={2} sx={{ mb: 1, flexWrap: 'wrap', gap: { xs: 0.5, sm: 1 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Building size={14} />
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  {job.companyName || job.company || 'N/A'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <MapPin size={14} />
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  {job.location || 'Remote'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Clock size={14} />
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  {dayjs(job.applicationDate).format('MMM DD, YYYY')}
                </Typography>
              </Box>
            </Stack>
            {job.category && (
              <Chip
                label={job.category}
                size="small"
                sx={{ mr: 1, mb: 1 }}
                color="primary"
                variant="outlined"
              />
            )}
            {job.status && (
              <Chip
                label={job.status}
                size="small"
                color={getStatusColor(job.status)}
                sx={{ mb: 1 }}
              />
            )}
          </Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Eye size={14} />}
            onClick={() => handleViewJob(job)}
            sx={{ 
              minWidth: 'auto', 
              ml: { xs: 0, sm: 2 },
              mt: { xs: 1, sm: 0 },
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              width: { xs: '100%', sm: 'auto' }
            }}
            fullWidth={isMobile}
            title={`View job post for ${job.position || job.title}`}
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
                mb: 1,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}
            >
              {isExpanded ? description : truncateText(description, 200)}
            </Typography>
            {shouldTruncate && (
              <Button
                size="small"
                onClick={() => toggleDescription(job.id)}
                sx={{ 
                  mt: 0.5,
                  textTransform: 'none',
                  fontWeight: 600,
                  p: 0,
                  minWidth: 'auto'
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

  return (
    <Box sx={{ 
      maxWidth: '1400px', 
      mx: 'auto', 
      width: '100%',
      p: { xs: 2, sm: 3 }
    }}>
          {/* Page Header */}
          <Box sx={{ mb: { xs: 3, md: 4 } }}>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                color: theme.palette.primary.main,
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 1, sm: 2 },
                fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' }
              }}
            >
              <Briefcase size={28} style={{ minWidth: 28 }} />
              Applied Jobs
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Select a date to view jobs you applied to on that day
            </Typography>
          </Box>

          {/* Calendar and Content Layout */}
          <Box sx={{ 
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' },
            gap: { xs: 2, md: 4 }
          }}>
            {/* Calendar Section */}
            <Box>
              <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden' }}>
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Rotunda Regular, sans-serif",
                      fontWeight: 600,
                      mb: { xs: 2, md: 3 },
                      color: theme.palette.primary.main,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      fontSize: { xs: '1rem', sm: '1.25rem' }
                    }}
                  >
                    <Calendar size={20} style={{ minWidth: 20 }} />
                    Select Date
                  </Typography>

                  <Alert 
                    severity="info" 
                    icon={<Crown size={20} />}
                    sx={{ mb: 3, borderRadius: 2 }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                      Premium Subscription Active
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Valid from {premiumStartDate?.format('MMM DD, YYYY')} to {premiumEndDate?.format('MMM DD, YYYY')}
                    </Typography>
                  </Alert>
                  
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DateCalendar
                      value={selectedDate}
                      onChange={handleDateChange}
                      shouldDisableDate={(date: any) => !isDateSelectable(date)}
                      sx={{
                        '& .MuiPickersDay-root': {
                          borderRadius: 2,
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
                    <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Selected: {selectedDate.format('MMMM DD, YYYY')}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Jobs Applied: {selectedDateJobs.length}
                      </Typography>
                      {!isDateSelectable(selectedDate) && (
                        <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                          ⚠️ Date not available (before premium start date)
                        </Typography>
                      )}
                    </Box>
                  )}

                  <Box sx={{ mt: 3, p: 2, bgcolor: 'warning.50', borderRadius: 2, border: `1px solid ${theme.palette.warning.light}` }}>
                    <Typography variant="body2" color="warning.dark" sx={{ fontWeight: 600, mb: 1 }}>
                      Date Selection Rules:
                    </Typography>
                    <Typography variant="caption" color="warning.dark" sx={{ display: 'block', mb: 0.5 }}>
                      • Cannot select dates before premium start ({premiumStartDate?.format('MMM DD, YYYY')})
                    </Typography>
                    <Typography variant="caption" color="warning.dark" sx={{ display: 'block' }}>
                      • Can select any date from premium start onwards (including past dates)
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Box>

            {/* Jobs Content Section */}
            <Box>
              <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden', minHeight: { xs: 'auto', md: '1000px' } }}>
                <CardContent sx={{ p: { xs: 2, sm: 3 }, minHeight: { xs: 'auto', md: '980px' } }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Rotunda Regular, sans-serif",
                      fontWeight: 600,
                      mb: { xs: 2, md: 3 },
                      color: theme.palette.primary.main,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      fontSize: { xs: '1rem', sm: '1.25rem' },
                      flexWrap: 'wrap'
                    }}
                  >
                    <Briefcase size={20} style={{ minWidth: 20 }} />
                    {selectedDate ? `Jobs Applied on ${selectedDate.format('MMMM DD, YYYY')}` : 'Select a date to view applied jobs'}
                  </Typography>

                  {selectedDate && !isDateSelectable(selectedDate) && (
                    <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
                      <Typography variant="body2">
                        This date is not available for selection. Please choose a date on or after {premiumStartDate?.format('MMM DD, YYYY')}.
                      </Typography>
                    </Alert>
                  )}

                  {/* Loading state */}
                  {isLoadingJobs ? (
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
                        Fetching your applied jobs from the server
                      </Typography>
                    </Box>
                  ) : jobsError ? (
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
                          {jobsError}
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
                        maxHeight: { xs: '600px', md: '880px' },
                        overflowY: 'auto',
                        pr: 1,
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
};

export default AppliedJobs;
