import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

// Create Axios instance
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true, 
    timeout: 30000,
});


const TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

export const tokenManager = {
    getAccessToken: (): string | null => {
        return localStorage.getItem(TOKEN_KEY);
    },

    setAccessToken: (token: string): void => {
        localStorage.setItem(TOKEN_KEY, token);
    },

    getRefreshToken: (): string | null => {
        return localStorage.getItem(REFRESH_TOKEN_KEY);
    },

    setRefreshToken: (token: string): void => {
        localStorage.setItem(REFRESH_TOKEN_KEY, token);
    },

    clearTokens: (): void => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
    },

    setTokens: (accessToken: string, refreshToken?: string): void => {
        tokenManager.setAccessToken(accessToken);
        if (refreshToken) {
            tokenManager.setRefreshToken(refreshToken);
        }
    },
};



apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = tokenManager.getAccessToken();

        // Attach Authorization header if token exists
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Log request in development
        if (import.meta.env.DEV) {
            console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, config.data);
        }

        return config;
    },
    (error: AxiosError) => {
        console.error('[Request Interceptor Error]', error);
        return Promise.reject(error);
    }
);


let isRefreshing = false;
let failedQueue: Array<{
    resolve: (value?: unknown) => void;
    reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });

    failedQueue = [];
};

apiClient.interceptors.response.use(
    (response) => {
        // Log response in development
        if (import.meta.env.DEV) {
            console.log(`[API Response] ${response.config.url}`, response.data);
        }
        return response;
    },
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };


        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                // Queue requests while refreshing
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        if (originalRequest.headers) {
                            originalRequest.headers.Authorization = `Bearer ${token}`;
                        }
                        return apiClient(originalRequest);
                    })
                    .catch((err) => {
                        return Promise.reject(err);
                    });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const refreshToken = tokenManager.getRefreshToken();

            if (!refreshToken) {
                // No refresh token, logout user
                handleLogout();
                return Promise.reject(error);
            }

            try {
                // Call refresh token endpoint with refresh token in Authorization header
                const response = await axios.post(
                    `${API_BASE_URL}/auth/refresh-token`,
                    {},
                    {
                        withCredentials: true,
                        headers: {
                            'Authorization': `Bearer ${refreshToken}`
                        }
                    }
                );

                const { access_token } = response.data;

                // Save new access token (refresh token remains the same)
                tokenManager.setAccessToken(access_token);

                // Update Authorization header
                if (originalRequest.headers) {
                    originalRequest.headers.Authorization = `Bearer ${access_token}`;
                }

                // Process queued requests
                processQueue(null, access_token);

                // Retry original request
                return apiClient(originalRequest);
            } catch (refreshError) {
                // Refresh failed, logout user
                processQueue(refreshError as AxiosError, null);
                handleLogout();
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }


        if (error.response?.status === 403) {
            showToast('Permission Denied', 'You do not have access to this resource.', 'error');
            console.error('[403 Forbidden]', error.response.data);
        }


        if (error.response?.status === 500) {
            showToast('System Error', 'An unexpected error occurred. Please try again later.', 'error');
            console.error('[500 Server Error]', error.response.data);
        }

        if (!error.response) {
            showToast('Network Error', 'Unable to connect to the server. Please check your connection.', 'error');
            console.error('[Network Error]', error.message);
        }

        return Promise.reject(error);
    }
);

const handleLogout = () => {
    tokenManager.clearTokens();

    if (typeof window !== 'undefined') {
        // Dispatch logout event for UI updates
        window.dispatchEvent(new CustomEvent('auth:logout'));

        // Only redirect if not already on login page to prevent loops
        if (!window.location.pathname.includes('/login')) {
            // Use replace to prevent back button from returning to protected page
            window.location.replace('/login');
        }
    }
};


const showToast = (title: string, message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    console.log(`[${type.toUpperCase()}] ${title}: ${message}`);

    if (typeof window !== 'undefined' && window.Notification && Notification.permission === 'granted') {
        new Notification(title, { body: message });
    }
};

export default apiClient;