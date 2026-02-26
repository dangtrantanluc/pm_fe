import apiClient from '../lib/axios';
import { authService } from './authService';

// ============================================================================
// Logwork Service: Role-Aware API Calls
// ============================================================================

/**
 * Matches backend LogWork DB model (model/log_work.py)
 * Returned by GET /log-work and POST /log-work responses
 */
export interface LogworkEntry {
    // --- Core fields (exact backend field names) ---
    id: number;
    task_id: number;
    user_id: number;
    project_id: number;     // Direct FK to projects table

    hours: number;          // Numeric(8,2)
    work_date: string;      // DB column: work_date (ISO date string, NOT 'activity_date')
    description?: string;

    // Cost snapshot fields (captured at time of logging)
    cost_per_hour_snapshot?: number;
    total_cost_snapshot?: number;

    // Approval workflow
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    approver_id?: number;   // DB column: approver_id (NOT 'reviewed_by')

    created_at: string;

    // --- Legacy alias (backend @property for compat) ---
    activity_date?: string; // alias → work_date
}

/**
 * Matches backend LogWorkRequest DTO (model/dto/log_work_request.py)
 * Used when POSTing to POST /log-work
 */
export interface LogworkFormData {
    task_id: number;        // Required: int FK
    hours: number;          // Required: float
    work_date: string;      // Required: ISO date string (YYYY-MM-DD)
    description?: string;
}

export interface LogworkStats {
    total_hours_this_month: number;
    total_cost_this_month?: number;  // Added: backend now returns this
    target_hours: number;
    approved_logs: number;
    pending_approvals: number;
    rejected_logs: number;
}

export interface LogworkFilters {
    start_date?: string;
    end_date?: string;
    status?: 'PENDING' | 'APPROVED' | 'REJECTED';
    user_id?: number;
}



class LogworkService {
    /**
     * Get logwork entries (role-aware)
     * - Employee: GET /logworks/me
     * - Manager: GET /logworks/team
     * @param filters - Optional filters
     * @returns Array of logwork entries
     */
    async getLogs(filters?: LogworkFilters): Promise<LogworkEntry[]> {
        try {
            const user = authService.getCachedUser();

            // Determine endpoint based on role
            const endpoint = user?.role === 'CEO' || user?.role === 'ADMIN' || user?.role === 'BU_HEAD'
                ? '/log-work'
                : '/log-work';

            const response = await apiClient.get<LogworkEntry[]>(endpoint, {
                params: filters,
            });

            return response.data;
        } catch (error) {
            console.error('[Logwork Service] Get logs failed:', error);
            throw error;
        }
    }

    /**
     * Get logwork statistics
     * @returns Logwork stats
     */
    async getStats(): Promise<LogworkStats> {
        try {
            const response = await apiClient.get<LogworkStats>('/log-work/stats');
            return response.data;
        } catch (error) {
            console.error('[Logwork Service] Get stats failed:', error);
            throw error;
        }
    }

    /**
     * Create new logwork entry
     * @param data - Logwork form data
     * @returns Created logwork entry
     */
    async createLog(data: LogworkFormData): Promise<LogworkEntry> {
        try {
            const response = await apiClient.post<LogworkEntry>('/log-work', data);
            return response.data;
        } catch (error) {
            console.error('[Logwork Service] Create log failed:', error);
            throw error;
        }
    }

    /**
     * Update logwork entry
     * @param logworkId - Logwork ID
     * @param data - Updated data
     * @returns Updated logwork entry
     */
    async updateLog(logworkId: string, data: Partial<LogworkFormData>): Promise<LogworkEntry> {
        try {
            const response = await apiClient.patch<LogworkEntry>(`/log-work/${logworkId}/status`, data);
            return response.data;
        } catch (error) {
            console.error('[Logwork Service] Update log failed:', error);
            throw error;
        }
    }

    /**
     * Delete logwork entry
     * @param logworkId - Logwork ID
     */
    async deleteLog(logworkId: string): Promise<void> {
        try {
            await apiClient.delete(`/log-work/${logworkId}`);
        } catch (error) {
            console.error('[Logwork Service] Delete log failed:', error);
            throw error;
        }
    }

    /**
     * Approve logwork entry (Manager only)
     * @param logworkId - Logwork ID
     * @returns Updated logwork entry
     */
    async approveLog(logworkId: string): Promise<LogworkEntry> {
        try {
            const response = await apiClient.put<LogworkEntry>(`/log-work/${logworkId}/approve`);
            return response.data;
        } catch (error) {
            console.error('[Logwork Service] Approve log failed:', error);
            throw error;
        }
    }

    /**
     * Reject logwork entry (Manager only)
     * @param logworkId - Logwork ID
     * @param reason - Rejection reason
     * @returns Updated logwork entry
     */
    async rejectLog(logworkId: string, reason?: string): Promise<LogworkEntry> {
        try {
            const response = await apiClient.put<LogworkEntry>(`/logwork/${logworkId}/reject`, {
                reason,
            });
            return response.data;
        } catch (error) {
            console.error('[Logwork Service] Reject log failed:', error);
            throw error;
        }
    }

    /**
     * Bulk approve logwork entries (Manager only)
     * @param logworkIds - Array of logwork IDs
     */
    async bulkApprove(logworkIds: string[]): Promise<void> {
        try {
            await apiClient.post('/logwork/bulk-approve', { logwork_ids: logworkIds });
        } catch (error) {
            console.error('[Logwork Service] Bulk approve failed:', error);
            throw error;
        }
    }

    /**
     * Get team member status (Manager only)
     * @returns Array of team member status
     */
    async getTeamStatus(logworkId: string): Promise<any[]> {
        try {
            const response = await apiClient.get(`/logwork/${logworkId}/status`);
            return response.data;
        } catch (error) {
            console.error('[Logwork Service] Get team status failed:', error);
            throw error;
        }
    }
}

// Export singleton instance
export const logworkService = new LogworkService();
export default logworkService;
