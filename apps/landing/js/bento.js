// Живые мини-демо секции «Что внутри». Без движения ничего не запускаем: разметка уже в финальном состоянии.

const root = document.querySelector('#features');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (root && !reduced && 'IntersectionObserver' in window) init(root);

function init(section) {
  section.classList.add('bento-anim');

  // Ленте нужны копии, чтобы прокрутка на -50% была бесшовной даже на широкой плитке.
  for (const row of section.querySelectorAll('.bento-tape__row')) {
    const list = row.firstElementChild;
    for (let i = 0; i < 3; i++) {
      const copy = list.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      row.append(copy);
    }
  }

  for (const el of section.querySelectorAll('[data-bento-count]')) el.textContent = '0';

  const loops = { chat: chatLoop, programs: programsLoop, offline: offlineLoop };
  const stops = new Map();

  const io = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        const visible = isIntersecting && intersectionRatio >= 0.2;
        if (visible === target.classList.contains('is-visible')) continue;
        target.classList.toggle('is-visible', visible);

        if (visible && !target.classList.contains('is-live')) {
          target.classList.add('is-live');
          for (const el of target.querySelectorAll('[data-bento-count]')) countUp(el);
        }

        const loop = loops[target.dataset.bento];
        if (!loop) continue;
        if (visible) stops.set(target, loop(target));
        else stops.get(target)?.();
      }
    },
    { threshold: [0, 0.2] },
  );
  for (const tile of section.querySelectorAll('[data-bento]')) io.observe(tile);
}

function countUp(el) {
  const to = Number(el.dataset.bentoCount);
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / 1200));
    el.textContent = String(Math.round(to * (1 - (1 - t) ** 3)));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function chatLoop(tile) {
  const chat = tile.querySelector('.bento-chat');
  const timers = [];
  const run = () => {
    timers.length = 0;
    chat.dataset.step = '0';
    [300, 1400, 2900, 3700].forEach((ms, i) => {
      timers.push(setTimeout(() => (chat.dataset.step = String(i + 1)), ms));
    });
    timers.push(setTimeout(run, 7000));
  };
  run();
  return () => timers.forEach(clearTimeout);
}

function programsLoop(tile) {
  const stack = tile.querySelector('.bento-stack');
  const cards = [...stack.children];
  let busy = false;
  const next = () => {
    if (busy) return;
    busy = true;
    for (const card of cards) {
      const pos = Number(card.dataset.pos);
      card.classList.toggle('is-leaving', pos === 0);
      card.dataset.pos = String((pos + 2) % 3);
    }
    setTimeout(() => (busy = false), 700);
  };
  const timer = setInterval(next, 4000);
  stack.addEventListener('pointerenter', next);
  return () => {
    clearInterval(timer);
    stack.removeEventListener('pointerenter', next);
  };
}

function offlineLoop(tile) {
  const sync = tile.querySelector('.bento-sync');
  let state = 0;
  sync.dataset.state = '0';
  const timer = setInterval(() => {
    state = (state + 1) % 3;
    sync.dataset.state = String(state);
  }, 2500);
  return () => clearInterval(timer);
}
