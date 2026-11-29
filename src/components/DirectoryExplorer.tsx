import { ExplorerEntry, SurvivingInventory } from '../utils/recovery';

interface DirectoryExplorerProps {
  currentDir: string;
  entries: ExplorerEntry[];
  selectedIndex: number;
  secretUnlocked: boolean;
  viewMode: 'directory' | 'tree';
  inventory: SurvivingInventory;
  onChangeViewMode: (mode: 'directory' | 'tree') => void;
  onSelectIndex: (index: number) => void;
  onOpenEntry: (entry: ExplorerEntry) => void;
  onOpenPath: (kind: 'dir' | 'file', path: string) => void;
  onNavigateParent: () => void;
  onOpenWorkingDirectory: () => void;
  canNavigateParent: boolean;
}

function EntryIcon({
  kind,
  isSelected,
}: {
  kind: ExplorerEntry['kind'];
  isSelected: boolean;
}) {
  if (kind === 'parent') {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className={`shrink-0 ${isSelected ? 'text-[#0b0e14]' : 'text-[#78f0ff]'}`}
      >
        <path
          d="M8 3L3 8H6V13H10V8H13L8 3Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
    );
  }
  if (kind === 'dir') {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className={`shrink-0 ${isSelected ? 'text-[#0b0e14]' : 'text-[#ffd447]'}`}
      >
        <path
          d="M1.5 3.5H6.2L7.7 5H14.5V12.5H1.5V3.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
    );
  }
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${isSelected ? 'text-[#0b0e14]' : 'text-[#7ef29d]'}`}
    >
      <path
        d="M3 1.5H10L13 4.5V14.5H3V1.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M5.5 7.5H10.5M5.5 10.5H9" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function DirectoryExplorer({
  currentDir,
  entries,
  selectedIndex,
  secretUnlocked,
  viewMode,
  inventory,
  onChangeViewMode,
  onSelectIndex,
  onOpenEntry,
  onOpenPath,
  onNavigateParent,
  onOpenWorkingDirectory,
  canNavigateParent,
}: DirectoryExplorerProps) {
  const pathParts = currentDir.split('\\').filter(Boolean);
  const breadcrumbs = pathParts.slice(1).map((segment, idx) => ({
    label: idx === 0 ? 'C:\\WEBSITE' : segment,
    path: `C:\\${pathParts.slice(1, idx + 2).join('\\')}`,
  }));

  return (
    <section
      aria-label="Directory listing"
      className="border border-[#2e394a] bg-[#0b0e14]"
    >
      <div className="border-b border-[#2e394a] bg-[#141922] px-4 py-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-[#7ef29d]">
              SURVIVED: {inventory.directoryCount} DIRECTORIES ·{' '}
              {inventory.fileCount} FILES INTACT
            </p>
            <nav
              aria-label="Directory breadcrumb"
              className="mt-1 flex flex-wrap items-center gap-1 text-sm sm:text-base font-bold"
            >
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <span key={crumb.path} className="flex items-center gap-1">
                    {idx > 0 && (
                      <span className="text-[#2e394a]" aria-hidden="true">
                        \
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onChangeViewMode('directory');
                        onOpenPath('dir', crumb.path);
                      }}
                      className={`px-1 py-0.5 transition-colors break-all text-left ${
                        isLast && viewMode === 'directory'
                          ? 'text-[#ffd447]'
                          : 'text-[#78f0ff] underline hover:text-[#7ef29d]'
                      }`}
                    >
                      {crumb.label}
                    </button>
                  </span>
                );
              })}
              <span className="text-[#ffd447]">\</span>
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {secretUnlocked && (
              <span className="border border-[#7ef29d]/80 px-2 py-1 text-xs font-semibold text-[#7ef29d]">
                SECTOR 00 MOUNTED
              </span>
            )}
            <button
              type="button"
              onClick={onNavigateParent}
              disabled={!canNavigateParent || viewMode === 'tree'}
              aria-label="Go to parent directory"
              className="min-h-[40px] border border-[#2e394a] bg-[#0b0e14] px-3 py-1.5 text-xs font-medium text-[#f7f4e8] transition-colors hover:border-[#78f0ff] hover:text-[#78f0ff] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              [..] UP LEVEL
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#2e394a]/70 pt-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeViewMode('directory')}
              aria-pressed={viewMode === 'directory'}
              className={`min-h-[40px] border px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'directory'
                  ? 'border-[#ffd447] bg-[#ffd447] text-[#0b0e14]'
                  : 'border-[#2e394a] bg-[#0b0e14] text-[#f7f4e8] hover:border-[#ffd447]'
              }`}
            >
              DIRECTORY VIEW
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('tree')}
              aria-pressed={viewMode === 'tree'}
              className={`min-h-[40px] border px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'tree'
                  ? 'border-[#7ef29d] bg-[#7ef29d] text-[#0b0e14]'
                  : 'border-[#2e394a] bg-[#0b0e14] text-[#7ef29d] hover:border-[#7ef29d]'
              }`}
            >
              INSPECT WHAT SURVIVED (TREE)
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenWorkingDirectory}
            className="min-h-[40px] border border-[#78f0ff] bg-[#0b0e14] px-3 py-1.5 text-xs font-semibold text-[#78f0ff] transition-colors hover:bg-[#78f0ff] hover:text-[#0b0e14]"
          >
            RETURN TO WORKING DIR (HOME)
          </button>
        </div>
      </div>

      {viewMode === 'tree' ? (
        <div className="p-3 sm:p-4 space-y-2">
          <div className="border-b border-[#2e394a]/70 pb-2 text-xs text-[#b7c2d0] flex flex-wrap items-center justify-between gap-2">
            <span>
              C:\WEBSITE\ FULL SURVIVING TREE ({inventory.directoryCount} dirs,{' '}
              {inventory.fileCount} files)
            </span>
            <span className="text-[#7ef29d]">Click any folder or file to open</span>
          </div>

          <ul
            aria-label="Complete surviving directory tree"
            className="divide-y divide-[#2e394a]/40"
          >
            {inventory.items.map((item) => (
              <li key={item.path}>
                <button
                  type="button"
                  onClick={() => onOpenPath(item.kind, item.path)}
                  className="w-full min-h-[44px] px-2.5 py-2 text-left transition-colors hover:bg-[#141922] flex items-center justify-between gap-2"
                >
                  <span
                    className="flex items-center gap-2 min-w-0"
                    style={{ paddingLeft: `${item.depth * 18}px` }}
                  >
                    <span className="text-[#2e394a] text-xs shrink-0" aria-hidden="true">
                      {item.depth > 0 ? '└─' : '├─'}
                    </span>
                    <EntryIcon kind={item.kind} isSelected={false} />
                    <span
                      className={`text-xs sm:text-sm font-semibold truncate ${
                        item.kind === 'dir' ? 'text-[#ffd447]' : 'text-[#7ef29d]'
                      }`}
                    >
                      {item.name}
                    </span>
                    {item.hidden && (
                      <span className="text-xs text-[#78f0ff] shrink-0">*SECRET</span>
                    )}
                  </span>
                  <span className="text-xs tabular-nums text-[#b7c2d0] shrink-0">
                    {item.sizeLabel}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="p-2 sm:p-3">
          <div
            className="hidden sm:grid sm:grid-cols-[minmax(0,1.4fr)_110px_145px] gap-2 border-b border-[#2e394a]/70 px-3 py-2 text-xs font-semibold text-[#b7c2d0]"
            aria-hidden="true"
          >
            <span>ENTRY NAME</span>
            <span className="text-right">TYPE / SIZE</span>
            <span className="text-right">MODIFIED</span>
          </div>

          <ul
            role="listbox"
            aria-label={`Files and folders in ${currentDir}`}
            className="divide-y divide-[#2e394a]/35"
          >
            {entries.map((entry, idx) => {
              const isSelected = idx === selectedIndex;
              const tag =
                entry.kind === 'parent'
                  ? '[UP]'
                  : entry.kind === 'dir'
                  ? '[DIR]'
                  : '[FILE]';

              return (
                <li key={entry.path} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectIndex(idx);
                      onOpenEntry(entry);
                    }}
                    onMouseEnter={() => onSelectIndex(idx)}
                    className={`w-full min-h-[44px] px-3 py-2.5 text-left transition-colors grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.4fr)_110px_145px] items-center gap-2 ${
                      isSelected
                        ? 'bg-[#ffd447] text-[#0b0e14]'
                        : 'bg-transparent text-[#f7f4e8] hover:bg-[#141922]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`text-xs font-bold shrink-0 ${
                          isSelected
                            ? 'text-[#0b0e14]'
                            : entry.kind === 'dir'
                            ? 'text-[#ffd447]'
                            : entry.kind === 'parent'
                            ? 'text-[#78f0ff]'
                            : 'text-[#7ef29d]'
                        }`}
                      >
                        {tag}
                      </span>
                      <EntryIcon kind={entry.kind} isSelected={isSelected} />
                      <span className="font-semibold truncate">
                        {entry.displayName}
                      </span>
                      {entry.hidden && (
                        <span
                          className={`text-xs shrink-0 ${
                            isSelected ? 'text-[#0b0e14]' : 'text-[#7ef29d]'
                          }`}
                        >
                          *SECRET
                        </span>
                      )}
                    </span>

                    <span
                      className={`text-xs tabular-nums text-right shrink-0 ${
                        isSelected
                          ? 'text-[#0b0e14] font-semibold'
                          : 'text-[#b7c2d0]'
                      }`}
                    >
                      {entry.sizeLabel}
                    </span>

                    <span
                      className={`hidden sm:block text-xs tabular-nums text-right ${
                        isSelected ? 'text-[#0b0e14]' : 'text-[#b7c2d0]'
                      }`}
                    >
                      {entry.modified}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {entries[selectedIndex] && (
            <div className="mt-3 border-t border-[#2e394a]/70 px-3 pt-2.5 text-xs text-[#b7c2d0] flex flex-wrap items-center justify-between gap-2">
              <span>
                SELECTED:{' '}
                <span className="text-[#f7f4e8]">
                  {entries[selectedIndex].summary}
                </span>
              </span>
              <span className="text-[#78f0ff]">Press Enter or click to open</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
