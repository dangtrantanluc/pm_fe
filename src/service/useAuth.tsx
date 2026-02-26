import { useState, useEffect, useCallback } from "react";
import authService, { UserProfile, LoginCredentials, RegisterData } from "./authService";

export function useAuth() {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<any>(null);

    // Initialize user from cached data or fetch profile
    useEffect(() => {
        const initAuth = async () => {
            try {
                // First check if we have a token
                if (authService.isAuthenticated()) {
                    // Try to get cached user first for immediate UI
                    const cachedUser = authService.getCachedUser();
                    if (cachedUser) {
                        setUser(cachedUser);
                    }

                    // Then fetch fresh profile from API
                    try {
                        const profile = await authService.getProfile();
                        setUser(profile);
                    } catch (err) {
                        console.error("Failed to fetch profile:", err);
                        // If fetching profile fails but we have a token, we might want to logout
                        // or just keep the cached user if available.
                        // For now, let's assume if profile fetch fails with 401, axios interceptor handles it.
                    }
                } else {
                    setUser(null);
                }
            } catch (err) {
                setError(err);
            } finally {
                setLoading(false);
            }
        };

        initAuth();

        // Listen for storage events (e.g. login/logout in another tab)
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'user') {
                if (e.newValue) {
                    setUser(JSON.parse(e.newValue));
                } else {
                    setUser(null);
                }
            }
        };

        // Listen for custom auth events
        const handleAuthLogout = () => setUser(null);

        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('auth:logout', handleAuthLogout);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('auth:logout', handleAuthLogout);
        };
    }, []);

    const login = async (credentials: LoginCredentials) => {
        setLoading(true);
        setError(null);
        try {
            const response = await authService.login(credentials);
            setUser(response.user);
            return response;
        } catch (error) {
            setError(error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const register = async (data: RegisterData) => {
        setLoading(true);
        setError(null);
        try {
            const response = await authService.register(data);
            setUser(response.user);
            return response;
        } catch (error) {
            setError(error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const logout = useCallback(async () => {
        setLoading(true);
        try {
            await authService.logout();
            setUser(null);
        } catch (error) {
            console.error("Logout error:", error);
            // Force local cleanup even if API fails
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    const forgotPassword = async (email: string) => {
        setLoading(true);
        try {
            await authService.forgotPassword(email);
        } catch (error) {
            setError(error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    return {
        user,
        loading,
        error,
        login,
        register,
        logout,
        forgotPassword,
        isAuthenticated: !!user
    };
}