// Explicit setup only. Ordinary builds use local pinned source.
import { readFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const lock = JSON.parse(readFileSync('dependencies.json', 'utf8'));

// Only the explicit upgrade command may move the previous managed checkout.
const previousSiteKit = '4a28746e952273ab671fd600403382e9b523b192';
const upgrade = process.argv.slice(2).includes('--upgrade-sitekit');

function directory(path) {
  const entry = lstatSync(path, { throwIfNoEntry: false });
  if (entry && !entry.isDirectory()) throw new Error('Dependency path must be a real directory: ' + path);
  return Boolean(entry);
}

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', timeout: 120_000 }).trim();
}

function verify(path, commit) {
  if (git(['rev-parse', 'HEAD'], path) !== commit || git(['status', '--porcelain'], path)) {
    throw new Error('Refusing to overwrite ' + path + '; use a clean checkout at ' + commit);
  }
}

function buildIfNeeded(name, path) {
  if (name === 'sitekit' && !existsSync(path + '/dist/sitekit.css')) {
    execFileSync('npm', ['ci'], { cwd: path, stdio: 'inherit', timeout: 600_000 });
    execFileSync('npm', ['run', 'build'], { cwd: path, stdio: 'inherit', timeout: 600_000 });
  }
}

if (!directory('.deps')) mkdirSync('.deps', { recursive: true });
for (const [name, dep] of Object.entries(lock)) {
  if (!/^[a-z][a-z0-9-]*$/.test(name) || !/^[a-f0-9]{40}$/.test(dep.commit) ||
      !/^https:\/\/github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(dep.repository)) {
    throw new Error('Invalid pinned dependency: ' + name);
  }
  const path = '.deps/' + (name === 'sitekit' ? 'site-kit' : name);
  const backup = path + '.pre-0.4.0';
  const migrate = directory(path) && name === 'sitekit' && upgrade &&
    git(['rev-parse', 'HEAD'], path) === previousSiteKit;
  if (migrate) {
    verify(path, previousSiteKit);
    if (!directory(path + '/.git') || directory(backup)) {
      throw new Error('Keep your existing checkout and use a fresh install. See docs/upgrade.md');
    }
  } else if (directory(path)) {
    if (name === 'sitekit' && git(['rev-parse', 'HEAD'], path) === previousSiteKit) {
      throw new Error('Previous SiteKit detected. See docs/upgrade.md and run npm run upgrade:sitekit to keep a backup and upgrade.');
    }
    verify(path, dep.commit);
    buildIfNeeded(name, path);
    continue;
  }

  const temporary = mkdtempSync('.deps/fetch-' + name + '-');
  try {
    git(['init', '--quiet'], temporary);
    git(['remote', 'add', 'origin', dep.repository], temporary);
    git(['fetch', '--no-tags', '--depth=1', 'origin', dep.commit], temporary);
    git(['checkout', '--detach', 'FETCH_HEAD'], temporary);
    verify(temporary, dep.commit);
    buildIfNeeded(name, temporary);
    if (migrate) {
      // Stage and verify first. A failed fetch must leave the old build usable.
      verify(path, previousSiteKit);
      if (directory(backup)) throw new Error('Backup already exists: ' + backup);
      renameSync(path, backup);
      try {
        renameSync(temporary, path);
      } catch (error) {
        renameSync(backup, path);
        throw error;
      }
      console.log('Saved the previous SiteKit checkout in ' + backup);
    } else if (directory(path)) {
      verify(path, dep.commit);
    } else {
      try {
        renameSync(temporary, path);
      } catch (error) {
        if (!['EEXIST', 'ENOTEMPTY'].includes(error.code) || !directory(path)) throw error;
        verify(path, dep.commit);
      }
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}
