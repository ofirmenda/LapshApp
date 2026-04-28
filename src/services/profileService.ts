import { orderBy } from 'firebase/firestore';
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
};
