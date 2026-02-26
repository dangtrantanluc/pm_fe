import { useState, useCallback, useEffect } from 'react';
import { AutoTask, AutoTaskRule, TaskStatus } from '../types/logwork.types';
import { AutoTask as BackendAutoTask } from '../../service/taskService';
import { taskService } from '../../service/taskService';

export const useAutoTask = () => {
    const [tasks, setTasks] = useState<AutoTask[]>([]);
    const [rules, setRules] = useState<AutoTaskRule[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    // Fetch tasks on mount
    useEffect(() => {
        let mounted = true;

        const fetchTasks = async () => {
            try {
                setLoading(true);
                const data = await taskService.getTasks();

                if (!mounted) return;

                // Map backend task directly — fields now match
                const mappedTasks: AutoTask[] = data.map(task => ({
                    id: String(task.id),
                    name: task.title || task.name || '',
                    description: task.description || '',
                    dueDate: task.created_at, // No deadline in backend; fallback to created_at
                    priority: task.priority as any,
                    assignedTo: task.assignee_id ? String(task.assignee_id) : '',
                    assignedToName: '',
                    department: '',
                    isAuto: false,
                    status: task.status as any,
                    createdAt: task.created_at,
                    updatedAt: task.updated_at,
                }));
                setTasks(mappedTasks);
                setError(null);
            } catch (err: any) {
                if (!mounted) return;

                console.error('[useAutoTask] Failed to fetch tasks:', err);

                // Don't set error state for 401s as they are handled by axios interceptor
                if (err.response?.status !== 401) {
                    setError(err as Error);
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        fetchTasks();

        return () => {
            mounted = false;
        };
    }, []);

    const updateTaskStatus = useCallback(async (id: string, status: TaskStatus) => {
        try {
            // Optimistic update
            setTasks((prev) =>
                prev.map((task) =>
                    task.id === id
                        ? { ...task, status, updatedAt: new Date().toISOString() }
                        : task
                )
            );

            // Map frontend status to backend enum
            const statusMap: Record<TaskStatus, 'TODO' | 'IN_PROGRESS' | 'DONE' | 'REVIEW'> = {
                'To Do': 'TODO',
                'In Progress': 'IN_PROGRESS',
                'Done': 'DONE',
                'Blocked': 'REVIEW', // Map Blocked → REVIEW (closest backend equivalent)
            };

            // Call backend with mapped status
            await taskService.updateStatus(id, statusMap[status]);
        } catch (err) {
            console.error('[useAutoTask] Failed to update task status:', err);
            // Revert optimistic update by refetching
            try {
                const data = await taskService.getTasks();
                const mappedTasks: AutoTask[] = data.map(task => ({
                    id: String(task.id),
                    name: task.title || task.name || '',
                    description: task.description || '',
                    dueDate: task.created_at,
                    priority: task.priority as any,
                    assignedTo: task.assignee_id ? String(task.assignee_id) : '',
                    assignedToName: '',
                    department: '',
                    isAuto: false,
                    status: task.status as any,
                    createdAt: task.created_at,
                    updatedAt: task.updated_at,
                }));
                setTasks(mappedTasks);
            } catch (fetchErr) {
                console.error('[useAutoTask] Failed to revert task status:', fetchErr);
            }
            throw err;
        }
    }, []);

    const getTasksByUser = useCallback((userId: string) => {
        return tasks.filter((task) => task.assignedTo === userId);
    }, [tasks]);

    const getOverdueTasks = useCallback(() => {
        const now = new Date();
        return tasks.filter(
            (task) => new Date(task.dueDate) < now && task.status !== 'Done'
        );
    }, [tasks]);

    const getTasksByPriority = useCallback((priority: string) => {
        return tasks.filter((task) => task.priority === priority);
    }, [tasks]);

    const getTasksByStatus = useCallback((status: TaskStatus) => {
        return tasks.filter((task) => task.status === status);
    }, [tasks]);

    const addRule = useCallback((rule: Omit<AutoTaskRule, 'id' | 'createdAt' | 'updatedAt'>) => {
        const newRule: AutoTaskRule = {
            ...rule,
            id: `rule-${Date.now()}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        setRules((prev) => [...prev, newRule]);
        return newRule;
    }, []);

    const updateRule = useCallback((id: string, updates: Partial<AutoTaskRule>) => {
        setRules((prev) =>
            prev.map((rule) =>
                rule.id === id
                    ? { ...rule, ...updates, updatedAt: new Date().toISOString() }
                    : rule
            )
        );
    }, []);

    const deleteRule = useCallback((id: string) => {
        setRules((prev) => prev.filter((rule) => rule.id !== id));
    }, []);

    const toggleRuleActive = useCallback((id: string) => {
        setRules((prev) =>
            prev.map((rule) =>
                rule.id === id
                    ? { ...rule, isActive: !rule.isActive, updatedAt: new Date().toISOString() }
                    : rule
            )
        );
    }, []);

    const getActiveRules = useCallback(() => {
        return rules.filter((rule) => rule.isActive);
    }, [rules]);

    return {
        tasks,
        rules,
        loading,
        error,
        updateTaskStatus,
        getTasksByUser,
        getOverdueTasks,
        getTasksByPriority,
        getTasksByStatus,
        addRule,
        updateRule,
        deleteRule,
        toggleRuleActive,
        getActiveRules,
    };
};
