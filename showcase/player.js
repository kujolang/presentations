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
  let scheduled = [];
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
    for (const timer of scheduled) clearTimeout(timer);
    scheduled = [];
    player.querySelector('[data-sequence-frame][data-previous]')?.removeAttribute('data-previous');
  }

  function finishSequence() {
    const figure = player.querySelector('[data-sequence]');
    if (figure) selectStep(figure, figure.querySelectorAll('[data-sequence-frame]').length - 1);
  }

  function initializeSequence() {
    const figure = player.querySelector('[data-sequence]');
    if (!figure) return;
    figure.querySelector('[data-sequence-controls]').hidden = false;
    figure.querySelector('[data-sequence-current]').hidden = false;
    figure.querySelector('.sequence-all').open = false;
    finishSequence();
  }

  function selectStep(figure, index, queue, announce = false) {
    const frames = [...figure.querySelectorAll('[data-sequence-frame]')];
    const next = frames[index];
    if (!next) return;
    const active = figure.querySelector('[data-sequence-frame][data-active]');
    const status = figure.querySelector('[data-sequence-current]');
    const description = figure.querySelectorAll('.sequence-transcript li span')[index].textContent;
    status.textContent = description;
    if (announce) figure.querySelector('[data-sequence-announcement]').textContent = description;
    figure.querySelectorAll('[data-sequence-step]').forEach((button, step) => {
      button.setAttribute('aria-pressed', String(index === step));
    });
    figure.querySelector('[data-sequence-frame][data-previous]')?.removeAttribute('data-previous');
    if (active !== next) {
      active?.removeAttribute('data-active');
      if (queue) active?.setAttribute('data-previous','');
      next.setAttribute('data-active','');
    }
    if (queue && active !== next) {
      const transitions = {
        dissolve: {opacity: [0, 1]},
        wipe: {clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)']},
        push: {transform: ['translateX(12%)', 'none'], opacity: [.35, 1]},
      };
      const keyframes = transitions[figure.dataset.sequence];
      if (keyframes) queue(next, keyframes, {duration:.38});
    }
    const marker = figure.querySelector('[data-sequence-marker]');
    if (marker) {
      const coordinates = frame => {
        const [x,y] = frame.dataset.point.split(',').map(Number);
        return [x / 6.4 + '%', y / 4 + '%'];
      };
      const [x,y] = coordinates(next);
      if (queue && active && active !== next) {
        const [oldX,oldY] = coordinates(active);
        queue(marker, {left:[oldX,x], top:[oldY,y]}, {duration:.44, ease:'easeInOut'});
      }
      Object.assign(marker.style, {left:x, top:y});
    }
  }

  function animateSequence(figure, queue) {
    selectStep(figure, 0);
    const descriptions = [...figure.querySelectorAll('.sequence-transcript li span')];
    let elapsed = 0;
    for (const [index, description] of descriptions.slice(0, -1).entries()) {
      // Allow longer captions more reading time while keeping the initial play short.
      const words = description.textContent.trim().split(/\s+/).length;
      elapsed += Math.min(4800, Math.max(2400, words * 150));
      scheduled.push(setTimeout(() => selectStep(figure, index + 1, queue), elapsed));
    }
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
      const sequence = frame.querySelector('[data-sequence]');
      if (sequence) {
        animateSequence(sequence, queue);
        return;
      }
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
      if (frame.dataset.effect === 'study') {
        queue(frame.querySelector('.study-figure'), {opacity: [0, 1], transform: ['translateY(18px)', 'none']}, {duration: .55});
        queue(frame.querySelector('.study-photo'), {clipPath: ['inset(0 12% 0 0)', 'inset(0)']}, {duration: .8});
      } else if (frame.dataset.effect === 'identity') {
        queue(artwork, {transform: ['scale(1.05)', 'none'], opacity: [.48, 1]}, {duration: .88});
        queue(frame.querySelector('.identity-header'), {transform: ['translateY(25px)', 'none'], opacity: [0, 1]}, {duration: .65});
        frame.querySelectorAll('[data-identity-mark]').forEach((item, index) => queue(item,
          {transform: ['translateY(14px)', 'none'], opacity: [0, 1]}, {duration: .52, delay: .16 + index * .11}));
      } else if (['photo', 'cinema'].includes(frame.dataset.effect)) {
        const artworkReveal = frame.dataset.photo === 'band'
          ? {clipPath: ['inset(0 0 12% 0)', 'inset(0)'], opacity: [.55, 1]}
          : {transform: ['scale(1.055)', 'scale(1)'], opacity: [.45, 1]};
        queue(artwork, artworkReveal, {duration: .9});
        queue(frame.querySelector('.slide-copy'), {transform: ['translateY(28px)', 'none'], opacity: [0, 1]},
          {duration: .64, delay: .12});
        queue(frame.querySelector('.slide-icon'), {transform: ['scale(.75)', 'scale(1)'], opacity: [0, 1]},
          {duration: .52, delay: .24});
      } else {
        queue(...moves[frame.dataset.effect]);
      }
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
      initializeSequence();
      animateFrame();
    } catch {
      if (!current.signal.aborted) location.assign(url);
    }
  }

  player.addEventListener('click', event => {
    const step = event.target.closest('[data-sequence-step]');
    if (step) {
      stop();
      selectStep(step.closest('[data-sequence]'), Number(step.dataset.sequenceStep), undefined, true);
      return;
    }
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
  reduced.addEventListener('change', () => {
    stop();
    if (reduced.matches) finishSequence();
    update();
  });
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
    if (disabled) finishSequence();
    update();
  });
  replay.addEventListener('click', animateFrame);
  window.addEventListener('beforeprint', stop);
  update();
  initializeSequence();
  animateFrame();
}
