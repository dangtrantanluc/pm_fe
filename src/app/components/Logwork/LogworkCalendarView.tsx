import React, { useState } from 'react';
import { Calendar } from '../ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { format, isSameDay, startOfMonth, endOfMonth } from 'date-fns';
import { LogworkEntry } from '../../types/logwork.types';
import { cn } from '../ui/utils';

interface LogworkCalendarViewProps {
    entries: LogworkEntry[];
    onDateClick: (date: Date) => void;
}

export const LogworkCalendarView: React.FC<LogworkCalendarViewProps> = ({
    entries,
    onDateClick,
}) => {
    const [selectedMonth, setSelectedMonth] = useState(new Date());

    const getDateStatus = (date: Date): 'APPROVED' | 'PENDING' | 'REJECTED' | 'missing' => {
        const dateStr = format(date, 'yyyy-MM-dd');
        const dayEntries = entries.filter((entry) => entry.date === dateStr);

        if (dayEntries.length === 0) {
            // Only mark as missing if it's a weekday and in the past
            const isWeekday = date.getDay() !== 0 && date.getDay() !== 6;
            const isPast = date < new Date();
            return isWeekday && isPast ? 'missing' : 'APPROVED';
        }

        const hasApproved = dayEntries.some((e) => e.status === 'APPROVED');
        const hasPending = dayEntries.some((e) => e.status === 'PENDING');
        const hasRejected = dayEntries.some((e) => e.status === 'REJECTED');

        if (hasApproved) return 'APPROVED';
        if (hasPending) return 'PENDING';
        if (hasRejected) return 'REJECTED';
        return 'missing';
    };

    const getDayClassName = (date: Date) => {
        const status = getDateStatus(date);
        const baseClasses = 'relative';

        switch (status) {
            case 'APPROVED':
                return cn(baseClasses, 'after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:rounded-full after:bg-green-500');
            case 'PENDING':
                return cn(baseClasses, 'after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:rounded-full after:bg-yellow-500');
            case 'REJECTED':
                return cn(baseClasses, 'after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:rounded-full after:bg-red-500');
            case 'missing':
                return cn(baseClasses, 'after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:rounded-full after:bg-gray-400');
            default:
                return baseClasses;
        }
    };

    const monthStart = startOfMonth(selectedMonth);
    const monthEnd = endOfMonth(selectedMonth);

    const monthEntries = entries.filter((entry) => {
        const entryDate = new Date(entry.date);
        return entryDate >= monthStart && entryDate <= monthEnd;
    });

    const approvedCount = monthEntries.filter((e) => e.status === 'APPROVED').length;
    const pendingCount = monthEntries.filter((e) => e.status === 'PENDING').length;
    const rejectedCount = monthEntries.filter((e) => e.status === 'REJECTED').length;

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-green-600">{approvedCount}</div>
                        <p className="text-xs text-muted-foreground">Approved Logs</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
                        <p className="text-xs text-muted-foreground">Pending Logs</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-red-600">{rejectedCount}</div>
                        <p className="text-xs text-muted-foreground">Rejected Logs</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold">
                            {monthEntries.reduce((sum, e) => sum + e.duration, 0).toFixed(1)}h
                        </div>
                        <p className="text-xs text-muted-foreground">Total Hours</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Work Log Calendar</CardTitle>
                    <div className="flex gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className="text-muted-foreground">Approved</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                            <span className="text-muted-foreground">Pending</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500"></div>
                            <span className="text-muted-foreground">Rejected</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                            <span className="text-muted-foreground">Missing</span>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Calendar
                        mode="single"
                        selected={selectedMonth}
                        onSelect={(date) => date && onDateClick(date)}
                        month={selectedMonth}
                        onMonthChange={setSelectedMonth}
                        className="rounded-md border"
                        modifiers={{
                            approved: (date) => getDateStatus(date) === 'APPROVED',
                            pending: (date) => getDateStatus(date) === 'PENDING',
                            rejected: (date) => getDateStatus(date) === 'REJECTED',
                            missing: (date) => getDateStatus(date) === 'missing',
                        }}
                        modifiersClassNames={{
                            approved: getDayClassName(new Date()),
                            pending: getDayClassName(new Date()),
                            rejected: getDayClassName(new Date()),
                            missing: getDayClassName(new Date()),
                        }}
                    />
                </CardContent>
            </Card>
        </div>
    );
};
