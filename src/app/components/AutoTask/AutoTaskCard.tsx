import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Calendar, Clock, AlertCircle } from 'lucide-react';
import { AutoTask, TaskStatus } from '../../types/logwork.types';
import { format, isPast } from 'date-fns';
import { cn } from '../ui/utils';

interface AutoTaskCardProps {
    task: AutoTask;
    onStatusChange: (id: string, status: TaskStatus) => void;
}

export const AutoTaskCard: React.FC<AutoTaskCardProps> = ({ task, onStatusChange }) => {
    const isOverdue = isPast(new Date(task.dueDate)) && task.status !== 'Done';

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'High':
                return 'bg-red-100 text-red-700 border-red-300';
            case 'Medium':
                return 'bg-yellow-100 text-yellow-700 border-yellow-300';
            case 'Low':
                return 'bg-green-100 text-green-700 border-green-300';
            default:
                return 'bg-gray-100 text-gray-700 border-gray-300';
        }
    };

    const getStatusColor = (status: TaskStatus) => {
        switch (status) {
            case 'Done':
                return 'bg-green-50 text-green-700 border-green-200';
            case 'In Progress':
                return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'Blocked':
                return 'bg-red-50 text-red-700 border-red-200';
            default:
                return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase();
    };

    return (
        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-l-4 border-l-primary">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                            <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold">
                                AUTO
                            </Badge>
                            <Badge variant="outline" className={cn('font-medium', getPriorityColor(task.priority))}>
                                {task.priority}
                            </Badge>
                        </div>
                        <CardTitle className="text-lg">{task.name}</CardTitle>
                    </div>
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${task.assignedToName}`} />
                        <AvatarFallback>{getInitials(task.assignedToName)}</AvatarFallback>
                    </Avatar>
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-2">{task.description}</p>

                <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className={cn('font-medium', isOverdue && 'text-red-600')}>
                            {format(new Date(task.dueDate), 'MMM dd, yyyy')}
                        </span>
                        {isOverdue && <AlertCircle className="w-4 h-4 text-red-600 ml-1" />}
                    </div>
                    {task.recurrenceRule && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            <span className="text-xs">{task.recurrenceRule}</span>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-muted-foreground">{task.department}</span>
                    <Select
                        value={task.status}
                        onValueChange={(value) => onStatusChange(task.id, value as TaskStatus)}
                    >
                        <SelectTrigger className={cn('w-[140px] h-8 text-xs font-medium', getStatusColor(task.status))}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="To Do">To Do</SelectItem>
                            <SelectItem value="In Progress">In Progress</SelectItem>
                            <SelectItem value="Done">Done</SelectItem>
                            <SelectItem value="Blocked">Blocked</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>
    );
};
