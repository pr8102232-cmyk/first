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
                  fontSize: '1.4rem'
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
              mb: 3,
              opacity: 0.9,
              lineHeight: 1.6,
              fontSize: '1rem'
            }}
          >
            {description}
          </Typography>

          <Box sx={{ flexGrow: 1 }}>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                mb: 2,
                opacity: 0.8,
                fontSize: '0.9rem'
              }}
            >
              Key Highlights:
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {features.map((feature, index) => (
                <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: 'rgba(255, 255, 255, 0.7)',
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{
                      opacity: 0.8,
                      fontSize: '0.85rem'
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
              mt: 3,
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
            }}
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
            borderRadius: 3,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
          }
        }}
      >
        <DialogContent sx={{ p: 0, position: 'relative' }}>
          {/* Close Button */}
          <IconButton
            onClick={() => setShowUpgradeDialog(false)}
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

          {/* Dialog Content */}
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
              {title} requires Premium Plan
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: 'rgba(0, 0, 0, 0.5)',
                mb: 4,
                maxWidth: '400px',
                mx: 'auto',
                lineHeight: 1.6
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
                px: 4,
                py: 1.5,
                fontSize: '1rem',
                textTransform: 'none',
                boxShadow: `0 4px 15px ${theme.palette.primary.main}40`,
                '&:hover': {
                  background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.primary.main})`,
                  transform: 'translateY(-2px)',
                  boxShadow: `0 8px 25px ${theme.palette.primary.main}50`,
                }
              }}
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
      <Box sx={{
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        color: 'white',
        p: { xs: 2, sm: 3, md: 4 },
        pb: { xs: 3, md: 8 },
        width: '100%'
      }}>
        <Box sx={{ maxWidth: '100%', width: '100%', px: { xs: 2, md: 2, lg: 3 } }}>
          <Typography
            variant="h2"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              fontWeight: 700,
              mb: 2,
              fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' }
            }}
          >
            Interview Prep Center
          </Typography>
          <Typography
            variant="h5"
            sx={{
              color: 'rgba(255, 255, 255, 0.9)',
              fontWeight: 400,
              mb: { xs: 3, md: 4 },
              maxWidth: { xs: '100%', sm: '600px' },
              fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' }
            }}
          >
           Build interview confidence with AI-powered practice, coding challenges, and expert coaching — all designed to help you get hired faster.
           </Typography>
          
          {/* Stats Row */}
          <Box sx={{ 
            display: 'flex', 
            gap: { xs: 2, sm: 4 }, 
            flexWrap: 'wrap',
            mt: { xs: 2, md: 4 }
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body1" sx={{ opacity: 0.8, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              ⚙️ AI-Powered
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body1" sx={{ opacity: 0.8, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              🎯 Personalized
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body1" sx={{ opacity: 0.8, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              ⚡Real-time Feedback
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body1" sx={{ opacity: 0.8, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              📈 Progress Tracking
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Main Content */}
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, mt: { xs: -2, md: -4 }, width: '100%' }}>
        <Box sx={{ maxWidth: '100%', width: '100%', px: { xs: 2, md: 2, lg: 3 } }}>
          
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
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: { 
              xs: '1fr', 
              sm: 'repeat(2, 1fr)', 
              md: 'repeat(2, 1fr)',
              lg: 'repeat(4, 1fr)',
              xl: 'repeat(4, 1fr)'
            },
            gap: { xs: 3, md: 3 },
            width: '100%',
            maxWidth: '100%',
            mt: { xs: 2, md: 4 }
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
        </Box>
      </Box>
    </Box>
  );
};

export default InterviewPrepDashboard;
