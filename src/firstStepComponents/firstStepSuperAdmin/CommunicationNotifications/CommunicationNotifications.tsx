import React, { useState, useEffect } from 'react';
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
  CircularProgress,
  Autocomplete,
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
  Calendar,
  ChevronRight,
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSelector } from 'react-redux';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { FirstStepBannerService, Banner } from '../../../firstStepServices/firstStepBannerService';
import { getAllUsers, transformUsersData, getUserById } from '../../../firstStepServices/firstStepUserInfoService';
import FirstJobSubscriptionDetailService from '../../../firstStepServices/firstStepSubscriptionDetailService';
import { createNotificationAuditEntry, getNotificationsByCreator, deleteNotification, updateNotification } from '../../../firstStepServices/firstStepNotificationService';
import FirstStepOverduePaymentsService, { OverduePaymentUser } from '../../../firstStepServices/firstStepOverduePaymentsService';
import { Collapse } from '@mui/material';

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
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [emailErrors, setEmailErrors] = useState<{[key: string]: string}>({});
  const [emailSuccess, setEmailSuccess] = useState(false);
  const [bannerErrors, setBannerErrors] = useState<{[key: string]: string}>({});
  const [bannerSuccess, setBannerSuccess] = useState(false);
  const [editingNotification, setEditingNotification] = useState<any>(null);
  const [editingBanner, setEditingBanner] = useState<any>(null);
  const [bannerForm, setBannerForm] = useState({
    banner_title: '',
    banner_text: '',
    target_audience: 'all' as 'all' | 'premium' | 'active' | 'pending_payment' | 'particular',
    user_ids: [] as string[],
    banner_template_type: 'info' as 'info' | 'warning' | 'danger' | 'success',
    start_date: new Date(),
    end_date: new Date(new Date().setDate(new Date().getDate() + 7)),
    is_clearable: true
  });
  const [bannerLoading, setBannerLoading] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [bannerUserSearchTerm, setBannerUserSearchTerm] = useState('');
  const [bannerSearchDropdownOpen, setBannerSearchDropdownOpen] = useState(false);
  const [expandedPaymentsRows, setExpandedPaymentsRows] = useState<Set<string>>(new Set());
  const [userPaymentsData, setUserPaymentsData] = useState<{[key: string]: any[]}>({});
  const [loadingPayments, setLoadingPayments] = useState<{[key: string]: boolean}>({});
  const [notificationForm, setNotificationForm] = useState({
    type: '',
    title: '',
    message: '',
    targetUsers: 'all',
    selectedUsers: [] as string[],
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
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loadingBanners, setLoadingBanners] = useState(false);
  const [userInfoMap, setUserInfoMap] = useState<Map<string, { name: string; email: string; subscription_type: string }>>(new Map());
  const [loadingUserInfo, setLoadingUserInfo] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState<string | null>(null);
  const [filterCreatedDate, setFilterCreatedDate] = useState<string>('');
  const [filterExpiryDate, setFilterExpiryDate] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  // Overdue payments from API
  const [overdueUsers, setOverdueUsers] = useState<OverduePaymentUser[]>([]);
  const [loadingOverdueUsers, setLoadingOverdueUsers] = useState(false);

  // Reset month and selected date when year changes
  React.useEffect(() => {
    setSelectedMonth('');
    setFilterCreatedDate('');
  }, [selectedYear]);

  // Reset selected date when month changes
  React.useEffect(() => {
    setFilterCreatedDate('');
  }, [selectedMonth]);

  // Fetch banners from backend on component mount
  React.useEffect(() => {
    const fetchBanners = async () => {
      try {
        setLoadingBanners(true);
        const result = await FirstStepBannerService.getAllBanners(100, 0);
        if (result.banners) {
          setBanners(result.banners);
          
          // Set year to current year if available, otherwise use the most recent year
          const currentYear = new Date().getFullYear().toString();
          const availableYearsFromBanners: string[] = Array.from(new Set(
            result.banners
              .filter((b: any) => b.created_at)
              .map((b: any) => new Date(b.created_at as string).getFullYear().toString())
          )) as string[];
          availableYearsFromBanners.sort((a, b) => parseInt(b) - parseInt(a));
          
          if (availableYearsFromBanners.length > 0) {
            // If current year is available, use it; otherwise use the most recent year
            const yearToSet = availableYearsFromBanners.includes(currentYear) 
              ? currentYear 
              : availableYearsFromBanners[0];
            setSelectedYear(yearToSet as string);
          }
        }
      } catch (error) {
        console.error('Error fetching banners:', error);
      } finally {
        setLoadingBanners(false);
      }
    };
    
    fetchBanners();
  }, []);

  // Fetch notifications created by this super admin
  React.useEffect(() => {
    const fetchNotifications = async () => {
      const superAdminUserId = backendUser?.user_id || backendUser?.sub;
      if (!superAdminUserId) {
        console.warn('Super Admin user ID not found, skipping notification fetch');
        return;
      }

      try {
        setLoadingNotifications(true);
        console.log('🔄 CommunicationNotifications: Fetching notifications created by:', superAdminUserId);
        
        const result = await getNotificationsByCreator(superAdminUserId, 200, 0);
        
        if (result.notifications) {
          // Group notifications by title/type to show as single entries
          const groupedNotifications = groupNotificationsByTitle(result.notifications);
          console.log('✅ CommunicationNotifications: Fetched and grouped notifications:', groupedNotifications.length);
          setNotifications(groupedNotifications);
        }
      } catch (error) {
        console.error('❌ CommunicationNotifications: Error fetching notifications:', error);
        setNotifications([]);
      } finally {
        setLoadingNotifications(false);
      }
    };
    
    fetchNotifications();
  }, [backendUser]);

  // Fetch overdue payments from API
  React.useEffect(() => {
    const fetchOverduePayments = async () => {
      try {
        setLoadingOverdueUsers(true);
        console.log('🔄 CommunicationNotifications: Fetching overdue payments from API...');
        
        const response = await FirstStepOverduePaymentsService.getOverduePayments();
        
        if (response.success && response.overdueUsers) {
          console.log('✅ CommunicationNotifications: Fetched overdue users from API:', response.overdueUsers.length);
          setOverdueUsers(response.overdueUsers);
        } else {
          console.warn('⚠️ CommunicationNotifications: No overdue users found');
          setOverdueUsers([]);
        }
      } catch (error) {
        console.error('❌ CommunicationNotifications: Error fetching overdue payments:', error);
        setOverdueUsers([]);
      } finally {
        setLoadingOverdueUsers(false);
      }
    };
    
    fetchOverduePayments();
  }, []);

  // Helper function to group notifications by title/type
  const groupNotificationsByTitle = (notifications: any[]) => {
    const grouped = new Map<string, any>();
    
    notifications.forEach((notification) => {
      const title = notification.metadata?.title || notification.message || 'Untitled Notification';
      const type = notification.actionType || notification.metadata?.notificationType || 'notification';
      const key = `${title}|${type}`;
      
      if (grouped.has(key)) {
        const existing = grouped.get(key);
        existing.count = (existing.count || 1) + 1;
        existing.userIds = [...(existing.userIds || []), notification.userId];
        existing.notificationIds = [...(existing.notificationIds || []), notification._id];
        // Keep the most recent created date
        if (new Date(notification.createdAt) > new Date(existing.createdAt)) {
          existing.createdAt = notification.createdAt;
        }
      } else {
        grouped.set(key, {
          _id: notification._id, // Use first notification ID as primary
          notificationIds: [notification._id], // Store all notification IDs for deletion
          type: type,
          title: title,
          message: notification.message,
          status: 'active',
          targetUsers: 'particular', // Since we're grouping, mark as particular
          createdDate: notification.createdAt,
          expiryDate: null, // Not stored in backend notifications
          count: 1,
          userIds: [notification.userId],
          actionType: notification.actionType,
          metadata: notification.metadata
        });
      }
    });
    
    return Array.from(grouped.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  };

  // Fetch users when "particular" is selected for banner
  React.useEffect(() => {
    const fetchUsers = async () => {
      if (bannerForm.target_audience === 'particular') {
        try {
          setLoadingUsers(true);
          console.log('🔄 CommunicationNotifications: Fetching all users for banner dropdown...');
          
          // Fetch all users directly without role filter for Super Admin
          const response = await getAllUsers(1000, 0); // Fetch up to 1000 users, no role filter
          const allUsers = transformUsersData(response.users || []);
          
          // Filter out all admin roles (Super Admin, Application Incharge, Job Collector)
          const regularUsers = filterOutAdminRoles(allUsers);
          
          console.log('✅ CommunicationNotifications: Fetched users for banner dropdown:', regularUsers.length, '(filtered out admin roles)');
          setAvailableUsers(regularUsers);
        } catch (error) {
          console.error('❌ CommunicationNotifications: Error fetching users:', error);
        } finally {
          setLoadingUsers(false);
        }
      }
    };
    
    fetchUsers();
  }, [bannerForm.target_audience]);

  // Reset search term when banner modal closes
  useEffect(() => {
    if (!isBannerModalOpen) {
      setBannerUserSearchTerm('');
    }
  }, [isBannerModalOpen]);

  // Fetch users when "particular" is selected for notification
  React.useEffect(() => {
    const fetchUsersForNotification = async () => {
      if (notificationForm.targetUsers === 'particular') {
        try {
          setLoadingUsers(true);
          console.log('🔄 CommunicationNotifications: Fetching all users for notification dropdown...');
          
          // Fetch all users directly without role filter for Super Admin
          const response = await getAllUsers(1000, 0); // Fetch up to 1000 users, no role filter
          const allUsers = transformUsersData(response.users || []);
          
          // Filter out all admin roles (Super Admin, Application Incharge, Job Collector)
          const regularUsers = filterOutAdminRoles(allUsers);
          
          console.log('✅ CommunicationNotifications: Fetched users for notification dropdown:', regularUsers.length, '(filtered out admin roles)');
          setAvailableUsers(regularUsers);
        } catch (error) {
          console.error('❌ CommunicationNotifications: Error fetching users:', error);
        } finally {
          setLoadingUsers(false);
        }
      }
    };
    
    fetchUsersForNotification();
  }, [notificationForm.targetUsers]);

  // Fetch all users when banner management modal opens
  React.useEffect(() => {
    const fetchUsersForBannerManagement = async () => {
      if (isBannerManagementModalOpen && userInfoMap.size === 0) {
        try {
          setLoadingUserInfo(true);
          console.log('🔄 CommunicationNotifications: Fetching all users for banner management...');
          
          // Fetch all users
          const response = await getAllUsers(1000, 0);
          const users = transformUsersData(response.users || []);
          
          // Fetch subscription data for each user and create a map of user_id to user info
          const newUserInfoMap = new Map<string, { name: string; email: string; subscription_type: string }>();
          
          console.log('🔄 CommunicationNotifications: Fetching subscription data for users...');
          await Promise.all(
            users.map(async (user: any) => {
              const userId = user.user_id || user.id;
              if (userId) {
                try {
                  // Fetch subscription data for this user
                  const subData = await FirstJobSubscriptionDetailService.getSubscriptionByUserId(userId);
                  // Extract subscription_type from response - can be in subscription_details.subscription_type or direct subscription_type
                  const subscriptionType = subData?.subscription_details?.subscription_type || 
                                         subData?.subscription_type || 
                                         subData?.type || 
                                         'Normal Plan';
                  
                  newUserInfoMap.set(userId, {
                    name: user.name || user.email || 'Unknown',
                    email: user.email || '',
                    subscription_type: subscriptionType
                  });
                } catch (error) {
                  console.warn(`⚠️ CommunicationNotifications: Failed to fetch subscription for user ${user.email}:`, error);
                  // If subscription fetch fails, still add user info with default subscription
                  newUserInfoMap.set(userId, {
                    name: user.name || user.email || 'Unknown',
                    email: user.email || '',
                    subscription_type: 'Normal Plan'
                  });
                }
              }
            })
          );
          
          console.log('✅ CommunicationNotifications: Fetched user info map with subscriptions:', newUserInfoMap.size, 'users');
          setUserInfoMap(newUserInfoMap);
        } catch (error) {
          console.error('❌ CommunicationNotifications: Error fetching users for banner management:', error);
        } finally {
          setLoadingUserInfo(false);
        }
      }
    };
    
    fetchUsersForBannerManagement();
  }, [isBannerManagementModalOpen, userInfoMap.size]);

  // Debug logging
  console.log('🎯 Communication & Notifications Rendered:', {
    userName,
    timestamp: new Date().toISOString()
  });

  const handleCreateBanner = () => {
    setBannerForm({
      banner_title: '',
      banner_text: '',
      target_audience: 'all',
      user_ids: [],
      banner_template_type: 'info',
      start_date: new Date(),
      end_date: new Date(new Date().setDate(new Date().getDate() + 7)),
      is_clearable: true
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
      selectedUsers: [],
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

  const handleBannerSubmit = async () => {
    // Clear previous errors
    setBannerErrors({});
    
    // Validate required fields
    const errors: {[key: string]: string} = {};
    
    if (!bannerForm.banner_title.trim()) {
      errors.banner_title = 'Banner title is required';
    }
    if (!bannerForm.banner_text.trim()) {
      errors.banner_text = 'Banner text is required';
    }
    
    // Skip target_audience validation when editing (banner is already created for specific users)
    if (!editingBanner) {
      if (!bannerForm.target_audience) {
        errors.target_audience = 'Target audience selection is required';
      }
      if (bannerForm.target_audience === 'particular' && bannerForm.user_ids.length === 0) {
        errors.user_ids = 'Please select at least one user';
      }
    }
    
    if (!bannerForm.start_date || !bannerForm.end_date) {
      errors.dates = 'Start date and end date are required';
    }
    
    // Normalize dates for comparison: start_date to start of day, end_date to end of day
    const normalizedStartDate = new Date(bannerForm.start_date);
    normalizedStartDate.setHours(0, 0, 0, 0);
    
    const normalizedEndDate = new Date(bannerForm.end_date);
    normalizedEndDate.setHours(23, 59, 59, 999); // Set to end of day
    
    if (normalizedEndDate <= normalizedStartDate) {
      errors.dates = 'End date must be after start date';
    }
    
    // If there are validation errors, set them and return
    if (Object.keys(errors).length > 0) {
      setBannerErrors(errors);
      return;
    }
    
    try {
      setBannerLoading(true);
      
      if (editingBanner) {
        // Update existing banner
        // Normalize dates: set start_date to start of day, end_date to end of day to ensure proper comparison
        const normalizedStartDate = new Date(bannerForm.start_date);
        normalizedStartDate.setHours(0, 0, 0, 0);
        
        const normalizedEndDate = new Date(bannerForm.end_date);
        normalizedEndDate.setHours(23, 59, 59, 999); // Set to end of day to ensure it's after start_date
        
        await FirstStepBannerService.updateBanner(editingBanner._id, {
          banner_title: bannerForm.banner_title,
          banner_text: bannerForm.banner_text,
          banner_template_type: bannerForm.banner_template_type,
          start_date: normalizedStartDate.toISOString(),
          end_date: normalizedEndDate.toISOString(),
          is_clearable: bannerForm.is_clearable
        });
        
        // Refresh banners
        const result = await FirstStepBannerService.getAllBanners(100, 0);
        if (result.banners) {
          setBanners(result.banners);
        }
        setEditingBanner(null);
        
        // Show success message and close modal
        setBannerSuccess(true);
        setTimeout(() => {
          setBannerSuccess(false);
          handleCloseBannerModal();
        }, 2000);
      } else {
        // Create new banner(s)
        // Map frontend target_audience values to backend values
        let backendTargetAudience = bannerForm.target_audience;
        if (bannerForm.target_audience === 'all') {
          backendTargetAudience = 'all';
        } else if (bannerForm.target_audience === 'particular') {
          backendTargetAudience = 'particular';
        }
        
        const bannerData = {
          target_audience: backendTargetAudience,
          user_ids: bannerForm.target_audience === 'particular' ? bannerForm.user_ids : undefined,
          banner_template_type: bannerForm.banner_template_type,
          banner_title: bannerForm.banner_title,
          banner_text: bannerForm.banner_text,
          start_date: bannerForm.start_date.toISOString(),
          end_date: bannerForm.end_date.toISOString(),
          is_clearable: bannerForm.is_clearable,
          created_by: backendUser?.user_id || backendUser?.sub || ''
        };
        
        await FirstStepBannerService.createBanner(bannerData as any);
        
        // Refresh banners
        const result = await FirstStepBannerService.getAllBanners(100, 0);
        if (result.banners) {
          setBanners(result.banners);
        }
        
        // Show success message and close modal
        setBannerSuccess(true);
        setTimeout(() => {
          setBannerSuccess(false);
          handleCloseBannerModal();
        }, 2000);
      }
    } catch (error: any) {
      console.error('Error submitting banner:', error);
      setBannerErrors({ submit: error.message || 'Failed to save banner' });
    } finally {
      setBannerLoading(false);
    }
  };

  // Helper function to filter out all admin roles from user list
  const filterOutAdminRoles = (users: any[]): any[] => {
    // Include all admin role variations: Super Admin, Application Incharge, Job Collector
    const adminRoles = [
      'superadmin', 'super_admin', 'super admin', 'Super_Admin', 'Super Admin',
      'application_incharge', 'application incharge', 'Application_Incharge', 'Application Incharge',
      'job_collector', 'job collector', 'Job_Collector', 'Job Collector'
    ];
    return users.filter((user: any) => {
      const userRole = (user.role || '').toLowerCase().trim();
      const isAdminRole = adminRoles.some(adminRole => 
        userRole === adminRole.toLowerCase() || 
        user.role === adminRole
      );
      // Only include regular users (role === 'user' or empty)
      const isRegularUser = userRole === 'user' || userRole === '';
      return !isAdminRole && isRegularUser;
    });
  };

  // Helper function to get target user IDs based on targetUsers selection
  const getTargetUserIds = async (targetUsers: string, selectedUsers?: string[]): Promise<string[]> => {
    try {
      if (targetUsers === 'all') {
        // Get all users excluding all admin roles (Super Admin, Application Incharge, Job Collector)
        const response = await getAllUsers(1000, 0);
        const allUsers = transformUsersData(response.users || []);
        const regularUsers = filterOutAdminRoles(allUsers);
        return regularUsers.map((user: any) => user.user_id || user.id).filter((id: string) => id);
      } else if (targetUsers === 'premium') {
        // Get premium users - only include users with Elite, Premium, or Essentials subscriptions
        // Exclude all admin roles
        const response = await getAllUsers(1000, 0);
        const allUsers = transformUsersData(response.users || []);
        const regularUsers = filterOutAdminRoles(allUsers);
        const premiumUserIds: string[] = [];
        
        await Promise.all(
          regularUsers.map(async (user: any) => {
            const userId = user.user_id || user.id;
            if (!userId) return;
            
            try {
              const subData = await FirstJobSubscriptionDetailService.getSubscriptionByUserId(userId);
              const subscriptionType = subData?.subscription_details?.subscription_type || 
                                     subData?.subscription_type || 
                                     subData?.type || 
                                     'Normal Plan';
              
              // Only include Elite, Premium, and Essentials subscription types
              const isPremium = ['Elite', 'Premium', 'Essentials'].includes(subscriptionType);
              if (isPremium) {
                premiumUserIds.push(userId);
              }
            } catch (error) {
              console.warn(`Failed to check subscription for user ${user.email}:`, error);
            }
          })
        );
        
        return premiumUserIds;
      } else if (targetUsers === 'active') {
        const response = await getAllUsers(1000, 0);
        const allUsers = transformUsersData(response.users || []);
        const regularUsers = filterOutAdminRoles(allUsers);
        const activeUserIds: string[] = [];
        
        await Promise.all(
          regularUsers.map(async (user: any) => {
            const userId = user.user_id || user.id;
            if (!userId) return;
            
            try {
              const subData = await FirstJobSubscriptionDetailService.getSubscriptionByUserId(userId);
              const subscriptionDetails = subData?.subscription_details;
              
              // Check both conditions from subscription_details:
              // 1. subscription_status must be "active"
              const subscriptionStatus = subscriptionDetails?.subscription_status || 
                                       (subscriptionDetails?.is_active ? 'active' : 'inactive') ||
                                       'inactive';
              
              // 2. user_role must be "user"
              const userRole = subscriptionDetails?.user_role || '';
              const isRegularUser = userRole.toLowerCase().trim() === 'user';
              
              // Both conditions must be met
              if (subscriptionStatus === 'active' && isRegularUser) {
                activeUserIds.push(userId);
              }
            } catch (error) {
              console.warn(`Failed to check subscription for user ${user.email}:`, error);
            }
          })
        );
        
        return activeUserIds;
      } else if (targetUsers === 'pending_payment') {
        // Get pending payment users - filter from Redux users, excluding all admin roles
        const regularUsers = filterOutAdminRoles(users);
        return regularUsers
          .filter((u: any) => u.paymentStatus === 'pending')
          .map((u: any) => u.user_id || u.id)
          .filter((id: string) => id);
      } else if (targetUsers === 'particular') {
        // Return selected users (already filtered in dropdown)
        return selectedUsers || [];
      }
      
      return [];
    } catch (error) {
      console.error('Error getting target user IDs:', error);
      throw error;
    }
  };

  const handleNotificationSubmit = async () => {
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
    if (notificationForm.targetUsers === 'particular' && notificationForm.selectedUsers.length === 0) {
      errors.selectedUsers = 'Please select at least one user';
    }
    
    // If there are validation errors, set them and return
    if (Object.keys(errors).length > 0) {
      setNotificationErrors(errors);
      return;
    }
    
    try {
      setNotificationLoading(true);
      
      // Get super admin user ID (declare once at the top)
      const superAdminUserId = backendUser?.user_id || backendUser?.sub || '';
      if (!superAdminUserId) {
        setNotificationErrors({ submit: 'Super Admin user ID not found' });
        setNotificationLoading(false);
        return;
      }

      if (editingNotification) {
        // Update existing notification via backend API
        console.log('Updating notification:', editingNotification);
        
        // Update all notifications in the group
        const updatePromises = (editingNotification.notificationIds || [editingNotification._id]).map((id: string) =>
          updateNotification(id, {
            message: notificationForm.message,
            actionType: notificationForm.type,
            metadata: {
              ...editingNotification.metadata,
              title: notificationForm.title,
              notificationType: notificationForm.type
            }
          }).catch((error) => {
            console.error(`Failed to update notification ${id}:`, error);
            return null;
          })
        );

        await Promise.all(updatePromises);

        // Refresh notifications
        if (superAdminUserId) {
          const result = await getNotificationsByCreator(superAdminUserId, 200, 0);
          if (result.notifications) {
            const groupedNotifications = groupNotificationsByTitle(result.notifications);
            setNotifications(groupedNotifications);
          }
        }

        setEditingNotification(null);
      } else {
        // Create new notification - create audit entries for each target user
        console.log('Creating notification and sending to target users:', notificationForm);
        
        // Get target user IDs
        const targetUserIds = await getTargetUserIds(notificationForm.targetUsers, notificationForm.selectedUsers);
        
        if (targetUserIds.length === 0) {
          setNotificationErrors({ submit: 'No target users found for the selected criteria' });
          return;
        }
        
        console.log(`📤 Creating ${targetUserIds.length} notification(s) for target users...`);
        
        // Create audit entry for each target user
        const createPromises = targetUserIds.map((userId: string) =>
          createNotificationAuditEntry(
            userId,
            notificationForm.type,
            notificationForm.message,
            superAdminUserId,
            notificationForm.title
          ).catch((error) => {
            console.error(`Failed to create notification for user ${userId}:`, error);
            // Continue with other users even if one fails
            return null;
          })
        );
        
        const results = await Promise.all(createPromises);
        const successCount = results.filter(r => r !== null).length;
        const failureCount = results.filter(r => r === null).length;
        
        console.log(`✅ Notification creation complete: ${successCount} successful, ${failureCount} failed`);
        
        if (failureCount > 0 && successCount === 0) {
          setNotificationErrors({ submit: 'Failed to create notifications for all users' });
          return;
        }
        
        // Refresh notifications from backend to show the new ones
        if (superAdminUserId) {
          const result = await getNotificationsByCreator(superAdminUserId, 200, 0);
          if (result.notifications) {
            const groupedNotifications = groupNotificationsByTitle(result.notifications);
            setNotifications(groupedNotifications);
          }
        }
      }
      
      // Show success message
      setNotificationSuccess(true);
      setTimeout(() => {
        setNotificationSuccess(false);
        handleCloseNotificationModal();
      }, 2000);
    } catch (error: any) {
      console.error('Error submitting notification:', error);
      setNotificationErrors({ submit: error.message || 'Failed to create notifications' });
    } finally {
      setNotificationLoading(false);
    }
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
    // Reset filters when closing modal
    setFilterCreatedDate('');
    setFilterType('');
    setFilterStatus('');
    // Reset to current year
    const currentYear = new Date().getFullYear().toString();
    const availableYearsFromBanners = Array.from(new Set(
      banners
        .filter(b => b.created_at)
        .map(b => new Date(b.created_at).getFullYear().toString())
    )).sort((a, b) => parseInt(b) - parseInt(a));
    
    if (availableYearsFromBanners.length > 0) {
      const yearToSet = availableYearsFromBanners.includes(currentYear) 
        ? currentYear 
        : availableYearsFromBanners[0];
      setSelectedYear(yearToSet);
    } else {
      setSelectedYear(currentYear);
    }
    setSelectedMonth('');
  };

  const handleToggleBanner = async (bannerId: string) => {
    try {
      const banner = banners.find(b => b._id === bannerId);
      if (banner) {
        await FirstStepBannerService.updateBanner(bannerId, {
          is_active: !banner.is_active 
        });
        // Refresh banners
        const result = await FirstStepBannerService.getAllBanners(100, 0);
        if (result.banners) {
          setBanners(result.banners);
        }
      }
    } catch (error) {
      console.error('Error toggling banner:', error);
    }
  };

  const handleDeleteBanner = async (bannerId: string) => {
    try {
      await FirstStepBannerService.deleteBanner(bannerId);
      // Refresh banners
      const result = await FirstStepBannerService.getAllBanners(100, 0);
      if (result.banners) {
        setBanners(result.banners);
      }
    } catch (error) {
      console.error('Error deleting banner:', error);
    }
  };

  const handleEditNotification = (notification: any) => {
    setEditingNotification(notification);
    setNotificationForm({
      type: notification.actionType || notification.type || '',
      title: notification.title || notification.metadata?.title || '',
      message: notification.message || '',
      targetUsers: notification.targetUsers || 'all',
      selectedUsers: notification.userIds || notification.selectedUsers || [],
      expiryDate: notification.expiryDate ? new Date(notification.expiryDate) : new Date()
    });
    setNotificationErrors({});
    setNotificationSuccess(false);
    setIsNotificationModalOpen(true);
  };

  const handleDeleteNotification = (notification: any) => {
    // Show confirmation dialog
    setNotificationToDelete(notification._id);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteNotification = async () => {
    if (!notificationToDelete) return;

    try {
      const notification = notifications.find(n => n._id === notificationToDelete);
      if (!notification) {
        console.error('Notification not found');
        return;
      }

      // Delete all notification IDs in the group
      const deletePromises = (notification.notificationIds || [notification._id]).map((id: string) =>
        deleteNotification(id).catch((error) => {
          console.error(`Failed to delete notification ${id}:`, error);
          return null;
        })
      );

      await Promise.all(deletePromises);

      // Refresh notifications
      const superAdminUserId = backendUser?.user_id || backendUser?.sub;
      if (superAdminUserId) {
        const result = await getNotificationsByCreator(superAdminUserId, 200, 0);
        if (result.notifications) {
          const groupedNotifications = groupNotificationsByTitle(result.notifications);
          setNotifications(groupedNotifications);
        }
      }

      setDeleteConfirmOpen(false);
      setNotificationToDelete(null);
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const handleEditBanner = (banner: Banner) => {
    setEditingBanner(banner);
    setBannerForm({
      banner_title: banner.banner_title,
      banner_text: banner.banner_text,
      target_audience: 'particular', // When editing, assume it's for specific users (can't change this)
      user_ids: [banner.user_id],
      banner_template_type: banner.banner_template_type,
      start_date: new Date(banner.start_date),
      end_date: new Date(banner.end_date),
      is_clearable: banner.is_clearable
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

  // Helper functions for date picker
  // Format date to consistent string format for comparison (YYYY-MM-DD)
  const formatDateForComparison = (date: Date | string): string => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Format date for display
  const formatDateForDisplay = (date: Date | string): string => {
    return new Date(date).toLocaleDateString();
  };

  const groupDatesByYearMonth = (dates: string[]) => {
    const grouped: { [key: string]: string[] } = {};
    
    dates.forEach(dateStr => {
      const date = new Date(dateStr);
      const year = date.getFullYear();
      const month = date.toLocaleString('en-US', { month: 'long' });
      const key = `${year}-${month}`;
      
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(dateStr);
    });
    
    return grouped;
  };

  // Get available dates from banners - use consistent format (YYYY-MM-DD) for comparison
  const availableDates = banners
    .filter(b => b.created_at)
    .map(b => formatDateForComparison(b.created_at));

  // Get unique dates
  const uniqueDateStrings = Array.from(new Set(availableDates));

  // Convert to Date objects for grouping and display
  const uniqueDates = uniqueDateStrings.map(d => {
    const [year, month, day] = d.split('-');
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day)).toISOString();
  });

  const yearMonthGroups = groupDatesByYearMonth(uniqueDates);
  
  // Get available years (sorted newest first)
  const availableYears: string[] = Array.from(new Set(uniqueDates.map((d: string) => new Date(d).getFullYear().toString())))
    .sort((a, b) => parseInt(b) - parseInt(a));
  
  // Get available months based on selected year (sorted chronologically)
  const availableMonths: string[] = (() => {
    const dates = selectedYear === 'all' 
      ? uniqueDates 
      : uniqueDates.filter((d: string) => new Date(d).getFullYear().toString() === selectedYear);
    
    interface MonthWithIndex {
      name: string;
      index: number;
    }
    
    const monthsWithIndex: MonthWithIndex[] = dates.map((d: string) => {
      const date = new Date(d);
      return {
        name: date.toLocaleString('en-US', { month: 'long' }),
        index: date.getMonth()
      };
    });
    
    // Remove duplicates and sort by month index
    const monthMap = new Map(monthsWithIndex.map((m) => [m.name, m]));
    const uniqueMonths = Array.from(monthMap.values()) as MonthWithIndex[];
    uniqueMonths.sort((a, b) => a.index - b.index);
    
    return uniqueMonths.map((m) => m.name);
  })();
  
  // Filter yearMonthGroups based on selected year and month
  const filteredYearMonthGroups = Object.entries(yearMonthGroups).reduce((acc: any, [key, dates]) => {
    const [year, month] = key.split('-');
    
    if (selectedYear !== 'all' && year !== selectedYear) {
      return acc;
    }
    
    // Only show dates if a specific month is selected
    if (selectedMonth && month !== selectedMonth) {
      return acc;
    }
    
    // Don't show anything if no month is selected
    if (!selectedMonth) {
      return acc;
    }
    
    acc[key] = dates;
    return acc;
  }, {});

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: 700, 
            color: theme.palette.text.primary, 
            mb: 1,
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' }
          }}
        >
          Communication & Notifications
        </Typography>
        <Typography 
          variant="body1" 
          sx={{ 
            color: theme.palette.text.secondary, 
            mb: { xs: 2, sm: 3 },
            fontSize: { xs: '0.875rem', sm: '1rem' }
          }}
        >
          Manage greetings banners, payment reminders, and user notifications across the platform. 
          Overdue users are defined as those with payment below threshold after 30 days.
        </Typography>
        
        {/* Communication Actions */}
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 1.5, sm: 2 }, 
          flexWrap: 'wrap' 
        }}>
          <Button
            variant="contained"
            startIcon={<Send size={16} />}
            onClick={handleCreateEmail}
            sx={{
              background: '#10b981',
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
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
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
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
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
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
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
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
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
        gap: { xs: 2, sm: 2, md: 3 },
        mb: { xs: 3, sm: 4 }
      }}>
        <StyledCard sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: { xs: 1.5, sm: 2 } }}>
            <MessageSquare size={24} color={theme.palette.primary.main} />
          </Box>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 700, 
              color: theme.palette.primary.main, 
              mb: 1,
              fontSize: { xs: '1.5rem', sm: '2rem' }
            }}
          >
            {notifications.length}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            Active Notifications
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: { xs: 1.5, sm: 2 } }}>
            <Users size={24} color="#10b981" />
          </Box>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 700, 
              color: '#10b981', 
              mb: 1,
              fontSize: { xs: '1.5rem', sm: '2rem' }
            }}
          >
            {users.length}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            Total Users
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: { xs: 1.5, sm: 2 } }}>
            <AlertTriangle size={24} color="#ef4444" />
          </Box>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 700, 
              color: '#ef4444', 
              mb: 1,
              fontSize: { xs: '1.5rem', sm: '2rem' }
            }}
          >
            {loadingOverdueUsers ? (
              <CircularProgress size={24} sx={{ color: '#ef4444' }} />
            ) : (
              overdueUsers.length
            )}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            Overdue Payments
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: { xs: 1.5, sm: 2 } }}>
            <Clock size={24} color="#f59e0b" />
          </Box>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 700, 
              color: '#f59e0b', 
              mb: 1,
              fontSize: { xs: '1.5rem', sm: '2rem' }
            }}
          >
            {loadingOverdueUsers ? (
              <CircularProgress size={24} sx={{ color: '#f59e0b' }} />
            ) : (
              overdueUsers.filter((u: OverduePaymentUser) => u.overdueDays > 40).length
            )}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            Critical Overdue
          </Typography>
        </StyledCard>
      </Box>

   
      {/* Payment Reminder Logic */}
      <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, sm: 4 } }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: { xs: 2, sm: 3 },
            fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' }
          }}
        >
          Payment Reminder Logic
        </Typography>

        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          gap: { xs: 2, sm: 2, md: 3 },
          mb: { xs: 2, sm: 3 }
        }}>
          <Box sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 2,
            background: 'linear-gradient(135deg, #fef3c7 0%, #fef7cd 100%)',
            border: `1px solid #fbbf24`
          }}>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 600, 
                color: '#92400e', 
                mb: { xs: 1.5, sm: 2 },
                fontSize: { xs: '1rem', sm: '1.25rem' }
              }}
            >
              30 Days Overdue
            </Typography>
            <Typography 
              variant="body2" 
              color="text.secondary" 
              sx={{ 
                mb: { xs: 1.5, sm: 2 },
                fontSize: { xs: '0.8rem', sm: '0.875rem' }
              }}
            >
              Show reminder banner for users with payment below threshold (user can close it)
            </Typography>
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Enable 30-day reminder"
              sx={{ 
                '& .MuiFormControlLabel-label': {
                  fontSize: { xs: '0.8rem', sm: '0.875rem' }
                }
              }}
            />
          </Box>

          <Box sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 2,
            background: 'linear-gradient(135deg, #fee2e2 0%, #fef2f2 100%)',
            border: `1px solid #f87171`
          }}>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 600, 
                color: '#991b1b', 
                mb: { xs: 1.5, sm: 2 },
                fontSize: { xs: '1rem', sm: '1.25rem' }
              }}
            >
              40 Days Overdue
            </Typography>
            <Typography 
              variant="body2" 
              color="text.secondary" 
              sx={{ 
                mb: { xs: 1.5, sm: 2 },
                fontSize: { xs: '0.8rem', sm: '0.875rem' }
              }}
            >
              Reminder becomes mandatory for users with payment below threshold (cannot close)
            </Typography>
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Enable 40-day mandatory reminder"
              sx={{ 
                '& .MuiFormControlLabel-label': {
                  fontSize: { xs: '0.8rem', sm: '0.875rem' }
                }
              }}
            />
          </Box>
        </Box>

        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between', 
          alignItems: { xs: 'flex-start', sm: 'center' }, 
          mb: { xs: 2, sm: 3 },
          gap: { xs: 2, sm: 0 }
        }}>
          <Box>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 600,
                fontSize: { xs: '1rem', sm: '1.25rem' },
                mb: { xs: 0.5, sm: 0 }
              }}
            >
              Overdue Users
            </Typography>
            <Typography 
              variant="body2" 
              color="text.secondary"
              sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
            >
              Users with payment below threshold after 30 days
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<Send size={16} />}
            sx={{
              borderColor: '#ef4444',
              color: '#ef4444',
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              '&:hover': { 
                borderColor: '#dc2626',
                backgroundColor: '#ef444410'
              }
            }}
          >
            Send Reminder
          </Button>
        </Box>

        <TableContainer 
          component={Paper} 
          sx={{ 
            borderRadius: 2, 
            overflow: 'auto',
            maxHeight: { xs: '400px', sm: '500px', md: '600px' },
            '& .MuiTable-root': {
              minWidth: { xs: '800px', sm: 650 }
            }
          }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ background: theme.palette.grey[50] }}>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' }, width: '40px' }}></TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>User</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Payment Status</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Amount</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Days Overdue</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Reminder Status</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loadingOverdueUsers ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: { xs: 3, sm: 4 } }}>
                    <CircularProgress size={32} />
                    <Typography 
                      variant="body2" 
                      color="text.secondary" 
                      sx={{ 
                        mt: 2,
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      }}
                    >
                      Loading overdue payments...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : overdueUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: { xs: 3, sm: 4 } }}>
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                    >
                      No overdue payments found. All Premium Grad Offer users are up to date.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                overdueUsers.map((user: OverduePaymentUser) => {
                  const userId = user.user_id;
                  const isExpanded = expandedPaymentsRows.has(userId);
                  const userPayments = userPaymentsData[userId] || [];
                  const isLoading = loadingPayments[userId] || false;

                  const handleTogglePayments = async () => {
                    const newExpanded = new Set(expandedPaymentsRows);
                    if (isExpanded) {
                      newExpanded.delete(userId);
                    } else {
                      newExpanded.add(userId);
                      // Fetch payments if not already loaded
                      if (!userPaymentsData[userId]) {
                        setLoadingPayments(prev => ({ ...prev, [userId]: true }));
                        try {
                          const userData = await getUserById(userId);
                          if (userData?.payments) {
                            setUserPaymentsData(prev => ({ ...prev, [userId]: userData.payments }));
                          }
                        } catch (error) {
                          console.error('Error fetching payments:', error);
                        } finally {
                          setLoadingPayments(prev => ({ ...prev, [userId]: false }));
                        }
                      }
                    }
                    setExpandedPaymentsRows(newExpanded);
                  };

                  return (
                    <React.Fragment key={user.user_id}>
                      <TableRow hover>
                        <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                          <IconButton
                            size="small"
                            onClick={handleTogglePayments}
                            sx={{ 
                              color: theme.palette.primary.main,
                              transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                              transition: 'transform 0.2s'
                            }}
                          >
                            <ChevronRight size={16} />
                          </IconButton>
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
                            <Avatar sx={{ width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 }, bgcolor: theme.palette.primary.main }}>
                              {user.userName?.charAt(0)?.toUpperCase() || 'U'}
                            </Avatar>
                            <Box>
                              <Typography 
                                variant="body2" 
                                sx={{ 
                                  fontWeight: 600,
                                  fontSize: { xs: '0.875rem', sm: '0.875rem' }
                                }}
                              >
                                {user.userName}
                              </Typography>
                              <Typography 
                                variant="caption" 
                                color="text.secondary"
                                sx={{ fontSize: { xs: '0.75rem', sm: '0.75rem' } }}
                              >
                                {user.email}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                          <Chip
                            label="overdue"
                            size="small"
                            color="error"
                            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                          <Typography 
                            variant="body2"
                            sx={{ fontSize: { xs: '0.875rem', sm: '0.875rem' } }}
                          >
                            ${user.totalPaid.toFixed(2)} / $410
                          </Typography>
                          <Typography 
                            variant="caption" 
                            color="error"
                            sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' }, display: 'block' }}
                          >
                            Owed: ${user.amountOwed.toFixed(2)}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                          <Typography 
                            variant="body2" 
                            color={user.overdueDays > 30 ? 'error' : 'warning'}
                            sx={{ fontSize: { xs: '0.875rem', sm: '0.875rem' }, fontWeight: 600 }}
                          >
                            {user.overdueDays} days
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                          <Chip
                            label={user.overdueDays > 40 ? 'Mandatory' : user.overdueDays > 30 ? 'Dismissible' : 'None'}
                            size="small"
                            color={user.overdueDays > 40 ? 'error' : user.overdueDays > 30 ? 'warning' : 'default'}
                            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                          <Box sx={{ display: 'flex', gap: { xs: 0.5, sm: 1 } }}>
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
                    <TableRow>
                      <TableCell colSpan={7} sx={{ py: 0, border: 0 }}>
                        <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                          <Box sx={{ p: 2, backgroundColor: theme.palette.grey[50], borderRadius: 1 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>
                              Payment History ({userPayments.length} {userPayments.length === 1 ? 'payment' : 'payments'})
                            </Typography>
                            {isLoading ? (
                              <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                <CircularProgress size={24} />
                              </Box>
                            ) : userPayments.length === 0 ? (
                              <Alert severity="info" sx={{ borderRadius: 1 }}>
                                No payments recorded yet.
                              </Alert>
                            ) : (
                              <Table size="small">
                                <TableHead>
                                  <TableRow>
                                    <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>Date</TableCell>
                                    <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>Type</TableCell>
                                    <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>Amount</TableCell>
                                    <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>Attachment</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {userPayments.map((payment: any, index: number) => (
                                    <TableRow key={payment.id || index}>
                                      <TableCell sx={{ fontSize: '0.75rem' }}>
                                        {payment.date ? new Date(payment.date).toLocaleDateString() : 'N/A'}
                                      </TableCell>
                                      <TableCell sx={{ fontSize: '0.75rem' }}>
                                        <Chip
                                          label={payment.type || 'N/A'}
                                          size="small"
                                          color="primary"
                                          variant="outlined"
                                          sx={{ fontSize: '0.7rem', height: '20px' }}
                                        />
                                      </TableCell>
                                      <TableCell sx={{ fontSize: '0.75rem', fontWeight: 600 }}>
                                        ${(payment.amount || 0).toFixed(2)}
                                      </TableCell>
                                      <TableCell sx={{ fontSize: '0.75rem' }}>
                                        {payment.attachment ? (
                                          <Chip
                                            label={payment.attachment}
                                            size="small"
                                            icon={<DollarSign size={10} />}
                                            variant="outlined"
                                            sx={{ fontSize: '0.7rem', height: '20px' }}
                                          />
                                        ) : (
                                          <Typography variant="caption" color="text.secondary">
                                            No attachment
                                          </Typography>
                                        )}
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            )}
                            <Box sx={{ mt: 2, p: 1.5, backgroundColor: theme.palette.primary.light + '10', borderRadius: 1 }}>
                              <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
                                Total Paid: ${userPayments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0).toFixed(2)}
                              </Typography>
                            </Box>
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                    </React.Fragment>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </StyledCard>

      {/* Notifications Management */}
      <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: { xs: 2, sm: 3 },
            fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' }
          }}
        >
          Notifications
        </Typography>

        <TableContainer 
          component={Paper} 
          sx={{ 
            borderRadius: 2, 
            overflow: 'auto',
            maxHeight: { xs: '400px', sm: '500px', md: '600px' },
            '& .MuiTable-root': {
              minWidth: { xs: '900px', sm: 650 }
            }
          }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ background: theme.palette.grey[50] }}>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Title</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Message</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Target Users</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Expiry</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loadingNotifications ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: { xs: 3, sm: 4 } }}>
                    <CircularProgress size={32} />
                    <Typography 
                      variant="body2" 
                      color="text.secondary" 
                      sx={{ 
                        mt: 2,
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      }}
                    >
                      Loading notifications...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : notifications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: { xs: 3, sm: 4 } }}>
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                    >
                      No notifications found. Create your first notification using the "Create Notification" button above.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                notifications.map((notification) => {
                  const notificationType = notification.actionType || notification.type || 'notification';
                  const notificationTitle = notification.title || notification.metadata?.title || 'Untitled';
                  const notificationCount = notification.count || 1;
                  
                  return (
                    <TableRow key={notification._id} hover>
                      <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 } }}>
                          <Box sx={{ color: getNotificationTypeColor(notificationType) }}>
                            {getNotificationTypeIcon(notificationType)}
                          </Box>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              textTransform: 'capitalize',
                              fontSize: { xs: '0.875rem', sm: '0.875rem' }
                            }}
                          >
                            {notificationType.replace('_', ' ')}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontWeight: 600,
                            fontSize: { xs: '0.875rem', sm: '0.875rem' }
                          }}
                        >
                          {notificationTitle}
                          {notificationCount > 1 && (
                            <Chip 
                              label={`${notificationCount} users`} 
                              size="small" 
                              sx={{ 
                                ml: { xs: 0.5, sm: 1 },
                                fontSize: { xs: '0.7rem', sm: '0.75rem' }
                              }} 
                              color="info"
                            />
                          )}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            maxWidth: { xs: 150, sm: 200 }, 
                            overflow: 'hidden', 
                            textOverflow: 'ellipsis',
                            fontSize: { xs: '0.875rem', sm: '0.875rem' }
                          }}
                        >
                          {notification.message}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        <Chip
                          label={notification.targetUsers || 'particular'}
                          size="small"
                          color={notification.targetUsers === 'all' ? 'primary' : 'default'}
                          sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        <Chip
                          label={notification.status || 'active'}
                          size="small"
                          color={notification.status === 'active' ? 'success' : 'default'}
                          sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        <Typography 
                          variant="body2"
                          sx={{ fontSize: { xs: '0.875rem', sm: '0.875rem' } }}
                        >
                          {notification.createdDate ? new Date(notification.createdDate).toLocaleDateString() : 'N/A'}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        <Box sx={{ display: 'flex', gap: { xs: 0.5, sm: 1 } }}>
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
                              onClick={() => handleDeleteNotification(notification)}
                              sx={{ color: '#ef4444' }}
                            >
                              <Trash2 size={16} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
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
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            m: { xs: 2, sm: 4 },
            maxHeight: { xs: '90vh', sm: 'auto' }
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: { xs: 2, sm: 2 },
          fontSize: { xs: '1.1rem', sm: '1.25rem' },
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 }
        }}>
          {editingBanner ? 'Edit Banner' : 'Create Greetings Banner'}
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            {bannerSuccess && (
              <Alert severity="success" sx={{ mb: 2 }}>
                <AlertTitle>Success!</AlertTitle>
                {editingBanner ? 'Banner updated successfully!' : 'Banner created successfully.'}
              </Alert>
            )}
            
            <TextField
              fullWidth
              label="Banner Title"
              value={bannerForm.banner_title}
              onChange={(e) => setBannerForm(prev => ({ ...prev, banner_title: e.target.value }))}
              error={!!bannerErrors.banner_title}
              helperText={bannerErrors.banner_title}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <TextField
              fullWidth
              label="Banner Text"
              multiline
              rows={4}
              value={bannerForm.banner_text}
              onChange={(e) => setBannerForm(prev => ({ ...prev, banner_text: e.target.value }))}
              placeholder="Enter your banner message"
              error={!!bannerErrors.banner_text}
              helperText={bannerErrors.banner_text}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <FormControl fullWidth error={!!bannerErrors.banner_template_type}>
              <InputLabel>Banner Type</InputLabel>
              <Select
                value={bannerForm.banner_template_type}
                label="Banner Type"
                onChange={(e) => setBannerForm(prev => ({ ...prev, banner_template_type: e.target.value as any }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="info">Info (Blue)</MenuItem>
                <MenuItem value="warning">Warning (Orange)</MenuItem>
                <MenuItem value="danger">Danger (Red)</MenuItem>
                <MenuItem value="success">Success (Green)</MenuItem>
              </Select>
              {bannerErrors.banner_template_type && (
                <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                  {bannerErrors.banner_template_type}
                </Typography>
              )}
            </FormControl>

            <FormControl fullWidth error={!!bannerErrors.target_audience} disabled={!!editingBanner}>
              <InputLabel>Target Audience</InputLabel>
              <Select
                value={bannerForm.target_audience}
                label="Target Audience"
                onChange={(e) => setBannerForm(prev => ({ ...prev, target_audience: e.target.value as any, user_ids: [] }))}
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
              {bannerErrors.target_audience && (
                <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                  {bannerErrors.target_audience}
                </Typography>
              )}
              {editingBanner && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, ml: 2 }}>
                  Target audience cannot be changed when editing a banner
                </Typography>
              )}
            </FormControl>

            {bannerForm.target_audience === 'particular' && (
              <>
                <Autocomplete
                  fullWidth
                  open={bannerSearchDropdownOpen}
                  onOpen={() => setBannerSearchDropdownOpen(true)}
                  onClose={() => setBannerSearchDropdownOpen(false)}
                  options={availableUsers}
                  getOptionLabel={(option: any) => {
                    const name = option.name || '';
                    const email = option.email || '';
                    return name && email ? `${name} (${email})` : name || email || 'Unknown User';
                  }}
                  isOptionEqualToValue={(option: any, value: any) => {
                    const optionId = option.user_id || option.id;
                    const valueId = value.user_id || value.id;
                    return optionId === valueId;
                  }}
                  filterOptions={(options, { inputValue }) => {
                    const searchTerm = inputValue.toLowerCase().trim();
                    if (!searchTerm) return [];
                    return options.filter((option: any) => {
                      const name = (option.name || '').toLowerCase();
                      const email = (option.email || '').toLowerCase();
                      return name.includes(searchTerm) || email.includes(searchTerm);
                    });
                  }}
                  onChange={(event, newValue: any) => {
                    if (newValue) {
                      const userId = newValue.user_id || newValue.id;
                      if (!bannerForm.user_ids.includes(userId)) {
                        setBannerForm(prev => ({ ...prev, user_ids: [...prev.user_ids, userId] }));
                      }
                      setBannerUserSearchTerm('');
                      setBannerSearchDropdownOpen(false);
                    }
                  }}
                  inputValue={bannerUserSearchTerm}
                  onInputChange={(event, newInputValue) => {
                    setBannerUserSearchTerm(newInputValue);
                    if (newInputValue.trim()) {
                      setBannerSearchDropdownOpen(true);
                    }
                  }}
                  value={null}
                  loading={loadingUsers}
                  disabled={loadingUsers || !!editingBanner}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Search by name or email"
                      placeholder="Search by name or email..."
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                        }
                      }}
                    />
                  )}
                  noOptionsText={
                    loadingUsers 
                      ? "Loading users..." 
                      : bannerUserSearchTerm.trim()
                      ? "No users match your search"
                      : "Search"
                  }
                />
                <FormControl fullWidth error={!!bannerErrors.user_ids}>
                  <InputLabel>Select Users</InputLabel>
                  <Select
                    multiple
                    value={bannerForm.user_ids}
                    onChange={(e) => setBannerForm(prev => ({ ...prev, user_ids: typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value }))}
                    input={<OutlinedInput label="Select Users" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((userId) => {
                          const user = availableUsers.find((u: any) => u.user_id === userId || u.id === userId);
                          return <Chip key={userId} label={user?.name || user?.email || userId} size="small" />;
                        })}
                      </Box>
                    )}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      }
                    }}
                    disabled={loadingUsers || !!editingBanner}
                  >
                    {loadingUsers ? (
                      <MenuItem disabled>
                        <CircularProgress size={20} sx={{ mr: 1 }} />
                        Loading users...
                      </MenuItem>
                    ) : (
                      availableUsers.map((user: any) => {
                        const userId = user.user_id || user.id;
                        return (
                          <MenuItem key={userId} value={userId}>
                            <Checkbox checked={bannerForm.user_ids.indexOf(userId) > -1} />
                            <ListItemText primary={user.name || user.email} secondary={user.email} />
                          </MenuItem>
                        );
                      })
                    )}
                  </Select>
                  {bannerErrors.user_ids && (
                    <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                      {bannerErrors.user_ids}
                    </Typography>
                  )}
                </FormControl>
              </>
            )}

            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 2 } }}>
                <DatePicker
                  label="Start Date"
                  value={bannerForm.start_date}
                  onChange={(date) => setBannerForm(prev => ({ ...prev, start_date: date ? (date instanceof Date ? date : date.toDate()) : new Date() }))}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      sx: {
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        },
                        '& .MuiInputLabel-root': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        }
                      }
                    }
                  }}
                />
                <DatePicker
                  label="End Date"
                  value={bannerForm.end_date}
                  onChange={(date) => setBannerForm(prev => ({ ...prev, end_date: date ? (date instanceof Date ? date : date.toDate()) : new Date() }))}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      sx: {
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        },
                        '& .MuiInputLabel-root': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        }
                      }
                    }
                  }}
                />
              </Box>
            </LocalizationProvider>
            {bannerErrors.dates && (
              <Typography variant="caption" color="error" sx={{ mt: -2, ml: 2 }}>
                {bannerErrors.dates}
              </Typography>
            )}

            <FormControlLabel
              control={
                <Switch
                  checked={bannerForm.is_clearable}
                  onChange={(e) => setBannerForm(prev => ({ ...prev, is_clearable: e.target.checked }))}
                />
              }
              label="Allow users to dismiss this banner"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ 
          p: { xs: 2, sm: 3 }, 
          pt: { xs: 1, sm: 1 },
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button
            onClick={handleCloseBannerModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleBannerSubmit}
            variant="contained"
            disabled={bannerLoading}
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { background: theme.palette.primary.dark },
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            {bannerLoading ? 'Saving...' : (editingBanner ? 'Update Banner' : 'Create Banner')}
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
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            m: { xs: 2, sm: 4 },
            maxHeight: { xs: '90vh', sm: 'auto' }
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: { xs: 2, sm: 2 },
          fontSize: { xs: '1.1rem', sm: '1.25rem' },
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 }
        }}>
          {editingNotification ? 'Edit Notification' : 'Create Notification'}
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            {notificationSuccess && (
              <Alert severity="success" sx={{ mb: 2 }}>
                <AlertTitle>Success!</AlertTitle>
                {editingNotification ? 'Notification updated successfully!' : 'Notification created successfully and added to the list.'}
              </Alert>
            )}
            
            {notificationErrors.submit && (
              <Alert severity="error" sx={{ mb: 2 }}>
                <AlertTitle>Error</AlertTitle>
                {notificationErrors.submit}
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
                onChange={(e) => setNotificationForm(prev => ({ ...prev, targetUsers: e.target.value as any, selectedUsers: [] }))}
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
              {notificationErrors.targetUsers && (
                <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                  {notificationErrors.targetUsers}
                </Typography>
              )}
            </FormControl>

            {notificationForm.targetUsers === 'particular' && (
              <FormControl fullWidth error={!!notificationErrors.selectedUsers}>
                <InputLabel>Select Users</InputLabel>
                <Select
                  multiple
                  value={notificationForm.selectedUsers}
                  onChange={(e) => setNotificationForm(prev => ({ ...prev, selectedUsers: typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value }))}
                  input={<OutlinedInput label="Select Users" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((userId) => {
                        const user = availableUsers.find((u: any) => u.user_id === userId || u.id === userId);
                        return <Chip key={userId} label={user?.name || user?.email || userId} size="small" />;
                      })}
                    </Box>
                  )}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    }
                  }}
                  disabled={loadingUsers}
                >
                  {loadingUsers ? (
                    <MenuItem disabled>Loading users...</MenuItem>
                  ) : (
                    availableUsers.map((user: any) => {
                      const userId = user.user_id || user.id;
                      return (
                        <MenuItem key={userId} value={userId}>
                          <Checkbox checked={notificationForm.selectedUsers.indexOf(userId) > -1} />
                          <ListItemText primary={user.name || user.email} secondary={user.email} />
                        </MenuItem>
                      );
                    })
                  )}
                </Select>
                {notificationErrors.selectedUsers && (
                  <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                    {notificationErrors.selectedUsers}
                  </Typography>
                )}
              </FormControl>
            )}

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
        <DialogActions sx={{ 
          p: { xs: 2, sm: 3 }, 
          pt: { xs: 1, sm: 1 },
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button
            onClick={handleCloseNotificationModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleNotificationSubmit}
            variant="contained"
            disabled={notificationLoading}
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { background: theme.palette.primary.dark },
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontWeight: 600,
              borderRadius: 2
            }}
            startIcon={notificationLoading ? <CircularProgress size={16} color="inherit" /> : null}
          >
            {notificationLoading 
              ? (editingNotification ? 'Updating...' : 'Creating...') 
              : (editingNotification ? 'Update Notification' : 'Create Notification')
            }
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
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            m: { xs: 2, sm: 4 },
            maxHeight: { xs: '90vh', sm: 'auto' }
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: { xs: 2, sm: 2 },
          fontSize: { xs: '1.1rem', sm: '1.25rem' },
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 }
        }}>
          Send Email Communication
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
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

            <Box sx={{ 
              display: 'flex', 
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 2, sm: 2 }
            }}>
              <FormControl sx={{ minWidth: { xs: '100%', sm: 120 } }}>
                <InputLabel>Priority</InputLabel>
                <Select
                  value={emailForm.priority}
                  label="Priority"
                  onChange={(e) => setEmailForm(prev => ({ ...prev, priority: e.target.value }))}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    },
                    '& .MuiInputLabel-root': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                >
                  <MenuItem value="low" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Low</MenuItem>
                  <MenuItem value="normal" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Normal</MenuItem>
                  <MenuItem value="high" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>High</MenuItem>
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
                sx={{ 
                  '& .MuiFormControlLabel-label': {
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }
                }}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ 
          p: { xs: 2, sm: 3 }, 
          pt: { xs: 1, sm: 1 },
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button
            onClick={handleCloseEmailModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 }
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
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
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
        maxWidth={false}
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            width: { xs: '95%', sm: '95%' },
            maxWidth: '1400px',
            height: { xs: '95vh', sm: '90vh' },
            maxHeight: { xs: '95vh', sm: '900px' },
            m: { xs: 1, sm: 2 }
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: { xs: 2, sm: 2 },
          fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' },
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 }
        }}>
          Manage Dashboard Banners
        </DialogTitle>
        <DialogContent sx={{ 
          height: { xs: 'calc(95vh - 160px)', sm: 'calc(90vh - 140px)' },
          overflow: 'auto',
          p: { xs: 2, sm: 3 }
        }}>
          {/* Filter Section */}
          <Box sx={{ 
            mb: { xs: 2, sm: 3 }, 
            p: { xs: 1.5, sm: 2 }, 
            borderRadius: 2, 
            background: theme.palette.grey[50],
            border: `1px solid ${theme.palette.grey[300]}`
          }}>
            <Typography 
              variant="h6" 
              sx={{ 
                mb: { xs: 1.5, sm: 2 }, 
                fontWeight: 600, 
                color: theme.palette.text.primary,
                fontSize: { xs: '1rem', sm: '1.25rem' }
              }}
            >
              Filters
            </Typography>
            
            {/* First Row: Type, Status */}
            <Box sx={{ 
              display: 'grid', 
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              gap: { xs: 1.5, sm: 2 },
              mb: { xs: 1.5, sm: 2 }
            }}>
              <FormControl size="small" fullWidth>
                <InputLabel id="filter-type-label">Type</InputLabel>
                <Select
                  labelId="filter-type-label"
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  label="Type"
                  renderValue={(selected) => {
                    if (!selected) return 'All Types';
                    return selected.charAt(0).toUpperCase() + selected.slice(1);
                  }}
                >
                  <MenuItem value="">
                    <em>All Types</em>
                  </MenuItem>
                  {(() => {
                    const uniqueTypes = Array.from(new Set(
                      banners.map(b => b.banner_template_type)
                    ));
                    return uniqueTypes.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </MenuItem>
                    ));
                  })()}
                </Select>
              </FormControl>

              <FormControl size="small" fullWidth>
                <InputLabel id="filter-status-label">Status</InputLabel>
                <Select
                  labelId="filter-status-label"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  label="Status"
                  renderValue={(selected) => {
                    if (!selected) return 'All Status';
                    return selected.charAt(0).toUpperCase() + selected.slice(1);
                  }}
                >
                  <MenuItem value="">
                    <em>All Status</em>
                  </MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Second Row: Created Date Picker - Full Width */}
            <Box>
              <Typography variant="body2" sx={{ mb: 1.5, fontWeight: 600, color: theme.palette.text.primary }}>
               Created Date
              </Typography>
              <Box sx={{ 
                p: 2, 
                borderRadius: 2, 
                background: 'white',
                border: `1px solid ${theme.palette.grey[300]}`
              }}>
                {/* Year and Month Filters */}
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: { xs: 'column', sm: 'row' },
                  gap: { xs: 1.5, sm: 2 }, 
                  mb: { xs: 1.5, sm: 2 } 
                }}>
                  <FormControl 
                    size="small" 
                    sx={{ 
                      minWidth: { xs: '100%', sm: 140 }, 
                      flex: 1 
                    }}
                  >
                    <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Year</InputLabel>
                    <Select
                      value={selectedYear}
                      label="Year"
                      onChange={(e) => setSelectedYear(e.target.value)}
                      sx={{ 
                        borderRadius: 2,
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      }}
                    >
                      <MenuItem value="all" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>All Years</MenuItem>
                      {availableYears.map((year: string) => (
                        <MenuItem key={year} value={year} sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                          {year}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  
                  <FormControl 
                    size="small" 
                    sx={{ 
                      minWidth: { xs: '100%', sm: 140 }, 
                      flex: 1 
                    }}
                  >
                    <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Month</InputLabel>
                    <Select
                      value={selectedMonth}
                      label="Month"
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      sx={{ 
                        borderRadius: 2,
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      }}
                      displayEmpty
                    >
                      <MenuItem value="" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        <em></em>
                      </MenuItem>
                      {availableMonths.map((month: string) => (
                        <MenuItem key={month} value={month} sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                          {month}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
                
                {/* Custom Calendar Grid - Grouped by Year and Month */}
                <Box sx={{ mb: 2, maxHeight: 400, overflowY: 'auto' }}>
                  {Object.entries(filteredYearMonthGroups).length === 0 ? (
                    <Box sx={{ 
                      p: 3, 
                      textAlign: 'center',
                      borderRadius: 2,
                      backgroundColor: theme.palette.grey[50],
                      border: `1px solid ${theme.palette.grey[200]}`
                    }}>
                      <Calendar size={32} color={theme.palette.text.disabled} style={{ marginBottom: 8 }} />
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                        {!selectedMonth ? 'Select a Month' : 'No dates found'}
                      </Typography>
                      <Typography variant="caption" color="text.disabled">
                        {!selectedMonth 
                          ? 'Please select a month from the dropdown above to view creation dates' 
                          : `No banners created in ${selectedMonth}${selectedYear !== 'all' ? ` ${selectedYear}` : ''}`
                        }
                      </Typography>
                    </Box>
                  ) : (
                    Object.entries(filteredYearMonthGroups).map(([key, dates]) => {
                      const [year, month] = key.split('-');
                      
                      return (
                        <Box key={key} sx={{ mb: 2 }}>
                          {/* Year/Month Header */}
                          <Box
                            sx={{
                              mb: 1.5,
                              p: 1,
                              borderRadius: 2,
                              background: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.primary.light}08)`,
                              border: `1px solid ${theme.palette.primary.light}40`,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1
                            }}
                          >
                            <Calendar size={16} color={theme.palette.primary.main} />
                            <Typography 
                              variant="subtitle2" 
                              sx={{ 
                                fontWeight: 700, 
                                color: theme.palette.primary.main,
                                fontSize: '0.875rem'
                              }}
                            >
                              {month} {year}
                            </Typography>
                            <Chip 
                              label={`${(dates as string[]).length} ${(dates as string[]).length === 1 ? 'date' : 'dates'}`}
                              size="small"
                              sx={{ 
                                ml: 'auto',
                                fontWeight: 600,
                                fontSize: '0.7rem',
                                height: 20
                              }}
                            />
                          </Box>
                          
                          {/* Dates Grid */}
                          <Box
                            sx={{
                              display: 'grid', 
                              gridTemplateColumns: 'repeat(auto-fill, minmax(70px, 1fr))',
                              gap: 1,
                              p: 1.5,
                              borderRadius: 2,
                              backgroundColor: theme.palette.grey[50],
                              border: `1px solid ${theme.palette.grey[200]}`
                            }}
                          >
                            {(dates as string[]).map((dateStr: string) => {
                              const date = new Date(dateStr);
                              const dateForComparison = formatDateForComparison(dateStr);
                              const isSelected = filterCreatedDate === dateForComparison;
                              const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
                              const dayNumber = date.getDate();
                              
                              return (
                                <Button
                                  key={dateStr}
                                  onClick={() => setFilterCreatedDate(dateForComparison)}
                                  variant={isSelected ? "contained" : "outlined"}
                                  sx={{
                                    minHeight: 55,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: 0.2,
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    border: isSelected 
                                      ? `2px solid ${theme.palette.primary.main}` 
                                      : `2px solid ${theme.palette.grey[300]}`,
                                    backgroundColor: isSelected 
                                      ? theme.palette.primary.main 
                                      : 'white',
                                    color: isSelected 
                                      ? 'white' 
                                      : theme.palette.text.primary,
                                    '&:hover': {
                                      backgroundColor: isSelected 
                                        ? theme.palette.primary.dark 
                                        : theme.palette.primary.light + '30',
                                      borderColor: theme.palette.primary.main,
                                      transform: 'translateY(-2px)',
                                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                                    },
                                    transition: 'all 0.2s ease'
                                  }}
                                >
                                  <Typography variant="caption" sx={{ 
                                    fontSize: '0.55rem',
                                    fontWeight: 500,
                                    opacity: isSelected ? 0.9 : 0.7
                                  }}>
                                    {dayName}
                                  </Typography>
                                  <Typography variant="h6" sx={{ 
                                    fontWeight: 700,
                                    lineHeight: 1,
                                    fontSize: '1.1rem'
                                  }}>
                                    {dayNumber}
                                  </Typography>
                                </Button>
                              );
                            })}
                          </Box>
                        </Box>
                      );
                    })
                  )}
                </Box>

                {filterCreatedDate && (
                  <Box 
                    sx={{ 
                      p: 1.5, 
                      borderRadius: 2, 
                      background: `linear-gradient(135deg, ${theme.palette.primary.light}15, ${theme.palette.primary.light}08)`,
                      border: `1px solid ${theme.palette.primary.light}40`
                    }}
                  >
                    <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, fontWeight: 600, display: 'block' }}>
                      Selected Date
                    </Typography>
                    <Typography variant="body2" color="primary" sx={{ fontWeight: 700 }}>
                      {formatDateForDisplay(filterCreatedDate)}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
            {(filterType || filterStatus || filterCreatedDate) && (
              <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    setFilterType('');
                    setFilterStatus('');
                    setFilterCreatedDate('');
                    // Reset to current year
                    const currentYear = new Date().getFullYear().toString();
                    const availableYearsFromBanners = Array.from(new Set(
                      banners
                        .filter(b => b.created_at)
                        .map(b => new Date(b.created_at).getFullYear().toString())
                    )).sort((a, b) => parseInt(b) - parseInt(a));
                    
                    if (availableYearsFromBanners.length > 0) {
                      const yearToSet = availableYearsFromBanners.includes(currentYear) 
                        ? currentYear 
                        : availableYearsFromBanners[0];
                      setSelectedYear(yearToSet);
                    } else {
                      setSelectedYear(currentYear);
                    }
                    setSelectedMonth('');
                  }}
                  sx={{ textTransform: 'none' }}
                >
                  Clear Filters
                </Button>
              </Box>
            )}
          </Box>

          <TableContainer 
            component={Paper} 
            sx={{ 
              borderRadius: 2, 
              overflow: 'auto',
              maxHeight: { xs: '400px', sm: '500px', md: '600px' },
              '& .MuiTable-root': {
                minWidth: { xs: '1200px', sm: 650 }
              }
            }}
          >
            <Table sx={{ '& .MuiTableCell-root': { padding: { xs: '12px', sm: '16px' } } }}>
              <TableHead>
                <TableRow sx={{ background: theme.palette.grey[50] }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 2 } }}>Title</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 2 } }}>Message</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 2 } }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 2 } }}>Target User</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 2 } }}>Target Audience</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 2 } }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 2 } }}>Created Date</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 2 } }}>Expiry Date</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' }, py: { xs: 1.5, sm: 2 } }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loadingBanners ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                      <CircularProgress size={32} />
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                        Loading banners...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : banners.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        No banners found
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (() => {
                  // Filter banners based on selected filters
                  let filteredBanners = banners;
                  
                  if (filterType) {
                    filteredBanners = filteredBanners.filter(banner => 
                      banner.banner_template_type === filterType
                    );
                  }
                  
                  if (filterStatus) {
                    filteredBanners = filteredBanners.filter(banner => {
                      if (filterStatus === 'active') {
                        return banner.is_active === true;
                      } else if (filterStatus === 'inactive') {
                        return banner.is_active === false;
                      }
                      return true;
                    });
                  }
                  
                  if (filterCreatedDate) {
                    filteredBanners = filteredBanners.filter(banner => {
                      if (!banner.created_at) return false;
                      const bannerDate = formatDateForComparison(banner.created_at);
                      return bannerDate === filterCreatedDate;
                    });
                  }

                  if (filteredBanners.length === 0) {
                    return (
                      <TableRow>
                        <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                          <Typography variant="body2" color="text.secondary">
                            No banners match the selected filters
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  }

                  // Group banners by their key properties to identify batches
                  const groupedBanners = filteredBanners.reduce((groups: any, banner) => {
                    const key = `${banner.banner_title}|${banner.banner_text}|${banner.banner_template_type}|${banner.start_date}|${banner.end_date}`;
                    if (!groups[key]) {
                      groups[key] = [];
                    }
                    groups[key].push(banner);
                    return groups;
                  }, {});

                  // Helper to get user info from user_id
                  const getUserInfo = (userId: string) => {
                    if (!userId) {
                      return { name: null, email: null, subscription_type: null };
                    }
                    
                    // Try to get from userInfoMap first
                    const userInfo = userInfoMap.get(userId);
                    if (userInfo) {
                      return userInfo;
                    }
                    
                    // Fallback: try to find in users array from Redux (if available)
                    const user = users.find((u: any) => (u.user_id === userId || u.id === userId));
                    if (user) {
                      return { 
                        name: user.name || user.email || 'Unknown', 
                        email: user.email || '',
                        subscription_type: user.subscription || 'Normal Plan'
                      };
                    }
                    
                    // If still not found, return null (will show user ID fallback)
                    return { name: null, email: null, subscription_type: null };
                  };

                  // Helper to determine target audience from grouping
                  const getTargetAudience = (banner: Banner) => {
                    const key = `${banner.banner_title}|${banner.banner_text}|${banner.banner_template_type}|${banner.start_date}|${banner.end_date}`;
                    const group = groupedBanners[key];
                    
                    if (group && group.length > 1) {
                      if (group.length > 50) {
                        return 'All Users';
                      } else if (group.length > 10) {
                        return 'Premium Users';
                      } else {
                        return `Batch (${group.length} users)`;
                      }
                    }
                    return 'Single User';
                  };

                  return filteredBanners.map((banner) => {
                    const userInfo = getUserInfo(banner.user_id);
                    const targetAudience = getTargetAudience(banner);
                    const key = `${banner.banner_title}|${banner.banner_text}|${banner.banner_template_type}|${banner.start_date}|${banner.end_date}`;
                    const group = groupedBanners[key];
                    const isPartOfBatch = group && group.length > 1;

                    return (
                  <TableRow key={banner._id} hover>
                    <TableCell>
                      <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                        {banner.banner_title}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1" sx={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.95rem' }}>
                        {banner.banner_text}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={banner.banner_template_type}
                        size="medium"
                        sx={{ fontSize: '0.875rem', fontWeight: 500 }}
                        color={banner.banner_template_type === 'danger' ? 'error' : banner.banner_template_type === 'warning' ? 'warning' : banner.banner_template_type === 'success' ? 'success' : 'primary'}
                      />
                    </TableCell>
                    <TableCell>
                      {loadingUserInfo ? (
                        <Typography variant="body1" color="text.secondary" sx={{ fontSize: '0.95rem' }}>
                          Loading...
                        </Typography>
                      ) : userInfo.name ? (
                        <Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                              {userInfo.name}
                            </Typography>
                            {userInfo.subscription_type && (
                              <Chip
                                label={userInfo.subscription_type}
                                size="medium"
                                sx={{
                                  height: 24,
                                  fontSize: '0.8rem',
                                  fontWeight: 500,
                                  backgroundColor: '#14b8a6',
                                  color: '#ffffff',
                                  '& .MuiChip-label': {
                                    px: 1.5
                                  }
                                }}
                              />
                            )}
                          </Box>
                          {userInfo.email && (
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                              {userInfo.email}
                            </Typography>
                          )}
                        </Box>
                      ) : (
                        <Typography variant="body1" color="text.secondary" sx={{ fontStyle: 'italic', fontSize: '0.95rem' }}>
                          User ID: {banner.user_id ? banner.user_id.substring(0, 8) + '...' : 'N/A'}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={targetAudience}
                        size="medium"
                        sx={{ fontSize: '0.875rem', fontWeight: 500 }}
                        color={targetAudience === 'All Users' ? 'primary' : targetAudience === 'Premium Users' ? 'warning' : isPartOfBatch ? 'info' : 'default'}
                        variant={isPartOfBatch ? 'outlined' : 'filled'}
                      />
                      
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={banner.is_active ? 'Active' : 'Inactive'}
                        size="medium"
                        sx={{ fontSize: '0.875rem', fontWeight: 500 }}
                        color={banner.is_active ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1" sx={{ fontSize: '0.95rem' }}>
                        {banner.created_at ? new Date(banner.created_at).toLocaleDateString() : 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1" sx={{ fontSize: '0.95rem' }}>
                        {new Date(banner.end_date).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title={banner.is_active ? 'Deactivate' : 'Activate'}>
                          <IconButton
                            size="small"
                            onClick={() => handleToggleBanner(banner._id)}
                            sx={{ color: banner.is_active ? '#f59e0b' : '#10b981' }}
                          >
                            {banner.is_active ? <XCircle size={16} /> : <CheckCircle size={16} />}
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
                            onClick={() => handleDeleteBanner(banner._id)}
                            sx={{ color: '#ef4444' }}
                          >
                            <Trash2 size={16} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                    );
                  });
                })()}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions sx={{ 
          p: { xs: 2, sm: 3 }, 
          pt: { xs: 1, sm: 1 },
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button
            onClick={handleCloseBannerManagementModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 }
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
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Create New Banner
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => {
          setDeleteConfirmOpen(false);
          setNotificationToDelete(null);
        }}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            m: { xs: 2, sm: 4 },
            maxHeight: { xs: '90vh', sm: 'auto' }
          }
        }}
      >
        <DialogTitle sx={{ 
          fontWeight: 600,
          fontSize: { xs: '1.1rem', sm: '1.25rem' },
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 }
        }}>
          Confirm Delete
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 } }}>
          <Typography 
            variant="body1"
            sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
          >
            Are you sure you want to delete this notification? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ 
          p: { xs: 2, sm: 2 },
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button
            onClick={() => {
              setDeleteConfirmOpen(false);
              setNotificationToDelete(null);
            }}
            sx={{ 
              color: theme.palette.text.secondary,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmDeleteNotification}
            variant="contained"
            color="error"
            sx={{ 
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              ml: { xs: 0, sm: 1 }
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CommunicationNotifications;
