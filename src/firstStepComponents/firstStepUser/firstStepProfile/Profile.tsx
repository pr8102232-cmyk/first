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
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useAuth0 } from '@auth0/auth0-react';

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
        company: '',
        position: '',
        startDate: '',
        endDate: '',
        description: '',
        current: false
      }
    ]
  });

  // Load existing profile data (if available)
  useEffect(() => {
    // TODO: Fetch profile data from backend API
    // For now, initialize with empty values
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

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
          company: '',
          position: '',
          startDate: '',
          endDate: '',
          description: '',
          current: false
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
      // TODO: Save profile data to backend API
      const userId = backendUser?.user_id || backendUser?.id || backendUser?.sub || auth0User?.sub;
      
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${API_BASE_URL}/firstStep/user/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          profile_data: profileData
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save profile');
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save profile. Please try again.');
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
              <Chip 
                label={directPremiumSubscription?.type || 'Standard User'} 
                sx={{
                  background: isPremiumUser ? theme.palette.secondary.main : theme.palette.grey[500],
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.9rem'
                }}
              />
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
                    Profile saved successfully!
                  </Alert>
                )}

                <Grid container spacing={3}>
                  {/* College Name */}
                  {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="College Name"
                      value={profileData.collegeName}
                      onChange={(e) => handleInputChange('collegeName', e.target.value)}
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

                {/* Save Button */}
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
              </Box>
            </TabPanel>

            {/* Resume Engine Profile Tab */}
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
                      // Navigate to upgrade page or show upgrade modal
                      console.log('Navigate to upgrade');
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
                  <Box>
                    {saveSuccess && (
                      <Alert severity="success" sx={{ mb: 3 }}>
                        Profile saved successfully!
                      </Alert>
                    )}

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

                        <Grid container spacing={2}>
                          {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="Company Name"
                              value={job.company}
                              onChange={(e) => handleJobExperienceChange(index, 'company', e.target.value)}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 2,
                                }
                              }}
                            />
                          </Grid>
                          {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="Position/Title"
                              value={job.position}
                              onChange={(e) => handleJobExperienceChange(index, 'position', e.target.value)}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 2,
                                }
                              }}
                            />
                          </Grid>
                          {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                          <Grid item xs={12} md={4}>
                            <TextField
                              fullWidth
                              label="Start Date"
                              type="date"
                              value={job.startDate}
                              onChange={(e) => handleJobExperienceChange(index, 'startDate', e.target.value)}
                              InputLabelProps={{
                                shrink: true,
                              }}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 2,
                                }
                              }}
                            />
                          </Grid>
                          {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                          <Grid item xs={12} md={4}>
                            <TextField
                              fullWidth
                              label="End Date"
                              type="date"
                              value={job.endDate}
                              onChange={(e) => handleJobExperienceChange(index, 'endDate', e.target.value)}
                              disabled={job.current}
                              InputLabelProps={{
                                shrink: true,
                              }}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 2,
                                }
                              }}
                            />
                          </Grid>
                          {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                          <Grid item xs={12} md={4}>
                            <Box sx={{ display: 'flex', alignItems: 'center', height: '100%', pt: 2 }}>
                              <Button
                                variant={job.current ? 'contained' : 'outlined'}
                                onClick={() => handleJobExperienceChange(index, 'current', !job.current)}
                                size="small"
                                sx={{ borderRadius: 2 }}
                              >
                                {job.current ? 'Current Job' : 'Mark as Current'}
                              </Button>
                            </Box>
                          </Grid>
                          {/* @ts-expect-error - Grid item prop works at runtime in MUI v7 */}
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label="Job Description"
                              value={job.description}
                              onChange={(e) => handleJobExperienceChange(index, 'description', e.target.value)}
                              multiline
                              rows={4}
                              placeholder="Describe your responsibilities and achievements..."
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 2,
                                }
                              }}
                            />
                          </Grid>
                        </Grid>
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

                    {/* Save Button */}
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
                  </Box>
                )}
            </TabPanel>
          </CardContent>
        </StyledCard>
      </Box>
  );
};

export default Profile;

