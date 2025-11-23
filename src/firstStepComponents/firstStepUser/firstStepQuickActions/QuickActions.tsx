import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Button, useTheme, Tooltip, Dialog, DialogContent, IconButton } from '@mui/material';
import { 
  FileText,
  Briefcase,
  Calendar,
  Users,
  Share2,
  MessageCircle,
  Crown,
  X,
  Lock,
  Zap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { connect } from 'react-redux';
import Responses from './firstStepResponses/Responses';

// Mock Interview & LinkedIn Workshop form configuration
const MOCK_INTERVIEW_FORM = {
  url: 'https://forms.firststepjob.com/FirstStep/form/AppointmentBookingForm/formperma/2XyA0ykuOL-N-fCvGTsIV4LXCr3PMMS3pHH-f-ilHtY',
  formPerma: '2XyA0ykuOL-N-fCvGTsIV4LXCr3PMMS3pHH-f-ilHtY'
};

const QuickActions: React.FC = (props: any) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { userInformation } = props;
  const { premiumSubscription } = userInformation;
  
  // Check if user has premium subscription
  const isPremiumUser = ['Premium Plan', 'Elite', 'Essentials', 'Premium'].includes(premiumSubscription?.type);
  
  // Default plan for non-authenticated users
  const currentPlan = premiumSubscription?.type || 'Normal Plan';
  
  // State for upgrade modal
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [lockedFeature, setLockedFeature] = useState('');
  
  // State for Zoho form modal
  const [showZohoForm, setShowZohoForm] = useState(false);
  
  // State for Mock Interview & LinkedIn Workshop form modal
  const [showMockInterviewLinkedInForm, setShowMockInterviewLinkedInForm] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  // State for Responses modal
  const [showResponsesModal, setShowResponsesModal] = useState(false);

  const handleAccessResume = () => {
    navigate('/resume-access');
  };

  const handleAccessAppliedJobs = () => {
    navigate('/applied-jobs');
  };

  const handleScheduleAppointment = () => {
    setShowZohoForm(true);
  };

  const handleMockInterviewLinkedIn = () => {
    setShowMockInterviewLinkedInForm(true);
  };

  const handleAccessResponses = () => {
    if (isPremiumUser) {
      setShowResponsesModal(true);
    } else {
      setLockedFeature('Access Responses');
      setShowUpgradeModal(true);
    }
  };

  // Message listener for dynamic iframe height adjustment
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!showMockInterviewLinkedInForm) return;
      
      const evntData = event.data;
      if (evntData && typeof evntData === 'string') {
        const zf_ifrm_data = evntData.split('|');
        if (zf_ifrm_data.length === 2 || zf_ifrm_data.length === 3) {
          const zf_perma = zf_ifrm_data[0];
          const expectedPerma = MOCK_INTERVIEW_FORM.formPerma;
          const iframe = iframeRef.current;
          
          if (iframe && zf_perma === expectedPerma && iframe.src.indexOf('formperma') > 0 && iframe.src.indexOf(zf_perma) > 0) {
            const newHeight = parseInt(zf_ifrm_data[1], 10);
            if (!isNaN(newHeight)) {
              const zf_ifrm_ht_nw = (newHeight + 15) + 'px';
              const prevIframeHeight = iframe.style.height;
              let zf_tout = false;
              
              if (zf_ifrm_data.length === 3) {
                iframe.scrollIntoView({ behavior: 'smooth', block: 'start' });
                zf_tout = true;
              }
              
              if (prevIframeHeight !== zf_ifrm_ht_nw) {
                if (zf_tout) {
                  setTimeout(() => {
                    if (iframe) {
                      iframe.style.height = zf_ifrm_ht_nw;
                      iframe.style.minHeight = zf_ifrm_ht_nw;
                    }
                  }, 500);
                } else {
                  iframe.style.height = zf_ifrm_ht_nw;
                  iframe.style.minHeight = zf_ifrm_ht_nw;
                }
              }
            }
          }
        }
      }
    };

    if (showMockInterviewLinkedInForm) {
      window.addEventListener('message', handleMessage, false);
    }
    
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [showMockInterviewLinkedInForm]);

  const handlePremiumFeatureClick = (featureName: string, displayName: string) => {
    if (isPremiumUser) {
      // Handle specific features for premium users
      if (featureName === 'resume') {
        handleAccessResume();
      } else if (featureName === 'appliedJobs') {
        handleAccessAppliedJobs();
      } else if (featureName === 'interviews' || featureName === 'linkedin') {
        // Mock Interview and LinkedIn Workshop open the specific form
        handleMockInterviewLinkedIn();
      } else {
        // Other premium features open Zoho appointment booking form
        handleScheduleAppointment();
      }
    } else {
      // Show upgrade modal for normal plan users
      setLockedFeature(displayName);
      setShowUpgradeModal(true);
    }
  };

  return (
    <>
      {/* Zoho Form Modal */}
      <Dialog
        open={showZohoForm}
        onClose={() => setShowZohoForm(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: '#ffffff',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            height: { xs: '95vh', sm: '90vh' },
            maxHeight: { xs: '95vh', sm: '900px' },
            m: { xs: 1, sm: 2 }
          }
        }}
        BackdropProps={{
          sx: {
            backdropFilter: 'blur(10px)',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }
        }}
      >
        <DialogContent sx={{ p: 0, position: 'relative', height: '100%' }}>
          {/* Close Button */}
          <IconButton
            onClick={() => setShowZohoForm(false)}
            sx={{
              position: 'absolute',
              top: { xs: 8, sm: 16 },
              right: { xs: 8, sm: 16 },
              zIndex: 1,
              background: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              width: { xs: 32, sm: 40 },
              height: { xs: 32, sm: 40 },
              '&:hover': { 
                background: 'rgba(0, 0, 0, 0.9)',
                transform: 'scale(1.1)',
              },
              transition: 'all 0.2s ease-in-out',
            }}
          >
            <X size={20} style={{ width: '20px', height: '20px' }} />
          </IconButton>

          {/* Iframe */}
          <Box 
            sx={{ 
              width: '100%', 
              height: '100%',
              overflow: 'hidden',
              '& iframe': {
                overflow: 'hidden',
              }
            }}
          >
            <iframe
              src="https://forms.zohopublic.in/afirststep993firsts1/form/AppointmentBookingForm/formperma/2XyA0ykuOL-N-fCvGTsIV4LXCr3PMMS3pHH-f-ilHtY"
              width="100%"
              height="100%"
              scrolling="no"
              style={{
                border: 'none',
                borderRadius: '12px',
                overflow: 'hidden',
                msOverflowStyle: 'none',
                scrollbarWidth: 'none',
              }}
              title="Appointment Booking Form"
            />
          </Box>
        </DialogContent>
      </Dialog>

      {/* Mock Interview & LinkedIn Workshop Form Modal */}
      <Dialog
        open={showMockInterviewLinkedInForm}
        onClose={() => setShowMockInterviewLinkedInForm(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: '#ffffff',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            height: { xs: '95vh', sm: '90vh' },
            maxHeight: { xs: '95vh', sm: '900px' },
            display: 'flex',
            flexDirection: 'column',
            m: { xs: 1, sm: 2 }
          }
        }}
        BackdropProps={{
          sx: {
            backdropFilter: 'blur(10px)',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }
        }}
      >
        <DialogContent sx={{ 
          p: 0, 
          position: 'relative', 
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Close Button */}
          <IconButton
            onClick={() => setShowMockInterviewLinkedInForm(false)}
            sx={{
              position: 'absolute',
              top: { xs: 8, sm: 16 },
              right: { xs: 8, sm: 16 },
              zIndex: 1,
              background: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              width: { xs: 32, sm: 40 },
              height: { xs: 32, sm: 40 },
              '&:hover': { 
                background: 'rgba(0, 0, 0, 0.9)',
                transform: 'scale(1.1)',
              },
              transition: 'all 0.2s ease-in-out',
            }}
          >
            <X size={20} style={{ width: '20px', height: '20px' }} />
          </IconButton>

          {/* Iframe Container */}
          <Box 
            sx={{ 
              width: '100%', 
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: { xs: '10px', sm: '20px' },
              boxSizing: 'border-box',
              overflow: 'auto',
            }}
          >
            <Box
              sx={{
                width: '99%',
                height: { xs: '400px', sm: '500px' },
                minHeight: { xs: '400px', sm: '500px' },
                maxWidth: '100%',
              }}
            >
              <iframe
                ref={iframeRef
                  
                }src={`${MOCK_INTERVIEW_FORM.url}?`}
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  transition: 'all 0.5s ease',
                }}
                aria-label="Mock Interview & LinkedIn Workshop"
                allow="geolocation;"
                title="Mock Interview & LinkedIn Workshop"
              />
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Responses Modal */}
      <Responses 
        open={showResponsesModal} 
        onClose={() => setShowResponsesModal(false)} 
      />

      {/* Upgrade Modal */}
      <Dialog
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
            m: { xs: 1, sm: 2 }
          }
        }}
      >
        <DialogContent sx={{ p: 0, position: 'relative' }}>
          {/* Close Button */}
          <IconButton
            onClick={() => setShowUpgradeModal(false)}
            size="small"
            sx={{
              position: 'absolute',
              top: { xs: 8, sm: 12 },
              right: { xs: 8, sm: 12 },
              zIndex: 1,
              background: 'rgba(0, 0, 0, 0.05)',
              width: { xs: 28, sm: 32 },
              height: { xs: 28, sm: 32 },
              '&:hover': { background: 'rgba(0, 0, 0, 0.1)' }
            }}
          >
            <X size={16} style={{ width: '16px', height: '16px' }} />
          </IconButton>

          {/* Modal Content */}
          <Box sx={{ p: { xs: 4, sm: 6 }, textAlign: 'center' }}>
            {/* Lock Icon */}
            <Box sx={{
              width: { xs: 60, sm: 80 },
              height: { xs: 60, sm: 80 },
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: { xs: 2, md: 3 },
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
            }}>
              <Lock size={24} color="white" style={{ width: '24px', height: '24px' }} />
            </Box>

            {/* Heading */}
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.primary.main,
                fontWeight: 700,
                mb: 2,
                fontSize: { xs: '1.5rem', sm: '2rem' }
              }}
            >
              Premium Feature Locked
            </Typography>

            {/* Description */}
            <Typography
              variant="h6"
              sx={{
                color: 'rgba(0, 0, 0, 0.6)',
                mb: 1,
                fontWeight: 400,
                fontSize: { xs: '1rem', sm: '1.25rem' }
              }}
            >
              {lockedFeature} requires Premium Plan
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: 'rgba(0, 0, 0, 0.5)',
                mb: { xs: 3, md: 4 },
                maxWidth: '300px',
                mx: 'auto',
                fontSize: { xs: '0.875rem', sm: '1rem' }
              }}
            >
              Upgrade to Premium Plan to unlock this feature and access all premium benefits
            </Typography>

            {/* Upgrade Button */}
            <Button
              variant="contained"
              startIcon={<Zap size={18} />}
              onClick={() => {
                setShowUpgradeModal(false);
                // Add navigation to upgrade page here
                console.log('Navigate to upgrade page');
              }}
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
                color: 'white',
                fontWeight: 700,
                borderRadius: 2,
                px: { xs: 3, sm: 4 },
                py: { xs: 1.25, sm: 1.5 },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                textTransform: 'none',
                boxShadow: `0 4px 15px ${theme.palette.secondary.main}40`,
                width: { xs: '100%', sm: 'auto' },
                '&:hover': {
                  background: `linear-gradient(135deg, ${theme.palette.secondary.dark}, ${theme.palette.secondary.main})`,
                  transform: 'translateY(-2px)',
                  boxShadow: `0 8px 25px ${theme.palette.secondary.main}50`,
                },
                '& .MuiButton-startIcon': {
                  marginRight: { xs: 1, sm: 1.5 }
                }
              }}
            >
              Upgrade to Premium
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      <Box sx={{ 
        mt: { xs: 4, sm: 6, md: 8 },
        py: { xs: 4, md: 6 },
        px: { xs: 2, sm: 3, md: 6 },
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        color: 'white'
      }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            fontWeight: 700,
            mb: { xs: 3, md: 4 },
            textAlign: 'center',
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' }
          }}
        >
          Quick Actions
        </Typography>
        
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: { xs: 1.5, sm: 2, md: 3 },
          maxWidth: '1200px',
          mx: 'auto'
        }}>
          <Tooltip 
            title="View and download the resumes we use to apply for jobs on your behalf." 
            arrow 
            placement="top"
            slotProps={{
              tooltip: {
                sx: {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  padding: { xs: '8px 12px', sm: '12px 16px' },
                  maxWidth: { xs: '250px', sm: '400px' },
                  lineHeight: 1.5
                }
              }
            }}
          >
            <Button
              variant="contained"
              startIcon={<FileText size={18} style={{ width: '18px', height: '18px' }} />}
              onClick={() => handlePremiumFeatureClick('resume', 'View Resumes')}
              sx={{
                py: { xs: 2, sm: 3 },
                px: { xs: 1.5, sm: 2 },
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: { xs: '56px', sm: '64px' },
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
                '& .MuiButton-startIcon': {
                  marginRight: { xs: 0.5, sm: 1 }
                }
              }}
            >
              View Resumes
            </Button>
          </Tooltip>
          
          <Tooltip 
            title="View the complete list of jobs applied on your behalf" 
            arrow 
            placement="top"
            slotProps={{
              tooltip: {
                sx: {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  padding: { xs: '8px 12px', sm: '12px 16px' },
                  maxWidth: { xs: '250px', sm: '400px' },
                  lineHeight: 1.5
                }
              }
            }}
          >
            <Button
              variant="contained"
              startIcon={<Briefcase size={18} style={{ width: '18px', height: '18px' }} />}
              onClick={() => handlePremiumFeatureClick('appliedJobs', 'View Applied Jobs')}
              sx={{
                py: { xs: 2, sm: 3 },
                px: { xs: 1.5, sm: 2 },
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: { xs: '56px', sm: '64px' },
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
                '& .MuiButton-startIcon': {
                  marginRight: { xs: 0.5, sm: 1 }
                }
              }}
            >
              View Applied Jobs
            </Button>
          </Tooltip>
          
          <Tooltip 
            title="Book mock interviews. Premium and above plans only" 
            arrow 
            placement="top"
            slotProps={{
              tooltip: {
                sx: {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  padding: { xs: '8px 12px', sm: '12px 16px' },
                  maxWidth: { xs: '250px', sm: '400px' },
                  lineHeight: 1.5
                }
              }
            }}
          >
            <Button
              variant="contained"
              startIcon={<Calendar size={18} style={{ width: '18px', height: '18px' }} />}
              onClick={() => handlePremiumFeatureClick('interviews', 'Schedule Mock Interviews')}
              sx={{
                py: { xs: 2, sm: 3 },
                px: { xs: 1.5, sm: 2 },
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: { xs: '56px', sm: '64px' },
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
                '& .MuiButton-startIcon': {
                  marginRight: { xs: 0.5, sm: 1 }
                }
              }}
            >
              Schedule Mock Interviews
            </Button>
          </Tooltip>
          
          <Tooltip 
            title="View responses from companies including interviews, phone calls, and other communications" 
            arrow 
            placement="top"
            slotProps={{
              tooltip: {
                sx: {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  padding: { xs: '8px 12px', sm: '12px 16px' },
                  maxWidth: { xs: '250px', sm: '400px' },
                  lineHeight: 1.5
                }
              }
            }}
          >
            <Button
              variant="contained"
              startIcon={<MessageCircle size={18} style={{ width: '18px', height: '18px' }} />}
              onClick={handleAccessResponses}
              sx={{
                py: { xs: 2, sm: 3 },
                px: { xs: 1.5, sm: 2 },
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: { xs: '56px', sm: '64px' },
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
                '& .MuiButton-startIcon': {
                  marginRight: { xs: 0.5, sm: 1 }
                }
              }}
            >
              Access Responses
            </Button>
          </Tooltip>
          
          <Tooltip 
            title="Book LinkedIn workshop. Premium and above plans only" 
            arrow 
            placement="bottom-end"
            slotProps={{
              tooltip: {
                sx: {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  padding: { xs: '8px 12px', sm: '12px 16px' },
                  maxWidth: { xs: '250px', sm: '400px' },
                  lineHeight: 1.5
                }
              }
            }}
          >
            <Button
              variant="contained"
              startIcon={<Users size={18} style={{ width: '18px', height: '18px' }} />}
              onClick={() => handlePremiumFeatureClick('linkedin', 'Schedule LinkedIn Workshop')}
              sx={{
                py: { xs: 2, sm: 3 },
                px: { xs: 1.5, sm: 2 },
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: { xs: '56px', sm: '64px' },
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
                '& .MuiButton-startIcon': {
                  marginRight: { xs: 0.5, sm: 1 }
                }
              }}
            >
              Schedule LinkedIn Workshop
            </Button>
          </Tooltip>
          
          <Tooltip 
            title="Refer friends & get a $15 gift card." 
            arrow 
            placement="top"
            slotProps={{
              tooltip: {
                sx: {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  padding: { xs: '8px 12px', sm: '12px 16px' },
                  maxWidth: { xs: '250px', sm: '400px' },
                  lineHeight: 1.5
                }
              }
            }}
          >
            <Button
              variant="contained"
              startIcon={<Share2 size={18} style={{ width: '18px', height: '18px' }} />}
              sx={{
                py: { xs: 2, sm: 3 },
                px: { xs: 1.5, sm: 2 },
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: { xs: '56px', sm: '64px' },
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
                '& .MuiButton-startIcon': {
                  marginRight: { xs: 0.5, sm: 1 }
                }
              }}
            >
              Refer a Friend
            </Button>
          </Tooltip>
          
          <Tooltip 
            title="Contact Support" 
            arrow 
            placement="top"
            slotProps={{
              tooltip: {
                sx: {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  padding: { xs: '8px 12px', sm: '12px 16px' },
                  maxWidth: { xs: '250px', sm: '400px' },
                  lineHeight: 1.5
                }
              }
            }}
          >
            <Button
              variant="contained"
              startIcon={<MessageCircle size={18} style={{ width: '18px', height: '18px' }} />}
              onClick={handleScheduleAppointment}
              sx={{
                py: { xs: 2, sm: 3 },
                px: { xs: 1.5, sm: 2 },
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: { xs: '56px', sm: '64px' },
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
                '& .MuiButton-startIcon': {
                  marginRight: { xs: 0.5, sm: 1 }
                }
              }}
            >
              Contact Support
            </Button>
          </Tooltip>
          
          <Tooltip 
            title="Upgrade Plan" 
            arrow 
            placement="top"
            slotProps={{
              tooltip: {
                sx: {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  padding: { xs: '8px 12px', sm: '12px 16px' },
                  maxWidth: { xs: '250px', sm: '400px' },
                  lineHeight: 1.5
                }
              }
            }}
          >
            <Button
              variant="contained"
              startIcon={<Crown size={18} style={{ width: '18px', height: '18px' }} />}
              onClick={() => {
                if (isPremiumUser) {
                  // Premium users can also access Zoho form for additional services
                  handleScheduleAppointment();
                } else {
                  // Normal users see upgrade modal
                  setLockedFeature('Premium Plan');
                  setShowUpgradeModal(true);
                }
              }}
              sx={{
                py: { xs: 2, sm: 3 },
                px: { xs: 1.5, sm: 2 },
                borderRadius: 2,
                background: currentPlan === 'Premium Plan' 
                  ? 'rgba(255, 255, 255, 0.3)' 
                  : 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(20px)',
                border: '2px solid rgba(255, 255, 255, 0.4)',
                color: 'white',
                fontWeight: 700,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: { xs: '56px', sm: '64px' },
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.15)',
                '&:hover': {
                  background: currentPlan === 'Premium Plan' 
                    ? 'rgba(255, 255, 255, 0.4)' 
                    : 'rgba(255, 255, 255, 0.3)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.25)',
                  borderColor: 'rgba(255, 255, 255, 0.6)',
                },
                '& .MuiButton-startIcon': {
                  marginRight: { xs: 0.5, sm: 1 }
                }
              }}
            >
              Upgrade Plan
            </Button>
          </Tooltip>
        </Box>
      </Box>
      </Box>
    </>
  );
};

const mapStateToProps = (state: any) => ({
  userInformation: state.userInformation,
});

export default connect(mapStateToProps)(QuickActions);
