import React from 'react';
import {
  Box,
  Typography,
  Card,
  useTheme,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { User, Clock } from 'lucide-react';

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: 16,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
  padding: theme.spacing(4),
  textAlign: 'center',
  maxWidth: 600,
  margin: '0 auto',
}));

const JobCollectorProfile: React.FC = () => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f5f9fa 0%, #e2e8f0 100%)',
        py: { xs: 4, sm: 6, md: 8 },
        px: { xs: 2, sm: 3, md: 4 },
      }}
    >
      <Box sx={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Header */}
        <Box sx={{ mb: { xs: 4, sm: 6 } }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: theme.palette.primary.main,
              mb: 1,
              fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
            }}
          >
            Job Collector Profile
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'text.secondary',
              fontWeight: 500,
              fontSize: { xs: '0.95rem', sm: '1.25rem' },
            }}
          >
            Manage your profile settings and preferences
          </Typography>
        </Box>

        {/* Coming Soon Card */}
        <StyledCard>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
            }}
          >
            <Box
              sx={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.secondary.main}15)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `3px solid ${theme.palette.primary.main}20`,
              }}
            >
              <Clock
                size={60}
                color={theme.palette.primary.main}
                style={{ opacity: 0.8 }}
              />
            </Box>

            <Box>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  color: theme.palette.primary.main,
                  mb: 2,
                  fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' },
                }}
              >
                Coming Soon
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.9rem', sm: '1rem' },
                  lineHeight: 1.6,
                  maxWidth: 400,
                  mx: 'auto',
                }}
              >
                We're working hard to bring you an amazing profile management experience. 
                This feature will be available soon!
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                mt: 2,
                color: theme.palette.text.secondary,
              }}
            >
              <User size={18} />
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: '0.8rem', sm: '0.875rem' },
                  fontStyle: 'italic',
                }}
              >
                Stay tuned for updates
              </Typography>
            </Box>
          </Box>
        </StyledCard>
      </Box>
    </Box>
  );
};

export default JobCollectorProfile;

