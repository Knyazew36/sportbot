// Первый экран: выезд заголовка, таймер отдыха, счётчик серии, параллакс сцены.

const hero = document.querySelector('.hero');

if (hero) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const title = hero.querySelector('.hero-title');
  const words = [...title.querySelectorAll('.hero-word')];

  // Кегль по самой широкой строке: плакат занимает колонку целиком и не вылезает на узких экранах.
  const fitTitle = () => {
    title.style.fontSize = '';
    const size = parseFloat(getComputedStyle(title).fontSize);
    const widest = Math.max(...words.map((w) => w.offsetWidth));
    if (widest) title.style.fontSize = `${Math.min(176, (size * title.clientWidth * 0.98) / widest)}px`;
  };

  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    fitTitle();
    // нижние элементы первого экрана могут не попасть в зону общего наблюдателя из main.js
    for (const el of hero.querySelectorAll('.hero-copy [data-reveal]')) el.classList.add('is-in');
    requestAnimationFrame(() => hero.classList.add('is-ready'));
  };
  document.fonts.ready.then(() => {
    start();
    fitTitle();
  });
  setTimeout(start, 1200);

  let width = 0;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === width) return;
    width = entry.contentRect.width;
    fitTitle();
  }).observe(hero.querySelector('.hero-copy'));

  if (!reduced) animateStage();

  function animateStage() {
    const stage = hero.querySelector('.hero-stage');
    const tile = hero.querySelector('.hero-tile--rest');
    const timer = hero.querySelector('.hero-timer');
    const count = hero.querySelector('.hero-count');

    // ── Таймер отдыха ──
    const REST = 90;
    let left = REST;
    let timerId = 0;
    const format = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    const tick = () => {
      if (left === 0) {
        left = REST;
        tile.classList.remove('is-time');
      } else {
        left -= 1;
        tile.classList.toggle('is-time', left === 0);
      }
      timer.textContent = left === 0 ? 'Пора' : format(left);
      timerId = setTimeout(tick, left === 0 ? 1200 : 1000);
    };

    // ── Счётчик серии ──
    const TOTAL = 19;
    let counted = false;
    const countUp = () => {
      counted = true;
      let from = 0;
      const step = (now) => {
        from ||= now;
        const t = Math.min((now - from) / 900, 1);
        count.textContent = Math.round(TOTAL * (1 - (1 - t) ** 3));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    count.textContent = '0';

    // ── Параллакс ──
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frame = 0;
    let visible = false;
    const follow = () => {
      current.x += (target.x - current.x) * 0.08;
      current.y += (target.y - current.y) * 0.08;
      stage.style.setProperty('--px', current.x.toFixed(3));
      stage.style.setProperty('--py', current.y.toFixed(3));
      const moving = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.002;
      frame = moving && visible ? requestAnimationFrame(follow) : 0;
    };
    const aim = (x, y) => {
      target.x = x;
      target.y = y;
      if (!frame && visible) frame = requestAnimationFrame(follow);
    };

    if (matchMedia('(pointer: fine)').matches) {
      hero.addEventListener('pointermove', (e) => {
        const box = hero.getBoundingClientRect();
        aim(((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1);
      });
      hero.addEventListener('pointerleave', () => aim(0, 0));
    }

    // на мобиле сцена ниже текста, поэтому таймер и счётчик стартуют по видимости самой сцены
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      clearTimeout(timerId);
      if (visible) {
        timerId = setTimeout(tick, 1000);
        if (!counted) countUp();
      } else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }).observe(stage);

    new IntersectionObserver(([entry]) => {
      hero.classList.toggle('is-offscreen', !entry.isIntersecting);
    }).observe(hero);
  }
}
