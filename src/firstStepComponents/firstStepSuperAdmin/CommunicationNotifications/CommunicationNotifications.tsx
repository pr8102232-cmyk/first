import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  TextField,
  Switch,
  FormControlLabel,
  Chip,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  AlertTitle,
  Tooltip,
  OutlinedInput,
  ListItemText,
  Checkbox,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  MessageSquare,
  Bell,
  AlertTriangle,
  Edit,
  Trash2,
  Plus,
  DollarSign,
  Users,
  Clock,
  Send,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSelector } from 'react-redux';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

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



const CommunicationNotifications: React.FC = () => {
  const theme = useTheme();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const userName = backendUser?.name || backendUser?.given_name || 'Super Admin User';
  const users = useSelector((state: any) => state.userManagement?.users || []);

  // Helper function to calculate days overdue based on payment status and subscription end date
  const calculateDaysOverdue = (user: any) => {
    if (user.paymentStatus !== 'overdue') return 0;
    
    // For overdue users, calculate based on subscription end date or join date
    const endDate = user.subscriptionEndDate ? new Date(user.subscriptionEndDate) : new Date(user.joinDate);
    const today = new Date();
    const diffTime = today.getTime() - endDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(0, diffDays);
  };
  
  // State management
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isBannerManagementModalOpen, setIsBannerManagementModalOpen] = useState(false);
  const [notificationErrors, setNotificationErrors] = useState<{[key: string]: string}>({});
  const [notificationSuccess, setNotificationSuccess] = useState(false);
  const [emailErrors, setEmailErrors] = useState<{[key: string]: string}>({});
  const [emailSuccess, setEmailSuccess] = useState(false);
  const [bannerErrors, setBannerErrors] = useState<{[key: string]: string}>({});
  const [bannerSuccess, setBannerSuccess] = useState(false);
  const [editingNotification, setEditingNotification] = useState<any>(null);
  const [editingBanner, setEditingBanner] = useState<any>(null);
  const [bannerForm, setBannerForm] = useState({
    title: '',
    message: '',
    targetUsers: 'all',
    selectedUsers: [] as string[],
    expiryDate: new Date(),
    template: '',
    isActive: true
  });
  const [notificationForm, setNotificationForm] = useState({
    type: '',
    title: '',
    message: '',
    targetUsers: 'all',
    expiryDate: new Date()
  });
  const [emailForm, setEmailForm] = useState({
    subject: '',
    message: '',
    targetUsers: 'all',
    selectedUsers: [] as string[],
    template: '',
    isHtml: true,
    priority: 'normal'
  });
  const [banners, setBanners] = useState([
    {
      id: 1,
      title: 'Happy New Year! 🎉',
      message: 'Wishing you success in your career journey',
      targetUsers: 'all',
      isActive: true,
      createdDate: '2024-01-01',
      expiryDate: '2024-01-31',
      template: 'greeting'
    }
  ]);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'payment_reminder',
      title: 'Payment Reminder',
      message: 'Your subscription payment is due in 5 days',
      status: 'active',
      targetUsers: 'premium',
      createdDate: '2024-01-15',
      expiryDate: '2024-01-25'
    },
    {
      id: 2,
      type: 'greeting',
      title: 'New Year Greetings',
      message: 'Happy New Year! Wishing you success in your career journey',
      status: 'active',
      targetUsers: 'all',
      createdDate: '2024-01-01',
      expiryDate: '2024-01-31'
    },
    {
      id: 3,
      type: 'payment_overdue',
      title: 'Payment Overdue',
      message: 'Your payment is overdue. Please contact support immediately',
      status: 'active',
      targetUsers: 'overdue',
      createdDate: '2024-01-10',
      expiryDate: null
    }
  ]);

  // Debug logging
  console.log('🎯 Communication & Notifications Rendered:', {
    userName,
    timestamp: new Date().toISOString()
  });

  const handleCreateBanner = () => {
    setBannerForm({
      title: '',
      message: '',
      targetUsers: 'all',
      selectedUsers: [],
      expiryDate: new Date(),
      template: '',
      isActive: true
    });
    setBannerErrors({});
    setBannerSuccess(false);
    setEditingBanner(null);
    setIsBannerModalOpen(true);
  };

  const handleCreateNotification = () => {
    setNotificationForm({
      type: '',
      title: '',
      message: '',
      targetUsers: 'all',
      expiryDate: new Date()
    });
    setNotificationErrors({});
    setNotificationSuccess(false);
    setEditingNotification(null);
    setIsNotificationModalOpen(true);
  };

  const handleCloseBannerModal = () => {
    setIsBannerModalOpen(false);
  };

  const handleCloseNotificationModal = () => {
    setIsNotificationModalOpen(false);
  };

  const handleBannerSubmit = () => {
    // Clear previous errors
    setBannerErrors({});
    
    // Validate required fields
    const errors: {[key: string]: string} = {};
    
    if (!bannerForm.title.trim()) {
      errors.title = 'Banner title is required';
    }
    if (!bannerForm.message.trim()) {
      errors.message = 'Banner message is required';
    }
    if (!bannerForm.targetUsers) {
      errors.targetUsers = 'Target users selection is required';
    }
    if (bannerForm.targetUsers === 'particular' && bannerForm.selectedUsers.length === 0) {
      errors.selectedUsers = 'Please select at least one user';
    }
    
    // If there are validation errors, set them and return
    if (Object.keys(errors).length > 0) {
      setBannerErrors(errors);
      return;
    }
    
    if (editingBanner) {
      // Update existing banner
      console.log('Updating banner:', bannerForm);
      const updatedBanner = {
        ...editingBanner,
        title: bannerForm.title,
        message: bannerForm.message,
        targetUsers: bannerForm.targetUsers,
        isActive: bannerForm.isActive,
        expiryDate: bannerForm.expiryDate.toISOString().split('T')[0],
        template: bannerForm.template
      };
      setBanners(prev => prev.map(b => b.id === editingBanner.id ? updatedBanner : b));
      setEditingBanner(null);
    } else {
      // Create new banner
      console.log('Creating banner:', bannerForm);
      const newBanner = {
        id: Math.max(...banners.map(b => b.id)) + 1,
        title: bannerForm.title,
        message: bannerForm.message,
        targetUsers: bannerForm.targetUsers,
        isActive: bannerForm.isActive,
        createdDate: new Date().toISOString().split('T')[0],
        expiryDate: bannerForm.expiryDate.toISOString().split('T')[0],
        template: bannerForm.template
      };
      setBanners(prev => [newBanner, ...prev]);
    }
    
    // Show success message
    setBannerSuccess(true);
    setTimeout(() => {
      setBannerSuccess(false);
      handleCloseBannerModal();
    }, 2000);
  };

  const handleNotificationSubmit = () => {
    // Clear previous errors
    setNotificationErrors({});
    
    // Validate required fields
    const errors: {[key: string]: string} = {};
    
    if (!notificationForm.type.trim()) {
      errors.type = 'Notification type is required';
    }
    if (!notificationForm.title.trim()) {
      errors.title = 'Notification title is required';
    }
    if (!notificationForm.message.trim()) {
      errors.message = 'Notification message is required';
    }
    if (!notificationForm.targetUsers) {
      errors.targetUsers = 'Target users selection is required';
    }
    
    // If there are validation errors, set them and return
    if (Object.keys(errors).length > 0) {
      setNotificationErrors(errors);
      return;
    }
    
    if (editingNotification) {
      // Update existing notification
      console.log('Updating notification:', notificationForm);
      const updatedNotification = {
        ...editingNotification,
        type: notificationForm.type,
        title: notificationForm.title,
        message: notificationForm.message,
        targetUsers: notificationForm.targetUsers,
        expiryDate: notificationForm.expiryDate.toISOString().split('T')[0]
      };
      setNotifications(prev => prev.map(n => n.id === editingNotification.id ? updatedNotification : n));
      setEditingNotification(null);
    } else {
      // Create new notification
      console.log('Creating notification:', notificationForm);
      const newNotification = {
        id: Math.max(...notifications.map(n => n.id)) + 1,
        type: notificationForm.type,
        title: notificationForm.title,
        message: notificationForm.message,
        status: 'active',
        targetUsers: notificationForm.targetUsers,
        createdDate: new Date().toISOString().split('T')[0],
        expiryDate: notificationForm.expiryDate.toISOString().split('T')[0]
      };
      setNotifications(prev => [newNotification, ...prev]);
    }
    
    // Show success message
    setNotificationSuccess(true);
    setTimeout(() => {
      setNotificationSuccess(false);
      handleCloseNotificationModal();
    }, 2000);
  };

  const handleCreateEmail = () => {
    setEmailForm({
      subject: '',
      message: '',
      targetUsers: 'all',
      selectedUsers: [],
      template: '',
      isHtml: true,
      priority: 'normal'
    });
    setEmailErrors({});
    setEmailSuccess(false);
    setIsEmailModalOpen(true);
  };

  const handleCloseEmailModal = () => {
    setIsEmailModalOpen(false);
  };

  const handleEmailSubmit = () => {
    // Clear previous errors
    setEmailErrors({});
    
    // Validate required fields
    const errors: {[key: string]: string} = {};
    
    if (!emailForm.subject.trim()) {
      errors.subject = 'Email subject is required';
    }
    if (!emailForm.message.trim()) {
      errors.message = 'Email message is required';
    }
    if (!emailForm.targetUsers) {
      errors.targetUsers = 'Target recipients selection is required';
    }
    if (emailForm.targetUsers === 'particular' && emailForm.selectedUsers.length === 0) {
      errors.selectedUsers = 'Please select at least one recipient';
    }
    
    // If there are validation errors, set them and return
    if (Object.keys(errors).length > 0) {
      setEmailErrors(errors);
      return;
    }
    
    console.log('Sending email:', emailForm);
    // Here you would typically send the email via your backend
    
    // Show success message
    setEmailSuccess(true);
    setTimeout(() => {
      setEmailSuccess(false);
      handleCloseEmailModal();
    }, 2000);
  };

  const handleBannerManagement = () => {
    setIsBannerManagementModalOpen(true);
  };

  const handleCloseBannerManagementModal = () => {
    setIsBannerManagementModalOpen(false);
  };

  const handleToggleBanner = (bannerId: number) => {
    setBanners(prev => prev.map(banner => 
      banner.id === bannerId ? { ...banner, isActive: !banner.isActive } : banner
    ));
  };

  const handleDeleteBanner = (bannerId: number) => {
    setBanners(prev => prev.filter(banner => banner.id !== bannerId));
  };

  const handleEditNotification = (notification: any) => {
    setEditingNotification(notification);
    setNotificationForm({
      type: notification.type,
      title: notification.title,
      message: notification.message,
      targetUsers: notification.targetUsers,
      expiryDate: new Date(notification.expiryDate)
    });
    setNotificationErrors({});
    setNotificationSuccess(false);
    setIsNotificationModalOpen(true);
  };

  const handleDeleteNotification = (notificationId: number) => {
    setNotifications(prev => prev.filter(notification => notification.id !== notificationId));
  };

  const handleEditBanner = (banner: any) => {
    setEditingBanner(banner);
    setBannerForm({
      title: banner.title,
      message: banner.message,
      targetUsers: banner.targetUsers,
      selectedUsers: [],
      expiryDate: new Date(banner.expiryDate),
      template: banner.template,
      isActive: banner.isActive
    });
    setBannerErrors({});
    setBannerSuccess(false);
    setIsBannerModalOpen(true);
  };

  const getNotificationTypeIcon = (type: string) => {
    switch (type) {
      case 'payment_reminder': return <DollarSign size={16} />;
      case 'greeting': return <MessageSquare size={16} />;
      case 'payment_overdue': return <AlertTriangle size={16} />;
      default: return <Bell size={16} />;
    }
  };

  const getNotificationTypeColor = (type: string) => {
    switch (type) {
      case 'payment_reminder': return '#f59e0b';
      case 'greeting': return '#10b981';
      case 'payment_overdue': return '#ef4444';
      default: return theme.palette.primary.main;
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'success';
      case 'overdue': return 'error';
      case 'pending': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.text.primary, mb: 1 }}>
          Communication & Notifications
        </Typography>
        <Typography variant="body1" sx={{ color: theme.palette.text.secondary, mb: 3 }}>
          Manage greetings banners, payment reminders, and user notifications across the platform. 
          Overdue users are defined as those with payment below threshold after 30 days.
        </Typography>
        
        {/* Communication Actions */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            startIcon={<Send size={16} />}
            onClick={handleCreateEmail}
            sx={{
              background: '#10b981',
              '&:hover': { background: '#059669' }
            }}
          >
            Send Email
          </Button>
          <Button
            variant="contained"
            startIcon={<Plus size={16} />}
            onClick={handleCreateBanner}
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { background: theme.palette.primary.dark }
            }}
          >
            Create Banner
          </Button>
          <Button
            variant="outlined"
            startIcon={<Bell size={16} />}
            onClick={handleCreateNotification}
            sx={{
              borderColor: theme.palette.primary.main,
              color: theme.palette.primary.main,
              '&:hover': { 
                borderColor: theme.palette.primary.dark,
                backgroundColor: theme.palette.primary.light + '20'
              }
            }}
          >
            Create Notification
          </Button>
          <Button
            variant="outlined"
            startIcon={<MessageSquare size={16} />}
            onClick={handleBannerManagement}
            sx={{
              borderColor: '#f59e0b',
              color: '#f59e0b',
              '&:hover': { 
                borderColor: '#d97706',
                backgroundColor: '#fef3c720'
              }
            }}
          >
            Manage Banners
          </Button>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' },
        gap: 3,
        mb: 4
      }}>
        <StyledCard sx={{ p: 3, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <MessageSquare size={24} color={theme.palette.primary.main} />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.primary.main, mb: 1 }}>
            {notifications.length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Active Notifications
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: 3, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <Users size={24} color="#10b981" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#10b981', mb: 1 }}>
            {users.length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Total Users
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: 3, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <AlertTriangle size={24} color="#ef4444" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#ef4444', mb: 1 }}>
            {users.filter((u: any) => u.paymentStatus === 'overdue').length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Overdue Payments
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: 3, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <Clock size={24} color="#f59e0b" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#f59e0b', mb: 1 }}>
            {users.filter((u: any) => calculateDaysOverdue(u) > 40).length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Critical Overdue
          </Typography>
        </StyledCard>
      </Box>

      {/* Active Banners Section */}
      <StyledCard sx={{ p: 4, mb: 4 }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: 3
          }}
        >
          Active Dashboard Banners
        </Typography>

        {banners.filter(banner => banner.isActive).length > 0 ? (
          banners.filter(banner => banner.isActive).map((banner) => (
            <Box key={banner.id} sx={{ mb: 3 }}>
              <Alert severity="info" sx={{ mb: 2 }}>
                <AlertTitle>Active Banner: {banner.title}</AlertTitle>
                <Typography variant="body2">
                  "{banner.message}" - Visible to {banner.targetUsers} users until {new Date(banner.expiryDate).toLocaleDateString()}
                </Typography>
              </Alert>

              <Box sx={{
                p: 3,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)',
                border: `1px solid ${theme.palette.info.light}`
              }}>
                <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.info.dark, mb: 2 }}>
                  Banner Preview
                </Typography>
                <Box sx={{
                  p: 2,
                  borderRadius: 1,
                  background: 'white',
                  border: `1px solid ${theme.palette.info.main}`,
                  textAlign: 'center'
                }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.info.dark, mb: 1 }}>
                    {banner.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {banner.message}
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))
        ) : (
          <Alert severity="warning" sx={{ mb: 3 }}>
            <AlertTitle>No Active Banners</AlertTitle>
            <Typography variant="body2">
              There are currently no active banners displayed on user dashboards. Create a new banner to start communicating with users.
            </Typography>
          </Alert>
        )}
      </StyledCard>

      {/* Payment Reminder Logic */}
      <StyledCard sx={{ p: 4, mb: 4 }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: 3
          }}
        >
          Payment Reminder Logic
        </Typography>

        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          gap: 3,
          mb: 3
        }}>
          <Box sx={{
            p: 3,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #fef3c7 0%, #fef7cd 100%)',
            border: `1px solid #fbbf24`
          }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#92400e', mb: 2 }}>
              30 Days Overdue
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Show reminder banner for users with payment below threshold (user can close it)
            </Typography>
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Enable 30-day reminder"
            />
          </Box>

          <Box sx={{
            p: 3,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #fee2e2 0%, #fef2f2 100%)',
            border: `1px solid #f87171`
          }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#991b1b', mb: 2 }}>
              40 Days Overdue
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Reminder becomes mandatory for users with payment below threshold (cannot close)
            </Typography>
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Enable 40-day mandatory reminder"
            />
          </Box>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Overdue Users
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Users with payment below threshold after 30 days
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<Send size={16} />}
            sx={{
              borderColor: '#ef4444',
              color: '#ef4444',
              '&:hover': { 
                borderColor: '#dc2626',
                backgroundColor: '#ef444410'
              }
            }}
          >
            Send Reminder
          </Button>
        </Box>

        <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ background: theme.palette.grey[50] }}>
                <TableCell sx={{ fontWeight: 600 }}>User</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Payment Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Days Overdue</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Reminder Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.filter((u: any) => u.paymentStatus === 'overdue').map((user: any) => (
                <TableRow key={user.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar src={user.avatar} sx={{ width: 40, height: 40 }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {user.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {user.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={user.paymentStatus}
                      size="small"
                      color={getPaymentStatusColor(user.paymentStatus)}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      ${user.amountPaid} / ${user.requiredAmount}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color={calculateDaysOverdue(user) > 30 ? 'error' : 'warning'}>
                      {calculateDaysOverdue(user)} days
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={calculateDaysOverdue(user) > 40 ? 'Mandatory' : calculateDaysOverdue(user) > 30 ? 'Dismissible' : 'None'}
                      size="small"
                      color={calculateDaysOverdue(user) > 40 ? 'error' : calculateDaysOverdue(user) > 30 ? 'warning' : 'default'}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Tooltip title="Update Payment">
                        <IconButton
                          size="small"
                          sx={{ color: theme.palette.primary.main }}
                        >
                          <DollarSign size={16} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Send Reminder">
                        <IconButton
                          size="small"
                          sx={{ color: '#f59e0b' }}
                        >
                          <Send size={16} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </StyledCard>

      {/* Notifications Management */}
      <StyledCard sx={{ p: 4 }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: 3
          }}
        >
          Notifications
        </Typography>

        <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ background: theme.palette.grey[50] }}>
                <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Message</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Target Users</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Expiry</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {notifications.map((notification) => (
                <TableRow key={notification.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ color: getNotificationTypeColor(notification.type) }}>
                        {getNotificationTypeIcon(notification.type)}
                      </Box>
                      <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                        {notification.type.replace('_', ' ')}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {notification.title}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {notification.message}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={notification.targetUsers}
                      size="small"
                      color={notification.targetUsers === 'all' ? 'primary' : 'default'}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={notification.status}
                      size="small"
                      color={notification.status === 'active' ? 'success' : 'default'}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {notification.expiryDate ? new Date(notification.expiryDate).toLocaleDateString() : 'Never'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          onClick={() => handleEditNotification(notification)}
                          sx={{ color: theme.palette.primary.main }}
                        >
                          <Edit size={16} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteNotification(notification.id)}
                          sx={{ color: '#ef4444' }}
                        >
                          <Trash2 size={16} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </StyledCard>

      {/* Create Banner Modal */}
      <Dialog
        open={isBannerModalOpen}
        onClose={handleCloseBannerModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2
        }}>
          {editingBanner ? 'Edit Banner' : 'Create Greetings Banner'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {bannerSuccess && (
              <Alert severity="success" sx={{ mb: 2 }}>
                <AlertTitle>Success!</AlertTitle>
                {editingBanner ? 'Banner updated successfully!' : 'Banner created successfully and added to the list.'}
              </Alert>
            )}
            
            <TextField
              fullWidth
              label="Banner Title"
              value={bannerForm.title}
              onChange={(e) => setBannerForm(prev => ({ ...prev, title: e.target.value }))}
              error={!!bannerErrors.title}
              helperText={bannerErrors.title}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <TextField
              fullWidth
              label="Banner Message"
              multiline
              rows={4}
              value={bannerForm.message}
              onChange={(e) => setBannerForm(prev => ({ ...prev, message: e.target.value }))}
              placeholder="Enter your banner message. HTML tags are supported for formatting."
              error={!!bannerErrors.message}
              helperText={bannerErrors.message || "You can use HTML tags like <b>, <i>, <br>, <a> for formatting"}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <FormControl fullWidth>
              <InputLabel>Template Selector</InputLabel>
              <Select
                value={bannerForm.template}
                label="Template Selector"
                onChange={(e) => setBannerForm(prev => ({ ...prev, template: e.target.value }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="">Select a template (optional)</MenuItem>
                <MenuItem value="greeting">Greeting</MenuItem>
                <MenuItem value="offer">Offer</MenuItem>
                <MenuItem value="payment_reminder">Payment Reminder</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth error={!!bannerErrors.targetUsers}>
              <InputLabel>Target Users</InputLabel>
              <Select
                value={bannerForm.targetUsers}
                label="Target Users"
                onChange={(e) => setBannerForm(prev => ({ ...prev, targetUsers: e.target.value, selectedUsers: [] }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="all">All Users</MenuItem>
                <MenuItem value="premium">Premium Users</MenuItem>
                <MenuItem value="active">Active Users</MenuItem>
                <MenuItem value="pending_payment">Pending Payment Users</MenuItem>
                <MenuItem value="particular">Select Particular Users</MenuItem>
              </Select>
              {bannerErrors.targetUsers && (
                <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                  {bannerErrors.targetUsers}
                </Typography>
              )}
            </FormControl>

            {bannerForm.targetUsers === 'particular' && (
              <FormControl fullWidth error={!!bannerErrors.selectedUsers}>
                <InputLabel>Select Users</InputLabel>
                <Select
                  multiple
                  value={bannerForm.selectedUsers}
                  onChange={(e) => setBannerForm(prev => ({ ...prev, selectedUsers: typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value }))}
                  input={<OutlinedInput label="Select Users" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={value} size="small" />
                      ))}
                    </Box>
                  )}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    }
                  }}
                >
                  {users.map((user: any) => (
                    <MenuItem key={user.id} value={user.name}>
                      <Checkbox checked={bannerForm.selectedUsers.indexOf(user.name) > -1} />
                      <ListItemText primary={user.name} secondary={user.email} />
                    </MenuItem>
                  ))}
                </Select>
                {bannerErrors.selectedUsers && (
                  <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                    {bannerErrors.selectedUsers}
                  </Typography>
                )}
              </FormControl>
            )}

            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Expiry Date"
                value={bannerForm.expiryDate}
                onChange={(date) => setBannerForm(prev => ({ ...prev, expiryDate: date ? (date instanceof Date ? date : date.toDate()) : new Date() }))}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    sx: {
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2
                      }
                    }
                  }
                }}
              />
            </LocalizationProvider>

            <FormControlLabel
              control={
                <Switch
                  checked={bannerForm.isActive}
                  onChange={(e) => setBannerForm(prev => ({ ...prev, isActive: e.target.checked }))}
                />
              }
              label="Activate immediately"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleCloseBannerModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleBannerSubmit}
            variant="contained"
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { background: theme.palette.primary.dark },
              px: 3,
              py: 1,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            {editingBanner ? 'Update Banner' : 'Create Banner'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Notification Modal */}
      <Dialog
        open={isNotificationModalOpen}
        onClose={handleCloseNotificationModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2
        }}>
          {editingNotification ? 'Edit Notification' : 'Create Notification'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {notificationSuccess && (
              <Alert severity="success" sx={{ mb: 2 }}>
                <AlertTitle>Success!</AlertTitle>
                {editingNotification ? 'Notification updated successfully!' : 'Notification created successfully and added to the list.'}
              </Alert>
            )}
            
            <FormControl fullWidth error={!!notificationErrors.type}>
              <InputLabel>Notification Type</InputLabel>
              <Select
                value={notificationForm.type}
                label="Notification Type"
                onChange={(e) => setNotificationForm(prev => ({ ...prev, type: e.target.value }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="payment_reminder">Payment Reminder</MenuItem>
                <MenuItem value="greeting">Greeting</MenuItem>
                <MenuItem value="payment_overdue">Payment Overdue</MenuItem>
                <MenuItem value="system_update">System Update</MenuItem>
                <MenuItem value="feature_announcement">Feature Announcement</MenuItem>
              </Select>
              {notificationErrors.type && (
                <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                  {notificationErrors.type}
                </Typography>
              )}
            </FormControl>

            <TextField
              fullWidth
              label="Notification Title"
              value={notificationForm.title}
              onChange={(e) => setNotificationForm(prev => ({ ...prev, title: e.target.value }))}
              error={!!notificationErrors.title}
              helperText={notificationErrors.title}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <TextField
              fullWidth
              label="Notification Message"
              multiline
              rows={3}
              value={notificationForm.message}
              onChange={(e) => setNotificationForm(prev => ({ ...prev, message: e.target.value }))}
              error={!!notificationErrors.message}
              helperText={notificationErrors.message}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <FormControl fullWidth error={!!notificationErrors.targetUsers}>
              <InputLabel>Target Users</InputLabel>
              <Select
                value={notificationForm.targetUsers}
                label="Target Users"
                onChange={(e) => setNotificationForm(prev => ({ ...prev, targetUsers: e.target.value }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="all">All Users</MenuItem>
                <MenuItem value="premium">Premium Users Only</MenuItem>
                <MenuItem value="standard">Standard Users Only</MenuItem>
                <MenuItem value="overdue">Overdue Users Only</MenuItem>
                <MenuItem value="active">Active Users Only</MenuItem>
              </Select>
              {notificationErrors.targetUsers && (
                <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                  {notificationErrors.targetUsers}
                </Typography>
              )}
            </FormControl>

            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Expiry Date"
                value={notificationForm.expiryDate}
                onChange={(date) => setNotificationForm(prev => ({ ...prev, expiryDate: date ? (date instanceof Date ? date : date.toDate()) : new Date() }))}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    sx: {
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2
                      }
                    }
                  }
                }}
              />
            </LocalizationProvider>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleCloseNotificationModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleNotificationSubmit}
            variant="contained"
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { background: theme.palette.primary.dark },
              px: 3,
              py: 1,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            {editingNotification ? 'Update Notification' : 'Create Notification'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Send Email Modal */}
      <Dialog
        open={isEmailModalOpen}
        onClose={handleCloseEmailModal}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2
        }}>
          Send Email Communication
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {emailSuccess && (
              <Alert severity="success" sx={{ mb: 2 }}>
                <AlertTitle>Success!</AlertTitle>
                Email sent successfully to selected recipients.
              </Alert>
            )}
            
            <TextField
              fullWidth
              label="Email Subject"
              value={emailForm.subject}
              onChange={(e) => setEmailForm(prev => ({ ...prev, subject: e.target.value }))}
              error={!!emailErrors.subject}
              helperText={emailErrors.subject}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <FormControl fullWidth>
              <InputLabel>Email Template</InputLabel>
              <Select
                value={emailForm.template}
                label="Email Template"
                onChange={(e) => setEmailForm(prev => ({ ...prev, template: e.target.value }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="">Custom Email</MenuItem>
                <MenuItem value="payment_reminder">Payment Reminder</MenuItem>
                <MenuItem value="welcome">Welcome Email</MenuItem>
                <MenuItem value="newsletter">Newsletter</MenuItem>
                <MenuItem value="announcement">Announcement</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Email Message"
              multiline
              rows={6}
              value={emailForm.message}
              onChange={(e) => setEmailForm(prev => ({ ...prev, message: e.target.value }))}
              placeholder="Enter your email message. HTML formatting is supported."
              error={!!emailErrors.message}
              helperText={emailErrors.message || "You can use HTML tags for formatting. Use {{name}} for personalization."}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <FormControl fullWidth error={!!emailErrors.targetUsers}>
              <InputLabel>Target Recipients</InputLabel>
              <Select
                value={emailForm.targetUsers}
                label="Target Recipients"
                onChange={(e) => setEmailForm(prev => ({ ...prev, targetUsers: e.target.value, selectedUsers: [] }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="all">All Users</MenuItem>
                <MenuItem value="premium">Premium Users</MenuItem>
                <MenuItem value="active">Active Users</MenuItem>
                <MenuItem value="overdue">Overdue Users</MenuItem>
                <MenuItem value="particular">Select Specific Users</MenuItem>
              </Select>
              {emailErrors.targetUsers && (
                <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                  {emailErrors.targetUsers}
                </Typography>
              )}
            </FormControl>

            {emailForm.targetUsers === 'particular' && (
              <FormControl fullWidth error={!!emailErrors.selectedUsers}>
                <InputLabel>Select Users</InputLabel>
                <Select
                  multiple
                  value={emailForm.selectedUsers}
                  onChange={(e) => setEmailForm(prev => ({ ...prev, selectedUsers: typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value }))}
                  input={<OutlinedInput label="Select Users" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={value} size="small" />
                      ))}
                    </Box>
                  )}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    }
                  }}
                >
                  {users.map((user: any) => (
                    <MenuItem key={user.id} value={user.name}>
                      <Checkbox checked={emailForm.selectedUsers.indexOf(user.name) > -1} />
                      <ListItemText primary={user.name} secondary={user.email} />
                    </MenuItem>
                  ))}
                </Select>
                {emailErrors.selectedUsers && (
                  <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                    {emailErrors.selectedUsers}
                  </Typography>
                )}
              </FormControl>
            )}

            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl sx={{ minWidth: 120 }}>
                <InputLabel>Priority</InputLabel>
                <Select
                  value={emailForm.priority}
                  label="Priority"
                  onChange={(e) => setEmailForm(prev => ({ ...prev, priority: e.target.value }))}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    }
                  }}
                >
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="normal">Normal</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                </Select>
              </FormControl>

              <FormControlLabel
                control={
                  <Switch
                    checked={emailForm.isHtml}
                    onChange={(e) => setEmailForm(prev => ({ ...prev, isHtml: e.target.checked }))}
                  />
                }
                label="HTML Format"
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleCloseEmailModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleEmailSubmit}
            variant="contained"
            sx={{
              background: '#10b981',
              '&:hover': { background: '#059669' },
              px: 3,
              py: 1,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Send Email
          </Button>
        </DialogActions>
      </Dialog>

      {/* Banner Management Modal */}
      <Dialog
        open={isBannerManagementModalOpen}
        onClose={handleCloseBannerManagementModal}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2
        }}>
          Manage Dashboard Banners
        </DialogTitle>
        <DialogContent>
          <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: 'hidden', mt: 2 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ background: theme.palette.grey[50] }}>
                  <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Message</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Target Users</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Expiry Date</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {banners.map((banner) => (
                  <TableRow key={banner.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {banner.title}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {banner.message}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={banner.targetUsers}
                        size="small"
                        color={banner.targetUsers === 'all' ? 'primary' : 'default'}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={banner.isActive ? 'Active' : 'Inactive'}
                        size="small"
                        color={banner.isActive ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {new Date(banner.expiryDate).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title={banner.isActive ? 'Deactivate' : 'Activate'}>
                          <IconButton
                            size="small"
                            onClick={() => handleToggleBanner(banner.id)}
                            sx={{ color: banner.isActive ? '#f59e0b' : '#10b981' }}
                          >
                            {banner.isActive ? <XCircle size={16} /> : <CheckCircle size={16} />}
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={() => handleEditBanner(banner)}
                            sx={{ color: theme.palette.primary.main }}
                          >
                            <Edit size={16} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteBanner(banner.id)}
                            sx={{ color: '#ef4444' }}
                          >
                            <Trash2 size={16} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleCloseBannerManagementModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Close
          </Button>
          <Button
            onClick={handleCreateBanner}
            variant="contained"
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { background: theme.palette.primary.dark },
              px: 3,
              py: 1,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Create New Banner
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CommunicationNotifications;
