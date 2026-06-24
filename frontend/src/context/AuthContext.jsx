import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize Auth State from Local Storage
  useEffect(() => {
    const savedToken = localStorage.getItem('propspace_token');
    const savedUser = localStorage.getItem('propspace_user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);

    // Event handler for 401 Unauthorized errors from the API layer
    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('auth-unauthorized', handleUnauthorized);

    // Clean up event listener during component unmounting to prevent memory leakage
    return () => {
      window.removeEventListener('auth-unauthorized', handleUnauthorized);
    };
  }, []);

  // Register action
  const registerUser = async (username, email, password) => {
    const data = await api.post('/api/auth/register', { username, email, password });
    
    setToken(data.token);
    setUser(data.user);
    
    localStorage.setItem('propspace_token', data.token);
    localStorage.setItem('propspace_user', JSON.stringify(data.user));
    
    return data.user;
  };

  // Login action
  const loginUser = async (email, password) => {
    const data = await api.post('/api/auth/login', { email, password });
    
    setToken(data.token);
    setUser(data.user);
    
    localStorage.setItem('propspace_token', data.token);
    localStorage.setItem('propspace_user', JSON.stringify(data.user));
    
    return data.user;
  };

  // Logout action
  const logoutUser = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('propspace_token');
    localStorage.removeItem('propspace_user');
  };

  // Update Profile details in context
  const updateUserProfile = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('propspace_user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    registerUser,
    loginUser,
    logoutUser,
    updateUserProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be consumed within an AuthProvider');
  }
  return context;
};
