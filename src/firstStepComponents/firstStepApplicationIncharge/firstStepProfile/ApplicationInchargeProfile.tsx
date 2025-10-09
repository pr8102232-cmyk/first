import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Avatar,
  Chip,
  TextField,
  Alert,
  CircularProgress,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  User,
  Save,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ApplicationInchargeService from '../../../firstStepServices/firstStepUserDetail';

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: 12,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
  },
}));

const ApplicationInchargeProfile: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Get pre-selected candidate from URL params
  const preSelectedCandidateId = searchParams.get('candidateId');
  
  // Real users data state
  const [users, setUsers] = useState<any[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  
  // State management
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | ''>('');
  const [summary, setSummary] = useState('');
  const [professionalExperience, setProfessionalExperience] = useState('');
  
  // Fetch users from backend on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoadingUsers(true);
    setUsersError(null);
    try {
      const response = await ApplicationInchargeService.getAllUsers(100, 0);
      const allUsers = ApplicationInchargeService.transformUsersData(response.users || []);
      
      // Filter out admin/management roles from candidate list
      const adminRoles = ['superadmin', 'application_incharge', 'job_collector'];
      const candidateUsers = allUsers.filter(user => {
        const userRole = user.role?.toLowerCase() || '';
        const isAdminRole = adminRoles.includes(userRole);
        
        if (isAdminRole) {
          console.log(`🚫 Filtered out admin user: ${user.name} (role: ${user.role})`);
        }
        
        return !isAdminRole;
      });
      
      setUsers(candidateUsers);
      console.log('✅ ApplicationInchargeProfile: Candidate users loaded (admin roles filtered):', {
        totalUsers: allUsers.length,
        candidateUsers: candidateUsers.length,
        filteredOut: allUsers.length - candidateUsers.length
      });
    } catch (error: any) {
      console.error('❌ ApplicationInchargeProfile: Error loading users:', error);
      setUsersError(error.message || 'Failed to load users');
    } finally {
      setIsLoadingUsers(false);
    }
  };

  // Set pre-selected candidate
  useEffect(() => {
    if (preSelectedCandidateId && users.length > 0) {
      setSelectedCandidateId(preSelectedCandidateId);
      console.log('Pre-selected candidate:', preSelectedCandidateId);
    }
  }, [preSelectedCandidateId, users]);
  
  // Get selected candidate
  const selectedCandidate = users.find(user => user.id === selectedCandidateId);
  
  const handleCandidateChange = (candidateId: string | '') => {
    setSelectedCandidateId(candidateId);
    console.log('Candidate selected:', candidateId);
    
    // Reset textareas when candidate changes
    setSummary('');
    setProfessionalExperience('');
  };
  
  const handleSave = () => {
    const profileData = {
      candidate: selectedCandidate,
      summary: summary,
      professionalExperience: professionalExperience,
      timestamp: new Date().toISOString()
    };
    
    console.log('Profile data saved:', profileData);
    
    // Show success message
    alert(`Profile updated for ${selectedCandidate?.name || 'selected candidate'}`);
  };

  const handleBackToDashboard = () => {
    navigate('/application-incharge/dashboard');
  };

  return (
    <Box sx={{ p: 3, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<ArrowLeft size={20} />}
          onClick={handleBackToDashboard}
          sx={{ mb: 2 }}
        >
          Back to Dashboard
        </Button>
        <Typography 
          variant="h4" 
          sx={{ 
            fontFamily: "Rotunda Regular, sans-serif",
            fontWeight: 700, 
            color: theme.palette.primary.main, 
            mb: 1 
          }}
        >
          Candidate Profile Management
        </Typography>
        <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
          Update candidate profiles and professional information.
        </Typography>
      </Box>

      {/* Candidate Selection */}
      <StyledCard sx={{ p: 4, mb: 4, background: 'white' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography
            variant="h5"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 600,
            }}
          >
            Select Candidate
          </Typography>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={16} />}
            onClick={fetchUsers}
            disabled={isLoadingUsers}
            sx={{
              borderColor: theme.palette.primary.main,
              color: theme.palette.primary.main,
              '&:hover': {
                borderColor: theme.palette.primary.dark,
                backgroundColor: theme.palette.primary.light + '10'
              }
            }}
          >
            {isLoadingUsers ? 'Loading...' : 'Refresh Users'}
          </Button>
        </Box>

        {/* Error Display */}
        {usersError && (
          <Alert 
            severity="error" 
            sx={{ mb: 3 }}
            action={
              <Button 
                color="inherit" 
                size="small" 
                onClick={fetchUsers}
                disabled={isLoadingUsers}
              >
                Retry
              </Button>
            }
          >
            Failed to load users: {usersError}
          </Alert>
        )}
        
        <FormControl fullWidth>
          <InputLabel>Choose Candidate</InputLabel>
          <Select
            value={selectedCandidateId}
            label="Choose Candidate"
            onChange={(e) => handleCandidateChange(e.target.value as string)}
            disabled={isLoadingUsers}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              }
            }}
          >
            <MenuItem value="">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, opacity: 0.6 }}>
                <User size={20} />
                <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                  {isLoadingUsers ? 'Loading users...' : 'Choose a candidate...'}
                </Typography>
              </Box>
            </MenuItem>
            {isLoadingUsers ? (
              <MenuItem disabled>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                  <CircularProgress size={20} />
                  <Typography variant="body2">Loading users...</Typography>
                </Box>
              </MenuItem>
            ) : usersError ? (
              <MenuItem disabled>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                  <Typography variant="body2" color="error">
                    Error loading users: {usersError}
                  </Typography>
                  <Button 
                    size="small" 
                    startIcon={<RefreshCw size={16} />}
                    onClick={(e) => {
                      e.stopPropagation();
                      fetchUsers();
                    }}
                  >
                    Retry
                  </Button>
                </Box>
              </MenuItem>
            ) : (
              users.map((candidate) => (
                <MenuItem key={candidate.id} value={candidate.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                    <Avatar src={candidate.avatar} sx={{ width: 32, height: 32 }} />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {candidate.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {candidate.email}
                      </Typography>
                    </Box>
                    <Chip 
                      label={candidate.status} 
                      size="small" 
                      color={candidate.status === 'Active' ? 'success' : 'warning'}
                    />
                  </Box>
                </MenuItem>
              ))
            )}
          </Select>
        </FormControl>
        
        {/* Selected Candidate Info */}
        {selectedCandidate && (
          <Box sx={{ mt: 3, p: 3, borderRadius: 2, background: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)', border: `1px solid ${theme.palette.info.light}` }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar src={selectedCandidate.avatar} sx={{ width: 50, height: 50 }} />
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.info.dark }}>
                  {selectedCandidate.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedCandidate.email}
                </Typography>
              </Box>
            </Box>
          </Box>
        )}
      </StyledCard>

      {/* Profile Form */}
      {selectedCandidateId && (
        <StyledCard sx={{ p: 4, mb: 4, background: 'white' }}>
          <Typography
            variant="h5"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 600,
              mb: 3
            }}
          >
            Profile Information
          </Typography>
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Summary Textarea */}
            <TextField
              label="Summary"
              multiline
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Enter candidate summary..."
              variant="outlined"
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            {/* Professional Experience Textarea */}
            <TextField
              label="Professional Experience"
              multiline
              rows={6}
              value={professionalExperience}
              onChange={(e) => setProfessionalExperience(e.target.value)}
              placeholder="Enter professional experience details..."
              variant="outlined"
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            {/* Save Button */}
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<Save size={20} />}
                onClick={handleSave}
                disabled={!selectedCandidateId || (!summary.trim() && !professionalExperience.trim())}
                sx={{
                  background: theme.palette.primary.main,
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                  '&:hover': {
                    background: theme.palette.primary.dark,
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.25)',
                    transform: 'translateY(-2px)',
                  }
                }}
              >
                Save Profile
              </Button>
            </Box>
          </Box>
        </StyledCard>
      )}

      {/* Instructions */}
      {!selectedCandidateId && (
        <StyledCard sx={{ p: 4, background: 'white' }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              mb: 2,
              color: theme.palette.text.primary,
              textAlign: 'center'
            }}
          >
            Select a candidate to manage their profile
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            Choose a candidate from the dropdown above to update their summary and professional experience.
          </Typography>
        </StyledCard>
      )}
    </Box>
  );
};

export default ApplicationInchargeProfile;
