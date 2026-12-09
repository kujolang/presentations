const print = document.querySelector('[data-print]');
if (print) {
  print.hidden = false;
  print.addEventListener('click', () => window.print());
}

const player = document.querySelector('[data-player]');
if (player) enhance(player);

function enhance(player) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const preferenceKey = 'presentation-motion:/' + player.dataset.player + '/';
  const motion = player.querySelector('[data-motion]');
  const replay = player.querySelector('[data-replay]');
  const fullscreen = player.querySelector('[data-fullscreen]');
  let disabled = false;
  try { disabled = sessionStorage.getItem(preferenceKey) === 'off'; } catch { /* Storage is optional. */ }
  let generation = 0;
  let navigation;
  let loadedMotion;
  let animations = [];
  const enabled = () => !disabled && !reduced.matches;
  const update = () => {
    motion.hidden = replay.hidden = false;
    motion.disabled = reduced.matches;
    motion.textContent = reduced.matches ? 'Motion off (system preference)' : 'Motion ' + (enabled() ? 'on' : 'off');
    motion.setAttribute('aria-pressed', String(enabled()));
    replay.disabled = !enabled();
    fullscreen.hidden = !document.fullscreenEnabled;
    fullscreen.textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
    fullscreen.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
  };

  function stop() {
    generation++;
    for (const animation of animations) animation.cancel();
    animations = [];
  }

  async function animateFrame() {
    stop();
    if (!enabled()) return;
    const at = generation;
    const frame = player.querySelector('[data-frame]');
    try {
      loadedMotion ||= import('./motion-mini.js');
      const {animate} = await loadedMotion;
      if (at !== generation || !enabled()) return;
      const queue = (element, keyframes, options) => {
        if (element) animations.push(animate(element, keyframes, { duration: .46, ease: 'easeOut', ...options }));
      };
      const title = frame.querySelector('h1');
      const artwork = frame.querySelector('.story-art, .figure');
      const moves = {
        clip: [title, {clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)']}],
        stagger: [title, {transform: ['translateX(-18px)', 'none'], opacity: [.55, 1]}],
        rise: [title, {transform: ['translateY(20px)', 'none'], opacity: [.55, 1]}],
        scale: [artwork || title, {transform: ['scale(.94)', 'none'], opacity: [.62, 1]}],
        trace: [title, {transform: ['translateY(12px)', 'none'], opacity: [.66, 1]}],
        sweep: [artwork || title, {clipPath: ['inset(12% 0 12% 100%)', 'inset(0 0 0 0)']}],
      };
      queue(...moves[frame.dataset.effect]);
      frame.querySelectorAll('[data-mark]').forEach((node, index) => {
        queue(node, {transform: ['translateY(8px)', 'none'], opacity: [.4, 1]}, {delay: index * .07});
      });
      frame.querySelectorAll('[data-bar]').forEach((node, index) => {
        queue(node, {transform: ['scaleX(0)', 'scaleX(1)']}, {delay: index * .09});
      });
      frame.querySelectorAll('[data-draw]').forEach(node => queue(node, {strokeDashoffset: [1, 0]}, {duration: .7}));
      const study = frame.querySelector('[data-study]');
      if (study && ['cross', 'settle', 'timing'].includes(study.dataset.study)) {
        const easing = study.dataset.study === 'settle' ||
          (study.dataset.study === 'timing' && study.querySelector('input:checked') === [...study.querySelectorAll('input')].at(-1));
        queue(study.querySelector('.study-square'), {left: ['20%', '80%']}, {
          duration: .9, delay: .18, ease: easing ? [.05,.7,.1,1] : 'linear',
        });
      }
    } catch { stop(); }
  }

  async function go(href, push = true) {
    const url = new URL(href, location.href);
    if (url.origin !== location.origin || !new RegExp('^/' + player.dataset.player + '/[1-9]\\d*/$').test(url.pathname)) {
      location.assign(url);
      return;
    }
    navigation?.abort();
    const current = new AbortController();
    navigation = current;
    const timeout = AbortSignal.timeout(5000);
    stop();
    try {
      const response = await fetch(url, {signal: AbortSignal.any([timeout, current.signal])});
      if (!response.ok) throw new Error('Slide loading failed');
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      if (current.signal.aborted) return;
      const frame = page.querySelector('[data-frame]');
      const navigationLinks = page.querySelector('.player-nav');
      if (!frame || !navigationLinks) throw new Error('Slide layout unavailable');
      player.querySelector('[data-frame]').replaceWith(frame);
      player.querySelector('.player-nav').replaceWith(navigationLinks);
      document.title = page.title;
      const canonical = document.querySelector('link[rel=canonical]');
      if (canonical) canonical.href = page.querySelector('link[rel=canonical]').href;
      if (push) history.pushState(null, '', url);
      frame.querySelector('[data-slide-title]').focus({preventScroll: true});
      window.scrollTo(0, 0);
      animateFrame();
    } catch {
      if (!current.signal.aborted) location.assign(url);
    }
  }

  player.addEventListener('click', event => {
    const link = event.target.closest('[data-prev], [data-next]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    go(link.href);
  });
  window.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey ||
        event.target.closest('input, textarea, select, button, [contenteditable]')) return;
    const selector = {'ArrowLeft':'[data-prev]', 'ArrowRight':'[data-next]'}[event.key];
    if (!selector) return;
    event.preventDefault();
    go(player.querySelector(selector).href);
  });
  player.addEventListener('change', event => {
    if (event.target.matches('[data-study="timing"] input[type=radio]')) animateFrame();
  });
  window.addEventListener('popstate', () => go(location.href, false));
  reduced.addEventListener('change', () => { stop(); update(); });
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await player.requestFullscreen();
    } catch { /* Browser fullscreen can be unavailable. */ }
  });
  document.addEventListener('fullscreenchange', update);
  motion.addEventListener('click', () => {
    disabled = !disabled;
    try { sessionStorage.setItem(preferenceKey, disabled ? 'off' : 'on'); } catch { /* Storage is optional. */ }
    stop();
    update();
  });
  replay.addEventListener('click', animateFrame);
  window.addEventListener('beforeprint', stop);
  update();
  animateFrame();
}
