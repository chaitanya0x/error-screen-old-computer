interface SiteFooterProps {
  onNavigatePage: (path: string) => void;
}

export function SiteFooter({ onNavigatePage }: SiteFooterProps) {
  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigatePage(path);
  };

  return (
    <footer className="border-t border-[#252e3d] bg-[#0b0e14]">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="space-y-2.5 max-w-sm">
            <p className="font-display text-base font-bold text-[#f7f4e8]">
              INSERT DISK <span className="text-[#ffd447]">404</span>
            </p>
            <p className="text-sm text-[#b7c2d0] leading-relaxed">
              An editorial archive, web preservation project, and honest HTTP 404
              recovery system built for the haX.baby 404 Hackathon.
            </p>
            <p className="font-mono text-xs text-[#7ef29d]">
              One file is missing. The rest of the site survived.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#b7c2d0]">
              Pages
            </h2>
            <ul className="space-y-1.5 text-sm">
              {[
                { label: 'Home', href: '/' },
                { label: 'About', href: '/about' },
                { label: 'Projects', href: '/projects' },
                { label: 'Journal', href: '/journal' },
                { label: 'Archive', href: '/archive' },
                { label: 'Contact', href: '/contact' },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => go(e, link.href)}
                    className="inline-block py-1 text-[#f7f4e8] hover:text-[#ffd447] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#b7c2d0]">
              Sample Broken Links (HTTP 404)
            </h2>
            <ul className="space-y-1.5 font-mono text-xs">
              {[
                '/deep/missing.html',
                '/about-us',
                '/blog',
                '/work/legacy-index',
                '/random-file',
              ].map((brokenPath) => (
                <li key={brokenPath}>
                  <a
                    href={brokenPath}
                    onClick={(e) => go(e, brokenPath)}
                    className="inline-block py-1 text-[#78f0ff] hover:text-[#ffd447] underline underline-offset-4 transition-colors"
                  >
                    {brokenPath}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-[#252e3d] pt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#b7c2d0]">
          <span>INSERT DISK 404 · Transmission #002</span>
          <span>Preserved Web Archive &amp; Recovery</span>
        </div>
      </div>
    </footer>
  );
}
