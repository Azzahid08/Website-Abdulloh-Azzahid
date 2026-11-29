import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ArticleContent } from '../components/ArticleContent';
import { MediaImage } from '../components/MediaImage';
import { fetchPublishedArticleBySlug } from '../lib/firestoreCms';
import { estimateReadingTimeMinutes, formatIndonesianDate } from '../utils/articles';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import type { ArticleItem, ProfileData } from '../types/cms';

interface ArticleDetailPageProps {
  slug: string;
  profile: ProfileData;
  allArticles: ArticleItem[];
  onNavigate: (path: string) => void;
}

export function ArticleDetailPage({
  slug,
  profile,
  allArticles,
  onNavigate,
}: ArticleDetailPageProps) {
  const cached = allArticles.find((a) => a.slug === slug) || null;
  const [article, setArticle] = useState<ArticleItem | null>(cached);
  const [loading, setLoading] = useState<boolean>(!cached);
  const [notFound, setNotFound] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const loadArticle = async () => {
      if (cached) {
        setArticle(cached);
        setLoading(false);
        setNotFound(false);
        return;
      }
      setLoading(true);
      setNotFound(false);
      try {
        const data = await fetchPublishedArticleBySlug(slug);
        if (!active) return;
        if (!data) {
          setNotFound(true);
        } else {
          setArticle(data);
        }
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadArticle();
    return () => {
      active = false;
    };
  }, [slug, cached]);

  if (loading) {
    return (
      <main className="max-w-[820px] mx-auto px-4 sm:px-6 pt-12 pb-20 animate-pulse space-y-6">
        <div className="h-4 w-48 bg-[#EFEDE7] rounded" />
        <div className="h-10 w-5/6 bg-[#EFEDE7] rounded" />
        <div className="aspect-[16/9] bg-[#EFEDE7] rounded-xl" />
        <div className="space-y-3">
          <div className="h-4 w-full bg-[#EFEDE7] rounded" />
          <div className="h-4 w-11/12 bg-[#EFEDE7] rounded" />
          <div className="h-4 w-4/5 bg-[#EFEDE7] rounded" />
        </div>
      </main>
    );
  }

  if (notFound || !article) {
    return (
      <main className="max-w-[760px] mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#141413]">
          Tulisan Tidak Ditemukan
        </h1>
        <p className="mt-3 text-sm text-[#57534E]">
          Artikel yang Anda cari mungkin telah dipindahkan atau masih berstatus draf.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/tulisan')}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Daftar Tulisan
        </button>
      </main>
    );
  }

  const related = allArticles
    .filter((a) => a.slug !== article.slug)
    .slice(0, 2);

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
      <div className="max-w-[780px] mx-auto">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="hover:text-[#141413] transition-colors"
          >
            Beranda
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/tulisan"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/tulisan');
            }}
            className="hover:text-[#141413] transition-colors"
          >
            Tulisan
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-[#0F5132] font-medium">{article.category}</span>
        </nav>

        {/* Article Header */}
        <header className="mt-6">
          <h1
            style={{ textWrap: 'balance' }}
            className="font-display text-3xl sm:text-[42px] font-semibold leading-[1.16] tracking-tight text-[#141413]"
          >
            {article.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 text-sm text-[#57534E]">
            <span className="font-medium text-[#141413]">{profile.fullName}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatIndonesianDate(article.publishedDate)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{estimateReadingTimeMinutes(article.content)} menit baca</span>
          </div>
        </header>

        {/* Cover Image */}
        <div className="mt-8 aspect-[16/10] rounded-2xl overflow-hidden border border-[#E7E5E0] bg-[#EFECE6]">
          <MediaImage
            src={article.coverImage}
            alt={article.title}
            fallbackLabel={article.category}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Lead Excerpt */}
        {article.excerpt && (
          <p className="mt-8 pb-6 border-b border-[#E7E5E0] text-lg leading-relaxed text-[#44403C] font-medium">
            {article.excerpt}
          </p>
        )}

        {/* Body Content */}
        <article className="mt-8">
          <ArticleContent content={article.content} />
        </article>

        {/* Author Box */}
        <section className="mt-14 pt-8 border-t border-[#E7E5E0] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full overflow-hidden border border-[#E7E5E0] shrink-0 bg-[#EFECE6]">
              <MediaImage
                src={profile.portraitUrl}
                alt={profile.fullName}
                fallbackLabel={profile.fullName}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div>
              <p className="font-display text-lg font-semibold text-[#141413]">
                {profile.fullName}
              </p>
              <p className="text-sm text-[#57534E]">{profile.roleTitle}</p>
            </div>
          </div>

          {(() => {
            const authorWaUrl = buildWhatsAppUrl(
              profile.phone,
              `Halo ${profile.fullName}, saya baru membaca tulisan "${article.title}" dan ingin berdiskusi lebih lanjut.`,
            );
            return authorWaUrl ? (
              <a
                href={authorWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors whitespace-nowrap shrink-0 text-center"
              >
                Hubungi Penulis
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('/#kontak')}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Hubungi Penulis
              </button>
            );
          })()}
        </section>

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="mt-14 pt-10 border-t border-[#E7E5E0]">
            <h2 className="font-display text-2xl font-semibold text-[#141413]">
              Tulisan Lainnya
            </h2>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {related.map((item) => (
                <a
                  key={item.id}
                  href={`/tulisan/${item.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/tulisan/${item.slug}`);
                  }}
                  className="group p-5 bg-white border border-[#E7E5E0] rounded-xl hover:border-[#C7C2B8] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs text-[#0F5132] font-medium">
                      {item.category} · {formatIndonesianDate(item.publishedDate)}
                    </p>
                    <h3 className="mt-2 font-display text-lg font-semibold text-[#141413] group-hover:text-[#0F5132] transition-colors">
                      {item.title}
                    </h3>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#57534E] group-hover:text-[#141413]">
                    Baca Artikel
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10">
          <button
            type="button"
            onClick={() => onNavigate('/tulisan')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#57534E] hover:text-[#141413] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Kembali ke Daftar Tulisan
          </button>
        </div>
      </div>
    </main>
  );
}
