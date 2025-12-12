import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Tooltip,
  Switch,
  FormControlLabel,
  Checkbox,
  OutlinedInput,
  ListItemText,
  CircularProgress,
  Snackbar,
  Alert,
  Autocomplete,
  Radio,
  RadioGroup,
  FormLabel,
  Divider,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  FileText,
  Upload,
  Clock,
  CheckCircle,
  Plus,
  Users,
  Calendar,
  History,
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSelector } from 'react-redux';
import { getAllUsers, transformUsersData } from '../../../firstStepServices/firstStepUserInfoService';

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

const UserDashboardAutomations: React.FC = () => {
  const theme = useTheme();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  
  // Get users from Redux (same as SuperAdminDashboard)
  const { users: reduxUsers } = useSelector((state: any) => state.userManagement || { users: [] });
  
  // State management
  const [users, setUsers] = useState<any[]>(reduxUsers || []);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isCustomDocumentModalOpen, setIsCustomDocumentModalOpen] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    documentType: '',
    file: null as File | null,
    description: ''
  });
  const [taskForm, setTaskForm] = useState({
    taskName: '',
    taskType: '',
    dueDate: '',
    description: ''
  });
  const [selectedUsersForTask, setSelectedUsersForTask] = useState<string[]>([]);
  const [selectedUsersForUpload, setSelectedUsersForUpload] = useState<string[]>([]);
  const [selectedUsersForCustomDoc, setSelectedUsersForCustomDoc] = useState<string[]>([]);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingUsersForUpload, setLoadingUsersForUpload] = useState(false);
  const [loadingUsersForCustomDoc, setLoadingUsersForCustomDoc] = useState(false);
  const [taskLoading, setTaskLoading] = useState(false);
  const [taskUserDropdownOpen, setTaskUserDropdownOpen] = useState(false);
  const [taskUserSearchTerm, setTaskUserSearchTerm] = useState('');
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const autocompleteRef = useRef<HTMLDivElement>(null);
  const [customDocumentForm, setCustomDocumentForm] = useState({
    documentName: '',
    file: null as File | null,
    description: ''
  });
  
  // Date Adjustment Modal States
  const [isDateAdjustmentModalOpen, setIsDateAdjustmentModalOpen] = useState(false);
  const [dateAdjustmentForm, setDateAdjustmentForm] = useState({
    mode: 'specific_users' as 'specific_users' | 'all_paying_users',
    selectedUserIds: [] as string[],
    businessDays: '',
    comment: ''
  });
  const [dateAdjustmentLoading, setDateAdjustmentLoading] = useState(false);
  const [loadingUsersForDateAdjustment, setLoadingUsersForDateAdjustment] = useState(false);
  const [allSubscriptionUsers, setAllSubscriptionUsers] = useState<any[]>([]);
  const [payingUsersCount, setPayingUsersCount] = useState(0);
  const [isAdjustmentHistoryModalOpen, setIsAdjustmentHistoryModalOpen] = useState(false);
  const [adjustmentHistory, setAdjustmentHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  
  // Snackbar state for messages
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });

  // Tasks state for metrics
  const [allTasks, setAllTasks] = useState<any[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);

  // Sync users from Redux when they change
  useEffect(() => {
    if (reduxUsers && reduxUsers.length > 0) {
      setUsers(reduxUsers);
    }
  }, [reduxUsers]);

  // Fetch users when task modal opens (same as banner)
  useEffect(() => {
    const fetchUsers = async () => {
      if (isTaskModalOpen) {
        try {
          setLoadingUsers(true);
          
          // Fetch all users directly without role filter for Super Admin
          const response = await getAllUsers(1000, 0); // Fetch up to 1000 users, no role filter
          const transformedUsers = transformUsersData(response.users || []);
          
          // Filter out admin roles
          const adminRoles = ['superadmin', 'super_admin', 'super admin', 'application_incharge', 'application incharge', 'job_collector', 'job collector', 'Super Admin', 'Application Incharge', 'Job Collector'];
          const regularUsers = transformedUsers.filter((user: any) => {
            const userRole = (user.role || '').toLowerCase().trim();
            return !adminRoles.includes(userRole) && !adminRoles.includes(user.role);
          });
          
          setAvailableUsers(regularUsers);
        } catch (error) {
        } finally {
          setLoadingUsers(false);
        }
      }
    };
    
    fetchUsers();
  }, [isTaskModalOpen]);

  // Reset search term when modal closes
  useEffect(() => {
    if (!isTaskModalOpen) {
      setTaskUserSearchTerm('');
    }
  }, [isTaskModalOpen]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        taskUserDropdownOpen &&
        autocompleteRef.current &&
        !autocompleteRef.current.contains(event.target as Node)
      ) {
        setTaskUserDropdownOpen(false);
      }
    };

    if (taskUserDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [taskUserDropdownOpen]);

  // Fetch users when upload document modal opens
  useEffect(() => {
    const fetchUsers = async () => {
      if (isUploadModalOpen) {
        try {
          setLoadingUsersForUpload(true);
          
          const response = await getAllUsers(1000, 0);
          const transformedUsers = transformUsersData(response.users || []);
          
          // Filter out admin roles
          const adminRoles = ['superadmin', 'super_admin', 'super admin', 'application_incharge', 'application incharge', 'job_collector', 'job collector', 'Super Admin', 'Application Incharge', 'Job Collector'];
          const regularUsers = transformedUsers.filter((user: any) => {
            const userRole = (user.role || '').toLowerCase().trim();
            return !adminRoles.includes(userRole) && !adminRoles.includes(user.role);
          });
          
          setAvailableUsers(regularUsers);
        } catch (error) {
        } finally {
          setLoadingUsersForUpload(false);
        }
      }
    };
    
    fetchUsers();
  }, [isUploadModalOpen]);

  // Fetch users when custom document modal opens
  useEffect(() => {
    const fetchUsers = async () => {
      if (isCustomDocumentModalOpen) {
        try {
          setLoadingUsersForCustomDoc(true);
          
          const response = await getAllUsers(1000, 0);
          const transformedUsers = transformUsersData(response.users || []);
          
          // Filter out admin roles
          const adminRoles = ['superadmin', 'super_admin', 'super admin', 'application_incharge', 'application incharge', 'job_collector', 'job collector', 'Super Admin', 'Application Incharge', 'Job Collector'];
          const regularUsers = transformedUsers.filter((user: any) => {
            const userRole = (user.role || '').toLowerCase().trim();
            return !adminRoles.includes(userRole) && !adminRoles.includes(user.role);
          });
          
          setAvailableUsers(regularUsers);
        } catch (error) {
        } finally {
          setLoadingUsersForCustomDoc(false);
        }
      }
    };
    
    fetchUsers();
  }, [isCustomDocumentModalOpen]);

  // Fetch all tasks for metrics
  useEffect(() => {
    const fetchAllTasks = async () => {
      try {
        setTasksLoading(true);
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
        const response = await fetch(`${API_BASE_URL}/firstStep/tasks?limit=10000&skip=0`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        
        if (result.success && result.data) {
          setAllTasks(result.data || []);
        } else {
          setAllTasks([]);
        }
      } catch (error: any) {
        setAllTasks([]);
      } finally {
        setTasksLoading(false);
      }
    };
    
    fetchAllTasks();
  }, []);

  const handleUploadDocument = () => {
    setUploadForm({
      documentType: '',
      file: null,
      description: ''
    });
    setSelectedUsersForUpload([]);
    setIsUploadModalOpen(true);
  };

  const handleCreateTask = () => {
    setTaskForm({
      taskName: '',
      taskType: '',
      dueDate: '',
      description: ''
    });
    setSelectedUsersForTask([]);
    setIsTaskModalOpen(true);
  };

  const handleCreateCustomDocument = () => {
    setCustomDocumentForm({
      documentName: '',
      file: null,
      description: ''
    });
    setSelectedUsersForCustomDoc([]);
    setIsCustomDocumentModalOpen(true);
  };

  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
  };

  const handleCloseTaskModal = () => {
    setIsTaskModalOpen(false);
  };

  const handleCloseCustomDocumentModal = () => {
    setIsCustomDocumentModalOpen(false);
  };

  const handleUploadSubmit = () => {
    if (selectedUsersForUpload.length === 0) {
      alert('Please select at least one user');
      return;
    }
    // Here you would typically send the data to your backend
    alert(`Document uploaded for ${selectedUsersForUpload.length} user(s)!`);
    handleCloseUploadModal();
  };

  const handleTaskSubmit = async () => {
    // Validation
    if (selectedUsersForTask.length === 0) {
      setSnackbar({
        open: true,
        message: 'Please select at least one user',
        severity: 'warning'
      });
      return;
    }

    if (!taskForm.taskName || taskForm.taskName.trim() === '') {
      setSnackbar({
        open: true,
        message: 'Please enter a task name',
        severity: 'warning'
      });
      return;
    }

    if (!taskForm.taskType || taskForm.taskType.trim() === '') {
      setSnackbar({
        open: true,
        message: 'Please select a task type',
        severity: 'warning'
      });
      return;
    }

    // Get Super Admin user ID
    const createdBy = backendUser?.user_id || backendUser?.sub || '';
    if (!createdBy) {
      setSnackbar({
        open: true,
        message: 'Super Admin user ID not found. Please refresh and try again.',
        severity: 'error'
      });
      return;
    }

    try {
      setTaskLoading(true);

      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const taskData = {
        user_ids: selectedUsersForTask,
        task_title: taskForm.taskName.trim(),
        task_type: taskForm.taskType.trim(),
        task_duedate: taskForm.dueDate ? taskForm.dueDate.trim() : undefined,
        task_description: taskForm.description ? taskForm.description.trim() : undefined,
        created_by: createdBy
      };

      const response = await fetch(`${API_BASE_URL}/firstStep/task/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      await response.json();

      setSnackbar({
        open: true,
        message: 'Task created',
        severity: 'success'
      });
      
      // Reset form and close modal
      setTaskForm({
        taskName: '',
        taskType: '',
        dueDate: '',
        description: ''
      });
      setSelectedUsersForTask([]);
      handleCloseTaskModal();
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.message || 'Failed to create task. Please try again.',
        severity: 'error'
      });
    } finally {
      setTaskLoading(false);
    }
  };
  
  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleCustomDocumentSubmit = () => {
    if (selectedUsersForCustomDoc.length === 0) {
      alert('Please select at least one user');
      return;
    }
    // Here you would typically send the data to your backend
    alert(`Custom document created for ${selectedUsersForCustomDoc.length} user(s)!`);
    handleCloseCustomDocumentModal();
  };

  // Date Adjustment Modal Handlers
  const handleOpenDateAdjustmentModal = () => {
    setDateAdjustmentForm({
      mode: 'specific_users',
      selectedUserIds: [],
      businessDays: '',
      comment: ''
    });
    setIsDateAdjustmentModalOpen(true);
  };

  const handleCloseDateAdjustmentModal = () => {
    setIsDateAdjustmentModalOpen(false);
  };

  // Fetch all subscription users when date adjustment modal opens
  useEffect(() => {
    const fetchSubscriptionUsers = async () => {
      if (isDateAdjustmentModalOpen) {
        try {
          setLoadingUsersForDateAdjustment(true);
          const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
          
          // Fetch all users from subscription collection
          const allUsersResponse = await fetch(`${API_BASE_URL}/firstStep/subscription/all-users?limit=1000&skip=0`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });

          if (!allUsersResponse.ok) {
            throw new Error(`HTTP error! status: ${allUsersResponse.status}`);
          }

          const allUsersResult = await allUsersResponse.json();
          if (allUsersResult.success && allUsersResult.data?.users) {
            setAllSubscriptionUsers(allUsersResult.data.users);
          }

          // Fetch paying users count for "All Paying Users" mode display
          const payingUsersResponse = await fetch(`${API_BASE_URL}/firstStep/subscription/paying-users`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });

          if (payingUsersResponse.ok) {
            const payingUsersResult = await payingUsersResponse.json();
            if (payingUsersResult.success && payingUsersResult.data?.count) {
              setPayingUsersCount(payingUsersResult.data.count);
            }
          }
        } catch (error: any) {
          setSnackbar({
            open: true,
            message: error.message || 'Failed to fetch subscription users',
            severity: 'error'
          });
        } finally {
          setLoadingUsersForDateAdjustment(false);
        }
      }
    };

    fetchSubscriptionUsers();
  }, [isDateAdjustmentModalOpen]);

  const handleDateAdjustmentSubmit = async () => {
    // Validation
    if (dateAdjustmentForm.mode === 'specific_users' && dateAdjustmentForm.selectedUserIds.length === 0) {
      setSnackbar({
        open: true,
        message: 'Please select at least one user',
        severity: 'warning'
      });
      return;
    }

    if (!dateAdjustmentForm.businessDays || parseInt(dateAdjustmentForm.businessDays) <= 0) {
      setSnackbar({
        open: true,
        message: 'Please enter a valid number of business days (greater than 0)',
        severity: 'warning'
      });
      return;
    }

    if (!dateAdjustmentForm.comment || dateAdjustmentForm.comment.trim() === '') {
      setSnackbar({
        open: true,
        message: 'Comment is mandatory. Please provide a reason for this adjustment.',
        severity: 'warning'
      });
      return;
    }

    try {
      setDateAdjustmentLoading(true);
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

      const requestData: any = {
        mode: dateAdjustmentForm.mode,
        business_days: parseInt(dateAdjustmentForm.businessDays),
        comment: dateAdjustmentForm.comment.trim(),
        adjusted_by: backendUser?.user_id || backendUser?.sub || '',
        adjusted_by_email: backendUser?.email || ''
      };

      if (dateAdjustmentForm.mode === 'specific_users') {
        requestData.user_ids = dateAdjustmentForm.selectedUserIds;
      }

      const response = await fetch(`${API_BASE_URL}/firstStep/subscription/adjust-dates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      setSnackbar({
        open: true,
        message: `Successfully adjusted ${result.data?.adjusted_count || 0} subscription(s)`,
        severity: 'success'
      });

      handleCloseDateAdjustmentModal();
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.message || 'Failed to adjust subscription dates',
        severity: 'error'
      });
    } finally {
      setDateAdjustmentLoading(false);
    }
  };

  // View Adjustment History
  const handleViewAdjustmentHistory = async () => {
    try {
      setHistoryLoading(true);
      setIsAdjustmentHistoryModalOpen(true);
      
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${API_BASE_URL}/firstStep/subscription/all-adjustment-history?limit=100&skip=0`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (result.success && result.data?.adjustments) {
        setAdjustmentHistory(result.data.adjustments);
      }
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.message || 'Failed to fetch adjustment history',
        severity: 'error'
      });
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleCloseAdjustmentHistoryModal = () => {
    setIsAdjustmentHistoryModalOpen(false);
  };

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
          User Dashboard Automations
        </Typography>
        <Typography 
          variant="body1" 
          sx={{ 
            color: theme.palette.text.secondary,
            fontSize: { xs: '0.875rem', sm: '1rem' }
          }}
        >
          Manage user documents, tasks, and automated workflows across the platform.
        </Typography>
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
            <FileText size={24} color={theme.palette.primary.main} />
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
            {users.reduce((total, user) => total + (user.documents?.length || 0), 0)}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            Total Documents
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
            {tasksLoading ? (
              <CircularProgress size={24} sx={{ color: '#10b981' }} />
            ) : (
              allTasks.filter((task: any) => task.task_status === 'COMPLETED').length
            )}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            Completed Tasks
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
            {tasksLoading ? (
              <CircularProgress size={24} sx={{ color: '#f59e0b' }} />
            ) : (
              allTasks.filter((task: any) => task.task_status === 'TODO').length
            )}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            Pending Tasks
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: { xs: 1.5, sm: 2 } }}>
            <Users size={24} color="#8b5cf6" />
          </Box>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 700, 
              color: '#8b5cf6', 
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
            Active Users
          </Typography>
        </StyledCard>
      </Box>

      {/* Users Overview */}
      <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, sm: 4 } }}>
        {/* Bulk Actions */}
        <Box sx={{ p: { xs: 1.5, sm: 2 }, background: theme.palette.primary.light + '20', borderRadius: 2 }}>
          <Typography 
            variant="h6" 
            sx={{ 
              mb: { xs: 1.5, sm: 2 }, 
              color: theme.palette.primary.main,
              fontSize: { xs: '1rem', sm: '1.25rem' }
            }}
          >
            Bulk Actions
          </Typography>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 1.5, sm: 2 }, 
            flexWrap: 'wrap' 
          }}>
            <Button
              variant="contained"
              startIcon={<Upload size={16} />}
              onClick={handleUploadDocument}
              sx={{
                background: theme.palette.primary.main,
                width: { xs: '100%', sm: 'auto' },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                px: { xs: 2, sm: 3 },
                py: { xs: 0.75, sm: 1 },
                '&:hover': { background: theme.palette.primary.dark }
              }}
            >
              Upload Document
            </Button>
            <Button
              variant="contained"
              startIcon={<Plus size={16} />}
              onClick={handleCreateTask}
              sx={{
                background: '#10b981',
                width: { xs: '100%', sm: 'auto' },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                px: { xs: 2, sm: 3 },
                py: { xs: 0.75, sm: 1 },
                '&:hover': { background: '#059669' }
              }}
            >
              Create Task
            </Button>
            <Button
              variant="contained"
              startIcon={<FileText size={16} />}
              onClick={handleCreateCustomDocument}
              sx={{
                background: '#8b5cf6',
                width: { xs: '100%', sm: 'auto' },
                fontSize: { xs: '0.875rem', sm: '1rem' },
                px: { xs: 2, sm: 3 },
                py: { xs: 0.75, sm: 1 },
                '&:hover': { background: '#7c3aed' }
              }}
            >
              Custom Document
            </Button>
          </Box>
        </Box>
      </StyledCard>

      {/* Subscription Date Adjustment Section */}
      <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: { xs: 3, sm: 4 } }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: 3,
            fontSize: { xs: '1.5rem', sm: '2rem' }
          }}
        >
          Holiday / End-Date Automation
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Adjust subscription end dates for users by adding business days (weekends are automatically skipped).
        </Typography>

        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 1.5, sm: 2 }, 
          flexWrap: 'wrap',
          mb: 3
        }}>
          <Button
            variant="contained"
            startIcon={<Calendar size={16} />}
            onClick={handleOpenDateAdjustmentModal}
            sx={{
              background: theme.palette.primary.main,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              '&:hover': { background: theme.palette.primary.dark }
            }}
          >
            Adjust End Dates
          </Button>
          <Button
            variant="outlined"
            startIcon={<History size={16} />}
            onClick={handleViewAdjustmentHistory}
            sx={{
              borderColor: theme.palette.primary.main,
              color: theme.palette.primary.main,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              '&:hover': { 
                borderColor: theme.palette.primary.dark,
                background: theme.palette.primary.light + '10'
              }
            }}
          >
            View Adjustment History
          </Button>
        </Box>

        <Box sx={{
          p: { xs: 2, sm: 3 },
          borderRadius: 2,
          background: 'linear-gradient(135deg, #fef3c7 0%, #fef9c3 100%)',
          border: '1px solid #fcd34d'
        }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#92400e', mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Features
          </Typography>
          <Box component="ul" sx={{ m: 0, pl: 2, color: '#92400e' }}>
            <Typography component="li" variant="body2" sx={{ mb: 1, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
              Select specific users or adjust all paying users at once
            </Typography>
            <Typography component="li" variant="body2" sx={{ mb: 1, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
              Add N business days (weekends are automatically skipped)
            </Typography>
            <Typography component="li" variant="body2" sx={{ mb: 1, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
              Mandatory comment for audit trail
            </Typography>
            <Typography component="li" variant="body2" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
              Complete adjustment history with records of all changes
            </Typography>
          </Box>
        </Box>
      </StyledCard>

      {/* Task Automation Section */}
      <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: 3,
            fontSize: { xs: '1.5rem', sm: '2rem' }
          }}
        >
          Task Automation
        </Typography>

        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          gap: { xs: 2, sm: 3 }
        }}>
          <Box sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 2,
            background: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)',
            border: `1px solid ${theme.palette.info.light}`
          }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.info.dark, mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              Intake Form
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
              Automatically enabled after premium upgrade. Users can access immediately.
            </Typography>
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Auto-enable for premium users"
            />
          </Box>

          <Box sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 2,
            background: 'linear-gradient(135deg, #f0fdf4 0%, #f7fee7 100%)',
            border: `1px solid #86efac`
          }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#166534', mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              Bi-weekly Surveys
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
              Survey 1 after 2 weeks, Survey 2 after 4 weeks from subscription start.
            </Typography>
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Auto-schedule surveys"
            />
          </Box>
        </Box>
      </StyledCard>

      {/* Upload Document Modal */}
      <Dialog
        open={isUploadModalOpen}
        onClose={handleCloseUploadModal}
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
          Upload Document {selectedUsersForUpload.length > 0 ? `for ${selectedUsersForUpload.length} user(s)` : ''}
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            <FormControl fullWidth>
              <InputLabel>Select Users</InputLabel>
              <Select
                multiple
                value={selectedUsersForUpload}
                onChange={(e) => setSelectedUsersForUpload(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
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
                disabled={loadingUsersForUpload}
              >
                {loadingUsersForUpload ? (
                  <MenuItem disabled>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    Loading users...
                  </MenuItem>
                ) : (
                  availableUsers.map((user: any) => {
                    const userId = user.user_id || user.id;
                    return (
                      <MenuItem key={userId} value={userId}>
                        <Checkbox checked={selectedUsersForUpload.indexOf(userId) > -1} />
                        <ListItemText primary={user.name || user.email} secondary={user.email} />
                      </MenuItem>
                    );
                  })
                )}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Document Type</InputLabel>
              <Select
                value={uploadForm.documentType}
                label="Document Type"
                onChange={(e) => setUploadForm(prev => ({ ...prev, documentType: e.target.value }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="resume">Initial Resume</MenuItem>
                <MenuItem value="invoice">Invoice</MenuItem>
                <MenuItem value="receipt">Payment Receipt</MenuItem>
                <MenuItem value="terms">Terms & Conditions</MenuItem>
                <MenuItem value="welcome">Welcome Letter</MenuItem>
              </Select>
            </FormControl>

            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                Upload File
              </Typography>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                onChange={(e) => setUploadForm(prev => ({ 
                  ...prev, 
                  file: e.target.files?.[0] || null 
                }))}
                style={{ display: 'none' }}
                id="document-upload"
              />
              <label htmlFor="document-upload">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<Upload size={16} />}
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
              {uploadForm.file && (
                <Typography variant="body2" sx={{ mt: 1, color: theme.palette.primary.main }}>
                  {uploadForm.file.name}
                </Typography>
              )}
            </Box>

            <TextField
              fullWidth
              label="Description (Optional)"
              multiline
              rows={3}
              value={uploadForm.description}
              onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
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
            onClick={handleCloseUploadModal}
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
            onClick={handleUploadSubmit}
            variant="contained"
            sx={{
              background: theme.palette.primary.main,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontWeight: 600,
              borderRadius: 2,
              '&:hover': { background: theme.palette.primary.dark }
            }}
          >
            Upload Document
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Task Modal */}
      <Dialog
        open={isTaskModalOpen}
        onClose={handleCloseTaskModal}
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
          Create Task {selectedUsersForTask.length > 0 ? `for ${selectedUsersForTask.length} user(s)` : ''}
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            <Autocomplete
              fullWidth
              open={searchDropdownOpen}
              onOpen={() => setSearchDropdownOpen(true)}
              onClose={() => setSearchDropdownOpen(false)}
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
              onChange={(_event, newValue: any) => {
                if (newValue) {
                  const userId = newValue.user_id || newValue.id;
                  if (!selectedUsersForTask.includes(userId)) {
                    setSelectedUsersForTask([...selectedUsersForTask, userId]);
                  }
                  setTaskUserSearchTerm('');
                  setSearchDropdownOpen(false);
                }
              }}
              inputValue={taskUserSearchTerm}
              onInputChange={(_event, newInputValue) => {
                setTaskUserSearchTerm(newInputValue);
                if (newInputValue.trim()) {
                  setSearchDropdownOpen(true);
                }
              }}
              value={null}
              loading={loadingUsers}
              disabled={loadingUsers}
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
                  : taskUserSearchTerm.trim()
                  ? "No users match your search"
                  : "Search"
              }
            />
            <FormControl fullWidth>
              <InputLabel>Select Users</InputLabel>
              <Select
                multiple
                value={selectedUsersForTask}
                onChange={(e) => setSelectedUsersForTask(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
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
                  <MenuItem disabled>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    Loading users...
                  </MenuItem>
                ) : (
                  availableUsers.map((user: any) => {
                    const userId = user.user_id || user.id;
                    return (
                      <MenuItem key={userId} value={userId}>
                        <Checkbox checked={selectedUsersForTask.indexOf(userId) > -1} />
                        <ListItemText primary={user.name || user.email} secondary={user.email} />
                      </MenuItem>
                    );
                  })
                )}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Task Name"
              value={taskForm.taskName}
              onChange={(e) => setTaskForm(prev => ({ ...prev, taskName: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <FormControl fullWidth>
              <InputLabel>Task Type</InputLabel>
              <Select
                value={taskForm.taskType}
                label="Task Type"
                onChange={(e) => setTaskForm(prev => ({ ...prev, taskType: e.target.value }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="intake-form">Intake Form</MenuItem>
                <MenuItem value="payment-link">Payment Link</MenuItem>
                <MenuItem value="custom-document">Custom Document</MenuItem>
                <MenuItem value="survey">Survey</MenuItem>
                <MenuItem value="document">Document Review</MenuItem>
                <MenuItem value="meeting">Meeting</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Due Date"
              type="date"
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm(prev => ({ ...prev, dueDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={taskForm.description}
              onChange={(e) => setTaskForm(prev => ({ ...prev, description: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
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
            onClick={handleCloseTaskModal}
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
            onClick={handleTaskSubmit}
            variant="contained"
            disabled={taskLoading}
            sx={{
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              background: theme.palette.primary.main,
              fontWeight: 600,
              borderRadius: 2,
              '&:hover': { background: theme.palette.primary.dark }
            }}
          >
            {taskLoading ? 'Creating...' : 'Create Task'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Custom Document Modal */}
      <Dialog
        open={isCustomDocumentModalOpen}
        onClose={handleCloseCustomDocumentModal}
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
          Create Custom Document {selectedUsersForCustomDoc.length > 0 ? `for ${selectedUsersForCustomDoc.length} user(s)` : ''}
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            <FormControl fullWidth>
              <InputLabel>Select Users</InputLabel>
              <Select
                multiple
                value={selectedUsersForCustomDoc}
                onChange={(e) => setSelectedUsersForCustomDoc(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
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
                disabled={loadingUsersForCustomDoc}
              >
                {loadingUsersForCustomDoc ? (
                  <MenuItem disabled>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    Loading users...
                  </MenuItem>
                ) : (
                  availableUsers.map((user: any) => {
                    const userId = user.user_id || user.id;
                    return (
                      <MenuItem key={userId} value={userId}>
                        <Checkbox checked={selectedUsersForCustomDoc.indexOf(userId) > -1} />
                        <ListItemText primary={user.name || user.email} secondary={user.email} />
                      </MenuItem>
                    );
                  })
                )}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Document Name"
              value={customDocumentForm.documentName}
              onChange={(e) => setCustomDocumentForm(prev => ({ ...prev, documentName: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                Upload File
              </Typography>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                onChange={(e) => setCustomDocumentForm(prev => ({ 
                  ...prev, 
                  file: e.target.files?.[0] || null 
                }))}
                style={{ display: 'none' }}
                id="custom-document-upload"
              />
              <label htmlFor="custom-document-upload">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<Upload size={16} />}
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
              {customDocumentForm.file && (
                <Typography variant="body2" sx={{ mt: 1, color: theme.palette.primary.main }}>
                  {customDocumentForm.file.name}
                </Typography>
              )}
            </Box>

            <TextField
              fullWidth
              label="Description (Optional)"
              multiline
              rows={3}
              value={customDocumentForm.description}
              onChange={(e) => setCustomDocumentForm(prev => ({ ...prev, description: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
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
            onClick={handleCloseCustomDocumentModal}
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
            onClick={handleCustomDocumentSubmit}
            variant="contained"
            sx={{
              background: '#8b5cf6',
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontWeight: 600,
              borderRadius: 2,
              '&:hover': { background: '#7c3aed' }
            }}
          >
            Create Custom Document
          </Button>
        </DialogActions>
      </Dialog>

      {/* Date Adjustment Modal */}
      <Dialog
        open={isDateAdjustmentModalOpen}
        onClose={handleCloseDateAdjustmentModal}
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
          Adjust Subscription End Dates
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          <Box sx={{ mt: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            {/* Mode Selection */}
            <FormControl component="fieldset">
              <FormLabel component="legend" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Select Mode
              </FormLabel>
              <RadioGroup
                value={dateAdjustmentForm.mode}
                onChange={(e) => setDateAdjustmentForm(prev => ({ 
                  ...prev, 
                  mode: e.target.value as 'specific_users' | 'all_paying_users',
                  selectedUserIds: [] // Reset selection when mode changes
                }))}
              >
                <FormControlLabel 
                  value="specific_users" 
                  control={<Radio />} 
                  label="By Specific Users"
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                />
                <FormControlLabel 
                  value="all_paying_users" 
                  control={<Radio />} 
                  label="All Paying Users (Active Subscriptions)"
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                />
              </RadioGroup>
            </FormControl>

            {/* User Selection (only shown if mode is specific_users) */}
            {dateAdjustmentForm.mode === 'specific_users' && (
              <>
                <Alert severity="info" icon={<Users size={20} />} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                  Showing paying users only (Premium, Elite, Essentials). Normal Plan and N/A users are excluded.
                </Alert>
                <FormControl fullWidth>
                  <InputLabel>Select Users</InputLabel>
                  <Select
                  multiple
                  value={dateAdjustmentForm.selectedUserIds}
                  onChange={(e) => setDateAdjustmentForm(prev => ({
                    ...prev,
                    selectedUserIds: typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value
                  }))}
                  input={<OutlinedInput label="Select Users" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((userId) => {
                        const user = allSubscriptionUsers.find((u: any) => u.user_id === userId);
                        return (
                          <Chip 
                            key={userId} 
                            label={user?.user_email || userId} 
                            size="small"
                            color="primary"
                          />
                        );
                      })}
                    </Box>
                  )}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    }
                  }}
                  disabled={loadingUsersForDateAdjustment}
                >
                  {loadingUsersForDateAdjustment ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} sx={{ mr: 1 }} />
                      Loading users...
                    </MenuItem>
                  ) : allSubscriptionUsers.length === 0 ? (
                    <MenuItem disabled>
                      No paying users found
                    </MenuItem>
                  ) : (
                    allSubscriptionUsers.map((user: any) => {
                      return (
                        <MenuItem key={user.user_id} value={user.user_id}>
                          <Checkbox checked={dateAdjustmentForm.selectedUserIds.indexOf(user.user_id) > -1} />
                          <ListItemText 
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2">
                                  {user.user_email}
                                </Typography>
                                <Chip 
                                  label={user.subscription_type}
                                  size="small" 
                                  color="primary" 
                                  sx={{ height: 18, fontSize: '0.7rem' }}
                                />
                              </Box>
                            }
                            secondary={`End: ${new Date(user.end_date).toLocaleDateString()} - Status: ${user.subscription_status || 'N/A'}`}
                          />
                        </MenuItem>
                      );
                    })
                  )}
                </Select>
              </FormControl>
              <Typography variant="caption" color="text.secondary" sx={{ mt: -1, display: 'block' }}>
                {dateAdjustmentForm.selectedUserIds.length > 0 
                  ? `${dateAdjustmentForm.selectedUserIds.length} user(s) selected from ${allSubscriptionUsers.length} paying users`
                  : `${allSubscriptionUsers.length} paying users available`
                }
              </Typography>
              </>
            )}

            {/* Show count for all_paying_users mode */}
            {dateAdjustmentForm.mode === 'all_paying_users' && (
              <Alert severity="info" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                This will adjust end dates for <strong>{payingUsersCount}</strong> paying user{payingUsersCount !== 1 ? 's' : ''} with active subscriptions (excludes Normal Plan users).
              </Alert>
            )}

            <Divider />

            {/* Business Days Input */}
            <TextField
              fullWidth
              label="Number of Business Days to Add"
              type="number"
              value={dateAdjustmentForm.businessDays}
              onChange={(e) => setDateAdjustmentForm(prev => ({ ...prev, businessDays: e.target.value }))}
              InputProps={{
                inputProps: { min: 1 }
              }}
              helperText="Weekends (Saturday & Sunday) will be automatically skipped"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            {/* Mandatory Comment */}
            <TextField
              fullWidth
              required
              label="Comment (Mandatory)"
              multiline
              rows={4}
              value={dateAdjustmentForm.comment}
              onChange={(e) => setDateAdjustmentForm(prev => ({ ...prev, comment: e.target.value }))}
              placeholder="e.g., Holiday extension for Thanksgiving week"
              helperText="Please provide a reason for this adjustment. This will be recorded in the audit log."
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            {/* Warning Box */}
            <Alert severity="warning" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
              <strong>Important:</strong> This action will permanently adjust subscription end dates. All changes will be recorded in the audit log.
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions sx={{ 
          p: { xs: 2, sm: 3 }, 
          pt: { xs: 1, sm: 1 },
          gap: { xs: 1, sm: 2 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <Button
            onClick={handleCloseDateAdjustmentModal}
            disabled={dateAdjustmentLoading}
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
            onClick={handleDateAdjustmentSubmit}
            variant="contained"
            disabled={dateAdjustmentLoading}
            sx={{
              background: theme.palette.primary.main,
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontWeight: 600,
              borderRadius: 2,
              '&:hover': { background: theme.palette.primary.dark }
            }}
          >
            {dateAdjustmentLoading ? 'Adjusting...' : 'Adjust End Dates'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Adjustment History Modal */}
      <Dialog
        open={isAdjustmentHistoryModalOpen}
        onClose={handleCloseAdjustmentHistoryModal}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            m: { xs: 2, sm: 4 },
            maxHeight: { xs: '90vh', sm: '80vh' }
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
          Subscription End Date Adjustment History
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          {historyLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
              <CircularProgress />
            </Box>
          ) : adjustmentHistory.length === 0 ? (
            <Alert severity="info">No adjustment history found.</Alert>
          ) : (
            <TableContainer component={Paper} sx={{ maxHeight: { xs: 400, sm: 500 }, mt: 2 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>User</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Subscription</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Old End Date</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>New End Date</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Days Added</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Comment</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Adjusted By</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {adjustmentHistory.map((adjustment: any, index: number) => (
                    <TableRow key={index} hover>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                        {new Date(adjustment.adjusted_at).toLocaleString()}
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                        {adjustment.user_email}
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                        <Chip 
                          label={adjustment.subscription_type} 
                          size="small" 
                          color="primary" 
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                        {new Date(adjustment.old_end_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                        {new Date(adjustment.new_end_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                        <Chip 
                          label={`+${adjustment.business_days_added}`} 
                          size="small" 
                          color="success"
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' }, maxWidth: 200 }}>
                        <Tooltip title={adjustment.comment}>
                          <Typography variant="body2" noWrap>
                            {adjustment.comment}
                          </Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                        {adjustment.adjusted_by_email}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions sx={{ 
          p: { xs: 2, sm: 3 }, 
          pt: { xs: 1, sm: 1 }
        }}>
          <Button
            onClick={handleCloseAdjustmentHistoryModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 }
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for messages */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{
          '& .MuiSnackbarContent-root': {
            fontSize: { xs: '0.875rem', sm: '1rem' }
          },
          [theme.breakpoints.down('sm')]: {
            left: '50%',
            right: 'auto',
            transform: 'translateX(-50%)'
          }
        }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            width: '100%',
            fontFamily: "Rotunda Regular, sans-serif",
            fontWeight: 600,
            borderRadius: 2,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            fontSize: { xs: '0.875rem', sm: '1rem' }
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default UserDashboardAutomations;
