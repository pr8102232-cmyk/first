import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  Button,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { useTheme } from '@mui/material/styles';
import { CheckCircle, XCircle, Calendar, ExternalLink, Clock, RefreshCw } from 'lucide-react';
import { useSelector } from 'react-redux';
import FirstStepUserHistoryService from '../../../firstStepServices/firstStepUserHistoryService';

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

interface HistoryTabProps {}

const HistoryTab: React.FC<HistoryTabProps> = () => {
  const theme = useTheme();
  const user = useSelector((state: any) => state.userInformation?.user);
  
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [historyData, setHistoryData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('');

  // Helper function to get user ID from multiple possible locations
  const getUserId = useCallback((userObj: any): string | undefined => {
    if (!userObj) return undefined;
    
    // Try multiple possible locations for the user ID
    // Check in priority order: user_id (primary), id, sub (Auth0), nested structures
    const tryGetId = (value: any): string | undefined => {
      if (value && typeof value === 'string' && value.trim()) {
        return value.trim();
      }
      return undefined;
    };
    
    const foundId = (
      tryGetId(userObj.user_id) ||
      tryGetId(userObj.id) ||
      tryGetId(userObj.sub) ||
      tryGetId(userObj.auth0_data?.user_id) ||
      tryGetId(userObj.auth0_data?.sub) ||
      tryGetId(userObj.db_user?.user_id)
    );
    
    if (!foundId) {
      console.warn('⚠️ HistoryTab: User ID not found. User object:', {
        user: userObj,
        keys: userObj ? Object.keys(userObj) : [],
        user_id: userObj?.user_id,
        id: userObj?.id,
        sub: userObj?.sub,
        auth0_data: userObj?.auth0_data,
        db_user: userObj?.db_user
      });
    }
    
    return foundId;
  }, []);

  // Memoize userId to react to user changes
  const userId = useMemo(() => getUserId(user), [user, getUserId]);

  const fetchHistory = useCallback(async () => {
    const currentUserId = getUserId(user);
    
    if (!currentUserId) {
      console.error('❌ HistoryTab: User ID not found in Redux store:', { 
        user, 
        userKeys: user ? Object.keys(user) : 'user is null',
        userValues: user ? {
          user_id: user.user_id,
          id: user.id,
          sub: user.sub,
          auth0_data: user.auth0_data,
          db_user: user.db_user
        } : null
      });
      setError('User not found - please refresh the page and try again');
      return;
    }

    console.log('🔄 HistoryTab: Fetching history for user:', currentUserId);
    setIsLoading(true);
    setError(null);

    try {
      const response = await FirstStepUserHistoryService.getUserHistory(currentUserId);
      const transformedData = FirstStepUserHistoryService.transformHistoryForUI(response);
      setHistoryData(transformedData);
      
      // Don't auto-select any date on initial load
    } catch (err: any) {
      console.error('❌ HistoryTab: Error fetching history:', err);
      setError(err.message || 'Failed to load history');
    } finally {
      setIsLoading(false);
    }
  }, [user, getUserId]);

  // Fetch history data when component mounts or user changes
  useEffect(() => {
    const currentUserId = getUserId(user);
    console.log('🔄 HistoryTab: useEffect triggered', { 
      hasUser: !!user, 
      userId: currentUserId,
      userKeys: user ? Object.keys(user) : []
    });
    
    if (currentUserId) {
      fetchHistory();
    } else {
      console.warn('⚠️ HistoryTab: User ID not available, skipping history fetch');
    }
  }, [user, fetchHistory, getUserId]);

  // Reset month and selected date when year changes
  useEffect(() => {
    if (selectedYear !== 'all') {
      setSelectedMonth('');
      setSelectedDate('');
    }
  }, [selectedYear]);

  // Reset selected date when month changes
  useEffect(() => {
    setSelectedDate('');
  }, [selectedMonth]);

  // Get submissions for selected date
  const getSubmissionsForDate = () => {
    if (!selectedDate || !historyData?.groupedByDate) {
      return [];
    }
    return historyData.groupedByDate[selectedDate] || [];
  };

  // Group dates by year and month
  const groupDatesByYearMonth = (dates: string[]) => {
    const grouped: { [key: string]: string[] } = {};
    
    dates.forEach(dateStr => {
      const date = new Date(dateStr);
      const year = date.getFullYear();
      const month = date.toLocaleString('en-US', { month: 'long' });
      const key = `${year}-${month}`;
      
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(dateStr);
    });
    
    return grouped;
  };

  const submissions = getSubmissionsForDate();
  const yearMonthGroups = historyData ? groupDatesByYearMonth(historyData.availableDates) : {};
  
  // Get available years (sorted newest first)
  const availableYears: string[] = historyData 
    ? (Array.from(new Set(historyData.availableDates.map((d: string) => new Date(d).getFullYear().toString()))) as string[])
        .sort((a, b) => parseInt(b) - parseInt(a)) 
    : [];
  
  // Get available months based on selected year (sorted chronologically)
  const availableMonths: string[] = historyData 
    ? (() => {
        const dates = selectedYear === 'all' 
          ? historyData.availableDates 
          : historyData.availableDates.filter((d: string) => new Date(d).getFullYear().toString() === selectedYear);
        
        interface MonthWithIndex {
          name: string;
          index: number;
        }
        
        const monthsWithIndex: MonthWithIndex[] = dates.map((d: string) => {
          const date = new Date(d);
          return {
            name: date.toLocaleString('en-US', { month: 'long' }),
            index: date.getMonth()
          };
        });
        
        // Remove duplicates and sort by month index
        const monthMap = new Map(monthsWithIndex.map((m) => [m.name, m]));
        const uniqueMonths = Array.from(monthMap.values()) as MonthWithIndex[];
        uniqueMonths.sort((a, b) => a.index - b.index);
        
        return uniqueMonths.map((m) => m.name);
      })()
    : [];
  
  // Filter yearMonthGroups based on selected year and month
  const filteredYearMonthGroups = Object.entries(yearMonthGroups).reduce((acc: any, [key, dates]) => {
    const [year, month] = key.split('-');
    
    if (selectedYear !== 'all' && year !== selectedYear) {
      return acc;
    }
    
    // Only show dates if a specific month is selected
    if (selectedMonth && month !== selectedMonth) {
      return acc;
    }
    
    // Don't show anything if no month is selected
    if (!selectedMonth) {
      return acc;
    }
    
    acc[key] = dates;
    return acc;
  }, {});

  if (isLoading) {
    return (
      <Box sx={{ p: 3, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
        <StyledCard sx={{ p: 6, background: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <CircularProgress size={50} thickness={4} />
            <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600 }}>
              Loading your job submission history...
            </Typography>
          </Box>
        </StyledCard>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
        <StyledCard sx={{ p: 4, background: 'white' }}>
          <Alert 
            severity="error" 
            sx={{ 
              borderRadius: 2,
              '& .MuiAlert-message': {
                width: '100%'
              }
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
              Error Loading History
            </Typography>
            <Typography variant="body2">
              {error}
            </Typography>
          </Alert>
        </StyledCard>
      </Box>
    );
  }

  if (!historyData || historyData.availableDates.length === 0) {
    return (
      <Box sx={{ p: 3, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
            <Box>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 700, 
                  color: theme.palette.text.primary, 
                  mb: 1 
                }}
              >
                Job Submission History
              </Typography>
              <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
                Track your job submissions and their acceptance status.
              </Typography>
            </Box>
            
            <Button
              variant="outlined"
              startIcon={<RefreshCw size={16} />}
              onClick={() => {
                console.log('🔄 Refreshing job submission history...');
                fetchHistory();
              }}
              disabled={isLoading}
              sx={{
                borderColor: theme.palette.primary.main,
                color: theme.palette.primary.main,
                '&:hover': {
                  borderColor: theme.palette.primary.dark,
                  backgroundColor: theme.palette.primary.main + '10'
                },
                '&:disabled': {
                  borderColor: theme.palette.grey[300],
                  color: theme.palette.grey[500]
                }
              }}
            >
              {isLoading ? 'Refreshing...' : 'Refresh History'}
            </Button>
          </Box>
        </Box>
        
        <StyledCard sx={{ p: 6, background: 'white', textAlign: 'center' }}>
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 600, 
              color: theme.palette.text.primary,
              mb: 2
            }}
          >
            No Submission History Yet
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Start adding jobs to see your submission history here!
          </Typography>
        </StyledCard>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, md: 4 } }}>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between', 
          alignItems: { xs: 'flex-start', sm: 'flex-start' }, 
          mb: 1,
          gap: { xs: 2, sm: 0 }
        }}>
          <Box sx={{ flex: 1 }}>
            <Typography 
              variant="h4" 
              sx={{ 
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700, 
                color: theme.palette.text.primary, 
                mb: 1,
                fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' }
              }}
            >
              Job Submission History
            </Typography>
            <Typography variant="body1" sx={{ color: theme.palette.text.secondary, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Track your job submissions and their acceptance status.
            </Typography>
          </Box>
          
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={16} />}
            onClick={() => {
              console.log('🔄 Refreshing job submission history...');
              fetchHistory();
            }}
            disabled={isLoading}
            sx={{
              borderColor: theme.palette.primary.main,
              color: theme.palette.primary.main,
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 1, sm: 1.5 },
              '&:hover': {
                borderColor: theme.palette.primary.dark,
                backgroundColor: theme.palette.primary.main + '10'
              },
              '&:disabled': {
                borderColor: theme.palette.grey[300],
                color: theme.palette.grey[500]
              }
            }}
          >
            {isLoading ? 'Refreshing...' : 'Refresh History'}
          </Button>
        </Box>
      </Box>

      {/* Split Layout: Left Date Selector, Right Data Display */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '500px 1fr' }, gap: { xs: 2, md: 4 } }}>
        {/* Left Side - Date Selector */}
        <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, background: 'white', height: 'fit-content', position: { lg: 'sticky' }, top: { lg: 20 } }}>
          <Typography 
            variant="h5"
            sx={{ 
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 700,
              mb: { xs: 2, md: 3 },
              fontSize: { xs: '1.25rem', sm: '1.5rem' },
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}
          >
            <Calendar size={20} style={{ minWidth: 20 }} />
            Select Date
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
            Select a Date (click to view submissions)
          </Typography>
          
          {/* Year and Month Filters */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 1.5, sm: 2 }, mb: 3 }}>
            <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 140 }, flex: 1 }}>
              <InputLabel>Year</InputLabel>
              <Select
                value={selectedYear}
                label="Year"
                onChange={(e) => setSelectedYear(e.target.value)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="all">All Years</MenuItem>
                {availableYears.map((year: string) => (
                  <MenuItem key={year} value={year}>
                    {year}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <FormControl size="small" sx={{ minWidth: 140, flex: 1 }}>
              <InputLabel>Month</InputLabel>
              <Select
                value={selectedMonth}
                label="Month"
                onChange={(e) => setSelectedMonth(e.target.value)}
                sx={{ borderRadius: 2 }}
                displayEmpty
              >
                <MenuItem value="">
                  <em></em>
                </MenuItem>
                {availableMonths.map((month: string) => (
                  <MenuItem key={month} value={month}>
                    {month}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
          
          {/* Custom Calendar Grid - Grouped by Year and Month */}
          <Box sx={{ mb: 3, maxHeight: 500, overflowY: 'auto' }}>
            {Object.entries(filteredYearMonthGroups).length === 0 ? (
              <Box sx={{ 
                p: 4, 
                textAlign: 'center',
                borderRadius: 2,
                backgroundColor: theme.palette.grey[50],
                border: `1px solid ${theme.palette.grey[200]}`
              }}>
                <Calendar size={48} color={theme.palette.text.disabled} style={{ marginBottom: 16 }} />
                <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                  {!selectedMonth ? 'Select a Month' : 'No dates found'}
                </Typography>
                <Typography variant="body2" color="text.disabled">
                  {!selectedMonth 
                    ? 'Please select a month from the dropdown above to view submission dates' 
                    : `No submissions for the selected ${selectedMonth}${selectedYear !== 'all' ? ` ${selectedYear}` : ''}`
                  }
                </Typography>
              </Box>
            ) : (
              Object.entries(filteredYearMonthGroups).map(([key, dates]) => {
              const [year, month] = key.split('-');
              
              return (
                <Box key={key} sx={{ mb: 3 }}>
                  {/* Year/Month Header */}
                  <Box
                    sx={{
                      mb: 2,
                      p: 1.5,
                      borderRadius: 2,
                      background: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.primary.light}08)`,
                      border: `1px solid ${theme.palette.primary.light}40`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}
                  >
                    <Calendar size={18} color={theme.palette.primary.main} />
                    <Typography 
                      variant="subtitle1" 
                      sx={{ 
                        fontWeight: 700, 
                        color: theme.palette.primary.main 
                      }}
                    >
                      {month} {year}
                    </Typography>
                    <Chip 
                      label={`${(dates as string[]).length} ${(dates as string[]).length === 1 ? 'date' : 'dates'}`}
                      size="small"
                      sx={{ 
                        ml: 'auto',
                        fontWeight: 600,
                        fontSize: '0.75rem'
                      }}
                    />
                  </Box>
                  
                  {/* Dates Grid */}
                  <Box
                    sx={{
                      display: 'grid', 
                      gridTemplateColumns: { xs: 'repeat(auto-fill, minmax(60px, 1fr))', sm: 'repeat(auto-fill, minmax(75px, 1fr))' },
                      gap: { xs: 1, sm: 1.2 },
                      p: { xs: 1.5, sm: 2 },
                      borderRadius: 2,
                      backgroundColor: theme.palette.grey[50],
                      border: `1px solid ${theme.palette.grey[200]}`
                    }}
                  >
                    {(dates as string[]).map((dateStr: string) => {
                      const date = new Date(dateStr);
                      const isSelected = selectedDate === dateStr;
                      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
                      const dayNumber = date.getDate();
                      
                      return (
                        <Button
                          key={dateStr}
                          onClick={() => setSelectedDate(dateStr)}
                          variant={isSelected ? "contained" : "outlined"}
                          sx={{
                            minHeight: { xs: 50, sm: 60 },
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: 0.3,
                            borderRadius: 2,
                            textTransform: 'none',
                            border: isSelected 
                              ? `2px solid ${theme.palette.primary.main}` 
                              : `2px solid ${theme.palette.grey[300]}`,
                            backgroundColor: isSelected 
                              ? theme.palette.primary.main 
                              : 'white',
                            color: isSelected 
                              ? 'white' 
                              : theme.palette.text.primary,
                            '&:hover': {
                              backgroundColor: isSelected 
                                ? theme.palette.primary.dark 
                                : theme.palette.primary.light + '30',
                              borderColor: theme.palette.primary.main,
                              transform: 'translateY(-2px)',
                              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                            },
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <Typography variant="caption" sx={{ 
                            fontSize: { xs: '0.5rem', sm: '0.6rem' },
                            fontWeight: 500,
                            opacity: isSelected ? 0.9 : 0.7
                          }}>
                            {dayName}
                          </Typography>
                          <Typography variant="h5" sx={{ 
                            fontWeight: 700,
                            lineHeight: 1,
                            fontSize: { xs: '1rem', sm: '1.3rem' }
                          }}>
                            {dayNumber}
                          </Typography>
                        </Button>
                      );
                    })}
                  </Box>
                </Box>
              );
            })
            )}
          </Box>

          {selectedDate && (
            <Box 
              sx={{ 
                p: 2.5, 
                borderRadius: 2, 
                background: `linear-gradient(135deg, ${theme.palette.primary.light}15, ${theme.palette.primary.light}08)`,
                border: `1px solid ${theme.palette.primary.light}40`
              }}
            >
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontWeight: 600 }}>
                Selected Date
              </Typography>
              <Typography variant="h6" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
                {FirstStepUserHistoryService.formatDate(selectedDate)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {submissions.length} submission{submissions.length !== 1 ? 's' : ''}
              </Typography>
            </Box>
          )}

          {/* Summary Info */}
          <Box sx={{ mt: 4, pt: 3, borderTop: `1px solid ${theme.palette.grey[200]}` }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mb: 2 }}>
              Overall Statistics
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">Total</Typography>
                <Chip 
                  label={historyData.summary.total} 
                  size="small" 
                  sx={{ 
                    fontWeight: 700,
                    minWidth: 45
                  }} 
                />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <CheckCircle size={16} color={theme.palette.success.main} />
                  <Typography variant="body2" color="text.secondary">Accepted</Typography>
                </Box>
                <Chip 
                  label={historyData.summary.accepted} 
                  size="small" 
                  color="success"
                  sx={{ 
                    fontWeight: 700,
                    minWidth: 45
                  }} 
                />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <XCircle size={16} color={theme.palette.error.main} />
                  <Typography variant="body2" color="text.secondary">Rejected</Typography>
                </Box>
                <Chip 
                  label={historyData.summary.rejected} 
                  size="small" 
                  color="error"
                  sx={{ 
                    fontWeight: 700,
                    minWidth: 45
                  }} 
                />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Clock size={16} color={theme.palette.warning.main} />
                  <Typography variant="body2" color="text.secondary">In Progress</Typography>
                </Box>
                <Chip 
                  label={historyData.summary.in_progress || 0} 
                  size="small" 
                  color="warning"
                  sx={{ 
                    fontWeight: 700,
                    minWidth: 45
                  }} 
                />
              </Box>
            </Box>
          </Box>
        </StyledCard>

        {/* Right Side - Submissions Table */}
        <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, background: 'white' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: { xs: 2, md: 3 } }}>
          <Typography 
            variant="h4"
            sx={{ 
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 700,
              fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' }
            }}
          >
            Job Submissions ({selectedDate && submissions.length > 0 ? submissions.length : 0})
          </Typography>
        </Box>
        
        {selectedDate && submissions.length > 0 ? (
          <TableContainer 
            component={Paper} 
            sx={{ 
              borderRadius: 2, 
              boxShadow: 'none', 
              border: `1px solid ${theme.palette.grey[200]}`,
              maxHeight: { xs: '500px', md: '700px' },
              overflow: 'auto',
              '&::-webkit-scrollbar': {
                width: '8px',
              },
              '&::-webkit-scrollbar-track': {
                background: theme.palette.grey[100],
                borderRadius: '4px',
              },
              '&::-webkit-scrollbar-thumb': {
                background: theme.palette.grey[400],
                borderRadius: '4px',
                '&:hover': {
                  background: theme.palette.grey[600],
                },
              },
            }}
          >
            <Table sx={{ minWidth: { xs: 600, sm: 650 } }} stickyHeader>
              <TableHead>
                <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' }, color: theme.palette.text.primary, py: { xs: 1, md: 1.5 } }}>URL</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' }, color: theme.palette.text.primary, py: { xs: 1, md: 1.5 } }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' }, color: theme.palette.text.primary, py: { xs: 1, md: 1.5 }, display: { xs: 'none', md: 'table-cell' } }}>Company</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' }, color: theme.palette.text.primary, py: { xs: 1, md: 1.5 } }}>Role</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' }, color: theme.palette.text.primary, py: { xs: 1, md: 1.5 }, display: { xs: 'none', lg: 'table-cell' } }}>Reason</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' }, color: theme.palette.text.primary, py: { xs: 1, md: 1.5 }, display: { xs: 'none', sm: 'table-cell' } }}>Time</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {submissions.map((submission: any, index: number) => (
                  <TableRow key={index} hover sx={{ '&:hover': { backgroundColor: theme.palette.grey[50] } }}>
                    <TableCell sx={{ py: { xs: 1, md: 2 } }}>
                      <Button
                        size="small"
                        startIcon={<ExternalLink size={14} />}
                        onClick={() => window.open(submission.url, '_blank')}
                        sx={{ 
                          textTransform: 'none',
                          fontSize: { xs: '0.75rem', sm: '0.875rem' },
                          fontWeight: 600,
                          px: { xs: 1, sm: 1.5 },
                          py: { xs: 0.5, sm: 0.5 }
                        }}
                      >
                        View Job
                      </Button>
                    </TableCell>
                    <TableCell align="center" sx={{ py: { xs: 1, md: 2 } }}>
                      <Chip
                        icon={
                          submission.status === 'accepted' ? <CheckCircle size={14} /> :
                          submission.status === 'rejected' ? <XCircle size={14} /> :
                          <Clock size={14} />
                        }
                        label={FirstStepUserHistoryService.formatStatus(submission.status)}
                        color={FirstStepUserHistoryService.getStatusColor(submission.status)}
                        size="small"
                        sx={{ 
                          fontWeight: 600,
                          fontSize: { xs: '0.7rem', sm: '0.8rem' },
                          height: { xs: 24, sm: 26 },
                          minWidth: { xs: 70, sm: 90 }
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: { xs: 1, md: 2 }, display: { xs: 'none', md: 'table-cell' } }}>
                      <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '0.95rem' } }}>
                        {submission.company}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: { xs: 1, md: 2 } }}>
                      <Typography variant="body1" sx={{ fontWeight: 700, color: theme.palette.text.primary, fontSize: { xs: '0.875rem', sm: '0.95rem' } }}>
                        {submission.role}
                      </Typography>
                      <Typography variant="caption" sx={{ display: { xs: 'block', md: 'none' }, color: 'text.secondary', mt: 0.5 }}>
                        {submission.company}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: { xs: 1, md: 2 }, display: { xs: 'none', lg: 'table-cell' } }}>
                      {submission.reason ? (
                        <Chip
                          label={submission.reason}
                          size="small"
                          sx={{
                            backgroundColor: theme.palette.error.main,
                            color: 'white',
                            fontWeight: 600,
                            fontSize: { xs: '0.7rem', sm: '0.75rem' },
                            height: { xs: 24, sm: 26 }
                          }}
                        />
                      ) : (
                        <Typography variant="body2" color="text.disabled">
                          —
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="center" sx={{ py: { xs: 1, md: 2 }, display: { xs: 'none', sm: 'table-cell' } }}>
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                        {new Date(submission.createdAt).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : selectedDate && submissions.length === 0 ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              No submissions found for {FirstStepUserHistoryService.formatDate(selectedDate)}
            </Typography>
            <Typography variant="body2" color="text.disabled">
              Try selecting a different date to view your submission history
            </Typography>
          </Box>
        ) : (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              Please select a date to view submissions
            </Typography>
            <Typography variant="body2" color="text.disabled">
              Use the date selector above to choose a date
            </Typography>
          </Box>
        )}
        </StyledCard>
      </Box>
    </Box>
  );
};

export default HistoryTab;
