// Removed Firebase imports - now using backend API

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

export interface ResumeRecord {
  _id: string;
  user_id: string;
  resume_name: string;
  resume_url: string;
  created_by: string;
  selected_date: string;
  created_at: string;
  updated_at: string;
}

export interface CreateResumeRequest {
  user_id: string;
  resume_name: string;
  resume_url: string;
  created_by: string;
  selected_date: string;
}

export interface ResumeStats {
  totalResumes: number;
  uniqueUserCount: number;
  uniqueCreatedByCount: number;
}

/**
 * Upload resume file to backend API (handles Firebase upload + MongoDB record creation)
 * @param file - The resume file to upload
 * @param userId - The user ID who owns the resume
 * @param createdBy - The application in charge user ID who is uploading
 * @param selectedDate - The date selected by application in charge when uploading
 * @returns Promise with complete upload result
 */
export const uploadResumeComplete = async (
  file: File,
  userId: string,
  createdBy: string,
  selectedDate: Date
): Promise<{ success: boolean; resume?: ResumeRecord; error?: string }> => {
  try {
    // Create FormData for file upload
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('user_id', userId);
    formData.append('created_by', createdBy);
    formData.append('selected_date', selectedDate.toISOString());

    const response = await fetch(`${API_BASE_URL}/firstStep/resume/upload`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to upload resume'
      };
    }

    const result = await response.json();
    return {
      success: true,
      resume: result.resume
    };
  } catch (error) {
    console.error('Error uploading resume:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Get all resumes for a specific user
 */
export const getUserResumes = async (userId: string): Promise<{ success: boolean; resumes?: ResumeRecord[]; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/user/${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to fetch user resumes'
      };
    }

    const result = await response.json();
    return {
      success: true,
      resumes: result.resumes
    };
  } catch (error) {
    console.error('Error fetching user resumes:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Get resumes for a specific user by date
 */
export const getUserResumesByDate = async (userId: string, date: string): Promise<{ success: boolean; resumes?: ResumeRecord[]; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/user/${userId}/date?date=${encodeURIComponent(date)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to fetch user resumes by date'
      };
    }

    const result = await response.json();
    return {
      success: true,
      resumes: result.resumes
    };
  } catch (error) {
    console.error('Error fetching user resumes by date:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Get all resumes uploaded by a specific application in charge user
 */
export const getResumesByCreatedBy = async (createdBy: string): Promise<{ success: boolean; resumes?: ResumeRecord[]; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/createdBy/${createdBy}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to fetch resumes by created_by'
      };
    }

    const result = await response.json();
    return {
      success: true,
      resumes: result.resumes
    };
  } catch (error) {
    console.error('Error fetching resumes by created_by:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Get a specific resume by ID
 */
export const getResumeById = async (resumeId: string): Promise<{ success: boolean; resume?: ResumeRecord; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/${resumeId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to fetch resume'
      };
    }

    const result = await response.json();
    return {
      success: true,
      resume: result.resume
    };
  } catch (error) {
    console.error('Error fetching resume by ID:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Update resume name
 */
export const updateResumeName = async (resumeId: string, newName: string): Promise<{ success: boolean; resume?: ResumeRecord; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/${resumeId}/name`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ resume_name: newName })
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to update resume name'
      };
    }

    const result = await response.json();
    return {
      success: true,
      resume: result.resume
    };
  } catch (error) {
    console.error('Error updating resume name:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Download resume file (triggers direct download)
 */
export const downloadResume = async (resumeId: string, fileName?: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/${resumeId}/download`, {
      method: 'GET',
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to download resume'
      };
    }

    // Get the file blob
    const blob = await response.blob();
    
    // Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName || 'resume';
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    window.URL.revokeObjectURL(url);
    document.body.removeChild(link);

    return {
      success: true
    };
  } catch (error) {
    console.error('Error downloading resume:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Delete resume (handles Firebase file deletion + MongoDB record deletion via backend)
 */
export const deleteResumeComplete = async (resume: ResumeRecord): Promise<{ success: boolean; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/${resume._id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to delete resume'
      };
    }

    return {
      success: true
    };
  } catch (error) {
    console.error('Error deleting resume:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Get resume statistics
 */
export const getResumeStats = async (userId?: string, createdBy?: string): Promise<{ success: boolean; stats?: ResumeStats; error?: string }> => {
  try {
    const params = new URLSearchParams();
    if (userId) params.append('user_id', userId);
    if (createdBy) params.append('created_by', createdBy);

    const response = await fetch(`${API_BASE_URL}/firstStep/resume/stats?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to fetch resume statistics'
      };
    }

    const result = await response.json();
    return {
      success: true,
      stats: result.stats
    };
  } catch (error) {
    console.error('Error fetching resume statistics:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};
