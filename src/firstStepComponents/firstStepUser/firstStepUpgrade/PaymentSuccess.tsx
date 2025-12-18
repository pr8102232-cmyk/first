import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Alert,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { CheckCircle } from 'lucide-react';

const PaymentSuccess: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');

  useEffect(() => {
    // Refresh user data after successful payment
    // The backend webhook should have updated the subscription
    // You may want to dispatch an action to refresh user info here
    setTimeout(() => {
      // Optionally refresh the page or redirect after a delay
      // window.location.reload();
    }, 3000);
  }, []);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: theme.palette.background.default,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 4,
        px: 2,
      }}
    >
      <Card sx={{ maxWidth: 600, width: '100%', textAlign: 'center' }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ mb: 3 }}>
            <CheckCircle
              size={80}
              style={{
                color: theme.palette.success.main,
                margin: '0 auto',
              }}
            />
          </Box>

          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 2 }}>
            Payment Successful!
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Your payment has been processed successfully. Your account has been upgraded.
          </Typography>

          {orderId && (
            <Alert severity="success" sx={{ mb: 3 }}>
              Order ID: {orderId}
            </Alert>
          )}

          <Button
            fullWidth
            variant="contained"
            color="primary"
            size="large"
            onClick={() => navigate('/dashboard')}
            sx={{
              py: 1.5,
              fontWeight: 600,
              fontSize: '1.1rem',
            }}
          >
            Go to Dashboard
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PaymentSuccess;

