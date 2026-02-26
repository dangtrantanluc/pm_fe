import React, { useRef, useEffect } from 'react';
import { Search, X, FileText, Folder, Loader2, AlertCircle } from 'lucide-react';
import { useSearch } from '../hooks/useSearch';
import { AutoTask } from '../../service/taskService';
import { Project } from '../../service/projectService';

// ============================================================================
// SearchBar – global search component wired to /tasks/search & /projects/search
// ============================================================================
//
// Architecture:
//   - Delegates all data-fetching logic to `useSearch` (debounce + API calls)
//   - Renders a floating dropdown panel only when the query is ≥ 2 chars
//   - Closes on: Esc key, click outside the component, result click
//   - Shows loading skeletons while fetching (prevents layout shift)
//   - Capped to MAX_RESULTS items per section to keep the dropdown compact
//
// Props:
//   className? – forwarded to the wrapper div (lets Navbar control width)

const MAX_RESULTS = 5; // max items shown per section in the dropdown

interface SearchBarProps {
    className?: string;
}

// ── Sub-components ────────────────────────────────────────────────────────────

/** Skeleton row shown while loading */
const SkeletonRow = () => (
    <div className="flex items-center gap-3 px-4 py-2.5 animate-pulse">
        <div className="w-4 h-4 bg-muted rounded" />
        <div className="flex-1 h-3.5 bg-muted rounded" />
        <div className="w-12 h-3 bg-muted rounded" />
    </div>
);

/** Section header inside the dropdown */
const SectionHeader = ({ label, count }: { label: string; count: number }) => (
    <div className="flex items-center justify-between px-4 py-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
        </span>
        <span className="text-[11px] text-muted-foreground">{count} result{count !== 1 ? 's' : ''}</span>
    </div>
);

/** A single task result row */
const TaskRow = ({ task, onSelect }: { task: AutoTask; onSelect: () => void }) => {
    const priorityColors: Record<string, string> = {
        CRITICAL: 'text-red-500 bg-red-500/10',
        HIGH: 'text-orange-500 bg-orange-500/10',
        MEDIUM: 'text-yellow-500 bg-yellow-500/10',
        LOW: 'text-green-500 bg-green-500/10',
    };
    const color = priorityColors[task.priority] ?? 'text-muted-foreground bg-muted';

    return (
        <button
            type="button"
            onClick={onSelect}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-left
                       hover:bg-accent transition-colors group"
        >
            <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0 group-hover:text-primary transition-colors" />
            <span className="flex-1 text-sm truncate">{task.title ?? task.name}</span>
            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${color}`}>
                {task.priority}
            </span>
        </button>
    );
};

/** A single project result row */
const ProjectRow = ({ project, onSelect }: { project: Project; onSelect: () => void }) => {
    const statusColors: Record<string, string> = {
        IN_PROGRESS: 'text-blue-500 bg-blue-500/10',
        COMPLETED: 'text-green-500 bg-green-500/10',
        PLANNED: 'text-gray-500 bg-gray-500/10',
        ON_HOLD: 'text-yellow-500 bg-yellow-500/10',
        CANCELED: 'text-red-500 bg-red-500/10',
    };
    const status = project.status ?? 'PLANNED';
    const color = statusColors[status] ?? 'text-muted-foreground bg-muted';

    return (
        <button
            type="button"
            onClick={onSelect}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-left
                       hover:bg-accent transition-colors group"
        >
            <Folder className="w-4 h-4 text-muted-foreground flex-shrink-0 group-hover:text-primary transition-colors" />
            <span className="flex-1 text-sm truncate">{project.name}</span>
            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${color}`}>
                {status.replace('_', ' ')}
            </span>
        </button>
    );
};

// ── Main component ────────────────────────────────────────────────────────────

export const SearchBar = ({ className }: SearchBarProps) => {
    const { query, setQuery, taskResults, projectResults, isLoading, error, clearSearch } = useSearch();
    const wrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const isOpen = query.trim().length >= 2;
    const hasResults = taskResults.length > 0 || projectResults.length > 0;

    // ── Close on click outside ───────────────────────────────────────────────
    useEffect(() => {
        const handleMouseDown = (e: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                clearSearch();
            }
        };
        document.addEventListener('mousedown', handleMouseDown);
        return () => document.removeEventListener('mousedown', handleMouseDown);
    }, [clearSearch]);

    // ── Close on Esc key ─────────────────────────────────────────────────────
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Escape') {
            clearSearch();
            inputRef.current?.blur();
        }
    };

    return (
        <div ref={wrapperRef} className={`relative ${className ?? ''}`}>
            {/* ── Input ─────────────────────────────────────────────────── */}
            <div className="relative">
                {isLoading ? (
                    <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4
                                       text-muted-foreground animate-spin" />
                ) : (
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4
                                      text-muted-foreground" />
                )}

                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search tasks, projects..."
                    className="w-full bg-input-background rounded-full py-1.5 pl-10 pr-8 text-sm
                               focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all
                               border border-transparent focus:border-primary/20"
                    aria-label="Search tasks and projects"
                    aria-autocomplete="list"
                    aria-expanded={isOpen}
                />

                {/* Clear button – only visible when there is text */}
                {query && (
                    <button
                        type="button"
                        onClick={clearSearch}
                        aria-label="Clear search"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground
                                   hover:text-foreground transition-colors"
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                )}
            </div>

            {/* ── Dropdown panel ────────────────────────────────────────── */}
            {isOpen && (
                <div
                    role="listbox"
                    className="absolute top-full mt-2 left-0 z-[200]
                               min-w-[320px] max-h-96 overflow-y-auto
                               bg-popover border border-border rounded-xl shadow-xl
                               overflow-hidden"
                >
                    {/* Error state */}
                    {error && (
                        <div className="flex items-center gap-2 px-4 py-3 text-sm text-destructive">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            <span>Search failed. Please try again.</span>
                        </div>
                    )}

                    {/* Loading skeletons */}
                    {isLoading && !error && (
                        <div className="py-2">
                            <SkeletonRow />
                            <SkeletonRow />
                            <SkeletonRow />
                        </div>
                    )}

                    {/* Results */}
                    {!isLoading && !error && (
                        <>
                            {/* Tasks section */}
                            {taskResults.length > 0 && (
                                <div>
                                    <SectionHeader label="Tasks" count={taskResults.length} />
                                    <div role="group" aria-label="Task results">
                                        {taskResults.slice(0, MAX_RESULTS).map((task) => (
                                            <TaskRow
                                                key={`task-${task.id}`}
                                                task={task}
                                                onSelect={clearSearch}
                                            />
                                        ))}
                                    </div>
                                    {taskResults.length > MAX_RESULTS && (
                                        <p className="text-xs text-muted-foreground px-4 py-1.5">
                                            +{taskResults.length - MAX_RESULTS} more tasks
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Divider between sections */}
                            {taskResults.length > 0 && projectResults.length > 0 && (
                                <div className="mx-4 border-t border-border my-1" />
                            )}

                            {/* Projects section */}
                            {projectResults.length > 0 && (
                                <div>
                                    <SectionHeader label="Projects" count={projectResults.length} />
                                    <div role="group" aria-label="Project results">
                                        {projectResults.slice(0, MAX_RESULTS).map((project) => (
                                            <ProjectRow
                                                key={`project-${project.id}`}
                                                project={project}
                                                onSelect={clearSearch}
                                            />
                                        ))}
                                    </div>
                                    {projectResults.length > MAX_RESULTS && (
                                        <p className="text-xs text-muted-foreground px-4 py-1.5">
                                            +{projectResults.length - MAX_RESULTS} more projects
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Empty state */}
                            {!hasResults && (
                                <div className="flex flex-col items-center gap-1 py-8 text-muted-foreground">
                                    <Search className="w-8 h-8 opacity-30" />
                                    <p className="text-sm font-medium">No results found</p>
                                    <p className="text-xs opacity-70">
                                        Try a different keyword
                                    </p>
                                </div>
                            )}
                        </>
                    )}

                    {/* Footer hint */}
                    {!isLoading && !error && hasResults && (
                        <div className="px-4 py-2 border-t border-border">
                            <p className="text-[10px] text-muted-foreground">
                                Press <kbd className="px-1 py-0.5 bg-muted rounded text-[10px]">Esc</kbd> to close
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SearchBar;
