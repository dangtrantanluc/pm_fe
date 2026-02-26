import { useState, useEffect, useCallback } from 'react';
import { AxiosError } from 'axios';

// ============================================================================
// Generic useFetch Hook for API Calls
// ============================================================================

export interface UseFetchOptions<T> {
    /**
     * Function that returns a Promise (API call)
     */
    fetchFn: () => Promise<T>;

    /**
     * Dependencies array (like useEffect)
     */
    deps?: React.DependencyList;

    /**
     * Whether to fetch immediately on mount
     */
    immediate?: boolean;

    /**
     * Callback on success
     */
    onSuccess?: (data: T) => void;

    /**
     * Callback on error
     */
    onError?: (error: Error) => void;
}

export interface UseFetchReturn<T> {
    data: T | null;
    loading: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

/**
 * Generic hook for fetching data from API
 * 
 * @example
 * ```tsx
 * const { data, loading, error, refetch } = useFetch({
 *   fetchFn: () => logworkService.getLogs(),
 *   immediate: true,
 *   onSuccess: (data) => console.log('Loaded:', data),
 *   onError: (error) => console.error('Failed:', error),
 * });
 * ```
 */
export function useFetch<T>({
    fetchFn,
    deps = [],
    immediate = true,
    onSuccess,
    onError,
}: UseFetchOptions<T>): UseFetchReturn<T> {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState<boolean>(immediate);
    const [error, setError] = useState<Error | null>(null);

    const executeFetch = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const result = await fetchFn();
            setData(result);

            if (onSuccess) {
                onSuccess(result);
            }
        } catch (err) {
            const error = err as Error;
            setError(error);

            if (onError) {
                onError(error);
            }
        } finally {
            setLoading(false);
        }
    }, [fetchFn, onSuccess, onError]);

    useEffect(() => {
        if (immediate) {
            executeFetch();
        }
    }, deps);

    return {
        data,
        loading,
        error,
        refetch: executeFetch,
    };
}

// ============================================================================
// useMutation Hook for Create/Update/Delete Operations
// ============================================================================

export interface UseMutationOptions<TData, TVariables> {
    /**
     * Function that performs the mutation
     */
    mutationFn: (variables: TVariables) => Promise<TData>;

    /**
     * Callback on success
     */
    onSuccess?: (data: TData, variables: TVariables) => void;

    /**
     * Callback on error
     */
    onError?: (error: Error, variables: TVariables) => void;
}

export interface UseMutationReturn<TData, TVariables> {
    data: TData | null;
    loading: boolean;
    error: Error | null;
    mutate: (variables: TVariables) => Promise<void>;
    reset: () => void;
}

/**
 * Generic hook for mutations (POST, PUT, DELETE)
 * 
 * @example
 * ```tsx
 * const { mutate, loading, error } = useMutation({
 *   mutationFn: (data) => logworkService.createLog(data),
 *   onSuccess: (data) => {
 *     console.log('Created:', data);
 *     refetchLogs();
 *   },
 *   onError: (error) => console.error('Failed:', error),
 * });
 * 
 * // Usage
 * await mutate({ date: '2026-02-09', duration: 8, ... });
 * ```
 */
export function useMutation<TData, TVariables>({
    mutationFn,
    onSuccess,
    onError,
}: UseMutationOptions<TData, TVariables>): UseMutationReturn<TData, TVariables> {
    const [data, setData] = useState<TData | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<Error | null>(null);

    const mutate = async (variables: TVariables) => {
        try {
            setLoading(true);
            setError(null);

            const result = await mutationFn(variables);
            setData(result);

            if (onSuccess) {
                onSuccess(result, variables);
            }
        } catch (err) {
            const error = err as Error;
            setError(error);

            if (onError) {
                onError(error, variables);
            }
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setData(null);
        setError(null);
        setLoading(false);
    };

    return {
        data,
        loading,
        error,
        mutate,
        reset,
    };
}

// ============================================================================
// Helper: Extract Error Message
// ============================================================================

export function getErrorMessage(error: unknown): string {
    if (error instanceof AxiosError) {
        return error.response?.data?.detail || error.message || 'An error occurred';
    }

    if (error instanceof Error) {
        return error.message;
    }

    return 'An unknown error occurred';
}
