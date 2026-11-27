import React, { useRef, useState } from 'react';
import { ArrowLeft, Bold, Eye, Italic, List, PenLine, Quote, Heading2 } from 'lucide-react';
import { ArticleContent } from '../ArticleContent';
import { MediaImage } from '../MediaImage';
import { ARTICLE_CATEGORIES, type ArticleInput, type ArticleItem, type ArticleStatus } from '../../types/cms';
import { validateArticleInput } from '../../utils/articles';

const PRESET_COVERS = [
  {
    label: 'Strategi Marketing',
    url: '/src/assets/images/article_marketing_strategy_1794810742504.jpg',
  },
  {
    label: 'Marketing Islam',
    url: '/src/assets/images/article_islamic_marketing_1794810745251.jpg',
  },
  {
    label: 'Negosiasi Lapangan',
    url: '/src/assets/images/article_field_negotiation_1794810743399.jpg',
  },
  {
    label: 'Wawasan Industri',
    url: '/src/assets/images/article_industry_insights_1794810743705.jpg',
  },
];

interface ArticleEditorProps {
  initialArticle: ArticleItem | null;
  saving: boolean;
  onSave: (input: ArticleInput, existingId?: string) => Promise<void>;
  onCancel: () => void;
}

export function ArticleEditor({
  initialArticle,
  saving,
  onSave,
  onCancel,
}: ArticleEditorProps) {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [title, setTitle] = useState(initialArticle?.title || '');
  const [category, setCategory] = useState(initialArticle?.category || ARTICLE_CATEGORIES[0]);
  const [publishedDate, setPublishedDate] = useState(initialArticle?.publishedDate || todayIso);
  const [excerpt, setExcerpt] = useState(initialArticle?.excerpt || '');
  const [content, setContent] = useState(initialArticle?.content || '');
  const [coverImage, setCoverImage] = useState(
    initialArticle?.coverImage || PRESET_COVERS[0].url,
  );
  const [status, setStatus] = useState<ArticleStatus>(initialArticle?.status || 'published');
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');
  const [error, setError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const insertSnippet = (before: string, after = '', placeholder = 'teks') => {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => `${prev}${prev ? '\n\n' : ''}${before}${placeholder}${after}`);
      return;
    }
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const selected = content.slice(start, end) || placeholder;
    const nextValue = content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload: ArticleInput = {
      title: title.trim(),
      category: category.trim(),
      publishedDate: publishedDate.trim(),
      excerpt: excerpt.trim(),
      content: content.trim(),
      coverImage: coverImage.trim(),
      status,
    };

    const check = validateArticleInput(payload);
    if (!check.valid) {
      setError(Object.values(check.errors)[0] || 'Mohon lengkapi data tulisan dengan benar.');
      return;
    }

    try {
      await onSave(payload, initialArticle?.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan tulisan.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E7E5E0]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#57534E] hover:text-[#141413] bg-white border border-[#E7E5E0] rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Kembali
          </button>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#141413]">
            {initialArticle ? 'Edit Tulisan' : 'Tulis Artikel Baru'}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 bg-[#EFEDE7] rounded-lg">
            <button
              type="button"
              onClick={() => setStatus('draft')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                status === 'draft'
                  ? 'bg-white text-[#D97706] shadow-sm'
                  : 'text-[#57534E] hover:text-[#141413]'
              }`}
            >
              Simpan Draf
            </button>
            <button
              type="button"
              onClick={() => setStatus('published')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                status === 'published'
                  ? 'bg-white text-[#0F5132] shadow-sm'
                  : 'text-[#57534E] hover:text-[#141413]'
              }`}
            >
              Terbitkan
            </button>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {saving
              ? 'Menyimpan...'
              : initialArticle
                ? 'Simpan Perubahan'
                : status === 'published'
                  ? 'Terbitkan Tulisan'
                  : 'Simpan sebagai Draf'}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Writing Column */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white border border-[#E7E5E0] rounded-xl p-5 sm:p-6 space-y-5">
            <div>
              <label htmlFor="article-title" className="block text-xs font-semibold text-[#44403C] mb-1.5">
                Judul Artikel
              </label>
              <input
                id="article-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Strategi Membangun Kepercayaan Mitra Distribusi..."
                className="w-full px-3.5 py-2.5 text-base font-medium bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
              />
            </div>

            <div>
              <label htmlFor="article-excerpt" className="block text-xs font-semibold text-[#44403C] mb-1.5">
                Ringkasan Singkat (Opsional — dibuat otomatis bila dikosongkan)
              </label>
              <textarea
                id="article-excerpt"
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Satu atau dua kalimat pengantar yang tampil di halaman daftar tulisan..."
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
              />
            </div>

            {/* Editor Toolbar & Mode Toggle */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#E7E5E0]">
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => insertSnippet('\n## ', '', 'Subjudul Bagian')}
                    title="Tambah Subjudul"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#44403C] hover:bg-[#F5F4F0] rounded-md transition-colors"
                  >
                    <Heading2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Subjudul
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet('**', '**', 'teks tebal')}
                    title="Teks Tebal"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#44403C] hover:bg-[#F5F4F0] rounded-md transition-colors"
                  >
                    <Bold className="w-3.5 h-3.5" aria-hidden="true" />
                    Tebal
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet('*', '*', 'teks miring')}
                    title="Teks Miring"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#44403C] hover:bg-[#F5F4F0] rounded-md transition-colors"
                  >
                    <Italic className="w-3.5 h-3.5" aria-hidden="true" />
                    Miring
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet('\n> ', '', 'Kutipan penting dari lapangan...')}
                    title="Kutipan"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#44403C] hover:bg-[#F5F4F0] rounded-md transition-colors"
                  >
                    <Quote className="w-3.5 h-3.5" aria-hidden="true" />
                    Kutipan
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet('\n- ', '', 'Poin penting')}
                    title="Daftar Poin"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#44403C] hover:bg-[#F5F4F0] rounded-md transition-colors"
                  >
                    <List className="w-3.5 h-3.5" aria-hidden="true" />
                    Daftar
                  </button>
                </div>

                <div className="flex items-center p-0.5 bg-[#EFEDE7] rounded-md">
                  <button
                    type="button"
                    onClick={() => setEditorMode('write')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded ${
                      editorMode === 'write'
                        ? 'bg-white text-[#141413] shadow-sm'
                        : 'text-[#57534E]'
                    }`}
                  >
                    <PenLine className="w-3 h-3" aria-hidden="true" />
                    Tulis
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode('preview')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded ${
                      editorMode === 'preview'
                        ? 'bg-white text-[#141413] shadow-sm'
                        : 'text-[#57534E]'
                    }`}
                  >
                    <Eye className="w-3 h-3" aria-hidden="true" />
                    Pratinjau
                  </button>
                </div>
              </div>

              {editorMode === 'write' ? (
                <div>
                  <label htmlFor="article-content" className="sr-only">
                    Isi Artikel
                  </label>
                  <textarea
                    id="article-content"
                    ref={textareaRef}
                    rows={16}
                    required
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Tulis isi artikel di sini. Gunakan tombol toolbar di atas untuk menambahkan subjudul, teks tebal, kutipan, atau daftar poin..."
                    className="w-full px-3.5 py-3 text-sm leading-relaxed bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132] font-sans"
                  />
                </div>
              ) : (
                <div className="min-h-[340px] p-5 bg-[#FAF9F6] border border-[#E7E5E0] rounded-lg">
                  {content.trim() ? (
                    <ArticleContent content={content} />
                  ) : (
                    <p className="text-sm text-[#78716C] italic">
                      Belum ada isi artikel untuk dipratinjau.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Metadata Sidebar Column */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-[#E7E5E0] rounded-xl p-5 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#141413]">
              Pengaturan Publikasi
            </h3>

            <div>
              <label htmlFor="article-category" className="block text-xs font-semibold text-[#44403C] mb-1.5">
                Kategori
              </label>
              <select
                id="article-category"
                value={ARTICLE_CATEGORIES.includes(category as (typeof ARTICLE_CATEGORIES)[number]) ? category : '__custom'}
                onChange={(e) => {
                  if (e.target.value !== '__custom') {
                    setCategory(e.target.value);
                  }
                }}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
              >
                {ARTICLE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom">Kategori Lainnya...</option>
              </select>
              <input
                type="text"
                aria-label="Nama kategori kustom"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Tulis nama kategori"
                className="mt-2 w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
              />
            </div>

            <div>
              <label htmlFor="article-date" className="block text-xs font-semibold text-[#44403C] mb-1.5">
                Tanggal Publikasi
              </label>
              <input
                id="article-date"
                type="date"
                required
                value={publishedDate}
                onChange={(e) => setPublishedDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
              />
            </div>

            <div>
              <label htmlFor="article-cover" className="block text-xs font-semibold text-[#44403C] mb-1.5">
                Gambar Sampul
              </label>
              <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#E7E5E0] mb-2.5 bg-[#EFECE6]">
                <MediaImage
                  src={coverImage}
                  alt="Pratinjau sampul artikel"
                  fallbackLabel="Sampul Artikel"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5 mb-2">
                {PRESET_COVERS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setCoverImage(preset.url)}
                    className={`px-2 py-1.5 text-[11px] font-medium rounded border text-left truncate transition-colors ${
                      coverImage === preset.url
                        ? 'border-[#0F5132] bg-[#0F5132]/10 text-[#0F5132]'
                        : 'border-[#E7E5E0] text-[#57534E] hover:border-[#C7C2B8]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <input
                id="article-cover"
                type="text"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="Atau tempel URL gambar..."
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
