import { orderBy } from 'firebase/firestore';
import { createCrud } from './firestoreCrud';
import { Place } from '../types/models';

const crud = createCrud<Place>('places');

export const placeService = {
  create: (data: Omit<Place, 'id' | 'createdAt' | 'updatedAt'>) => crud.create(data),
  getAll: () => crud.getAll(orderBy('createdAt', 'desc')),
  getById: (id: string) => crud.getById(id),
  update: crud.update,
  remove: crud.remove,
  subscribe: (cb: (rows: (Place & { id: string })[]) => void, onError?: (err: Error) => void) =>
    crud.subscribe(cb, onError, orderBy('createdAt', 'desc')),
};
