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
  jobExperience: number;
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

      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get a specific job by ID
   */
  async getJobById(jobId: string): Promise<JobResponse> {
    try {
      const url = `${this.baseUrl}/getById`;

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

      return data;
    } catch (error) {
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

      return data;
    } catch (error) {
      throw error;
    }
  }

  // Flag a job
  async flagJob(jobId: string, reason: string): Promise<any> {
    try {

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

      return data;
    } catch (error) {
      throw error;
    }
  }

  // Unflag a job
  async unflagJob(jobId: string): Promise<any> {
    try {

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

      return data;
    } catch (error) {
      throw error;
    }
  }

  // Update job status
  async updateJobStatus(jobId: string, status: string): Promise<any> {
    try {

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

      return data;
    } catch (error) {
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
    jobExperience?: number;
  }): Promise<JobResponse> {
    try {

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

      return data;
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export const firstStepJobService = new FirstStepJobService();
export default firstStepJobService;