import {
  ROOT_PATH,
  VIRTUAL_FILESYSTEM,
  VirtualDirectory,
  VirtualFile,
  VirtualNode,
} from '../data/filesystem';

export type WebsitePageId =
  | 'home'
  | 'about'
  | 'projects'
  | 'journal'
  | 'archive'
  | 'contact';

export interface RecoverySuggestion {
  matched: boolean;
  label: string;
  reason: string;
  targetDirectory: string;
  targetFile: string | null;
  actionLabel: string;
  websiteRoute?: string;
  websiteLabel?: string;
}

export interface ExplorerEntry {
  kind: 'parent' | 'dir' | 'file';
  name: string;
  displayName: string;
  path: string;
  sizeLabel: string;
  modified: string;
  summary: string;
  hidden?: boolean;
}

export interface SystemLogEntry {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'OK';
  message: string;
}

/**
 * Formats a browser URL pathname into an authentic 1997 DOS-style path
 * under C:\WEBSITE\.
 */
export function formatRequestedDosPath(pathname: string): string {
  const cleaned = pathname.split('?')[0].split('#')[0].trim();
  if (!cleaned || cleaned === '/') {
    return 'C:\\WEBSITE\\DEEP\\MISSING.HTML';
  }

  const segments = cleaned
    .split('/')
    .map((segment) => segment.trim())
    .filter(Boolean)
    .map((segment) =>
      decodeURIComponent(segment)
        .toUpperCase()
        .replace(/[^A-Z0-9._-]/g, '_')
    )
    .filter(Boolean);

  if (segments.length === 0) {
    return 'C:\\WEBSITE\\DEEP\\MISSING.HTML';
  }

  return `${ROOT_PATH}\\${segments.join('\\')}`;
}

/**
 * Normalizes a virtual DOS path (handles trailing slashes and case).
 */
export function normalizeVirtualPath(path: string): string {
  const normalized = path.replace(/\//g, '\\').replace(/\\+$/, '').toUpperCase();
  if (!normalized || normalized === 'C:' || normalized === 'C:\\') {
    return ROOT_PATH;
  }
  return normalized;
}

/**
 * Returns the parent directory path, or null if already at C:\WEBSITE.
 */
export function getParentVirtualPath(path: string): string | null {
  const normalized = normalizeVirtualPath(path);
  if (normalized === ROOT_PATH) {
    return null;
  }
  const idx = normalized.lastIndexOf('\\');
  if (idx <= 'C:'.length) {
    return ROOT_PATH;
  }
  const parent = normalized.slice(0, idx);
  return parent.length < ROOT_PATH.length ? ROOT_PATH : parent;
}

/**
 * Finds a directory or file node in the virtual filesystem.
 */
export function findNodeByPath(
  path: string,
  secretUnlocked: boolean
): VirtualNode | null {
  const target = normalizeVirtualPath(path);
  if (target === ROOT_PATH) {
    return VIRTUAL_FILESYSTEM;
  }

  function walk(dir: VirtualDirectory): VirtualNode | null {
    for (const child of dir.children) {
      if (child.kind === 'dir' && child.hidden && !secretUnlocked) {
        continue;
      }
      if (normalizeVirtualPath(child.path) === target) {
        return child;
      }
      if (child.kind === 'dir') {
        const found = walk(child);
        if (found) return found;
      }
    }
    return null;
  }

  return walk(VIRTUAL_FILESYSTEM);
}

/**
 * Returns deterministic directory entries for the given virtual directory path.
 */
export function getDirectoryEntries(
  dirPath: string,
  secretUnlocked: boolean
): ExplorerEntry[] {
  const normalized = normalizeVirtualPath(dirPath);
  const node = findNodeByPath(normalized, secretUnlocked);
  if (!node || node.kind !== 'dir') {
    return [];
  }

  const entries: ExplorerEntry[] = [];
  const parent = getParentVirtualPath(normalized);
  if (parent) {
    entries.push({
      kind: 'parent',
      name: '..',
      displayName: '..',
      path: parent,
      sizeLabel: '<UP>',
      modified: node.modified,
      summary: `Return to parent directory (${parent})`,
    });
  }

  const visibleChildren = node.children.filter(
    (child) => !(child.kind === 'dir' && child.hidden && !secretUnlocked)
  );

  const dirs = visibleChildren.filter(
    (child): child is VirtualDirectory => child.kind === 'dir'
  );
  const files = visibleChildren.filter(
    (child): child is VirtualFile => child.kind === 'file'
  );

  for (const dir of dirs) {
    entries.push({
      kind: 'dir',
      name: dir.name,
      displayName: dir.name,
      path: dir.path,
      sizeLabel: '<DIR>',
      modified: dir.modified,
      summary: dir.summary,
      hidden: dir.hidden,
    });
  }

  for (const file of files) {
    entries.push({
      kind: 'file',
      name: file.name,
      displayName: file.name,
      path: file.path,
      sizeLabel: `${file.sizeBytes.toLocaleString('en-US')} B`,
      modified: file.modified,
      summary: file.summary,
    });
  }

  return entries;
}

/**
 * Returns a file record with dynamic placeholders (such as the broken path) resolved.
 */
export function getFileRecord(
  filePath: string,
  secretUnlocked: boolean,
  requestedDosPath = 'C:\\WEBSITE\\DEEP\\MISSING.HTML'
): VirtualFile | null {
  const node = findNodeByPath(filePath, secretUnlocked);
  if (!node || node.kind !== 'file') {
    return null;
  }

  return {
    ...node,
    content: node.content.replaceAll('{{REQUESTED_DOS_PATH}}', requestedDosPath),
  };
}

export function resolveWebsiteRoute(pathname: string): WebsitePageId | null {
  const cleaned =
    pathname.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  switch (cleaned) {
    case '/':
    case '/index.html':
      return 'home';
    case '/about':
      return 'about';
    case '/projects':
      return 'projects';
    case '/journal':
      return 'journal';
    case '/archive':
      return 'archive';
    case '/contact':
      return 'contact';
    default:
      return null;
  }
}

/**
 * Deterministic URL-aware path analyzer.
 * Inspects URL segments and suggests ONLY real, implemented destinations.
 */
export function analyzeBrokenPath(pathname: string): RecoverySuggestion {
  const cleaned = pathname.split('?')[0].split('#')[0].toLowerCase();
  const tokens = cleaned
    .split(/[^a-z0-9]+/)
    .map((token) => token.trim())
    .filter(Boolean);

  const hasAny = (candidates: string[]) =>
    candidates.some(
      (candidate) =>
        tokens.includes(candidate) || cleaned.includes(`/${candidate}`)
    );

  if (hasAny(['about', 'team', 'bio', 'company', 'story', 'info'])) {
    return {
      matched: true,
      label: 'HOME / ABOUT',
      reason: 'Path segment matches the surviving About page and overview record.',
      targetDirectory: 'C:\\WEBSITE\\HOME',
      targetFile: 'C:\\WEBSITE\\HOME\\ABOUT.TXT',
      actionLabel: 'Open HOME / ABOUT.TXT',
      websiteRoute: '/about',
      websiteLabel: 'Visit /about Page',
    };
  }

  if (hasAny(['contact', 'support', 'email', 'mail', 'help', 'reach'])) {
    return {
      matched: true,
      label: 'HOME / CONTACT',
      reason: 'Path segment matches the Contact page and operator coordinates.',
      targetDirectory: 'C:\\WEBSITE\\HOME',
      targetFile: 'C:\\WEBSITE\\HOME\\CONTACT.TXT',
      actionLabel: 'Open HOME / CONTACT.TXT',
      websiteRoute: '/contact',
      websiteLabel: 'Visit /contact Page',
    };
  }

  if (hasAny(['project', 'projects', 'work', 'portfolio', 'builds', 'apps'])) {
    return {
      matched: true,
      label: 'ARCHIVE / PROJECTS',
      reason: 'Path segment matches the Projects showcase and catalog.',
      targetDirectory: 'C:\\WEBSITE\\ARCHIVE',
      targetFile: 'C:\\WEBSITE\\ARCHIVE\\PROJECTS.TXT',
      actionLabel: 'Open ARCHIVE / PROJECTS.TXT',
      websiteRoute: '/projects',
      websiteLabel: 'Visit /projects Page',
    };
  }

  if (hasAny(['blog', 'journal', 'post', 'posts', 'article', 'articles', 'news'])) {
    return {
      matched: true,
      label: 'ARCHIVE / JOURNAL',
      reason: 'Path segment matches the Transmission Journal page.',
      targetDirectory: 'C:\\WEBSITE\\ARCHIVE',
      targetFile: 'C:\\WEBSITE\\ARCHIVE\\JOURNAL.TXT',
      actionLabel: 'Open ARCHIVE / JOURNAL.TXT',
      websiteRoute: '/journal',
      websiteLabel: 'Visit /journal Page',
    };
  }

  if (hasAny(['archive', 'archives', 'catalog'])) {
    return {
      matched: true,
      label: 'ARCHIVE DIRECTORY',
      reason: 'Path segment maps to the live Archive index.',
      targetDirectory: 'C:\\WEBSITE\\ARCHIVE',
      targetFile: 'C:\\WEBSITE\\ARCHIVE\\ARCHIVE_INDEX.TXT',
      actionLabel: 'Open ARCHIVE Directory',
      websiteRoute: '/archive',
      websiteLabel: 'Visit /archive Page',
    };
  }

  if (hasAny(['doc', 'docs', 'document', 'documents', 'manual', 'spec', 'readme'])) {
    return {
      matched: true,
      label: 'DOCUMENTS DIRECTORY',
      reason: 'Path segment maps to surviving technical documentation.',
      targetDirectory: 'C:\\WEBSITE\\DOCUMENTS',
      targetFile: 'C:\\WEBSITE\\DOCUMENTS\\MANIFESTO.TXT',
      actionLabel: 'Open DOCUMENTS Directory',
      websiteRoute: '/archive',
      websiteLabel: 'Visit /archive Page',
    };
  }

  if (hasAny(['log', 'logs', 'recovery', 'status', 'debug', 'postmortem'])) {
    return {
      matched: true,
      label: 'RECOVERY / RECOVERY_LOG.TXT',
      reason: 'Path segment maps to system recovery diagnostics.',
      targetDirectory: 'C:\\WEBSITE\\RECOVERY',
      targetFile: 'C:\\WEBSITE\\RECOVERY\\RECOVERY_LOG.TXT',
      actionLabel: 'Open RECOVERY_LOG.TXT',
      websiteRoute: '/journal',
      websiteLabel: 'Visit /journal Page',
    };
  }

  if (hasAny(['system', 'kernel', 'config', 'sys'])) {
    return {
      matched: true,
      label: 'SYSTEM DIRECTORY',
      reason: 'Path segment maps to kernel & configuration records.',
      targetDirectory: 'C:\\WEBSITE\\SYSTEM',
      targetFile: 'C:\\WEBSITE\\SYSTEM\\KERNEL_DIAG.SYS',
      actionLabel: 'Open SYSTEM Directory',
      websiteRoute: '/archive',
      websiteLabel: 'Visit /archive Page',
    };
  }

  if (hasAny(['home', 'index', 'welcome', 'start'])) {
    return {
      matched: true,
      label: 'HOME DIRECTORY',
      reason: 'Path segment maps to the website homepage.',
      targetDirectory: 'C:\\WEBSITE\\HOME',
      targetFile: 'C:\\WEBSITE\\HOME\\WELCOME.TXT',
      actionLabel: 'Open HOME Directory',
      websiteRoute: '/',
      websiteLabel: 'Visit Homepage (/)',
    };
  }

  return {
    matched: false,
    label: 'NO EXACT MATCH FOUND.',
    reason: 'Requested path does not match any surviving directory pattern.',
    targetDirectory: 'C:\\WEBSITE\\HOME',
    targetFile: null,
    actionLabel: 'Open HOME Directory',
    websiteRoute: '/',
    websiteLabel: 'Go to Homepage (/)',
  };
}

/**
 * Generates deterministic initial system recovery log entries for the current request.
 */
export function buildSystemRecoveryLog(
  requestedDosPath: string,
  suggestion: RecoverySuggestion,
  secretUnlocked: boolean
): SystemLogEntry[] {
  const entries: SystemLogEntry[] = [
    { timestamp: '17:17:01', level: 'OK', message: 'SYSTEM INITIALIZED' },
    { timestamp: '17:17:02', level: 'OK', message: 'DIRECTORY TABLE LOADED (5 VOLUMES)' },
    { timestamp: '17:17:03', level: 'INFO', message: `REQUESTED FILE SEARCHED: ${requestedDosPath}` },
    { timestamp: '17:17:04', level: 'ERROR', message: 'FILE NOT FOUND (HTTP 404)' },
    { timestamp: '17:17:05', level: 'WARN', message: 'RECOVERY MODE ENABLED' },
    {
      timestamp: '17:17:06',
      level: suggestion.matched ? 'OK' : 'INFO',
      message: suggestion.matched
        ? `SUGGESTED DESTINATION MATCHED: ${suggestion.label}`
        : 'PATH ANALYZER: NO EXACT MATCH FOUND',
    },
  ];

  if (secretUnlocked) {
    entries.push({
      timestamp: '17:17:09',
      level: 'OK',
      message: 'SECTOR 00 MOUNTED: C:\\WEBSITE\\VAULT_02 UNLOCKED',
    });
  }

  return entries;
}

export interface SurvivingTreeItem {
  kind: 'dir' | 'file';
  depth: number;
  name: string;
  path: string;
  parentPath: string;
  sizeLabel: string;
  summary: string;
  hidden?: boolean;
}

export interface SurvivingInventory {
  directoryCount: number;
  fileCount: number;
  totalBytes: number;
  items: SurvivingTreeItem[];
}

/**
 * Builds a complete, deterministic inventory of all surviving directories and files
 * so visitors can inspect everything that survived in one view.
 */
export function getSurvivingInventory(
  secretUnlocked: boolean
): SurvivingInventory {
  let directoryCount = 0;
  let fileCount = 0;
  let totalBytes = 0;
  const items: SurvivingTreeItem[] = [];

  function walk(dir: VirtualDirectory, depth: number) {
    for (const child of dir.children) {
      if (child.kind === 'dir') {
        if (child.hidden && !secretUnlocked) continue;
        directoryCount += 1;
        items.push({
          kind: 'dir',
          depth,
          name: child.name,
          path: child.path,
          parentPath: dir.path,
          sizeLabel: '<DIR>',
          summary: child.summary,
          hidden: child.hidden,
        });
        walk(child, depth + 1);
      } else {
        fileCount += 1;
        totalBytes += child.sizeBytes;
        items.push({
          kind: 'file',
          depth,
          name: child.name,
          path: child.path,
          parentPath: dir.path,
          sizeLabel: `${child.sizeBytes.toLocaleString('en-US')} B`,
          summary: child.summary,
        });
      }
    }
  }

  walk(VIRTUAL_FILESYSTEM, 0);

  return {
    directoryCount,
    fileCount,
    totalBytes,
    items,
  };
}

