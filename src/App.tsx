import { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ArticlesPage } from './pages/ArticlesPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { DEFAULT_PROFILE_DATA } from './data/seedData';
import { fetchPublicData } from './lib/firestoreCms';
import { formatUserFriendlyFirestoreError } from './lib/firebase';
import { isPrivateAdminRoute, normalizeAdminPath } from './utils/routes';
import { buildWhatsAppUrl } from './utils/whatsapp';
import type { ArticleItem, ProfileData } from './types/cms';

const PRIVATE_ADMIN_PATH = normalizeAdminPath(import.meta.env.VITE_ADMIN_PATH);

function AppRouter() {
  const { user, loading: authLoading } = useAuth();
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE_DATA);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadPublicData = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await fetchPublicData();
      setProfile(data.profile);
      setArticles(data.articles);
    } catch (err) {
      setLoadError(
        formatUserFriendlyFirestoreError(
          err,
          'Sebagian data tidak dapat dimuat. Silakan muat ulang halaman.',
        ),
      );
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((target: string) => {
    const [rawPath, hash] = target.split('#');
    const cleanPath = rawPath || '/';

    if (window.location.pathname !== cleanPath) {
      window.history.pushState({}, '', target);
      setRoute(cleanPath);
    }

    if (hash) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }, 60);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const isAdminRoute = isPrivateAdminRoute(route, PRIVATE_ADMIN_PATH);
  const isArticleDetail = route.startsWith('/tulisan/') && route.length > '/tulisan/'.length;
  const articleSlug = isArticleDetail
    ? decodeURIComponent(route.slice('/tulisan/'.length).split('/')[0])
    : '';

  const whatsappUrl = buildWhatsAppUrl(
    profile.phone,
    `Halo ${profile.fullName}, saya ingin berdiskusi mengenai kerja sama atau konsultasi.`,
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#141413]">
      <Navbar
        brandName={profile.fullName}
        currentPath={route}
        whatsappUrl={whatsappUrl}
        onNavigate={navigate}
      />

      {loadError && !isAdminRoute && (
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 w-full">
          <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
            {loadError}
          </div>
        </div>
      )}

      <div className="flex-1">
        {isAdminRoute ? (
          authLoading ? (
            <div className="max-w-[1200px] mx-auto px-6 py-20 text-center text-sm text-[#57534E]">
              Memeriksa sesi admin...
            </div>
          ) : user ? (
            <AdminDashboardPage
              profile={profile}
              adminPath={PRIVATE_ADMIN_PATH}
              onProfileUpdated={(updated) => setProfile(updated)}
              onArticlesChanged={loadPublicData}
              onNavigate={navigate}
            />
          ) : (
            <AdminLoginPage onNavigate={navigate} />
          )
        ) : isArticleDetail ? (
          <ArticleDetailPage
            slug={articleSlug}
            profile={profile}
            allArticles={articles}
            onNavigate={navigate}
          />
        ) : route === '/tulisan' ? (
          <ArticlesPage
            articles={articles}
            loading={loadingPublic}
            onNavigate={navigate}
          />
        ) : (
          <HomePage
            profile={profile}
            articles={articles}
            onNavigate={navigate}
          />
        )}
      </div>

      {!isAdminRoute && <Footer profile={profile} onNavigate={navigate} />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ErrorBoundary>
  );
}
