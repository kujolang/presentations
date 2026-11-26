import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readdir, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

test('PDF export publishes one complete private file for concurrent writers', { timeout:120_000 }, async () => {
  const directory=await mkdtemp(join(tmpdir(),'presentation-pdf-test-'));
  const target=join(directory,'slides.pdf');
  async function exportDeck() {
    const child=spawn(process.execPath,['scripts/export-pdf.mjs','examples/arabic',target],{
      stdio:['ignore','pipe','pipe'],timeout:90_000,
    });
    let output='';
    for (const stream of [child.stdout,child.stderr])
      stream.on('data',chunk=>{output+=chunk;});
    const [code]=await once(child,'close');
    return { code, output };
  }

  try {
    const results=await Promise.all([exportDeck(),exportDeck()]);
    assert.deepEqual(results.map(result=>result.code).sort(),[0,1],results.map(result=>result.output).join('\n'));
    assert.match(results.find(result=>result.code===1).output,/Refusing to overwrite an existing PDF/);
    assert.deepEqual(await readdir(directory),['slides.pdf']);
    assert.equal((await stat(target)).mode & 0o777,0o600);
    const pdf=await readFile(target,'latin1');
    assert(pdf.startsWith('%PDF-'));
    assert.equal((pdf.match(/\/Type \/Page\b/g)||[]).length,2);
  } finally {
    await rm(directory,{recursive:true,force:true});
  }
});
