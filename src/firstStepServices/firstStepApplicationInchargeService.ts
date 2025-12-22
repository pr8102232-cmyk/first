// Service for Application Incharge operations - merged from JobService and UserJobService
export class FirstStepApplicationInchargeService {
  private static API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  // ==================== JOB OPERATIONS ====================

  /**
   * Fetch a specific job by ID from backend
   */
  static async getJobById(jobId: string) {
    try {
      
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Fetch multiple jobs by IDs from backend
   */
  static async getJobsByIds(jobIds: string[]) {
    try {
      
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

      return {
        jobs: successfulJobs,
        failedJobs: failedJobs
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
      job_creation_type: backendJob.job_creation_type,
      status: backendJob.status,
      isFlagged: backendJob.isFlagged,
      flagReason: backendJob.flagReason,
      flaggedAt: backendJob.flaggedAt,
      jobExperience: backendJob.jobExperience,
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get job IDs for a specific user (jobs they applied to)
   */
  static async getJobIdsForUser(userId: string) {
    try {
      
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Remove job IDs for a specific user (withdraw applications)
   */
  static async removeJobIdsForUser(userId: string, jobIds: string[]) {
    try {
      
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  // ==================== JOB FLAGGING OPERATIONS ====================

  /**
   * Flag a job for a user
   */
  static async flagJobForUser(userId: string, jobId: string, appliedAt?: string, reason?: string) {
    try {
      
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Unflag a job for a user
   */
  static async unflagJobForUser(userId: string, jobId: string, appliedAt?: string) {
    try {
      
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get flagged jobs for a user
   */
  static async getFlaggedJobsForUser(userId: string) {
    try {
      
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  // ==================== JOB SAVING OPERATIONS ====================

  /**
   * Save a job for a user
   */
  static async saveJobForUser(userId: string, jobId: string, appliedAt?: string) {
    try {
      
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Unsave a job for a user
   */
  static async unsaveJobForUser(userId: string, jobId: string, appliedAt?: string) {
    try {
      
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get saved jobs for a user
   */
  static async getSavedJobsForUser(userId: string) {
    try {
      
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  // ==================== JOB DASHBOARD OPERATIONS ====================

  /**
   * Add a job to dashboard for a user
   * @param dashboardDate - Optional date in YYYY-MM-DD format for dashboardAt (UTC midnight)
   */
  static async addToDashboardForUser(userId: string, jobId: string, appliedAt?: string, dashboardDate?: string) {
    try {
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/user/addToDashboard`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          jobId,
          appliedAt,
          dashboardDate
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Remove a job from dashboard for a user
   */
  static async removeFromDashboardForUser(userId: string, jobId: string, appliedAt?: string) {
    try {
      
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get dashboard jobs for a user
   */
  static async getDashboardJobsForUser(userId: string) {
    try {
      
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  // ==================== AIC DASHBOARD OPERATIONS ====================

  /**
   * Format date to YYYY-MM-DD format for API
   */
  private static formatDateForAPI(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Get jobs applied today for AIC's assigned users
   * Returns per-user job counts for the specified date (or today if not provided)
   * @param aicUserId - The AIC user ID
   * @param date - Optional date string in YYYY-MM-DD format (uses selected date from calendar)
   */
  static async getJobsAppliedTodayForAIC(aicUserId: string, date?: string) {
    try {
      // Use provided date or get current date from browser's local timezone
      const dateToUse = date || this.formatDateForAPI(new Date());
      
      const response = await fetch(`${this.API_BASE_URL}/firstStep/aic/jobs-applied-today?aicUserId=${aicUserId}&date=${dateToUse}`, {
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
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  // ==================== REJECTED JOBS OPERATIONS ====================

  /**
   * Get rejected jobs for AIC's assigned users
   * @param aicUserId - The AIC user ID
   * @param userId - Optional: Filter by specific user ID
   * @param date - Optional: Filter by date (YYYY-MM-DD format)
   */
  static async getRejectedJobsForAIC(aicUserId: string, userId?: string, date?: string) {
    try {
      const params = new URLSearchParams();
      params.append('aicUserId', aicUserId);
      if (userId) {
        params.append('userId', userId);
      }
      if (date) {
        params.append('date', date);
      }

      const response = await fetch(`${this.API_BASE_URL}/firstStep/aic/rejected-jobs?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to fetch rejected jobs: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Activate a rejected job (create or update job)
   * @param rejectedJobId - ID of the rejected job
   * @param aicUserId - AIC user ID who is handling this
   * @param jobData - Job data (title, company, description, category, date, experience)
   */
  static async activateRejectedJob(
    rejectedJobId: string,
    aicUserId: string,
    jobData: {
      jobTitle: string;
      companyName: string;
      jobDescription: string;
      jobCategory: string;
      date: string;
      jobExperience: number;
    }
  ) {
    try {
      const response = await fetch(`${this.API_BASE_URL}/firstStep/aic/activate-rejected-job`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rejectedJobId,
          aicUserId,
          ...jobData,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to activate rejected job: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }

  // ==================== ACCEPTED JOBS OPERATIONS ====================

  /**
   * Get in progress jobs (from user_added_jobs collection where isCreated is null) for AIC's assigned users
   * @param aicUserId - The AIC user ID
   * @param userId - Optional: Filter by specific user ID
   * @param date - Optional: Filter by date (YYYY-MM-DD format)
   */
  static async getInProgressJobsForAIC(aicUserId: string, userId?: string, date?: string) {
    try {
      const params = new URLSearchParams();
      params.append('aicUserId', aicUserId);
      if (userId) {
        params.append('userId', userId);
      }
      if (date) {
        params.append('date', date);
      }

      const response = await fetch(`${this.API_BASE_URL}/firstStep/aic/in-progress-jobs?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to fetch in progress jobs: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get accepted jobs (from jobs model) for AIC's assigned users
   * @param aicUserId - The AIC user ID
   * @param userId - Optional: Filter by specific user ID
   * @param date - Optional: Filter by date (YYYY-MM-DD format)
   */
  static async getAcceptedJobsForAIC(aicUserId: string, userId?: string, date?: string) {
    try {
      const params = new URLSearchParams();
      params.append('aicUserId', aicUserId);
      if (userId) {
        params.append('userId', userId);
      }
      if (date) {
        params.append('date', date);
      }

      const response = await fetch(`${this.API_BASE_URL}/firstStep/aic/accepted-jobs?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to fetch accepted jobs: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update an accepted job (update job in jobs model)
   * @param jobId - ID of the job to update
   * @param aicUserId - AIC user ID who is handling this
   * @param jobData - Job data (title, company, description, category, date, experience)
   */
  static async updateAcceptedJob(
    jobId: string,
    aicUserId: string,
    jobData: {
      jobTitle: string;
      companyName: string;
      jobDescription: string;
      jobCategory: string;
      date: string;
      jobExperience: number;
    }
  ) {
    try {
      const response = await fetch(`${this.API_BASE_URL}/firstStep/aic/update-accepted-job`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId,
          aicUserId,
          ...jobData,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to update accepted job: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Approve an in progress job
   * @param jobId - ID of the in progress job (_id from user_added_jobs)
   * @param aicUserId - AIC user ID who is approving this
   */
  static async approveInProgressJob(jobId: string, aicUserId: string) {
    try {
      const response = await fetch(`${this.API_BASE_URL}/firstStep/aic/approve-in-progress-job`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId,
          aicUserId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to approve in progress job: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Deny an in progress job
   * @param jobId - ID of the in progress job (_id from user_added_jobs)
   * @param aicUserId - AIC user ID who is denying this
   * @param rejectionReason - Reason for rejection (required)
   */
  static async denyInProgressJob(jobId: string, aicUserId: string, rejectionReason: string) {
    try {
      const response = await fetch(`${this.API_BASE_URL}/firstStep/aic/deny-in-progress-job`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId,
          aicUserId,
          rejectionReason,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to deny in progress job: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }
}

export default FirstStepApplicationInchargeService;