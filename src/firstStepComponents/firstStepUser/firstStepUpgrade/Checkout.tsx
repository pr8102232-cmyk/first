import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAuth0 } from '@auth0/auth0-react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { createPaymentOrder, initializeCashfreeCheckout } from '../../../firstStepServices/firstStepPaymentService';

// Plan definitions (same as UpgradePricing)
const PLANS = [
  {
    id: 'essentials',
    name: 'Essentials',
    priceUSD: 159,
    priceINR: 13356,
  },
  {
    id: 'elite',
    name: 'Elite',
    priceUSD: 249,
    priceINR: 20916,
  },
  {
    id: 'falcon-lite',
    name: 'Falcon Lite',
    priceUSD: 199,
    priceINR: 16716,
  },
  {
    id: 'falcon',
    name: 'Falcon',
    priceUSD: 349,
    priceINR: 29316,
  },
  {
    id: 'premium',
    name: 'Premium',
    priceUSD: 449,
    priceINR: 37716,
  },
  {
    id: 'premium-plus',
    name: 'Premium Plus',
    priceUSD: 599,
    priceINR: 50316,
  },
];

const Checkout: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth0();
  const userInformation = useSelector((state: any) => state.userInformation);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const planId = searchParams.get('plan');
  const currency = (searchParams.get('currency') as 'USD' | 'INR') || 'USD';

  // Redirect if plan or currency is missing
  useEffect(() => {
    if (!planId || !currency) {
      navigate('/upgrade');
    }
  }, [planId, currency, navigate]);

  const selectedPlan = PLANS.find((p) => p.id === planId);

  // Redirect if plan not found
  useEffect(() => {
    if (planId && !selectedPlan) {
      navigate('/upgrade');
    }
  }, [planId, selectedPlan, navigate]);

  if (!planId || !currency || !selectedPlan) {
    return null;
  }

  const amount = currency === 'USD' ? selectedPlan.priceUSD : selectedPlan.priceINR;
  const userEmail = user?.email || userInformation?.user?.email || '';
  const userName = user?.name || userInformation?.user?.name || userEmail;
  const userId = user?.sub || userInformation?.user?.user_id || userInformation?.user?.sub || '';

  const handlePayNow = async () => {
    if (!userEmail || !userId) {
      setError('User information is missing. Please try again.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create payment order
      const orderResponse = await createPaymentOrder({
        amount: amount,
        customerId: userId,
        customerEmail: userEmail,
        customerPhone: '', // You may want to collect this
        customerName: userName,
        currency: currency,
        planId: planId,
      });

      if (orderResponse.success && orderResponse.data) {
        // Cashfree returns payment_session_id in the response
        const paymentSessionId = orderResponse.data.payment_session_id || orderResponse.data.paymentSessionId;
        
        if (!paymentSessionId) {
          console.error('Payment response:', orderResponse);
          throw new Error('Payment session ID not found in response');
        }
        
        // Initialize Cashfree checkout
        console.log('Initializing Cashfree checkout with session:', paymentSessionId);
        await initializeCashfreeCheckout(paymentSessionId);
        // The checkout will redirect automatically
        // Don't set loading to false here as the page will redirect
      } else {
        throw new Error(orderResponse.message || 'Failed to create payment order');
      }
    } catch (err: any) {
      console.error('Payment error:', err);
      setError(err.message || 'Failed to initiate payment. Please try again.');
      setLoading(false);
    }
  };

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
      <Card sx={{ maxWidth: 600, width: '100%' }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 4, textAlign: 'center' }}>
            Checkout
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Order Summary
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="body1" color="text.secondary">
                Plan:
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {selectedPlan.name}
              </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body1" color="text.secondary">
                Billing Period:
              </Typography>
              <Typography variant="body1">
                100 days
              </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body1" color="text.secondary">
                Currency:
              </Typography>
              <Typography variant="body1">
                {currency}
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Total Amount:
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: theme.palette.primary.main }}>
                {currency === 'USD' ? '$' : '₹'}{amount.toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US')}
              </Typography>
            </Box>
          </Box>

          <Button
            fullWidth
            variant="contained"
            color="primary"
            size="large"
            onClick={handlePayNow}
            disabled={loading}
            sx={{
              py: 1.5,
              fontWeight: 600,
              fontSize: '1.1rem',
            }}
          >
            {loading ? (
              <>
                <CircularProgress size={24} sx={{ mr: 2, color: 'white' }} />
                Processing...
              </>
            ) : (
              'Pay Now'
            )}
          </Button>

          <Button
            fullWidth
            variant="text"
            onClick={() => navigate('/upgrade')}
            sx={{ mt: 2 }}
          >
            Back to Plans
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Checkout;

