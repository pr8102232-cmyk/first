import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Typography,
  Card,
  Button,
  Chip,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Snackbar,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
    selectUrl, 
    deselectUrl, 
    selectAllUrls, 
    deselectAllUrls,
    setUrlFilter,
    setUrlSearchQuery,
    setUrlProcessing,
    processUrls,
    completeUrlProcessing
} from '../../../firstStepStore/firstStepReducer';
import { 
    Search, 
    Filter, 
    ExternalLink, 
    Clock, 
    CheckCircle, 
    XCircle, 
    AlertTriangle,
    Play,
    Calendar,
    User,
    Tag,
  Building,
  RefreshCw
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';

interface JobURL {
    id: string;
    url: string;
    submittedBy: string;
    submittedAt: string;
    status: 'pending' | 'processing' | 'completed' | 'rejected';
    domain: string;
    title: string | null;
    company: string | null;
    description: string | null;
    category: string | null;
    isValid: boolean;
    validationErrors: string[];
    processedBy?: string;
    processedAt?: string;
    jobId?: string;
    completedAt?: string;
}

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

// Styled Table Row for URL items
const StyledTableRow = styled(TableRow)(() => ({
  '&:nth-of-type(odd)': {
    backgroundColor: 'rgba(248, 250, 252, 0.5)',
  },
  '&:hover': {
    backgroundColor: 'rgba(79, 179, 169, 0.08)',
    cursor: 'pointer',
  },
  '&.Mui-selected': {
    backgroundColor: 'rgba(79, 179, 169, 0.12)',
    '&:hover': {
      backgroundColor: 'rgba(79, 179, 169, 0.16)',
    },
  },
}));

const URLReviewDashboard: React.FC = () => {
  const theme = useTheme();
    const dispatch = useDispatch();
    const { urlReview } = useSelector((state: any) => state.userInformation);
    const { user } = useSelector((state: any) => state.userInformation);
    
    const [showFilters, setShowFilters] = useState(false);
    const [selectedAction, setSelectedAction] = useState<string>('');
  const [processingUrl, setProcessingUrl] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'warning' | 'info' });

    // Filter and search logic
    const filteredUrls = useMemo(() => {
    let filtered = urlReview?.pendingUrls || [];

        // Apply search filter
    if (urlReview?.searchQuery) {
            const query = urlReview.searchQuery.toLowerCase();
            filtered = filtered.filter((url: JobURL) => 
                url.url.toLowerCase().includes(query) ||
                url.domain.toLowerCase().includes(query) ||
                (url.title && url.title.toLowerCase().includes(query)) ||
                (url.company && url.company.toLowerCase().includes(query)) ||
                (url.category && url.category.toLowerCase().includes(query))
            );
        }

        // Apply status filter
    if (urlReview?.filterBy && urlReview.filterBy !== 'all') {
            filtered = filtered.filter((url: JobURL) => url.status === urlReview.filterBy);
        }

        return filtered;
  }, [urlReview?.pendingUrls, urlReview?.searchQuery, urlReview?.filterBy]);

    const handleSelectUrl = (urlId: string) => {
    if (urlReview?.selectedUrls?.includes(urlId)) {
            dispatch(deselectUrl(urlId));
        } else {
            dispatch(selectUrl(urlId));
        }
    };

    const handleSelectAll = () => {
    if (urlReview?.selectedUrls?.length === filteredUrls.length) {
            dispatch(deselectAllUrls());
        } else {
            dispatch(selectAllUrls());
        }
    };

    const handleBulkAction = async (action: string) => {
    if (!urlReview?.selectedUrls?.length) return;

        dispatch(setUrlProcessing(true));
        
        try {
            switch (action) {
                case 'process':
                    dispatch(processUrls({ 
                        urlIds: urlReview.selectedUrls, 
            processedBy: user?.user_id || 'current_user' 
                    }));
          setSnackbar({ open: true, message: `Processing ${urlReview.selectedUrls.length} URLs...`, severity: 'info' });
                    break;
                case 'reject':
                    urlReview.selectedUrls.forEach((urlId: string) => {
                        dispatch(completeUrlProcessing({ 
                            urlId, 
                            status: 'rejected' 
                        }));
                    });
          setSnackbar({ open: true, message: `Rejected ${urlReview.selectedUrls.length} URLs`, severity: 'warning' });
                    break;
                default:
                    break;
            }
        } catch (error) {
            console.error('Error performing bulk action:', error);
      setSnackbar({ open: true, message: 'Error performing action', severity: 'error' });
        } finally {
            dispatch(setUrlProcessing(false));
        }
    };

    const handleProcessUrl = async (urlId: string) => {
    setProcessingUrl(urlId);
        dispatch(setUrlProcessing(true));
        try {
            dispatch(processUrls({ 
                urlIds: [urlId], 
        processedBy: user?.user_id || 'current_user' 
            }));
            
            // Simulate job creation
            setTimeout(() => {
                const jobId = `JOB-${Math.random().toString(36).substr(2, 8)}`;
                dispatch(completeUrlProcessing({ 
                    urlId, 
                    jobId, 
                    status: 'completed' 
                }));
        setSnackbar({ open: true, message: `Job created successfully: ${jobId}`, severity: 'success' });
        setProcessingUrl(null);
            }, 2000);
        } catch (error) {
            console.error('Error processing URL:', error);
      setSnackbar({ open: true, message: 'Error processing URL', severity: 'error' });
      setProcessingUrl(null);
        } finally {
            dispatch(setUrlProcessing(false));
        }
    };

    const handleRejectUrl = (urlId: string) => {
        dispatch(completeUrlProcessing({ 
            urlId, 
            status: 'rejected' 
        }));
    setSnackbar({ open: true, message: 'URL rejected', severity: 'warning' });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending':
        return <Clock size={16} color={theme.palette.warning.main} />;
            case 'processing':
        return <Play size={16} color={theme.palette.info.main} />;
            case 'completed':
        return <CheckCircle size={16} color={theme.palette.success.main} />;
            case 'rejected':
        return <XCircle size={16} color={theme.palette.error.main} />;
            default:
        return <Clock size={16} color={theme.palette.grey[500]} />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending':
        return theme.palette.warning.main;
            case 'processing':
        return theme.palette.info.main;
            case 'completed':
        return theme.palette.success.main;
            case 'rejected':
        return theme.palette.error.main;
            default:
        return theme.palette.grey[500];
        }
    };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
    };

    return (
    <Box sx={{ p: 3, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
            {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontFamily: "Rotunda Regular, sans-serif",
            fontWeight: 700, 
            color: theme.palette.primary.main, 
            mb: 1 
          }}
        >
          URL Review Dashboard
        </Typography>
        <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
          Review and process job URLs submitted by users
        </Typography>
      </Box>

            {/* URL Processing Queue Stats */}
      <StyledCard sx={{ p: 4, mb: 4 }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: 3
          }}
        >
          URL Processing Queue
        </Typography>
        
        {/* URL Processing Stats */}
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' },
          gap: 3,
          mb: 4
        }}>
          <Box sx={{
            p: 3,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
            border: `1px solid ${theme.palette.warning.light}`,
            textAlign: 'center'
          }}>
            <Clock size={32} color={theme.palette.warning.main} style={{ margin: '0 auto 8px' }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.warning.dark, mb: 1 }}>
              {urlReview?.processingStats?.totalPending || 0}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.warning.dark }}>
              Pending URLs
            </Typography>
          </Box>

          <Box sx={{
            p: 3,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
            border: `1px solid ${theme.palette.success.light}`,
            textAlign: 'center'
          }}>
            <CheckCircle size={32} color={theme.palette.success.main} style={{ margin: '0 auto 8px' }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.success.dark, mb: 1 }}>
              {urlReview?.processingStats?.processedToday || 0}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.success.dark }}>
              Processed Today
            </Typography>
          </Box>

          <Box sx={{
            p: 3,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
            border: `1px solid ${theme.palette.info.light}`,
            textAlign: 'center'
          }}>
            <Calendar size={32} color={theme.palette.info.main} style={{ margin: '0 auto 8px' }} />
            <Typography variant="h6" sx={{ fontWeight: 700, color: theme.palette.info.dark, mb: 1 }}>
              {urlReview?.processingStats?.averageProcessingTime || '0 min'}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.info.dark }}>
              Avg. Processing Time
            </Typography>
          </Box>

          <Box sx={{
            p: 3,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)',
            border: `1px solid ${theme.palette.secondary.light}`,
            textAlign: 'center'
          }}>
            <CheckCircle size={32} color={theme.palette.secondary.main} style={{ margin: '0 auto 8px' }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.secondary.dark, mb: 1 }}>
              {urlReview?.processingStats?.successRate || 0}%
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.secondary.dark }}>
              Success Rate
            </Typography>
          </Box>
        </Box>

        {/* Recent Pending URLs */}
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.text.primary }}>
            Recent Pending URLs
          </Typography>
          <Box sx={{ 
            maxHeight: 300, 
            overflowY: 'auto',
            border: `1px solid ${theme.palette.grey[300]}`,
            borderRadius: 2
          }}>
            {urlReview?.pendingUrls?.slice(0, 5).map((url: any) => (
              <Box
                key={url.id}
                sx={{
                  p: 2,
                  borderBottom: `1px solid ${theme.palette.grey[200]}`,
                  '&:last-child': { borderBottom: 'none' },
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    {url.isValid ? (
                      <CheckCircle size={16} color={theme.palette.success.main} />
                    ) : (
                      <AlertTriangle size={16} color={theme.palette.error.main} />
                    )}
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {url.company || url.domain}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      - {url.title || 'Job Position'}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Tag size={14} />
                      <Typography variant="caption">{url.category}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <User size={14} />
                      <Typography variant="caption">{url.submittedBy}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Calendar size={14} />
                      <Typography variant="caption">
                        {new Date(url.submittedAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.secondary',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {url.url}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    label={url.status}
                    size="small"
                    sx={{
                      backgroundColor: url.status === 'pending' ? theme.palette.warning.light : 
                                      url.status === 'processing' ? theme.palette.info.light :
                                      url.status === 'completed' ? theme.palette.success.light :
                                      theme.palette.error.light,
                      color: url.status === 'pending' ? theme.palette.warning.dark : 
                             url.status === 'processing' ? theme.palette.info.dark :
                             url.status === 'completed' ? theme.palette.success.dark :
                             theme.palette.error.dark,
                      fontWeight: 600
                    }}
                  />
                  <Button
                    size="small"
                    startIcon={<ExternalLink size={14} />}
                    sx={{ minWidth: 'auto', px: 1 }}
                    onClick={() => window.open(url.url, '_blank')}
                  >
                    View
                  </Button>
                </Box>
              </Box>
            )) || (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Clock size={48} color={theme.palette.grey[400]} style={{ margin: '0 auto 16px' }} />
                <Typography variant="h6" sx={{ color: theme.palette.grey[600], mb: 1 }}>
                  No pending URLs
                </Typography>
                <Typography variant="body2" sx={{ color: theme.palette.grey[500] }}>
                  All URLs have been processed or no URLs are currently pending review.
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </StyledCard>

            {/* Controls */}
      <StyledCard sx={{ p: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 3, alignItems: { lg: 'center' } }}>
                    {/* Search */}
          <TextField
            fullWidth
                            placeholder="Search URLs, companies, titles..."
            value={urlReview?.searchQuery || ''}
                            onChange={(e) => dispatch(setUrlSearchQuery(e.target.value))}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={20} color={theme.palette.text.secondary} />
                </InputAdornment>
              ),
            }}
            sx={{
              maxWidth: { lg: 400 },
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              }
            }}
          />

                    {/* Filters and Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              startIcon={<Filter size={16} />}
                            onClick={() => setShowFilters(!showFilters)}
              sx={{
                borderColor: theme.palette.grey[400],
                color: theme.palette.text.primary,
                '&:hover': {
                  borderColor: theme.palette.primary.main,
                  backgroundColor: theme.palette.primary.light + '10'
                },
                borderRadius: 2,
                px: 3,
                py: 1,
                fontWeight: 600
              }}
            >
                            Filters
            </Button>

            {urlReview?.selectedUrls?.length > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                                    {urlReview.selectedUrls.length} selected
                </Typography>
                <FormControl size="small" sx={{ minWidth: 150 }}>
                  <InputLabel>Bulk Actions</InputLabel>
                  <Select
                                    value={selectedAction}
                    label="Bulk Actions"
                                    onChange={(e) => {
                                        setSelectedAction(e.target.value);
                                        if (e.target.value) {
                                            handleBulkAction(e.target.value);
                                            setSelectedAction('');
                                        }
                                    }}
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="process">Process Selected</MenuItem>
                    <MenuItem value="reject">Reject Selected</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            )}

            <Button
              variant="outlined"
              startIcon={<RefreshCw size={16} />}
              sx={{
                borderColor: theme.palette.secondary.main,
                color: theme.palette.secondary.main,
                '&:hover': {
                  borderColor: theme.palette.secondary.dark,
                  backgroundColor: theme.palette.secondary.light + '10'
                },
                borderRadius: 2,
                px: 3,
                py: 1,
                fontWeight: 600
              }}
            >
              Refresh
            </Button>
          </Box>
        </Box>

                {/* Filter Options */}
                {showFilters && (
          <Box sx={{ mt: 3, pt: 3, borderTop: `1px solid ${theme.palette.grey[200]}` }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {['all', 'pending', 'processing', 'completed', 'rejected'].map((filter) => (
                <Chip
                                    key={filter}
                  label={filter.charAt(0).toUpperCase() + filter.slice(1)}
                                    onClick={() => dispatch(setUrlFilter(filter))}
                  variant={urlReview?.filterBy === filter ? 'filled' : 'outlined'}
                  sx={{
                    backgroundColor: urlReview?.filterBy === filter ? theme.palette.primary.main : 'transparent',
                    color: urlReview?.filterBy === filter ? 'white' : theme.palette.text.primary,
                    borderColor: theme.palette.primary.main,
                    '&:hover': {
                      backgroundColor: urlReview?.filterBy === filter ? theme.palette.primary.dark : theme.palette.primary.light + '20'
                    },
                    fontWeight: 600,
                    borderRadius: 2
                  }}
                />
              ))}
            </Box>
          </Box>
        )}
      </StyledCard>

            {/* URL List */}
      <StyledCard>
        <Box sx={{ p: 3, borderBottom: `1px solid ${theme.palette.grey[200]}` }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Checkbox
              checked={filteredUrls.length > 0 && urlReview?.selectedUrls?.length === filteredUrls.length}
                                onChange={handleSelectAll}
              sx={{
                color: theme.palette.primary.main,
                '&.Mui-checked': {
                  color: theme.palette.primary.main,
                },
              }}
            />
            <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.text.primary }}>
              Select All
            </Typography>
            <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                            {filteredUrls.length} URLs found
            </Typography>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                <TableCell padding="checkbox"></TableCell>
                <TableCell sx={{ fontWeight: 600, color: theme.palette.text.primary }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600, color: theme.palette.text.primary }}>URL & Details</TableCell>
                <TableCell sx={{ fontWeight: 600, color: theme.palette.text.primary }}>Submitted By</TableCell>
                <TableCell sx={{ fontWeight: 600, color: theme.palette.text.primary }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 600, color: theme.palette.text.primary }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
                    {filteredUrls.map((url: JobURL) => (
                <StyledTableRow key={url.id}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={urlReview?.selectedUrls?.includes(url.id) || false}
                                    onChange={() => handleSelectUrl(url.id)}
                      sx={{
                        color: theme.palette.primary.main,
                        '&.Mui-checked': {
                          color: theme.palette.primary.main,
                        },
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                {getStatusIcon(url.status)}
                      <Chip
                        label={url.status}
                        size="small"
                        sx={{
                          backgroundColor: getStatusColor(url.status) + '20',
                          color: getStatusColor(url.status),
                          fontWeight: 600,
                          borderRadius: 2
                        }}
                      />
                                                {!url.isValid && (
                        <Chip
                          label="Invalid"
                          size="small"
                          icon={<AlertTriangle size={12} />}
                          sx={{
                            backgroundColor: theme.palette.error.light,
                            color: theme.palette.error.dark,
                            fontWeight: 600,
                            borderRadius: 2
                          }}
                        />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Button
                          size="small"
                          startIcon={<ExternalLink size={14} />}
                          onClick={() => window.open(url.url, '_blank')}
                          sx={{
                            color: theme.palette.primary.main,
                            textTransform: 'none',
                            fontWeight: 600,
                            p: 0,
                            minWidth: 'auto',
                            '&:hover': {
                              backgroundColor: 'transparent',
                              textDecoration: 'underline'
                            }
                          }}
                                                >
                                                    {url.url}
                        </Button>
                      </Box>
                                            {url.title && (
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: theme.palette.text.primary, mb: 0.5 }}>
                                                    {url.title}
                        </Typography>
                                            )}
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                                                {url.company && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Building size={12} color={theme.palette.text.secondary} />
                            <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
                                                        {url.company}
                            </Typography>
                          </Box>
                                                )}
                                                {url.category && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Tag size={12} color={theme.palette.text.secondary} />
                            <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
                                                        {url.category}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                                            {url.description && (
                        <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.4 }}>
                          {url.description.length > 100 ? `${url.description.substring(0, 100)}...` : url.description}
                        </Typography>
                      )}
                                            {url.validationErrors.length > 0 && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" sx={{ color: theme.palette.error.main, fontWeight: 600 }}>
                            Validation Errors:
                          </Typography>
                                                        {url.validationErrors.map((error, index) => (
                            <Typography key={index} variant="caption" sx={{ color: theme.palette.error.main, display: 'block' }}>
                              • {error}
                            </Typography>
                          ))}
                        </Box>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <User size={14} color={theme.palette.text.secondary} />
                      <Typography variant="body2" sx={{ color: theme.palette.text.primary, fontWeight: 500 }}>
                        {url.submittedBy}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Calendar size={14} color={theme.palette.text.secondary} />
                      <Typography variant="body2" sx={{ color: theme.palette.text.primary }}>
                        {formatDate(url.submittedAt)}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            {url.status === 'pending' && (
                                                <>
                          <Button
                            size="small"
                            variant="contained"
                                                        onClick={() => handleProcessUrl(url.id)}
                            disabled={urlReview?.isProcessing || processingUrl === url.id}
                            startIcon={<Play size={14} />}
                            sx={{
                              backgroundColor: theme.palette.primary.main,
                              '&:hover': { backgroundColor: theme.palette.primary.dark },
                              borderRadius: 2,
                              px: 2,
                              py: 0.5,
                              fontWeight: 600,
                              textTransform: 'none'
                            }}
                          >
                            {processingUrl === url.id ? 'Processing...' : 'Process'}
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                                                        onClick={() => handleRejectUrl(url.id)}
                            sx={{
                              borderColor: theme.palette.error.main,
                              color: theme.palette.error.main,
                              '&:hover': {
                                borderColor: theme.palette.error.dark,
                                backgroundColor: theme.palette.error.light + '10'
                              },
                              borderRadius: 2,
                              px: 2,
                              py: 0.5,
                              fontWeight: 600,
                              textTransform: 'none'
                            }}
                                                    >
                                                        Reject
                          </Button>
                                                </>
                                            )}
                                            {url.status === 'processing' && (
                        <Chip
                          label="Processing..."
                          size="small"
                          sx={{
                            backgroundColor: theme.palette.info.light,
                            color: theme.palette.info.dark,
                            fontWeight: 600,
                            borderRadius: 2
                          }}
                        />
                                            )}
                                            {url.status === 'completed' && url.jobId && (
                        <Chip
                          label={`Job: ${url.jobId}`}
                          size="small"
                          sx={{
                            backgroundColor: theme.palette.success.light,
                            color: theme.palette.success.dark,
                            fontWeight: 600,
                            borderRadius: 2
                          }}
                        />
                                            )}
                                            {url.status === 'rejected' && (
                        <Chip
                          label="Rejected"
                          size="small"
                          sx={{
                            backgroundColor: theme.palette.error.light,
                            color: theme.palette.error.dark,
                            fontWeight: 600,
                            borderRadius: 2
                          }}
                        />
                      )}
                    </Box>
                  </TableCell>
                </StyledTableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

                {filteredUrls.length === 0 && (
          <Box sx={{ p: 8, textAlign: 'center' }}>
            <Clock size={48} color={theme.palette.grey[400]} style={{ margin: '0 auto 16px' }} />
            <Typography variant="h6" sx={{ color: theme.palette.grey[600], mb: 1, fontWeight: 600 }}>
              No URLs found
            </Typography>
            <Typography variant="body2" sx={{ color: theme.palette.grey[500] }}>
              {urlReview?.searchQuery || urlReview?.filterBy !== 'all'
                                ? 'Try adjusting your search or filter criteria.'
                                : 'No URLs are currently pending review.'}
            </Typography>
          </Box>
        )}
      </StyledCard>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
    );
};

export default URLReviewDashboard;