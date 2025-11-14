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
} from '@mui/material';
import { 
  X, 
  Building, 
  Calendar, 
  FileText, 
  Download,
  MessageSquare,
  Phone,
  XCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useAuth0 } from '@auth0/auth0-react';
import dayjs from 'dayjs';

interface Response {
  _id: string;
  companyName: string;
  responseType: 'Interview' | 'Phone Call' | 'Rejected' | 'Assessment' | 'Offer' | 'Other';
  dateAdded: string;
  attachmentUrl?: string;
  attachmentName?: string;
  notes?: string;
  jobTitle?: string;
}

const Responses: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const theme = useTheme();
  const { user: auth0User } = useAuth0();
  const userInformation = useSelector((state: any) => state.userInformation);
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  
  const [responses, setResponses] = useState<Response[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get response type icon
  const getResponseTypeIcon = (type: string) => {
    switch (type) {
      case 'Interview':
        return <MessageSquare size={20} />;
      case 'Phone Call':
        return <Phone size={20} />;
      case 'Rejected':
        return <XCircle size={20} />;
      case 'Assessment':
        return <FileText size={20} />;
      case 'Offer':
        return <CheckCircle size={20} />;
      default:
        return <Clock size={20} />;
    }
  };

  // Get response type color
  const getResponseTypeColor = (type: string): 'success' | 'error' | 'warning' | 'info' | 'default' => {
    switch (type) {
      case 'Interview':
        return 'success';
      case 'Phone Call':
        return 'info';
      case 'Rejected':
        return 'error';
      case 'Assessment':
        return 'warning';
      case 'Offer':
        return 'success';
      default:
        return 'default';
    }
  };

  // Dummy data for demonstration
  const getDummyResponses = (): Response[] => {
    return [
      {
        _id: '1',
        companyName: 'Google',
        responseType: 'Interview',
        dateAdded: dayjs().subtract(2, 'days').toISOString(),
        attachmentUrl: 'https://example.com/interview-invite.pdf',
        attachmentName: 'Interview Invitation.pdf',
        notes: 'Technical interview scheduled for next week. Please prepare for coding questions.',
        jobTitle: 'Software Engineer'
      },
      {
        _id: '2',
        companyName: 'Microsoft',
        responseType: 'Phone Call',
        dateAdded: dayjs().subtract(5, 'days').toISOString(),
        attachmentUrl: 'https://example.com/phone-call-notes.pdf',
        attachmentName: 'Phone Call Notes.pdf',
        notes: 'Initial phone screening completed. Recruiter will follow up with next steps.',
        jobTitle: 'Product Manager'
      },
      {
        _id: '3',
        companyName: 'Amazon',
        responseType: 'Assessment',
        dateAdded: dayjs().subtract(7, 'days').toISOString(),
        attachmentUrl: 'https://example.com/assessment-link.pdf',
        attachmentName: 'Online Assessment Link.pdf',
        notes: 'Please complete the online assessment within 48 hours.',
        jobTitle: 'Data Scientist'
      },
      {
        _id: '4',
        companyName: 'Apple',
        responseType: 'Interview',
        dateAdded: dayjs().subtract(10, 'days').toISOString(),
        attachmentUrl: 'https://example.com/interview-details.pdf',
        attachmentName: 'Interview Details.pdf',
        notes: 'Panel interview scheduled with the engineering team.',
        jobTitle: 'iOS Developer'
      },
      {
        _id: '5',
        companyName: 'Meta',
        responseType: 'Rejected',
        dateAdded: dayjs().subtract(12, 'days').toISOString(),
        notes: 'Thank you for your interest. We have decided to move forward with other candidates.',
        jobTitle: 'Frontend Engineer'
      },
      {
        _id: '6',
        companyName: 'Netflix',
        responseType: 'Offer',
        dateAdded: dayjs().subtract(1, 'day').toISOString(),
        attachmentUrl: 'https://example.com/offer-letter.pdf',
        attachmentName: 'Offer Letter.pdf',
        notes: 'Congratulations! We are pleased to extend an offer. Please review the attached offer letter.',
        jobTitle: 'Senior Software Engineer'
      },
      {
        _id: '7',
        companyName: 'Tesla',
        responseType: 'Phone Call',
        dateAdded: dayjs().subtract(3, 'days').toISOString(),
        notes: 'Brief phone call to discuss the role and answer any questions you may have.',
        jobTitle: 'Mechanical Engineer'
      },
      {
        _id: '8',
        companyName: 'Salesforce',
        responseType: 'Interview',
        dateAdded: dayjs().subtract(6, 'days').toISOString(),
        attachmentUrl: 'https://example.com/interview-prep.pdf',
        attachmentName: 'Interview Preparation Guide.pdf',
        notes: 'Behavioral and technical interview scheduled. Please review the preparation guide.',
        jobTitle: 'Salesforce Developer'
      }
    ];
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
          // If endpoint doesn't exist yet, use dummy data
          if (response.status === 404) {
            setResponses(getDummyResponses());
            setIsLoading(false);
            return;
          }
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || errorData.message || 'Failed to fetch responses');
        }

        const result = await response.json();
        
        if (result.success && result.data && result.data.length > 0) {
          setResponses(result.data);
        } else {
          // If no data from API, use dummy data
          setResponses(getDummyResponses());
        }
      } catch (error: any) {
        console.error('Error fetching responses:', error);
        // If API doesn't exist or fails, show dummy data instead of error
        if (error.message?.includes('404') || error.message?.includes('Failed to fetch')) {
          setResponses(getDummyResponses());
          setError(null);
        } else {
          setError(error.message || 'Failed to load responses');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchResponses();
  }, [open, backendUser?.user_id, backendUser?.id, backendUser?.sub, auth0User?.sub, userInformation?.user?.user_id]);

  const handleViewAttachment = (response: Response) => {
    if (response.attachmentUrl) {
      window.open(response.attachmentUrl, '_blank');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          background: '#ffffff',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
          height: '90vh',
          maxHeight: '900px',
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
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <MessageSquare size={28} />
          <Typography variant="h5" sx={{ fontFamily: "Rotunda Regular, sans-serif", fontWeight: 700 }}>
            Access Responses
          </Typography>
        </Box>
        <IconButton
          onClick={onClose}
          sx={{
            background: 'rgba(0, 0, 0, 0.05)',
            '&:hover': { 
              background: 'rgba(0, 0, 0, 0.1)',
              transform: 'scale(1.1)',
            },
            transition: 'all 0.2s ease-in-out',
          }}
        >
          <X size={24} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3, position: 'relative' }}>
        {isLoading ? (
          <Box sx={{ 
            textAlign: 'center', 
            py: 8,
            color: 'text.secondary'
          }}>
            <CircularProgress size={48} sx={{ mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1 }}>
              Loading responses...
            </Typography>
            <Typography variant="body2">
              Fetching your responses from the server
            </Typography>
          </Box>
        ) : error ? (
          <Box sx={{ 
            textAlign: 'center', 
            py: 8
          }}>
            <Alert severity="error" sx={{ mb: 2 }}>
              <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>
                Failed to load responses
              </Typography>
              <Typography variant="body2">
                {error}
              </Typography>
            </Alert>
            <Typography variant="body2" color="text.secondary">
              Please try again later or contact support if the issue persists.
            </Typography>
          </Box>
        ) : responses.length > 0 ? (
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              maxHeight: 'calc(90vh - 200px)',
              overflowY: 'auto',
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
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell
                    sx={{
                      fontWeight: 700,
                      backgroundColor: theme.palette.grey[50],
                      borderBottom: `2px solid ${theme.palette.divider}`,
                      fontFamily: "Rotunda Regular, sans-serif",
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
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Building size={18} color={theme.palette.text.secondary} />
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {response.companyName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getResponseTypeIcon(response.responseType)}
                        label={response.responseType}
                        color={getResponseTypeColor(response.responseType)}
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Calendar size={16} color={theme.palette.text.secondary} />
                        <Typography variant="body2" color="text.secondary">
                          {dayjs(response.dateAdded).format('MMM DD, YYYY')}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      {response.attachmentUrl ? (
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<Download size={16} />}
                          onClick={() => handleViewAttachment(response)}
                          sx={{
                            textTransform: 'none',
                            fontWeight: 600,
                          }}
                        >
                          {response.attachmentName || 'View Attachment'}
                        </Button>
                      ) : (
                        <Typography variant="body2" color="text.disabled">
                          No attachment
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Box sx={{ 
            textAlign: 'center', 
            py: 8,
            color: 'text.secondary'
          }}>
            <MessageSquare size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
            <Typography variant="h6" sx={{ mb: 1 }}>
              No responses yet
            </Typography>
            <Typography variant="body2">
              Responses from companies will appear here once they are received.
            </Typography>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default Responses;


