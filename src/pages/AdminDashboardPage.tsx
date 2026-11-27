import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Inbox,
  KeyRound,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ArticleEditor } from '../components/admin/ArticleEditor';
import { ProfileEditor } from '../components/admin/ProfileEditor';
import {
  deleteArticleAdmin,
  deleteContactMessageAdmin,
  fetchAllArticlesAdmin,
  fetchContactMessagesAdmin,
  saveArticleAdmin,
  toggleContactMessageReadAdmin,
  updateProfileAdmin,
} from '../lib/firestoreCms';
import { formatUserFriendlyFirestoreError } from '../lib/firebase';
import { filterArticles, formatIndonesianDate } from '../utils/articles';
import type {
  ArticleInput,
  ArticleItem,
  ContactMessageItem,
  ProfileData,
} from '../types/cms';

type DashboardTab = 'articles' | 'profile' | 'messages' | 'security';

interface AdminDashboardPageProps {
  profile: ProfileData;
  adminPath: string;
  onProfileUpdated: (updated: ProfileData) => void;
  onArticlesChanged: () => Promise<void>;
  onNavigate: (path: string) => void;
}

export function AdminDashboardPage({
  profile,
  adminPath,
  onProfileUpdated,
  onArticlesChanged,
  onNavigate,
}: AdminDashboardPageProps) {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<DashboardTab>('articles');
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Article list filtering
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Editor state
  const [editingArticle, setEditingArticle] = useState<ArticleItem | null | 'new'>(null);
  const [savingArticle, setSavingArticle] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Delete confirmation dialog state
  const [deleteTarget, setDeleteTarget] = useState<
    | { type: 'article'; item: ArticleItem }
    | { type: 'message'; item: ContactMessageItem }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  // Private link copy feedback
  const [copiedLink, setCopiedLink] = useState(false);

  const privateDashboardUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${adminPath}` : adminPath;

  const handleCopyPrivateLink = async () => {
    try {
      await navigator.clipboard.writeText(privateDashboardUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setCopiedLink(false);
    }
  };

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    setFetchError(null);
    try {
      const [articlesData, messagesData] = await Promise.all([
        fetchAllArticlesAdmin(),
        fetchContactMessagesAdmin(),
      ]);
      setArticles(articlesData);
      setMessages(messagesData);
    } catch (err) {
      setFetchError(
        formatUserFriendlyFirestoreError(err, 'Gagal memuat data dashboard dari Firestore.'),
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const filteredArticles = useMemo(
    () =>
      filterArticles(articles, {
        status: statusFilter,
        search: searchQuery,
      }),
    [articles, statusFilter, searchQuery],
  );

  const stats = useMemo(() => {
    const publishedCount = articles.filter((a) => a.status === 'published').length;
    const draftCount = articles.filter((a) => a.status === 'draft').length;
    const unreadMessages = messages.filter((m) => !m.isRead).length;
    return {
      total: articles.length,
      published: publishedCount,
      draft: draftCount,
      unreadMessages,
    };
  }, [articles, messages]);

  const handleSaveArticle = async (input: ArticleInput, existingId?: string) => {
    if (!user) {
      throw new Error('Sesi berakhir, silakan masuk kembali.');
    }
    setSavingArticle(true);
    try {
      const existingArticle = existingId
        ? articles.find((a) => a.id === existingId) || null
        : null;

      await saveArticleAdmin(input, user.uid, articles, existingArticle);
      await loadAdminData();
      await onArticlesChanged();
      setEditingArticle(null);
      setActionBanner(
        existingId
          ? `Perubahan pada "${input.title}" berhasil disimpan.`
          : `Tulisan "${input.title}" berhasil ${input.status === 'published' ? 'diterbitkan' : 'disimpan sebagai draf'}.`,
      );
    } catch (err) {
      throw new Error(
        formatUserFriendlyFirestoreError(err, 'Gagal menyimpan tulisan ke database.'),
      );
    } finally {
      setSavingArticle(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'article') {
        await deleteArticleAdmin(deleteTarget.item.id);
        await loadAdminData();
        await onArticlesChanged();
        setActionBanner(`Tulisan "${deleteTarget.item.title}" telah dihapus.`);
      } else {
        await deleteContactMessageAdmin(deleteTarget.item.id);
        await loadAdminData();
      }
      setDeleteTarget(null);
    } catch (err) {
      setFetchError(
        formatUserFriendlyFirestoreError(err, 'Gagal menghapus data dari database.'),
      );
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleMessageRead = async (msg: ContactMessageItem) => {
    try {
      await toggleContactMessageReadAdmin(msg.id, !msg.isRead);
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m)),
      );
    } catch (err) {
      setFetchError(
        formatUserFriendlyFirestoreError(err, 'Gagal memperbarui status baca pesan.'),
      );
    }
  };

  const handleSaveProfile = async (updated: ProfileData) => {
    setSavingProfile(true);
    try {
      const saved = await updateProfileAdmin(updated);
      onProfileUpdated(saved);
    } catch (err) {
      throw new Error(
        formatUserFriendlyFirestoreError(err, 'Gagal menyimpan perubahan profil.'),
      );
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF9F6] flex flex-col lg:flex-row">
      {/* Left Workspace Sidebar */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#E7E5E0] shrink-0">
        <div className="p-5 border-b border-[#E7E5E0]">
          <p className="text-xs font-medium text-[#0F5132]">Dashboard Pemilik</p>
          <p className="mt-1 font-display text-base font-semibold text-[#141413] truncate">
            {profile.fullName}
          </p>
          <p className="text-xs text-[#78716C] truncate">{user?.email}</p>
        </div>

        <nav aria-label="Menu Admin" className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('articles');
              setEditingArticle(null);
            }}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'articles'
                ? 'bg-[#0F5132]/10 text-[#0F5132]'
                : 'text-[#57534E] hover:bg-[#F5F4F0] hover:text-[#141413]'
            }`}
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            Kelola Tulisan
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('profile');
              setEditingArticle(null);
            }}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'profile'
                ? 'bg-[#0F5132]/10 text-[#0F5132]'
                : 'text-[#57534E] hover:bg-[#F5F4F0] hover:text-[#141413]'
            }`}
          >
            <UserCog className="w-4 h-4" aria-hidden="true" />
            Pengaturan Profil
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('messages');
              setEditingArticle(null);
            }}
            className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'messages'
                ? 'bg-[#0F5132]/10 text-[#0F5132]'
                : 'text-[#57534E] hover:bg-[#F5F4F0] hover:text-[#141413]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Inbox className="w-4 h-4" aria-hidden="true" />
              Pesan Masuk
            </span>
            {stats.unreadMessages > 0 && (
              <span className="font-mono text-xs text-[#0F5132] font-semibold tabular-nums">
                ({stats.unreadMessages})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('security');
              setEditingArticle(null);
            }}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'security'
                ? 'bg-[#0F5132]/10 text-[#0F5132]'
                : 'text-[#57534E] hover:bg-[#F5F4F0] hover:text-[#141413]'
            }`}
          >
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            Keamanan Akun
          </button>
        </nav>

        <div className="p-3 border-t border-[#E7E5E0] flex lg:flex-col gap-1">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#57534E] hover:text-[#141413] hover:bg-[#F5F4F0] rounded-lg transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            Lihat Website Publik
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 max-w-[1120px]">
        {fetchError && (
          <div
            role="alert"
            className="mb-6 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
          >
            {fetchError}
          </div>
        )}

        {/* TAB 1: ARTICLES CRUD */}
        {activeTab === 'articles' && editingArticle !== null && (
          <ArticleEditor
            initialArticle={editingArticle === 'new' ? null : editingArticle}
            saving={savingArticle}
            onSave={handleSaveArticle}
            onCancel={() => setEditingArticle(null)}
          />
        )}

        {activeTab === 'articles' && editingArticle === null && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413]">
                  Manajemen Tulisan
                </h1>
                <p className="text-sm text-[#57534E]">
                  Tambah, perbarui, kelola status draf/terbit, atau hapus artikel Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingArticle('new')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Tulis Artikel Baru
              </button>
            </div>

            {actionBanner && (
              <div
                role="status"
                className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#065F46]"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {actionBanner}
                </span>
                <button
                  type="button"
                  onClick={() => setActionBanner(null)}
                  className="text-xs font-semibold hover:underline shrink-0"
                >
                  Tutup
                </button>
              </div>
            )}

            {/* Summary Metrics */}
            <div className="grid grid-cols-3 gap-4 bg-white border border-[#E7E5E0] rounded-xl p-5">
              <div>
                <p className="text-xs text-[#57534E]">Total Tulisan</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-[#141413] tabular-nums">
                  {loadingData ? '—' : stats.total}
                </p>
              </div>
              <div className="border-l border-[#E7E5E0] pl-4">
                <p className="text-xs text-[#57534E]">Sudah Terbit</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-[#16A34A] tabular-nums">
                  {loadingData ? '—' : stats.published}
                </p>
              </div>
              <div className="border-l border-[#E7E5E0] pl-4">
                <p className="text-xs text-[#57534E]">Masih Draf</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-[#D97706] tabular-nums">
                  {loadingData ? '—' : stats.draft}
                </p>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#EFEDE7] rounded-lg w-fit">
                {[
                  { key: 'all', label: 'Semua' },
                  { key: 'published', label: 'Terbit' },
                  { key: 'draft', label: 'Draf' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key as 'all' | 'published' | 'draft')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      statusFilter === tab.key
                        ? 'bg-white text-[#141413] shadow-sm'
                        : 'text-[#57534E] hover:text-[#141413]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search
                  className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Cari tulisan di dashboard"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari judul atau kategori..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
                />
              </div>
            </div>

            {/* Articles Table */}
            <div className="bg-white border border-[#E7E5E0] rounded-xl overflow-hidden">
              {loadingData ? (
                <div className="p-8 space-y-3 animate-pulse">
                  <div className="h-5 bg-[#EFEDE7] rounded w-3/4" />
                  <div className="h-5 bg-[#EFEDE7] rounded w-2/3" />
                  <div className="h-5 bg-[#EFEDE7] rounded w-4/5" />
                </div>
              ) : filteredArticles.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="font-display text-lg font-semibold text-[#141413]">
                    Belum ada tulisan pada tampilan ini
                  </p>
                  <p className="mt-1 text-sm text-[#57534E]">
                    Mulai tulis pemikiran pertama Anda atau ubah filter pencarian.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEditingArticle('new')}
                    className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors"
                  >
                    Tulis Artikel Pertama
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E7E5E0] bg-[#FAF9F6] text-xs font-semibold text-[#57534E]">
                        <th className="py-3 px-4">Judul Tulisan</th>
                        <th className="py-3 px-4 whitespace-nowrap">Kategori</th>
                        <th className="py-3 px-4 whitespace-nowrap">Tanggal</th>
                        <th className="py-3 px-4 whitespace-nowrap">Status</th>
                        <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7E5E0] text-sm">
                      {filteredArticles.map((art) => (
                        <tr key={art.id} className="hover:bg-[#FAF9F6] transition-colors">
                          <td className="py-3.5 px-4 max-w-md">
                            <p className="font-medium text-[#141413] line-clamp-1">{art.title}</p>
                            <p className="text-xs text-[#78716C] line-clamp-1 mt-0.5">
                              /tulisan/{art.slug}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#44403C] whitespace-nowrap">
                            {art.category}
                          </td>
                          <td className="py-3.5 px-4 text-xs font-mono text-[#57534E] tabular-nums whitespace-nowrap">
                            {formatIndonesianDate(art.publishedDate)}
                          </td>
                          <td className="py-3.5 px-4 text-xs font-semibold whitespace-nowrap">
                            {art.status === 'published' ? (
                              <span className="text-[#16A34A]">Terbit</span>
                            ) : (
                              <span className="text-[#D97706]">Draf</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {art.status === 'published' && (
                                <button
                                  type="button"
                                  onClick={() => onNavigate(`/tulisan/${art.slug}`)}
                                  aria-label={`Lihat '${art.title}'`}
                                  className="p-1.5 text-[#57534E] hover:text-[#0F5132] rounded-md hover:bg-[#EFEDE7] transition-colors"
                                  title="Lihat di halaman publik"
                                >
                                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setEditingArticle(art)}
                                aria-label={`Edit '${art.title}'`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#EFEDE7] rounded-md transition-colors"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget({ type: 'article', item: art })}
                                aria-label={`Hapus '${art.title}'`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-md transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: PROFILE SETTINGS */}
        {activeTab === 'profile' && (
          <ProfileEditor
            profile={profile}
            saving={savingProfile}
            onSave={handleSaveProfile}
          />
        )}

        {/* TAB 3: INBOX MESSAGES */}
        {activeTab === 'messages' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413]">
                Pesan Masuk
              </h1>
              <p className="text-sm text-[#57534E]">
                Pesan yang dikirim calon klien atau mitra melalui formulir kontak website.
              </p>
            </div>

            {messages.length === 0 ? (
              <div className="bg-white border border-[#E7E5E0] rounded-xl p-12 text-center">
                <p className="font-display text-lg font-semibold text-[#141413]">
                  Belum ada pesan masuk
                </p>
                <p className="mt-1 text-sm text-[#57534E]">
                  Pesan dari formulir kontak halaman depan akan muncul di sini.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`bg-white border rounded-xl p-5 transition-colors ${
                      msg.isRead ? 'border-[#E7E5E0]' : 'border-[#0F5132]/40'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                          <span className="font-semibold text-[#141413]">{msg.senderName}</span>
                          {msg.company && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{msg.company}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{msg.senderEmail}</span>
                          <span aria-hidden="true">·</span>
                          <span className={msg.isRead ? 'text-[#78716C]' : 'text-[#0F5132] font-semibold'}>
                            {msg.isRead ? 'Sudah dibaca' : 'Belum dibaca'}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-display text-lg font-semibold text-[#141413]">
                          {msg.subject}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#44403C]">
                          {msg.message}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleToggleMessageRead(msg)}
                          className="px-3 py-1.5 text-xs font-medium text-[#44403C] bg-[#F5F4F0] hover:bg-[#E7E5E0] rounded-lg transition-colors whitespace-nowrap"
                        >
                          {msg.isRead ? 'Tandai Belum Dibaca' : 'Tandai Dibaca'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ type: 'message', item: msg })}
                          aria-label={`Hapus pesan dari ${msg.senderName}`}
                          className="p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SECURITY & PRIVATE ACCESS */}
        {activeTab === 'security' && (
          <div className="max-w-xl space-y-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413]">
                Keamanan Akun Admin
              </h1>
              <p className="text-sm text-[#57534E]">
                Simpan tautan akses privat dashboard Anda dan kelola akses akun pemilik.
              </p>
            </div>

            <div className="bg-white border border-[#E7E5E0] rounded-xl p-6 space-y-3">
              <h2 className="font-display text-base font-semibold text-[#141413]">
                Tautan Privat Dashboard
              </h2>
              <p className="text-xs leading-relaxed text-[#57534E]">
                Tautan ini tidak ditampilkan pada halaman publik mana pun. Simpan di bookmark browser Anda agar hanya Anda yang dapat mengaksesnya.
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <code className="flex-1 px-3 py-2 text-xs font-mono bg-[#FAF9F6] border border-[#E7E5E0] rounded-lg text-[#0F5132] break-all">
                  {privateDashboardUrl}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyPrivateLink()}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#141413] bg-[#F5F4F0] hover:bg-[#E7E5E0] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  {copiedLink ? 'Tersalin' : 'Salin Link'}
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#E7E5E0] rounded-xl p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#0F5132] shrink-0" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-[#141413]">
                  Akun Pemilik Terverifikasi
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-[#57534E]">
                Akses tulis dan baca pesan masuk dikunci di sisi server Firebase khusus untuk akun Google terverifikasi Anda:
              </p>
              <div className="px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E7E5E0] text-sm font-medium text-[#141413]">
                {user?.email}
              </div>
              <p className="text-xs leading-relaxed text-[#78716C]">
                Untuk mengganti kata sandi atau mengaktifkan verifikasi 2 langkah (2FA), kelola langsung melalui pengaturan keamanan Akun Google Anda.
              </p>
            </div>
          </div>
        )}
      </main>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={
          deleteTarget?.type === 'article' ? 'Hapus Tulisan?' : 'Hapus Pesan Masuk?'
        }
        description={
          deleteTarget?.type === 'article'
            ? `Tulisan "${deleteTarget.item.title}" akan dihapus permanen dari database dan tidak dapat dikembalikan.`
            : `Pesan dari "${deleteTarget?.item.senderName}" akan dihapus permanen.`
        }
        confirmLabel="Ya, Hapus"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
