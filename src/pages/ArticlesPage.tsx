import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { MediaImage } from '../components/MediaImage';
import {
  estimateReadingTimeMinutes,
  filterArticles,
  formatIndonesianDate,
} from '../utils/articles';
import { ARTICLE_CATEGORIES, type ArticleItem } from '../types/cms';

interface ArticlesPageProps {
  articles: ArticleItem[];
  loading: boolean;
  onNavigate: (path: string) => void;
}

export function ArticlesPage({ articles, loading, onNavigate }: ArticlesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const availableCategories = useMemo(() => {
    const dynamicCats = new Set<string>(ARTICLE_CATEGORIES);
    for (const art of articles) {
      if (art.category) dynamicCats.add(art.category);
    }
    return ['Semua', ...Array.from(dynamicCats)];
  }, [articles]);

  const filtered = useMemo(
    () =>
      filterArticles(articles, {
        category: selectedCategory,
        search: searchQuery,
        status: 'published',
      }),
    [articles, selectedCategory, searchQuery],
  );

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
      {/* Header */}
      <div className="max-w-2xl pb-8 border-b border-[#E7E5E0]">
        <p className="text-xs font-medium text-[#0F5132] tracking-wider">Arsip Publikasi</p>
        <h1
          style={{ textWrap: 'balance' }}
          className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141413]"
        >
          Tulisan &amp; Catatan Lapangan
        </h1>
        <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#57534E]">
          Kumpulan esai praktis mengenai strategi marketing, nilai-nilai marketing Islam, teknik negosiasi lapangan, dan pembacaan tren industri.
        </p>
      </div>

      {/* Filter Tabs & Search */}
      <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter Kategori Tulisan"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFEDE7] rounded-lg w-fit"
        >
          {availableCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#141413] shadow-sm'
                    : 'text-[#57534E] hover:text-[#141413]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search
            className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Cari artikel"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul atau topik..."
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132] focus:border-transparent"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#78716C] hover:text-[#141413]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <p className="mt-6 text-xs text-[#78716C] tabular-nums">
        Menampilkan {filtered.length} tulisan
        {selectedCategory !== 'Semua' ? ` dalam kategori ${selectedCategory}` : ''}
      </p>

      {/* Content */}
      {loading ? (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white border border-[#E7E5E0] rounded-xl overflow-hidden animate-pulse">
              <div className="aspect-[4/3] bg-[#EFEDE7]" />
              <div className="p-6 space-y-3">
                <div className="h-3 bg-[#EFEDE7] rounded w-1/2" />
                <div className="h-6 bg-[#EFEDE7] rounded w-5/6" />
                <div className="h-4 bg-[#EFEDE7] rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 py-16 px-6 text-center bg-white border border-[#E7E5E0] rounded-xl">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            Tidak ada tulisan yang cocok
          </h2>
          <p className="mt-2 text-sm text-[#57534E]">
            Coba pilih kategori lain atau hapus kata kunci pencarian Anda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Semua');
              setSearchQuery('');
            }}
            className="mt-5 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((article) => (
            <article
              key={article.id}
              className="group flex flex-col justify-between bg-white border border-[#E7E5E0] rounded-xl overflow-hidden hover:border-[#C7C2B8] transition-colors"
            >
              <div>
                <a
                  href={`/tulisan/${article.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/tulisan/${article.slug}`);
                  }}
                  className="block aspect-[4/3] overflow-hidden bg-[#EFECE6]"
                >
                  <MediaImage
                    src={article.coverImage}
                    alt={article.title}
                    fallbackLabel={article.category}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </a>
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-medium text-[#0F5132]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatIndonesianDate(article.publishedDate)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{estimateReadingTimeMinutes(article.content)} mnt baca</span>
                  </div>
                  <h2 className="mt-3 font-display text-xl font-semibold leading-snug text-[#141413]">
                    <a
                      href={`/tulisan/${article.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/tulisan/${article.slug}`);
                      }}
                      className="hover:text-[#0F5132] transition-colors"
                    >
                      {article.title}
                    </a>
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#57534E] line-clamp-3">
                    {article.excerpt}
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6">
                <a
                  href={`/tulisan/${article.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/tulisan/${article.slug}`);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141413] group-hover:text-[#0F5132] transition-colors"
                >
                  Baca Selengkapnya
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
