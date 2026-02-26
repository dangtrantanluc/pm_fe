import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../ui/table';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Plus, Pencil, Trash2, Clock } from 'lucide-react';
import { AutoTaskRule, RecurrenceType, TaskPriority } from '../../types/logwork.types';
import { cn } from '../ui/utils';

// Departments - TODO: Fetch from backend API
const departments = [
    'Engineering',
    'DevOps',
    'Design',
    'Product',
    'HR',
    'Marketing',
    'Sales',
    'Support',
];

interface AutoTaskConfigFormProps {
    rules: AutoTaskRule[];
    onAddRule: (rule: Omit<AutoTaskRule, 'id' | 'createdAt' | 'updatedAt'>) => void;
    onUpdateRule: (id: string, updates: Partial<AutoTaskRule>) => void;
    onDeleteRule: (id: string) => void;
    onToggleActive: (id: string) => void;
}

export const AutoTaskConfigForm: React.FC<AutoTaskConfigFormProps> = ({
    rules,
    onAddRule,
    onUpdateRule,
    onDeleteRule,
    onToggleActive,
}) => {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formData, setFormData] = useState({
        taskName: '',
        taskDescription: '',
        targetDepartment: '',
        recurrence: 'daily' as RecurrenceType,
        dayOfWeek: 1,
        dayOfMonth: 1,
        time: '09:00',
        priority: 'Medium' as TaskPriority,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const newRule: Omit<AutoTaskRule, 'id' | 'createdAt' | 'updatedAt'> = {
            taskName: formData.taskName,
            taskDescription: formData.taskDescription,
            targetDepartment: formData.targetDepartment,
            recurrence: formData.recurrence,
            dayOfWeek: formData.recurrence === 'weekly' ? formData.dayOfWeek : undefined,
            dayOfMonth: formData.recurrence === 'monthly' ? formData.dayOfMonth : undefined,
            time: formData.time,
            priority: formData.priority,
            isActive: true,
        };

        onAddRule(newRule);
        setIsFormOpen(false);
        setFormData({
            taskName: '',
            taskDescription: '',
            targetDepartment: '',
            recurrence: 'daily',
            dayOfWeek: 1,
            dayOfMonth: 1,
            time: '09:00',
            priority: 'Medium',
        });
    };

    const getRecurrenceDisplay = (rule: AutoTaskRule) => {
        switch (rule.recurrence) {
            case 'daily':
                return `Daily at ${rule.time}`;
            case 'weekly':
                const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                return `Every ${days[rule.dayOfWeek || 0]} at ${rule.time}`;
            case 'monthly':
                return `Every ${rule.dayOfMonth}${getOrdinalSuffix(rule.dayOfMonth || 1)} at ${rule.time}`;
            default:
                return 'Unknown';
        }
    };

    const getOrdinalSuffix = (day: number) => {
        if (day > 3 && day < 21) return 'th';
        switch (day % 10) {
            case 1: return 'st';
            case 2: return 'nd';
            case 3: return 'rd';
            default: return 'th';
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Auto-Task Configuration</CardTitle>
                            <p className="text-sm text-muted-foreground mt-1">
                                Create rules to automatically assign recurring tasks
                            </p>
                        </div>
                        <Button onClick={() => setIsFormOpen(!isFormOpen)} className="gap-2">
                            <Plus className="w-4 h-4" />
                            New Rule
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {isFormOpen && (
                        <form onSubmit={handleSubmit} className="space-y-4 mb-6 p-4 border rounded-lg bg-accent/20">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="taskName">Task Name *</Label>
                                    <Input
                                        id="taskName"
                                        value={formData.taskName}
                                        onChange={(e) => setFormData({ ...formData, taskName: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="department">Target Department *</Label>
                                    <Select
                                        value={formData.targetDepartment}
                                        onValueChange={(value) => setFormData({ ...formData, targetDepartment: value })}
                                        required
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select department" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {departments.map((dept) => (
                                                <SelectItem key={dept} value={dept}>
                                                    {dept}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="recurrence">Recurrence *</Label>
                                    <Select
                                        value={formData.recurrence}
                                        onValueChange={(value) => setFormData({ ...formData, recurrence: value as RecurrenceType })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="daily">Daily</SelectItem>
                                            <SelectItem value="weekly">Weekly</SelectItem>
                                            <SelectItem value="monthly">Monthly</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {formData.recurrence === 'weekly' && (
                                    <div className="space-y-2">
                                        <Label htmlFor="dayOfWeek">Day of Week</Label>
                                        <Select
                                            value={formData.dayOfWeek.toString()}
                                            onValueChange={(value) => setFormData({ ...formData, dayOfWeek: parseInt(value) })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="0">Sunday</SelectItem>
                                                <SelectItem value="1">Monday</SelectItem>
                                                <SelectItem value="2">Tuesday</SelectItem>
                                                <SelectItem value="3">Wednesday</SelectItem>
                                                <SelectItem value="4">Thursday</SelectItem>
                                                <SelectItem value="5">Friday</SelectItem>
                                                <SelectItem value="6">Saturday</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}

                                {formData.recurrence === 'monthly' && (
                                    <div className="space-y-2">
                                        <Label htmlFor="dayOfMonth">Day of Month</Label>
                                        <Input
                                            id="dayOfMonth"
                                            type="number"
                                            min="1"
                                            max="31"
                                            value={formData.dayOfMonth}
                                            onChange={(e) => setFormData({ ...formData, dayOfMonth: parseInt(e.target.value) })}
                                        />
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <Label htmlFor="time">Time</Label>
                                    <Input
                                        id="time"
                                        type="time"
                                        value={formData.time}
                                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="priority">Priority</Label>
                                    <Select
                                        value={formData.priority}
                                        onValueChange={(value) => setFormData({ ...formData, priority: value as TaskPriority })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="High">High</SelectItem>
                                            <SelectItem value="Medium">Medium</SelectItem>
                                            <SelectItem value="Low">Low</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={formData.taskDescription}
                                    onChange={(e) => setFormData({ ...formData, taskDescription: e.target.value })}
                                    placeholder="Describe the task..."
                                />
                            </div>

                            <div className="flex gap-2">
                                <Button type="submit">Create Rule</Button>
                                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    )}

                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Active</TableHead>
                                    <TableHead>Task Name</TableHead>
                                    <TableHead>Department</TableHead>
                                    <TableHead>Recurrence</TableHead>
                                    <TableHead>Priority</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rules.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                            No auto-task rules configured. Create your first rule to get started!
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    rules.map((rule) => (
                                        <TableRow key={rule.id}>
                                            <TableCell>
                                                <Switch
                                                    checked={rule.isActive}
                                                    onCheckedChange={() => onToggleActive(rule.id)}
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium">{rule.taskName}</TableCell>
                                            <TableCell>{rule.targetDepartment}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1 text-sm">
                                                    <Clock className="w-3 h-3" />
                                                    {getRecurrenceDisplay(rule)}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={rule.priority === 'High' ? 'destructive' : 'outline'}>
                                                    {rule.priority}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => onDeleteRule(rule.id)}
                                                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
