import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Auth,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Inicializa Firebase apenas no cliente
let app: FirebaseApp | undefined;
let auth: Auth | undefined;

function getFirebaseAuth(): Auth {
  if (typeof window === "undefined") {
    throw new Error("Firebase auth can only be used on the client side");
  }

  if (!app) {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  }

  if (!auth) {
    auth = getAuth(app);
  }

  return auth;
}

// Providers
const googleProvider = new GoogleAuthProvider();
const appleProvider = new OAuthProvider("apple.com");

appleProvider.addScope("email");
appleProvider.addScope("name");

export async function signInWithGoogle() {
  const firebaseAuth = getFirebaseAuth();

  // Faz logout antes para evitar conflitos com sessão existente
  if (firebaseAuth.currentUser) {
    await firebaseSignOut(firebaseAuth);
  }

  const result = await signInWithPopup(firebaseAuth, googleProvider);
  const idToken = await result.user.getIdToken();
  return {
    idToken,
    user: {
      email: result.user.email,
      name: result.user.displayName,
      photoURL: result.user.photoURL,
    },
  };
}

export async function signInWithApple() {
  const firebaseAuth = getFirebaseAuth();

  // Faz logout antes para evitar conflitos com sessão existente
  if (firebaseAuth.currentUser) {
    await firebaseSignOut(firebaseAuth);
  }

  const result = await signInWithPopup(firebaseAuth, appleProvider);
  const idToken = await result.user.getIdToken();
  return {
    idToken,
    user: {
      email: result.user.email,
      name: result.user.displayName,
      photoURL: result.user.photoURL,
    },
  };
}

export async function signOut() {
  const firebaseAuth = getFirebaseAuth();
  await firebaseSignOut(firebaseAuth);
}

export { getFirebaseAuth as getAuth };
