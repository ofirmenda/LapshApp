import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { authService } from '../services/authService';
import { AppUser } from '../types/models';

type Status = 'loading' | 'signedOut' | 'signedIn';

type AuthContextValue = {
  status: Status;
  firebaseUser: FirebaseUser | null;
  appUser: AppUser | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshAppUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    return authService.onChange(async (user) => {
      setFirebaseUser(user);
      if (user) {
        const profile = await authService.loadAppUser(user.uid);
        setAppUser(profile);
        setStatus('signedIn');
      } else {
        setAppUser(null);
        setStatus('signedOut');
      }
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      firebaseUser,
      appUser,
      async login(email, password) {
        await authService.login(email.trim(), password);
      },
      async register(email, password, displayName) {
        await authService.register(email.trim(), password, displayName.trim());
      },
      async logout() {
        await authService.logout();
      },
      async resetPassword(email) {
        await authService.resetPassword(email.trim());
      },
      async refreshAppUser() {
        if (!firebaseUser) return;
        setAppUser(await authService.loadAppUser(firebaseUser.uid));
      },
    }),
    [status, firebaseUser, appUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
