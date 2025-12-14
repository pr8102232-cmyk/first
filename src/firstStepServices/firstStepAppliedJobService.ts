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
      
      return data;
    } catch (error) {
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
      
      if (!job_ids || job_ids.length === 0) {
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get ALL applied jobs for user dashboard (no date filter)
   * Used for Company View where we need all jobs across all dates
   * 
   * @param user_Id - The user ID
   * @returns Applied jobs data with job_ids (all dates)
   */
  static async getAllAppliedJobsForUserDashboard(user_Id: string) {
    try {
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/dashboard/allAppliedJobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_Id
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.error || 'Failed to fetch all applied jobs for dashboard');
      }

      const data = await response.json();
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get ALL applied jobs with full details for user dashboard (no date filter)
   * Used for Company View - fetches all jobs across all dates
   * 
   * @param user_Id - The user ID
   * @returns Applied jobs with full job details (all dates)
   */
  static async getAllAppliedJobsWithDetails(user_Id: string) {
    try {
      
      // Step 1: Get ALL applied jobs (no date filter)
      const appliedJobsResponse = await this.getAllAppliedJobsForUserDashboard(user_Id);
      
      const appliedJobs = appliedJobsResponse.appliedJobs || [];
      const jobIds = appliedJobsResponse.jobIds || [];
      
      if (jobIds.length === 0) {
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

      return {
        success: true,
        appliedJobs: appliedJobs,
        jobs: jobsWithApplicationData,
        count: jobsWithApplicationData.length
      };
    } catch (error) {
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
      
      // Step 1: Get applied jobs (job_ids where isDashboard=true)
      const appliedJobsResponse = await this.getAppliedJobsForUserDashboard(user_Id, appliedAt);
      
      const appliedJobs = appliedJobsResponse.appliedJobs || [];
      const jobIds = appliedJobsResponse.jobIds || [];
      
      if (jobIds.length === 0) {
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

      return {
        success: true,
        appliedJobs: appliedJobs,
        jobs: jobsWithApplicationData,
        count: jobsWithApplicationData.length
      };
    } catch (error) {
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
      
      return data;
    } catch (error) {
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }
}

export default FirstStepUserDashboardService;
