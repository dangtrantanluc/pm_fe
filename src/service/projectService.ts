import apiClient from '../lib/axios';

// ============================================================================
// Project Service: Project Management
// ============================================================================

/**
 * Matches backend ProjectResponse DTO (model/dto/project_response.py)
 * Primary fields from DB model (model/project.py)
 */
export interface Project {
    // --- Core fields (exact backend field names) ---
    id: number;             // DB: Integer PK
    name: string;
    owner_id?: number;      // DB column: owner_id (NOT 'manager_id')
    start_date?: string;    // ISO datetime string
    end_date?: string;      // ISO datetime string
    status?: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD' | 'CANCELED'; // Note: CANCELED (not CANCELLED)
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    description?: string;
    budget?: number;        // Numeric(18,2)
    created_at?: string;
    updated_at?: string;

    // --- Legacy alias (backend @property for backward compat) ---
    manager_id?: number;    // alias → owner_id
}


export interface ProjectFilters {
    status?: string;
    manager_id?: string;
}

/**
 * Parameters for /projects/search endpoint.
 * The backend expects `query` as the free-text search term.
 */
export interface ProjectSearchParams {
    query: string;   // free-text search — maps to backend `query` param
    status?: string; // optional: filter by status (e.g. 'IN_PROGRESS')
}

class ProjectService {
    /**
     * Get all projects
     * @param filters - Optional filters
     * @returns Array of projects
     */
    async getProjects(filters?: ProjectFilters): Promise<Project[]> {
        try {
            console.log("get projectt")
            const response = await apiClient.get<Project[]>('/projects', {
                params: filters,
            });
            return response.data;
        } catch (error) {
            console.error('[Project Service] Get projects failed:', error);
            throw error;
        }
    }

    /**
     * Get project by ID
     * @param projectId - Project ID
     * @returns Project details
     */
    async getProjectById(projectId: string): Promise<Project> {
        try {
            //at here, we can get project based on projectId
            const response = await apiClient.get<Project>(`/projects/${projectId}`);

            return response.data;
        } catch (error) {
            console.error('[Project Service] Get project by ID failed:', error);
            throw error;
        }
    }

    /**
     * Create new project
     * @param data - Project data
     * @returns Created project
     */
    async createProject(data: Partial<Project>): Promise<Project> {
        try {
            const response = await apiClient.post<Project>('/projects', data);
            return response.data;
        } catch (error) {
            console.error('[Project Service] Create project failed:', error);
            throw error;
        }
    }

    /**
     * Update project
     * @param projectId - Project ID
     * @param data - Updated data
     * @returns Updated project
     */
    async updateProject(projectId: string, data: Partial<Project>): Promise<Project> {
        try {
            //we should to use patch method to update project
            const response = await apiClient.patch<Project>(`/projects/${projectId}`, data);
            return response.data;
        } catch (error) {
            console.error('[Project Service] Update project failed:', error);
            throw error;
        }
    }

    /**
     * Update project status only
     * @param projectId - Project ID
     * @param status - New status
     * @returns Updated project
     */
    async updateProjectStatus(projectId: string, status: Project['status']): Promise<Project> {
        try {
            const response = await apiClient.patch<Project>(`/projects/${projectId}`, {
                status: status,
            });
            return response.data;
        } catch (error) {
            console.error('[Project Service] Update project status failed:', error);
            throw error;
        }
    }

    /**
     * Assign team members to project
     * @param projectId - Project ID
     * @param userIds - Array of user IDs
     * @returns Updated project
     */
    async assignProject(projectId: string, userIds: string[]): Promise<Project> {
        try {
            const response = await apiClient.put<Project>(`/projects/${projectId}/assign`, {
                user_ids: userIds,
            });
            return response.data;
        } catch (error) {
            console.error('[Project Service] Assign project failed:', error);
            throw error;
        }
    }

    /**
     * Delete project
     * @param projectId - Project ID
     */
    /**
     * Search projects by keyword (and optional filters)
     * Calls GET /projects/search?query=<term>&...
     * @param params - search parameters (query is required)
     * @returns Matching projects
     */
    async searchProjects(params: ProjectSearchParams): Promise<Project[]> {
        try {
            const response = await apiClient.get<Project[]>('/projects/search', {
                params,
            });
            return response.data;
        } catch (error) {
            console.error('[Project Service] Search projects failed:', error);
            throw error;
        }
    }

    async deleteProject(projectId: string): Promise<void> {
        try {
            await apiClient.delete(`/projects/${projectId}`);
        } catch (error) {
            console.error('[Project Service] Delete project failed:', error);
            throw error;
        }
    }
}

// Export singleton instance
export const projectService = new ProjectService();
export default projectService;
