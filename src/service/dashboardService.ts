import apiClient from '../lib/axios';

export interface DashboardOverview {
    active_projects: number;
    tasks_completed: number;
    total_cost: number;
    pending_issues: number;
}

export interface ProjectCost {
    project_id: string;
    project_name: string;
    total_cost: number;
}

export interface EmployeeProductivity {
    user_id: string;
    user_name: string;
    tasks_completed: number;
    hours_logged: number;
    productivity_score: number;
}

class DashboardService {
    /**
     * Get dashboard overview statistics
     * @returns Dashboard overview
     */
    async getOverview(): Promise<DashboardOverview> {
        try {
            const response = await apiClient.get<DashboardOverview>('/dashboard/overview');
            return response.data;
        } catch (error) {
            console.error('[Dashboard Service] Get overview failed:', error);
            throw error;
        }
    }

    /**
     * Get project costs
     * @returns Array of project costs
     */
    async getProjectCosts(): Promise<ProjectCost[]> {
        try {
            const response = await apiClient.get<ProjectCost[]>('/dashboard/project-costs');
            return response.data;
        } catch (error) {
            console.error('[Dashboard Service] Get project costs failed:', error);
            throw error;
        }
    }

    /**
     * Get employee productivity
     * @returns Array of employee productivity
     */
    async getEmployeeProductivity(): Promise<EmployeeProductivity[]> {
        try {
            const response = await apiClient.get<EmployeeProductivity[]>('/dashboard/employee-productivity');
            return response.data;
        } catch (error) {
            console.error('[Dashboard Service] Get employee productivity failed:', error);
            throw error;
        }
    }
}

// Export singleton instance
export const dashboardService = new DashboardService();
export default dashboardService;
