import React, { useState, useEffect } from 'react';
import { AuthLayout } from './components/auth/AuthLayout';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { ForgotPasswordForm } from './components/auth/ForgotPasswordForm';
import { AuthenticatedApp } from './AuthenticatedApp';
import { tokenManager } from '../lib/axios';

type AuthView = 'login' | 'register' | 'forgot-password';

export default function App() {
  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authView, setAuthView] = useState<AuthView>('login');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing token on mount
    const token = tokenManager.getAccessToken();
    if (token) {
      setIsAuthenticated(true);
    }
    setIsLoading(false);

    // Listen for logout events
    const handleLogout = () => setIsAuthenticated(false);
    window.addEventListener('auth:logout', handleLogout);

    return () => {
      window.removeEventListener('auth:logout', handleLogout);
    };
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  if (isAuthenticated) {
    return <AuthenticatedApp />;
  }

  const renderAuthContent = () => {
    switch (authView) {
      case 'login':
        return (
          <AuthLayout
            title="Welcome back"
            description="Enter your credentials to access your account"
          >
            <LoginForm
              onLogin={handleLogin}
              onForgotPassword={() => setAuthView('forgot-password')}
              onSignUp={() => setAuthView('register')}
            />
          </AuthLayout>
        );
      case 'register':
        return (
          <AuthLayout
            title="Create an account"
            description="Enter your information to create an account"
          >
            <RegisterForm
              onRegister={handleLogin}
              onSignIn={() => setAuthView('login')}
            />
          </AuthLayout>
        );
      case 'forgot-password':
        return (
          <AuthLayout
            title="Reset Password"
            description="Enter your email to reset your password"
          >
            <ForgotPasswordForm
              onBack={() => setAuthView('login')}
            />
          </AuthLayout>
        );
    }
  };

  return renderAuthContent();
}

