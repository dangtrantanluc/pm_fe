import apiClient from '../lib/axios';
import { UserProfile } from './authService';

// ============================================================================
// User Service: User & Profile Management
// ============================================================================

export interface UpdateProfileData {
    full_name?: string;
    email?: string;
    department?: string;
}

export interface UpdateUserData extends UpdateProfileData {
    role?: 'admin' | 'manager' | 'employee';
    is_active?: boolean;
}

class UserService {
    /**
     * Get all users (Admin only)
     * @returns Array of users
     */
    async getUsers(): Promise<UserProfile[]> {
        try {
            const response = await apiClient.get<UserProfile[]>('/users');
            return response.data;
        } catch (error) {
            console.error('[User Service] Get users failed:', error);
            throw error;
        }
    }

    /**
     * Get user by ID
     * @param userId - User ID
     * @returns User profile
     */
    async getUserById(userId: string): Promise<UserProfile> {
        try {
            const response = await apiClient.get<UserProfile>(`/users/${userId}`);
            return response.data;
        } catch (error) {
            console.error('[User Service] Get user by ID failed:', error);
            throw error;
        }
    }

    /**
     * Get current user profile
     * @returns Current user profile
     */
    async getProfile(): Promise<UserProfile> {
        try {
            const response = await apiClient.get<UserProfile>('/users/me');
            return response.data;
        } catch (error) {
            console.error('[User Service] Get profile failed:', error);
            throw error;
        }
    }

    /**
     * Update current user profile
     * @param data - Profile data to update
     * @returns Updated profile
     */
    async updateProfile(data: UpdateProfileData): Promise<UserProfile> {
        try {
            const response = await apiClient.put<UserProfile>('/users/me', data);
            return response.data;
        } catch (error) {
            console.error('[User Service] Update profile failed:', error);
            throw error;
        }
    }

    /**
     * Update user by ID (Admin only)
     * @param userId - User ID
     * @param data - User data to update
     * @returns Updated user
     */
    async updateUser(userId: string, data: UpdateUserData): Promise<UserProfile> {
        try {
            const response = await apiClient.put<UserProfile>(`/users/${userId}`, data);
            return response.data;
        } catch (error) {
            console.error('[User Service] Update user failed:', error);
            throw error;
        }
    }

    /**
     * Delete user (Admin only)
     * @param userId - User ID
     */
    async deleteUser(userId: string): Promise<void> {
        try {
            await apiClient.delete(`/users/${userId}`);
        } catch (error) {
            console.error('[User Service] Delete user failed:', error);
            throw error;
        }
    }
}

// Export singleton instance
export const userService = new UserService();
export default userService;
