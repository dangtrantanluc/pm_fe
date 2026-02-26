import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { projectService } from '../service/projectService';
import { userService } from '../service/userService';
import { UserProfile } from '../service/authService';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  mode: 'task' | 'project' | null;
}

interface ProjectOption {
  id: number;
  name: string;
}

export const CreateTaskModal = ({ isOpen, mode, onClose, onSubmit }: CreateTaskModalProps) => {
  // ── Task form state ───────────────────────────────────────────────────────
  const [taskTitle, setTaskTitle] = useState('');
  const [taskProjectId, setTaskProjectId] = useState<number | ''>('');
  const [taskAssigneeId, setTaskAssigneeId] = useState<number | ''>('');
  const [taskPriority, setTaskPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('MEDIUM');
  const [taskStatus, setTaskStatus] = useState<'TODO' | 'IN_PROGRESS' | 'DONE' | 'REVIEW'>('TODO');
  const [taskDescription, setTaskDescription] = useState('');

  // ── Project form state ────────────────────────────────────────────────────
  const [projectName, setProjectName] = useState('');
  const [projectStartDate, setProjectStartDate] = useState('');
  const [projectEndDate, setProjectEndDate] = useState('');
  const [projectPriority, setProjectPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('MEDIUM');
  const [projectStatus, setProjectStatus] = useState<'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD' | 'CANCELED'>('PLANNED');
  const [projectDescription, setProjectDescription] = useState('');
  const [projectOwnerId, setProjectOwnerId] = useState<number | ''>('');
  const [projectBudget, setProjectBudget] = useState<number>(0);

  // ── Dropdown data ─────────────────────────────────────────────────────────
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) fetchDropdownData();
  }, [isOpen]);

  const fetchDropdownData = async () => {
    try {
      setLoading(true);
      const [projectsData, usersData] = await Promise.all([
        projectService.getProjects(),
        userService.getUsers(),
      ]);
      setProjects(projectsData.map(p => ({ id: p.id, name: p.name })));
      setUsers(usersData);
    } catch (err) {
      console.error('[CreateTaskModal] Failed to fetch dropdown data:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTaskTitle(''); setTaskProjectId(''); setTaskAssigneeId('');
    setTaskPriority('MEDIUM'); setTaskStatus('TODO'); setTaskDescription('');
    setProjectName(''); setProjectStartDate(''); setProjectEndDate('');
    setProjectPriority('MEDIUM'); setProjectStatus('PLANNED');
    setProjectDescription(''); setProjectOwnerId(''); setProjectBudget(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'task') {
      onSubmit({
        title: taskTitle,
        name: taskTitle,                        // compat alias
        project_id: Number(taskProjectId),
        assignee_id: taskAssigneeId ? Number(taskAssigneeId) : undefined,
        user_id: taskAssigneeId ? Number(taskAssigneeId) : undefined, // compat
        priority: taskPriority,                     // uppercase: 'HIGH' etc.
        status: taskStatus,                       // backend enum: 'TODO' etc.
        description: taskDescription || undefined,
      });
    } else if (mode === 'project') {
      onSubmit({
        name: projectName,
        start_date: projectStartDate || undefined,
        end_date: projectEndDate || undefined,
        priority: projectPriority,
        status: projectStatus,
        description: projectDescription || undefined,
        owner_id: projectOwnerId ? Number(projectOwnerId) : undefined,
        manager_id: projectOwnerId ? Number(projectOwnerId) : undefined, // compat
        budget: projectBudget,
      });
    }

    resetForm();
    onClose();
  };

  const handleClose = () => { resetForm(); onClose(); };

  if (!isOpen) return null;

  const inputCls = "w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-background";
  const labelCls = "block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm px-0 sm:px-4"
      onClick={handleClose}
    >
      <div
        className="bg-background w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] sm:max-h-[85vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <h3 className="text-base font-bold">{mode === 'task' ? 'Create New Task' : 'Create New Project'}</h3>
          <button className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md" onClick={handleClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="modal-body overflow-y-auto flex-1">
            {mode === 'task' ? (
              <>
                {/* Title */}
                <div className="form-group">
                  <label className={labelCls}>Title *</label>
                  <input className={inputCls} type="text" placeholder="e.g. Design homepage hero section"
                    value={taskTitle} onChange={e => setTaskTitle(e.target.value)} required />
                </div>

                {/* Project */}
                <div className="form-group">
                  <label className={labelCls}>Project *</label>
                  <select className={inputCls} value={taskProjectId}
                    onChange={e => setTaskProjectId(e.target.value ? Number(e.target.value) : '')}
                    required disabled={loading}>
                    <option value="">Select project...</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>

                <div className="form-row">
                  {/* Assignee */}
                  <div className="form-group">
                    <label className={labelCls}>Assignee</label>
                    <select className={inputCls} value={taskAssigneeId}
                      onChange={e => setTaskAssigneeId(e.target.value ? Number(e.target.value) : '')}
                      disabled={loading}>
                      <option value="">Select member...</option>
                      {users.map(u => <option key={u.id} value={u.id}>{u.full_name}</option>)}
                    </select>
                  </div>

                  {/* Priority */}
                  <div className="form-group">
                    <label className={labelCls}>Priority</label>
                    <select className={inputCls} value={taskPriority}
                      onChange={e => setTaskPriority(e.target.value as any)}>
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="CRITICAL">Critical</option>
                    </select>
                  </div>
                </div>

                {/* Status */}
                <div className="form-group">
                  <label className={labelCls}>Status</label>
                  <select className={inputCls} value={taskStatus}
                    onChange={e => setTaskStatus(e.target.value as any)}>
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="REVIEW">Review</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>

                {/* Description */}
                <div className="form-group">
                  <label className={labelCls}>Description</label>
                  <textarea className={inputCls} placeholder="Add more details..." rows={3}
                    value={taskDescription} onChange={e => setTaskDescription(e.target.value)} />
                </div>
              </>
            ) : (
              <>
                {/* Project Name */}
                <div className="form-group">
                  <label className={labelCls}>Project Name *</label>
                  <input className={inputCls} type="text" placeholder="e.g. Website Redesign"
                    value={projectName} onChange={e => setProjectName(e.target.value)} required />
                </div>

                {/* Owner / Manager */}
                <div className="form-group">
                  <label className={labelCls}>Owner / Manager</label>
                  <select className={inputCls} value={projectOwnerId}
                    onChange={e => setProjectOwnerId(e.target.value ? Number(e.target.value) : '')}
                    disabled={loading}>
                    <option value="">Select manager...</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.full_name}</option>)}
                  </select>
                </div>

                <div className="form-row">
                  {/* Start Date */}
                  <div className="form-group">
                    <label className={labelCls}>Start Date</label>
                    <input className={inputCls} type="date"
                      value={projectStartDate} onChange={e => setProjectStartDate(e.target.value)} />
                  </div>

                  {/* End Date */}
                  <div className="form-group">
                    <label className={labelCls}>End Date</label>
                    <input className={inputCls} type="date"
                      value={projectEndDate} onChange={e => setProjectEndDate(e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  {/* Priority */}
                  <div className="form-group">
                    <label className={labelCls}>Priority</label>
                    <select className={inputCls} value={projectPriority}
                      onChange={e => setProjectPriority(e.target.value as any)}>
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="CRITICAL">Critical</option>
                    </select>
                  </div>

                  {/* Status */}
                  <div className="form-group">
                    <label className={labelCls}>Status</label>
                    <select className={inputCls} value={projectStatus}
                      onChange={e => setProjectStatus(e.target.value as any)}>
                      <option value="PLANNED">Planned</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="ON_HOLD">On Hold</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELED">Canceled</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div className="form-group">
                  <label className={labelCls}>Description</label>
                  <textarea className={inputCls} placeholder="Add project description..." rows={3}
                    value={projectDescription} onChange={e => setProjectDescription(e.target.value)} />
                </div>

                {/* Budget */}
                <div className="form-group">
                  <label className={labelCls}>Budget</label>
                  <input className={inputCls} type="number" placeholder="0.00" step="0.01" min="0"
                    value={projectBudget} onChange={e => setProjectBudget(Number(e.target.value))} />
                </div>
              </>
            )}
          </div>

          <div className="modal-footer shrink-0">
            <button type="button" className="btn-secondary" onClick={handleClose}>Cancel</button>
            <button type="submit" className="btn-create" disabled={loading}>
              {mode === 'task' ? 'Create Task' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};