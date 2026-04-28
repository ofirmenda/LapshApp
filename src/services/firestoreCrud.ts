import {
  CollectionReference,
  DocumentData,
  QueryConstraint,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase/config';

type WithId<T> = T & { id: string };

/**
 * Thin wrapper that gives every collection the same CRUD surface so the
 * per-entity service files can stay short and consistent.
 */
export function createCrud<T extends DocumentData>(collectionName: string) {
  const ref = collection(db, collectionName) as CollectionReference<T>;

  return {
    ref,

    async create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
      const payload = {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      } as unknown as T;
      const created = await addDoc(ref, payload);
      return created.id;
    },

    async getAll(...constraints: QueryConstraint[]): Promise<WithId<T>[]> {
      const q = constraints.length ? query(ref, ...constraints) : ref;
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }));
    },

    async getById(id: string): Promise<WithId<T> | null> {
      const snap = await getDoc(doc(db, collectionName, id));
      return snap.exists() ? ({ id: snap.id, ...(snap.data() as T) }) : null;
    },

    async update(id: string, patch: Partial<T>): Promise<void> {
      await updateDoc(doc(db, collectionName, id), {
        ...patch,
        updatedAt: serverTimestamp(),
      } as DocumentData);
    },

    async remove(id: string): Promise<void> {
      await deleteDoc(doc(db, collectionName, id));
    },

    /**
     * Realtime subscription. Returns the unsubscribe function so callers can
     * tear it down inside `useEffect`'s cleanup.
     */
    subscribe(
      cb: (rows: WithId<T>[]) => void,
      onError?: (err: Error) => void,
      ...constraints: QueryConstraint[]
    ): () => void {
      const q = constraints.length ? query(ref, ...constraints) : ref;
      return onSnapshot(
        q,
        (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }))),
        (err) => onError?.(err),
      );
    },
  };
}
