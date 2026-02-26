import { useState, useEffect, useCallback } from 'react';
import { taskService, AutoTask } from '../../service/taskService';
import { projectService, Project } from '../../service/projectService';

// ============================================================================
// useSearch – unified task + project search hook
// ============================================================================
//
// How it works:
//   1. The consumer calls `setQuery(value)` on every input change.
//   2. A 300 ms debounce delays the actual API call so we don't spam the
//      backend on every keystroke.
//   3. Once `debouncedQuery` reaches ≥ 2 chars we fire BOTH search endpoints
//      in parallel (Promise.all) → /tasks/search and /projects/search.
//   4. Results, loading state and any error are returned to the component.
//
// Usage:
//   const { query, setQuery, taskResults, projectResults, isLoading, clearSearch } = useSearch();

export interface UseSearchResult {
    query: string;
    setQuery: (q: string) => void;
    taskResults: AutoTask[];
    projectResults: Project[];
    isLoading: boolean;
    error: Error | null;
    clearSearch: () => void;
}

const MIN_QUERY_LENGTH = 2; // minimum chars before triggering API calls
const DEBOUNCE_MS = 300;   // wait this long after the last keystroke

export function useSearch(): UseSearchResult {
    const [query, setQuery] = useState('');
    // Separate state so we can debounce independently of the raw input
    const [debouncedQuery, setDebouncedQuery] = useState('');

    const [taskResults, setTaskResults] = useState<AutoTask[]>([]);
    const [projectResults, setProjectResults] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    // ── Step 1: debounce the raw query ──────────────────────────────────────
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(query.trim());
        }, DEBOUNCE_MS);

        return () => clearTimeout(timer);
    }, [query]);

    // ── Step 2: fire search APIs when debouncedQuery changes ────────────────
    useEffect(() => {
        // Skip if query is too short — clear stale results
        if (debouncedQuery.length < MIN_QUERY_LENGTH) {
            setTaskResults([]);
            setProjectResults([]);
            setError(null);
            return;
        }

        // cancelled flag prevents setState on unmounted component
        let cancelled = false;
        setIsLoading(true);
        setError(null);

        // Fire both search endpoints in parallel
        Promise.all([
            taskService.searchTasks({ query: debouncedQuery }),
            projectService.searchProjects({ query: debouncedQuery }),
        ])
            .then(([tasks, projects]) => {
                if (cancelled) return;
                setTaskResults(tasks);
                setProjectResults(projects);
            })
            .catch((err: Error) => {
                if (cancelled) return;
                console.error('[useSearch] Search failed:', err);
                // Don't surface 401 errors (handled by axios interceptor)
                if ((err as any).response?.status !== 401) {
                    setError(err);
                }
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [debouncedQuery]);

    // ── Utility: clear all search state (e.g. on Esc or result click) ───────
    const clearSearch = useCallback(() => {
        setQuery('');
        setDebouncedQuery('');
        setTaskResults([]);
        setProjectResults([]);
        setError(null);
    }, []);

    return {
        query,
        setQuery,
        taskResults,
        projectResults,
        isLoading,
        error,
        clearSearch,
    };
}

export default useSearch;
