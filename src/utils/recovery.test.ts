import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeBrokenPath,
  buildSystemRecoveryLog,
  findNodeByPath,
  formatRequestedDosPath,
  getDirectoryEntries,
  getFileRecord,
  getParentVirtualPath,
  getSurvivingInventory,
  resolveWebsiteRoute,
} from './recovery';

test('formatRequestedDosPath maps root and nested paths to DOS format', () => {
  assert.equal(formatRequestedDosPath('/'), 'C:\\WEBSITE\\DEEP\\MISSING.HTML');
  assert.equal(
    formatRequestedDosPath('/deep/missing.html'),
    'C:\\WEBSITE\\DEEP\\MISSING.HTML'
  );
  assert.equal(
    formatRequestedDosPath('/about-us?ref=1997'),
    'C:\\WEBSITE\\ABOUT-US'
  );
  assert.equal(
    formatRequestedDosPath('/projects/legacy/index.htm'),
    'C:\\WEBSITE\\PROJECTS\\LEGACY\\INDEX.HTM'
  );
});

test('analyzeBrokenPath returns deterministic real destinations and explicit no-match fallback', () => {
  const about = analyzeBrokenPath('/about-us');
  assert.equal(about.matched, true);
  assert.equal(about.label, 'HOME / ABOUT');
  assert.ok(findNodeByPath(about.targetDirectory, false));
  assert.ok(about.targetFile && findNodeByPath(about.targetFile, false));

  const contact = analyzeBrokenPath('/contact');
  assert.equal(contact.matched, true);
  assert.equal(contact.label, 'HOME / CONTACT');
  assert.ok(contact.targetFile && findNodeByPath(contact.targetFile, false));

  const projects = analyzeBrokenPath('/projects');
  assert.equal(projects.matched, true);
  assert.equal(projects.label, 'ARCHIVE / PROJECTS');
  assert.ok(projects.targetFile && findNodeByPath(projects.targetFile, false));

  const blog = analyzeBrokenPath('/blog');
  assert.equal(blog.matched, true);
  assert.equal(blog.label, 'ARCHIVE / JOURNAL');
  assert.ok(blog.targetFile && findNodeByPath(blog.targetFile, false));

  const unknown = analyzeBrokenPath('/random-file');
  assert.equal(unknown.matched, false);
  assert.equal(unknown.label, 'NO EXACT MATCH FOUND.');
  assert.equal(unknown.targetDirectory, 'C:\\WEBSITE\\HOME');
  assert.equal(unknown.targetFile, null);
});

test('secret directory VAULT_02 stays hidden until unlocked', () => {
  const lockedEntries = getDirectoryEntries('C:\\WEBSITE', false);
  assert.equal(
    lockedEntries.some((entry) => entry.name === 'VAULT_02'),
    false
  );
  assert.equal(findNodeByPath('C:\\WEBSITE\\VAULT_02', false), null);

  const unlockedEntries = getDirectoryEntries('C:\\WEBSITE', true);
  assert.equal(
    unlockedEntries.some((entry) => entry.name === 'VAULT_02'),
    true
  );
  assert.ok(
    getFileRecord('C:\\WEBSITE\\VAULT_02\\TRANSMISSION_002.TXT', true)
  );
});

test('parent navigation stops cleanly at C:\\WEBSITE', () => {
  assert.equal(getParentVirtualPath('C:\\WEBSITE'), null);
  assert.equal(getParentVirtualPath('C:\\WEBSITE\\HOME'), 'C:\\WEBSITE');
  assert.equal(
    getParentVirtualPath('C:\\WEBSITE\\ARCHIVE\\PROJECTS.TXT'),
    'C:\\WEBSITE\\ARCHIVE'
  );
});

test('getFileRecord injects dynamic requested path into LOST_FILE.LOG', () => {
  const log = getFileRecord(
    'C:\\WEBSITE\\LOST_FILE.LOG',
    false,
    'C:\\WEBSITE\\VOID\\TEST.HTM'
  );
  assert.ok(log);
  assert.match(log.content, /C:\\WEBSITE\\VOID\\TEST\.HTM/);
});

test('buildSystemRecoveryLog creates ordered timestamps and recovery events', () => {
  const suggestion = analyzeBrokenPath('/projects');
  const log = buildSystemRecoveryLog(
    'C:\\WEBSITE\\PROJECTS',
    suggestion,
    false
  );
  assert.ok(log.length >= 6);
  assert.equal(log[0].message, 'SYSTEM INITIALIZED');
  assert.equal(log[3].level, 'ERROR');
});

test('getSurvivingInventory reports intact directories and files and gates VAULT_02', () => {
  const locked = getSurvivingInventory(false);
  assert.equal(locked.directoryCount, 5);
  assert.ok(locked.fileCount >= 14);
  assert.equal(
    locked.items.some((item) => item.name === 'VAULT_02'),
    false
  );

  const unlocked = getSurvivingInventory(true);
  assert.equal(unlocked.directoryCount, 6);
  assert.equal(
    unlocked.items.some((item) => item.name === 'VAULT_02'),
    true
  );
});

test('resolveWebsiteRoute distinguishes live website pages from 404 paths', () => {
  assert.equal(resolveWebsiteRoute('/'), 'home');
  assert.equal(resolveWebsiteRoute('/about'), 'about');
  assert.equal(resolveWebsiteRoute('/projects/'), 'projects');
  assert.equal(resolveWebsiteRoute('/journal?sort=latest'), 'journal');
  assert.equal(resolveWebsiteRoute('/archive'), 'archive');
  assert.equal(resolveWebsiteRoute('/contact'), 'contact');
  assert.equal(resolveWebsiteRoute('/deep/missing.html'), null);
  assert.equal(resolveWebsiteRoute('/about-us'), null);
  assert.equal(resolveWebsiteRoute('/blog'), null);
});
