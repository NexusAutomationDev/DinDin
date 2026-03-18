import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Auth,
} from "firebase/auth";
import { logger } from "./logger";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Valida configuração do Firebase
function validateFirebaseConfig() {
  const requiredKeys = [
    "apiKey",
    "authDomain",
    "projectId",
    "storageBucket",
    "messagingSenderId",
    "appId",
  ];

  const missing = requiredKeys.filter((key) => !firebaseConfig[key as keyof typeof firebaseConfig]);

  if (missing.length > 0) {
    const error = `Firebase config incompleto. Faltam: ${missing.join(", ")}`;
    logger.error(error);
    throw new Error(error);
  }
}

// Inicializa Firebase apenas no cliente
let app: FirebaseApp | undefined;
let auth: Auth | undefined;

function getFirebaseAuth(): Auth {
  if (typeof window === "undefined") {
    throw new Error("Firebase auth can only be used on the client side");
  }

  try {
    validateFirebaseConfig();

    if (!app) {
      logger.info("Inicializando Firebase...");
      app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
      logger.info("Firebase inicializado com sucesso");
    }

    if (!auth) {
      auth = getAuth(app);
    }

    return auth;
  } catch (error) {
    logger.error("Erro ao inicializar Firebase:", error);
    throw error;
  }
}

// Providers
const googleProvider = new GoogleAuthProvider();
const appleProvider = new OAuthProvider("apple.com");

appleProvider.addScope("email");
appleProvider.addScope("name");

export async function signInWithGoogle() {
  try {
    logger.info("Iniciando login com Google...");
    const firebaseAuth = getFirebaseAuth();

    // Faz logout antes para evitar conflitos com sessão existente
    if (firebaseAuth.currentUser) {
      logger.info("Fazendo logout da sessão anterior...");
      await firebaseSignOut(firebaseAuth);
    }

    logger.info("Abrindo popup de login do Google...");
    const result = await signInWithPopup(firebaseAuth, googleProvider);

    logger.info("Login bem-sucedido, obtendo ID token...");
    const idToken = await result.user.getIdToken();

    logger.info("ID token obtido com sucesso");
    return {
      idToken,
      user: {
        email: result.user.email,
        name: result.user.displayName,
        photoURL: result.user.photoURL,
      },
    };
  } catch (error) {
    const firebaseError = error as { code?: string; message?: string; stack?: string };
    logger.error("Erro no signInWithGoogle:", {
      code: firebaseError?.code,
      message: firebaseError?.message,
      stack: firebaseError?.stack,
      fullError: error,
    });

    // Traduz erros comuns do Firebase
    if (firebaseError?.code === "auth/popup-closed-by-user") {
      throw new Error("Login cancelado pelo usuário");
    } else if (firebaseError?.code === "auth/popup-blocked") {
      throw new Error("Popup bloqueado. Permita popups neste site.");
    } else if (firebaseError?.code === "auth/cancelled-popup-request") {
      throw new Error("Solicitação de login cancelada");
    } else if (firebaseError?.code === "auth/unauthorized-domain") {
      throw new Error("Domínio não autorizado no Firebase Console");
    }

    throw error;
  }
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
