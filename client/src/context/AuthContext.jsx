import React, { createContext, useState, useEffect, useContext } from 'react';
import api, { setAccessToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize and check user session
  const checkSession = async () => {
    try {
      // Try to get profile details
      const response = await api.get('/auth/me');
      setUser(response.data.user);
      setProfile(response.data.profile);
    } catch (error) {
      // If unauthorized, attempt to silent refresh
      try {
        const refreshRes = await api.post('/auth/refresh');
        setAccessToken(refreshRes.data.accessToken);
        const retryMe = await api.get('/auth/me');
        setUser(retryMe.data.user);
        setProfile(retryMe.data.profile);
      } catch (refreshErr) {
        // No session available, fallback to Guest
        setUser(null);
        setProfile(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSession();

    // Listen to expired event emitted by axios interceptor
    const handleExpired = () => {
      setUser(null);
      setProfile(null);
    };

    window.addEventListener('auth-expired', handleExpired);
    return () => {
      window.removeEventListener('auth-expired', handleExpired);
    };
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      setAccessToken(response.data.accessToken);
      
      // Load user profile
      const meResponse = await api.get('/auth/me');
      setUser(meResponse.data.user);
      setProfile(meResponse.data.profile);
      return { success: true, role: meResponse.data.user.role };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed. Please check credentials.';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout request failed', err);
    } finally {
      setAccessToken('');
      setUser(null);
      setProfile(null);
      setLoading(false);
    }
  };

  const updateProfileState = (newProfile) => {
    setProfile(newProfile);
  };

  const value = {
    user,
    profile,
    loading,
    login,
    logout,
    updateProfileState,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'Super Admin' || user?.role === 'HOD'
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
