import React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { FileText, Briefcase, GraduationCap, MessageSquare } from 'lucide-react';

const ProductsServicesPage: React.FC = () => {
  const navigate = useNavigate();

  const handleExploreServices = () => {
    const element = document.getElementById('products-solutions');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate('/');
      setTimeout(() => {
        const element = document.getElementById('products-solutions');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
        pt: { xs: 4, md: 8 },
        pb: { xs: 6, md: 12 },
      }}
    >
      <Container maxWidth="lg">
        {/* Hero Section */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: 'center',
            gap: { xs: 4, md: 6 },
            mb: { xs: 6, md: 8 },
          }}
        >
          {/* Left Content */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              order: { xs: 2, md: 1 },
            }}
          >
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '2rem', sm: '2.25rem', md: '2.5rem', lg: '3rem' },
                fontWeight: 700,
                lineHeight: 1.2,
                color: '#023345',
                fontFamily: "'Geologica', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                mb: 1,
              }}
            >
              Everything You Need to{' '}
              <Box
                component="span"
                sx={{
                  color: '#4fb3a9',
                  display: 'inline-block',
                }}
              >
                Succeed
              </Box>{' '}
              in Your Job Search
            </Typography>

            <Typography
              variant="body1"
              sx={{
                fontSize: { xs: '1.5rem', md: '1.75rem' },
                lineHeight: 1.7,
                color: '#64748b',
                maxWidth: '600px',
                mb: 2,
              }}
            >
              FirstStep offers a range of products and services designed to support job seekers at every stage—from building resumes and portfolios to preparing for interviews and applying to jobs more effectively.
            </Typography>

            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 2,
                mt: 2,
              }}
            >
              <Button
                variant="contained"
                onClick={handleExploreServices}
                sx={{
                  backgroundColor: '#023345',
                  color: 'white',
                  px: { xs: 4, md: 5 },
                  py: { xs: 1.5, md: 1.75 },
                  fontSize: { xs: '0.95rem', md: '1rem' },
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 2,
                  boxShadow: '0 4px 12px rgba(2, 51, 69, 0.3)',
                  '&:hover': {
                    backgroundColor: '#034a63',
                    boxShadow: '0 6px 20px rgba(2, 51, 69, 0.4)',
                    transform: 'translateY(-1px)',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                👉 Explore Our Services
              </Button>
            </Box>
          </Box>

          {/* Right Dashboard Graphic */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              order: { xs: 1, md: 2 },
            }}
          >
            <Box
              sx={{
                width: '100%',
                maxWidth: { xs: '100%', md: '500px' },
                backgroundColor: '#f8fafc',
                borderRadius: 3,
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
                p: 3,
                border: '1px solid #e2e8f0',
              }}
            >
              {/* Top Bar */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 3,
                  pb: 2,
                  borderBottom: '1px solid #e2e8f0',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      backgroundColor: '#e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Box
                      sx={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        backgroundColor: '#cbd5e1',
                      }}
                    />
                  </Box>
                  <Box
                    sx={{
                      width: 120,
                      height: 8,
                      borderRadius: 1,
                      backgroundColor: '#e2e8f0',
                    }}
                  />
                </Box>
                <Box
                  sx={{
                    backgroundColor: '#4fb3a9',
                    color: 'white',
                    px: 2,
                    py: 0.5,
                    borderRadius: 2,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}
                >
                  Active
                </Box>
              </Box>

              {/* Content Blocks */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  gap: 2,
                  mb: 3,
                }}
              >
                {/* Resume Building Block */}
                <Box
                  sx={{
                    flex: 1,
                    backgroundColor: 'white',
                    borderRadius: 2,
                    p: 2,
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      backgroundColor: '#4fb3a9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 1,
                    }}
                  >
                    <FileText size={24} color="white" />
                  </Box>
                  <Box
                    sx={{
                      width: '100%',
                      height: 6,
                      borderRadius: 1,
                      backgroundColor: '#e2e8f0',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        height: '100%',
                        width: '75%',
                        backgroundColor: '#4fb3a9',
                        borderRadius: 1,
                      }}
                    />
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#64748b',
                      fontSize: '0.7rem',
                      fontWeight: 500,
                    }}
                  >
                    Resume Building
                  </Typography>
                </Box>

                {/* Job Applications Block */}
                <Box
                  sx={{
                    flex: 1,
                    backgroundColor: 'white',
                    borderRadius: 2,
                    p: 2,
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      backgroundColor: '#60a5fa',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 1,
                    }}
                  >
                    <Briefcase size={24} color="white" />
                  </Box>
                  <Box
                    sx={{
                      width: '100%',
                      height: 6,
                      borderRadius: 1,
                      backgroundColor: '#e2e8f0',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        height: '100%',
                        width: '60%',
                        backgroundColor: '#60a5fa',
                        borderRadius: 1,
                      }}
                    />
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#64748b',
                      fontSize: '0.7rem',
                      fontWeight: 500,
                    }}
                  >
                    Job Applications
                  </Typography>
                </Box>
              </Box>

              {/* Additional Service Blocks */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  gap: 2,
                  mb: 3,
                }}
              >
                {/* Interview Prep Block */}
                <Box
                  sx={{
                    flex: 1,
                    backgroundColor: 'white',
                    borderRadius: 2,
                    p: 2,
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      backgroundColor: '#a78bfa',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 1,
                    }}
                  >
                    <MessageSquare size={24} color="white" />
                  </Box>
                  <Box
                    sx={{
                      width: '100%',
                      height: 6,
                      borderRadius: 1,
                      backgroundColor: '#e2e8f0',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        height: '100%',
                        width: '85%',
                        backgroundColor: '#a78bfa',
                        borderRadius: 1,
                      }}
                    />
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#64748b',
                      fontSize: '0.7rem',
                      fontWeight: 500,
                    }}
                  >
                    Interview Prep
                  </Typography>
                </Box>

                {/* Learning Center Block */}
                <Box
                  sx={{
                    flex: 1,
                    backgroundColor: 'white',
                    borderRadius: 2,
                    p: 2,
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      backgroundColor: '#f59e0b',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 1,
                    }}
                  >
                    <GraduationCap size={24} color="white" />
                  </Box>
                  <Box
                    sx={{
                      width: '100%',
                      height: 6,
                      borderRadius: 1,
                      backgroundColor: '#e2e8f0',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        height: '100%',
                        width: '70%',
                        backgroundColor: '#f59e0b',
                        borderRadius: 1,
                      }}
                    />
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#64748b',
                      fontSize: '0.7rem',
                      fontWeight: 500,
                    }}
                  >
                    Learning Center
                  </Typography>
                </Box>
              </Box>

              {/* Progress Bar */}
              <Box
                sx={{
                  mt: 3,
                  pt: 3,
                  borderTop: '1px solid #e2e8f0',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 1,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: '#64748b',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                    }}
                  >
                    Career Progress
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: '#64748b',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                    }}
                  >
                    70% Complete
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: '100%',
                    height: 10,
                    borderRadius: 2,
                    backgroundColor: '#e2e8f0',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      height: '100%',
                      width: '70%',
                      background: 'linear-gradient(90deg, #023345 0%, #4fb3a9 100%)',
                      borderRadius: 2,
                    }}
                  />
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default ProductsServicesPage;

