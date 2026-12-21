/* Лендинг Спортбота: сцена в hero, «одна тренировка» на прокрутке, очередь комплексов.
   Без скрипта страница остаётся рабочей: тренировка показывается списком шагов. */
(function () {
  'use strict';

  var root = document.documentElement;
  var live = root.classList.contains('live');
  var clamp = function (v, a, b) {
    return Math.min(b, Math.max(a, v));
  };

  // стабильный генератор: раскладка пикселей не прыгает между пересборками
  var rng = function (seed) {
    return function () {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  };

  // цвет того, на чём лежит блок: им закрашена «несобранная» часть
  var backdrop = function (el) {
    for (var p = el; p; p = p.parentElement) {
      var c = getComputedStyle(p).backgroundColor;
      if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c;
    }
    return '#fff8f1';
  };

  // ── Сборка из пикселей: сетка клеток цвета фона исчезает волной ───────
  var assemble = function (el, color, duration, cell) {
    var old = el.querySelector(':scope > .curtain');
    if (old) old.remove();
    // запас справа и снизу — под жёсткую тень
    var w = el.offsetWidth + 18;
    var h = el.offsetHeight + 18;
    var dpr = Math.min(devicePixelRatio || 1, 2);
    var cv = document.createElement('canvas');
    cv.className = 'curtain';
    cv.setAttribute('aria-hidden', 'true');
    cv.width = w * dpr;
    cv.height = h * dpr;
    cv.style.width = w + 'px';
    cv.style.height = h + 'px';
    el.appendChild(cv);

    var ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.fillStyle = color;
    var cols = Math.ceil(w / cell);
    var rows = Math.ceil(h / cell);
    var rand = rng(cols * 131 + rows);
    var order = [];
    for (var y = 0; y < rows; y++)
      for (var x = 0; x < cols; x++) order.push(rand() * 0.65 + ((x + y) / (cols + rows)) * 0.35);

    var start = 0;
    var step = function (now) {
      if (!start) start = now;
      var p = (now - start) / duration;
      ctx.clearRect(0, 0, w, h);
      if (p >= 1 || !cv.isConnected) return cv.remove();
      for (var i = 0; i < order.length; i++)
        if (order[i] > p) ctx.fillRect((i % cols) * cell, Math.floor(i / cols) * cell, cell + 0.5, cell + 0.5);
      requestAnimationFrame(step);
    };
    ctx.fillRect(0, 0, w, h);
    requestAnimationFrame(step);
  };

  // ── Hero: наклон сцены за указателем ──────────────────────────────────
  var scene = document.querySelector('[data-scene]');
  var tilt = scene && scene.querySelector('.scene-tilt');
  var hero = document.querySelector('.hero');

  if (live && tilt && hero && matchMedia('(hover: hover)').matches) {
    var target = { x: 0, y: 0 };
    var current = { x: 0, y: 0 };
    var raf = 0;

    var frame = function () {
      current.x += (target.x - current.x) * 0.12;
      current.y += (target.y - current.y) * 0.12;
      tilt.style.setProperty('--ry', current.x.toFixed(2) + 'deg');
      tilt.style.setProperty('--rx', current.y.toFixed(2) + 'deg');
      var moving = Math.abs(target.x - current.x) > 0.05 || Math.abs(target.y - current.y) > 0.05;
      raf = moving ? requestAnimationFrame(frame) : 0;
    };

    var aim = function (x, y) {
      target.x = x;
      target.y = y;
      if (!raf) raf = requestAnimationFrame(frame);
    };

    hero.addEventListener('pointermove', function (e) {
      var r = scene.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      var dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      aim(clamp(dx * 70, -32, 32), clamp(-dy * 50, -22, 22));
    });

    hero.addEventListener('pointerleave', function () {
      aim(0, 0);
    });
  }

  // клавиша «старт»: сначала видно нажатие, потом прокрутка к дню
  var key = document.querySelector('[data-key]');
  if (key && live) {
    key.addEventListener('click', function (e) {
      e.preventDefault();
      key.classList.add('is-pressed');
      setTimeout(function () {
        key.classList.remove('is-pressed');
        document.getElementById('workout').scrollIntoView({ behavior: 'smooth' });
      }, 190);
    });
  }

  // ── Одна тренировка: прокрутка = время ────────────────────────────────
  var wk = document.querySelector('.wk');
  if (live && wk) {
    var stage = wk.querySelector('.wk-stage');
    var steps = [].slice.call(wk.querySelectorAll('.wk-step'));
    var ticks = [].slice.call(wk.querySelectorAll('[data-rail] button'));
    var clock = wk.querySelector('[data-clock]');
    var setTime = wk.querySelector('[data-set-time]');
    var restTime = wk.querySelector('[data-rest-time]');
    var n = steps.length;
    // доля шага, которую сцена стоит на месте; остаток — переход к следующему
    var HOLD = 0.6;
    var SET = 38;
    var REST = 90;

    // секунды от начала тренировки и сколько их проходит, пока шаг стоит
    var at = steps.map(function (s) {
      return +s.dataset.time;
    });
    var run = steps.map(function (s) {
      return +s.dataset.run;
    });

    var pad = function (v) {
      return (v < 10 ? '0' : '') + v;
    };

    var mmss = function (sec) {
      var s = Math.round(sec);
      return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
    };

    var ease = function (t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    var write = function (el, text) {
      if (el.textContent !== text) el.textContent = text;
    };

    // ── Штанга из пикселей ──────────────────────────────────────────────
    var bb = wk.querySelector('.bb');
    var cv = document.createElement('canvas');
    cv.className = 'bb-px';
    bb.appendChild(cv);
    bb.classList.add('is-px');
    var ctx = cv.getContext('2d');
    var px = [];
    var labels = [];
    var geo = null;
    // гриф собирается один раз при входе в экран, блины — по прокрутке
    var barP = 0;
    var plateP = 0;
    var DELAY = { bar: 0, p20: 0, p10: 0.22, p25: 0.44 };

    var build = function () {
      var w = bb.clientWidth;
      var bh = bb.clientHeight - 6;
      var wide = innerWidth >= 900;
      var padX = 24;
      var padY = wide ? 120 : 56;
      var cell = Math.max(4, Math.round(bh / 25));
      var rows = Math.floor(bh / cell);
      if (rows % 2 === 0) rows--;
      var cols = Math.floor(w / cell);
      var mid = (rows - 1) / 2;
      var dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = (w + padX * 2) * dpr;
      cv.height = (bh + padY * 2) * dpr;
      cv.style.width = w + padX * 2 + 'px';
      cv.style.height = bh + padY * 2 + 'px';
      cv.style.left = -padX + 'px';
      cv.style.top = -padY + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      geo = { cell: cell, w: w + padX * 2, h: bh + padY * 2, x0: padX + (w - cols * cell) / 2, y0: padY + (bh - rows * cell) / 2 };

      var rand = rng(cols * 97 + rows);
      px = [];
      labels = [];
      var add = function (x, y, color, group) {
        var bar = group === 'bar';
        var a = rand() * Math.PI * 2;
        var r = (bar ? 0.35 : 0.6) * padY + rand() * padY * (bar ? 0.6 : 1.1);
        px.push({ x: x, y: y, color: color, bar: bar, dx: Math.cos(a) * r * (bar ? 0.5 : 1.4), dy: Math.sin(a) * r, d: DELAY[group] + rand() * 0.34 });
      };
      var both = function (x, y, color, group) {
        add(x, y, color, group);
        add(cols - 1 - x, y, color, group);
      };

      for (var x = 0; x < cols; x++) add(x, mid, 'fg', 'bar');

      var hh = mid;
      var collar = Math.max(1, Math.round(hh * 0.28));
      var cR = Math.floor(cols / 2) + Math.max(4, Math.round(cols * 0.15));
      for (var y = mid - collar; y <= mid + collar; y++) if (y !== mid) both(cR, y, 'fg', 'bar');

      var pw = wide ? 42 : 24;
      var plates = [
        { g: 'p20', w: Math.max(3, Math.round(pw / cell)), hh: hh, fill: 'fg', text: '20', ink: 'bg' },
        { g: 'p10', w: Math.max(3, Math.round(pw / cell)), hh: Math.round(hh * 0.72), fill: 'sheet', text: '10', ink: 'ink' },
        { g: 'p25', w: Math.max(2, Math.round((pw * 0.45) / cell)), hh: Math.round(hh * 0.42), fill: 'blue' },
      ];
      var at = cR + 1;
      plates.forEach(function (p) {
        for (var x = at; x < at + p.w; x++)
          for (var y = mid - p.hh; y <= mid + p.hh; y++) {
            if (y === mid) continue;
            var edge = x === at || x === at + p.w - 1 || y === mid - p.hh || y === mid + p.hh;
            both(x, y, p.fill === 'sheet' && edge ? 'fg' : p.fill, p.g);
          }
        if (p.text) {
          labels.push({ x: at + p.w / 2, text: p.text, ink: p.ink });
          labels.push({ x: cols - at - p.w / 2, text: p.text, ink: p.ink });
        }
        at += p.w;
      });
      geo.mid = mid;
    };

    var out = function (t) {
      return 1 - Math.pow(1 - t, 3);
    };

    var paint = function () {
      if (!geo) return;
      var cs = getComputedStyle(stage);
      var colors = { fg: cs.color, bg: cs.backgroundColor, sheet: '#fffdf9', ink: '#0a0a0a', blue: cs.getPropertyValue('--brand-blue').trim() || '#006eff' };
      var cell = geo.cell;
      ctx.clearRect(0, 0, geo.w, geo.h);
      for (var i = 0; i < px.length; i++) {
        var p = px[i];
        var t = clamp(((p.bar ? barP : plateP) * 1.3 - p.d) / 0.5, 0, 1);
        if (t <= 0) continue;
        var k = 1 - out(t);
        var size = (cell - 1) * (0.35 + 0.65 * t);
        ctx.fillStyle = colors[p.color];
        ctx.fillRect(Math.round(geo.x0 + p.x * cell + p.dx * k), Math.round(geo.y0 + p.y * cell + p.dy * k), size, size);
      }
      // цифры на блинах — когда они уже на месте и клетка достаточно крупная
      if (plateP >= 0.999 && cell >= 8) {
        ctx.font = '600 ' + Math.round(cell * 1.7) + 'px "Oswald Variable", "Arial Narrow", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        labels.forEach(function (l) {
          ctx.fillStyle = colors[l.ink];
          ctx.fillText(l.text, geo.x0 + l.x * cell, geo.y0 + (geo.mid - 2.5) * cell);
        });
      }
    };

    var introStart = 0;
    var intro = function (now) {
      if (!introStart) introStart = now;
      barP = clamp((now - introStart) / 1100, 0, 1);
      paint();
      if (barP < 1) requestAnimationFrame(intro);
    };

    if ('IntersectionObserver' in window) {
      var seen = new IntersectionObserver(
        function (entries) {
          if (!entries[0].isIntersecting) return;
          seen.disconnect();
          requestAnimationFrame(intro);
        },
        { threshold: 0.6 },
      );
      seen.observe(bb);
    } else {
      barP = 1;
    }

    var shown = -1;

    var render = function () {
      var rect = wk.getBoundingClientRect();
      var span = rect.height - innerHeight;
      var x = clamp(-rect.top / span, 0, 1) * n;
      var i = Math.min(Math.floor(x), n - 1);
      var t = x - i;
      var hold = clamp(t / HOLD, 0, 1);
      var e = i < n - 1 ? ease(clamp((t - HOLD) / (1 - HOLD), 0, 1)) : 0;
      var pos = i + e;

      var now = at[i] + run[i] * hold;
      if (i < n - 1) now += (at[i + 1] - now) * e;
      write(clock, mmss(now));

      // блины въезжают на переходе «план → подход»
      plateP = clamp(pos, 0, 1);

      var setPart = i < 1 ? 0 : i > 1 ? 1 : hold;
      var restPart = i < 2 ? 0 : i > 2 ? 1 : hold;
      write(setTime, mmss(SET * setPart));
      write(restTime, mmss(REST * (1 - restPart)));
      stage.style.setProperty('--rest', (1 - restPart).toFixed(4));

      var active = Math.round(pos);
      if (active !== shown) {
        var first = shown < 0;
        shown = active;
        stage.dataset.phase = steps[active].dataset.phase;
        // панель нового шага собирается из пикселей цвета новой фазы
        if (!first) assemble(steps[active].querySelector('.wk-panel'), getComputedStyle(stage).backgroundColor, 420, innerWidth >= 900 ? 14 : 10);
        steps.forEach(function (s, k) {
          s.classList.toggle('is-active', k === active);
        });
        ticks.forEach(function (b, k) {
          b.classList.toggle('is-active', k === active);
          if (k === active) b.setAttribute('aria-current', 'step');
          else b.removeAttribute('aria-current');
        });
      }
      paint();
    };

    var queued = false;
    var schedule = function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        render();
      });
    };

    ticks.forEach(function (b, k) {
      b.addEventListener('click', function () {
        var span = wk.offsetHeight - innerHeight;
        var top = wk.getBoundingClientRect().top + scrollY;
        // в середину «стоянки» шага
        scrollTo({ top: top + (span * (k + HOLD / 2)) / n, behavior: 'smooth' });
      });
    });

    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', function () {
      build();
      schedule();
    });
    build();
    // цифры на блинах ждут шрифт
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);
    render();
  }

  // ── Блоки собираются из пикселей при входе в экран ────────────────────
  var blocks = [].slice.call(document.querySelectorAll('[data-assemble]'));
  if (live && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          io.unobserve(el);
          el.classList.add('is-built');
          assemble(el, backdrop(el.parentElement), 700, innerWidth >= 900 ? 16 : 12);
          // график дорисовывается, когда карточка уже видна
          setTimeout(function () {
            el.classList.add('is-in');
          }, 350);
        });
      },
      { threshold: 0.3 },
    );
    blocks.forEach(function (el) {
      io.observe(el);
    });
  } else {
    blocks.forEach(function (el) {
      el.classList.add('is-built', 'is-in');
    });
  }

  // ── Очередь комплексов ────────────────────────────────────────────────
  var queue = document.querySelector('[data-queue]');
  if (queue) {
    var cards = [].slice.call(queue.querySelectorAll('.deck-card'));
    var next = queue.querySelector('[data-queue-next]');
    var busy = false;

    next.addEventListener('click', function () {
      if (busy) return;
      var top = cards.filter(function (c) {
        return c.dataset.pos === '0';
      })[0];
      var rotate = function () {
        cards.forEach(function (c) {
          c.dataset.pos = String((+c.dataset.pos + cards.length - 1) % cards.length);
        });
        top.classList.remove('is-leaving');
        busy = false;
      };
      if (!live) return rotate();
      busy = true;
      top.classList.add('is-leaving');
      setTimeout(rotate, 190);
    });
  }
})();
