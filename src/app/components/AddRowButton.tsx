import React, { useState, useEffect } from 'react';
import { Plus, X, Check } from 'lucide-react';
import { cn } from './ui/utils';
import { ProjectItem, Status, Priority } from '../types';
import { projectService } from '../../service/projectService';
import { userService } from '../../service/userService';
import { UserProfile } from '../../service/authService';

interface AddRowButtonProps {
    type: 'task' | 'project';
    defaultStatus?: Status;
    onAdd: (item: Omit<ProjectItem, 'id'>, metadata?: { project_id?: number; user_id?: number; manager_id?: number }) => void;
}

interface ProjectOption {
    id: number;
    name: string;
}

export function AddRowButton({ type, defaultStatus = 'To Do', onAdd }: AddRowButtonProps) {
    const [isAdding, setIsAdding] = useState(false);

    // ── Task fields ───────────────────────────────────────────────────────────
    const [taskTitle, setTaskTitle] = useState('');
    const [taskProjectId, setTaskProjectId] = useState('');
    const [taskAssigneeId, setTaskAssigneeId] = useState('');
    const [taskPriority, setTaskPriority] = useState<Priority>('MEDIUM');
    const [taskDescription, setTaskDescription] = useState('');

    // ── Project fields ────────────────────────────────────────────────────────
    const [projectName, setProjectName] = useState('');
    const [projectOwnerId, setProjectOwnerId] = useState('');
    const [projectPriority, setProjectPriority] = useState<Priority>('MEDIUM');
    const [projectStartDate, setProjectStartDate] = useState('');
    const [projectEndDate, setProjectEndDate] = useState('');
    const [projectDescription, setProjectDescription] = useState('');
    const [projectBudget, setProjectBudget] = useState<number>(0);

    // ── Dropdown data ─────────────────────────────────────────────────────────
    const [projects, setProjects] = useState<ProjectOption[]>([]);
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isAdding) fetchDropdownData();
    }, [isAdding]);

    const fetchDropdownData = async () => {
        try {
            setLoading(true);
            const [projectsData, usersData] = await Promise.all([
                projectService.getProjects(),
                userService.getUsers(),
            ]);
            setProjects(projectsData.map(p => ({ id: p.id, name: p.name })));
            setUsers(usersData);
        } catch (error) {
            console.error('[AddRowButton] Failed to fetch dropdown data:', error);
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setTaskTitle(''); setTaskProjectId(''); setTaskAssigneeId('');
        setTaskPriority('MEDIUM'); setTaskDescription('');
        setProjectName(''); setProjectOwnerId(''); setProjectPriority('MEDIUM');
        setProjectStartDate(''); setProjectEndDate(''); setProjectDescription(''); setProjectBudget(0);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (type === 'task') {
            if (!taskTitle.trim() || !taskProjectId) {
                alert('Task title and project are required');
                return;
            }
            onAdd(
                {
                    name: taskTitle.trim(),
                    description: taskDescription || '',
                    result: '',
                    issues: '',
                    assignee: null,
                    assignee_id: taskAssigneeId ? Number(taskAssigneeId) : undefined,
                    priority: taskPriority,            // already uppercase: 'HIGH' etc.
                    status: defaultStatus,
                    type: 'task',
                    taskId: undefined,
                },
                {
                    project_id: Number(taskProjectId),
                    user_id: taskAssigneeId ? Number(taskAssigneeId) : undefined,
                }
            );
        } else {
            if (!projectName.trim()) {
                alert('Project name is required');
                return;
            }
            onAdd(
                {
                    name: projectName.trim(),
                    description: projectDescription || '',
                    start_date: projectStartDate || null,
                    end_date: projectEndDate || null,
                    budget: projectBudget,
                    priority: projectPriority,          // already uppercase
                    status: defaultStatus,
                    type: 'project',
                    taskId: undefined,
                    owner_id: projectOwnerId ? Number(projectOwnerId) : undefined,
                },
                {
                    manager_id: projectOwnerId ? Number(projectOwnerId) : undefined,
                }
            );
        }

        resetForm();
        setIsAdding(false);
    };

    const handleCancel = () => { resetForm(); setIsAdding(false); };
    const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === 'Escape') handleCancel(); };

    const inputCls = "w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-background";
    const labelCls = "block text-xs font-medium text-muted-foreground mb-1";

    if (isAdding) {
        return (
            <div className="border-t border-border bg-accent/5 p-4">
                <form onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
                    <div className="flex items-start gap-2 mb-3">
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {type === 'task' ? (
                                <>
                                    {/* Task Title */}
                                    <div>
                                        <label className={labelCls}>Title *</label>
                                        <input className={inputCls} type="text" value={taskTitle}
                                            onChange={e => setTaskTitle(e.target.value)}
                                            placeholder="Enter task title..." autoFocus required />
                                    </div>

                                    {/* Project */}
                                    <div>
                                        <label className={labelCls}>Project *</label>
                                        <select className={inputCls} value={taskProjectId}
                                            onChange={e => setTaskProjectId(e.target.value)}
                                            required disabled={loading}>
                                            <option value="">Select project...</option>
                                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                        </select>
                                    </div>

                                    {/* Assignee */}
                                    <div>
                                        <label className={labelCls}>Assignee</label>
                                        <select className={inputCls} value={taskAssigneeId}
                                            onChange={e => setTaskAssigneeId(e.target.value)} disabled={loading}>
                                            <option value="">Select member...</option>
                                            {users.map(u => <option key={u.id} value={u.id}>{u.full_name}</option>)}
                                        </select>
                                    </div>

                                    {/* Priority */}
                                    <div>
                                        <label className={labelCls}>Priority</label>
                                        <select className={inputCls} value={taskPriority}
                                            onChange={e => setTaskPriority(e.target.value as Priority)}>
                                            <option value="LOW">Low</option>
                                            <option value="MEDIUM">Medium</option>
                                            <option value="HIGH">High</option>
                                            <option value="CRITICAL">Critical</option>
                                        </select>
                                    </div>

                                    {/* Description — full width */}
                                    <div className="md:col-span-2 lg:col-span-3">
                                        <label className={labelCls}>Description</label>
                                        <textarea className={cn(inputCls, "resize-none")} value={taskDescription}
                                            onChange={e => setTaskDescription(e.target.value)}
                                            placeholder="Add task description..." rows={2} />
                                    </div>
                                </>
                            ) : (
                                <>
                                    {/* Project Name */}
                                    <div>
                                        <label className={labelCls}>Project Name *</label>
                                        <input className={inputCls} type="text" value={projectName}
                                            onChange={e => setProjectName(e.target.value)}
                                            placeholder="Enter project name..." autoFocus required />
                                    </div>

                                    {/* Owner */}
                                    <div>
                                        <label className={labelCls}>Owner / Manager</label>
                                        <select className={inputCls} value={projectOwnerId}
                                            onChange={e => setProjectOwnerId(e.target.value)} disabled={loading}>
                                            <option value="">Select manager...</option>
                                            {users.map(u => <option key={u.id} value={u.id}>{u.full_name}</option>)}
                                        </select>
                                    </div>

                                    {/* Priority */}
                                    <div>
                                        <label className={labelCls}>Priority</label>
                                        <select className={inputCls} value={projectPriority}
                                            onChange={e => setProjectPriority(e.target.value as Priority)}>
                                            <option value="LOW">Low</option>
                                            <option value="MEDIUM">Medium</option>
                                            <option value="HIGH">High</option>
                                            <option value="CRITICAL">Critical</option>
                                        </select>
                                    </div>

                                    {/* Start Date */}
                                    <div>
                                        <label className={labelCls}>Start Date</label>
                                        <input className={inputCls} type="date" value={projectStartDate}
                                            onChange={e => setProjectStartDate(e.target.value)} />
                                    </div>

                                    {/* End Date */}
                                    <div>
                                        <label className={labelCls}>End Date</label>
                                        <input className={inputCls} type="date" value={projectEndDate}
                                            onChange={e => setProjectEndDate(e.target.value)} />
                                    </div>

                                    {/* Budget */}
                                    <div>
                                        <label className={labelCls}>Budget</label>
                                        <input className={inputCls} type="number" value={projectBudget}
                                            onChange={e => setProjectBudget(Number(e.target.value))}
                                            placeholder="0.00" step="0.01" min="0" />
                                    </div>

                                    {/* Description — full width */}
                                    <div className="md:col-span-2 lg:col-span-3">
                                        <label className={labelCls}>Description</label>
                                        <textarea className={cn(inputCls, "resize-none")} value={projectDescription}
                                            onChange={e => setProjectDescription(e.target.value)}
                                            placeholder="Add project description..." rows={2} />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button type="submit" disabled={loading}
                            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
                            <Check className="w-4 h-4" />
                            Add {type === 'task' ? 'Task' : 'Project'}
                        </button>
                        <button type="button" onClick={handleCancel}
                            className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors">
                            <X className="w-4 h-4" /> Cancel
                        </button>
                    </div>
                </form>
            </div>
        );
    }

    return (
        <div className="border-t border-dashed border-border/50 hover:bg-accent/10 transition-colors">
            <button onClick={() => setIsAdding(true)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-full px-4 py-3">
                <Plus className="w-4 h-4" />
                <span className="font-medium">Add {type === 'task' ? 'Task' : 'Project'}</span>
            </button>
        </div>
    );
}
