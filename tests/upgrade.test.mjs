import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

// Exercise the real setup flow against two local Git revisions, without a network dependency.
test('SiteKit upgrade is explicit, recoverable and refuses edited or unexpected checkouts', t => {
  mkdirSync('.build', { recursive: true });
  const root = mkdtempSync(resolve('.build', 'upgrade-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const remote = root + '/fixture';
  const installed = root + '/.deps/site-kit';
  const backup = installed + '.pre-0.4.0';
  const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  mkdirSync(remote + '/dist', { recursive: true });
  git(remote, 'init', '-q');
  function revision(css) {
    writeFileSync(remote + '/dist/sitekit.css', css);
    git(remote, 'add', 'dist');
    git(remote, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.org', 'commit', '-qm', css);
    return git(remote, 'rev-parse', 'HEAD');
  }
  const old = revision('original');
  git(root, 'clone', '-q', remote, installed);
  const next = revision('new');
  const config = commit => writeFileSync(root + '/dependencies.json', JSON.stringify({
    sitekit: { repository: 'https://github.com/fixture/kit', commit },
  }));
  config(next);
  mkdirSync(root + '/scripts');
  const setup = root + '/scripts/setup-dependencies.mjs';
  writeFileSync(setup, readFileSync('scripts/setup-dependencies.mjs', 'utf8')
    .replace('4a28746e952273ab671fd600403382e9b523b192', old));
  const run = (...args) => spawnSync(process.execPath, [setup, ...args], {
    cwd: root, encoding: 'utf8', env: { ...process.env, GIT_CONFIG_COUNT: '1',
      GIT_CONFIG_KEY_0: 'url.file://' + remote + '.insteadOf', GIT_CONFIG_VALUE_0: 'https://github.com/fixture/kit',
      GIT_ALLOW_PROTOCOL: 'file' },
  });
  const upgrade = () => run('--upgrade-sitekit');
  assert.notEqual(run().status, 0);
  writeFileSync(installed + '/local.css', 'mine');
  assert.notEqual(upgrade().status, 0);
  assert.equal(readFileSync(installed + '/local.css', 'utf8'), 'mine');
  rmSync(installed + '/local.css');
  mkdirSync(backup);
  assert.notEqual(upgrade().status, 0);
  rmSync(backup, { recursive: true });
  git(installed, 'fetch', '-q', 'origin', next);
  git(installed, 'checkout', '-q', '--detach', next);
  config('0'.repeat(40));
  assert.notEqual(upgrade().status, 0);
  assert.equal(git(installed, 'rev-parse', 'HEAD'), next);
  git(installed, 'checkout', '-q', '--detach', old);
  assert.notEqual(upgrade().status, 0);
  assert.equal(git(installed, 'rev-parse', 'HEAD'), old);
  assert(!existsSync(backup));
  config(next);
  const result = upgrade();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(git(backup, 'rev-parse', 'HEAD'), old);
  assert.equal(git(installed, 'rev-parse', 'HEAD'), next);
  assert.equal(upgrade().status, 0);
  assert.equal(run().status, 0);
});
