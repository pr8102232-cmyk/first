import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Box, Typography, Button, Chip, ToggleButton, ToggleButtonGroup, Card, CardContent, CardActions, useTheme } from '@mui/material';
import { CheckCircle, Star } from 'lucide-react';
import { useAuth0 } from '@auth0/auth0-react';

// Plan definitions with pricing in USD
const PLANS = [
  {
    id: 'essentials',
    name: 'Essentials',
    priceUSD: 159,
    priceINR: 13356, // 159 * 84
    description: 'Perfect for getting started with your job search journey.',
    features: [
      '25+ Applications a day',
      "FirstStep's Personalised Dashboard",
      '1 Job Title or Category',
      'Dedicated Human Application Expert',
      'On Demand Job application',
      'Interview Prep & Learning center (Limited Access)',
    ],
    isPopular: false,
  },
  {
    id: 'elite',
    name: 'Elite',
    priceUSD: 249,
    priceINR: 20916, // 249 * 84
    description: 'Ideal for those who are actively applying and want to level up.',
    features: [
      '45+ Applications a day',
      "FirstStep's Personalised Dashboard",
      '3 Job Title or Category',
      'Dedicated Human Application Expert',
      'On Demand Job application',
      'ATS score for resume',
      'Interview Prep & Learning center (Limited Access)',
    ],
    isPopular: true,
  },
  {
    id: 'falcon-lite',
    name: 'Falcon Lite',
    priceUSD: 199,
    priceINR: 16716, // 199 * 84
    description: 'Great value with 999 jobs for 100 days of comprehensive support.',
    features: [
      '999 jobs for 100 days',
      "FirstStep's Personalised Dashboard",
      '3 Job Title or Category',
      'Dedicated Human Application Expert',
      'On Demand Job application',
      'ATS score for resume',
      'Interview Prep & Learning center (Limited Access)',
    ],
    isPopular: false,
  },
  {
    id: 'falcon',
    name: 'Falcon',
    priceUSD: 349,
    priceINR: 29316, // 349 * 84
    description: 'Comprehensive job search with resume editing for each application.',
    features: [
      '999 jobs for 100 days',
      'Resume Editing for Each Application',
      "FirstStep's Personalised Dashboard",
      'No Limit on Job titles or Categories',
      'Dedicated Human Application Expert',
      'On Demand Job application',
      '45 min Mock Interview with industry professional',
      'LinkedIn Optimization Workshop',
      'Location targeted Job search (Only for US & Canada Clients)',
      'Whatsapp/Slack Channel',
      'Interview Prep & Learning center',
    ],
    isPopular: false,
  },
  {
    id: 'premium',
    name: 'Premium',
    priceUSD: 449,
    priceINR: 37716, // 449 * 84
    description: 'The ultimate package for a comprehensive job search strategy with dedicated support.',
    features: [
      '30+ Applications a day',
      'Resume Editing for Each Application',
      'No Limit on Job titles or Categories',
      'Dedicated Human Application Expert',
      'On Demand Job application',
      '45 min Mock Interview with industry professional',
      'LinkedIn Optimization Workshop',
      'Location targeted Job search (Only for US & Canada Clients)',
      'Whatsapp/Slack Channel',
      'Interview Prep & Learning center',
      'Recruiter Contact Support (Limited 5 per week) (Only for US Clients)',
      'Early Access to beta features (Only for US Clients)',
    ],
    isPopular: true,
  },
  {
    id: 'premium-plus',
    name: 'Premium Plus',
    priceUSD: 599,
    priceINR: 50316, // 599 * 84
    description: 'All-inclusive service with unlimited revisions and dedicated concierge.',
    features: [
      '30+ Applications a day',
      'Resume Editing for Each Application',
      'No Limit on Job titles or Categories',
      'Dedicated Human Application Expert',
      'On Demand Job application',
      '45 min Mock Interview with industry professional',
      'LinkedIn Optimization Workshop',
      'Location targeted Job search (Only for US Clients)',
      'Whatsapp/Slack Channel',
      'Interview Prep & Learning center',
      'Personalized website',
      'Access to 2k+ FirstStep Recruiter Database',
      'Project collaboration with peers',
      'Recruiter & Hiring Manager Outreach',
      'Career Strategy Session (Monthly)',
      'Unlimited Recruiter Contact Support (Only for US Clients)',
      'Early Access to beta features (Only for US Clients)',
    ],
    isPopular: false,
  },
];

const UpgradePricing: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth0();
  const userInformation = useSelector((state: any) => state.userInformation);
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');

  // Get current plan from Redux state
  const currentPlanType = userInformation?.premiumSubscription?.type || 'Normal Plan';
  const isNormalPlan = currentPlanType === 'Normal Plan' || currentPlanType === 'Free';

  // If user already has a paid plan, redirect to dashboard
  useEffect(() => {
    if (!isNormalPlan) {
      navigate('/dashboard');
    }
  }, [isNormalPlan, navigate]);

  const handleUpgrade = (planId: string) => {
    navigate(`/checkout?plan=${planId}&currency=${currency}`);
  };

  const getPrice = (plan: typeof PLANS[0]) => {
    return currency === 'USD' ? plan.priceUSD : plan.priceINR;
  };

  const getCurrencySymbol = () => {
    return currency === 'USD' ? '$' : '₹';
  };

  const formatPrice = (price: number) => {
    if (currency === 'INR') {
      return price.toLocaleString('en-IN');
    }
    return price.toLocaleString('en-US');
  };

  if (!isNormalPlan) {
    return null; // Will redirect in useEffect
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: theme.palette.background.default,
        py: 6,
        px: 2,
      }}
    >
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h3" component="h1" sx={{ fontWeight: 700, mb: 2, color: theme.palette.text.primary }}>
            Upgrade Your Plan
          </Typography>
          <Typography variant="h6" sx={{ color: theme.palette.text.secondary, mb: 3 }}>
            Your Current Plan: <strong>{currentPlanType}</strong>
          </Typography>

          {/* Currency Toggle */}
          <ToggleButtonGroup
            value={currency}
            exclusive
            onChange={(_, newCurrency) => {
              if (newCurrency !== null) {
                setCurrency(newCurrency);
              }
            }}
            sx={{
              mb: 4,
              '& .MuiToggleButton-root': {
                px: 3,
                py: 1,
                fontWeight: 600,
              },
            }}
          >
            <ToggleButton value="USD">USD ($)</ToggleButton>
            <ToggleButton value="INR">INR (₹)</ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Plans Grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(2, 1fr)',
              lg: 'repeat(3, 1fr)',
            },
            gap: 3,
          }}
        >
          {PLANS.map((plan) => {
            const isHighlighted = plan.isPopular;
            const price = getPrice(plan);

            return (
              <Card
                key={plan.id}
                sx={{
                  position: 'relative',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  border: isHighlighted ? `2px solid ${theme.palette.primary.main}` : '1px solid',
                  borderColor: isHighlighted ? theme.palette.primary.main : theme.palette.divider,
                  boxShadow: isHighlighted ? 6 : 2,
                  transform: isHighlighted ? 'scale(1.02)' : 'scale(1)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    boxShadow: 8,
                    transform: 'translateY(-4px)',
                  },
                }}
              >
                {isHighlighted && (
                  <Chip
                    label="Popular 🔥"
                    color="primary"
                    sx={{
                      position: 'absolute',
                      top: 16,
                      right: 16,
                      fontWeight: 700,
                    }}
                  />
                )}

                <CardContent sx={{ flexGrow: 1, pt: 3 }}>
                  <Typography variant="h5" component="h3" sx={{ fontWeight: 700, mb: 1 }}>
                    {plan.name}
                  </Typography>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="h4" component="div" sx={{ fontWeight: 700, color: theme.palette.primary.main }}>
                      {getCurrencySymbol()}{formatPrice(price)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      / 100 days
                    </Typography>
                  </Box>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3, minHeight: '40px' }}>
                    {plan.description}
                  </Typography>

                  <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
                    {plan.features.slice(0, 6).map((feature, index) => (
                      <Box
                        key={index}
                        component="li"
                        sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          mb: 1.5,
                          fontSize: '0.875rem',
                        }}
                      >
                        <CheckCircle
                          size={18}
                          style={{
                            color: theme.palette.primary.main,
                            marginRight: 8,
                            marginTop: 2,
                            flexShrink: 0,
                          }}
                        />
                        <Typography variant="body2" sx={{ flex: 1 }}>
                          {feature}
                        </Typography>
                      </Box>
                    ))}
                    {plan.features.length > 6 && (
                      <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                        + {plan.features.length - 6} more features
                      </Typography>
                    )}
                  </Box>
                </CardContent>

                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button
                    fullWidth
                    variant={isHighlighted ? 'contained' : 'outlined'}
                    color="primary"
                    size="large"
                    onClick={() => handleUpgrade(plan.id)}
                    sx={{
                      fontWeight: 600,
                      py: 1.5,
                    }}
                  >
                    Upgrade to {plan.name}
                  </Button>
                </CardActions>
              </Card>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
};

export default UpgradePricing;

