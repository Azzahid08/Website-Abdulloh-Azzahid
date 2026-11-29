import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, MapPin, MessageCircle, ExternalLink } from 'lucide-react';
import { MediaImage } from '../components/MediaImage';
import { submitContactMessage } from '../lib/firestoreCms';
import { formatUserFriendlyFirestoreError } from '../lib/firebase';
import { estimateReadingTimeMinutes, formatIndonesianDate } from '../utils/articles';
import { buildWhatsAppUrl, formatContactFormWhatsAppMessage } from '../utils/whatsapp';
import type { ArticleItem, ProfileData } from '../types/cms';

interface HomePageProps {
  profile: ProfileData;
  articles: ArticleItem[];
  onNavigate: (path: string) => void;
}

export function HomePage({ profile, articles, onNavigate }: HomePageProps) {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState<string>('');

  const featuredArticles = articles.slice(0, 3);
  const directWhatsappUrl = buildWhatsAppUrl(
    profile.phone,
    `Halo ${profile.fullName}, saya ingin berdiskusi mengenai kerja sama atau konsultasi.`,
  );
  const bioParagraphs = profile.fullBio
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);
    setLastWhatsappUrl('');

    if (senderName.trim().length < 2) {
      setSubmitError('Mohon isi nama lengkap minimal 2 karakter.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim())) {
      setSubmitError('Mohon masukkan alamat email yang valid.');
      return;
    }
    if (subject.trim().length < 3) {
      setSubmitError('Mohon isi subjek pesan minimal 3 karakter.');
      return;
    }
    if (message.trim().length < 10) {
      setSubmitError('Mohon jelaskan kebutuhan atau pesan Anda minimal 10 karakter.');
      return;
    }

    const payload = {
      senderName: senderName.trim(),
      senderEmail: senderEmail.trim(),
      company: company.trim(),
      subject: subject.trim(),
      message: message.trim(),
    };

    const formWaUrl = buildWhatsAppUrl(
      profile.phone,
      formatContactFormWhatsAppMessage(payload),
    );

    // Open WhatsApp synchronously within the submit gesture so browsers do not block it
    if (formWaUrl) {
      const waLink = document.createElement('a');
      waLink.href = formWaUrl;
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      document.body.appendChild(waLink);
      waLink.click();
      document.body.removeChild(waLink);
    }

    setSubmitting(true);
    try {
      await submitContactMessage(payload);
      setLastWhatsappUrl(formWaUrl);
      setSubmitSuccess(true);
      setSenderName('');
      setSenderEmail('');
      setCompany('');
      setSubject('');
      setMessage('');
    } catch (err) {
      if (formWaUrl) {
        setLastWhatsappUrl(formWaUrl);
        setSubmitSuccess(true);
        setSenderName('');
        setSenderEmail('');
        setCompany('');
        setSubject('');
        setMessage('');
      } else {
        setSubmitError(
          formatUserFriendlyFirestoreError(err, 'Terjadi kesalahan saat mengirim pesan.'),
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main>
      {/* Hero Section: Split layout with balanced right portrait */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-[#0F5132] tracking-wide">
                {profile.roleTitle}
              </p>
              <h1
                style={{ textWrap: 'balance' }}
                className="mt-4 font-display text-[clamp(2.25rem,4.2vw,3.5rem)] font-semibold leading-[1.12] tracking-tight text-[#141413]"
              >
                {profile.heroHeadline}
              </h1>
              <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#44403C] max-w-[60ch]">
                {profile.heroSubheadline}
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/tulisan')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2"
              >
                Baca Tulisan Terbaru
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href="#kontak"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/#kontak');
                }}
                className="inline-flex items-center px-5 py-3 text-sm font-semibold text-[#141413] border border-[#D6D3CD] hover:border-[#141413] bg-white rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Diskusi &amp; Kolaborasi
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[360px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-[#E7E5E0] bg-[#EFECE6]">
              <MediaImage
                src={profile.portraitUrl}
                alt={`Potret ${profile.fullName}`}
                fallbackLabel={profile.fullName}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>

        {/* 4-Column Metric Strip below Hero Split */}
        <div className="mt-12 pt-8 border-t border-b border-[#E7E5E0] py-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {profile.metrics.map((metric, idx) => (
            <div key={idx} className="space-y-1">
              <p className="font-display text-2xl sm:text-3xl font-semibold text-[#141413] tabular-nums">
                {metric.value}
              </p>
              <p className="text-xs sm:text-sm text-[#57534E]">{metric.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tentang & Pendekatan */}
      <section id="profil" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium text-[#0F5132] tracking-wider">Tentang Saya</p>
            <h2
              style={{ textWrap: 'balance' }}
              className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]"
            >
              Pendekatan Lapangan yang Berpijak pada Nilai
            </h2>
          </div>

          <div className="lg:col-span-8 space-y-5 max-w-[68ch]">
            <p className="text-lg font-medium leading-relaxed text-[#141413]">
              {profile.shortBio}
            </p>
            {bioParagraphs.map((paragraph, index) => (
              <p key={index} className="text-[15px] sm:text-base leading-[1.75] text-[#44403C]">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Keahlian Inti */}
      <section id="keahlian" className="bg-white border-t border-b border-[#E7E5E0] py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#0F5132] tracking-wider">Pilar Keahlian</p>
            <h2
              style={{ textWrap: 'balance' }}
              className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]"
            >
              Fokus Strategis dalam Pemasaran dan Pengembangan Bisnis
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            {profile.skills.map((skill, idx) => (
              <div key={idx} className="pt-6 border-t border-[#E7E5E0] flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#141413]">
                    <span className="font-mono text-sm text-[#0F5132] mr-2 tabular-nums">
                      {skill.number}.
                    </span>
                    {skill.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#57534E]">
                    {skill.description}
                  </p>
                </div>
                {skill.highlights && skill.highlights.length > 0 && (
                  <p className="mt-4 pt-4 border-t border-[#F0EDE6] text-xs font-medium text-[#44403C]">
                    {skill.highlights.join(' · ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pengalaman & Rekam Jejak */}
      <section id="pengalaman" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E7E5E0]">
          <div>
            <p className="text-xs font-medium text-[#0F5132] tracking-wider">Rekam Jejak</p>
            <h2
              style={{ textWrap: 'balance' }}
              className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]"
            >
              Pengalaman Profesional &amp; Ekspansi Bisnis
            </h2>
          </div>
          <p className="text-sm text-[#57534E]">Perjalanan lintas kanal distribusi dan kemitraan B2B</p>
        </div>

        <div className="divide-y divide-[#E7E5E0]">
          {profile.experiences.map((exp, idx) => (
            <div key={idx} className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8">
              <div className="md:col-span-4">
                <p className="font-mono text-sm font-medium text-[#0F5132] tabular-nums">
                  {exp.period}
                </p>
                <p className="mt-1 text-sm text-[#57534E]">
                  {exp.company} · {exp.location}
                </p>
              </div>
              <div className="md:col-span-8">
                <h3 className="font-display text-xl font-semibold text-[#141413]">{exp.role}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#44403C] max-w-[65ch]">
                  {exp.summary}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tulisan Pilihan */}
      <section className="bg-white border-t border-b border-[#E7E5E0] py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#0F5132] tracking-wider">Publikasi</p>
              <h2
                style={{ textWrap: 'balance' }}
                className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]"
              >
                Tulisan &amp; Catatan Lapangan Terbaru
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/tulisan')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5132] hover:text-[#0B3D26] transition-colors whitespace-nowrap shrink-0"
            >
              Lihat Semua Tulisan
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {featuredArticles.length === 0 ? (
            <div className="mt-10 py-12 text-center border border-[#E7E5E0] rounded-xl bg-[#FAF9F6]">
              <p className="text-sm text-[#57534E]">Belum ada tulisan yang diterbitkan saat ini.</p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredArticles.map((article) => (
                <article
                  key={article.id}
                  className="group flex flex-col justify-between bg-[#FAF9F6] border border-[#E7E5E0] rounded-xl overflow-hidden hover:border-[#C7C2B8] transition-colors"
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
                      <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-[#141413]">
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
                      </h3>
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
                      Baca Artikel
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Kontak & Kolaborasi */}
      <section id="kontak" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-medium text-[#0F5132] tracking-wider">Kontak &amp; Kemitraan</p>
              <h2
                style={{ textWrap: 'balance' }}
                className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]"
              >
                Mari Berdiskusi Tentang Pertumbuhan Bisnis Anda
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#57534E]">
                Terbuka untuk konsultasi strategi pemasaran, kemitraan distribusi B2B, pelatihan tim negosiasi lapangan, maupun undangan berbagi wawasan marketing Islam.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E7E5E0] space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#0F5132] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#78716C]">Email Langsung</p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-medium text-[#141413] hover:text-[#0F5132] transition-colors"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0F5132] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#78716C]">Basis Operasional</p>
                  <p className="font-medium text-[#141413]">{profile.location}</p>
                </div>
              </div>

              {profile.linkedinUrl && (
                <div className="flex items-start gap-3">
                  <ExternalLink className="w-4 h-4 text-[#0F5132] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#78716C]">Jejaring Profesional</p>
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#0F5132] hover:underline"
                    >
                      LinkedIn Profile
                    </a>
                  </div>
                </div>
              )}

              {directWhatsappUrl && (
                <div className="pt-2">
                  <a
                    href={directWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Chat Langsung via WhatsApp
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleContactSubmit}
              className="bg-white border border-[#E7E5E0] rounded-xl p-6 sm:p-8 space-y-5"
              noValidate
            >
              <h3 className="font-display text-xl font-semibold text-[#141413]">
                Kirim Pesan Langsung
              </h3>

              {submitSuccess && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#065F46]">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-2">
                    <p className="font-semibold">
                      {lastWhatsappUrl ? 'Pesan siap dikirim ke WhatsApp' : 'Pesan berhasil terkirim'}
                    </p>
                    <p className="text-xs">
                      {lastWhatsappUrl
                        ? 'Pesan Anda juga telah tercatat di sistem kami. Jika tab WhatsApp belum terbuka otomatis, silakan klik tombol di bawah ini.'
                        : 'Terima kasih telah menghubungi. Pesan Anda telah tersimpan di kotak masuk dan akan segera ditindaklanjuti.'}
                    </p>
                    {lastWhatsappUrl && (
                      <a
                        href={lastWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Buka WhatsApp Sekarang
                      </a>
                    )}
                  </div>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
                >
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#44403C] mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Contoh: Ahmad Fauzan"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132] focus:border-transparent"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[#44403C] mb-1.5">
                    Alamat Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="nama@perusahaan.co.id"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132] focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-company" className="block text-xs font-semibold text-[#44403C] mb-1.5">
                    Perusahaan / Instansi (Opsional)
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="PT / CV / Komunitas"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132] focus:border-transparent"
                  />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#44403C] mb-1.5">
                    Topik Diskusi
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Kemitraan Distribusi / Konsultasi"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132] focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-[#44403C] mb-1.5">
                  Pesan Anda
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ceritakan singkat kebutuhan bisnis, rencana kemitraan, atau agenda diskusi Anda..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D6D3CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132] focus:border-transparent resize-y"
                />
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {directWhatsappUrl && <MessageCircle className="w-4 h-4" aria-hidden="true" />}
                  {submitting
                    ? 'Memproses Pesan...'
                    : directWhatsappUrl
                      ? 'Kirim via WhatsApp'
                      : 'Kirim Pesan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
