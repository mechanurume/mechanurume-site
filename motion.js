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

  // ボタンとメニューの文字：ホバーで下から入れ替わる（2枚重ね）
  $$('.btn, .drawer a').forEach(el => {
    if (el.children.length || !el.textContent.trim()) return;
    const t = el.textContent;
    el.innerHTML = '';
    const roll = document.createElement('span'); roll.className = 'roll';
    const a = document.createElement('span'), b = document.createElement('span');
    a.textContent = b.textContent = t; b.setAttribute('aria-hidden', 'true');
    roll.append(a, b); el.append(roll);
  });

  // 動きを減らす設定の人には演出を出さない
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    $$('.reveal').forEach(el => el.classList.remove('reveal'));

    // 慣性スクロール
    let lenis, tick;
    if (window.Lenis) {
      window.lenis = lenis = new Lenis({ lerp: .09 });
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

    // オープニング
    const title = document.getElementById('title') || document.querySelector('.page-head h1');
    const intro = gsap.timeline({ paused: document.documentElement.classList.contains('boot'), defaults: { ease: 'expo.out', duration: 1.2 } });
    if (title) intro.from(split(title), { yPercent: 110, stagger: .07 });
    if (document.querySelector('.hero')) {
      intro.from('.hero-lines *', { strokeDashoffset: 1, duration: 2, stagger: .15, ease: 'power4.inOut' }, 0)
        .from('.sub-catch, .chips, .actions', { y: 30, autoAlpha: 0, stagger: .12 }, .35)
        .from('.portrait', { scale: .85, autoAlpha: 0 }, .3)
        .from('.eyebrow span', { yPercent: 120, autoAlpha: 0, stagger: .08, duration: 1 }, .1)
        .from('.hero-grid', { autoAlpha: 0, scale: 1.08, duration: 2.4, ease: 'power3.out' }, 0)
        .from('.hero-bg-word', { xPercent: -12, autoAlpha: 0, duration: 2.2 }, .2)
        .from('.hero-ring', { rotate: -120, scale: .6, autoAlpha: 0, duration: 2 }, .4)
        .from('.float-tag', { y: 24, autoAlpha: 0, stagger: .12, duration: 1 }, .7)
        .from('.scroll-cue', { autoAlpha: 0, y: -16, duration: 1 }, 1);
      // 背景の文字と円は、スクロールでゆっくり動く
      gsap.to('.hero-bg-word', { xPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      gsap.to('.hero-ring', { rotate: '+=360', duration: 40, ease: 'none', repeat: -1 });
      gsap.to('.hero-ring', { y: -140, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      gsap.to('.hero-grid', { yPercent: 20, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero-visual', { y: 90, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      document.getElementById('title').addEventListener('click', () =>
        gsap.from(split(title), { yPercent: 110, stagger: .05, duration: .9, ease: 'expo.out' }));
    }

    addEventListener('booted', () => intro.play(), { once: true });
    setTimeout(() => intro.play(), 3500);

    // 見出しとカード
    $$('h2').forEach(h => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 90%', once: true } });
      if (h.dataset.en) tl.fromTo(h, { '--line': 0 }, { '--line': 1, duration: 1.2, ease: 'expo.out' }, 0);
      tl.from(split(h), { yPercent: 110, duration: 1, stagger: .035, ease: 'power4.out' }, 0);
    });
    const stagger = (sel, wrap) => $$(wrap).forEach(w => {
      const els = w.querySelectorAll(sel);
      if (els.length) gsap.from(els, { y: 40, autoAlpha: 0, duration: 1, stagger: .08, ease: 'expo.out',
        scrollTrigger: { trigger: w, start: 'top 85%', once: true } });
    });
    stagger('li', '.news-list');
    stagger('details', '.todo-grid');
    stagger('li', '.links');
    // 08〜12：アイコンの線を描いてから、カードが出る
    document.querySelectorAll('.plan-card').forEach(card => gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 85%', once: true } })
      .from(card, { y: 50, autoAlpha: 0, duration: 1.1, ease: 'expo.out' })
      .from(card.querySelectorAll('.plan-icon *'), { strokeDashoffset: 1, duration: 1.4, stagger: .12, ease: 'power3.inOut' }, .2));
    gsap.from('.stats', { y: 60, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.stats', start: 'top 92%', once: true } });

    // 流れる帯：ずっと流れつつ、スクロールの速さで加速・逆走する
    const track = document.querySelector('.marquee-track');
    if (track) {
      const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
      let dir = 1;
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: self => {
        const v = self.getVelocity();
        if (Math.abs(v) > 30) dir = v > 0 ? 1 : -1;
        gsap.to(loop, { timeScale: dir * Math.min(1 + Math.abs(v) / 400, 6), duration: .3, ease: 'power3.out', overwrite: true });
        gsap.to(loop, { timeScale: dir, duration: 1.2, delay: .3, ease: 'power3.out' });
      } });
    }

    // 背景の図形：data-speed の分だけずれて動く（パララックス）
    $$('.deco').forEach(d => gsap.fromTo(d, { y: 0, rotate: 0 }, { y: +d.dataset.speed, rotate: +d.dataset.speed / 3, ease: 'none',
      scrollTrigger: { trigger: d.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } }));

    // 活動カード：アイコンの線を描く
    if (document.querySelector('.act-icon')) gsap.from('.act-icon *', { strokeDashoffset: 1, duration: 1.8, stagger: .12, ease: 'power3.inOut',
      scrollTrigger: { trigger: '.acts', start: 'top 70%', once: true } });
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

    return () => { if (lenis) { lenis.destroy(); gsap.ticker.remove(tick); } };
  });

  // 活動カード：PCは縦スクロールに合わせて横へ流す。スマホは指で横スワイプ＋時間差で出す
  const acts = document.querySelector('.acts');
  if (acts) {
    // マウスで動かせるスクロールバー（横に流れていないときは横スクロール、流れているときはページを動かす）
    const bar = acts.querySelector('.acts-bar'), thumb = bar && bar.querySelector('.acts-thumb');
    const trackEl = acts.querySelector('.acts-track');
    let pinST = null;
    const ratio = () => {
      if (pinST) return pinST.progress;
      const max = trackEl.scrollWidth - trackEl.clientWidth;
      return max > 0 ? trackEl.scrollLeft / max : 0;
    };
    const drawBar = () => {
      if (!bar) return;
      const max = trackEl.scrollWidth - trackEl.clientWidth;
      bar.hidden = !pinST && max <= 1;
      const size = pinST ? .25 : trackEl.clientWidth / trackEl.scrollWidth;
      const w = Math.max(bar.clientWidth * size, 48), r = ratio();
      thumb.style.width = w + 'px';
      thumb.style.transform = 'translateX(' + (bar.clientWidth - w) * r + 'px)';
      bar.setAttribute('aria-valuenow', Math.round(r * 100));
    };
    const goTo = r => {
      r = Math.min(1, Math.max(0, r));
      if (pinST) {
        const y = pinST.start + (pinST.end - pinST.start) * r;
        window.lenis ? window.lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y);
      } else trackEl.scrollLeft = r * (trackEl.scrollWidth - trackEl.clientWidth);
      drawBar();
    };
    if (bar) {
      let grabX = 0;
      const pos = e => {
        const b = bar.getBoundingClientRect(), w = thumb.offsetWidth;
        return (e.clientX - b.left - grabX) / Math.max(1, b.width - w);
      };
      bar.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        const t = thumb.getBoundingClientRect();
        grabX = e.target === thumb ? e.clientX - t.left : thumb.offsetWidth / 2;
        bar.setPointerCapture(e.pointerId); bar.classList.add('dragging'); goTo(pos(e));
      });
      bar.addEventListener('pointermove', e => { if (bar.classList.contains('dragging')) goTo(pos(e)); });
      const stop = () => bar.classList.remove('dragging');
      bar.addEventListener('pointerup', stop); bar.addEventListener('pointercancel', stop);
      bar.addEventListener('click', e => e.stopPropagation());
      bar.addEventListener('keydown', e => {
        const step = { ArrowRight: .1, ArrowLeft: -.1, Home: -1, End: 1 }[e.key];
        if (step) { e.preventDefault(); goTo(ratio() + step); }
      });
      trackEl.addEventListener('scroll', drawBar, { passive: true });
      addEventListener('resize', drawBar);
      ScrollTrigger.addEventListener('refresh', drawBar);
      drawBar();
    }
    // マウスでカードの列をつかんで横に動かす（横に流れていないとき）
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let sx = 0, sl = 0, moved = false, down = false;
      trackEl.classList.add('grab');
      trackEl.addEventListener('pointerdown', e => {
        if (pinST || e.button) return;
        down = true; moved = false; sx = e.clientX; sl = trackEl.scrollLeft;
      });
      addEventListener('pointermove', e => {
        if (!down) return;
        if (Math.abs(e.clientX - sx) > 5) { moved = true; trackEl.classList.add('grabbing'); }
        if (moved) trackEl.scrollLeft = sl - (e.clientX - sx);
      });
      addEventListener('pointerup', () => { down = false; trackEl.classList.remove('grabbing'); });
      trackEl.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
      trackEl.addEventListener('dragstart', e => e.preventDefault());
    }
    const track = acts.querySelector('.acts-track'), cards = acts.querySelectorAll('.act-card');
    mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
      acts.classList.add('is-pinned');
      const dist = () => Math.max(0, track.scrollWidth - innerWidth + 48);
      const tw = gsap.to(track, { x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: acts, start: 'top top+=60', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, onUpdate: drawBar } });
      pinST = tw.scrollTrigger; trackEl.classList.remove('grab'); drawBar();
      gsap.from(cards, { y: 80, autoAlpha: 0, duration: 1.2, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: acts, start: 'top 75%', once: true } });
      return () => { acts.classList.remove('is-pinned'); pinST = null; trackEl.classList.add('grab'); drawBar(); };
    });
    mm.add('(max-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.from(cards, { x: 60, autoAlpha: 0, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: acts, start: 'top 80%', once: true } });
    });
  }

  // カーソルとマグネット（マウスがある端末だけ）
  mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const cur = document.createElement('div'); cur.className = 'cursor'; document.body.append(cur);
    const dot = document.createElement('div'); dot.className = 'cursor-dot'; document.body.append(dot);
    const dx = gsap.quickTo(dot, 'x', { duration: .12, ease: 'power3.out' });
    const dy = gsap.quickTo(dot, 'y', { duration: .12, ease: 'power3.out' });
    addEventListener('pointermove', e => { dx(e.clientX); dy(e.clientY); gsap.to(dot, { opacity: 1, duration: .3 }); });
    const x = gsap.quickTo(cur, 'x', { duration: .5, ease: 'power3.out' });
    const y = gsap.quickTo(cur, 'y', { duration: .5, ease: 'power3.out' });
    addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); gsap.to(cur, { opacity: 1, duration: .3 }); });
    document.addEventListener('pointerover', e => {
      const card = e.target.closest('.act-card');
      gsap.to(cur, { scale: card ? 2.6 : e.target.closest('a, button, h1#title, summary') ? 1.8 : 1, duration: .4, ease: 'expo.out' });
    });
    $$('.btn, .menu-btn').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .4, ease: 'power3.out' });
      });
      b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .8, ease: 'expo.out' }));
    });
    // 活動カード：光がカーソルを追い、少しだけ傾く
    $$('.act-card').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', px * 100 + '%'); c.style.setProperty('--my', py * 100 + '%');
        gsap.to(c, { rotateY: (px - .5) * 10, rotateX: (.5 - py) * 10, transformPerspective: 900, duration: .6, ease: 'power3.out' });
      });
      c.addEventListener('pointerleave', () => gsap.to(c, { rotateX: 0, rotateY: 0, duration: 1, ease: 'expo.out' }));
    });
    return () => { cur.remove(); dot.remove(); };
  });
})();
