// ===== 追加の演出（GSAP・ScrollTrigger・Lenis） =====
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;   // 読み込めない時は元の表示のまま
  gsap.registerPlugin(ScrollTrigger);
  const $$ = s => [...document.querySelectorAll(s)];
  const mm = gsap.matchMedia();

  // 文字を1文字ずつに分ける
  const split = el => {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.innerHTML = '';
    return [...text].map(ch => {
      const m = document.createElement('span'), c = document.createElement('span');
      m.className = 'm'; c.className = 'c'; c.textContent = ch;
      m.setAttribute('aria-hidden', 'true'); m.append(c); el.append(m);
      return c;
    });
  };

  // 動きを減らす設定の人には演出を出さない
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    $$('.reveal').forEach(el => el.classList.remove('reveal'));

    // 慣性スクロール
    let lenis, tick;
    if (window.Lenis) {
      lenis = new Lenis({ lerp: .09 });
      lenis.on('scroll', ScrollTrigger.update);
      tick = t => lenis.raf(t * 1000);
      gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
      document.querySelector('.drawer').setAttribute('data-lenis-prevent', '');
      new MutationObserver(() => document.body.classList.contains('menu-open') ? lenis.stop() : lenis.start())
        .observe(document.body, { attributes: true, attributeFilter: ['class'] });
      const path = p => p.replace(/index\.html$/, '');
      document.addEventListener('click', e => {
        const a = e.target.closest('a[href*="#"]');
        if (!a || path(a.pathname) !== path(location.pathname)) return;
        const to = document.querySelector(a.hash);
        if (!to) return;
        e.preventDefault(); history.pushState(null, '', a.hash);
        lenis.scrollTo(to, { offset: to.id === 'todo' ? 0 : -70, force: true });
      });
    }

    // 背景と進み具合バー
    ['orb', 'orb b', 'progress'].forEach(n => { const d = document.createElement('div'); d.className = n; document.body.append(d); });
    gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
    gsap.to('.orb', { y: i => i ? -280 : 320, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1 } });

    // 横スクロール（固定）
    const todo = document.getElementById('todo');
    if (todo) {
      todo.classList.add('h-on');
      const track = todo.querySelector('.todo-list');
      const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: {
        trigger: todo, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, refreshPriority: 1 } });
    }

    // オープニング
    const title = document.getElementById('title') || document.querySelector('.page-head h1');
    const intro = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.2 } });
    if (title) intro.from(split(title), { yPercent: 110, stagger: .07 });
    if (document.querySelector('.hero')) {
      intro.from('.hero-lines *', { strokeDashoffset: 1, duration: 2, stagger: .15, ease: 'power4.inOut' }, 0)
        .from('.sub-catch, .chips, .actions', { y: 30, autoAlpha: 0, stagger: .12 }, .35)
        .from('.portrait', { scale: .85, autoAlpha: 0 }, .3);
      gsap.to('.hero-visual', { y: 90, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      document.getElementById('title').addEventListener('click', () =>
        gsap.from(split(title), { yPercent: 110, stagger: .05, duration: .9, ease: 'expo.out' }));
    }

    // 見出しとカード
    $$('h2').forEach(h => gsap.from(split(h), { yPercent: 110, duration: 1, stagger: .035, ease: 'power4.out',
      scrollTrigger: { trigger: h, start: 'top 90%', once: true } }));
    $$('.game-list li').forEach((li, i) => gsap.from(li, { y: 60, autoAlpha: 0, duration: 1.1, delay: i * .12, ease: 'expo.out',
      scrollTrigger: { trigger: li, start: 'top 92%', once: true } }));

    // 数字のカウントアップ
    $$('[data-count]').forEach(el => {
      const obj = { v: 0 };
      gsap.to(obj, { v: +el.dataset.count, duration: 2, ease: 'power4.out',
        onStart: () => el.textContent = 0, onUpdate: () => el.textContent = Math.round(obj.v),
        scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });

    const settle = () => {
      ScrollTrigger.sort(); ScrollTrigger.refresh();
      const to = location.hash && document.getElementById(location.hash.slice(1));
      if (to && lenis) lenis.scrollTo(to, { immediate: true, offset: to.id === 'todo' ? 0 : -70, force: true });
    };
    addEventListener('load', settle, { once: true });

    return () => { if (lenis) { lenis.destroy(); gsap.ticker.remove(tick); } if (todo) todo.classList.remove('h-on'); };
  });

  // カーソルとマグネット（マウスがある端末だけ）
  mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const cur = document.createElement('div'); cur.className = 'cursor'; document.body.append(cur);
    const x = gsap.quickTo(cur, 'x', { duration: .5, ease: 'power3.out' });
    const y = gsap.quickTo(cur, 'y', { duration: .5, ease: 'power3.out' });
    addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); gsap.to(cur, { opacity: 1, duration: .3 }); });
    document.addEventListener('pointerover', e => {
      gsap.to(cur, { scale: e.target.closest('a, button, h1#title') ? 1.8 : 1, duration: .4, ease: 'expo.out' });
    });
    $$('.btn, .menu-btn').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .4, ease: 'power3.out' });
      });
      b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .8, ease: 'expo.out' }));
    });
    return () => cur.remove();
  });
})();
