// Các kiểu câu hỏi: chọn, gõ số, kéo thả, chọn nhiều ô, xếp thẻ số
// q = { t, ask, pic, hint, why, ... }
const ch = (ask, right, wrong, o = {}) => ({ t: 'ch', ask, opts: shuffle([[right, 1], ...uniq(wrong.map(String)).filter(w => w !== String(right)).slice(0, 3).map(w => [w, 0])]), ...o });
const tf = (ask, ok, o = {}) => ({ t: 'ch', ask, opts: [['Đúng', ok ? 1 : 0], ['Sai', ok ? 0 : 1]], ...o });
const cmp = (a, b, la = f(a), lb = f(b), o = {}) => ({ t: 'ch', sign: 1, ask: 'Chọn dấu thích hợp điền vào ô trống.', pic: `<div class="big">${la} <mark>?</mark> ${lb}</div>`, opts: ['>', '<', '='].map(s => [s, s === (a > b ? '>' : a < b ? '<' : '=') ? 1 : 0]), ...o });
const fill = (ask, tpl, o = {}) => ({ t: 'fill', ask, tpl, ...o });          // [[số]] là ô trống
const multi = (ask, opts, o = {}) => ({ t: 'multi', ask, opts, ...o });       // opts: [nhãn, đúng]
const mat = (ask, pairs, o = {}) => ({ t: 'drop', ask, items: shuffle(pairs.map((p, i) => ({ h: p[0], z: i }))), zones: pairs.map(p => ({ h: p[1] })), cap: 1, ...o });
const ord = (ask, labels, sign = '<', o = {}) => ({ t: 'drop', seq: sign, ask, items: shuffle(labels.map((h, i) => ({ h, z: i }))), zones: labels.map(() => ({ h: '' })), cap: 1, ...o });
const build = (ask, n, o = {}) => ({ t: 'build', ask, n, ...o });

// Dấu vết của một câu hỏi, để không ra hai câu y hệt nhau. Câu so sánh nhiều số thì tính cả các lựa chọn
const plain = h => String(h ?? '').replace(/rotate\((\d+) 100/g, '>$1 <').replace(/<[^>]*>/g, ' ').replace(/\[\[|\]\]/g, '');
const words = h => plain(h).split(/[ \n]+/).filter(Boolean).sort().join(' ');
const sigOf = q => { const more = q.t === 'drop' ? [...q.items, ...q.zones].map(x => x.h) : q.opts && !q.pic && !/\d|<b>[IVX]+</.test(q.ask) ? q.opts.map(o => o[0]) : []; return [q.t === 'ch' || q.t === 'multi' ? 'c' : q.t, plain(q.ask), q.sig || words([q.pic, q.tpl, ...more].join(' '))].join('|'); };
// Sinh câu mới: không trùng câu nào trong lượt này, và tránh các câu đã gặp ở những lượt trước nếu còn câu khác
function fresh(g, had) {
  const old = window.SEEN || []; let q, k;
  for (let i = 0; i < 80; i++) { q = g(); k = sigOf(q); if (!had.has(k) && (i > 50 || !old.includes(k))) { had.add(k); window.onAsk?.(k); return q; } }
  return null;
}
const freshAny = (pool, had) => { let q; do q = fresh(pick(pool), had); while (!q); return q; };

let KEYS = null; // ô đang nhận phím
document.addEventListener('keydown', e => {
  if (!KEYS || !document.body.contains(KEYS.el) || e.ctrlKey || e.metaKey) return;
  if (/^\d$/.test(e.key)) KEYS.key(e.key); else if (KEYS.rom && /^[ivx]$/i.test(e.key)) KEYS.key(e.key.toUpperCase()); else if (e.key === 'Backspace') KEYS.key('x'); else if (e.key === 'Enter' && !e.target.closest?.('button')) KEYS.enter?.(); else return;
  e.preventDefault();
});

// Kéo thả dùng chung cho chuột và cảm ứng; chạm cũng được
function dragify(root, { drop, tap }) {
  root.addEventListener('pointerdown', e => {
    const el = e.target.closest('[data-d]'); if (!el || el.disabled || e.button) return;
    const sx = e.clientX, sy = e.clientY; let g = null;
    const mv = ev => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!g && Math.hypot(dx, dy) > 7) { const r = el.getBoundingClientRect(); g = el.cloneNode(true); g.removeAttribute('data-d'); g.classList.add('ghost'); Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.append(g); el.classList.add('lift'); }
      if (g) { g.style.transform = `translate(${dx}px,${dy}px) rotate(-3deg)`; root.querySelectorAll('.over').forEach(z => z.classList.remove('over')); document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-z]')?.classList.add('over'); }
    };
    const up = ev => {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      root.querySelectorAll('.over').forEach(z => z.classList.remove('over')); el.classList.remove('lift');
      if (g) { g.remove(); const z = ev.type === 'pointerup' && document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-z]'); el.dataset.moved = 1; setTimeout(() => delete el.dataset.moved, 60); if (z && root.contains(z)) drop(el, z); }
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  root.addEventListener('click', e => { const el = e.target.closest('[data-d]'); if (el && !el.dataset.moved) { e.stopPropagation(); tap(el, e); } });
}

const W = {
  ch(q, el, api) {
    el.innerHTML = `<div class="opts ${q.sign ? 'sign' : ''} ${q.opts.some(o => String(o[0]).length > 16) ? 'wide' : ''}">${q.opts.map((o, i) => `<button type="button" data-i="${i}">${o[0]}</button>`).join('')}</div>`;
    const bs = [...el.querySelectorAll('button')];
    bs.forEach((b, i) => b.onclick = () => { b.classList.add(q.opts[i][1] ? 'ok' : 'no'); if (!q.opts[i][1]) b.disabled = true; api.answer(!!q.opts[i][1]); });
    return { live: true, reveal() { bs.forEach((b, i) => { b.disabled = true; if (q.opts[i][1]) b.classList.add('ok'); }); } };
  },
  multi(q, el) {
    el.innerHTML = `<div class="opts">${q.opts.map((o, i) => `<button type="button" aria-pressed="false" data-i="${i}">${o[0]}</button>`).join('')}</div>`;
    const bs = [...el.querySelectorAll('button')], on = b => b.getAttribute('aria-pressed') === 'true';
    bs.forEach(b => b.onclick = () => b.setAttribute('aria-pressed', !on(b)));
    return { check: () => bs.some(on) ? bs.every((b, i) => on(b) === !!q.opts[i][1]) : null, reveal() { bs.forEach((b, i) => { b.disabled = true; b.classList.toggle('ok', !!q.opts[i][1]); b.setAttribute('aria-pressed', !!q.opts[i][1]); }); } };
  },
  fill(q, el, api) {
    const ans = []; el.innerHTML = `<div class="tpl">${q.tpl.replace(/\[\[(\d+)\]\]/g, (_, a) => { ans.push(a); return `<button type="button" class="bl" data-b="${ans.length - 1}" aria-label="Ô trống ${ans.length}"></button>`; })}</div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}<button type="button" data-k="x" class="del">Xoá</button></div>`;
    const bl = [...el.querySelectorAll('.bl')], v = ans.map(() => ''); let cur = 0, done = false;
    const draw = () => bl.forEach((b, i) => { b.textContent = v[i] ? f(v[i]) : ''; b.classList.toggle('cur', i === cur && !done); });
    const key = k => { if (done) return; bl[cur].classList.remove('no'); if (k === 'x') { if (!v[cur] && cur) cur--; v[cur] = v[cur].slice(0, -1); } else if (v[cur].length < 6) v[cur] += k; draw(); };
    bl.forEach((b, i) => b.onclick = () => { cur = i; draw(); });
    el.querySelector('.keys').onclick = e => { const k = e.target.dataset.k; if (k) key(k); };
    KEYS = { el, key, enter() { const e = v.findIndex(x => !x); if (e >= 0 && v[cur]) { cur = e; draw(); } else api.check(); } }; draw();
    return { check() { const e = v.findIndex(x => !x); if (e >= 0) { cur = e; draw(); return null; } let ok = true, first = -1; const doi = (q.doi || []).filter(g => g.map(i => +v[i]).sort().join() === g.map(i => +ans[i]).sort().join()).flat(); bl.forEach((b, i) => { const r = doi.includes(i) || +v[i] === +ans[i]; b.classList.toggle('no', !r); b.classList.toggle('ok', r); if (!r) { ok = false; if (first < 0) first = i; } }); if (first >= 0) { cur = first; v[first] = ''; setTimeout(draw, 500); } return ok; },
      reveal() { done = true; ans.forEach((a, i) => v[i] = a); draw(); bl.forEach(b => { b.disabled = true; b.classList.remove('no'); b.classList.add('ok'); }); el.querySelector('.keys').remove(); } };
  },
  rom(q, el, api) { // ghép số La Mã bằng ba phím I, V, X
    el.innerHTML = `<div class="tpl"><output class="bl cur rbl" aria-label="Số La Mã bạn đang viết"></output></div><div class="keys rkeys">${['I', 'V', 'X'].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}<button type="button" data-k="x" class="del">Xoá</button></div>`;
    const b = el.querySelector('.bl'); let v = '', done = false;
    const key = k => { if (done || (k !== 'x' && !/[IVX]/.test(k))) return; b.classList.remove('no'); v = k === 'x' ? v.slice(0, -1) : v.length < 6 ? v + k : v; b.textContent = v; if (k !== 'x') snd('tap'); };
    el.querySelector('.keys').onclick = e => { const k = e.target.dataset.k; if (k) key(k); };
    KEYS = { el, key, rom: 1, enter: () => api.check() };
    return { check() { if (!v) return null; const ok = v === q.n; b.classList.toggle('no', !ok); b.classList.toggle('ok', ok); return ok; }, reveal() { done = true; b.textContent = q.n; b.classList.remove('no', 'cur'); b.classList.add('ok'); el.querySelector('.keys').remove(); } };
  },
  drop(q, el, api) {
    const it = (x, i) => `<button type="button" class="it" data-d="${i}">${x.h}</button>`;
    el.innerHTML = `<div class="drop ${q.seq ? 'seq' : ''} ${q.skin || ''}"><div class="pool">${q.items.map(it).join('')}</div><div class="zones">${q.lead || ''}${q.zones.map((z, i) => (q.seq && i ? `<b class="sg">${q.seq}</b>` : '') + `<div class="z" data-z="${i}">${z.h ? `<div class="zl">${z.h}</div>` : ''}<div class="in"></div></div>`).join('')}${q.tail || ''}</div></div>`;
    const pool = el.querySelector('.pool'), zs = [...el.querySelectorAll('.z')], its = [...el.querySelectorAll('.it')]; let sel = null, left = its.length;
    const pickIt = i => { sel?.classList.remove('sel'); sel = sel === i ? null : i; sel?.classList.add('sel'); };
    const put = (i, z) => {
      if (sel) { sel.classList.remove('sel'); sel = null; }
      if (q.live) { const ok = q.items[i.dataset.d].z === +z.dataset.z; if (ok) { z.querySelector('.in').append(i); i.disabled = true; i.classList.add('ok'); snd('ok'); if (!--left) api.answer(true); } else { api.slip(q.items[i.dataset.d]); i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); } return; }
      const box = z.querySelector('.in'); if (q.cap === 1 && box.firstChild && box.firstChild !== i) { const o = box.firstChild, from = i.parentNode; from.append(o); }
      box.append(i); i.classList.remove('no');
    };
    dragify(el, { drop: put, tap(i) {
      const z = i.closest('.z');
      if (z) { if (sel && sel !== i) put(sel, z); else if (!q.live) pool.append(i); return; }
      if (q.seq) { const e = zs.find(z => !z.querySelector('.it')); if (e) put(i, e); } else pickIt(i);
    } });
    zs.forEach(z => z.onclick = () => { if (sel) put(sel, z); });
    const at = i => { const z = i.closest('.z'); return z ? +z.dataset.z : -1; };
    return { live: q.live, check() { if (its.some(i => at(i) < 0)) return null; let ok = true; its.forEach((i, k) => { const r = at(i) === q.items[k].z; i.classList.toggle('no', !r); i.classList.toggle('ok', r); if (!r) ok = false; }); return ok; },
      reveal() { its.forEach((i, k) => { zs[q.items[k].z].querySelector('.in').append(i); i.disabled = true; i.classList.remove('no'); i.classList.add('ok'); }); } };
  },
  build(q, el) {
    const L = Math.max(4, String(q.n).length), c = Array(L).fill(0), P = times(L, i => L - 1 - i);
    el.innerHTML = `<div class="bake"><div class="shelf">${P.map(p => `<button type="button" class="cake p${p}" data-d="${p}" aria-label="Thêm ${f(10 ** p)}">${f(10 ** p)}</button>`).join('')}</div><div class="tray" data-z="0" style="--n:${L}">${P.map(p => `<div><b>${cap(HANG[p])}</b><span data-p="${p}"></span></div>`).join('')}</div></div>`;
    let done = false;
    const draw = () => el.querySelectorAll('[data-p]').forEach(s => { const p = +s.dataset.p; s.innerHTML = times(c[p], () => `<button type="button" class="cake p${p}" data-rm="${p}" aria-label="Bớt ${f(10 ** p)}">${f(10 ** p)}</button>`).join(''); });
    const add = i => { const p = +i.dataset.d; if (!done && c[p] < 9) { c[p]++; snd('tap'); draw(); } };
    dragify(el, { drop: add, tap: add });
    el.querySelector('.tray').onclick = e => { const b = e.target.closest('[data-rm]'); if (b && !done) { c[+b.dataset.rm]--; draw(); } };
    return { check: () => c.some(x => x) ? c.reduce((s, x, p) => s + x * 10 ** p, 0) === q.n : null, reveal() { digs(q.n).reverse().forEach((d, p) => c[p] = d); c.fill(0, String(q.n).length); done = true; draw(); } };
  },
};

const PRAISE = ['Đúng rồi, giỏi quá!', 'Chính xác!', 'Tuyệt vời!', 'Bạn làm đúng rồi!'];
// Hiện một câu hỏi. done(đúngNgayLầnĐầu)
function renderQ(host, q, done, next = 'Câu tiếp theo') {
  let wrong = 0, over = false; KEYS = null; window.QNOW = q;
  host.innerHTML = `<div class="q"><div class="ask"><p>${q.ask}</p><button type="button" class="say">Đọc đề</button></div>${q.pic ? `<div class="pic">${q.pic}</div>` : ''}<div class="w"></div><div class="hintbox" id="hintbox" hidden></div><div class="fb" aria-live="polite"></div><div class="row"><button type="button" class="ghostb hint" aria-expanded="false" aria-controls="hintbox">Gợi ý cách làm</button><button type="button" class="go">Kiểm tra</button></div></div>`;
  const $ = s => host.querySelector(s), fb = $('.fb'), go = $('.go'), hb = $('.hint'), hx = $('.hintbox');
  const show = (k, pet, h) => { fb.className = 'fb ' + k; fb.innerHTML = `${pet}<div>${h}</div>`; };
  const finish = ok => { over = true; w.reveal(); hb.remove(); hx.hidden = true; go.hidden = false; go.textContent = next; go.onclick = () => done(ok && !wrong); go.focus({ preventScroll: true }); setTimeout(() => go.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60); };
  const api = {
    answer(ok) {
      if (over) return;
      if (ok) { snd('win'); const st = window.onRight?.(!wrong) || 0; show('good', cat('mung'), `<b>${st > 2 ? `${st} câu đúng liền nhau!` : pick(PRAISE)}</b>${wrong ? '' : `<span class="plus">${coin}+1 xu</span>`}${q.why ? `<p>${q.why}</p>` : ''}`); fb.insertAdjacentHTML('beforeend', sticker(R(0, STICK.length - 1), 'stk slam')); burst(fb); host.dispatchEvent(new CustomEvent('right')); finish(true); return; }
      wrong++; snd('no'); window.onWrong?.();
      if (wrong === 1 && !(q.t === 'ch' && q.opts.length === 2)) { show('try', capy(), '<b>Chưa đúng, bạn thử lại nhé.</b><p>Nếu cần, bấm "Gợi ý cách làm".</p>'); }
      else { show('try', capy(), `<b>Mình cùng xem cách làm nhé.</b><p>${q.why || q.hint}</p>`); finish(false); }
    },
    slip() { wrong++; snd('no'); show('try', capy(), '<b>Chưa đúng chỗ rồi.</b><p>Nếu cần, bấm "Gợi ý cách làm".</p>'); },
    check() { if (over) return go.click(); if (w.live) return; const r = w.check(); if (r === null) show('try', capy(), '<b>Bạn làm hết các ô rồi mới kiểm tra nhé.</b>'); else api.answer(r); },
  };
  const w = W[q.t](q, $('.w'), api);
  if (w.live) go.hidden = true; go.onclick = () => api.check();
  // Gợi ý chỉ hiện khi học sinh bấm; bấm lần nữa để ẩn
  hb.onclick = () => {
    if (!hx.innerHTML) { const h = q.hint.split('|'); hx.innerHTML = `${cat()}<div><b>Gợi ý cách làm</b>${h.length > 1 ? `<ol>${h.map(x => `<li>${x}</li>`).join('')}</ol>` : `<p>${h[0]}</p>`}${q.hp ? `<div class="pic">${q.hp()}</div>` : ''}</div>`; }
    hx.hidden = !hx.hidden; hb.setAttribute('aria-expanded', !hx.hidden); hb.textContent = hx.hidden ? 'Gợi ý cách làm' : 'Ẩn gợi ý'; if (!hx.hidden) hx.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  // câu hỏi cách đọc thì không đọc lộ số
  $('.say').onclick = () => { const a = $('.ask p').cloneNode(true); if (/đọc là gì|số mấy/.test(q.ask)) a.querySelectorAll('b').forEach(x => x.textContent = 'này'); const w = /:\s*$/.test(a.textContent) && $('.tpl .words'); VOICE.say(a.textContent + (w ? ' ' + w.textContent : '')); };
}

// ---- Âm thanh ----
// Máy (nhất là iPhone, iPad) chỉ cho phát tiếng sau một cú chạm, và có thể ngắt giữa chừng khi khoá máy, có cuộc gọi.
// Vì vậy lần chạm nào cũng gọi wake() để bật lại nếu đang bị tắt.
let AC, OUT, MUTE = false, hush, stuck = 0;
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
function newAC() {
  AC = new (window.AudioContext || window.webkitAudioContext)(); const c = AC, z = AC.createDynamicsCompressor(); OUT = AC.createGain(); OUT.gain.value = 1; OUT.connect(z).connect(AC.destination);
  c.onstatechange = () => { if (c === AC) window.onSound?.(); };
}
// iPhone gạt nút im lặng thì tắt cả tiếng của trang web, trừ khi trang báo là đang phát nhạc như một trình phát
function playback() {
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch { /* máy cũ */ }
  if (!IOS || document.hidden) return;
  if (!hush) { // đoạn âm thanh trống lặp lại, dành cho iOS cũ
    const n = 4000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0));
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
    hush = document.createElement('audio'); hush.setAttribute('playsinline', ''); hush.setAttribute('x-webkit-airplay', 'deny'); hush.loop = true; hush.src = 'data:audio/wav;base64,' + btoa(String.fromCharCode(...b));
  }
  if (hush.paused) hush.play()?.catch(() => {});
}
function wake() {
  if (MUTE && !window.S_music?.()) return;
  try {
    playback(); if (!AC) newAC();
    if (AC.state === 'running') { stuck = 0; return; }
    if (stuck++ > 2) { AC.close?.().catch(() => {}); newAC(); stuck = 0; } // đã thử vài lần mà máy không mở lại: tạo mới
    const s = AC.createBufferSource(); s.buffer = AC.createBuffer(1, 1, 22050); s.connect(AC.destination); s.start(0); AC.resume()?.catch(() => {});
  } catch { /* máy không phát được âm thanh */ }
}
['touchend', 'pointerup', 'click', 'keydown'].forEach(e => addEventListener(e, wake, { capture: true, passive: true }));
addEventListener('visibilitychange', () => { if (document.hidden) hush?.pause(); });
function snd(k) {
  if (MUTE) return; wake(); if (!AC) return;
  try { const N = { ok: [660, 880], win: [523, 659, 784], no: [260, 220], tap: [700], end: [523, 659, 784, 1047] }[k]; N.forEach((h, i) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .09; o.type = 'triangle'; o.frequency.value = h; g.gain.setValueAtTime(.32, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g).connect(OUT); o.start(t); o.stop(t + .22); }); } catch { /* máy không phát được âm thanh */ }
}
// Lời thoại trong bóng nói, dùng cho cả bài học và trò chơi
function bubble(b, h, end) { b.innerHTML = `<span>${nb(h)}</span>${end ? `<strong>${nb(end)}</strong>` : ''}`; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (VOICE.auto) VOICE.say(loiDoc(b)); }
// lời để đọc trong bóng nói: bỏ phần công thức viết gọn và số trang
function loiDoc(b) { const c = b.cloneNode(true); c.querySelectorAll('.gon,.sgk').forEach(x => x.remove()); return [...c.children].map(x => x.textContent.trim().replace(/([^.!?])$/, '$1.')).join(' ') || c.textContent; }
