import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Avatar,
  LinearProgress,
  Button,
  Chip,
  CircularProgress,
  useTheme,
  Tooltip,
  Fade,
  IconButton,
  Modal,
  Backdrop,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import {
  ArrowRight,
  Activity,
  Lock,
  X,
  CheckCircle,
  AlertTriangle,
  Info
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import QuickActions from '../firstStepQuickActions/QuickActions';
import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';
import { getUserById } from '../../../firstStepServices/firstStepUserInfoService';
import { setApplicationManager } from '../../../firstStepStore/firstStepReducer';
import { FirstStepBannerService, Banner } from '../../../firstStepServices/firstStepBannerService';
import { FirstStepUserDashboardService } from '../../../firstStepServices/firstStepAppliedJobService';
import { setStats } from '../../../firstStepStore/firstStepReducer';
import { getRecentActivity } from '../../../firstStepServices/firstStepRecentActivityService';
import BannerComponent from '../../firstStepCommon/Banner';
import FirstStepOverduePaymentsService, { UserOverdueStatusResponse } from '../../../firstStepServices/firstStepOverduePaymentsService';
import Hero from '../../firstStepMarketing/Hero';
import WhyFirstStep from '../../firstStepMarketing/WhyFirstStep';
import KeyMetrics from '../../firstStepMarketing/KeyMetrics';
import KMetrics from '../../firstStepMarketing/KMetrics';
import LogoCarousel from '../../firstStepMarketing/LogoCarousel';
import HowItWorks from '../../firstStepMarketing/HowItWorks';
import Pricing from '../../firstStepMarketing/Pricing';
import CTA from '../../firstStepMarketing/CTA';
import Footer from '../../firstStepMarketing/Footer';
import WhatsAppButton from '../../firstStepMarketing/WhatsAppButton';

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

const pulse = keyframes`
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
`;

const float = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-20px);
  }
`;

const premiumGlow = keyframes`
  0%, 100% {
    box-shadow: 0 0 20px rgba(2, 51, 69, 0.4), 0 0 40px rgba(79, 179, 169, 0.3);
  }
  50% {
    box-shadow: 0 0 30px rgba(2, 51, 69, 0.6), 0 0 60px rgba(79, 179, 169, 0.5);
  }
`;

const rotateRing = keyframes`
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
`;

const sparkle = keyframes`
  0%, 100% {
    opacity: 0;
    transform: scale(0);
  }
  50% {
    opacity: 1;
    transform: scale(1);
  }
`;

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: 6,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  position: 'relative',
  overflow: 'visible',
  animation: `${fadeIn} 0.6s ease-out`,
  '&:hover': {
    transform: 'translateY(-8px) scale(1.02)',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
    '& .card-icon': {
      animation: `${pulse} 1s ease-in-out infinite`,
    },
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '4px',
    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
    borderRadius: '50px 50px 0 0',
  },
}));

const StyledProgressBar = styled(LinearProgress)(({ theme }) => ({
  height: 16,
  borderRadius: 8,
  backgroundColor: '#e2e8f0',
  overflow: 'hidden',
  '& .MuiLinearProgress-bar': {
    borderRadius: 8,
    backgroundColor: theme.palette.secondary.main,
    background: `linear-gradient(90deg, #10b981, ${theme.palette.secondary.main})`,
    transition: 'transform 0.4s ease-in-out',
  },
}));

const PremiumLockOverlay = styled(Box)(() => ({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(255, 255, 255, 0.15)',
  backdropFilter: 'blur(1px)',
  WebkitBackdropFilter: 'blur(0.5px)', // Safari support
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 'inherit',
  zIndex: 10,
  pointerEvents: 'none', // Allow clicks to pass through to elements with higher z-index
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  border: '1px solid rgba(0, 0, 0, 0.05)',
  '&:hover': {
    background: 'rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(1px)',
    WebkitBackdropFilter: 'blur(1px)',
    transform: 'scale(1.01)',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
  },
  '& > *': {
    pointerEvents: 'auto', // Re-enable pointer events for lock icon and text
  },
}));

const GradientBlob = styled(Box)(({ theme }) => ({
  position: 'absolute',
  borderRadius: '50%',
  filter: 'blur(80px)',
  opacity: 0.4,
  animation: `${float} 6s ease-in-out infinite`,
  zIndex: 0, // Behind the welcome content
  [theme.breakpoints.down('sm')]: {
    filter: 'blur(60px)',
    opacity: 0.3,
  },
  '&:nth-of-type(1)': {
    width: '400px',
    height: '400px',
    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
    top: '-100px',
    right: '-100px',
    animationDelay: '0s',
    [theme.breakpoints.down('md')]: {
      width: '300px',
      height: '300px',
      top: '-50px',
      right: '-50px',
    },
    [theme.breakpoints.down('sm')]: {
      width: '200px',
      height: '200px',
      top: '-30px',
      right: '-30px',
    },
  },
  '&:nth-of-type(2)': {
    width: '300px',
    height: '300px',
    background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
    bottom: '-50px',
    right: '100px',
    animationDelay: '2s',
    [theme.breakpoints.down('md')]: {
      width: '200px',
      height: '200px',
      bottom: '-30px',
      right: '50px',
    },
    [theme.breakpoints.down('sm')]: {
      width: '150px',
      height: '150px',
      bottom: '-20px',
      right: '20px',
    },
  },
  '&:nth-of-type(3)': {
    width: '250px',
    height: '250px',
    background: `linear-gradient(135deg, #4fb3a9, #357a7a)`,
    top: '50%',
    right: '10%',
    animationDelay: '4s',
    [theme.breakpoints.down('md')]: {
      width: '180px',
      height: '180px',
      top: '40%',
      right: '5%',
    },
    [theme.breakpoints.down('sm')]: {
      width: '120px',
      height: '120px',
      top: '30%',
      right: '5%',
    },
  },
}));

const VisualCard = styled(Box)(({ theme }) => ({
  width: '100%',
  height: '100%',
  minHeight: '400px',
  maxHeight: '600px',
  borderRadius: 16,
  position: 'relative',
  overflow: 'hidden',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  [theme.breakpoints.down('md')]: {
    minHeight: '350px',
    maxHeight: '450px',
    borderRadius: 14,
  },
  [theme.breakpoints.down('sm')]: {
    minHeight: '250px',
    maxHeight: '300px',
    borderRadius: 12,
  },
}));

const BlobShape = styled(Box)(({ theme }) => ({
  position: 'absolute',
  borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%',
  opacity: 0.3,
  animation: `${float} 8s ease-in-out infinite`,
  '&:nth-of-type(1)': {
    width: '200px',
    height: '200px',
    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
    top: '10%',
    left: '10%',
    animationDelay: '0s',
    [theme.breakpoints.down('md')]: {
      width: '150px',
      height: '150px',
      top: '8%',
      left: '8%',
    },
    [theme.breakpoints.down('sm')]: {
      width: '100px',
      height: '100px',
      top: '5%',
      left: '5%',
    },
  },
  '&:nth-of-type(2)': {
    width: '150px',
    height: '150px',
    background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
    bottom: '20%',
    right: '15%',
    animationDelay: '2s',
    [theme.breakpoints.down('md')]: {
      width: '120px',
      height: '120px',
      bottom: '18%',
      right: '12%',
    },
    [theme.breakpoints.down('sm')]: {
      width: '80px',
      height: '80px',
      bottom: '15%',
      right: '10%',
    },
  },
  '&:nth-of-type(3)': {
    width: '180px',
    height: '180px',
    background: 'linear-gradient(135deg, #4fb3a9, #357a7a)',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    animationDelay: '4s',
    [theme.breakpoints.down('md')]: {
      width: '140px',
      height: '140px',
    },
    [theme.breakpoints.down('sm')]: {
      width: '90px',
      height: '90px',
    },
  },
  '&:nth-of-type(4)': {
    width: '120px',
    height: '120px',
    background: `linear-gradient(135deg, ${theme.palette.primary.light}, ${theme.palette.primary.main})`,
    top: '70%',
    left: '20%',
    animationDelay: '6s',
    [theme.breakpoints.down('md')]: {
      width: '90px',
      height: '90px',
      top: '68%',
      left: '18%',
    },
    [theme.breakpoints.down('sm')]: {
      width: '60px',
      height: '60px',
      top: '65%',
      left: '15%',
    },
  },
  '&:nth-of-type(5)': {
    width: '100px',
    height: '100px',
    background: `linear-gradient(135deg, ${theme.palette.secondary.light}, ${theme.palette.secondary.main})`,
    bottom: '10%',
    left: '60%',
    animationDelay: '8s',
    [theme.breakpoints.down('md')]: {
      width: '75px',
      height: '75px',
      bottom: '8%',
      left: '58%',
    },
    [theme.breakpoints.down('sm')]: {
      width: '50px',
      height: '50px',
      bottom: '5%',
      left: '55%',
    },
  },
}));

const StyledRibbon = styled(Box)(({ theme }) => ({
  position: 'relative',
  background: '#1f3d4f',
  color: 'white',
  padding: '5px 20px',
  fontSize: '15px',
  fontWeight: 500,
  display: 'inline-block',
  borderRadius: '2px',
  whiteSpace: 'nowrap',
  [theme.breakpoints.down('md')]: {
    padding: '5px 16px',
    fontSize: '13px',
  },
  [theme.breakpoints.down('sm')]: {
    padding: '4px 12px',
    fontSize: '11px',
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    left: '106px',
    top: '1.5px',
    width: 0,
    height: 0,
    borderTop: '15px solid #1f3d4f',
    borderBottom: '15px solid #1f3d4f',
    borderRight: '20px solid transparent',
    [theme.breakpoints.down('md')]: {
      left: 'calc(50% - 40px)',
      top: '1px',
      borderTop: '13px solid #1f3d4f',
      borderBottom: '13px solid #1f3d4f',
      borderRight: '18px solid transparent',
    },
    [theme.breakpoints.down('sm')]: {
      left: 'calc(50% - 30px)',
      top: '0.5px',
      borderTop: '12px solid #1f3d4f',
      borderBottom: '12px solid #1f3d4f',
      borderRight: '15px solid transparent',
    },
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    right: '106px',
    top: '1.5px',
    width: 0,
    height: 0,
    borderTop: '15px solid #1f3d4f',
    borderBottom: '15px solid #1f3d4f',
    borderLeft: '20px solid transparent',
    [theme.breakpoints.down('md')]: {
      right: 'calc(50% - 40px)',
      top: '1px',
      borderTop: '13px solid #1f3d4f',
      borderBottom: '13px solid #1f3d4f',
      borderLeft: '18px solid transparent',
    },
    [theme.breakpoints.down('sm')]: {
      right: 'calc(50% - 30px)',
      top: '0.5px',
      borderTop: '12px solid #1f3d4f',
      borderBottom: '12px solid #1f3d4f',
      borderLeft: '15px solid transparent',
    },
  },
}));

const Dashboard: React.FC<{ userInformation?: any; applicationState?: any }> = (props: any) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userInformation } = props || {};
  const { user: mockUser, stats, recentActivity: propsRecentActivity } = userInformation || {};
  const { user: auth0User, isAuthenticated, isLoading, error } = useAuth0();

  // Task state - fetch from backend
  const [userTasks, setUserTasks] = useState<any[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasksError, setTasksError] = useState<string | null>(null);

  // Task completion state (for backward compatibility)
  const [taskCompletion, setTaskCompletion] = useState({
    intakeForm: false,
    paymentLink: false,
    customDocument: false
  });

  // Task iframe dialog state
  const [showTaskIframe, setShowTaskIframe] = useState(false);
  const [selectedTaskUrl, setSelectedTaskUrl] = useState<string>('');
  const [selectedTaskTitle, setSelectedTaskTitle] = useState<string>('');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [selectedTaskFormPerma, setSelectedTaskFormPerma] = useState<string>('');
  const [isSubmittingTask, setIsSubmittingTask] = useState(false);

  // Application Incharge loading state
  const [applicationManagerLoading, setApplicationManagerLoading] = useState(false);
  const [applicationManagerError, setApplicationManagerError] = useState<string | null>(null);

  // AIC Modal state
  const [aicModalOpen, setAicModalOpen] = useState(false);
  const [aicData, setAicData] = useState<any>(null);
  const [aicLoading, setAicLoading] = useState(false);

  // Banner state
  const [userBanners, setUserBanners] = useState<Banner[]>([]);
  const [bannersLoading, setBannersLoading] = useState(false);
  const [dismissedBanners, setDismissedBanners] = useState<Set<string>>(new Set());

  // Overdue payment banner state
  const [overdueStatus, setOverdueStatus] = useState<UserOverdueStatusResponse | null>(null);
  const [isLoadingOverdueStatus, setIsLoadingOverdueStatus] = useState(false);

  // Info dialog state
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);
  const [infoDialogContent, setInfoDialogContent] = useState<{ title: string; description: string } | null>(null);

  // Dashboard stats state
  const [dashboardStats, setDashboardStats] = useState<{
    jobsApplied: number;
    timeSaved: string;
    responsesCount: number;
  } | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  // Recent activity state
  const [recentActivityList, setRecentActivityList] = useState<any[]>([]);
  const [recentActivityLoading, setRecentActivityLoading] = useState(false);
  const [recentActivityError, setRecentActivityError] = useState<string | null>(null);
  const [viewAllActivityOpen, setViewAllActivityOpen] = useState(false);

  // Limit initial display to 3 most recent activities
  const INITIAL_ACTIVITY_LIMIT = 3;

  // Helper function to calculate time saved based on jobs applied
  // Each job application saves 3-6 minutes (randomized for realism)
  const calculateTimeSaved = (jobsApplied: number): string => {
    if (jobsApplied === 0) return '0 hr';

    // Calculate total minutes: jobsApplied * (3-6 minutes per job)
    // Using average of 4.5 minutes per job
    const totalMinutes = jobsApplied * 4.5;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.round(totalMinutes % 60);

    if (hours === 0) {
      return `${minutes} min`;
    } else if (minutes === 0) {
      return `${hours} hr`;
    } else {
      return `${hours} hr ${minutes} min`;
    }
  };

  // Helper function to open info dialog
  const handleInfoClick = (title: string, description: string) => {
    setInfoDialogContent({ title, description });
    setInfoDialogOpen(true);
  };

  // Helper function to close info dialog
  const handleInfoClose = () => {
    setInfoDialogOpen(false);
    setInfoDialogContent(null);
  };

  // Handle AIC modal open
  const handleOpenAICModal = async () => {
    setAicModalOpen(true);
    setAicLoading(true);

    try {
      // Get AIC user ID from current user's application_representative_user_id
      const applicationRepUserId =
        backendUser?.application_representative_user_id ||
        reduxUserInformation?.user?.application_representative_user_id ||
        reduxUserInformation?.user?.db_user?.application_representative_user_id ||
        backendUser?.db_user?.application_representative_user_id;

      if (applicationRepUserId) {
        const aicData = await getUserById(applicationRepUserId);
        const userData = aicData?.user || aicData?.db_user || aicData;
        setAicData(userData);
      } else {
        setAicData(null);
      }
    } catch (error) {
      setAicData(null);
    } finally {
      setAicLoading(false);
    }
  };

  const handleCloseAICModal = () => {
    setAicModalOpen(false);
    setAicData(null);
  };

  // Get backend data from Redux
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const directPremiumSubscription = useSelector((state: any) => state.userInformation?.premiumSubscription);
  const reduxUserInformation = useSelector((state: any) => state.userInformation);
  const applicationManager = useSelector((state: any) => state.userInformation?.applicationManager);

  // Use dynamic recent activity from backend, fallback to Redux/props
  const recentActivity = recentActivityList.length > 0
    ? recentActivityList
    : (reduxUserInformation?.recentActivity || propsRecentActivity || []);

  // Use props or Redux data
  const finalUserInformation = userInformation || reduxUserInformation || {};

  // Get user properties (backend data priority)
  const userName = backendUser?.name || auth0User?.name || auth0User?.nickname || auth0User?.email?.split('@')[0] || mockUser?.name || 'User';
  const userEmail = backendUser?.email || auth0User?.email || mockUser?.email || 'user@example.com';
  const userPicture = backendUser?.avatar || backendUser?.picture || auth0User?.picture || auth0User?.avatar || mockUser?.avatar;

  // Check if user has premium subscription
  const isPremiumUser = ['Premium Plan', 'Elite', 'Essentials', 'Premium'].includes(directPremiumSubscription?.type);

  // Get plan name for ribbon display
  const getPlanName = () => {
    const planType = directPremiumSubscription?.type;
    if (planType === 'Premium Plan' || planType === 'Premium') {
      return 'Premium';
    }
    if (planType === 'Elite') {
      return 'Elite';
    }
    if (planType === 'Essentials') {
      return 'Essentials';
    }
    return null;
  };

  const planName = getPlanName();

  // Calculate subscription progress based on start and end dates
  const getSubscriptionProgress = () => {
    if (!directPremiumSubscription?.startDate || !directPremiumSubscription?.endDate) {
      return {
        percentage: 0,
        daysElapsed: 0,
        totalDays: 0,
        daysRemaining: 0,
        startDate: null,
        endDate: null
      };
    }

    const startDate = new Date(directPremiumSubscription.startDate);
    const endDate = new Date(directPremiumSubscription.endDate);
    const today = new Date();

    // Reset time to compare dates only
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const daysElapsed = Math.max(0, Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
    const daysRemaining = Math.max(0, totalDays - daysElapsed);

    // Calculate percentage (capped at 100%)
    const percentage = totalDays > 0 ? Math.min(100, (daysElapsed / totalDays) * 100) : 0;

    return {
      percentage,
      daysElapsed,
      totalDays,
      daysRemaining,
      startDate: startDate,
      endDate: endDate
    };
  };

  const subscriptionProgress = getSubscriptionProgress();

  // Compute stats - use dashboardStats (from API) with fallback to stats from props
  const displayStats = dashboardStats || {
    ...stats,
    responsesCount: stats?.responsesCount || 0
  } || {
    jobsApplied: 0,
    timeSaved: '0 hr',
    responsesCount: 0
  };

  // Premium Lock Component - Blur Effect with Lock Icon
  const PremiumLock = ({ children, infoTooltip }: { children: React.ReactNode; infoTooltip?: string }) => {
    if (isPremiumUser) {
      return <>{children}</>;
    }

    return (
      <Box sx={{ position: 'relative' }}>
        {children}
        <PremiumLockOverlay>
          <Box sx={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            opacity: 0.9,
            mb: 2
          }}>
            <Lock size={24} color="white" />
          </Box>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Rotunda Regular, sans-serif",
              color: theme.palette.primary.main,
              textAlign: 'center',
              fontWeight: 600,
              fontSize: '0.9rem',
              opacity: 0.9,
              mb: 2
            }}
          >
            Upgrade plan to unlock
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/upgrade')}
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              color: 'white',
              fontWeight: 600,
              px: 3,
              py: 1,
              borderRadius: '8px',
              textTransform: 'none',
              fontSize: '0.875rem',
              boxShadow: `0 4px 12px ${theme.palette.primary.main}40`,
              '&:hover': {
                background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`,
                transform: 'translateY(-2px)',
                boxShadow: `0 6px 16px ${theme.palette.primary.main}60`,
              },
              transition: 'all 0.3s ease'
            }}
          >
            Upgrade Now
          </Button>
        </PremiumLockOverlay>
      </Box>
    );
  };

  // Check admin status (Application_Incharge, Job_Collector, or Super_Admin)
  const isAdmin = auth0User?.user_metadata?.role === 'Application_Incharge' ||
    auth0User?.auth0_data?.user_metadata?.role === 'Application_Incharge' ||
    backendUser?.user_metadata?.role === 'Application_Incharge' ||
    backendUser?.auth0_data?.user_metadata?.role === 'Application_Incharge' ||
    auth0User?.user_metadata?.role === 'Job_Collector' ||
    auth0User?.auth0_data?.user_metadata?.role === 'Job_Collector' ||
    backendUser?.user_metadata?.role === 'Job_Collector' ||
    backendUser?.auth0_data?.user_metadata?.role === 'Job_Collector' ||
    auth0User?.user_metadata?.role === 'Super_Admin' ||
    auth0User?.auth0_data?.user_metadata?.role === 'Super_Admin' ||
    backendUser?.user_metadata?.role === 'Super_Admin' ||
    backendUser?.auth0_data?.user_metadata?.role === 'Super_Admin';

  // Fetch Application Incharge data when user has application_representative_user_id
  useEffect(() => {
    const fetchApplicationManager = async () => {
      // Get application_representative_user_id from multiple possible sources
      const applicationRepUserId =
        backendUser?.application_representative_user_id ||
        reduxUserInformation?.user?.application_representative_user_id ||
        reduxUserInformation?.user?.db_user?.application_representative_user_id ||
        backendUser?.db_user?.application_representative_user_id;

      // Check if user doesn't have an assigned Application Incharge (valid state, not an error)
      if (isAuthenticated && !applicationRepUserId) {
        // Only clear if we already have data (user's Application Incharge was removed)
        if (applicationManager) {
          dispatch(setApplicationManager(null as any));
        }
        setApplicationManagerError(null);
        setApplicationManagerLoading(false);
        return;
      }

      // Only fetch if:
      // 1. User is authenticated
      // 2. We have application_representative_user_id
      // 3. We haven't already fetched the application manager (or it's null)
      // 4. We're not already loading
      if (
        isAuthenticated &&
        applicationRepUserId &&
        applicationRepUserId.trim() !== '' &&
        !applicationManager &&
        !applicationManagerLoading
      ) {
        try {
          setApplicationManagerLoading(true);
          setApplicationManagerError(null);

          // Fetch Application Incharge details from backend
          const applicationInchargeData = await getUserById(applicationRepUserId);

          // Handle different response formats - could be direct object, wrapped in user property, or db_user
          const userData = applicationInchargeData?.user ||
            applicationInchargeData?.db_user ||
            applicationInchargeData;

          if (userData && (userData.user_id || userData._id || userData.email)) {
            // Format the data for Redux state
            const managerData = {
              name: userData.name ||
                `${userData.given_name || ''} ${userData.family_name || ''}`.trim() ||
                userData.email?.split('@')[0] ||
                'Application Incharge',
              email: userData.email || 'N/A',
              avatar: userData.picture ||
                userData.avatar ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name || userData.email?.split('@')[0] || 'AI')}&background=random`
            };

            // Update Redux state with fetched data
            dispatch(setApplicationManager(managerData as any));
            setApplicationManagerError(null);
          } else {
            throw new Error('Application Incharge data not found in response');
          }
        } catch (error: any) {
          setApplicationManagerError('Unable to load Application Incharge information');
          // Don't set fallback data on error - let it show the error state
        } finally {
          setApplicationManagerLoading(false);
        }
      }
    };

    fetchApplicationManager();
  }, [
    isAuthenticated,
    backendUser?.application_representative_user_id,
    applicationManager,
    applicationManagerLoading,
    dispatch,
    reduxUserInformation?.user?.application_representative_user_id
  ]);

  // Fetch user banners on login
  useEffect(() => {
    const fetchBanners = async () => {
      // Try to get user_id from multiple possible sources
      const userId = backendUser?.user_id ||
        backendUser?.id ||
        backendUser?.sub ||
        auth0User?.sub ||
        reduxUserInformation?.user?.user_id ||
        reduxUserInformation?.user?.id ||
        reduxUserInformation?.user?.sub;

      if (isAuthenticated && userId) {
        try {
          setBannersLoading(true);
          const banners = await FirstStepBannerService.getUserBanners(userId);
          setUserBanners(banners || []);
        } catch (error) {
        } finally {
          setBannersLoading(false);
        }
      }
    };

    fetchBanners();
  }, [isAuthenticated, backendUser?.user_id, backendUser?.id, backendUser?.sub, auth0User?.sub, reduxUserInformation?.user?.user_id]);

  // Fetch overdue payment status
  useEffect(() => {
    const fetchOverdueStatus = async () => {
      const userId = backendUser?.user_id || backendUser?.id || backendUser?.sub || auth0User?.sub;
      if (!userId) return;

      try {
        setIsLoadingOverdueStatus(true);
        const status = await FirstStepOverduePaymentsService.getUserOverdueStatus(userId);
        if (status.success && status.isOverdue && status.showBanner) {
          setOverdueStatus(status);
        } else {
          setOverdueStatus(null);
        }
      } catch (error) {
        setOverdueStatus(null);
      } finally {
        setIsLoadingOverdueStatus(false);
      }
    };

    fetchOverdueStatus();
  }, [backendUser?.user_id, backendUser?.id, backendUser?.sub, auth0User?.sub]);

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

  // Fetch dashboard stats from backend
  useEffect(() => {
    const fetchDashboardStats = async () => {
      const userId = backendUser?.user_id ||
        backendUser?.id ||
        backendUser?.sub ||
        auth0User?.sub ||
        reduxUserInformation?.user?.user_id ||
        reduxUserInformation?.user?.sub ||
        reduxUserInformation?.user?.id;

      if (isAuthenticated && userId) {
        try {
          setStatsLoading(true);
          setStatsError(null);

          const result = await FirstStepUserDashboardService.getDashboardStats(userId);

          if (result.success && result.stats) {
            const { jobsApplied, responsesCount } = result.stats;
            const timeSaved = calculateTimeSaved(jobsApplied || 0);

            const statsData = {
              jobsApplied: jobsApplied || 0,
              timeSaved,
              responsesCount: responsesCount || 0
            };

            setDashboardStats(statsData);

            // Update Redux store with fetched stats
            const fullStatsData = {
              ...statsData,
              daysLeft: 0,
              totalDays: 0,
              activeApplications: 0
            };
            dispatch(setStats(fullStatsData as any));
          } else {
            // Fallback to default stats if fetch fails
            setDashboardStats({
              jobsApplied: 0,
              timeSaved: '0 hr',
              responsesCount: 0
            });
          }
        } catch (error: any) {
          setStatsError(error.message || 'Failed to load stats');
          // Fallback to default stats on error
          setDashboardStats({
            jobsApplied: 0,
            timeSaved: '0 hr',
            responsesCount: 0
          });
        } finally {
          setStatsLoading(false);
        }
      } else {
        // For non-premium users or when not authenticated, set default stats
        setDashboardStats({
          jobsApplied: 0,
          timeSaved: '0 hr',
          responsesCount: 0
        });
      }
    };

    fetchDashboardStats();
  }, [isAuthenticated, backendUser?.user_id, backendUser?.id, backendUser?.sub, auth0User?.sub, reduxUserInformation?.user?.user_id, isPremiumUser, dispatch]);

  // Fetch recent activity from backend
  useEffect(() => {
    const fetchRecentActivity = async () => {
      const userId = backendUser?.user_id ||
        backendUser?.id ||
        backendUser?.sub ||
        auth0User?.sub ||
        reduxUserInformation?.user?.user_id ||
        reduxUserInformation?.user?.sub ||
        reduxUserInformation?.user?.id;

      if (isAuthenticated && userId) {
        try {
          setRecentActivityLoading(true);
          setRecentActivityError(null);

          const activities = await getRecentActivity(userId, 10);

          setRecentActivityList(activities);
        } catch (error: any) {
          setRecentActivityError(error.message || 'Failed to load recent activity');
          setRecentActivityList([]);
        } finally {
          setRecentActivityLoading(false);
        }
      } else {
        setRecentActivityList([]);
      }
    };

    fetchRecentActivity();

    // Refetch every minute to keep activity fresh
    const interval = setInterval(fetchRecentActivity, 60000);
    return () => clearInterval(interval);
  }, [isAuthenticated, backendUser?.user_id, backendUser?.id, backendUser?.sub, auth0User?.sub, reduxUserInformation?.user?.user_id]);

  // Fetch user tasks from backend
  useEffect(() => {
    const fetchTasks = async () => {
      const userId = backendUser?.user_id ||
        backendUser?.id ||
        backendUser?.sub ||
        auth0User?.sub ||
        reduxUserInformation?.user?.user_id ||
        reduxUserInformation?.user?.id ||
        reduxUserInformation?.user?.sub;

      if (isAuthenticated && userId && !isAdmin) {
        try {
          setTasksLoading(true);
          setTasksError(null);

          const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
          const response = await fetch(`${API_BASE_URL}/firstStep/task/user`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ user_id: userId }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
          }

          const result = await response.json();

          if (result.success && result.data) {
            setUserTasks(result.data || []);
            // Update taskCompletion state based on fetched tasks for backward compatibility
            const completedTasks = result.data.filter((task: any) => task.task_status === 'COMPLETED');
            setTaskCompletion({
              intakeForm: completedTasks.some((task: any) => task.task_type === 'intake-form'),
              paymentLink: completedTasks.some((task: any) => task.task_type === 'payment-link'),
              customDocument: completedTasks.some((task: any) => task.task_type === 'custom-document')
            });
          } else {
            setUserTasks([]);
          }
        } catch (error: any) {
          setTasksError(error.message || 'Failed to load tasks');
          setUserTasks([]);
        } finally {
          setTasksLoading(false);
        }
      }
    };

    fetchTasks();
  }, [isAuthenticated, backendUser?.user_id, backendUser?.id, backendUser?.sub, auth0User?.sub, reduxUserInformation?.user?.user_id, isAdmin]);

  // Function to get URL for task type from backend proxy
  const getTaskUrl = async (task: any): Promise<{ url: string; formPerma: string; formName: string } | null> => {
    // First check if task has a URL field (for backward compatibility)
    if (task.task_url) {
      return {
        url: task.task_url,
        formPerma: '',
        formName: task.task_title || 'Task'
      };
    }

    try {
      const userId = backendUser?.user_id ||
        backendUser?.id ||
        backendUser?.sub ||
        auth0User?.sub ||
        reduxUserInformation?.user?.user_id ||
        reduxUserInformation?.user?.id ||
        reduxUserInformation?.user?.sub;

      if (!userId) {
        return null;
      }

      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${API_BASE_URL}/firstStep/form/getUrl`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          task_type: task.task_type,
          user_id: userId
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success && result.data) {
        return {
          url: result.data.url,
          formPerma: result.data.formPerma || '',
          formName: result.data.formName || task.task_title || 'Task'
        };
      }

      return null;
    } catch (error: any) {
      return null;
    }
  };

  // Function to handle task button click - opens iframe dialog
  const handleTaskButtonClick = async (task: any) => {
    try {
      const formData = await getTaskUrl(task);

      if (formData && formData.url) {
        setSelectedTaskUrl(formData.url);
        setSelectedTaskTitle(formData.formName);
        setSelectedTask(task);
        setSelectedTaskFormPerma(formData.formPerma || '');
        setShowTaskIframe(true);
      } else {
        alert('Task URL not available. Please contact support.');
      }
    } catch (error: any) {
      alert('Failed to load task. Please try again.');
    }
  };

  // Function to handle task completion - marks task as completed and closes iframe
  const handleTaskComplete = async () => {
    if (!selectedTask) {
      return;
    }

    try {
      setIsSubmittingTask(true);
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${API_BASE_URL}/firstStep/task`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          task_id: selectedTask._id,
          task_status: 'COMPLETED'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      // Update local state - mark as completed (it will disappear from display)
      setUserTasks((prevTasks: any[]) =>
        prevTasks.map((t: any) =>
          t._id === selectedTask._id ? { ...t, task_status: 'COMPLETED' } : t
        )
      );

      // Update taskCompletion state for backward compatibility
      if (selectedTask.task_type === 'intake-form') {
        setTaskCompletion((prev: any) => ({ ...prev, intakeForm: true }));
      } else if (selectedTask.task_type === 'payment-link') {
        setTaskCompletion((prev: any) => ({ ...prev, paymentLink: true }));
      } else if (selectedTask.task_type === 'custom-document') {
        setTaskCompletion((prev: any) => ({ ...prev, customDocument: true }));
      }

      // Close the dialog
      setShowTaskIframe(false);
      setSelectedTask(null);
      setSelectedTaskUrl('');
      setSelectedTaskTitle('');
      setSelectedTaskFormPerma('');

      // Refresh tasks list to get updated status
      const userId = backendUser?.user_id ||
        backendUser?.id ||
        backendUser?.sub ||
        auth0User?.sub ||
        reduxUserInformation?.user?.user_id ||
        reduxUserInformation?.user?.id ||
        reduxUserInformation?.user?.sub;

      if (userId) {
        try {
          const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
          const refreshResponse = await fetch(`${API_BASE_URL}/firstStep/task/user`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ user_id: userId }),
          });

          if (refreshResponse.ok) {
            const refreshResult = await refreshResponse.json();
            if (refreshResult.success && refreshResult.data) {
              setUserTasks(refreshResult.data || []);
            }
          }
        } catch (refreshError) {
        }
      }
    } catch (error: any) {
      // Don't show alert, just log the error
    } finally {
      setIsSubmittingTask(false);
    }
  };

  // Redirect logic for authenticated users
  useEffect(() => {
    if (isAuthenticated && finalUserInformation?.userRole) {
      const currentPath = window.location.pathname;

      // Handle root route redirects
      if (currentPath === '/') {
        if (finalUserInformation?.isAdmin) {
          if (finalUserInformation?.userRole === 'Application_Incharge') {
            navigate('/application-incharge/dashboard', { replace: true });
          } else if (finalUserInformation?.userRole === 'Job_Collector') {
            navigate('/job-collector/dashboard', { replace: true });
          } else if (finalUserInformation?.userRole === 'Super_Admin') {
            navigate('/super-admin/dashboard', { replace: true });
          }
        } else if (!finalUserInformation?.isAdmin && finalUserInformation?.userRole !== null) {
          navigate('/dashboard', { replace: true });
        }
      }

      // Handle wrong route redirects for admin users
      if (finalUserInformation?.isAdmin) {
        if (finalUserInformation?.userRole === 'Application_Incharge' && (currentPath.includes('/job-collector/') || currentPath.includes('/super-admin/'))) {
          navigate('/application-incharge/dashboard', { replace: true });
        } else if (finalUserInformation?.userRole === 'Job_Collector' && (currentPath.includes('/application-incharge/') || currentPath.includes('/super-admin/'))) {
          navigate('/job-collector/dashboard', { replace: true });
        } else if (finalUserInformation?.userRole === 'Super_Admin' && (currentPath.includes('/application-incharge/') || currentPath.includes('/job-collector/'))) {
          navigate('/super-admin/dashboard', { replace: true });
        }
      }
    }
  }, [isAuthenticated, finalUserInformation?.isAdmin, finalUserInformation?.userRole, navigate]);

  // Debug admin role check
  const isWaitingForRole = isAuthenticated && finalUserInformation.userRole === null;

  // Check if should show redirect loader
  const shouldShowRedirectLoader = isAuthenticated && window.location.pathname === '/' &&
    ((finalUserInformation?.isAdmin) || (!finalUserInformation?.isAdmin && finalUserInformation?.userRole !== null));

  // Show loading state
  const shouldShowLoading = isLoading || (isAuthenticated && finalUserInformation.userRole === null);

  // Show welcome page when not authenticated
  const shouldShowWelcome = isAuthenticated === false;

  // Dynamic iframe creation and postMessage listener for intake form
  useEffect(() => {
    if (!showTaskIframe || !selectedTaskUrl) {
      return;
    }

    // If no formPerma, use simple iframe approach
    if (!selectedTaskFormPerma) {
      return;
    }

    const formPerma = selectedTaskFormPerma;
    const containerId = `zf_div_${formPerma}`;

    // Wait for the container to be available in the DOM
    let retryCount = 0;
    const maxRetries = 20; // Max 2 seconds of retries

    const createIframe = () => {
      const container = document.getElementById(containerId);

      if (!container) {
        retryCount++;
        if (retryCount < maxRetries) {
          // Retry after a short delay if container not found
          setTimeout(createIframe, 100);
        } else {
        }
        return;
      }

      // Clear any existing iframe
      container.innerHTML = '';

      // Create iframe dynamically
      try {
        const iframe = document.createElement('iframe');
        let ifrmSrc = `${selectedTaskUrl}`;

        // Handle UTM parameters (if needed in future)
        try {
          if (typeof (window as any).ZFAdvLead !== "undefined" && typeof (window as any).zfutm_zfAdvLead !== "undefined") {
            const ZFAdvLead = (window as any).ZFAdvLead;
            const zfutm_zfAdvLead = (window as any).zfutm_zfAdvLead;
            for (let prmIdx = 0; prmIdx < ZFAdvLead.utmPNameArr.length; prmIdx++) {
              const utmPm = ZFAdvLead.utmPNameArr[prmIdx];
              const utmPmName = (ZFAdvLead.isSameDomian && (ZFAdvLead.utmcustPNameArr.indexOf(utmPm) == -1)) ? "zf_" + utmPm : utmPm;
              const utmVal = zfutm_zfAdvLead.zfautm_gC_enc(ZFAdvLead.utmPNameArr[prmIdx]);
              if (typeof utmVal !== "undefined" && utmVal != "") {
                if (ifrmSrc.indexOf('?') > 0) {
                  ifrmSrc = ifrmSrc + '&' + utmPmName + '=' + utmVal;
                } else {
                  ifrmSrc = ifrmSrc + '?' + utmPmName + '=' + utmVal;
                }
              }
            }
          }
          if (typeof (window as any).ZFLead !== "undefined" && typeof (window as any).zfutm_zfLead !== "undefined") {
            const ZFLead = (window as any).ZFLead;
            const zfutm_zfLead = (window as any).zfutm_zfLead;
            for (let prmIdx = 0; prmIdx < ZFLead.utmPNameArr.length; prmIdx++) {
              const utmPm = ZFLead.utmPNameArr[prmIdx];
              const utmVal = zfutm_zfLead.zfutm_gC_enc(ZFLead.utmPNameArr[prmIdx]);
              if (typeof utmVal !== "undefined" && utmVal != "") {
                if (ifrmSrc.indexOf('?') > 0) {
                  ifrmSrc = ifrmSrc + '&' + utmPm + '=' + utmVal;
                } else {
                  ifrmSrc = ifrmSrc + '?' + utmPm + '=' + utmVal;
                }
              }
            }
          }
        } catch (e) {
          // UTM parameter handling error - silently continue
        }

        iframe.src = ifrmSrc;
        // Styles are handled by Box CSS ('& iframe'), only set essential attributes
        iframe.setAttribute("aria-label", selectedTaskTitle || 'Premium Intake Form');
        iframe.setAttribute("allow", "geolocation;");
        iframe.setAttribute("frameborder", "0");

        // Container styles are handled by Box CSS ('& > div')

        container.appendChild(iframe);
      } catch (e) {
      }
    };

    // Start creating iframe after a delay to ensure Dialog is fully rendered
    // Use requestAnimationFrame for better timing
    const timeoutId = setTimeout(() => {
      requestAnimationFrame(() => {
        createIframe();
      });
    }, 100);

    // PostMessage listener for dynamic height adjustment and form completion detection
    const handleMessage = (event: MessageEvent) => {
      try {
        const evntData = event.data;
        if (evntData && typeof evntData === 'string') {
          const zf_ifrm_data = evntData.split("|");

          // Check for form completion message (Zoho Forms sends completion messages)
          // Format: "formperma|status|message" or similar completion indicators
          if (zf_ifrm_data.length >= 2) {
            const zf_perma = zf_ifrm_data[0];
            const status = zf_ifrm_data[1]?.toLowerCase();

            // Check if this is a completion message for our form
            if (zf_perma === formPerma && selectedTask) {
              // Check for completion indicators
              const completionIndicators = ['submitted', 'completed', 'success', 'thank you', 'thankyou'];
              const isCompleted = completionIndicators.some(indicator =>
                status.includes(indicator) ||
                evntData.toLowerCase().includes(indicator)
              );

              if (isCompleted) {
                // Auto-complete the task
                handleTaskComplete();
                return;
              }
            }
          }

          // Handle height adjustment messages - make iframe match form content size
          if (zf_ifrm_data.length == 2 || zf_ifrm_data.length == 3) {
            const zf_perma = zf_ifrm_data[0];
            const formHeight = parseInt(zf_ifrm_data[1], 10);
            const zf_ifrm_ht_nw = (formHeight + 15) + "px"; // Add small buffer

            const container = document.getElementById(containerId);
            const iframeElement = container?.getElementsByTagName("iframe")[0] as HTMLIFrameElement;

            if (iframeElement && iframeElement.src.indexOf('formperma') > 0 && iframeElement.src.indexOf(zf_perma) > 0) {
              const prevIframeHeight = iframeElement.style.height;
              let zf_tout = false;

              if (zf_ifrm_data.length == 3) {
                iframeElement.scrollIntoView();
                zf_tout = true;
              }

              // Update iframe height to match form content
              if (prevIframeHeight != zf_ifrm_ht_nw) {
                if (zf_tout) {
                  setTimeout(() => {
                    iframeElement.style.height = zf_ifrm_ht_nw;
                    // Also update container height to match
                    if (container) {
                      container.style.height = zf_ifrm_ht_nw;
                    }
                  }, 500);
                } else {
                  iframeElement.style.height = zf_ifrm_ht_nw;
                  // Also update container height to match
                  if (container) {
                    container.style.height = zf_ifrm_ht_nw;
                  }
                }
              }
            }
          }
        }

        // Also check for JSON completion messages
        if (evntData && typeof evntData === 'object') {
          const data = evntData as any;
          if (data.type === 'form-submit' || data.type === 'form-complete' || data.status === 'completed' || data.status === 'submitted') {
            if (selectedTask) {
              handleTaskComplete();
            }
          }
        }
      } catch (e) {
        // PostMessage handling error - silently continue
      }
    };

    window.addEventListener('message', handleMessage);

    // Cleanup function
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('message', handleMessage);
      const container = document.getElementById(containerId);
      if (container) {
        container.innerHTML = '';
      }
    };
  }, [showTaskIframe, selectedTaskFormPerma, selectedTaskUrl, selectedTaskTitle, selectedTask]);

  // Show redirect loader for authenticated users
  if (shouldShowRedirectLoader) {
    return (
      <Box sx={{
        minHeight: 'calc(100vh - 80px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
        gap: 3,
        p: 4,
      }}>
        <CircularProgress
          size={60}
          thickness={4}
          sx={{
            color: theme.palette.primary.main,
            mb: 1
          }}
        />
        <Typography
          variant="h4"
          color="text.secondary"
          sx={{
            textAlign: 'center',
            fontWeight: 600,
            maxWidth: '500px',
            mb: 1
          }}
        >
          Redirecting...
        </Typography>
        <Typography
          variant="h6"
          color="text.disabled"
          sx={{
            textAlign: 'center',
            maxWidth: '600px',
            fontWeight: 400
          }}
        >
          Please wait while we redirect you to your dashboard...
        </Typography>
        <Box sx={{
          mt: 4,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          color: theme.palette.primary.main,
          opacity: 0.7
        }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            FirstStep
          </Typography>
        </Box>
      </Box>
    );
  }

  if (shouldShowLoading) {
    let loadingMessage = 'Loading...';

    if (finalUserInformation.isLoggingOut) {
      loadingMessage = 'Signing out...';
    } else if (isWaitingForRole) {
      loadingMessage = 'Determining user role...';
    } else if (isLoading) {
      loadingMessage = 'Signing in...';
    }

    return (
      <Fade in={true} timeout={800}>
        <Box sx={{
          minHeight: 'calc(100vh - 80px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
          gap: 3,
          p: 4,
        }}>
          <CircularProgress
            size={60}
            thickness={4}
            sx={{
              color: theme.palette.primary.main,
              mb: 1
            }}
          />
          <Typography
            variant="h4"
            color="text.secondary"
            sx={{
              textAlign: 'center',
              fontWeight: 600,
              maxWidth: '500px',
              mb: 1
            }}
          >
            {loadingMessage}
          </Typography>
          <Typography
            variant="h6"
            color="text.disabled"
            sx={{
              textAlign: 'center',
              maxWidth: '600px',
              fontWeight: 400
            }}
          >
            Please wait while we process your request...
          </Typography>
          <Box sx={{
            mt: 4,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            color: theme.palette.primary.main,
            opacity: 0.7
          }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              FirstStep
            </Typography>
          </Box>
        </Box>
      </Fade>
    );
  }

  // Show welcome page for non-authenticated users
  if (shouldShowWelcome) {
    // Handle smooth scroll for hash links
    useEffect(() => {
      const handleHashChange = () => {
        const hash = window.location.hash;
        if (hash) {
          const element = document.querySelector(hash);
          if (element) {
            setTimeout(() => {
              element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
          }
        }
      };

      // Handle initial hash
      handleHashChange();

      // Handle hash changes
      window.addEventListener('hashchange', handleHashChange);
      return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    return (
      <>
        <Hero />
        <WhyFirstStep />
        <KeyMetrics />
        <KMetrics />
        <LogoCarousel folder="University logos" title="Trusted by students from" />
        <LogoCarousel folder="Company Logos" title="Placed at companies like" />
        <HowItWorks />
        <Box id="pricing">
          <Pricing />
        </Box>
        <CTA />
        <Footer />
        <WhatsAppButton />
      </>
    );
  }

  // Redirect admin users to the admin dashboard route
  if (isAuthenticated && isAdmin) {
    navigate('/application-incharge/dashboard');
    return null; // Prevent rendering while redirecting
  }

  // Get visible banners (not dismissed)
  const visibleBanners = userBanners.filter(banner => !dismissedBanners.has(banner._id));

  const handleDismissBanner = async (bannerId: string) => {
    try {
      const userId = backendUser?.user_id ||
        backendUser?.id ||
        backendUser?.sub ||
        auth0User?.sub ||
        reduxUserInformation?.user?.user_id;
      if (userId) {
        await FirstStepBannerService.dismissBanner(bannerId, userId);
        setDismissedBanners(prev => new Set([...prev, bannerId]));
        // Refresh banners
        const banners = await FirstStepBannerService.getUserBanners(userId);
        setUserBanners(banners || []);
      }
    } catch (error) {
    }
  };

  return (
    <Box sx={{
      minHeight: 'calc(100vh - 80px)',
      background: '#ffffff',
    }}>
      {/* Overdue Payment Banner - Non-dismissible after Day 35 */}
      {isAuthenticated && !isLoadingOverdueStatus && overdueStatus && overdueStatus.showBanner && (
        <Modal
          open={true}
          onClose={() => { }} // Non-dismissible
          closeAfterTransition
          slots={{ backdrop: Backdrop }}
          slotProps={{
            backdrop: {
              timeout: 500,
              sx: {
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
              }
            }
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000, // Higher than regular banners
          }}
        >
          <Box
            onClick={(e) => e.stopPropagation()}
            sx={{
              position: 'relative',
              width: { xs: '90%', sm: '80%', md: '70%' },
              maxWidth: '900px',
              outline: 'none',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              sx={{
                width: '100%',
                borderRadius: 4,
                background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 20px 60px rgba(244, 67, 54, 0.3)',
                animation: `${fadeIn} 0.6s ease-out`,
                border: '2px solid #f44336',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '6px',
                  background: 'linear-gradient(90deg, #f44336, #d32f2f)',
                  borderRadius: '4px 4px 0 0',
                },
              }}
            >
              <Box sx={{ p: { xs: 3, sm: 4, md: 5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #f44336, #d32f2f)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <AlertTriangle size={28} color="white" />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      variant="h4"
                      sx={{
                        fontFamily: "Rotunda Regular, sans-serif",
                        fontWeight: 700,
                        color: '#d32f2f',
                        mb: 1,
                        fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' }
                      }}
                    >
                      Payment Overdue
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Your payment is overdue. Please complete your payment to continue using premium features.
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    background: 'rgba(244, 67, 54, 0.05)',
                    border: '1px solid rgba(244, 67, 54, 0.2)',
                    mb: 3,
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#d32f2f' }}>
                    Payment Details
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">Payment Status:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {overdueStatus.paymentStatus}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">Amount Owed:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#d32f2f' }}>
                        ${overdueStatus.amountOwed?.toFixed(2)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">Overdue Days:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#d32f2f' }}>
                        {overdueStatus.overdueDays} days
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button
                    variant="contained"
                    onClick={() => window.location.href = '/#pricing'}
                    sx={{
                      background: 'linear-gradient(135deg, #f44336, #d32f2f)',
                      color: 'white',
                      fontWeight: 600,
                      px: 4,
                      py: 1.5,
                      '&:hover': {
                        background: 'linear-gradient(135deg, #d32f2f, #b71c1c)',
                      }
                    }}
                  >
                    Make Payment
                  </Button>
                </Box>
              </Box>
            </Box>
          </Box>
        </Modal>
      )}

      {/* Banner Overlay Modal - Blocks interaction with dashboard */}
      {isAuthenticated && !bannersLoading && visibleBanners.length > 0 && (
        <Modal
          open={true}
          onClose={() => { }} // Prevent closing by clicking backdrop unless banner is dismissible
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
              width: { xs: '90%', sm: '80%', md: '70%' },
              maxWidth: '900px',
              height: '65vh',
              minHeight: '400px',
              maxHeight: '600px',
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
                {visibleBanners.map((banner) => (
                  <Box
                    key={banner._id}
                    sx={{
                      width: '100%',
                      flexShrink: 0,
                    }}
                  >
                    <BannerComponent
                      type={banner.banner_template_type as 'info' | 'warning' | 'danger' | 'success'}
                      title={banner.banner_title}
                      message={banner.banner_text}
                      isDismissible={banner.is_clearable}
                      onClose={() => handleDismissBanner(banner._id)}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Modal>
      )}

      {/* Hero Section with Welcome Card */}
      <Box sx={{
        background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
        p: { xs: 2, sm: 3, md: 6 },
        pb: { xs: 3, sm: 4, md: 8 },
        mt: isAuthenticated && userBanners.length > 0 ? 0 : 0,
        position: 'relative',
        overflow: 'hidden', // Changed from 'visible' to 'hidden' to contain blobs
        minHeight: { xs: 'auto', md: '500px' },
      }}>
        {/* Animation Blobs - Behind Welcome */}
        <GradientBlob />
        <GradientBlob />
        <GradientBlob />

        {/* Subscription Plan Ribbon - Top Right Corner */}
        {isPremiumUser && planName && (
          <Box
            sx={{
              position: 'absolute',
              top: { xs: 12, sm: 16, md: 24 },
              right: { xs: 12, sm: 16, md: 24 },
              zIndex: 10,
              display: { xs: 'none', sm: 'none', md: 'block' }, // Hide on mobile (≤ 600px)
            }}
          >
            <StyledRibbon>
              {planName}
            </StyledRibbon>
          </Box>
        )}

        <Box sx={{
          maxWidth: '1200px',
          mx: 'auto',
          position: 'relative',
          zIndex: 2, // Above the animation blobs
        }}>
          <Box sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: { xs: 2, sm: 3, md: 4 },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'flex-start',
          }}>
            {/* Left Column - Content */}
            <Box sx={{
              flex: { xs: 1, md: '0 0 45%' },
              width: { xs: '100%', md: '45%' },
              animation: `${fadeIn} 0.8s ease-out`,
              position: 'relative',
              zIndex: 3, // Ensure content is above blobs
            }}>
              <Typography
                variant="h1"
                sx={{
                  fontFamily: "Rotunda Regular, sans-serif",
                  fontWeight: 700,
                  fontSize: { xs: '1.5rem', sm: '2rem', md: '2.75rem', lg: '3.25rem' },
                  lineHeight: { xs: 1.3, md: 1.2 },
                  color: theme.palette.text.primary,
                  mb: { xs: 1.5, sm: 2, md: 2.5 },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                }}
              >
                <Box component="span" sx={{ whiteSpace: { xs: 'normal', sm: 'nowrap' } }}>
                  Welcome,
                </Box>
                <Box component="span" sx={{ color: theme.palette.primary.main, whiteSpace: { xs: 'normal', sm: 'nowrap' } }}>
                  {userName.split(' ')[0]}!
                </Box>
              </Typography>

              <Typography
                variant="h6"
                sx={{
                  color: theme.palette.text.secondary,
                  fontSize: { xs: '0.8rem', sm: '0.95rem', md: '1.125rem' },
                  lineHeight: { xs: 1.5, md: 1.6 },
                  mb: { xs: 2, sm: 2.5, md: 3.5 },
                  fontWeight: 400,
                  pr: { xs: 0, md: 2 },
                }}
              >
                Your personalized dashboard to track your job search progress, learn new skills, practice for interviews, and stay ahead — all in one place.
              </Typography>

              <Box sx={{ display: 'flex', gap: { xs: 1.5, sm: 2 }, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowRight size={18} />}
                  onClick={() => {
                    const dashboardSection = document.getElementById('dashboard-metrics-section');
                    if (dashboardSection) {
                      const offset = 80;
                      const elementPosition = dashboardSection.getBoundingClientRect().top;
                      const offsetPosition = elementPosition + window.pageYOffset - offset;
                      window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                      });
                    }
                  }}
                  sx={{
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                    color: 'white',
                    fontSize: { xs: '0.8rem', sm: '0.875rem', md: '1rem' },
                    py: { xs: 1.25, sm: 1.5 },
                    px: { xs: 2, sm: 2.5, md: 3 },
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 600,
                    width: { xs: '100%', sm: 'auto' },
                    '&:hover': {
                      background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.15)',
                    },
                  }}
                >
                  Explore Dashboard
                </Button>
              </Box>
            </Box>

            {/* Right Column - Visual */}
            <Box sx={{
              flex: { xs: 1, md: '0 0 50%' },
              width: { xs: '100%', md: '50%' },
              animation: `${fadeIn} 1s ease-out`,
              animationDelay: '0.2s',
              ml: { md: '15%' },
              pl: { md: 1 },
              pr: { md: 10 },
              mt: { xs: 1, sm: 2, md: 0 },
              position: 'relative',
              zIndex: 1, // Behind welcome text but above blobs
            }}>
              <VisualCard>
                <BlobShape />
                <BlobShape />
                <BlobShape />
                <BlobShape />
                <BlobShape />

                {/* Icon in center */}
                <Box
                  sx={{
                    position: 'relative',
                    zIndex: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: 60, sm: 80, md: 120 },
                      height: { xs: 60, sm: 80, md: 120 },
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      opacity: 0.6,
                      justifyContent: 'center',
                      animation: `${float} 8s ease-in-out infinite`,
                      border: `2px solid ${theme.palette.primary.light}`,
                    }}
                  >
                  </Box>
                </Box>
              </VisualCard>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Main Content Section */}
      <Box sx={{ p: { xs: 3, md: 6 }, mt: -4 }}>
        <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>

          {/* Profile Section - Moved to Top - Only show for non-premium users */}
          {!isPremiumUser && (
            <StyledCard
              id="profile-section"
              sx={{
                p: { xs: 3, sm: 4, md: 5 },
                mb: { xs: 4, md: 6 },
                background: isPremiumUser
                  ? `linear-gradient(135deg, 
                    rgba(255, 255, 255, 1) 0%, 
                    rgba(248, 250, 252, 1) 50%, 
                    rgba(241, 245, 249, 1) 100%)`
                  : 'white',
                position: 'relative',
                overflow: 'visible',
                border: isPremiumUser
                  ? `2px solid ${theme.palette.primary.main}15`
                  : '1px solid rgba(226, 232, 240, 0.8)',
                '&::before': isPremiumUser ? {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '6px',
                  background: `linear-gradient(90deg, 
                  ${theme.palette.primary.main}, 
                  ${theme.palette.secondary.main}, 
                  #10b981)`,
                  borderRadius: '6px 6px 0 0',
                } : {},
                '&::after': isPremiumUser ? {
                  content: '""',
                  position: 'absolute',
                  top: -20,
                  right: -20,
                  width: 100,
                  height: 100,
                  background: `radial-gradient(circle, ${theme.palette.secondary.main}15 0%, transparent 70%)`,
                  borderRadius: '50%',
                  filter: 'blur(20px)',
                  animation: `${float} 6s ease-in-out infinite`,
                  zIndex: -1,
                } : {},
              }}
            >
              {/* Decorative Corner Elements for Premium */}
              {isPremiumUser && (
                <>
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 20,
                      left: 20,
                      width: 40,
                      height: 40,
                      borderLeft: `3px solid ${theme.palette.primary.main}40`,
                      borderTop: `3px solid ${theme.palette.primary.main}40`,
                      borderRadius: '8px 0 0 0',
                    }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 20,
                      right: 20,
                      width: 40,
                      height: 40,
                      borderRight: `3px solid ${theme.palette.secondary.main}40`,
                      borderBottom: `3px solid ${theme.palette.secondary.main}40`,
                      borderRadius: '0 0 8px 0',
                    }}
                  />
                </>
              )}

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Box
                >

                </Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Rotunda Regular, sans-serif",
                    color: theme.palette.primary.main,
                    fontWeight: 700,
                    fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2.125rem' },
                    background: isPremiumUser
                      ? `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`
                      : 'none',
                    WebkitBackgroundClip: isPremiumUser ? 'text' : 'none',
                    WebkitTextFillColor: isPremiumUser ? 'transparent' : 'inherit',
                    backgroundClip: isPremiumUser ? 'text' : 'none',
                  }}
                >
                  Your Profile
                </Typography>
              </Box>

              <Box sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'center', sm: 'flex-start' },
                gap: { xs: 2, sm: 4 },
                mb: 4
              }}>
                {isPremiumUser ? (
                  <Box
                    sx={{
                      position: 'relative',
                      display: 'inline-block',
                    }}
                  >
                    {/* Rotating Gradient Ring */}
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: -8,
                        borderRadius: '50%',
                        background: `conic-gradient(
                        from 0deg,
                        ${theme.palette.primary.main},
                        ${theme.palette.secondary.main},
                        #10b981,
                        ${theme.palette.primary.light},
                        ${theme.palette.primary.main}
                      )`,
                        animation: `${rotateRing} 6s linear infinite`,
                        zIndex: 0,
                        opacity: 0.8,
                      }}
                    />

                    {/* Pulsing Glow */}
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: -4,
                        borderRadius: '50%',
                        background: `radial-gradient(circle, 
                        ${theme.palette.secondary.main}40 0%, 
                        ${theme.palette.primary.main}20 50%, 
                        transparent 70%
                      )`,
                        animation: `${premiumGlow} 3s ease-in-out infinite`,
                        filter: 'blur(12px)',
                        zIndex: -1,
                      }}
                    />

                    {/* Sparkle Effects */}
                    <Box
                      sx={{
                        position: 'absolute',
                        top: { xs: '5%', sm: '8%' },
                        right: { xs: '5%', sm: '8%' },
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: '#10b981',
                        animation: `${sparkle} 2s ease-in-out infinite`,
                        boxShadow: '0 0 10px #10b981',
                        zIndex: 3,
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: { xs: '15%', sm: '18%' },
                        left: { xs: '8%', sm: '10%' },
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: theme.palette.secondary.main,
                        animation: `${sparkle} 2s ease-in-out 0.5s infinite`,
                        boxShadow: `0 0 8px ${theme.palette.secondary.main}`,
                        zIndex: 3,
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        top: { xs: '50%', sm: '45%' },
                        left: { xs: '-2%', sm: '0%' },
                        width: 5,
                        height: 5,
                        borderRadius: '50%',
                        background: theme.palette.primary.light,
                        animation: `${sparkle} 2s ease-in-out 1s infinite`,
                        boxShadow: `0 0 6px ${theme.palette.primary.light}`,
                        zIndex: 3,
                      }}
                    />

                    {/* Main Avatar Container */}
                    <Box
                      sx={{
                        position: 'relative',
                        p: 0.5,
                        borderRadius: '50%',
                        background: `linear-gradient(135deg, 
                        ${theme.palette.primary.main} 0%, 
                        ${theme.palette.secondary.main} 50%, 
                        #10b981 100%)`,
                        zIndex: 1,
                      }}
                    >
                      <Avatar
                        sx={{
                          width: { xs: 80, sm: 100 },
                          height: { xs: 80, sm: 100 },
                          border: '4px solid white',
                          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                          position: 'relative',
                          zIndex: 2,
                        }}
                        src={userPicture}
                        alt={userName}
                      />
                    </Box>

                    {/* Premium Badge */}
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: { xs: -2, sm: 0 },
                        right: { xs: -2, sm: 0 },
                        width: { xs: 28, sm: 32 },
                        height: { xs: 28, sm: 32 },
                        borderRadius: '50%',
                        background: `linear-gradient(135deg, #10b981 0%, ${theme.palette.secondary.main} 100%)`,
                        border: '3px solid white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                        zIndex: 3,
                        '&::before': {
                          content: '"✓"',
                          color: 'white',
                          fontSize: { xs: '14px', sm: '16px' },
                          fontWeight: 700,
                        }
                      }}
                    />
                  </Box>
                ) : (
                  <Avatar
                    sx={{
                      width: { xs: 80, sm: 100 },
                      height: { xs: 80, sm: 100 },
                      border: `4px solid ${theme.palette.secondary.main}`,
                    }}
                    src={userPicture}
                    alt={userName}
                  />
                )}
                <Box sx={{ flexGrow: 1, textAlign: { xs: 'center', sm: 'left' }, width: '100%' }}>
                  <Box sx={{
                    display: 'inline-block',
                    position: 'relative',
                    mb: 1,
                  }}>
                    <Typography
                      variant="h4"
                      sx={{
                        fontFamily: "Rotunda Regular, sans-serif",
                        color: theme.palette.text.primary,
                        fontWeight: 700,
                        fontSize: { xs: '1.5rem', sm: '2rem', md: '2.25rem' },
                        position: 'relative',
                        zIndex: 1,
                      }}
                    >
                      {userName}
                    </Typography>
                    {isPremiumUser && (
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: -4,
                          left: 0,
                          width: '100%',
                          height: '3px',
                          background: `linear-gradient(90deg, 
                          ${theme.palette.primary.main}, 
                          ${theme.palette.secondary.main}, 
                          #10b981)`,
                          borderRadius: '2px',
                          animation: `${fadeIn} 1s ease-out`,
                        }}
                      />
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5, justifyContent: { xs: 'center', sm: 'flex-start' } }}>
                    <Typography
                      variant="h6"
                      color="text.secondary"
                      sx={{
                        fontSize: { xs: '0.9rem', sm: '1rem', md: '1.1rem' },
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      ✉️ {userEmail}
                    </Typography>
                  </Box>

                  <Box sx={{
                    display: 'flex',
                    gap: 2,
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    justifyContent: { xs: 'center', sm: 'flex-start' },
                    mb: isPremiumUser ? 3 : 0,
                  }}>
                    <Chip
                      label={
                        directPremiumSubscription?.type === 'Normal Plan'
                          ? 'Standard User'
                          : directPremiumSubscription?.type
                      }
                      icon={isPremiumUser ? <Box sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: '#10b981',
                        ml: 1,
                        animation: `${pulse} 2s ease-in-out infinite`,
                      }} /> : undefined}
                      sx={{
                        background: isPremiumUser
                          ? `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`
                          : theme.palette.grey[500],
                        color: 'white',
                        fontWeight: 600,
                        fontSize: { xs: '0.85rem', sm: '0.9rem' },
                        px: 2,
                        py: isPremiumUser ? 2.5 : 2,
                        boxShadow: isPremiumUser
                          ? `0 4px 12px ${theme.palette.primary.main}30`
                          : 'none',
                        border: isPremiumUser ? '2px solid white' : 'none',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: isPremiumUser
                            ? `0 6px 16px ${theme.palette.primary.main}40`
                            : '0 2px 8px rgba(0, 0, 0, 0.1)',
                        }
                      }}
                    />

                    <Tooltip title="Update Profile">
                      <Button
                        variant="contained"
                        startIcon={<Activity size={18} />}
                        sx={{
                          background: isPremiumUser
                            ? `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`
                            : theme.palette.secondary.main,
                          color: 'white',
                          fontWeight: 600,
                          px: 3,
                          py: 1.2,
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontSize: { xs: '0.85rem', sm: '0.9rem' },
                          boxShadow: `0 4px 12px ${theme.palette.secondary.main}30`,
                          '&:hover': {
                            background: theme.palette.secondary.dark,
                            transform: 'translateY(-2px)',
                            boxShadow: `0 6px 16px ${theme.palette.secondary.main}40`,
                          }
                        }}
                      >
                        Update Profile
                      </Button>
                    </Tooltip>

                    {/* Upgrade Button - Only show for non-premium users */}
                    {!isPremiumUser && (
                      <Tooltip title="Upgrade to unlock premium features">
                        <Button
                          variant="contained"
                          startIcon={<ArrowRight size={18} />}
                          onClick={() => navigate('/upgrade')}
                          sx={{
                            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                            color: 'white',
                            fontWeight: 600,
                            px: 3,
                            py: 1.2,
                            borderRadius: '8px',
                            textTransform: 'none',
                            fontSize: { xs: '0.85rem', sm: '0.9rem' },
                            boxShadow: `0 4px 12px ${theme.palette.primary.main}40`,
                            '&:hover': {
                              background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`,
                              transform: 'translateY(-2px)',
                              boxShadow: `0 6px 16px ${theme.palette.primary.main}60`,
                            },
                            transition: 'all 0.3s ease'
                          }}
                        >
                          Upgrade Plan
                        </Button>
                      </Tooltip>
                    )}
                  </Box>

                  {/* Premium Stats Banner */}
                  {isPremiumUser && subscriptionProgress.endDate && (
                    <Box
                      sx={{
                        mt: 5,
                        p: 2,
                        borderRadius: '12px',
                        background: `linear-gradient(135deg, 
                        ${theme.palette.primary.main}08 0%, 
                        ${theme.palette.secondary.main}08 100%)`,
                        border: `1px solid ${theme.palette.primary.main}20`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        flexWrap: 'wrap',
                      }}
                    >
                      <Box sx={{ flex: 1, minWidth: 150 }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          🎯 Subscription Status
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
                          {subscriptionProgress.daysRemaining} days remaining
                        </Typography>
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 150 }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          📅 Valid Until
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.secondary.main }}>
                          {subscriptionProgress.endDate.toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                </Box>
              </Box>
            </StyledCard>
          )}

          {/* Assigned Tasks Section - Only for normal users */}
          {isAuthenticated && !isAdmin && (
            <PremiumLock>
              <StyledCard sx={{
                p: { xs: 2, sm: 3, md: 4 },
                mb: { xs: 3, sm: 4, md: 6 },
                background: 'white'
              }}>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Rotunda Regular, sans-serif",
                    color: theme.palette.primary.main,
                    fontWeight: 700,
                    mb: { xs: 2, sm: 2.5, md: 3 },
                    fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' }
                  }}
                >
                  Assigned Tasks
                </Typography>
                {tasksLoading ? (
                  <Box sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    py: { xs: 3, md: 4 }
                  }}>
                    <CircularProgress
                      size={48}
                      sx={{
                        width: { xs: 32, sm: 40, md: 48 },
                        height: { xs: 32, sm: 40, md: 48 }
                      }}
                    />
                  </Box>
                ) : tasksError ? (
                  <Box sx={{
                    p: { xs: 2, sm: 2.5, md: 3 },
                    textAlign: 'center'
                  }}>
                    <Box sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      mb: 1
                    }}>
                      <AlertTriangle
                        size={24}
                        color={theme.palette.error.main}
                        style={{
                          width: 'clamp(20px, 5vw, 24px)',
                          height: 'clamp(20px, 5vw, 24px)'
                        }}
                      />
                    </Box>
                    <Typography
                      variant="body2"
                      color="error"
                      sx={{
                        fontSize: { xs: '0.8rem', sm: '0.875rem', md: '0.9rem' }
                      }}
                    >
                      {tasksError}
                    </Typography>
                  </Box>
                ) : (() => {
                  // Filter out completed tasks - they should disappear from dashboard
                  const activeTasks = userTasks.filter((task: any) => task.task_status !== 'COMPLETED');

                  if (activeTasks.length === 0) {
                    return (
                      <Box sx={{
                        p: { xs: 2, sm: 2.5, md: 3 },
                        textAlign: 'center'
                      }}>
                        <Typography
                          variant="body1"
                          color="text.secondary"
                          sx={{
                            fontSize: { xs: '0.875rem', sm: '0.95rem', md: '1rem' }
                          }}
                        >
                          {'No tasks assigned yet'}
                        </Typography>
                      </Box>
                    );
                  }

                  // Helper function to get task type display info
                  const getTaskTypeInfo = (taskType: string) => {
                    const taskTypeMap: any = {
                      'intake-form': {
                        name: 'Intake Form',
                        icon: '📝',
                        colors: {
                          bg: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)',
                          border: '#0ea5e9',
                          text: '#0369a1',
                          button: theme.palette.primary.main
                        }
                      },
                      'payment-link': {
                        name: 'Payment Link',
                        icon: '💳',
                        colors: {
                          bg: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                          border: '#f59e0b',
                          text: '#92400e',
                          button: '#f59e0b'
                        }
                      },
                      'custom-document': {
                        name: 'Custom Document',
                        icon: '📄',
                        colors: {
                          bg: 'linear-gradient(135deg, #ede9fe 0%, #f3e8ff 100%)',
                          border: '#8b5cf6',
                          text: '#6b21a8',
                          button: '#8b5cf6'
                        }
                      },
                      'survey': {
                        name: 'Survey',
                        icon: '📊',
                        colors: {
                          bg: 'linear-gradient(135deg, #dbeafe 0%, #e0f2fe 100%)',
                          border: '#3b82f6',
                          text: '#1e40af',
                          button: '#3b82f6'
                        }
                      },
                      'document': {
                        name: 'Document Review',
                        icon: '📋',
                        colors: {
                          bg: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                          border: '#10b981',
                          text: '#047857',
                          button: '#10b981'
                        }
                      },
                      'meeting': {
                        name: 'Meeting',
                        icon: '📅',
                        colors: {
                          bg: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)',
                          border: '#ec4899',
                          text: '#9f1239',
                          button: '#ec4899'
                        }
                      }
                    };

                    return taskTypeMap[taskType] || {
                      name: 'Task',
                      icon: '✓',
                      colors: {
                        bg: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                        border: theme.palette.secondary.main,
                        text: theme.palette.text.primary,
                        button: theme.palette.secondary.main
                      }
                    };
                  };

                  // Format due date
                  const formatDueDate = (dateStr: string) => {
                    try {
                      const date = new Date(dateStr);
                      return date.toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      });
                    } catch (e) {
                      return dateStr;
                    }
                  };

                  return (
                    <Box sx={{
                      display: 'grid',
                      gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        md: 'repeat(auto-fill, minmax(300px, 1fr))'
                      },
                      gap: { xs: 2, sm: 2.5, md: 3 }
                    }}>
                      {activeTasks.map((task: any) => {
                        const taskInfo = getTaskTypeInfo(task.task_type);
                        const isCompleted = task.task_status === 'COMPLETED';
                        const isRejected = task.task_status === 'REJECTED';
                        const isTodo = task.task_status === 'TODO';
                        const dueDate = task.task_duedate ? formatDueDate(task.task_duedate) : null;
                        const isOverdue = dueDate && new Date(task.task_duedate) < new Date() && isTodo;

                        return (
                          <Box
                            key={task._id}
                            sx={{
                              p: { xs: 2, sm: 2.5, md: 3 },
                              borderRadius: { xs: 1.5, md: 2 },
                              background: isCompleted ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' : isRejected ? 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)' : taskInfo.colors.bg,
                              border: `1px solid ${isCompleted ? '#86efac' : isRejected ? '#fca5a5' : taskInfo.colors.border}`,
                              textAlign: 'center',
                              position: 'relative',
                              opacity: isCompleted ? 0.7 : 1,
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                transform: { xs: 'none', md: 'translateY(-4px)' },
                                boxShadow: { xs: 'none', md: '0 8px 16px rgba(0, 0, 0, 0.1)' }
                              }
                            }}
                          >
                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 600,
                                color: taskInfo.colors.text,
                                mb: { xs: 0.75, md: 1 },
                                mt: { xs: 0.5, md: 1 },
                                fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                                lineHeight: 1.3
                              }}
                            >
                              {taskInfo.icon} {task.task_title || taskInfo.name}
                            </Typography>
                            {task.task_description && (
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                  mb: { xs: 1.5, md: 2 },
                                  minHeight: { xs: 'auto', md: 40 },
                                  fontSize: { xs: '0.8rem', sm: '0.875rem', md: '0.9rem' },
                                  lineHeight: 1.5,
                                  display: '-webkit-box',
                                  WebkitLineClamp: { xs: 3, md: 2 },
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis'
                                }}
                              >
                                {task.task_description}
                              </Typography>
                            )}
                            {dueDate && (
                              <Typography
                                variant="caption"
                                sx={{
                                  display: 'block',
                                  mb: { xs: 1.5, md: 2 },
                                  color: isOverdue ? '#ef4444' : 'text.secondary',
                                  fontWeight: isOverdue ? 600 : 400,
                                  fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.8rem' }
                                }}
                              >
                                {isOverdue ? '⚠️ Overdue: ' : '📅 Due: '}{dueDate}
                              </Typography>
                            )}
                            {!isCompleted && !isRejected && (
                              <Button
                                variant="contained"
                                onClick={() => handleTaskButtonClick(task)}
                                fullWidth
                                sx={{
                                  background: taskInfo.colors.button,
                                  color: 'white',
                                  fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.875rem' },
                                  py: { xs: 1, sm: 1.25, md: 1.5 },
                                  px: { xs: 2, sm: 2.5, md: 3 },
                                  fontWeight: 600,
                                  textTransform: 'none',
                                  borderRadius: { xs: 1.5, md: 2 },
                                  '&:hover': {
                                    background: taskInfo.colors.button,
                                    opacity: 0.9,
                                    transform: 'translateY(-1px)',
                                    boxShadow: `0 4px 12px ${taskInfo.colors.button}40`
                                  }
                                }}
                              >
                                {task.task_type === 'intake-form' ? 'Complete Form' :
                                  task.task_type === 'payment-link' ? 'Make Payment' :
                                    task.task_type === 'custom-document' ? 'View Document' :
                                      task.task_type === 'survey' ? 'Take Survey' :
                                        task.task_type === 'document' ? 'Review Document' :
                                          task.task_type === 'meeting' ? 'Schedule Meeting' :
                                            'Complete Task'}
                              </Button>
                            )}
                            {isCompleted && (
                              <Chip
                                icon={<CheckCircle size={16} />}
                                label="Task Completed"
                                sx={{
                                  backgroundColor: '#10b981',
                                  color: 'white',
                                  fontWeight: 600,
                                  fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' },
                                  height: { xs: 28, sm: 32, md: 36 },
                                  width: '100%',
                                  '& .MuiChip-icon': {
                                    fontSize: { xs: '14px', sm: '15px', md: '16px' }
                                  }
                                }}
                              />
                            )}
                            {isRejected && (
                              <Chip
                                icon={<X size={16} />}
                                label="Task Rejected"
                                sx={{
                                  backgroundColor: '#ef4444',
                                  color: 'white',
                                  fontWeight: 600,
                                  fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' },
                                  height: { xs: 28, sm: 32, md: 36 },
                                  width: '100%',
                                  '& .MuiChip-icon': {
                                    fontSize: { xs: '14px', sm: '15px', md: '16px' }
                                  }
                                }}
                              />
                            )}
                          </Box>
                        );
                      })}
                    </Box>
                  );
                })()}
              </StyledCard>
            </PremiumLock>
          )}

          {/* Stats Overview - Website Style Cards - Only show when authenticated */}
          {isAuthenticated && (
            <Box
              id="dashboard-metrics-section"
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' },
                gap: 4,
                mb: 6
              }}>
              {/* Jobs Applied - Premium Feature */}
              <Box sx={{ position: 'relative' }}>
                <IconButton
                  onClick={() => handleInfoClick('Jobs Applied', 'View the jobs applied on your behalf and track their progress in one place.')}
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    color: 'white',
                    opacity: 0.8,
                    zIndex: 30,
                    pointerEvents: 'auto',
                    '&:hover': {
                      opacity: 1,
                      backgroundColor: 'rgba(255, 255, 255, 0.1)'
                    }
                  }}
                >
                  <Info size={18} />
                </IconButton>
                <PremiumLock>
                  <StyledCard sx={{
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                    color: 'white',
                    p: { xs: 2, sm: 3, md: 4 },
                    textAlign: 'center',
                    position: 'relative'
                  }}>
                    <Typography variant="h3" sx={{ fontWeight: 700, mb: 2, fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' } }}>
                      {displayStats.jobsApplied}
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' } }}>
                      Total Jobs Applied
                    </Typography>

                  </StyledCard>
                </PremiumLock>
              </Box>

              {/* Time Saved - Premium Feature */}
              <Box sx={{ position: 'relative' }}>
                <IconButton
                  onClick={() => handleInfoClick('Time Saved', 'Track the total hours saved by letting us apply to jobs for you — so you can focus on preparing, learning, and interviewing.')}
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    color: 'white',
                    opacity: 0.8,
                    zIndex: 30,
                    pointerEvents: 'auto',
                    '&:hover': {
                      opacity: 1,
                      backgroundColor: 'rgba(255, 255, 255, 0.1)'
                    }
                  }}
                >
                  <Info size={18} />
                </IconButton>
                <PremiumLock>
                  <StyledCard sx={{
                    background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
                    color: 'white',
                    p: { xs: 2, sm: 3, md: 4 },
                    textAlign: 'center',
                    position: 'relative'
                  }}>
                    <Typography variant="h3" sx={{ fontWeight: 700, mb: 2, fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' } }}>
                      {displayStats.timeSaved}
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' } }}>
                      Time Saved
                    </Typography>

                  </StyledCard>
                </PremiumLock>
              </Box>

              {/* Responses - Premium Feature */}
              <Box sx={{ position: 'relative' }}>
                <IconButton
                  onClick={() => handleInfoClick('Responses', 'Track interviews, assessments, and recruiter messages that result from the jobs we apply to for you. Click to view details.')}
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    color: 'white',
                    opacity: 0.8,
                    zIndex: 30,
                    pointerEvents: 'auto',
                    '&:hover': {
                      opacity: 1,
                      backgroundColor: 'rgba(255, 255, 255, 0.1)'
                    }
                  }}
                >
                  <Info size={18} />
                </IconButton>
                <PremiumLock>
                  <StyledCard sx={{
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    color: 'white',
                    p: { xs: 2, sm: 3, md: 4 },
                    textAlign: 'center',
                    position: 'relative'
                  }}>
                    <Typography variant="h3" sx={{ fontWeight: 700, mb: 2, fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' } }}>
                      {displayStats.responsesCount || 0}
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' } }}>
                      Responses Recieved
                    </Typography>

                  </StyledCard>
                </PremiumLock>
              </Box>
            </Box>
          )}

          {/* Main Content - Two Column Layout - Only show when authenticated */}
          {isAuthenticated && (
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
              gap: { xs: 3, md: 4, lg: 6 }
            }}>
              {/* Left Column - Progress - Premium Feature */}
              <Box sx={{ position: 'relative' }}>
                <IconButton
                  onClick={() => handleInfoClick('Subscription Progress', 'View subscription details and assigned Application In-Charge for job application support.')}
                  sx={{
                    position: 'absolute',
                    top: { xs: 8, sm: 16 },
                    right: { xs: 8, sm: 16 },
                    color: theme.palette.primary.main,
                    opacity: 0.7,
                    zIndex: 30,
                    pointerEvents: 'auto',
                    '&:hover': {
                      opacity: 1,
                      backgroundColor: 'rgba(2, 51, 69, 0.08)'
                    }
                  }}
                >
                  <Info size={20} />
                </IconButton>
                <PremiumLock>
                  <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, background: 'white', position: 'relative' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: { xs: 2, md: 3 } }}>
                      <Typography
                        variant="h4"
                        sx={{
                          fontFamily: "Rotunda Regular, sans-serif",
                          color: theme.palette.primary.main,
                          fontWeight: 700,
                          fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2rem' }
                        }}
                      >
                        Subscription Progress
                      </Typography>
                    </Box>

                    <Box sx={{ mb: { xs: 3, md: 4 } }}>
                      <Typography
                        variant="h6"
                        sx={{
                          fontFamily: "Rotunda Regular, sans-serif",
                          color: theme.palette.text.primary,
                          fontWeight: 600,
                          mb: { xs: 1.5, md: 2 },
                          fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' }
                        }}
                      >
                        Progress Tracking
                      </Typography>

                      {subscriptionProgress.startDate && subscriptionProgress.endDate ? (
                        <>
                          <Box sx={{ mb: { xs: 1.5, md: 2 } }}>
                            <StyledProgressBar
                              variant="determinate"
                              value={subscriptionProgress.percentage}
                            />
                            <Typography
                              variant="caption"
                              sx={{
                                mt: 1,
                                color: theme.palette.text.secondary,
                                fontSize: { xs: '0.7rem', sm: '0.75rem' }
                              }}
                            >
                              Progress: {subscriptionProgress.percentage.toFixed(1)}%
                            </Typography>
                          </Box>

                          <Box sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            justifyContent: 'space-between',
                            alignItems: { xs: 'flex-start', sm: 'center' },
                            gap: { xs: 1, sm: 0 },
                            mb: 2
                          }}>
                            <Typography
                              variant="body1"
                              color="text.secondary"
                              sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                            >
                              {subscriptionProgress.daysElapsed} of {subscriptionProgress.totalDays} days completed
                            </Typography>
                            <Typography
                              variant="h5"
                              sx={{
                                fontWeight: 700,
                                color: theme.palette.secondary.main,
                                fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' }
                              }}
                            >
                              {Math.round(subscriptionProgress.percentage)}%
                            </Typography>
                          </Box>

                          <Box sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            justifyContent: 'space-between',
                            gap: { xs: 2, sm: 1, md: 2 },
                            mt: { xs: 2, md: 3 },
                            p: { xs: 1.5, sm: 2 },
                            borderRadius: 2,
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0'
                          }}>
                            <Box sx={{ flex: 1, width: { xs: '100%', sm: 'auto' } }}>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                  display: 'block',
                                  mb: 0.5,
                                  fontSize: { xs: '0.7rem', sm: '0.75rem' }
                                }}
                              >
                                Start Date
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 600,
                                  fontSize: { xs: '0.8rem', sm: '0.875rem' }
                                }}
                              >
                                {subscriptionProgress.startDate.toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </Typography>
                            </Box>
                            <Box sx={{ flex: 1, width: { xs: '100%', sm: 'auto' } }}>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                  display: 'block',
                                  mb: 0.5,
                                  fontSize: { xs: '0.7rem', sm: '0.75rem' }
                                }}
                              >
                                End Date
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 600,
                                  fontSize: { xs: '0.8rem', sm: '0.875rem' }
                                }}
                              >
                                {subscriptionProgress.endDate.toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </Typography>
                            </Box>
                            <Box sx={{ flex: 1, width: { xs: '100%', sm: 'auto' } }}>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                  display: 'block',
                                  mb: 0.5,
                                  fontSize: { xs: '0.7rem', sm: '0.75rem' }
                                }}
                              >
                                Days Remaining
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 600,
                                  color: subscriptionProgress.daysRemaining <= 30 ? theme.palette.error.main : theme.palette.text.primary,
                                  fontSize: { xs: '0.8rem', sm: '0.875rem' }
                                }}
                              >
                                {subscriptionProgress.daysRemaining} days
                              </Typography>
                            </Box>
                          </Box>
                        </>
                      ) : (
                        <Box sx={{
                          p: 3,
                          borderRadius: 2,
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          textAlign: 'center'
                        }}>
                          <Typography variant="body1" color="text.secondary">
                            No subscription dates available
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    {/* Application Manager Card */}
                    <Box sx={{
                      mt: { xs: 3, md: 4 },
                      p: { xs: 2, sm: 2.5, md: 3 },
                      borderRadius: 3,
                      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
                      border: '1px solid #e2e8f0'
                    }}>
                      <Typography
                        variant="h6"
                        sx={{
                          fontFamily: "Rotunda Regular, sans-serif",
                          color: theme.palette.primary.main,
                          fontWeight: 600,
                          mb: { xs: 1.5, md: 2 },
                          fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' }
                        }}
                      >
                        Application Incharge
                      </Typography>

                      {/* Loading State */}
                      {applicationManagerLoading && (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 3 }}>
                          <CircularProgress size={24} sx={{ color: theme.palette.secondary.main, mr: 2 }} />
                          <Typography variant="body2" color="text.secondary">
                            Loading Application Incharge...
                          </Typography>
                        </Box>
                      )}

                      {/* Error State - Only show if we tried to fetch but failed */}
                      {!applicationManagerLoading && applicationManagerError && (
                        <Box sx={{ p: 2, textAlign: 'center' }}>
                          <Typography variant="body2" color="error" sx={{ mb: 1 }}>
                            {applicationManagerError}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Please try refreshing the page or contact support if the issue persists
                          </Typography>
                        </Box>
                      )}

                      {/* Success State - Application Manager Data */}
                      {!applicationManagerLoading && applicationManager && (
                        <Box sx={{
                          display: 'flex',
                          flexDirection: { xs: 'column', sm: 'row' },
                          alignItems: { xs: 'flex-start', sm: 'center' },
                          gap: { xs: 1.5, sm: 2 }
                        }}>
                          <Avatar
                            sx={{
                              width: { xs: 45, sm: 50 },
                              height: { xs: 45, sm: 50 },
                              border: `2px solid ${theme.palette.secondary.main}`,
                            }}
                            src={applicationManager.avatar}
                            alt={applicationManager.name}
                          />
                          <Box sx={{ flexGrow: 1, width: { xs: '100%', sm: 'auto' } }}>
                            <Typography
                              variant="subtitle1"
                              sx={{
                                fontFamily: "Rotunda Regular, sans-serif",
                                color: theme.palette.text.primary,
                                fontWeight: 600,
                                mb: 0.5,
                                fontSize: { xs: '0.9rem', sm: '1rem' }
                              }}
                            >
                              {applicationManager.name}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                            >
                              {applicationManager.email !== 'N/A' ? (
                                <a
                                  href={`mailto:${applicationManager.email}`}
                                  style={{
                                    color: 'inherit',
                                    textDecoration: 'none',
                                    cursor: 'pointer'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.textDecoration = 'underline';
                                    e.currentTarget.style.color = theme.palette.secondary.main;
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.textDecoration = 'none';
                                    e.currentTarget.style.color = 'inherit';
                                  }}
                                >
                                  {applicationManager.email}
                                </a>
                              ) : (
                                applicationManager.email
                              )}
                            </Typography>
                          </Box>
                          <Box sx={{
                            display: 'flex',
                            gap: 1,
                            width: { xs: '100%', sm: 'auto' },
                            justifyContent: { xs: 'flex-start', sm: 'flex-end' }
                          }}>
                            <Tooltip title={isPremiumUser ? `WhatsApp ${applicationManager.name}` : (applicationManager.email !== 'N/A' ? `Email ${applicationManager.name}` : 'No email available')}>
                              <Button
                                variant="outlined"
                                size="small"
                                disabled={!isPremiumUser && applicationManager.email === 'N/A'}
                                onClick={() => {
                                  if (isPremiumUser) {
                                    // For subscribed users, open WhatsApp link
                                    window.open('https://wa.me/19803109859', '_blank');
                                  } else if (applicationManager.email !== 'N/A') {
                                    // For non-subscribed users, use email
                                    window.location.href = `mailto:${applicationManager.email}?subject=Contact from FirstStep Dashboard`;
                                  }
                                }}
                                sx={{
                                  borderColor: theme.palette.secondary.main,
                                  color: theme.palette.secondary.main,
                                  '&:hover': {
                                    borderColor: theme.palette.secondary.dark,
                                    background: `${theme.palette.secondary.main}10`
                                  },
                                  '&:disabled': {
                                    borderColor: theme.palette.text.disabled,
                                    color: theme.palette.text.disabled
                                  }
                                }}
                              >
                                Contact
                              </Button>
                            </Tooltip>
                            <Tooltip title="View details">
                              <Button
                                variant="contained"
                                size="small"
                                onClick={handleOpenAICModal}
                                sx={{
                                  background: theme.palette.secondary.main,
                                  '&:hover': {
                                    background: theme.palette.secondary.dark
                                  }
                                }}
                              >
                                About
                              </Button>
                            </Tooltip>
                          </Box>
                        </Box>
                      )}

                      {/* No Application Incharge Assigned */}
                      {!applicationManagerLoading && !applicationManagerError && !applicationManager && (
                        <Box sx={{ p: 2, textAlign: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            No Application Incharge assigned yet
                          </Typography>
                          <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 1 }}>
                            Your Application Incharge will be assigned soon
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </StyledCard>
                </PremiumLock>
              </Box>

              {/* Right Column - Recent Activity - Premium Feature */}
              <Box sx={{ position: 'relative' }}>
                <IconButton
                  onClick={() => handleInfoClick('Recent Activity', 'View real-time updates for job applications submitted on your behalf and other account activity.')}
                  sx={{
                    position: 'absolute',
                    top: { xs: 8, sm: 16 },
                    right: { xs: 8, sm: 16 },
                    color: theme.palette.primary.main,
                    opacity: 0.7,
                    zIndex: 30,
                    pointerEvents: 'auto',
                    '&:hover': {
                      opacity: 1,
                      backgroundColor: 'rgba(2, 51, 69, 0.08)'
                    }
                  }}
                >
                  <Info size={20} />
                </IconButton>
                <PremiumLock>
                  <StyledCard sx={{ p: { xs: 2, sm: 3, md: 4 }, height: 'fit-content', background: 'white' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: { xs: 2, md: 3 } }}>
                      <Typography
                        variant="h5"
                        sx={{
                          fontFamily: "Rotunda Regular, sans-serif",
                          fontWeight: 600,
                          color: theme.palette.primary.main,
                          display: 'flex',
                          alignItems: 'center',
                          gap: { xs: 1, sm: 2 },
                          fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' }
                        }}
                      >
                        <Activity size={20} style={{ width: 20, height: 20 }} />
                        Recent Activity
                      </Typography>
                    </Box>

                    {recentActivityLoading ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                        <CircularProgress size={24} sx={{ color: theme.palette.secondary.main }} />
                      </Box>
                    ) : recentActivityError ? (
                      <Box sx={{
                        textAlign: 'center',
                        py: 4,
                        color: theme.palette.error.main
                      }}>
                        <Typography variant="body2">
                          {recentActivityError}
                        </Typography>
                      </Box>
                    ) : (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1, sm: 1.5 } }}>
                        {Array.isArray(recentActivity) && recentActivity.length > 0 ? (
                          recentActivity.slice(0, INITIAL_ACTIVITY_LIMIT).map((activity: any) => (
                            <Box key={activity.id || Math.random()} sx={{
                              display: 'flex',
                              gap: { xs: 1, sm: 1.5 },
                              p: { xs: 1, sm: 1.5 },
                              borderRadius: 1.5,
                              background: '#f8fafc',
                              border: '1px solid #e2e8f0',
                              transition: 'all 0.2s ease',
                              '&:hover': {
                                background: '#f1f5f9',
                                transform: 'translateX(4px)'
                              }
                            }}>
                              <Box
                                sx={{
                                  width: { xs: 6, sm: 8 },
                                  height: { xs: 6, sm: 8 },
                                  borderRadius: '50%',
                                  backgroundColor: theme.palette.secondary.main,
                                  mt: { xs: 0.5, sm: 0.75 },
                                  flexShrink: 0
                                }}
                              />
                              <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontWeight: 600,
                                    mb: 0.25,
                                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                                    wordBreak: 'break-word'
                                  }}
                                >
                                  {activity.action || 'Activity'}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                                >
                                  {activity.time || 'Recently'}
                                </Typography>
                              </Box>
                            </Box>
                          ))
                        ) : (
                          <Box sx={{
                            textAlign: 'center',
                            py: 4,
                            color: theme.palette.text.secondary
                          }}>
                            <Typography variant="body2">
                              No recent activity to display
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    )}

                    {Array.isArray(recentActivity) && recentActivity.length > INITIAL_ACTIVITY_LIMIT && (
                      <Tooltip title="View All Activity">
                        <Button
                          variant="contained"
                          endIcon={<ArrowRight size={16} />}
                          onClick={() => setViewAllActivityOpen(true)}
                          sx={{
                            mt: { xs: 2, sm: 3, md: 4 },
                            width: '100%',
                            background: theme.palette.primary.main,
                            fontSize: { xs: '0.8rem', sm: '0.875rem' },
                            py: { xs: 1, sm: 1.5 },
                            '&:hover': { background: theme.palette.primary.dark }
                          }}
                        >
                          View All Activity ({recentActivity.length})
                        </Button>
                      </Tooltip>
                    )}
                    {Array.isArray(recentActivity) && recentActivity.length > 0 && recentActivity.length <= INITIAL_ACTIVITY_LIMIT && (
                      <Tooltip title="View All Activity">
                        <Button
                          variant="contained"
                          endIcon={<ArrowRight size={16} />}
                          onClick={() => setViewAllActivityOpen(true)}
                          sx={{
                            mt: { xs: 2, sm: 3, md: 4 },
                            width: '100%',
                            background: theme.palette.primary.main,
                            fontSize: { xs: '0.8rem', sm: '0.875rem' },
                            py: { xs: 1, sm: 1.5 },
                            '&:hover': { background: theme.palette.primary.dark }
                          }}
                        >
                          View All Activity
                        </Button>
                      </Tooltip>
                    )}
                  </StyledCard>
                </PremiumLock>
              </Box>
            </Box>
          )}

        </Box>
      </Box>

      {/* QuickActions Component - Only show when authenticated */}
      {isAuthenticated && <QuickActions />}

      {/* Task Iframe Dialog - Similar to QuickActions */}
      <Dialog
        open={showTaskIframe}
        onClose={() => setShowTaskIframe(false)}
        maxWidth={false}
        PaperProps={{
          sx: {
            borderRadius: 0,
            background: '#ffffff',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            height: '90vh',
            width: '35%',
            maxWidth: '45%',
            margin: 'auto',
            marginTop: '4vh',
            position: 'relative',
            overflow: 'hidden', // 🔹 Important: remove inner scrolls & gaps
            padding: 0,
          }
        }}
        BackdropProps={{
          sx: {
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }
        }}
        sx={{
          '& .MuiDialog-container': {
            alignItems: 'flex-start',
            justifyContent: 'center',

            paddingTop: 0,
          }
        }}
      >
        <DialogContent
          sx={{
            p: 0,
            height: '100%',
            overflow: 'auto', // Enable scrolling
            position: 'relative',
            background: '#ffffff',
            // Hide scrollbar but keep scrolling functionality
            '&::-webkit-scrollbar': {
              display: 'none',
              width: 0,
              height: 0,
              background: 'transparent',
            },
            scrollbarWidth: 'none', // Firefox
            msOverflowStyle: 'none', // IE and Edge
          }}
        >
          <IconButton
            onClick={() => setShowTaskIframe(false)}
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
              zIndex: 1000,
              background: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              '&:hover': {
                background: 'rgba(0, 0, 0, 0.9)',
                transform: 'scale(1.1)',
              },
              transition: 'all 0.2s ease-in-out',
            }}
          >
            <X size={24} />
          </IconButton>

          <Box
            sx={{
              flex: 1,
              width: '100%',
              height: '100%',
              p: 0,
              m: 0,
              overflow: 'auto', // Enable scrolling
              background: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              // Hide scrollbar but keep scrolling functionality
              '&::-webkit-scrollbar': {
                display: 'none',
                width: 0,
                height: 0,
                background: 'transparent',
              },
              scrollbarWidth: 'none', // Firefox
              msOverflowStyle: 'none', // IE and Edge
              '& > div': {
                margin: 0,
                padding: 0,
                width: '100%',
                height: 'auto', // Allow dynamic height adjustment
                minHeight: '100%', // Start at full height
                display: 'block',
                // Hide scrollbar on child divs
                '&::-webkit-scrollbar': {
                  display: 'none',
                  width: 0,
                  height: 0,
                },
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
              },
              '& iframe': {
                width: '100%',
                height: 'auto', // Allow dynamic height adjustment
                minHeight: '100%', // Start at full height
                border: 'none',
                margin: 0,
                padding: 0,
                display: 'block',
                verticalAlign: 'top',
                background: '#ffffff',
                // Hide scrollbar inside iframe (note: can't control iframe content scrollbar due to cross-origin)
                '&::-webkit-scrollbar': {
                  display: 'none',
                  width: 0,
                  height: 0,
                },
              },
            }}
          >
            {selectedTaskFormPerma ? (
              <Box
                id={`zf_div_${selectedTaskFormPerma}`}
                sx={{
                  width: '100%',
                  height: 'auto', // Allow dynamic height adjustment
                  minHeight: '100%', // Start at full height
                  margin: 0,
                  padding: 0,
                  display: 'block',
                }}
              />
            ) : (
              <iframe
                src={selectedTaskUrl}
                title={selectedTaskTitle}
                allow="geolocation;"
                scrolling="no"
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  margin: 0,
                  padding: 0,
                  display: 'block',
                  verticalAlign: 'top',
                  overflow: 'hidden',
                  background: '#ffffff',
                }}
              />
            )}
          </Box>
        </DialogContent>
      </Dialog>

      {/* Info Dialog */}
      <Dialog
        open={infoDialogOpen}
        onClose={handleInfoClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 1
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 600,
          color: theme.palette.primary.main,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Info size={24} />
            {infoDialogContent?.title}
          </Box>
          <IconButton
            onClick={handleInfoClose}
            size="small"
            sx={{
              color: theme.palette.text.secondary,
              '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
            }}
          >
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{
            color: theme.palette.text.primary,
            lineHeight: 1.6,
            mt: 1
          }}>
            {infoDialogContent?.description}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button
            onClick={handleInfoClose}
            variant="contained"
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              background: theme.palette.primary.main,
              '&:hover': {
                background: theme.palette.primary.dark
              }
            }}
          >
            Got it
          </Button>
        </DialogActions>
      </Dialog>

      {/* View All Activity Dialog */}
      <Dialog
        open={viewAllActivityOpen}
        onClose={() => setViewAllActivityOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            maxHeight: { xs: '90vh', sm: '80vh' },
            m: { xs: 2, sm: 4 }
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 600,
          color: theme.palette.primary.main,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' },
          px: { xs: 2, sm: 3 },
          py: { xs: 1.5, sm: 2 }
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 } }}>
            <Activity size={20} />
            All Recent Activity
          </Box>
          <IconButton
            onClick={() => setViewAllActivityOpen(false)}
            size="small"
            sx={{
              color: theme.palette.text.secondary,
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.04)'
              }
            }}
          >
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
          {recentActivityLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={40} sx={{ color: theme.palette.secondary.main }} />
            </Box>
          ) : recentActivityError ? (
            <Box sx={{
              textAlign: 'center',
              py: 4,
              color: theme.palette.error.main
            }}>
              <Typography variant="body1">
                {recentActivityError}
              </Typography>
            </Box>
          ) : (
            <Box sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: { xs: 1, sm: 1.5 },
              maxHeight: { xs: '50vh', sm: '60vh' },
              overflowY: 'auto',
              pr: { xs: 0.5, sm: 1 },
              '&::-webkit-scrollbar': {
                width: { xs: '4px', sm: '8px' },
              },
              '&::-webkit-scrollbar-track': {
                background: '#f1f1f1',
                borderRadius: '4px',
              },
              '&::-webkit-scrollbar-thumb': {
                background: theme.palette.secondary.main,
                borderRadius: '4px',
                '&:hover': {
                  background: theme.palette.secondary.dark,
                }
              }
            }}>
              {Array.isArray(recentActivity) && recentActivity.length > 0 ? (
                recentActivity.map((activity: any) => (
                  <Box key={activity.id || Math.random()} sx={{
                    display: 'flex',
                    gap: { xs: 1, sm: 1.5 },
                    p: { xs: 1, sm: 1.5 },
                    borderRadius: 1.5,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      background: '#f1f5f9',
                      transform: 'translateX(4px)',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                    }
                  }}>
                    <Box
                      sx={{
                        width: { xs: 6, sm: 8 },
                        height: { xs: 6, sm: 8 },
                        borderRadius: '50%',
                        backgroundColor: theme.palette.secondary.main,
                        mt: { xs: 0.5, sm: 0.75 },
                        flexShrink: 0
                      }}
                    />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          mb: 0.25,
                          fontSize: { xs: '0.8rem', sm: '0.875rem' },
                          wordBreak: 'break-word'
                        }}
                      >
                        {activity.action || 'Activity'}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                      >
                        {activity.time || 'Recently'}
                      </Typography>
                    </Box>
                  </Box>
                ))
              ) : (
                <Box sx={{
                  textAlign: 'center',
                  py: 6,
                  color: theme.palette.text.secondary
                }}>
                  <Typography variant="body1">
                    No recent activity to display
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, sm: 3 }, pt: { xs: 1, sm: 2 } }}>
          <Button
            onClick={() => setViewAllActivityOpen(false)}
            variant="contained"
            sx={{
              borderRadius: 2,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              px: { xs: 2, sm: 4 },
              py: { xs: 0.75, sm: 1 },
              textTransform: 'none',
              fontWeight: 600,
              background: theme.palette.primary.main,
              '&:hover': {
                background: theme.palette.primary.dark
              }
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* About Application In-Charge Modal */}
      <Dialog
        open={aicModalOpen}
        onClose={handleCloseAICModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
            m: { xs: 1, sm: 2 }
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          fontSize: { xs: '1.25rem', sm: '1.5rem' },
          pb: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          About Application In-Charge
          <IconButton
            onClick={handleCloseAICModal}
            size="small"
            sx={{
              color: theme.palette.text.secondary,
              '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
            }}
          >
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          {aicLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
              <CircularProgress size={24} sx={{ color: theme.palette.secondary.main }} />
            </Box>
          ) : !aicData ? (
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No Application In-Charge assigned yet.
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* AIC Avatar and Name */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Avatar
                  src={aicData.picture || aicData.avatar}
                  sx={{
                    width: { xs: 64, sm: 80 },
                    height: { xs: 64, sm: 80 },
                    border: `3px solid ${theme.palette.primary.main}`
                  }}
                >
                  {(aicData.name || aicData.email || 'AIC').charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography
                    variant="h5"
                    sx={{
                      fontFamily: "Rotunda Regular, sans-serif",
                      fontWeight: 700,
                      color: theme.palette.text.primary,
                      fontSize: { xs: '1.1rem', sm: '1.5rem' }
                    }}
                  >
                    {aicData.name ||
                      `${aicData.given_name || ''} ${aicData.family_name || ''}`.trim() ||
                      aicData.email?.split('@')[0] ||
                      'Application In-Charge'}
                  </Typography>
                  {aicData.email && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {aicData.email}
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* Short Bio */}
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 600,
                    color: theme.palette.text.primary,
                    mb: 1,
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }}
                >
                  Short Bio
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: theme.palette.text.secondary,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    lineHeight: 1.6
                  }}
                >
                  {aicData.profile?.bio || aicData.bio || 'No bio available yet.'}
                </Typography>
              </Box>

              {/* Experience */}
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 600,
                    color: theme.palette.text.primary,
                    mb: 1,
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }}
                >
                  Experience
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: theme.palette.text.secondary,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    lineHeight: 1.6
                  }}
                >
                  {aicData.experience || aicData.profile?.experience || 'No experience information available yet.'}
                </Typography>
              </Box>

              {/* Fun Fact or Interests */}
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 600,
                    color: theme.palette.text.primary,
                    mb: 1,
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }}
                >
                  Fun Fact or Interests
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: theme.palette.text.secondary,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    lineHeight: 1.6
                  }}
                >
                  {aicData.funFact || aicData.interests || aicData.profile?.funFact || aicData.profile?.interests || 'No fun facts or interests available yet.'}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, sm: 3 }, pt: { xs: 1, sm: 1 } }}>
          <Button
            onClick={handleCloseAICModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2,
              fontSize: { xs: '0.875rem', sm: '1rem' }
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

// Removed mapStateToProps and mapDispatchToProps - now using hooks

// Use hooks instead of connect for better compatibility
const DashboardWithRedux = () => {
  const userInformation = useSelector((state: any) => state.userInformation);
  const applicationState = useSelector((state: any) => state.applicationState);

  return <Dashboard userInformation={userInformation} applicationState={applicationState} />;
};

export default DashboardWithRedux;