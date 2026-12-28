// «Одна тренировка»: шаг у линии активации задаёт data-state секции, телефон показывает соответствующий экран.

const root = document.getElementById('flow');

if (root && 'IntersectionObserver' in window) init(root);

function init(section) {
  const steps = [...section.querySelectorAll('.flow-step')];
  const screens = [...section.querySelectorAll('.flow-screen')];
  const stage = section.querySelector('.flow-stage');
  const chat = section.querySelector('.flow-chat');
  const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const wideQuery = matchMedia('(min-width: 900px)');

  const TIMERS = {
    warmup: { start: 596, total: 600, delta: -1 },
    work: { start: 38, delta: 1 },
    rest: { start: 90, total: 90, delta: -1 },
  };
  const CHAT = [
    ['is-s1', 50],
    ['is-s2', 950],
    ['is-s3', 1200],
    ['is-s4', 1900],
  ];

  let visible = false;
  let value = 0;
  let interval = 0;
  let chatTimeouts = [];
  let stepObserver;

  // ── Таймеры ─────────────────────────────────────────────────────────────

  const format = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  function render(id, seconds) {
    const time = section.querySelector(`[data-time="${id}"]`);
    if (time) time.textContent = format(seconds);
    const ring = section.querySelector(`[data-ring="${id}"]`);
    if (ring) ring.style.strokeDashoffset = String(100 * (1 - seconds / TIMERS[id].total));
  }

  function syncInterval() {
    clearInterval(interval);
    interval = 0;
    const id = section.dataset.state;
    const timer = TIMERS[id];
    if (!timer || !visible || reducedQuery.matches) return;
    interval = setInterval(() => {
      value = Math.max(0, value + timer.delta);
      render(id, value);
    }, 1000);
  }

  function resetTimer() {
    const id = section.dataset.state;
    if (!TIMERS[id]) return;
    value = TIMERS[id].start;
    render(id, value);
  }

  // ── Чат ─────────────────────────────────────────────────────────────────

  function playChat() {
    chatTimeouts.forEach(clearTimeout);
    chatTimeouts = [];
    const classes = CHAT.map(([name]) => name);
    if (reducedQuery.matches) {
      chat.classList.add(...classes);
      return;
    }
    chat.classList.remove(...classes);
    if (!visible || section.dataset.state !== 'morning') return;
    chatTimeouts = CHAT.map(([name, delay]) => setTimeout(() => chat.classList.add(name), delay));
  }

  // ── Состояние ───────────────────────────────────────────────────────────

  function setState(id) {
    if (section.dataset.state === id) return;
    const leftChat = section.dataset.state === 'morning';
    section.dataset.state = id;
    for (const step of steps) step.classList.toggle('is-active', step.dataset.step === id);
    for (const screen of screens) screen.classList.toggle('is-active', screen.dataset.screen === id);
    resetTimer();
    syncInterval();
    // при уходе с чата не стираем пузыри, пока экран гаснет — только отменяем таймауты
    if (id === 'morning') playChat();
    else if (leftChat) chatTimeouts.forEach(clearTimeout);
  }

  function observeSteps() {
    stepObserver?.disconnect();
    let rootMargin = '-45% 0px -45% 0px';
    if (!wideQuery.matches) {
      // на узком экране середину занимает телефон — линия активации ниже него
      const height = window.innerHeight;
      const top = Math.round(stage.offsetHeight + (height - stage.offsetHeight) * 0.7);
      rootMargin = `-${top}px 0px -${Math.max(0, height - top - 2)}px 0px`;
    }
    stepObserver = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setState(e.target.dataset.step);
      },
      { rootMargin },
    );
    for (const step of steps) stepObserver.observe(step);
  }

  // чат стартует, когда телефон реально показался, а не при первом пикселе секции
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      section.classList.toggle('is-offscreen', !visible);
      syncInterval();
      if (section.dataset.state === 'morning') playChat();
    },
    { threshold: 0.25 },
  ).observe(section.querySelector('.phone'));

  playChat();
  observeSteps();

  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(observeSteps);
  });

  reducedQuery.addEventListener('change', () => {
    resetTimer();
    syncInterval();
    playChat();
  });
}
