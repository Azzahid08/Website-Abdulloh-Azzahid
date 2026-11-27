import type { ProfileData } from '../types/cms';

interface FooterProps {
  profile: ProfileData | null;
  onNavigate: (path: string) => void;
}

export function Footer({ profile, onNavigate }: FooterProps) {
  const fullName = profile?.fullName || 'Abdulloh Azzahid';
  const roleTitle = profile?.roleTitle || 'Marketing & Business Development Strategist';
  const email = profile?.email || 'abdazzahid6@gmail.com';
  const location = profile?.location || 'Jakarta Selatan, Indonesia';

  return (
    <footer className="border-t border-[#E7E5E0] bg-[#F5F4F0] mt-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <p className="font-display text-lg font-semibold text-[#141413]">{fullName}</p>
            <p className="mt-1 text-sm text-[#57534E]">
              {roleTitle} · {location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#57534E]">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#141413] transition-colors whitespace-nowrap"
            >
              Profil
            </a>
            <a
              href="/tulisan"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tulisan');
              }}
              className="hover:text-[#141413] transition-colors whitespace-nowrap"
            >
              Tulisan
            </a>
            <a
              href={`mailto:${email}`}
              className="hover:text-[#141413] transition-colors whitespace-nowrap"
            >
              {email}
            </a>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E7E5E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#78716C]">
          <p>© {new Date().getFullYear()} {fullName}. Seluruh hak cipta dilindungi.</p>
          <p>Strategi Marketing · Marketing Islam · Negosiasi Lapangan · Wawasan Industri</p>
        </div>
      </div>
    </footer>
  );
}
