import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  Avatar,
  Chip,
  Button,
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
  TextField,
  Switch,
  FormControlLabel,
  Tooltip,
  Alert,
  AlertTitle,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TableSortLabel,
  InputAdornment,
  CircularProgress,
  Modal,
  Backdrop,
  useMediaQuery,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { 
  Activity,
  Users,
  UserPlus,
  Edit,
  CheckCircle,
  Crown,
  Star,
  Briefcase,
  UserCheck,
  AlertTriangle,
  Search,
  ChevronDown,
  Plus,
  Trash2,
  Upload,
  Shield,
  X,
  FileText,
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSelector, useDispatch } from 'react-redux';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { StaticDatePicker } from '@mui/x-date-pickers/StaticDatePicker';
import { 
  setSearchTerm, 
  setFilters,
  clearFilters,
  setSortConfig, 
  setSelectedUser, 
  setIsEditModalOpen, 
  updateUser,
  addPaymentToUser,
  removePaymentFromUser,
  addAttachmentToUser,
  removeAttachmentFromUser,
  updateAttachmentStatus,
  setUsers,
  fetchApplicationInchargeUsers
} from '../../../firstStepStore/firstStepReducer';
import FirstStepSubscriptionDetailService from '../../../firstStepServices/firstStepSubscriptionDetailService';
import { updateUserRole, toDisplayRole, assignApplicationRepresentative, getUserById } from '../../../firstStepServices/firstStepUserInfoService';
import { FirstStepBannerService, Banner } from '../../../firstStepServices/firstStepBannerService';
import { uploadUserAttachment, getUserAttachments, updateUserAttachments, type UserAttachments } from '../../../firstStepServices/firstStepUserAttachmentService';

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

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

// Reusable styled components to reduce duplication
const StyledTextField = styled(TextField)(() => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
  },
}));

const StyledFormControl = styled(FormControl)(() => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
  },
}));

const StyledSelect = styled(Select)(() => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
  },
  borderRadius: 2,
}));

// Utility function for disabled field styling
const getDisabledFieldStyles = (theme: any) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    backgroundColor: theme.palette.grey[100],
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: theme.palette.grey[300]
    }
  },
  '& .MuiInputLabel-root': {
    color: theme.palette.text.disabled
  }
});

// Utility function for conditional disabled styling
const getConditionalDisabledStyles = (theme: any, isDisabled: boolean) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    ...(isDisabled && {
      backgroundColor: theme.palette.grey[100],
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.grey[300]
      }
    })
  },
  ...(isDisabled && {
    '& .MuiInputLabel-root': {
      color: theme.palette.text.disabled
    }
  })
});

// Utility function for DatePicker styling
const getDatePickerStyles = () => ({
  '& .MuiOutlinedInput-root': { 
    borderRadius: 2 
  }
});

// Helper function to ensure default attachments are always initialized
const ensureDefaultAttachments = (existingAttachments: any[] = []) => {
  const defaultAttachmentTitles = [
    'Initial Resume',
    'Welcome Letter',
    'Terms & Conditions',
    'Invoice',
    'Client Submitted Intake Form'
  ];

  const defaultAttachments = defaultAttachmentTitles.map((title, index) => {
    // Check if attachment already exists
    const existing = existingAttachments.find(a => a.title === title);
    
    if (existing) {
      // Return existing attachment with all its properties
      return {
        ...existing,
        id: existing.id || `default-${index}-${Date.now()}`,
        fileName: existing.fileName || '',
        fileUrl: existing.fileUrl || '',
        isUploaded: existing.isUploaded || false,
        uploadedAt: existing.uploadedAt || ''
      };
    }
    
    // Create new default attachment
    return {
      id: `default-${index}-${Date.now()}`,
      title: title,
      fileName: '',
      isUploaded: false
    };
  });

  return defaultAttachments;
};

const SuperAdminDashboard: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const dispatch = useDispatch();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const userName = backendUser?.name || backendUser?.given_name || 'Super Admin User';
  
  // Get user management data from Redux
  const { users, searchTerm, filters, sortConfig, selectedUser, isEditModalOpen } = useSelector((state: any) => state.userManagement);
  
  // Get user data (for real user fetching)
  const { usersLoading, usersError } = useSelector((state: any) => state.userInformation.applicationIncharge);
  
  // Local state for subscription loading
  const [isLoadingSubscriptions, setIsLoadingSubscriptions] = useState(false);
  
  // Local state for subscription modal and form data
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  
  // Enhanced edit form state
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    signupDate: '',
    lastLoginDate: '',
    status: 'active',
    role: '',
    subscription: '',
    subscriptionStartDate: '',
    subscriptionEndDate: '',
    applicationRep: '',
    domain: '',
    notes: '',
    payments: [] as any[],
    taskAssignment: {
      intakeFormEnabled: false,
      startDate: '',
      endDate: '',
      addDays: 0
    },
    attachments: {
      defaultAttachments: [] as any[],
      additionalDocuments: [] as any[]
    }
  });
  
  // New payment form state
  const [newPayment, setNewPayment] = useState({
    date: '',
    type: '',
    amount: '',
    attachment: null as File | null
  });
  
  // New attachment form state
  const [newAttachment, setNewAttachment] = useState({
    title: '',
    file: null as File | null
  });
  
  const [subscriptionForm, setSubscriptionForm] = useState({
    subscriptionType: '',
    startDate: new Date().toISOString().split('T')[0],
    amountPaid: '',
    paymentMethod: '',
    receiptFile: null as File | null,
    applicationRep: ''
  });

  // Validation state - using same pattern as Communication component
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [editSuccess, setEditSuccess] = useState(false);
  
  // Message modal state
  const [messageModal, setMessageModal] = useState({
    open: false,
    type: 'success' as 'success' | 'error' | 'warning',
    title: '',
    message: '',
    onClose: () => {}
  });
  
  // State for application incharge users dropdown
  const [applicationInchargeUsers, setApplicationInchargeUsers] = useState<any[]>([]);
  const [isLoadingApplicationIncharge, setIsLoadingApplicationIncharge] = useState(false);

  // Banner state
  const [userBanners, setUserBanners] = useState<Banner[]>([]);
  const [bannersLoading, setBannersLoading] = useState(false);
  const [dismissedBanners, setDismissedBanners] = useState<Set<string>>(new Set());
  
  // Notes modal state
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [notesUser, setNotesUser] = useState<any>(null);
  const [notes, setNotes] = useState<string>('');
  
  // Fetch real users from backend on component mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        console.log('🔄 SuperAdminDashboard: Fetching ALL users from backend (no role filter for Super Admin)...');
        // @ts-ignore - TypeScript strict typing for thunk dispatch
        // Super Admin: No role filter - see ALL users including admins
        const result = await dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: undefined }));
        
        if (fetchApplicationInchargeUsers.fulfilled.match(result)) {
          const fetchedUsers = result.payload; // This is the array of users directly
          console.log('✅ SuperAdminDashboard: Users fetched successfully:', fetchedUsers);
          
          // Debug: Check first user's date fields
          if (fetchedUsers && fetchedUsers.length > 0) {
            const firstUser = fetchedUsers[0];
            console.log('🔍 First user date fields:', {
              created_at: firstUser.created_at,
              created_at_type: typeof firstUser.created_at,
              last_login: firstUser.last_login,
              last_login_type: typeof firstUser.last_login,
              user: firstUser
            });
          }
          
          // Helper to safely format dates
          const safeFormatDate = (dateValue: any): string => {
            if (!dateValue || dateValue === null || dateValue === undefined) return 'N/A';
            try {
              const dateObj = new Date(dateValue);
              // Check if the date is valid
              if (isNaN(dateObj.getTime()) || dateObj.getTime() === 0) return 'N/A';
              return dateObj.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
              });
            } catch {
              return 'N/A';
            }
          };
          
          // Set loading state for subscriptions
          setIsLoadingSubscriptions(true);
          
          // Transform the fetched users to match the userManagement format
          const transformedUsersPromises = Array.isArray(fetchedUsers) ? fetchedUsers.map(async (user: any) => {
            // Get role from multiple sources (MongoDB role field takes priority)
            const userRole = user.role || // MongoDB role field (from backend)
                           user.user_metadata?.role || // Auth0 metadata
                           user.auth0_data?.user_metadata?.role || // Nested Auth0
                           'user'; // Default
            
            // Fetch subscription data only for regular users (not admin roles)
            let subscriptionType = 'N/A';
            let subscriptionStatus = 'inactive';
            
            const isRegularUser = userRole.toLowerCase() === 'user';
            
            if (isRegularUser) {
              subscriptionType = 'No Subscription';
              try {
                const subscriptionResponse = await FirstStepSubscriptionDetailService.getSubscriptionByUserId(user.id);
                if (subscriptionResponse?.subscription_details) {
                  const sub = subscriptionResponse.subscription_details;
                  subscriptionType = sub.subscription_type || 'Unknown';
                  // Use subscription_status from backend, fallback to is_active
                  subscriptionStatus = sub.subscription_status || (sub.is_active ? 'active' : 'inactive') || 'inactive';
                  
                  console.log(`✅ Fetched subscription for ${user.email}:`, {
                    type: subscriptionType,
                    status: subscriptionStatus,
                    isActive: sub.is_active,
                    subscription_status: sub.subscription_status
                  });
                } else {
                  console.log(`ℹ️ No subscription found for ${user.email}`);
                }
              } catch (error) {
                console.warn(`⚠️ Could not fetch subscription for user ${user.id}:`, error);
              }
            } else {
              console.log(`ℹ️ Skipping subscription fetch for admin role: ${user.email} (${userRole})`);
            }
            
            console.log(`👤 User ${user.email} role:`, {
              fromMongoDBRole: user.role,
              fromUserMetadata: user.user_metadata?.role,
              fromAuth0Data: user.auth0_data?.user_metadata?.role,
              finalRole: userRole,
              displayRole: toDisplayRole(userRole)
            });
            
            return {
              id: user.id,
              user_id: user.user_id || user.id, // Keep Auth0 user_id for role updates
              name: user.name,
              email: user.email,
              avatar: user.avatar,
              role: toDisplayRole(userRole), // Convert Auth0 role to display format
              // For regular users, use subscription_status; for admin roles, use user.status
              status: isRegularUser ? subscriptionStatus : (user.status || 'active'),
              subscription: subscriptionType, // Real subscription from backend
              subscriptionStatus: subscriptionStatus, // Add subscription status
              joinDate: safeFormatDate(user.created_at),
              lastLogin: safeFormatDate(user.last_login),
              applicationRep: '',
              domain: '',
              payments: [],
              taskAssignment: {
                intakeFormEnabled: false,
                startDate: '',
                endDate: '',
                addDays: 0,
                isPaused: false,
                pausedDays: 0,
                pauseReason: ''
              },
              attachments: {
                defaultAttachments: [],
                additionalDocuments: []
              },
              // Keep original backend data for reference
              _backendData: user
            };
          }) : [];
          
          // Wait for all subscription fetches to complete
          const transformedUsers = await Promise.all(transformedUsersPromises);
          
          // Turn off subscription loading
          setIsLoadingSubscriptions(false);
          
          // Dispatch setUsers to populate userManagement state
          // @ts-ignore - TypeScript strict typing for reducer action
          dispatch(setUsers(transformedUsers));
          console.log('✅ SuperAdminDashboard: User management state populated with real data and subscriptions');
        }
      } catch (error) {
        console.error('❌ SuperAdminDashboard: Error fetching users:', error);
        setIsLoadingSubscriptions(false); // Turn off loading on error
      }
    };
    
    fetchUsers();
  }, [dispatch]);
  
  // Fetch user banners
  useEffect(() => {
    const fetchBanners = async () => {
      const userId = backendUser?.user_id || 
                     backendUser?.id || 
                     backendUser?.sub;
      
      if (userId) {
        try {
          console.log('🔍 SuperAdminDashboard: Fetching banners for user ID:', userId);
          setBannersLoading(true);
          const banners = await FirstStepBannerService.getUserBanners(userId);
          console.log('✅ SuperAdminDashboard: Banners fetched:', banners);
          setUserBanners(banners || []);
        } catch (error) {
          console.error('❌ SuperAdminDashboard: Error fetching user banners:', error);
        } finally {
          setBannersLoading(false);
        }
      } else {
        console.log('⚠️ SuperAdminDashboard: Cannot fetch banners - missing user ID');
      }
    };

    fetchBanners();
  }, [backendUser?.user_id, backendUser?.id, backendUser?.sub]);

  // Block body scroll when banners are visible
  useEffect(() => {
    const visibleBanners = userBanners.filter(banner => !dismissedBanners.has(banner._id));
    if (visibleBanners.length > 0 && !bannersLoading) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [userBanners, dismissedBanners, bannersLoading]);

  // Fetch application incharge users when edit modal is opened and role is "User"
  useEffect(() => {
    const fetchApplicationInchargeUsersForDropdown = async () => {
      if (isEditModalOpen && editForm.role === 'User') {
        try {
          setIsLoadingApplicationIncharge(true);
          console.log('🔄 Fetching Application Incharge users for dropdown...');
          
          // Fetch all users and filter for Application Incharge role
          // @ts-ignore
          const result = await dispatch(fetchApplicationInchargeUsers({ limit: 100, skip: 0, roleFilter: undefined }));
          
          if (fetchApplicationInchargeUsers.fulfilled.match(result)) {
            const fetchedUsers = result.payload;
            // Filter for Application Incharge role
            const appInchargeUsers = fetchedUsers.filter((user: any) => {
              const userRole = (user.role || '').trim();
              return userRole === 'Application Incharge' || userRole === 'Application_Incharge';
            });
            
            console.log(`✅ Found ${appInchargeUsers.length} Application Incharge users`, appInchargeUsers);
            setApplicationInchargeUsers(appInchargeUsers);
          }
        } catch (error) {
          console.error('❌ Error fetching Application Incharge users:', error);
        } finally {
          setIsLoadingApplicationIncharge(false);
        }
      }
    };
    
    fetchApplicationInchargeUsersForDropdown();
  }, [isEditModalOpen, editForm.role, dispatch]);
  
  // Filtered and sorted users
  const filteredAndSortedUsers = useMemo(() => {
    let filtered = users.filter((user: any) => {
      // Search term filter (for name and email)
      const searchMatch = !searchTerm || (
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      // Dropdown filters (for subscription, status)
      const filterMatch = (
        (filters.subscription === '' || user.subscription === filters.subscription) &&
        (filters.status === '' || user.status === filters.status)
      );
      
      return searchMatch && filterMatch;
    });

    if (sortConfig) {
      filtered.sort((a: any, b: any) => {
        const aValue = a[sortConfig.key as keyof typeof a];
        const bValue = b[sortConfig.key as keyof typeof b];
        
        if (sortConfig.key === 'lastLogin') {
          const aDate = new Date(aValue as string || '');
          const bDate = new Date(bValue as string || '');
          return sortConfig.direction === 'asc' 
            ? aDate.getTime() - bDate.getTime()
            : bDate.getTime() - aDate.getTime();
        }
        
        if (sortConfig.key === 'signupDate') {
          const aDate = new Date(a.joinDate as string || '');
          const bDate = new Date(b.joinDate as string || '');
          return sortConfig.direction === 'asc' 
            ? aDate.getTime() - bDate.getTime()
            : bDate.getTime() - aDate.getTime();
        }
        
        if (aValue == null && bValue == null) return 0;
        if (aValue == null) return sortConfig.direction === 'asc' ? 1 : -1;
        if (bValue == null) return sortConfig.direction === 'asc' ? -1 : 1;
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return filtered;
  }, [users, searchTerm, filters, sortConfig]);
  
  // Debug logging for super admin dashboard
  console.log('🎯 Super Admin Dashboard Rendered:', {
    userName,
    backendUser: backendUser ? {
      name: backendUser.name,
      email: backendUser.email,
      user_metadata: backendUser.user_metadata,
      auth0_data: backendUser.auth0_data,
      role: backendUser.user_metadata?.role || backendUser.auth0_data?.user_metadata?.role
    } : null,
    timestamp: new Date().toISOString()
  });

  // Handler functions for user management
  const handleEditUser = async (user: any) => {
    dispatch(setSelectedUser(user));
    
    const userId = user.id || user.user_id || user.userId;
    if (!userId) {
      console.error('❌ No user ID found for user:', user);
      alert('Error: Could not find user ID. Please refresh and try again.');
      return;
    }

    try {
      // Fetch complete user details from backend
      console.log('🔄 Fetching complete user details from backend for user:', userId);
      const backendUserData = await getUserById(userId);
      console.log('✅ Backend user data fetched:', backendUserData);

      // Initialize form with user data
      let subscriptionStartDate = '';
      let subscriptionEndDate = '';
      let subscriptionType = backendUserData?.subscription_type || user.subscription || 'Normal Plan';
      
      // Get role from backend (prioritize backend data)
      const userRole = backendUserData?.role || user.role || 'User';
      // Convert backend role format to display format
      const displayRole = toDisplayRole(userRole);
      
      // Get application representative from backend
      const applicationRepUserId = backendUserData?.application_representative_user_id || user.applicationRep || '';
      
      // Get domain from backend
      const userDomain = backendUserData?.domain || user.domain || '';
      
      // Fetch subscription details from subscription service
      let subscriptionStatus = 'active';
      try {
        const subscriptionResponse = await FirstStepSubscriptionDetailService.getSubscriptionByUserId(userId);
        if (subscriptionResponse?.subscription_details) {
          const sub = subscriptionResponse.subscription_details;
          subscriptionType = sub.subscription_type || subscriptionType;
          subscriptionStatus = sub.subscription_status || (sub.is_active ? 'active' : 'inactive') || 'active';
          
          if (sub.start_date) {
            subscriptionStartDate = typeof sub.start_date === 'string' 
              ? sub.start_date.split('T')[0] 
              : new Date(sub.start_date).toISOString().split('T')[0];
          }
          if (sub.end_date) {
            subscriptionEndDate = typeof sub.end_date === 'string' 
              ? sub.end_date.split('T')[0] 
              : new Date(sub.end_date).toISOString().split('T')[0];
          }
        }
      } catch (subscriptionError) {
        console.warn(`⚠️ Could not fetch subscription details for user ${userId}:`, subscriptionError);
      }
      
      // Get notes from backend data (already fetched)
      // The backend returns the user object directly, so notes should be at backendUserData.notes
      const userNotes = backendUserData?.notes || user.notes || '';
      
      console.log('📝 Notes fetched for Edit User modal:', {
        userId,
        hasBackendData: !!backendUserData,
        notesFromBackend: backendUserData?.notes,
        notesFromUser: user.notes,
        finalNotes: userNotes,
        backendUserDataType: typeof backendUserData
      });
      
      // Fetch attachments from backend
      let fetchedAttachments: UserAttachments = {
        defaultAttachments: [],
        additionalDocuments: []
      };
      
      try {
        const attachmentsData = await getUserAttachments(userId);
        fetchedAttachments = attachmentsData || {
          defaultAttachments: [],
          additionalDocuments: []
        };
        console.log('✅ Attachments fetched from backend:', fetchedAttachments);
      } catch (attachmentError) {
        console.warn('⚠️ Could not fetch attachments from backend, using local data:', attachmentError);
        // Fallback to backendUserData or user attachments
        fetchedAttachments = backendUserData?.attachments || user.attachments || {
          defaultAttachments: [],
          additionalDocuments: []
        };
      }
      
      // Populate form with fetched data
      setEditForm({
        name: backendUserData?.name || user.name || '',
        email: backendUserData?.email || user.email || '',
        signupDate: backendUserData?.created_at ? new Date(backendUserData.created_at).toLocaleDateString() : (user.joinDate || ''),
        lastLoginDate: backendUserData?.last_login ? new Date(backendUserData.last_login).toLocaleDateString() : (user.lastLogin || ''),
        status: subscriptionStatus, // Use subscription_status from backend
        role: displayRole, // Use display role format
        subscription: subscriptionType,
        subscriptionStartDate: subscriptionStartDate,
        subscriptionEndDate: subscriptionEndDate,
        applicationRep: applicationRepUserId, // Store the user_id of application representative
        domain: userDomain,
        notes: userNotes,
        payments: (backendUserData?.payments || user.payments || []).map((p: any) => ({
          id: p.id || Date.now() + Math.random(),
          date: p.date || '',
          type: p.type || 'N/A',
          amount: p.amount || 0,
          attachment: p.attachment || ''
        })),
        taskAssignment: backendUserData?.task_assignment || user.taskAssignment || {
          intakeFormEnabled: false,
          startDate: '',
          endDate: '',
          addDays: 0,
          isPaused: false,
          pausedDays: 0,
          pauseReason: ''
        },
        attachments: {
          defaultAttachments: ensureDefaultAttachments(
            fetchedAttachments.defaultAttachments || []
          ),
          additionalDocuments: fetchedAttachments.additionalDocuments || []
        }
      });
      
      console.log('✅ Edit form populated with backend data:', {
        role: displayRole,
        subscription: subscriptionType,
        applicationRep: applicationRepUserId,
        domain: userDomain,
        subscriptionDates: { startDate: subscriptionStartDate, endDate: subscriptionEndDate }
      });
      
      dispatch(setIsEditModalOpen(true));
    } catch (error: any) {
      console.error('❌ Error fetching user details from backend:', error);
      // Fallback to using user data if backend fetch fails
      setEditForm({
        name: user.name,
        email: user.email,
        signupDate: user.joinDate,
        lastLoginDate: user.lastLogin,
        status: user.status,
        role: user.role,
        subscription: user.subscription,
        subscriptionStartDate: '',
        subscriptionEndDate: '',
        applicationRep: user.applicationRep || '',
        domain: user.domain || '',
        notes: user.notes || '',
        payments: (user.payments || []).map((p: any) => ({
          id: p.id || Date.now() + Math.random(),
          date: p.date || '',
          type: p.type || 'N/A',
          amount: p.amount || 0,
          attachment: p.attachment || ''
        })),
        taskAssignment: user.taskAssignment || {
          intakeFormEnabled: false,
          startDate: '',
          endDate: '',
          addDays: 0,
          isPaused: false,
          pausedDays: 0,
          pauseReason: ''
        },
        attachments: {
          defaultAttachments: ensureDefaultAttachments(
            user.attachments?.defaultAttachments || []
          ),
          additionalDocuments: user.attachments?.additionalDocuments || []
        }
      });
      dispatch(setIsEditModalOpen(true));
      alert(`Warning: Could not fetch all user details from backend. Showing limited information. Error: ${error.message || 'Unknown error'}`);
    }
  };

  // Utility function to create click handlers for edit user
  const createEditUserHandler = (user: any) => () => handleEditUser(user);

  const handleSort = (key: string) => {
    const newDirection = sortConfig?.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc';
    dispatch(setSortConfig({ key, direction: newDirection }));
  };

  const handleSearchChange = (value: string) => {
    dispatch(setSearchTerm(value));
  };

  const handleFilterChange = (filterType: string, value: string) => {
    dispatch(setFilters({ [filterType]: value }));
  };

  const handleAddPayment = () => {
    if (newPayment.date && newPayment.type && newPayment.amount && selectedUser) {
      const payment = {
        id: Date.now(),
        date: newPayment.date,
        type: newPayment.type,
        amount: parseFloat(newPayment.amount),
        attachment: newPayment.attachment?.name || ''
      };
      
      dispatch(addPaymentToUser({ userId: selectedUser.id, payment }));
      
      setEditForm(prev => ({
        ...prev,
        payments: [...prev.payments, payment]
      }));
      
      setNewPayment({ date: '', type: '', amount: '', attachment: null });
    }
  };

  const handleRemovePayment = async (paymentId: number) => {
    if (!selectedUser) return;

    try {
      // Remove from local state immediately for better UX
      const updatedPayments = editForm.payments.filter(p => p.id !== paymentId);
      
      setEditForm(prev => ({
        ...prev,
        payments: updatedPayments
      }));

      // Update Redux state
      dispatch(removePaymentFromUser({ userId: selectedUser.id, paymentId }));

      // Save to backend immediately
      const userId = selectedUser.user_id || selectedUser.id;
      if (userId) {
        console.log('🗑️ Removing payment from backend:', { userId, paymentId, remainingPayments: updatedPayments.length });
        await saveUserPayments(userId, updatedPayments);
        console.log('✅ Payment removed successfully from backend');
      }
    } catch (error: any) {
      console.error('❌ Error removing payment:', error);
      // Revert the change if backend save failed
      setEditForm(prev => ({
        ...prev,
        payments: editForm.payments // Restore original payments
      }));
      alert(`Error removing payment: ${error.message || 'Failed to remove payment. Please try again.'}`);
    }
  };

  const calculateTotalPayments = () => {
    return editForm.payments.reduce((total, payment) => total + (payment.amount || 0), 0);
  };

  // Function to save payments to backend
  const saveUserPayments = async (userId: string, payments: any[]) => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      
      // Format payments to ensure all required fields are present
      const formattedPayments = payments.map(p => ({
        id: p.id || Date.now() + Math.random(),
        date: p.date || new Date().toISOString().split('T')[0],
        type: p.type || 'N/A',
        amount: p.amount || 0,
        attachment: p.attachment || ''
      }));

      console.log('💾 Saving payments to backend:', {
        user_id: userId,
        paymentsCount: formattedPayments.length,
        payments: formattedPayments
      });

      const response = await fetch(`${API_BASE_URL}/firstStep/user/payments`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          payments: formattedPayments
        }),
      });

      if (!response.ok) {
        // Try to get error message from response
        let errorMessage = 'Failed to save payments';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        console.error('❌ Payment save failed:', {
          status: response.status,
          statusText: response.statusText,
          error: errorMessage
        });
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('✅ Payments saved successfully:', result);
      return result;
    } catch (error: any) {
      console.error('❌ Error saving payments:', error);
      throw error;
    }
  };

  const calculateSubscriptionEndDate = (startDate: string) => {
    if (!startDate) return '';
    const date = new Date(startDate);
    date.setDate(date.getDate() + 100); // 100 days validity
    return date.toISOString().split('T')[0];
  };

  // Attachment handler functions
  const handleAddAttachment = () => {
    if (newAttachment.title && newAttachment.file && selectedUser) {
      const attachment = {
        id: Date.now(),
        title: newAttachment.title,
        fileName: newAttachment.file.name,
        uploadDate: new Date().toISOString().split('T')[0],
        isRequired: false,
        isUploaded: true
      };
      
      dispatch(addAttachmentToUser({ userId: selectedUser.id, attachment }));
      
      setEditForm(prev => ({
        ...prev,
        attachments: {
          ...prev.attachments,
          additionalDocuments: [...prev.attachments.additionalDocuments, attachment]
        }
      }));
      
      setNewAttachment({ title: '', file: null });
    }
  };

  const handleRemoveAttachment = (attachmentId: number, isRequired: boolean) => {
    if (selectedUser) {
      dispatch(removeAttachmentFromUser({ userId: selectedUser.id, attachmentId, isRequired }));
    }
    
    setEditForm(prev => ({
      ...prev,
      attachments: {
        ...prev.attachments,
        [isRequired ? 'defaultAttachments' : 'additionalDocuments']: 
          prev.attachments[isRequired ? 'defaultAttachments' : 'additionalDocuments'].filter((a: any) => a.id !== attachmentId)
      }
    }));
  };

  const handleToggleAttachmentStatus = (attachmentId: number, isRequired: boolean, isUploaded: boolean) => {
    if (selectedUser) {
      dispatch(updateAttachmentStatus({ userId: selectedUser.id, attachmentId, isRequired, isUploaded }));
    }
    
    setEditForm(prev => {
      const attachmentType = isRequired ? 'defaultAttachments' : 'additionalDocuments';
      const updatedAttachments = prev.attachments[attachmentType].map((a: any) => 
        a.id === attachmentId ? { ...a, isUploaded } : a
      );
      
      return {
        ...prev,
        attachments: {
          ...prev.attachments,
          [attachmentType]: updatedAttachments
        }
      };
    });
  };

  const handleAttachmentFileUpload = async (attachmentId: number, isRequired: boolean) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file && selectedUser) {
        const userId = selectedUser.id || selectedUser.user_id || selectedUser.userId;
        if (!userId) {
          alert('Error: Could not find user ID. Please refresh and try again.');
          return;
        }

        try {
          // Find the attachment to get its title
          const attachment = isRequired
            ? editForm.attachments.defaultAttachments.find((a: any) => a.id === attachmentId)
            : editForm.attachments.additionalDocuments.find((a: any) => a.id === attachmentId);

          if (!attachment) {
            alert('Error: Could not find attachment information.');
            return;
          }

          // Only upload Welcome Letter, Terms & Conditions, and Intake Form
          // Map form titles to backend attachment types
          // The form uses "Client Submitted Intake Form" but backend expects "Intake Form"
          const attachmentTitleMap: { [key: string]: string } = {
            'Client Submitted Intake Form': 'Intake Form',
            'Intake Form': 'Intake Form',
            'Welcome Letter': 'Welcome Letter',
            'Terms & Conditions': 'Terms & Conditions'
          };
          
          const backendAttachmentType = attachmentTitleMap[attachment.title] || attachment.title;
          const uploadableTypes = ['Welcome Letter', 'Terms & Conditions', 'Intake Form'];
          
          if (uploadableTypes.includes(backendAttachmentType)) {
            // Upload to backend using the mapped attachment type (this saves directly to database)
            const uploadedAttachment = await uploadUserAttachment(
              userId,
              backendAttachmentType,
              file,
              backendUser?.user_id || backendUser?.sub
            );

            // Update the form with uploaded attachment data
            let updatedFormAttachments;
            if (isRequired) {
              const updatedAttachments = editForm.attachments.defaultAttachments.map((a: any) => 
                a.id === attachmentId 
                  ? { 
                      ...a, 
                      fileName: uploadedAttachment.fileName, 
                      fileUrl: uploadedAttachment.fileUrl, 
                      isUploaded: true,
                      uploadedAt: uploadedAttachment.uploadedAt || new Date().toISOString()
                    }
                  : a
              );
              updatedFormAttachments = {
                ...editForm.attachments,
                defaultAttachments: updatedAttachments
              };
            } else {
              const updatedDocuments = editForm.attachments.additionalDocuments.map((doc: any) => 
                doc.id === attachmentId 
                  ? { 
                      ...doc, 
                      fileName: uploadedAttachment.fileName, 
                      fileUrl: uploadedAttachment.fileUrl, 
                      isUploaded: true,
                      uploadedAt: uploadedAttachment.uploadedAt || new Date().toISOString()
                    }
                  : doc
              );
              updatedFormAttachments = {
                ...editForm.attachments,
                additionalDocuments: updatedDocuments
              };
            }

            // Update form state
            setEditForm(prev => ({
              ...prev,
              attachments: updatedFormAttachments
            }));

            // Immediately save the updated attachments to ensure database sync
            // This is important because uploadUserAttachment saves to DB, but we want to ensure
            // the form state is also persisted
            try {
              await updateUserAttachments(userId, updatedFormAttachments);
              console.log('✅ Attachments synced to database after upload');
            } catch (syncError: any) {
              console.error('⚠️ Warning: Attachment uploaded but sync to form state failed:', syncError);
              // Don't show error to user since the upload itself succeeded
            }

            alert('File uploaded successfully!');
          } else {
            // For other attachment types, just update locally
            if (isRequired) {
              const updatedAttachments = editForm.attachments.defaultAttachments.map((a: any) => 
                a.id === attachmentId 
                  ? { ...a, fileName: file.name, isUploaded: true }
                  : a
              );
              setEditForm(prev => ({
                ...prev,
                attachments: {
                  ...prev.attachments,
                  defaultAttachments: updatedAttachments
                }
              }));
            } else {
              const updatedDocuments = editForm.attachments.additionalDocuments.map((doc: any) => 
                doc.id === attachmentId 
                  ? { ...doc, fileName: file.name, isUploaded: true }
                  : doc
              );
              setEditForm(prev => ({
                ...prev,
                attachments: {
                  ...prev.attachments,
                  additionalDocuments: updatedDocuments
                }
              }));
            }
          }
        } catch (error: any) {
          console.error('Error uploading attachment:', error);
          alert(`Failed to upload file: ${error.message || 'Unknown error'}`);
        }
      }
    };
    input.click();
  };

  // Validation functions - using same pattern as Communication component
  const validateForm = () => {
    // Clear previous errors
    setValidationErrors({});
    
    // Validate required fields
    const errors: {[key: string]: string} = {};
    
    if (!editForm.name.trim()) {
      errors.name = 'Name is required';
    } else if (editForm.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }
    
    if (!editForm.role) {
      errors.role = 'Role is required';
    }
    
    // Only validate subscription, applicationRep, and domain for User role
    if (editForm.role === 'User') {
      if (!editForm.subscription) {
        errors.subscription = 'Subscription is required';
      }
      
      // applicationRep now stores representative Auth0 user_id; just ensure it's selected
      if (!editForm.applicationRep) {
        errors.applicationRep = 'Application Representative is required';
      }
      
      // Only require domain when Account Active is ON (status is 'active')
      if (editForm.status === 'active') {
        if (!editForm.domain.trim()) {
          errors.domain = 'Domain is required*';
        } else if (editForm.domain.trim().length < 2) {
          errors.domain = 'Domain must be at least 2 characters';
        }
      }
    }
    
    // Only validate task assignment for User role (since it's hidden for admin roles)
    if (editForm.role === 'User' && editForm.taskAssignment.intakeFormEnabled && !editForm.taskAssignment.startDate) {
      errors.startDate = 'Start Date is required when Intake Form is enabled';
    }
    
    // If there are validation errors, set them and return
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return false;
    }
    
    return true;
  };

  // Form field updaters - using same pattern as Communication component
  const createFormFieldUpdater = (fieldName: string, setter: any) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setter((prev: any) => {
      if (fieldName.includes('.')) {
        const [parent, child] = fieldName.split('.');
        return {
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: value
          }
        };
      } else {
        return {
          ...prev,
          [fieldName]: value
        };
      }
    });
  };

  const createSelectFieldUpdater = (fieldName: string, setter: any) => (e: any) => {
    const value = e.target.value;
    setter((prev: any) => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleSubscriptionChange = (e: any) => {
    const value = e.target.value;
    setEditForm((prev: any) => {
      const updatedForm = {
        ...prev,
        subscription: value
      };
      
      // If changing to Normal Plan, clear subscription dates
      if (value === 'Normal Plan') {
        updatedForm.subscriptionStartDate = '';
        updatedForm.subscriptionEndDate = '';
      } else if (value !== 'Normal Plan' && !prev.subscriptionStartDate) {
        // If changing from Normal Plan to another plan and no start date set, set default to today
        const today = new Date().toISOString().split('T')[0];
        updatedForm.subscriptionStartDate = today;
        updatedForm.subscriptionEndDate = calculateSubscriptionEndDate(today);
      }
      
      return updatedForm;
    });
  };

  // Utility function to clear selected user
  const clearSelectedUser = () => {
    dispatch(setSelectedUser(null));
  };

  const handleCloseEditModal = () => {
    dispatch(setIsEditModalOpen(false));
    clearSelectedUser();
    // Clear validation errors and success state when closing modal
    setValidationErrors({});
    setEditSuccess(false);
  };

  const handleCloseSubscriptionModal = () => {
    setIsSubscriptionModalOpen(false);
    clearSelectedUser();
  };

  const handleEditSubmit = async () => {
    // Validate form before submitting
    if (!validateForm()) {
      return;
    }

    if (selectedUser) {
      try {
        console.log('🔄 SuperAdmin: Starting user update...', {
          selectedUser,
          editForm,
          hasUserId: !!selectedUser.user_id,
          hasId: !!selectedUser.id
        });

        // Get the Auth0 user_id (could be in different fields)
        const auth0UserId = selectedUser.user_id || selectedUser.id || selectedUser._backendData?.user_id;
        
        if (!auth0UserId) {
          console.error('❌ SuperAdmin: No Auth0 user_id found!', selectedUser);
          alert('Error: Cannot update - user ID not found. Please refresh the page and try again.');
          return;
        }

        // Check if role has changed
        const roleChanged = selectedUser.role !== editForm.role;
        
        if (roleChanged) {
          console.log('🎭 SuperAdmin: Role changed, updating in Auth0...', {
            oldRole: selectedUser.role,
            newRole: editForm.role,
            user_id: auth0UserId
          });

          // Update role in Auth0 via backend API
          await updateUserRole(auth0UserId, editForm.role);
          
          console.log('✅ SuperAdmin: Role updated successfully in Auth0');
        }

        // Check subscription changes (for User role)
        const subscriptionChanged = editForm.role === 'User' && selectedUser.subscription !== editForm.subscription;
        const statusChanged = editForm.role === 'User' && selectedUser.status !== editForm.status;
        
        // Check if subscription dates have changed (get current dates from backend)
        let datesChanged = false;
        let currentStartDate = '';
        let currentEndDate = '';
        
        if (editForm.role === 'User' && editForm.subscription !== 'Normal Plan') {
          try {
            const currentSubResponse = await FirstStepSubscriptionDetailService.getSubscriptionByUserId(auth0UserId);
            if (currentSubResponse?.subscription_details) {
              const sub = currentSubResponse.subscription_details;
              if (sub.start_date) {
                currentStartDate = typeof sub.start_date === 'string' 
                  ? sub.start_date.split('T')[0] 
                  : new Date(sub.start_date).toISOString().split('T')[0];
              }
              if (sub.end_date) {
                currentEndDate = typeof sub.end_date === 'string' 
                  ? sub.end_date.split('T')[0] 
                  : new Date(sub.end_date).toISOString().split('T')[0];
              }
              
              datesChanged = editForm.subscriptionStartDate !== currentStartDate || 
                            editForm.subscriptionEndDate !== currentEndDate;
            }
          } catch (error) {
            console.warn('⚠️ Could not fetch current subscription dates:', error);
          }
        }
        
        // Update subscription (only for regular users, not admin roles)
        // Update if: subscription changed, status changed, OR dates changed
        if (editForm.role === 'User' && (subscriptionChanged || statusChanged || datesChanged)) {
            console.log('💳 SuperAdmin: Subscription updated, syncing with database...', {
              oldSubscription: selectedUser.subscription,
              newSubscription: editForm.subscription,
              oldStatus: selectedUser.status,
              newStatus: editForm.status,
              oldStartDate: currentStartDate,
              newStartDate: editForm.subscriptionStartDate,
              oldEndDate: currentEndDate,
              newEndDate: editForm.subscriptionEndDate,
              subscriptionChanged,
              statusChanged,
              datesChanged,
              user_id: auth0UserId
            });

            try {
              // If subscription is not Normal Plan and dates are provided, send them
              const startDate = editForm.subscription !== 'Normal Plan' && editForm.subscriptionStartDate 
                ? editForm.subscriptionStartDate 
                : undefined;
              const endDate = editForm.subscription !== 'Normal Plan' && editForm.subscriptionEndDate 
                ? editForm.subscriptionEndDate 
                : undefined;
              
              // Send subscription_status from editForm.status (Account Active toggle)
              await FirstStepSubscriptionDetailService.updateSubscription(
                auth0UserId, 
                editForm.subscription,
                startDate,
                endDate,
                editForm.status // Send subscription_status from Account Active toggle
              );
              console.log('✅ SuperAdmin: Subscription updated successfully in database');
          } catch (subscriptionError: any) {
            console.error('❌ SuperAdmin: Error updating subscription:', subscriptionError);
            setMessageModal({
              open: true,
              type: 'warning',
              title: 'Partial Update Warning',
              message: `Other updates were saved but subscription update failed: ${subscriptionError.message}. Please try updating the subscription again.`,
              onClose: () => setMessageModal(prev => ({ ...prev, open: false }))
            });
          }
        }

        // Assign Application Representative when role is User
        if (editForm.role === 'User' && editForm.applicationRep) {
          try {
            await assignApplicationRepresentative(auth0UserId, editForm.applicationRep);
            console.log('✅ SuperAdmin: Application Representative assigned');
          } catch (repError: any) {
            console.error('❌ SuperAdmin: Error assigning Application Representative:', repError);
            setMessageModal({
              open: true,
              type: 'warning',
              title: 'Partial Update Warning',
              message: `Other updates were saved but assigning Application Representative failed: ${repError.message}.`,
              onClose: () => setMessageModal(prev => ({ ...prev, open: false }))
            });
          }
        }

        // Save payments to backend (for User role)
        if (editForm.role === 'User' && editForm.payments) {
          try {
            console.log('💳 SuperAdmin: Saving payments to backend...', {
              user_id: auth0UserId,
              paymentsCount: editForm.payments.length
            });
            await saveUserPayments(auth0UserId, editForm.payments);
            console.log('✅ SuperAdmin: Payments saved successfully to backend');
          } catch (paymentError: any) {
            console.error('❌ SuperAdmin: Error saving payments:', paymentError);
            setMessageModal({
              open: true,
              type: 'warning',
              title: 'Partial Update Warning',
              message: `Other updates were saved but payments update failed: ${paymentError.message}. Please try updating payments again.`,
              onClose: () => setMessageModal(prev => ({ ...prev, open: false }))
            });
          }
        }

        // Save domain to backend (for User role)
        if (editForm.role === 'User' && editForm.domain !== undefined) {
          try {
            console.log('🌐 SuperAdmin: Saving domain to backend...', {
              user_id: auth0UserId,
              domain: editForm.domain
            });
            const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
            const response = await fetch(`${API_BASE_URL}/firstStep/user/updateProfile`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                user_id: auth0UserId,
                domain: editForm.domain
              })
            });

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
              throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            console.log('✅ SuperAdmin: Domain saved successfully to backend', result);
          } catch (domainError: any) {
            console.error('❌ SuperAdmin: Error saving domain:', domainError);
            setMessageModal({
              open: true,
              type: 'warning',
              title: 'Partial Update Warning',
              message: `Other updates were saved but domain update failed: ${domainError.message}. Please try updating domain again.`,
              onClose: () => setMessageModal(prev => ({ ...prev, open: false }))
            });
          }
        }

        // Save notes to backend (for User role)
        if (editForm.role === 'User' && editForm.notes !== undefined) {
          try {
            console.log('📝 SuperAdmin: Saving notes to backend...', {
              user_id: auth0UserId,
              notes: editForm.notes
            });
            const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
            const response = await fetch(`${API_BASE_URL}/firstStep/user/updateProfile`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                user_id: auth0UserId,
                notes: editForm.notes
              })
            });

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
              throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            console.log('✅ SuperAdmin: Notes saved successfully to backend', result);
          } catch (notesError: any) {
            console.error('❌ SuperAdmin: Error saving notes:', notesError);
            setMessageModal({
              open: true,
              type: 'warning',
              title: 'Partial Update Warning',
              message: `Other updates were saved but notes update failed: ${notesError.message}. Please try updating notes again.`,
              onClose: () => setMessageModal(prev => ({ ...prev, open: false }))
            });
          }
        }

        // Save attachments to backend (for User role)
        if (editForm.role === 'User' && editForm.attachments) {
          try {
            console.log('📎 SuperAdmin: Saving attachments to backend...', {
              user_id: auth0UserId,
              attachmentsCount: editForm.attachments.defaultAttachments.length
            });
            await updateUserAttachments(auth0UserId, editForm.attachments);
            console.log('✅ SuperAdmin: Attachments saved successfully to backend');
          } catch (attachmentError: any) {
            console.error('❌ SuperAdmin: Error saving attachments:', attachmentError);
            setMessageModal({
              open: true,
              type: 'warning',
              title: 'Partial Update Warning',
              message: `Other updates were saved but attachments update failed: ${attachmentError.message}. Please try updating attachments again.`,
              onClose: () => setMessageModal(prev => ({ ...prev, open: false }))
            });
          }
        }

        // Update local Redux state
        const updatedUser = {
          id: selectedUser.id,
          name: editForm.name,
          status: editForm.status, // This comes from subscription_status from backend
          role: editForm.role,
          subscription: editForm.subscription,
          subscriptionStatus: editForm.status, // Keep subscriptionStatus in sync with status
          // Store representative name for display if available
          applicationRep: (() => {
            try {
              const rep = applicationInchargeUsers.find((u: any) => (u.user_id || u.id) === editForm.applicationRep);
              return rep?.name || editForm.applicationRep;
            } catch {
              return editForm.applicationRep;
            }
          })(),
          domain: editForm.domain,
          notes: editForm.notes,
          taskAssignment: editForm.taskAssignment,
          payments: editForm.payments,
          attachments: editForm.attachments
        };
       
        dispatch(updateUser(updatedUser));
        console.log('✅ SuperAdmin: Local state updated:', selectedUser.id, editForm);
        setEditSuccess(true);
        
        // Build success message based on what was updated
        let successTitle = 'User Updated Successfully!';
        let successMessage = '';
        
        if (roleChanged && (subscriptionChanged || statusChanged || datesChanged)) {
          const changes = [];
          if (subscriptionChanged) changes.push('subscription');
          if (statusChanged) changes.push('status');
          if (datesChanged) changes.push('dates');
          successMessage = `Role and subscription ${changes.join(', ')} have been updated successfully. The user must log out and log back in to see the changes.`;
        } else if (roleChanged) {
          successMessage = `User role has been updated to "${editForm.role}". The user must log out and log back in for changes to take effect.`;
        } else if (subscriptionChanged || statusChanged || datesChanged) {
          const changes = [];
          if (subscriptionChanged) changes.push('subscription');
          if (statusChanged) changes.push('status');
          if (datesChanged) changes.push('dates');
          const statusMsg = statusChanged ? ` Account status set to "${editForm.status}".` : '';
          const datesMsg = datesChanged ? ` Subscription dates updated.` : '';
          successMessage = `Subscription ${changes.join(', ')} updated successfully.${statusMsg}${datesMsg} The user must log out and log back in to see changes.`;
        } else {
          successMessage = 'User information has been updated successfully.';
        }
        
        // Show success modal
        setMessageModal({
          open: true,
          type: 'success',
          title: successTitle,
          message: successMessage,
          onClose: () => {
            setMessageModal(prev => ({ ...prev, open: false }));
            // Close edit modal after showing success message
            setTimeout(() => {
              handleCloseEditModal();
            }, 300);
          }
        });
      } catch (error: any) {
        console.error('❌ SuperAdmin: Error updating user:', error);
        setMessageModal({
          open: true,
          type: 'error',
          title: 'Update Failed',
          message: `Error updating user: ${error.message || 'Unknown error'}. Please try again.`,
          onClose: () => setMessageModal(prev => ({ ...prev, open: false }))
        });
      }
    }
  };

  const handleSubscriptionSubmit = () => {
    console.log('Updating subscription for user:', selectedUser?.id, subscriptionForm);
    // Here you would typically send the data to your backend
    alert(`Subscription updated for ${selectedUser?.name}!`);
    handleCloseSubscriptionModal();
  };

  // Helper functions
  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'Super Admin': return <Crown size={16} />;
      case 'Job Collector': return <Briefcase size={16} />;
      case 'Application Incharge': return <UserCheck size={16} />;
      case 'User': return <Users size={16} />;
      default: return <Users size={16} />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Super Admin': return '#9333ea'; // Purple - Super Admin
      case 'Super_Admin': return '#9333ea'; // Purple - Super Admin
      case 'Application Incharge': return '#0ea5e9'; // Sky Blue - Application Incharge
      case 'Application_Incharge': return '#0ea5e9'; // Sky Blue - Application Incharge
      case 'Job Collector': return '#10b981'; // Emerald Green - Job Collector
      case 'Job_Collector': return '#10b981'; // Emerald Green - Job Collector
      case 'User': return '#f59e0b'; // Amber - Regular User
      default: return '#6b7280'; // Gray - Default/Unknown
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'active' ? 'success' : 'error';
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'success';
      case 'overdue': return 'error';
      case 'pending': return 'warning';
      default: return 'default';
    }
  };

  // Get visible banners (not dismissed)
  const visibleBanners = userBanners.filter(banner => !dismissedBanners.has(banner._id));

  const handleDismissBanner = async (bannerId: string) => {
    try {
      const userId = backendUser?.user_id || 
                   backendUser?.id || 
                   backendUser?.sub;
      if (userId) {
        await FirstStepBannerService.dismissBanner(bannerId, userId);
        setDismissedBanners(prev => new Set([...prev, bannerId]));
        // Refresh banners
        const banners = await FirstStepBannerService.getUserBanners(userId);
        setUserBanners(banners || []);
      }
    } catch (error) {
      console.error('Error dismissing banner:', error);
    }
  };

  const getBannerStyles = (bannerType: string) => {
    switch (bannerType) {
      case 'info':
        return {
          topBorderColor: '#2196f3',
          borderColor: 'rgba(33, 150, 243, 0.2)',
          textColor: '#1565c0',
          iconColor: '#2196f3',
          iconBg: 'rgba(33, 150, 243, 0.1)'
        };
      case 'warning':
        return {
          topBorderColor: '#ff9800',
          borderColor: 'rgba(255, 152, 0, 0.2)',
          textColor: '#e65100',
          iconColor: '#ff9800',
          iconBg: 'rgba(255, 152, 0, 0.1)'
        };
      case 'danger':
        return {
          topBorderColor: '#f44336',
          borderColor: 'rgba(244, 67, 54, 0.2)',
          textColor: '#c62828',
          iconColor: '#f44336',
          iconBg: 'rgba(244, 67, 54, 0.1)'
        };
      case 'success':
        return {
          topBorderColor: '#4caf50',
          borderColor: 'rgba(76, 175, 80, 0.2)',
          textColor: '#2e7d32',
          iconColor: '#4caf50',
          iconBg: 'rgba(76, 175, 80, 0.1)'
        };
      default:
        return {
          topBorderColor: '#2196f3',
          borderColor: 'rgba(33, 150, 243, 0.2)',
          textColor: '#1565c0',
          iconColor: '#2196f3',
          iconBg: 'rgba(33, 150, 243, 0.1)'
        };
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
      {/* Banner Overlay Modal - Blocks interaction with dashboard */}
      {!bannersLoading && visibleBanners.length > 0 && (
        <Modal
          open={true}
          onClose={() => {}} // Prevent closing by clicking backdrop unless banner is dismissible
          closeAfterTransition
          slots={{ backdrop: Backdrop }}
          slotProps={{
            backdrop: {
              timeout: 500,
              sx: {
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
              }
            }
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
          }}
        >
          <Box
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside banner
            sx={{
              position: 'relative',
              width: { xs: '95%', sm: '80%', md: '70%' },
              maxWidth: '900px',
              height: { xs: '75vh', sm: '65vh' },
              minHeight: { xs: '300px', sm: '400px' },
              maxHeight: { xs: '90vh', sm: '600px' },
              outline: 'none',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: '100%',
                minHeight: 0,
                borderRadius: 4,
                background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
                animation: `${fadeIn} 0.6s ease-out`,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box sx={{
                width: '100%',
                flex: 1,
                minHeight: 0,
                p: { xs: 2, md: 2.5 },
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto',
                overflowX: 'hidden',
                gap: 2,
                boxSizing: 'border-box',
                '&::-webkit-scrollbar': {
                  display: 'none',
                  width: 0,
                },
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
              }}>
                {visibleBanners.map((banner) => {
                  const styles = getBannerStyles(banner.banner_template_type);
                  
                  return (
                    <Box
                      key={banner._id}
                      sx={{
                        width: '100%',
                        flexShrink: 0,
                        border: `1px solid ${styles.borderColor}`,
                        borderRadius: 3,
                        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                        position: 'relative',
                        overflow: 'hidden',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                        animation: `${fadeIn} 0.6s ease-out`,
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: '4px',
                          background: `linear-gradient(90deg, ${styles.topBorderColor}, ${styles.iconColor})`,
                          borderRadius: '3px 3px 0 0',
                        },
                      }}
                    >
                      <Box sx={{
                        width: '100%',
                        p: { xs: 2, md: 2.5 },
                        display: 'flex',
                        flexDirection: 'column',
                      }}>
                        <Box sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 2,
                          width: '100%',
                          position: 'relative',
                        }}>
                          {/* Icon Circle */}
                          <Box sx={{
                            minWidth: 48,
                            height: 48,
                            borderRadius: '50%',
                            bgcolor: styles.iconBg,
                            border: `2px solid ${styles.iconColor}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}>
                            {banner.banner_template_type === 'danger' ? (
                              <AlertTriangle size={20} color={styles.iconColor} />
                            ) : banner.banner_template_type === 'warning' ? (
                              <AlertTriangle size={20} color={styles.iconColor} />
                            ) : banner.banner_template_type === 'success' ? (
                              <CheckCircle size={20} color={styles.iconColor} />
                            ) : (
                              <Activity size={20} color={styles.iconColor} />
                            )}
                          </Box>
                          
                          {/* Content */}
                          <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                            <Typography
                              variant="h5"
                              sx={{
                                fontFamily: "Rotunda Regular, sans-serif",
                                fontWeight: 700,
                                color: styles.textColor,
                                mb: 1,
                                fontSize: { xs: '1.125rem', md: '1.375rem' },
                                lineHeight: 1.2
                              }}
                            >
                              {banner.banner_title}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                color: styles.textColor,
                                opacity: 0.85,
                                fontSize: { xs: '0.875rem', md: '0.9375rem' },
                                lineHeight: 1.5,
                                fontWeight: 400,
                              }}
                            >
                              {banner.banner_text}
                            </Typography>
                          </Box>
                          
                          {/* Close Button */}
                          {banner.is_clearable && (
                            <IconButton
                              aria-label="close"
                              size="small"
                              onClick={() => handleDismissBanner(banner._id)}
                              sx={{
                                color: styles.textColor,
                                opacity: 0.7,
                                '&:hover': {
                                  opacity: 1,
                                  bgcolor: styles.iconBg,
                                },
                                flexShrink: 0,
                                transition: 'all 0.2s ease',
                                position: 'absolute',
                                top: 4,
                                right: 4,
                              }}
                            >
                              <X size={18} />
                            </IconButton>
                          )}
                        </Box>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Box>
        </Modal>
      )}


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
          Super Admin Dashboard
        </Typography>
        <Typography 
          variant="body1" 
          sx={{ 
            color: theme.palette.text.secondary,
            fontSize: { xs: '0.875rem', sm: '1rem' }
          }}
        >
          Welcome back, {userName}! You have full administrative access to the platform.
        </Typography>
      </Box>

      {/* User Profile Card */}
      <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, sm: 4 }, background: 'white' }}>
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
          Your Profile
        </Typography>
        
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'center', sm: 'flex-start' },
          gap: { xs: 2, sm: 3, md: 4 }, 
          mb: { xs: 3, sm: 4 } 
        }}>
          <Avatar
            sx={{
              width: { xs: 80, sm: 100 },
              height: { xs: 80, sm: 100 },
              border: `4px solid ${theme.palette.primary.main}`,
            }}
            src={backendUser?.picture || backendUser?.avatar}
            alt={userName}
          />
          <Box sx={{ flexGrow: 1, width: { xs: '100%', sm: 'auto' }, textAlign: { xs: 'center', sm: 'left' } }}>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Rotunda Regular, sans-serif",
                color: theme.palette.text.primary,
                fontWeight: 700,
                mb: 1,
                fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' }
              }}
            >
              {userName}
            </Typography>
            <Typography 
              variant="h6" 
              color="text.secondary" 
              sx={{ 
                mb: 2,
                fontSize: { xs: '0.9rem', sm: '1.25rem' },
                wordBreak: 'break-word'
              }}
            >
              {backendUser?.email || 'Super Admin User'}
            </Typography>
            <Box sx={{ 
              display: 'flex', 
              gap: 2, 
              alignItems: 'center', 
              flexWrap: 'wrap',
              justifyContent: { xs: 'center', sm: 'flex-start' }
            }}>
              <Chip 
                label="Super Admin" 
                sx={{
                  background: theme.palette.primary.main,
                  color: 'white',
                  fontWeight: 600,
                  fontSize: { xs: '0.8rem', sm: '0.9rem' }
                }}
              />
            </Box>
          </Box>
        </Box>
      </StyledCard>

      {/* Stats Cards */}
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(6, 1fr)' },
        gap: { xs: 2, sm: 2, md: 3 },
        mb: { xs: 3, sm: 4 }
      }}>
        <StyledCard sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: { xs: 1.5, sm: 2 } }}>
            <Users size={24} color={theme.palette.primary.main} />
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
            {filteredAndSortedUsers.length}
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
            <Star size={24} color="#f59e0b" />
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
            {filteredAndSortedUsers.filter((u: any) => u.subscription === 'Premium Plan').length}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            Premium Users
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: { xs: 1.5, sm: 2 } }}>
            <Shield size={24} color="#3b82f6" />
          </Box>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 700, 
              color: '#3b82f6', 
              mb: 1,
              fontSize: { xs: '1.5rem', sm: '2rem' }
            }}
          >
            {filteredAndSortedUsers.filter((u: any) => u.subscription === 'Essentials').length}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            Essentials Users
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: { xs: 1.5, sm: 2 } }}>
            <Crown size={24} color="#0077b5" />
          </Box>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 700, 
              color: '#0077b5', 
              mb: 1,
              fontSize: { xs: '1.5rem', sm: '2rem' }
            }}
          >
            {filteredAndSortedUsers.filter((u: any) => u.subscription === 'Elite').length}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            Elite Users
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: { xs: 1.5, sm: 2 } }}>
            <CheckCircle size={24} color="#10b981" />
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
            {filteredAndSortedUsers.filter((u: any) => u.status === 'active').length}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            Active Users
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
            {filteredAndSortedUsers.filter((u: any) => u.paymentStatus === 'overdue').length}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            Overdue Payments
          </Typography>
        </StyledCard>
      </Box>

      {/* Users Table */}
      <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, sm: 4 } }}>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between', 
          alignItems: { xs: 'flex-start', sm: 'center' }, 
          mb: { xs: 2, sm: 3 },
          gap: { xs: 2, sm: 0 }
        }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              fontWeight: 700,
              fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' }
            }}
          >
            User Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<UserPlus size={16} />}
            sx={{
              background: theme.palette.primary.main,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              '&:hover': { background: theme.palette.primary.dark }
            }}
          >
            Add New User
          </Button>
        </Box>

        {/* Search and Filters */}
        <Box sx={{ mb: { xs: 2, sm: 3 }, p: { xs: 2, sm: 3 }, background: '#f8fafc', borderRadius: 2 }}>
          <Typography 
            variant="h6" 
            sx={{ 
              mb: { xs: 1.5, sm: 2 }, 
              fontWeight: 600, 
              color: theme.palette.text.primary,
              fontSize: { xs: '1rem', sm: '1.25rem' }
            }}
          >
            <Search size={20} style={{ marginRight: 8, verticalAlign: 'middle' }} />
            Search & Filters
          </Typography>
          
          {/* Search Bar for Name and Email */}
          <Box sx={{ mb: { xs: 2, sm: 3 } }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} />
                  </InputAdornment>
                ),
              }}
              sx={{ 
                '& .MuiOutlinedInput-root': { 
                  borderRadius: 2,
                  backgroundColor: 'white',
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                },
                '& .MuiInputLabel-root': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }
              }}
            />
          </Box>

          {/* Filter Dropdowns */}
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
            gap: { xs: 1.5, sm: 2 }, 
            mb: { xs: 1.5, sm: 2 } 
          }}>
            <StyledFormControl fullWidth size="small">
              <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Subscription</InputLabel>
              <StyledSelect
                value={filters.subscription}
                label="Subscription"
                onChange={(e) => handleFilterChange('subscription', e.target.value as string)}
                sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
              >
                <MenuItem value="" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>All Subscriptions</MenuItem>
                <MenuItem value="Normal Plan" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Normal</MenuItem>
                <MenuItem value="Essentials" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Essentials</MenuItem>
                <MenuItem value="Elite" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Elite</MenuItem>
                <MenuItem value="Premium Plan" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Premium</MenuItem>
                <MenuItem value="N/A" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>FirstStep-Internal</MenuItem>
              </StyledSelect>
            </StyledFormControl>
            <StyledFormControl fullWidth size="small">
              <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Status</InputLabel>
              <StyledSelect
                value={filters.status}
                label="Status"
                onChange={(e) => handleFilterChange('status', e.target.value as string)}
                sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
              >
                <MenuItem value="" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>All Status</MenuItem>
                <MenuItem value="active" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Active</MenuItem>
                <MenuItem value="inactive" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Inactive</MenuItem>
              </StyledSelect>
            </StyledFormControl>
          </Box>

          {/* Clear Buttons */}
          <Box sx={{ display: 'flex', gap: { xs: 1.5, sm: 2 }, alignItems: 'center' }}>
            
            <Button
              variant="outlined"
              onClick={() => dispatch(clearFilters())}
              disabled={!filters.role && !filters.subscription && !filters.status}
              sx={{ 
                height: { xs: '36px', sm: '40px' },
                minWidth: { xs: '100%', sm: '120px' },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                px: { xs: 2, sm: 3 },
                borderColor: theme.palette.grey[400],
                color: theme.palette.text.primary,
                '&:hover': { borderColor: theme.palette.primary.main },
                '&:disabled': {
                  borderColor: theme.palette.grey[300],
                  color: theme.palette.text.disabled
                }
              }}
            >
              Clear Filters
            </Button>
          </Box>

          {/* Results Summary */}
          {(searchTerm || filters.role || filters.subscription || filters.status) && (
            <Typography 
              variant="body2" 
              sx={{ 
                mt: { xs: 1.5, sm: 2 }, 
                color: theme.palette.text.secondary,
                fontSize: { xs: '0.875rem', sm: '1rem' }
              }}
            >
              Showing {filteredAndSortedUsers.length} of {users.length} users
              {searchTerm && ` matching "${searchTerm}"`}
              {(filters.role || filters.subscription || filters.status) && ' with selected filters'}
            </Typography>
          )}
        </Box>

        {/* Error State */}
        {!usersLoading && usersError && (
          <Alert severity="error" sx={{ mb: { xs: 2, sm: 2 } }}>
            <AlertTitle sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Error Loading Users</AlertTitle>
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              {usersError}
            </Typography>
          </Alert>
        )}

        {/* Loading State */}
        {(usersLoading || isLoadingSubscriptions) && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: { xs: 6, sm: 8 } }}>
            <CircularProgress 
              size={60} 
              thickness={4}
              sx={{ 
                color: theme.palette.primary.main,
                mb: { xs: 2, sm: 3 }
              }} 
            />
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 600, 
                color: theme.palette.text.primary, 
                mb: 1,
                fontSize: { xs: '1rem', sm: '1.25rem' }
              }}
            >
              {usersLoading ? 'Loading users...' : 'Loading subscriptions...'}
            </Typography>
            <Typography 
              variant="body2" 
              color="text.secondary"
              sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
            >
              {usersLoading ? 'Fetching user data from the server' : 'Fetching subscription details'}
            </Typography>
          </Box>
        )}

        {/* Users Table */}
        {!usersLoading && !isLoadingSubscriptions && !usersError && (
          <TableContainer 
            component={Paper} 
            sx={{ 
              borderRadius: 2, 
              overflow: 'auto',
              maxHeight: { xs: '400px', sm: '500px', md: '600px' },
              '& .MuiTable-root': {
                minWidth: { xs: '1000px', sm: 650 }
              }
            }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ background: theme.palette.grey[50] }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>User</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Role</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Subscription</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>Payment</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    <TableSortLabel
                      active={sortConfig?.key === 'lastLogin'}
                      direction={sortConfig?.key === 'lastLogin' ? sortConfig.direction : 'asc'}
                      onClick={() => handleSort('lastLogin')}
                      sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                    >
                      Last Login
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    <TableSortLabel
                      active={sortConfig?.key === 'signupDate'}
                      direction={sortConfig?.key === 'signupDate' ? sortConfig.direction : 'asc'}
                      onClick={() => handleSort('signupDate')}
                    >
                      Signup Date
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAndSortedUsers.map((user: any) => (
                <TableRow key={user.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar 
                        src={user.avatar} 
                        sx={{ 
                          width: 40, 
                          height: 40,
                          cursor: 'pointer',
                          transition: 'transform 0.2s ease-in-out',
                          '&:hover': {
                            transform: 'scale(1.1)',
                            boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
                          }
                        }}
                        onClick={createEditUserHandler(user)}
                      />
                      <Box>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontWeight: 600, 
                            cursor: 'pointer',
                            color: theme.palette.primary.main,
                            '&:hover': { textDecoration: 'underline' }
                          }}
                          onClick={createEditUserHandler(user)}
                        >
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
                      icon={getRoleIcon(user.role)}
                      label={user.role}
                      size="small"
                      sx={{
                        background: getRoleColor(user.role),
                        color: 'white',
                        fontWeight: 500
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    {user.subscription === 'N/A' ? (
                      <Chip
                        label="N/A"
                        size="small"
                        color="default"
                        variant="outlined"
                        sx={{
                          fontWeight: 500,
                          minWidth: '90px'
                        }}
                      />
                    ) : (
                      <Chip
                        label={user.subscription || 'No Subscription'}
                        size="small"
                        color={
                          user.subscription === 'Premium Plan'  ? 'primary' :
                          user.subscription === 'Essentials' ? 'success' :
                          user.subscription === 'Elite' ? 'info' :
                          user.subscription === 'Normal Plan' ? 'default' :
                          'error'
                        }
                        variant="filled"
                        sx={{
                          fontWeight: 500,
                          minWidth: '90px'
                        }}
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={user.status === 'active' ? 'Active' : 'Inactive'}
                      size="small"
                      color={getStatusColor(user.status)}
                      sx={{ fontWeight: 500 }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {user.role === 'User' ? (
                        <>
                      <Chip
                        label={user.paymentStatus}
                        size="small"
                        color={getPaymentStatusColor(user.paymentStatus)}
                      />
                      {user.amountPaid > 0 && (
                        <Typography variant="caption" color="text.secondary">
                          ${user.amountPaid}
                        </Typography>
                          )}
                        </>
                      ) : (
                        <Chip
                          label="N/A"
                          size="small"
                          color="default"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {new Date(user.lastLogin).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {new Date(user.joinDate).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                      <Tooltip title="Edit User">
                        <IconButton
                          size="small"
                          onClick={createEditUserHandler(user)}
                          sx={{ color: theme.palette.primary.main }}
                        >
                          <Edit size={16} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Note">
                        <IconButton
                          size="small"
                          onClick={async () => {
                            setNotesUser(user);
                            // Fetch existing notes from backend to append new notes
                            try {
                              const userId = user.user_id || user.id;
                              const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
                              const response = await fetch(`${API_BASE_URL}/firstStep/user/getById`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ user_id: userId })
                              });
                              
                              if (response.ok) {
                                const result = await response.json();
                                const existingNotes = result?.notes || user.notes || '';
                                // Pre-fill with existing notes so user can add new notes below
                                setNotes(existingNotes);
                              } else {
                                setNotes(user.notes || '');
                              }
                            } catch (error) {
                              console.warn('Could not fetch notes from backend, using local:', error);
                              setNotes(user.notes || '');
                            }
                            setIsNotesModalOpen(true);
                          }}
                          sx={{ color: theme.palette.warning.main }}
                        >
                          <FileText size={16} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        )}
      </StyledCard>

      {/* Enhanced Edit User Modal */}
      <Dialog
        open={isEditModalOpen}
        onClose={handleCloseEditModal}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            maxHeight: { xs: '95vh', sm: '90vh' },
            m: { xs: 1, sm: 2 }
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2,
          fontSize: { xs: '1.25rem', sm: '1.5rem' },
          px: { xs: 2, sm: 3 }
        }}>
          Edit User: {selectedUser?.name}
        </DialogTitle>
        <DialogContent sx={{ maxHeight: { xs: 'calc(95vh - 180px)', sm: '70vh' }, overflow: 'auto', px: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            {editSuccess && (
              <Alert severity="success" sx={{ mb: 2, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                <AlertTitle sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>Success!</AlertTitle>
                User {selectedUser?.name} updated successfully!
              </Alert>
            )}
            {/* User Information Section */}
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<ChevronDown />}>
                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                  User Information
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 1, sm: 2 } }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(auto-fit, minmax(300px, 1fr))' }, gap: { xs: 2, sm: 3 } }}>
                  <StyledTextField
                    fullWidth
                    label="Name"
                    value={editForm.name}
                    onChange={createFormFieldUpdater('name', setEditForm)}
                    disabled={editForm.status === 'inactive'}
                    sx={getConditionalDisabledStyles(theme, editForm.status === 'inactive')}
                    error={!!validationErrors.name}
                    helperText={validationErrors.name}
                    required
                  />
                  <StyledTextField
                    fullWidth
                    label="Email"
                    value={editForm.email}
                    disabled
                    sx={getDisabledFieldStyles(theme)}
                  />
                  <StyledTextField
                    fullWidth
                    label="Signup Date"
                    value={editForm.signupDate}
                    disabled
                    sx={getDisabledFieldStyles(theme)}
                  />
                  <StyledTextField
                    fullWidth
                    label="Last Login Date"
                    value={editForm.lastLoginDate}
                    disabled
                    sx={getDisabledFieldStyles(theme)}
                  />
            <StyledFormControl fullWidth error={!!validationErrors.role}>
              <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Role *</InputLabel>
              <StyledSelect
                value={editForm.role}
                label="Role *"
                onChange={createSelectFieldUpdater('role', setEditForm)}
                disabled={editForm.status === 'inactive'}
                sx={{
                  ...getConditionalDisabledStyles(theme, editForm.status === 'inactive'),
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }}
              >
                      <MenuItem value="User" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>User</MenuItem>
                      <MenuItem value="Job Collector" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Job Collector</MenuItem>
                      <MenuItem value="Application Incharge" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Application Incharge</MenuItem>
                      <MenuItem value="Super Admin" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Super Admin</MenuItem>
              </StyledSelect>
              {validationErrors.role && (
                <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                  {validationErrors.role}
                </Typography>
              )}
            </StyledFormControl>
            {editForm.role === 'User' ? (
              <>
                <StyledFormControl fullWidth error={!!validationErrors.subscription}>
                  <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Subscription *</InputLabel>
                  <StyledSelect
                    value={editForm.subscription}
                    label="Subscription *"
                    onChange={handleSubscriptionChange}
                    disabled={editForm.status === 'inactive'}
                    sx={{
                      ...getConditionalDisabledStyles(theme, editForm.status === 'inactive'),
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}
                  >
                          <MenuItem value="Normal Plan" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Normal</MenuItem>
                          <MenuItem value="Essentials" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Essentials</MenuItem>
                          <MenuItem value="Elite" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Elite</MenuItem>
                          <MenuItem value="Premium Plan" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Premium</MenuItem>
                  </StyledSelect>
                  {validationErrors.subscription && (
                    <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                      {validationErrors.subscription}
                    </Typography>
                  )}
                </StyledFormControl>
                {/* Show subscription dates only when changing from Normal Plan to other plans */}
                {editForm.role === 'User' && editForm.subscription && editForm.subscription !== 'Normal Plan' && (
                  <>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <DatePicker
                        label="Subscription Start Date *"
                        value={editForm.subscriptionStartDate ? new Date(editForm.subscriptionStartDate) : null}
                        onChange={(date) => {
                          if (date) {
                            const startDate = date instanceof Date ? date.toISOString().split('T')[0] : '';
                            if (startDate) {
                              const endDate = calculateSubscriptionEndDate(startDate);
                              setEditForm((prev: any) => ({
                                ...prev,
                                subscriptionStartDate: startDate,
                                subscriptionEndDate: endDate
                              }));
                            }
                          } else {
                            setEditForm((prev: any) => ({
                              ...prev,
                              subscriptionStartDate: '',
                              subscriptionEndDate: ''
                            }));
                          }
                        }}
                        disabled={editForm.status === 'inactive'}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            error: !!validationErrors.subscriptionStartDate,
                            helperText: validationErrors.subscriptionStartDate,
                            sx: {
                              ...getDatePickerStyles,
                              ...(editForm.status === 'inactive' ? getConditionalDisabledStyles(theme, true) : {})
                            }
                          }
                        }}
                      />
                    </LocalizationProvider>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <DatePicker
                        label="Subscription End Date *"
                        value={editForm.subscriptionEndDate ? new Date(editForm.subscriptionEndDate) : null}
                        onChange={(date) => {
                          if (date) {
                            const endDate = date instanceof Date ? date.toISOString().split('T')[0] : '';
                            setEditForm((prev: any) => ({
                              ...prev,
                              subscriptionEndDate: endDate
                            }));
                          } else {
                            setEditForm((prev: any) => ({
                              ...prev,
                              subscriptionEndDate: ''
                            }));
                          }
                        }}
                        disabled={editForm.status === 'inactive'}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            required: true,
                            error: !!validationErrors.subscriptionEndDate,
                            helperText: validationErrors.subscriptionEndDate,
                            sx: {
                              ...getDatePickerStyles,
                              ...(editForm.status === 'inactive' ? getConditionalDisabledStyles(theme, true) : {})
                            }
                          }
                        }}
                      />
                      
                    </LocalizationProvider>
                  </>
                )}
              </>
            ) : (
              <StyledTextField
                fullWidth
                label="Subscription"
                value="N/A"
                disabled
                sx={getDisabledFieldStyles(theme)}
              />
            )}
                  {editForm.role === 'User' ? (
                    <StyledFormControl
                      fullWidth
                      disabled={editForm.status === 'inactive'}
                      error={!!validationErrors.applicationRep}
                      required
                    >
                      <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Application Representative</InputLabel>
                      <StyledSelect
                        value={editForm.applicationRep}
                        onChange={createSelectFieldUpdater('applicationRep', setEditForm)}
                        label="Application Representative"
                        sx={{
                          ...getConditionalDisabledStyles(theme, editForm.status === 'inactive'),
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        }}
                      >
                        {isLoadingApplicationIncharge ? (
                          <MenuItem disabled>
                            <CircularProgress size={20} sx={{ mr: 1 }} />
                            Loading users...
                          </MenuItem>
                        ) : applicationInchargeUsers.length > 0 ? (
                          applicationInchargeUsers.map((user) => (
                            <MenuItem key={user.id || user.user_id} value={user.user_id || user.id} sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                              {user.name} ({user.email})
                            </MenuItem>
                          ))
                        ) : (
                          <MenuItem disabled>
                            No Application Incharge users found
                          </MenuItem>
                        )}
                      </StyledSelect>
                      {validationErrors.applicationRep && (
                        <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                          {validationErrors.applicationRep}
                        </Typography>
                      )}
                    </StyledFormControl>
                  ) : (
                    <StyledTextField
                      fullWidth
                      label="Application Representative"
                      value="N/A"
                      disabled
                      sx={getDisabledFieldStyles(theme)}
                    />
                  )}
                  {editForm.role === 'User' ? (
                    <StyledTextField
                      fullWidth
                      label="Domain"
                      value={editForm.domain}
                      onChange={createFormFieldUpdater('domain', setEditForm)}
                      disabled={editForm.status === 'inactive'}
                      sx={getConditionalDisabledStyles(theme, editForm.status === 'inactive')}
                      placeholder="Enter domain(s) - separate multiple domains with commas"
                      error={!!validationErrors.domain}
                      helperText={validationErrors.domain}
                      required
                    />
                  ) : (
                    <StyledTextField
                      fullWidth
                      label="Domain"
                      value="N/A"
                      disabled
                      sx={getDisabledFieldStyles(theme)}
                    />
                  )}
                  <Box sx={{ gridColumn: '1 / -1' }}>
            <FormControlLabel
              control={
                <Switch
                  checked={editForm.status === 'active'}
                  onChange={(e) => setEditForm(prev => ({ 
                    ...prev, 
                    status: e.target.checked ? 'active' : 'inactive' 
                  }))}
                  disabled={editForm.role !== 'User'}
                />
              }
              label={<Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Account Active</Typography>}
            />
                  </Box>
                </Box>
              </AccordionDetails>
            </Accordion>

            {/* Payments Section - Only show for User role */}
            {editForm.role === 'User' && (
              <Accordion>
                <AccordionSummary expandIcon={<ChevronDown />}>
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    Payments ({editForm.payments.length}/4)
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ px: { xs: 1, sm: 2 } }}>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                      Total: ${calculateTotalPayments()}
                    </Typography>
                    
                    {/* Existing Payments */}
                    {editForm.payments.length > 0 && (
                      <List sx={{ mb: 3 }}>
                        {editForm.payments.map((payment) => {
                          // Ensure payment has all required fields with defaults
                          const paymentType = payment.type || 'N/A';
                          const paymentDate = payment.date ? new Date(payment.date).toLocaleDateString() : 'N/A';
                          const paymentAmount = payment.amount || 0;
                          const paymentAttachment = payment.attachment || '';
                          
                          return (
                            <ListItem key={payment.id || Date.now()} sx={{ border: '1px solid #e0e0e0', borderRadius: 2, mb: 1 }}>
                              <ListItemText
                                primary={`${paymentType} - $${paymentAmount.toFixed(2)}`}
                                secondary={`Date: ${paymentDate}${paymentAttachment ? ` | Attachment: ${paymentAttachment}` : ''}`}
                              />
                            <ListItemSecondaryAction>
                              <Tooltip title="Remove Payment">
                                <IconButton
                                  edge="end"
                                  onClick={() => {
                                    const paymentId = payment.id;
                                    if (paymentId) {
                                      handleRemovePayment(paymentId);
                                    } else {
                                      alert('Error: Payment ID not found. Please refresh and try again.');
                                    }
                                  }}
                                  sx={{ color: theme.palette.error.main }}
                                >
                                  <Trash2 size={16} />
                                </IconButton>
                              </Tooltip>
                            </ListItemSecondaryAction>
                          </ListItem>
                          );
                        })}
                      </List>
                    )}

                    {/* Add Payment Form */}
                    {editForm.payments.length < 4 && (
                      <Box sx={{ p: { xs: 1.5, sm: 2 }, border: '1px dashed #ccc', borderRadius: 2 }}>
                        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                          Add Payment
                        </Typography>
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(auto-fit, minmax(200px, 1fr))' }, gap: { xs: 1.5, sm: 2 } }}>
                          <LocalizationProvider dateAdapter={AdapterDateFns}>
                            <DatePicker
                              label="Date"
                              value={newPayment.date ? new Date(newPayment.date) : null}
                              onChange={(date) => setNewPayment(prev => ({ 
                                ...prev, 
                                date: date ? date.toISOString().split('T')[0] : '' 
                              }))}
                              slotProps={{
                                textField: {
                                  fullWidth: true,
                                  size: 'small',
                                  sx: getDatePickerStyles()
                                }
                              }}
                            />
                          </LocalizationProvider>
                          <FormControl fullWidth size="small">
                            <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Payment Type</InputLabel>
                            <Select
                              value={newPayment.type}
                              label="Payment Type"
                              onChange={(e) => setNewPayment(prev => ({ ...prev, type: e.target.value }))}
                              sx={{
                                ...getDatePickerStyles(),
                                fontSize: { xs: '0.875rem', sm: '1rem' }
                              }}
                            >
                              <MenuItem value="UPI" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>UPI</MenuItem>
                              <MenuItem value="Credit Card" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Credit Card</MenuItem>
                              <MenuItem value="Net Banking" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Net Banking</MenuItem>
                              <MenuItem value="Digital Wallet" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Digital Wallet</MenuItem>
                              <MenuItem value="Cash" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Cash</MenuItem>
              </Select>
            </FormControl>
                          <TextField
                            fullWidth
                            size="small"
                            type="number"
                            label="Amount"
                            value={newPayment.amount}
                            onChange={(e) => setNewPayment(prev => ({ ...prev, amount: e.target.value }))}
                            sx={getDatePickerStyles()}
                          />
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, flexWrap: 'wrap' }}>
                            <input
                              type="file"
                              accept=".pdf,.png,.jpg,.jpeg"
                              onChange={(e) => setNewPayment(prev => ({ 
                                ...prev, 
                                attachment: e.target.files?.[0] || null 
                              }))}
                              style={{ display: 'none' }}
                              id="payment-attachment"
                            />
                            <label htmlFor="payment-attachment">
                              <Button
                                variant="outlined"
                                component="span"
                                size="small"
                                startIcon={<Upload size={14} />}
                                sx={{ 
                                  borderRadius: 2,
                                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                                  px: { xs: 1, sm: 1.5 }
                                }}
                              >
                                Attachment
                              </Button>
                            </label>
                            <Button
                              variant="contained"
                              size="small"
                              onClick={handleAddPayment}
                              disabled={!newPayment.date || !newPayment.type || !newPayment.amount}
                              sx={{ 
                                borderRadius: 2,
                                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                                minWidth: { xs: 'auto', sm: 40 }
                              }}
                            >
                              <Plus size={14} />
                            </Button>
                          </Box>
                        </Box>
                      </Box>
                    )}
                  </Box>
                </AccordionDetails>
              </Accordion>
            )}

            {/* Notes Section - Only show for User role */}
            {editForm.role === 'User' && (
              <Accordion>
                <AccordionSummary expandIcon={<ChevronDown />}>
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    Notes
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ px: { xs: 1, sm: 2 } }}>
                  <Box sx={{ mb: 2 }}>
                    <TextField
                      fullWidth
                      multiline
                      rows={6}
                      label="Saved Notes"
                      value={editForm.notes}
                      onChange={(e) => setEditForm(prev => ({ ...prev, notes: e.target.value }))}
                      disabled={editForm.status === 'inactive'}
                      placeholder="No notes saved for this user"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          ...(editForm.status === 'inactive' ? getConditionalDisabledStyles(theme, true) : {})
                        },
                        '& .MuiInputLabel-root': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        },
                        '& .MuiInputBase-input': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        }
                      }}
                      InputProps={{
                        readOnly: false
                      }}
                    />
                    {!editForm.notes && (
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                        Add notes about this user that will be saved and displayed here
                      </Typography>
                    )}
                  </Box>
                </AccordionDetails>
              </Accordion>
            )}

            {/* Attachments Section - Only show for User role */}
            {editForm.role === 'User' && (
            <Accordion>
              <AccordionSummary expandIcon={<ChevronDown />}>
                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                  Attachments
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 1, sm: 2 } }}>
                <Box sx={{ mb: 3 }}>
                  {/* Upload Status Summary */}
                  <Box sx={{ mb: 3, p: { xs: 1.5, sm: 2 }, backgroundColor: '#f0f9ff', borderRadius: 2, border: '1px solid #0ea5e9' }}>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: '#0369a1', fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                      📊 Upload Status Summary
                    </Typography>
                    <Box sx={{ display: 'flex', gap: { xs: 1.5, sm: 3 }, flexWrap: 'wrap' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: { xs: 10, sm: 12 }, height: { xs: 10, sm: 12 }, backgroundColor: '#10b981', borderRadius: '50%' }}></Box>
                        <Typography variant="body2" sx={{ color: '#065f46', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          <strong>{editForm.attachments.defaultAttachments.filter(a => a.isUploaded).length}</strong> Uploaded
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: { xs: 10, sm: 12 }, height: { xs: 10, sm: 12 }, backgroundColor: '#f59e0b', borderRadius: '50%' }}></Box>
                        <Typography variant="body2" sx={{ color: '#92400e', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          <strong>{editForm.attachments.defaultAttachments.filter(a => !a.isUploaded).length}</strong> Pending
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: { xs: 10, sm: 12 }, height: { xs: 10, sm: 12 }, backgroundColor: '#3b82f6', borderRadius: '50%' }}></Box>
                        <Typography variant="body2" sx={{ color: '#1e40af', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          <strong>{editForm.attachments.additionalDocuments.length}</strong> Additional Documents
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  {/* Default Attachments */}
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: theme.palette.primary.main, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    Default Attachments (Required)
                  </Typography>
                  
                  {/* Individual Attachment Fields */}
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(auto-fit, minmax(300px, 1fr))' }, gap: { xs: 2, sm: 3 }, mb: 3 }}>
                    {/* Initial Resume */}
                    <Box sx={{ p: { xs: 2, sm: 3 }, border: '1px solid #e0e0e0', borderRadius: 2, backgroundColor: '#fafafa' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        📄 Initial Resume
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<Upload size={18} />}
                          onClick={() => {
                            const attachment = editForm.attachments.defaultAttachments.find(a => a.title === 'Initial Resume');
                            if (attachment) {
                              handleAttachmentFileUpload(attachment.id, true);
                            }
                          }}
                          sx={{ 
                            borderRadius: 2,
                            py: 1.5,
                            textTransform: 'none',
                            justifyContent: 'flex-start',
                            borderColor: theme.palette.primary.main,
                            color: theme.palette.primary.main,
                            '&:hover': {
                              borderColor: theme.palette.primary.dark,
                              backgroundColor: theme.palette.primary.light + '10'
                            }
                          }}
                        >
                          {editForm.attachments.defaultAttachments.find(a => a.title === 'Initial Resume')?.fileName || 'Upload'}
                        </Button>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <FormControlLabel
              control={
                <Switch
                                checked={editForm.attachments.defaultAttachments.find(a => a.title === 'Initial Resume')?.isUploaded || false}
                                onChange={(e) => {
                                  const attachment = editForm.attachments.defaultAttachments.find(a => a.title === 'Initial Resume');
                                  if (attachment) {
                                    handleToggleAttachmentStatus(attachment.id, true, e.target.checked);
                                  }
                                }}
                                size="small"
                              />
                            }
                            label="Uploaded"
                          />
                          <Chip
                            label={editForm.attachments.defaultAttachments.find(a => a.title === 'Initial Resume')?.isUploaded ? 'Uploaded' : 'Pending'}
                            size="small"
                            color={editForm.attachments.defaultAttachments.find(a => a.title === 'Initial Resume')?.isUploaded ? 'success' : 'warning'}
                            variant="outlined"
                          />
                        </Box>
                      </Box>
                    </Box>

                    {/* Welcome Letter */}
                    <Box sx={{ p: 3, border: '1px solid #e0e0e0', borderRadius: 2, backgroundColor: '#fafafa' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                        📧 Welcome Letter
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<Upload size={18} />}
                          onClick={() => {
                            const attachment = editForm.attachments.defaultAttachments.find(a => a.title === 'Welcome Letter');
                            if (attachment) {
                              handleAttachmentFileUpload(attachment.id, true);
                            }
                          }}
                          sx={{ 
                            borderRadius: 2,
                            py: 1.5,
                            textTransform: 'none',
                            justifyContent: 'flex-start',
                            borderColor: theme.palette.primary.main,
                            color: theme.palette.primary.main,
                            '&:hover': {
                              borderColor: theme.palette.primary.dark,
                              backgroundColor: theme.palette.primary.light + '10'
                            }
                          }}
                        >
                          {editForm.attachments.defaultAttachments.find(a => a.title === 'Welcome Letter')?.fileName || 'Upload'}
                        </Button>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <FormControlLabel
                            control={
                              <Switch
                                checked={editForm.attachments.defaultAttachments.find(a => a.title === 'Welcome Letter')?.isUploaded || false}
                                onChange={(e) => {
                                  const attachment = editForm.attachments.defaultAttachments.find(a => a.title === 'Welcome Letter');
                                  if (attachment) {
                                    handleToggleAttachmentStatus(attachment.id, true, e.target.checked);
                                  }
                                }}
                                size="small"
                              />
                            }
                            label="Uploaded"
                          />
                          <Chip
                            label={editForm.attachments.defaultAttachments.find(a => a.title === 'Welcome Letter')?.isUploaded ? 'Uploaded' : 'Pending'}
                            size="small"
                            color={editForm.attachments.defaultAttachments.find(a => a.title === 'Welcome Letter')?.isUploaded ? 'success' : 'warning'}
                            variant="outlined"
                          />
                        </Box>
                      </Box>
                    </Box>

                    {/* Terms & Conditions */}
                    <Box sx={{ p: 3, border: '1px solid #e0e0e0', borderRadius: 2, backgroundColor: '#fafafa' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                        📋 Terms & Conditions
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<Upload size={18} />}
                          onClick={() => {
                            const attachment = editForm.attachments.defaultAttachments.find(a => a.title === 'Terms & Conditions');
                            if (attachment) {
                              handleAttachmentFileUpload(attachment.id, true);
                            }
                          }}
                          sx={{ 
                            borderRadius: 2,
                            py: 1.5,
                            textTransform: 'none',
                            justifyContent: 'flex-start',
                            borderColor: theme.palette.primary.main,
                            color: theme.palette.primary.main,
                            '&:hover': {
                              borderColor: theme.palette.primary.dark,
                              backgroundColor: theme.palette.primary.light + '10'
                            }
                          }}
                        >
                          {editForm.attachments.defaultAttachments.find(a => a.title === 'Terms & Conditions')?.fileName || 'Upload'}
                        </Button>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <FormControlLabel
                            control={
                              <Switch
                                checked={editForm.attachments.defaultAttachments.find(a => a.title === 'Terms & Conditions')?.isUploaded || false}
                                onChange={(e) => {
                                  const attachment = editForm.attachments.defaultAttachments.find(a => a.title === 'Terms & Conditions');
                                  if (attachment) {
                                    handleToggleAttachmentStatus(attachment.id, true, e.target.checked);
                                  }
                                }}
                                size="small"
                              />
                            }
                            label="Uploaded"
                          />
                          <Chip
                            label={editForm.attachments.defaultAttachments.find(a => a.title === 'Terms & Conditions')?.isUploaded ? 'Uploaded' : 'Pending'}
                            size="small"
                            color={editForm.attachments.defaultAttachments.find(a => a.title === 'Terms & Conditions')?.isUploaded ? 'success' : 'warning'}
                            variant="outlined"
                          />
                        </Box>
                      </Box>
                    </Box>

                    {/* Invoice */}
                    <Box sx={{ p: 3, border: '1px solid #e0e0e0', borderRadius: 2, backgroundColor: '#fafafa' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                        💰 Invoice
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<Upload size={18} />}
                          onClick={() => {
                            const attachment = editForm.attachments.defaultAttachments.find(a => a.title === 'Invoice');
                            if (attachment) {
                              handleAttachmentFileUpload(attachment.id, true);
                            }
                          }}
                          sx={{ 
                            borderRadius: 2,
                            py: 1.5,
                            textTransform: 'none',
                            justifyContent: 'flex-start',
                            borderColor: theme.palette.primary.main,
                            color: theme.palette.primary.main,
                            '&:hover': {
                              borderColor: theme.palette.primary.dark,
                              backgroundColor: theme.palette.primary.light + '10'
                            }
                          }}
                        >
                          {editForm.attachments.defaultAttachments.find(a => a.title === 'Invoice')?.fileName || 'Upload'}
                        </Button>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <FormControlLabel
                            control={
                              <Switch
                                checked={editForm.attachments.defaultAttachments.find(a => a.title === 'Invoice')?.isUploaded || false}
                                onChange={(e) => {
                                  const attachment = editForm.attachments.defaultAttachments.find(a => a.title === 'Invoice');
                                  if (attachment) {
                                    handleToggleAttachmentStatus(attachment.id, true, e.target.checked);
                                  }
                                }}
                                size="small"
                              />
                            }
                            label="Uploaded"
                          />
                          <Chip
                            label={editForm.attachments.defaultAttachments.find(a => a.title === 'Invoice')?.isUploaded ? 'Uploaded' : 'Pending'}
                            size="small"
                            color={editForm.attachments.defaultAttachments.find(a => a.title === 'Invoice')?.isUploaded ? 'success' : 'warning'}
                            variant="outlined"
                          />
                        </Box>
                      </Box>
                    </Box>

                    {/* Client Submitted Intake Form */}
                    <Box sx={{ p: 3, border: '1px solid #e0e0e0', borderRadius: 2, backgroundColor: '#fafafa' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>
                        📝Intake Form
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<Upload size={18} />}
                          onClick={() => {
                            const attachment = editForm.attachments.defaultAttachments.find(a => a.title === 'Client Submitted Intake Form');
                            if (attachment) {
                              handleAttachmentFileUpload(attachment.id, true);
                            }
                          }}
                          sx={{ 
                            borderRadius: 2,
                            py: 1.5,
                            textTransform: 'none',
                            justifyContent: 'flex-start',
                            borderColor: theme.palette.primary.main,
                            color: theme.palette.primary.main,
                            '&:hover': {
                              borderColor: theme.palette.primary.dark,
                              backgroundColor: theme.palette.primary.light + '10'
                            }
                          }}
                        >
                          {editForm.attachments.defaultAttachments.find(a => a.title === 'Client Submitted Intake Form')?.fileName || 'Upload'}
                        </Button>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <FormControlLabel
                            control={
                              <Switch
                                checked={editForm.attachments.defaultAttachments.find(a => a.title === 'Client Submitted Intake Form')?.isUploaded || false}
                                onChange={(e) => {
                                  const attachment = editForm.attachments.defaultAttachments.find(a => a.title === 'Client Submitted Intake Form');
                                  if (attachment) {
                                    handleToggleAttachmentStatus(attachment.id, true, e.target.checked);
                                  }
                                }}
                                size="small"
                              />
                            }
                            label="Uploaded"
                          />
                          <Chip
                            label={editForm.attachments.defaultAttachments.find(a => a.title === 'Client Submitted Intake Form')?.isUploaded ? 'Uploaded' : 'Pending'}
                            size="small"
                            color={editForm.attachments.defaultAttachments.find(a => a.title === 'Client Submitted Intake Form')?.isUploaded ? 'success' : 'warning'}
                            variant="outlined"
                          />
                        </Box>
                      </Box>
                    </Box>
                  </Box>

                
                  {/* Additional Documents */}
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: theme.palette.primary.main }}>
                    Additional Documents
                  </Typography>
                  
                  {/* Existing Additional Documents */}
                  {editForm.attachments.additionalDocuments.length > 0 && (
                    <List sx={{ mb: 3 }}>
                      {editForm.attachments.additionalDocuments.map((attachment) => (
                        <ListItem key={attachment.id} sx={{ border: '1px solid #e0e0e0', borderRadius: 2, mb: 1 }}>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                  {attachment.title}
                                </Typography>
                                <Chip
                                  label={attachment.isUploaded ? 'Uploaded' : 'Pending'}
                                  size="small"
                                  color={attachment.isUploaded ? 'success' : 'warning'}
                                  variant="outlined"
                                />
                              </Box>
                            }
                            secondary={
                              <Box>
                                <Typography 
                                  variant="body2" 
                                  color="text.secondary"
                                  onClick={() => handleAttachmentFileUpload(attachment.id, false)}
                                  sx={{ 
                                    cursor: 'pointer',
                                    textDecoration: 'underline',
                                    '&:hover': { color: theme.palette.primary.main }
                                  }}
                                >
                                  File: {attachment.fileName}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Upload Date: {new Date(attachment.uploadDate).toLocaleDateString()}
                                </Typography>
                              </Box>
                            }
                          />
                          <ListItemSecondaryAction>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                              <FormControlLabel
                                control={
                                  <Switch
                                    checked={attachment.isUploaded}
                                    onChange={(e) => handleToggleAttachmentStatus(attachment.id, false, e.target.checked)}
                                    size="small"
                                  />
                                }
                                label=""
                              />
                              <Tooltip title="Remove Attachment">
                                <IconButton
                                  edge="end"
                                  onClick={() => handleRemoveAttachment(attachment.id, false)}
                                  sx={{ color: theme.palette.error.main }}
                                  size="small"
                                >
                                  <Trash2 size={16} />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </ListItemSecondaryAction>
                        </ListItem>
                      ))}
                    </List>
                  )}

                  {/* Add New Additional Document */}
                  <Box sx={{ p: 2, border: '1px dashed #ccc', borderRadius: 2 }}>
                    <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                      Add Additional Document
                    </Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Document Title"
                        value={newAttachment.title}
                        onChange={(e) => setNewAttachment(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="e.g., Tax Form, Certification"
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                      />
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                          onChange={(e) => setNewAttachment(prev => ({ 
                            ...prev, 
                            file: e.target.files?.[0] || null 
                          }))}
                          style={{ display: 'none' }}
                          id="attachment-upload"
                        />
                        <label htmlFor="attachment-upload">
                          <Button
                            variant="outlined"
                            component="span"
                            size="small"
                            startIcon={<Upload size={16} />}
                            sx={{ borderRadius: 2 }}
                          >
                            Choose File
                          </Button>
                        </label>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={handleAddAttachment}
                          disabled={!newAttachment.title || !newAttachment.file}
                          sx={{ borderRadius: 2 }}
                        >
                          <Plus size={16} />
                        </Button>
                      </Box>
                    </Box>
                    {newAttachment.file && (
                      <Typography variant="body2" sx={{ mt: 1, color: theme.palette.primary.main }}>
                        Selected: {newAttachment.file.name}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </AccordionDetails>
            </Accordion>
            )}

        
          </Box>
        </DialogContent>
        <DialogActions sx={{ 
          p: { xs: 2, sm: 3 }, 
          pt: 1,
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 1, sm: 2 }
        }}>
          <Button
            onClick={handleCloseEditModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              py: { xs: 1, sm: 1 }
            }}
            fullWidth={isMobile}
          >
            Cancel
          </Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { background: theme.palette.primary.dark },
              px: { xs: 2, sm: 3 },
              py: { xs: 1, sm: 1 },
              fontWeight: 600,
              borderRadius: 2,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' }
            }}
            fullWidth={isMobile}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Message Modal for Success/Error/Warning */}
      <Dialog
        open={messageModal.open}
        onClose={messageModal.onClose}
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
          color: messageModal.type === 'error' ? '#ef4444' : messageModal.type === 'warning' ? '#f59e0b' : theme.palette.primary.main,
          pb: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {messageModal.type === 'error' && <AlertTriangle size={24} color="#ef4444" />}
            {messageModal.type === 'warning' && <AlertTriangle size={24} color="#f59e0b" />}
            {messageModal.type === 'success' && <CheckCircle size={24} color="#10b981" />}
            {messageModal.title}
          </Box>
          <IconButton
            onClick={messageModal.onClose}
            size="small"
            sx={{
              color: theme.palette.text.secondary,
              border: '1px solid',
              borderColor: 'rgba(0, 0, 0, 0.12)',
              '&:hover': { 
                backgroundColor: 'rgba(0, 0, 0, 0.08)',
                borderColor: 'rgba(0, 0, 0, 0.2)'
              }
            }}
            aria-label="close"
          >
            <X size={18} />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ 
            fontSize: { xs: '0.875rem', sm: '1rem' },
            lineHeight: 1.6,
            color: theme.palette.text.primary
          }}>
            {messageModal.message}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={messageModal.onClose}
            variant={messageModal.type === 'success' ? 'contained' : 'outlined'}
            sx={{
              background: messageModal.type === 'error' ? '#ef4444' : messageModal.type === 'warning' ? '#f59e0b' : theme.palette.primary.main,
              color: messageModal.type === 'success' ? 'white' : 'inherit',
              borderColor: messageModal.type === 'error' ? '#ef4444' : messageModal.type === 'warning' ? '#f59e0b' : theme.palette.primary.main,
              '&:hover': { 
                background: messageModal.type === 'error' ? '#dc2626' : messageModal.type === 'warning' ? '#d97706' : theme.palette.primary.dark 
              },
              px: 3,
              py: 1,
              fontWeight: 600,
              borderRadius: 2,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' }
            }}
            fullWidth={isMobile}
          >
            {messageModal.type === 'success' ? 'OK' : 'Close'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Subscription Management Modal */}
      <Dialog
        open={isSubscriptionModalOpen}
        onClose={handleCloseSubscriptionModal}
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
          Manage Subscription: {selectedUser?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Subscription Type</InputLabel>
              <Select
                value={subscriptionForm.subscriptionType}
                label="Subscription Type"
                onChange={(e) => setSubscriptionForm(prev => ({ ...prev, subscriptionType: e.target.value }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="Elite">Elite</MenuItem>
                <MenuItem value="premium ">Premium</MenuItem>
                <MenuItem value="downgraded">Downgraded</MenuItem>
              </Select>
            </FormControl>

            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Start Date"
                value={subscriptionForm.startDate ? new Date(subscriptionForm.startDate) : null}
                onChange={(date) => setSubscriptionForm(prev => ({ ...prev, startDate: date ? date.toISOString().split('T')[0] : '' }))}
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

            <TextField
              fullWidth
              label="Amount Paid"
              type="number"
              value={subscriptionForm.amountPaid}
              onChange={(e) => setSubscriptionForm(prev => ({ ...prev, amountPaid: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <FormControl fullWidth>
              <InputLabel>Payment Method</InputLabel>
              <Select
                value={subscriptionForm.paymentMethod}
                label="Payment Method"
                onChange={(e) => setSubscriptionForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="upi">UPI</MenuItem>
                <MenuItem value="card">Credit/Debit Card</MenuItem>
                <MenuItem value="netbanking">Net Banking</MenuItem>
                <MenuItem value="wallet">Digital Wallet</MenuItem>
                <MenuItem value="cash">Cash</MenuItem>
              </Select>
            </FormControl>

            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                Upload Payment Receipt
              </Typography>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => setSubscriptionForm(prev => ({ 
                  ...prev, 
                  receiptFile: e.target.files?.[0] || null 
                }))}
                style={{ display: 'none' }}
                id="receipt-upload"
              />
              <label htmlFor="receipt-upload">
                <Button
                  variant="outlined"
                  component="span"
                  sx={{
                    borderColor: theme.palette.grey[400],
                    color: theme.palette.text.primary,
                    '&:hover': {
                      borderColor: theme.palette.primary.main,
                      backgroundColor: theme.palette.primary.light + '10'
                    },
                    borderRadius: 2,
                    px: 3,
                    py: 1
                  }}
                >
                  Choose File
                </Button>
              </label>
              {subscriptionForm.receiptFile && (
                <Typography variant="body2" sx={{ mt: 1, color: theme.palette.primary.main }}>
                  {subscriptionForm.receiptFile.name}
                </Typography>
              )}
            </Box>

            <TextField
              fullWidth
              label="Application Representative (Optional)"
              value={subscriptionForm.applicationRep}
              onChange={(e) => setSubscriptionForm(prev => ({ ...prev, applicationRep: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            {/* Calendar View for Subscription */}
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                Subscription Calendar View
              </Typography>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <StaticDatePicker
                  value={subscriptionForm.startDate ? new Date(subscriptionForm.startDate) : null}
                  disabled
                  slotProps={{
                    actionBar: {
                      actions: []
                    }
                  }}
                  sx={{
                    '& .MuiPickersCalendarHeader-root': {
                      paddingLeft: 2,
                      paddingRight: 2,
                      opacity: 0.6
                    },
                    '& .MuiDayCalendar-root': {
                      width: '100%',
                      opacity: 0.6
                    },
                    '& .MuiPickersDay-root': {
                      width: 36,
                      height: 36,
                      opacity: 0.6
                    },
                    '& .MuiPickersCalendarHeader-labelContainer': {
                      opacity: 0.6
                    }
                  }}
                />
              </LocalizationProvider>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleCloseSubscriptionModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubscriptionSubmit}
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
            Update Subscription
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notes Modal */}
      <Dialog
        open={isNotesModalOpen}
        onClose={() => setIsNotesModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            maxHeight: { xs: '95vh', sm: '90vh' },
            m: { xs: 1, sm: 2 }
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2,
          fontSize: { xs: '1.25rem', sm: '1.5rem' },
          px: { xs: 2, sm: 3 },
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <FileText size={24} />
          Notes for {notesUser?.name || 'User'}
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 } }}>
          <TextField
            fullWidth
            multiline
            rows={10}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={notes ? "Add new notes below existing notes..." : "Enter notes about this user..."}
            variant="outlined"
            helperText={notes ? "Existing notes are shown above. Add new notes below and they will be appended on save." : "New notes will be saved and appended to any existing notes."}
            sx={{
              mt: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                fontSize: { xs: '0.875rem', sm: '1rem' },
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={() => {
              setIsNotesModalOpen(false);
              setNotes('');
              setNotesUser(null);
            }}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={async () => {
              try {
                if (notesUser) {
                  // Get the user_id (could be id or user_id field)
                  const userId = notesUser.user_id || notesUser.id;
                  
                  // Get existing notes from backend first
                  let existingNotes = '';
                  try {
                    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
                    const getResponse = await fetch(`${API_BASE_URL}/firstStep/user/getById`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ user_id: userId })
                    });
                    
                    if (getResponse.ok) {
                      const result = await getResponse.json();
                      existingNotes = result?.notes || notesUser.notes || '';
                    } else {
                      existingNotes = notesUser.notes || '';
                    }
                  } catch (fetchError) {
                    console.warn('Could not fetch existing notes, using local:', fetchError);
                    existingNotes = notesUser.notes || '';
                  }
                  
                  // Combine existing notes with new notes (append new notes on next line)
                  let combinedNotes = '';
                  const newNotesText = notes.trim();
                  const existingNotesTrimmed = existingNotes ? existingNotes.trim() : '';
                  
                  if (existingNotesTrimmed) {
                    // If there are existing notes
                    if (newNotesText) {
                      // Check if the current notes field already contains the existing notes
                      // (meaning user is viewing existing and adding new below)
                      if (notes.includes(existingNotesTrimmed)) {
                        // Field contains existing notes, save as is (existing + new)
                        combinedNotes = notes;
                      } else {
                        // Field doesn't contain existing (user cleared and typed new), append new to existing
                        combinedNotes = existingNotesTrimmed + '\n\n' + newNotesText;
                      }
                    } else {
                      // No new notes entered, keep existing
                      combinedNotes = existingNotesTrimmed;
                    }
                  } else {
                    // No existing notes, just use the new notes
                    combinedNotes = newNotesText;
                  }
                  
                  // Save combined notes to backend
                  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
                  const response = await fetch(`${API_BASE_URL}/firstStep/user/updateProfile`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                      user_id: userId, 
                      notes: combinedNotes 
                    })
                  });

                  if (!response.ok) {
                    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
                    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
                  }

                  // Update local state
                  const updatedUser = { ...notesUser, notes: combinedNotes };
                  dispatch(updateUser(updatedUser));
                  
                  console.log('✅ Notes saved for user:', notesUser.name, 'Combined notes length:', combinedNotes.length);
                }
                setIsNotesModalOpen(false);
                setNotes('');
                setNotesUser(null);
              } catch (error: any) {
                console.error('❌ Error saving notes:', error);
                setMessageModal({
                  open: true,
                  type: 'error',
                  title: 'Error Saving Notes',
                  message: `Failed to save notes: ${error.message}`,
                  onClose: () => setMessageModal(prev => ({ ...prev, open: false }))
                });
              }
            }}
            variant="contained"
            sx={{
              background: theme.palette.primary.main,
              color: 'white',
              fontWeight: 600,
              borderRadius: 2,
              '&:hover': {
                background: theme.palette.primary.dark,
              }
            }}
          >
            Save Notes
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SuperAdminDashboard;