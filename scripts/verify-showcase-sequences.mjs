import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { loadShowcase } from './showcase-model.mjs';
import { loadSequences } from './showcase-sequences.mjs';
import { printTaggedPdf } from './showcase-print-check.mjs';

const base = process.argv[2] || 'http://127.0.0.1:8089/';
const evidence = process.argv[3] || '.build/mission-evidence/signature-sequences';
const {decks} = loadShowcase({requireComplete: true});
const prompts = JSON.parse(await readFile('showcase/art/prompts.json', 'utf8'));
loadSequences(decks, prompts);
const scope = new Set((process.env.SHOWCASE_REVIEW_IDS || '').split(',').filter(Boolean));
const tested = decks.filter(deck => deck.sequences?.size && (!scope.size || scope.has(deck.id)));
if (scope.size) assert.equal(tested.length, scope.size, 'Expected every requested deck to have sequences');
await mkdir(evidence, {recursive: true});
const results = {decks:[], stages:0, controls:[], axe:[], prints:[], issues:[]};
const browser = await chromium.launch();
const route = (deck, edition) => new URL(deck.slug + '/' + edition + '/', base).href;

const reduced = await browser.newContext({ viewport:{width:390,height:844}, reducedMotion:'reduce' });
const page = await reduced.newPage();
page.on('pageerror', error => results.issues.push(error.message));
page.on('response', response => {
  if (response.status() >= 400) results.issues.push(response.status() + ' ' + response.url());
});

function pages(pdf) {
  const counts = [...pdf.toString('latin1').matchAll(/\/Type \/Pages\b(?:(?!endobj)[\s\S])*?\/Count (\d+)/g)];
  return Math.max(0, ...counts.map(match => Number(match[1])));
}

try {
  for (const deck of tested) {
    results.decks.push({id:deck.id, routes:[...deck.sequences.keys()].map(index => index + 1)});
    for (const [index, sequence] of deck.sequences) {
      const url = route(deck,index + 1);
      assert.equal((await page.goto(url)).status(),200,url);
      const selectors = page.locator('[data-sequence-step]');
      const stage = page.locator('[data-sequence-frame][data-active]');
      assert.equal(await selectors.count(), sequence.steps.length, url);
      assert.equal(await selectors.last().getAttribute('aria-pressed'), 'true', url);
      assert.equal(await page.locator('[data-replay]').isDisabled(), true, url);
      for (const [step, expected] of sequence.steps.entries()) {
        await selectors.nth(step).focus();
        await page.keyboard.press('Space');
        assert.equal(await selectors.nth(step).getAttribute('aria-pressed'),'true',url);
        assert.equal(await page.locator('[data-sequence-current]').textContent(),expected.text,url);
        await stage.evaluate(image => image.decode());
        assert.equal(await stage.count(),1,url);
        results.stages++;
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true,url);
      if (process.env.SHOWCASE_SCREENSHOTS !== '0') {
        await page.screenshot({path:`${evidence}/${deck.id}-${String(index+1).padStart(2,'0')}.jpg`,type:'jpeg',quality:72});
      }
    }
    const axe = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    results.axe.push({id:deck.id, violations:axe.violations.map(item => item.id)});
    for (const edition of ['reading','print']) {
      assert.equal((await page.goto(route(deck,edition))).status(),200,deck.id);
      assert.equal(await page.locator('article.slide-frame').count(),deck.slides.length,deck.id);
      for (const sequence of deck.sequences.values()) {
        for (const step of sequence.steps) assert((await page.locator('main').textContent()).includes(step.text),step.title);
      }
    }
    const pdf = await printTaggedPdf(page);
    results.prints.push({id:deck.id,pages:pages(pdf),expected:deck.slides.length});
    assert.equal(pages(pdf),deck.slides.length,deck.slug);
  }

  const motion = await browser.newContext({viewport:{width:1440,height:900}});
  const moving = await motion.newPage();
  const deck = decks.find(item => item.id === '100');
  const index = [...deck.sequences.keys()][0];
  await moving.goto(route(deck,index + 1));
  await moving.waitForFunction(() => document.querySelector('[data-sequence-step="0"]').getAttribute('aria-pressed') === 'true');
  await moving.waitForFunction(() => document.querySelector('[data-sequence-marker]').getAnimations().length > 0);
  results.controls.push('Motion animates the authored marker');
  await moving.waitForFunction(() => document.querySelector('[data-sequence-step]:last-child').getAttribute('aria-pressed') === 'true');
  await moving.getByRole('button',{name:'Replay'}).click();
  await moving.waitForFunction(() => document.querySelector('[data-sequence-step="0"]').getAttribute('aria-pressed') === 'true');
  const next = new URL(await moving.locator('[data-next]').getAttribute('href'), base).href;
  await moving.locator('[data-next]').click();
  await moving.waitForURL(next);
  results.controls.push('Replay restarts and advance cancels the previous sequence');
  await moving.goto(route(deck,index + 1));
  await moving.waitForFunction(() => document.querySelector('[data-sequence-step="0"]').getAttribute('aria-pressed') === 'true');
  await moving.locator('[data-motion]').click();
  assert.equal(await moving.locator('[data-sequence-step]').last().getAttribute('aria-pressed'),'true');
  results.controls.push('Motion off settles on the completed stage');
  const tree = await (await motion.newCDPSession(moving)).send('Accessibility.getFullAXTree');
  assert(tree.nodes.some(node => node.role?.value === 'button' && node.name?.value === deck.sequences.get(index).steps[0].title));
  results.controls.push('Step names present in the Chromium accessibility tree');
  await motion.close();

  const noJS = await browser.newContext({javaScriptEnabled:false});
  const fallback = await noJS.newPage();
  await fallback.goto(route(deck,index + 1));
  assert.equal(await fallback.locator('[data-sequence-frame]:visible').count(),1);
  assert.equal(await fallback.locator('.sequence-transcript li:visible').count(),deck.sequences.get(index).steps.length);
  results.controls.push('No JavaScript preserves the completed art and complete transcript');
  await noJS.close();
} catch (error) {
  results.issues.push(error.stack);
} finally {
  await browser.close();
  await writeFile(evidence + '/report.json', JSON.stringify(results,null,2) + '\n');
}

const violations = results.axe.flatMap(sample => sample.violations);
console.log(JSON.stringify({decks:results.decks.length, sequences:results.decks.flatMap(deck => deck.routes).length,
  stages:results.stages, prints:results.prints.length, axeViolations:violations.length, errors:results.issues.length}));
if (results.issues.length || violations.length) process.exitCode = 1;
