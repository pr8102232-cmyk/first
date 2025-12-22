import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Button, useTheme, Tooltip, Dialog, DialogContent, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress, Alert, DialogTitle, useMediaQuery } from '@mui/material';
import { 
  FileText,
  Briefcase,
  Calendar,
  Share2,
  MessageCircle,
  Crown,
  X,
  Lock,
  Zap,
  Image,
  Eye,
  Download
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { connect } from 'react-redux';
import { useAuth0 } from '@auth0/auth0-react';
import Responses from './firstStepResponses/Responses';
import { getUserSubmissions, downloadSubmission, type SubmissionRecord } from '../../../firstStepServices/firstStepSubmissionService';
import { getUserById } from '../../../firstStepServices/firstStepUserInfoService';

// Mock Interview & LinkedIn Workshop form configuration
const MOCK_INTERVIEW_FORM = {
  url: 'https://forms.firststepjob.com/FirstStep/form/CopyMockInterviewLinkedInWorkshop/formperma/gkM2s7R9Cr3JdUaR7tPsY4p5pZah0EVsRD5HtU8Wruo',
  formPerma: 'gkM2s7R9Cr3JdUaR7tPsY4p5pZah0EVsRD5HtU8Wruo'
};

const QuickActions: React.FC = (props: any) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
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
  const [contactFormUrl, setContactFormUrl] = useState<string>(
    'https://forms.firststepjob.com/FirstStep/form/FirstStepContactSupport/formperma/IdtmFfJnWH4G-dpSy8eoFPCjWKgn_e5Javb4IjCnyIk'
  );
  const contactFormBackupUrl = 'https://zfrmz.in/gQR8a8WvzvuoIZq6C46K';
  const contactFormIframeRef = useRef<HTMLIFrameElement>(null);
  
  // State for Mock Interview & LinkedIn Workshop form modal
  const [showMockInterviewLinkedInForm, setShowMockInterviewLinkedInForm] = useState(false);
  const [mockInterviewFormUrl, setMockInterviewFormUrl] = useState<string>(
    'https://forms.firststepjob.com/FirstStep/form/CopyMockInterviewLinkedInWorkshop/formperma/gkM2s7R9Cr3JdUaR7tPsY4p5pZah0EVsRD5HtU8Wruo'
  );
  const mockInterviewFormBackupUrl = 'https://zfrmz.in/uKZAURfZuXZRs9cEAXHu';
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  // State for Referral form modal
  const [showReferralForm, setShowReferralForm] = useState(false);
  const [referralFormUrl, setReferralFormUrl] = useState<string>(
    'https://forms.firststepjob.com/FirstStep/form/FirstStepReferralForm/formperma/S7lnXpURqsrZlZeyRIS-LV_gszqcO4GbavOk1_dV72E'
  );
  const referralFormBackupUrl = 'https://zfrmz.in/wFmLc5jlXij0rPnDJyTa';
  const referralFormIframeRef = useRef<HTMLIFrameElement>(null);
  
  // State for Responses modal
  const [showResponsesModal, setShowResponsesModal] = useState(false);
  
  // State for Submissions modal
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);
  const [submissionsError, setSubmissionsError] = useState<string | null>(null);
  const [selectedSubmission, setSelectedSubmission] = useState<SubmissionRecord | null>(null);
  const [submissionViewerOpen, setSubmissionViewerOpen] = useState(false);
  const [aicName, setAicName] = useState<string>('AIC');
  
  const { user: auth0User } = useAuth0();

  const handleAccessResume = () => {
    navigate('/resume-access');
  };

  const handleAccessAppliedJobs = () => {
    navigate('/applied-jobs');
  };

  const handleScheduleAppointment = () => {
    // Reset to primary URL when opening modal
    setContactFormUrl('https://forms.firststepjob.com/FirstStep/form/FirstStepContactSupport/formperma/IdtmFfJnWH4G-dpSy8eoFPCjWKgn_e5Javb4IjCnyIk');
    setShowZohoForm(true);
  };

  const handleContactFormError = () => {
    // Switch to backup URL if primary fails
    if (contactFormUrl !== contactFormBackupUrl) {
      setContactFormUrl(contactFormBackupUrl);
    }
  };

  const handleMockInterviewLinkedIn = () => {
    // Reset to primary URL when opening modal
    setMockInterviewFormUrl('https://forms.firststepjob.com/FirstStep/form/CopyMockInterviewLinkedInWorkshop/formperma/gkM2s7R9Cr3JdUaR7tPsY4p5pZah0EVsRD5HtU8Wruo');
    setShowMockInterviewLinkedInForm(true);
  };

  const handleMockInterviewFormError = () => {
    // Switch to backup URL if primary fails
    if (mockInterviewFormUrl !== mockInterviewFormBackupUrl) {
      setMockInterviewFormUrl(mockInterviewFormBackupUrl);
    }
  };

  const handleReferralForm = () => {
    // Reset to primary URL when opening modal
    setReferralFormUrl('https://forms.firststepjob.com/FirstStep/form/FirstStepReferralForm/formperma/S7lnXpURqsrZlZeyRIS-LV_gszqcO4GbavOk1_dV72E');
    setShowReferralForm(true);
  };

  const handleReferralFormError = () => {
    // Switch to backup URL if primary fails
    if (referralFormUrl !== referralFormBackupUrl) {
      setReferralFormUrl(referralFormBackupUrl);
    }
  };

  const handleAccessResponses = () => {
    if (isPremiumUser) {
      setShowResponsesModal(true);
    } else {
      setLockedFeature('Access Responses');
      setShowUpgradeModal(true);
    }
  };

  const handleAccessSubmissions = () => {
    if (isPremiumUser) {
      setShowSubmissionsModal(true);
      fetchSubmissions();
    } else {
      setLockedFeature('View Submissions');
      setShowUpgradeModal(true);
    }
  };

  const fetchSubmissions = async () => {
    const userId = auth0User?.sub || userInformation?.user?.user_id || userInformation?.user?.id;
    if (!userId) return;

    setSubmissionsLoading(true);
    setSubmissionsError(null);
    try {
      const result = await getUserSubmissions(userId, 50, 0);
      if (result.success && result.submissions) {
        setSubmissions(result.submissions);
      } else {
        setSubmissionsError(result.error || 'Failed to fetch submissions');
      }
    } catch (error) {
      setSubmissionsError('Failed to load submissions');
    } finally {
      setSubmissionsLoading(false);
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

  // Contact form fallback mechanism
  useEffect(() => {
    if (!showZohoForm) return;

    // Set a timeout to check if we should fallback to backup URL
    // If primary URL doesn't load within 5 seconds, switch to backup
    const fallbackTimeout = setTimeout(() => {
      if (contactFormUrl !== contactFormBackupUrl) {
        // Check if iframe has loaded content (basic check)
        const iframe = contactFormIframeRef.current;
        if (iframe) {
          try {
            // Try to access iframe content (will fail for cross-origin, but that's okay)
            // If we're still on primary URL after timeout, switch to backup
            if (iframe.src === contactFormUrl && contactFormUrl !== contactFormBackupUrl) {
              setContactFormUrl(contactFormBackupUrl);
            }
          } catch (error) {
            // Cross-origin error is expected, switch to backup anyway
            if (contactFormUrl !== contactFormBackupUrl) {
              setContactFormUrl(contactFormBackupUrl);
            }
          }
        }
      }
    }, 5000); // 5 second timeout

    return () => {
      clearTimeout(fallbackTimeout);
    };
  }, [showZohoForm, contactFormUrl, contactFormBackupUrl]);

  // Referral form fallback mechanism
  useEffect(() => {
    if (!showReferralForm) return;

    // Set a timeout to check if we should fallback to backup URL
    // If primary URL doesn't load within 5 seconds, switch to backup
    const fallbackTimeout = setTimeout(() => {
      if (referralFormUrl !== referralFormBackupUrl) {
        // Check if iframe has loaded content (basic check)
        const iframe = referralFormIframeRef.current;
        if (iframe) {
          try {
            // Try to access iframe content (will fail for cross-origin, but that's okay)
            // If we're still on primary URL after timeout, switch to backup
            if (iframe.src === referralFormUrl && referralFormUrl !== referralFormBackupUrl) {
              setReferralFormUrl(referralFormBackupUrl);
            }
          } catch (error) {
            // Cross-origin error is expected, switch to backup anyway
            if (referralFormUrl !== referralFormBackupUrl) {
              setReferralFormUrl(referralFormBackupUrl);
            }
          }
        }
      }
    }, 5000); // 5 second timeout

    return () => {
      clearTimeout(fallbackTimeout);
    };
  }, [showReferralForm, referralFormUrl, referralFormBackupUrl]);

  // Mock Interview form fallback mechanism
  useEffect(() => {
    if (!showMockInterviewLinkedInForm) return;

    // Set a timeout to check if we should fallback to backup URL
    // If primary URL doesn't load within 5 seconds, switch to backup
    const fallbackTimeout = setTimeout(() => {
      if (mockInterviewFormUrl !== mockInterviewFormBackupUrl) {
        // Check if iframe has loaded content (basic check)
        const iframe = iframeRef.current;
        if (iframe) {
          try {
            // Try to access iframe content (will fail for cross-origin, but that's okay)
            // If we're still on primary URL after timeout, switch to backup
            if (iframe.src === mockInterviewFormUrl && mockInterviewFormUrl !== mockInterviewFormBackupUrl) {
              setMockInterviewFormUrl(mockInterviewFormBackupUrl);
            }
          } catch (error) {
            // Cross-origin error is expected, switch to backup anyway
            if (mockInterviewFormUrl !== mockInterviewFormBackupUrl) {
              setMockInterviewFormUrl(mockInterviewFormBackupUrl);
            }
          }
        }
      }
    }, 5000); // 5 second timeout

    return () => {
      clearTimeout(fallbackTimeout);
    };
  }, [showMockInterviewLinkedInForm, mockInterviewFormUrl, mockInterviewFormBackupUrl]);

  const handlePremiumFeatureClick = (featureName: string, displayName: string) => {
    if (isPremiumUser) {
      // Handle specific features for premium users
      if (featureName === 'resume') {
        handleAccessResume();
      } else if (featureName === 'appliedJobs') {
        handleAccessAppliedJobs();
      } else if (featureName === 'submissions') {
        handleAccessSubmissions();
      } else if (featureName === 'interviews' || featureName === 'linkedin' || featureName === 'workshop') {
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
      {/* Zoho Form Modal - Contact Support */}
      <Dialog
        open={showZohoForm}
        onClose={() => setShowZohoForm(false)}
        maxWidth="lg"
        fullWidth
        fullScreen={false}
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: 3 },
            background: '#ffffff',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            height: { xs: '100vh', sm: '90vh' },
            maxHeight: { xs: '100vh', sm: '900px' },
            width: { xs: '100%', sm: 'auto' },
            maxWidth: { xs: '100%', sm: '1300px' },
            margin: { xs: 0, sm: 2 },
            display: 'flex',
            flexDirection: 'column',
          }
        }}
        BackdropProps={{
          sx: {
            backdropFilter: { xs: 'blur(5px)', sm: 'blur(10px)' },
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }
        }}
      >
        <DialogContent sx={{ 
          p: 0,
          height: '100%',
          overflowY: 'auto',
          overflowX: 'hidden',
          position: 'relative',
          background: '#ffffff',
          // Strictly hide scrollbar but keep scrolling functionality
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
          {/* Close Button */}
          <IconButton
            onClick={() => setShowZohoForm(false)}
          size="small"
          sx={{
            position: 'absolute',
            top: { xs: 8, sm: 16 },
            right: { xs: 8, sm: 16 },
            zIndex: 1000,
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

          {/* Iframe */}
          <Box 
            sx={{ 
              flex: 1,
              width: '100%',
              height: '100%',
              p: 0,
              m: 0,
              overflowY: 'auto',
              overflowX: { xs: 'hidden', sm: 'auto' },
              background: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'flex-start',
              padding: { xs: '8px', sm: 0 },
              paddingTop: { xs: '48px', sm: 0 },
              boxSizing: 'border-box',
              // Strictly hide scrollbar but keep scrolling functionality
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
              '& > div': {
                margin: 0,
                padding: 0,
                width: '100%',
                height: 'auto',
                minHeight: '100%',
                display: 'block',
                '&::-webkit-scrollbar': {
                  display: 'none !important',
                  width: '0 !important',
                  height: '0 !important',
                },
                scrollbarWidth: 'none !important',
                msOverflowStyle: 'none !important',
              },
              '& iframe': {
                width: { xs: '100%', sm: '1200px' },
                height: { xs: 'calc(100vh - 64px)', sm: '100%' },
                minHeight: { xs: 'calc(100vh - 64px)', sm: '100%' },
                maxHeight: { xs: 'none', sm: '100%' },
                border: 'none',
                margin: 0,
                padding: 0,
                display: 'block',
                verticalAlign: 'top',
                background: '#ffffff',
                borderRadius: isMobile ? '0' : '12px',
                overflow: { xs: 'auto' },
                '&::-webkit-scrollbar': {
                  display: 'none !important',
                  width: '0 !important',
                  height: '0 !important',
                },
              },
            }}
          >
            <iframe
              ref={contactFormIframeRef}
              src={contactFormUrl}
              title="Contact Support Form"
              allow="geolocation;"
              scrolling="yes"
              onError={handleContactFormError}
              style={{
                height: '100%',
                border: 'none',
                margin: 0,
                padding: 0,
                display: 'block',
                verticalAlign: 'top',
                overflow: isMobile ? 'auto' : 'hidden',
                background: '#ffffff',
              }}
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
        fullScreen={false}
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: 3 },
            background: '#ffffff',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            height: { xs: '100vh', sm: '90vh' },
            maxHeight: { xs: '100vh', sm: '900px' },
            width: { xs: '100%', sm: 'auto' },
            maxWidth: { xs: '100%', sm: '1300px' },
            margin: { xs: 0, sm: 2 },
            display: 'flex',
            flexDirection: 'column',
          }
        }}
        BackdropProps={{
          sx: {
            backdropFilter: { xs: 'blur(5px)', sm: 'blur(10px)' },
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }
        }}
      >
        <DialogContent sx={{ 
          p: 0,
          height: '100%',
          overflowY: 'auto',
          overflowX: 'hidden',
          position: 'relative',
          background: '#ffffff',
          // Strictly hide scrollbar but keep scrolling functionality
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
          {/* Close Button */}
          <IconButton
            onClick={() => setShowMockInterviewLinkedInForm(false)}
            size="small"
            sx={{
              position: 'absolute',
              top: { xs: 8, sm: 16 },
              right: { xs: 8, sm: 16 },
              zIndex: 1000,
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

          {/* Iframe Container */}
          <Box 
            sx={{ 
              flex: 1,
              width: '100%',
              height: '100%',
              p: 0,
              m: 0,
              overflow: 'auto',
              background: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'flex-start',
              padding: { xs: '8px', sm: 0 },
              paddingTop: { xs: '48px', sm: 0 },
              boxSizing: 'border-box',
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
              '& > div': {
                margin: 0,
                padding: 0,
                width: '100%',
                height: 'auto',
                minHeight: '100%',
                display: 'block',
                '&::-webkit-scrollbar': {
                  display: 'none !important',
                  width: '0 !important',
                  height: '0 !important',
                },
                scrollbarWidth: 'none !important',
                msOverflowStyle: 'none !important',
              },
              '& iframe': {
                width: { xs: '100%', sm: '1200px' },
                height: { xs: 'calc(100vh - 64px)', sm: '100%' },
                minHeight: { xs: 'calc(100vh - 64px)', sm: '100%' },
                maxHeight: { xs: 'none', sm: '100%' },
                border: 'none',
                margin: 0,
                padding: 0,
                display: 'block',
                verticalAlign: 'top',
                background: '#ffffff',
                borderRadius: isMobile ? '0' : '12px',
                overflow: { xs: 'auto' },
                '&::-webkit-scrollbar': {
                  display: 'none !important',
                  width: '0 !important',
                  height: '0 !important',
                },
              },
            }}
          >
            <iframe
              ref={iframeRef}
              src={`${MOCK_INTERVIEW_FORM.url}?`}
              style={{
                height: '100%',
                border: 'none',
                margin: 0,
                padding: 0,
                display: 'block',
                verticalAlign: 'top',
                overflow: isMobile ? 'auto' : 'hidden',
                background: '#ffffff',
              }}
              aria-label="Mock Interview & LinkedIn Workshop"
              allow="geolocation;"
              title="Mock Interview & LinkedIn Workshop"
            />
          </Box>
        </DialogContent>
      </Dialog>

      {/* Referral Form Modal - Refer a Friend */}
      <Dialog
        open={showReferralForm}
        onClose={() => setShowReferralForm(false)}
        maxWidth="lg"
        fullWidth
        fullScreen={false}
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: 3 },
            background: '#ffffff',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            height: { xs: '100vh', sm: '90vh' },
            maxHeight: { xs: '100vh', sm: '900px' },
            width: { xs: '100%', sm: 'auto' },
            maxWidth: { xs: '100%', sm: '1300px' },
            margin: { xs: 0, sm: 2 },
            display: 'flex',
            flexDirection: 'column',
          }
        }}
        BackdropProps={{
          sx: {
            backdropFilter: { xs: 'blur(5px)', sm: 'blur(10px)' },
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }
        }}
      >
        <DialogContent sx={{ 
          p: 0,
          height: '100%',
          overflowY: 'auto',
          overflowX: 'hidden',
          position: 'relative',
          background: '#ffffff',
          // Strictly hide scrollbar but keep scrolling functionality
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
          {/* Close Button */}
          <IconButton
            onClick={() => setShowReferralForm(false)}
            size="small"
            sx={{
              position: 'absolute',
              top: { xs: 8, sm: 16 },
              right: { xs: 8, sm: 16 },
              zIndex: 1000,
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

          {/* Iframe */}
          <Box 
            sx={{ 
              flex: 1,
              width: '100%',
              height: '100%',
              p: 0,
              m: 0,
              overflowY: 'auto',
              overflowX: 'hidden',
              background: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'flex-start',
              padding: { xs: '8px', sm: 0 },
              paddingTop: { xs: '48px', sm: 0 },
              boxSizing: 'border-box',
              // Strictly hide scrollbar but keep scrolling functionality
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
              '& > div': {
                margin: 0,
                padding: 0,
                width: '100%',
                height: 'auto',
                minHeight: '100%',
                display: 'block',
                '&::-webkit-scrollbar': {
                  display: 'none !important',
                  width: '0 !important',
                  height: '0 !important',
                },
                scrollbarWidth: 'none !important',
                msOverflowStyle: 'none !important',
              },
              '& iframe': {
                width: { xs: '100%', sm: '1200px' },
                height: { xs: 'calc(100vh - 64px)', sm: '100%' },
                minHeight: { xs: 'calc(100vh - 64px)', sm: '100%' },
                maxHeight: { xs: 'none', sm: '100%' },
                border: 'none',
                margin: 0,
                padding: 0,
                display: 'block',
                verticalAlign: 'top',
                background: '#ffffff',
                borderRadius: isMobile ? '0' : '12px',
                overflow: { xs: 'auto', sm: 'hidden' },
                '&::-webkit-scrollbar': {
                  display: 'none !important',
                  width: '0 !important',
                  height: '0 !important',
                },
              },
            }}
          >
            <iframe
              ref={referralFormIframeRef}
              src={referralFormUrl}
              title="Referral Form"
              allow="geolocation;"
              scrolling="yes"
              onError={handleReferralFormError}
              style={{
                height: '100%',
                border: 'none',
                margin: 0,
                padding: 0,
                display: 'block',
                verticalAlign: 'top',
                overflow: isMobile ? 'auto' : 'hidden',
                background: '#ffffff',
              }}
            />
          </Box>
        </DialogContent>
      </Dialog>

      {/* Responses Modal */}
      <Responses 
        open={showResponsesModal} 
        onClose={() => setShowResponsesModal(false)} 
      />

      {/* Submissions Modal */}
      <Dialog
        open={showSubmissionsModal}
        onClose={() => setShowSubmissionsModal(false)}
        maxWidth="md"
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
        <DialogTitle sx={{ 
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          fontSize: { xs: '1.25rem', sm: '1.5rem' },
          pb: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          View Submissions
          <IconButton
            onClick={() => setShowSubmissionsModal(false)}
            size="small"
            sx={{
              color: theme.palette.text.secondary,
              '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
            }}
          >
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: { xs: 2, sm: 3 }, pt: 0 }}>
          {submissionsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={24} sx={{ color: theme.palette.secondary.main }} />
            </Box>
          ) : submissionsError ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {submissionsError}
            </Alert>
          ) : submissions.length === 0 ? (
            <Alert severity="info" sx={{ mb: 2 }}>
              No submission proofs available yet
            </Alert>
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, boxShadow: 'none' }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>File Name</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Added Date</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }} align="center" width="100px">View</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }} align="center" width="100px">Download</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {submissions.map((submission) => {
                    // Format date only (no time)
                    const addedDate = new Date(submission.created_at).toLocaleDateString('en-US', {
                      timeZone: 'America/New_York',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    });

                    return (
                      <TableRow key={submission._id} hover>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, wordBreak: 'break-word' }}>
                          {submission.file_name}
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          {addedDate}
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="View">
                            <IconButton
                              size="small"
                              onClick={async () => {
                                if (submission.created_by) {
                                  try {
                                    const aicData = await getUserById(submission.created_by);
                                    const aicUser = aicData?.user || aicData?.db_user || aicData;
                                    setAicName(aicUser?.name || 'AIC');
                                  } catch (error) {
                                    setAicName('AIC');
                                  }
                                } else {
                                  setAicName('AIC');
                                }
                                setSelectedSubmission(submission);
                                setSubmissionViewerOpen(true);
                              }}
                              sx={{ color: theme.palette.primary.main }}
                            >
                              <Eye size={18} />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="Download">
                            <IconButton
                              size="small"
                              onClick={async () => {
                                const result = await downloadSubmission(submission._id, submission.file_name);
                                if (!result.success) {
                                }
                              }}
                              sx={{ color: theme.palette.secondary.main }}
                            >
                              <Download size={18} />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
      </Dialog>

      {/* Submission Viewer Dialog */}
      <Dialog
        open={submissionViewerOpen}
        onClose={() => {
          setSubmissionViewerOpen(false);
          setSelectedSubmission(null);
        }}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: '#ffffff',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            m: { xs: 1, sm: 2 }
          }
        }}
      >
        <DialogContent sx={{ p: 0, position: 'relative' }}>
          <IconButton
            onClick={() => {
              setSubmissionViewerOpen(false);
              setSelectedSubmission(null);
            }}
            sx={{
              position: 'absolute',
              top: { xs: 8, sm: 16 },
              right: { xs: 8, sm: 16 },
              zIndex: 1,
              background: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              width: { xs: 32, sm: 40 },
              height: { xs: 32, sm: 40 },
              '&:hover': { background: 'rgba(0, 0, 0, 0.9)' }
            }}
          >
            <X size={20} />
          </IconButton>

          {selectedSubmission && (
            <Box>
              <Box sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
                <img
                  src={selectedSubmission.file_url}
                  alt={selectedSubmission.file_name}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '70vh',
                    borderRadius: '8px',
                    objectFit: 'contain'
                  }}
                />
              </Box>
              <Box sx={{ p: { xs: 2, sm: 3 }, borderTop: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                  {selectedSubmission.file_name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Uploaded by {aicName}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>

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

      {/* Quick Actions Section - Full Width Like Footer */}
      <Box sx={{ 
        width: ' 99.7732426vw',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        mt: { xs: 4, sm: 6, md: 8 },
        mb: {  sm: -1, md: -2 },
        pt: { xs: 4, md: 6 },
        pb: { xs: 12, md: 16 },
        px: { xs: 2, sm: 3, md: 6 },
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        color: 'white'
      }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto', px: { xs: 2, sm: 3 } }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            fontWeight: 700,
            mb: { xs: 3, md: 2 },
            textAlign: 'center',
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' }
          }}
        >
          Quick Actions
        </Typography>
        
        <Box sx={{ 
          display: 'flex',
          flexDirection: 'column',
          gap: { xs: 1.5, sm: 4 },
          maxWidth: '1200px',
          mx: 'auto'
        }}>
          {/* View Actions Row */}
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: { xs: 1.5, sm: 2 }
          }}>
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
                title="View uploaded screenshots and submission proofs" 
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
                  startIcon={<Image size={18} style={{ width: '18px', height: '18px' }} />}
                  onClick={() => handlePremiumFeatureClick('submissions', 'View Submissions')}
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
                  View Submissions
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
                  View Responses
                </Button>
              </Tooltip>
          </Box>

          {/* Functional Actions Row */}
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: { xs: 1.5, sm: 2 }
          }}>
              <Tooltip 
                title="Book workshops and mock interviews" 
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
                  onClick={() => handlePremiumFeatureClick('workshop', 'Workshop / Mock Interview')}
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
                  Workshop / Mock Interview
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
                  onClick={handleReferralForm}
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
      </Box>
    </>
  );
};

const mapStateToProps = (state: any) => ({
  userInformation: state.userInformation,
});

export default connect(mapStateToProps)(QuickActions);