// Task Management Service
// This file contains service layer functions for task-related API calls

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export interface Task {
  task_id: string;
  title: string;
  description?: string;
  type: 'intake_form' | 'payment_link' | 'custom_document';
  assigned_to: string[];
  assigned_by: string;
  status: 'pending' | 'completed' | 'cancelled';
  due_date?: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
  completed_by?: string;
  metadata?: {
    form_url?: string;
    payment_link?: string;
    document_url?: string;
    custom_fields?: Record<string, any>;
  };
}

export interface CreateTaskData {
  title: string;
  description?: string;
  type: 'intake_form' | 'payment_link' | 'custom_document';
  assigned_to: string[];
  assigned_by: string;
  due_date?: string;
  metadata?: {
    form_url?: string;
    payment_link?: string;
    document_url?: string;
    custom_fields?: Record<string, any>;
  };
}

export interface TaskStatistics {
  total: number;
  pending: number;
  completed: number;
  cancelled: number;
}

export class FirstStepTaskService {
  /**
   * Create a new task
   */
  static async createTask(taskData: CreateTaskData): Promise<Task> {
    try {
      const response = await fetch(`${API_BASE_URL}/firstStep/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create task');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  }

  /**
   * Get tasks assigned to a specific user
   */
  static async getTasksByUserId(userId: string): Promise<Task[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/firstStep/tasks/user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: userId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch tasks');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error fetching tasks by user ID:', error);
      throw error;
    }
  }

  /**
   * Get all tasks (admin only)
   */
  static async getAllTasks(limit: number = 50, skip: number = 0): Promise<Task[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/firstStep/tasks?limit=${limit}&skip=${skip}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch tasks');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error fetching all tasks:', error);
      throw error;
    }
  }

  /**
   * Get task by ID
   */
  static async getTaskById(taskId: string): Promise<Task> {
    try {
      const response = await fetch(`${API_BASE_URL}/firstStep/tasks/${taskId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch task');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error fetching task by ID:', error);
      throw error;
    }
  }

  /**
   * Update task
   */
  static async updateTask(taskId: string, updateData: Partial<Task>): Promise<Task> {
    try {
      const response = await fetch(`${API_BASE_URL}/firstStep/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update task');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  }

  /**
   * Complete a task
   */
  static async completeTask(taskId: string, userId: string): Promise<Task> {
    try {
      const response = await fetch(`${API_BASE_URL}/firstStep/tasks/${taskId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: userId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to complete task');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error completing task:', error);
      throw error;
    }
  }

  /**
   * Cancel a task
   */
  static async cancelTask(taskId: string, cancelledBy: string): Promise<Task> {
    try {
      const response = await fetch(`${API_BASE_URL}/firstStep/tasks/${taskId}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ cancelled_by: cancelledBy }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to cancel task');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error cancelling task:', error);
      throw error;
    }
  }

  /**
   * Delete a task
   */
  static async deleteTask(taskId: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/firstStep/tasks/${taskId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete task');
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  }

  /**
   * Get task statistics
   */
  static async getTaskStatistics(): Promise<TaskStatistics> {
    try {
      const response = await fetch(`${API_BASE_URL}/firstStep/tasks/statistics`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch task statistics');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error fetching task statistics:', error);
      throw error;
    }
  }
}

export default FirstStepTaskService;
