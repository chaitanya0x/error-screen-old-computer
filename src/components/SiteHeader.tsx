import { useState } from 'react';
import { Menu, X, Volume2, VolumeX } from 'lucide-react';
import { WebsitePageId } from '../utils/recovery';

interface SiteHeaderProps {
  currentPage: WebsitePageId | null;
  is404: boolean;
  soundEnabled: boolean;
  onNavigatePage: (path: string) => void;
  onLogoClick: () => void;
  onToggleSound: () => void;
}

const NAV_ITEMS: { id: WebsitePageId; label: string; href: string }[] = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'about', label: 'About', href: '/about' },
  { id: 'projects', label: 'Projects', href: '/projects' },
  { id: 'journal', label: 'Journal', href: '/journal' },
  { id: 'archive', label: 'Archive', href: '/archive' },
  { id: 'contact', label: 'Contact', href: '/contact' },
];

export function SiteHeader({
  currentPage,
  is404,
  soundEnabled,
  onNavigatePage,
  onLogoClick,
  onToggleSound,
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigatePage(href);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#252e3d] bg-[#0b0e14]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setMobileOpen(false);
              onLogoClick();
            }}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-[#f7f4e8] hover:text-[#ffd447] transition-colors whitespace-nowrap py-1"
          >
            INSERT DISK <span className="text-[#ffd447]">404</span>
          </a>
        </div>

        <nav
          aria-label="Primary website navigation"
          className="hidden md:flex items-center gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = !is404 && currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-2 text-sm font-medium transition-colors whitespace-nowrap border-b-2 ${
                  isActive
                    ? 'border-[#ffd447] text-[#ffd447]'
                    : 'border-transparent text-[#b7c2d0] hover:text-[#f7f4e8]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {is404 && (
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] border border-[#252e3d] bg-[#131822] px-3 py-1.5 text-xs font-medium text-[#b7c2d0] hover:border-[#78f0ff] hover:text-[#f7f4e8] transition-colors whitespace-nowrap"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#7ef29d]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#b7c2d0]" aria-hidden="true" />
              )}
              <span>{soundEnabled ? 'Audio On' : 'Audio Off'}</span>
            </button>
          )}

          <a
            href="/deep/missing.html"
            onClick={(e) => handleLinkClick(e, '/deep/missing.html')}
            className={`hidden sm:inline-flex items-center min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              is404
                ? 'border border-[#ff7b72]/70 bg-[#240f13] text-[#ff7b72]'
                : 'border border-[#252e3d] bg-[#131822] text-[#ffd447] hover:border-[#ffd447]'
            }`}
          >
            {is404 ? '404 Active' : 'Test 404 Page'}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden items-center justify-center min-h-[44px] min-w-[44px] border border-[#252e3d] bg-[#131822] text-[#f7f4e8] hover:border-[#ffd447]"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-site-nav"
          aria-label="Mobile website navigation"
          className="md:hidden border-t border-[#252e3d] bg-[#131822] px-4 py-3 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = !is404 && currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center min-h-[44px] px-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#0b0e14] text-[#ffd447] border border-[#ffd447]/60'
                    : 'text-[#f7f4e8] hover:bg-[#0b0e14]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <div className="pt-2 border-t border-[#252e3d] flex flex-wrap gap-2">
            <a
              href="/deep/missing.html"
              onClick={(e) => handleLinkClick(e, '/deep/missing.html')}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center border border-[#ffd447] bg-[#ffd447] px-3 text-xs font-bold text-[#0b0e14]"
            >
              Test 404 Page
            </a>
            {is404 && (
              <button
                type="button"
                onClick={onToggleSound}
                className="min-h-[44px] border border-[#252e3d] bg-[#0b0e14] px-3 text-xs font-medium text-[#f7f4e8]"
              >
                {soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
