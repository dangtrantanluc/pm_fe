import { useState, useEffect, useCallback } from "react";
import { taskService, AutoTask } from "./taskService";

export function useTask() {
    const [taskData, setTaskData] = useState<AutoTask[] | AutoTask | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    // Fetch all tasks on mount
    useEffect(() => {
        const fetchTaskData = async () => {
            try {
                setLoading(true);
                const data = await taskService.getTasks();
                setTaskData(data);
                setError(null);
            } catch (err) {
                console.error("[useTask] Failed to fetch tasks:", err);
                setError(err as Error);
            } finally {
                setLoading(false);
            }
        };
        fetchTaskData();
    }, []);

    // Create task
    const createTask = useCallback(async (task: Partial<AutoTask>) => {
        try {
            setLoading(true);
            const newTask = await taskService.createTask(task);
            // If taskData is array, add to it
            if (Array.isArray(taskData)) {
                setTaskData(prev => [...(prev as AutoTask[]), newTask]);
            } else {
                setTaskData(newTask);
            }
            return newTask;
        } catch (err) {
            console.error("[useTask] Failed to create task:", err);
            setError(err as Error);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [taskData]);

    // Update task
    const updateTask = useCallback(async (taskId: number, updates: Partial<AutoTask>) => {
        try {
            setLoading(true);
            const updatedTask = await taskService.updateTask(taskId, updates);

            if (Array.isArray(taskData)) {
                setTaskData(prev => (prev as AutoTask[]).map(t => t.id === taskId ? updatedTask : t));
            } else {
                setTaskData(updatedTask);
            }
            return updatedTask;
        } catch (err) {
            console.error("[useTask] Failed to update task:", err);
            setError(err as Error);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [taskData]);

    // Get task by ID
    const getTaskById = useCallback(async (taskId: string) => {
        try {
            setLoading(true);
            const task = await taskService.getTaskById(taskId);
            setTaskData(task);
            return task;
        } catch (err) {
            console.error("[useTask] Failed to get task:", err);
            setError(err as Error);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        taskData,
        loading,
        error,
        createTask,
        updateTask,
        getTaskById
    };
}
