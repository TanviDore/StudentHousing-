'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'STUDENT' | 'OWNER' | 'ADMIN';
  verified: boolean;
  profilePic?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, role: string) => Promise<void>;
  loginWithGoogleMock: (email: string, name: string, profilePic?: string) => Promise<void>;
  logout: () => void;
  updateProfile: (name: string, profilePic?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      setToken(savedToken);
      // Fetch current profile
      apiRequest('/auth/profile', 'GET', null, savedToken)
        .then((profile) => {
          setUser(profile);
        })
        .catch(() => {
          // Token expired or invalid
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const res = await apiRequest('/auth/login', 'POST', { email, password });
    localStorage.setItem('token', res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const register = async (email: string, password: string, name: string, role: string) => {
    const res = await apiRequest('/auth/register', 'POST', { email, password, name, role });
    localStorage.setItem('token', res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const loginWithGoogleMock = async (email: string, name: string, profilePic?: string) => {
    const res = await apiRequest('/auth/google', 'POST', { email, name, profilePic });
    localStorage.setItem('token', res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (name: string, profilePic?: string) => {
    const updated = await apiRequest('/auth/profile', 'PUT', { name, profilePic }, token);
    setUser((prev) => (prev ? { ...prev, name: updated.name, profilePic: updated.profilePic } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        loginWithGoogleMock,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
