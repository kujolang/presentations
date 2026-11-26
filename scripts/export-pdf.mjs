import { chromium } from '@playwright/test';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { link, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [deckPath, destination] = process.argv.slice(2);
if (!deckPath || !destination || process.argv.length !== 4) {
  throw new Error('Usage: node scripts/export-pdf.mjs <deck-directory> <new-file.pdf>');
}
const manifest = resolve(deckPath, 'deck.json');
const metadata = lstatSync(manifest, { throwIfNoEntry: false });
if (!metadata?.isFile() || metadata.size > 8 * 1024 * 1024) throw new Error('Invalid deck manifest');
const deck = JSON.parse(readFileSync(manifest, 'utf8'));
if (typeof deck?.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,59}$/.test(deck.id) ||
    !Array.isArray(deck.slides) || deck.slides.length === 0) throw new Error('Invalid deck ID or slide list');
const target = resolve(destination);
if (existsSync(target)) throw new Error('Refusing to overwrite an existing PDF');

const output = resolve('output');
const builtDeck = join(output, deck.id);
const printRoot = join(builtDeck, 'print');
const input = join(printRoot, 'index.html');
const localNodes = { throwIfNoEntry: false };
if (![output, builtDeck, printRoot].every(path => lstatSync(path, localNodes)?.isDirectory()) ||
    !lstatSync(input, localNodes)?.isFile()) {
  throw new Error('Build the deck before exporting a regular print page from output/');
}

const browser = await chromium.launch();
let temporary;
try {
  const page = await browser.newPage();
  await page.route(/^https?:\/\//i, route => route.abort());
  await page.goto(pathToFileURL(input).href);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(image => image.decode()));
  });
  const bytes = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  temporary = await mkdtemp(join(dirname(target), '.presentation-pdf-'));
  const staged = join(temporary, 'deck.pdf');
  await writeFile(staged, bytes, { flag: 'wx', mode: 0o600 });
  try {
    // The hard link publishes the complete file and rejects existing entries.
    await link(staged, target);
  } catch (error) {
    if (error.code === 'EEXIST') throw new Error('Refusing to overwrite an existing PDF', { cause: error });
    throw error;
  }
  console.log('Exported ' + deck.slides.length + ' slides to ' + destination);
} finally {
  try { await browser.close(); }
  finally { if (temporary) await rm(temporary, { recursive: true, force: true }); }
}
