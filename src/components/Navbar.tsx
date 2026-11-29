import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  brandName: string;
  currentPath: string;
  whatsappUrl?: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ brandName, currentPath, whatsappUrl, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(target);
  };

  const navItems = [
    { label: 'Profil', target: '/' },
    { label: 'Keahlian', target: '/#keahlian' },
    { label: 'Pengalaman', target: '/#pengalaman' },
    { label: 'Tulisan', target: '/tulisan' },
  ];

  const isActive = (target: string) => {
    if (target === '/tulisan') {
      return currentPath.startsWith('/tulisan');
    }
    if (target === '/') {
      return currentPath === '/';
    }
    return false;
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E7E5E0]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] rounded-sm"
        >
          {brandName}
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]">
          {navItems.map((item) => (
            <a
              key={item.target}
              href={item.target}
              onClick={(e) => handleLinkClick(e, item.target)}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#141413] hover:underline underline-offset-4 decoration-[#0F5132]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] rounded-sm ${
                isActive(item.target) ? 'text-[#141413] underline decoration-[#0F5132]' : ''
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single public primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2"
            >
              Hubungi Saya
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate('/#kontak');
              }}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2"
            >
              Hubungi Saya
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#141413] hover:bg-[#EFEDE7] rounded-lg transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E7E5E0] bg-[#FAF9F6] px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <a
              key={item.target}
              href={item.target}
              onClick={(e) => handleLinkClick(e, item.target)}
              className="block px-3 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#EFEDE7] rounded-lg transition-colors"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 border-t border-[#E7E5E0]">
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="block w-full py-2.5 px-4 text-center text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors"
              >
                Hubungi Saya
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate('/#kontak');
                }}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors"
              >
                Hubungi Saya
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
