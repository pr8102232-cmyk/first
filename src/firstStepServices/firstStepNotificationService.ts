import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// ==================== CONSTANTS ====================
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const HEADERS = {
  'Content-Type': 'application/json',
};

// ==================== TYPES ====================
export interface Notification {
  _id: string;
  userId: string;
  actionType: string;
  actionedBy: string;
  message: string;
  markedAsRead: boolean;
  metadata: {
    jobId?: string;
    jobTitle?: string;
    companyName?: string;
    resumeId?: string;
    resumeName?: string;
    problemId?: string;
    [key: string]: any;
  };
  createdAt: string;
  updatedAt: string;
}

export interface NotificationCount {
  count: number;
  userId: string;
}

export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
  recentActivity: number;
  actionTypeCounts: Array<{
    _id: string;
    count: number;
  }>;
}

// ==================== HELPER FUNCTIONS ====================
/**
 * Generic fetch wrapper with error handling
 */
const fetchWithErrorHandling = async (
  url: string,
  options: RequestInit,
  errorMessage: string
) => {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`${errorMessage}: ${response.statusText}`);
  }

  return await response.json();
};

// ==================== API FUNCTIONS ====================

/**
 * Get notification count for a user
 */
export const getNotificationCount = async (userId: string): Promise<NotificationCount> => {
  try {
    console.log('🔄 NotificationService: Fetching notification count for user:', userId);
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/notifications/count?userId=${userId}`,
      {
        method: 'GET',
        headers: HEADERS,
      },
      'Failed to fetch notification count'
    );
    
    console.log('✅ NotificationService: Notification count fetched:', data);
    return data;
  } catch (error) {
    console.error('❌ NotificationService: Error fetching notification count:', error);
    throw error;
  }
};

/**
 * Get notifications for a user
 */
export const getNotifications = async (
  userId: string,
  limit: number = 50,
  skip: number = 0,
  onlyUnread: boolean = false
): Promise<{
  notifications: Notification[];
  pagination: {
    limit: number;
    skip: number;
    total: number;
    returned: number;
  };
  unreadCount: number;
}> => {
  try {
    console.log('🔄 NotificationService: Fetching notifications for user:', userId);
    
    const params = new URLSearchParams({
      userId,
      limit: limit.toString(),
      skip: skip.toString(),
      onlyUnread: onlyUnread.toString()
    });
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/notifications?${params}`,
      {
        method: 'GET',
        headers: HEADERS,
      },
      'Failed to fetch notifications'
    );
    
    console.log('✅ NotificationService: Notifications fetched:', data);
    return data;
  } catch (error) {
    console.error('❌ NotificationService: Error fetching notifications:', error);
    throw error;
  }
};

/**
 * Mark all notifications as read for a user
 */
export const markAllNotificationsAsRead = async (userId: string): Promise<{
  markedCount: number;
  userId: string;
}> => {
  try {
    console.log('🔄 NotificationService: Marking all notifications as read for user:', userId);
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/notifications/mark-all-read`,
      {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({ userId }),
      },
      'Failed to mark notifications as read'
    );
    
    console.log('✅ NotificationService: All notifications marked as read:', data);
    return data;
  } catch (error) {
    console.error('❌ NotificationService: Error marking notifications as read:', error);
    throw error;
  }
};

/**
 * Mark a single notification as read
 */
export const markNotificationAsRead = async (notificationId: string): Promise<Notification> => {
  try {
    console.log('🔄 NotificationService: Marking notification as read:', notificationId);
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/notifications/mark-read`,
      {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({ notificationId }),
      },
      'Failed to mark notification as read'
    );
    
    console.log('✅ NotificationService: Notification marked as read:', data);
    return data.notification;
  } catch (error) {
    console.error('❌ NotificationService: Error marking notification as read:', error);
    throw error;
  }
};

/**
 * Create an audit entry (notification) for a user
 * This is used by Super Admin to send notifications to users
 */
export const createNotificationAuditEntry = async (
  userId: string,
  notificationType: string,
  message: string,
  actionedBy: string,
  title: string
): Promise<{ success: boolean; auditEntry: any }> => {
  try {
    console.log('🔄 NotificationService: Creating notification audit entry:', {
      userId,
      notificationType,
      actionedBy,
      title
    });
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/notifications/create`,
      {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({
          userId,
          actionType: notificationType, // Using notification type as actionType
          actionedBy,
          message,
          metadata: {
            title,
            notificationType // Store notification type in metadata as well
          }
        }),
      },
      'Failed to create notification audit entry'
    );
    
    console.log('✅ NotificationService: Notification audit entry created:', data);
    return data;
  } catch (error) {
    console.error('❌ NotificationService: Error creating notification audit entry:', error);
    throw error;
  }
};

/**
 * Get notification statistics for a user
 */
export const getNotificationStats = async (userId: string): Promise<NotificationStats> => {
  try {
    console.log('🔄 NotificationService: Fetching notification stats for user:', userId);
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/notifications/stats?userId=${userId}`,
      {
        method: 'GET',
        headers: HEADERS,
      },
      'Failed to fetch notification stats'
    );
    
    console.log('✅ NotificationService: Notification stats fetched:', data);
    return data.stats;
  } catch (error) {
    console.error('❌ NotificationService: Error fetching notification stats:', error);
    throw error;
  }
};

/**
 * Get notifications by date range
 */
export const getNotificationsByDateRange = async (
  userId: string,
  startDate: string,
  endDate: string
): Promise<{
  notifications: Notification[];
  count: number;
  dateRange: { startDate: string; endDate: string };
}> => {
  try {
    console.log('🔄 NotificationService: Fetching notifications by date range for user:', userId);
    
    const params = new URLSearchParams({
      userId,
      startDate,
      endDate
    });
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/notifications/date-range?${params}`,
      {
        method: 'GET',
        headers: HEADERS,
      },
      'Failed to fetch notifications by date range'
    );
    
    console.log('✅ NotificationService: Notifications by date range fetched:', data);
    return data;
  } catch (error) {
    console.error('❌ NotificationService: Error fetching notifications by date range:', error);
    throw error;
  }
};

/**
 * Get notifications created by a super admin (by actionedBy)
 * This is used to show notifications that the super admin created
 */
export const getNotificationsByCreator = async (
  actionedBy: string,
  limit: number = 100,
  skip: number = 0
): Promise<{
  notifications: Notification[];
  pagination: {
    limit: number;
    skip: number;
    total: number;
    returned: number;
  };
}> => {
  try {
    console.log('🔄 NotificationService: Fetching notifications created by:', actionedBy);
    
    const params = new URLSearchParams({
      actionedBy,
      limit: limit.toString(),
      skip: skip.toString()
    });
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/notifications/by-creator?${params}`,
      {
        method: 'GET',
        headers: HEADERS,
      },
      'Failed to fetch notifications by creator'
    );
    
    console.log('✅ NotificationService: Notifications by creator fetched:', data);
    return data;
  } catch (error) {
    console.error('❌ NotificationService: Error fetching notifications by creator:', error);
    throw error;
  }
};

/**
 * Delete a notification by ID
 */
export const deleteNotification = async (notificationId: string): Promise<{ success: boolean; message: string }> => {
  try {
    console.log('🔄 NotificationService: Deleting notification:', notificationId);
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/notifications/${notificationId}`,
      {
        method: 'DELETE',
        headers: HEADERS,
      },
      'Failed to delete notification'
    );
    
    console.log('✅ NotificationService: Notification deleted:', data);
    return data;
  } catch (error) {
    console.error('❌ NotificationService: Error deleting notification:', error);
    throw error;
  }
};

/**
 * Update a notification by ID
 */
export const updateNotification = async (
  notificationId: string,
  updates: {
    message?: string;
    actionType?: string;
    metadata?: any;
  }
): Promise<{ success: boolean; notification: Notification }> => {
  try {
    console.log('🔄 NotificationService: Updating notification:', notificationId, updates);
    
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/firstStep/notifications/${notificationId}`,
      {
        method: 'PATCH',
        headers: HEADERS,
        body: JSON.stringify(updates),
      },
      'Failed to update notification'
    );
    
    console.log('✅ NotificationService: Notification updated:', data);
    return data;
  } catch (error) {
    console.error('❌ NotificationService: Error updating notification:', error);
    throw error;
  }
};

// ==================== REACT QUERY HOOKS ====================

/**
 * Hook to get notification count
 */
export const useNotificationCount = (userId: string | null) => {
  return useQuery({
    queryKey: ['notificationCount', userId],
    queryFn: () => getNotificationCount(userId!),
    enabled: !!userId,
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 10000, // Consider data stale after 10 seconds
  });
};

/**
 * Hook to get notifications
 */
export const useNotifications = (
  userId: string | null,
  limit: number = 50,
  skip: number = 0,
  onlyUnread: boolean = false
) => {
  return useQuery({
    queryKey: ['notifications', userId, limit, skip, onlyUnread],
    queryFn: () => getNotifications(userId!, limit, skip, onlyUnread),
    enabled: !!userId,
    staleTime: 30000, // Consider data stale after 30 seconds
  });
};

/**
 * Hook to get notification statistics
 */
export const useNotificationStats = (userId: string | null) => {
  return useQuery({
    queryKey: ['notificationStats', userId],
    queryFn: () => getNotificationStats(userId!),
    enabled: !!userId,
    staleTime: 60000, // Consider data stale after 1 minute
  });
};

/**
 * Hook to mark all notifications as read
 */
export const useMarkAllNotificationsAsRead = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: (data) => {
      // Invalidate and refetch notification count
      queryClient.invalidateQueries({ queryKey: ['notificationCount', data.userId] });
      // Invalidate notifications list
      queryClient.invalidateQueries({ queryKey: ['notifications', data.userId] });
      // Invalidate stats
      queryClient.invalidateQueries({ queryKey: ['notificationStats', data.userId] });
      
      console.log('✅ NotificationService: Cache invalidated after marking all as read');
    },
    onError: (error) => {
      console.error('❌ NotificationService: Error in mark all as read mutation:', error);
    }
  });
};

/**
 * Hook to mark a single notification as read
 */
export const useMarkNotificationAsRead = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: (notification) => {
      // Invalidate and refetch notification count
      queryClient.invalidateQueries({ queryKey: ['notificationCount', notification.userId] });
      // Invalidate notifications list
      queryClient.invalidateQueries({ queryKey: ['notifications', notification.userId] });
      // Invalidate stats
      queryClient.invalidateQueries({ queryKey: ['notificationStats', notification.userId] });
      
      console.log('✅ NotificationService: Cache invalidated after marking notification as read');
    },
    onError: (error) => {
      console.error('❌ NotificationService: Error in mark as read mutation:', error);
    }
  });
};

// ==================== UTILITY FUNCTIONS ====================

/**
 * Format notification message based on action type
 */
export const formatNotificationMessage = (notification: Notification): string => {
  const { actionType, metadata } = notification;
  
  switch (actionType) {
    case 'JOB_APPLY':
      return `Applied to ${metadata.jobTitle} at ${metadata.companyName}`;
    case 'JOB_UPLOAD':
      return `Uploaded job: ${metadata.jobTitle} at ${metadata.companyName}`;
    case 'RESUME_UPLOAD':
      return `Uploaded resume: ${metadata.resumeName}`;
    case 'CODE_SUBMISSION':
      return `Submitted code solution for: ${metadata.problemTitle}`;
    case 'MCQ_SUBMISSION':
      return `Completed MCQ: ${metadata.techStack} (${metadata.score}/${metadata.totalQuestions})`;
    default:
      return notification.message || 'New notification';
  }
};

/**
 * Get notification icon based on action type
 */
export const getNotificationIcon = (actionType: string): string => {
  switch (actionType) {
    case 'JOB_APPLY':
      return '📝';
    case 'JOB_UPLOAD':
      return '📤';
    case 'RESUME_UPLOAD':
      return '📄';
    case 'CODE_SUBMISSION':
      return '💻';
    case 'MCQ_SUBMISSION':
      return '❓';
    default:
      return '🔔';
  }
};

/**
 * Format relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return 'Just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }
};

// Export everything as default object and individual exports
export default {
  getNotificationCount,
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  getNotificationStats,
  getNotificationsByDateRange,
  useNotificationCount,
  useNotifications,
  useNotificationStats,
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  formatNotificationMessage,
  getNotificationIcon,
  formatRelativeTime
};


