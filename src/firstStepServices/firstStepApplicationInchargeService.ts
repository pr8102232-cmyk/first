// Service for Application Incharge operations - merged from JobService and UserJobService
export class FirstStepApplicationInchargeService {
  private static API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  // ==================== JOB OPERATIONS ====================

  /**
   * Fetch a specific job by ID from backend
   */
  static async getJobById(jobId: string) {
    try {
      console.log('🔄 FirstStepApplicationInchargeService: Fetching job by ID:', jobId);
      
      const response = await fetch(`${this.API_BASE_URL}/api/jobs/getById`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jobId })
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`Job not found: ${jobId}`);
        } else {
          throw new Error(`Failed to fetch job: ${response.status} ${response.statusText}`);
        }
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Job fetched successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error fetching job by ID:', error);
      throw error;
    }
  }

  /**
   * Fetch multiple jobs by IDs from backend
   */
  static async getJobsByIds(jobIds: string[]) {
    try {
      console.log('🔄 FirstStepApplicationInchargeService: Fetching multiple jobs by IDs:', jobIds);
      
      // Fetch all jobs in parallel
      const jobPromises = jobIds.map(jobId => this.getJobById(jobId));
      const results = await Promise.allSettled(jobPromises);
      
      // Filter to only include active jobs
      const successfulJobs = results
        .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
        .map(result => result.value.data.job)
        .filter((job: any) => job && job.status === 'active'); // Only active jobs
      
      const failedJobs = results
        .filter((result): result is PromiseRejectedResult => result.status === 'rejected')
        .map((result, index) => ({ jobId: jobIds[index], error: result.reason.message }));
      
      console.log('✅ FirstStepApplicationInchargeService: Jobs fetched:', {
        successful: successfulJobs.length,
        failed: failedJobs.length
      });
      
      return {
        jobs: successfulJobs,
        failedJobs: failedJobs
      };
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error fetching multiple jobs:', error);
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
      job_creation_type: backendJob.job_creation_type,
      status: backendJob.status,
      isFlagged: backendJob.isFlagged,
      flagReason: backendJob.flagReason,
      flaggedAt: backendJob.flaggedAt,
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


  // ==================== USER-JOB ASSOCIATION OPERATIONS ====================

  /**
   * Add job IDs for a specific user (user applies to jobs)
   */
  static async addJobIdsForUser(userId: string, jobIds: string[], date: string) {
    try {
      console.log('🔄 FirstStepApplicationInchargeService: Adding job applications for user:', { userId, jobIds, date });
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/addJobIds`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          jobIds,
          date
        }),
      });

      if (!response.ok) {
        // Try to parse error response for better error messages
        let errorMessage = `Failed to add job IDs: ${response.statusText}`;
        try {
          const errorData = await response.json();
          if (errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (parseError) {
          // If we can't parse the error response, provide more specific messages based on status
          if (response.status === 404) {
            errorMessage = 'User not found. Please verify the candidate selection.';
          } else if (response.status === 400) {
            errorMessage = 'Invalid request. Please check the provided information.';
          } else if (response.status === 500) {
            errorMessage = 'Server error occurred. Please try again later.';
          } else {
            errorMessage = `Request failed with status ${response.status}: ${response.statusText}`;
          }
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Job applications added successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error adding job IDs:', error);
      throw error;
    }
  }

  /**
   * Get job IDs for a specific user (jobs they applied to)
   */
  static async getJobIdsForUser(userId: string) {
    try {
      console.log('🔄 FirstStepApplicationInchargeService: Getting applied jobs for user:', userId);
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/getJobIds?userId=${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to get job IDs: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Applied jobs retrieved successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error getting job IDs:', error);
      throw error;
    }
  }

  /**
   * Remove job IDs for a specific user (withdraw applications)
   */
  static async removeJobIdsForUser(userId: string, jobIds: string[]) {
    try {
      console.log('🔄 FirstStepApplicationInchargeService: Withdrawing job applications for user:', { userId, jobIds });
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/removeJobIds`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          jobIds
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to remove job IDs: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Job applications withdrawn successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error removing job IDs:', error);
      throw error;
    }
  }

  // ==================== JOB FLAGGING OPERATIONS ====================

  /**
   * Flag a job for a user
   */
  static async flagJobForUser(userId: string, jobId: string, appliedAt?: string, reason?: string) {
    try {
      console.log('🚩 FirstStepApplicationInchargeService: Flagging job for user:', { userId, jobId, appliedAt, reason });
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/flagJob`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          jobId,
          appliedAt,
          reason
        }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to flag job';
        try {
          const errorData = await response.json();
          // Backend sends { error: "message" } format
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          // If response is not valid JSON, use status text
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Job flagged successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error flagging job:', error);
      throw error;
    }
  }

  /**
   * Unflag a job for a user
   */
  static async unflagJobForUser(userId: string, jobId: string, appliedAt?: string) {
    try {
      console.log('🚩 FirstStepApplicationInchargeService: Unflagging job for user:', { userId, jobId, appliedAt });
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/unflagJob`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          jobId,
          appliedAt
        }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to unflag job';
        try {
          const errorData = await response.json();
          // Backend sends { error: "message" } format
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          // If response is not valid JSON, use status text
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Job unflagged successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error unflagging job:', error);
      throw error;
    }
  }

  /**
   * Get flagged jobs for a user
   */
  static async getFlaggedJobsForUser(userId: string) {
    try {
      console.log('🚩 FirstStepApplicationInchargeService: Getting flagged jobs for user:', userId);
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/getFlaggedJobs?userId=${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        let errorMessage = 'Failed to get flagged jobs';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Flagged jobs retrieved successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error getting flagged jobs:', error);
      throw error;
    }
  }

  // ==================== JOB SAVING OPERATIONS ====================

  /**
   * Save a job for a user
   */
  static async saveJobForUser(userId: string, jobId: string, appliedAt?: string) {
    try {
      console.log('💾 FirstStepApplicationInchargeService: Saving job for user:', { userId, jobId, appliedAt });
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/saveJob`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          jobId,
          appliedAt
        }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to save job';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Job saved successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error saving job:', error);
      throw error;
    }
  }

  /**
   * Unsave a job for a user
   */
  static async unsaveJobForUser(userId: string, jobId: string, appliedAt?: string) {
    try {
      console.log('💾 FirstStepApplicationInchargeService: Unsaving job for user:', { userId, jobId, appliedAt });
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/unsaveJob`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          jobId,
          appliedAt
        }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to unsave job';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Job unsaved successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error unsaving job:', error);
      throw error;
    }
  }

  /**
   * Get saved jobs for a user
   */
  static async getSavedJobsForUser(userId: string) {
    try {
      console.log('💾 FirstStepApplicationInchargeService: Getting saved jobs for user:', userId);
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/getSavedJobs?userId=${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        let errorMessage = 'Failed to get saved jobs';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Saved jobs retrieved successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error getting saved jobs:', error);
      throw error;
    }
  }

  // ==================== JOB DASHBOARD OPERATIONS ====================

  /**
   * Add a job to dashboard for a user
   */
  static async addToDashboardForUser(userId: string, jobId: string, appliedAt?: string) {
    try {
      console.log('📊 FirstStepApplicationInchargeService: Adding job to dashboard for user:', { userId, jobId, appliedAt });
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/addToDashboard`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          jobId,
          appliedAt
        }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to add job to dashboard';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Job added to dashboard successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error adding job to dashboard:', error);
      throw error;
    }
  }

  /**
   * Remove a job from dashboard for a user
   */
  static async removeFromDashboardForUser(userId: string, jobId: string, appliedAt?: string) {
    try {
      console.log('📊 FirstStepApplicationInchargeService: Removing job from dashboard for user:', { userId, jobId, appliedAt });
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/removeFromDashboard`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          jobId,
          appliedAt
        }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to remove job from dashboard';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Job removed from dashboard successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error removing job from dashboard:', error);
      throw error;
    }
  }

  /**
   * Get dashboard jobs for a user
   */
  static async getDashboardJobsForUser(userId: string) {
    try {
      console.log('📊 FirstStepApplicationInchargeService: Getting dashboard jobs for user:', userId);
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/getDashboardJobs?userId=${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        let errorMessage = 'Failed to get dashboard jobs';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Dashboard jobs retrieved successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error getting dashboard jobs:', error);
      throw error;
    }
  }

  // ==================== AIC DASHBOARD OPERATIONS ====================

  /**
   * Get jobs applied today for AIC's assigned users
   * Returns per-user job counts for today (EST timezone)
   */
  static async getJobsAppliedTodayForAIC(aicUserId: string) {
    try {
      console.log('📊 FirstStepApplicationInchargeService: Fetching jobs applied today for AIC:', aicUserId);
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/aic/jobs-applied-today?aicUserId=${aicUserId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        let errorMessage = 'Failed to fetch jobs applied today';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ FirstStepApplicationInchargeService: Jobs applied today fetched successfully:', data);
      
      return data;
    } catch (error) {
      console.error('❌ FirstStepApplicationInchargeService: Error fetching jobs applied today:', error);
      throw error;
    }
  }
}

export default FirstStepApplicationInchargeService;
