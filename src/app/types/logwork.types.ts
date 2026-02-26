export type LogworkStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LogworkEntry {
    id: string;
    userId: string;
    userName: string;
    date: string; // ISO date string
    duration: number; // hours (0.5 - 24)
    projectId: string;
    projectName: string;
    taskId: string;
    taskCategory: string;
    description: string;
    status: LogworkStatus;
    cost?: number;        // computed: duration × costPerHour (from backend or calculated)
    costPerHour?: number; // hourly rate of the employee
    createdAt: string;
    updatedAt: string;
    reviewedBy?: string;
    reviewedAt?: string;
}


export interface LogworkFormData {
    date: Date;
    duration: number;
    projectId: string;
    taskId: string;
    taskName?: string;
    description: string;
}

export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'To Do' | 'In Progress' | 'Done' | 'Blocked';
export type RecurrenceType = 'daily' | 'weekly' | 'monthly';

export interface AutoTask {
    id: string;
    name: string;
    description: string;
    dueDate: string; // ISO date string
    priority: TaskPriority;
    assignedTo: string;
    assignedToName: string;
    department: string;
    isAuto: boolean;
    status: TaskStatus;
    recurrenceRule?: string;
    createdAt: string;
    updatedAt: string;
}

export interface AutoTaskRule {
    id: string;
    taskName: string;
    taskDescription: string;
    targetDepartment: string;
    recurrence: RecurrenceType;
    dayOfWeek?: number; // 0-6 for weekly
    dayOfMonth?: number; // 1-31 for monthly
    time: string; // HH:mm format
    priority: TaskPriority;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface LogworkStats {
    totalHoursThisMonth: number;
    targetHours: number;
    pendingApprovals: number;
    approvedLogs: number;
    rejectedLogs: number;
}

export interface TeamMemberLogStatus {
    userId: string;
    userName: string;
    avatar?: string;
    hasLoggedToday: boolean;
    hoursThisWeek: number;
    pendingLogsCount: number;
}
