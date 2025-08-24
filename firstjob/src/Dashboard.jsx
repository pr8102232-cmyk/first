import React from 'react';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Avatar, 
  LinearProgress,
  Grid,
} from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: 16,
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
  border: '1px solid #f0f0f0',
  transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
  },
}));

const StyledProgressBar = styled(LinearProgress)(({ theme }) => ({
  height: 8,
  borderRadius: 4,
  backgroundColor: '#f0f0f0',
  '& .MuiLinearProgress-bar': {
    borderRadius: 4,
    backgroundColor: '#14b8a6',
  },
}));

const Dashboard = () => {
  return (
    <Box sx={{ 
      p: 4, 
      backgroundColor: '#F7FBFC', 
      minHeight: '100vh',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontFamily: "Rotunda Regular, sans-serif",
                  color: '#023345',
            fontWeight: 700, 
            mb: 3
          }}
        >
          Welcome back, Olivia
        </Typography>
      </Box>

      {/* Profile Section */}
      <StyledCard sx={{ mb: 4, p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Avatar
            sx={{
              width: 64,
              height: 64,
              bgcolor: '#e0e0e0',
              border: '3px solid #14b8a6'
            }}
          >
            <img 
              src="/images/avatar.jpg" 
              alt="Olivia Bennett"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </Avatar>
          <Box>
            <Typography 
              variant="h5" 
              sx={{ 
                fontFamily: "Rotunda Regular, sans-serif",
                  color: '#023345',
                fontWeight: 700, 
              
                mb: 2.0
              }}
            >
              Olivia Bennett
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ 
                fontFamily: "Rotunda Regular, sans-serif",
                  color: '#3e98a6',
                   ml: 140,
                   mt: -6, // 👈 moves it slightly up
                fontWeight: 600,
                fontSize: '1.3rem'
              }}
            >
              Premium Plan
            </Typography>
          </Box>
        </Box>
      </StyledCard>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6}>
          <StyledCard>
            <CardContent sx={{ p: 3 }}>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontFamily: "Rotunda Regular, sans-serif",
                  color: '#666',
                  height: 20, width: 666,
                  fontWeight: 500,
                  mb: 1
                }}
              >
                Jobs Applied
              </Typography>
              <Typography 
                variant="h6" 
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  color: '#023345', 
                  fontWeight: 700
                }}
              >
                12
              </Typography>
            </CardContent>
          </StyledCard>
        </Grid>
        <Grid item xs={12} sm={6}>
          <StyledCard>
            <CardContent sx={{ p: 3 }}>
              <Typography 
                variant="h6" 
                sx={{
                  height: 20, width: 666, 
                  color: '#666',
                  fontWeight: 500,
                  mb: 1
                }}
              >
                Time Saved
              </Typography>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 700, 
                  color: '#023345'
                }}
              >
                24 hours
              </Typography>
            </CardContent>
          </StyledCard>
        </Grid>
      </Grid>

      {/* Progress Section */}
      <StyledCard>
        <CardContent sx={{ p: 3 }}>
          <Typography 
            variant="h6" 
            sx={{ 
              color: '#666',
              fontWeight: 500,
              mb: 2
            }}
          >
            Days Left
          </Typography>
          
          <Box sx={{ mb: 2 }}>
            <StyledProgressBar 
              variant="determinate" 
              value={15} 
            />
          </Box>
          
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center'
          }}>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 600, 
                color: '#1a1a1a'
              }}
            >
              15/100
            </Typography>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 600, 
                color: '#14b8a6'
              }}
            >
              15%
            </Typography>
          </Box>
        </CardContent>
      </StyledCard>
    </Box>
  );
};

export default Dashboard;
