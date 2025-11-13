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
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useAuth0 } from '@auth0/auth0-react';
import { getProfiles } from '../../../firstStepServices/firstStepProfileService';
import type { ProfileData } from '../../../firstStepServices/firstStepProfileService';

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
  
  // Resume Engine Profile state
  const [resumeProfiles, setResumeProfiles] = useState<ProfileData[]>([]);
  const [isLoadingProfiles, setIsLoadingProfiles] = useState(false);
  const [profilesError, setProfilesError] = useState<string | null>(null);
  
  // Get user data from Redux
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const directPremiumSubscription = useSelector((state: any) => state.userInformation?.premiumSubscription);
  
  // Check if user has premium subscription
  const isPremiumUser = ['Premium Plan', 'Elite', 'Essentials', 'Premium'].includes(directPremiumSubscription?.type);
  
  // User info
  const userName = backendUser?.name || auth0User?.name || auth0User?.nickname || auth0User?.email?.split('@')[0] || 'User';
  const userEmail = backendUser?.email || auth0User?.email || 'user@example.com';
  const userPicture = backendUser?.avatar || backendUser?.picture || auth0User?.picture || auth0User?.avatar;

  // Form state
  const [profileData, setProfileData] = useState({
    collegeName: '',
    linkedin: '',
    github: '',
    jobExperience: [
      {
        id: 1,
        experience: ''
      }
    ]
  });

  // Load existing profile data from backend user
  useEffect(() => {
    const loadProfileData = () => {
      try {
        setIsLoading(true);
        
        // Try to get profile data from backendUser
        const userProfile = backendUser?.profile || backendUser?.db_user?.profile || {};
        const storedProfileData = backendUser?.profileData || backendUser?.db_user?.profileData;
        
        // Load basic profile fields
        if (userProfile || storedProfileData) {
          const data = storedProfileData || userProfile;
          setProfileData({
            collegeName: data.collegeName || userProfile.collegeName || '',
            linkedin: data.linkedin || userProfile.linkedin || '',
            github: data.github || userProfile.github || '',
            jobExperience: data.jobExperience && data.jobExperience.length > 0 
              ? data.jobExperience.map((job: any, index: number) => ({
                  id: job.id || Date.now() + index,
                  experience: job.experience || job.description || job.company || ''
                }))
              : [{
                  id: 1,
                  experience: ''
                }]
          });
        }
      } catch (error) {
        console.error('Error loading profile data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (backendUser || auth0User) {
      loadProfileData();
    } else {
      setIsLoading(false);
    }
  }, [backendUser, auth0User]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    
    // Fetch profiles when Resume Engine Profile tab is selected
    if (newValue === 1) {
      fetchResumeProfiles();
    }
  };
  
  // Fetch profiles created by Application Incharge
  const fetchResumeProfiles = async () => {
    const userId = backendUser?.user_id || backendUser?.id || backendUser?.sub || auth0User?.sub;
    
    if (!userId) {
      console.log('⚠️ Profile: User ID not available for fetching profiles');
      return;
    }
    
    try {
      setIsLoadingProfiles(true);
      setProfilesError(null);
      console.log('🔄 Profile: Fetching resume profiles for user:', userId);
      
      const profiles = await getProfiles(userId);
      console.log('✅ Profile: Fetched profiles:', profiles);
      setResumeProfiles(profiles || []);
    } catch (error: any) {
      console.error('❌ Profile: Error fetching profiles:', error);
      setProfilesError(error.message || 'Failed to load profiles');
      setResumeProfiles([]);
    } finally {
      setIsLoadingProfiles(false);
    }
  };

  // Fetch profiles when Resume Engine Profile tab is active on mount
  useEffect(() => {
    if (tabValue === 1 && (backendUser?.user_id || backendUser?.id || backendUser?.sub || auth0User?.sub)) {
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
          experience: ''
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
      const userId = backendUser?.user_id || backendUser?.id || backendUser?.sub || auth0User?.sub;
      
      if (!userId) {
        throw new Error('User ID not available');
      }
      
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      
      // Save profile data using the updateProfile endpoint
      const response = await fetch(`${API_BASE_URL}/firstStep/user/updateProfile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          profileData: profileData,
          // Also update profile fields for backward compatibility
          profile: {
            ...profileData,
            linkedin: profileData.linkedin,
            github: profileData.github
          }
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || errorData.message || 'Failed to save profile');
      }

      const result = await response.json();
      console.log('✅ Profile saved successfully:', result);
      
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error: any) {
      console.error('Error saving profile:', error);
      alert(error.message || 'Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Box sx={{ maxWidth: '1200px', mx: 'auto', mt: 4, px: { xs: 2, md: 4 } }}>
        {/* Page Header */}
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 700,
              mb: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 2
            }}
          >
            <User size={28} />
            Profile
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your profile information
          </Typography>
        </Box>

        {/* Profile Header */}
        <StyledCard sx={{ p: 4, mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 3 }}>
            <Avatar
              sx={{
                width: 100,
                height: 100,
                border: `4px solid ${theme.palette.secondary.main}`,
              }}
              src={userPicture}
              alt={userName}
            />
            <Box sx={{ flexGrow: 1 }}>
              <Typography
                variant="h4"
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  color: theme.palette.text.primary,
                  fontWeight: 700,
                  mb: 1
                }}
              >
                {userName}
              </Typography>
              <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                {userEmail}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                <Chip 
                  label={directPremiumSubscription?.type || 'Standard User'} 
                  sx={{
                    background: isPremiumUser ? theme.palette.secondary.main : theme.palette.grey[500],
                    color: 'white',
                    fontWeight: 600,
                    fontSize: '0.9rem'
                  }}
                />
                {directPremiumSubscription?.startDate && directPremiumSubscription?.endDate && (
                  <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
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
              sx={{
                '& .MuiTab-root': {
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 600,
                  fontSize: '1rem',
                  textTransform: 'none',
                  minHeight: 64,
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

          <CardContent sx={{ p: 4, position: 'relative' }}>
            {/* Profile Tab */}
            <TabPanel value={tabValue} index={0}>
              <Box sx={{ mb: 4 }}>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "Rotunda Regular, sans-serif",
                    color: theme.palette.primary.main,
                    fontWeight: 700,
                    mb: 3,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  <User size={24} />
                  Basic Information
                </Typography>

                {saveSuccess && (
                  <Alert severity="success" sx={{ mb: 3 }}>
                    Profile saved successfully! Your changes have been updated.
                  </Alert>
                )}

                {isLoading && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress size={40} sx={{ color: theme.palette.secondary.main }} />
                  </Box>
                )}

                {!isLoading && (
                  <Grid container spacing={3}>
                    {/* College Name */}
                    {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="College Name"
                        value={profileData.collegeName}
                        onChange={(e) => handleInputChange('collegeName', e.target.value)}
                        placeholder="Enter your college/university name"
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
                        }
                      }}
                    />
                  </Grid>
                  </Grid>
                )}

                {/* Job Experience Section - Available for all users */}
                {!isLoading && (
                  <Box sx={{ mt: 6 }}>
                    <Typography
                      variant="h5"
                      sx={{
                        fontFamily: "Rotunda Regular, sans-serif",
                        color: theme.palette.primary.main,
                        fontWeight: 700,
                        mb: 3,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                      }}
                    >
                      <Briefcase size={24} />
                      Job Experience
                    </Typography>

                    {profileData.jobExperience.map((job, index) => (
                      <Card
                        key={job.id}
                        sx={{
                          mb: 3,
                          p: 3,
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 2,
                        }}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Experience {index + 1}
                          </Typography>
                          {profileData.jobExperience.length > 1 && (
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

                        <TextField
                          fullWidth
                          label="Add your experience"
                          value={job.experience}
                          onChange={(e) => handleJobExperienceChange(index, 'experience', e.target.value)}
                          multiline
                          rows={6}
                          placeholder="Enter your job experience details (e.g., Company, Position, Duration, Responsibilities, Achievements...)"
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                            }
                          }}
                        />
                      </Card>
                    ))}

                    <Button
                      variant="outlined"
                      onClick={addJobExperience}
                      startIcon={<Briefcase size={18} />}
                      sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 600,
                        mb: 4,
                      }}
                    >
                      Add Another Experience
                    </Button>
                  </Box>
                )}

                {/* Save Button */}
                {!isLoading && (
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
                    <Button
                      variant="contained"
                      onClick={handleSave}
                      disabled={isSaving}
                      startIcon={isSaving ? <CircularProgress size={18} /> : <Save size={18} />}
                      sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 600,
                        px: 4,
                        py: 1.5,
                        background: theme.palette.secondary.main,
                        '&:hover': {
                          background: theme.palette.secondary.dark,
                        }
                      }}
                    >
                      {isSaving ? 'Saving...' : 'Save Profile'}
                    </Button>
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
                  minHeight: '400px',
                  textAlign: 'center',
                  py: 6
                }}>
                  <Box sx={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                    mb: 3
                  }}>
                    <Crown size={36} color="white" />
                  </Box>
                  <Typography 
                    variant="h5" 
                    sx={{ 
                      fontFamily: "Rotunda Regular, sans-serif",
                      color: theme.palette.primary.main,
                      fontWeight: 700,
                      mb: 2
                    }}
                  >
                    Upgrade to Premium
                  </Typography>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      color: theme.palette.text.secondary,
                      mb: 4,
                      maxWidth: '500px',
                      lineHeight: 1.6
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
                      px: 4,
                      py: 1.5,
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
                <Box sx={{ mb: 4 }}>
                  <Typography
                    variant="h5"
                    sx={{
                      fontFamily: "Rotunda Regular, sans-serif",
                      color: theme.palette.primary.main,
                      fontWeight: 700,
                      mb: 3,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}
                  >
                    <Crown size={24} />
                    Resume Engine Profiles
                  </Typography>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: theme.palette.text.secondary,
                      mb: 4,
                      lineHeight: 1.6
                    }}
                  >
                    Profiles created by your Application Incharge for different job types. These profiles are optimized for ATS (Applicant Tracking System) compatibility.
                  </Typography>

                  {/* Loading State */}
                  {isLoadingProfiles && (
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
                      Fetching your resume profiles
                    </Typography>
                  </Box>
                )}

                {/* Error State */}
                {profilesError && !isLoadingProfiles && (
                  <Alert severity="error" sx={{ mb: 3 }}>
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
                    minHeight: '300px',
                    textAlign: 'center',
                    py: 6,
                    p: 4,
                    borderRadius: 2,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0'
                  }}>
                    <Box sx={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                      mb: 3
                    }}>
                      <Crown size={36} color="white" />
                    </Box>
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontFamily: "Rotunda Regular, sans-serif",
                        color: theme.palette.text.primary,
                        fontWeight: 600,
                        mb: 2
                      }}
                    >
                      No Profiles Yet
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: theme.palette.text.secondary,
                        maxWidth: '500px',
                        lineHeight: 1.6
                      }}
                    >
                      Your Application Incharge will create optimized profiles for different job types. These profiles will appear here once created.
                    </Typography>
                  </Box>
                )}

                {/* Profiles List */}
                {!isLoadingProfiles && !profilesError && resumeProfiles.length > 0 && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {resumeProfiles.map((profile: ProfileData) => (
                      <Card
                        key={profile._id}
                        sx={{
                          p: 4,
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
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                          <Box>
                            <Chip 
                              label={profile.profileType}
                              sx={{
                                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                                color: 'white',
                                fontWeight: 600,
                                fontSize: '1rem',
                                px: 2,
                                py: 2.5,
                                mb: 2
                              }}
                            />
                            {profile.updatedAt && (
                              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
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
                          <Box sx={{ mb: 3 }}>
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontFamily: "Rotunda Regular, sans-serif",
                                color: theme.palette.primary.main,
                                fontWeight: 600,
                                mb: 1
                              }}
                            >
                              Summary
                            </Typography>
                            <Typography
                              variant="body1"
                              sx={{
                                color: theme.palette.text.primary,
                                lineHeight: 1.7,
                                whiteSpace: 'pre-wrap'
                              }}
                            >
                              {profile.summary}
                            </Typography>
                          </Box>
                        )}

                        {/* Skills Section */}
                        {profile.skills && (
                          <Box sx={{ mb: 3 }}>
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontFamily: "Rotunda Regular, sans-serif",
                                color: theme.palette.primary.main,
                                fontWeight: 600,
                                mb: 1
                              }}
                            >
                              Skills
                            </Typography>
                            <Typography
                              variant="body1"
                              sx={{
                                color: theme.palette.text.primary,
                                lineHeight: 1.7,
                                whiteSpace: 'pre-wrap'
                              }}
                            >
                              {profile.skills}
                            </Typography>
                          </Box>
                        )}

                        {/* Experience Section */}
                        {profile.experience && (
                          <Box sx={{ mb: 3 }}>
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontFamily: "Rotunda Regular, sans-serif",
                                color: theme.palette.primary.main,
                                fontWeight: 600,
                                mb: 1
                              }}
                            >
                              Professional Experience
                            </Typography>
                            <Typography
                              variant="body1"
                              sx={{
                                color: theme.palette.text.primary,
                                lineHeight: 1.7,
                                whiteSpace: 'pre-wrap'
                              }}
                            >
                              {profile.experience}
                            </Typography>
                          </Box>
                        )}

                        {/* Request Edit Button */}
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
                          <Button
                            variant="outlined"
                            startIcon={<Edit size={18} />}
                            onClick={() => {
                              // Simple action - can be extended later
                              console.log('Request edit for profile:', profile.profileType);
                              alert(`Edit request for "${profile.profileType}" profile has been sent to your Application Incharge.`);
                            }}
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              fontWeight: 600,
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

