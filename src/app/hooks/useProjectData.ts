import { useState, useEffect, useCallback } from 'react';
import { ProjectItem, Priority, Status, Assignee } from '../types';
import { projectService } from '../../service/projectService';
import { taskService } from '../../service/taskService';
import { userService } from '../../service/userService';

// ── helpers ─────────────────────────────────────────────────────────────────

function mapBackendStatus(raw: string): Status {
    switch (raw?.toUpperCase()) {
        case 'IN_PROGRESS':
        case 'IN PROGRESS': return 'In Progress';
        case 'DONE':
        case 'COMPLETED': return 'Done';
        case 'REVIEW': return 'Review';
        default: return 'To Do'; // TODO / PLANNED / unknown → To Do
    }
}

function mapBackendPriority(raw?: string): Priority {
    switch (raw?.toUpperCase()) {
        case 'CRITICAL': return 'CRITICAL';
        case 'HIGH': return 'HIGH';
        case 'LOW': return 'LOW';
        default: return 'MEDIUM';
    }
}

function mapFrontendStatus(s: Status): string {
    switch (s) {
        case 'In Progress': return 'IN_PROGRESS';
        case 'Done': return 'DONE';
        case 'Review': return 'REVIEW';
        default: return 'TODO';
    }
}

export function useProjectData() {
    const [items, setItems] = useState<ProjectItem[]>([]);
    const [availableUsers, setAvailableUsers] = useState<Assignee[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    // ── initial fetch ────────────────────────────────────────────────────────
    useEffect(() => {
        let mounted = true;

        const fetchData = async () => {
            try {
                setLoading(true);

                const [tasksData, projectsData, usersData] = await Promise.all([
                    taskService.getTasks(),
                    projectService.getProjects(),
                    userService.getUsers(),
                ]);

                if (!mounted) return;

                const mappedUsers: Assignee[] = usersData.map(u => ({
                    id: String(u.id),
                    name: u.full_name || 'Unknown',
                    avatar: undefined, // Add avatar logic if available in backend
                }));

                setAvailableUsers(mappedUsers);

                // Map tasks → ProjectItem
                // Task API: { id, title, assignee_id, status, priority, description, result, issues }
                const mappedTasks: ProjectItem[] = tasksData.map(task => {
                    const assignee = mappedUsers.find(u => u.id === String(task.assignee_id)) || null;
                    const project = projectsData.find(p => p.id === task.project_id);
                    return {
                        id: `TASK-${task.id}`,
                        taskId: String(task.id),
                        name: task.title || task.name || '',
                        status: mapBackendStatus(task.status),
                        priority: mapBackendPriority(task.priority),
                        description: task.description || '',
                        result: task.result || '',
                        issues: task.issues || '',
                        assignee_id: task.assignee_id,
                        assignee: assignee,
                        project_id: task.project_id,
                        projectName: project?.name || (task.project_id ? `Project #${task.project_id}` : undefined),
                        totalCost: (task as any).total_cost || 0,
                        type: 'task' as const,
                    };
                });

                // Map projects → ProjectItem
                // Project API: { id, name, owner_id, start_date, end_date, status, priority, description, budget }
                const mappedProjects: ProjectItem[] = projectsData.map(project => ({
                    id: `PRJ-${project.id}`,
                    taskId: String(project.id),
                    name: project.name,
                    status: mapBackendStatus(project.status || ''),
                    priority: mapBackendPriority(project.priority),
                    description: project.description || '',
                    start_date: project.start_date || null,
                    end_date: project.end_date || null,
                    budget: project.budget ?? 0,
                    owner_id: project.owner_id,
                    type: 'project' as const,
                }));

                setItems([...mappedTasks, ...mappedProjects]);
                setError(null);
            } catch (err: any) {
                if (!mounted) return;
                if (err.response?.status !== 401) setError(err as Error);
            } finally {
                if (mounted) setLoading(false);
            }
        };

        fetchData();
        return () => { mounted = false; };
    }, []);

    // ── addItem ──────────────────────────────────────────────────────────────
    const addItem = useCallback(async (
        item: Omit<ProjectItem, 'id'>,
        metadata?: { project_id?: number; user_id?: number; manager_id?: number }
    ) => {
        try {
            if (item.type === 'task') {
                const taskData = {
                    name: item.name,
                    title: item.name,                            // backend primary field
                    project_id: metadata?.project_id ?? 1,
                    user_id: metadata?.user_id,
                    priority: item.priority,                        // already uppercase: 'HIGH' etc.
                    status: mapFrontendStatus(item.status) as 'TODO' | 'IN_PROGRESS' | 'DONE' | 'REVIEW',
                    description: item.description || undefined,
                };

                const newTask = await taskService.createTask(taskData);

                const mapped: ProjectItem = {
                    id: `TASK-${newTask.id}`,
                    taskId: String(newTask.id),
                    name: newTask.title || newTask.name || item.name,
                    status: item.status,
                    priority: mapBackendPriority(newTask.priority),
                    description: newTask.description || '',
                    result: newTask.result || '',
                    issues: newTask.issues || '',
                    assignee_id: newTask.assignee_id,
                    type: 'task',
                };

                setItems((prev: ProjectItem[]) => [...prev, mapped]);
                return mapped;

            } else {
                // Project API: name, start_date, end_date, status, priority, description, budget, owner_id
                const backendData = {
                    name: item.name,
                    description: item.description,
                    start_date: item.start_date || new Date().toISOString().split('T')[0],
                    end_date: item.end_date || item.deadline || new Date().toISOString().split('T')[0],
                    status: (item.status === 'In Progress' ? 'IN_PROGRESS' :
                        item.status === 'Done' ? 'COMPLETED' :
                            item.status === 'Review' ? 'ON_HOLD' : 'PLANNED') as any,
                    budget: item.budget ?? item.totalCost ?? 0,
                    priority: item.priority as any,               // already uppercase
                    manager_id: metadata?.manager_id
                        ? Number(metadata.manager_id)
                        : undefined,
                };

                const newProject = await projectService.createProject(backendData);

                const mapped: ProjectItem = {
                    id: `PRJ-${newProject.id}`,
                    taskId: String(newProject.id),
                    name: newProject.name,
                    status: item.status,
                    priority: mapBackendPriority(newProject.priority),
                    description: newProject.description || '',
                    start_date: newProject.start_date || null,
                    end_date: newProject.end_date || null,
                    budget: newProject.budget ?? 0,
                    owner_id: newProject.owner_id,
                    type: 'project',
                };

                setItems((prev: ProjectItem[]) => [...prev, mapped]);
                return mapped;
            }
        } catch (err) {
            console.error('[useProjectData] addItem failed:', err);
            throw err;
        }
    }, []);

    // ── updateItem ───────────────────────────────────────────────────────────
    const updateItem = useCallback(async (id: string, updates: Partial<ProjectItem>) => {
        try {
            const item = items.find(i => i.id === id);
            if (!item) return;

            if (item.type === 'task') {
                const numericId = item.id.replace('TASK-', '');
                const payload: any = {};
                if (updates.name !== undefined) payload.title = updates.name;
                if (updates.description !== undefined) payload.description = updates.description;
                if (updates.result !== undefined) payload.result = updates.result;
                if (updates.issues !== undefined) payload.issues = updates.issues;
                if (updates.priority !== undefined) payload.priority = updates.priority; // uppercase
                if (updates.status !== undefined) payload.status = mapFrontendStatus(updates.status);
                if (updates.assignee_id !== undefined) payload.assignee_id = updates.assignee_id;

                await taskService.updateTask(Number(numericId), payload);

            } else {
                const projectId = item.id.replace('PRJ-', '');
                const payload: any = {};
                if (updates.name !== undefined) payload.name = updates.name;
                if (updates.description !== undefined) payload.description = updates.description;
                if (updates.start_date !== undefined) payload.start_date = updates.start_date;
                if (updates.end_date !== undefined) payload.end_date = updates.end_date;
                if (updates.budget !== undefined) payload.budget = updates.budget;
                if (updates.priority !== undefined) payload.priority = updates.priority; // uppercase
                if (updates.status !== undefined) {
                    payload.status = updates.status === 'In Progress' ? 'IN_PROGRESS' :
                        updates.status === 'Done' ? 'COMPLETED' :
                            updates.status === 'Review' ? 'ON_HOLD' : 'PLANNED';
                }

                await projectService.updateProject(projectId, payload);
            }

            setItems((prev: ProjectItem[]) => prev.map(i => i.id === id ? { ...i, ...updates } : i));
        } catch (err) {
            console.error('[useProjectData] updateItem failed:', err);
            throw err;
        }
    }, [items]);

    // ── deleteItem ───────────────────────────────────────────────────────────
    const deleteItem = useCallback(async (id: string) => {
        try {
            const item = items.find(i => i.id === id);
            if (!item) return;

            if (item.type === 'task') {
                await taskService.deleteTask(id.replace('TASK-', ''));
            } else {
                await projectService.deleteProject(id.replace('PRJ-', ''));
            }

            setItems((prev: ProjectItem[]) => prev.filter(i => i.id !== id));
        } catch (err) {
            console.error('[useProjectData] deleteItem failed:', err);
            throw err;
        }
    }, [items]);

    // ── duplicateItem ────────────────────────────────────────────────────────
    const duplicateItem = useCallback(async (id: string) => {
        const item = items.find(i => i.id === id);
        if (!item) return;
        try {
            // Strip the unique id / taskId so addItem creates a fresh record
            const { id: _id, taskId: _tid, ...rest } = item;
            await addItem({ ...rest, name: `${item.name} (Copy)` });
        } catch (err) {
            console.error('[useProjectData] duplicateItem failed:', err);
            throw err;
        }
    }, [items, addItem]);

    return { items, availableUsers, loading, error, addItem, updateItem, deleteItem, duplicateItem };
}
