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
  TextField,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import { createPaymentOrder, initializeCashfreeCheckout, createPayPalOrder } from '../../../firstStepServices/firstStepPaymentService';

// Plan definitions (same as UpgradePricing)
const PLANS = [

    
          
            
    

          
          Expand Down
          
            
    

          
          Expand Up
    
    @@ -68,7 +69,6 @@ const Checkout: React.FC = () => {
  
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
  const [paypalLoading, setPaypalLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [preferredStartDate, setPreferredStartDate] = useState<Dayjs | null>(dayjs().add(1, 'day')); // Default to tomorrow

    
          
            
    

          
          Expand Down
          
            
    

          
          Expand Up
    
    @@ -176,79 +176,6 @@ const Checkout: React.FC = () => {
  
  const [logoError, setLogoError] = useState(false);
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
    // Clear previous errors
    setError(null);
    // Validate user information
    if (!userEmail || !userId) {
      setError('User information is missing. Please try again.');
      return;
    }
    // Validate phone number
    if (!phoneNumber.trim()) {
      setError('Please enter your phone number.');
      return;
    }
    // Validate phone number format (basic validation)
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    if (!phoneRegex.test(phoneNumber.trim()) || phoneNumber.trim().length < 10) {
      setError('Please enter a valid phone number.');
      return;
    }
    // Validate preferred start date
    if (!preferredStartDate) {
      setError('Please select a preferred start date.');
      return;
    }
    // All validations passed, proceed with payment
    setLoading(true);
    setError(null);
    try {
      // Format start date for order notes (clone to avoid mutating original)
      const startDateFormatted = preferredStartDate.format('YYYY-MM-DD');
      
      // Create payment order
      const orderResponse = await createPaymentOrder({
        amount: amount,
        customerId: userId,
        customerEmail: userEmail,
        customerPhone: phoneNumber.trim(),
        customerName: userName,
        currency: currency,
        planId: planId,
        preferredStartDate: startDateFormatted,
        billingPeriod: '100 days',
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

  const handlePayPalPayment = async () => {
    // Clear previous errors
    setError(null);

    // Validate user information
    if (!userEmail || !userId) {
      setError('User information is missing. Please try again.');
      return;
    }

    // Validate phone number
    if (!phoneNumber.trim()) {
      setError('Please enter your phone number.');
      return;
    }

    // Validate phone number format (basic validation)
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    if (!phoneRegex.test(phoneNumber.trim()) || phoneNumber.trim().length < 10) {
      setError('Please enter a valid phone number.');
      return;
    }

    // Validate preferred start date
    if (!preferredStartDate) {
      setError('Please select a preferred start date.');
      return;
    }

    // All validations passed, proceed with PayPal payment
    setPaypalLoading(true);
    setError(null);

    try {
      // Format start date for order notes
      const startDateFormatted = preferredStartDate.format('YYYY-MM-DD');

      // Create PayPal order
      const orderResponse = await createPayPalOrder({
        amount: amount,
        customerId: userId,
        customerEmail: userEmail,
        customerPhone: phoneNumber.trim(),
        customerName: userName,
        currency: currency,
        planId: planId,
        preferredStartDate: startDateFormatted,
        billingPeriod: '100 days',
      });

      if (orderResponse.success && orderResponse.data) {
        // PayPal returns approval_url in the response
        const approvalUrl = orderResponse.data.approval_url;

        if (!approvalUrl) {
          console.error('PayPal response:', orderResponse);
          throw new Error('PayPal approval URL not found in response');
        }

        // Redirect user to PayPal payment page
        console.log('Redirecting to PayPal approval URL:', approvalUrl);
        window.location.href = approvalUrl;
        // Don't set loading to false here as the page will redirect
      } else {
        throw new Error(orderResponse.message || 'Failed to create PayPal order');
      }
    } catch (err: any) {
      console.error('PayPal payment error:', err);
      setError(err.message || 'Failed to initiate PayPal payment. Please try again.');
      setPaypalLoading(false);
    }
  };

  return (
    <Box
      sx={{

    
          
            
    

          
          Expand Down
          
            
    

          
          Expand Up
    
    @@ -539,80 +466,86 @@ const Checkout: React.FC = () => {
  
        minHeight: '100vh',
        backgroundColor: theme.palette.background.default,
        py: 4,
        px: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
      }}
    >
      <Box sx={{ maxWidth: 1200, width: '100%' }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 4, textAlign: 'center' }}>
          Checkout
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 3, mx: 'auto' }}>
            {error}
          </Alert>
        )}
        <Box sx={{ 
          display: 'flex', 
          gap: 4, 
          flexDirection: { xs: 'column', lg: 'row' }, 
          justifyContent: 'center',
          alignItems: { xs: 'stretch', lg: 'flex-start' },
        }}>
          {/* Left Column - Information Collection */}
          <Card sx={{ 
            flex: { xs: '1 1 auto', lg: '0 0 480px' },
            maxWidth: { xs: '100%', lg: '480px' },
            width: { xs: '100%', lg: '480px' },
          }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                Billing Information
              </Typography>
              {/* Phone Number Field */}
              <Box sx={{ mb: 3 }}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                  placeholder="Enter your phone number"
                  helperText="Required for payment processing"
                />
              </Box>
              {/* Preferred Start Date Picker */}
              <Box sx={{ mb: 3 }}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label="Preferred Start Date"
                    value={preferredStartDate}
                    onChange={(newValue) => {
                      if (newValue && dayjs.isDayjs(newValue)) {
                        setPreferredStartDate(newValue);
                      } else {
                        setPreferredStartDate(null);
                      }
                    }}
                    minDate={dayjs()}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        required: true,
                        helperText: preferredStartDate 
                          ? `Billing period ends: ${preferredStartDate.clone().add(100, 'day').format('MMM DD, YYYY')} (100 days)`
                          : 'Select your preferred start date'
                      }
                    }}
                  />
                </LocalizationProvider>
              </Box>
              <Divider sx={{ my: 3 }} />
              {/* Order Summary */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Order Summary
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Plan:
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {selectedPlan.name}
                  </Typography>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Currency:
                  </Typography>
                  <Typography variant="body1">
                    {currency}
                  </Typography>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Preferred Billing Period:
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {preferredStartDate 
                      ? `${preferredStartDate.format('MMM DD, YYYY')} - ${preferredStartDate.clone().add(100, 'day').format('MMM DD, YYYY')} (100 days)`
                      : '100 days from start date'
                    }
                  </Typography>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Total Amount:
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: theme.palette.primary.main }}>
                    {currency === 'USD' ? '$' : '₹'}{amount.toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US')}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
          {/* Right Column - Payment Options */}
          <Card sx={{ 
            flex: { xs: '1 1 auto', lg: '0 0 480px' },
            maxWidth: { xs: '100%', lg: '480px' },
            width: { xs: '100%', lg: '480px' },
          }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                Payment Options
              </Typography>
              {/* Cashfree Payment Button - Matching Cashfree's official design */}
              <Button
                fullWidth
                variant="contained"
                onClick={handlePayNow}
                disabled={loading}
                sx={{
                  py: 2.5,
                  px: 3,
                  background: 'rgb(3, 51, 69)', // Dark teal matching Cashfree
                  color: 'white',
                  borderRadius: '8px',
                  border: 'none',
                  textTransform: 'none',
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  minHeight: 80,
                  boxShadow: 'none',
                  fontFamily: 'Arial, sans-serif',
                  position: 'relative',
                  '&:hover': {
                    background: 'rgb(2, 40, 54)',
                    boxShadow: 'none',
                  },
                  '&:disabled': {
                    background: '#cccccc',
                    color: '#666666',
                    cursor: 'not-allowed',
                  },
                }}
              >
                {loading ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'center', gap: 2 }}>
                    <CircularProgress size={24} sx={{ color: 'white' }} />
                    <Typography variant="body1" sx={{ fontSize: '1rem', fontWeight: 600, color: 'white', fontFamily: 'Arial, sans-serif' }}>
                      Processing...
                    </Typography>
                  </Box>
                ) : (
                  <>
                    {/* Left side - Logo container - Circle with triangle logo */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {logoError ? (
                        // Fallback: White circle with triangle
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            borderRadius: '50%',
                            backgroundColor: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Box
                            sx={{
                              width: 0,
                              height: 0,
                              borderLeft: '10px solid rgb(3, 51, 69)',
                              borderTop: '7px solid transparent',
                              borderBottom: '7px solid transparent',
                              ml: 0.5,
                            }}
                          />
                        </Box>
                      ) : (
                        <Box
                          component="img"
                          src="https://cashfree-checkoutcartimages-gamma.cashfree.com/FS_Triangle_logo_CircleG9lbvr9s01o0_gamma.png"
                          alt="Cashfree Logo"
                          sx={{
                            width: 48,
                            height: 48,
                            objectFit: 'contain',
                          }}
                          onError={() => setLogoError(true)}
                        />
                      )}
                    </Box>
                    
                    {/* Center - Text content - stacked vertically */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', flex: 1 }}>
                      {/* Pay Now - large text */}
                      <Typography 
                        sx={{ 
                          fontFamily: 'Arial, sans-serif',
                          color: 'rgb(255, 255, 255)',
                          fontSize: '1.5rem',
                          fontWeight: 600,
                          lineHeight: 1.2,
                          mb: 0.5,
                        }}
                      >
                        Pay Now
                      </Typography>
                      
                      {/* Powered By Cashfree - smaller text */}
                      <Typography 
                        sx={{ 
                          fontFamily: 'Arial, sans-serif',
                          color: 'rgb(255, 255, 255)',
                          fontSize: '10px',
                          lineHeight: 1.2,
                        }}
                      >
                        Powered By Cashfree
                      </Typography>
                    </Box>
                    {/* Right side - Cashfree logo SVG - Bigger and aligned right */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Box
                        component="img"
                        src="https://cashfreelogo.cashfree.com/cashfreepayments/logosvgs/Group_4355.svg"
                        alt="Cashfree Payments Logo"
                        sx={{
                          height: 32,
                          width: 'auto',
                          objectFit: 'contain',
                        }}
                      />
                    </Box>
                  </>
                )}
              </Button>

              {/* PayPal Payment Option */}
              <Box sx={{ mt: 3 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {/* PayPal Button - Light yellow/beige background */}
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handlePayPalPayment}
                    disabled={paypalLoading}
                    sx={{
                      py: 1.75,
                      px: 3,
                      background: '#ffc741', // PayPal yellow
                      color: '#000',
                      textTransform: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 1,
                      borderRadius: '8px',
                      border: '1px solid #ffc741',
                      position: 'relative',
                      boxShadow: 'none',
                      '&:hover': {
                        background: '#ffb800',
                        boxShadow: 'none',
                      },
                      '&:disabled': {
                        background: '#ffc741',
                        color: '#000',
                        opacity: 1,
                        cursor: 'pointer',
                      },
                    }}
                  >
                    {paypalLoading ? (
                      <>
                        <CircularProgress size={20} sx={{ color: '#374151' }} />
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#374151', fontSize: '0.95rem', ml: 1 }}>
                          Processing...
                        </Typography>
                      </>
                    ) : (
                      <>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#374151', fontSize: '0.95rem' }}>
                          Pay with
                        </Typography>
                        {/* PayPal Logo - Blue "Pay" and lighter blue "Pal" */}
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Typography
                            sx={{
                              fontSize: '1.1rem',
                              fontWeight: 700,
                              color: '#003087', // Dark blue for "Pay"
                              fontFamily: 'Arial, sans-serif',
                              letterSpacing: '-0.5px',
                            }}
                          >
                            Pay
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '1.1rem',
                              fontWeight: 700,
                              color: '#009CDE', // Lighter blue for "Pal"
                              fontFamily: 'Arial, sans-serif',
                              letterSpacing: '-0.5px',
                            }}
                          >
                            Pal
                          </Typography>
                        </Box>
                      </>
                    )}
                  </Button>

                </Box>

    
          
            
    

          
          Expand Down
    
    
  
              </Box>
              {/* Information Description */}
              <Box sx={{ mt: 3, p: 2.5, backgroundColor: theme.palette.info.light, borderRadius: 2 }}>
                <Typography variant="body2" sx={{ color: theme.palette.info.dark, lineHeight: 1.6 }}>
                  <strong>What happens next?</strong><br />
                  Once the payment is completed, you will be asked to complete an Intake Form which will get assigned to your To-Do tasks in the dashboard. As soon as you complete the intake form, our team will reach out to you and your dashboard will be ready to use.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Box>
        {/* Back to Plans Button */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Button
            variant="text"
            onClick={() => navigate('/upgrade')}
          >
            Back to Plans
          </Button>
        </Box>
      </Box>
    </Box>
  );
};
export default Checkout;
