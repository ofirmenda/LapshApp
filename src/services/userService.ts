import { doc, getDoc, getDocs, collection, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { AppUser, UpdateInput } from '../types/models';

const COL = 'users';

export const userService = {
  async getById(uid: string): Promise<AppUser | null> {
    const snap = await getDoc(doc(db, COL, uid));
    return snap.exists() ? (snap.data() as AppUser) : null;
  },

  async getAll(): Promise<AppUser[]> {
    const snap = await getDocs(collection(db, COL));
    return snap.docs.map((d) => d.data() as AppUser);
  },

  /** Users may patch their own document. Rules enforce ownership. */
  async update(uid: string, patch: UpdateInput<AppUser>): Promise<void> {
    await updateDoc(doc(db, COL, uid), { ...patch, updatedAt: serverTimestamp() });
  },
};
