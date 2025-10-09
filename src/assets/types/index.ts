export interface User {
  name: string;
  email: string;
  plan: string;
  avatar?: string;
}

export interface DashboardStats {
  jobsApplied: number;
  timeSaved: string;
  daysLeft: number;
  totalDays: number;
}

export interface NavItem {
  label: string;
  href?: string;
}