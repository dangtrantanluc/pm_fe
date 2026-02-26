import apiClient, { tokenManager } from '../lib/axios';

export interface LoginCredentials {
    username: string;
    password: string;
}

export interface RegisterData {
    full_name: string;
    email: string;
    password: string;
    department?: string;
}

export interface UserProfile {
    id: string;
    email: string;
    full_name: string;
    roles: string[];                  // backend returns array e.g. ['ADMIN'], ['CEO']
    role?: string;                    // convenience alias — first element of roles
    department: string;
    is_active: boolean;
}

export interface AuthResponse {
    access_token: string;
    refresh_token: string;
    token_type: string;
    user: UserProfile;
}

class AuthService {
    /**
     * Login user with username and password
     * @param credentials - Username and password
     * @returns Auth response with tokens and user info
     */
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        try {
            // FastAPI OAuth2 expects form data
            const formData = new URLSearchParams();
            formData.append('username', credentials.username);
            formData.append('password', credentials.password);
            console.log("cccccccccccc", formData)
            const response = await apiClient.post<AuthResponse>('/auth/login', formData, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            console.log("abcccccc", response.data)
            const { access_token, refresh_token, user } = response.data;

            // Save tokens
            tokenManager.setTokens(access_token, refresh_token);

            // Save user info to localStorage (optional, can use context/store instead)
            localStorage.setItem('user', JSON.stringify(user));

            return response.data;
        } catch (error) {
            console.error('[Auth Service] Login failed:', error);
            throw error;
        }
    }

    /**
     * Register new user
     * @param data - Registration data
     * @returns Auth response with tokens and user info
     */
    async register(data: RegisterData): Promise<AuthResponse> {
        try {
            const response = await apiClient.post<AuthResponse>('/auth/register', data);

            const { access_token, refresh_token, user } = response.data;

            // Save tokens
            tokenManager.setTokens(access_token, refresh_token);

            // Save user info
            localStorage.setItem('user', JSON.stringify(user));

            return response.data;
        } catch (error) {
            console.error('[Auth Service] Registration failed:', error);
            throw error;
        }
    }

    /**
     * Logout user
     */
    async logout(): Promise<void> {
        try {
            // Call backend logout endpoint (optional, to invalidate refresh token)
            await apiClient.post('/auth/logout');
        } catch (error) {
            console.error('[Auth Service] Logout API call failed:', error);
        } finally {
            // Clear tokens and user data
            tokenManager.clearTokens();
            localStorage.removeItem('user');

            // Dispatch logout event
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('auth:logout'));
            }
        }
    }

    /**
     * Get current user profile
     * @returns User profile
     */
    async getProfile(): Promise<UserProfile> {
        try {
            const response = await apiClient.get<UserProfile>('/profile');

            // Update cached user info
            localStorage.setItem('user', JSON.stringify(response.data));

            return response.data;
        } catch (error) {
            console.error('[Auth Service] Get profile failed:', error);
            throw error;
        }
    }

    /**
     * Request password reset
     * @param email - User email
     */
    async forgotPassword(email: string): Promise<void> {
        try {
            await apiClient.post('/auth/forgot-password', { email });
        } catch (error) {
            console.error('[Auth Service] Forgot password failed:', error);
            throw error;
        }
    }

    /**
     * Reset password with token
     * @param token - Reset token from email
     * @param newPassword - New password
     */
    async resetPassword(token: string, newPassword: string): Promise<void> {
        try {
            await apiClient.post('/auth/reset-password', {
                token,
                new_password: newPassword,
            });
        } catch (error) {
            console.error('[Auth Service] Reset password failed:', error);
            throw error;
        }
    }

    /**
     * Get cached user from localStorage
     * @returns User profile or null
     */
    getCachedUser(): UserProfile | null {
        const userStr = localStorage.getItem('user');
        if (!userStr) return null;

        try {
            return JSON.parse(userStr);
        } catch {
            return null;
        }
    }

    /**
     * Check if user is authenticated
     * @returns True if user has valid token
     */
    isAuthenticated(): boolean {
        return !!tokenManager.getAccessToken();
    }

    /**
     * Check if user has specific role
     * @param role - Role to check
     * @returns True if user has the role
     */
    hasRole(role: string): boolean {
        const user = this.getCachedUser();
        return user?.roles?.includes(role) ?? false;
    }

    /**
     * Check if user has any of the specified roles
     * @param roles - Roles to check
     * @returns True if user has any of the roles
     */
    hasAnyRole(roles: string[]): boolean {
        const user = this.getCachedUser();
        if (!user?.roles) return false;
        return user.roles.some(r => roles.includes(r));
    }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
