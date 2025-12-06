const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Job interface matching backend model
export interface Job {
  jobId: string;
  jobUrl: string;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  jobCategory: string;
  date: string | Date;
  createdBy: string;
  status: 'active' | 'inactive' | 'expired' | 'filled' | 'cancelled';
  isFlagged?: boolean;
  flagReason?: string;
  flaggedAt?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface JobsResponse {
  success: boolean;
  data: {
    jobs: Job[];
    pagination: {
      total: number;
      limit: number;
      skip: number;
      hasMore: boolean;
    };
  };
  message: string;
}

export interface JobResponse {
  success: boolean;
  data: {
    job: Job;
  };
  message: string;
}

export interface JobFilters {
  createdBy?: string;
  category?: string;
  status?: string;
  limit?: number;
  skip?: number;
}

class FirstStepJobService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = `${API_BASE_URL}/api/jobs`;
  }

  /**
   * Get all jobs with optional filtering
   */
  async getJobs(filters: JobFilters = {}): Promise<JobsResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters.createdBy) queryParams.append('createdBy', filters.createdBy);
      if (filters.category) queryParams.append('category', filters.category);
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.limit) queryParams.append('limit', filters.limit.toString());
      if (filters.skip) queryParams.append('skip', filters.skip.toString());

      const url = `${this.baseUrl}?${queryParams.toString()}`;
      
      console.log('🔍 Fetching jobs from:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: JobsResponse = await response.json();
      
      console.log('✅ Jobs fetched successfully:', {
        count: data.data.jobs.length,
        total: data.data.pagination.total,
        hasMore: data.data.pagination.hasMore
      });

      return data;
    } catch (error) {
      console.error('❌ Error fetching jobs:', error);
      throw error;
    }
  }

  /**
   * Get a specific job by ID
   */
  async getJobById(jobId: string): Promise<JobResponse> {
    try {
      const url = `${this.baseUrl}/getById`;
      
      console.log('🔍 Fetching job by ID:', jobId);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jobId }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: JobResponse = await response.json();
      
      console.log('✅ Job fetched successfully:', data.data.job.jobTitle);

      return data;
    } catch (error) {
      console.error('❌ Error fetching job by ID:', error);
      throw error;
    }
  }

  /**
   * Get jobs for a specific user
   */
  async getJobsByUser(userId: string, filters: Omit<JobFilters, 'createdBy'> = {}): Promise<JobsResponse> {
    return this.getJobs({
      ...filters,
      createdBy: userId
    });
  }

  /**
   * Get jobs by category
   */
  async getJobsByCategory(category: string, filters: Omit<JobFilters, 'category'> = {}): Promise<JobsResponse> {
    return this.getJobs({
      ...filters,
      category: category
    });
  }

  /**
   * Get active jobs only
   */
  async getActiveJobs(filters: Omit<JobFilters, 'status'> = {}): Promise<JobsResponse> {
    return this.getJobs({
      ...filters,
      status: 'active'
    });
  }

  /**
   * Delete a specific job by ID
   */
  async deleteJob(jobId: string): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      const url = `${this.baseUrl}/delete`;
      
      console.log('🗑️ Deleting job with ID:', jobId);
      
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jobId }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      console.log('✅ Job deleted successfully:', data.data?.deletedJob?.jobTitle);

      return data;
    } catch (error) {
      console.error('❌ Error deleting job:', error);
      throw error;
    }
  }

  // Flag a job
  async flagJob(jobId: string, reason: string): Promise<any> {
    try {
      console.log(`🚩 Flagging job: ${jobId} with reason: ${reason}`);

      const response = await fetch(`${API_BASE_URL}/api/jobs/flag`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jobId, reason }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      console.log('✅ Job flagged successfully:', data.data?.job?.jobTitle);

      return data;
    } catch (error) {
      console.error('❌ Error flagging job:', error);
      throw error;
    }
  }

  // Unflag a job
  async unflagJob(jobId: string): Promise<any> {
    try {
      console.log(`🚩 Unflagging job: ${jobId}`);

      const response = await fetch(`${API_BASE_URL}/api/jobs/unflag`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jobId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      console.log('✅ Job unflagged successfully:', data.data?.job?.jobTitle);

      return data;
    } catch (error) {
      console.error('❌ Error unflagging job:', error);
      throw error;
    }
  }

  // Update job status
  async updateJobStatus(jobId: string, status: string): Promise<any> {
    try {
      console.log(`🔄 Updating job status: ${jobId} to ${status}`);

      const response = await fetch(`${API_BASE_URL}/api/jobs/updateStatus`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jobId, status }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      console.log('✅ Job status updated successfully:', data.data?.job?.jobTitle, '->', data.data?.job?.status);

      return data;
    } catch (error) {
      console.error('❌ Error updating job status:', error);
      throw error;
    }
  }

  /**
   * Create a single job manually (no URL scraping)
   */
  async createManualJob(jobData: {
    date: string;
    category: string;
    companyName: string;
    jobTitle: string;
    jobUrl: string;
    jobDescription?: string;
    createdBy: string;
  }): Promise<JobResponse> {
    try {
      console.log('🔄 Creating manual job:', {
        companyName: jobData.companyName,
        jobTitle: jobData.jobTitle,
        createdBy: jobData.createdBy
      });

      const response = await fetch(`${API_BASE_URL}/api/jobs/manual`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jobData),
      });

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          // Combine error and details for more informative error messages
          if (errorData.error) {
            errorMessage = errorData.error;
            if (errorData.details) {
              errorMessage += `: ${errorData.details}`;
            } else if (errorData.validationErrors && Array.isArray(errorData.validationErrors)) {
              errorMessage += `: ${errorData.validationErrors.join('; ')}`;
            }
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (parseError) {
          // If response is not JSON, try to get text
          try {
            const text = await response.text();
            if (text) {
              errorMessage = text;
            }
          } catch (textError) {
            // Keep default error message
          }
        }
        const error = new Error(errorMessage);
        (error as any).status = response.status;
        throw error;
      }

      const data: JobResponse = await response.json();
      
      console.log('✅ Manual job created successfully:', {
        jobId: data.data?.job?.jobId,
        companyName: data.data?.job?.companyName,
        jobTitle: data.data?.job?.jobTitle
      });

      return data;
    } catch (error) {
      console.error('❌ Error creating manual job:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const firstStepJobService = new FirstStepJobService();
export default firstStepJobService;
