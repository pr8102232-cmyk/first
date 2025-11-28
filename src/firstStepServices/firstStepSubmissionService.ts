const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

export interface SubmissionRecord {
  _id: string;
  user_id: string;
  file_name: string;
  file_url: string;
  notes?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface UploadSubmissionsRequest {
  user_id: string;
  created_by: string;
  notes?: string;
  files: File[];
}

export interface GetUserSubmissionsRequest {
  user_id: string;
  limit?: number;
  skip?: number;
}

/**
 * Upload multiple screenshot files to backend API (handles Firebase upload + MongoDB record creation for each file)
 * @param files - Array of screenshot files to upload
 * @param userId - The user ID who owns the submissions
 * @param createdBy - The application in charge user ID who is uploading
 * @param notes - Optional notes
 * @returns Promise with complete upload result
 */
export const uploadSubmissions = async (
  files: File[],
  userId: string,
  createdBy: string,
  notes?: string
): Promise<{ success: boolean; submissions?: SubmissionRecord[]; uploaded?: number; total?: number; errors?: Array<{ fileName: string; error: string }>; error?: string }> => {
  try {
    // Create FormData for file upload
    const formData = new FormData();
    
    // Append all files
    files.forEach((file) => {
      formData.append('screenshots', file);
    });
    
    formData.append('user_id', userId);
    formData.append('created_by', createdBy);
    if (notes) {
      formData.append('notes', notes);
    }

    const response = await fetch(`${API_BASE_URL}/firstStep/submissions/upload`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to upload submissions'
      };
    }

    const result = await response.json();
    return {
      success: true,
      submissions: result.submissions,
      uploaded: result.uploaded,
      total: result.total,
      errors: result.errors
    };
  } catch (error) {
    console.error('Error uploading submissions:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Get all submissions for a specific user
 */
export const getUserSubmissions = async (
  userId: string,
  limit: number = 20,
  skip: number = 0
): Promise<{ success: boolean; submissions?: SubmissionRecord[]; count?: number; total?: number; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/submissions/user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user_id: userId, limit, skip })
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to fetch user submissions'
      };
    }

    const result = await response.json();
    return {
      success: true,
      submissions: result.submissions,
      count: result.count,
      total: result.total
    };
  } catch (error) {
    console.error('Error fetching user submissions:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Get all submissions (for Admin)
 */
export const getAllSubmissions = async (
  limit: number = 20,
  skip: number = 0
): Promise<{ success: boolean; submissions?: SubmissionRecord[]; count?: number; total?: number; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/submissions/all`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ limit, skip })
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to fetch all submissions'
      };
    }

    const result = await response.json();
    return {
      success: true,
      submissions: result.submissions,
      count: result.count,
      total: result.total
    };
  } catch (error) {
    console.error('Error fetching all submissions:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Get a specific submission by ID
 */
export const getSubmissionById = async (
  submissionId: string
): Promise<{ success: boolean; submission?: SubmissionRecord; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/submissions/getById`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ submission_id: submissionId })
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to fetch submission'
      };
    }

    const result = await response.json();
    return {
      success: true,
      submission: result.submission
    };
  } catch (error) {
    console.error('Error fetching submission by ID:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Download submission file (triggers direct download via backend proxy)
 */
export const downloadSubmission = async (
  submissionId: string,
  fileName?: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/submissions/download`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ submission_id: submissionId })
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to download submission'
      };
    }

    // Get the file blob
    const blob = await response.blob();
    
    // Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName || 'submission';
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    window.URL.revokeObjectURL(url);
    document.body.removeChild(link);

    return {
      success: true
    };
  } catch (error) {
    console.error('Error downloading submission:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

