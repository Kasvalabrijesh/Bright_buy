import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface User {
  id: number;
  email: string;
  name: string;
  address?: string;
  phone?: string;
  is_admin?: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  signup: (email: string, password: string, name: string) => Promise<User>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to restore user from localStorage
    const savedUser = localStorage.getItem('brightbuy_user');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        // Optionally verify user with backend (non-blocking)
        api.getCurrentUser()
          .then((currentUser) => {
            setUser(currentUser);
            localStorage.setItem('brightbuy_user', JSON.stringify(currentUser));
          })
          .catch(() => {
            // Backend verification failed, but keep user from localStorage
            // User will be logged out on next API call if session is invalid
          });
      } catch (error) {
        // Invalid user data, clear it
        localStorage.removeItem('brightbuy_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const userData = await api.login(email, password);
      setUser(userData);
      localStorage.setItem('brightbuy_user', JSON.stringify(userData));
      return userData; // Return user data for redirect logic
    } catch (error: any) {
      throw new Error(error.message || 'Invalid email or password');
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    try {
      const userData = await api.register(email, password, name);
      setUser(userData);
      localStorage.setItem('brightbuy_user', JSON.stringify(userData));
      return userData; // Return user data for redirect logic
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed');
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('brightbuy_user');
  };

  const updateProfile = async (data: Partial<User>) => {
    if (!user) {
      throw new Error('Not authenticated');
    }
    try {
      const updatedUser = await api.updateProfile(data);
      setUser(updatedUser);
      localStorage.setItem('brightbuy_user', JSON.stringify(updatedUser));
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update profile');
    }
  };

  const isAdmin = user?.is_admin || false;

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, updateProfile, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
