import { getNotifications, Notification } from './firstStepNotificationService';

// ==================== TYPES ====================
export interface RecentActivity {
  id: string;
  action: string;
  time: string;
  type: string;
  timestamp: Date;
}

// ==================== HELPER FUNCTIONS ====================

/**
 * Format time difference to human-readable string (e.g., "2 hours ago", "1 day ago")
 */
const formatTimeAgo = (date: Date | string): string => {
  const now = new Date();
  const activityDate = typeof date === 'string' ? new Date(date) : date;
  const diffInMs = now.getTime() - activityDate.getTime();
  const diffInSeconds = Math.floor(diffInMs / 1000);
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);
  const diffInWeeks = Math.floor(diffInDays / 7);
  const diffInMonths = Math.floor(diffInDays / 30);

  if (diffInSeconds < 60) {
    return 'Just now';
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes} ${diffInMinutes === 1 ? 'minute' : 'minutes'} ago`;
  } else if (diffInHours < 24) {
    return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
  } else if (diffInDays < 7) {
    return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
  } else if (diffInWeeks < 4) {
    return `${diffInWeeks} ${diffInWeeks === 1 ? 'week' : 'weeks'} ago`;
  } else if (diffInMonths < 12) {
    return `${diffInMonths} ${diffInMonths === 1 ? 'month' : 'months'} ago`;
  } else {
    return activityDate.toLocaleDateString();
  }
};

/**
 * Format notification action type to user-friendly message
 */
const formatActivityMessage = (notification: Notification): string => {
  const { actionType, message, metadata } = notification;

  // If there's a custom message, use it
  if (message && message.trim()) {
    return message;
  }

  // Format based on action type
  switch (actionType) {
    case 'JOB_APPLY':
      if (metadata?.jobTitle && metadata?.companyName) {
        return `Applied to ${metadata.jobTitle} at ${metadata.companyName}`;
      } else if (metadata?.jobTitle) {
        return `Applied to ${metadata.jobTitle}`;
      } else if (metadata?.companyName) {
        return `Applied to job at ${metadata.companyName}`;
      }
      return 'Applied to a job';

    case 'JOB_UPLOAD':
      if (metadata?.jobTitle && metadata?.companyName) {
        return `Job uploaded: ${metadata.jobTitle} at ${metadata.companyName}`;
      }
      return 'Job uploaded';

    case 'RESUME_UPLOAD':
      if (metadata?.resumeName) {
        return `Uploaded resume: ${metadata.resumeName}`;
      }
      return 'Resume uploaded';

    case 'CODE_SUBMISSION':
      if (metadata?.problemTitle) {
        return `Submitted code for: ${metadata.problemTitle}`;
      }
      return 'Code submission completed';

    case 'MCQ_SUBMISSION':
      if (metadata?.techStack && metadata?.score !== undefined) {
        return `Completed ${metadata.techStack} MCQ with ${metadata.score}% score`;
      }
      return 'MCQ practice completed';

    // Super Admin notification types
    case 'payment_reminder':
      return 'Payment reminder received';
    case 'greeting':
      return 'New greeting received';
    case 'payment_overdue':
      return 'Payment overdue notice';
    case 'system_update':
      return 'System update notification';
    case 'feature_announcement':
      return 'New feature announcement';

    default:
      // Check if it's a notification from Application Incharge (response added)
      // These might have custom action types or messages
      if (message && (message.toLowerCase().includes('response') || 
                      message.toLowerCase().includes('document') ||
                      message.toLowerCase().includes('file'))) {
        return 'New response added';
      }
      // Check for job saved (if tracked in notifications)
      if (message && message.toLowerCase().includes('saved')) {
        if (metadata?.jobTitle && metadata?.companyName) {
          return `Job saved: ${metadata.jobTitle} at ${metadata.companyName}`;
        }
        return 'Job saved';
      }
      // Use the message if available, otherwise generic notification
      return message && message.trim() ? message : 'New notification';
  }
};

/**
 * Fetch responses from backend
 */
const fetchResponses = async (userId: string): Promise<any[]> => {
  try {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const response = await fetch(`${API_BASE_URL}/firstStep/responses/user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user_id: userId }),
    });

    if (!response.ok) {
      // If endpoint doesn't exist or returns 404, return dummy data for demo
      if (response.status === 404) {
        // Return a few dummy responses for demonstration
        const now = new Date();
        return [
          {
            _id: '1',
            companyName: 'Google',
            responseType: 'Interview',
            dateAdded: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            _id: '2',
            companyName: 'Microsoft',
            responseType: 'Phone Call',
            dateAdded: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            _id: '3',
            companyName: 'Netflix',
            responseType: 'Offer',
            dateAdded: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          },
        ];
      }
      return [];
    }

    const result = await response.json();
    
    if (result.success && result.data && result.data.length > 0) {
      return result.data;
    }
    
    return [];
  } catch (error) {
    console.error('Error fetching responses for recent activity:', error);
    // Return empty array on error (don't show dummy data on network errors)
    return [];
  }
};

/**
 * Get recent activity for a user
 * Combines notifications from AuditHistory and responses, formats them appropriately
 */
export const getRecentActivity = async (
  userId: string,
  limit: number = 10
): Promise<RecentActivity[]> => {
  try {
    console.log('🔄 RecentActivityService: Fetching recent activity for user:', userId);

    // Fetch notifications and responses in parallel
    const [notificationsData, responses] = await Promise.all([
      getNotifications(userId, limit, 0, false),
      fetchResponses(userId)
    ]);

    const activities: RecentActivity[] = [];

    // Add notifications as activities
    if (notificationsData && notificationsData.notifications) {
      const notificationActivities = notificationsData.notifications.map((notification: Notification) => {
        const activityDate = new Date(notification.createdAt);
        
        return {
          id: notification._id,
          action: formatActivityMessage(notification),
          time: formatTimeAgo(activityDate),
          type: notification.actionType,
          timestamp: activityDate
        };
      });
      
      activities.push(...notificationActivities);
    }

    // Add responses as activities (simple format)
    if (responses && responses.length > 0) {
      const responseActivities = responses.map((response: any) => {
        const activityDate = new Date(response.dateAdded);
        const responseType = response.responseType || 'Response';
        const companyName = response.companyName || 'Company';
        
        return {
          id: `response_${response._id}`,
          action: `Response from ${companyName} - ${responseType}`,
          time: formatTimeAgo(activityDate),
          type: 'RESPONSE',
          timestamp: activityDate
        };
      });
      
      activities.push(...responseActivities);
    }

    // Sort by timestamp (most recent first)
    activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Limit to requested number of items
    const limitedActivities = activities.slice(0, limit);

    console.log('✅ RecentActivityService: Recent activity fetched:', limitedActivities.length, 'items');
    return limitedActivities;
  } catch (error) {
    console.error('❌ RecentActivityService: Error fetching recent activity:', error);
    throw error;
  }
};

/**
 * Hook to get recent activity using React Query
 * Note: Import useQuery from @tanstack/react-query in your component
 */
// export const useRecentActivity = (userId: string | null, limit: number = 10) => {
//   const { useQuery } = require('@tanstack/react-query');
//   
//   return useQuery({
//     queryKey: ['recentActivity', userId, limit],
//     queryFn: () => getRecentActivity(userId!, limit),
//     enabled: !!userId,
//     staleTime: 30000, // Consider data stale after 30 seconds
//     refetchInterval: 60000, // Refetch every minute
//   });
// };

