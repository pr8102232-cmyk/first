const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export interface ResponseRecord {
  _id: string;
  user_id: string;
  companyName: string;
  responseType: 'assessment' | 'phone screening' | 'interview';
  dateAdded: string;
  attachmentUrl?: string;
  attachmentName?: string;
  notes?: string;
  jobTitle?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

/**
 * Add a new response for a user
 */
export const addUserResponse = async (
  file: File | null,
  userId: string,
  companyName: string,
  responseType: 'assessment' | 'phone screening' | 'interview',
  dateAdded: Date,
  createdBy: string,
  notes?: string,
  jobTitle?: string
): Promise<{ success: boolean; response?: ResponseRecord; error?: string }> => {
  try {
    // Create FormData for file upload
    const formData = new FormData();
    
    if (file) {
      formData.append('file', file);
    }
    
    formData.append('user_id', userId);
    formData.append('companyName', companyName);
    formData.append('responseType', responseType);
    formData.append('dateAdded', dateAdded.toISOString());
    formData.append('created_by', createdBy);
    
    if (notes) {
      formData.append('notes', notes);
    }
    
    if (jobTitle) {
      formData.append('jobTitle', jobTitle);
    }

    const response = await fetch(`${API_BASE_URL}/firstStep/responses/add`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || 'Failed to add response'
      };
    }

    const result = await response.json();
    return {
      success: true,
      response: result.response
    };
  } catch (error) {
    console.error('Error adding response:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Get all responses for a specific user
 */
export const getUserResponses = async (userId: string): Promise<{ success: boolean; data?: ResponseRecord[]; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/responses/user`, {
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
        error: errorData.message || 'Failed to fetch user responses'
      };
    }

    const result = await response.json();
    return {
      success: true,
      data: result.data
    };
  } catch (error) {
    console.error('Error fetching user responses:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};




