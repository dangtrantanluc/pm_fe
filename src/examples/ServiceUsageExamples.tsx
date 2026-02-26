import React, { useEffect, useState } from 'react';
import { useFetch, useMutation, getErrorMessage } from '../hooks/useApi';
import logworkService, { LogworkFormData } from '../service/logworkService';
import { QuickLogModal } from '../components/Logwork/QuickLogModal';
import { LogHistoryTable } from '../components/Logwork/LogHistoryTable';
import { Button } from '../components/ui/button';

// ============================================================================
// Example 1: Using useFetch Hook
// ============================================================================

export const LogworkExample: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Fetch logs with automatic loading/error handling
    const {
        data: logs,
        loading,
        error,
        refetch,
    } = useFetch({
        fetchFn: () => logworkService.getLogs(),
        immediate: true, // Fetch on mount
        onSuccess: (data) => {
            console.log(`Loaded ${data.length} logs`);
        },
        onError: (error) => {
            console.error('Failed to load logs:', error);
        },
    });

    // Create log mutation
    const {
        mutate: createLog,
        loading: creating,
        error: createError,
    } = useMutation({
        mutationFn: (data: LogworkFormData) => logworkService.createLog(data),
        onSuccess: (data) => {
            console.log('Log created:', data);
            setIsModalOpen(false);
            refetch(); // Refresh the list
        },
        onError: (error) => {
            console.error('Failed to create log:', error);
        },
    });

    // Handle form submission
    const handleSubmit = async (formData: LogworkFormData) => {
        await createLog(formData);
    };

    // Render loading state
    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    // Render error state
    if (error) {
        return (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <h3 className="text-red-800 font-semibold">Error Loading Logs</h3>
                <p className="text-red-600 text-sm mt-1">{getErrorMessage(error)}</p>
                <Button onClick={refetch} className="mt-2" size="sm">
                    Retry
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">My Work Logs</h2>
                <Button onClick={() => setIsModalOpen(true)}>Log Work</Button>
            </div>

            {createError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-600">
                    {getErrorMessage(createError)}
                </div>
            )}

            <LogHistoryTable
                entries={logs || []}
                onEdit={(id) => console.log('Edit', id)}
                onDelete={(id) => console.log('Delete', id)}
            />

            <QuickLogModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleSubmit}
            />
        </div>
    );
};

// ============================================================================
// Example 2: Manager Approval with Role-Based Logic
// ============================================================================

import { authService } from '../service/authService';

export const ManagerReviewExample: React.FC = () => {
    const user = authService.getCachedUser();

    // Only managers can access this
    if (!authService.hasAnyRole(['manager', 'admin'])) {
        return (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
                <p className="text-yellow-800">You do not have permission to view this page.</p>
            </div>
        );
    }

    // Fetch team logs (automatically uses /logworks/team endpoint)
    const { data: teamLogs, loading, refetch } = useFetch({
        fetchFn: () => logworkService.getLogs({ status: 'Pending' }),
        immediate: true,
    });

    // Approve log mutation
    const { mutate: approveLog, loading: approving } = useMutation({
        mutationFn: (logId: string) => logworkService.approveLog(logId),
        onSuccess: () => {
            console.log('Log approved');
            refetch();
        },
    });

    // Reject log mutation
    const { mutate: rejectLog, loading: rejecting } = useMutation({
        mutationFn: (logId: string) => logworkService.rejectLog(logId),
        onSuccess: () => {
            console.log('Log rejected');
            refetch();
        },
    });

    if (loading) {
        return <div>Loading team logs...</div>;
    }

    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-bold">Team Review ({teamLogs?.length || 0} pending)</h2>

            {teamLogs?.map((log) => (
                <div key={log.id} className="p-4 border rounded">
                    <p className="font-semibold">{log.user_name}</p>
                    <p className="text-sm text-muted-foreground">{log.description}</p>
                    <div className="flex gap-2 mt-2">
                        <Button
                            onClick={() => approveLog(log.id)}
                            disabled={approving}
                            size="sm"
                            variant="default"
                        >
                            Approve
                        </Button>
                        <Button
                            onClick={() => rejectLog(log.id)}
                            disabled={rejecting}
                            size="sm"
                            variant="destructive"
                        >
                            Reject
                        </Button>
                    </div>
                </div>
            ))}
        </div>
    );
};

// ============================================================================
// Example 3: Auto-Task Status Update
// ============================================================================

import taskService from '../service/taskService';

export const AutoTaskExample: React.FC = () => {
    const { data: tasks, loading, refetch } = useFetch({
        fetchFn: () => taskService.getTasks({ status: 'To Do' }),
        immediate: true,
    });

    const { mutate: updateStatus } = useMutation({
        mutationFn: ({ taskId, status }: { taskId: string; status: any }) =>
            taskService.updateStatus(taskId, status),
        onSuccess: () => {
            refetch();
        },
    });

    if (loading) return <div>Loading tasks...</div>;

    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-bold">My Tasks</h2>

            {tasks?.map((task) => (
                <div key={task.id} className="p-4 border rounded">
                    <div className="flex items-center gap-2">
                        {task.is_auto && (
                            <span className="px-2 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold rounded">
                                AUTO
                            </span>
                        )}
                        <h3 className="font-semibold">{task.name}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{task.description}</p>

                    <select
                        value={task.status}
                        onChange={(e) =>
                            updateStatus({ taskId: task.id, status: e.target.value as any })
                        }
                        className="mt-2 px-3 py-1 border rounded"
                    >
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Done">Done</option>
                        <option value="Blocked">Blocked</option>
                    </select>
                </div>
            ))}
        </div>
    );
};

// ============================================================================
// Example 4: Dashboard with Multiple API Calls
// ============================================================================

import dashboardService from '../service/dashboardService';

export const DashboardExample: React.FC = () => {
    // Fetch multiple endpoints in parallel
    const { data: overview, loading: loadingOverview } = useFetch({
        fetchFn: () => dashboardService.getOverview(),
        immediate: true,
    });

    const { data: projectCosts, loading: loadingCosts } = useFetch({
        fetchFn: () => dashboardService.getProjectCosts(),
        immediate: true,
    });

    const { data: productivity, loading: loadingProductivity } = useFetch({
        fetchFn: () => dashboardService.getEmployeeProductivity(),
        immediate: true,
    });

    const loading = loadingOverview || loadingCosts || loadingProductivity;

    if (loading) {
        return <div>Loading dashboard...</div>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Dashboard</h1>

            {/* Overview Stats */}
            <div className="grid grid-cols-4 gap-4">
                <div className="p-4 bg-card border rounded">
                    <p className="text-sm text-muted-foreground">Active Projects</p>
                    <p className="text-2xl font-bold">{overview?.active_projects}</p>
                </div>
                <div className="p-4 bg-card border rounded">
                    <p className="text-sm text-muted-foreground">Tasks Completed</p>
                    <p className="text-2xl font-bold">{overview?.tasks_completed}</p>
                </div>
                <div className="p-4 bg-card border rounded">
                    <p className="text-sm text-muted-foreground">Total Cost</p>
                    <p className="text-2xl font-bold">${overview?.total_cost}</p>
                </div>
                <div className="p-4 bg-card border rounded">
                    <p className="text-sm text-muted-foreground">Pending Issues</p>
                    <p className="text-2xl font-bold">{overview?.pending_issues}</p>
                </div>
            </div>

            {/* Project Costs */}
            <div>
                <h2 className="text-xl font-bold mb-4">Project Costs</h2>
                <div className="space-y-2">
                    {projectCosts?.map((project) => (
                        <div key={project.project_id} className="flex justify-between p-3 border rounded">
                            <span>{project.project_name}</span>
                            <span className="font-semibold">${project.total_cost}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Employee Productivity */}
            <div>
                <h2 className="text-xl font-bold mb-4">Employee Productivity</h2>
                <div className="space-y-2">
                    {productivity?.map((emp) => (
                        <div key={emp.user_id} className="flex justify-between p-3 border rounded">
                            <span>{emp.user_name}</span>
                            <span className="text-sm">
                                {emp.tasks_completed} tasks • {emp.hours_logged}h logged
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
