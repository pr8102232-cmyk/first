import React from 'react';
import {
  Box,
  Typography,
  Button,
  useTheme,
  Container,
  Card,
  useMediaQuery,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  GraduationCap,
  ArrowRight,
  BookOpen,
  Code,
  Database,
  Brain,
  TrendingUp,
} from 'lucide-react';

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

const float = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-20px);
  }
`;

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
  width: '100%',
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

const TrackCard = styled(Card)(({ theme }) => ({
  borderRadius: 12,
  background: 'linear-gradient(135deg, #f6f6f8 0%, #ffffff 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.3s ease',
  display: 'flex',
  flexDirection: 'column',
  cursor: 'pointer',
  padding: theme.spacing(3),
  gap: theme.spacing(2),
  '&:hover': {
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
  },
}));

const FastTrackCard = styled(Card)(({ theme }) => ({
  borderRadius: 12,
  background: 'linear-gradient(135deg, #f6f6f8 0%, #ffffff 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.3s ease',
  display: 'flex',
  flexDirection: 'column',
  padding: theme.spacing(3),
  '&:hover': {
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
  },
}));

const TechChip = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1.5, 3),
  borderRadius: '9999px',
  background: '#ffffff',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  fontWeight: 600,
  fontSize: '1rem',
  color: theme.palette.text.primary,
  '&:hover': {
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
  },
}));

const GradientBlob = styled(Box)(({ theme }) => ({
  position: 'absolute',
  borderRadius: '50%',
  filter: 'blur(80px)',
  opacity: 0.6,
  animation: `${float} 6s ease-in-out infinite`,
  '&:nth-of-type(1)': {
    width: '400px',
    height: '400px',
    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
    top: '-100px',
    right: '-100px',
    animationDelay: '0s',
  },
  '&:nth-of-type(2)': {
    width: '300px',
    height: '300px',
    background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
    bottom: '-50px',
    right: '100px',
    animationDelay: '2s',
  },
  '&:nth-of-type(3)': {
    width: '250px',
    height: '250px',
    background: `linear-gradient(135deg, #4fb3a9, #357a7a)`,
    top: '50%',
    right: '10%',
    animationDelay: '4s',
  },
}));

const StyledButton = styled(Button)(({ theme }) => ({
  borderRadius: 8,
  padding: theme.spacing(1.5, 3),
  fontSize: '1rem',
  fontWeight: 600,
  textTransform: 'none',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.15)',
  },
}));

const PrimaryButton = styled(StyledButton)(({ theme }) => ({
  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
  color: 'white',
  '&:hover': {
    background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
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
    minHeight: '300px',
    maxHeight: '450px',
  },
  [theme.breakpoints.between('md', 'lg')]: {
    minHeight: '350px',
    maxHeight: '500px',
  },
}));

const BlobShape = styled(Box)(({ theme }) => ({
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

const LearningCenter: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const learningTracksRef = React.useRef<HTMLDivElement>(null);

  const handleExploreCourses = () => {
    // Scroll to Learning Tracks section
    learningTracksRef.current?.scrollIntoView({ 
      behavior: 'smooth', 
      block: 'start' 
    });
  };

  const learningTracks = [
    {
      id: 1,
      title: 'Data Science',
      description: 'Unlock insights from data and drive business decisions.',
      icon: <Database size={24} color={theme.palette.primary.main} />,
    },
    {
      id: 2,
      title: 'Software Development',
      description: 'Build robust, scalable, and modern applications.',
      icon: <Code size={24} color={theme.palette.primary.main} />,
    },
    {
      id: 3,
      title: 'DevOps',
      description: 'Automate infrastructure and accelerate deployment pipelines.',
      icon: <TrendingUp size={24} color={theme.palette.primary.main} />,
    },
    {
      id: 4,
      title: 'Cybersecurity',
      description: 'Protect digital systems and networks from threats.',
      icon: <Brain size={24} color={theme.palette.primary.main} />,
    },
    {
      id: 5,
      title: 'AI & ML',
      description: 'Create intelligent solutions with machine learning.',
      icon: <Brain size={24} color={theme.palette.primary.main} />,
    },
    {
      id: 6,
      title: 'UI/UX Design',
      description: 'Craft beautiful and intuitive user experiences.',
      icon: <BookOpen size={24} color={theme.palette.primary.main} />,
    },
  ];

  const technologies = ['Java', 'SQL', 'Python', 'Power BI', 'GIT', 'Network Security', 'JavaScript', 'React', 'AWS', 'Docker'];

  const fastTrackOptions = [
    {
      duration: '7 Days',
      description: 'Quick sprints to learn a new skill.',
      courses: ['Intro to Data Science', 'Python for Beginners', 'SQL Fundamentals'],
    },
    {
      duration: '30 Days',
      description: 'Deep dive into a specific domain.',
      courses: ['Software Development Basics', 'Advanced SQL', 'Data Visualization with Python'],
    },
    {
      duration: '90 Days',
      description: 'Comprehensive tracks for career change.',
      courses: ['Data Science Bootcamp', 'Full-Stack Development', 'Cybersecurity Analyst Path'],
    },
  ];

  return (
    <Box sx={{ 
      width: '100%',
      background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
    }}>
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
                  Learn. Build. Grow.
                </Box>
                <Box component="span" sx={{ color: theme.palette.primary.main, whiteSpace: { xs: 'normal', sm: 'nowrap' } }}>
                  Get Job-Ready.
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
                Master in-demand skills in Data Science, Software Engineering, and more with our expert-led courses and hands-on projects.
              </Typography>

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: { xs: 'center', md: 'flex-start' } }}>
                <PrimaryButton
                  variant="contained"
                  size="large"
                  endIcon={<ArrowRight size={18} />}
                  onClick={handleExploreCourses}
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 1.5 } }}
                  fullWidth={isMobile}
                >
                  Explore Courses
                </PrimaryButton>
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
                      width: { xs: 80, sm: 100, md: 120 },
                      height: { xs: 80, sm: 100, md: 120 },
                      borderRadius: '50%',
                      background: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(10px)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                    }}
                  >
                    <GraduationCap size={40} color="white" style={{ width: '40px', height: '40px' }} />
                  </Box>
                </Box>
              </VisualCard>
            </Box>
          </Box>
        </Container>
      </StyledHeroSection>

      {/* Learning Tracks Section */}
      <Box
        ref={learningTracksRef}
        sx={{
          py: { xs: 4, md: 6 },
          background: '#ffffff',
          position: 'relative',
          scrollMarginTop: '80px',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ mb: { xs: 4, md: 6 }, textAlign: 'center' }}>
            <Typography
              variant="h2"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                fontSize: { xs: '1.5rem', sm: '1.875rem', md: '2.25rem', lg: '2.5rem' },
                color: theme.palette.text.primary,
                mb: 1,
              }}
            >
              Explore Our Learning Tracks
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: theme.palette.text.secondary,
                fontSize: { xs: '0.875rem', sm: '1rem', md: '1.125rem' },
                mt: 1,
              }}
            >
              Choose your path and start building the future you want.
            </Typography>
          </Box>

          <Box sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
            },
            gap: { xs: 2, sm: 3, md: 4 },
          }}>
            {learningTracks.map((track) => (
              <TrackCard key={track.id}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    background: theme.palette.primary.main + '20',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {track.icon}
                </Box>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "Rotunda Regular, sans-serif",
                    fontWeight: 700,
                    color: theme.palette.text.primary,
                    fontSize: '1.25rem',
                  }}
                >
                  {track.title}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: theme.palette.text.secondary,
                    fontSize: '1rem',
                    lineHeight: 1.5,
                  }}
                >
                  {track.description}
                </Typography>
              </TrackCard>
            ))}
          </Box>
        </Container>
      </Box>

      {/* Learn by Technology Section */}
      <Box
        sx={{
          py: { xs: 4, md: 6 },
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ mb: { xs: 4, md: 6 }, textAlign: 'center' }}>
            <Typography
              variant="h2"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                fontSize: { xs: '1.5rem', sm: '1.875rem', md: '2.25rem', lg: '2.5rem' },
                color: theme.palette.text.primary,
                mb: 1,
              }}
            >
              Learn by Technology
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: theme.palette.text.secondary,
                fontSize: { xs: '0.875rem', sm: '1rem', md: '1.125rem' },
                mt: 1,
              }}
            >
              Focus on the tools and languages that matter to you.
            </Typography>
          </Box>

          <Box sx={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            justifyContent: 'center',
            gap: 2,
          }}>
            {technologies.map((tech) => (
              <TechChip key={tech}>
                {tech}
              </TechChip>
            ))}
          </Box>
        </Container>
      </Box>

      {/* Fast-Track Your Learning Section */}
      <Box
        sx={{
          py: { xs: 4, md: 6 },
          background: '#ffffff',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ mb: { xs: 4, md: 6 }, textAlign: 'center' }}>
            <Typography
              variant="h2"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                fontWeight: 700,
                fontSize: { xs: '1.5rem', sm: '1.875rem', md: '2.25rem', lg: '2.5rem' },
                color: theme.palette.text.primary,
                mb: 1,
              }}
            >
              Fast-Track Your Learning
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: theme.palette.text.secondary,
                fontSize: { xs: '0.875rem', sm: '1rem', md: '1.125rem' },
                mt: 1,
              }}
            >
              Choose a timeframe that fits your schedule and goals.
            </Typography>
          </Box>

          <Box sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(3, 1fr)',
            },
            gap: { xs: 2, sm: 3, md: 4 },
          }}>
            {fastTrackOptions.map((option) => (
              <FastTrackCard key={option.duration}>
                <Typography
                  variant="h3"
                  sx={{
                    fontFamily: "Rotunda Regular, sans-serif",
                    fontWeight: 700,
                    color: theme.palette.primary.main,
                    fontSize: '1.5rem',
                    mb: 1,
                  }}
                >
                  {option.duration}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: theme.palette.text.secondary,
                    mb: 3,
                  }}
                >
                  {option.description}
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {option.courses.map((course, idx) => (
                    <Typography
                      key={idx}
                      component="a"
                      href="#"
                      sx={{
                        color: theme.palette.text.primary,
                        fontWeight: 500,
                        textDecoration: 'none',
                        '&:hover': {
                          color: theme.palette.primary.main,
                        },
                      }}
                    >
                      {course}
                    </Typography>
                  ))}
                </Box>
              </FastTrackCard>
            ))}
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default LearningCenter;

