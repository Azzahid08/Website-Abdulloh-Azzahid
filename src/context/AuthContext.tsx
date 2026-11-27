import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { auth, formatUserFriendlyFirestoreError, googleAuthProvider } from '../lib/firebase';
import { ensureFirestoreSeeded, isAuthorizedAdmin } from '../lib/firestoreCms';

export interface AdminUserInfo {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin';
}

interface AuthContextValue {
  user: AdminUserInfo | null;
  loading: boolean;
  authError: string | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const allowed = await isAuthorizedAdmin(
          fbUser.uid,
          fbUser.email,
          fbUser.emailVerified,
        );

        if (!active) return;

        if (!allowed) {
          await firebaseSignOut(auth);
          setUser(null);
          setAuthError(
            'Akun Google ini tidak terdaftar sebagai pemilik website. Gunakan akun pemilik yang terverifikasi.',
          );
          setLoading(false);
          return;
        }

        await ensureFirestoreSeeded(fbUser.uid);

        if (active) {
          setAuthError(null);
          setUser({
            uid: fbUser.uid,
            email: fbUser.email || '',
            displayName: fbUser.displayName || 'Abdulloh Azzahid',
            role: 'admin',
          });
        }
      } catch (err) {
        if (active) {
          setAuthError(
            formatUserFriendlyFirestoreError(err, 'Gagal memverifikasi sesi akun Google.'),
          );
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      const fbUser = result.user;
      const allowed = await isAuthorizedAdmin(
        fbUser.uid,
        fbUser.email,
        fbUser.emailVerified,
      );

      if (!allowed) {
        await firebaseSignOut(auth);
        const msg =
          'Akun Google ini tidak memiliki izin pengelola website. Silakan masuk menggunakan akun pemilik.';
        setAuthError(msg);
        throw new Error(msg);
      }

      await ensureFirestoreSeeded(fbUser.uid);

      setUser({
        uid: fbUser.uid,
        email: fbUser.email || '',
        displayName: fbUser.displayName || 'Abdulloh Azzahid',
        role: 'admin',
      });
    } catch (err) {
      const friendly = formatUserFriendlyFirestoreError(
        err,
        'Gagal masuk dengan akun Google. Silakan coba lagi.',
      );
      setAuthError(friendly);
      throw new Error(friendly);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    setUser(null);
    if (auth.currentUser) {
      await firebaseSignOut(auth);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}
