import { orderBy } from 'firebase/firestore';
import { createCrud } from './firestoreCrud';
import { Memory } from '../types/models';
import { storageService } from './storageService';

const crud = createCrud<Memory>('memories');

export const memoryService = {
  create: (data: Omit<Memory, 'id' | 'createdAt' | 'updatedAt'>) => crud.create(data),
  getAll: () => crud.getAll(orderBy('date', 'desc')),
  getById: (id: string) => crud.getById(id),
  update: crud.update,
  remove: crud.remove,
  subscribe: (cb: (rows: (Memory & { id: string })[]) => void, onError?: (err: Error) => void) =>
    crud.subscribe(cb, onError, orderBy('date', 'desc')),

  /**
   * Helper that uploads a batch of local image URIs to Storage and returns the
   * download URLs in the same order. Use it before calling `create`/`update`
   * so the Firestore doc only stores final HTTPS URLs.
   */
  async uploadImages(memoryId: string, localUris: string[]): Promise<string[]> {
    return Promise.all(
      localUris.map((uri, i) =>
        storageService.uploadImage(`memories/${memoryId}/${Date.now()}_${i}.jpg`, uri),
      ),
    );
  },
};
