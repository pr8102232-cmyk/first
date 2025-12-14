import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box, Typography, Card, CardContent, useTheme, Button, Alert, Stack, Paper, Chip, CircularProgress, useMediaQuery, Tabs, Tab, TextField, InputAdornment
} from '@mui/material';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import { Calendar, Crown, Eye, Briefcase, Building, Clock, ArrowLeft, Search } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchAppliedJobsWithDetails, fetchAllAppliedJobsWithDetails } from '../../../../firstStepStore/firstStepReducer';
import type { AppDispatch } from '../../../../firstStepStore/firstStepStore';

dayjs.extend(isSameOrAfter);

const AppliedJobs: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  // Redux state
  const userInformation = useSelector((state: any) => state.userInformation);
  const backendAppliedJobs = useSelector((state: any) => state.userInformation?.userDashboard?.appliedJobs || []);
  const isLoadingJobs = useSelector((state: any) => state.userInformation?.userDashboard?.appliedJobsLoading || false);
  const jobsError = useSelector((state: any) => state.userInformation?.userDashboard?.appliedJobsError || null);

  // Local state
  const [activeTab, setActiveTab] = useState(0); // 0 = Date View, 1 = Company View
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs());
  const [visibleItems, setVisibleItems] = useState(8);
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set());
  const [companySearchTerm, setCompanySearchTerm] = useState('');
  const [visibleCompanyItems, setVisibleCompanyItems] = useState(8);
  
  const itemsPerPage = 8;
  
  // Premium subscription dates
  const premiumStartDate = userInformation?.premiumSubscription?.startDate 
    ? dayjs(userInformation.premiumSubscription.startDate) 
    : dayjs();
  const premiumEndDate = userInformation?.premiumSubscription?.endDate 
    ? dayjs(userInformation.premiumSubscription.endDate) 
    : dayjs().add(100, 'days');

  // Fetch applied jobs from Redux when date or user changes (Date View only)
  useEffect(() => {
    if (activeTab !== 0) return; // Only fetch for Date View

    const userId = userInformation?.user?.user_id || 
                   userInformation?.user?.sub || 
                   userInformation?.user?.id;
    
    if (!selectedDate || !userId) {
      return;
    }

    if (!userInformation?.premiumSubscription) {
      return;
    }

    const dateStr = selectedDate.format('YYYY-MM-DD');
    
    dispatch(fetchAppliedJobsWithDetails({ userId, appliedAt: dateStr }));
  }, [activeTab, selectedDate, userInformation?.user?.user_id, userInformation?.user?.sub, userInformation?.user?.id, userInformation?.premiumSubscription, dispatch]);

  // Fetch all applied jobs for Company View
  useEffect(() => {
    if (activeTab !== 1) return; // Only fetch for Company View

    const userId = userInformation?.user?.user_id || 
                   userInformation?.user?.sub || 
                   userInformation?.user?.id;
    
    if (!userId) {
      return;
    }

    if (!userInformation?.premiumSubscription) {
      return;
    }

    // Fetch ALL jobs (no date filter for company view)
    dispatch(fetchAllAppliedJobsWithDetails({ userId }));
  }, [activeTab, userInformation?.user?.user_id, userInformation?.user?.sub, userInformation?.user?.id, userInformation?.premiumSubscription, dispatch]);

  // Date selection logic
  const isDateSelectable = (date: Dayjs) => {
    return date.isSameOrAfter(premiumStartDate, 'day');
  };

  // Get jobs for selected date (Date View)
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

  // Get jobs filtered by company name (Company View)
  const getJobsByCompany = () => {
    if (!backendAppliedJobs || backendAppliedJobs.length === 0) return [];
    
    if (!companySearchTerm.trim()) {
      return backendAppliedJobs;
    }

    const searchLower = companySearchTerm.toLowerCase().trim();
    
    return backendAppliedJobs.filter((job: any) => {
      const companyName = (job.companyName || job.company || '').toLowerCase();
      return companyName.includes(searchLower);
    });
  };

  const selectedDateJobs = getJobsForDate(selectedDate);
  const companyFilteredJobs = getJobsByCompany();
  
  const currentItems = activeTab === 0 
    ? selectedDateJobs.slice(0, visibleItems)
    : companyFilteredJobs.slice(0, visibleCompanyItems);
  
  const hasMoreItems = activeTab === 0
    ? visibleItems < selectedDateJobs.length
    : visibleCompanyItems < companyFilteredJobs.length;

  // Reset visible items and expanded descriptions when date changes
  useEffect(() => {
    setVisibleItems(8);
    setExpandedDescriptions(new Set());
  }, [selectedDate]);

  // Reset visible items and expanded descriptions when company search changes
  useEffect(() => {
    setVisibleCompanyItems(8);
    setExpandedDescriptions(new Set());
  }, [companySearchTerm]);

  // Reset when switching tabs
  useEffect(() => {
    setExpandedDescriptions(new Set());
    if (activeTab === 0) {
      setVisibleItems(8);
    } else {
      setVisibleCompanyItems(8);
    }
  }, [activeTab]);

  // Scroll handler for infinite loading
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current || !hasMoreItems) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;

    if (scrollPercentage > 0.8) {
      if (activeTab === 0) {
        setVisibleItems(prev => Math.min(prev + itemsPerPage, selectedDateJobs.length));
      } else {
        setVisibleCompanyItems(prev => Math.min(prev + itemsPerPage, companyFilteredJobs.length));
      }
    }
  }, [hasMoreItems, selectedDateJobs.length, companyFilteredJobs.length, activeTab]);

  // Event handlers
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleDateChange = (value: any) => {
    const date = value ? dayjs(value) : null;
    if (date && isDateSelectable(date)) {
      setSelectedDate(date);
    }
  };

  const handleCompanySearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCompanySearchTerm(event.target.value);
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
                  {dayjs(job.applicationDate).format('MMM DD, YYYY')}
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
                onClick={() => toggleDescription(job.id)}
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

  return (
    <Box sx={{ 
      maxWidth: '1400px', 
      mx: 'auto', 
      width: '100%',
      p: { xs: 1.5, sm: 2, md: 3 }
    }}>
          {/* Header */}
          <Box sx={{ mb: { xs: 3, sm: 4 } }}>
            <Button
              startIcon={<ArrowLeft size={isMobile ? 18 : 20} />}
              onClick={() => navigate('/dashboard')}
              sx={{
                mb: { xs: 1.5, sm: 2 },
                color: theme.palette.mode === 'dark' ? '#94a3b8' : '#475569',
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                fontWeight: 500,
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: 'transparent',
                  color: theme.palette.primary.main,
                },
              }}
            >
              Back to Dashboard
            </Button>
          </Box>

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
                fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2rem', lg: '2.125rem' },
                flexWrap: 'wrap'
              }}
            >
              <Briefcase size={isMobile ? 24 : 28} style={{ minWidth: isMobile ? 24 : 28 }} />
              Applied Jobs
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1, fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' } }}>
              {activeTab === 0 
                ? 'Select a date to view jobs you applied to on that day'
                : 'Search and view jobs by company name'}
            </Typography>
          </Box>

          {/* Tabs */}
          <Box sx={{ mb: { xs: 3, md: 4 }, borderBottom: 1, borderColor: 'divider' }}>
            <Tabs 
              value={activeTab} 
              onChange={handleTabChange}
              sx={{
                '& .MuiTab-root': {
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 600,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  textTransform: 'none',
                  minHeight: { xs: 42, sm: 48 },
                  px: { xs: 2, sm: 3 }
                },
                '& .Mui-selected': {
                  color: theme.palette.primary.main
                }
              }}
            >
              <Tab 
                label="Date View" 
                icon={<Calendar size={isMobile ? 16 : 18} />}
                iconPosition="start"
              />
              <Tab 
                label="Company View" 
                icon={<Building size={isMobile ? 16 : 18} />}
                iconPosition="start"
              />
            </Tabs>
          </Box>

          {/* DATE VIEW - Calendar Section - Mobile: Top, Desktop: Side */}
          {activeTab === 0 && (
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
                    shouldDisableDate={(date: any) => !isDateSelectable(date)}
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
          )}

          {/* COMPANY VIEW - Search Section - Mobile */}
          {activeTab === 1 && (
            <Box sx={{ 
              mb: { xs: 2, lg: 0 },
              display: { xs: 'block', lg: 'none' }
            }}>
              <Card elevation={2} sx={{ borderRadius: 1.5 }}>
                <CardContent sx={{ 
                  p: { xs: 1.5, sm: 2 }, 
                  '&:last-child': { pb: { xs: 1.5, sm: 2 } }
                }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontFamily: "Rotunda Regular, sans-serif",
                      fontWeight: 600,
                      color: theme.palette.primary.main,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      mb: 1.5
                    }}
                  >
                    <Search size={16} />
                    Search by Company
                  </Typography>
                  
                  <TextField
                    fullWidth
                    placeholder="Search company name..."
                    value={companySearchTerm}
                    onChange={handleCompanySearchChange}
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search size={18} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      }
                    }}
                  />
                  
                  {companySearchTerm && (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', fontSize: '0.75rem' }}>
                      {companyFilteredJobs.length} {companyFilteredJobs.length === 1 ? 'job' : 'jobs'} found
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Box>
          )}

          {/* Jobs Content Section - Mobile */}
          {activeTab === 0 && (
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

                {selectedDate && !isDateSelectable(selectedDate) && activeTab === 0 && (
                  <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
                    <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                      This date is not available for selection. Please choose a date on or after {premiumStartDate?.format('MMM DD, YYYY')}.
                    </Typography>
                  </Alert>
                )}

                {/* Loading state */}
                {isLoadingJobs ? (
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
                      Fetching your applied jobs from the server
                    </Typography>
                  </Box>
                ) : jobsError ? (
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
                        {jobsError}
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
                      // Hide scrollbar but keep scrollable behavior
                      '&::-webkit-scrollbar': {
                        display: 'none',
                        width: 0,
                      },
                      scrollbarWidth: 'none', // Firefox
                      msOverflowStyle: 'none', // IE and Edge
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
          )}

          {/* COMPANY VIEW - Jobs Content Section - Mobile */}
          {activeTab === 1 && (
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
                    <Building size={isMobile ? 18 : 20} style={{ minWidth: isMobile ? 18 : 20 }} />
                    <Box component="span" sx={{ wordBreak: 'break-word' }}>
                      {companySearchTerm ? `Companies matching "${companySearchTerm}"` : 'All Applied Jobs'}
                    </Box>
                  </Typography>

                  {/* Loading state */}
                  {isLoadingJobs ? (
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
                        Fetching your applied jobs from the server
                      </Typography>
                    </Box>
                  ) : jobsError ? (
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
                          {jobsError}
                        </Typography>
                      </Alert>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                        Please try searching again or contact support if the issue persists.
                      </Typography>
                    </Box>
                  ) : companyFilteredJobs.length > 0 ? (
                    /* Jobs list */
                    <Box
                      ref={scrollContainerRef}
                      onScroll={handleScroll}
                      sx={{
                        maxHeight: { xs: '500px', sm: '600px' },
                        overflowY: 'auto',
                        pr: { xs: 0.5, sm: 1 },
                        // Hide scrollbar but keep scrollable behavior
                        '&::-webkit-scrollbar': {
                          display: 'none',
                          width: 0,
                        },
                        scrollbarWidth: 'none', // Firefox
                        msOverflowStyle: 'none', // IE and Edge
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
                      <Building size={isMobile ? 36 : 48} style={{ opacity: 0.5, marginBottom: '16px' }} />
                      <Typography variant="h6" sx={{ mb: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                        No jobs found
                      </Typography>
                      <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                        {companySearchTerm 
                          ? `No jobs found for companies matching "${companySearchTerm}"`
                          : 'Start searching by company name to view applied jobs'}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Box>
          )}

          {/* DATE VIEW - Calendar and Content Layout - Desktop */}
          {activeTab === 0 && (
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

                  <Alert 
                    severity="info" 
                    icon={<Crown size={20} />}
                    sx={{ 
                      mb: 3, 
                      borderRadius: 2,
                      fontSize: '0.875rem'
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, fontSize: '0.875rem' }}>
                      Premium Subscription Active
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                      Valid from {premiumStartDate?.format('MMM DD, YYYY')} to {premiumEndDate?.format('MMM DD, YYYY')}
                    </Typography>
                  </Alert>
                  
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DateCalendar
                      value={selectedDate}
                      onChange={handleDateChange}
                      shouldDisableDate={(date: any) => !isDateSelectable(date)}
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
                      {!isDateSelectable(selectedDate) && (
                        <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block', fontSize: '0.75rem' }}>
                          ⚠️ Date not available (before premium start date)
                        </Typography>
                      )}
                    </Box>
                  )}

                  <Box sx={{ 
                    mt: 3, 
                    p: 2, 
                    bgcolor: 'warning.50', 
                    borderRadius: 2, 
                    border: `1px solid ${theme.palette.warning.light}` 
                  }}>
                    <Typography variant="body2" color="warning.dark" sx={{ fontWeight: 600, mb: 1, fontSize: '0.875rem' }}>
                      Date Selection Rules:
                    </Typography>
                    <Typography variant="caption" color="warning.dark" sx={{ display: 'block', mb: 0.5, fontSize: '0.75rem' }}>
                      • Cannot select dates before premium start ({premiumStartDate?.format('MMM DD, YYYY')})
                    </Typography>
                    <Typography variant="caption" color="warning.dark" sx={{ display: 'block', fontSize: '0.75rem' }}>
                      • Can select any date from premium start onwards (including past dates)
                    </Typography>
                  </Box>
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

                  {selectedDate && !isDateSelectable(selectedDate) && (
                    <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
                      <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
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
                        maxHeight: '880px',
                        overflowY: 'auto',
                        pr: 1,
                        // Hide scrollbar but keep scrollable behavior
                        '&::-webkit-scrollbar': {
                          display: 'none',
                          width: 0,
                        },
                        scrollbarWidth: 'none', // Firefox
                        msOverflowStyle: 'none', // IE and Edge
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
          )}

          {/* COMPANY VIEW - Search and Content Layout - Desktop */}
          {activeTab === 1 && (
            <Box sx={{ 
              display: { xs: 'none', lg: 'grid' },
              gridTemplateColumns: '1fr 2fr',
              gap: 4
            }}>
              {/* Search Section - Desktop */}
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
                      <Search size={20} style={{ minWidth: 20 }} />
                      Search by Company
                    </Typography>

                    <Alert 
                      severity="info" 
                      icon={<Crown size={20} />}
                      sx={{ 
                        mb: 3, 
                        borderRadius: 2,
                        fontSize: '0.875rem'
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, fontSize: '0.875rem' }}>
                        Premium Subscription Active
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                        Valid from {premiumStartDate?.format('MMM DD, YYYY')} to {premiumEndDate?.format('MMM DD, YYYY')}
                      </Typography>
                    </Alert>

                    <TextField
                      fullWidth
                      placeholder="Search company name..."
                      value={companySearchTerm}
                      onChange={handleCompanySearchChange}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Search size={20} />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        mb: 2,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          fontSize: '1rem'
                        }
                      }}
                    />

                    {companySearchTerm && (
                      <Box sx={{ 
                        mt: 3, 
                        p: 2, 
                        bgcolor: 'grey.50', 
                        borderRadius: 2 
                      }}>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem', mb: 0.5 }}>
                          Search Term: "{companySearchTerm}"
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                          Jobs Found: {companyFilteredJobs.length}
                        </Typography>
                      </Box>
                    )}

                    <Box sx={{ 
                      mt: 3, 
                      p: 2, 
                      bgcolor: 'info.50', 
                      borderRadius: 2, 
                      border: `1px solid ${theme.palette.info.light}` 
                    }}>
                      <Typography variant="body2" color="info.dark" sx={{ fontWeight: 600, mb: 1, fontSize: '0.875rem' }}>
                        Search Tips:
                      </Typography>
                      <Typography variant="caption" color="info.dark" sx={{ display: 'block', mb: 0.5, fontSize: '0.75rem' }}>
                        • Search is case-insensitive
                      </Typography>
                      <Typography variant="caption" color="info.dark" sx={{ display: 'block', mb: 0.5, fontSize: '0.75rem' }}>
                        • Partial matches included (e.g., "app" finds "Apple")
                      </Typography>
                      <Typography variant="caption" color="info.dark" sx={{ display: 'block', fontSize: '0.75rem' }}>
                        • Leave empty to see all jobs
                      </Typography>
                    </Box>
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
                      <Building size={20} style={{ minWidth: 20 }} />
                      <Box component="span" sx={{ wordBreak: 'break-word' }}>
                        {companySearchTerm ? `Companies matching "${companySearchTerm}"` : 'All Applied Jobs'}
                      </Box>
                    </Typography>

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
                          Please try searching again or contact support if the issue persists.
                        </Typography>
                      </Box>
                    ) : companyFilteredJobs.length > 0 ? (
                      /* Jobs list */
                      <Box
                        ref={scrollContainerRef}
                        onScroll={handleScroll}
                        sx={{
                          maxHeight: '880px',
                          overflowY: 'auto',
                          pr: 1,
                          // Hide scrollbar but keep scrollable behavior
                          '&::-webkit-scrollbar': {
                            display: 'none',
                            width: 0,
                          },
                          scrollbarWidth: 'none', // Firefox
                          msOverflowStyle: 'none', // IE and Edge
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
                        <Building size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
                        <Typography variant="h6" sx={{ mb: 1 }}>
                          No jobs found
                        </Typography>
                        <Typography variant="body2">
                          {companySearchTerm 
                            ? `No jobs found for companies matching "${companySearchTerm}"`
                            : 'Start searching by company name to view applied jobs'}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Box>
            </Box>
          )}
    </Box>
  );
};

export default AppliedJobs;
