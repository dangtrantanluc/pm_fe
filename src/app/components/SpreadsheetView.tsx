import React, { useState } from 'react';
import { ProjectItem, Status, Priority, Assignee } from '../types';
import { AssigneeSelector } from './AssigneeSelector';
import { EditableCell } from './EditableCell';
import { PriorityDropdown } from './PriorityDropdown';
import { AddRowButton } from './AddRowButton';
import { GroupHeader } from './GroupHeader';
import { MoreVertical, Trash2, Copy } from 'lucide-react';
import { cn } from './ui/utils';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "./ui/dropdown-menu";

interface SpreadsheetViewProps {
    items: ProjectItem[];
    onUpdate: (id: string, updates: Partial<ProjectItem>) => void;
    onAdd: (item: Omit<ProjectItem, 'id'>, metadata?: { project_id?: number; user_id?: number; manager_id?: number }) => void;
    onDelete: (id: string) => void;
    onDuplicate: (id: string) => void;
    availableUsers: Assignee[];
    userRole?: string;
    viewType: 'task' | 'project';
}

const STATUS_GROUPS: { status: Status; color: string; bg: string }[] = [
    { status: 'To Do', color: 'text-gray-700', bg: 'bg-gray-100' },
    { status: 'In Progress', color: 'text-blue-700', bg: 'bg-blue-100' },
    { status: 'Review', color: 'text-amber-700', bg: 'bg-amber-100' },
    { status: 'Done', color: 'text-green-700', bg: 'bg-green-100' },
];

// ── priority badge ─────────────────────────────────────────────────────────
const PRIORITY_STYLES: Record<Priority, string> = {
    CRITICAL: 'bg-red-100 text-red-700 border-red-200',
    HIGH: 'bg-orange-100 text-orange-700 border-orange-200',
    MEDIUM: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    LOW: 'bg-green-100 text-green-700 border-green-200',
};

const PriorityBadge = ({ value, onChange }: { value: Priority; onChange: (p: Priority) => void }) => (
    <PriorityDropdown value={value} onChange={onChange} />
);

// ── status badge ───────────────────────────────────────────────────────────
const STATUS_STYLES: Record<Status, string> = {
    'To Do': 'bg-gray-100 text-gray-700',
    'In Progress': 'bg-blue-100 text-blue-700',
    'Review': 'bg-amber-100 text-amber-700',
    'Done': 'bg-green-100 text-green-700',
};

const StatusBadge = ({ value }: { value: Status }) => (
    <span className={cn('text-[11px] font-semibold px-2 py-0.5 rounded-full', STATUS_STYLES[value])}>
        {value}
    </span>
);

// ── date formatter ─────────────────────────────────────────────────────────
const formatDate = (iso?: string | null) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export function SpreadsheetView({ items, onUpdate, onAdd, onDelete, onDuplicate, availableUsers, userRole, viewType }: SpreadsheetViewProps) {
    const [hoveredRow, setHoveredRow] = useState<string | null>(null);
    const [expandedGroups, setExpandedGroups] = useState<Record<Status, boolean>>({
        'To Do': true, 'In Progress': true, 'Review': true, 'Done': true,
    });

    const toggleGroup = (status: Status) =>
        setExpandedGroups((prev: Record<Status, boolean>) => ({ ...prev, [status]: !prev[status] }));

    const groupedItems = STATUS_GROUPS.map(group => ({
        ...group,
        items: items.filter(item => item.status === group.status),
    }));

    const handleDragStart = (e: React.DragEvent, id: string) => e.dataTransfer.setData('text/plain', id);
    const handleDragOver = (e: React.DragEvent) => e.preventDefault();
    const handleDrop = (e: React.DragEvent, status: Status) => {
        e.preventDefault();
        onUpdate(e.dataTransfer.getData('text/plain'), { status });
    };

    const isTaskView = viewType === 'task';
    const userRoleUpper = userRole?.toUpperCase();
    const showCost = isTaskView && (
        userRoleUpper === 'CEO' ||
        userRoleUpper === 'BU_HEAD' ||
        userRoleUpper === 'BUHEAD' ||
        userRoleUpper === 'ADMIN'
    );

    // ── TASK COLUMN HEADERS ──────────────────────────────────────────────────
    // ID | Project | Title | Assignee | Status | Priority | Description | Result | Issues | Actions
    const TaskHeader = () => (
        <>
            {/* ID */}
            <div className="w-[4%] text-xs font-bold text-muted-foreground uppercase tracking-wider pl-4 pr-2">ID</div>
            {/* Project - shown to all roles */}
            <div className="w-[10%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Project</div>
            {/* Title */}
            <div className="w-[14%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Title</div>
            {/* Assignee */}
            <div className="w-[12%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Assignee</div>
            {/* Status */}
            <div className="w-[8%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Status</div>
            {/* Priority */}
            <div className="w-[8%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Priority</div>
            {/* Description */}
            <div className="w-[16%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Description</div>
            {/* Result */}
            <div className="w-[12%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Result</div>
            {/* Issues */}
            <div className="w-[11%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Issues</div>
            {/* Actions */}
            <div className="w-[5%]"></div>
        </>
    );

    // ── PROJECT COLUMN HEADERS ───────────────────────────────────────────────
    // id | name | start date | end date | status | priority | description | budget
    const ProjectHeader = () => (
        <>
            <div className="w-[5%]  text-xs font-bold text-muted-foreground uppercase tracking-wider pl-4 pr-2">ID</div>
            <div className="w-[18%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Name</div>
            <div className="w-[10%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Start Date</div>
            <div className="w-[10%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">End Date</div>
            <div className="w-[10%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Status</div>
            <div className="w-[10%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Priority</div>
            <div className="w-[24%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Description</div>
            <div className="w-[10%] text-xs font-bold text-muted-foreground uppercase tracking-wider px-4">Budget</div>
            <div className="w-[3%]"></div>
        </>
    );

    return (
        <div className="h-full overflow-auto">
            {/* ── MOBILE CARD VIEW (shown below md) ── */}
            <div className="md:hidden pb-20 space-y-4 p-4">
                {groupedItems.map(group => group.items.length > 0 && (
                    <div key={group.status} className="space-y-2">
                        <div className={`flex items-center gap-2 px-1 py-1.5 ${group.color}`}>
                            <span className="text-xs font-bold uppercase tracking-wider">{group.status}</span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${group.bg}`}>{group.items.length}</span>
                        </div>
                        {group.items.map(item => (
                            <div key={item.id} className="bg-card border border-border rounded-xl p-4 shadow-sm space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-sm text-foreground leading-snug">{item.name}</p>
                                        {isTaskView && item.projectName && (
                                            <span className="text-[11px] text-muted-foreground mt-0.5 block">{item.projectName}</span>
                                        )}
                                    </div>
                                    <StatusBadge value={item.status} />
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <PriorityBadge value={item.priority} onChange={(priority) => onUpdate(item.id, { priority })} />
                                    {isTaskView ? (
                                        item.assignee && (
                                            <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">
                                                {item.assignee.name}
                                            </span>
                                        )
                                    ) : (
                                        <span className="text-xs text-muted-foreground">
                                            {item.start_date ? formatDate(item.start_date) : '—'} → {item.end_date ? formatDate(item.end_date) : '—'}
                                        </span>
                                    )}
                                </div>
                                {item.description && (
                                    <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p>
                                )}
                            </div>
                        ))}
                        <div className="pt-1">
                            <AddRowButton type={viewType} defaultStatus={group.status} onAdd={onAdd} />
                        </div>
                    </div>
                ))}
            </div>

            {/* ── DESKTOP TABLE VIEW (hidden below md) ── */}
            <div className={cn("hidden md:block pb-20", isTaskView ? "min-w-[1100px]" : "min-w-[900px]")}>
                {/* sticky column header row */}
                <div className={cn(
                    "sticky top-0 z-10 bg-background border-b border-border shadow-sm",
                    isTaskView ? "min-w-[1100px]" : "min-w-[900px]"
                )}>
                    <div className="flex px-4 py-3 divide-x divide-border/40">
                        {isTaskView ? <TaskHeader /> : <ProjectHeader />}
                    </div>
                </div>

                {/* grouped rows */}
                <div className="mt-2 space-y-4">
                    {groupedItems.map(group => (
                        <div
                            key={group.status}
                            className={cn(
                                "bg-card rounded-lg border border-border overflow-hidden mx-4 shadow-sm",
                                isTaskView ? "min-w-[1100px]" : "min-w-[900px]"
                            )}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, group.status)}
                        >
                            <GroupHeader
                                status={group.status}
                                count={group.items.length}
                                isExpanded={expandedGroups[group.status]}
                                onToggle={() => toggleGroup(group.status)}
                                colorClass={group.color}
                                bgClass={group.bg}
                            />

                            {expandedGroups[group.status] && (
                                <div>
                                    {group.items.map(item => (
                                        <div
                                            key={item.id}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, item.id)}
                                            className={cn(
                                                "flex items-center px-4 py-0 transition-all duration-200 group relative min-w-full border-b border-border/50 last:border-0 hover:bg-accent/5",
                                                hoveredRow === item.id && "bg-accent/10"
                                            )}
                                            onMouseEnter={() => setHoveredRow(item.id)}
                                            onMouseLeave={() => setHoveredRow(null)}
                                        >
                                            {isTaskView ? (
                                                <TaskRow
                                                    item={item}
                                                    onUpdate={onUpdate}
                                                    onDelete={onDelete}
                                                    onDuplicate={onDuplicate}
                                                    availableUsers={availableUsers}
                                                    showCost={showCost}
                                                />
                                            ) : (
                                                <ProjectRow item={item} onUpdate={onUpdate} onDelete={onDelete} onDuplicate={onDuplicate} />
                                            )}
                                        </div>
                                    ))}

                                    <div className="pl-8 pr-4 py-2">
                                        <AddRowButton type={viewType} defaultStatus={group.status} onAdd={onAdd} />
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}


// ── TASK ROW ───────────────────────────────────────────────────────────────
// Columns: id | title | assignee_id | status | priority | description | result | issues | actions
interface RowProps {
    item: ProjectItem;
    onUpdate: (id: string, updates: Partial<ProjectItem>) => void;
    onDelete: (id: string) => void;
    onDuplicate: (id: string) => void;
    availableUsers?: Assignee[];
    showCost?: boolean;
}

function TaskRow({ item, onUpdate, onDelete, onDuplicate, availableUsers = [], showCost }: RowProps) {
    const cell = "border-r border-border/30 min-h-[3.5rem] flex items-center";

    // Generate a consistent color for the project badge based on project_id
    const projectColors = [
        'bg-blue-100 text-blue-700 border-blue-200',
        'bg-purple-100 text-purple-700 border-purple-200',
        'bg-emerald-100 text-emerald-700 border-emerald-200',
        'bg-orange-100 text-orange-700 border-orange-200',
        'bg-pink-100 text-pink-700 border-pink-200',
        'bg-cyan-100 text-cyan-700 border-cyan-200',
        'bg-yellow-100 text-yellow-700 border-yellow-200',
        'bg-red-100 text-red-700 border-red-200',
    ];
    const projectColorClass = item.project_id
        ? projectColors[item.project_id % projectColors.length]
        : 'bg-muted/40 text-muted-foreground border-border';

    return (
        <>
            {/* ID */}
            <div className={cn("w-[4%] pl-4 pr-2 py-2", cell)}>
                <div className="font-mono text-[10px] font-medium text-muted-foreground/70 bg-muted/30 px-1.5 py-0.5 rounded">
                    {item.taskId ?? '—'}
                </div>
            </div>

            {/* Project badge - shown to all roles */}
            <div className={cn("w-[10%]", "px-3 py-2", cell)}>
                <div className={cn(
                    "text-[11px] font-semibold px-2 py-1 rounded-full border truncate max-w-full text-center leading-tight",
                    projectColorClass
                )}>
                    {item.projectName || (item.project_id ? `PRJ-${item.project_id}` : '—')}
                </div>
            </div>

            {/* Title */}
            <div className={cn("w-[14%]", "px-4 py-2", cell)}>
                <div className="cursor-move text-muted-foreground/30 hover:text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity absolute left-2 top-4">⋮⋮</div>
                <EditableCell
                    value={item.name}
                    onSave={(v) => onUpdate(item.id, { name: v as string })}
                    className="flex-1 font-semibold text-foreground/90"
                />
            </div>

            {/* Assignee */}
            <div className={cn("w-[12%]", "px-4 py-2", cell)}>
                <AssigneeSelector
                    value={item.assignee || null}
                    assignees={availableUsers}
                    onChange={(selected) => onUpdate(item.id, {
                        assignee_id: selected ? Number(selected.id) : undefined,
                        assignee: selected
                    })}
                />
            </div>

            {/* Status */}
            <div className={cn("w-[8%]", "px-4 py-2", cell)}>
                <StatusBadge value={item.status} />
            </div>

            {/* Priority */}
            <div className={cn("w-[8%]", "px-4 py-2", cell)}>
                <PriorityBadge value={item.priority} onChange={(priority) => onUpdate(item.id, { priority })} />
            </div>

            {/* Description */}
            <div className={cn("w-[16%]", "px-4 py-2", cell)}>
                <EditableCell
                    value={item.description || ''}
                    onSave={(v) => onUpdate(item.id, { description: v as string })}
                    className="text-sm text-muted-foreground/80 leading-snug"
                    multiline
                />
            </div>

            {/* Result */}
            <div className={cn("w-[12%]", "px-4 py-2", cell)}>
                <EditableCell
                    value={item.result || ''}
                    onSave={(v) => onUpdate(item.id, { result: v as string })}
                    className="text-sm text-emerald-600/90 font-medium leading-snug"
                    multiline
                />
            </div>

            {/* Issues */}
            <div className={cn("w-[11%]", "px-4 py-2", cell)}>
                <EditableCell
                    value={item.issues || ''}
                    onSave={(v) => onUpdate(item.id, { issues: v as string })}
                    className="text-sm text-red-500/90 font-medium leading-snug"
                    multiline
                />
            </div>

            {/* Actions */}
            <RowActions id={item.id} onDuplicate={onDuplicate} onDelete={onDelete} widthClass="w-[5%]" />
        </>
    );
}

// ── PROJECT ROW ────────────────────────────────────────────────────────────
// Columns: id | name | start_date | end_date | status | priority | description | budget | actions
function ProjectRow({ item, onUpdate, onDelete, onDuplicate }: RowProps) {
    const cell = "border-r border-border/30 min-h-[3.5rem] flex items-center";
    return (
        <>
            {/* ID */}
            <div className={cn("w-[5%] pl-4 pr-2 py-2", cell)}>
                <div className="font-mono text-[10px] font-medium text-muted-foreground/70 bg-muted/30 px-1.5 py-0.5 rounded">
                    {item.taskId ?? '—'}
                </div>
            </div>

            {/* Name */}
            <div className={cn("w-[18%] px-4 py-2", cell)}>
                <div className="cursor-move text-muted-foreground/30 hover:text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity absolute left-2 top-4">⋮⋮</div>
                <EditableCell
                    value={item.name}
                    onSave={(v) => onUpdate(item.id, { name: v as string })}
                    className="flex-1 font-semibold text-foreground/90"
                />
            </div>

            {/* Start Date */}
            <div className={cn("w-[10%] px-4 py-2", cell)}>
                <EditableCell
                    value={item.start_date ? item.start_date.split('T')[0] : ''}
                    onSave={(v) => onUpdate(item.id, { start_date: v as string })}
                    type="date"
                    className="text-sm text-muted-foreground"
                />
            </div>

            {/* End Date */}
            <div className={cn("w-[10%] px-4 py-2", cell)}>
                <EditableCell
                    value={item.end_date ? item.end_date.split('T')[0] : ''}
                    onSave={(v) => onUpdate(item.id, { end_date: v as string })}
                    type="date"
                    className="text-sm text-muted-foreground"
                />
            </div>

            {/* Status */}
            <div className={cn("w-[10%] px-4 py-2", cell)}>
                <StatusBadge value={item.status} />
            </div>

            {/* Priority */}
            <div className={cn("w-[10%] px-4 py-2", cell)}>
                <PriorityBadge value={item.priority} onChange={(priority) => onUpdate(item.id, { priority })} />
            </div>

            {/* Description */}
            <div className={cn("w-[24%] px-4 py-2", cell)}>
                <EditableCell
                    value={item.description || ''}
                    onSave={(v) => onUpdate(item.id, { description: v as string })}
                    className="text-sm text-muted-foreground/80 leading-snug"
                    multiline
                />
            </div>

            {/* Budget */}
            <div className={cn("w-[10%] px-4 py-2", cell)}>
                <EditableCell
                    value={item.budget ?? 0}
                    onSave={(v) => onUpdate(item.id, { budget: Number(v) })}
                    type="number"
                    className="font-mono text-sm pl-2 text-foreground/80"
                />
            </div>

            {/* Actions */}
            <RowActions id={item.id} onDuplicate={onDuplicate} onDelete={onDelete} widthClass="w-[3%]" />
        </>
    );
}

// ── shared row action menu ─────────────────────────────────────────────────
function RowActions({ id, onDuplicate, onDelete, widthClass }: {
    id: string; onDuplicate: (id: string) => void; onDelete: (id: string) => void; widthClass: string;
}) {
    return (
        <div className={cn(widthClass, "flex justify-end px-2 min-h-[3.5rem] items-center")}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button className="p-1.5 rounded-md hover:bg-accent transition-all opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100 data-[state=open]:bg-accent text-muted-foreground/50 hover:text-foreground">
                        <MoreVertical className="w-4 h-4" />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onDuplicate(id)}>
                        <Copy className="w-4 h-4 mr-2" /> Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onDelete(id)} className="text-red-600 focus:text-red-600 focus:bg-red-50">
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
