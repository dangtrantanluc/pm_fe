import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { Users, AlertTriangle, ArrowRight } from 'lucide-react';
import { TeamMemberLogStatus } from '../../types/logwork.types';
import { cn } from '../ui/utils';

interface TeamPerformanceWidgetProps {
    teamStatus: TeamMemberLogStatus[];
    onViewDetails: () => void;
}

export const TeamPerformanceWidget: React.FC<TeamPerformanceWidgetProps> = ({
    teamStatus,
    onViewDetails,
}) => {
    const notLoggedToday = teamStatus.filter((member) => !member.hasLoggedToday);
    const pendingApprovals = teamStatus.reduce((sum, member) => sum + member.pendingLogsCount, 0);

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase();
    };

    return (
        <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Team Performance</CardTitle>
                    <Users className="w-5 h-5 text-muted-foreground" />
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Alert Section */}
                {notLoggedToday.length > 0 && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-start gap-2">
                            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm font-semibold text-red-900">
                                    {notLoggedToday.length} member{notLoggedToday.length !== 1 ? 's' : ''} haven't
                                    logged today
                                </p>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {notLoggedToday.slice(0, 3).map((member) => (
                                        <div key={member.userId} className="flex items-center gap-1 bg-white px-2 py-1 rounded-md">
                                            <Avatar className="h-5 w-5">
                                                <AvatarImage src={member.avatar} />
                                                <AvatarFallback className="text-xs">
                                                    {getInitials(member.userName)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="text-xs font-medium">{member.userName.split(' ')[0]}</span>
                                        </div>
                                    ))}
                                    {notLoggedToday.length > 3 && (
                                        <Badge variant="outline" className="text-xs">
                                            +{notLoggedToday.length - 3} more
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Team Members</p>
                        <p className="text-2xl font-bold">{teamStatus.length}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Pending Approvals</p>
                        <p className="text-2xl font-bold text-yellow-600">{pendingApprovals}</p>
                    </div>
                </div>

                {/* Average Hours */}
                <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground mb-2">This Week's Hours</p>
                    <div className="space-y-2">
                        {teamStatus.slice(0, 4).map((member) => (
                            <div key={member.userId} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Avatar className="h-6 w-6">
                                        <AvatarImage src={member.avatar} />
                                        <AvatarFallback className="text-xs">
                                            {getInitials(member.userName)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="text-sm">{member.userName.split(' ')[0]}</span>
                                </div>
                                <span className="text-sm font-medium">{member.hoursThisWeek}h</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* View Details Button */}
                <Button onClick={onViewDetails} variant="outline" className="w-full gap-2" size="sm">
                    View Team Logs
                    <ArrowRight className="w-4 h-4" />
                </Button>
            </CardContent>
        </Card>
    );
};
