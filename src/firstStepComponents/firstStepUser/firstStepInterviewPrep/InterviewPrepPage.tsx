import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  useTheme,
  Fade,
  Chip,
  Avatar,
  Dialog,
  DialogContent,
  IconButton,
  useMediaQuery,
  Container,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  BookOpen,
  Code,
  Mic,
  Users,
  ArrowRight,
  Star,
  Clock,
  Target,
  Brain,
  X,
  Lock
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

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

const pulse = keyframes`
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
`;

const float = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-20px);
  }
`;

const StyledCard = styled(Card)(() => ({
  borderRadius: 6,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  position: 'relative',
  overflow: 'hidden',
  animation: `${fadeIn} 0.6s ease-out`,
  cursor: 'pointer',
  '&:hover': {
    transform: 'translateY(-8px) scale(1.02)',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
    '& .card-icon': {
      animation: `${pulse} 1s ease-in-out infinite`,
    },
  },
}));

const GradientBlob = styled(Box)(({ theme }) => ({
  position: 'absolute',
  borderRadius: '50%',
  filter: 'blur(80px)',
  opacity: 0.6,
  animation: `${float} 6s ease-in-out infinite`,
  [theme.breakpoints.down('md')]: {
    opacity: 0.3,
  },
  '&:nth-of-type(1)': {
    width: '400px',
    height: '400px',
    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
    top: '-100px',
    right: '-100px',
    animationDelay: '0s',
    [theme.breakpoints.down('sm')]: {
      width: '200px',
      height: '200px',
      top: '-50px',
      right: '-50px',
    },
    [theme.breakpoints.between('sm', 'md')]: {
      width: '300px',
      height: '300px',
    },
  },
  '&:nth-of-type(2)': {
    width: '300px',
    height: '300px',
    background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
    bottom: '-50px',
    right: '100px',
    animationDelay: '2s',
    [theme.breakpoints.down('sm')]: {
      width: '150px',
      height: '150px',
      bottom: '-25px',
      right: '50px',
    },
    [theme.breakpoints.between('sm', 'md')]: {
      width: '200px',
      height: '200px',
    },
  },
  '&:nth-of-type(3)': {
    width: '250px',
    height: '250px',
    background: `linear-gradient(135deg, #4fb3a9, #357a7a)`,
    top: '50%',
    right: '10%',
    animationDelay: '4s',
    [theme.breakpoints.down('sm')]: {
      width: '125px',
      height: '125px',
      top: '30%',
      right: '5%',
    },
    [theme.breakpoints.between('sm', 'md')]: {
      width: '175px',
      height: '175px',
    },
  },
}));

const StyledHeroSection = styled(Box)(({ theme }) => ({
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'flex-start',
  paddingTop: theme.spacing(8),
  background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
  padding: theme.spacing(8, 0, 4, 0),
  animation: `${fadeIn} 0.8s ease-out`,
  position: 'relative',
  overflow: 'hidden',
  [theme.breakpoints.down('md')]: {
    minHeight: 'auto',
    paddingTop: theme.spacing(6),
    padding: theme.spacing(6, 0, 3, 0),
  },
  [theme.breakpoints.down('sm')]: {
    paddingTop: theme.spacing(4),
    padding: theme.spacing(4, 0, 2, 0),
  },
}));

const VisualCard = styled(Box)(({ theme }) => ({
  width: '100%',
  height: '100%',
  minHeight: '400px',
  maxHeight: '600px',
  borderRadius: 16,
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 50%, #4fb3a9 100%)`,
  position: 'relative',
  overflow: 'hidden',
  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  [theme.breakpoints.down('sm')]: {
    minHeight: '250px',
    maxHeight: '350px',
    borderRadius: 12,
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
  },
  [theme.breakpoints.between('sm', 'md')]: {
    minHeight: '350px',
    maxHeight: '500px',
  },
}));

const BlobShape = styled(Box)(({  }) => ({
  position: 'absolute',
  borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%',
  opacity: 0.8,
  animation: `${float} 8s ease-in-out infinite`,
  '&:nth-of-type(1)': {
    width: '200px',
    height: '200px',
    background: 'rgba(255, 255, 255, 0.2)',
    top: '10%',
    left: '10%',
    animationDelay: '0s',
  },
  '&:nth-of-type(2)': {
    width: '150px',
    height: '150px',
    background: 'rgba(255, 255, 255, 0.15)',
    bottom: '20%',
    right: '15%',
    animationDelay: '2s',
  },
  '&:nth-of-type(3)': {
    width: '180px',
    height: '180px',
    background: 'rgba(255, 255, 255, 0.1)',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    animationDelay: '4s',
  },
  '&:nth-of-type(4)': {
    width: '120px',
    height: '120px',
    background: 'rgba(255, 255, 255, 0.25)',
    top: '70%',
    left: '20%',
    animationDelay: '6s',
  },
  '&:nth-of-type(5)': {
    width: '100px',
    height: '100px',
    background: 'rgba(255, 255, 255, 0.2)',
    bottom: '10%',
    left: '60%',
    animationDelay: '8s',
  },
}));


interface InterviewPrepTileProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
  features: string[];
  isPremium?: boolean;
  onClick: () => void;
  delay?: number;
}

const InterviewPrepTile: React.FC<InterviewPrepTileProps> = ({
  title,
  description,
  icon,
  gradient,
  features,
  isPremium = false,
  onClick,
  delay = 0
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  
  // For AI Voice Interview and Human Interview, exclude Elite and Essentials users
  const isRestrictedFeature = title === 'AI Voice Interview' || title === 'Human Interview';
  const premiumPlans = isRestrictedFeature 
    ? ['Premium Plan', 'Premium'] 
    : ['Premium Plan', 'Elite', 'Essentials', 'Premium'];
  const isPremiumUser = useSelector((state: any) => premiumPlans.includes(state.userInformation?.premiumSubscription?.type));

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPremium && !isPremiumUser) {
      setShowUpgradeDialog(true);
    } else {
      onClick();
    }
  };

  const handleUpgradeClick = () => {
    setShowUpgradeDialog(false);
    // Navigate to pricing/upgrade page
    window.location.href = '/#pricing';
  };

  return (
    <>
      <Fade in={true} timeout={800 + delay}>
        <StyledCard
          sx={{
            p: { xs: 2, sm: 3, md: 4 },
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            background: gradient,
            color: 'white',
            position: 'relative',
          }}
          onClick={isPremium && !isPremiumUser ? undefined : onClick}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', mb: { xs: 2, md: 3 } }}>
            <Box
              className="card-icon"
              sx={{
                width: { xs: 50, sm: 60 },
                height: { xs: 50, sm: 60 },
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mr: { xs: 2, sm: 3 },
                backdropFilter: 'blur(10px)',
              }}
            >
              {icon}
            </Box>
            <Box sx={{ flexGrow: 1 }}>
              <Typography
                variant="h5"
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 700,
                  mb: 1,
                  fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.4rem' }
                }}
              >
                {title}
              </Typography>
              {isPremium && !isPremiumUser && (
                <Chip
                  label="Premium"
                  size="small"
                  sx={{
                    background: 'rgba(255, 255, 255, 0.3)',
                    color: 'white',
                    fontWeight: 600,
                    fontSize: '0.75rem'
                  }}
                />
              )}
            </Box>
          </Box>

          <Typography
            variant="body1"
            sx={{
              mb: { xs: 2, md: 3 },
              opacity: 0.9,
              lineHeight: 1.6,
              fontSize: { xs: '0.875rem', sm: '0.95rem', md: '1rem' }
            }}
          >
            {description}
          </Typography>

          <Box sx={{ flexGrow: 1 }}>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                mb: { xs: 1.5, md: 2 },
                opacity: 0.8,
                fontSize: { xs: '0.8rem', sm: '0.85rem', md: '0.9rem' }
              }}
            >
              Key Highlights:
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 0.75, md: 1 } }}>
              {features.map((feature, index) => (
                <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', gap: { xs: 0.75, md: 1 } }}>
                  <Box
                    sx={{
                      width: { xs: 5, md: 6 },
                      height: { xs: 5, md: 6 },
                      borderRadius: '50%',
                      background: 'rgba(255, 255, 255, 0.7)',
                      mt: { xs: 0.5, md: 0 },
                      flexShrink: 0,
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{
                      opacity: 0.8,
                      fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.85rem' },
                      lineHeight: 1.5,
                    }}
                  >
                    {feature}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          <Button
            variant="contained"
            endIcon={isPremium && !isPremiumUser ? <Star size={16} /> : <ArrowRight size={16} />}
            onClick={handleButtonClick}
            sx={{
              mt: { xs: 2, md: 3 },
              background: isPremium && !isPremiumUser 
                ? 'rgba(255, 255, 255, 0.25)' 
                : 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              backdropFilter: 'blur(10px)',
              '&:hover': {
                background: isPremium && !isPremiumUser 
                  ? 'rgba(255, 255, 255, 0.35)' 
                  : 'rgba(255, 255, 255, 0.3)',
                transform: 'translateY(-2px)',
              },
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: 2,
              fontSize: { xs: '0.875rem', sm: '0.9rem', md: '1rem' },
              py: { xs: 1, md: 1.5 },
              px: { xs: 2, md: 3 },
            }}
            fullWidth={isMobile}
          >
            {isPremium && !isPremiumUser ? 'Upgrade' : 'Get Started'}
          </Button>
        </StyledCard>
      </Fade>
      
      {/* Upgrade Dialog */}
      <Dialog
        open={showUpgradeDialog}
        onClose={() => setShowUpgradeDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: { xs: 2, md: 3 },
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
            m: { xs: 2, md: 4 },
            maxWidth: { xs: 'calc(100% - 32px)', md: 'sm' }
          }
        }}
      >
        <DialogContent sx={{ p: 0, position: 'relative' }}>
          {/* Close Button */}
          <IconButton
            onClick={() => setShowUpgradeDialog(false)}
            sx={{
              position: 'absolute',
              top: { xs: 8, md: 16 },
              right: { xs: 8, md: 16 },
              zIndex: 1,
              background: 'rgba(0, 0, 0, 0.05)',
              '&:hover': { background: 'rgba(0, 0, 0, 0.1)' },
              width: { xs: 32, md: 40 },
              height: { xs: 32, md: 40 }
            }}
          >
            <X size={20} />
          </IconButton>

          {/* Dialog Content */}
          <Box sx={{ p: { xs: 3, sm: 4, md: 6 }, textAlign: 'center' }}>
            {/* Lock Icon */}
            <Box sx={{
              width: { xs: 60, sm: 70, md: 80 },
              height: { xs: 60, sm: 70, md: 80 },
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
                mb: { xs: 1.5, md: 2 },
                fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2rem' }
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
                fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' }
              }}
            >
              {title} requires Premium Plan
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: 'rgba(0, 0, 0, 0.5)',
                mb: { xs: 3, md: 4 },
                maxWidth: '400px',
                mx: 'auto',
                lineHeight: 1.6,
                fontSize: { xs: '0.875rem', sm: '0.95rem', md: '1rem' }
              }}
            >
              Upgrade to Premium Plan to unlock {title} and access all premium interview prep features
            </Typography>

            {/* Upgrade Button */}
            <Button
              variant="contained"
              startIcon={<Star size={20} />}
              onClick={handleUpgradeClick}
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                color: 'white',
                fontWeight: 700,
                borderRadius: 2,
                px: { xs: 3, md: 4 },
                py: { xs: 1.25, md: 1.5 },
                fontSize: { xs: '0.875rem', sm: '0.95rem', md: '1rem' },
                textTransform: 'none',
                boxShadow: `0 4px 15px ${theme.palette.primary.main}40`,
                width: { xs: '100%', sm: 'auto' },
                '&:hover': {
                  background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.primary.main})`,
                  transform: 'translateY(-2px)',
                  boxShadow: `0 8px 25px ${theme.palette.primary.main}50`,
                }
              }}
              fullWidth={isMobile}
            >
              Upgrade to Premium
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
};

const InterviewPrepDashboard: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const isPremiumUser = useSelector((state: any) =>  ['Premium Plan', 'Elite', 'Essentials', 'Premium'].includes(state.userInformation?.premiumSubscription?.type));

  const handleTileClick = (route: string) => {
    navigate(`/interview-prep/${route}`);
  };

  const tiles = [
    {
      title: "MCQ Practice",
      description: "Practice curated MCQs by tech stack, job role, and company — with AI-powered explanations, so you don't just guess the answer, you truly understand it.",
      icon: <BookOpen size={28} color="white" />,
      gradient: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
      features: [
        "5,000+ questions per stack",
        "Tech, role & company-based practice sets",
        "AI explanations for deeper understanding",
        "Skill-level based difficulty",
        "Email key takeaways for revision & notes",
        "New questions added weekly"
      ],
      isPremium: false,
      route: "mcq-practice"
    },
    {
      title: "Coding Practice",
      description: "Sharpen your coding skills with hands-on challenges, AI-powered validation, and personalized feedback to help you think, solve, and optimize like real interviewers expect.",
      icon: <Code size={28} color="white" />,
      gradient: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
      features: [
        "AI-driven code validation",
        "Support for multiple programming languages",
        "Real-time feedback & hints",
        "Optimal solution suggestions & complexity insights",
        "Practice by difficulty level",
        "Email your solution notes for revision"
      ],
      isPremium: true,
      route: "coding-practice"
    },
    {
      title: "AI Voice Interview",
      description: "Practice real interview scenarios with AI-powered voice questions and instant feedback — so you build confidence, improve communication, and get interview-ready faster.",
      icon: <Mic size={28} color="white" />,
      gradient: `linear-gradient(135deg, #4fb3a9 0%, #357a7a 100%)`,
      features: [
        "Realistic AI-powered voice questions",
        "Behavioral & technical interview formats",
        "Instant feedback on clarity, structure & confidence",
        "Guidance on answering frameworks (STAR, etc.)",
        "Replay and review responses",
        "Email key feedback & improvement notes"
      ],
      isPremium: true,
      route: "ai-voice-interview"
    },
    {
      title: "Human Interview",
      description: "Get real interview experience with working professionals from top companies — tailored to your resume and chosen job description, with detailed feedback to accelerate your improvement.",
      icon: <Users size={28} color="white" />,
      gradient: `linear-gradient(135deg, #10b981 0%, #059669 100%)`,
      features: [
        "Live 45-minute mock interviews",
        "Interviewers from top companies & diverse industries",
        "Customized to your resume & selected job role",
        "Detailed performance feedback & improvement plan",
        "Recording & notes available for review",
        "Email actionable takeaways after each session"
      ],
      isPremium: true,
      route: "human-interview"
    }
  ];

  return (
    <Box sx={{
      minHeight: 'calc(100vh - 80px)',
      background: '#ffffff',
    }}>
      {/* Hero Section */}
      <StyledHeroSection>
        <GradientBlob />
        <GradientBlob />
        <GradientBlob />
        
        <Container 
          maxWidth="lg" 
          sx={{ 
            position: 'relative', 
            zIndex: 1,
            px: { xs: 2, sm: 2, md: 2.5, lg: 4 },
            width: '100%',
            overflow: { xs: 'hidden', sm: 'hidden', md: 'hidden', lg: 'visible' },
            boxSizing: 'border-box',
          }}
        >
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 3, sm: 1.5, md: 2, lg: 4 },
            alignItems: 'center',
            justifyContent: { xs: 'center', sm: 'flex-start' },
            width: '100%',
            overflow: { xs: 'hidden', sm: 'hidden', md: 'hidden', lg: 'visible' },
          }}>
            {/* Left Column - Content */}
            <Box sx={{ 
              flex: { xs: 1, sm: '0 0 48%', md: '0 0 42%', lg: '0 0 32%' },
              width: { xs: '100%', sm: '48%', md: '42%', lg: '32%' },
              maxWidth: { sm: '400px', md: '450px', lg: '420px' },
              animation: `${fadeIn} 0.8s ease-out`,
              pr: { xs: 0, sm: 1, md: 2, lg: 1 },
              ml: { xs: 0, sm: 0, md: 0, lg: '-4%' },
              mr: { xs: 0, md: 'auto' },
              textAlign: { xs: 'center', md: 'left' },
              minWidth: 0,
              pl: { xs: 0, sm: 0, md: 0, lg: '4%' },
            }}>
              <Typography
                variant="h1"
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 700,
                  fontSize: { xs: '1.75rem', sm: '2.25rem', md: '2.75rem', lg: '3.25rem' },
                  lineHeight: 1.2,
                  color: theme.palette.text.primary,
                  mb: { xs: 2, sm: 2.5 },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: { xs: 'center', md: 'flex-start' },
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  width: '100%',
                }}
              >
                <Box component="span" sx={{ whiteSpace: { xs: 'normal', sm: 'nowrap' } }}>
                  Interview Prep
                </Box>
                <Box component="span" sx={{ color: theme.palette.primary.main, whiteSpace: { xs: 'normal', sm: 'nowrap' } }}>
                  Get Interview-Ready.
                </Box>
              </Typography>

              <Typography
                variant="h6"
                sx={{
                  color: theme.palette.text.secondary,
                  fontSize: { xs: '0.875rem', sm: '1rem', md: '1.125rem' },
                  lineHeight: 1.6,
                  mb: { xs: 2.5, md: 3.5 },
                  fontWeight: 400,
                  textAlign: { xs: 'center', md: 'left' },
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  width: '100%',
                }}
              >
                Build interview confidence with AI-powered practice, coding challenges, and expert coaching — all designed to help you get hired faster.
              </Typography>

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: { xs: 'center', md: 'flex-start' } }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowRight size={18} />}
                  onClick={() => {
                    const tilesSection = document.getElementById('interview-prep-tiles');
                    if (tilesSection) {
                      const offset = 80; // Account for navbar height
                      const elementPosition = tilesSection.getBoundingClientRect().top;
                      const offsetPosition = elementPosition + window.pageYOffset - offset;
                      window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                      });
                    }
                  }}
                  sx={{
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                    color: 'white',
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    py: { xs: 1.5, sm: 1.5 },
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 600,
                    '&:hover': {
                      background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.15)',
                    },
                  }}
                  fullWidth={isMobile}
                >
                  Explore Prep Tools
                </Button>
              </Box>
            </Box>

            {/* Right Column - Visual */}
            <Box sx={{ 
              flex: { xs: 1, sm: '0 0 52%', md: '0 0 58%', lg: '0 0 50%' },
              width: { xs: '100%', sm: '52%', md: '58%', lg: '50%' },
              animation: `${fadeIn} 1s ease-out`, 
              animationDelay: '0.2s',
              ml: { xs: 0, sm: 0, md: 0, lg: '30%' },
              pl: { xs: 0, sm: 1, md: 2, lg: 4 },
              pr: { xs: 0, md: 0 },
              mt: { xs: 3, sm: 4, md: 0 },
              maxWidth: { sm: '100%', md: '100%' },
              minWidth: 0,
            }}>
              <VisualCard sx={{ 
                minHeight: { xs: '250px', sm: '300px', md: '350px', lg: '400px' },
                maxHeight: { xs: '350px', sm: '450px', md: '500px', lg: '600px' },
                width: '100%',
              }}>
                <BlobShape />
                <BlobShape />
                <BlobShape />
                <BlobShape />
                <BlobShape />
                
                {/* Icon in center */}
                <Box
                  sx={{
                    position: 'relative',
                    zIndex: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: 60, sm: 80, md: 120 },
                      height: { xs: 60, sm: 80, md: 120 },
                      borderRadius: '50%',
                      background: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(10px)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                    }}
                  >
                    <Target 
                      size={24} 
                      color="white" 
                      style={{ 
                        width: '24px', 
                        height: '24px',
                        [theme.breakpoints.down('sm')]: {
                          width: '20px',
                          height: '20px',
                        },
                      }} 
                    />
                  </Box>
                </Box>
              </VisualCard>
            </Box>
          </Box>
        </Container>
      </StyledHeroSection>

      {/* Main Content */}
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, width: '100%', pt: { xs: 6, md: 8 } }}>
        <Container maxWidth="xl" sx={{ px: { xs: 2, md: 0 }, maxWidth: '100%' }}>
          
          {/* Premium Status Banner */}
          {!isPremiumUser && (
            <Fade in={true} timeout={1000}>
              <StyledCard sx={{
                p: { xs: 2, sm: 3 },
                mb: { xs: 4, md: 6 },
                background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                border: '1px solid #f59e0b',
                maxWidth: '1200px',
                mx: 'auto'
              }}>
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'flex-start', sm: 'center' }, gap: { xs: 2, sm: 2 } }}>
                  <Star size={20} color="#f59e0b" style={{ minWidth: 20 }} />
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#92400e', mb: 0.5, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                      Unlock Premium Features
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#92400e', opacity: 0.8, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                      Upgrade to access AI Voice Interviews and Human Interview bookings
                    </Typography>
                  </Box>
                  <Button
                    variant="contained"
                    sx={{
                      background: '#f59e0b',
                      '&:hover': { background: '#d97706' },
                      fontWeight: 600,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      width: { xs: '100%', sm: 'auto' }
                    }}
                    fullWidth={isMobile}
                  >
                    Upgrade Now
                  </Button>
                </Box>
              </StyledCard>
            </Fade>
          )}

          {/* Interview Prep Tiles */}
          <Box id="interview-prep-tiles" sx={{ 
            display: 'grid', 
            gridTemplateColumns: { 
              xs: '1fr', 
              sm: 'repeat(2, 1fr)', 
              md: 'repeat(2, 1fr)',
              lg: 'repeat(4, 1fr)',
              xl: 'repeat(4, 1fr)'
            },
            gap: { xs: 3, md: 3, lg: 4, xl: 5 },
            width: '100%',
            maxWidth: '100%',
            mt: { xs: 1, md: 2 },
            mb: { xs: 4, md: 6 },
            scrollMarginTop: '100px',
            position: 'relative'
          }}>
            {tiles.map((tile, index) => (
              <InterviewPrepTile
                key={tile.title}
                {...tile}
                onClick={() => handleTileClick(tile.route)}
                delay={index * 200}
              />
            ))}
          </Box>

          {/* Additional Info Section */}
          <Box sx={{ mt: { xs: 4, md: 6 } }}>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.primary.main,
                fontWeight: 700,
                mb: { xs: 2, md: 3 },
                textAlign: 'center',
                fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' }
              }}
            >
              Why Choose Our Interview Prep?
            </Typography>
            
            <Box sx={{ 
              display: 'grid', 
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
              gap: { xs: 2, sm: 3, md: 4 } 
            }}>
              <StyledCard sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center', height: '100%' }}>
                <Avatar sx={{
                  width: { xs: 50, sm: 60 },
                  height: { xs: 50, sm: 60 },
                  background: theme.palette.primary.main,
                  mx: 'auto',
                  mb: 2
                }}>
                  <Brain size={24} color="white" />
                </Avatar>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                AI-Driven Interview Training
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  
Realistic AI interviews that adapt to your responses and give instant feedback on clarity, tone, structure, and confidence
 </Typography>
              </StyledCard>
              
              <StyledCard sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center', height: '100%' }}>
                <Avatar sx={{
                  width: { xs: 50, sm: 60 },
                  height: { xs: 50, sm: 60 },
                  background: theme.palette.secondary.main,
                  mx: 'auto',
                  mb: 2
                }}>
                  <Target size={24} color="white" />
                </Avatar>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                Role-Based Prep
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Practice tailored to your resume, role, tech stack, and experience — just like real hiring pipelines.
                </Typography>
              </StyledCard>
              
              <StyledCard sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center', height: '100%' }}>
                <Avatar sx={{
                  width: { xs: 50, sm: 60 },
                  height: { xs: 50, sm: 60 },
                  background: '#10b981',
                  mx: 'auto',
                  mb: 2
                }}>
                  <Clock size={24} color="white" />
                </Avatar>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                Learn From Experts
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Practice anytime with AI or schedule live mock interviews with working professionals — on your terms
                </Typography>
              </StyledCard>
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default InterviewPrepDashboard;
