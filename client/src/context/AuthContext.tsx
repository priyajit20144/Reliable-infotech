import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authService } from '../services/authService';
import { websocketService } from '../services/websocketService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (data: { email: string; password: string }) => Promise<User>;
  register: (data: { name: string; email: string; password: string; phone?: string }) => Promise<User>;
  logout: () => Promise<void>;
  updateUser: (updatedUser: User) => void;
  isAdmin: boolean;
  isTeamMember: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('devcraft_token'));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchMe = async () => {
      const storedToken = localStorage.getItem('devcraft_token');
      if (!storedToken) {
        setLoading(false);
        return;
      }
      try {
        const res = await authService.getMe();
        if (res.success && res.user) {
          setUser(res.user);
          websocketService.connect({ id: res.user.id, role: res.user.role });
        } else {
          localStorage.removeItem('devcraft_token');
          setToken(null);
          setUser(null);
          websocketService.resetIdentity();
        }
      } catch (_err) {
        localStorage.removeItem('devcraft_token');
        setToken(null);
        setUser(null);
        websocketService.resetIdentity();
      } finally {
        setLoading(false);
      }
    };

    fetchMe();
  }, []);

  const saveAccountProfile = (accountUser: User) => {
    try {
      localStorage.setItem(
        'reliable_saved_account',
        JSON.stringify({
          id: accountUser.id,
          name: accountUser.name,
          email: accountUser.email,
          role: accountUser.role,
          avatar: accountUser.avatar || '',
          lastActive: new Date().toISOString(),
        })
      );
      localStorage.setItem('reliable_remembered_email', accountUser.email);
    } catch {}
  };

  const login = async (data: { email: string; password: string }): Promise<User> => {
    const res = await authService.login(data);
    if (res.success && res.token && res.user) {
      localStorage.setItem('devcraft_token', res.token);
      setToken(res.token);
      setUser(res.user);
      saveAccountProfile(res.user);
      websocketService.connect({ id: res.user.id, role: res.user.role });
      return res.user;
    }
    throw new Error(res.message || 'Login failed. Please check your credentials.');
  };

  const register = async (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<User> => {
    const res = await authService.register(data);
    if (res.success && res.token && res.user) {
      localStorage.setItem('devcraft_token', res.token);
      setToken(res.token);
      setUser(res.user);
      saveAccountProfile(res.user);
      websocketService.connect({ id: res.user.id, role: res.user.role });
      return res.user;
    }
    throw new Error(res.message || 'Registration failed.');
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (_e) {
      // Ignore network errors during logout
    } finally {
      localStorage.removeItem('devcraft_token');
      setToken(null);
      setUser(null);
      websocketService.resetIdentity();
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    saveAccountProfile(updatedUser);
    websocketService.identify({ id: updatedUser.id, role: updatedUser.role });
  };

  const isAdmin = user?.role === 'ADMIN';
  const isTeamMember = user?.role === 'ADMIN' || user?.role === 'TEAM_MEMBER';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        updateUser,
        isAdmin,
        isTeamMember,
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
