import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  useTheme,
  useMediaQuery,
  Card,
  CardContent,
  Stack,
} from '@mui/material';
import { 
  X, 
  Building, 
  Calendar, 
  FileText, 
  Download,
  MessageSquare,
  Phone,
  Clock
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useAuth0 } from '@auth0/auth0-react';
import dayjs from 'dayjs';

interface Response {
  _id: string;
  companyName: string;
  responseType: 'assessment' | 'phone screening' | 'interview';
  dateAdded: string;
  attachmentUrl?: string;
  attachmentName?: string;
  notes?: string;
  jobTitle?: string;
}

const Responses: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user: auth0User } = useAuth0();
  const userInformation = useSelector((state: any) => state.userInformation);
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  
  const [responses, setResponses] = useState<Response[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get response type icon
  const getResponseTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'interview':
        return <MessageSquare size={20} />;
      case 'phone screening':
        return <Phone size={20} />;
      case 'assessment':
        return <FileText size={20} />;
      default:
        return <Clock size={20} />;
    }
  };

  // Get response type color
  const getResponseTypeColor = (type: string): 'success' | 'error' | 'warning' | 'info' | 'default' => {
    switch (type.toLowerCase()) {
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

  // Format response type for display
  const formatResponseType = (type: string): string => {
    switch (type.toLowerCase()) {
      case 'interview':
        return 'Interview';
      case 'phone screening':
        return 'Phone Screening';
      case 'assessment':
        return 'Assessment';
      default:
        return type;
    }
  };


  // Fetch responses from backend
  useEffect(() => {
    const fetchResponses = async () => {
      if (!open) return;
      
      const userId = backendUser?.user_id || 
                     backendUser?.id || 
                     backendUser?.sub || 
                     auth0User?.sub ||
                     userInformation?.user?.user_id;
      
      if (!userId) {
        setError('User ID not available');
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
        const response = await fetch(`${API_BASE_URL}/firstStep/responses/user`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ user_id: userId }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || errorData.error || 'Failed to fetch responses');
        }

        const result = await response.json();
        
        if (result.success && result.data) {
          setResponses(result.data);
        } else {
          setResponses([]);
        }
      } catch (error: any) {
        console.error('Error fetching responses:', error);
        setError(error.message || 'Failed to load responses');
        setResponses([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResponses();
  }, [open, backendUser?.user_id, backendUser?.id, backendUser?.sub, auth0User?.sub, userInformation?.user?.user_id]);

  const handleDownloadAttachment = (response: Response) => {
    if (response.attachmentUrl) {
      // Create a temporary anchor element to trigger download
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

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          borderRadius: { xs: 0, sm: 3 },
          background: '#ffffff',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
          height: { xs: '100vh', sm: '90vh' },
          maxHeight: { xs: '100vh', sm: '900px' },
          m: { xs: 0, sm: 2 }
        }
      }}
      BackdropProps={{
        sx: {
          backdropFilter: 'blur(10px)',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
        }
      }}
    >
      <DialogTitle
        sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2,
          borderBottom: `1px solid ${theme.palette.grey[200]}`,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: { xs: 1, sm: 0 },
          px: { xs: 2, sm: 3 }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, flex: 1 }}>
          <MessageSquare size={24} style={{ minWidth: 24 }} />
          <Typography variant="h5" sx={{ fontFamily: "Rotunda Regular, sans-serif", fontWeight: 700, fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
            Access Responses
          </Typography>
        </Box>
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            background: 'rgba(0, 0, 0, 0.05)',
            '&:hover': { 
              background: 'rgba(0, 0, 0, 0.1)',
              transform: 'scale(1.1)',
            },
            transition: 'all 0.2s ease-in-out',
          }}
        >
          <X size={20} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ 
        p: { xs: 1.5, sm: 3 }, 
        position: 'relative', 
        overflowY: 'auto',
        // Hide scrollbar but keep scrolling functionality
        '&::-webkit-scrollbar': {
          display: 'none !important',
          width: '0 !important',
          height: '0 !important',
          background: 'transparent !important',
          appearance: 'none !important',
          WebkitAppearance: 'none !important',
        },
        '&::-webkit-scrollbar-track': {
          display: 'none !important',
          width: '0 !important',
          height: '0 !important',
          background: 'transparent !important',
        },
        '&::-webkit-scrollbar-thumb': {
          display: 'none !important',
          width: '0 !important',
          height: '0 !important',
          background: 'transparent !important',
        },
        scrollbarWidth: 'none !important', // Firefox
        msOverflowStyle: 'none !important', // IE and Edge
      }}>
        {isLoading ? (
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
                {responses.map((response) => (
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
                            {response.companyName}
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
                          {dayjs(response.dateAdded).format('MMM DD, YYYY')}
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
                  maxHeight: { xs: 'calc(95vh - 250px)', sm: 'calc(95vh - 150px)' },
                  overflowY: 'auto',
                  overflowX: 'auto',
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 2,
                  // Hide scrollbar but keep scrolling functionality
                  '&::-webkit-scrollbar': {
                    display: 'none !important',
                    width: '0 !important',
                    height: '0 !important',
                    background: 'transparent !important',
                    appearance: 'none !important',
                    WebkitAppearance: 'none !important',
                  },
                  '&::-webkit-scrollbar-track': {
                    display: 'none !important',
                    width: '0 !important',
                    height: '0 !important',
                    background: 'transparent !important',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    display: 'none !important',
                    width: '0 !important',
                    height: '0 !important',
                    background: 'transparent !important',
                  },
                  scrollbarWidth: 'none !important', // Firefox
                  msOverflowStyle: 'none !important', // IE and Edge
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
                    {responses.map((response) => (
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
                              {response.companyName}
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
                              {dayjs(response.dateAdded).format('MMM DD, YYYY')}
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
            <MessageSquare size={isMobile ? 36 : 48} style={{ opacity: 0.5, marginBottom: '16px' }} />
            <Typography variant="h6" sx={{ mb: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              No responses yet
            </Typography>
            <Typography variant="body2" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Responses from companies will appear here once they are received.
            </Typography>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default Responses;


