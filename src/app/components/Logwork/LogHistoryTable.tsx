import React, { useState } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../ui/table';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Pencil, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { LogworkEntry, LogworkStatus } from '../../types/logwork.types';
import { format } from 'date-fns';
import { cn } from '../ui/utils';
import { formatDateSafe } from '../../utils/dateUtils';

interface LogHistoryTableProps {
    entries: LogworkEntry[];
    onEdit?: (entry: LogworkEntry) => void;
    onDelete?: (id: string) => void;
    userRole?: string; // Used to conditionally show Cost column for CEO/BU_HEAD/ADMIN
}

type SortField = 'date' | 'duration' | 'status';
type SortDirection = 'asc' | 'desc';

export const LogHistoryTable: React.FC<LogHistoryTableProps> = ({
    entries,
    onEdit,
    onDelete,
    userRole,
}) => {
    const [sortField, setSortField] = useState<SortField>('date');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

    const showCost = (() => {
        const r = userRole?.toUpperCase();
        return r === 'CEO' || r === 'BU_HEAD' || r === 'BUHEAD' || r === 'ADMIN';
    })();

    const getStatusBadgeVariant = (status: LogworkStatus) => {
        switch (status) {
            case 'APPROVED':
                return 'default'; // green
            case 'PENDING':
                return 'secondary'; // yellow
            case 'REJECTED':
                return 'destructive'; // red
            default:
                return 'outline';
        }
    };

    const getStatusColor = (status: LogworkStatus) => {
        switch (status) {
            case 'APPROVED':
                return 'text-green-600 bg-green-50 border-green-200';
            case 'PENDING':
                return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'REJECTED':
                return 'text-red-600 bg-red-50 border-red-200';
            default:
                return '';
        }
    };

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const sortedEntries = [...entries].sort((a, b) => {
        let comparison = 0;

        switch (sortField) {
            case 'date':
                comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
                break;
            case 'duration':
                comparison = a.duration - b.duration;
                break;
            case 'status':
                comparison = a.status.localeCompare(b.status);
                break;
        }

        return sortDirection === 'asc' ? comparison : -comparison;
    });

    const SortIcon = ({ field }: { field: SortField }) => {
        if (sortField !== field) return null;
        return sortDirection === 'asc' ? (
            <ChevronUp className="w-4 h-4 inline ml-1" />
        ) : (
            <ChevronDown className="w-4 h-4 inline ml-1" />
        );
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Work Log History</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead
                                    className="cursor-pointer hover:bg-accent"
                                    onClick={() => handleSort('date')}>
                                    Date <SortIcon field="date" />
                                </TableHead>
                                <TableHead>Project</TableHead>
                                <TableHead>Task Category</TableHead>
                                <TableHead
                                    className="cursor-pointer hover:bg-accent"
                                    onClick={() => handleSort('duration')}
                                >
                                    Duration <SortIcon field="duration" />
                                </TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead
                                    className="cursor-pointer hover:bg-accent"
                                    onClick={() => handleSort('status')}
                                >
                                    Status <SortIcon field="status" />
                                </TableHead>
                                {showCost && (
                                    <TableHead className="text-right font-bold text-primary">
                                        Cost
                                    </TableHead>
                                )}
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedEntries.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                                        No work logs found. Start by logging your first entry!
                                    </TableCell>
                                </TableRow>
                            ) : (
                                sortedEntries.map((entry) => (
                                    <TableRow key={entry.id}>
                                        <TableCell className="font-medium">
                                            {formatDateSafe(entry.date, 'MMM dd, yyyy')}
                                        </TableCell>
                                        <TableCell>{entry.projectName}</TableCell>
                                        <TableCell>
                                            <span className="text-sm text-muted-foreground">
                                                {entry.taskCategory}
                                            </span>
                                        </TableCell>
                                        <TableCell>{entry.duration}h</TableCell>
                                        <TableCell className="max-w-xs truncate">
                                            {entry.description}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={getStatusBadgeVariant(entry.status)}
                                                className={cn('font-medium', getStatusColor(entry.status))}
                                            >
                                                {entry.status}
                                            </Badge>
                                        </TableCell>
                                        {showCost && (
                                            <TableCell className="text-right">
                                                <span className="font-mono font-semibold text-primary">
                                                    {entry.cost != null
                                                        ? `$${entry.cost.toLocaleString()}`
                                                        : entry.costPerHour != null
                                                            ? `$${(entry.duration * entry.costPerHour).toLocaleString()}`
                                                            : <span className="text-muted-foreground text-xs">N/A</span>
                                                    }
                                                </span>
                                            </TableCell>
                                        )}
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                {entry.status === 'PENDING' && onEdit && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => onEdit(entry)}
                                                        className="h-8 w-8 p-0"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                )}
                                                {entry.status === 'PENDING' && onDelete && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => onDelete(entry.id)}
                                                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                )}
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
    );
};
