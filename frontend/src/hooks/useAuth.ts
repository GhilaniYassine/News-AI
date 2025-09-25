import { useState, useEffect } from 'react';

interface AuthState {
  isAuthenticated: boolean;
  user: { username: string } | null;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
  });

  useEffect(() => {
    // Check localStorage for existing session
    const storedAuth = localStorage.getItem('pulsewave_auth');
    if (storedAuth) {
      try {
        const parsed = JSON.parse(storedAuth);
        setAuthState(parsed);
      } catch (error) {
        console.error('Failed to parse stored auth:', error);
        localStorage.removeItem('pulsewave_auth');
      }
    }
  }, []);

  const login = (username: string, password: string): boolean => {
    // Simple mock authentication
    if (username === 'admin' && password === 'admin') {
      const newAuthState = {
        isAuthenticated: true,
        user: { username },
      };
      setAuthState(newAuthState);
      localStorage.setItem('pulsewave_auth', JSON.stringify(newAuthState));
      return true;
    }
    return false;
  };

  const logout = () => {
    const newAuthState = {
      isAuthenticated: false,
      user: null,
    };
    setAuthState(newAuthState);
    localStorage.removeItem('pulsewave_auth');
  };

  const signup = (name: string, email: string, password: string, confirmPassword: string): boolean => {
    // Mock signup - just authenticate immediately for demo
    if (name && email && password === confirmPassword) {
      const newAuthState = {
        isAuthenticated: true,
        user: { username: name },
      };
      setAuthState(newAuthState);
      localStorage.setItem('pulsewave_auth', JSON.stringify(newAuthState));
      return true;
    }
    return false;
  };

  return {
    ...authState,
    login,
    logout,
    signup,
  };
};