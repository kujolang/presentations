import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { loadShowcase } from './showcase-model.mjs';
import { printTaggedPdf } from './showcase-print-check.mjs';

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:8089/');
const evidence = process.argv[3] ?? '.build/mission-evidence/expanded';
const mode = process.argv[4] ?? 'full';
const screenshot = process.env.SHOWCASE_SCREENSHOTS !== '0';
const captureIds = new Set((process.env.SHOWCASE_REVIEW_IDS || '').split(',').filter(Boolean));
const inCapture = entry => !captureIds.size || captureIds.has(entry.id);
const at = path => new URL(path, base).href;
const start = performance.now();
const failures = [];
const report = { mode, browser: 'Chromium', routes: { checked: 0 }, performance: [], accessibility: [], failures };
const get = async path => {
  const response = await fetch(at(path));
  assert.equal(response.status, 200, path);
  report.routes.checked++;
  return response;
};

await mkdir(evidence, { recursive: true });
const registry = await (await get('/presentation-registry.json')).json();
const browser = await chromium.launch();
const desktop = { width: 1440, height: 900 };
const reduced = { viewport: desktop, reducedMotion: 'reduce' };
const newPage = async options => (await browser.newContext(options)).newPage();

function instrument(page) {
  page.on('pageerror', error => failures.push({ route: page.url(), error: error.message }));
  page.on('console', message => {
    if (message.type() === 'error') failures.push({ route: page.url(), error: message.text() });
  });
}

async function visit(page, route, measure = true) {
  const response = await page.goto(at(route), { waitUntil: 'load' });
  assert.equal(response.status(), 200, route);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  if (!measure) return;
  return page.evaluate(async () => {
    const entry = performance.getEntriesByType('navigation')[0];
    const lcp = await new Promise(resolve => {
      if (!PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint')) return resolve(null);
      const observer = new PerformanceObserver(list => { observer.disconnect(); resolve(list.getEntries().at(-1)); });
      observer.observe({type:'largest-contentful-paint', buffered:true});
      setTimeout(() => { observer.disconnect(); resolve(null); }, 120);
    });
    const resources = performance.getEntriesByType('resource');
    return { loadMs: Math.round(entry.loadEventEnd), domMs: Math.round(entry.domContentLoadedEventEnd),
      transferBytes: entry.transferSize + resources.reduce((bytes, item) => bytes + item.transferSize, 0),
      requests: resources.length + 1, lcpMs: lcp?.startTime ?? null };
  });
}

async function inspectPage(page, route) {
  const problem = await page.evaluate(() => {
    if (document.documentElement.scrollWidth > innerWidth + 1) return 'Horizontal document overflow';
    const images = [...document.images].filter(img => img.loading !== 'lazy' || img.complete);
    if (images.some(img => !img.naturalWidth)) return 'Broken visible image';
    const title = document.querySelector('h1, .p-slide h2, .p-frame h2');
    if (!title?.innerText.trim() || title.scrollWidth > title.clientWidth + 2) return 'Missing or clipped title';
    return '';
  });
  if (problem) failures.push({ route, viewport: page.viewportSize(), error: problem });
}

const capture = async (page, filename, options = {}) => {
  if (screenshot) await page.screenshot({ path: join(evidence, filename + '.jpg'), type:'jpeg', quality:67, animations: 'disabled', ...options });
};

try {
  for (const viewport of [desktop, {width: 1024,height: 768}, {width: 768,height: 1024}, {width: 390,height: 844}]) {
    const page = await newPage({ viewport, reducedMotion:'reduce' });
    instrument(page);
    report.performance.push({ route: '/', viewport, ...await visit(page, '/') });
    await inspectPage(page, '/');
    await capture(page, 'gallery-' + viewport.width);
    if (mode !== 'baseline') {
      await page.locator('input[type=search]').fill('vector intelligence');
      assert.equal(await page.locator('[data-results] .card:visible').count(), 1, 'Search should find only the matching deck');
      await page.getByRole('button', {name:'Clear filters'}).click();
      await page.waitForFunction(expected => [...document.querySelectorAll('[data-results] .card')].filter(node => !node.hidden).length === expected, registry.decks.length);
      assert.equal(await page.locator('[data-results] .card:visible').count(), registry.decks.length);
      const issues = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
      report.accessibility.push({ route: '/', viewport, violations: issues.violations.map(({id, nodes}) => ({ id, nodes: nodes.map(node => node.target) })) });
    }
    await page.context().close();
  }

  const legacy = registry.decks.filter(entry => entry.id.startsWith('legacy-'));
  const baseline = await newPage(reduced);
  instrument(baseline);
  for (const entry of legacy) {
    for (const [edition, route] of [['overview', entry.route], ['first', entry.route + '1/'], ['reading',entry.reading], ['print',entry.print]]) {
      report.performance.push({ route, viewport: desktop, ...await visit(baseline, route) });
      await inspectPage(baseline, route);
      await capture(baseline, entry.slug + '-' + edition);
    }
    for (let i = 1; i <= entry.slideCount; i++) await get(entry.route + i + '/');
  }
  await baseline.context().close();

  if (mode !== 'baseline') {
    const {decks} = loadShowcase({requireComplete:true});
    const entries = registry.decks.filter(entry => !entry.id.startsWith('legacy-'));
    assert.equal(entries.length, decks.length);
    for (const id of captureIds) assert(entries.some(entry => entry.id === id), 'Unrecognized capture deck: ' + id);
    const assets = (await (await get('/asset-registry.json')).json()).assets;
    for (const asset of assets) {
      const bytes = Buffer.from(await (await get(asset.path)).arrayBuffer());
      assert.equal(bytes.length, asset.bytes, asset.path);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256, asset.path);
    }

    const byId = new Map(decks.map(deck => [deck.id, deck]));
    const slides = [];
    for (const entry of entries) {
      const deck = byId.get(entry.id);
      assert.equal(entry.slideCount, deck.slides.length);
      for (const edition of [entry.route, entry.reading, entry.print]) {
        const html = await (await get(edition)).text();
        assert.equal((html.match(/class="slide-frame/g) || []).length, edition === entry.route ? 0 : entry.slideCount, edition);
      }
      for (const [index, slide] of deck.slides.entries()) {
        slides.push({ entry, index, title: slide.title, route: entry.route + (index + 1) + '/' });
      }
    }
    for (const id of new Set(entries.map(entry => entry.collection))) await get('/collections/' + id + '/');
    report.routes.slides = slides.length;

    const toCapture = mode === 'full' ? slides.filter(({entry}) => inCapture(entry)) : [];
    const routeOnly = mode === 'full' ? slides.filter(({entry}) => !inCapture(entry)) : slides;
    if (routeOnly.length) {
      const lanes = Array.from({length: 6}, (_, index) => routeOnly.filter((_, position) => position % 6 === index));
      await Promise.all(lanes.map(async routes => {
        for (const {route} of routes) await get(route);
      }));
    }
    const sample = entries.filter(entry => entry.length === 'Flagship' || ['003','019','025','038','040','043','055','070','076','084','099'].includes(entry.id));
    for (const entry of sample) {
      const page = await newPage({viewport:{width:390,height:844}, reducedMotion:'reduce'});
      instrument(page);
      for (const route of [entry.route, entry.route + '1/', entry.route + Math.floor(entry.slideCount / 2) + '/', entry.reading]) {
        report.performance.push({route, viewport:page.viewportSize(), ...await visit(page, route)});
        await inspectPage(page, route);
      }
      const axe = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
      report.accessibility.push({route: entry.reading, violations: axe.violations.map(({id, nodes}) => ({id,nodes:nodes.map(node => node.target)}))});
      await capture(page, entry.slug + '-reading-mobile');
      await page.context().close();
    }

    const interactive = await newPage({viewport:desktop, reducedMotion:'no-preference'});
    try {
      instrument(interactive);
      const vector = entries.find(entry => entry.id === '003');
      report.performance.push({route:vector.route+'1/',viewport:desktop,...await visit(interactive,vector.route+'1/')});
      const navigationStart = performance.now();
      await interactive.keyboard.press('ArrowRight');
      await interactive.waitForURL(at(vector.route + '2/'));
      report.performance.push({route:vector.route+'2/',keyboardNavigationMs:Math.round(performance.now()-navigationStart)});
      assert.equal(await interactive.locator('h1').evaluate(element => element === document.activeElement), true);
      await interactive.getByRole('button',{name:'Replay'}).click();
      await interactive.waitForFunction(() => document.getAnimations().some(animation => animation.playState === 'running'));
      const motionFrames = await interactive.evaluate(() => new Promise(resolve => {
        const deltas = [];
        let last, start;
        function frame(now) {
          start ??= now;
          if (last !== undefined) deltas.push(now - last);
          last = now;
          if (now - start < 650) return requestAnimationFrame(frame);
          deltas.sort((a,b) => a-b);
          resolve({frames:deltas.length, medianMs:deltas[Math.floor(deltas.length / 2)],
            p95Ms:deltas[Math.floor(deltas.length * .95)]});
        }
        requestAnimationFrame(frame);
      }));
      report.performance.push({route:vector.route + '2/',motionFrames});
      await interactive.getByRole('button',{name:'Motion on'}).click();
      assert.equal(await interactive.getByRole('button',{name:'Replay'}).isDisabled(), true);
      await interactive.getByRole('button',{name:'Fullscreen',exact:true}).click();
      await interactive.waitForFunction(() => !!document.fullscreenElement);
      await interactive.getByRole('button',{name:'Exit fullscreen'}).click();
      await interactive.waitForFunction(() => !document.fullscreenElement);
      await interactive.goBack();
      await interactive.waitForURL(at(vector.route + '1/'));
      await interactive.emulateMedia({reducedMotion:'reduce'});
      assert.equal(await interactive.getByRole('button',{name:'Motion off (system preference)'}).isDisabled(), true);

      const testedScenarios = [];
      for (const entry of entries.filter(item => item.interactive)) {
        const deck = byId.get(entry.id);
        const index = deck.slides.findIndex(slide => slide.visual?.kind === 'scenario');
        if (index < 0) continue;
        const scenario = entry.route + (index + 1) + '/';
        await visit(interactive, scenario);
        const supporting = interactive.locator('details.sequence-context:has(input[type=radio])');
        if (await supporting.count() && !await supporting.evaluate(element => element.open)) {
          await supporting.locator('summary').click();
        }
        const inputs = interactive.getByRole('radio');
        if (await inputs.count() < 2) continue;
        await inputs.first().focus();
        await interactive.keyboard.press('ArrowDown');
        assert.equal(await inputs.nth(1).isChecked(), true, scenario);
        assert.equal(await interactive.locator('.choice p:visible').count(), 1, scenario);
        testedScenarios.push(scenario);
      }
      report.interactions = { keyboardNavigation: true, motionToggle: true, reducedMotion: true, replay: true, fullscreen: true, scenarios: testedScenarios };

      report.print = [];
      for (const entry of entries.filter(entry => entry.length === 'Flagship')) {
        await visit(interactive, entry.print, false);
        const pdf = await printTaggedPdf(interactive);
        await writeFile(join(evidence, entry.id + '-print.pdf'), pdf);
        assert(pdf.byteLength > 10_000);
        const counts = [...pdf.toString('latin1').matchAll(/\/Type \/Pages\b(?:(?!endobj)[\s\S])*?\/Count (\d+)/g)];
        const pages = counts.length ? Math.max(...counts.map(match => Number(match[1]))) : null;
        if (pages !== null) assert(pages >= entry.slideCount && pages <= entry.slideCount + 2, entry.print + ' unexpected page count: ' + pages);
        report.print.push({ route:entry.print, bytes:pdf.byteLength, pages });
      }
      const noScriptContext = await browser.newContext({javaScriptEnabled:false, viewport:{width:390,height:844}});
      const fallback = await noScriptContext.newPage();
      await visit(fallback, vector.route + '1/', false);
      await fallback.locator('[data-next]').click();
      await fallback.waitForURL(at(vector.route + '2/'));
      report.interactions.staticNavigation = true;
      await noScriptContext.close();
    } catch (error) {
      failures.push({ route: interactive.url(), error: error.stack });
    } finally {
      await interactive.context().close();
    }

    if (mode === 'full') {
      let cursor = 0;
      await mkdir(join(evidence, 'slides'), { recursive: true });
      const lanes = Math.max(1, Math.min(10, Number(process.env.SHOWCASE_WORKERS) || 5));
      await Promise.all(Array.from({length: lanes}, async () => {
        const page = await newPage({viewport:{width:960,height:600}, reducedMotion:'reduce', deviceScaleFactor: .5});
        instrument(page);
        try {
          while (cursor < toCapture.length) {
            const {entry,index,title,route} = toCapture[cursor++];
            try {
              await visit(page, route, false);
              report.routes.checked++;
              assert.equal(await page.locator('h1').textContent(), title);
              await inspectPage(page, route);
              await capture(page, 'slides/' + entry.id + '-' + String(index + 1).padStart(2, '0'), { fullPage: true });
            } catch (error) { failures.push({route, error:error.message}); }
          }
        } finally { await page.context().close(); }
      }));
    }

    const typography = await newPage(reduced);
    for (const entry of entries) {
      const source = await (await get(entry.cover)).text();
      await typography.setContent(source);
      const clipped = await typography.evaluate(() => [...document.querySelectorAll('svg > g > text')].flatMap(node => {
        const bounds = node.getBBox();
        return bounds.x < 0 || bounds.y < 0 || bounds.x + bounds.width > 800 || bounds.y + bounds.height > 450
          ? [node.textContent] : [];
      }));
      if (clipped.length) failures.push({route:entry.cover, error:'Clipped thumbnail lettering', clipped});
    }
    await typography.context().close();
    if (screenshot) {
      const covers = await newPage({viewport:{width:1200,height:900}, reducedMotion:'reduce'});
      await visit(covers,'/');
      for (const entry of registry.decks.filter(inCapture)) {
        const image = covers.locator(`[data-results] a[href="${entry.route}"] img`);
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(img => img.decode());
        await image.screenshot({path:join(evidence,entry.id+'-cover.jpg'), type:'jpeg', quality:80});
      }
      await covers.context().close();
    }
  }
} catch (error) {
  failures.push({ error: error.stack });
} finally {
  await browser.close();
  report.durationSeconds = Math.round((performance.now() - start) / 1000);
  await writeFile(join(evidence,'report.json'), JSON.stringify(report,null,2) + '\n');
}

const axeFailures = report.accessibility.flatMap(item => item.violations).length;
console.log(JSON.stringify({routes: report.routes, screenshots:screenshot, failures:failures.length, axeFailures, seconds:report.durationSeconds}));
if (failures.length || axeFailures) process.exitCode = 1;
