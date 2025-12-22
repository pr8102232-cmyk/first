import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Alert,
  Divider,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { CheckCircle, Home, Receipt } from 'lucide-react';

const PaymentSuccess: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');
  const paymentMethod = searchParams.get('payment_method') || 'cashfree';

  useEffect(() => {
    // Refresh user data after successful payment
    // The backend webhook should have updated the subscription
    // You may want to dispatch an action to refresh user info here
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
            Your payment has been processed successfully and your order has been created.
          </Typography>

          {orderId && (
            <Alert severity="success" sx={{ mb: 3, textAlign: 'left' }}>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                Order ID: {orderId}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Payment Method: {paymentMethod === 'paypal' ? 'PayPal' : 'Cashfree'}
              </Typography>
            </Alert>
          )}

          {/* Important Note */}
          <Box
            sx={{
              mt: 3,
              mb: 3,
              p: 2.5,
              backgroundColor: theme.palette.info.light,
              borderRadius: 2,
              textAlign: 'left',
            }}
          >
            <Typography variant="body2" sx={{ color: theme.palette.info.dark, lineHeight: 1.6 }}>
              <strong>What happens next?</strong><br />
              Your payment is successful and your order has been created. It will take 1 or 2 business days to activate your subscription. You will be notified via email once your subscription is activated, and one of our team members will reach out to you to complete the onboarding process.
            </Typography>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Button
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              startIcon={<Home size={20} />}
              onClick={() => navigate('/dashboard')}
              sx={{
                py: 1.5,
                fontWeight: 600,
                fontSize: '1.1rem',
              }}
            >
              Go to Dashboard
            </Button>

            <Button
              fullWidth
              variant="outlined"
              color="primary"
              size="large"
              startIcon={<Receipt size={20} />}
              onClick={() => navigate('/orders')}
              sx={{
                py: 1.5,
                fontWeight: 600,
                fontSize: '1.1rem',
              }}
            >
              View Orders
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PaymentSuccess;

