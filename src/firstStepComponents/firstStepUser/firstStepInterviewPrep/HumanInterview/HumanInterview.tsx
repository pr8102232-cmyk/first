import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  useTheme,
  Fade,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  IconButton,
  Tooltip,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Paper,
  Rating,
  Divider,
  Badge,
  useMediaQuery,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  ArrowLeft,
  Calendar,
  Clock,
  Users,
  Star,
  MapPin,
  Video,
  DollarSign,
  CheckCircle,
  XCircle,
  Filter,
  Search,
  ChevronRight,
  Award,
  MessageCircle,
  FileText,
  Upload
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: 6,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  animation: `${fadeIn} 0.6s ease-out`,
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.1)',
  },
}));

interface Interviewer {
  id: string;
  name: string;
  title: string;
  company: string;
  experience: number;
  rating: number;
  totalSessions: number;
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
  languages: string[];
  timezone: string;
}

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
  const [filters, setFilters] = useState({
    specialty: '',
    minRating: 0,
    maxRate: 200,
    availability: 'all'
  });
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  // Mock interviewers data
  const mockInterviewers: Interviewer[] = [
    {
      id: '1',
      name: 'Sarah Chen',
      title: 'Senior Software Engineer',
      company: 'Google',
      experience: 8,
      rating: 4.9,
      totalSessions: 156,
      specialties: ['JavaScript', 'React', 'System Design', 'Leadership'],
      avatar: '',
      bio: 'Experienced software engineer with 8+ years at Google. Specializes in frontend development and system design. Passionate about mentoring and helping others grow in their careers.',
      hourlyRate: 120,
      availableSlots: [
        { date: '2024-01-20', time: '10:00', duration: 45, isAvailable: true },
        { date: '2024-01-20', time: '14:00', duration: 45, isAvailable: true },
        { date: '2024-01-21', time: '09:00', duration: 45, isAvailable: true },
        { date: '2024-01-21', time: '15:00', duration: 45, isAvailable: false },
      ],
      languages: ['English', 'Mandarin'],
      timezone: 'PST'
    },
    {
      id: '2',
      name: 'Michael Rodriguez',
      title: 'Principal Engineer',
      company: 'Microsoft',
      experience: 12,
      rating: 4.8,
      totalSessions: 203,
      specialties: ['Python', 'Machine Learning', 'Data Engineering', 'Architecture'],
      avatar: '',
      bio: 'Principal engineer at Microsoft with expertise in machine learning and data engineering. Has conducted 200+ mock interviews and helped many candidates land their dream jobs.',
      hourlyRate: 150,
      availableSlots: [
        { date: '2024-01-20', time: '11:00', duration: 45, isAvailable: true },
        { date: '2024-01-20', time: '16:00', duration: 45, isAvailable: true },
        { date: '2024-01-22', time: '10:00', duration: 45, isAvailable: true },
        { date: '2024-01-22', time: '14:00', duration: 45, isAvailable: true },
      ],
      languages: ['English', 'Spanish'],
      timezone: 'EST'
    },
    {
      id: '3',
      name: 'Emily Johnson',
      title: 'Engineering Manager',
      company: 'Netflix',
      experience: 10,
      rating: 4.9,
      totalSessions: 189,
      specialties: ['Leadership', 'Product Management', 'Agile', 'Team Building'],
      avatar: '',
      bio: 'Engineering manager at Netflix with 10+ years of experience. Specializes in leadership interviews and helping candidates transition into management roles.',
      hourlyRate: 140,
      availableSlots: [
        { date: '2024-01-21', time: '13:00', duration: 45, isAvailable: true },
        { date: '2024-01-21', time: '17:00', duration: 45, isAvailable: true },
        { date: '2024-01-23', time: '09:00', duration: 45, isAvailable: true },
        { date: '2024-01-23', time: '15:00', duration: 45, isAvailable: false },
      ],
      languages: ['English'],
      timezone: 'PST'
    },
    {
      id: '4',
      name: 'David Kim',
      title: 'Staff Engineer',
      company: 'Amazon',
      experience: 9,
      rating: 4.7,
      totalSessions: 134,
      specialties: ['Java', 'Distributed Systems', 'AWS', 'DevOps'],
      avatar: '',
      bio: 'Staff engineer at Amazon with deep expertise in distributed systems and cloud architecture. Known for his thorough technical interviews and practical advice.',
      hourlyRate: 130,
      availableSlots: [
        { date: '2024-01-20', time: '12:00', duration: 45, isAvailable: true },
        { date: '2024-01-22', time: '11:00', duration: 45, isAvailable: true },
        { date: '2024-01-24', time: '10:00', duration: 45, isAvailable: true },
        { date: '2024-01-24', time: '16:00', duration: 45, isAvailable: true },
      ],
      languages: ['English', 'Korean'],
      timezone: 'EST'
    }
  ];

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

  const handleFilterChange = (field: string, value: any) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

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
    setBookingConfirmed(true);
    setShowBookingDialog(false);
    setCurrentStep('confirmation');
  };

  const filteredInterviewers = mockInterviewers.filter(interviewer => {
    if (filters.specialty && !interviewer.specialties.some(s => s.toLowerCase().includes(filters.specialty.toLowerCase()))) {
      return false;
    }
    if (interviewer.rating < filters.minRating) {
      return false;
    }
    if (interviewer.hourlyRate > filters.maxRate) {
      return false;
    }
    if (filters.availability === 'available' && !interviewer.availableSlots.some(slot => slot.isAvailable)) {
      return false;
    }
    return true;
  });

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
        background: '#ffffff',
        p: { xs: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '800px', mx: 'auto', textAlign: 'center' }}>
          <Button
            startIcon={<ArrowLeft size={20} />}
            onClick={() => navigate('/interview-prep')}
            sx={{ mb: 3, alignSelf: 'flex-start' }}
          >
            Back to Interview Prep
          </Button>
          
          <Box sx={{ mt: 8 }}>
            <Users size={80} color={theme.palette.primary.main} style={{ margin: '0 auto 24px' }} />
            <Typography variant="h3" sx={{ fontWeight: 700, color: theme.palette.primary.main, mb: 2 }}>
              Premium Feature
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
              Human Interview bookings are available for premium users only
            </Typography>
            <Button
              variant="contained"
              size="large"
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                py: 2,
                px: 4,
                fontSize: '1.1rem',
                fontWeight: 600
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
        background: '#ffffff',
        p: { xs: 3, md: 6 }
      }}>
        <Box sx={{ maxWidth: '800px', mx: 'auto', textAlign: 'center' }}>
          <Button
            startIcon={<ArrowLeft size={20} />}
            onClick={() => navigate('/interview-prep')}
            sx={{ mb: 3, alignSelf: 'flex-start' }}
          >
            Back to Interview Prep
          </Button>
          
          <Box sx={{ mt: 8 }}>
            <CheckCircle size={80} color="#10b981" style={{ margin: '0 auto 24px' }} />
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#10b981', mb: 2 }}>
              Booking Confirmed!
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
              Your interview session has been successfully booked
            </Typography>
            
            {selectedInterviewer && (
              <StyledCard sx={{ p: 4, mb: 4, textAlign: 'left' }}>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                  Session Details
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar sx={{ background: theme.palette.primary.main }}>
                    <Users size={24} color="white" />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {selectedInterviewer.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedInterviewer.title} at {selectedInterviewer.company}
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Session Type:</strong> {sessionTypes.find(s => s.value === bookingForm.sessionType)?.label}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Date & Time:</strong> {bookingForm.selectedSlot}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Duration:</strong> 45 minutes
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Rate:</strong> ${selectedInterviewer.hourlyRate}/hour
                </Typography>
              </StyledCard>
            )}
            
            <Alert severity="info" sx={{ mb: 4 }}>
              <Typography variant="body2">
                You will receive a confirmation email with the meeting link and additional details within the next few minutes.
              </Typography>
            </Alert>
            
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/interview-prep')}
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                py: 2,
                px: 4,
                fontSize: '1.1rem',
                fontWeight: 600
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
      background: '#ffffff',
      p: { xs: 2, sm: 3, md: 6 }
    }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
        
        {/* Header */}
        <Box sx={{ mb: { xs: 3, md: 4 } }}>
          <Button
            startIcon={<ArrowLeft size={18} />}
            onClick={() => navigate('/interview-prep')}
            sx={{ mb: { xs: 2, md: 3 }, fontSize: { xs: '0.875rem', sm: '1rem' } }}
          >
            Back to Interview Prep
          </Button>
          
          <Typography
            variant="h3"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              fontWeight: 700,
              color: theme.palette.primary.main,
              mb: 2,
              fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' }
            }}
          >
            Book a Human Interview
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' } }}>
            Connect with experienced professionals for personalized mock interviews
          </Typography>
        </Box>

        {/* Filters */}
        <StyledCard sx={{ p: { xs: 2, sm: 3 }, mb: { xs: 3, md: 4 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: { xs: 2, md: 3 } }}>
            <Filter size={20} color={theme.palette.primary.main} />
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              Filter Interviewers
            </Typography>
          </Box>
          
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                label="Specialty"
                value={filters.specialty}
                onChange={(e) => handleFilterChange('specialty', e.target.value)}
                placeholder="e.g., React, Python"
                fullWidth
                size="small"
              />
            </Grid>
            {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Min Rating</InputLabel>
                <Select
                  value={filters.minRating}
                  onChange={(e) => handleFilterChange('minRating', e.target.value)}
                  label="Min Rating"
                >
                  <MenuItem value={0}>Any Rating</MenuItem>
                  <MenuItem value={4}>4+ Stars</MenuItem>
                  <MenuItem value={4.5}>4.5+ Stars</MenuItem>
                  <MenuItem value={4.8}>4.8+ Stars</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Max Rate</InputLabel>
                <Select
                  value={filters.maxRate}
                  onChange={(e) => handleFilterChange('maxRate', e.target.value)}
                  label="Max Rate"
                >
                  <MenuItem value={100}>Under $100/hr</MenuItem>
                  <MenuItem value={150}>Under $150/hr</MenuItem>
                  <MenuItem value={200}>Under $200/hr</MenuItem>
                  <MenuItem value={300}>Any Rate</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Availability</InputLabel>
                <Select
                  value={filters.availability}
                  onChange={(e) => handleFilterChange('availability', e.target.value)}
                  label="Availability"
                >
                  <MenuItem value="all">All Interviewers</MenuItem>
                  <MenuItem value="available">Available This Week</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </StyledCard>

        {/* Interviewers Grid */}
        <Grid container spacing={{ xs: 2, sm: 3 }}>
          {filteredInterviewers.map((interviewer) => (
            <React.Fragment key={interviewer.id}>
              {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
              <Grid item xs={12} md={6}>
              <StyledCard sx={{ p: { xs: 2, sm: 3 }, height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: { xs: 2, sm: 3 }, mb: { xs: 2, md: 3 } }}>
                  <Avatar
                    sx={{
                      width: { xs: 50, sm: 60 },
                      height: { xs: 50, sm: 60 },
                      background: theme.palette.primary.main,
                      fontSize: { xs: '1.25rem', sm: '1.5rem' }
                    }}
                  >
                    {interviewer.name.split(' ').map(n => n[0]).join('')}
                  </Avatar>
                  
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                      {interviewer.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                      {interviewer.title} at {interviewer.company}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <Rating value={interviewer.rating} precision={0.1} size="small" readOnly />
                      <Typography variant="body2" color="text.secondary">
                        {interviewer.rating} ({interviewer.totalSessions} sessions)
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <DollarSign size={16} color={theme.palette.primary.main} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        ${interviewer.hourlyRate}/hour
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                <Typography variant="body2" sx={{ mb: 3, lineHeight: 1.6 }}>
                  {interviewer.bio}
                </Typography>

                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                    Specialties:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {interviewer.specialties.map((specialty) => (
                      <Chip
                        key={specialty}
                        label={specialty}
                        size="small"
                        sx={{
                          background: theme.palette.secondary.main,
                          color: 'white',
                          fontSize: '0.75rem'
                        }}
                      />
                    ))}
                  </Box>
                </Box>

                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                    Available Slots:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {interviewer.availableSlots
                      .filter(slot => slot.isAvailable)
                      .slice(0, 3)
                      .map((slot, index) => (
                        <Chip
                          key={index}
                          label={`${formatDate(slot.date)} ${slot.time}`}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.75rem' }}
                        />
                      ))}
                    {interviewer.availableSlots.filter(slot => slot.isAvailable).length > 3 && (
                      <Chip
                        label={`+${interviewer.availableSlots.filter(slot => slot.isAvailable).length - 3} more`}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.75rem' }}
                      />
                    )}
                  </Box>
                </Box>

                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => openBookingDialog(interviewer)}
                  sx={{
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    '&:hover': {
                      background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`
                    },
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    py: { xs: 1.5, sm: 1.5 }
                  }}
                >
                  Book Interview
                </Button>
              </StyledCard>
            </Grid>
            </React.Fragment>
          ))}
        </Grid>

        {/* Booking Dialog */}
        <Dialog
          open={showBookingDialog}
          onClose={() => setShowBookingDialog(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              m: { xs: 1, sm: 2 },
              maxHeight: { xs: '95vh', sm: '90vh' }
            }
          }}
        >
          <DialogTitle sx={{ px: { xs: 2, sm: 3 } }}>
            <Typography variant="h5" sx={{ fontWeight: 600, fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
              Book Interview Session
            </Typography>
            {selectedInterviewer && (
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, mt: 0.5 }}>
                with {selectedInterviewer.name} - {selectedInterviewer.title} at {selectedInterviewer.company}
              </Typography>
            )}
          </DialogTitle>
          
          <DialogContent sx={{ px: { xs: 2, sm: 3 }, overflowY: 'auto' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, md: 3 }, mt: 2 }}>
              
              {/* Session Type */}
              <FormControl fullWidth>
                <InputLabel>Session Type</InputLabel>
                <Select
                  value={bookingForm.sessionType}
                  onChange={(e) => handleBookingFormChange('sessionType', e.target.value)}
                  label="Session Type"
                >
                  {sessionTypes.map(type => (
                    <MenuItem key={type.value} value={type.value}>
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {type.label}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {type.description}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Target Role */}
              <FormControl fullWidth>
                <InputLabel>Target Role</InputLabel>
                <Select
                  value={bookingForm.targetRole}
                  onChange={(e) => handleBookingFormChange('targetRole', e.target.value)}
                  label="Target Role"
                >
                  {targetRoles.map(role => (
                    <MenuItem key={role} value={role}>{role}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Available Slots */}
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Select Time Slot
                </Typography>
                <Grid container spacing={2}>
                  {selectedInterviewer?.availableSlots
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
                            justifyContent: 'flex-start'
                          }}
                        >
                          <Box>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              {formatDate(slot.date)}
                            </Typography>
                            <Typography variant="body2">
                              {slot.time} ({slot.duration} min)
                            </Typography>
                          </Box>
                        </Button>
                      </Grid>
                      </React.Fragment>
                    ))}
                </Grid>
              </Box>

              {/* Resume Upload */}
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Upload Resume (Optional)
                </Typography>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<Upload size={20} />}
                  fullWidth
                  sx={{ mb: 1 }}
                >
                  {bookingForm.resumeFile ? bookingForm.resumeFile.name : 'Choose Resume File'}
                  <input
                    type="file"
                    hidden
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                  />
                </Button>
                <Typography variant="body2" color="text.secondary">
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
              />

              {/* Pricing Summary */}
              {selectedInterviewer && (
                <Paper sx={{ p: 3, background: '#f8fafc' }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Pricing Summary
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body1">Session Duration:</Typography>
                    <Typography variant="body1">45 minutes</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body1">Hourly Rate:</Typography>
                    <Typography variant="body1">${selectedInterviewer.hourlyRate}/hour</Typography>
                  </Box>
                  <Divider sx={{ my: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Total Cost:
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
                      ${Math.round(selectedInterviewer.hourlyRate * 0.75)}
                    </Typography>
                  </Box>
                </Paper>
              )}
            </Box>
          </DialogContent>
          
          <DialogActions sx={{ p: { xs: 2, sm: 3 }, flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 1, sm: 0 } }}>
            <Button 
              onClick={() => setShowBookingDialog(false)}
              fullWidth={isMobile}
              sx={{ fontSize: { xs: '0.875rem', sm: '1rem' }, order: { xs: 2, sm: 1 } }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={confirmBooking}
              disabled={!bookingForm.selectedSlot || !bookingForm.targetRole}
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                '&:hover': {
                  background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`
                },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                order: { xs: 1, sm: 2 }
              }}
              fullWidth={isMobile}
            >
              Confirm Booking
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default HumanInterview;
