export interface VirtualFile {
  kind: 'file';
  name: string;
  path: string;
  sizeBytes: number;
  modified: string;
  summary: string;
  content: string;
  isLog?: boolean;
  secretClue?: boolean;
}

export interface VirtualDirectory {
  kind: 'dir';
  name: string;
  path: string;
  modified: string;
  summary: string;
  hidden?: boolean;
  children: Array<VirtualDirectory | VirtualFile>;
}

export type VirtualNode = VirtualDirectory | VirtualFile;

export const ROOT_PATH = 'C:\\WEBSITE';

export const VIRTUAL_FILESYSTEM: VirtualDirectory = {
  kind: 'dir',
  name: 'WEBSITE',
  path: ROOT_PATH,
  modified: '11-29-97  04:12p',
  summary: 'Primary web volume mounted in read-only recovery mode.',
  children: [
    {
      kind: 'dir',
      name: 'HOME',
      path: 'C:\\WEBSITE\\HOME',
      modified: '11-24-97  09:40a',
      summary: 'Recovered front-facing site pages and visitor directory.',
      children: [
        {
          kind: 'file',
          name: 'WELCOME.TXT',
          path: 'C:\\WEBSITE\\HOME\\WELCOME.TXT',
          sizeBytes: 1248,
          modified: '11-24-97  09:40a',
          summary: 'Main landing copy salvaged from index sector 04.',
          content: `INSERT DISK 404 — RECOVERED SITE INDEX
=====================================
Welcome to the surviving root volume of Transmission #002.

One requested file could not be located on Disk 1,
but the directory tree, public pages, and system records
remained intact across sectors 04 through 19.

MAIN NARRATIVE:
"One file is missing. The rest of the system survived."

AVAILABLE DESTINATIONS:
- Press [H] or click HOME to launch the working homepage (/)
- Inspect ABOUT.TXT for project background
- Inspect CONTACT.TXT for operator coordinates`,
        },
        {
          kind: 'file',
          name: 'ABOUT.TXT',
          path: 'C:\\WEBSITE\\HOME\\ABOUT.TXT',
          sizeBytes: 1620,
          modified: '11-22-97  02:15p',
          summary: 'Project overview and hackathon transmission record.',
          content: `ABOUT THIS SYSTEM
=================
Project: INSERT DISK 404
Event:   haX.baby 404 Hackathon — Transmission #002
Tagline: Amber phosphor, directory trees, and honest machine recovery.

DESIGN PRINCIPLES:
1. Never strand a visitor at a dead end.
2. Explain clearly what went missing without hiding what survived.
3. Keep every navigation control reachable by keyboard, mouse, or touch.

Hardware Profile:
- Display: 14-inch monochrome amber CRT (P3 phosphor, 60Hz)
- Bus:     ISA / IDE Dual Controller
- OS:      Recovery Shell 97 (Build 404-B)

If you arrived here looking for /about or /about-us,
you have reached the surviving equivalent record.`,
        },
        {
          kind: 'file',
          name: 'CONTACT.TXT',
          path: 'C:\\WEBSITE\\HOME\\CONTACT.TXT',
          sizeBytes: 980,
          modified: '11-21-97  06:08p',
          summary: 'Recovered sysop routing and transmission channels.',
          content: `OPERATOR & TRANSMISSION COORDINATES
===================================
Sysop Desk:     Transmission #002 Node
Signal Window:  00:00 - 23:59 UTC
Bulletin Board: haX.baby / 404 Hackathon Dispatch

MAIL DROPBOXES:
- General Recovery Inquiries: sysop@insertdisk404.local
- Broken Link Reports:        404-desk@insertdisk404.local
- Hardware & Phosphor Notes:  crt-lab@insertdisk404.local

Note: Modems at 33.6k baud are currently idle.
Use the HOME button to return to the active web front-end.`,
        },
      ],
    },
    {
      kind: 'dir',
      name: 'ARCHIVE',
      path: 'C:\\WEBSITE\\ARCHIVE',
      modified: '11-19-97  11:22a',
      summary: 'Preserved projects, development journals, and file index.',
      children: [
        {
          kind: 'file',
          name: 'PROJECTS.TXT',
          path: 'C:\\WEBSITE\\ARCHIVE\\PROJECTS.TXT',
          sizeBytes: 2140,
          modified: '11-19-97  11:22a',
          summary: 'Catalog of surviving 1997 experiments and builds.',
          content: `SURVIVING ARCHIVE — PROJECTS CATALOG
====================================
[01] AMBER-TERM (1997)
     Lightweight phosphor console built for low-bandwidth terminals.
     Status: OPERATIONAL

[02] SECTOR-MAPPER (1997)
     Deterministic URL-to-directory resolver for broken hypertext paths.
     Status: ACTIVE IN CURRENT SESSION

[03] FLOPPY-MIRROR (1996)
     Incremental backup utility designed for 1.44MB 3.5-inch media.
     Status: ARCHIVED (Disk 2 of 2 intact)

[04] CRASH-POSTMORTEM (1997)
     Plain-text incident logger replacing opaque hex dumps with clear paths.
     Status: MOUNTED`,
        },
        {
          kind: 'file',
          name: 'JOURNAL.TXT',
          path: 'C:\\WEBSITE\\ARCHIVE\\JOURNAL.TXT',
          sizeBytes: 1890,
          modified: '11-18-97  08:51p',
          summary: 'Operator log entries and engineering notes from November 1997.',
          content: `TRANSMISSION JOURNAL — NOVEMBER 1997
====================================
1997-11-12  21:04
Replaced the aging green monitor with an amber P3 CRT on bench two.
Reading long directory tables is noticeably gentler on the eyes late at night.

1997-11-15  14:38
A visitor followed an outdated bookmark and landed on a blank HTTP 404 page.
We decided the machine should never just shrug. If a file is missing, the
system should boot cleanly, show the exact missing path, and hand over the map.

1997-11-18  20:51
Backed up HOME, ARCHIVE, and DOCUMENTS before re-indexing the root sector.
Disk 2 checksum passed cleanly. Only the unlinked target file stayed absent.`,
        },
        {
          kind: 'file',
          name: 'ARCHIVE_INDEX.TXT',
          path: 'C:\\WEBSITE\\ARCHIVE\\ARCHIVE_INDEX.TXT',
          sizeBytes: 1120,
          modified: '11-17-97  03:05p',
          summary: 'Master manifest of archived directory records.',
          content: `ARCHIVE DIRECTORY MANIFEST
==========================
VOLUME LABEL: HAX404_DISK2
TOTAL FILES:  3 surviving records
BAD SECTORS:  0

INDEX ENTRIES:
1. PROJECTS.TXT       2,140 bytes   11-19-97
2. JOURNAL.TXT        1,890 bytes   11-18-97
3. ARCHIVE_INDEX.TXT  1,120 bytes   11-17-97

All entries verified against CRC-16 table.
Use Backspace or [DIR] .. to return to C:\\WEBSITE\\.`,
        },
      ],
    },
    {
      kind: 'dir',
      name: 'DOCUMENTS',
      path: 'C:\\WEBSITE\\DOCUMENTS',
      modified: '11-15-97  04:45p',
      summary: 'Technical manuals, hardware specifications, and design notes.',
      children: [
        {
          kind: 'file',
          name: 'MANIFESTO.TXT',
          path: 'C:\\WEBSITE\\DOCUMENTS\\MANIFESTO.TXT',
          sizeBytes: 1540,
          modified: '11-15-97  04:45p',
          summary: 'Core philosophy behind honest machine recovery.',
          content: `HONEST MACHINE RECOVERY MANIFESTO
=================================
When software fails, it usually hides behind silence or sterile codes.
INSERT DISK 404 takes the opposite stance:

- Show the exact path the visitor asked for.
- Verify what still exists on disk.
- Offer deterministic, honest matches—never invent pages that do not exist.
- Guarantee an immediate exit back to the working homepage.

"One file is missing. The rest of the system survived."`,
        },
        {
          kind: 'file',
          name: 'HARDWARE_SPEC.TXT',
          path: 'C:\\WEBSITE\\DOCUMENTS\\HARDWARE_SPEC.TXT',
          sizeBytes: 1310,
          modified: '11-14-97  10:12a',
          summary: 'CRT display timings, phosphor profile, and floppy drive specs.',
          content: `WORKSTATION HARDWARE SPECIFICATION (1997)
=========================================
CPU:         Pentium-class 166MHz MMX
Memory:      32 MB EDO RAM (640K Base + 31,744K Extended)
Storage A:   1.44 MB 3.5-inch Floppy Drive (Read-Only Lock)
Storage C:   2.1 GB IDE Fixed Disk (FAT16)
Monitor:     Amber Phosphor CRT (#ffcf7b on #11110e)
Input:       101-Key Mechanical AT Keyboard + 2-Button PS/2 Mouse

Accessibility Note:
Hardware scanlines and cursor blink automatically yield
when the user environment requests reduced motion.`,
        },
        {
          kind: 'file',
          name: 'POSTMORTEM_97.TXT',
          path: 'C:\\WEBSITE\\DOCUMENTS\\POSTMORTEM_97.TXT',
          sizeBytes: 1410,
          modified: '11-13-97  07:30p',
          summary: 'Incident analysis of the missing path allocation.',
          content: `INCIDENT POSTMORTEM #97-404
===========================
Summary:
An external hyperlink pointed to a file that was either renamed,
moved during disk reorganization, or never written to the volume.

Root Cause:
Broken relative link / stale bookmark outside C:\\WEBSITE\\ index.

Mitigation:
1. Boot sequence verifies core directory table integrity.
2. Path analyzer maps known keywords (/about-us, /projects, /blog, /contact)
   to their closest surviving destination.
3. Unknown paths display "NO EXACT MATCH FOUND" with direct HOME exit.`,
        },
      ],
    },
    {
      kind: 'dir',
      name: 'RECOVERY',
      path: 'C:\\WEBSITE\\RECOVERY',
      modified: '11-29-97  04:10p',
      summary: 'Diagnostic recovery logs, last session trace, and sector map.',
      children: [
        {
          kind: 'file',
          name: 'RECOVERY_LOG.TXT',
          path: 'C:\\WEBSITE\\RECOVERY\\RECOVERY_LOG.TXT',
          sizeBytes: 1760,
          modified: '11-29-97  04:10p',
          isLog: true,
          secretClue: true,
          summary: 'Timestamped boot and path lookup diagnostics.',
          content: `SYSTEM RECOVERY LOG — DETAILED TRANSCRIPT
=========================================
[17:17:01] BIOS POST COMPLETE — 32768K RAM OK
[17:17:02] IDE PRIMARY MASTER MOUNTED: C:\\WEBSITE
[17:17:03] DIRECTORY TABLE LOADED (5 ACTIVE DIRECTORIES)
[17:17:04] TARGET PATH LOOKUP RETURNED HTTP 404 (NOT FOUND)
[17:17:05] URL-AWARE RESOLVER ENGAGED
[17:17:06] SURVIVING VOLUMES VERIFIED CLEAN
[17:17:07] RECOVERY SHELL READY FOR INTERACTIVE INPUT

SYSOP ANNOTATION (SECTOR 00):
Hidden diagnostic volume VAULT_02 remains unmounted by default.
To inspect VAULT_02, click the INSERT DISK 404 nameplate 5 times,
or type the three-digit error code "404" directly in the terminal.`,
        },
        {
          kind: 'file',
          name: 'LAST_SESSION.TXT',
          path: 'C:\\WEBSITE\\RECOVERY\\LAST_SESSION.TXT',
          sizeBytes: 1080,
          modified: '11-29-97  03:58p',
          summary: 'Snapshot of the previous terminal session before link failure.',
          content: `LAST RECORDED SESSION SNAPSHOT
==============================
Session ID:   TERM-1997-1129-A
Operator:     GUEST_VISITOR
Exit Status:  CLEAN (0x00)
Mounted Path: C:\\WEBSITE\\HOME

Recent Operations:
- Verified WELCOME.TXT checksum (OK)
- Indexed ARCHIVE\\PROJECTS.TXT (OK)
- Checked SYSTEM\\KERNEL_DIAG.SYS (OK)

No data corruption was detected in any surviving directory.`,
        },
        {
          kind: 'file',
          name: 'SECTOR_MAP.TXT',
          path: 'C:\\WEBSITE\\RECOVERY\\SECTOR_MAP.TXT',
          sizeBytes: 1290,
          modified: '11-29-97  04:01p',
          summary: 'ASCII allocation map of surviving sectors vs missing slot.',
          content: `DISK ALLOCATION & SECTOR MAP
============================
[##] Sector 01-03 : Bootloader & Recovery Kernel     (INTACT)
[##] Sector 04-07 : C:\\WEBSITE\\HOME                (INTACT)
[##] Sector 08-11 : C:\\WEBSITE\\ARCHIVE             (INTACT)
[##] Sector 12-14 : C:\\WEBSITE\\DOCUMENTS           (INTACT)
[##] Sector 15-17 : C:\\WEBSITE\\RECOVERY            (INTACT)
[##] Sector 18-19 : C:\\WEBSITE\\SYSTEM              (INTACT)
[??] Sector 20    : Requested Target File            (MISSING / 404)
[..] Sector 00    : Unlisted Maintenance Vault       (SEALED)

Legend: [##] Readable  [??] File Not Found  [..] Hidden`,
        },
      ],
    },
    {
      kind: 'dir',
      name: 'SYSTEM',
      path: 'C:\\WEBSITE\\SYSTEM',
      modified: '11-10-97  08:00a',
      summary: 'Read-only system configuration and integrity verification files.',
      children: [
        {
          kind: 'file',
          name: 'KERNEL_DIAG.SYS',
          path: 'C:\\WEBSITE\\SYSTEM\\KERNEL_DIAG.SYS',
          sizeBytes: 864,
          modified: '11-10-97  08:00a',
          summary: 'Core recovery kernel module health check.',
          content: `RECOVERY SHELL KERNEL DIAGNOSTICS
=================================
KERNEL:       RSHELL-97 REV 2.4
MODE:         READ-ONLY RECOVERY
PHOSPHOR:     P3 AMBER (#FFCF7B)
KEYMAP:       US-101 (ARROWS / ENTER / BKSP / ESC / H / R)
REDUCED-FX:   AUTO-RESPECT PREFERS-REDUCED-MOTION
AUDIO-BUS:    MUTED AT BOOT (USER OPT-IN ONLY)

All interrupt vectors nominal. No IRQ conflicts detected.`,
        },
        {
          kind: 'file',
          name: 'BOOT_CONFIG.INI',
          path: 'C:\\WEBSITE\\SYSTEM\\BOOT_CONFIG.INI',
          sizeBytes: 642,
          modified: '11-10-97  08:00a',
          summary: 'Boot timeout, fallback routing, and display parameters.',
          content: `[BOOT]
POST_DELAY_MS=1750
ALLOW_SKIP_BOOT=TRUE
RESPECT_REDUCED_MOTION=TRUE

[RECOVERY]
FALLBACK_ROUTE=/
DETERMINISTIC_MATCH=TRUE
STRICT_REAL_DESTINATIONS=TRUE

[AUDIO]
DEFAULT_MUTED=TRUE
MAX_GAIN=0.05`,
        },
        {
          kind: 'file',
          name: 'CHECKSUM.DAT',
          path: 'C:\\WEBSITE\\SYSTEM\\CHECKSUM.DAT',
          sizeBytes: 512,
          modified: '11-29-97  04:12p',
          summary: 'CRC verification digest for surviving directory tree.',
          content: `CRC-16 DIRECTORY INTEGRITY DIGEST
=================================
HOME       : 0x8F2A  [VERIFIED]
ARCHIVE    : 0x4C19  [VERIFIED]
DOCUMENTS  : 0x7E03  [VERIFIED]
RECOVERY   : 0x1B94  [VERIFIED]
SYSTEM     : 0x9D40  [VERIFIED]
ROOT FILES : 0x5A11  [VERIFIED]

5 / 5 directories passed integrity verification.`,
        },
      ],
    },
    {
      kind: 'dir',
      name: 'VAULT_02',
      path: 'C:\\WEBSITE\\VAULT_02',
      modified: '11-29-97  04:04p',
      hidden: true,
      summary: 'Hidden Sector 00 archive — Transmission #002 secret stash.',
      children: [
        {
          kind: 'file',
          name: 'TRANSMISSION_002.TXT',
          path: 'C:\\WEBSITE\\VAULT_02\\TRANSMISSION_002.TXT',
          sizeBytes: 1404,
          modified: '11-29-97  04:04p',
          summary: 'Transmission #002 secret dispatch from Sector 00.',
          content: `// SECTOR 00 UNLOCKED — TRANSMISSION #002
=========================================
Congratulations, explorer. You found the hidden floppy partition.

haX.baby 404 Hackathon — Transmission #002
Entry: INSERT DISK 404

"Most 404 pages apologize and push you away.
 The ones worth remembering invite you to inspect the machine."

Inside this sector sits an unindexed 1997 dispatch:
- Every missing link is an invitation to look closer.
- Keep building weird, honest, keyboard-first web software.
- Signed: The Bench-Two CRT Crew, November 1997.`,
        },
        {
          kind: 'file',
          name: 'HIDDEN_NOTE.TXT',
          path: 'C:\\WEBSITE\\VAULT_02\\HIDDEN_NOTE.TXT',
          sizeBytes: 740,
          modified: '11-29-97  04:04p',
          summary: 'Bench-two CRT operator sticky note left on Sector 00.',
          content: `STICKY NOTE ON THE MONITOR BEZEL
================================
Memo to whoever checks Sector 00:

If you unlocked this by clicking the nameplate 5 times,
typing "404", or reading RECOVERY_LOG.TXT carefully—
thank you for actually exploring the filesystem.

Reward unlocked:
1. Full VAULT_02 read access for this session.
2. Extra entry logged in System Recovery Log.
3. Warm amber glow of pure 1997 satisfaction.`,
        },
      ],
    },
    {
      kind: 'file',
      name: 'SYSTEM_README.TXT',
      path: 'C:\\WEBSITE\\SYSTEM_README.TXT',
      sizeBytes: 1380,
      modified: '11-29-97  04:12p',
      summary: 'Quick-start guide for navigating the 404 recovery terminal.',
      content: `INSERT DISK 404 — SYSTEM README
===============================
You reached a URL that does not exist on this server.
The recovery shell booted automatically so you can inspect
the surviving directory tree or return to the homepage.

NAVIGATION CONTROLS:
- Arrow Up / Down : Move file or directory selection
- Enter           : Open selected directory or read file
- Backspace       : Return to parent directory
- Escape          : Close active file viewer
- H               : Return directly to the homepage (/)
- R               : Restart recovery boot sequence

Every control can also be clicked or tapped directly.
No hidden command syntax is required.`,
    },
    {
      kind: 'file',
      name: 'LOST_FILE.LOG',
      path: 'C:\\WEBSITE\\LOST_FILE.LOG',
      sizeBytes: 1190,
      modified: '11-29-97  04:12p',
      isLog: true,
      secretClue: true,
      summary: 'Trace record for the specific missing URL you requested.',
      content: `MISSING FILE RECOVERY RECORD
============================
Requested Target : {{REQUESTED_DOS_PATH}}
Lookup Result    : ERR_FILE_NOT_FOUND (HTTP 404)
Directory Scan   : Complete — Target absent from FAT16 index

RECOVERY NOTES:
The requested path did not match an active file on Disk 1.
Surviving directories (HOME, ARCHIVE, DOCUMENTS, RECOVERY, SYSTEM)
remain intact and fully readable.

TIP FROM SECTOR 00:
Curious operators sometimes inspect RECOVERY_LOG.TXT or tap
the INSERT DISK 404 badge five times to check sealed sectors.`,
    },
  ],
};
