import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  TextField,
  CircularProgress,
  Alert,
  Paper,
  InputAdornment,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Search, ShoppingCart } from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import FirstStepOrdersService, { SuperAdminOrder } from '../../../firstStepServices/firstStepOrdersService';

// Styled Card Component for consistent design
const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: 6,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  position: 'relative',
  overflow: 'hidden',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    border: '1px solid rgba(226, 232, 240, 1)',
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '3px',
    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
    opacity: 0,
    transition: 'opacity 0.3s ease',
  },
  '&:hover::before': {
    opacity: 1,
  },
}));

// JSON Display Container
const JsonContainer = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  backgroundColor: '#1e1e1e',
  color: '#d4d4d4',
  fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, "source-code-pro", monospace',
  fontSize: '14px',
  lineHeight: '1.6',
  borderRadius: 4,
  overflow: 'auto',
  maxHeight: '70vh',
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
}));

const SuperAdminOrders: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const userInformation = useSelector((state: any) => state.userInformation);

  const [orderId, setOrderId] = useState('');
  const [email, setEmail] = useState('');
  const [orders, setOrders] = useState<SuperAdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Check if user is Super Admin - redirect if not
  useEffect(() => {
    const userRole = userInformation?.userRole || 
                     backendUser?.user_metadata?.role || 
                     backendUser?.auth0_data?.user_metadata?.role;
    
    if (userRole !== 'Super_Admin') {
      // Redirect non-Super Admin users to their dashboard
      if (userRole === 'Application_Incharge') {
        navigate('/application-incharge/dashboard', { replace: true });
      } else if (userRole === 'Job_Collector') {
        navigate('/job-collector/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [userInformation, backendUser, navigate]);

  // Get user role to check access
  const userRole = userInformation?.userRole || 
                   backendUser?.user_metadata?.role || 
                   backendUser?.auth0_data?.user_metadata?.role;

  // Don't render if not Super Admin (while redirect is happening)
  if (userRole !== 'Super_Admin') {
    return null;
  }

  const handleSearch = async () => {
    if (!orderId.trim() && !email.trim()) {
      setError('Please provide either Order ID or Customer Email');
      return;
    }

    setIsLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await FirstStepOrdersService.searchOrders(
        orderId.trim() || undefined,
        email.trim() || undefined
      );

      if (response.success) {
        setOrders(response.data || []);
        if (response.count === 0) {
          setError('No orders found matching your search criteria');
        }
      } else {
        setError(response.message || 'Failed to search orders');
        setOrders([]);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while searching orders');
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setOrderId('');
    setEmail('');
    setOrders([]);
    setError(null);
    setHasSearched(false);
  };

  const formatJson = (data: any): string => {
    try {
      return JSON.stringify(data, null, 2);
    } catch (err) {
      return String(data);
    }
  };

  const canSearch = orderId.trim().length > 0 || email.trim().length > 0;

  return (
    <Box sx={{ width: '100%', maxWidth: '1400px', mx: 'auto', px: { xs: 2, sm: 3, md: 4 }, py: { xs: 2, sm: 3 } }}>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            color: theme.palette.text.primary,
            mb: 1,
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <ShoppingCart size={28} />
          Orders Dashboard
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: theme.palette.text.secondary,
            fontSize: { xs: '0.875rem', sm: '1rem' },
          }}
        >
          Search for orders by Order ID or Customer Email. No data is shown by default.
        </Typography>
      </Box>

      {/* Search Card */}
      <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, sm: 4 } }}>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            color: theme.palette.text.primary,
            mb: 3,
            fontSize: { xs: '1.1rem', sm: '1.25rem' },
          }}
        >
          Search Orders
        </Typography>

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
            mb: 3,
          }}
        >
          <TextField
            fullWidth
            label="Order ID"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Enter Order ID"
            variant="outlined"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={20} />
                </InputAdornment>
              ),
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && canSearch) {
                handleSearch();
              }
            }}
          />

          <TextField
            fullWidth
            label="Customer Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter Customer Email"
            variant="outlined"
            type="email"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={20} />
                </InputAdornment>
              ),
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && canSearch) {
                handleSearch();
              }
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            onClick={handleSearch}
            disabled={!canSearch || isLoading}
            startIcon={isLoading ? <CircularProgress size={16} /> : <Search size={18} />}
            sx={{
              px: 3,
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            {isLoading ? 'Searching...' : 'Search'}
          </Button>

          {hasSearched && (
            <Button
              variant="outlined"
              onClick={handleClear}
              disabled={isLoading}
              sx={{
                px: 3,
                py: 1.5,
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
              }}
            >
              Clear
            </Button>
          )}
        </Box>

        {error && (
          <Alert
            severity={orders.length === 0 ? 'warning' : 'error'}
            sx={{ mt: 2 }}
            onClose={() => setError(null)}
          >
            {error}
          </Alert>
        )}
      </StyledCard>

      {/* Results Display */}
      {hasSearched && !isLoading && orders.length > 0 && (
        <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              color: theme.palette.text.primary,
              mb: 2,
              fontSize: { xs: '1.1rem', sm: '1.25rem' },
            }}
          >
            Search Results ({orders.length} {orders.length === 1 ? 'order' : 'orders'})
          </Typography>

          {orders.length === 1 ? (
            <JsonContainer>
              {formatJson(orders[0])}
            </JsonContainer>
          ) : (
            <JsonContainer>
              {formatJson(orders)}
            </JsonContainer>
          )}
        </StyledCard>
      )}

      {/* Empty State - Only show if user has searched and no results */}
      {hasSearched && !isLoading && orders.length === 0 && !error && (
        <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, textAlign: 'center' }}>
          <Typography
            variant="body1"
            sx={{
              color: theme.palette.text.secondary,
            }}
          >
            No orders found. Try a different search.
          </Typography>
        </StyledCard>
      )}
    </Box>
  );
};

export default SuperAdminOrders;

