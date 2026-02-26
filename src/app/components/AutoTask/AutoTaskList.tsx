import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../ui/select';
import { Filter, Grid3x3, List } from 'lucide-react';
import { AutoTask, TaskStatus, TaskPriority } from '../../types/logwork.types';
import { AutoTaskCard } from './AutoTaskCard';
import { cn } from '../ui/utils';

interface AutoTaskListProps {
    tasks: AutoTask[];
    onStatusChange: (id: string, status: TaskStatus) => void;
}

type ViewMode = 'grid' | 'list';
type FilterStatus = 'all' | TaskStatus;
type FilterPriority = 'all' | TaskPriority;

export const AutoTaskList: React.FC<AutoTaskListProps> = ({ tasks, onStatusChange }) => {
    const [viewMode, setViewMode] = useState<ViewMode>('grid');
    const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
    const [filterPriority, setFilterPriority] = useState<FilterPriority>('all');

    const filteredTasks = tasks.filter((task) => {
        if (filterStatus !== 'all' && task.status !== filterStatus) return false;
        if (filterPriority !== 'all' && task.priority !== filterPriority) return false;
        return true;
    });

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Automated Tasks</CardTitle>
                        <div className="flex items-center gap-2">
                            <Select
                                value={filterStatus}
                                onValueChange={(value) => setFilterStatus(value as FilterStatus)}
                            >
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="To Do">To Do</SelectItem>
                                    <SelectItem value="In Progress">In Progress</SelectItem>
                                    <SelectItem value="Done">Done</SelectItem>
                                    <SelectItem value="Blocked">Blocked</SelectItem>
                                </SelectContent>
                            </Select>

                            <Select
                                value={filterPriority}
                                onValueChange={(value) => setFilterPriority(value as FilterPriority)}
                            >
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Priority</SelectItem>
                                    <SelectItem value="High">High</SelectItem>
                                    <SelectItem value="Medium">Medium</SelectItem>
                                    <SelectItem value="Low">Low</SelectItem>
                                </SelectContent>
                            </Select>

                            <div className="flex border rounded-md">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setViewMode('grid')}
                                    className={cn(
                                        'rounded-r-none',
                                        viewMode === 'grid' && 'bg-accent'
                                    )}
                                >
                                    <Grid3x3 className="w-4 h-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setViewMode('list')}
                                    className={cn(
                                        'rounded-l-none',
                                        viewMode === 'list' && 'bg-accent'
                                    )}
                                >
                                    <List className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''} found
                    </p>
                </CardHeader>
                <CardContent>
                    {filteredTasks.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <Filter className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p className="text-lg font-medium">No tasks found</p>
                            <p className="text-sm">Try adjusting your filters</p>
                        </div>
                    ) : (
                        <div
                            className={cn(
                                viewMode === 'grid'
                                    ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
                                    : 'flex flex-col gap-4'
                            )}
                        >
                            {filteredTasks.map((task) => (
                                <AutoTaskCard key={task.id} task={task} onStatusChange={onStatusChange} />
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};
