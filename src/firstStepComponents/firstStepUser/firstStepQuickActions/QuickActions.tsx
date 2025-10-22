import React, { useState } from 'react';
import { Box, Typography, Button, useTheme, Tooltip, Dialog, DialogContent, IconButton } from '@mui/material';
import { 
  FileText,
  Briefcase,
  Calendar,
  Phone,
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

const QuickActions: React.FC = (props: any) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { userInformation } = props;
  const { user, premiumSubscription } = userInformation;
  
  // Check if user has premium subscription
  const isPremiumUser = premiumSubscription?.type === 'Premium Plan';
  
  // Default plan for non-authenticated users
  const currentPlan = premiumSubscription?.type || user?.plan || 'Free Plan';
  
  // State for upgrade modal
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [lockedFeature, setLockedFeature] = useState('');
  
  // State for Zoho form modal
  const [showZohoForm, setShowZohoForm] = useState(false);

  const handleAccessResume = () => {
    navigate('/resume-access');
  };

  const handleAccessAppliedJobs = () => {
    navigate('/applied-jobs');
  };

  const handleScheduleAppointment = () => {
    setShowZohoForm(true);
  };

  const handlePremiumFeatureClick = (featureName: string, displayName: string) => {
    if (isPremiumUser) {
      // Handle specific features for premium users
      if (featureName === 'resume') {
        handleAccessResume();
      } else if (featureName === 'appliedJobs') {
        handleAccessAppliedJobs();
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
        <DialogContent sx={{ p: 0, position: 'relative', height: '100%' }}>
          {/* Close Button */}
          <IconButton
            onClick={() => setShowZohoForm(false)}
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
              zIndex: 1,
              background: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              '&:hover': { 
                background: 'rgba(0, 0, 0, 0.9)',
                transform: 'scale(1.1)',
              },
              transition: 'all 0.2s ease-in-out',
            }}
          >
            <X size={24} />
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
          }
        }}
      >
        <DialogContent sx={{ p: 0, position: 'relative' }}>
          {/* Close Button */}
          <IconButton
            onClick={() => setShowUpgradeModal(false)}
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
              zIndex: 1,
              background: 'rgba(0, 0, 0, 0.05)',
              '&:hover': { background: 'rgba(0, 0, 0, 0.1)' }
            }}
          >
            <X size={20} />
          </IconButton>

          {/* Modal Content */}
          <Box sx={{ p: 6, textAlign: 'center' }}>
            {/* Lock Icon */}
            <Box sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 3,
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
            }}>
              <Lock size={36} color="white" />
            </Box>

            {/* Heading */}
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.primary.main,
                fontWeight: 700,
                mb: 2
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
                fontWeight: 400
              }}
            >
              {lockedFeature} requires Premium Plan
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: 'rgba(0, 0, 0, 0.5)',
                mb: 4,
                maxWidth: '300px',
                mx: 'auto'
              }}
            >
              Upgrade to Premium Plan to unlock this feature and access all premium benefits
            </Typography>

            {/* Upgrade Button */}
            <Button
              variant="contained"
              startIcon={<Zap size={20} />}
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
                px: 4,
                py: 1.5,
                fontSize: '1rem',
                textTransform: 'none',
                boxShadow: `0 4px 15px ${theme.palette.secondary.main}40`,
                '&:hover': {
                  background: `linear-gradient(135deg, ${theme.palette.secondary.dark}, ${theme.palette.secondary.main})`,
                  transform: 'translateY(-2px)',
                  boxShadow: `0 8px 25px ${theme.palette.secondary.main}50`,
                }
              }}
            >
              Upgrade to Premium
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      <Box sx={{ 
        mt: 8,
        py: 6,
        px: { xs: 3, md: 6 },
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        color: 'white'
      }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            fontWeight: 700,
            mb: 4,
            textAlign: 'center'
          }}
        >
          Quick Actions
        </Typography>
        
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: { xs: 2, md: 3 },
          maxWidth: '1200px',
          mx: 'auto'
        }}>
          <Tooltip title="Access Resume">
            <Button
              variant="contained"
              startIcon={<FileText size={20} />}
              onClick={() => handlePremiumFeatureClick('resume', 'Access Resume')}
              sx={{
                py: 3,
                px: 2,
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: '64px',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
              }}
            >
              Access Resume
            </Button>
          </Tooltip>
          
          <Tooltip title="Access Applied Jobs">
            <Button
              variant="contained"
              startIcon={<Briefcase size={20} />}
              onClick={() => handlePremiumFeatureClick('appliedJobs', 'Access Applied Jobs')}
              sx={{
                py: 3,
                px: 2,
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: '64px',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
              }}
            >
              Access Applied Jobs
            </Button>
          </Tooltip>
          
          <Tooltip title="Schedule Mock Interviews">
            <Button
              variant="contained"
              startIcon={<Calendar size={20} />}
              onClick={() => handlePremiumFeatureClick('interviews', 'Schedule Mock Interviews')}
              sx={{
                py: 3,
                px: 2,
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: '64px',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
              }}
            >
              Schedule Mock Interviews
            </Button>
          </Tooltip>
          
          <Tooltip title="Contact Sales">
            <Button
              variant="contained"
              startIcon={<Phone size={20} />}
              onClick={handleScheduleAppointment}
              sx={{
                py: 3,
                px: 2,
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: '64px',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
              }}
            >
              Contact Sales
            </Button>
          </Tooltip>
          
          <Tooltip title="Schedule LinkedIn Workshop">
            <Button
              variant="contained"
              startIcon={<Users size={20} />}
              onClick={() => handlePremiumFeatureClick('linkedin', 'Schedule LinkedIn Workshop')}
              sx={{
                py: 3,
                px: 2,
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: '64px',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
              }}
            >
              Schedule LinkedIn Workshop
            </Button>
          </Tooltip>
          
          <Tooltip title="Refer A Friend">
            <Button
              variant="contained"
              startIcon={<Share2 size={20} />}
              sx={{
                py: 3,
                px: 2,
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: '64px',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
              }}
            >
              Refer A Friend
            </Button>
          </Tooltip>
          
          <Tooltip title="Contact Support">
            <Button
              variant="contained"
              startIcon={<MessageCircle size={20} />}
              onClick={handleScheduleAppointment}
              sx={{
                py: 3,
                px: 2,
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: 600,
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                textTransform: 'none',
                justifyContent: 'center',
                minHeight: '64px',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.22)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
              }}
            >
              Contact Support
            </Button>
          </Tooltip>
          
          <Tooltip title={currentPlan === 'Premium Plan' ? 'Premium Plan Active' : 'Upgrade to Premium'}>
            <Button
              variant="contained"
              startIcon={<Crown size={20} />}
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
                py: 3,
                px: 2,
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
                minHeight: '64px',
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
              }}
            >
              {currentPlan === 'Premium Plan' ? 'Premium Plan' : 'Upgrade Plan'}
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
