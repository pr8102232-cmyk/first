/**
 * FirstStep User Dashboard Service
 * Service for user dashboard operations - specifically for premium users accessing their applied jobs
 */

export class FirstStepUserDashboardService {
  private static API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  /**
   * Get applied jobs for user dashboard (filtered by date and isDashboard=true)
   * This is the first API call - returns job_ids where isDashboard is active
   * 
   * @param user_Id - The user ID
   * @param appliedAt - The date to filter by (YYYY-MM-DD format)
   * @returns Applied jobs data with job_ids
   */
  static async getAppliedJobsForUserDashboard(user_Id: string, appliedAt: string) {
    try {
      console.log('🔄 FirstStepUserDashboardService: Fetching applied jobs for user dashboard:', { user_Id, appliedAt });
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/dashboard/appliedJobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_Id,
          appliedAt
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.error || 'Failed to fetch applied jobs for dashboard');
      }

      const data = await response.json();
      console.log('✅ FirstStepUserDashboardService: Applied jobs retrieved successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepUserDashboardService: Error fetching applied jobs:', error);
      throw error;
    }
  }

  /**
   * Get job details by job IDs
   * This is the second API call - fetches full job details for the given job IDs
   * 
   * @param job_ids - Array of job IDs to fetch details for
   * @returns Full job details for the given job IDs
   */
  static async getJobDetailsByIds(job_ids: string[]) {
    try {
      console.log('🔄 FirstStepUserDashboardService: Fetching job details for IDs:', job_ids);
      
      if (!job_ids || job_ids.length === 0) {
        console.log('ℹ️ No job IDs provided, returning empty result');
        return {
          success: true,
          jobs: [],
          count: 0
        };
      }

      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/dashboard/jobDetails`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          job_ids
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.error || 'Failed to fetch job details');
      }

      const data = await response.json();
      console.log('✅ FirstStepUserDashboardService: Job details retrieved successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepUserDashboardService: Error fetching job details:', error);
      throw error;
    }
  }

  /**
   * Get applied jobs with full details for user dashboard (combined API calls)
   * This is a convenience method that combines both API calls
   * 
   * @param user_Id - The user ID
   * @param appliedAt - The date to filter by (YYYY-MM-DD format)
   * @returns Applied jobs with full job details
   */
  static async getAppliedJobsWithDetails(user_Id: string, appliedAt: string) {
    try {
      console.log('🔄 FirstStepUserDashboardService: Fetching applied jobs with details:', { user_Id, appliedAt });
      
      // Step 1: Get applied jobs (job_ids where isDashboard=true)
      const appliedJobsResponse = await this.getAppliedJobsForUserDashboard(user_Id, appliedAt);
      
      const appliedJobs = appliedJobsResponse.appliedJobs || [];
      const jobIds = appliedJobsResponse.jobIds || [];
      
      if (jobIds.length === 0) {
        console.log('ℹ️ No job IDs found for user dashboard');
        return {
          success: true,
          appliedJobs: [],
          jobs: [],
          count: 0
        };
      }
      
      // Step 2: Get full job details for those job IDs
      const jobDetailsResponse = await this.getJobDetailsByIds(jobIds);
      
      const jobs = jobDetailsResponse.jobs || [];
      
      // Combine applied jobs data with full job details
      const jobsWithApplicationData = appliedJobs.map((appliedJob: any) => {
        const jobDetail = jobs.find((job: any) => job.jobId === appliedJob.job_id);
        
        if (!jobDetail) {
          console.warn(`⚠️ Job details not found for job ID: ${appliedJob.job_id}`);
          return null;
        }
        
        return {
          ...jobDetail,
          appliedAt: appliedJob.appliedAt,
          // Transform backend fields to frontend format
          id: jobDetail.jobId,
          title: jobDetail.jobTitle,
          company: jobDetail.companyName,
          url: jobDetail.jobUrl,
          description: jobDetail.jobDescription,
          category: jobDetail.jobCategory
        };
      }).filter((job: any) => job !== null);
      
      console.log('✅ FirstStepUserDashboardService: Applied jobs with details retrieved successfully:', jobsWithApplicationData);
      
      return {
        success: true,
        appliedJobs: appliedJobs,
        jobs: jobsWithApplicationData,
        count: jobsWithApplicationData.length
      };
    } catch (error) {
      console.error('❌ FirstStepUserDashboardService: Error fetching applied jobs with details:', error);
      throw error;
    }
  }

  /**
   * Transform backend job data to frontend format
   */
  static transformJobData(backendJob: any) {
    return {
      id: backendJob.jobId,
      title: backendJob.jobTitle,
      company: backendJob.companyName,
      url: backendJob.jobUrl,
      description: backendJob.jobDescription,
      category: backendJob.jobCategory,
      date: backendJob.date,
      createdBy: backendJob.createdBy,
      status: backendJob.status,
      createdAt: backendJob.createdAt,
      updatedAt: backendJob.updatedAt,
      // Keep original backend data for reference
      _backendData: backendJob
    };
  }

  /**
   * Transform multiple jobs data
   */
  static transformJobsData(backendJobs: any[]) {
    return backendJobs.map(job => this.transformJobData(job));
  }

  /**
   * Get dashboard statistics for a user
   * Returns: jobsApplied (total all time), responsesCount (number of responses received)
   * 
   * @param userId - The user ID
   * @returns Dashboard statistics
   */
  static async getDashboardStats(userId: string) {
    try {
      console.log('🔄 FirstStepUserDashboardService: Fetching dashboard stats for user:', userId);
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/dashboard/stats?userId=${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.error || 'Failed to fetch dashboard stats');
      }

      const data = await response.json();
      console.log('✅ FirstStepUserDashboardService: Dashboard stats retrieved successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepUserDashboardService: Error fetching dashboard stats:', error);
      throw error;
    }
  }

  /**
   * Update job description
   * 
   * @param jobId - The job ID
   * @param jobDescription - The new job description
   * @returns Update result
   */
  static async updateJobDescription(jobId: string, jobDescription: string) {
    try {
      console.log('🔄 FirstStepUserDashboardService: Updating job description:', { jobId });
      
      const response = await fetch(`${this.API_BASE_URL}/api/jobs/updateDescription`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId,
          jobDescription
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.error || 'Failed to update job description');
      }

      const data = await response.json();
      console.log('✅ FirstStepUserDashboardService: Job description updated successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepUserDashboardService: Error updating job description:', error);
      throw error;
    }
  }
}

export default FirstStepUserDashboardService;

