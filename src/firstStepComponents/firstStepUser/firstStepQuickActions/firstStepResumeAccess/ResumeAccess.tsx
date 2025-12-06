import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  useTheme,
  Button,
  Alert,
  Stack,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useMediaQuery,
} from '@mui/material';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import utc from 'dayjs/plugin/utc';
import { ArrowLeft, Calendar, Crown, Eye, Download, FileText, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getUserResumesByDate, downloadResume } from '../../../../firstStepServices/firstStepResumeService';

dayjs.extend(isSameOrAfter);
dayjs.extend(utc);

interface ResumeItem {
  id: string;
  name: string;
  url: string;
  uploadDate: string;
  createdBy: string;
  createdAt: string;
  selectedDate: string;
  description?: string;
}

const ResumeAccess: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const userInformation = useSelector((state: any) => state.userInformation);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Premium subscription dates
  const premiumStartDate = dayjs(userInformation?.premiumSubscription?.startDate);
  const premiumEndDate = dayjs(userInformation?.premiumSubscription?.endDate);

  // State
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [resumeData, setResumeData] = useState<ResumeItem[]>([]);
  const [isLoadingResumes, setIsLoadingResumes] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [visibleItems, setVisibleItems] = useState(8);
  const [showContactDialog, setShowContactDialog] = useState(false);
  const itemsPerPage = 8;

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Check if date is selectable (not before premium start date)
  const isDateSelectable = (date: Dayjs): boolean => {
    if (!premiumStartDate || !premiumStartDate.isValid()) return false;
    return date.isSameOrAfter(premiumStartDate, 'day');
  };

  // Fetch resume data when date changes
  useEffect(() => {
    const fetchResumes = async () => {
      const userId = userInformation?.user?.user_id || userInformation?.user?.sub;

      if (selectedDate && userId) {
        setIsLoadingResumes(true);
        setResumeError(null);

        try {
          const dateString = selectedDate.format('YYYY-MM-DD');
          const result = await getUserResumesByDate(userId, dateString);

          if (result.success && result.resumes) {
            // Transform resume data
            const transformedResumes = result.resumes.map((resume: any) => ({
              id: resume._id,
              name: resume.resume_name,
              url: resume.resume_url,
              uploadDate: dayjs(resume.selected_date).utc().format('YYYY-MM-DD'),
              createdBy: resume.created_by,
              createdAt: resume.created_at,
              selectedDate: resume.selected_date,
              description: resume.description || ''
            }));
            setResumeData(transformedResumes);
          } else {
            setResumeError(result.error || 'Failed to fetch resumes');
            setResumeData([]);
          }
        } catch (err) {
          console.error('Error fetching resumes:', err);
          setResumeError('An unexpected error occurred');
          setResumeData([]);
        } finally {
          setIsLoadingResumes(false);
        }
      } else {
        setResumeData([]);
        setResumeError(null);
      }
    };

    fetchResumes();
  }, [selectedDate, userInformation?.user?.user_id, userInformation?.user?.sub]);

  // Get items for selected date
  const getItemsForDate = (date: Dayjs | null): ResumeItem[] => {
    if (!date) return [];
    const dateString = date.format('YYYY-MM-DD');
    return resumeData.filter((item) => item.uploadDate === dateString);
  };

  const selectedDateItems = getItemsForDate(selectedDate);
  const currentItems = selectedDateItems.slice(0, visibleItems);
  const hasMoreItems = visibleItems < selectedDateItems.length;

  // Reset visible items when date changes
  useEffect(() => {
    setVisibleItems(8);
  }, [selectedDate]);

  // Scroll handler for infinite loading
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current || !hasMoreItems) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;

    // Load more items when user scrolls to 80% of the content
    if (scrollPercentage > 0.8) {
      setVisibleItems((prev) => Math.min(prev + itemsPerPage, selectedDateItems.length));
    }
  }, [hasMoreItems, selectedDateItems.length]);

  // Event handlers
  const handleDateChange = (value: any) => {
    const date = value ? dayjs(value) : null;
    if (date && isDateSelectable(date)) {
      setSelectedDate(date);
    }
  };

  const handleViewItem = (item: ResumeItem) => {
    try {
      const newWindow = window.open(item.url, '_blank');
      if (!newWindow) {
        alert(`Resume: ${item.name}\nDescription: ${item.description || 'N/A'}\nUpload Date: ${item.uploadDate}\n\nPlease allow popups to view PDF files.`);
      }
    } catch (error) {
      alert(`Resume: ${item.name}\nDescription: ${item.description || 'N/A'}\nUpload Date: ${item.uploadDate}`);
    }
  };

  const handleDownloadItem = async (item: ResumeItem) => {
    try {
      const result = await downloadResume(item.id, item.name);

      if (!result.success) {
        alert(`Download failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Download error:', error);
      alert(`Download: ${item.name}\nDescription: ${item.description || 'N/A'}\nUpload Date: ${item.uploadDate}`);
    }
  };

  const handleContactClick = () => {
    setShowContactDialog(true);
  };

  const handleCloseDialog = () => {
    setShowContactDialog(false);
  };

  const handleSupportChannel = () => {
    window.open('mailto:support@firststep.com?subject=Support Request', '_blank');
    setShowContactDialog(false);
  };

  const handleWhatsAppGroup = () => {
    window.open('https://wa.me/1234567890', '_blank');
    setShowContactDialog(false);
  };

  const handleReportBug = () => {
    window.open('mailto:bugs@firststep.com?subject=Bug Report', '_blank');
    setShowContactDialog(false);
  };

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 80px)',
        background: theme.palette.mode === 'dark' ? '#020617' : '#f8fafc',
        p: { xs: 1.5, sm: 2, md: 3, lg: 4 },
      }}
    >
      <Box sx={{ maxWidth: '1400px', mx: 'auto' }}>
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

          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 }, mb: 1 }}>
            <FileText size={isMobile ? 24 : 32} color={theme.palette.primary.main} />
            <Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b',
                  mb: 0.5,
                  fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2rem', lg: '2.125rem' }
                }}
              >
                Resume Access
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: theme.palette.mode === 'dark' ? '#94a3b8' : '#64748b',
                  fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' }
                }}
              >
                Select a date to view resumes uploaded on that day
              </Typography>
            </Box>
          </Box>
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
                    {selectedDateItems.length} resumes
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

                <Alert
                  severity="info"
                  icon={<Crown size={20} />}
                  sx={{
                    mb: 3,
                    borderRadius: 2,
                    fontSize: '1rem',
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      mb: 0.5,
                      fontSize: '0.875rem',
                    }}
                  >
                    Premium Subscription Active
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontSize: '0.75rem' }}
                  >
                    Valid from {premiumStartDate?.format('MMM DD, YYYY')} to{' '}
                    {premiumEndDate?.format('MMM DD, YYYY')}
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
                      Resumes: {selectedDateItems.length}
                    </Typography>
                    {!isDateSelectable(selectedDate) && (
                      <Typography
                        variant="caption"
                        color="error"
                        sx={{
                          mt: 1,
                          display: 'block',
                          fontSize: '0.75rem',
                        }}
                      >
                        ⚠️ Date not available (before premium start date)
                      </Typography>
                    )}
                  </Box>
                )}

                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    bgcolor: 'warning.50',
                    borderRadius: 2,
                    border: `1px solid ${theme.palette.warning.light}`,
                  }}
                >
                  <Typography
                    variant="body2"
                    color="warning.dark"
                    sx={{
                      fontWeight: 600,
                      mb: 1,
                      fontSize: '0.875rem',
                    }}
                  >
                    Date Selection Rules:
                  </Typography>
                  <Typography
                    variant="caption"
                    color="warning.dark"
                    sx={{
                      display: 'block',
                      mb: 0.5,
                      fontSize: '0.75rem',
                    }}
                  >
                    • Cannot select dates before premium start ({premiumStartDate?.format('MMM DD, YYYY')})
                  </Typography>
                  <Typography
                    variant="caption"
                    color="warning.dark"
                    sx={{
                      display: 'block',
                      fontSize: '0.75rem',
                    }}
                  >
                    • Can select any date from premium start onwards (including past dates)
                  </Typography>
                </Box>
              </CardContent>
            </Card>

            {/* Support Section - Desktop Only */}
            <Box sx={{ mt: 3, display: { xs: 'none', md: 'block' } }}>
              <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden', width: '100%' }}>
                <CardContent sx={{ p: { sm: 1.5, md: 2 } }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Rotunda Regular, sans-serif",
                      fontWeight: 600,
                      mb: { sm: 1, md: 1.5 },
                      color: 'primary.main',
                      textAlign: 'center',
                      fontSize: { sm: '1rem', md: '1.1rem' },
                    }}
                  >
                    Need Help?
                  </Typography>

                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      gap: 1,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Button
                      variant="contained"
                      color="primary"
                      size="large"
                      onClick={handleContactClick}
                      sx={{
                        minWidth: '160px',
                        py: { sm: 1.25, md: 1.5 },
                        px: { sm: 2, md: 3 },
                        borderRadius: 3,
                        textTransform: 'none',
                        fontSize: { sm: '0.9rem', md: '1rem' },
                        fontWeight: 600,
                      }}
                    >
                      Contact
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Box>

          {/* Content Section - Mobile */}
          <Box sx={{ display: { xs: 'block', md: 'none' } }}>
            <Card elevation={3} sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                {isLoadingResumes ? (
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
                      Please wait while we fetch your resumes...
                    </Typography>
                  </Box>
                ) : resumeError ? (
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
                      {resumeError}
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
                ) : currentItems.length === 0 ? (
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
                        {currentItems.map((item) => (
                          <Card
                            key={item.id}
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
                                  {item.name}
                                </Typography>
                                {item.description && (
                                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                                    {item.description}
                                  </Typography>
                                )}
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                  Uploaded: {dayjs(item.uploadDate).format('MMMM DD, YYYY')}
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
                                  onClick={() => handleViewItem(item)}
                                  sx={{ 
                                    minWidth: { xs: 'auto', sm: '100px' },
                                    fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' },
                                    py: { xs: 0.75, sm: 1 },
                                    px: { xs: 1, sm: 2 },
                                    flex: { xs: 1, sm: 'none' },
                                    whiteSpace: 'nowrap'
                                  }}
                                  title={`View ${item.name}`}
                                >
                                  View
                                </Button>
                                <Button
                                  variant="contained"
                                  size="small"
                                  startIcon={<Download size={isMobile ? 14 : 16} />}
                                  onClick={() => handleDownloadItem(item)}
                                  sx={{ 
                                    minWidth: { xs: 'auto', sm: '120px' },
                                    fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' },
                                    py: { xs: 0.75, sm: 1 },
                                    px: { xs: 1, sm: 2 },
                                    flex: { xs: 1, sm: 'none' },
                                    whiteSpace: 'nowrap'
                                  }}
                                  title={`Download ${item.name}`}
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
                {isLoadingResumes ? (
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
                      Please wait while we fetch your resumes...
                    </Typography>
                  </Box>
                ) : resumeError ? (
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
                      {resumeError}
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
                ) : currentItems.length === 0 ? (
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
                        {currentItems.map((item) => (
                          <Card
                            key={item.id}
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
                                  {item.name}
                                </Typography>
                                {item.description && (
                                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                    {item.description}
                                  </Typography>
                                )}
                                <Typography variant="caption" color="text.secondary">
                                  Uploaded: {dayjs(item.uploadDate).format('MMMM DD, YYYY')}
                                </Typography>
                              </Box>
                              <Stack direction="row" spacing={1}>
                                <Button
                                  variant="outlined"
                                  size="small"
                                  startIcon={<Eye size={16} />}
                                  onClick={() => handleViewItem(item)}
                                  sx={{ minWidth: 'auto' }}
                                  title={`View ${item.name}`}
                                >
                                  View
                                </Button>
                                <Button
                                  variant="contained"
                                  size="small"
                                  startIcon={<Download size={16} />}
                                  onClick={() => handleDownloadItem(item)}
                                  sx={{ minWidth: 'auto' }}
                                  title={`Download ${item.name}`}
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

        {/* Contact Dialog */}
        <Dialog
          open={showContactDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              p: 1,
              m: { xs: 2, sm: 4 },
              maxHeight: { xs: '90vh', sm: 'auto' },
            },
          }}
        >
          <DialogTitle
            sx={{
              textAlign: 'center',
              fontFamily: "Rotunda Regular, sans-serif",
              fontWeight: 600,
              color: 'primary.main',
              pb: 1,
              fontSize: { xs: '1rem', sm: '1.25rem' },
              px: { xs: 2, sm: 3 },
              pt: { xs: 2, sm: 3 },
            }}
          >
            Choose Contact Method
          </DialogTitle>
          <DialogContent sx={{ px: { xs: 2, sm: 3 } }}>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<MessageCircle size={20} />}
                onClick={handleSupportChannel}
                sx={{
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '1rem',
                }}
              >
                Email Support
              </Button>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<MessageCircle size={20} />}
                onClick={handleWhatsAppGroup}
                sx={{
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '1rem',
                }}
              >
                WhatsApp Group
              </Button>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<MessageCircle size={20} />}
                onClick={handleReportBug}
                sx={{
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '1rem',
                }}
              >
                Report a Bug
              </Button>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
            <Button onClick={handleCloseDialog} fullWidth sx={{ textTransform: 'none' }}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default ResumeAccess;
