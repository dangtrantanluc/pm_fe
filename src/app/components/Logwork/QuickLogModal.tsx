import React, { useState, useEffect, useCallback } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../ui/select';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { CalendarIcon, AlertCircle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../ui/utils';
import { LogworkFormData } from '../../types/logwork.types';
import { useLanguage } from '../../context/LanguageContext';
import { projectService, Project } from '../../../service/projectService';
import { taskService, AutoTask } from '../../../service/taskService';

interface QuickLogModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: LogworkFormData) => void;
    initialDate?: Date;
}

const INITIAL_FORM: LogworkFormData = {
    date: new Date(),
    duration: 0,
    projectId: '',
    taskId: '',
    taskName: '',
    description: '',
};

export const QuickLogModal: React.FC<QuickLogModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    initialDate,
}) => {
    const { t } = useLanguage();

    // Form state
    const [formData, setFormData] = useState<LogworkFormData>({
        ...INITIAL_FORM,
        date: initialDate || new Date(),
    });
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('17:00');
    const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

    // API state
    const [projects, setProjects] = useState<Project[]>([]);
    const [tasks, setTasks] = useState<AutoTask[]>([]);
    const [loadingProjects, setLoadingProjects] = useState(false);
    const [loadingTasks, setLoadingTasks] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);

    // Compute duration from start/end times
    const computeDuration = useCallback((start: string, end: string): number => {
        const [sh, sm] = start.split(':').map(Number);
        const [eh, em] = end.split(':').map(Number);
        const diff = (eh * 60 + em) - (sh * 60 + sm);
        return diff > 0 ? Math.round((diff / 60) * 10) / 10 : 0;
    }, []);

    // Fetch projects when modal opens
    useEffect(() => {
        if (!isOpen) return;
        const fetchProjects = async () => {
            setLoadingProjects(true);
            setApiError(null);
            try {
                const data = await projectService.getProjects();
                setProjects(data);
            } catch (err: any) {
                console.error('[QuickLogModal] Fetch projects failed:', err);
                setApiError('Không thể tải danh sách dự án. Vui lòng thử lại.');
            } finally {
                setLoadingProjects(false);
            }
        };
        fetchProjects();
    }, [isOpen]);

    // Fetch tasks when project changes
    const handleProjectChange = useCallback(async (projectId: string) => {
        setFormData(prev => ({ ...prev, projectId, taskId: '', taskName: '' }));
        setTasks([]);
        setApiError(null);

        if (!projectId) return;

        setLoadingTasks(true);
        try {
            const data = await taskService.getTasksByProject(projectId);
            setTasks(data);
        } catch (err: any) {
            console.error('[QuickLogModal] Fetch tasks failed:', err);
            setApiError('Không thể tải danh sách task. Vui lòng thử lại.');
        } finally {
            setLoadingTasks(false);
        }
    }, []);

    // Handle time change
    const handleTimeChange = useCallback((field: 'start' | 'end', value: string) => {
        if (field === 'start') {
            setStartTime(value);
            const duration = computeDuration(value, endTime);
            setFormData(prev => ({ ...prev, duration }));
        } else {
            setEndTime(value);
            const duration = computeDuration(startTime, value);
            setFormData(prev => ({ ...prev, duration }));
        }
    }, [startTime, endTime, computeDuration]);

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.projectId) {
            newErrors.projectId = 'Vui lòng chọn dự án';
        }
        if (!formData.taskId) {
            newErrors.taskId = 'Vui lòng chọn task';
        }
        if (formData.duration <= 0) {
            newErrors.time = 'Thời gian kết thúc phải sau thời gian bắt đầu';
        }
        if (formData.duration > 24) {
            newErrors.time = 'Thời gian làm việc không được vượt quá 24 giờ';
        }
        if (!formData.description.trim()) {
            newErrors.description = 'Vui lòng nhập mô tả công việc';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validateForm()) {
            onSubmit(formData);
            handleClose();
        }
    };

    const handleClose = () => {
        setFormData({ ...INITIAL_FORM, date: new Date() });
        setStartTime('09:00');
        setEndTime('17:00');
        setErrors({});
        setTasks([]);
        setApiError(null);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[520px]">
                <DialogHeader>
                    <DialogTitle className="text-xl">Log Công Việc</DialogTitle>
                    <DialogDescription>
                        Chọn dự án, task và nhập thời gian làm việc
                    </DialogDescription>
                </DialogHeader>

                {/* API Error Alert */}
                {apiError && (
                    <div className="flex items-start gap-2 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{apiError}</span>
                    </div>
                )}

                <div className="grid gap-4 py-2">
                    {/* Date Picker */}
                    <div className="grid gap-2">
                        <Label htmlFor="date">Ngày làm việc</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className={cn(
                                        'justify-start text-left font-normal',
                                        !formData.date && 'text-muted-foreground'
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {formData.date ? format(formData.date, 'dd/MM/yyyy') : <span>Chọn ngày</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar
                                    mode="single"
                                    selected={formData.date}
                                    onSelect={(date) => date && setFormData({ ...formData, date })}
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                    </div>

                    {/* Project Dropdown */}
                    <div className="grid gap-2">
                        <Label htmlFor="project">
                            Dự án
                            {loadingProjects && (
                                <Loader2 className="ml-2 inline h-3 w-3 animate-spin text-muted-foreground" />
                            )}
                        </Label>
                        <Select
                            value={formData.projectId}
                            onValueChange={handleProjectChange}
                            disabled={loadingProjects}
                        >
                            <SelectTrigger className={errors.projectId ? 'border-destructive' : ''}>
                                <SelectValue placeholder={loadingProjects ? 'Đang tải dự án...' : 'Chọn dự án'} />
                            </SelectTrigger>
                            <SelectContent>
                                {projects.length === 0 && !loadingProjects && (
                                    <div className="px-3 py-2 text-sm text-muted-foreground">
                                        Không có dự án nào
                                    </div>
                                )}
                                {projects.map((project) => (
                                    <SelectItem key={project.id} value={String(project.id)}>
                                        {project.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.projectId && (
                            <p className="text-sm text-destructive">{errors.projectId}</p>
                        )}
                    </div>

                    {/* Task Dropdown */}
                    <div className="grid gap-2">
                        <Label htmlFor="task">
                            Task
                            {loadingTasks && (
                                <Loader2 className="ml-2 inline h-3 w-3 animate-spin text-muted-foreground" />
                            )}
                        </Label>
                        <Select
                            value={formData.taskId}
                            onValueChange={(value) => {
                                const selectedTask = tasks.find(t => String(t.id) === value);
                                setFormData(prev => ({
                                    ...prev,
                                    taskId: value,
                                    taskName: selectedTask?.title || '',
                                }));
                            }}
                            disabled={!formData.projectId || loadingTasks}
                        >
                            <SelectTrigger className={errors.taskId ? 'border-destructive' : ''}>
                                <SelectValue
                                    placeholder={
                                        !formData.projectId
                                            ? 'Chọn dự án trước'
                                            : loadingTasks
                                                ? 'Đang tải task...'
                                                : 'Chọn task'
                                    }
                                />
                            </SelectTrigger>
                            <SelectContent>
                                {tasks.length === 0 && !loadingTasks && formData.projectId && (
                                    <div className="px-3 py-2 text-sm text-muted-foreground">
                                        Không có task nào cho dự án này
                                    </div>
                                )}
                                {tasks.map((task) => (
                                    <SelectItem key={task.id} value={String(task.id)}>
                                        <div className="flex items-center gap-2">
                                            <span>{task.title || task.name}</span>
                                            <span className={cn(
                                                'text-xs px-1.5 py-0.5 rounded font-medium',
                                                task.priority === 'HIGH' || task.priority === 'CRITICAL'
                                                    ? 'bg-red-100 text-red-700'
                                                    : task.priority === 'MEDIUM'
                                                        ? 'bg-yellow-100 text-yellow-700'
                                                        : 'bg-green-100 text-green-700'
                                            )}>
                                                {task.priority}
                                            </span>
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.taskId && (
                            <p className="text-sm text-destructive">{errors.taskId}</p>
                        )}
                    </div>

                    {/* Start Time / End Time */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="grid gap-2">
                            <Label htmlFor="start-time">Giờ bắt đầu</Label>
                            <Input
                                id="start-time"
                                type="time"
                                value={startTime}
                                onChange={(e) => handleTimeChange('start', e.target.value)}
                                className={errors.time ? 'border-destructive' : ''}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="end-time">Giờ kết thúc</Label>
                            <Input
                                id="end-time"
                                type="time"
                                value={endTime}
                                onChange={(e) => handleTimeChange('end', e.target.value)}
                                className={errors.time ? 'border-destructive' : ''}
                            />
                        </div>
                    </div>
                    {errors.time && (
                        <p className="text-sm text-destructive">{errors.time}</p>
                    )}

                    {/* Duration display (computed) */}
                    {formData.duration > 0 && (
                        <div className="rounded-md bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                            ⏱ Tổng thời gian: <span className="font-semibold text-foreground">{formData.duration} giờ</span>
                        </div>
                    )}

                    {/* Description */}
                    <div className="grid gap-2">
                        <Label htmlFor="description">Mô tả công việc</Label>
                        <Textarea
                            id="description"
                            placeholder="Mô tả ngắn gọn công việc đã thực hiện..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className={cn('min-h-[80px]', errors.description && 'border-destructive')}
                        />
                        {errors.description && (
                            <p className="text-sm text-destructive">{errors.description}</p>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose}>
                        Hủy
                    </Button>
                    <Button onClick={handleSubmit} disabled={loadingProjects || loadingTasks}>
                        Lưu Worklog
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
