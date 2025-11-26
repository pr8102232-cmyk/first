import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Avatar,
  Chip,
  Tabs,
  Tab,
  useTheme,
  Alert,
  CircularProgress,
 
  IconButton,
  Grid,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  User,
  Save,
  GraduationCap,
  Linkedin,
  Github,
  Briefcase,
  Crown,
  Trash2,
  Edit,
  Calendar,
  MapPin,
  FileText,
  Phone,
  Home,
  FolderKanban,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useAuth0 } from '@auth0/auth0-react';
import { getProfiles } from '../../../firstStepServices/firstStepProfileService';
import type { ProfileData } from '../../../firstStepServices/firstStepProfileService';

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

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`profile-tabpanel-${index}`}
      aria-labelledby={`profile-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const Profile: React.FC = () => {
  const theme = useTheme();
  const { user: auth0User } = useAuth0();
  const [tabValue, setTabValue] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  
  // Resume Engine Profile state
  const [resumeProfiles, setResumeProfiles] = useState<ProfileData[]>([]);
  const [isLoadingProfiles, setIsLoadingProfiles] = useState(false);
  const [profilesError, setProfilesError] = useState<string | null>(null);
  
  // Get user data from Redux
  const userInformation = useSelector((state: any) => state.userInformation);
  const backendUser = userInformation?.user;
  const directPremiumSubscription = userInformation?.premiumSubscription;
  
  // Check if user has premium subscription
  const isPremiumUser = ['Premium Plan', 'Elite', 'Essentials', 'Premium'].includes(directPremiumSubscription?.type);
  
  // User info
  const userName = backendUser?.name || auth0User?.name || auth0User?.nickname || auth0User?.email?.split('@')[0] || 'User';
  const userEmail = backendUser?.email || auth0User?.email || 'user@example.com';
  const userPicture = backendUser?.avatar || backendUser?.picture || auth0User?.picture || auth0User?.avatar;

  // Helper function to get userId
  const getUserId = () => {
    return backendUser?.user_id || backendUser?.id || backendUser?.sub || auth0User?.sub;
  };

  // Form state
  const [profileData, setProfileData] = useState({
    fullName: '',
    address: '',
    phoneNumber: '',
    collegeName: '',
    linkedin: '',
    github: '',
    personalProjects: '',
    jobExperience: [
      {
        id: 1,
        companyName: '',
        timeline: '',
        location: '',
        description: ''
      }
    ]
  });

  // Load existing profile data from Personal_profile collection
  useEffect(() => {
    const loadProfileData = async () => {
      try {
        setIsLoading(true);
        
        const userId = getUserId();
        
        if (!userId) {
          setIsLoading(false);
          setIsEditing(true);
          return;
        }
        
        try {
          const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
          const response = await fetch(`${API_BASE_URL}/firstStep/personal-profile/get`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ user_id: userId }),
          });

          if (!response.ok) {
            throw new Error('Failed to fetch personal profile');
          }

          const result = await response.json();
          const profile = result.profile;
          
          if (profile) {
            setProfileData({
              fullName: profile.fullName || '',
              address: profile.address || '',
              phoneNumber: profile.phoneNumber || '',
              collegeName: profile.collegeName || '',
              linkedin: profile.linkedin || '',
              github: profile.github || '',
              personalProjects: profile.personalProjects || '',
              jobExperience: profile.jobExperience && profile.jobExperience.length > 0 
                ? profile.jobExperience.map((job: any, index: number) => ({
                    id: job.id || Date.now() + index,
                    companyName: job.companyName || '',
                    timeline: job.timeline || '',
                    location: job.location || '',
                    description: job.description || ''
                  }))
                : [{
                    id: 1,
                    companyName: '',
                    timeline: '',
                    location: '',
                    description: ''
                  }]
            });
            
            // Check if profile has data - if yes, start in view mode
            const hasData = !!(
              profile.fullName || 
              profile.address || 
              profile.phoneNumber || 
              profile.collegeName || 
              profile.linkedin || 
              profile.github || 
              profile.personalProjects ||
              (profile.jobExperience && profile.jobExperience.length > 0 && profile.jobExperience[0].companyName)
            );
            setIsEditing(!hasData);
          } else {
            setIsEditing(true);
          }
        } catch (error) {
          setIsEditing(true);
        }
      } catch (error) {
        setIsEditing(true);
      } finally {
        setIsLoading(false);
      }
    };

    if (backendUser || auth0User) {
      loadProfileData();
    } else {
      setIsLoading(false);
      setIsEditing(true);
    }
  }, [backendUser, auth0User]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    
    // Fetch profiles when Resume Engine Profile tab is selected
    if (newValue === 1) {
      fetchResumeProfiles();
    }
  };
  
  // Fetch profiles created by Application Incharge
  const fetchResumeProfiles = async () => {
    const userId = getUserId();
    
    if (!userId) {
      return;
    }
    
    try {
      setIsLoadingProfiles(true);
      setProfilesError(null);
      
      const profiles = await getProfiles(userId);
      setResumeProfiles(profiles || []);
    } catch (error: any) {
      setProfilesError(error.message || 'Failed to load profiles');
      setResumeProfiles([]);
    } finally {
      setIsLoadingProfiles(false);
    }
  };

  // Fetch profiles when Resume Engine Profile tab is active on mount
  useEffect(() => {
    if (tabValue === 1 && getUserId()) {
      fetchResumeProfiles();
    }
  }, [tabValue, backendUser?.user_id, backendUser?.id, backendUser?.sub, auth0User?.sub]);

  const handleInputChange = (field: string, value: any) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleJobExperienceChange = (index: number, field: string, value: any) => {
    setProfileData(prev => ({
      ...prev,
      jobExperience: prev.jobExperience.map((job, i) => 
        i === index ? { ...job, [field]: value } : job
      )
    }));
  };

  const addJobExperience = () => {
    setProfileData(prev => ({
      ...prev,
      jobExperience: [
        ...prev.jobExperience,
        {
          id: Date.now(),
          companyName: '',
          timeline: '',
          location: '',
          description: ''
        }
      ]
    }));
  };

  const removeJobExperience = (index: number) => {
    setProfileData(prev => ({
      ...prev,
      jobExperience: prev.jobExperience.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    
    try {
      const userId = getUserId();
      
      if (!userId) {
        throw new Error('User ID not available');
      }
      
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      
      // Save profile data to Personal_profile collection
      const response = await fetch(`${API_BASE_URL}/firstStep/personal-profile/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          fullName: profileData.fullName || undefined,
          address: profileData.address || undefined,
          phoneNumber: profileData.phoneNumber || undefined,
          collegeName: profileData.collegeName || undefined,
          linkedin: profileData.linkedin || undefined,
          github: profileData.github || undefined,
          personalProjects: profileData.personalProjects || undefined,
          jobExperience: profileData.jobExperience || undefined
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || errorData.message || 'Failed to save profile');
      }

      await response.json();
      
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      
      // Reload profile data from Personal_profile collection to ensure UI is in sync
      if (userId) {
        try {
          const reloadResponse = await fetch(`${API_BASE_URL}/firstStep/personal-profile/get`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ user_id: userId }),
          });

          if (reloadResponse.ok) {
            const reloadResult = await reloadResponse.json();
            const profile = reloadResult.profile;
            
            if (profile) {
              setProfileData({
                fullName: profile.fullName || '',
                address: profile.address || '',
                phoneNumber: profile.phoneNumber || '',
                collegeName: profile.collegeName || '',
                linkedin: profile.linkedin || '',
                github: profile.github || '',
                personalProjects: profile.personalProjects || '',
                jobExperience: profile.jobExperience && profile.jobExperience.length > 0 
                  ? profile.jobExperience.map((job: any, index: number) => ({
                      id: job.id || Date.now() + index,
                      companyName: job.companyName || '',
                      timeline: job.timeline || '',
                      location: job.location || '',
                      description: job.description || ''
                    }))
                  : [{
                      id: 1,
                      companyName: '',
                      timeline: '',
                      location: '',
                      description: ''
                    }]
              });
            }
          }
        } catch (reloadError) {
          // Silently handle reload error
        }
      }
      
      // Exit edit mode after successful save
      setIsEditing(false);
    } catch (error: any) {
      alert(error.message || 'Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };
  
  // Handle Edit button click
  const handleEditClick = () => {
    setIsEditing(true);
  };

  return (
    <Box sx={{ maxWidth: '1200px', mx: 'auto', mt: { xs: 6, md: 4 }, px: { xs: 2, sm: 3, md: 4 } }}>
        {/* Page Header */}
        <Box sx={{ mb: { xs: 3, md: 4 } }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 700,
              mb: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' }
            }}
          >
            <User size={28} />
            Profile
          </Typography>
          <Typography 
            variant="body1" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
          >
            Manage your profile information
          </Typography>
        </Box>

        {/* Profile Header */}
        <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, md: 4 } }}>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'center', sm: 'flex-start' },
            gap: { xs: 2, sm: 4 }, 
            mb: { xs: 2, sm: 3 }
          }}>
            <Avatar
              sx={{
                width: { xs: 80, sm: 100 },
                height: { xs: 80, sm: 100 },
                border: `4px solid ${theme.palette.secondary.main}`,
              }}
              src={userPicture}
              alt={userName}
            />
            <Box sx={{ flexGrow: 1, width: { xs: '100%', sm: 'auto' }, textAlign: { xs: 'center', sm: 'left' } }}>
              <Typography
                variant="h4"
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  color: theme.palette.text.primary,
                  fontWeight: 700,
                  mb: 1,
                  fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' }
                }}
              >
                {userName}
              </Typography>
              <Typography 
                variant="h6" 
                color="text.secondary" 
                sx={{ 
                  mb: { xs: 1.5, sm: 2 },
                  fontSize: { xs: '0.9rem', sm: '1.25rem' },
                  wordBreak: 'break-word'
                }}
              >
                {userEmail}
              </Typography>
              <Box sx={{ 
                display: 'flex', 
                gap: { xs: 1.5, sm: 2 }, 
                alignItems: 'center', 
                flexWrap: 'wrap',
                justifyContent: { xs: 'center', sm: 'flex-start' }
              }}>
                <Chip 
                  label={directPremiumSubscription?.type || 'Standard User'} 
                  sx={{
                    background: isPremiumUser ? theme.palette.secondary.main : theme.palette.grey[500],
                    color: 'white',
                    fontWeight: 600,
                    fontSize: { xs: '0.8rem', sm: '0.9rem' }
                  }}
                />
                {directPremiumSubscription?.startDate && directPremiumSubscription?.endDate && (
                  <Typography 
                    variant="caption" 
                    color="text.secondary" 
                    sx={{ 
                      fontStyle: 'italic',
                      fontSize: { xs: '0.75rem', sm: '0.875rem' }
                    }}
                  >
                    Plan valid until {new Date(directPremiumSubscription.endDate).toLocaleDateString()}
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>
        </StyledCard>

        {/* Tabs */}
        <StyledCard>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              aria-label="profile tabs"
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                '& .MuiTab-root': {
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 600,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  textTransform: 'none',
                  minHeight: { xs: 48, sm: 64 },
                  px: { xs: 1.5, sm: 3 }
                }
              }}
            >
              <Tab 
                icon={<User size={20} />} 
                iconPosition="start"
                label="Profile" 
                id="profile-tab-0"
                aria-controls="profile-tabpanel-0"
              />
              <Tab 
                icon={<Crown size={20} />} 
                iconPosition="start"
                label="Resume Engine Profile" 
                id="profile-tab-1"
                aria-controls="profile-tabpanel-1"
              />
            </Tabs>
          </Box>

          <CardContent sx={{ p: { xs: 2, sm: 3, md: 4 }, position: 'relative' }}>
            {/* Profile Tab */}
            <TabPanel value={tabValue} index={0}>
              <Box sx={{ mb: { xs: 3, sm: 4 } }}>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "Rotunda Regular, sans-serif",
                    color: theme.palette.primary.main,
                    fontWeight: 700,
                    mb: { xs: 2, sm: 3 },
                    display: 'flex',
                    alignItems: 'center',
                    gap: { xs: 0.5, sm: 1 },
                    fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' }
                  }}
                >
                  <User size={24} />
                  Basic Information
                </Typography>

                {saveSuccess && (
                  <Alert 
                    severity="success" 
                    sx={{ 
                      mb: { xs: 2, sm: 3 },
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}
                  >
                    Profile saved successfully! Your changes have been updated.
                  </Alert>
                )}

                {isLoading && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: { xs: 3, sm: 4 } }}>
                    <CircularProgress size={40} sx={{ color: theme.palette.secondary.main }} />
                  </Box>
                )}

                {!isLoading && (
                  <Grid container spacing={{ xs: 2, sm: 3 }}>
                    {/* Full Name */}
                    {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Full Name"
                        value={profileData.fullName}
                        onChange={(e) => handleInputChange('fullName', e.target.value)}
                        placeholder="Enter your full name"
                        disabled={!isEditing}
                        InputProps={{
                          startAdornment: (
                            <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                              <User size={20} color={theme.palette.text.secondary} />
                            </Box>
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          },
                          '& .MuiInputLabel-root': {
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          }
                        }}
                      />
                    </Grid>

                    {/* Phone Number */}
                    {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Phone Number"
                        value={profileData.phoneNumber}
                        onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                        placeholder="Enter your phone number"
                        disabled={!isEditing}
                        InputProps={{
                          startAdornment: (
                            <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                              <Phone size={20} color={theme.palette.text.secondary} />
                            </Box>
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          },
                          '& .MuiInputLabel-root': {
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          }
                        }}
                      />
                    </Grid>

                    {/* Address */}
                    {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Address"
                        value={profileData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        placeholder="Enter your address"
                        disabled={!isEditing}
                        InputProps={{
                          startAdornment: (
                            <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                              <Home size={20} color={theme.palette.text.secondary} />
                            </Box>
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          },
                          '& .MuiInputLabel-root': {
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          }
                        }}
                      />
                    </Grid>

                    {/* College Name */}
                    {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="College Name"
                        value={profileData.collegeName}
                        onChange={(e) => handleInputChange('collegeName', e.target.value)}
                        placeholder="college/university name"
                        disabled={!isEditing}
                        InputProps={{
                          startAdornment: (
                            <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                              <GraduationCap size={20} color={theme.palette.text.secondary} />
                            </Box>
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          },
                          '& .MuiInputLabel-root': {
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          }
                        }}
                      />
                    </Grid>

                  {/* LinkedIn */}
                  {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="LinkedIn Profile URL"
                      value={profileData.linkedin}
                      onChange={(e) => handleInputChange('linkedin', e.target.value)}
                      placeholder="https://linkedin.com/in/yourprofile"
                      disabled={!isEditing}
                      InputProps={{
                        startAdornment: (
                          <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                            <Linkedin size={20} color={theme.palette.text.secondary} />
                          </Box>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        },
                        '& .MuiInputLabel-root': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        }
                      }}
                    />
                  </Grid>

                  {/* GitHub */}
                  {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="GitHub Profile URL"
                      value={profileData.github}
                      onChange={(e) => handleInputChange('github', e.target.value)}
                      placeholder="https://github.com/yourusername"
                      disabled={!isEditing}
                      InputProps={{
                        startAdornment: (
                          <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                            <Github size={20} color={theme.palette.text.secondary} />
                          </Box>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        },
                        '& .MuiInputLabel-root': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        }
                      }}
                    />
                  </Grid>
                  </Grid>
                )}

                {/* Personal Projects Section - Available for all users */}
                {!isLoading && (
                  <Box sx={{ mt: { xs: 4, sm: 6 } }}>
                    <Typography
                      variant="h5"
                      sx={{
                        fontFamily: "Rotunda Regular, sans-serif",
                        color: theme.palette.primary.main,
                        fontWeight: 700,
                        mb: { xs: 2, sm: 3 },
                        display: 'flex',
                        alignItems: 'center',
                        gap: { xs: 0.5, sm: 1 },
                        fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' }
                      }}
                    >
                      <FolderKanban size={24} />
                      Personal Projects(Optional)
                     
                    </Typography>

                    <Card
                      sx={{
                        p: { xs: 2, sm: 3 },
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2,
                      }}
                    >
                      <TextField
                        fullWidth
                        label="Personal Projects"
                        value={profileData.personalProjects}
                        onChange={(e) => handleInputChange('personalProjects', e.target.value)}
                        multiline
                        rows={6}
                        placeholder="Describe your personal projects, side projects, or portfolio work..."
                        disabled={!isEditing}
                        InputProps={{
                          startAdornment: (
                            <Box 
                              sx={{ 
                                mr: 1, 
                                mt: 1.5, 
                                display: 'flex', 
                                alignItems: 'flex-start',
                                alignSelf: 'flex-start'
                              }}
                            >
                              <FolderKanban size={20} color={theme.palette.text.secondary} />
                            </Box>
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            alignItems: 'flex-start',
                            fontSize: { xs: '0.875rem', sm: '1rem' },
                            '& textarea': {
                              paddingTop: '14px',
                            }
                          },
                          '& .MuiInputBase-inputMultiline': {
                            paddingTop: '14px',
                          },
                          '& .MuiInputLabel-root': {
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          }
                        }}
                      />
                    </Card>
                  </Box>
                )}

                {/* Job Experience Section - Available for all users */}
                {!isLoading && (
                  <Box sx={{ mt: { xs: 4, sm: 6 } }}>
                    <Typography
                      variant="h5"
                      sx={{
                        fontFamily: "Rotunda Regular, sans-serif",
                        color: theme.palette.primary.main,
                        fontWeight: 700,
                        mb: { xs: 2, sm: 3 },
                        display: 'flex',
                        alignItems: 'center',
                        gap: { xs: 0.5, sm: 1 },
                        fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' }
                      }}
                    >
                      <Briefcase size={24} />
                      Job Experience
                    </Typography>

                    {profileData.jobExperience.map((job, index) => (
                      <Card
                        key={job.id}
                        sx={{
                          mb: { xs: 2, sm: 3 },
                          p: { xs: 2, sm: 3 },
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 2,
                        }}
                      >
                        <Box sx={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center', 
                          mb: { xs: 2, sm: 3 } 
                        }}>
                          <Typography 
                            variant="h6" 
                            sx={{ 
                              fontWeight: 600,
                              fontSize: { xs: '1rem', sm: '1.25rem' }
                            }}
                          >
                            Experience {index + 1}
                          </Typography>
                          {profileData.jobExperience.length > 1 && isEditing && (
                            <IconButton
                              onClick={() => removeJobExperience(index)}
                              color="error"
                              size="small"
                              sx={{
                                '&:hover': {
                                  backgroundColor: 'rgba(211, 47, 47, 0.08)',
                                }
                              }}
                            >
                              <Trash2 size={18} />
                            </IconButton>
                          )}
                        </Box>

                        <Grid container spacing={{ xs: 2, sm: 3 }}>
                          {/* Company Name */}
                          {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label="Company Name"
                              value={job.companyName}
                              onChange={(e) => handleJobExperienceChange(index, 'companyName', e.target.value)}
                              placeholder="Enter company name"
                              disabled={!isEditing}
                              InputProps={{
                                startAdornment: (
                                  <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                                    <Briefcase size={20} color={theme.palette.text.secondary} />
                                  </Box>
                                ),
                              }}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 2,
                                  fontSize: { xs: '0.875rem', sm: '1rem' }
                                },
                                '& .MuiInputLabel-root': {
                                  fontSize: { xs: '0.875rem', sm: '1rem' }
                                }
                              }}
                            />
                          </Grid>

                          {/* Timeline */}
                          {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label="Timeline"
                              value={job.timeline}
                              onChange={(e) => handleJobExperienceChange(index, 'timeline', e.target.value)}
                              placeholder="e.g., Jan 2021 – May 2023"
                              disabled={!isEditing}
                              InputProps={{
                                startAdornment: (
                                  <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                                    <Calendar size={20} color={theme.palette.text.secondary} />
                                  </Box>
                                ),
                              }}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 2,
                                  fontSize: { xs: '0.875rem', sm: '1rem' }
                                },
                                '& .MuiInputLabel-root': {
                                  fontSize: { xs: '0.875rem', sm: '1rem' }
                                }
                              }}
                            />
                          </Grid>

                          {/* Location */}
                          {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label="Location"
                              value={job.location}
                              onChange={(e) => handleJobExperienceChange(index, 'location', e.target.value)}
                              placeholder="e.g., New York, NY or Remote"
                              disabled={!isEditing}
                              InputProps={{
                                startAdornment: (
                                  <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                                    <MapPin size={20} color={theme.palette.text.secondary} />
                                  </Box>
                                ),
                              }}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 2,
                                  fontSize: { xs: '0.875rem', sm: '1rem' }
                                },
                                '& .MuiInputLabel-root': {
                                  fontSize: { xs: '0.875rem', sm: '1rem' }
                                }
                              }}
                            />
                          </Grid>

                          {/* Description / Points */}
                          <Box sx={{ width: '100%' }}>
                            <TextField
                              fullWidth
                              label="Points / Description"
                              value={job.description}
                              onChange={(e) => handleJobExperienceChange(index, 'description', e.target.value)}
                              multiline
                              rows={6}
                              placeholder="Description"
                              disabled={!isEditing}
                              InputProps={{
                                startAdornment: (
                                  <Box 
                                    sx={{ 
                                      mr: 1, 
                                      mt: 1.5, 
                                      display: 'flex', 
                                      alignItems: 'flex-start',
                                      alignSelf: 'flex-start'
                                    }}
                                  >
                                    <FileText size={20} color={theme.palette.text.secondary} />
                                  </Box>
                                ),
                              }}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 2,
                                  alignItems: 'flex-start',
                                  fontSize: { xs: '0.875rem', sm: '1rem' },
                                  '& textarea': {
                                    paddingTop: '14px',
                                  }
                                },
                                '& .MuiInputBase-inputMultiline': {
                                  paddingTop: '14px',
                                },
                                '& .MuiInputLabel-root': {
                                  fontSize: { xs: '0.875rem', sm: '1rem' }
                                }
                              }}
                            />
                          </Box>
                        </Grid>
                      </Card>
                    ))}

                    {isEditing && (
                      <Button
                        variant="outlined"
                        onClick={addJobExperience}
                        startIcon={<Briefcase size={18} />}
                        sx={{
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          mb: { xs: 3, sm: 4 },
                          width: { xs: '100%', sm: 'auto' },
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                          px: { xs: 2, sm: 4 },
                          py: { xs: 1, sm: 1.5 }
                        }}
                      >
                        Add Another Experience
                      </Button>
                    )}
                  </Box>
                )}

                {/* Edit/Save Button */}
                {!isLoading && (
                  <Box sx={{ 
                    display: 'flex', 
                    justifyContent: { xs: 'stretch', sm: 'flex-end' }, 
                    mt: { xs: 3, sm: 4 } 
                  }}>
                    {!isEditing ? (
                      <Button
                        variant="contained"
                        onClick={handleEditClick}
                        startIcon={<Edit size={18} />}
                        sx={{
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          width: { xs: '100%', sm: 'auto' },
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                          px: { xs: 2, sm: 4 },
                          py: { xs: 1, sm: 1.5 },
                          background: theme.palette.primary.main,
                          '&:hover': {
                            background: theme.palette.primary.dark,
                          }
                        }}
                      >
                        Edit Profile
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        onClick={handleSave}
                        disabled={isSaving}
                        startIcon={isSaving ? <CircularProgress size={18} /> : <Save size={18} />}
                        sx={{
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          width: { xs: '100%', sm: 'auto' },
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                          px: { xs: 2, sm: 4 },
                          py: { xs: 1, sm: 1.5 },
                          background: theme.palette.secondary.main,
                          '&:hover': {
                            background: theme.palette.secondary.dark,
                          }
                        }}
                      >
                        {isSaving ? 'Saving...' : 'Save Profile'}
                      </Button>
                    )}
                  </Box>
                )}
              </Box>
            </TabPanel>

            {/* Resume Engine Profile Tab - Display profiles created by Application Incharge */}
            <TabPanel value={tabValue} index={1}>
              {!isPremiumUser && (
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  minHeight: { xs: '300px', sm: '400px' },
                  textAlign: 'center',
                  py: { xs: 4, sm: 6 },
                  px: { xs: 2, sm: 0 }
                }}>
                  <Box sx={{
                    width: { xs: 60, sm: 80 },
                    height: { xs: 60, sm: 80 },
                    borderRadius: '50%',
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                    mb: { xs: 2, sm: 3 }
                  }}>
                    <Crown size={36} color="white" />
                  </Box>
                  <Typography 
                    variant="h5" 
                    sx={{ 
                      fontFamily: "Rotunda Regular, sans-serif",
                      color: theme.palette.primary.main,
                      fontWeight: 700,
                      mb: { xs: 1.5, sm: 2 },
                      fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' }
                    }}
                  >
                    Upgrade to Premium
                  </Typography>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      color: theme.palette.text.secondary,
                      mb: { xs: 3, sm: 4 },
                      maxWidth: '500px',
                      lineHeight: 1.6,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      px: { xs: 2, sm: 0 }
                    }}
                  >
                    Please upgrade to Premium Plan to access Resume Engine Profile features and manage your job experience details.
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<Crown size={20} />}
                    onClick={() => {
                      // Navigate to pricing/upgrade page
                      window.location.href = '/#pricing';
                    }}
                    sx={{
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      width: { xs: '100%', sm: 'auto' },
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      px: { xs: 2, sm: 4 },
                      py: { xs: 1, sm: 1.5 },
                      background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
                      '&:hover': {
                        background: `linear-gradient(135deg, ${theme.palette.secondary.dark}, ${theme.palette.secondary.main})`,
                      }
                    }}
                  >
                    Upgrade to Premium
                  </Button>
                </Box>
              )}

              {isPremiumUser && (
                <Box sx={{ mb: { xs: 3, sm: 4 } }}>
                  <Typography
                    variant="h5"
                    sx={{
                      fontFamily: "Rotunda Regular, sans-serif",
                      color: theme.palette.primary.main,
                      fontWeight: 700,
                      mb: { xs: 2, sm: 3 },
                      display: 'flex',
                      alignItems: 'center',
                      gap: { xs: 0.5, sm: 1 },
                      fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' }
                    }}
                  >
                    <Crown size={24} />
                    Resume Engine Profiles
                  </Typography>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: theme.palette.text.secondary,
                      mb: { xs: 3, sm: 4 },
                      lineHeight: 1.6,
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}
                  >
                    Profiles created by your Application Incharge for different job types. These profiles are optimized for ATS (Applicant Tracking System) compatibility.
                  </Typography>

                  {/* Loading State */}
                  {isLoadingProfiles && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: { xs: 6, sm: 8 } }}>
                    <CircularProgress 
                      size={60} 
                      thickness={4}
                      sx={{ 
                        color: theme.palette.primary.main,
                        mb: { xs: 2, sm: 3 }
                      }} 
                    />
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontWeight: 600, 
                        color: theme.palette.text.primary, 
                        mb: 1,
                        fontSize: { xs: '1rem', sm: '1.25rem' }
                      }}
                    >
                      Loading profiles...
                    </Typography>
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                    >
                      Fetching your resume profiles
                    </Typography>
                  </Box>
                )}

                {/* Error State */}
                {profilesError && !isLoadingProfiles && (
                  <Alert 
                    severity="error" 
                    sx={{ 
                      mb: { xs: 2, sm: 3 },
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}
                  >
                    {profilesError}
                  </Alert>
                )}

                {/* Empty State */}
                {!isLoadingProfiles && !profilesError && resumeProfiles.length === 0 && (
                  <Box sx={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    minHeight: { xs: '250px', sm: '300px' },
                    textAlign: 'center',
                    py: { xs: 4, sm: 6 },
                    p: { xs: 2, sm: 4 },
                    borderRadius: 2,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0'
                  }}>
                    <Box sx={{
                      width: { xs: 60, sm: 80 },
                      height: { xs: 60, sm: 80 },
                      borderRadius: '50%',
                      background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                      mb: { xs: 2, sm: 3 }
                    }}>
                      <Crown size={36} color="white" />
                    </Box>
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontFamily: "Rotunda Regular, sans-serif",
                        color: theme.palette.text.primary,
                        fontWeight: 600,
                        mb: { xs: 1.5, sm: 2 },
                        fontSize: { xs: '1rem', sm: '1.25rem' }
                      }}
                    >
                      No Profiles Yet
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: theme.palette.text.secondary,
                        maxWidth: '500px',
                        lineHeight: 1.6,
                        fontSize: { xs: '0.875rem', sm: '1rem' },
                        px: { xs: 2, sm: 0 }
                      }}
                    >
                      Your Application Incharge will create optimized profiles for different job types. These profiles will appear here once created.
                    </Typography>
                  </Box>
                )}

                {/* Profiles List */}
                {!isLoadingProfiles && !profilesError && resumeProfiles.length > 0 && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
                    {resumeProfiles.map((profile: ProfileData) => (
                      <Card
                        key={profile._id}
                        sx={{
                          p: { xs: 2, sm: 3, md: 4 },
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 3,
                          background: 'white',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                            transform: 'translateY(-2px)',
                          }
                        }}
                      >
                        {/* Profile Header */}
                        <Box sx={{ 
                          display: 'flex', 
                          flexDirection: { xs: 'column', sm: 'row' },
                          justifyContent: 'space-between', 
                          alignItems: { xs: 'flex-start', sm: 'flex-start' }, 
                          mb: { xs: 2, sm: 3 },
                          gap: { xs: 1.5, sm: 0 }
                        }}>
                          <Box>
                            <Chip 
                              label={profile.profileType}
                              sx={{
                                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                                color: 'white',
                                fontWeight: 600,
                                fontSize: { xs: '0.875rem', sm: '1rem' },
                                px: { xs: 1.5, sm: 2 },
                                py: { xs: 2, sm: 2.5 },
                                mb: { xs: 1.5, sm: 2 }
                              }}
                            />
                            {profile.updatedAt && (
                              <Typography 
                                variant="caption" 
                                color="text.secondary" 
                                sx={{ 
                                  display: 'block', 
                                  mt: { xs: 0.5, sm: 1 },
                                  fontSize: { xs: '0.75rem', sm: '0.875rem' }
                                }}
                              >
                                Last updated: {new Date(profile.updatedAt).toLocaleDateString('en-US', { 
                                  year: 'numeric', 
                                  month: 'long', 
                                  day: 'numeric' 
                                })}
                              </Typography>
                            )}
                          </Box>
                        </Box>

                        {/* Summary Section */}
                        {profile.summary && (
                          <Box sx={{ mb: { xs: 2, sm: 3 } }}>
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontFamily: "Rotunda Regular, sans-serif",
                                color: theme.palette.primary.main,
                                fontWeight: 600,
                                mb: { xs: 0.5, sm: 1 },
                                fontSize: { xs: '0.875rem', sm: '1rem' }
                              }}
                            >
                              Summary
                            </Typography>
                            <Typography
                              variant="body1"
                              sx={{
                                color: theme.palette.text.primary,
                                lineHeight: 1.7,
                                whiteSpace: 'pre-wrap',
                                fontSize: { xs: '0.875rem', sm: '1rem' }
                              }}
                            >
                              {profile.summary}
                            </Typography>
                          </Box>
                        )}

                        {/* Skills Section */}
                        {profile.skills && (
                          <Box sx={{ mb: { xs: 2, sm: 3 } }}>
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontFamily: "Rotunda Regular, sans-serif",
                                color: theme.palette.primary.main,
                                fontWeight: 600,
                                mb: { xs: 0.5, sm: 1 },
                                fontSize: { xs: '0.875rem', sm: '1rem' }
                              }}
                            >
                              Skills
                            </Typography>
                            <Typography
                              variant="body1"
                              sx={{
                                color: theme.palette.text.primary,
                                lineHeight: 1.7,
                                whiteSpace: 'pre-wrap',
                                fontSize: { xs: '0.875rem', sm: '1rem' }
                              }}
                            >
                              {profile.skills}
                            </Typography>
                          </Box>
                        )}

                        {/* Experience Section */}
                        {profile.experience && (
                          <Box sx={{ mb: { xs: 2, sm: 3 } }}>
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontFamily: "Rotunda Regular, sans-serif",
                                color: theme.palette.primary.main,
                                fontWeight: 600,
                                mb: { xs: 0.5, sm: 1 },
                                fontSize: { xs: '0.875rem', sm: '1rem' }
                              }}
                            >
                              Professional Experience
                            </Typography>
                            <Typography
                              variant="body1"
                              sx={{
                                color: theme.palette.text.primary,
                                lineHeight: 1.7,
                                whiteSpace: 'pre-wrap',
                                fontSize: { xs: '0.875rem', sm: '1rem' }
                              }}
                            >
                              {profile.experience}
                            </Typography>
                          </Box>
                        )}

                        {/* Request Edit Button */}
                        <Box sx={{ 
                          display: 'flex', 
                          justifyContent: { xs: 'stretch', sm: 'flex-end' }, 
                          mt: { xs: 2, sm: 3 }, 
                          pt: { xs: 2, sm: 3 }, 
                          borderTop: '1px solid', 
                          borderColor: 'divider' 
                        }}>
                          <Button
                            variant="outlined"
                            startIcon={<Edit size={18} />}
                            onClick={() => {
                              // Simple action - can be extended later
                              alert(`Edit request for "${profile.profileType}" profile has been sent to your Application Incharge.`);
                            }}
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              fontWeight: 600,
                              width: { xs: '100%', sm: 'auto' },
                              fontSize: { xs: '0.875rem', sm: '1rem' },
                              px: { xs: 2, sm: 3 },
                              py: { xs: 1, sm: 1.5 },
                              borderColor: theme.palette.secondary.main,
                              color: theme.palette.secondary.main,
                              '&:hover': {
                                borderColor: theme.palette.secondary.dark,
                                backgroundColor: `${theme.palette.secondary.main}10`,
                              }
                            }}
                          >
                            Request Edit
                          </Button>
                        </Box>
                      </Card>
                    ))}
                  </Box>
                )}
                </Box>
              )}
            </TabPanel>
          </CardContent>
        </StyledCard>
      </Box>
  );
};

export default Profile;

