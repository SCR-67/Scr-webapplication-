import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Coupon, RewardEvent, User } from '../types';
import { apiFetch, getAuthToken, setAuthToken } from '../utils/api';

interface AuthContextValue {
  user: User | null;
  coupons: Coupon[];
  rewardEvents: RewardEvent[];
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<User>;
  loginAsDemoCustomer: () => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [rewardEvents, setRewardEvents] = useState<RewardEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setCoupons([]);
      setRewardEvents([]);
      setLoading(false);
      return;
    }
    try {
      const data = await apiFetch<{ user: User; coupons: Coupon[]; rewardEvents: RewardEvent[] }>('/api/auth/me');
      setUser(data.user);
      setCoupons(data.coupons);
      setRewardEvents(data.rewardEvents);
    } catch {
      setAuthToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const data = await apiFetch<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(data.token);
    setUser(data.user);
    await refreshUser();
    return data.user;
  };

  const register = async (name: string, email: string, password: string, phone = '') => {
    const data = await apiFetch<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, phone }),
    });
    setAuthToken(data.token);
    setUser(data.user);
    await refreshUser();
    return data.user;
  };

  const loginAsDemoCustomer = async () => {
    return login('demo@scr.shop', 'Demo@1234');
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
    setCoupons([]);
    setRewardEvents([]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        coupons,
        rewardEvents,
        loading,
        login,
        register,
        loginAsDemoCustomer,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
