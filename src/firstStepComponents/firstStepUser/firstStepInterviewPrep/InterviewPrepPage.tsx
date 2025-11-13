import React from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  useTheme,
  Fade,
  Chip,
  Avatar,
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
  Zap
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

const StyledCard = styled(Card)(({ theme }) => ({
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

const PremiumLockOverlay = styled(Box)(() => ({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(255, 255, 255, 0.5)',
  backdropFilter: 'blur(3px)',
  WebkitBackdropFilter: 'blur(3px)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 'inherit',
  zIndex: 10,
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  border: '1px solid rgba(0, 0, 0, 0.1)',
  '&:hover': {
    background: 'rgba(255, 255, 255, 0.6)',
    backdropFilter: 'blur(6px)',
    WebkitBackdropFilter: 'blur(6px)',
    transform: 'scale(1.01)',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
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
  // For AI Voice Interview and Human Interview, exclude Elite and Essentials users
  const isRestrictedFeature = title === 'AI Voice Interview' || title === 'Human Interview';
  const premiumPlans = isRestrictedFeature 
    ? ['Premium Plan', 'Premium'] 
    : ['Premium Plan', 'Elite', 'Essentials', 'Premium'];
  const isPremiumUser = useSelector((state: any) => premiumPlans.includes(state.userInformation?.premiumSubscription?.type));

  const PremiumLock = ({ children }: { children: React.ReactNode }) => {
    if (isPremiumUser || !isPremium) {
      return <>{children}</>;
    }
    
    return (
      <Box sx={{ position: 'relative' }}>
        {children}
        <PremiumLockOverlay>
          <Box sx={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            opacity: 0.9,
            mb: 2
          }}>
            <Star size={24} color="white" />
          </Box>
          <Typography 
            variant="body2" 
            sx={{ 
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              textAlign: 'center',
              fontWeight: 600,
              fontSize: '0.9rem',
              opacity: 0.9
            }}
          >
            Premium Feature
          </Typography>
        </PremiumLockOverlay>
      </Box>
    );
  };

  return (
    <Fade in={true} timeout={800 + delay}>
      <StyledCard
        sx={{
          p: 4,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: gradient,
          color: 'white',
          position: 'relative',
        }}
        onClick={onClick}
      >
        <PremiumLock>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <Box
              className="card-icon"
              sx={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mr: 3,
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
            endIcon={<ArrowRight size={16} />}
            sx={{
              mt: 3,
              background: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              backdropFilter: 'blur(10px)',
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.3)',
                transform: 'translateY(-2px)',
              },
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: 2,
            }}
          >
            Get Started
          </Button>
        </PremiumLock>
      </StyledCard>
    </Fade>
  );
};

const InterviewPrepDashboard: React.FC = () => {
  const theme = useTheme();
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
        p: { xs: 3, md: 4 },
        pb: { xs: 4, md: 8 },
        width: '100%'
      }}>
        <Box sx={{ maxWidth: '100%', width: '100%', px: { xs: 0, md: 2, lg: 3 } }}>
          <Typography
            variant="h2"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              fontWeight: 700,
              mb: 2,
              fontSize: { xs: '2rem', md: '3rem' }
            }}
          >
            Interview Prep Center
          </Typography>
          <Typography
            variant="h5"
            sx={{
              color: 'rgba(255, 255, 255, 0.9)',
              fontWeight: 400,
              mb: 4,
              maxWidth: '600px'
            }}
          >
           Build interview confidence with AI-powered practice, coding challenges, and expert coaching — all designed to help you get hired faster.
           </Typography>
          
          {/* Stats Row */}
          <Box sx={{ 
            display: 'flex', 
            gap: 4, 
            flexWrap: 'wrap',
            mt: 4
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body1" sx={{ opacity: 0.8 }}>
              ⚙️ AI-Powered
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body1" sx={{ opacity: 0.8 }}>
              🎯 Personalized
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              
              <Typography variant="body1" sx={{ opacity: 0.8 }}>
              ⚡Real-time Feedback
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body1" sx={{ opacity: 0.8 }}>
              📈 Progress Tracking
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Main Content */}
      <Box sx={{ p: { xs: 3, md: 4 }, mt: -4, width: '100%' }}>
        <Box sx={{ maxWidth: '100%', width: '100%', px: { xs: 0, md: 2, lg: 3 } }}>
          
          {/* Premium Status Banner */}
          {!isPremiumUser && (
            <Fade in={true} timeout={1000}>
              <StyledCard sx={{
                p: 3,
                mb: 6,
                background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                border: '1px solid #f59e0b',
                maxWidth: '1200px',
                mx: 'auto'
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Star size={24} color="#f59e0b" />
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#92400e', mb: 0.5 }}>
                      Unlock Premium Features
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#92400e', opacity: 0.8 }}>
                      Upgrade to access AI Voice Interviews and Human Interview bookings
                    </Typography>
                  </Box>
                  <Button
                    variant="contained"
                    sx={{
                      background: '#f59e0b',
                      '&:hover': { background: '#d97706' },
                      fontWeight: 600
                    }}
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
          <Box sx={{ mt: 6 }}>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.primary.main,
                fontWeight: 700,
                mb: 3,
                textAlign: 'center'
              }}
            >
              Why Choose Our Interview Prep?
            </Typography>
            
            <Box sx={{ 
              display: 'grid', 
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
              gap: 4 
            }}>
              <StyledCard sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                <Avatar sx={{
                  width: 60,
                  height: 60,
                  background: theme.palette.primary.main,
                  mx: 'auto',
                  mb: 2
                }}>
                  <Brain size={28} color="white" />
                </Avatar>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                AI-Driven Interview Training
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  
Realistic AI interviews that adapt to your responses and give instant feedback on clarity, tone, structure, and confidence
 </Typography>
              </StyledCard>
              
              <StyledCard sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                <Avatar sx={{
                  width: 60,
                  height: 60,
                  background: theme.palette.secondary.main,
                  mx: 'auto',
                  mb: 2
                }}>
                  <Target size={28} color="white" />
                </Avatar>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Role-Based Prep
                </Typography>
                <Typography variant="body2" color="text.secondary">
                Practice tailored to your resume, role, tech stack, and experience — just like real hiring pipelines.
                </Typography>
              </StyledCard>
              
              <StyledCard sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                <Avatar sx={{
                  width: 60,
                  height: 60,
                  background: '#10b981',
                  mx: 'auto',
                  mb: 2
                }}>
                  <Clock size={28} color="white" />
                </Avatar>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Learn From Experts
                </Typography>
                <Typography variant="body2" color="text.secondary">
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
