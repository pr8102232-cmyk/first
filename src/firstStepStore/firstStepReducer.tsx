import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import FirstStepSubscriptionDetailService from "../firstStepServices/firstStepSubscriptionDetailService";
import UserInfoService from "../firstStepServices/firstStepUserInfoService";
import FirstStepApplicationInchargeService from "../firstStepServices/firstStepApplicationInchargeService";
import { firstStepJobService } from "../firstStepServices/firstStepJobCollectorService";
import FirstStepUserDashboardService from "../firstStepServices/firstStepAppliedJobService";
import * as profileService from "../firstStepServices/firstStepProfileService";


// Function to fetch subscription data from backend and map to premiumSubscription format
const fetchSubscriptionData = async (userId: string) => {
    try {
        // console.log('🔄 FirstStepReducer: Fetching subscription data for user:', userId);
        // console.log('🔄 FirstStepReducer: Calling FirstStepSubscriptionDetailService...');
        
        const response = await FirstStepSubscriptionDetailService.getSubscriptionByUserId(userId);
        // console.log('🔄 FirstStepReducer: Raw response from service:', response);
        
        if (response && response.subscription_details && response.subscription_details !== null) {
            const subscription = response.subscription_details;
            // console.log('✅ FirstStepReducer: Subscription data received:', subscription);
            
            // Map backend subscription data to premiumSubscription format
            const mappedData = {
                type: subscription.subscription_type,
                startDate: subscription.start_date,
                endDate: subscription.end_date,
                isActive: subscription.is_active,
                features: subscription.is_active ? 
                    ['Resume Access', 'Priority Support', 'Advanced Analytics', 'Mock Interviews'] : 
                    ['Basic Access'],
                // Additional backend data
                user_id: subscription.user_id,
                user_email: subscription.user_email,
                user_role: subscription.user_role,
                subscription_status: subscription.subscription_status
            };
            
            // console.log('✅ FirstStepReducer: Mapped subscription data:', mappedData);
            return mappedData;
        } else {
            // console.log('ℹ️ FirstStepReducer: No subscription data found in response:', response);
            // console.log('ℹ️ FirstStepReducer: Response structure:', {
            //     hasResponse: !!response,
            //     hasSubscriptionDetails: !!(response && response.subscription_details),
            //     subscriptionDetailsValue: response?.subscription_details
            // });
            return null;
        }
    } catch (error) {
        console.error('❌ FirstStepReducer: Error fetching subscription data:', error);
            // console.error('❌ FirstStepReducer: Error details:', error instanceof Error ? error.message : 'Unknown error');
        // Return null on error - no mock data
        return null;
    }
};

// Async thunk for fetching subscription data
export const fetchSubscriptionDataAsync = createAsyncThunk(
    'userInformation/fetchSubscriptionData',
    async (userId: string) => {
        return await fetchSubscriptionData(userId);
    }
);

// Async thunks for Application Incharge operations
export const fetchApplicationInchargeUsers = createAsyncThunk(
    'userInformation/fetchApplicationInchargeUsers',
    async (
        { 
            limit = 100, 
            skip = 0, 
            roleFilter, 
            applicationRepresentativeUserId 
        }: { 
            limit?: number; 
            skip?: number; 
            roleFilter?: string | undefined;
            applicationRepresentativeUserId?: string | undefined;
        },
        { getState }
    ) => {
        try {
            // Get current user from state if applicationRepresentativeUserId not provided and roleFilter is 'user'
            let currentUserId = applicationRepresentativeUserId;
            
            // ALWAYS get user ID when filtering for 'user' role (Application Incharge mode)
            // This ensures we only show candidates assigned to the current Application Incharge
            if (roleFilter === 'user') {
                // If not explicitly provided, get from Redux state
                if (!currentUserId) {
                    const state: any = getState();
                    const currentUser = state?.userInformation?.user;
                    
                    // Try multiple possible locations for the user ID
                    // Check in priority order: user_id (primary), id, sub (Auth0), nested structures
                    // Must check for non-empty strings (not just truthy) since empty strings might be set
                    const tryGetId = (value: any): string | undefined => {
                        if (value && typeof value === 'string' && value.trim()) {
                            return value.trim();
                        }
                        return undefined;
                    };
                    
                    currentUserId = 
                        tryGetId(currentUser?.user_id) ||
                        tryGetId(currentUser?.id) ||
                        tryGetId(currentUser?.sub) ||
                        tryGetId(currentUser?.auth0_data?.user_id) ||
                        tryGetId(currentUser?.auth0_data?.sub) ||
                        tryGetId(currentUser?.db_user?.user_id);
                    
                    if (currentUserId) {
                        console.log('🔄 Thunk: Found Application Incharge user ID:', currentUserId);
                        console.log('🔄 Thunk: User object fields:', {
                            user_id: currentUser?.user_id,
                            id: currentUser?.id,
                            sub: currentUser?.sub,
                            auth0_data: currentUser?.auth0_data ? { user_id: currentUser.auth0_data.user_id, sub: currentUser.auth0_data.sub } : undefined
                        });
                    }
                }
                
                if (currentUserId) {
                    console.log('🔄 Thunk: Using Application Incharge user ID for filtering:', currentUserId);
                    console.log('🔄 Thunk: Will filter candidates where application_representative_user_id ===', currentUserId);
                } else {
                    // If user ID still not found, log warning but still proceed
                    // The backend will return all users with role 'user' (no assignment filter)
                    console.warn('⚠️ Thunk: No Application Incharge user ID found! This should not happen.');
                    const state: any = getState();
                    const currentUser = state?.userInformation?.user;
                    console.warn('⚠️ Thunk: Current user object:', currentUser);
                    console.warn('⚠️ Thunk: Searched fields: user_id, id, sub, auth0_data.user_id, auth0_data.sub');
                    console.warn('⚠️ Thunk: Will fetch all users with role "user" (not filtered by assignment)');
                }
            }
            
            console.log('🔄 Thunk: fetchApplicationInchargeUsers - fetching users with role filter:', roleFilter, 'and applicationRepresentativeUserId:', currentUserId || 'NONE');
            
            // Fetch users with optional role filter and applicationRepresentativeUserId from backend
            const response = await UserInfoService.getAllUsers(limit, skip, roleFilter, currentUserId);
            const allUsers = UserInfoService.transformUsersData(response.users || []);
            
            // Fetch subscription data for each user
            console.log('🔄 Thunk: Fetching subscription data for all users...');
            const usersWithSubscriptions = await Promise.all(
                allUsers.map(async (user) => {
                    try {
                        const subData = await fetchSubscriptionData(user.id);
                        return {
                            ...user,
                            subscription: subData?.type || 'Normal Plan'
                        };
                    } catch (error) {
                        console.warn(`⚠️ Failed to fetch subscription for user ${user.email}:`, error);
                        return {
                            ...user,
                            subscription: 'Normal Plan'
                        };
                    }
                })
            );
            
            // If no roleFilter specified (undefined), return ALL users (for Super Admin)
            if (roleFilter === undefined) {
                console.log(`✅ Thunk: No role filter - returning ALL ${usersWithSubscriptions.length} users (Super Admin mode)`);
                return usersWithSubscriptions;
            }
            
            // If roleFilter is 'user', filter to only regular users
            if (roleFilter === 'user') {
                // Additional client-side filtering to ensure only "user" role
                // This filters out admin roles (Application_Incharge, Job_Collector, Super_Admin)
                const adminRoles = ['superadmin', 'super_admin', 'super admin', 'application_incharge', 'application incharge', 'job_collector', 'job collector'];
                const candidateUsers = usersWithSubscriptions.filter(user => {
                    const userRole = (user.role || '').toLowerCase().trim();
                    const isAdminRole = adminRoles.includes(userRole);
                    const isRegularUser = userRole === 'user' || userRole === '';
                    
                    if (!isRegularUser && isAdminRole) {
                        console.log(`🚫 Filtering out admin user: ${user.email} (role: ${user.role})`);
                    }
                    
                    return isRegularUser;
                });
                
                console.log(`✅ Thunk: Returning ${candidateUsers.length} regular users (filtered from ${usersWithSubscriptions.length} total)`);
                return candidateUsers;
            }
            
            // For any other roleFilter, return all users
            console.log(`✅ Thunk: Returning ${usersWithSubscriptions.length} users with role filter: ${roleFilter}`);
            return usersWithSubscriptions;
        } catch (error: any) {
            console.error('❌ Thunk: Error fetching users:', error);
            throw new Error(error.message || 'Failed to fetch users');
        }
    }
);

export const addJobIdsForUser = createAsyncThunk(
    'userInformation/addJobIdsForUser',
    async ({ userId, jobIds, date }: { userId: string; jobIds: string[]; date: string }) => {
        try {
            const response = await FirstStepApplicationInchargeService.addJobIdsForUser(userId, jobIds, date);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to add job IDs');
        }
    }
);

// Fetch job IDs for a specific user
export const fetchJobIdsForUser = createAsyncThunk(
    'userInformation/fetchJobIdsForUser',
    async (userId: string) => {
        try {
            const response = await FirstStepApplicationInchargeService.getJobIdsForUser(userId);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to fetch job IDs');
        }
    }
);

// Fetch job details by IDs
export const fetchJobsByIds = createAsyncThunk(
    'userInformation/fetchJobsByIds',
    async (jobIds: string[]) => {
        try {
            const response = await FirstStepApplicationInchargeService.getJobsByIds(jobIds);
            const transformedJobs = FirstStepApplicationInchargeService.transformJobsData(response.jobs);
            return transformedJobs;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to fetch jobs');
        }
    }
);

// Flag job for user
export const flagJobForUser = createAsyncThunk(
    'userInformation/flagJobForUser',
    async ({ userId, jobId, appliedAt, reason }: { userId: string; jobId: string; appliedAt: string; reason: string }) => {
        try {
            const response = await FirstStepApplicationInchargeService.flagJobForUser(userId, jobId, appliedAt, reason);
            return { userId, jobId, appliedAt, reason, response };
        } catch (error: any) {
            throw new Error(error.message || 'Failed to flag job');
        }
    }
);

// Unflag job for user
export const unflagJobForUser = createAsyncThunk(
    'userInformation/unflagJobForUser',
    async ({ userId, jobId, appliedAt }: { userId: string; jobId: string; appliedAt: string }) => {
        try {
            const response = await FirstStepApplicationInchargeService.unflagJobForUser(userId, jobId, appliedAt);
            return { userId, jobId, appliedAt, response };
        } catch (error: any) {
            throw new Error(error.message || 'Failed to unflag job');
        }
    }
);

// Save job for user
export const saveJobForUser = createAsyncThunk(
    'userInformation/saveJobForUser',
    async ({ userId, jobId, appliedAt }: { userId: string; jobId: string; appliedAt: string }) => {
        try {
            const response = await FirstStepApplicationInchargeService.saveJobForUser(userId, jobId, appliedAt);
            return { userId, jobId, appliedAt, response };
        } catch (error: any) {
            throw new Error(error.message || 'Failed to save job');
        }
    }
);

// Unsave job for user
export const unsaveJobForUser = createAsyncThunk(
    'userInformation/unsaveJobForUser',
    async ({ userId, jobId, appliedAt }: { userId: string; jobId: string; appliedAt: string }) => {
        try {
            const response = await FirstStepApplicationInchargeService.unsaveJobForUser(userId, jobId, appliedAt);
            return { userId, jobId, appliedAt, response };
        } catch (error: any) {
            throw new Error(error.message || 'Failed to unsave job');
        }
    }
);

// Add to dashboard for user
export const addToDashboardForUser = createAsyncThunk(
    'userInformation/addToDashboardForUser',
    async ({ userId, jobId, appliedAt }: { userId: string; jobId: string; appliedAt: string }) => {
        try {
            const response = await FirstStepApplicationInchargeService.addToDashboardForUser(userId, jobId, appliedAt);
            return { userId, jobId, appliedAt, response };
        } catch (error: any) {
            throw new Error(error.message || 'Failed to add to dashboard');
        }
    }
);

// Remove from dashboard for user
export const removeFromDashboardForUser = createAsyncThunk(
    'userInformation/removeFromDashboardForUser',
    async ({ userId, jobId, appliedAt }: { userId: string; jobId: string; appliedAt: string }) => {
        try {
            const response = await FirstStepApplicationInchargeService.removeFromDashboardForUser(userId, jobId, appliedAt);
            return { userId, jobId, appliedAt, response };
        } catch (error: any) {
            throw new Error(error.message || 'Failed to remove from dashboard');
        }
    }
);

// Fetch applied jobs with details for user dashboard
export const fetchAppliedJobsWithDetails = createAsyncThunk(
    'userInformation/fetchAppliedJobsWithDetails',
    async ({ userId, appliedAt }: { userId: string; appliedAt: string }) => {
        try {
            const response = await FirstStepUserDashboardService.getAppliedJobsWithDetails(userId, appliedAt);
            
            const jobs = response.jobs || [];
            
            // Transform jobs to match the expected format
            const transformedJobs = jobs.map((job: any) => ({
                id: job.id || job.jobId,
                name: job.title || job.jobTitle,
                position: job.title || job.jobTitle,
                description: job.description || job.jobDescription,
                companyName: job.company || job.companyName,
                location: job.location || 'Remote',
                applicationDate: job.appliedAt,
                status: 'Applied',
                url: job.url || job.jobUrl,
                category: job.category || job.jobCategory,
                ...job
            }));
            
            return transformedJobs;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to fetch applied jobs');
        }
    }
);

// Async thunks for Job Collector operations
export const fetchJobCollectorJobs = createAsyncThunk(
    'userInformation/fetchJobCollectorJobs',
    async ({ userId, options = { limit: 100, skip: 0 } }: { userId: string; options?: { limit?: number; skip?: number } }) => {
        try {
            // If userId is 'all', fetch all jobs, otherwise fetch jobs by user
            const response = userId === 'all' 
                ? await firstStepJobService.getJobs(options)
                : await firstStepJobService.getJobsByUser(userId, options);
            
            if (response.success && response.data.jobs) {
                // Transform backend job data to match frontend format
                const transformedJobs = response.data.jobs.map((job: any) => ({
                    id: job.jobId,
                    date: job.date,
                    category: job.jobCategory,
                    companyName: job.companyName,
                    jobTitle: job.jobTitle,
                    jobUrl: job.jobUrl,
                    jobDescription: job.jobDescription,
                    createdBy: job.createdBy,
                    createdByUserId: job.createdBy,
                    job_creation_type: job.job_creation_type,
                    isFromURL: false,
                    trustWeight: 0.8,
                    isActive: job.status === 'active',
                    isFlagged: job.isFlagged || false,
                    flagReason: job.flagReason || '',
                    flaggedAt: job.flaggedAt || null,
                    lastModified: job.updatedAt
                }));
                
                return transformedJobs;
            } else {
                return [];
            }
        } catch (error: any) {
            throw new Error(error.message || 'Failed to fetch jobs');
        }
    }
);

export const deleteJobCollectorJob = createAsyncThunk(
    'userInformation/deleteJobCollectorJob',
    async (jobId: string) => {
        try {
            const response = await firstStepJobService.deleteJob(jobId);
            if (response.success) {
                return jobId;
            } else {
                throw new Error('Failed to delete job');
            }
        } catch (error: any) {
            throw new Error(error.message || 'Failed to delete job');
        }
    }
);

export const flagJobCollectorJob = createAsyncThunk(
    'userInformation/flagJobCollectorJob',
    async ({ jobId, reason }: { jobId: string; reason: string }) => {
        try {
            const response = await firstStepJobService.flagJob(jobId, reason);
            if (response.success) {
                return { jobId, reason };
            } else {
                throw new Error('Failed to flag job');
            }
        } catch (error: any) {
            throw new Error(error.message || 'Failed to flag job');
        }
    }
);

export const unflagJobCollectorJob = createAsyncThunk(
    'userInformation/unflagJobCollectorJob',
    async (jobId: string) => {
        try {
            const response = await firstStepJobService.unflagJob(jobId);
            if (response.success) {
                return jobId;
            } else {
                throw new Error('Failed to unflag job');
            }
        } catch (error: any) {
            throw new Error(error.message || 'Failed to unflag job');
        }
    }
);

export const updateJobCollectorJobStatus = createAsyncThunk(
    'userInformation/updateJobCollectorJobStatus',
    async ({ jobId, status }: { jobId: string; status: string }) => {
        try {
            const response = await firstStepJobService.updateJobStatus(jobId, status);
            if (response.success) {
                return { jobId, status };
            } else {
                throw new Error('Failed to update job status');
            }
        } catch (error: any) {
            throw new Error(error.message || 'Failed to update job status');
        }
    }
);

export const createManualJob = createAsyncThunk(
    'userInformation/createManualJob',
    async (jobData: any) => {
        try {
            const response = await firstStepJobService.createManualJob(jobData);
            if (response.success) {
                // Transform the response to match frontend format
                const newJob = {
                    id: response.data.job.jobId,
                    date: response.data.job.date,
                    category: response.data.job.jobCategory,
                    companyName: response.data.job.companyName,
                    jobTitle: response.data.job.jobTitle,
                    jobUrl: response.data.job.jobUrl,
                    jobDescription: response.data.job.jobDescription,
                    createdBy: response.data.job.createdBy,
                    isActive: response.data.job.status === 'active',
                    isFlagged: response.data.job.isFlagged || false,
                    flagReason: response.data.job.flagReason || '',
                    flaggedAt: response.data.job.flaggedAt || null,
                    lastModified: response.data.job.updatedAt
                };
                return newJob;
            } else {
                throw new Error('Failed to create job');
            }
        } catch (error: any) {
            throw new Error(error.message || 'Failed to create job');
        }
    }
);

// Profile Management Async Thunks
export const fetchProfiles = createAsyncThunk(
    'userInformation/fetchProfiles',
    async (userId: string) => {
        try {
            const profiles = await profileService.getProfiles(userId);
            return profiles;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to fetch profiles');
        }
    }
);

export const createProfile = createAsyncThunk(
    'userInformation/createProfile',
    async (data: { user_id: string; profileType: string; summary: string; skills: string; experience: string; techStack?: string; certifications?: string }) => {
        try {
            const response = await profileService.createProfile(data);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to create profile');
        }
    }
);

export const updateProfile = createAsyncThunk(
    'userInformation/updateProfile',
    async (data: { user_id: string; profile_id: string; profileType?: string; summary?: string; skills?: string; experience?: string; techStack?: string; certifications?: string }) => {
        try {
            const response = await profileService.updateProfile(data);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to update profile');
        }
    }
);

export const deleteProfile = createAsyncThunk(
    'userInformation/deleteProfile',
    async (data: { user_id: string; profile_id: string }) => {
        try {
            await profileService.deleteProfile(data);
            return data.profile_id;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to delete profile');
        }
    }
);

const applicationState = createSlice({
    name: "applicationState",
    initialState: {
        "title": "FirstStep",
        // PDF data - now empty, will be populated from backend
        resumes: [],
        // Applied jobs data - now empty, will be populated from backend
        appliedJobs: []
    },
    reducers: {
        setInitialState: (_state: any, action: any) => {
            if(action.payload) {
                return action.payload
            }
        },
        setResumes: (state: any, action: any) => {
            state.resumes = action.payload;
        },
        setAppliedJobs: (state: any, action: any) => {
            state.appliedJobs = action.payload;
        },
        clearApplicationState: () => {
            return {
                "title": "FirstStep",
                resumes: [],
                appliedJobs: []
            };
        }
    }
})

const userInformation = createSlice({
    name: "userInformation",
    initialState: {
        user: {
            name: '',
            email: '',
            type: '',
            avatar: '',
            user_id: '',
            id: '', // Add id field to initial state
            given_name: '',
            family_name: '',
            nickname: '',
            locale: '',
            email_verified: false,
            last_login: null,
            created_at: null,
            updated_at: null
        },
        premiumSubscription: null, // Will be populated from backend
        isSubscriptionLoading: false, // Loading state for subscription data
        isLoggingOut: false, // Flag to prevent data repopulation during logout
        userRole: null, // User's role from metadata
        isAdmin: false, // Computed admin status
        stats: {
            jobsApplied: 0,
            timeSaved: '0 hours',
            daysLeft: 0,
            totalDays: 0,
            activeApplications: 0
        },
        recentActivity: [
            { id: 1, action: 'Applied to Software Engineer at Tech Corp', time: '2 hours ago', type: 'application' },
            { id: 2, action: 'Updated resume with new skills', time: '1 day ago', type: 'update' },
            { id: 3, action: 'Completed interview prep session', time: '2 days ago', type: 'prep' },
        ],
        actionItems: [
            { id: 1, label: 'Access Resume', icon: 'FileText', color: 'primary' },
            { id: 2, label: 'Access Applied Jobs', icon: 'Briefcase', color: 'secondary' },
            { id: 3, label: 'Schedule Mock Interviews', icon: 'Calendar', color: 'primary' },
            { id: 4, label: 'Contact Sales', icon: 'Phone', color: 'secondary' },
            { id: 5, label: 'Schedule LinkedIn Workshop', icon: 'Users', color: 'primary' },
            { id: 6, label: 'Refer a Friend', icon: 'UserPlus', color: 'secondary' },
            { id: 7, label: 'Contact Support', icon: 'MessageCircle', color: 'primary' },
            { id: 8, label: 'Upgrade Plan', icon: 'Star', color: 'secondary' }
        ],
        applicationManager: null as { name: string; email: string; avatar: string; } | null,
        jobs: [] as any[], // Will be populated from backend
        jobsLoading: false,
        jobsError: null as string | null,
        // URL Submission state
        urlSubmissions: [],
        // URL Submission Form state - to persist data across tab switches
        urlSubmissionForm: {
            urls: '',
            category: '',
            parsedUrls: [] as string[],
            validUrls: [] as string[],
            invalidUrls: [] as string[],
            uploadProgress: {
                isUploading: false,
                progress: 0,
                currentStep: '',
                totalUrls: 0,
                processedUrls: 0,
                currentUrl: '',
                status: 'idle' as 'idle' | 'uploading' | 'processing' | 'completed' | 'error'
            }
        },
        // Application Incharge specific state
        applicationIncharge: {
            users: [] as any[],
            usersLoading: false,
            usersError: null as string | null,
            selectedCandidateId: '',
            jobIdsLoading: false,
            jobIdsError: null as string | null,
            appliedJobs: [] as any[],
            jobsByIds: [] as any[],
            jobsByIdsLoading: false,
            jobsByIdsError: null as string | null,
            // Profile management state
            profiles: [] as any[],
            profilesLoading: false,
            profilesError: null as string | null,
            selectedProfileId: ''
        },
        // User Dashboard specific state
        userDashboard: {
            appliedJobs: [] as any[],
            appliedJobsLoading: false,
            appliedJobsError: null as string | null
        }
    },
    reducers: {
        setUserInformation: (_state: any, action: any) => {
            if(action.payload) {
                return action.payload
            }
        },
        setUser: (state: any, action: any) => {
            if(action.payload) {
                state.user = action.payload;
            }
        },
        updateUserProfile: (state: any, action: any) => {
            if(action.payload) {
                state.user = { ...state.user, ...action.payload };
            }
        },
        setStats: (state: any, action: any) => {
            if(action.payload) {
                state.stats = action.payload;
            }
        },
        setResumes: (state: any, action: any) => {
            if(action.payload) {
                state.resumes = action.payload;
            }
        },
        addResume: (state: any, action: any) => {
            if(action.payload) {
                state.resumes = [action.payload, ...state.resumes];
            }
        },
        setRecentActivity: (state: any, action: any) => {
            if(action.payload) {
                state.recentActivity = action.payload;
            }
        },
        addActivity: (state: any, action: any) => {
            if(action.payload) {
                state.recentActivity = [action.payload, ...state.recentActivity.slice(0, 4)];
            }
        },
        setApplicationManager: (state: any, action: any) => {
            if(action.payload) {
                state.applicationManager = action.payload;
            }
        },
        updatePremiumSubscription: (state: any, action: { payload: any }) => {
            if(action.payload) {
                state.premiumSubscription = action.payload;
            }
        },
        setSubscriptionLoading: (state: any, action: { payload: boolean }) => {
            state.isSubscriptionLoading = action.payload;
        },
        setUserFromBackend: (state: any, action: { payload: any }) => {
            if(action.payload) {
                state.user = {
                    ...state.user,
                    ...action.payload,
                    // Ensure backward compatibility
                    name: action.payload.name || action.payload.given_name || '',
                    email: action.payload.email || '',
                    avatar: action.payload.picture || action.payload.avatar || '',
                    user_id: action.payload.user_id || action.payload.id || '',
                    id: action.payload.id || action.payload.user_id || action.payload.sub || '', // Ensure id field is properly set
                    given_name: action.payload.given_name || '',
                    family_name: action.payload.family_name || '',
                    nickname: action.payload.nickname || '',
                    locale: action.payload.locale || '',
                    email_verified: action.payload.email_verified || false,
                    last_login: action.payload.last_login || null,
                    created_at: action.payload.created_at || null,
                    updated_at: action.payload.updated_at || null,
                    // Preserve application_representative_user_id from backend
                    application_representative_user_id: action.payload.application_representative_user_id || 
                                                       action.payload.db_user?.application_representative_user_id ||
                                                       state.user?.application_representative_user_id || 
                                                       undefined
                };
            }
        },
        setLoggingOut: (state: any, action: { payload: boolean }) => {
            state.isLoggingOut = action.payload;
        },
        setUserRole: (state: any, action: { payload: string }) => {
            state.userRole = action.payload;
            state.isAdmin = action.payload === 'Application_Incharge' || action.payload === 'Job_Collector' || action.payload === 'Super_Admin';
        },
        addJob: (state: any, action: { payload: any }) => {
            if(action.payload) {
                // Ensure date is stored as string, not Date object
                const jobWithStringDate = {
                    ...action.payload,
                    date: action.payload.date instanceof Date ? action.payload.date.toISOString().split('T')[0] : action.payload.date,
                    isActive: action.payload.isActive !== undefined ? action.payload.isActive : true // Default to active
                };
                state.jobs = [jobWithStringDate, ...state.jobs];
            }
        },
        deleteJob: (state: any, action: { payload: string }) => {
            if(action.payload) {
                state.jobs = state.jobs.filter((job: any) => job.id !== action.payload);
            }
        },
        flagJob: (state: any, action: { payload: { jobId: string, reason: string } }) => {
            if(action.payload) {
                const jobIndex = state.jobs.findIndex((job: any) => job.id === action.payload.jobId);
                if(jobIndex !== -1) {
                    state.jobs[jobIndex].isFlagged = true;
                    state.jobs[jobIndex].flagReason = action.payload.reason;
                    state.jobs[jobIndex].flaggedAt = new Date().toISOString();
                }
            }
        },
        unflagJob: (state: any, action: { payload: string }) => {
            if(action.payload) {
                const jobIndex = state.jobs.findIndex((job: any) => job.id === action.payload);
                if(jobIndex !== -1) {
                    state.jobs[jobIndex].isFlagged = false;
                    state.jobs[jobIndex].flagReason = '';
                    state.jobs[jobIndex].flaggedAt = null;
                }
            }
        },
        toggleJobStatus: (state: any, action: { payload: string }) => {
            if(action.payload) {
                const jobIndex = state.jobs.findIndex((job: any) => job.id === action.payload);
                if(jobIndex !== -1) {
                    // Toggle between active and inactive
                    state.jobs[jobIndex].isActive = !state.jobs[jobIndex].isActive;
                    // Update the last modified timestamp
                    state.jobs[jobIndex].lastModified = new Date().toISOString();
                }
            }
        },
        setJobs: (state: any, action: { payload: any[] }) => {
            if(action.payload) {
                // Ensure all dates are stored as strings, not Date objects
                const jobsWithStringDates = action.payload.map(job => ({
                    ...job,
                    date: job.date instanceof Date ? job.date.toISOString().split('T')[0] : job.date
                }));
                state.jobs = jobsWithStringDates;
            }
        },
        fetchJobsFromBackend: (state: any, _action: { payload: { userId?: string, category?: string, status?: string } }) => {
            // This action will be handled by a thunk or saga
            // For now, we'll just set a loading state
            state.jobsLoading = true;
        },
        setJobsLoading: (state: any, action: { payload: boolean }) => {
            state.jobsLoading = action.payload;
        },
        setJobsError: (state: any, action: { payload: string | null }) => {
            state.jobsError = action.payload;
        },
        // URL Submission actions
        submitURLs: (state: any, action: { payload: any }) => {
            if(action.payload) {
                const newSubmission = {
                    ...action.payload,
                    id: `URL-${Math.random().toString(36).substr(2, 8)}`,
                    submittedAt: new Date().toISOString(),
                    status: 'pending',
                    processedBy: null,
                    processedAt: null,
                    jobIds: []
                };
                state.urlSubmissions = [newSubmission, ...state.urlSubmissions];
            }
        },
        updateURLSubmissionStatus: (state: any, action: { payload: { id: string, status: string, processedBy?: string, jobIds?: string[] } }) => {
            if(action.payload) {
                const submissionIndex = state.urlSubmissions.findIndex((submission: any) => submission.id === action.payload.id);
                if(submissionIndex !== -1) {
                    state.urlSubmissions[submissionIndex].status = action.payload.status;
                    if(action.payload.processedBy) {
                        state.urlSubmissions[submissionIndex].processedBy = action.payload.processedBy;
                        state.urlSubmissions[submissionIndex].processedAt = new Date().toISOString();
                    }
                    if(action.payload.jobIds) {
                        state.urlSubmissions[submissionIndex].jobIds = action.payload.jobIds;
                    }
                }
            }
        },
        setURLSubmissions: (state: any, action: { payload: any[] }) => {
            if(action.payload) {
                state.urlSubmissions = action.payload;
            }
        },
        // URL Submission Form actions
        setURLSubmissionFormUrls: (state: any, action: { payload: string }) => {
            state.urlSubmissionForm.urls = action.payload;
        },
        setURLSubmissionFormCategory: (state: any, action: { payload: string }) => {
            state.urlSubmissionForm.category = action.payload;
        },
        setURLSubmissionFormParsedUrls: (state: any, action: { payload: string[] }) => {
            state.urlSubmissionForm.parsedUrls = action.payload;
        },
        setURLSubmissionFormValidUrls: (state: any, action: { payload: string[] }) => {
            state.urlSubmissionForm.validUrls = action.payload;
        },
        setURLSubmissionFormInvalidUrls: (state: any, action: { payload: string[] }) => {
            state.urlSubmissionForm.invalidUrls = action.payload;
        },
        setURLSubmissionFormUploadProgress: (state: any, action: { payload: any }) => {
            state.urlSubmissionForm.uploadProgress = { ...state.urlSubmissionForm.uploadProgress, ...action.payload };
        },
        resetURLSubmissionForm: (state: any) => {
            state.urlSubmissionForm = {
                urls: '',
                category: '',
                parsedUrls: [],
                validUrls: [],
                invalidUrls: [],
                uploadProgress: {
                    isUploading: false,
                    progress: 0,
                    currentStep: '',
                    totalUrls: 0,
                    processedUrls: 0,
                    currentUrl: '',
                    status: 'idle'
                }
            };
        },
        // Application Incharge actions
        setApplicationInchargeUsers: (state: any, action: { payload: any[] }) => {
            if(action.payload) {
                state.applicationIncharge.users = action.payload;
            }
        },
        setApplicationInchargeUsersLoading: (state: any, action: { payload: boolean }) => {
            state.applicationIncharge.usersLoading = action.payload;
        },
        setApplicationInchargeUsersError: (state: any, action: { payload: string | null }) => {
            state.applicationIncharge.usersError = action.payload;
        },
        setSelectedCandidateId: (state: any, action: { payload: string }) => {
            state.applicationIncharge.selectedCandidateId = action.payload;
        },
        setJobIdsLoading: (state: any, action: { payload: boolean }) => {
            state.applicationIncharge.jobIdsLoading = action.payload;
        },
        setJobIdsError: (state: any, action: { payload: string | null }) => {
            state.applicationIncharge.jobIdsError = action.payload;
        },
        setAppliedJobsForUser: (state: any, action: { payload: any[] }) => {
            if(action.payload) {
                state.applicationIncharge.appliedJobs = action.payload;
            }
        },
        setJobsByIds: (state: any, action: { payload: any[] }) => {
            if(action.payload) {
                state.applicationIncharge.jobsByIds = action.payload;
            }
        },
        setJobsByIdsLoading: (state: any, action: { payload: boolean }) => {
            state.applicationIncharge.jobsByIdsLoading = action.payload;
        },
        setJobsByIdsError: (state: any, action: { payload: string | null }) => {
            state.applicationIncharge.jobsByIdsError = action.payload;
        },
        setUserDashboardAppliedJobs: (state: any, action: { payload: any[] }) => {
            if(action.payload) {
                state.userDashboard.appliedJobs = action.payload;
            }
        },
        setUserDashboardAppliedJobsLoading: (state: any, action: { payload: boolean }) => {
            state.userDashboard.appliedJobsLoading = action.payload;
        },
        setUserDashboardAppliedJobsError: (state: any, action: { payload: string | null }) => {
            state.userDashboard.appliedJobsError = action.payload;
        },
        clearUserInformation: () => {
            return {
                user: {
                    name: '',
                    email: '',
                    type: '',
                    avatar: '',
                    user_id: '',
                    id: '', // Add missing id field
                    given_name: '',
                    family_name: '',
                    nickname: '',
                    locale: '',
                    email_verified: false,
                    last_login: null,
                    created_at: null,
                    updated_at: null
                },
                premiumSubscription: null,
                isSubscriptionLoading: false,
                isLoggingOut: false,
                userRole: null,
                isAdmin: false,
                stats: {
                    jobsApplied: 0,
                    timeSaved: '0 hours',
                    daysLeft: 0,
                    totalDays: 0,
                    activeApplications: 0
                },
                recentActivity: [],
                actionItems: [],
                applicationManager: {
                    name: '',
                    email: '',
                    avatar: ''
                },
                jobs: [],
                jobsLoading: false,
                jobsError: null,
                urlSubmissions: [],
                urlSubmissionForm: {
                    urls: '',
                    category: '',
                    parsedUrls: [],
                    validUrls: [],
                    invalidUrls: [],
                    uploadProgress: {
                        isUploading: false,
                        progress: 0,
                        currentStep: '',
                        totalUrls: 0,
                        processedUrls: 0,
                        currentUrl: '',
                        status: 'idle' as 'idle' | 'uploading' | 'processing' | 'completed' | 'error'
                    }
                },
                applicationIncharge: {
                    users: [] as any[],
                    usersLoading: false,
                    usersError: null as string | null,
                    selectedCandidateId: '',
                    jobIdsLoading: false,
                    jobIdsError: null as string | null,
                    appliedJobs: [] as any[],
                    jobsByIds: [] as any[],
                    jobsByIdsLoading: false,
                    jobsByIdsError: null as string | null,
                    profiles: [] as any[],
                    profilesLoading: false,
                    profilesError: null as string | null,
                    selectedProfileId: ''
                },
                userDashboard: {
                    appliedJobs: [] as any[],
                    appliedJobsLoading: false,
                    appliedJobsError: null as string | null
                }
            };
        }
    },
    extraReducers: (builder) => {
        // Handle fetchSubscriptionDataAsync
        builder
            .addCase(fetchSubscriptionDataAsync.pending, (state) => {
                state.isSubscriptionLoading = true;
            })
            .addCase(fetchSubscriptionDataAsync.fulfilled, (state, action) => {
                state.isSubscriptionLoading = false;
                if (action.payload) {
                    (state as any).premiumSubscription = action.payload;
                }
            })
            .addCase(fetchSubscriptionDataAsync.rejected, (state) => {
                state.isSubscriptionLoading = false;
                state.premiumSubscription = null;
            })
            // Handle fetchApplicationInchargeUsers
            .addCase(fetchApplicationInchargeUsers.pending, (state) => {
                state.applicationIncharge.usersLoading = true;
                state.applicationIncharge.usersError = null;
            })
            .addCase(fetchApplicationInchargeUsers.fulfilled, (state, action) => {
                state.applicationIncharge.usersLoading = false;
                state.applicationIncharge.users = action.payload;
                state.applicationIncharge.usersError = null;
            })
            .addCase(fetchApplicationInchargeUsers.rejected, (state, action) => {
                state.applicationIncharge.usersLoading = false;
                state.applicationIncharge.usersError = action.error.message || 'Failed to fetch users';
            })
            // Handle addJobIdsForUser
            .addCase(addJobIdsForUser.pending, (state) => {
                state.applicationIncharge.jobIdsLoading = true;
                state.applicationIncharge.jobIdsError = null;
            })
            .addCase(addJobIdsForUser.fulfilled, (state) => {
                state.applicationIncharge.jobIdsLoading = false;
                state.applicationIncharge.jobIdsError = null;
            })
            .addCase(addJobIdsForUser.rejected, (state, action) => {
                state.applicationIncharge.jobIdsLoading = false;
                state.applicationIncharge.jobIdsError = action.error.message || 'Failed to add job IDs';
            })
            // Handle fetchJobCollectorJobs
            .addCase(fetchJobCollectorJobs.pending, (state) => {
                state.jobsLoading = true;
                state.jobsError = null;
            })
            .addCase(fetchJobCollectorJobs.fulfilled, (state, action) => {
                state.jobsLoading = false;
                state.jobs = action.payload;
                state.jobsError = null;
            })
            .addCase(fetchJobCollectorJobs.rejected, (state, action) => {
                state.jobsLoading = false;
                state.jobsError = action.error.message || 'Failed to fetch jobs';
            })
            // Handle deleteJobCollectorJob
            .addCase(deleteJobCollectorJob.fulfilled, (state, action) => {
                state.jobs = state.jobs.filter((job: any) => job.id !== action.payload);
            })
            // Handle flagJobCollectorJob
            .addCase(flagJobCollectorJob.fulfilled, (state, action) => {
                const { jobId, reason } = action.payload;
                const jobIndex = state.jobs.findIndex((job: any) => job.id === jobId);
                if (jobIndex !== -1) {
                    state.jobs[jobIndex].isFlagged = true;
                    state.jobs[jobIndex].flagReason = reason;
                    state.jobs[jobIndex].flaggedAt = new Date().toISOString();
                }
            })
            // Handle unflagJobCollectorJob
            .addCase(unflagJobCollectorJob.fulfilled, (state, action) => {
                const jobIndex = state.jobs.findIndex((job: any) => job.id === action.payload);
                if (jobIndex !== -1) {
                    state.jobs[jobIndex].isFlagged = false;
                    state.jobs[jobIndex].flagReason = '';
                    state.jobs[jobIndex].flaggedAt = null;
                }
            })
            // Handle updateJobCollectorJobStatus
            .addCase(updateJobCollectorJobStatus.fulfilled, (state, action) => {
                const { jobId, status } = action.payload;
                const jobIndex = state.jobs.findIndex((job: any) => job.id === jobId);
                if (jobIndex !== -1) {
                    state.jobs[jobIndex].isActive = status === 'active';
                    state.jobs[jobIndex].lastModified = new Date().toISOString();
                }
            })
            // Handle createManualJob
            .addCase(createManualJob.fulfilled, (state, action) => {
                state.jobs = [action.payload, ...state.jobs];
            })
            // Handle fetchJobIdsForUser
            .addCase(fetchJobIdsForUser.pending, (state) => {
                state.applicationIncharge.jobIdsLoading = true;
                state.applicationIncharge.jobIdsError = null;
            })
            .addCase(fetchJobIdsForUser.fulfilled, (state, action) => {
                state.applicationIncharge.jobIdsLoading = false;
                state.applicationIncharge.appliedJobs = action.payload.appliedJobs || [];
                state.applicationIncharge.jobIdsError = null;
            })
            .addCase(fetchJobIdsForUser.rejected, (state, action) => {
                state.applicationIncharge.jobIdsLoading = false;
                state.applicationIncharge.jobIdsError = action.error.message || 'Failed to fetch job IDs';
            })
            // Handle fetchJobsByIds
            .addCase(fetchJobsByIds.pending, (state) => {
                state.applicationIncharge.jobsByIdsLoading = true;
                state.applicationIncharge.jobsByIdsError = null;
            })
            .addCase(fetchJobsByIds.fulfilled, (state, action) => {
                state.applicationIncharge.jobsByIdsLoading = false;
                state.applicationIncharge.jobsByIds = action.payload;
                state.applicationIncharge.jobsByIdsError = null;
            })
            .addCase(fetchJobsByIds.rejected, (state, action) => {
                state.applicationIncharge.jobsByIdsLoading = false;
                state.applicationIncharge.jobsByIdsError = action.error.message || 'Failed to fetch jobs';
            })
            // Handle flagJobForUser
            .addCase(flagJobForUser.fulfilled, () => {
                // Success - component will refetch data
                console.log('✅ Job flagged successfully');
            })
            // Handle unflagJobForUser
            .addCase(unflagJobForUser.fulfilled, () => {
                // Success - component will refetch data
                console.log('✅ Job unflagged successfully');
            })
            // Handle saveJobForUser
            .addCase(saveJobForUser.fulfilled, () => {
                // Success - component will refetch data
                console.log('✅ Job saved successfully');
            })
            // Handle unsaveJobForUser
            .addCase(unsaveJobForUser.fulfilled, () => {
                // Success - component will refetch data
                console.log('✅ Job unsaved successfully');
            })
            // Handle addToDashboardForUser
            .addCase(addToDashboardForUser.fulfilled, () => {
                // Success - component will refetch data
                console.log('✅ Job added to dashboard successfully');
            })
            // Handle removeFromDashboardForUser
            .addCase(removeFromDashboardForUser.fulfilled, () => {
                // Success - component will refetch data
                console.log('✅ Job removed from dashboard successfully');
            })
            // Handle fetchAppliedJobsWithDetails
            .addCase(fetchAppliedJobsWithDetails.pending, (state) => {
                state.userDashboard.appliedJobsLoading = true;
                state.userDashboard.appliedJobsError = null;
            })
            .addCase(fetchAppliedJobsWithDetails.fulfilled, (state, action) => {
                state.userDashboard.appliedJobsLoading = false;
                state.userDashboard.appliedJobs = action.payload;
                state.userDashboard.appliedJobsError = null;
            })
            .addCase(fetchAppliedJobsWithDetails.rejected, (state, action) => {
                state.userDashboard.appliedJobsLoading = false;
                state.userDashboard.appliedJobsError = action.error.message || 'Failed to fetch applied jobs';
            })
            // Handle fetchProfiles
            .addCase(fetchProfiles.pending, (state) => {
                state.applicationIncharge.profilesLoading = true;
                state.applicationIncharge.profilesError = null;
            })
            .addCase(fetchProfiles.fulfilled, (state, action) => {
                state.applicationIncharge.profilesLoading = false;
                state.applicationIncharge.profiles = action.payload;
                state.applicationIncharge.profilesError = null;
            })
            .addCase(fetchProfiles.rejected, (state, action) => {
                state.applicationIncharge.profilesLoading = false;
                state.applicationIncharge.profilesError = action.error.message || 'Failed to fetch profiles';
            })
            // Handle createProfile
            .addCase(createProfile.pending, (state) => {
                state.applicationIncharge.profilesLoading = true;
                state.applicationIncharge.profilesError = null;
            })
            .addCase(createProfile.fulfilled, (state) => {
                state.applicationIncharge.profilesLoading = false;
                state.applicationIncharge.profilesError = null;
                // Will refetch profiles after create
            })
            .addCase(createProfile.rejected, (state, action) => {
                state.applicationIncharge.profilesLoading = false;
                state.applicationIncharge.profilesError = action.error.message || 'Failed to create profile';
            })
            // Handle updateProfile
            .addCase(updateProfile.pending, (state) => {
                state.applicationIncharge.profilesLoading = true;
                state.applicationIncharge.profilesError = null;
            })
            .addCase(updateProfile.fulfilled, (state) => {
                state.applicationIncharge.profilesLoading = false;
                state.applicationIncharge.profilesError = null;
                // Will refetch profiles after update
            })
            .addCase(updateProfile.rejected, (state, action) => {
                state.applicationIncharge.profilesLoading = false;
                state.applicationIncharge.profilesError = action.error.message || 'Failed to update profile';
            })
            // Handle deleteProfile
            .addCase(deleteProfile.pending, (state) => {
                state.applicationIncharge.profilesLoading = true;
                state.applicationIncharge.profilesError = null;
            })
            .addCase(deleteProfile.fulfilled, (state, action) => {
                state.applicationIncharge.profilesLoading = false;
                state.applicationIncharge.profiles = state.applicationIncharge.profiles.filter(
                    (profile: any) => profile._id !== action.payload
                );
                state.applicationIncharge.profilesError = null;
            })
            .addCase(deleteProfile.rejected, (state, action) => {
                state.applicationIncharge.profilesLoading = false;
                state.applicationIncharge.profilesError = action.error.message || 'Failed to delete profile';
            });
    }
})

export const {
    setInitialState,
    clearApplicationState
} = applicationState.actions

export const {
    setUserInformation,
    setUser,
    updateUserProfile,
    setStats,
    setResumes,
    addResume,
    setRecentActivity,
    addActivity,
    setApplicationManager,
    updatePremiumSubscription,
    setUserFromBackend,
    setLoggingOut,
    setUserRole,
    addJob,
    deleteJob,
    flagJob,
    unflagJob,
    toggleJobStatus,
    setJobs,
    fetchJobsFromBackend,
    setJobsLoading,
    setJobsError,
    submitURLs,
    updateURLSubmissionStatus,
    setURLSubmissions,
    setURLSubmissionFormUrls,
    setURLSubmissionFormCategory,
    setURLSubmissionFormParsedUrls,
    setURLSubmissionFormValidUrls,
    setURLSubmissionFormInvalidUrls,
    setURLSubmissionFormUploadProgress,
    resetURLSubmissionForm,
    setApplicationInchargeUsers,
    setApplicationInchargeUsersLoading,
    setApplicationInchargeUsersError,
    setSelectedCandidateId,
    setJobIdsLoading,
    setJobIdsError,
    setAppliedJobsForUser,
    setJobsByIds,
    setJobsByIdsLoading,
    setJobsByIdsError,
    setUserDashboardAppliedJobs,
    setUserDashboardAppliedJobsLoading,
    setUserDashboardAppliedJobsError,
    clearUserInformation,
} = userInformation.actions

// Enhanced mock user data for user management
// eslint-disable-next-line @typescript-eslint/no-unused-vars
/* const generateMockUsers = () => [
  {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@example.com',
    role: 'User',
    subscription: 'Essentials',
    status: 'active',
    joinDate: '2024-01-15',
    lastLogin: '2024-01-20',
    avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=400',
    applicationRep: 'Sarah Johnson',
    domain: 'Technology, Software Development',
    paymentStatus: 'paid',
    subscriptionEndDate: null,
    amountPaid: 0,
    requiredAmount: 0,
    payments: [
      { id: 1, date: '2024-01-15', type: 'UPI', amount: 99, attachment: 'receipt1.pdf' }
    ],
    taskAssignment: {
      intakeFormEnabled: true,
      startDate: '2024-01-15',
      endDate: '2024-04-24',
      addDays: 0,
      isPaused: false,
      pausedDays: 0,
      pauseReason: ''
    },
    attachments: {
      defaultAttachments: [
        { id: 1, title: 'Initial Resume', fileName: 'john_doe_resume.pdf', uploadDate: '2024-01-15', isRequired: true, isUploaded: true },
        { id: 2, title: 'Welcome Letter', fileName: 'welcome_letter_john.pdf', uploadDate: '2024-01-15', isRequired: true, isUploaded: true },
        { id: 3, title: 'Terms & Conditions', fileName: 'terms_conditions.pdf', uploadDate: '2024-01-15', isRequired: true, isUploaded: true },
        { id: 4, title: 'Invoice', fileName: 'invoice_001.pdf', uploadDate: '2024-01-15', isRequired: true, isUploaded: true },
        { id: 5, title: 'Client Submitted Intake Form', fileName: 'intake_form_john.pdf', uploadDate: '2024-01-16', isRequired: true, isUploaded: true }
      ],
      additionalDocuments: [
        { id: 6, title: 'Tax Form', fileName: 'tax_form_2024.pdf', uploadDate: '2024-01-18', isRequired: false, isUploaded: true }
      ]
    }
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    role: 'Job Collector',
    status: 'active',
    joinDate: '2024-01-10',
    lastLogin: '2024-01-19',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400',
    applicationRep: 'Mike Chen',
    domain: 'Healthcare, Finance',
    paymentStatus: 'paid',
    subscriptionEndDate: '2024-04-10',
    amountPaid: 299,
    requiredAmount: 299,
    payments: [
      { id: 1, date: '2024-01-10', type: 'Credit Card', amount: 299, attachment: 'receipt2.pdf' }
    ],
    taskAssignment: {
      intakeFormEnabled: true,
      startDate: '2024-01-10',
      endDate: '2024-04-19',
      addDays: 0,
      isPaused: false,
      pausedDays: 0,
      pauseReason: ''
    },
    attachments: {
      defaultAttachments: [
        { id: 1, title: 'Initial Resume', fileName: 'jane_smith_resume.pdf', uploadDate: '2024-01-10', isRequired: true, isUploaded: true },
        { id: 2, title: 'Welcome Letter', fileName: 'welcome_letter_jane.pdf', uploadDate: '2024-01-10', isRequired: true, isUploaded: true },
        { id: 3, title: 'Terms & Conditions', fileName: 'terms_conditions.pdf', uploadDate: '2024-01-10', isRequired: true, isUploaded: true },
        { id: 4, title: 'Invoice', fileName: 'invoice_002.pdf', uploadDate: '2024-01-10', isRequired: true, isUploaded: true },
        { id: 5, title: 'Client Submitted Intake Form', fileName: 'intake_form_jane.pdf', uploadDate: '2024-01-11', isRequired: true, isUploaded: true }
      ],
      additionalDocuments: [
        { id: 6, title: 'Background Check', fileName: 'background_check_jane.pdf', uploadDate: '2024-01-12', isRequired: false, isUploaded: true },
        { id: 7, title: 'Reference Letter', fileName: 'reference_letter.pdf', uploadDate: '2024-01-14', isRequired: false, isUploaded: true }
      ]
    }
  },
  {
    id: 3,
    name: 'Mike Johnson',
    email: 'mike.johnson@example.com',
    role: 'Application Incharge',
    status: 'active',
    joinDate: '2024-01-05',
    lastLogin: '2024-01-18',
    avatar: 'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=400',
    applicationRep: 'Lisa Wang',
    domain: 'Marketing, Sales',
    paymentStatus: 'paid',
    subscriptionEndDate: '2024-04-05',
    amountPaid: 199,
    requiredAmount: 199,
    payments: [
      { id: 1, date: '2024-01-05', type: 'Net Banking', amount: 199, attachment: 'receipt3.pdf' }
    ],
    taskAssignment: {
      intakeFormEnabled: false,
      startDate: '2024-01-05',
      endDate: '2024-04-14',
      addDays: 0,
      isPaused: false,
      pausedDays: 0,
      pauseReason: ''
    },
    attachments: {
      defaultAttachments: [
        { id: 1, title: 'Initial Resume', fileName: 'mike_johnson_resume.pdf', uploadDate: '2024-01-05', isRequired: true, isUploaded: true },
        { id: 2, title: 'Welcome Letter', fileName: 'welcome_letter_mike.pdf', uploadDate: '2024-01-05', isRequired: true, isUploaded: true },
        { id: 3, title: 'Terms & Conditions', fileName: 'terms_conditions.pdf', uploadDate: '2024-01-05', isRequired: true, isUploaded: true },
        { id: 4, title: 'Invoice', fileName: 'invoice_003.pdf', uploadDate: '2024-01-05', isRequired: true, isUploaded: true },
        { id: 5, title: 'Client Submitted Intake Form', fileName: 'intake_form_mike.pdf', uploadDate: '2024-01-06', isRequired: true, isUploaded: true }
      ],
      additionalDocuments: []
    }
  },
  {
    id: 4,
    name: 'Sarah Wilson',
    email: 'sarah.wilson@example.com',
    role: 'Super Admin',
    status: 'active',
    joinDate: '2024-01-12',
    lastLogin: '2024-01-17',
    avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=400',
    applicationRep: 'David Kim',
    domain: 'Operations, Management',
    paymentStatus: 'paid',
    subscriptionEndDate: '2024-04-12',
    amountPaid: 299,
    requiredAmount: 299,
    payments: [
      { id: 1, date: '2024-01-12', type: 'UPI', amount: 299, attachment: 'receipt4.pdf' }
    ],
    taskAssignment: {
      intakeFormEnabled: true,
      startDate: '2024-01-12',
      endDate: '2024-04-21',
      addDays: 0,
      isPaused: false,
      pausedDays: 0,
      pauseReason: ''
    },
    attachments: {
      defaultAttachments: [
        { id: 1, title: 'Initial Resume', fileName: 'sarah_wilson_resume.pdf', uploadDate: '2024-01-12', isRequired: true, isUploaded: true },
        { id: 2, title: 'Welcome Letter', fileName: 'welcome_letter_sarah.pdf', uploadDate: '2024-01-12', isRequired: true, isUploaded: true },
        { id: 3, title: 'Terms & Conditions', fileName: 'terms_conditions.pdf', uploadDate: '2024-01-12', isRequired: true, isUploaded: true },
        { id: 4, title: 'Invoice', fileName: 'invoice_004.pdf', uploadDate: '2024-01-12', isRequired: true, isUploaded: true },
        { id: 5, title: 'Client Submitted Intake Form', fileName: 'intake_form_sarah.pdf', uploadDate: '2024-01-13', isRequired: true, isUploaded: true }
      ],
      additionalDocuments: [
        { id: 6, title: 'Certification', fileName: 'certification_sarah.pdf', uploadDate: '2024-01-15', isRequired: false, isUploaded: true }
      ]
    }
  },
  {
    id: 5,
    name: 'David Brown',
    email: 'david.brown@example.com',
    role: 'User',
    subscription: 'Essentials',
    status: 'inactive',
    joinDate: '2024-01-08',
    lastLogin: '2024-01-15',
    avatar: 'https://images.pexels.com/photos/1040881/pexels-photo-1040881.jpeg?auto=compress&cs=tinysrgb&w=400',
    applicationRep: 'Emma Davis',
    domain: 'Education, Training',
    paymentStatus: 'overdue',
    subscriptionEndDate: null,
    amountPaid: 0,
    requiredAmount: 99,
    payments: [],
    taskAssignment: {
      intakeFormEnabled: false,
      startDate: '2024-01-08',
      endDate: '2024-04-17',
      addDays: 0,
      isPaused: true,
      pausedDays: 5,
      pauseReason: 'Payment issue - awaiting resolution'
    },
    attachments: {
      defaultAttachments: [
        { id: 1, title: 'Initial Resume', fileName: 'david_brown_resume.pdf', uploadDate: '2024-01-08', isRequired: true, isUploaded: true },
        { id: 2, title: 'Welcome Letter', fileName: 'welcome_letter_david.pdf', uploadDate: '2024-01-08', isRequired: true, isUploaded: true },
        { id: 3, title: 'Terms & Conditions', fileName: 'terms_conditions.pdf', uploadDate: '2024-01-08', isRequired: true, isUploaded: true },
        { id: 4, title: 'Invoice', fileName: 'invoice_005.pdf', uploadDate: '2024-01-08', isRequired: true, isUploaded: false },
        { id: 5, title: 'Client Submitted Intake Form', fileName: 'intake_form_david.pdf', uploadDate: '2024-01-09', isRequired: true, isUploaded: true }
      ],
      additionalDocuments: []
    }
  }
]; */

const userManagement = createSlice({
    name: "userManagement",
    initialState: {
        users: [],
        searchTerm: '',
        filters: {
            role: '',
            subscription: '',
            status: ''
        },
        sortConfig: null,
        selectedUser: null,
        isEditModalOpen: false
    },
    reducers: {
        setUsers: (state: any, action: { payload: any[] }) => {
            if(action.payload && Array.isArray(action.payload)) {
                state.users = action.payload;
            }
        },
        updateUser: (state: any, action: { payload: any }) => {
            if(action.payload) {
                const userIndex = state.users.findIndex((user: any) => user.id === action.payload.id);
                if(userIndex !== -1) {
                    state.users[userIndex] = { ...state.users[userIndex], ...action.payload };
                }
            }
        },
        addUser: (state: any, action: { payload: any }) => {
            if(action.payload) {
                const newUser = {
                    ...action.payload,
                    id: Math.max(...state.users.map((u: any) => u.id)) + 1
                };
                state.users.push(newUser);
            }
        },
        deleteUser: (state: any, action: { payload: any }) => {
            if(action.payload) {
                state.users = state.users.filter((user: any) => user.id !== action.payload);
            }
        },
        setSearchTerm: (state: any, action: { payload: string }) => {
            state.searchTerm = action.payload;
        },
        clearSearch: (state: any) => {
            state.searchTerm = '';
        },
        setFilters: (state: any, action: { payload: any }) => {
            if(action.payload) {
                state.filters = { ...state.filters, ...action.payload };
            }
        },
        clearFilters: (state: any) => {
            state.filters = {
                role: '',
                subscription: '',
                status: ''
            };
        },
        setSortConfig: (state: any, action: { payload: any }) => {
            state.sortConfig = action.payload;
        },
        setSelectedUser: (state: any, action: { payload: any }) => {
            state.selectedUser = action.payload;
        },
        setIsEditModalOpen: (state: any, action: { payload: boolean }) => {
            state.isEditModalOpen = action.payload;
        },
        addPaymentToUser: (state: any, action: { payload: any }) => {
            const { userId, payment } = action.payload;
            const userIndex = state.users.findIndex((user: any) => user.id === userId);
            if(userIndex !== -1) {
                if(!state.users[userIndex].payments) {
                    state.users[userIndex].payments = [];
                }
                state.users[userIndex].payments.push(payment);
            }
        },
        removePaymentFromUser: (state: any, action: { payload: any }) => {
            const { userId, paymentId } = action.payload;
            const userIndex = state.users.findIndex((user: any) => user.id === userId);
            if(userIndex !== -1 && state.users[userIndex].payments) {
                state.users[userIndex].payments = state.users[userIndex].payments.filter((p: any) => p.id !== paymentId);
            }
        },
        updateTaskAssignment: (state: any, action: { payload: any }) => {
            const { userId, taskAssignment } = action.payload;
            const userIndex = state.users.findIndex((user: any) => user.id === userId);
            if(userIndex !== -1) {
                state.users[userIndex].taskAssignment = { ...state.users[userIndex].taskAssignment, ...taskAssignment };
            }
        },
        addAttachmentToUser: (state: any, action: { payload: any }) => {
            const { userId, attachment } = action.payload;
            const userIndex = state.users.findIndex((user: any) => user.id === userId);
            if(userIndex !== -1) {
                if(!state.users[userIndex].attachments) {
                    state.users[userIndex].attachments = {
                        defaultAttachments: [],
                        additionalDocuments: []
                    };
                }
                if(attachment.isRequired) {
                    state.users[userIndex].attachments.defaultAttachments.push(attachment);
                } else {
                    state.users[userIndex].attachments.additionalDocuments.push(attachment);
                }
            }
        },
        removeAttachmentFromUser: (state: any, action: { payload: any }) => {
            const { userId, attachmentId, isRequired } = action.payload;
            const userIndex = state.users.findIndex((user: any) => user.id === userId);
            if(userIndex !== -1 && state.users[userIndex].attachments) {
                if(isRequired) {
                    state.users[userIndex].attachments.defaultAttachments = 
                        state.users[userIndex].attachments.defaultAttachments.filter((a: any) => a.id !== attachmentId);
                } else {
                    state.users[userIndex].attachments.additionalDocuments = 
                        state.users[userIndex].attachments.additionalDocuments.filter((a: any) => a.id !== attachmentId);
                }
            }
        },
        updateAttachmentStatus: (state: any, action: { payload: any }) => {
            const { userId, attachmentId, isRequired, isUploaded } = action.payload;
            const userIndex = state.users.findIndex((user: any) => user.id === userId);
            if(userIndex !== -1 && state.users[userIndex].attachments) {
                const attachments = isRequired ? 
                    state.users[userIndex].attachments.defaultAttachments : 
                    state.users[userIndex].attachments.additionalDocuments;
                const attachmentIndex = attachments.findIndex((a: any) => a.id === attachmentId);
                if(attachmentIndex !== -1) {
                    attachments[attachmentIndex].isUploaded = isUploaded;
                }
            }
        }
    }
});

export const {
    setUsers,
    updateUser,
    addUser,
    deleteUser,
    setSearchTerm,
    clearSearch,
    setFilters,
    clearFilters,
    setSortConfig,
    setSelectedUser,
    setIsEditModalOpen,
    addPaymentToUser,
    removePaymentFromUser,
    updateTaskAssignment,
    addAttachmentToUser,
    removeAttachmentFromUser,
    updateAttachmentStatus,
} = userManagement.actions

const combineReducers = {
    applicationState: applicationState.reducer,
    userInformation: userInformation.reducer,
    userManagement: userManagement.reducer
}

// Export the fetch function for use in components
export { fetchSubscriptionData };

export default combineReducers
