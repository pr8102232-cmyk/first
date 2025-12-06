import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  CircularProgress,
  InputAdornment,
  useTheme,
  styled,
  Card,
  Collapse,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Search, ChevronDown, ChevronUp, Briefcase } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { getJACDashboardData, JACDashboardData } from '../../../firstStepServices/firstStepJACDashboardService';
import dayjs from 'dayjs';

// Styled Card Component matching SuperAdminDashboard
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

const FilterContainer = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
  gap: theme.spacing(2),
  padding: theme.spacing(3),
  backgroundColor: theme.palette.grey[50],
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

const JACDashboard: React.FC = () => {
  const theme = useTheme();
  
  // State for filters
  const [searchName, setSearchName] = useState('');
  const [subscriptionFilter, setSubscriptionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  
  // State for pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Fetch data using React Query
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['jacDashboard'],
    queryFn: () => getJACDashboardData(),
  });

  // Filter data based on filters
  const filteredData = React.useMemo(() => {
    if (!data) return [];
    
    return data.filter((row: JACDashboardData) => {
      const matchesName = row.userName.toLowerCase().includes(searchName.toLowerCase()) ||
                         row.userEmail.toLowerCase().includes(searchName.toLowerCase());
      const matchesSubscription = subscriptionFilter === 'all' || row.subscription === subscriptionFilter;
      const matchesStatus = statusFilter === 'all' || row.status === statusFilter;
      
      return matchesName && matchesSubscription && matchesStatus;
    });
  }, [data, searchName, subscriptionFilter, statusFilter]);

  // Pagination handlers
  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Get paginated data
  const paginatedData = React.useMemo(() => {
    const startIndex = page * rowsPerPage;
    return filteredData.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredData, page, rowsPerPage]);

  // Toggle row expansion
  const toggleRowExpansion = (userId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(userId)) {
      newExpanded.delete(userId);
    } else {
      newExpanded.add(userId);
    }
    setExpandedRows(newExpanded);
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
          JAC - Jobs Applied Control
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: theme.palette.text.secondary,
          }}
        >
          View all subscribed users and their applied jobs data with dates
        </Typography>
      </Box>

      {/* Main Content */}
      <StyledCard sx={{ p: 0 }}>
        {/* Filters */}
        <FilterContainer>
          {/* Search by Name */}
          <TextField
            label="Search by Name or Email"
            variant="outlined"
            fullWidth
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={20} />
                </InputAdornment>
              ),
            }}
          />

          {/* Subscription Type Filter */}
          <TextField
            select
            label="Subscription Type"
            value={subscriptionFilter}
            onChange={(e) => setSubscriptionFilter(e.target.value)}
            fullWidth
          >
            <MenuItem value="all">All Subscriptions</MenuItem>
            <MenuItem value="Essentials">Essentials</MenuItem>
            <MenuItem value="Elite">Elite</MenuItem>
            <MenuItem value="Premium">Premium</MenuItem>
            <MenuItem value="Premium Plan">Premium Plan</MenuItem>
          </TextField>

          {/* User Status Filter */}
          <TextField
            select
            label="User Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            fullWidth
          >
            <MenuItem value="all">All Status</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="inactive">Inactive</MenuItem>
          </TextField>
        </FilterContainer>

        {/* Table */}
        <Box sx={{ position: 'relative' }}>
          {isLoading && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                zIndex: 10,
              }}
            >
              <CircularProgress />
            </Box>
          )}

          {isError && (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="error">
                Error loading data: {error instanceof Error ? error.message : 'Unknown error'}
              </Typography>
            </Box>
          )}

          {!isLoading && !isError && (
            <>
              <TableContainer 
                component={Paper} 
                sx={{ 
                  borderRadius: 2, 
                  overflow: 'auto',
                  maxHeight: { xs: '400px', sm: '500px', md: '600px' },
                  '& .MuiTable-root': {
                    minWidth: { xs: '1000px', sm: 650 }
                  }
                }}
              >
                <Table>
                  <TableHead>
                    <TableRow sx={{ background: theme.palette.grey[50] }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' }, width: '50px' }}></TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Name</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Email</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Subscription</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }} align="center">Total Jobs Applied</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Last Login</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">
                            No data found for the selected filters
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedData.map((row: JACDashboardData) => {
                        const isExpanded = expandedRows.has(row.userId);
                        return (
                          <React.Fragment key={row.userId}>
                            <TableRow hover>
                              <TableCell>
                                <IconButton
                                  size="small"
                                  onClick={() => toggleRowExpansion(row.userId)}
                                  sx={{ p: 0.5 }}
                                >
                                  {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                </IconButton>
                              </TableCell>
                              <TableCell>
                                <Typography 
                                  variant="body2" 
                                  sx={{ 
                                    fontWeight: 600,
                                    color: theme.palette.text.primary
                                  }}
                                >
                                  {row.userName}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" color="text.secondary">
                                  {row.userEmail}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={row.subscription}
                                  size="small"
                                  color={
                                    row.subscription === 'Premium' || row.subscription === 'Premium Plan' ? 'primary' :
                                    row.subscription === 'Essentials' ? 'success' :
                                    row.subscription === 'Elite' ? 'info' :
                                    'default'
                                  }
                                  variant="filled"
                                  sx={{ 
                                    fontWeight: 500,
                                    minWidth: '90px'
                                  }}
                                />
                              </TableCell>
                              <TableCell 
                                align="center"
                                onClick={() => toggleRowExpansion(row.userId)}
                                sx={{
                                  cursor: 'pointer',
                                  '&:hover': {
                                    backgroundColor: theme.palette.action.hover,
                                  },
                                  transition: 'background-color 0.2s ease',
                                }}
                              >
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                  <Briefcase size={16} />
                                  <Typography variant="body2" fontWeight={600}>
                                    {row.totalJobsApplied}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2">
                                  {row.lastLogin ? dayjs(row.lastLogin).format('MMM DD, YYYY') : 'Never'}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={row.status === 'active' ? 'Active' : 'Inactive'}
                                  size="small"
                                  color={row.status === 'active' ? 'success' : 'default'}
                                  sx={{ fontWeight: 500 }}
                                />
                              </TableCell>
                            </TableRow>
                            {/* Expanded row showing applied jobs */}
                            <TableRow>
                              <TableCell colSpan={7} sx={{ py: 0, borderBottom: isExpanded ? '1px solid rgba(224, 224, 224, 1)' : 'none' }}>
                                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                  <Box sx={{ p: 3, backgroundColor: theme.palette.grey[50] }}>
                                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                                      Applied Jobs ({row.appliedJobs.length})
                                    </Typography>
                                    {row.appliedJobs.length === 0 ? (
                                      <Typography color="text.secondary">
                                        No jobs applied yet
                                      </Typography>
                                    ) : (
                                      <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 300, overflow: 'auto' }}>
                                        <Table size="small">
                                          <TableHead>
                                            <TableRow>
                                              <TableCell sx={{ fontWeight: 600 }}>Job ID</TableCell>
                                              <TableCell sx={{ fontWeight: 600 }}>Applied Date</TableCell>
                                            </TableRow>
                                          </TableHead>
                                          <TableBody>
                                            {row.appliedJobs.map((job, index) => (
                                              <TableRow key={index}>
                                                <TableCell>
                                                  <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                                    {job.jobId}
                                                  </Typography>
                                                </TableCell>
                                                <TableCell>
                                                  <Typography variant="body2">
                                                    {dayjs(job.appliedAt).format('MMM DD, YYYY HH:mm')}
                                                  </Typography>
                                                </TableCell>
                                              </TableRow>
                                            ))}
                                          </TableBody>
                                        </Table>
                                      </TableContainer>
                                    )}
                                  </Box>
                                </Collapse>
                              </TableCell>
                            </TableRow>
                          </React.Fragment>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination */}
              <TablePagination
                rowsPerPageOptions={[5, 10, 25, 50]}
                component="div"
                count={filteredData.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                sx={{
                  borderTop: `1px solid ${theme.palette.divider}`,
                }}
              />
            </>
          )}
        </Box>
      </StyledCard>
    </Box>
  );
};

export default JACDashboard;

