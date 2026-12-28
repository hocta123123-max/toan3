// Khung trang: bản đồ, bài học, luyện tập, lưu tiến độ trên máy
const KEY = Dong?.KEY || 'toan3-chude8';
let S = { b: {}, fit: { cat: {}, capy: {} }, own: [], xu: null, mode: '', seen: [], mute: false, music: true, pts: 0, stk: 0 }; try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* dùng trạng thái mới */ }
const save = daGui => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* máy chặn lưu */ } if (!daGui) Dong?.luu(); };
// Bản cũ chỉ có một món cho Mây: chuyển sang tủ đồ mới, tặng xu theo số câu đúng và sao đã có
if (S.xu === null) {
  S.xu = (S.pts || 0) + 3 * Object.values(S.b).reduce((a, x) => a + (x.game || 0), 0);
  S.own = LESSONS.filter(l => S.b[l.id]?.game).map(l => l.wear); if (WEAR[S.wear]) S.fit.cat[WEAR[S.wear][1]] = S.wear; delete S.wear;
}
// Bản cũ có nhiều dạng nhỏ: gộp số tim sang 3 dạng mới của mỗi bài
const GOP = { b45: [1, 0, 0, 1, 0, 1, 1, 2, 2], b46: [0, 0, 0, 1, 1, 1, 2, 2, 2], b47: [0, 1, 1, 2, 2, 2, 1], b48: [0, 1, 0, 2, 0, 1], b49: [0, 1, 1, 0, 1, 0, 1] };
for (const [id, x] of Object.entries(S.b)) if (!x.d2) { x.d2 = {}; [0, 1, 2].forEach(g => { const v = (GOP[id] || []).flatMap((k, i) => k === g ? [x.dang?.[i] || 0] : []); if (v.length) x.d2[g] = Math.ceil(v.reduce((a, b) => a + b, 0) / v.length); }); delete x.dang; }
// Nhớ các câu gần đây để lượt sau ra câu khác
window.SEEN = S.seen; window.onAsk = k => { S.seen.push(k); if (S.seen.length > 400) S.seen.shift(); };
MUTE = S.mute; window.WORN = w => S.fit[w];
const st = id => S.b[id] ??= { nho: 0, hoc: 0, d2: {}, game: 0 };
const main = document.getElementById('app');
const MASTER = 3;
const learned = l => l.dang.filter((_, i) => (st(l.id).d2[i] || 0) >= MASTER).length;
// Chuỗi câu đúng và sticker: cứ 6 câu đúng ngay lần đầu được một sticker mới
let streak = 0; const EVERY = 6;
function giveSticker() { if (S.stk >= STICK.length) return; S.stk++; save(); const i = S.stk - 1; setTimeout(() => { snd('end'); toast(`${sticker(i)}<div><b>Sticker mới!</b><p>${STICK[i][0]} đã vào bộ sưu tập.</p></div>`); }, 700); }
window.onRight = first => { if (!first) return streak = 0; streak++; S.pts++; S.xu++; save(); if (S.pts % EVERY === 0) giveSticker(); return streak; };
window.onWrong = () => { streak = 0; Dong?.sai(); };
const PARTS = [['nho', 'Nhớ lại'], ['hoc', 'Xem cách làm'], ['tap', 'Luyện tập'], ['choi', 'Trò chơi']];
const CHUDE = [[8, 'Các số đến 10\u00a0000'], [9, 'Chu vi, diện tích một số hình phẳng'], [10, 'Cộng, trừ, nhân, chia trong phạm vi 10\u00a0000']];
// Bài dài (có phan) chia thành từng phần nhỏ: xem cách làm phần nào thì luyện ngay phần đó
const seen = (l, i) => !!st(l.id).ph?.[i], tab = (l, k, t) => l.phan ? { hoc: 'Học từng phần', tap: 'Ôn tập' }[k] || t : t;
const nextPh = l => l.phan.findIndex((_, i) => !seen(l, i) || !st(l.id).d2[i]);
const nextPart = l => { const s = st(l.id); return !s.nho ? 'nho' : (l.phan ? nextPh(l) >= 0 : !s.hoc) ? 'hoc' : learned(l) < l.dang.length ? 'tap' : 'choi'; };
const nextLesson = () => LESSONS.find(l => !st(l.id).game) || LESSONS[LESSONS.length - 1];

function hearts() { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const d = document.createElement('div'); d.className = 'rain'; d.innerHTML = times(22, () => `<i style="left:${R(0, 98)}%;animation-delay:${R(0, 9) / 10}s;width:${R(16, 34)}px">${heart(1)}</i>`).join(''); document.body.append(d); setTimeout(() => d.remove(), 3600); }

function home() {
  document.title = 'Toán 3 cùng Mây và Bơ'; const n = nextLesson(), tot = LESSONS.reduce((s, l) => s + st(l.id).game, 0);
  main.innerHTML = `<section class="hero">${heroArt()}<div class="ht"><h1>Toán 3 cùng Mây và Bơ</h1><p>Toán lớp 3, tập hai. Đang có chủ đề 8, 9 và 10.</p><a class="go" href="#${n.id}-${nextPart(n)}">${tot || st(n.id).nho ? 'Học tiếp' : 'Bắt đầu'} bài ${n.so}</a><a class="ghostb" href="#tiem">Tiệm thời trang</a></div></section>
  ${CHUDE.map(([cd, ten]) => `<section class="band"><h2>Chủ đề ${cd}: ${ten}</h2><div class="stops">${LESSONS.filter(l => l.cd === cd).map(l => { const s = st(l.id), k = learned(l); return `<a class="stop ${l === n ? 'now' : ''}" href="#${l.id}"><svg viewBox="0 -14 140 178" class="pet" aria-hidden="true">${stopArt(l.id)}</svg><div><small>Bài ${l.so}</small><h3>${l.ten}</h3><p>${l.game.ten}</p><div class="bar" role="img" aria-label="Đã vững ${k} trên ${l.dang.length} dạng"><i style="width:${l.dang.reduce((a, _, i) => a + (s.d2[i] || 0), 0) / l.dang.length / MASTER * 100}%"></i></div><p class="mini"><span>Vững ${k}/${l.dang.length} dạng bài</span>${stars(s.game)}</p></div></a>`; }).join('')}</div></section>`).join('')}
  <section class="band album"><h2>Bộ sưu tập sticker</h2><p>${S.stk < STICK.length ? `Bạn có ${S.stk} trên ${STICK.length} sticker. Đúng ngay lần đầu thêm ${EVERY - S.pts % EVERY} câu nữa là có sticker mới. Chơi xong mỗi trò cũng được tặng một cái.` : 'Bạn đã sưu tập đủ tất cả sticker!'}</p><div class="stks">${STICK.map((x, i) => i < S.stk ? `<figure>${sticker(i)}<figcaption>${x[0]}</figcaption></figure>` : '<figure class="lock"><span>?</span></figure>').join('')}</div></section>
  <section class="band ward"><div class="me">${cat('mung')}${capy('mung')}</div><div><h2>Tiệm thời trang</h2><p>Dùng xu để đổi váy áo, mũ, kính và cánh cho Mây và Bơ. Bạn đã có ${S.own.length} trên ${Object.keys(WEAR).length} món.</p><div class="row left0">${coins()}<a class="go" href="#tiem">Vào tiệm</a></div></div></section><p class="cre">Giọng đọc: Piper, giọng VAIS1000 (CC BY 4.0)</p>`;
}
const stopArt = id => ({
  b54: `${catArt({ head: 'murom' }, 'mung')}<g transform="translate(38 100) scale(.58)">${baoLua(4827).replace(/<\/?svg[^>]*>/g, '')}</g>`,
  b55: `${capyArt('mung', { back: 'balonui' })}<g transform="translate(26 104)"><path d="M0 48 30 0 54 32 64 18 88 48z" fill="#9fb7e8" stroke="#4a1f3d" stroke-width="2.500"/><path d="M30 0 20 16l10-4 9 6 3-4z" fill="#fff"/></g>`,
  b56: `${catArt({ head: 'muthuyen' }, 'mung')}<g transform="translate(26 112)"><rect x="16" y="-10" width="26" height="18" fill="#ffd06b"/><rect x="44" y="-10" width="26" height="18" fill="#94dccd"/><path d="M0 8H88L74 36H14z" fill="#d6266f"/>${T(44, 23, '× 3', 'font-size="18" font-weight="800" fill="#fff"')}</g>`,
  b57: `${capyArt('mung')}<g transform="translate(36 102) scale(.56)">${hopK('6 408', ': 2').replace(/<\/?svg[^>]*>/g, '')}</g>`,
  b58: `${catArt({ head: 'antenna' }, 'mung')}<g transform="translate(40 98) scale(.54)">${robot().replace(/<\/?svg[^>]*>/g, '')}</g>`,
  b45: `${capyArt()}<g transform="translate(34 112)"><rect width="72" height="40" rx="6" fill="#ff8fb8"/><rect width="72" height="12" rx="6" fill="#fff"/>${T(36, 27, '1 000', 'font-size="18" font-weight="800" fill="#4a1f3d"')}</g>`,
  b46: `${catArt('', 'mung')}<g transform="translate(70 104)"><circle r="17" fill="#ffab3d"/>${T(0, 1, '&gt;', 'font-size="22" font-weight="800" fill="#4a1f3d"')}</g>`,
  b47: `${catArt('kinh')}<g transform="translate(36 110)"><rect width="68" height="40" rx="8" fill="#8fd6c9"/>${T(34, 21, 'XIV', 'font-size="22" font-weight="800" fill="#4a1f3d"')}</g>`,
  b48: `${capyArt('mung')}<g transform="translate(28 112)"><rect width="84" height="36" rx="8" fill="#c9a6f0"/><circle cx="20" cy="40" r="8" fill="#4a1f3d"/><circle cx="64" cy="40" r="8" fill="#4a1f3d"/>${T(42, 18, '1 730', 'font-size="18" font-weight="800" fill="#4a1f3d"')}</g>`,
  b50: `${catArt('', 'mung')}<g transform="translate(36 104)"><path d="M34 0 68 48H0z" fill="#ffe9b8" stroke="#7a4a2b" stroke-width="3"/>${[[34, 0], [17, 24], [0, 48], [23, 48], [46, 48], [68, 48], [51, 24]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5.500" fill="${['#ff5c9a', '#ffc93c', '#5fc0b2', '#a884dc'][i % 4]}"/>`).join('')}</g>`,
  b51: `${capyArt('mung')}<g transform="translate(24 116)"><path d="M0 0q23-10 46 0t46 0v34q-23 10-46 0t-46 0z" fill="#f0476a" stroke="#ffc93c" stroke-width="4"/>${T(46, 18, '1 cm²', 'font-size="20" font-weight="800" fill="#fff"')}</g>`,
  b53: `${catArt('', 'mung')}<g transform="translate(46 100)"><path d="M4 4h40v14q0 20-20 20T4 18z" fill="#ffc93c"/><path d="M4 8h-9q0 16 12 17M44 8h9q0 16-12 17" stroke="#e09f1c" stroke-width="4" fill="none"/><path d="M20 38h8v8h10v6H10v-6h10z" fill="#e09f1c"/><g transform="translate(24 18)">${st5(9, '#fff')}</g></g>`,
  b52: `${capyArt('vui', { head: 'rau' })}<g transform="translate(34 108)"><rect width="72" height="44" rx="5" fill="#94dccd" stroke="#4a1f3d" stroke-width="2.500"/><path d="M18 0v44M36 0v44M54 0v44M0 22h72" stroke="#4a1f3d" stroke-opacity=".5" stroke-width="2"/></g>`,
  b49: `${catArt('vuong', 'mung')}<g transform="translate(48 106) rotate(-8 22 22)"><rect width="44" height="44" rx="9" fill="#fff" stroke="#d6266f" stroke-width="3"/><circle cx="12" cy="12" r="4.500" fill="#d6266f"/><circle cx="22" cy="22" r="4.500" fill="#d6266f"/><circle cx="32" cy="32" r="4.500" fill="#d6266f"/></g>` })[id];
function heroArt() {
  const tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-8 0q6-50-4-90h22q-8 40 0 90z" fill="#8a5563"/><g fill="var(--tree)"><circle cx="-40" cy="-100" r="38"/><circle cx="0" cy="-130" r="48"/><circle cx="44" cy="-100" r="38"/><circle cx="4" cy="-88" r="40"/></g><g fill="var(--tree2)"><circle cx="-12" cy="-146" r="26"/><circle cx="-46" cy="-110" r="18"/><circle cx="34" cy="-116" r="18"/></g></g>`;
  const f1 = (x, y, r) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#ffab3d"/><path d="M${r * .6} ${-r * .8}a${r} ${r} 0 0 1 ${-r * 1.1} ${r * 1.7} ${r * 1.2} ${r * 1.2} 0 0 0 ${r * 1.1} ${-r * 1.7}z" fill="#ee8a1c"/><path d="M0 ${-r}q6-8 14-4-5 8-14 4z" fill="#5cae5f"/></g>`;
  return `<svg class="scene" viewBox="${innerWidth < 620 ? '600 -180 490 800' : '0 0 1200 620'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sky1)"/><stop offset="1" stop-color="var(--sky2)"/></linearGradient><linearGradient id="wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--w1)"/><stop offset="1" stop-color="var(--w2)"/></linearGradient></defs>
  <rect y="-200" width="1200" height="820" fill="url(#sk)"/>${NIGHT}<g class="far"><circle cx="930" cy="130" r="62" fill="var(--sun)"/></g><g class="far" fill="var(--cl)"><path d="M640 120a34 34 0 0 1 62-18 30 30 0 0 1 50 18z"/><path d="M1010 190a34 34 0 0 1 62-18 30 30 0 0 1 50 18z"/></g>
  <path d="M0 400Q180 250 380 350T800 310t400 60V620H0z" fill="var(--h1)"/><path d="M0 450Q240 340 520 420t680-30V620H0z" fill="var(--h2)"/>
  ${tree(1120, 440, 1.15)}${tree(560, 430, .7)}${tree(60, 450, .8)}
  <path d="M0 500q300-60 600-30t600-20V620H0z" fill="var(--h3)"/>
  <ellipse cx="840" cy="528" rx="350" ry="86" fill="var(--rock)"/><ellipse cx="840" cy="520" rx="322" ry="70" fill="url(#wt)"/><path d="M600 500q40-10 80 0M930 556q50-10 100 0M700 566q30-8 60 0" stroke="#fff" stroke-width="5" opacity=".6" fill="none" stroke-linecap="round"/>
  <svg x="572" y="292" width="345" height="232" viewBox="-45 -14 230 155">${capyArt('mung', S.fit.capy)}</svg><svg x="786" y="300" width="328" height="226" viewBox="-45 -14 230 158">${catArt(Object.keys(S.fit.cat).length ? S.fit.cat : 'dau')}</svg>
  <path d="M640 522q100-26 200-4t220-2v40H640z" fill="var(--w2)" opacity=".8"/>${f1(600, 530, 20)}${f1(1090, 520, 18)}${f1(790, 562, 22)}${f1(960, 548, 17)}
  <g fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"><path d="M610 430q-18-26 0-50t0-50"/><path d="M1080 430q-18-26 0-50t0-50"/></g>
  <g fill="var(--rock)"><ellipse cx="520" cy="560" rx="50" ry="26"/><ellipse cx="1170" cy="556" rx="56" ry="28"/></g></svg>`;
}

function shell(l, part, body = '') {
  const s = st(l.id); document.title = `Bài ${l.so} - Toán 3 cùng Mây và Bơ`;
  document.body.classList.toggle('hocp', part === 'hoc' || part === 'choi'); main.innerHTML = `<header class="lh"><a href="#home" class="back">Về bản đồ</a><h1>Bài ${l.so}. ${l.ten}</h1><small class="tr">Sách giáo khoa trang ${l.sgk}</small></header><nav class="steps">${PARTS.map(([k, t]) => { const d = k === 'hoc' && l.phan ? nextPh(l) < 0 : k === 'tap' ? learned(l) === l.dang.length : k === 'choi' ? s.game : s[k]; return `<a href="#${l.id}-${k}" ${k === part ? 'aria-current="page"' : ''}>${heart(d)}<span>${tab(l, k, t)}</span></a>`; }).join('')}</nav><section class="panel">${body}</section>`;
  return main.querySelector('.panel');
}
const doneCard = (title, text, links, mood = 'mung') => `<div class="end">${cat(mood)}<h2>${title}</h2><p>${text}</p><div class="row">${links}</div></div>`;

function vNho(l) {
  const p = shell(l, 'nho', `<h2>Trước khi học, mình nhớ lại nhé</h2><div class="nhot n${l.nho.the().length}">${l.nho.the().map(([h, t]) => `<div><div class="nhoh">${h}</div><p>${nb(t)}</p></div>`).join('')}</div><div class="row"><button type="button" class="go">Làm thử ${l.nho.hoi.length} câu</button><a class="ghostb" href="#${l.id}-hoc">Tôi nhớ rồi</a></div>`);
  p.querySelector('.go').onclick = () => { Dong?.bat(l, 'Nhớ lại'); run(p, l.nho.hoi, 0, r => { Dong?.ket(); st(l.id).nho = 1; save(); p.innerHTML = r < 2 ? doneCard('Mình ôn thêm một chút nhé', l.nho.loi, `<button type="button" class="go" id="again">Ôn lại</button><a class="ghostb" href="#${l.id}-hoc">Học bài mới</a>`, 'vui') : doneCard('Bạn nhớ bài tốt lắm!', 'Giờ mình học kiến thức mới.', `<a class="go" href="#${l.id}-hoc">${tab(l, 'hoc', 'Xem cách làm')}</a>`); const a = p.querySelector('#again'); if (a) a.onclick = () => vNho(l); }); };
}
// Làm lần lượt các câu, không câu nào giống nhau; câu sai được hỏi lại một câu cùng ý ở cuối
function run(p, gens, retry, end, onEach) {
  const had = new Set(), list = gens.map((g, i) => ({ g, i, k: 0 })); let at = 0, right = 0;
  const go = () => {
    let q; while (at < list.length && !(q = fresh(list[at].g, had))) list.splice(at, 1);
    if (at === list.length) { save(); return end(right, gens.length); }
    p.innerHTML = `<div class="walk">${worldSvg(location.hash.slice(1, 4), '0 440 1200 260', 'walkart', 'xMidYMax slice')}<span class="goal">${heart(1)}</span><span class="walker" style="left:${at / list.length * 86}%">${cat()}</span></div><div class="prog" role="img" aria-label="Câu ${at + 1} trên ${list.length}">${list.map((x, i) => `<i class="${i < at ? (x.ok ? 'ok' : 'no') : i === at ? 'cur' : ''}"></i>`).join('')}</div><p class="nth">Câu ${at + 1} trên ${list.length}${list[at].k ? ', làm lại một câu tương tự' : ''}</p><div class="qh"></div>`;
    p.querySelector('.qh').addEventListener('right', () => { const w = p.querySelector('.walker'); w.style.left = (at + 1) / list.length * 86 + '%'; w.classList.add('hop'); });
    renderQ(p.querySelector('.qh'), q, ok => { const c = list[at]; c.ok = ok; if (ok && !c.k) right++; if (!c.k) { onEach?.(c.i, ok); Dong?.cau(ok); } if (!ok && c.k < retry) list.push({ ...c, k: c.k + 1 }); at++; go(); scrollTo({ top: 0 }); }, at === list.length - 1 ? 'Tiếp tục' : 'Câu tiếp theo');
  };
  go();
}
// Phần "Xem cách làm": mỗi trang là một cảnh truyện. Chạm vào đồ vật trong cảnh ([data-tap]) thì lời thoại đổi theo
function vPhan(l) {
  const s = st(l.id), n = nextPh(l), p = shell(l, 'hoc', `<h2>Học từng phần nhỏ</h2><p class="lead">Mỗi phần xem vài cảnh rồi luyện tập ngay cho nhớ. Xong phần này mới sang phần sau.</p><div class="forms phs">${l.phan.map((x, i) => `<button type="button" data-p="${i}" class="${i === n ? 'now' : ''}"><b><em>${i + 1}</em>${x.ten}</b><span class="fx"><i>${!seen(l, i) ? 'Xem cách làm rồi luyện' : s.d2[i] ? 'Học lại hoặc luyện thêm' : 'Đã xem, chưa luyện'}</i><span role="img" aria-label="${s.d2[i] || 0} trên 3 tim">${times(MASTER, k => heart(k < (s.d2[i] || 0))).join('')}</span></span></button>`).join('')}</div>${n < 0 ? `<div class="row"><a class="go" href="#${l.id}-tap">Ôn tập cả bài</a><a class="ghostb" href="#${l.id}-choi">Chơi trò chơi</a></div>` : ''}`);
  p.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { location.hash = `${l.id}-hoc-${+b.dataset.p + 1}`; });
}
function vHoc(l, ph) {
  const P = l.phan?.[ph], src = P ? P.hoc : l.hoc; if (l.phan && !P) return vPhan(l);
  let F = src(), i = 0;
  const p = shell(l, 'hoc'); p.classList.add('tale');
  const say = (h, end) => bubble(p.querySelector('.bub'), h, end);
  const draw = () => {
    const last = i === F.length, F1 = F[i];
    p.innerHTML = (P ? `<p class="phn">Phần ${ph + 1} trên ${l.phan.length}. ${P.ten}</p>` : '') + (last ? `<div class="end">${capy('mung')}<h2>Điều cần nhớ</h2><p class="rulebox">${nb(P ? P.nho : l.nhoky)}</p><div class="pic">${P ? P.pic() : NHO[l.id]()}</div><div class="row">${P ? '<button type="button" class="go" id="lt">Luyện tập phần này</button>' : `<a class="go" href="#${l.id}-tap">Luyện tập ngay</a>`}<button type="button" class="ghostb" id="ex">Xem ví dụ khác</button></div></div>`
      : `<div class="act" data-k="0">${worldSvg(l.id, '0 200 1200 600', 'actart', 'xMidYMax slice')}<div class="prop">${F1.h}</div><div class="talk">${F1.who === 'cat' ? cat() : capy()}<p class="bub" aria-live="polite"></p></div></div><div class="row"><button type="button" class="ghostb" id="pv" ${i ? '' : 'disabled'}>Trước</button><span class="cnt" role="img" aria-label="Trang ${i + 1} trên ${F.length}">${F.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</span><button type="button" class="go" id="nx">Tiếp</button></div>`);
    const on = (s, h) => { const b = p.querySelector(s); if (b) b.onclick = h; };
    on('#pv', () => { i--; draw(); }); on('#nx', () => { i++; if (i === F.length) { const s = st(l.id); if (P) (s.ph ??= {})[ph] = 1; if (!P || l.phan.every((_, k) => seen(l, k))) s.hoc = 1; save(); snd('end'); } draw(); scrollTo({ top: 0, behavior: 'smooth' }); }); on('#ex', () => { F = src(); i = 0; draw(); }); on('#lt', () => { p.classList.remove('tale'); playDang(l, () => l.dang[ph].y, ph, ph); });
    if (last) return;
    say(F1.say); const act = p.querySelector('.act'), T1 = [...act.querySelectorAll('[data-tap]')], cute = () => act.querySelector('.talk .pet').outerHTML = F1.who === 'cat' ? cat('mung') : capy('mung');
    act.querySelector('.talk').insertAdjacentHTML('beforeend', VOICE.btn()); VOICE.wire(act);
    // mời chạm: món tiếp theo nhún nhảy
    const nudge = () => { if (F1.quiet) return; T1.forEach(e => e.classList.remove('nudge')); T1.find(e => !e.classList.contains('on') && (!F1.seq || +e.dataset.tap === +act.dataset.k))?.classList.add('nudge'); }; nudge();
    T1.forEach(e => {
      const tap = () => {
        const k = +e.dataset.tap, n = +act.dataset.k, was = e.classList.contains('on');
        if (!was && F1.seq && k !== n) { e.classList.remove('shake'); void e.getBoundingClientRect(); e.classList.add('shake'); snd('no'); say(F1.no || 'Chưa đến lượt này đâu. Bạn chạm vào chỗ đang nhún nhảy nhé.'); return; }
        const line = typeof F1.tp === 'function' ? F1.tp(k, was ? n : n + 1) : F1.tp[k];
        if (was) return say(line);
        e.classList.add('on'); act.dataset.k = n + 1; act.classList.add('s' + (n + 1)); snd('tap'); F1.on?.(act, k, e);
        const all = n + 1 === T1.length; say(line, all && F1.end); nudge();
        if (all) { act.classList.add('all'); cute(); snd('win'); if (!CALM.matches) burst(act.querySelector('.prop')); }
      };
      e.onclick = tap; if (e.tagName !== 'BUTTON') { e.setAttribute('role', 'button'); e.setAttribute('tabindex', 0); e.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tap(); } }; }
    });
  };
  draw();
}
const HEARTS = r => r >= .9 ? 3 : r >= .7 ? 2 : r >= .5 ? 1 : 0;
// Luyện một lượt. ph: đang luyện trong "Học từng phần" nên xong thì sang phần sau
function playDang(l, gens, i, ph) {
  const s = st(l.id), part = ph >= 0 ? 'hoc' : 'tap'; scrollTo(0, 0); Dong?.bat(l, i >= 0 ? l.dang[i].ten : 'Luyện trộn');
  run(main.querySelector('.panel'), gens(), 1, (r, n) => {
    Dong?.ket();
    snd('end'); if (r === n) hearts(); const h = HEARTS(r / n), up = i >= 0 && h > (s.d2[i] || 0); if (i >= 0) { s.d2[i] = Math.max(s.d2[i] || 0, h); save(); }
    const btn = (id, t, c = 'ghostb') => `<button type="button" class="${c}" id="${id}">${t}</button>`, nx = l.dang.findIndex((_, k) => (s.d2[k] || 0) < MASTER), more = ph + 1 < l.phan?.length;
    const links = part === 'hoc' ? (h >= 2 ? (more ? btn('np', `Sang phần ${ph + 2}`, 'go') : `<a class="go" href="#${l.id}-choi">Chơi trò chơi</a>`) + btn('ag', 'Luyện lượt nữa') : btn('rv', 'Xem lại cách làm', 'go') + btn('ag', 'Luyện lượt nữa') + (more ? btn('np', `Sang phần ${ph + 2}`) : '')) + `${btn('ls', 'Các phần của bài')}`
      : `${nx >= 0 && nx !== i ? btn('nd', 'Dạng tiếp theo', 'go') + btn('ag', 'Luyện lượt nữa') : btn('ag', 'Luyện lượt nữa', 'go')}<a class="ghostb" href="#${l.id}-choi">Chơi trò chơi</a>${btn('ls', 'Các dạng bài')}`;
    shell(l, part, doneCard(`Đúng ngay lần đầu ${r} trên ${n} câu`, r === n ? 'Bạn làm rất chắc tay!' : part === 'hoc' && h < 2 ? 'Phần này hơi khó. Mình xem lại cách làm rồi luyện tiếp nhé.' : up ? 'Bạn đã có thêm trái tim cho dạng này.' : 'Luyện thêm một lượt với các câu mới để vững hơn nhé.', links));
    const on = (id, f) => { const b = main.querySelector(id); if (b) b.onclick = f; };
    on('#ag', () => playDang(l, gens, i, ph)); on('#nd', () => playDang(l, () => l.dang[nx].y, nx)); on('#np', () => { location.hash = `${l.id}-hoc-${ph + 2}`; }); on('#rv', () => vHoc(l, ph)); on('#ls', () => { if (part === 'hoc') location.hash = l.id + '-hoc'; else vTap(l); });
  });
}
function vTap(l) {
  const s = st(l.id);
  const p = shell(l, 'tap', `<h2>${l.dang.length} dạng bài của bài ${l.so}</h2><p class="lead">Mỗi dạng có nhiều câu, câu nào cũng khác nhau. Đúng gần hết ngay lần đầu thì được 3 trái tim. Câu nào chưa biết làm, bạn bấm "Gợi ý cách làm".</p><div class="forms">${l.dang.map((d, i) => `<button type="button" data-f="${i}"><b>${d.ten}</b><small>${d.mo}</small><span class="fx"><i>${d.y.length} câu</i><span role="img" aria-label="${s.d2[i] || 0} trên 3 tim">${times(MASTER, k => heart(k < (s.d2[i] || 0))).join('')}</span></span></button>`).join('')}</div><div class="row"><button type="button" class="ghostb" id="mix">Luyện trộn cả ${l.dang.length} dạng</button></div>`);
  const play = (gens, i) => playDang(l, gens, i);
  p.querySelector('#mix').onclick = () => play(() => l.dang.flatMap(d => shuffle(d.y).slice(0, 4)), -1);
  p.querySelectorAll('[data-f]').forEach(b => { const i = +b.dataset.f; b.onclick = () => play(() => l.dang[i].y, i); });
}
// Tranh bìa của mỗi trò chơi
const COVER = {
  b54: () => `<div class="cover">${friend('gau')}${baoLua(2729)}${baoLua(4827)}${demen()}</div>`, b55: () => `<div class="cover">${friend('tho')}${bienNui(3143)}${friend('ech')}</div>`, b56: () => `<div class="cover">${friend('heo')}${sung(1225, 'thùng')}${sung(3050, 'lít', '#94dccd')}</div>`,
  b57: () => `<div class="cover">${friend('ga')}${hopK(1275)}${hopK(425, 'viên', '#94dccd')}${friend('gau')}</div>`, b58: () => `<div class="cover">${robot('fr')}${theV('4 300 g')}${robot('fr')}</div>`,
  b45: () => `<div class="cover">${[3, 2, 1, 0].map(thing).join('')}</div>`, b46: () => `<div class="cover">${croc('R')}${yuzu}</div>`, b47: () => `<div class="cover">${castle()}</div>`,
  b48: () => `<div class="wagons"><svg viewBox="0 0 104 92" class="eng" aria-hidden="true">${engine}</svg>${['tho', 'gau', 'ech', 'heo'].map(k => `<i>${friend(k)}</i>`).join('')}</div>`, b50: () => `<div class="solp cov">${pg(STAR, times(10, () => ''), { c: '#ffe08a' })}</div>`, b51: () => `<div class="cover">${friend('ech')}<span class="solp cov">${paper(4, 3, [{ c: box(3, 2, .5, .5), col: '#f0476a' }])}</span>${friend('ga')}</div>`, b53: () => `<div class="cover">${ant()}${lady()}${ant('fr queen')}${lady()}</div>`,
  b52: () => `<div class="cover">${ant()}${shroom()}${ant('fr', '#8a6fc9')}${shroom('#ff9d2e')}</div>`, b49: () => `<div class="cover">${LOST[0][1]()}${['ga', 'truc', 'heo'].map(k => friend(k)).join('')}</div>`,
};
function vChoi(l) {
  const s = st(l.id), p = shell(l, 'choi', `<div class="act intro">${worldSvg(l.id, '0 200 1200 600', 'actart', 'xMidYMax slice')}<div class="prop"><h2>${l.game.ten}</h2>${COVER[l.id]()}${stars(s.game)}</div><div class="talk">${l.so % 2 ? capy('mung') : cat('mung')}<p class="bub"></p>${VOICE.btn()}</div></div><div class="row"><button type="button" class="go bigo">Chơi</button></div>`); p.classList.add('tale'); bubble(p.querySelector('.bub'), l.game.loi); VOICE.wire(p);
  p.querySelector('.go').onclick = () => { p.classList.add('play', 'tale'); Dong?.bat(l, 'Trò chơi: ' + l.game.ten); l.game.run(p, (n, msg) => {
    Dong?.ket({ dung: '', tong: '', phut: '', ghi: `${n} sao` });
    const first = !s.game; s.game = Math.max(s.game, n); const xu = n * 3; S.xu += xu; if (!S.own.includes(l.wear)) { S.own.push(l.wear); S.fit.cat[WEAR[l.wear][1]] = l.wear; } save(); giveSticker(); snd('end'); hearts(); if (n === 3) fireworks(); const nx = LESSONS[LESSONS.indexOf(l) + 1];
    const q = shell(l, 'choi', `<div class="end">${cat('mung')}<h2>${msg || ['', 'Bạn đã hoàn thành!', 'Giỏi lắm!', 'Xuất sắc!'][n]}</h2>${stars(n)}<p class="plus big1">${coin}+${xu} xu</p><p>${first ? `Mây được tặng ${WEAR[l.wear][0].toLowerCase()} và đang mặc thử.` : n < 3 ? 'Sai ít hơn 2 lần sẽ được 3 sao.' : 'Bạn đạt đủ 3 sao.'}</p><div class="row">${nx ? `<a class="go" href="#${nx.id}-nho">Sang bài ${nx.so}</a>` : '<a class="go" href="#home">Về bản đồ</a>'}<button type="button" class="ghostb" id="ag">Chơi lại</button><a class="ghostb" href="#tiem">Tiệm thời trang</a></div></div>`);
    q.querySelector('#ag').onclick = () => vChoi(l); }); };
}

function route() {
  KEYS = null; streak = 0; Dong?.bo(); const [id, part, sub] = location.hash.slice(1).split('-'), l = LESSONS.find(x => x.id === id);
  document.body.className = l ? 'in ' + l.id : ''; setBg(l?.id || (id === 'tiem' ? 'b45' : '')); const pt = l && (part || nextPart(l)); VOICE.stop(); Music.set(pt === 'choi' || id === 'tiem' ? 'choi' : 'hoc', pt === 'hoc' ? .55 : 1); if (id === 'tiem') { document.body.className = 'in'; vShop(); } else if (!l) home(); else ({ nho: vNho, hoc: vHoc, tap: vTap, choi: vChoi })[part || nextPart(l)](l, sub - 1);
  scrollTo(0, 0);
}
const mb = document.getElementById('mute'), mu = document.getElementById('music');
const md = () => { mb.setAttribute('aria-pressed', !MUTE); mu.setAttribute('aria-pressed', S.music); };
// Ngày và đêm: theo máy cho đến khi học sinh tự chọn
const dn = document.getElementById('mode'), root = document.documentElement, dark = () => S.mode ? S.mode === 'dark' : root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const mode = () => { if (S.mode) root.dataset.mode = S.mode; const d = dark(); dn.querySelector('span').textContent = d ? 'Đêm' : 'Ngày'; dn.classList.toggle('night', d); dn.setAttribute('aria-label', d ? 'Đang là ban đêm, chạm để đổi sang ban ngày' : 'Đang là ban ngày, chạm để đổi sang ban đêm'); };
dn.onclick = () => { S.mode = dark() ? 'light' : 'dark'; save(); mode(); }; mode();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', mode); new MutationObserver(mode).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
// Bật tiếng thì phát thử ngay; trên iPhone, iPad nhắc thêm chỗ hay làm mất tiếng
const tryIt = what => { wake(); snd('end'); toast(`<div><b>Đã bật ${what}</b><p>${IOS ? 'Chưa nghe thấy? Bạn tăng âm lượng và tắt chế độ im lặng của máy nhé.' : 'Chưa nghe thấy? Bạn tăng âm lượng của máy nhé.'}</p></div>`); };
mb.onclick = () => { MUTE = S.mute = !MUTE; save(); md(); if (!MUTE) tryIt('tiếng'); }; mu.onclick = () => { S.music = !S.music; save(); if (S.music) wake(); Music.toggle(S.music); md(); if (S.music) tryIt('nhạc nền'); }; md(); Music.toggle(S.music);
addEventListener('hashchange', route); if (Dong) Dong.mo().then(route); else route();
