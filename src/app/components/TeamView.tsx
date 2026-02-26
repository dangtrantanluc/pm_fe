import React, { useEffect, useState } from 'react';
import { useProjectData } from '../hooks/useProjectData';
import { Mail, Briefcase, Plus, User, Circle } from 'lucide-react';
import { cn } from './ui/utils';
import { userService } from '../../service/userService';
import { UserProfile } from '../../service/authService';

interface TeamMember extends UserProfile {
    status?: 'online' | 'busy' | 'offline';
}

export function TeamView() {
    const { items } = useProjectData();
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    // Fetch team members from backend
    useEffect(() => {
        const fetchTeamMembers = async () => {
            try {
                setLoading(true);
                const users = await userService.getUsers();
                // Map users to team members with default status
                const members: TeamMember[] = users.map(user => ({
                    ...user,
                    status: 'offline' as const,
                }));
                setTeamMembers(members);
                setError(null);
            } catch (err) {
                console.error('[TeamView] Failed to fetch team members:', err);
                setError(err as Error);
            } finally {
                setLoading(false);
            }
        };

        fetchTeamMembers();
    }, []);

    // Calculate stats for each member
    const memberStats = teamMembers.map(member => {
        const assignedItems = items.filter(item => item.assignee?.id === member.id);
        const activeTasks = assignedItems.filter(item => item.type === 'task' && (item.status === 'To Do' || item.status === 'In Progress'));

        // Find highest priority task
        const priorityOrder: Record<string, number> = { 'CRITICAL': 4, 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 };
        const highestPriorityTask = assignedItems
            .filter(item => item.type === 'task' && item.status !== 'Done')
            .sort((a, b) => (priorityOrder[b.priority] ?? 0) - (priorityOrder[a.priority] ?? 0))[0];

        return {
            ...member,
            activeCount: activeTasks.length,
            totalAssigned: assignedItems.length,
            currentFocus: highestPriorityTask ? highestPriorityTask.name : 'No active tasks',
            focusPriority: highestPriorityTask ? highestPriorityTask.priority : null
        };
    });

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center bg-background">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-sm text-muted-foreground">Loading team members...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="h-full flex items-center justify-center bg-background">
                <div className="text-center">
                    <p className="text-sm text-red-600 mb-2">Failed to load team members</p>
                    <p className="text-xs text-muted-foreground">{error.message}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full overflow-auto bg-background">

            {/* ── MOBILE CARDS (hidden on md+) ── */}
            <div className="md:hidden p-4 space-y-3 pb-20">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {memberStats.map(member => (
                        <div key={member.id} className="bg-card border border-border rounded-xl p-4 shadow-sm space-y-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                    <User className="w-5 h-5 text-primary" />
                                </div>
                                <div className="min-w-0">
                                    <p className="font-semibold text-sm">{member.full_name}</p>
                                    <p className="text-xs text-muted-foreground truncate">{member.role}</p>
                                </div>
                                <div className={cn(
                                    "ml-auto shrink-0 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase",
                                    member.status === 'online' ? "bg-green-100 text-green-700 border-green-200" :
                                        member.status === 'busy' ? "bg-red-100 text-red-700 border-red-200" :
                                            "bg-gray-100 text-gray-700 border-gray-200"
                                )}>
                                    <Circle className="w-1.5 h-1.5 fill-current" />
                                    {member.status}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs border-t border-border/50 pt-2">
                                <div>
                                    <span className="text-muted-foreground">Active Tasks</span>
                                    <p className={cn("font-bold text-sm mt-0.5", member.activeCount > 3 ? "text-orange-600" : "text-foreground")}>
                                        {member.activeCount}
                                    </p>
                                </div>
                                <div className="min-w-0">
                                    <span className="text-muted-foreground">Current Focus</span>
                                    <p className="font-medium text-xs mt-0.5 truncate" title={member.currentFocus}>{member.currentFocus}</p>
                                </div>
                            </div>

                            <a href={`mailto:${member.email}`} className="flex items-center gap-2 text-xs text-primary hover:underline">
                                <Mail className="w-3 h-3 shrink-0" />
                                <span className="truncate">{member.email}</span>
                            </a>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── DESKTOP TABLE (hidden below md, overflow-x-auto for tablets) ── */}
            <div className="hidden md:block overflow-x-auto">
                <div className="min-w-[1000px]">
                    <div className="sticky top-0 z-10 bg-background border-b border-border">
                        <div className="flex px-4 py-3 bg-accent/20">
                            <div className="w-[25%] text-xs font-bold text-muted-foreground uppercase tracking-wider pl-4">Member</div>
                            <div className="w-[15%] text-xs font-bold text-muted-foreground uppercase tracking-wider">Role</div>
                            <div className="w-[10%] text-xs font-bold text-muted-foreground uppercase tracking-wider">Status</div>
                            <div className="w-[10%] text-xs font-bold text-muted-foreground uppercase tracking-wider">Active Tasks</div>
                            <div className="w-[25%] text-xs font-bold text-muted-foreground uppercase tracking-wider">Current Focus</div>
                            <div className="w-[15%] text-xs font-bold text-muted-foreground uppercase tracking-wider">Contact</div>
                        </div>
                    </div>

                    <div className="divide-y divide-border">
                        {memberStats.map(member => (
                            <div key={member.id} className="flex items-center px-4 py-3 hover:bg-accent/10 transition-colors group">
                                <div className="w-[25%] flex items-center gap-3 pl-4">
                                    <div className="w-9 h-9 rounded-full overflow-hidden border border-border">
                                        <div className="w-full h-full flex items-center justify-center bg-primary/10">
                                            <User className="w-5 h-5 text-primary" />
                                        </div>
                                    </div>
                                    <span className="font-semibold text-sm">{member.full_name}</span>
                                </div>

                                <div className="w-[15%] flex items-center gap-2 text-sm text-muted-foreground">
                                    <Briefcase className="w-3.5 h-3.5" />
                                    <span>{member.role}</span>
                                </div>

                                <div className="w-[10%]">
                                    <div className={cn("inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase",
                                        member.status === 'online' ? "bg-green-100 text-green-700 border-green-200" :
                                            member.status === 'busy' ? "bg-red-100 text-red-700 border-red-200" :
                                                "bg-gray-100 text-gray-700 border-gray-200"
                                    )}>
                                        <Circle className="w-1.5 h-1.5 fill-current" />
                                        {member.status}
                                    </div>
                                </div>

                                <div className="w-[10%] pl-2">
                                    <span className={cn("text-sm font-bold", member.activeCount > 3 ? "text-orange-600" : "text-foreground")}>
                                        {member.activeCount}
                                    </span>
                                    <span className="text-xs text-muted-foreground ml-1">tasks</span>
                                </div>

                                <div className="w-[25%]">
                                    {member.currentFocus !== 'No active tasks' ? (
                                        <div className="flex items-center gap-2">
                                            <span className={cn("w-1.5 h-1.5 rounded-full",
                                                member.focusPriority === 'CRITICAL' ? "bg-red-500" :
                                                    member.focusPriority === 'HIGH' ? "bg-orange-500" :
                                                        member.focusPriority === 'MEDIUM' ? "bg-yellow-500" : "bg-green-500"
                                            )} />
                                            <span className="text-sm truncate max-w-[90%] font-medium" title={member.currentFocus}>
                                                {member.currentFocus}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="text-sm text-muted-foreground italic">No active tasks</span>
                                    )}
                                </div>

                                <div className="w-[15%]">
                                    <a href={`mailto:${member.email}`} className="flex items-center gap-2 text-sm text-primary hover:underline">
                                        <Mail className="w-3.5 h-3.5" />
                                        <span className="truncate">{member.email}</span>
                                    </a>
                                </div>
                            </div>
                        ))}

                        {/* Add Member Row */}
                        <div className="flex items-center px-4 py-3 border-t border-dashed border-border/50 hover:bg-accent/10 transition-colors cursor-pointer group">
                            <div className="w-full flex items-center gap-2 pl-4 text-sm text-muted-foreground group-hover:text-primary transition-colors">
                                <Plus className="w-4 h-4" />
                                <span className="font-medium">Invite New Member</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

