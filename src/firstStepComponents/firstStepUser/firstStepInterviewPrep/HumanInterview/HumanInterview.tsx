import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  useTheme,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Paper,
  Divider,
  useMediaQuery,
  CircularProgress,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  ArrowLeft,
  Users,
  CheckCircle,
  Upload
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import FirstStepInterviewerService, { InterviewerFromDB } from '../../../../firstStepServices/firstStepInterviewerService';

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: '0.5rem',
  background: theme.palette.mode === 'dark' ? '#1e293b' : '#ffffff',
  border: `1px solid ${theme.palette.mode === 'dark' ? '#334155' : '#e2e8f0'}`,
  boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  transition: 'all 0.3s ease',
  display: 'flex',
  flexDirection: 'column',
  '&:hover': {
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  },
}));

interface Interviewer {
  id: string;
  name: string;
  title: string;
  company: string;
  specialties: string[];
  avatar: string;
  bio: string;
  hourlyRate: number;
  availableSlots: Array<{
    date: string;
    time: string;
    duration: number;
    isAvailable: boolean;
  }>;
}

// Helper function to map DB data to component interface
const mapDBToInterviewer = (dbInterviewer: InterviewerFromDB): Interviewer => {
  // Parse position to extract title and company
  // Format: "Title, Company" or "Title at Company"
  let title = dbInterviewer.position;
  let company = '';
  
  if (dbInterviewer.position.includes(' at ')) {
    const parts = dbInterviewer.position.split(' at ');
    title = parts[0];
    company = parts.slice(1).join(' at ');
  } else if (dbInterviewer.position.includes(', ')) {
    const parts = dbInterviewer.position.split(', ');
    title = parts[0];
    company = parts.slice(1).join(', ');
  }

  return {
    id: dbInterviewer._id,
    name: dbInterviewer.name,
    title: title || dbInterviewer.position,
    company: company || 'Various Companies',
    specialties: dbInterviewer.skills || [],
    avatar: '', // Not in DB, empty string
    bio: dbInterviewer.expertise || '',
    hourlyRate: 120, // Not in DB, default rate
    availableSlots: [] // Not in DB, empty array
  };
};

interface BookingForm {
  interviewerId: string;
  selectedSlot: string;
  targetRole: string;
  resumeFile: File | null;
  jobDescription: string;
  specialRequests: string;
  sessionType: 'mock' | 'coaching' | 'technical';
}

const HumanInterview: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  // Elite users do NOT have access to HUMAN Interview
  const isPremiumUser = useSelector((state: any) => ['Premium Plan', 'Premium'].includes(state.userInformation?.premiumSubscription?.type));
  
  const [currentStep, setCurrentStep] = useState<'browse' | 'book' | 'confirmation'>('browse');
  const [selectedInterviewer, setSelectedInterviewer] = useState<Interviewer | null>(null);
  const [bookingForm, setBookingForm] = useState<BookingForm>({
    interviewerId: '',
    selectedSlot: '',
    targetRole: '',
    resumeFile: null,
    jobDescription: '',
    specialRequests: '',
    sessionType: 'mock'
  });
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [showViewMoreDialog, setShowViewMoreDialog] = useState(false);
  const [viewMoreInterviewer, setViewMoreInterviewer] = useState<Interviewer | null>(null);
  const [interviewers, setInterviewers] = useState<Interviewer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch interviewers from database
  useEffect(() => {
    const fetchInterviewers = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await FirstStepInterviewerService.getAllInterviewers();
        if (response.success && response.data) {
          const mappedInterviewers = response.data.map(mapDBToInterviewer);
          setInterviewers(mappedInterviewers);
        } else {
          setError('Failed to load interviewers');
        }
      } catch (err: any) {
        console.error('Error fetching interviewers:', err);
        setError(err.message || 'Failed to load interviewers. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    if (isPremiumUser) {
      fetchInterviewers();
    }
  }, [isPremiumUser]);

  const targetRoles = [
    'Software Developer',
    'Data Engineer',
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'DevOps Engineer',
    'Data Scientist',
    'Product Manager',
    'QA Engineer',
    'System Administrator',
    'Engineering Manager',
    'Technical Lead'
  ];

  const sessionTypes = [
    { value: 'mock', label: 'Mock Interview', description: 'Full interview simulation with feedback' },
    { value: 'coaching', label: 'Interview Coaching', description: 'Personalized coaching and tips' },
    { value: 'technical', label: 'Technical Deep Dive', description: 'Focus on technical skills and problem-solving' }
  ];

  const handleBookingFormChange = (field: keyof BookingForm, value: any) => {
    setBookingForm(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setBookingForm(prev => ({ ...prev, resumeFile: file }));
    }
  };

  const openBookingDialog = (interviewer: Interviewer) => {
    setSelectedInterviewer(interviewer);
    setBookingForm(prev => ({ ...prev, interviewerId: interviewer.id }));
    setShowBookingDialog(true);
  };

  const confirmBooking = () => {
    // Simulate booking confirmation
    setShowBookingDialog(false);
    setCurrentStep('confirmation');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (!isPremiumUser) {
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: theme.palette.mode === 'dark' ? '#020617' : '#f8fafc',
        p: { xs: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '800px', mx: 'auto', textAlign: 'center' }}>
          <Button
            startIcon={<ArrowLeft size={20} />}
            onClick={() => navigate('/interview-prep')}
            sx={{ 
              mb: 3, 
              alignSelf: 'flex-start',
              color: theme.palette.mode === 'dark' ? '#94a3b8' : '#475569',
              fontSize: '0.875rem',
              fontWeight: 500,
              textTransform: 'none',
              '&:hover': {
                backgroundColor: 'transparent',
                color: '#0f766e'
              }
            }}
          >
            Back to Interview Prep
          </Button>
          
          <Box sx={{ mt: 8 }}>
            <Users size={80} style={{ margin: '0 auto 24px', color: '#0f766e' }} />
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#0f766e', mb: 2 }}>
              Premium Feature
            </Typography>
            <Typography 
              variant="h6" 
              sx={{ 
                mb: 4,
                color: theme.palette.mode === 'dark' ? '#94a3b8' : '#475569',
                fontWeight: 400
              }}
            >
              Human Interview bookings are available for premium users only
            </Typography>
            <Button
              variant="contained"
              size="large"
              sx={{
                background: '#0f766e',
                color: '#ffffff',
                py: 2,
                px: 4,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: '0.5rem',
                textTransform: 'none',
                '&:hover': {
                  background: '#0d9488',
                }
              }}
            >
              Upgrade to Premium
            </Button>
          </Box>
        </Box>
      </Box>
    );
  }

  if (currentStep === 'confirmation') {
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        background: theme.palette.mode === 'dark' ? '#020617' : '#f8fafc',
        p: { xs: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '800px', mx: 'auto', textAlign: 'center' }}>
          <Button
            startIcon={<ArrowLeft size={20} />}
            onClick={() => navigate('/interview-prep')}
            sx={{ 
              mb: 3, 
              alignSelf: 'flex-start',
              color: theme.palette.mode === 'dark' ? '#94a3b8' : '#475569',
              fontSize: '0.875rem',
              fontWeight: 500,
              textTransform: 'none',
              '&:hover': {
                backgroundColor: 'transparent',
                color: '#0f766e'
              }
            }}
          >
            Back to Interview Prep
          </Button>
          
          <Box sx={{ mt: 8 }}>
            <CheckCircle size={80} color="#0f766e" style={{ margin: '0 auto 24px' }} />
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#0f766e', mb: 2 }}>
              Booking Confirmed!
            </Typography>
            <Typography 
              variant="h6" 
              sx={{ 
                mb: 4,
                color: theme.palette.mode === 'dark' ? '#94a3b8' : '#475569',
                fontWeight: 400
              }}
            >
              Your interview session has been successfully booked
            </Typography>
            
            {selectedInterviewer && (
              <StyledCard sx={{ p: 4, mb: 4, textAlign: 'left' }}>
                <Typography 
                  variant="h5" 
                  sx={{ 
                    fontWeight: 600, 
                    mb: 3,
                    color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b'
                  }}
                >
                  Session Details
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar sx={{ background: '#0f766e', width: 48, height: 48 }}>
                    <Users size={24} color="white" />
                  </Avatar>
                  <Box>
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontWeight: 600,
                        color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b'
                      }}
                    >
                      {selectedInterviewer.name}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{
                        color: theme.palette.mode === 'dark' ? '#94a3b8' : '#64748b'
                      }}
                    >
                      {selectedInterviewer.title} at {selectedInterviewer.company}
                    </Typography>
                  </Box>
                </Box>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    mb: 1,
                    color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155'
                  }}
                >
                  <strong>Session Type:</strong> {sessionTypes.find(s => s.value === bookingForm.sessionType)?.label}
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    mb: 1,
                    color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155'
                  }}
                >
                  <strong>Date & Time:</strong> {bookingForm.selectedSlot}
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    mb: 1,
                    color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155'
                  }}
                >
                  <strong>Duration:</strong> 45 minutes
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    mb: 1,
                    color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155'
                  }}
                >
                  <strong>Rate:</strong> ${selectedInterviewer.hourlyRate}/hour
                </Typography>
              </StyledCard>
            )}
            
            <Alert 
              severity="info" 
              sx={{ 
                mb: 4,
                borderRadius: '0.5rem',
                backgroundColor: theme.palette.mode === 'dark' ? '#1e293b' : '#ffffff',
                border: `1px solid ${theme.palette.mode === 'dark' ? '#334155' : '#e2e8f0'}`
              }}
            >
              <Typography 
                variant="body2"
                sx={{
                  color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155'
                }}
              >
                You will receive a confirmation email with the meeting link and additional details within the next few minutes.
              </Typography>
            </Alert>
            
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/interview-prep')}
              sx={{
                background: '#0f766e',
                color: '#ffffff',
                py: 2,
                px: 4,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: '0.5rem',
                textTransform: 'none',
                '&:hover': {
                  background: '#0d9488',
                }
              }}
            >
              Back to Interview Prep
            </Button>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{
      minHeight: 'calc(100vh - 80px)',
      background: theme.palette.mode === 'dark' ? '#020617' : '#f8fafc',
      p: { xs: 1.5, sm: 2.5, md: 3, lg: 4, xl: 6 }
    }}>
      <Box sx={{ maxWidth: '1400px', mx: 'auto', px: { xs: 1, sm: 2, md: 3, lg: 4 } }}>
        
        {/* Header */}
        <Box sx={{ mb: { xs: 3, sm: 4, md: 6 } }}>
          <Button
            startIcon={<ArrowLeft size={18} />}
            onClick={() => navigate('/interview-prep')}
            sx={{ 
              mb: { xs: 2, sm: 3 },
              color: theme.palette.mode === 'dark' ? '#94a3b8' : '#475569',
              fontSize: { xs: '0.8125rem', sm: '0.875rem' },
              fontWeight: 500,
              textTransform: 'none',
              minWidth: 'auto',
              px: { xs: 0, sm: 1 },
              '&:hover': {
                backgroundColor: 'transparent',
                color: '#0f766e'
              }
            }}
          >
            Back to Interview Prep
          </Button>
          
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b',
              mb: { xs: 0.5, sm: 1 },
              fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem', lg: '3rem' },
              lineHeight: { xs: 1.2, sm: 1.3 }
            }}
          >
            Book a Human Interview
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              fontSize: { xs: '0.8125rem', sm: '0.9375rem', md: '1rem', lg: '1.125rem' },
              color: theme.palette.mode === 'dark' ? '#94a3b8' : '#475569',
              fontWeight: 400,
              lineHeight: { xs: 1.4, sm: 1.5 }
            }}
          >
            Connect with experienced professionals for personalized mock interviews
          </Typography>
        </Box>

        {/* Loading State */}
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: { xs: '300px', sm: '400px' }, py: { xs: 4, sm: 6 } }}>
            <CircularProgress sx={{ color: '#0f766e', width: { xs: 40, sm: 48 }, height: { xs: 40, sm: 48 } }} />
          </Box>
        )}

        {/* Error State */}
        {error && !loading && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: { xs: 3, sm: 4 },
              borderRadius: '0.5rem',
              fontSize: { xs: '0.875rem', sm: '1rem' }
            }}
          >
            <Typography variant="body1" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{error}</Typography>
          </Alert>
        )}

        {/* Interviewers Grid */}
        {!loading && !error && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, 1fr)',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(3, 1fr)',
                lg: 'repeat(3, 1fr)',
                xl: 'repeat(3, 1fr)'
              },
              gap: { xs: 1, sm: 1.5, md: 2 },
              width: '100%'
            }}
          >
            {interviewers.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: { xs: 4, sm: 6, md: 8 }, gridColumn: '1 / -1' }}>
                <Users size={64} style={{ margin: '0 auto 24px', color: theme.palette.mode === 'dark' ? '#64748b' : '#94a3b8' }} />
                <Typography 
                  variant="h5" 
                  sx={{ 
                    fontWeight: 600,
                    mb: 2,
                    fontSize: { xs: '1.125rem', sm: '1.25rem', md: '1.5rem' },
                    color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b'
                  }}
                >
                  No Interviewers Available
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' },
                    color: theme.palette.mode === 'dark' ? '#94a3b8' : '#64748b'
                  }}
                >
                  Interviewers will be available soon. Please check back later.
                </Typography>
              </Box>
            ) : (
              interviewers.map((interviewer) => (
                <StyledCard key={interviewer.id} sx={{ 
                  p: { xs: 0, sm: 2, md: 2.5, lg: 3 }, 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  overflow: 'hidden'
                }}>
                {/* Mobile: Centered Layout */}
                <Box sx={{ 
                  display: { xs: 'flex', md: 'none' },
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  flexGrow: 1,
                  p: { xs: 2.5, sm: 3 }
                }}>
                  <Box sx={{ position: 'relative', mb: 1.5 }}>
                    {interviewer.avatar ? (
                      <Avatar
                        src={interviewer.avatar}
                        alt={`Profile picture of ${interviewer.name}`}
                        sx={{
                          width: 80,
                          height: 80,
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: `4px solid ${theme.palette.mode === 'dark' ? 'rgba(15, 118, 110, 0.2)' : 'rgba(15, 118, 110, 0.2)'}`,
                          boxShadow: `0 0 0 4px ${theme.palette.mode === 'dark' ? 'rgba(15, 118, 110, 0.1)' : 'rgba(15, 118, 110, 0.1)'}`
                        }}
                      />
                    ) : (
                      <Avatar
                        sx={{
                          width: 80,
                          height: 80,
                          background: theme.palette.mode === 'dark' ? '#334155' : '#e2e8f0',
                          color: theme.palette.mode === 'dark' ? '#e2e8f0' : '#475569',
                          fontSize: '1.5rem',
                          fontWeight: 700,
                          border: `4px solid ${theme.palette.mode === 'dark' ? 'rgba(15, 118, 110, 0.2)' : 'rgba(15, 118, 110, 0.2)'}`,
                          boxShadow: `0 0 0 4px ${theme.palette.mode === 'dark' ? 'rgba(15, 118, 110, 0.1)' : 'rgba(15, 118, 110, 0.1)'}`
                        }}
                      >
                        {interviewer.name.split(' ').map(n => n[0]).join('')}
                      </Avatar>
                    )}
                  </Box>
                  
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      fontWeight: 700, 
                      mb: 0.5,
                      fontSize: '1.125rem',
                      color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b',
                      lineHeight: 1.2
                    }}
                  >
                    {interviewer.name}
                  </Typography>
                  
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontSize: '0.75rem',
                      color: '#0f766e',
                      fontWeight: 500,
                      textAlign: 'center'
                    }}
                  >
                    {interviewer.title} at {interviewer.company}
                  </Typography>
                </Box>

                {/* Desktop: Full Layout */}
                <Box sx={{ 
                  display: { xs: 'none', md: 'flex' },
                  flexDirection: 'column',
                  flexGrow: 1
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    {interviewer.avatar ? (
                      <Avatar
                        src={interviewer.avatar}
                        alt={`Profile picture of ${interviewer.name}`}
                        sx={{
                          width: 56,
                          height: 56,
                          borderRadius: '50%',
                          objectFit: 'cover',
                          flexShrink: 0
                        }}
                      />
                    ) : (
                      <Avatar
                        sx={{
                          width: 56,
                          height: 56,
                          background: theme.palette.mode === 'dark' ? '#334155' : '#e2e8f0',
                          color: theme.palette.mode === 'dark' ? '#e2e8f0' : '#475569',
                          fontSize: '1.25rem',
                          fontWeight: 700,
                          flexShrink: 0
                        }}
                      >
                        {interviewer.name.split(' ').map(n => n[0]).join('')}
                      </Avatar>
                    )}
                    
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          fontWeight: 700, 
                          mb: 0.5,
                          fontSize: '1.125rem',
                          color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b',
                          lineHeight: 1.3
                        }}
                      >
                        {interviewer.name}
                      </Typography>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          fontSize: '0.875rem',
                          color: theme.palette.mode === 'dark' ? '#94a3b8' : '#64748b',
                          lineHeight: 1.4
                        }}
                      >
                        {interviewer.title} at {interviewer.company}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ mb: 3 }}>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        fontSize: '0.875rem',
                        lineHeight: 1.5,
                        color: theme.palette.mode === 'dark' ? '#94a3b8' : '#475569'
                      }}
                    >
                      {interviewer.bio}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        fontWeight: 600, 
                        mb: 1,
                        fontSize: '0.875rem',
                        color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155'
                      }}
                    >
                      Skills
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {interviewer.specialties.map((specialty) => (
                        <Chip
                          key={specialty}
                          label={specialty}
                          size="small"
                          sx={{
                            background: theme.palette.mode === 'dark' 
                              ? 'rgba(15, 118, 110, 0.2)' 
                              : '#f0fdfa',
                            color: theme.palette.mode === 'dark' 
                              ? '#5eead4' 
                              : '#0d9488',
                            fontSize: '0.75rem',
                            fontWeight: 500,
                            height: '24px',
                            borderRadius: '9999px',
                            px: 2.5,
                            '& .MuiChip-label': {
                              px: 0
                            }
                          }}
                        />
                      ))}
                    </Box>
                  </Box>
                </Box>

                {/* Button */}
                <Box sx={{ 
                  mt: 'auto',
                  p: { xs: 1.5, sm: 2, md: 0 },
                  pt: { xs: 0, md: 3 },
                  display: 'flex',
                  flexDirection: 'column',
                  gap: { xs: 1, md: 0 }
                }}>
                  {/* Mobile: View More Button */}
                  {isMobile && (
                    <Button
                      variant="contained"
                      fullWidth
                      onClick={() => {
                        setViewMoreInterviewer(interviewer);
                        setShowViewMoreDialog(true);
                      }}
                      sx={{
                        background: 'rgba(15, 118, 110, 0.1)',
                        color: '#0f766e',
                        fontWeight: 600,
                        py: 1,
                        borderRadius: '0.5rem',
                        textTransform: 'none',
                        fontSize: '0.875rem',
                        '&:hover': {
                          background: 'rgba(15, 118, 110, 0.2)',
                        },
                        transition: 'background-color 0.3s ease',
                        ...(theme.palette.mode === 'dark' && {
                          background: 'rgba(15, 118, 110, 0.2)',
                          color: '#5eead4',
                          '&:hover': {
                            background: 'rgba(15, 118, 110, 0.3)',
                          }
                        })
                      }}
                    >
                      View More
                    </Button>
                  )}

                  {/* Desktop: Request Price and Availability Button */}
                  {!isMobile && (
                    <Button
                      variant="contained"
                      fullWidth
                      onClick={() => openBookingDialog(interviewer)}
                      sx={{
                        background: '#0f766e',
                        color: '#ffffff',
                        fontWeight: 600,
                        py: 1.25,
                        borderRadius: '0.5rem',
                        textTransform: 'none',
                        fontSize: '0.875rem',
                        '&:hover': {
                          background: '#0d9488',
                        },
                        transition: 'background-color 0.3s ease'
                      }}
                    >
                      Request Price and Availability
                    </Button>
                  )}
                </Box>
              </StyledCard>
              ))
            )}
          </Box>
        )}

        {/* Booking Dialog */}
        <Dialog
          open={showBookingDialog}
          onClose={() => setShowBookingDialog(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              m: { xs: 1, sm: 2 },
              maxHeight: { xs: '95vh', sm: '90vh' },
              borderRadius: '0.5rem',
              background: theme.palette.mode === 'dark' ? '#1e293b' : '#ffffff',
              border: `1px solid ${theme.palette.mode === 'dark' ? '#334155' : '#e2e8f0'}`
            }
          }}
        >
          <DialogTitle sx={{ px: { xs: 3, sm: 4 }, pt: { xs: 3, sm: 4 } }}>
            <Typography 
              variant="h5" 
              sx={{ 
                fontWeight: 600, 
                fontSize: { xs: '1.25rem', sm: '1.5rem' },
                color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b'
              }}
            >
              Book Interview Session
            </Typography>
            {selectedInterviewer && (
              <Typography 
                variant="body2" 
                sx={{ 
                  fontSize: { xs: '0.75rem', sm: '0.875rem' }, 
                  mt: 0.5,
                  color: theme.palette.mode === 'dark' ? '#94a3b8' : '#64748b'
                }}
              >
                with {selectedInterviewer.name} - {selectedInterviewer.title} at {selectedInterviewer.company}
              </Typography>
            )}
          </DialogTitle>
          
          <DialogContent sx={{ px: { xs: 3, sm: 4 }, overflowY: 'auto' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, md: 3 }, mt: 2 }}>
              
              {/* Session Type */}
              <FormControl fullWidth>
                <InputLabel 
                  sx={{
                    color: theme.palette.mode === 'dark' ? '#94a3b8' : '#64748b'
                  }}
                >
                  Session Type
                </InputLabel>
                <Select
                  value={bookingForm.sessionType}
                  onChange={(e) => handleBookingFormChange('sessionType', e.target.value)}
                  label="Session Type"
                  sx={{
                    borderRadius: '0.5rem',
                    backgroundColor: theme.palette.mode === 'dark' ? '#020617' : '#f8fafc',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: theme.palette.mode === 'dark' ? '#334155' : '#cbd5e1',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#0f766e',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#0f766e',
                    },
                  }}
                >
                  {sessionTypes.map(type => (
                    <MenuItem key={type.value} value={type.value}>
                      <Box>
                        <Typography 
                          variant="body1" 
                          sx={{ 
                            fontWeight: 600,
                            color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b'
                          }}
                        >
                          {type.label}
                        </Typography>
                        <Typography 
                          variant="body2" 
                          sx={{
                            color: theme.palette.mode === 'dark' ? '#94a3b8' : '#64748b'
                          }}
                        >
                          {type.description}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Target Role */}
              <FormControl fullWidth>
                <InputLabel 
                  sx={{
                    color: theme.palette.mode === 'dark' ? '#94a3b8' : '#64748b'
                  }}
                >
                  Target Role
                </InputLabel>
                <Select
                  value={bookingForm.targetRole}
                  onChange={(e) => handleBookingFormChange('targetRole', e.target.value)}
                  label="Target Role"
                  sx={{
                    borderRadius: '0.5rem',
                    backgroundColor: theme.palette.mode === 'dark' ? '#020617' : '#f8fafc',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: theme.palette.mode === 'dark' ? '#334155' : '#cbd5e1',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#0f766e',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#0f766e',
                    },
                  }}
                >
                  {targetRoles.map(role => (
                    <MenuItem key={role} value={role}>{role}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Time Slot Selection - Hidden until availableSlots are implemented */}
              {selectedInterviewer?.availableSlots && selectedInterviewer.availableSlots.length > 0 && (
                <Box>
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      fontWeight: 600, 
                      mb: 2,
                      color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b'
                    }}
                  >
                    Select Time Slot
                  </Typography>
                  <Grid container spacing={2}>
                    {selectedInterviewer.availableSlots
                      .filter(slot => slot.isAvailable)
                      .map((slot, index) => (
                        <React.Fragment key={index}>
                          {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                          <Grid item xs={12} sm={6}>
                          <Button
                            variant={bookingForm.selectedSlot === `${formatDate(slot.date)} ${slot.time}` ? 'contained' : 'outlined'}
                            fullWidth
                            onClick={() => handleBookingFormChange('selectedSlot', `${formatDate(slot.date)} ${slot.time}`)}
                            sx={{
                              p: 2,
                              textAlign: 'left',
                              justifyContent: 'flex-start',
                              borderRadius: '0.5rem',
                              ...(bookingForm.selectedSlot === `${formatDate(slot.date)} ${slot.time}` ? {
                                background: '#0f766e',
                                color: '#ffffff',
                                '&:hover': {
                                  background: '#0d9488',
                                }
                              } : {
                                borderColor: theme.palette.mode === 'dark' ? '#334155' : '#cbd5e1',
                                color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155',
                                '&:hover': {
                                  borderColor: '#0f766e',
                                  backgroundColor: theme.palette.mode === 'dark' ? '#334155' : '#f1f5f9'
                                }
                              })
                            }}
                          >
                            <Box>
                              <Typography 
                                variant="body1" 
                                sx={{ 
                                  fontWeight: 600,
                                  color: bookingForm.selectedSlot === `${formatDate(slot.date)} ${slot.time}` 
                                    ? '#ffffff' 
                                    : (theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b')
                                }}
                              >
                                {formatDate(slot.date)}
                              </Typography>
                              <Typography 
                                variant="body2"
                                sx={{
                                  color: bookingForm.selectedSlot === `${formatDate(slot.date)} ${slot.time}` 
                                    ? '#ffffff' 
                                    : (theme.palette.mode === 'dark' ? '#94a3b8' : '#64748b')
                                }}
                              >
                                {slot.time} ({slot.duration} min)
                              </Typography>
                            </Box>
                          </Button>
                        </Grid>
                        </React.Fragment>
                      ))}
                  </Grid>
                </Box>
              )}

              {/* Resume Upload */}
              <Box>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 600, 
                    mb: 2,
                    color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b'
                  }}
                >
                  Upload Resume (Optional)
                </Typography>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<Upload size={20} />}
                  fullWidth
                  sx={{ 
                    mb: 1,
                    borderRadius: '0.5rem',
                    borderColor: theme.palette.mode === 'dark' ? '#334155' : '#cbd5e1',
                    color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155',
                    textTransform: 'none',
                    '&:hover': {
                      borderColor: '#0f766e',
                      backgroundColor: theme.palette.mode === 'dark' ? '#334155' : '#f1f5f9'
                    }
                  }}
                >
                  {bookingForm.resumeFile ? bookingForm.resumeFile.name : 'Choose Resume File'}
                  <input
                    type="file"
                    hidden
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                  />
                </Button>
                <Typography 
                  variant="body2" 
                  sx={{
                    color: theme.palette.mode === 'dark' ? '#94a3b8' : '#64748b'
                  }}
                >
                  Help your interviewer prepare better questions
                </Typography>
              </Box>

              {/* Job Description */}
              <TextField
                label="Job Description (Optional)"
                multiline
                rows={3}
                value={bookingForm.jobDescription}
                onChange={(e) => handleBookingFormChange('jobDescription', e.target.value)}
                placeholder="Paste the job description here for more targeted questions..."
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '0.5rem',
                    backgroundColor: theme.palette.mode === 'dark' ? '#020617' : '#f8fafc',
                    '& fieldset': {
                      borderColor: theme.palette.mode === 'dark' ? '#334155' : '#cbd5e1',
                    },
                    '&:hover fieldset': {
                      borderColor: '#0f766e',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#0f766e',
                    },
                  },
                }}
              />

              {/* Special Requests */}
              <TextField
                label="Special Requests (Optional)"
                multiline
                rows={2}
                value={bookingForm.specialRequests}
                onChange={(e) => handleBookingFormChange('specialRequests', e.target.value)}
                placeholder="Any specific areas you'd like to focus on..."
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '0.5rem',
                    backgroundColor: theme.palette.mode === 'dark' ? '#020617' : '#f8fafc',
                    '& fieldset': {
                      borderColor: theme.palette.mode === 'dark' ? '#334155' : '#cbd5e1',
                    },
                    '&:hover fieldset': {
                      borderColor: '#0f766e',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#0f766e',
                    },
                  },
                }}
              />

              {/* Pricing Summary */}
              {selectedInterviewer && (
                <Paper sx={{ 
                  p: 3, 
                  background: theme.palette.mode === 'dark' ? '#020617' : '#f8fafc',
                  borderRadius: '0.5rem',
                  border: `1px solid ${theme.palette.mode === 'dark' ? '#334155' : '#e2e8f0'}`
                }}>
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      fontWeight: 600, 
                      mb: 2,
                      color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b'
                    }}
                  >
                    Pricing Summary
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography 
                      variant="body1"
                      sx={{
                        color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155'
                      }}
                    >
                      Session Duration:
                    </Typography>
                    <Typography 
                      variant="body1"
                      sx={{
                        color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155'
                      }}
                    >
                      45 minutes
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography 
                      variant="body1"
                      sx={{
                        color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155'
                      }}
                    >
                      Hourly Rate:
                    </Typography>
                    <Typography 
                      variant="body1"
                      sx={{
                        color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155'
                      }}
                    >
                      ${selectedInterviewer.hourlyRate}/hour
                    </Typography>
                  </Box>
                  <Divider sx={{ my: 1, borderColor: theme.palette.mode === 'dark' ? '#334155' : '#e2e8f0' }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontWeight: 600,
                        color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b'
                      }}
                    >
                      Total Cost:
                    </Typography>
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontWeight: 600, 
                        color: '#0f766e'
                      }}
                    >
                      ${Math.round(selectedInterviewer.hourlyRate * 0.75)}
                    </Typography>
                  </Box>
                </Paper>
              )}
            </Box>
          </DialogContent>
          
          <DialogActions sx={{ p: { xs: 3, sm: 4 }, flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 1, sm: 2 } }}>
            <Button 
              onClick={() => setShowBookingDialog(false)}
              fullWidth={isMobile}
              sx={{ 
                fontSize: { xs: '0.875rem', sm: '1rem' }, 
                order: { xs: 2, sm: 1 },
                color: theme.palette.mode === 'dark' ? '#94a3b8' : '#475569',
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: theme.palette.mode === 'dark' ? '#334155' : '#f1f5f9'
                }
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={confirmBooking}
              disabled={!bookingForm.targetRole}
              sx={{
                background: '#0f766e',
                color: '#ffffff',
                '&:hover': {
                  background: '#0d9488'
                },
                '&:disabled': {
                  background: theme.palette.mode === 'dark' ? '#334155' : '#cbd5e1',
                  color: theme.palette.mode === 'dark' ? '#64748b' : '#94a3b8'
                },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                order: { xs: 1, sm: 2 },
                borderRadius: '0.5rem',
                textTransform: 'none',
                fontWeight: 600
              }}
              fullWidth={isMobile}
            >
              Confirm Booking
            </Button>
          </DialogActions>
        </Dialog>

        {/* View More Dialog */}
        <Dialog
          open={showViewMoreDialog}
          onClose={() => {
            setShowViewMoreDialog(false);
            setViewMoreInterviewer(null);
          }}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              m: { xs: 1, sm: 2 },
              maxHeight: { xs: '90vh', sm: '85vh' },
              borderRadius: '0.5rem',
              background: theme.palette.mode === 'dark' ? '#1e293b' : '#ffffff',
              border: `1px solid ${theme.palette.mode === 'dark' ? '#334155' : '#e2e8f0'}`
            }
          }}
        >
          {viewMoreInterviewer && (
            <>
              <DialogTitle 
                component="div"
                sx={{ px: { xs: 3, sm: 4 }, pt: { xs: 3, sm: 4 }, pb: 2 }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  {viewMoreInterviewer.avatar ? (
                    <Avatar
                      src={viewMoreInterviewer.avatar}
                      alt={`Profile picture of ${viewMoreInterviewer.name}`}
                      sx={{
                        width: 64,
                        height: 64,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: `4px solid ${theme.palette.mode === 'dark' ? 'rgba(15, 118, 110, 0.2)' : 'rgba(15, 118, 110, 0.2)'}`,
                        boxShadow: `0 0 0 4px ${theme.palette.mode === 'dark' ? 'rgba(15, 118, 110, 0.1)' : 'rgba(15, 118, 110, 0.1)'}`
                      }}
                    />
                  ) : (
                    <Avatar
                      sx={{
                        width: 64,
                        height: 64,
                        background: theme.palette.mode === 'dark' ? '#334155' : '#e2e8f0',
                        color: theme.palette.mode === 'dark' ? '#e2e8f0' : '#475569',
                        fontSize: '1.5rem',
                        fontWeight: 700,
                        border: `4px solid ${theme.palette.mode === 'dark' ? 'rgba(15, 118, 110, 0.2)' : 'rgba(15, 118, 110, 0.2)'}`,
                        boxShadow: `0 0 0 4px ${theme.palette.mode === 'dark' ? 'rgba(15, 118, 110, 0.1)' : 'rgba(15, 118, 110, 0.1)'}`
                      }}
                    >
                      {viewMoreInterviewer.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                  )}
                  <Box>
                    <Typography 
                      component="h2"
                      variant="h5" 
                      sx={{ 
                        fontWeight: 700,
                        fontSize: { xs: '1.25rem', sm: '1.5rem' },
                        color: theme.palette.mode === 'dark' ? '#ffffff' : '#1e293b',
                        mb: 0.5,
                        m: 0
                      }}
                    >
                      {viewMoreInterviewer.name}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                        color: '#0f766e',
                        fontWeight: 500
                      }}
                    >
                      {viewMoreInterviewer.title} at {viewMoreInterviewer.company}
                    </Typography>
                  </Box>
                </Box>
              </DialogTitle>
              
              <DialogContent sx={{ px: { xs: 3, sm: 4 }, overflowY: 'auto' }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {/* Expertise Section */}
                  <Box>
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontWeight: 600, 
                        mb: 1.5,
                        fontSize: { xs: '1rem', sm: '1.125rem' },
                        color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155'
                      }}
                    >
                      Expertise
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        fontSize: { xs: '0.875rem', sm: '0.9375rem' },
                        lineHeight: 1.6,
                        color: theme.palette.mode === 'dark' ? '#94a3b8' : '#475569'
                      }}
                    >
                      {viewMoreInterviewer.bio}
                    </Typography>
                  </Box>

                  {/* Skills Section */}
                  <Box>
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontWeight: 600, 
                        mb: 1.5,
                        fontSize: { xs: '1rem', sm: '1.125rem' },
                        color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#334155'
                      }}
                    >
                      Skills
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {viewMoreInterviewer.specialties.map((specialty) => (
                        <Chip
                          key={specialty}
                          label={specialty}
                          size="small"
                          sx={{
                            background: theme.palette.mode === 'dark' 
                              ? 'rgba(15, 118, 110, 0.2)' 
                              : '#f0fdfa',
                            color: theme.palette.mode === 'dark' 
                              ? '#5eead4' 
                              : '#0d9488',
                            fontSize: { xs: '0.75rem', sm: '0.8125rem' },
                            fontWeight: 500,
                            height: '28px',
                            borderRadius: '9999px',
                            px: 2,
                            '& .MuiChip-label': {
                              px: 0
                            }
                          }}
                        />
                      ))}
                    </Box>
                  </Box>
                </Box>
              </DialogContent>

              <DialogActions sx={{ px: { xs: 3, sm: 4 }, pb: { xs: 3, sm: 4 }, pt: 2, gap: 1 }}>
                <Button
                  onClick={() => {
                    setShowViewMoreDialog(false);
                    setViewMoreInterviewer(null);
                  }}
                  sx={{
                    color: theme.palette.mode === 'dark' ? '#94a3b8' : '#64748b',
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    textTransform: 'none',
                    fontWeight: 500
                  }}
                >
                  Close
                </Button>
                <Button
                  variant="contained"
                  onClick={() => {
                    setShowViewMoreDialog(false);
                    openBookingDialog(viewMoreInterviewer);
                  }}
                  sx={{
                    background: '#0f766e',
                    color: '#ffffff',
                    fontWeight: 600,
                    py: 1,
                    px: 3,
                    borderRadius: '0.5rem',
                    textTransform: 'none',
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    '&:hover': {
                      background: '#0d9488',
                    },
                    transition: 'background-color 0.3s ease'
                  }}
                >
                  Request Price and Availability
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Box>
    </Box>
  );
};

export default HumanInterview;
