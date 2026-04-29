import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';
import { AppUser, Profile } from '../types/models';

// 'needsLink' = the user is authenticated but hasn't picked which lapshapp
// friend they are. The router uses it to inject ClaimProfileScreen between
// auth and the main tabs.
type Status = 'loading' | 'signedOut' | 'needsLink' | 'signedIn';

type AuthContextValue = {
  status: Status;
  firebaseUser: FirebaseUser | null;
  appUser: AppUser | null;
  myProfile: (Profile & { id: string }) | null;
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
  const [myProfile, setMyProfile] = useState<(Profile & { id: string }) | null>(null);
  // `loading` covers two distinct waits: (1) Firebase restoring the auth
  // session on startup, and (2) the first claimedByUid query coming back.
  // Until BOTH resolve we don't know whether to show auth, claim, or tabs.
  const [authResolved, setAuthResolved] = useState(false);
  const [profileResolved, setProfileResolved] = useState(false);
  const profileUnsubRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return authService.onChange(async (user) => {
      setFirebaseUser(user);
      setAuthResolved(true);
      if (user) {
        const appUser = await authService.loadAppUser(user.uid);
        setAppUser(appUser);
      } else {
        setAppUser(null);
        setMyProfile(null);
        setProfileResolved(true);
      }
    });
  }, []);

  // Mirror the user's claimed profile in real time. Resubscribe whenever the
  // signed-in uid changes; tear down on sign-out.
  useEffect(() => {
    profileUnsubRef.current?.();
    profileUnsubRef.current = null;

    if (!firebaseUser) return;

    setProfileResolved(false);
    profileUnsubRef.current = profileService.subscribeMine(firebaseUser.uid, (mine) => {
      setMyProfile(mine);
      setProfileResolved(true);
    });

    return () => {
      profileUnsubRef.current?.();
      profileUnsubRef.current = null;
    };
  }, [firebaseUser]);

  const status: Status = !authResolved || (firebaseUser && !profileResolved)
    ? 'loading'
    : !firebaseUser
      ? 'signedOut'
      : myProfile
        ? 'signedIn'
        : 'needsLink';

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      firebaseUser,
      appUser,
      myProfile,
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
    [status, firebaseUser, appUser, myProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
