import { useState, useCallback, useEffect } from 'react';
import { LogworkEntry, LogworkFormData, LogworkStats, TeamMemberLogStatus } from '../types/logwork.types';
import { logworkService } from '../../service/useLogwork';
import { taskService } from '../../service/taskService';
import { projectService } from '../../service/projectService';

export const useLogwork = () => {
    const [entries, setEntries] = useState<LogworkEntry[]>([]);
    const [stats, setStats] = useState<LogworkStats | null>(null);
    const [teamStatus, setTeamStatus] = useState<TeamMemberLogStatus[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    // Fetch logwork data on mount
    useEffect(() => {
        const fetchLogworkData = async () => {
            try {
                setLoading(true);

                // Fetch logs, stats, tasks, and projects in parallel
                const [entriesData, statsData, tasks, projects] = await Promise.all([
                    logworkService.getLogs(),
                    logworkService.getStats(),
                    taskService.getTasks(),
                    projectService.getProjects()
                ]);

                // Map backend LogWork model to frontend LogworkEntry type
                const mappedEntries = entriesData.map(entry => {
                    const task = tasks.find(t => t.id === entry.task_id);
                    const project = projects.find(p => p.id === (task?.project_id || entry.project_id));

                    return {
                        id: String(entry.id),
                        userId: String(entry.user_id),
                        userName: 'Unknown User', // Not in LogWork model; can join via user_id if needed
                        date: entry.work_date,    // Correct field: work_date (NOT activity_date)
                        duration: entry.hours,
                        projectId: String(entry.project_id),
                        projectName: project?.name || 'Unknown Project',
                        taskId: String(entry.task_id),
                        taskCategory: task?.title || 'General', // Use title (NOT name)
                        description: entry.description || '',
                        status: entry.status as any,
                        createdAt: entry.created_at,
                        updatedAt: entry.created_at, // LogWork has no updated_at; use created_at
                        reviewedBy: entry.approver_id ? String(entry.approver_id) : undefined, // approver_id (NOT reviewed_by)
                        costPerHour: entry.cost_per_hour_snapshot,
                        totalCost: entry.total_cost_snapshot,
                    };
                });

                const mappedStats = {
                    totalHoursThisMonth: statsData.total_hours_this_month,
                    totalCostThisMonth: statsData.total_cost_this_month,
                    targetHours: statsData.target_hours,
                    approvedLogs: statsData.approved_logs,
                    pendingApprovals: statsData.pending_approvals,
                    rejectedLogs: statsData.rejected_logs,
                };


                setEntries(mappedEntries);
                setStats(mappedStats);
                setError(null);
            } catch (err) {
                console.error('[useLogwork] Failed to fetch logwork data:', err);
                setError(err as Error);
            } finally {
                setLoading(false);
            }
        };

        fetchLogworkData();
    }, []);

    const addLogEntry = useCallback(async (formData: LogworkFormData) => {
        try {
            const backendData = {
                date: typeof formData.date === 'string' ? formData.date : (formData.date as Date).toISOString().split('T')[0],
                duration: formData.duration,
                project_id: formData.projectId,
                task_id: formData.taskId,
                description: formData.description,
            };

            // Build payload matching LogWorkRequest DTO: { task_id, hours, work_date, description }
            const requestPayload = {
                task_id: Number(formData.taskId),
                hours: formData.duration,
                work_date: typeof formData.date === 'string'
                    ? formData.date
                    : (formData.date as Date).toISOString().split('T')[0],
                description: formData.description,
            };

            const newEntry = await logworkService.createLog(requestPayload as any);

            const mappedEntry: LogworkEntry = {
                id: String(newEntry.id),
                userId: String(newEntry.user_id),
                userName: 'Unknown User',
                date: newEntry.work_date,
                duration: newEntry.hours,
                projectId: String(newEntry.project_id || formData.projectId),
                projectName: 'Project',
                taskId: String(newEntry.task_id),
                taskCategory: '',
                description: newEntry.description || '',
                status: newEntry.status as any,
                createdAt: newEntry.created_at,
                updatedAt: newEntry.created_at,
            };

            setEntries((prev) => [mappedEntry, ...prev]);

            // Update stats
            if (stats) {
                setStats((prev) => prev ? ({
                    ...prev,
                    totalHoursThisMonth: prev.totalHoursThisMonth + formData.duration,
                    pendingApprovals: prev.pendingApprovals + 1,
                }) : null);
            }

            return mappedEntry;

        } catch (err) {
            console.error('[useLogwork] Failed to add log entry:', err);
            throw err;
        }
    }, [stats]);

    const updateLogEntry = useCallback(async (id: string, updates: Partial<LogworkEntry>) => {
        try {
            const backendUpdates: any = {};
            if (updates.date) backendUpdates.date = updates.date;
            if (updates.duration) backendUpdates.duration = updates.duration;
            if (updates.projectId) backendUpdates.project_id = updates.projectId;
            if (updates.taskCategory) backendUpdates.task_category = updates.taskCategory;
            if (updates.description) backendUpdates.description = updates.description;

            await logworkService.updateLog(id, backendUpdates);

            setEntries((prev) =>
                prev.map((entry) =>
                    entry.id === id
                        ? { ...entry, ...updates, updatedAt: new Date().toISOString() }
                        : entry
                )
            );
        } catch (err) {
            console.error('[useLogwork] Failed to update log entry:', err);
            throw err;
        }
    }, []);

    const deleteLogEntry = useCallback(async (id: string) => {
        const entry = entries.find((e) => e.id === id);
        if (entry && entry.status === 'PENDING') {
            try {
                await logworkService.deleteLog(id);

                setEntries((prev) => prev.filter((e) => e.id !== id));

                // Update stats
                if (stats) {
                    setStats((prev) => prev ? ({
                        ...prev,
                        totalHoursThisMonth: prev.totalHoursThisMonth - entry.duration,
                        pendingApprovals: prev.pendingApprovals - 1,
                    }) : null);
                }
            } catch (err) {
                console.error('[useLogwork] Failed to delete log entry:', err);
                throw err;
            }
        }
    }, [entries, stats]);


    const approveLogEntry = useCallback(async (id: string, reviewerId: string) => {
        try {
            await logworkService.approveLog(id);

            setEntries((prev) =>
                prev.map((entry) =>
                    entry.id === id
                        ? {
                            ...entry,
                            status: 'APPROVED' as const,
                            reviewedBy: reviewerId,
                            reviewedAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                        }
                        : entry
                )
            );


            if (stats) {
                setStats((prev) => prev ? ({
                    ...prev,
                    pendingApprovals: prev.pendingApprovals - 1,
                    approvedLogs: prev.approvedLogs + 1,
                }) : null);
            }
        } catch (err) {
            console.error('[useLogwork] Failed to approve log entry:', err);
            throw err;
        }
    }, [stats]);

    const rejectLogEntry = useCallback(async (id: string, reviewerId: string) => {
        try {
            await logworkService.rejectLog(id);

            setEntries((prev) =>
                prev.map((entry) =>
                    entry.id === id
                        ? {
                            ...entry,
                            status: 'REJECTED' as const,
                            reviewedBy: reviewerId,
                            reviewedAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                        }
                        : entry
                )
            );


            if (stats) {
                setStats((prev) => prev ? ({
                    ...prev,
                    pendingApprovals: prev.pendingApprovals - 1,
                    rejectedLogs: prev.rejectedLogs + 1,
                }) : null);
            }
        } catch (err) {
            console.error('[useLogwork] Failed to reject log entry:', err);
            throw err;
        }
    }, [stats]);

    const bulkApprove = useCallback(async (ids: string[], reviewerId: string) => {
        try {
            await logworkService.bulkApprove(ids);
            ids.forEach((id) => approveLogEntry(id, reviewerId));
        } catch (err) {
            console.error('[useLogwork] Failed to bulk approve:', err);
            throw err;
        }
    }, [approveLogEntry]);

    const getEntriesByUser = useCallback((userId: string) => {
        return entries.filter((entry) => entry.userId === userId);
    }, [entries]);

    const getPendingEntries = useCallback(() => {
        return entries.filter((entry) => entry.status === 'PENDING');
    }, [entries]);


    const getEntriesByDateRange = useCallback((startDate: string, endDate: string) => {
        return entries.filter(
            (entry) => entry.date >= startDate && entry.date <= endDate
        );
    }, [entries]);

    return {
        entries,
        stats,
        teamStatus,
        loading,
        error,
        addLogEntry,
        updateLogEntry,
        deleteLogEntry,
        approveLogEntry,
        rejectLogEntry,
        bulkApprove,
        getEntriesByUser,
        getPendingEntries,
        getEntriesByDateRange,
    };
};
