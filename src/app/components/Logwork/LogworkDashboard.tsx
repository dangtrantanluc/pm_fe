import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Plus } from 'lucide-react';
import { QuickLogModal } from './QuickLogModal';
import { LogworkCalendarView } from './LogworkCalendarView';
import { LogHistoryTable } from './LogHistoryTable';
import { ManagerReviewView } from './ManagerReviewView';
import { useLogwork } from '../../hooks/useLogwork';
import { LogworkFormData } from '../../types/logwork.types';

interface LogworkDashboardProps {
    userRole?: string; // Accepts real backend roles: 'CEO', 'BU_HEAD', 'ADMIN', 'EMPLOYEE'
}

export const LogworkDashboard: React.FC<LogworkDashboardProps> = ({
    userRole,
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>();
    const {
        entries,
        addLogEntry,
        deleteLogEntry,
        approveLogEntry,
        rejectLogEntry,
        bulkApprove,
        getEntriesByUser,
    } = useLogwork();

    const handleDateClick = (date: Date) => {
        setSelectedDate(date);
        setIsModalOpen(true);
    };

    const handleSubmitLog = (data: LogworkFormData) => {
        addLogEntry(data);
    };

    const handleApprove = (id: string) => {
        approveLogEntry(id, 'manager-001'); // In real app, get from auth context
    };

    const handleReject = (id: string) => {
        rejectLogEntry(id, 'manager-001'); // In real app, get from auth context
    };

    const handleBulkApprove = (ids: string[]) => {
        bulkApprove(ids, 'manager-001'); // In real app, get from auth context
    };

    // In real app, filter by current user
    const userEntries = entries; // getEntriesByUser('user-001');

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Worklog</h1>
                    <p className="text-muted-foreground">Theo dõi và quản lý giờ làm việc của bạn</p>
                </div>
                <Button onClick={() => setIsModalOpen(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    Log Work
                </Button>
            </div>

            <Tabs defaultValue="history" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="history">My Logs</TabsTrigger>
                    <TabsTrigger value="calendar">Calendar</TabsTrigger>
                    {/* Senior roles (manager/admin/CEO/BU_HEAD) can access Team Review */}
                    {(() => {
                        const r = userRole?.toUpperCase();
                        return (r === 'MANAGER' || r === 'ADMIN' || r === 'CEO' || r === 'BU_HEAD') && (
                            <TabsTrigger value="review">Team Review</TabsTrigger>
                        );
                    })()}
                </TabsList>

                <TabsContent value="history" className="space-y-4">
                    <LogHistoryTable
                        entries={userEntries}
                        onDelete={deleteLogEntry}
                        userRole={userRole}
                    />
                </TabsContent>

                <TabsContent value="calendar" className="space-y-4">
                    <LogworkCalendarView entries={userEntries} onDateClick={handleDateClick} />
                </TabsContent>

                {(() => {
                    const r = userRole?.toUpperCase();
                    return (r === 'MANAGER' || r === 'ADMIN' || r === 'CEO' || r === 'BU_HEAD') && (
                        <TabsContent value="review" className="space-y-4">
                            <ManagerReviewView
                                entries={entries}
                                onApprove={handleApprove}
                                onReject={handleReject}
                                onBulkApprove={handleBulkApprove}
                                userRole={userRole}
                            />
                        </TabsContent>
                    );
                })()}
            </Tabs>

            <QuickLogModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedDate(undefined);
                }}
                onSubmit={handleSubmitLog}
                initialDate={selectedDate}
            />
        </div>
    );
};
