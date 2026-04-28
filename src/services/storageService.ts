import { deleteObject, getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { storage } from '../firebase/config';

/**
 * Convert a local URI (file://, content://, blob:, https://) to a Blob via
 * `fetch`. This works in both Expo (native + web) for any source the runtime
 * can read.
 */
async function uriToBlob(uri: string): Promise<Blob> {
  const res = await fetch(uri);
  return res.blob();
}

export const storageService = {
  /**
   * Upload an image to a deterministic path. Returns the public download URL.
   * Path examples (matching Storage rules):
   *   - memories/{memoryId}/{filename}
   *   - profiles/{profileId}/{filename}
   *   - places/{placeId}/{filename}
   */
  async uploadImage(path: string, localUri: string): Promise<string> {
    const blob = await uriToBlob(localUri);
    const ref = storageRef(storage, path);
    await uploadBytes(ref, blob, { contentType: blob.type || 'image/jpeg' });
    return getDownloadURL(ref);
  },

  async remove(path: string): Promise<void> {
    await deleteObject(storageRef(storage, path));
  },

  pathFor: {
    memory: (memoryId: string, filename: string) => `memories/${memoryId}/${filename}`,
    profile: (profileId: string, filename: string) => `profiles/${profileId}/${filename}`,
    place: (placeId: string, filename: string) => `places/${placeId}/${filename}`,
  },
};
