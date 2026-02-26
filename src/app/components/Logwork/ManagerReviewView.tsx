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
import { Checkbox } from '../ui/checkbox';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Check, X, ChevronDown, ChevronRight } from 'lucide-react';
import { LogworkEntry } from '../../types/logwork.types';
import { format } from 'date-fns';
import { cn } from '../ui/utils';

interface ManagerReviewViewProps {
    entries: LogworkEntry[];
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
    onBulkApprove: (ids: string[]) => void;
    userRole?: string; // Used to conditionally show Cost column for CEO/BU_HEAD/ADMIN
}

export const ManagerReviewView: React.FC<ManagerReviewViewProps> = ({
    entries,
    onApprove,
    onReject,
    onBulkApprove,
    userRole,
}) => {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

    const showCost = (() => {
        const r = userRole?.toUpperCase();
        return r === 'CEO' || r === 'BU_HEAD' || r === 'BUHEAD' || r === 'ADMIN';
    })();

    const pendingEntries = entries.filter((e) => e.status === 'Pending');

    const toggleSelection = (id: string) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === pendingEntries.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(pendingEntries.map((e) => e.id));
        }
    };

    const toggleRowExpansion = (id: string) => {
        setExpandedRows((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const handleBulkApprove = () => {
        if (selectedIds.length > 0) {
            onBulkApprove(selectedIds);
            setSelectedIds([]);
        }
    };

    const handleBulkReject = () => {
        if (selectedIds.length > 0) {
            selectedIds.forEach((id) => onReject(id));
            setSelectedIds([]);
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
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle>Team Work Logs - Pending Approval</CardTitle>
                    <div className="flex gap-2">
                        <Button
                            onClick={handleBulkApprove}
                            disabled={selectedIds.length === 0}
                            className="bg-green-600 hover:bg-green-700"
                        >
                            <Check className="w-4 h-4 mr-2" />
                            Approve Selected ({selectedIds.length})
                        </Button>
                        <Button
                            onClick={handleBulkReject}
                            disabled={selectedIds.length === 0}
                            variant="destructive"
                        >
                            <X className="w-4 h-4 mr-2" />
                            Reject Selected ({selectedIds.length})
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {pendingEntries.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                        <Check className="w-12 h-12 mx-auto mb-4 text-green-500" />
                        <p className="text-lg font-medium">All caught up!</p>
                        <p className="text-sm">No pending work logs to review.</p>
                    </div>
                ) : (
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-12">
                                        <Checkbox
                                            checked={selectedIds.length === pendingEntries.length}
                                            onCheckedChange={toggleSelectAll}
                                        />
                                    </TableHead>
                                    <TableHead className="w-12"></TableHead>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Project</TableHead>
                                    <TableHead>Duration</TableHead>
                                    {showCost && (
                                        <TableHead className="font-bold text-primary">Cost</TableHead>
                                    )}
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pendingEntries.map((entry) => (
                                    <React.Fragment key={entry.id}>
                                        <TableRow className="cursor-pointer hover:bg-accent/50">
                                            <TableCell onClick={(e) => e.stopPropagation()}>
                                                <Checkbox
                                                    checked={selectedIds.includes(entry.id)}
                                                    onCheckedChange={() => toggleSelection(entry.id)}
                                                />
                                            </TableCell>
                                            <TableCell onClick={() => toggleRowExpansion(entry.id)}>
                                                {expandedRows.has(entry.id) ? (
                                                    <ChevronDown className="w-4 h-4" />
                                                ) : (
                                                    <ChevronRight className="w-4 h-4" />
                                                )}
                                            </TableCell>
                                            <TableCell onClick={() => toggleRowExpansion(entry.id)}>
                                                <div className="flex items-center gap-2">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarImage
                                                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.userName}`}
                                                        />
                                                        <AvatarFallback>{getInitials(entry.userName)}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="font-medium">{entry.userName}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell onClick={() => toggleRowExpansion(entry.id)}>
                                                {format(new Date(entry.date), 'MMM dd, yyyy')}
                                            </TableCell>
                                            <TableCell onClick={() => toggleRowExpansion(entry.id)}>
                                                {entry.projectName}
                                            </TableCell>
                                            <TableCell onClick={() => toggleRowExpansion(entry.id)}>
                                                <Badge variant="outline">{entry.duration}h</Badge>
                                            </TableCell>
                                            {showCost && (
                                                <TableCell>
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
                                                    <Button
                                                        size="sm"
                                                        onClick={() => onApprove(entry.id)}
                                                        className="bg-green-600 hover:bg-green-700"
                                                    >
                                                        <Check className="w-4 h-4 mr-1" />
                                                        Approve
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() => onReject(entry.id)}
                                                    >
                                                        <X className="w-4 h-4 mr-1" />
                                                        Reject
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                        {expandedRows.has(entry.id) && (
                                            <TableRow>
                                                <TableCell colSpan={showCost ? 8 : 7} className="bg-accent/20">
                                                    <div className="p-4 space-y-2">
                                                        <div>
                                                            <span className="font-semibold text-sm">Category:</span>
                                                            <span className="ml-2 text-sm">{entry.taskCategory}</span>
                                                        </div>
                                                        <div>
                                                            <span className="font-semibold text-sm">Description:</span>
                                                            <p className="mt-1 text-sm text-muted-foreground">
                                                                {entry.description}
                                                            </p>
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            Submitted: {format(new Date(entry.createdAt), 'PPpp')}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </React.Fragment>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
