import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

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
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function formatUserFriendlyFirestoreError(err: unknown, fallbackMessage: string): string {
  if (!(err instanceof Error)) {
    return fallbackMessage;
  }
  try {
    const parsed = JSON.parse(err.message) as Partial<FirestoreErrorInfo>;
    const raw = (parsed.error || '').toLowerCase();
    if (raw.includes('quota exceeded')) {
      return 'Kuota harian gratis Firestore tercapai dan akan direset otomatis besok.';
    }
    if (raw.includes('permission') || raw.includes('insufficient')) {
      return 'Akses ditolak. Pastikan Anda masuk dengan akun Google pemilik website.';
    }
    if (raw.includes('offline') || raw.includes('network')) {
      return 'Koneksi ke database terputus. Periksa jaringan internet Anda lalu coba lagi.';
    }
  } catch {
    const raw = err.message.toLowerCase();
    if (raw.includes('popup-closed-by-user')) {
      return 'Jendela login Google ditutup sebelum selesai.';
    }
    if (raw.includes('unauthorized-domain')) {
      return 'Domain ini belum terdaftar di Firebase Authorized Domains. Tambahkan domain Anda di Firebase Console -> Authentication -> Settings.';
    }
    if (err.message) {
      return err.message;
    }
  }
  return fallbackMessage;
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
