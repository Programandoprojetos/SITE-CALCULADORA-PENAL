import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, getFirestore, setDoc } from 'firebase/firestore';

// Firebase web config is public client config. Database writes are protected
// by firestore.rules, which must be deployed to the Firebase project.
const env = import.meta.env;
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const adminEmail = (env.VITE_ADMIN_EMAIL || '').trim().toLowerCase();
export const cloudEnabled = Object.values(firebaseConfig).every(Boolean) && Boolean(adminEmail);

let auth = null;
let database = null;
let isAdmin = false;
const authListeners = new Set();

export const authReady = cloudEnabled
  ? (() => {
      const app = initializeApp(firebaseConfig);
      auth = getAuth(app);
      database = getFirestore(app);
      return new Promise((resolve) => {
        let firstState = true;
        onAuthStateChanged(auth, (user) => {
          isAdmin = Boolean(user?.emailVerified && user.email?.toLowerCase() === adminEmail);
          authListeners.forEach((listener) => listener({ user, isAdmin }));
          if (firstState) {
            firstState = false;
            resolve(user);
          }
        });
      });
    })()
  : Promise.resolve(null);

export function subscribeAuth(listener) {
  authListeners.add(listener);
  return () => authListeners.delete(listener);
}

export function isAdminSignedIn() {
  return cloudEnabled && isAdmin;
}

export async function signInAdmin() {
  if (!cloudEnabled) throw new Error('A configuração do Firebase ainda não foi preenchida.');
  await authReady;
  const result = await signInWithPopup(auth, new GoogleAuthProvider());
  if (!result.user.emailVerified || result.user.email?.toLowerCase() !== adminEmail) {
    await signOut(auth);
    throw new Error('Esta conta Google não tem permissão para editar as regras.');
  }
}

export async function signOutAdmin() {
  if (auth) await signOut(auth);
}

export async function loadRules(defaultRules) {
  if (!cloudEnabled) {
    try {
      const stored = localStorage.getItem('calculadoraPenal.categories');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.every((item) => item && typeof item.name === 'string' && Array.isArray(item.crimes))) return parsed;
      }
    } catch (error) {
      console.warn('Não foi possível carregar regras locais.', error);
    }
    return JSON.parse(JSON.stringify(defaultRules));
  }

  await authReady;
  const reference = doc(database, 'settings', 'penalties');
  const snapshot = await getDoc(reference);
  if (snapshot.exists() && Array.isArray(snapshot.data().categories)) return snapshot.data().categories;
  if (isAdmin) await setDoc(reference, { categories: defaultRules });
  return JSON.parse(JSON.stringify(defaultRules));
}

export async function saveRules(categories) {
  if (!cloudEnabled) {
    localStorage.setItem('calculadoraPenal.categories', JSON.stringify(categories));
    return;
  }
  await authReady;
  if (!isAdmin) throw new Error('Somente a conta responsável pode editar as regras.');
  await setDoc(doc(database, 'settings', 'penalties'), { categories });
}
