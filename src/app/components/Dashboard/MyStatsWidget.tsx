import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { Clock, CheckCircle, AlertCircle, Plus } from 'lucide-react';
import { LogworkStats } from '../../types/logwork.types';
import { cn } from '../ui/utils';

interface MyStatsWidgetProps {
    stats: LogworkStats;
    onLogWork: () => void;
}

export const MyStatsWidget: React.FC<MyStatsWidgetProps> = ({ stats, onLogWork }) => {
    console.log("db")
    console.log(stats)
    console.log("total hours this month", stats.totalHoursThisMonth)
    console.log("target hours", stats.targetHours)
    const progressPercentage = (stats.totalHoursThisMonth / stats.targetHours) * 100;
    const isOnTrack = progressPercentage >= 75;

    return (
        <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">My Stats</CardTitle>
                    <Clock className="w-5 h-5 text-muted-foreground" />
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Hours Logged This Month */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Hours This Month</span>
                        <span className="font-bold">
                            {stats.totalHoursThisMonth}h / {stats.targetHours}h
                        </span>
                    </div>
                    <Progress value={progressPercentage} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                        {isOnTrack ? (
                            <span className="text-green-600 flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                On track
                            </span>
                        ) : (
                            <span className="text-yellow-600 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" />
                                {stats.targetHours - stats.totalHoursThisMonth}h remaining
                            </span>
                        )}
                    </p>
                </div>

                {/* Log Status Summary */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t">
                    <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{stats.approvedLogs}</div>
                        <p className="text-xs text-muted-foreground">Approved</p>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-600">{stats.pendingApprovals}</div>
                        <p className="text-xs text-muted-foreground">Pending</p>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">{stats.rejectedLogs}</div>
                        <p className="text-xs text-muted-foreground">Rejected</p>
                    </div>
                </div>

                {/* Quick Action */}
                <Button onClick={onLogWork} className="w-full gap-2" size="sm">
                    <Plus className="w-4 h-4" />
                    Log Work
                </Button>
            </CardContent>
        </Card>
    );
};
