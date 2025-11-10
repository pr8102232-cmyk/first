import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Avatar,
  Chip,
  TextField,
  Alert,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  CircularProgress,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  User,
  Save,
  ArrowLeft,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
  fetchApplicationInchargeUsers,
  fetchProfiles,
  createProfile,
  updateProfile,
  deleteProfile
} from '../../../firstStepStore/firstStepReducer';
import type { AppDispatch } from '../../../firstStepStore/firstStepStore';

const StyledCard = styled(Card)(() => ({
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
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams] = useSearchParams();
  
  // Get pre-selected candidate from URL params
  const preSelectedCandidateId = searchParams.get('candidateId');
  
  // Get data from Redux store
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const users = useSelector((state: any) => state.userInformation?.applicationIncharge?.users || []);
  const isLoadingUsers = useSelector((state: any) => state.userInformation?.applicationIncharge?.usersLoading || false);
  const usersError = useSelector((state: any) => state.userInformation?.applicationIncharge?.usersError || null);
  
  // Helper function to get subscription chip styling
  const getSubscriptionChipStyle = (subscription: string) => {
    const lowerSub = (subscription || '').toLowerCase();
    
    if (lowerSub.includes('premium')) {
      return {
        backgroundColor: '#10b981', // Green
        color: 'white',
        fontWeight: 600
      };
    } else if (lowerSub.includes('essentials')) {
      return {
        backgroundColor: '#3b82f6', // Blue
        color: 'white',
        fontWeight: 500
      };
    } else if (lowerSub.includes('normal')) {
      return {
        backgroundColor: '#f59e0b', // Orange/Amber
        color: 'white',
        fontWeight: 500
      };
    } else {
      if (lowerSub.includes('li')) {
      return {
        backgroundColor: '#6b7280', // Gray
        color: 'white',
        fontWeight: 500
      };
    }
    }
  };
  
  const profiles = useSelector((state: any) => state.userInformation?.applicationIncharge?.profiles || []);
  const isLoadingProfiles = useSelector((state: any) => state.userInformation?.applicationIncharge?.profilesLoading || false);
  const profilesError = useSelector((state: any) => state.userInformation?.applicationIncharge?.profilesError || null);
  
  // Local state for UI
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | ''>('');
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  
  // Form state
  const [profileType, setProfileType] = useState('');
  const [summary, setSummary] = useState('');
  const [skills, setSkills] = useState('');
  const [professionalExperience, setProfessionalExperience] = useState('');
  
  // UI state
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [profileToDelete, setProfileToDelete] = useState<any>(null);
  
  // Notification state
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });
  
  // Reusable function to fetch users
  const handleFetchUsers = () => {
    console.log('🔄 ApplicationInchargeProfile: Fetching users');
    dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: 'user' }));
  };

  // Fetch users from Redux on component mount
  // Wait for backendUser to be loaded so we can get the Application Incharge user ID
  useEffect(() => {
    if (backendUser?.id || backendUser?.user_id) {
      console.log('🔄 ApplicationInchargeProfile: User loaded, fetching candidates');
      console.log('🔄 ApplicationInchargeProfile: Current user ID:', backendUser?.user_id || backendUser?.id);
      handleFetchUsers();
    } else {
      console.log('⏳ ApplicationInchargeProfile: Waiting for user to load before fetching candidates...');
    }
  }, [dispatch, backendUser?.id, backendUser?.user_id]);

  // Set pre-selected candidate
  useEffect(() => {
    if (preSelectedCandidateId && users.length > 0) {
      setSelectedCandidateId(preSelectedCandidateId);
      console.log('Pre-selected candidate:', preSelectedCandidateId);
    }
  }, [preSelectedCandidateId, users]);
  
  // Fetch profiles when candidate changes
  useEffect(() => {
    if (selectedCandidateId) {
      console.log('🔄 Fetching profiles for candidate:', selectedCandidateId);
      dispatch(fetchProfiles(selectedCandidateId));
    }
  }, [selectedCandidateId, dispatch]);
  
  // Load profile data when profile is selected
  useEffect(() => {
    if (selectedProfileId) {
      const profile = profiles.find((p: any) => p._id === selectedProfileId);
      if (profile) {
        setProfileType(profile.profileType);
        setSummary(profile.summary);
        setSkills(profile.skills);
        setProfessionalExperience(profile.experience);
      }
    } else {
      resetForm();
    }
  }, [selectedProfileId, profiles]);
  
  // Get selected candidate
  const selectedCandidate = users.find((user: any) => user.id === selectedCandidateId);
  
  const resetForm = () => {
    setProfileType('');
    setSummary('');
    setSkills('');
    setProfessionalExperience('');
    setSelectedProfileId('');
  };
  
  const handleCandidateChange = (candidateId: string | '') => {
    setSelectedCandidateId(candidateId);
    console.log('Candidate selected:', candidateId);
    resetForm();
  };
  
  const handleEditProfile = (profile: any) => {
    setSelectedProfileId(profile._id || '');
  };
  
  const handleDeleteClick = (profile: any) => {
    setProfileToDelete(profile);
    setIsDeleteDialogOpen(true);
  };
  
  const handleDeleteConfirm = async () => {
    if (!profileToDelete || !selectedCandidateId) return;

    try {
      await dispatch(deleteProfile({
        user_id: selectedCandidateId,
        profile_id: profileToDelete._id!,
      })).unwrap();
      
      showNotification('Profile deleted successfully', 'success');
      setIsDeleteDialogOpen(false);
      setProfileToDelete(null);
      resetForm();
    } catch (err: any) {
      console.error('Error deleting profile:', err);
      showNotification(err.message || 'Failed to delete profile', 'error');
    }
  };
  
  const handleSave = async () => {
    // Validation
    if (!selectedCandidateId) {
      showNotification('Please select a candidate', 'error');
      return;
    }
    
    if (!profileType.trim()) {
      showNotification('Profile Type is required', 'error');
      return;
    }
    
    if (!summary.trim()) {
      showNotification('Summary is required', 'error');
      return;
    }
    
    if (!skills.trim()) {
      showNotification('Skills are required', 'error');
      return;
    }
    
    if (!professionalExperience.trim()) {
      showNotification('Professional Experience is required', 'error');
      return;
    }
    
    if (!selectedProfileId && profiles.length >= maxProfiles) {
      showNotification(`Maximum ${maxProfiles} profiles allowed per user`, 'error');
      return;
    }

    try {
      setIsSaving(true);

      if (selectedProfileId) {
        // Update existing profile
        await dispatch(updateProfile({
          user_id: selectedCandidateId,
          profile_id: selectedProfileId,
          profileType: profileType.trim(),
          summary: summary.trim(),
          skills: skills.trim(),
          experience: professionalExperience.trim(),
        })).unwrap();
        
        showNotification('Profile updated successfully', 'success');
      } else {
        // Create new profile
        await dispatch(createProfile({
          user_id: selectedCandidateId,
          profileType: profileType.trim(),
          summary: summary.trim(),
          skills: skills.trim(),
          experience: professionalExperience.trim(),
        })).unwrap();
        
        showNotification('Profile created successfully', 'success');
      }

      // Refetch profiles
      dispatch(fetchProfiles(selectedCandidateId));
      resetForm();
    } catch (err: any) {
      console.error('Error saving profile:', err);
      showNotification(err.message || 'Failed to save profile', 'error');
    } finally {
      setIsSaving(false);
    }
  };
  
  const showNotification = (message: string, severity: 'success' | 'error' | 'warning' | 'info') => {
    setNotification({ open: true, message, severity });
  };

  const handleBackToDashboard = () => {
    navigate('/application-incharge/dashboard');
  };
  
  const maxProfiles = 7;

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
          Update candidate profiles and professional information. Create multiple profiles for different job types.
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
              onClick={handleFetchUsers}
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
            {isLoadingUsers ? 'Loading Users...' : 'Refresh Users'}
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
                  onClick={handleFetchUsers}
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
            onOpen={() => {
              // Auto-refresh users when dropdown opens
              console.log('🔄 Dropdown opened - refreshing users...');
              handleFetchUsers();
            }}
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
                  Choose a candidate...
                </Typography>
              </Box>
            </MenuItem>
            {users.map((candidate: any) => (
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
                    label={candidate.subscription || 'No Subscription'} 
                    size="small" 
                    sx={getSubscriptionChipStyle(candidate.subscription)}
                  />
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        
        {/* Selected Candidate Info */}
        {selectedCandidate && (
          <Box sx={{ mt: 3, p: 3, borderRadius: 2, background: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)', border: `1px solid ${theme.palette.info.light}` }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar src={selectedCandidate.avatar} sx={{ width: 50, height: 50 }} />
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.info.dark }}>
                  {selectedCandidate.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  {selectedCandidate.email}
                </Typography>
                <Chip 
                  label={selectedCandidate.subscription || 'No Subscription'} 
                  size="small" 
                  sx={getSubscriptionChipStyle(selectedCandidate.subscription)}
                />
              </Box>
              <Chip 
                label={`${profiles.length} / ${maxProfiles} Profiles`} 
                color={profiles.length >= maxProfiles ? 'error' : 'primary'}
                sx={{ fontSize: '0.9rem', px: 2, py: 2.5 }}
              />
            </Box>
          </Box>
        )}
      </StyledCard>

      {/* Existing Profiles List */}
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
            Existing Profiles
          </Typography>
          
          {isLoadingProfiles ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8 }}>
              <CircularProgress 
                size={60} 
                thickness={4}
                sx={{ 
                  color: theme.palette.primary.main,
                  mb: 3
                }} 
              />
              <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.text.primary, mb: 1 }}>
                Loading profiles...
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Fetching profile data
              </Typography>
            </Box>
          ) : profilesError ? (
            <Alert severity="error">{profilesError}</Alert>
          ) : profiles.length === 0 ? (
            <Alert severity="info">No profiles created yet. Create your first profile below.</Alert>
          ) : (
            <List sx={{ bgcolor: theme.palette.grey[50], borderRadius: 2 }}>
              {profiles.map((profile: any) => (
                <ListItem
                  key={profile._id}
                  sx={{
                    border: `2px solid ${selectedProfileId === profile._id ? theme.palette.primary.main : 'transparent'}`,
                    borderRadius: 2,
                    mb: 1,
                    bgcolor: 'white',
                    cursor: 'pointer',
                    '&:hover': {
                      bgcolor: theme.palette.grey[100],
                    }
                  }}
                  onClick={() => handleEditProfile(profile)}
                >
                  <ListItemText
                    primary={
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
                        {profile.profileType}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary">
                        Updated: {new Date(profile.updatedAt || profile.createdAt || '').toLocaleString()}
                      </Typography>
                    }
                  />
                  <ListItemSecondaryAction>
                    <IconButton 
                      edge="end" 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteClick(profile);
                      }}
                      sx={{ color: theme.palette.error.main }}
                    >
                      <Trash2 size={18} />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )}
        </StyledCard>
      )}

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
            {selectedProfileId ? 'Edit Profile' : 'Create New Profile'}
          </Typography>
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Profile Type */}
            <TextField
              label="Profile Type"
              value={profileType}
              onChange={(e) => setProfileType(e.target.value)}
              placeholder="e.g., DevOps Engineer, Software Engineer, Cyber Security"
              variant="outlined"
              fullWidth
              required
              helperText="A unique name to identify this profile (e.g., DevOps, Cyber Security, Software Engineer)"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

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
              required
              helperText="Professional summary and career objectives"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            {/* Skills Textarea (NEW) */}
            <TextField
              label="Skills"
              multiline
              rows={4}
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Enter relevant skills (e.g., Python, AWS, Docker, Kubernetes)..."
              variant="outlined"
              fullWidth
              required
              helperText="List all relevant technical and soft skills - will be used for ATS-friendly resume generation"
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
              required
              helperText="Detail work experience, projects, and achievements"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            {/* Save Button */}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 3 }}>
              {selectedProfileId && (
                <Button
                  variant="outlined"
                  size="large"
                  onClick={resetForm}
                  disabled={isSaving}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    borderRadius: 3,
                  }}
                >
                  Cancel
                </Button>
              )}
              <Button
                variant="contained"
                size="large"
                startIcon={<Save size={20} />}
                onClick={handleSave}
                disabled={isSaving || !selectedCandidateId || (!profileType.trim() && !summary.trim() && !skills.trim() && !professionalExperience.trim())}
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
                {isSaving ? 'Saving...' : (selectedProfileId ? 'Update Profile' : 'Save Profile')}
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
            Select a candidate to manage their profiles
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            Choose a candidate from the dropdown above to create and manage multiple profiles (up to 7) for different job types.
          </Typography>
        </StyledCard>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={isDeleteDialogOpen} 
        onClose={() => setIsDeleteDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.error.main }}>
            Delete Profile?
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            Are you sure you want to delete the profile "<strong>{profileToDelete?.profileType}</strong>"? 
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button 
            onClick={() => setIsDeleteDialogOpen(false)}
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            variant="contained"
            color="error"
            startIcon={<Trash2 size={20} />}
          >
            Delete Profile
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setNotification({ ...notification, open: false })} 
          severity={notification.severity}
          sx={{ width: '100%' }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ApplicationInchargeProfile;
