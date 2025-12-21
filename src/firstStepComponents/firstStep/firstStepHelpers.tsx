import DashboardIcon from "@mui/icons-material/Dashboard";

type Navigation = Array<{
  kind?: string;
  title: string;
  segment?: string;
  icon?: React.ReactNode;
}>;
import { createBrowserRouter } from "react-router";
import App from "../../App";
import FirstStepUnifiedLayout from "../firstStepCommon/firstStepUserDashboardLayout";
import FirstStepDashboard from "../firstStepUser/firstStepDashboard/Dashboard";
import AdminDashboard from "../firstStepApplicationIncharge/firstStepApplicationInchargeDashboard/ApplicationInchargeDashboard";
import ApplicationInchargeProfile from "../firstStepApplicationIncharge/firstStepProfile/ApplicationInchargeProfile";
import JobCollectorDashboard from "../firstStepJobCollector/JobCollectorDashboard/JobCollectorDashboard";
import AddJobsPage from "../firstStepJobCollector/AddJobsPage/JobCollectorAddJobsPage";
import JobCollectorProfile from "../firstStepJobCollector/Profile/JobCollectorProfile";
import SuperAdminDashboard from "../firstStepSuperAdmin/SuperAdminDashboard/SuperAdminDashboard";
import SuperAdminOrders from "../firstStepSuperAdmin/SuperAdminOrders/SuperAdminOrders";
import UserDashboardAutomations from "../firstStepSuperAdmin/UserDashboardAutomations/UserDashboardAutomations";
import CommunicationNotifications from "../firstStepSuperAdmin/CommunicationNotifications/CommunicationNotifications";
import PromptControl from "../firstStepSuperAdmin/PromptControl/PromptControl";
import AICDashboard from "../firstStepSuperAdmin/AIC_controls/AIC_controls";
import UDC from "../firstStepSuperAdmin/UDC/UDC";
import ApplyJobsPage from "../firstStepApplicationIncharge/firstStepApplyJobs/ApplyJobsPage";
import JobSubmissionsPage from "../firstStepApplicationIncharge/firstStepJobSubmissions/JobSubmissionsPage";
import ResumeAccess from "../firstStepUser/firstStepQuickActions/firstStepResumeAccess/ResumeAccess";
import AppliedJobs from "../firstStepUser/firstStepQuickActions/firstStepAppliedJobs/AppliedJobs";
import AddJobPage from "../firstStepUser/firstStepAddJob/AddJobPage";
import FirstStepAuthGuard from "../firstStepCommon/firstStepAuthGuard";

// Interview Prep Components
import InterviewPrepDashboard from "../firstStepUser/firstStepInterviewPrep/InterviewPrepPage";
import MCQPractice from "../firstStepUser/firstStepInterviewPrep/MCQPractice/MCQPractice";
import CodingPractice from "../firstStepUser/firstStepInterviewPrep/CodingPractice/CodingPractice";
import AIVoiceInterview from "../firstStepUser/firstStepInterviewPrep/AIVoiceInterview/AIVoiceInterview";
import HumanInterview from "../firstStepUser/firstStepInterviewPrep/HumanInterview/HumanInterview";

// Learning Center Component
import LearningCenter from "../firstStepUser/firstStepLearningCenter/LearningCenter";

// Profile Component
import Profile from "../firstStepUser/firstStepProfile/Profile";

// Upgrade & Payment Components
import UpgradePricing from "../firstStepUser/firstStepUpgrade/UpgradePricing";
import Checkout from "../firstStepUser/firstStepUpgrade/Checkout";
import PaymentSuccess from "../firstStepUser/firstStepUpgrade/PaymentSuccess";
import Orders from "../firstStepUser/firstStepUpgrade/Orders";

// Marketing Pages
import PrivacyPolicyPage from "../firstStepMarketing/PrivacyPolicyPage";
import FAQPage from "../firstStepMarketing/FAQPage";
import AboutPage from "../firstStepMarketing/AboutPage";
import CareersPage from "../firstStepMarketing/CareersPage";
import ProductsServicesPage from "../firstStepMarketing/ProductsServicesPage";

import SchoolIcon from "@mui/icons-material/School";
import PersonIcon from "@mui/icons-material/Person";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import ChatIcon from "@mui/icons-material/Chat";

export const FIRSTSTEP_NAVIGATION: Navigation = [
  {
    kind: "header",
    title: "FirstStep Navigation",
  },
  {
    segment: "dashboard",
    title: "Dashboard",
    icon: <DashboardIcon />,
  },
  {
    segment: "interview-prep",
    title: "Interview Prep",
    icon: <ChatIcon />,
  },
  {
    segment: "learning-center",
    title: "Learning Center",
    icon: <SchoolIcon />,
  },
  {
    segment: "profile",
    title: "Profile",
    icon: <PersonIcon />,
  },
  {
    segment: "more",
    title: "More",
    icon: <MoreHorizIcon />,
  },
];

  export const FIRSTSTEP_ROUTER = createBrowserRouter([
  {
    Component: App, // Root layout
    children: [
      {
        path: "/",
        Component: FirstStepUnifiedLayout,
        children: [
          {
            index: true,
            Component: FirstStepDashboard,
          },
          {
            path: "dashboard",
            Component:  () => <FirstStepAuthGuard Component={FirstStepDashboard} />,
            errorElement: <div>Error loading first step dashboard</div>,
          },
          {
            path: "add-job",
            Component: () => <FirstStepAuthGuard Component={AddJobPage} />,
            errorElement: <div>Error loading add job page</div>,
          },
          {
            path: "application-incharge/dashboard",
            Component: () => <FirstStepAuthGuard Component={AdminDashboard} />,
            errorElement: <div>Error loading admin dashboard</div>,
          },
          {
            path: "application-incharge/apply-jobs",
            Component: () => <FirstStepAuthGuard Component={ApplyJobsPage} />,
            errorElement: <div>Error loading apply jobs page</div>,
          },
          {
            path: "application-incharge/job-submissions",
            Component: () => <FirstStepAuthGuard Component={JobSubmissionsPage} />,
            errorElement: <div>Error loading on-demand jobs page</div>,
          },
          {
            path: "application-incharge/profile",
            Component: () => <FirstStepAuthGuard Component={ApplicationInchargeProfile} />,
            errorElement: <div>Error loading application incharge profile page</div>,
          },
          {
            path: "job-collector/dashboard",
            Component: () => <FirstStepAuthGuard Component={JobCollectorDashboard} />,
            errorElement: <div>Error loading job collector dashboard</div>,
          },
          {
            path: "job-collector/add-jobs",
            Component: () => <FirstStepAuthGuard Component={AddJobsPage} />,
            errorElement: <div>Error loading add jobs page</div>,
          },
          {
            path: "job-collector/profile",
            Component: () => <FirstStepAuthGuard Component={JobCollectorProfile} />,
            errorElement: <div>Error loading job collector profile page</div>,
          },
          {
            path: "super-admin/dashboard",
            Component: () => <FirstStepAuthGuard Component={SuperAdminDashboard} />,
            errorElement: <div>Error loading super admin dashboard</div>,
          },
          {
            path: "super-admin/automations",
            Component: () => <FirstStepAuthGuard Component={UserDashboardAutomations} />,
            errorElement: <div>Error loading user dashboard automations page</div>,
          },
          {
            path: "super-admin/communications",
            Component: () => <FirstStepAuthGuard Component={CommunicationNotifications} />,
            errorElement: <div>Error loading communications page</div>,
          },
          {
            path: "super-admin/prompt-control",
            Component: () => <FirstStepAuthGuard Component={PromptControl} />,
            errorElement: <div>Error loading prompt control page</div>,
          },
          {
            path: "super-admin/aic-dashboard",
            Component: () => <FirstStepAuthGuard Component={AICDashboard} />,
            errorElement: <div>Error loading AIC dashboard</div>,
          },
          {
            path: "super-admin/udc-dashboard",
            Component: () => <FirstStepAuthGuard Component={UDC} />,
            errorElement: <div>Error loading UDC dashboard</div>,
          },
          {
            path: "super-admin/orders",
            Component: () => <FirstStepAuthGuard Component={SuperAdminOrders} />,
            errorElement: <div>Error loading orders page</div>,
          },
          {
            path: "interview-prep",
            Component: () => <FirstStepAuthGuard Component={InterviewPrepDashboard} />,
          },
          {
            path: "interview-prep/mcq-practice",
            Component: () => <FirstStepAuthGuard Component={MCQPractice} />,
          },
          {
            path: "interview-prep/coding-practice",
            Component: () => <FirstStepAuthGuard Component={CodingPractice} />,
          },
          {
            path: "interview-prep/ai-voice-interview",
            Component: () => <FirstStepAuthGuard Component={AIVoiceInterview} />,
          },
          {
            path: "interview-prep/human-interview",
            Component: () => <FirstStepAuthGuard Component={HumanInterview} />,
          },
          {
            path: "learning-center",
            Component: () => <FirstStepAuthGuard Component={LearningCenter} />,
          },
          {
            path: "profile",
            Component: () => <FirstStepAuthGuard Component={Profile} />,
            errorElement: <div>Error loading profile page</div>,
          },
          {
            path: "resume-access",
            Component: () => <FirstStepAuthGuard Component={ResumeAccess} />,
          },
          {
            path: "applied-jobs",
            Component: () => <FirstStepAuthGuard Component={AppliedJobs} />,
          },
          {
            path: "upgrade",
            Component: () => <FirstStepAuthGuard Component={UpgradePricing} />,
            errorElement: <div>Error loading upgrade page</div>,
          },
          {
            path: "checkout",
            Component: () => <FirstStepAuthGuard Component={Checkout} />,
            errorElement: <div>Error loading checkout page</div>,
          },
          {
            path: "payment-success",
            Component: () => <FirstStepAuthGuard Component={PaymentSuccess} />,
            errorElement: <div>Error loading payment success page</div>,
          },
          {
            path: "orders",
            Component: () => <FirstStepAuthGuard Component={Orders} />,
            errorElement: <div>Error loading orders page</div>,
          },
          {
            path: "more",
            Component: () => <FirstStepAuthGuard Component={() => <div>More Options Page</div>} />,
          },
          {
            path: "privacypolicy",
            Component: PrivacyPolicyPage,
          },
          {
            path: "faq",
            Component: FAQPage,
          },
          {
            path: "about",
            Component: AboutPage,
          },
          {
            path: "careers",
            Component: CareersPage,
          },
          {
            path: "products-services",
            Component: ProductsServicesPage,
          },
        ],
      },
    ],
  },
]);