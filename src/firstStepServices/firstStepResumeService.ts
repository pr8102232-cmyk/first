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
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user_id: userId })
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
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/user/date`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user_id: userId, date })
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
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/createdBy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ created_by: createdBy })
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
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/getById`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ resume_id: resumeId })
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
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/updateName`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ resume_id: resumeId, resume_name: newName })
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
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/download`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ resume_id: resumeId })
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
    const response = await fetch(`${API_BASE_URL}/firstStep/resume/delete`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ resume_id: resume._id })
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

/**
 * Generate a tailored resume using LLM based on job description and candidate profile
 */
export interface GenerateResumeRequest {
  jobDescription: string;
  candidateExperience: string;
  existingResume?: string;
  atsFeedback?: string;
  customUserPrompts?: string;
  techStack?: string;
  improvementType?: 'initial' | 'ats_improvement' | 'custom_improvement' | 'full_regeneration';
}

export interface GeneratedResumeResponse {
  model: string;
  output: {
    summary?: string;
    skills?: string[];
    experience?: any[];
    education?: any[];
    format?: string;
    text?: string;
  };
  improvementType?: string;
  generationContext?: {
    hasExistingResume: boolean;
    hasAtsFeedback: boolean;
    hasCustomPrompts: boolean;
  };
}

export const generateTailoredResume = async (
  request: GenerateResumeRequest
): Promise<{ success: boolean; resume?: GeneratedResumeResponse; error?: string }> => {
  try {
    console.log('🔵 Calling resume generation API:', `${API_BASE_URL}/firstStep/resumeBuilder/generate-resume`);
    console.log('🔵 Request payload:', request);
    
    const response = await fetch(`${API_BASE_URL}/firstStep/resumeBuilder/generate-resume`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request)
    });

    console.log('🔵 Response status:', response.status, response.statusText);
    console.log('🔵 Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      // Try to get error message - could be JSON or text/HTML
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      const contentType = response.headers.get('content-type');
      
      try {
        if (contentType && contentType.includes('application/json')) {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } else {
          const errorText = await response.text();
          console.error('❌ Server returned non-JSON error:', errorText.substring(0, 500));
          errorMessage = `Server error: ${response.status} ${response.statusText}`;
        }
      } catch (parseError) {
        console.error('❌ Could not parse error response:', parseError);
      }
      
      return {
        success: false,
        error: errorMessage
      };
    }

    const result = await response.json();
    console.log('✅ Resume generation successful:', result);
    return {
      success: true,
      resume: result
    };
  } catch (error) {
    console.error('❌ Error generating resume:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};
