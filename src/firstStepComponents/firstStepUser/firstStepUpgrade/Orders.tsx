import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAuth0 } from '@auth0/auth0-react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  useTheme,
  Button,
} from '@mui/material';
import { ArrowLeft, Receipt, CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react';
import { getUserOrders, Order } from '../../../firstStepServices/firstStepPaymentService';

// Plan name mapping
const PLAN_NAMES: Record<string, string> = {
  'essentials': 'Essentials',
  'elite': 'Elite',
  'falcon-lite': 'Falcon Lite',
  'falcon': 'Falcon',
  'premium': 'Premium',
  'premium-plus': 'Premium Plus',
};

// Status color mapping
const getStatusColor = (status: string) => {
  const upperStatus = status.toUpperCase();
  if (upperStatus === 'PAID' || upperStatus === 'ACTIVE' || upperStatus === 'SUCCESS') {
    return 'success';
  }
  if (upperStatus === 'FAILED' || upperStatus === 'CANCELLED' || upperStatus === 'EXPIRED') {
    return 'error';
  }
  if (upperStatus === 'PENDING' || upperStatus === 'PROCESSING') {
    return 'warning';
  }
  return 'default';
};

// Status icon mapping
const getStatusIcon = (status: string) => {
  const upperStatus = status.toUpperCase();
  if (upperStatus === 'PAID' || upperStatus === 'ACTIVE' || upperStatus === 'SUCCESS') {
    return <CheckCircle size={16} />;
  }
  if (upperStatus === 'FAILED' || upperStatus === 'CANCELLED' || upperStatus === 'EXPIRED') {
    return <XCircle size={16} />;
  }
  if (upperStatus === 'PENDING' || upperStatus === 'PROCESSING') {
    return <Clock size={16} />;
  }
  return null;
};

const Orders: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth0();
  const userInformation = useSelector((state: any) => state.userInformation);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userEmail = user?.email || userInformation?.user?.email || '';
  const userId = user?.sub || userInformation?.user?.user_id || userInformation?.user?.sub || '';

  const fetchOrders = async () => {
    if (!userId && !userEmail) {
      setError('User information is missing');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await getUserOrders(userId, userEmail);
      if (response.success) {
        setOrders(response.data || []);
      } else {
        setError(response.message || 'Failed to fetch orders');
      }
    } catch (err: any) {
      console.error('Error fetching orders:', err);
      setError(err.message || 'Failed to fetch orders. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [userId, userEmail]);

  const formatDate = (date: string | Date) => {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number, currency: string) => {
    if (currency === 'INR') {
      return `₹${amount.toLocaleString('en-IN')}`;
    }
    return `$${amount.toLocaleString('en-US')}`;
  };

  const formatPlanName = (planId?: string) => {
    if (!planId) return 'N/A';
    return PLAN_NAMES[planId] || planId;
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: theme.palette.background.default,
        py: 4,
        px: 2,
      }}
    >
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Button
            startIcon={<ArrowLeft size={20} />}
            onClick={() => navigate('/dashboard')}
            sx={{ mb: 2 }}
          >
            Back to Dashboard
          </Button>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Receipt size={32} style={{ color: theme.palette.primary.main }} />
              <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
                My Orders
              </Typography>
            </Box>
            <Button
              startIcon={<RefreshCw size={18} />}
              onClick={fetchOrders}
              variant="outlined"
              disabled={loading}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Loading State */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            <CircularProgress />
          </Box>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 6 }}>
              <Receipt size={64} style={{ color: theme.palette.text.disabled, margin: '0 auto 16px' }} />
              <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                No Orders Found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                You haven't placed any orders yet.
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate('/upgrade')}
                sx={{ mt: 2 }}
              >
                Browse Plans
              </Button>
            </CardContent>
          </Card>
        ) : (
          <TableContainer component={Paper} sx={{ boxShadow: 2 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: theme.palette.primary.main }}>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Order ID</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Plan</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Amount</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => (
                  <TableRow
                    key={order._id}
                    sx={{
                      '&:hover': {
                        backgroundColor: theme.palette.action.hover,
                      },
                    }}
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                        {order.order_id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {formatPlanName(order.plan_id)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
                        {formatCurrency(order.order_amount, order.order_currency)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(order.order_status)}
                        label={order.order_status}
                        color={getStatusColor(order.order_status) as any}
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(order.order_created_at)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Summary Card */}
        {orders.length > 0 && (
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Order Summary
              </Typography>
              <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Total Orders
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {orders.length}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Successful Orders
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.success.main }}>
                    {orders.filter(o => ['PAID', 'ACTIVE', 'SUCCESS'].includes(o.order_status.toUpperCase())).length}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
};

export default Orders;

