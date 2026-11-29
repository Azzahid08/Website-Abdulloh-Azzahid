import React, { useState } from 'react';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import type { ExperienceItem, MetricItem, ProfileData, SkillItem } from '../../types/cms';
import { validateProfileInput } from '../../utils/articles';

interface ProfileEditorProps {
  profile: ProfileData;
  saving: boolean;
  onSave: (updated: ProfileData) => Promise<void>;
}

export function ProfileEditor({ profile, saving, onSave }: ProfileEditorProps) {
  const [form, setForm] = useState<ProfileData>(profile);
  const [error, setError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  const updateField = <K extends keyof ProfileData>(key: K, value: ProfileData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSavedBanner(false);
  };

  const updateMetric = (index: number, field: keyof MetricItem, value: string) => {
    const next = [...form.metrics];
    next[index] = { ...next[index], [field]: value };
    updateField('metrics', next);
  };

  const updateSkill = (index: number, field: keyof SkillItem, value: string | string[]) => {
    const next = [...form.skills];
    next[index] = { ...next[index], [field]: value };
    updateField('skills', next);
  };

  const updateExperience = (index: number, field: keyof ExperienceItem, value: string) => {
    const next = [...form.experiences];
    next[index] = { ...next[index], [field]: value };
    updateField('experiences', next);
  };

  const addExperience = () => {
    updateField('experiences', [
      {
        period: '2026 — Sekarang',
        role: 'Peran Baru',
        company: 'Nama Perusahaan',
        location: 'Jakarta',
        summary: 'Ringkasan tanggung jawab dan pencapaian utama.',
      },
      ...form.experiences,
    ]);
  };

  const removeExperience = (index: number) => {
    updateField(
      'experiences',
      form.experiences.filter((_, i) => i !== index),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedBanner(false);

    const validation = validateProfileInput(form);
    if (!validation.valid) {
      setError(Object.values(validation.errors)[0] || 'Mohon periksa kembali isian profil.');
      return;
    }

    try {
      await onSave(form);
      setSavedBanner(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan profil.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E7E5E0]">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#141413]">
            Pengaturan Profil Publik
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E]">
            Perubahan di sini langsung memperbarui halaman depan website.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          {saving ? 'Menyimpan...' : 'Simpan Profil'}
        </button>
      </div>

      {savedBanner && (
        <div className="flex items-center gap-2.5 p-3.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#065F46]">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Informasi profil berhasil diperbarui dan langsung aktif di halaman publik.</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
        >
          {error}
        </div>
      )}

      {/* Identitas & Hero */}
      <section className="bg-white border border-[#E7E5E0] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#141413]">
          Identitas &amp; Tajuk Utama
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-[#44403C] mb-1.5">
              Nama Lengkap
            </label>
            <input
              id="prof-name"
              type="text"
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
            />
          </div>
          <div>
            <label htmlFor="prof-role" className="block text-xs font-semibold text-[#44403C] mb-1.5">
              Peran / Profesi Utama
            </label>
            <input
              id="prof-role"
              type="text"
              value={form.roleTitle}
              onChange={(e) => updateField('roleTitle', e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-headline" className="block text-xs font-semibold text-[#44403C] mb-1.5">
            Judul Utama Hero (Headline)
          </label>
          <input
            id="prof-headline"
            type="text"
            value={form.heroHeadline}
            onChange={(e) => updateField('heroHeadline', e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
          />
        </div>

        <div>
          <label htmlFor="prof-subheadline" className="block text-xs font-semibold text-[#44403C] mb-1.5">
            Subjudul Pengantar Hero
          </label>
          <textarea
            id="prof-subheadline"
            rows={2}
            value={form.heroSubheadline}
            onChange={(e) => updateField('heroSubheadline', e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-shortbio" className="block text-xs font-semibold text-[#44403C] mb-1.5">
              Ringkasan Profil (Bagian Tentang Saya)
            </label>
            <textarea
              id="prof-shortbio"
              rows={3}
              value={form.shortBio}
              onChange={(e) => updateField('shortBio', e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
            />
          </div>
          <div>
            <label htmlFor="prof-fullbio" className="block text-xs font-semibold text-[#44403C] mb-1.5">
              Narasi Biografi Lengkap
            </label>
            <textarea
              id="prof-fullbio"
              rows={3}
              value={form.fullBio}
              onChange={(e) => updateField('fullBio', e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]"
            />
          </div>
        </div>
      </section>

      {/* Metrik Sorotan */}
      <section className="bg-white border border-[#E7E5E0] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#141413]">
          4 Angka Sorotan Pencapaian
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {form.metrics.map((metric, idx) => (
            <div key={idx} className="p-3.5 bg-[#FAF9F6] border border-[#E7E5E0] rounded-lg space-y-2">
              <input
                type="text"
                aria-label={`Nilai metrik ${idx + 1}`}
                value={metric.value}
                onChange={(e) => updateMetric(idx, 'value', e.target.value)}
                placeholder="10+ Tahun"
                className="w-full px-2.5 py-1.5 text-sm font-semibold bg-white border border-[#D6D3CD] rounded"
              />
              <input
                type="text"
                aria-label={`Label metrik ${idx + 1}`}
                value={metric.label}
                onChange={(e) => updateMetric(idx, 'label', e.target.value)}
                placeholder="Pengalaman Marketing"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Pilar Keahlian */}
      <section className="bg-white border border-[#E7E5E0] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#141413]">
          Pilar Keahlian
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {form.skills.map((skill, idx) => (
            <div key={idx} className="p-4 bg-[#FAF9F6] border border-[#E7E5E0] rounded-lg space-y-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label={`Nomor keahlian ${idx + 1}`}
                  value={skill.number}
                  onChange={(e) => updateSkill(idx, 'number', e.target.value)}
                  className="w-14 px-2.5 py-1.5 text-xs font-mono bg-white border border-[#D6D3CD] rounded"
                />
                <input
                  type="text"
                  aria-label={`Judul keahlian ${idx + 1}`}
                  value={skill.title}
                  onChange={(e) => updateSkill(idx, 'title', e.target.value)}
                  className="flex-1 px-2.5 py-1.5 text-sm font-semibold bg-white border border-[#D6D3CD] rounded"
                />
              </div>
              <textarea
                rows={2}
                aria-label={`Deskripsi keahlian ${idx + 1}`}
                value={skill.description}
                onChange={(e) => updateSkill(idx, 'description', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded"
              />
              <input
                type="text"
                aria-label={`Poin keahlian ${idx + 1} (pisahkan dengan koma)`}
                value={skill.highlights.join(', ')}
                onChange={(e) =>
                  updateSkill(
                    idx,
                    'highlights',
                    e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  )
                }
                placeholder="Pisahkan poin dengan koma"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Pengalaman Kerja */}
      <section className="bg-white border border-[#E7E5E0] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-lg font-semibold text-[#141413]">
            Pengalaman Kerja
          </h3>
          <button
            type="button"
            onClick={addExperience}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F5132] bg-[#0F5132]/10 hover:bg-[#0F5132]/15 rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Tambah Pengalaman
          </button>
        </div>

        <div className="space-y-4">
          {form.experiences.map((exp, idx) => (
            <div key={idx} className="p-4 bg-[#FAF9F6] border border-[#E7E5E0] rounded-lg space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-[#57534E]">Entri #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeExperience(idx)}
                  aria-label={`Hapus pengalaman ${exp.role}`}
                  className="inline-flex items-center gap-1 text-xs text-[#B91C1C] hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Hapus
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  aria-label="Periode"
                  value={exp.period}
                  onChange={(e) => updateExperience(idx, 'period', e.target.value)}
                  placeholder="2023 — Sekarang"
                  className="px-2.5 py-1.5 text-xs font-mono bg-white border border-[#D6D3CD] rounded"
                />
                <input
                  type="text"
                  aria-label="Jabatan"
                  value={exp.role}
                  onChange={(e) => updateExperience(idx, 'role', e.target.value)}
                  placeholder="Jabatan"
                  className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#D6D3CD] rounded"
                />
                <input
                  type="text"
                  aria-label="Perusahaan"
                  value={exp.company}
                  onChange={(e) => updateExperience(idx, 'company', e.target.value)}
                  placeholder="Nama Perusahaan"
                  className="px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded"
                />
                <input
                  type="text"
                  aria-label="Lokasi"
                  value={exp.location}
                  onChange={(e) => updateExperience(idx, 'location', e.target.value)}
                  placeholder="Kota"
                  className="px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded"
                />
              </div>
              <textarea
                rows={2}
                aria-label="Ringkasan pengalaman"
                value={exp.summary}
                onChange={(e) => updateExperience(idx, 'summary', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Informasi Kontak */}
      <section className="bg-white border border-[#E7E5E0] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#141413]">
          Informasi Kontak &amp; Foto Profil
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-email" className="block text-xs font-semibold text-[#44403C] mb-1.5">
              Email Kontak
            </label>
            <input
              id="prof-email"
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold text-[#44403C] mb-1.5">
              Nomor WhatsApp Tujuan (Hubungi Saya)
            </label>
            <input
              id="prof-phone"
              type="text"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="Contoh: 081234567890 atau +62 812-3456-7890"
              className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg"
            />
            <p className="mt-1 text-[11px] text-[#78716C]">
              Tidak ditampilkan di halaman awal. Digunakan otomatis saat pengunjung klik tombol Hubungi Saya atau mengirim pesan.
            </p>
          </div>
          <div>
            <label htmlFor="prof-location" className="block text-xs font-semibold text-[#44403C] mb-1.5">
              Lokasi Basis Operasional
            </label>
            <input
              id="prof-location"
              type="text"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="prof-linkedin" className="block text-xs font-semibold text-[#44403C] mb-1.5">
              URL LinkedIn
            </label>
            <input
              id="prof-linkedin"
              type="text"
              value={form.linkedinUrl}
              onChange={(e) => updateField('linkedinUrl', e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg"
            />
          </div>
        </div>
        <div>
          <label htmlFor="prof-portrait" className="block text-xs font-semibold text-[#44403C] mb-1.5">
            URL Foto Potret Profil
          </label>
          <input
            id="prof-portrait"
            type="text"
            value={form.portraitUrl}
            onChange={(e) => updateField('portraitUrl', e.target.value)}
            className="w-full px-3.5 py-2 text-xs font-mono bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg"
          />
        </div>
      </section>
    </form>
  );
}
