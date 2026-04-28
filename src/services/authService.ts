import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { AppUser } from '../types/models';

// Flip to false once the friend group is fully onboarded to lock down sign-up.
export const ALLOW_REGISTRATION = true;

export const authService = {
  current(): FirebaseUser | null {
    return auth.currentUser;
  },

  onChange(cb: (user: FirebaseUser | null) => void): () => void {
    return onAuthStateChanged(auth, cb);
  },

  async login(email: string, password: string): Promise<FirebaseUser> {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  },

  async register(email: string, password: string, displayName: string): Promise<FirebaseUser> {
    if (!ALLOW_REGISTRATION) {
      throw new Error('הרשמה סגורה. בקש ממנהל להוסיף אותך.');
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName });

    const userDoc: Omit<AppUser, 'createdAt'> & { createdAt: ReturnType<typeof serverTimestamp> } = {
      uid: cred.user.uid,
      displayName,
      email,
      role: 'member',
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', cred.user.uid), userDoc);
    return cred.user;
  },

  async logout(): Promise<void> {
    await signOut(auth);
  },

  async resetPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(auth, email);
  },

  async loadAppUser(uid: string): Promise<AppUser | null> {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as AppUser) : null;
  },
};
