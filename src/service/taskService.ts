import apiClient from '../lib/axios';

// ============================================================================
// Task Service: Auto-Task Management
// ============================================================================

/**
 * Matches backend TaskResponse DTO (model/dto/task_response.py)
 * Primary fields from DB: id(int), title, project_id(int), assignee_id(int?)
 */
export interface AutoTask {
    // --- Core fields (exact backend field names) ---
    id: number;
    title: string;          // DB column: title (NOT 'name')
    project_id: number;
    assignee_id?: number;   // DB column: assignee_id (NOT 'user_id')
    status: 'TODO' | 'IN_PROGRESS' | 'DONE' | 'REVIEW';
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    description?: string;
    result?: string;
    issues?: string;
    created_at: string;
    updated_at: string;

    // --- Legacy aliases (backend @property for backward compat) ---
    name?: string;          // alias → title
    user_id?: number;       // alias → assignee_id
}


export interface TaskFilters {
    status?: string;
    priority?: string;
    department?: string;
    assigned_to?: string;
}

/**
 * Parameters for /tasks/search endpoint.
 * The backend expects `query` as the free-text search term.
 */
export interface TaskSearchParams {
    query: string;       // free-text search — maps to backend `query` param
    status?: string;     // optional: filter by status (e.g. 'TODO')
    priority?: string;   // optional: filter by priority (e.g. 'HIGH')
    project_id?: number; // optional: filter by project
}

class TaskService {
    /**
     * Get all tasks with optional filters
     * @param filters - Optional filters
     * @returns Array of tasks
     */
    async getTasks(filters?: TaskFilters): Promise<AutoTask[]> {
        try {
            const response = await apiClient.get<AutoTask[]>('/tasks', {
                params: filters,
            });
            return response.data;
        } catch (error) {
            console.error('[Task Service] Get tasks failed:', error);
            throw error;
        }
    }

    /**
     * Get task by ID
     * @param taskId - Task ID
     * @returns Task details
     */
    async getTaskById(taskId: string): Promise<AutoTask> {
        try {
            const response = await apiClient.get<AutoTask>(`/tasks/${taskId}`);
            return response.data;
        } catch (error) {
            console.error('[Task Service] Get task by ID failed:', error);
            throw error;
        }
    }

    /**
     * Create new task
     * @param data - Task data
     * @returns Created task
     */
    async createTask(data: Partial<AutoTask>): Promise<AutoTask> {
        try {
            const response = await apiClient.post<AutoTask>('/tasks', data);
            return response.data;
        } catch (error) {
            console.error('[Task Service] Create task failed:', error);
            throw error;
        }
    }

    /**
     * Update task
     * @param taskId - Task ID
     * @param data - Updated data
     * @returns Updated task
     */
    async updateTask(taskId: number, data: Partial<AutoTask>): Promise<AutoTask> {
        try {
            console.log("[Task Service] Update task:", data);
            const response = await apiClient.patch<AutoTask>(`/tasks/${taskId}`, data);
            console.log("[Task Service] Update task success:", response.data);
            return response.data;
        } catch (error) {
            console.error('[Task Service] Update task failed:', error);
            throw error;
        }
    }

    /**
     * Update task status
     * @param taskId - Task ID
     * @param newStatus - New status
     * @returns Updated task
     */
    async updateStatus(taskId: string, newStatus: AutoTask['status']): Promise<AutoTask> {
        try {
            const response = await apiClient.put<AutoTask>(`/tasks/${taskId}/status`, {
                status: newStatus,
            });
            return response.data;
        } catch (error) {
            console.error('[Task Service] Update status failed:', error);
            throw error;
        }
    }

    // update priority
    async updatePriority(taskId: string, newPriority: AutoTask['priority']): Promise<AutoTask> {
        try {
            const response = await apiClient.patch<AutoTask>(`/tasks/${taskId}/status`, {
                priority: newPriority,
            });
            return response.data;
        } catch (error) {
            console.error('[Task Service] Update priority failed:', error);
            throw error;
        }
    }

    /**
     * Delete task
     * @param taskId - Task ID
     */
    async deleteTask(taskId: string): Promise<void> {
        try {
            await apiClient.delete(`/tasks/${taskId}`);
        } catch (error) {
            console.error('[Task Service] Delete task failed:', error);
            throw error;
        }
    }

    /**
     * Get tasks by project ID
     * @param projectId - Project ID
     * @returns Array of tasks belonging to the project
     */
    async getTasksByProject(projectId: string): Promise<AutoTask[]> {
        try {
            const response = await apiClient.get<AutoTask[]>('/tasks', {
                params: { project_id: projectId },
            });
            return response.data;
        } catch (error) {
            console.error('[Task Service] Get tasks by project failed:', error);
            throw error;
        }
    }

    /**
     * Search tasks by keyword (and optional filters)
     * Calls GET /tasks/search?query=<term>&...
     * @param params - search parameters (query is required)
     * @returns Matching tasks
     */
    async searchTasks(params: TaskSearchParams): Promise<AutoTask[]> {
        try {
            const response = await apiClient.get<AutoTask[]>('/tasks/search', {
                params,
            });
            return response.data;
        } catch (error) {
            console.error('[Task Service] Search tasks failed:', error);
            throw error;
        }
    }

    async deleteTasksById(taskId: string): Promise<void> {
        try {
            await apiClient.delete(`/tasks/${taskId}`);
            console.log('[Task Service] Delete tasks by id success:', taskId);
        } catch (error) {
            console.error('[Task Service] Delete tasks by id failed:', error);
            throw error;
        }
    }
}

// Export singleton instance
export const taskService = new TaskService();
export default taskService;
