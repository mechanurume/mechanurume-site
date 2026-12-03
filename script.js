const root = document.documentElement;
root.classList.add('js');

// ===== ヘッダーとメニュー（ここを直すと全ページに反映） =====
const MENU = [
  ['トップ', 'index.html'],
  ['僕について', 'index.html#about'],
  ['YouTube', 'index.html#youtube'],
  ['ゲーム', 'game.html'],
  ['note', 'index.html#note'],
  ['お仕事・販売', 'work.html']
];
const hdr = document.getElementById('site-header');
hdr.className = 'site-header';
hdr.innerHTML =
  '<a class="logo" href="index.html">滅茶ぬるめ</a>' +
  '<button class="menu-btn" id="menu-btn" aria-label="メニューを開く" aria-expanded="false"><span></span><span></span><span></span></button>';
const ov = document.createElement('div'); ov.className = 'overlay';
const dr = document.createElement('nav'); dr.className = 'drawer'; dr.setAttribute('aria-label', 'メニュー');
dr.innerHTML = '<button class="drawer-close" aria-label="メニューを閉じる">×</button>' +
  MENU.map(m => '<a href="' + m[1] + '">' + m[0] + '</a>').join('');
document.body.append(ov, dr);
const btn = document.getElementById('menu-btn');
const setMenu = on => { document.body.classList.toggle('menu-open', on); btn.setAttribute('aria-expanded', on); };
btn.onclick = () => setMenu(true);
ov.onclick = () => setMenu(false);
dr.querySelector('.drawer-close').onclick = () => setMenu(false);
dr.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// ===== スクロールで、ふわっと表示 =====
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  items.forEach(el => io.observe(el));
} else items.forEach(el => el.classList.add('in'));

// ===== 遊び1：連打すると画面がひび割れてダークモード =====
const NEED = 6, WITHIN = 3000;          // 3秒以内に6回
const crack = document.createElement('div'); crack.id = 'crack';
const mend = document.createElement('button'); mend.id = 'mend'; mend.textContent = 'もとに戻す';
document.body.append(crack, mend);
let times = [], fadeT;
// ダークモードはページを移動しても保つ
const setDark = on => {
  root.classList.toggle('dark', on);
  try { on ? sessionStorage.setItem('dark', '1') : sessionStorage.removeItem('dark'); } catch (e) {}
};
function breakScreen(cx, cy) {
  const w = innerWidth, h = innerHeight; let d = '';
  for (let k = 0; k < 10; k++) {
    let a = k * Math.PI / 5 + Math.random() * .5, x = cx, y = cy; d += '<path pathLength="1" d="M' + x + ' ' + y;
    for (let s = 0; s < 8; s++) { a += (Math.random() - .5) * .7; const L = 30 + Math.random() * 70; x += Math.cos(a) * L; y += Math.sin(a) * L; d += ' L' + x.toFixed(0) + ' ' + y.toFixed(0); }
    d += '"/>';
  }
  crack.innerHTML = '<svg width="100%" height="100%" viewBox="0 0 ' + w + ' ' + h + '">' + d + '</svg>';
  crack.style.opacity = 1;
  setDark(true);
  document.body.classList.add('cracked', 'shake');
  setTimeout(() => document.body.classList.remove('shake'), 450);
  // ひびは少ししたら消える（ダークモードは残る）
  clearTimeout(fadeT);
  fadeT = setTimeout(() => {
    crack.style.opacity = 0;
    setTimeout(() => { document.body.classList.remove('cracked'); crack.innerHTML = ''; }, 1000);
  }, 2500);
}
document.addEventListener('click', e => {
  if (e.target.closest('a, .drawer, .menu-btn, #mend') || root.classList.contains('dark')) return;
  const now = Date.now(); times = times.filter(t => now - t < WITHIN); times.push(now);
  if (times.length >= NEED) { times = []; breakScreen(e.clientX, e.clientY); }
});
mend.onclick = () => setDark(false);

// ===== 遊び2：タイトルをクリックすると「なまらぬるめ」（なまら＝北海道の方言で「とても」） =====
const title = document.getElementById('title');
if (title) {
  const note = document.createElement('p');
  note.className = 'nama-note'; note.hidden = true;
  note.textContent = '「なまら」は北海道の方言で「とても」。「滅茶」と同じ意味です。';
  title.after(note);
  let nama = false;
  title.addEventListener('click', () => {
    nama = !nama;
    title.textContent = nama ? 'なまらぬるめ' : '滅茶ぬるめ';
    note.hidden = !nama;
  });
}

// ===== YouTube動画の埋め込み =====
const box = document.getElementById('video');
if (box && box.dataset.videoId) {
  const f = document.createElement('iframe');
  f.src = 'https://www.youtube.com/embed/' + encodeURIComponent(box.dataset.videoId);
  f.title = '滅茶ぬるめのYouTube動画'; f.allowFullscreen = true; f.loading = 'lazy';
  box.appendChild(f);
}
