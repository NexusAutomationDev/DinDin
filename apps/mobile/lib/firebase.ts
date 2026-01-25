import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithCredential,
  signOut as firebaseSignOut,
  type Auth,
} from 'firebase/auth';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

// Necessário para React Native
WebBrowser.maybeCompleteAuthSession();

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Inicializa Firebase
let app: FirebaseApp | undefined;
let auth: Auth | undefined;

function getFirebaseAuth(): Auth {
  if (!app) {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  }

  if (!auth) {
    auth = getAuth(app);
  }

  return auth;
}

/**
 * Hook para autenticação com Google
 * Deve ser usado em componentes React
 */
export function useGoogleAuth() {
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: process.env.EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID,
  });

  return { request, response, promptAsync };
}

/**
 * Sign in with Google - processa o ID token do Google
 * e retorna o ID token do Firebase para enviar ao backend
 */
export async function signInWithGoogleToken(idToken: string) {
  try {
    const firebaseAuth = getFirebaseAuth();

    // Faz logout antes para evitar conflitos com sessão existente
    if (firebaseAuth.currentUser) {
      await firebaseSignOut(firebaseAuth);
    }

    // Cria credencial do Firebase com o ID token do Google
    const googleCredential = GoogleAuthProvider.credential(idToken);

    // Faz login no Firebase com a credencial
    const userCredential = await signInWithCredential(firebaseAuth, googleCredential);

    // Obtém o ID token do Firebase para enviar ao backend
    const firebaseIdToken = await userCredential.user.getIdToken();

    return {
      idToken: firebaseIdToken,
      user: {
        email: userCredential.user.email,
        name: userCredential.user.displayName,
        photoURL: userCredential.user.photoURL,
      },
    };
  } catch (error) {
    console.error('Error signing in with Google:', error);
    throw error;
  }
}

/**
 * Faz logout do Firebase
 */
export async function signOut() {
  try {
    const firebaseAuth = getFirebaseAuth();
    await firebaseSignOut(firebaseAuth);
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
}

export { getFirebaseAuth as getAuth };
