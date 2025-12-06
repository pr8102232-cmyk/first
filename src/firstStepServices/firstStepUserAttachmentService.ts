const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export interface UserAttachment {
  id: number;
  title: string;
  fileName: string;
  fileUrl: string;
  isUploaded: boolean;
  uploadedAt?: string;
}

export interface UserAttachments {
  defaultAttachments: UserAttachment[];
  additionalDocuments: UserAttachment[];
}

/**
 * Upload user attachment (Welcome Letter, Terms & Conditions, Intake Form)
 */
export const uploadUserAttachment = async (
  userId: string,
  attachmentType: string,
  file: File,
  createdBy?: string
): Promise<UserAttachment> => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('user_id', userId);
    formData.append('attachment_type', attachmentType);
    if (createdBy) {
      formData.append('created_by', createdBy);
    }

    const response = await fetch(`${API_BASE_URL}/firstStep/user/attachments/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to upload attachment');
    }

    const result = await response.json();
    return result.attachment;
  } catch (error: any) {
    console.error('Error uploading user attachment:', error);
    throw error;
  }
};

/**
 * Get user attachments
 */
export const getUserAttachments = async (userId: string): Promise<UserAttachments> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/user/attachments?user_id=${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to fetch attachments');
    }

    const result = await response.json();
    return result.attachments || {
      defaultAttachments: [],
      additionalDocuments: []
    };
  } catch (error: any) {
    console.error('Error fetching user attachments:', error);
    throw error;
  }
};

/**
 * Update user attachments metadata
 */
export const updateUserAttachments = async (
  userId: string,
  attachments: UserAttachments
): Promise<UserAttachments> => {
  try {
    const response = await fetch(`${API_BASE_URL}/firstStep/user/attachments`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: userId,
        attachments: attachments
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to update attachments');
    }

    const result = await response.json();
    return result.attachments;
  } catch (error: any) {
    console.error('Error updating user attachments:', error);
    throw error;
  }
};

/**
 * Download user attachment
 */
export const downloadUserAttachment = async (userId: string, attachmentType: string): Promise<void> => {
  try {
    // First, get the attachment to get the fileName
    const attachments = await getUserAttachments(userId);
    const attachment = attachments.defaultAttachments.find(a => a.title === attachmentType);
    
    if (!attachment || !attachment.fileUrl) {
      throw new Error(`Attachment not found for type: ${attachmentType}`);
    }

    // Fetch the file from backend (which proxies from Firebase and sets download headers)
    const downloadUrl = `${API_BASE_URL}/firstStep/user/attachments/download?user_id=${userId}&attachment_type=${encodeURIComponent(attachmentType)}`;
    const response = await fetch(downloadUrl);
    
    if (!response.ok) {
      throw new Error('Failed to download file');
    }

    // Get the file as a blob
    const blob = await response.blob();
    
    // Create a download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = attachment.fileName || `${attachmentType.replace(/\s+/g, '_')}.pdf`;
    
    // Append to body, click, and remove
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error: any) {
    console.error('Error downloading user attachment:', error);
    throw error;
  }
};

