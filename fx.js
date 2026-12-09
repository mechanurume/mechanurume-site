(() => {
  const html = document.documentElement;
  const make = (tag, attr, inner) => {
    const el = document.createElement(tag);
    Object.assign(el, attr); el.innerHTML = inner || '';
    document.body.append(el); return el;
  };

  // ===== やりたいこと：絞り込み =====
  const todo = document.getElementById('todo');
  const refresh = () => window.ScrollTrigger && ScrollTrigger.refresh();
  if (todo) {
    todo.addEventListener('click', e => {
      e.stopPropagation();                       // 連打の回数に数えない
      const b = e.target.closest('[data-f]');
      if (!b) return;
      todo.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b));
      todo.querySelectorAll('details').forEach(d => d.hidden = b.dataset.f !== 'all' && d.dataset.s !== b.dataset.f);
      refresh();
    });
    todo.querySelectorAll('details').forEach(d => d.addEventListener('toggle', refresh));
  }

  const booted = () => { html.classList.remove('boot'); dispatchEvent(new Event('booted')); };
  if (!window.gsap) { html.classList.remove('warp-in'); booted(); return; }
  const calmMode = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== 起動画面 =====
  if (html.classList.contains('boot')) {
    const el = make('div', { id: 'boot' }, '<div class="half"></div><div class="half"></div><div class="core"><div class="name"><span>滅茶ぬるめ</span></div><svg viewBox="0 0 100 4" preserveAspectRatio="none"><path pathLength="1" d="M0 2H100"/></svg><b>00%</b></div><button type="button">スキップ</button>');
    html.classList.remove('boot'); html.classList.add('booting');
    const num = el.querySelector('b'), o = { v: 0 };
    let done = false;
    const end = () => { if (done) return; done = true; tl.kill(); el.remove(); };
    const tl = gsap.timeline({ onComplete: end })
      .from(el.querySelector('.name span'), { yPercent: 110, duration: .8, ease: 'power4.out' })
      .to(o, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => num.textContent = String(Math.round(o.v)).padStart(2, '0') + '%' }, 0)
      .to(el.querySelector('path'), { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, 0)
      .to(el.querySelectorAll('.core, button'), { autoAlpha: 0, duration: .2 })
      .add(booted)
      .to(el.querySelectorAll('.half'), { yPercent: i => i ? 100 : -100, duration: .7, ease: 'expo.inOut' });
    el.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('button')) { booted(); end(); } });
    setTimeout(() => { if (!done) { booted(); end(); } }, 3500);
  }

  // ===== ワープ遷移 =====
  const warp = make('div', { id: 'warp' }, '<i></i><i></i>');
  const panels = warp.children;
  let busy = false, guard;
  const reset = () => {
    clearTimeout(guard); gsap.killTweensOf(panels);
    warp.style.display = 'none'; warp.className = ''; busy = false;
    html.classList.remove('warp-in', 'dive');
  };
  const open = () => gsap.fromTo(panels, { scaleY: 1 }, { scaleY: 0, duration: .35, ease: 'power4.out', onComplete: reset });
  const show = dive => {
    busy = true; warp.className = dive ? 'dive' : ''; warp.style.display = 'block';
    clearTimeout(guard); guard = setTimeout(reset, 1500);
  };
  if (html.classList.contains('warp-in')) { show(html.classList.contains('dive')); html.classList.remove('warp-in'); open(); }
  addEventListener('pageshow', e => { if (e.persisted) { reset(); document.getElementById('boot')?.remove(); } });
  addEventListener('popstate', reset);

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || calmMode || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.protocol !== location.protocol || a.host !== location.host) return;
    const path = p => p.replace(/index\.html$/, '');
    const same = path(a.pathname) === path(location.pathname);
    const to = same && a.hash && document.getElementById(a.hash.slice(1));
    e.preventDefault(); e.stopImmediatePropagation();
    setMenu(false);
    if (busy) return;
    const dive = a.pathname.endsWith('game.html');
    show(dive);
    gsap.fromTo(panels, { scaleY: 0 }, { scaleY: 1, duration: dive ? .3 : .22, ease: 'expo.inOut', onComplete: () => {
      if (to) {
        history.pushState(null, '', a.hash);
        if (window.lenis) lenis.scrollTo(to, { immediate: true, force: true, offset: -70 });
        else to.scrollIntoView({ behavior: 'instant' });
        open();
      } else {
        try { sessionStorage.setItem('warp', dive ? 'dive' : 'normal'); } catch (err) {}
        location.href = a.href;
      }
    } });
  }, true);

  // ===== 連打でひび割れ（script.js の breakScreen を差し替え） =====
  const NS = 'http://www.w3.org/2000/svg';
  const layer = () => {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'fx-layer'); document.body.append(s); return s;
  };
  const add = (svg, tag, key, val) => {
    const n = document.createElementNS(NS, tag); n.setAttribute(key, val); svg.append(n); return n;
  };
  const crackLine = (svg, x, y, len) => {
    let a = Math.random() * 6.28, d = 'M' + x + ' ' + y;
    for (let i = 0; i < 5; i++) {
      a += Math.random() - .5; x += Math.cos(a) * len / 5; y += Math.sin(a) * len / 5;
      d += 'L' + x + ' ' + y;
    }
    add(svg, 'path', 'd', d);
  };
  const stage = () => document.querySelectorAll('.hero, .stats, main, #todo, .page-head');
  const shake = p => gsap.fromTo(stage(), { x: p }, { x: 0, duration: .3, ease: 'elastic.out(1, .2)', clearProps: 'transform' });
  let pre, calm, breaking = false;
  const settle = () => { clearTimeout(calm); pre?.remove(); pre = null; document.body.classList.remove('glitch'); };

  document.addEventListener('click', e => {
    if (breaking || html.classList.contains('dark') || e.target.closest('a, .drawer, .menu-btn, #mend')) return;
    const n = times.length;
    if (n < 2) return;
    pre = pre || layer();
    for (let i = 0; i < n; i++) crackLine(pre, e.clientX, e.clientY, 25 * n);
    if (calmMode) return;
    document.body.style.setProperty('--g', n + 'px');
    document.body.classList.add('glitch');
    shake(n * 3);
    clearTimeout(calm); calm = setTimeout(settle, 1200);
  });

  window.breakScreen = (cx, cy) => {
    if (breaking) return;
    settle();
    if (calmMode) { setDark(true); return; }
    breaking = true;
    const svg = layer(), w = innerWidth, h = innerHeight, far = Math.hypot(w, h);
    const radii = [0, 70, 170, 340, far], N = 12, pieces = [];
    const pt = (r, i) => {
      const a = i / N * Math.PI * 2;
      return (cx + Math.cos(a) * r) + ',' + (cy + Math.sin(a) * r);
    };
    radii.slice(1).forEach((r, k) => {
      for (let i = 0; i < N; i++) {
        const el = add(svg, 'polygon', 'points', [pt(radii[k], i), pt(r, i), pt(r, i + 1), pt(radii[k], i + 1)].join(' '));
        const a = (i + .5) / N * Math.PI * 2, v = 120 + Math.random() * 300;
        pieces.push({ el, x: Math.cos(a) * v, y: Math.sin(a) * v - 150, r: (Math.random() - .5) * 260 });
      }
    });
    setDark(true);                              // 破片の裏側で切り替える
    const flash = make('div', { className: 'fx-layer' });
    flash.style.background = '#fff';
    const ring = add(svg, 'circle', 'r', 0);
    ring.setAttribute('cx', cx); ring.setAttribute('cy', cy);
    Object.assign(ring.style, { fill: 'none', stroke: '#D9576B', strokeWidth: '6' });   // style属性を直接書かない（CSP対策）
    const o = { t: 0 };
    let guard2;
    const end = () => { clearTimeout(guard2); svg.remove(); flash.remove(); breaking = false; };
    guard2 = setTimeout(end, 2500);
    shake(24);
    gsap.timeline({ onComplete: end })
      .to(flash, { opacity: 0, duration: .35, ease: 'power4.out' }, 0)
      .to(ring, { attr: { r: far }, opacity: 0, duration: .8, ease: 'expo.out' }, 0)
      .to(o, { t: 1, duration: 1.3, ease: 'none', onUpdate: () => pieces.forEach(p => {
        const t = o.t;
        p.el.style.transform = `translate(${p.x * t}px, ${p.y * t + h * 1.3 * t * t}px) rotate(${p.r * t}deg)`;
        p.el.style.opacity = 1 - t * t;
      }) }, .2);
  };
})();
