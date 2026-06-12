import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail, 
  onAuthStateChanged,
  AuthError
} from 'firebase/auth';
import { 
  setDoc, 
  doc, 
  collection, 
  query, 
  where, 
  getDocs 
} from 'firebase/firestore';
import { User } from '../types';
import { auth, db, OperationType, handleFirestoreError, getCurrentUserProfile } from '../services/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  register: (fullName: string, username: string, email: string, password: string) => Promise<User>;
  resetPassword: (email: string) => Promise<void>;
  navigateTo: (path: string) => void;
  currentPath: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname);

  // Synchronize browser native window popstate for simple paths routing
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.dispatchEvent(new Event('popstate'));
  };

  // Monitor Firebase Authentication state change (Standard Firebase persistence listener)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        try {
          const profile = await getCurrentUserProfile(firebaseUser.uid);
          if (profile) {
            setUser(profile);
          } else {
            // Profile document might not exist yet during register flow, wait for register to write it
            setUser(null);
          }
        } catch (error) {
          console.error("Erro ao carregar perfil persistente do usuário:", error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Standard user register using Firebase Auth & Firestore /users/{uid} document mapping
  const register = async (fullName: string, username: string, email: string, password: string): Promise<User> => {
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedUsername = username.toLowerCase().trim();

    // 1. Prior check for duplicate username in Firestore
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', normalizedUsername));
    let querySnapshot;
    try {
      querySnapshot = await getDocs(q);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'users');
    }

    if (querySnapshot && !querySnapshot.empty) {
      throw new Error("Este nome de usuário (username) já está cadastrado por outra pessoa.");
    }

    try {
      // 2. Create the user credential in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      const createdUid = userCredential.user.uid;

      // 3. Save profile data in Firestore users collection (users/{uid})
      const userData = {
        uid: createdUid,
        name: fullName.trim(),
        username: normalizedUsername,
        email: normalizedEmail,
        createdAt: new Date().toISOString(),
        points: 0,
        totalPredictions: 0
      };

      const userDocRef = doc(db, 'users', createdUid);
      try {
        await setDoc(userDocRef, userData);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${createdUid}`);
      }

      // Conforms to types/User interface used client-side
      const userProfile: User = {
        uid: createdUid,
        name: userData.name,
        username: userData.username,
        email: userData.email,
        photoURL: `https://api.dicebear.com/7.x/adventurer/svg?seed=${normalizedUsername}`,
        createdAt: userData.createdAt,
        points: 0
      };

      setUser(userProfile);
      return userProfile;

    } catch (error) {
      const authError = error as AuthError;
      if (authError.code === 'auth/email-already-in-use') {
        throw new Error("Este endereço de e-mail já está sendo utilizado.");
      } else if (authError.code === 'auth/weak-password') {
        throw new Error("Sua senha é muito fraca. Ela deve conter no mínimo 6 caracteres.");
      } else if (authError.code === 'auth/invalid-email') {
        throw new Error("O endereço de e-mail digitado é inválido.");
      } else if (authError.code === 'auth/network-request-failed') {
        throw new Error("Falha na conexão de rede. Verifique seu acesso à internet.");
      }
      throw new Error(authError.message || "Ocorreu um erro no cadastro do usuário.");
    }
  };

  // Standard user log in with Email & Password
  const login = async (email: string, password: string): Promise<User> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.toLowerCase().trim(), password);
      const loggedUid = userCredential.user.uid;

      // Fetch user profile info from Firestore
      const profile = await getCurrentUserProfile(loggedUid);
      if (!profile) {
        throw new Error("Seu perfil não foi encontrado nos dados do Bolão.");
      }

      setUser(profile);
      return profile;

    } catch (error) {
      const authError = error as AuthError;
      if (
        authError.code === 'auth/user-not-found' || 
        authError.code === 'auth/wrong-password' || 
        authError.code === 'auth/invalid-credential'
      ) {
        throw new Error("E-mail não cadastrado ou senha incorreta. Por favor, tente novamente.");
      } else if (authError.code === 'auth/network-request-failed') {
        throw new Error("Falha na conexão de rede. Verifique sua conexão com a internet.");
      }
      throw new Error(authError.message || "Erro ao realizar o login.");
    }
  };

  // Standard user logout session
  const logout = async (): Promise<void> => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error("Erro ao sair da conta:", error);
    }
  };

  // Standard password reset method with Firebase Authentication utils
  const resetPassword = async (email: string): Promise<void> => {
    try {
      await sendPasswordResetEmail(auth, email.toLowerCase().trim());
    } catch (error) {
      const authError = error as AuthError;
      if (authError.code === 'auth/user-not-found') {
        throw new Error("Endereço de e-mail não encontrado no nosso sistema.");
      } else if (authError.code === 'auth/invalid-email') {
        throw new Error("O endereço de e-mail digitado é inválido.");
      } else if (authError.code === 'auth/network-request-failed') {
        throw new Error("Falha na rede. Verifique sua conexão antes de tentar novamente.");
      }
      throw new Error(authError.message || "Erro ao enviar e-mail de recuperação.");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        register,
        resetPassword,
        navigateTo,
        currentPath
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
};

/**
 * Controlled Wrapper component for Protected Routes (ProtectedRoute).
 * Keeps pages secure and redirects unauthenticated sweeps to the login view.
 */
export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, navigateTo } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      navigateTo('/login');
    }
  }, [user, loading]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-950">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-stone-400 font-mono tracking-widest uppercase">Verificando sessão segura...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

/**
 * Controlled Wrapper component for Public Only Routes (PublicRoute).
 * Automatically redirects already logged in users back to the dashboard/home folder view.
 */
export const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, navigateTo } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      navigateTo('/');
    }
  }, [user, loading]);

  if (loading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-950">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-stone-400 font-mono tracking-widest uppercase">Retornando ao painel...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
