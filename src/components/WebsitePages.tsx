import { useMemo, useState } from 'react';
import { VirtualFile } from '../data/filesystem';
import {
  getFileRecord,
  getSurvivingInventory,
  WebsitePageId,
} from '../utils/recovery';

interface WebsitePagesProps {
  page: WebsitePageId;
  secretUnlocked: boolean;
  onNavigatePage: (path: string) => void;
  onPlayRandomGame: () => void;
}

const PROJECTS = [
  {
    id: 'fat16-index',
    category: 'Preservation',
    year: '1997 / 2026',
    title: 'FAT16 Directory Table Archiver',
    summary:
      'Preserves static text transmissions, manifests, and hardware postmortems in a browsable tree structure with deterministic path resolution.',
    actionLabel: 'Browse Archive',
    targetPath: '/archive',
  },
  {
    id: 'honest-404',
    category: 'Recovery',
    year: 'Transmission #002',
    title: 'Honest HTTP 404 Path Matcher',
    summary:
      'Instead of silently redirecting broken URLs, inspects missing segments and maps visitors to real surviving pages or reports when no match exists.',
    actionLabel: 'Test on /about-us',
    targetPath: '/about-us',
  },
  {
    id: 'standby-arcade',
    category: 'Arcade',
    year: 'Disk 1 Utility',
    title: 'Standby Mini-Game Diagnostics',
    summary:
      'Keeps visitors engaged on a broken URL with two keyboard-and-touch playable retro mini-games while they explore surviving files.',
    actionLabel: 'Launch Random Game',
    targetPath: 'GAME',
  },
  {
    id: 'sector-vault',
    category: 'Preservation',
    year: 'Sector 00',
    title: 'Unlisted Partition Recovery',
    summary:
      'Hidden archival volume mounted only when observant visitors probe Sector 00 inside the 404 recovery diagnostics.',
    actionLabel: 'Inspect 404 Terminal',
    targetPath: '/deep/missing.html',
  },
];

const DISPATCHES = [
  {
    id: 'postmortem-97',
    date: 'November 29, 1997',
    readTime: '4 min read',
    category: 'Postmortem',
    title: 'The Night /deep/missing.html Vanished From Disk 1',
    excerpt:
      'A single hyperlink broke across our legacy web index, yet 17 documents and five directory volumes stayed intact. Here is why we refused to show a blank white error page.',
    body: [
      'Most websites treat a 404 error as a dead end: an abrupt white box telling the visitor they made a mistake, offering little more than a generic link back to the start.',
      'During the Transmission #002 rebuild, we noticed that even when a specific document is gone, the rest of the publication remains healthy and worth exploring. Treating the 404 screen as a recovery desk turns frustration into discovery.',
      'By combining honest status reporting, deterministic URL pattern suggestions, a full surviving tree inspector, and lightweight standby mini-games, a broken URL becomes an invitation to explore the archive.',
    ],
  },
  {
    id: 'honest-routing',
    date: 'November 19, 1997',
    readTime: '3 min read',
    category: 'Architecture',
    title: 'Why 404 Pages Should Never Invent Fake Answers',
    excerpt:
      'When a path segment genuinely matches surviving work—such as /blog or /about-us—say so clearly. When it does not, report "No exact match found" plainly.',
    body: [
      'Aggressive auto-redirects often confuse visitors who wonder why clicking a specific documentation link silently dropped them back on the homepage with zero explanation.',
      'Our route resolver distinguishes live HTTP 200 pages from genuine HTTP 404 routes on the server, then checks broken segments deterministically against real destinations so every suggested link works on the first click.',
    ],
  },
  {
    id: 'amber-to-obsidian',
    date: 'November 15, 1997',
    readTime: '3 min read',
    category: 'Design Notes',
    title: 'High-Contrast Legibility Without Visual Clutter',
    excerpt:
      'Mixing crisp display typography with monospaced archival indexes keeps long-form pages easy to read while preserving technical precision for paths and logs.',
    body: [
      'A readable website needs breathing room, clear hierarchy, and deliberate contrast. On a deep obsidian canvas, warm ivory prose and gold interactive highlights keep eye strain low across both desktop and mobile screens.',
      'Whenever a visitor drops onto a 404 page, monospace typography returns for file listings, byte counts, and recovery logs so the transition feels intentional and grounded.',
    ],
  },
];

export function WebsitePages({
  page,
  secretUnlocked,
  onNavigatePage,
  onPlayRandomGame,
}: WebsitePagesProps) {
  const [projectFilter, setProjectFilter] = useState<string>('All');
  const [expandedPost, setExpandedPost] = useState<string>(DISPATCHES[0].id);

  const archiveFiles = useMemo(() => {
    const inv = getSurvivingInventory(secretUnlocked);
    return inv.items
      .filter((item) => item.kind === 'file')
      .map((item) =>
        getFileRecord(
          item.path,
          secretUnlocked,
          'C:\\WEBSITE\\DEEP\\MISSING.HTML'
        )
      )
      .filter((file): file is VirtualFile => file !== null);
  }, [secretUnlocked]);

  const [selectedArchivePath, setSelectedArchivePath] = useState<string>(
    'C:\\WEBSITE\\SYSTEM_README.TXT'
  );

  const activeArchiveFile = useMemo(
    () =>
      archiveFiles.find((f) => f.path === selectedArchivePath) ??
      archiveFiles[0],
    [archiveFiles, selectedArchivePath]
  );

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSent, setContactSent] = useState(false);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigatePage(path);
  };

  if (page === 'home') {
    return (
      <div>
        <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-center">
            <div className="space-y-6">
              <p className="text-xs font-medium tracking-wider uppercase text-[#7ef29d]">
                haX.baby Transmission #002 · Preserved Web Archive
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.1] tracking-tight text-[#f7f4e8] [text-wrap:balance]">
                One file can vanish. The rest of the website survives.
              </h1>
              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[#b7c2d0]">
                INSERT DISK 404 is an independent digital archive, studio catalog,
                and honest 404 recovery system inspired by 1997 storage culture.
                Browse preserved essays and projects, or intentionally open a
                broken link to test live recovery.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="/archive"
                  onClick={(e) => go(e, '/archive')}
                  className="inline-flex items-center min-h-[44px] border border-[#ffd447] bg-[#ffd447] px-6 py-3 text-sm font-bold text-[#0b0e14] hover:bg-[#78f0ff] hover:border-[#78f0ff] transition-colors"
                >
                  Explore the Archive
                </a>
                <a
                  href="/deep/missing.html"
                  onClick={(e) => go(e, '/deep/missing.html')}
                  className="inline-flex items-center min-h-[44px] border border-[#252e3d] bg-[#131822] px-5 py-3 text-sm font-semibold text-[#f7f4e8] hover:border-[#ffd447] hover:text-[#ffd447] transition-colors"
                >
                  Test a 404 Error Page
                </a>
              </div>
            </div>

            <div className="border border-[#252e3d] bg-[#131822] p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[#252e3d] pb-3">
                <span className="font-mono text-xs font-semibold text-[#ffd447]">
                  SURVIVING INDEX SNAPSHOT
                </span>
                <span className="font-mono text-xs text-[#7ef29d]">
                  {archiveFiles.length} RECORDS
                </span>
              </div>

              <ul className="space-y-3 font-mono text-xs sm:text-sm">
                {[
                  { dir: 'HOME/', detail: 'Overview, About & Contact', href: '/about' },
                  { dir: 'ARCHIVE/', detail: 'Projects & Transmission Journal', href: '/projects' },
                  { dir: 'DOCUMENTS/', detail: 'Manifesto & Hardware Spec', href: '/archive' },
                  { dir: 'RECOVERY/', detail: '404 Diagnostics & Tree Inspector', href: '/deep/missing.html' },
                ].map((row) => (
                  <li key={row.dir}>
                    <a
                      href={row.href}
                      onClick={(e) => go(e, row.href)}
                      className="flex items-center justify-between gap-3 border-b border-[#252e3d]/60 pb-2.5 text-[#f7f4e8] hover:text-[#ffd447] transition-colors"
                    >
                      <span className="font-semibold text-[#ffd447]">{row.dir}</span>
                      <span className="text-[#b7c2d0] text-right truncate">{row.detail}</span>
                    </a>
                  </li>
                ))}
              </ul>

              <p className="text-xs text-[#b7c2d0] leading-relaxed">
                Every route on this site is real: live pages return HTTP 200, while
                missing URLs return an authentic HTTP 404 recovery page.
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-[#252e3d] bg-[#131822]/50">
          <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f7f4e8]">
                  Selected Projects
                </h2>
                <p className="text-sm text-[#b7c2d0]">
                  Tools and archival experiments preserved inside Transmission #002.
                </p>
              </div>
              <a
                href="/projects"
                onClick={(e) => go(e, '/projects')}
                className="text-sm font-semibold text-[#ffd447] hover:text-[#78f0ff] transition-colors py-1"
              >
                View all projects →
              </a>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {PROJECTS.slice(0, 3).map((project) => (
                <article
                  key={project.id}
                  className="border border-[#252e3d] bg-[#0b0e14] p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-2.5">
                    <p className="text-xs text-[#78f0ff]">
                      {project.category} · {project.year}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#f7f4e8]">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#b7c2d0] leading-relaxed">
                      {project.summary}
                    </p>
                  </div>

                  {project.targetPath === 'GAME' ? (
                    <button
                      type="button"
                      onClick={onPlayRandomGame}
                      className="self-start min-h-[40px] text-sm font-semibold text-[#ffd447] hover:text-[#78f0ff] transition-colors"
                    >
                      {project.actionLabel} →
                    </button>
                  ) : (
                    <a
                      href={project.targetPath}
                      onClick={(e) => go(e, project.targetPath)}
                      className="self-start py-1.5 text-sm font-semibold text-[#ffd447] hover:text-[#78f0ff] transition-colors"
                    >
                      {project.actionLabel} →
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-[#252e3d]">
          <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div className="space-y-6">
              <div className="flex items-end justify-between gap-4 border-b border-[#252e3d] pb-3">
                <h2 className="font-display text-2xl font-bold text-[#f7f4e8]">
                  Recent Journal Dispatches
                </h2>
                <a
                  href="/journal"
                  onClick={(e) => go(e, '/journal')}
                  className="text-sm font-semibold text-[#ffd447] hover:text-[#78f0ff]"
                >
                  Read Journal →
                </a>
              </div>

              <div className="divide-y divide-[#252e3d]">
                {DISPATCHES.map((post) => (
                  <article key={post.id} className="py-5 first:pt-1 space-y-2">
                    <p className="text-xs text-[#b7c2d0]">
                      {post.category} · {post.date} · {post.readTime}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#f7f4e8]">
                      <a
                        href="/journal"
                        onClick={(e) => {
                          e.preventDefault();
                          setExpandedPost(post.id);
                          onNavigatePage('/journal');
                        }}
                        className="hover:text-[#ffd447] transition-colors"
                      >
                        {post.title}
                      </a>
                    </h3>
                    <p className="text-sm text-[#b7c2d0] leading-relaxed">
                      {post.excerpt}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            <div className="border border-[#252e3d] bg-[#131822] p-6 space-y-5 self-start">
              <div className="space-y-2">
                <h2 className="font-display text-xl font-bold text-[#ffd447]">
                  Try a Broken Link
                </h2>
                <p className="text-sm text-[#b7c2d0] leading-relaxed">
                  Click any missing path below to experience how this website handles
                  an HTTP 404—complete with path matching, surviving tree inspection,
                  and playable standby mini-games.
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {[
                  {
                    path: '/deep/missing.html',
                    note: 'Missing nested page · no exact match fallback',
                  },
                  {
                    path: '/about-us',
                    note: 'Old URL · matches surviving About page',
                  },
                  {
                    path: '/blog',
                    note: 'Legacy URL · matches Journal & Archive',
                  },
                  {
                    path: '/random-file',
                    note: 'Unmatched route · honest recovery mode',
                  },
                ].map((sample) => (
                  <a
                    key={sample.path}
                    href={sample.path}
                    onClick={(e) => go(e, sample.path)}
                    className="block border border-[#252e3d] bg-[#0b0e14] p-3.5 hover:border-[#ffd447] transition-colors"
                  >
                    <span className="block font-mono text-sm font-bold text-[#78f0ff]">
                      {sample.path}
                    </span>
                    <span className="mt-1 block text-xs text-[#b7c2d0]">
                      {sample.note}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (page === 'about') {
    return (
      <section className="mx-auto max-w-[960px] px-4 py-12 sm:px-6 sm:py-16 space-y-10">
        <header className="space-y-3 border-b border-[#252e3d] pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7ef29d]">
            About · Transmission #002
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#f7f4e8] [text-wrap:balance]">
            Designing websites that remain helpful even when a link breaks.
          </h1>
          <p className="text-base sm:text-lg text-[#b7c2d0] leading-relaxed">
            Created for the haX.baby 404 Hackathon, INSERT DISK 404 reimagines
            the neglected HTTP 404 error page as a genuine archival guide rather
            than a dead end.
          </p>
        </header>

        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#ffd447]">
              01. Honest Diagnostics
            </h2>
            <p className="text-sm text-[#b7c2d0] leading-relaxed">
              Every missing route explains clearly what failed, displays the exact
              requested path, and tells you honestly whether a close match exists.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#ffd447]">
              02. Surviving Content First
            </h2>
            <p className="text-sm text-[#b7c2d0] leading-relaxed">
              Visitors can inspect every surviving folder and document directly on
              the 404 page or jump straight to live pages across the site.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#ffd447]">
              03. Playable Standby Mode
            </h2>
            <p className="text-sm text-[#b7c2d0] leading-relaxed">
              Two lightweight 1997-inspired mini-games sit ready on standby so
              visitors never feel stranded while exploring the archive.
            </p>
          </div>
        </div>

        <div className="border border-[#252e3d] bg-[#131822] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#f7f4e8]">
              Want to see the 404 page in action?
            </h2>
            <p className="text-sm text-[#b7c2d0]">
              Open a simulated missing route to inspect the boot check, tree view,
              and standby arcade.
            </p>
          </div>
          <a
            href="/deep/missing.html"
            onClick={(e) => go(e, '/deep/missing.html')}
            className="inline-flex items-center min-h-[44px] border border-[#ffd447] bg-[#ffd447] px-5 py-2.5 text-sm font-bold text-[#0b0e14] hover:bg-[#78f0ff] hover:border-[#78f0ff] transition-colors"
          >
            Open 404 Recovery Page
          </a>
        </div>
      </section>
    );
  }

  if (page === 'projects') {
    const categories = ['All', 'Preservation', 'Recovery', 'Arcade'];
    const filtered =
      projectFilter === 'All'
        ? PROJECTS
        : PROJECTS.filter((p) => p.category === projectFilter);

    return (
      <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#252e3d] pb-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#78f0ff]">
              Projects Catalog
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f7f4e8]">
              Preserved Systems &amp; Recovery Tools
            </h1>
            <p className="text-sm sm:text-base text-[#b7c2d0]">
              Interactive modules powering the INSERT DISK 404 archive and error
              recovery experience.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 bg-[#131822] p-1 border border-[#252e3d]"
            role="group"
            aria-label="Filter projects by category"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setProjectFilter(cat)}
                className={`min-h-[40px] px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  projectFilter === cat
                    ? 'bg-[#ffd447] text-[#0b0e14]'
                    : 'text-[#b7c2d0] hover:text-[#f7f4e8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="border border-[#252e3d] bg-[#131822] p-6 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-2.5">
                <p className="text-xs text-[#7ef29d]">
                  {project.category} · {project.year}
                </p>
                <h2 className="font-display text-xl font-bold text-[#f7f4e8]">
                  {project.title}
                </h2>
                <p className="text-sm text-[#b7c2d0] leading-relaxed">
                  {project.summary}
                </p>
              </div>

              {project.targetPath === 'GAME' ? (
                <button
                  type="button"
                  onClick={onPlayRandomGame}
                  className="self-start min-h-[44px] border border-[#ffd447] bg-[#0b0e14] px-4 py-2 text-sm font-semibold text-[#ffd447] hover:bg-[#ffd447] hover:text-[#0b0e14] transition-colors"
                >
                  {project.actionLabel}
                </button>
              ) : (
                <a
                  href={project.targetPath}
                  onClick={(e) => go(e, project.targetPath)}
                  className="self-start inline-flex items-center min-h-[44px] border border-[#252e3d] bg-[#0b0e14] px-4 py-2 text-sm font-semibold text-[#ffd447] hover:border-[#ffd447] transition-colors"
                >
                  {project.actionLabel}
                </a>
              )}
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (page === 'journal') {
    return (
      <section className="mx-auto max-w-[960px] px-4 py-12 sm:px-6 sm:py-16 space-y-10">
        <header className="space-y-2 border-b border-[#252e3d] pb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7ef29d]">
            Transmission Journal
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f7f4e8]">
            Field Notes &amp; Incident Postmortems
          </h1>
          <p className="text-sm sm:text-base text-[#b7c2d0]">
            Writing on link longevity, 1997 recovery interfaces, and practical web
            resilience.
          </p>
        </header>

        <div className="space-y-6">
          {DISPATCHES.map((post) => {
            const isOpen = expandedPost === post.id;
            return (
              <article
                key={post.id}
                className="border border-[#252e3d] bg-[#131822] p-6 space-y-4"
              >
                <div className="space-y-1.5">
                  <p className="text-xs text-[#78f0ff]">
                    {post.category} · {post.date} · {post.readTime}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#f7f4e8]">
                    {post.title}
                  </h2>
                </div>

                <p className="text-sm sm:text-base text-[#b7c2d0] leading-relaxed">
                  {post.excerpt}
                </p>

                {isOpen && (
                  <div className="border-t border-[#252e3d] pt-4 space-y-3 text-sm sm:text-base text-[#f7f4e8] leading-relaxed">
                    {post.body.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setExpandedPost((curr) => (curr === post.id ? '' : post.id))
                  }
                  className="min-h-[44px] border border-[#252e3d] bg-[#0b0e14] px-4 py-2 text-xs sm:text-sm font-semibold text-[#ffd447] hover:border-[#ffd447] transition-colors"
                >
                  {isOpen ? 'Collapse Article' : 'Read Full Article'}
                </button>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  if (page === 'archive') {
    return (
      <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#252e3d] pb-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#ffd447]">
              Surviving Archive · {archiveFiles.length} Preserved Records
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f7f4e8]">
              Document &amp; Volume Archive
            </h1>
            <p className="text-sm sm:text-base text-[#b7c2d0]">
              Inspect every surviving file from Disk 1 directly inside the website.
            </p>
          </div>
          <a
            href="/deep/missing.html"
            onClick={(e) => go(e, '/deep/missing.html')}
            className="inline-flex items-center min-h-[44px] border border-[#252e3d] bg-[#131822] px-4 py-2 text-xs sm:text-sm font-semibold text-[#78f0ff] hover:border-[#ffd447] hover:text-[#ffd447] transition-colors"
          >
            View in 404 Terminal Mode
          </a>
        </header>

        <div className="grid gap-6 lg:grid-cols-[340px_1fr] lg:items-start">
          <aside
            aria-label="Archive file list"
            className="border border-[#252e3d] bg-[#131822] divide-y divide-[#252e3d]/60 max-h-[560px] overflow-y-auto"
          >
            {archiveFiles.map((file) => {
              const active = activeArchiveFile?.path === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedArchivePath(file.path)}
                  className={`w-full min-h-[44px] px-4 py-3 text-left transition-colors ${
                    active
                      ? 'bg-[#ffd447] text-[#0b0e14]'
                      : 'text-[#f7f4e8] hover:bg-[#0b0e14]'
                  }`}
                >
                  <span className="block font-mono text-xs sm:text-sm font-bold truncate">
                    {file.name}
                  </span>
                  <span
                    className={`mt-0.5 block font-mono text-[11px] truncate ${
                      active ? 'text-[#0b0e14]/80' : 'text-[#b7c2d0]'
                    }`}
                  >
                    {file.path}
                  </span>
                </button>
              );
            })}
          </aside>

          {activeArchiveFile && (
            <article className="border border-[#252e3d] bg-[#131822] p-5 sm:p-8 space-y-4">
              <div className="border-b border-[#252e3d] pb-4 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-xs text-[#78f0ff] break-all">
                    {activeArchiveFile.path}
                  </p>
                  <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#ffd447]">
                    {activeArchiveFile.name}
                  </h2>
                </div>
                <span className="font-mono text-xs text-[#b7c2d0] tabular-nums">
                  {activeArchiveFile.sizeBytes.toLocaleString('en-US')} B ·{' '}
                  {activeArchiveFile.modified}
                </span>
              </div>

              <p className="text-sm text-[#7ef29d]">{activeArchiveFile.summary}</p>

              <pre className="overflow-x-auto border border-[#252e3d] bg-[#0b0e14] p-4 sm:p-5 font-mono text-xs sm:text-sm leading-relaxed text-[#f7f4e8] whitespace-pre-wrap break-words">
                {activeArchiveFile.content.replaceAll(
                  '{{REQUESTED_DOS_PATH}}',
                  'C:\\WEBSITE\\DEEP\\MISSING.HTML'
                )}
              </pre>
            </article>
          )}
        </div>
      </section>
    );
  }

  // Contact page
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError('Please enter your name, email address, and message.');
      return;
    }
    setContactError('');
    setContactSent(true);
  };

  return (
    <section className="mx-auto max-w-[960px] px-4 py-12 sm:px-6 sm:py-16 space-y-10">
      <header className="space-y-2 border-b border-[#252e3d] pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#78f0ff]">
          Contact · Operator Desk
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f7f4e8]">
          Reach Transmission #002
        </h1>
        <p className="text-sm sm:text-base text-[#b7c2d0]">
          Report a broken archive link, request preserved documentation, or send a
          note to the maintainers.
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-[1fr_1.4fr] md:items-start">
        <div className="border border-[#252e3d] bg-[#131822] p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#ffd447]">
            Direct Coordinates
          </h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs text-[#b7c2d0]">Electronic Mail</dt>
              <dd className="font-mono text-[#78f0ff]">
                recovery@insertdisk404.hax
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#b7c2d0]">Submission</dt>
              <dd className="text-[#f7f4e8]">
                haX.baby 404 Hackathon — Transmission #002
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#b7c2d0]">Missing Link Diagnostic</dt>
              <dd>
                <a
                  href="/deep/missing.html"
                  onClick={(e) => go(e, '/deep/missing.html')}
                  className="font-mono text-xs text-[#ffd447] underline hover:text-[#78f0ff]"
                >
                  Open /deep/missing.html (HTTP 404)
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <form
          onSubmit={handleContactSubmit}
          noValidate
          className="border border-[#252e3d] bg-[#131822] p-6 space-y-4"
        >
          {contactSent ? (
            <div role="status" className="space-y-4">
              <p className="font-display text-xl font-bold text-[#7ef29d]">
                Message Logged
              </p>
              <p className="text-sm text-[#b7c2d0] leading-relaxed">
                Thank you, {contactName}. Your note has been recorded in this
                session for the Transmission #002 operator desk.
              </p>
              <button
                type="button"
                onClick={() => {
                  setContactSent(false);
                  setContactName('');
                  setContactEmail('');
                  setContactMessage('');
                }}
                className="min-h-[44px] border border-[#ffd447] bg-[#0b0e14] px-4 py-2 text-sm font-semibold text-[#ffd447] hover:bg-[#ffd447] hover:text-[#0b0e14] transition-colors"
              >
                Send Another Note
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-[#f7f4e8]"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full min-h-[44px] border border-[#252e3d] bg-[#0b0e14] px-3.5 py-2 text-sm text-[#f7f4e8] placeholder:text-[#b7c2d0]/50"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold text-[#f7f4e8]"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full min-h-[44px] border border-[#252e3d] bg-[#0b0e14] px-3.5 py-2 text-sm text-[#f7f4e8] placeholder:text-[#b7c2d0]/50"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#f7f4e8]"
                >
                  Message or Broken Link Report
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Describe the missing link or inquiry..."
                  className="w-full border border-[#252e3d] bg-[#0b0e14] px-3.5 py-2.5 text-sm text-[#f7f4e8] placeholder:text-[#b7c2d0]/50"
                />
              </div>

              {contactError && (
                <p role="alert" className="text-xs font-semibold text-[#ff7b72]">
                  {contactError}
                </p>
              )}

              <button
                type="submit"
                className="min-h-[44px] border border-[#ffd447] bg-[#ffd447] px-5 py-2.5 text-sm font-bold text-[#0b0e14] hover:bg-[#78f0ff] hover:border-[#78f0ff] transition-colors"
              >
                Send Message
              </button>
            </>
          )}
        </form>
      </div>
    </section>
  );
}
