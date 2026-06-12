import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDoc, getDocFromServer, collection, getDocs } from 'firebase/firestore';

// Default configuration provided in the prompt for the "bolaocabras" project
const defaultFirebaseConfig = {
  apiKey: "AIzaSyBPRasmf7N5k11qgYqQpO1D8gp2VvXyrwA",
  authDomain: "bolaocabras.firebaseapp.com",
  projectId: "bolaocabras",
  storageBucket: "bolaocabras.firebasestorage.app",
  messagingSenderId: "826150823745",
  appId: "1:826150823745:web:6cc85f0b65cd28531de3c0"
};

// Retrieve values dynamically using environment variables or fallbacks
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || defaultFirebaseConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || defaultFirebaseConfig.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || defaultFirebaseConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || defaultFirebaseConfig.storageBucket,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || defaultFirebaseConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || defaultFirebaseConfig.appId,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Validates the connection to Firestore as outlined in the system instructions
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Please check your Firebase configuration or internet connection. Client is offline.");
    }
  }
}
testConnection();

// System Rules operation types
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

/**
 * Global Firestore Error handler conforming strictly to system specifications
 */
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error details: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Helper to fetch complete user profile data from Firestore
 */
export async function getCurrentUserProfile(uid?: string): Promise<any> {
  const targetUid = uid || auth.currentUser?.uid;
  if (!targetUid) {
    return null;
  }
  const path = `users/${targetUid}`;
  try {
    const userDocRef = doc(db, 'users', targetUid);
    const userDocSnap = await getDoc(userDocRef);
    if (userDocSnap.exists()) {
      const data = userDocSnap.data();
      return {
        ...data,
        photoURL: data.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${data.username || targetUid}`
      };
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Sorting logic matching the requested specification:
 * 1. points DESC
 * 2. totalPredictions DESC
 * 3. createdAt ASC
 */
export function sortRankingUsers(users: any[]): any[] {
  return [...users].sort((a, b) => {
    // 1. points DESC
    const ptsA = typeof a.points === 'number' ? a.points : 0;
    const ptsB = typeof b.points === 'number' ? b.points : 0;
    if (ptsB !== ptsA) {
      return ptsB - ptsA;
    }

    // 2. totalPredictions DESC
    const predA = typeof a.totalPredictions === 'number' ? a.totalPredictions : 0;
    const predB = typeof b.totalPredictions === 'number' ? b.totalPredictions : 0;
    if (predB !== predA) {
      return predB - predA;
    }

    // 3. createdAt ASC
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return dateA - dateB;
  });
}

/**
 * Searches all users, orders and returns sorted list matching requested ranking standards
 */
export async function getRanking(): Promise<any[]> {
  const pathForGetDocs = 'users';
  try {
    const querySnapshot = await getDocs(collection(db, pathForGetDocs));
    const users: any[] = [];
    querySnapshot.forEach((docSnap) => {
      if (docSnap.exists()) {
        users.push({
          id: docSnap.id,
          ...docSnap.data()
        });
      }
    });

    const sorted = sortRankingUsers(users);

    // DEBUG: Registrar Quantidade de usuários carregados, Primeiro usuário retornado e Pontuação do líder
    console.log(`[getRanking DEBUG] Usuários carregados: ${sorted.length}`);
    if (sorted.length > 0) {
      console.log(`[getRanking DEBUG] Primeiro usuário retornado: UID = ${sorted[0].uid || sorted[0].id}, Username = @${sorted[0].username}`);
      console.log(`[getRanking DEBUG] Pontuação do líder: ${sorted[0].points} pts`);
    } else {
      console.log(`[getRanking DEBUG] Nenhum usuário retornado.`);
    }

    return sorted;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, pathForGetDocs);
  }
}

