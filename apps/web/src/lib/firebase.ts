import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut as firebaseSignOut,
  browserLocalPersistence,
  setPersistence,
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

// Detecta se é mobile ou Safari (que tem problemas com popup)
function isMobileOrSafari(): boolean {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent;
  const isMobile = /iPhone|iPad|iPod|Android/i.test(ua);
  const isSafari = /^((?!chrome|android).)*safari/i.test(ua);
  return isMobile || isSafari;
}

// Processa resultado do redirect (chamar no load da página de login)
export async function handleRedirectResult(): Promise<{
  idToken: string;
  user: { email: string | null; name: string | null; photoURL: string | null };
} | null> {
  const firebaseAuth = getFirebaseAuth();
  const result = await getRedirectResult(firebaseAuth);
  if (!result) return null;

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

export async function signInWithGoogle() {
  const firebaseAuth = getFirebaseAuth();
  await setPersistence(firebaseAuth, browserLocalPersistence);

  // Mobile/Safari: usa redirect (mais confiável)
  if (isMobileOrSafari()) {
    await signInWithRedirect(firebaseAuth, googleProvider);
    // Não retorna nada - o resultado vem via handleRedirectResult após reload
    return null;
  }

  // Desktop: usa popup (mais rápido)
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
  await setPersistence(firebaseAuth, browserLocalPersistence);

  // Mobile/Safari: usa redirect (mais confiável)
  if (isMobileOrSafari()) {
    await signInWithRedirect(firebaseAuth, appleProvider);
    return null;
  }

  // Desktop: usa popup (mais rápido)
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
