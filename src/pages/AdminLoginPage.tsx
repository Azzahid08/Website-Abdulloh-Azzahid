import { useState } from 'react';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AdminLoginPageProps {
  onNavigate: (path: string) => void;
}

export function AdminLoginPage({ onNavigate }: AdminLoginPageProps) {
  const { loginWithGoogle, authError } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayError = localError || authError;

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-[#FAF9F6]">
      <div className="w-full max-w-md bg-white border border-[#E7E5E0] rounded-2xl p-7 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#0F5132]/10 text-[#0F5132] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#141413]">
              Masuk Dashboard Admin
            </h1>
            <p className="text-xs text-[#57534E]">
              Akses khusus pemilik untuk mengelola tulisan, profil, dan pesan masuk
            </p>
          </div>
        </div>

        {displayError && (
          <div
            role="alert"
            className="mt-5 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs sm:text-sm text-[#991B1B]"
          >
            {displayError}
          </div>
        )}

        <div className="mt-6 space-y-4">
          <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E5E0] flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-[#44403C]">
              Autentikasi dilindungi langsung oleh Firebase Authentication. Hanya akun Google pemilik yang terverifikasi yang dapat masuk dan mengubah konten website.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={submitting}
            className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] disabled:opacity-60 rounded-lg transition-colors flex items-center justify-center gap-2.5"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.24-.92 2.29-1.96 3v2.49h3.17c1.86-1.71 2.93-4.24 2.93-7.24 0-.41-.04-.8-.23-1.17z"
              />
              <path
                fill="currentColor"
                d="M12.17 22c2.65 0 4.88-.88 6.51-2.39l-3.17-2.49c-.88.59-2 .94-3.34.94-2.57 0-4.74-1.73-5.52-4.06H3.38v2.56C5 19.79 8.33 22 12.17 22z"
              />
              <path
                fill="currentColor"
                d="M6.65 14c-.2-.59-.31-1.22-.31-1.88s.11-1.29.31-1.88V7.68H3.38A9.85 9.85 0 0 0 2.3 12.12c0 1.6.38 3.11 1.08 4.44L6.65 14z"
              />
              <path
                fill="currentColor"
                d="M12.17 6.18c1.44 0 2.74.5 3.76 1.47l2.82-2.82C17.04 3.24 14.82 2.25 12.17 2.25 8.33 2.25 5 4.46 3.38 7.68l3.27 2.56c.78-2.33 2.95-4.06 5.52-4.06z"
              />
            </svg>
            {submitting ? 'Memverifikasi Akun Google...' : 'Masuk dengan Akun Google'}
          </button>
        </div>

        <div className="mt-6 pt-5 border-t border-[#E7E5E0]">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#141413] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Kembali ke Website Publik
          </button>
        </div>
      </div>
    </main>
  );
}
