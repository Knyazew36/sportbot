// Общее для всех секций: ссылки CTA из config.js и появление блоков при прокрутке.

const links = window.SB_LINKS ?? {};

// Ссылки не хардкодим в разметке: <a data-link="tg|max|rustore">. Пока адрес не задан — ведём к блоку #cta.
for (const a of document.querySelectorAll('a[data-link]')) {
  const url = links[a.dataset.link];
  if (url) {
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
  } else {
    a.href = '#cta';
  }
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealed = document.querySelectorAll('[data-reveal]');

if (reduced || !('IntersectionObserver' in window)) {
  for (const el of revealed) el.classList.add('is-in');
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
  );
  for (const el of revealed) io.observe(el);
}
