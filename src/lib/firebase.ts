import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';
import { getFunctions, type Functions } from 'firebase/functions';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getDatabase, type Database } from 'firebase/database';

// ---------- config ----------
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
};

/** Whether the app should attempt to connect to Firebase */
export const USE_FIREBASE =
  import.meta.env.VITE_USE_FIREBASE === 'true' &&
  !!firebaseConfig.apiKey &&
  firebaseConfig.apiKey !== 'your_key';

// ---------- singletons (lazy) ----------
let _app: FirebaseApp | null = null;
let _db: Firestore | null = null;
let _auth: Auth | null = null;
let _functions: Functions | null = null;
let _storage: FirebaseStorage | null = null;
let _rtdb: Database | null = null;

function getApp(): FirebaseApp {
  if (!_app) {
    _app = initializeApp(firebaseConfig);
  }
  return _app;
}

export function getDb(): Firestore {
  if (!_db) {
    _db = initializeFirestore(getApp(), {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  }
  return _db;
}

export function getFirebaseAuth(): Auth {
  if (!_auth) {
    _auth = getAuth(getApp());
  }
  return _auth;
}

export function getFirebaseFunctions(): Functions {
  if (!_functions) {
    _functions = getFunctions(getApp(), 'asia-south1');
  }
  return _functions;
}

export function getFirebaseStorage(): FirebaseStorage {
  if (!_storage) {
    _storage = getStorage(getApp());
  }
  return _storage;
}

export function getRtdb(): Database {
  if (!_rtdb) {
    _rtdb = getDatabase(getApp());
  }
  return _rtdb;
}

// Messaging is loaded lazily only when the user enables notifications
// because it requires a service worker and permission prompt.
export async function getFirebaseMessaging() {
  const { getMessaging, getToken, onMessage } = await import('firebase/messaging');
  const messaging = getMessaging(getApp());
  return { messaging, getToken, onMessage };
}

// Analytics loaded lazily to avoid blocking first paint
export async function getFirebaseAnalytics() {
  const { getAnalytics } = await import('firebase/analytics');
  return getAnalytics(getApp());
}
