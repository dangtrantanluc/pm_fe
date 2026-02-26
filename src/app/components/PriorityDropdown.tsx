import React from 'react';
import { Priority } from '../types';
import { cn } from './ui/utils';
import { ChevronDown, AlertCircle, AlertTriangle, ArrowDown, Zap } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "./ui/dropdown-menu";

interface PriorityDropdownProps {
    value: Priority;
    onChange: (priority: Priority) => void;
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
    LOW: {
        label: 'Low',
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        icon: <ArrowDown className="w-3.5 h-3.5" />,
    },
    MEDIUM: {
        label: 'Medium',
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-50',
        icon: <AlertTriangle className="w-3.5 h-3.5" />,
    },
    HIGH: {
        label: 'High',
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
        icon: <AlertCircle className="w-3.5 h-3.5" />,
    },
    CRITICAL: {
        label: 'Critical',
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        icon: <Zap className="w-3.5 h-3.5" />,
    },
};

const PRIORITIES: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export function PriorityDropdown({ value, onChange }: PriorityDropdownProps) {
    // Guard against unexpected values from the backend
    const config = PRIORITY_CONFIG[value] ?? PRIORITY_CONFIG['MEDIUM'];

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    className={cn(
                        "px-2 py-1 rounded-md hover:bg-accent/50 transition-all duration-200 flex items-center gap-1.5 text-sm font-medium border border-transparent hover:border-border",
                        config.color,
                        config.bgColor
                    )}
                >
                    {config.icon}
                    <span>{config.label}</span>
                    <ChevronDown className="w-3 h-3 opacity-50" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-[140px] p-1 animate-in fade-in-0 zoom-in-95 duration-200">
                {PRIORITIES.map((priority) => {
                    const pc = PRIORITY_CONFIG[priority];
                    return (
                        <DropdownMenuItem
                            key={priority}
                            onClick={() => onChange(priority)}
                            className={cn(
                                "flex items-center gap-2 px-2 py-1.5 cursor-pointer rounded-sm transition-colors",
                                pc.color,
                                value === priority && "bg-accent font-semibold"
                            )}
                        >
                            {pc.icon}
                            <span className="flex-1">{pc.label}</span>
                            {value === priority && <div className="w-1.5 h-1.5 rounded-full bg-current" />}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
