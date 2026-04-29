import { orderBy, where } from 'firebase/firestore';
import { createCrud } from './firestoreCrud';
import { Profile } from '../types/models';

const crud = createCrud<Profile>('profiles');

export const profileService = {
  create: (data: Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>) => crud.create(data),
  getAll: () => crud.getAll(orderBy('name')),
  getById: (id: string) => crud.getById(id),
  update: crud.update,
  remove: crud.remove,
  subscribe: (
    cb: (rows: (Profile & { id: string })[]) => void,
    onError?: (err: Error) => void,
  ) => crud.subscribe(cb, onError, orderBy('name')),

  // Live subscription to "the profile this user has claimed". Emits the first
  // matching profile or `null` when none is claimed yet — that signal drives
  // the routing decision between ClaimProfileScreen and MainTabs.
  subscribeMine: (
    uid: string,
    cb: (mine: (Profile & { id: string }) | null) => void,
    onError?: (err: Error) => void,
  ) =>
    crud.subscribe(
      (rows) => cb(rows[0] ?? null),
      onError,
      where('claimedByUid', '==', uid),
    ),

  // Atomically link a profile to a user. The picker always restricts choices
  // to profiles where `claimedByUid` is unset, so a race between two users
  // tapping the same card is the only realistic loss path — Firestore rules
  // should catch that on the write attempt.
  claim: (profileId: string, uid: string) => crud.update(profileId, { claimedByUid: uid }),
};
