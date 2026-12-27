import { useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi.js';
import { setAuthFailureHandler } from '../api/axios.js';
import { AuthContext } from './authContext.js';

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    // Refresh fail ho jaye to user ko logged out maan lo
    setAuthFailureHandler(() => {
      if (isActive) {
        setUser(null);
      }
    });

    // Page khulte hi check karo ki koi logged in hai ya nahi
    const loadUser = async () => {
      try {
        const response = await authApi.getMe();
        if (isActive) {
          setUser(response.data.data.user);
        }
      } catch {
        if (isActive) {
          setUser(null);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadUser();

    return () => {
      isActive = false;
      setAuthFailureHandler(null);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await authApi.login(credentials);
    setUser(response.data.data.user);
    return response.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      // Server fail bhi ho, to bhi yahan se user hata do
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      setUser,
    }),
    [user, isLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;