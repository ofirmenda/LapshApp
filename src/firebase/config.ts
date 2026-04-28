import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { Auth, getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const required = (key: string) => {
  const v = process.env[key];
  if (!v) {
    throw new Error(
      `Missing required env var ${key}. Copy .env.example to .env and fill in your Firebase config.`,
    );
  }
  return v;
};

const firebaseConfig = {
  apiKey: required('EXPO_PUBLIC_FIREBASE_API_KEY'),
  authDomain: required('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: required('EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
  storageBucket: required('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: required('EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: required('EXPO_PUBLIC_FIREBASE_APP_ID'),
};

export const firebaseApp: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

// On native we must initialize Auth with AsyncStorage persistence; on web the
// SDK uses its own persistence layer and initializeAuth would error if called
// twice during fast refresh.
export const auth: Auth =
  Platform.OS === 'web'
    ? getAuth(firebaseApp)
    : (() => {
        try {
          return initializeAuth(firebaseApp, {
            persistence: getReactNativePersistence(AsyncStorage),
          });
        } catch {
          return getAuth(firebaseApp);
        }
      })();

export const db: Firestore = getFirestore(firebaseApp);
export const storage: FirebaseStorage = getStorage(firebaseApp);
