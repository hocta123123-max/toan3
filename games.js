// Năm trò chơi của chủ đề 8, mỗi trò là một câu chuyện ngắn. Mỗi hàm nhận (khung, kếtThúc(sao, lời))
const gradeBy = e => e <= 1 ? 3 : e <= 4 ? 2 : 1;
const wait = ms => new Promise(r => setTimeout(r, CALM.matches ? 30 : ms));
const FNAME = { tho: 'Thỏ', gau: 'Gấu', ga: 'Gà', heo: 'Heo', truc: 'Trúc', ech: 'Ếch' };
// Khung chung: tiến độ, cảnh vẽ, nhân vật nói, nút gợi ý chỉ hiện chữ khi bấm
function gScene(host, id, { title, at, tot, prop, face, tools = '' }) {
  host.innerHTML = `<div class="gtop"><b>${title}</b><span class="gdots" role="img" aria-label="Chặng ${at + 1} trên ${tot}">${times(tot, i => `<i class="${i < at ? 'ok' : i === at ? 'cur' : ''}"></i>`).join('')}</span></div><div class="act game">${worldSvg(id, '0 200 1200 600', 'actart', 'xMidYMax slice')}<div class="prop">${prop}</div><div class="talk"><span class="face">${face()}</span><p class="bub" aria-live="polite"></p>${VOICE.btn()}</div></div><div class="row gtools"><button type="button" class="ghostb hint">Gợi ý cách làm</button>${tools}</div>`;
  const $ = s => host.querySelector(s), act = $('.act');
  const say = (h, end) => { const b = $('.bub'); if (!b) return; bubble(b, h, end); };
  const cheer = () => { const x = $('.face'); x.classList.remove('hop'); void x.offsetWidth; x.classList.add('hop'); };
  $('.hint').onclick = () => { say(`<b>Gợi ý:</b> ${g.hint}`); };
  VOICE.wire(act); $('.gtop').scrollIntoView({ block: 'start' }); // thấy trọn cảnh chơi trên màn hình nhỏ
  const g = { act, $, say, cheer, hint: '', here: () => document.body.contains(act) };
  return g;
}
// Cho một món bay đến đích
async function flyTo(el, to, scale = .5) {
  if (!el || !to || CALM.matches || !el.animate) return; const a = el.getBoundingClientRect(), b = to.getBoundingClientRect(), g = el.cloneNode(true);
  g.className += ' flyer'; Object.assign(g.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', transform: 'none' }); document.body.append(g);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  const m = g.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .5 - 70}px) scale(${(1 + scale) / 2 + .15})`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(${scale})` }], { duration: 560, easing: 'ease-in-out' });
  await Promise.race([m.finished.catch(() => 0), wait(700)]); g.remove();
}
const wobble = el => { el.classList.remove('shake'); void el.getBoundingClientRect(); el.classList.add('shake'); };

// ---- Bài 45: Tiệm bánh khai trương. Phục vụ mỗi khách thì tiệm được trang trí thêm ----
const DECO = ['<path d="M4 6q28 18 56 0" stroke="#7a4a2b" stroke-width="2.500" fill="none"/><path d="M8 9l8 18 6-14zM26 14l7 18 7-18zM44 13l6 14 7-18z" fill="#ff5c9a"/>', '<path d="M32 40q-5 10 2 20" stroke="#7a4a2b" stroke-width="2" fill="none"/><ellipse cx="32" cy="22" rx="16" ry="19" fill="#94dccd"/><ellipse cx="26" cy="14" rx="4" ry="6" fill="#fff" opacity=".7"/>', lantern(32, 34, 1), '<path d="M16 34h32l-5 26H21z" fill="#d98a4e"/>' + [[20, 24], [32, 16], [44, 24], [32, 30]].map(([x, y]) => `<g transform="translate(${x} ${y})">${times(5, i => `<circle cx="${(6 * Math.sin(i * 1.257)).toFixed(1)}" cy="${(6 * Math.cos(i * 1.257)).toFixed(1)}" r="5" fill="#ff8fb8"/>`).join('')}<circle r="4" fill="#ffd95c"/></g>`).join(''), '<path d="M32 4v8" stroke="#7a4a2b" stroke-width="3"/>' + `<g transform="translate(32 32) scale(2.4)"><path d="M0-9 2.600-3l6.400.6-4.800 4.300 1.400 6.300L0 4.900-5.600 8.200l1.400-6.300L-9-2.400l6.400-.6z" fill="#ffc93c"/></g>`, '<path d="M10 58h44V38H10z" fill="#ff8fb8"/><path d="M16 38h32V24H16z" fill="#fff0b8"/><path d="M10 40q6 9 11 0 6 9 11 0 6 9 11 0 6 9 11 0" fill="#fff"/><path d="M32 24V12" stroke="#5fc0b2" stroke-width="4"/><path d="M32 3q6 6 0 10-6-4 0-10z" fill="#ff9d2e"/>'];
function gBakery(host, end) {
  const TOT = 6, WHO = shuffle(Object.keys(FNAME)), D5 = () => R(1, 5), had = new Set(); let i = 0, bad = 0;
  const num = () => { let n; do n = +[D5(), pick([0, D5(), D5()]), R(0, 5), D5()].join(''); while (had.has(n)); had.add(n); return n; };
  const ORD = [
    () => { const n = num(); return [n, `Cho mình <b>${readNum(n)}</b> cái bánh nhé!`]; },
    () => { const n = num(); return [n, `Nhà mình có tiệc! Mình đặt <b>${f(n)}</b> cái bánh.`]; },
    () => { const n = num(); return [n, `Mình cần <b>${sumTxt(n)}</b> cái bánh.`]; },
    () => { const a = D5(), c = D5(), k = R(0, 2); return [a * 1000 + c * 10 ** k, `Mình lấy <b>${a} nghìn và ${c} ${HANG[k]}</b> thôi, đừng xếp thừa nhé!`]; },
    () => { const n = pick([num(), D5() * 1000 + D5() * 10, (D5() + 1) * 1000]); return [n, `Đố bạn nhé: số bánh mình cần là số <b>liền sau của ${f(n - 1)}</b>.`]; },
    () => { const n = D5() * 1000 + D5(); return [n, `Mình là khách cuối. Cho mình <b>${readNum(n)}</b> cái bánh!`]; }];
  const step = () => {
    if (i === TOT) return end(gradeBy(bad), 'Tiệm bánh khai trương thật vui!');
    const [n, txt] = ORD[i](), c = [0, 0, 0, 0]; let miss = 0, busy = false;
    const g = gScene(host, 'b45', { title: 'Tiệm bánh khai trương', at: i, tot: TOT, face: () => friend(WHO[i], 'fr big'), tools: '<button type="button" class="go">Giao bánh</button>',
      prop: `<div class="deco">${DECO.map((d, k) => `<svg viewBox="0 0 64 64" class="${k < i ? 'on' : ''}" aria-hidden="true">${d}</svg>`).join('')}</div><div class="tray2" data-z="0">${[3, 2, 1, 0].map(p => `<div class="tc"><small>${cap(HANG[p])}</small><span data-p="${p}"></span><em>0</em></div>`).join('')}</div><div class="shelf2">${[3, 2, 1, 0].map(p => `<button type="button" class="src" data-d="${p}" aria-label="Thêm ${NAMEP[p]}">${thing(p)}</button>`).join('')}</div>` });
    g.act.classList.add('walkin'); g.say(txt); g.hint = `Tách số bánh theo từng hàng: nghìn, trăm, chục, đơn vị. ${i === 4 ? 'Số liền sau thì thêm 1. ' : ''}Hàng nào không có thì để trống.`;
    const draw = () => { for (const s of host.querySelectorAll('[data-p]')) { const p = +s.dataset.p; s.innerHTML = times(c[p], () => `<button type="button" data-rm="${p}" aria-label="Bớt ${NAMEP[p]}">${thing(p)}</button>`).join(''); s.nextElementSibling.textContent = c[p]; } };
    const add = el => { const p = +el.dataset.d; if (busy || c[p] >= 9) return; c[p]++; snd('tap'); draw(); };
    dragify(g.$('.prop'), { drop: add, tap: add }); draw();
    g.$('.tray2').onclick = e => { const b = e.target.closest('[data-rm]'); if (b && !busy) { c[+b.dataset.rm]--; snd('tap'); draw(); } };
    g.$('.go').onclick = async () => {
      if (busy) return; const v = c.reduce((s, x, p) => s + x * 10 ** p, 0); if (!v) return g.say(`Khay còn trống. ${txt}`);
      if (v !== n) { if (!miss++) bad++; snd('no'); wobble(g.$('.tray2')); const k = [3, 2, 1, 0].find(p => c[p] !== Math.floor(n / 10 ** p) % 10); return g.say(`Khay đang có ${f(v)} cái, chưa đúng rồi. Bạn xem lại <b>hàng ${HANG[k]}</b> nhé.`, miss > 1 ? `Mình cần ${compo(n)}.` : ''); }
      busy = true; snd('win'); g.say(`Đúng <b>${f(n)}</b> cái bánh. Cảm ơn bạn!`); flyTo(g.$('.tray2'), g.$('.face'), .15); g.$('.tray2').classList.add('gone'); await wait(560); if (!g.here()) return;
      g.cheer(); burst(g.$('.face')); g.$('.deco').children[i].classList.add('on'); await wait(1500); if (!g.here()) return; i++; step();
    };
  };
  step();
}

// ---- Bài 46: Cá sấu Háu Ăn. Cho ăn đúng các quả quýt theo yêu cầu, cuối cùng xâu kẹo quýt ----
function gYuzu(host, end) {
  let round = 0, bad = 0, full = 0; const TOT = 5;
  const RULES = [
    () => { const x = R(30, 70) * 100; return [`số <b>lớn hơn ${f(x)}</b>`, n => n > x, n => cmpWhy(n, x), () => x + R(-1500, 1500)]; },
    () => { const x = R(30, 70) * 100 + 50; return [`số <b>bé hơn ${f(x)}</b>`, n => n < x, n => cmpWhy(n, x), () => pick([x + R(-300, 300), R(700, 999), x + R(-900, 900)])]; },
    () => { const p = R(1, 3), d = R(2, 8), g = 10 ** p; return [`số có <b>chữ số hàng ${HANG[p]} là ${d}</b>`, n => Math.floor(n / g) % 10 === d, n => `${f(n)} có chữ số hàng ${HANG[p]} là ${Math.floor(n / g) % 10}.`, () => { const a = [R(1, 9), R(0, 9), R(0, 9), R(0, 9)]; if (Math.random() < .5) a[3 - p] = d; else a[pick([0, 1, 2, 3].filter(k => k !== 3 - p))] = d; return +a.join(''); }]; },
    () => { const a = R(3, 6) * 1000, b = a + 1500; return [`số <b>lớn hơn ${f(a)} và bé hơn ${f(b)}</b>`, n => n > a && n < b, n => n <= a ? cmpWhy(n, a) : cmpWhy(n, b), () => a + R(-900, 2400)]; }];
  const HINT = ['Miệng cá sấu mở về phía số lớn hơn. So sánh từ hàng nghìn.', 'Số có ít chữ số hơn thì bé hơn. Cùng số chữ số thì so sánh từ hàng nghìn.', 'Đếm từ phải sang trái: đơn vị, chục, trăm, nghìn.', 'Số phải thoả mãn cả hai điều kiện. Bỏ các số quá bé, rồi bỏ các số quá lớn.', 'Tìm số bé nhất trong các quả còn lại.'];
  const crocArt = () => `<div class="hungry" style="--b:${1 + full * .012}">${croc('R')}</div>`;
  const next = async (g, h, e) => { round++; snd('win'); g.say(h, e); g.cheer(); burst(g.$('.hungry') || g.$('.skewer'), 18); await wait(2300); if (g.here()) go(); };
  const go = () => {
    if (round === TOT) return end(gradeBy(bad), 'Cá sấu no bụng và ngủ khò rồi!');
    if (round === 4) return skewer();
    const [txt, ok, why, gen] = RULES[round](), make = (k, t) => nums(k, () => { let n; do n = gen(); while (ok(n) !== t); return n; }), good = make(4, true), no = make(3, false); let left = 4;
    const g = gScene(host, 'b46', { title: 'Cá sấu Háu Ăn', at: round, tot: TOT, face: () => capy('vui'), prop: `<p class="wish">Tớ thích ${txt}!</p><div class="river">${shuffle([...good, ...no]).map(n => `<button type="button" class="yz" data-n="${n}">${yuzu}<b>${f(n)}</b></button>`).join('')}</div><div class="feed">${crocArt()}<div class="slots">${times(4, () => '<i></i>').join('')}</div></div>` });
    g.hint = HINT[round]; g.say(round ? `Cá sấu vẫn đói. Lần này bạn ấy thích ${txt}. Còn quả khác thì để lại nhé.` : `Một chú cá sấu đói bụng bơi đến suối nước nóng của Bơ! Chạm vào các quả quýt có ${txt} để cho cá sấu ăn.`);
    const pool = g.$('.river'), P = [...pool.children].map((b, i) => ({ b, x: ((i % 4) + .5 + (i > 3 ? .5 : 0)) / 4, y: i > 3 ? .72 : .28, a: R(0, 60) / 10 }));
    // quýt bập bềnh nhẹ tại chỗ để dễ đọc, dễ chạm
    P.forEach(p => { p.b.style.left = p.x * 100 + '%'; p.b.style.top = p.y * 100 + '%'; p.b.style.animationDelay = `-${p.a}s`; });
    P.forEach(p => p.b.onclick = async () => {
      const n = +p.b.dataset.n; if (p.gone || !left) return;
      if (!ok(n)) { bad++; snd('no'); wobble(p.b); return g.say(`Cá sấu lắc đầu! ${why(n)}`); }
      p.gone = true; left--; full++; const last = !left, hungry = g.$('.hungry'); snd('tap'); g.say(`Ngon quá! ${why(n)}`); flyTo(p.b, hungry, .3).then(() => { if (!g.here()) return; hungry.classList.remove('chomp'); void hungry.offsetWidth; hungry.classList.add('chomp'); hungry.style.setProperty('--b', 1 + full * .012); snd('ok'); const s = [...host.querySelectorAll('.slots i')].find(s => !s.firstChild); if (s) s.innerHTML = yuzu; });
      p.b.classList.add('got'); if (last) { await wait(900); if (g.here()) next(g, 'Bốn quả đều đúng!', ['', 'Cá sấu vỗ bụng khen ngon.', 'Bạn nhìn hàng giỏi quá.', 'Khó thế mà bạn cũng tìm được.'][round] || 'Cá sấu cười toe toét.'); }
    });
  };
  const skewer = () => {
    const k = kin4(), so = [...k].sort((a, b) => a - b); let at = 0;
    const g = gScene(host, 'b46', { title: 'Cá sấu Háu Ăn', at: 4, tot: TOT, face: () => cat('vui'), prop: `<div class="skewer"><span class="bar1"></span>${times(4, () => '<i></i>').join('')}</div><div class="onplate">${k.map(n => `<button type="button" class="yz still" data-n="${n}">${yuzu}<b>${f(n)}</b></button>`).join('')}</div>` });
    g.hint = HINT[4]; g.say('Món tráng miệng: kẹo quýt xâu que! Chạm vào các quả theo thứ tự <b>từ bé đến lớn</b> để xâu nhé.');
    host.querySelectorAll('.onplate .yz').forEach(b => b.onclick = async () => {
      const n = +b.dataset.n; if (b.classList.contains('got') || at === 4) return;
      if (n !== so[at]) { bad++; snd('no'); wobble(b); return g.say(`${f(n)} chưa phải số bé nhất trong các quả còn lại. Bạn tìm số bé hơn nhé.`); }
      const slot = host.querySelectorAll('.skewer i')[at++]; snd('ok'); const done = at === 4; flyTo(b, slot, .9).then(() => { slot.innerHTML = yuzu + `<b>${f(n)}</b>`; }); b.classList.add('got');
      if (done) { await wait(700); if (g.here()) next(g, 'Xiên kẹo đẹp quá!', so.map(f).join(' &lt; ')); } else g.say(`Đúng rồi, <b>${f(n)}</b>. Quả tiếp theo là quả nào?`);
    });
  };
  go();
}

// ---- Bài 47: Mây về lâu đài La Mã. Nhảy lá sen, bắc cầu que tính, mở cổng bằng đồng hồ ----
const castle = open => `<svg viewBox="0 0 220 170" class="castle ${open ? 'open' : ''}" aria-hidden="true"><path d="M20 60h36v110H20zM164 60h36v110h-36z" fill="#ffd3e2"/><path d="M12 62 38 14l26 48zM156 62l26-48 26 48z" fill="#b896e6"/><path d="M52 84h116v86H52z" fill="#ffe9f1"/><path d="M52 84V70h16v14h16V70h16v14h20V70h16v14h16V70h16v14z" fill="#ffd3e2"/><path d="M80 170v-40a30 30 0 0 1 60 0v40z" fill="#fff0b8"/><g class="gate"><path d="M80 170v-40a30 30 0 0 1 30-30v70z" fill="#a4627e"/><path d="M140 170v-40a30 30 0 0 0-30-30v70z" fill="#8a5563"/></g><path d="M38 14V0l14 5-14 5M182 14V0l14 5-14 5" fill="#ff5c9a" stroke="#ff5c9a"/></svg>`;
function gRoman(host, end) {
  const TITLE = 'Mây về lâu đài La Mã', s1 = R(1, 3), s2 = R(12, 14), J = [...times(5, i => s1 + i), ...times(5, i => s2 + i)], B = [pick([4, 9]), pick([6, 7, 8]), pick([14, 19]), pick([11, 12, 13, 15, 16, 17, 18, 20])], C = shuffle([pick([4, 9]), pick([6, 7, 8]), pick([1, 2, 3, 5, 10, 11])]), TOT = 6; let bad = 0;
  const TWIN = { 4: 6, 6: 4, 9: 11, 11: 9, 14: 16, 16: 14, 19: 18, 3: 4, 8: 7, 13: 14, 18: 19 };
  const jump = k => {
    if (k === J.length) return bridge(0);
    const n = J[k], want = n + 1, opt = shuffle(uniq([want, TWIN[want], want + 1, want - 2, want + 3].filter(x => x > 0 && x < 21 && x !== n)).slice(0, 3));
    const g = gScene(host, 'b47', { title: TITLE, at: k < 5 ? 0 : 1, tot: TOT, face: () => capy('vui'), prop: `<div class="pondx"><div class="lpad now"><span class="who">${cat('vui')}</span><span>${ROM[n]}</span></div><div class="next3">${opt.map(x => `<button type="button" class="lpad" data-v="${x}">${ROM[x]}</button>`).join('')}</div></div>` });
    g.hint = `Mây đang ở số ${ROM[n]}, tức là ${n}. Lá sen tiếp theo là số ${want}. ${want % 5 === 4 ? 'Muốn bớt 1 thì đặt I ở phía trước.' : 'I đứng sau thì cộng thêm 1.'}`;
    g.say(k === 0 ? 'Mây muốn về lâu đài nhưng phải qua hồ sen. Mỗi lần chỉ được nhảy đến lá có số <b>hơn 1 đơn vị</b>. Mây đang ở <b>' + ROM[n] + '</b>, nhảy đến lá nào?' : k === 5 ? `Bạn cá koi chở Mây đến lá <b>${ROM[n]}</b>. Số lớn hơn 10 rồi! Nhảy tiếp lá nào?` : `Mây đang ở <b>${ROM[n]}</b>. Nhảy tiếp lá nào?`);
    let busy = false;
    host.querySelectorAll('.next3 .lpad').forEach(b => b.onclick = async () => {
      if (busy || b.classList.contains('sunk')) return; const v = +b.dataset.v;
      if (v !== want) { bad++; snd('no'); b.classList.add('sunk'); return g.say(`Ùm! Lá này là số ${v} nên chìm mất rồi. ${n} thêm 1 là <b>${want}</b>, viết thế nào nhỉ?`); }
      busy = true; snd('ok'); g.say(`<b>${ROM[want]}</b> là ${want}. Nhảy nào!`); const w = g.$('.who'); w.style.visibility = 'hidden'; await flyTo(g.$('.who .pet'), b, 1); if (!g.here()) return; b.insertAdjacentHTML('afterbegin', `<span class="who">${cat('mung')}</span>`); b.classList.add('on'); splashAt(b); await wait(750); if (g.here()) jump(k + 1);
    });
  };
  const bridge = k => {
    if (k === B.length) return gate(0);
    const n = B[k]; let v = '', busy = false;
    const g = gScene(host, 'b47', { title: TITLE, at: k < 2 ? 2 : 3, tot: TOT, face: () => capy('vui'), tools: '<button type="button" class="go">Bắc cầu</button>', prop: `<div class="gap"><span class="bank">${cat('vui')}</span><output class="planks" aria-label="Số bạn xếp"></output><span class="bank">${castle()}</span></div><div class="stix">${['I', 'V', 'X'].map(c => `<button type="button" data-c="${c}" aria-label="Que ${c}">${gl[c]()}</button>`).join('')}<button type="button" data-c="x" class="undo">Bỏ bớt</button></div>` });
    g.hint = `${n > 10 ? `Tách ${n} thành 10 và ${n - 10}. Xếp X trước. ` : ''}${[4, 9].includes(n % 10) ? 'Bớt 1 thì I đứng trước.' : 'Thêm 1 thì I đứng sau.'} I là 1, V là 5, X là 10.`;
    g.say(`${k ? 'Thêm một nhịp cầu nữa.' : 'Đến con suối cuối cùng! Cầu hỏng rồi, phải xếp lại bằng que tính.'} Bạn xếp số <b>${n}</b> bằng chữ số La Mã nhé.`);
    const out = g.$('.planks'), draw = () => { out.innerHTML = v ? glyphs(v) : '<small>Chạm que bên dưới</small>'; }; draw();
    g.$('.stix').onclick = e => { const c = e.target.closest('[data-c]')?.dataset.c; if (!c || busy) return; v = c === 'x' ? v.slice(0, -1) : v.length < 5 ? v + c : v; snd('tap'); draw(); };
    g.$('.go').onclick = async () => {
      if (busy) return; if (!v) return g.say(`Bạn chạm vào các que để xếp số <b>${n}</b> nhé.`);
      if (v !== ROM[n]) { bad++; snd('no'); wobble(out); const x = ROM.indexOf(v); return g.say(x > 0 ? `<b>${v}</b> là số ${x}. Ta cần số <b>${n}</b> cơ.` : `Người La Mã không viết <b>${v}</b>. Bạn thử xếp lại số ${n} nhé.`); }
      busy = true; snd('win'); out.classList.add('built'); g.say(romWhy(n), 'Cầu chắc rồi! Mây chạy qua nào.'); const a = g.$('.bank .pet'); await wait(500); if (!g.here()) return; a.style.visibility = 'hidden'; await flyTo(a, out, 1); await wait(900); if (g.here()) bridge(k + 1);
    };
  };
  const gate = k => {
    if (k === C.length) return end(gradeBy(bad), 'Mây về đến lâu đài rồi!');
    const h = C[k]; let busy = false;
    const g = gScene(host, 'b47', { title: TITLE, at: k < 2 ? 4 : 5, tot: TOT, face: () => cat('vui'), prop: `<div class="gatex">${castle()}<div class="bigclk clk">${clock(12, 0, { rom: 1 })}${times(12, i => { const a = (i + 1) * Math.PI / 6; return `<button type="button" data-h="${i + 1}" aria-label="${ROM[i + 1]}" style="left:${(50 + 33 * Math.sin(a)).toFixed(1)}%;top:${(50 - 33 * Math.cos(a)).toFixed(1)}%"></button>`; }).join('')}</div></div>` });
    g.hint = `Tìm số ${h} trên mặt đồng hồ. ${h > 5 ? 'Đếm tiếp từ V là 5' : 'Đếm từ I là 1'}, theo chiều kim đồng hồ.`; g.say(`${k ? 'Còn một ổ khoá nữa!' : 'Cổng lâu đài khoá bằng đồng hồ.'} Cánh cổng chỉ mở lúc <b>${h} giờ</b>. Chạm vào số mà kim ngắn phải chỉ.`);
    host.querySelectorAll('[data-h]').forEach(b => b.onclick = async () => {
      if (busy) return; const x = +b.dataset.h; host.querySelector('.hh').style.transform = `rotate(${x * 30}deg)`;
      if (x !== h) { bad++; snd('no'); return g.say(`Kim ngắn chỉ <b>${ROM[x]}</b> là ${x} giờ. Cổng chưa mở. Tìm số ${h} nhé.`); }
      busy = true; snd('win'); g.say(`<b>${ROM[h]}</b> là ${h}. Đúng ${h} giờ!`, 'Cạch! Ổ khoá đã mở.'); await wait(700); if (!g.here()) return; g.$('.castle').classList.add('open'); g.cheer(); await wait(1500); if (g.here()) gate(k + 1);
    });
  };
  jump(0);
}
function splashAt(el) { if (CALM.matches) return; const s = document.createElement('i'); s.className = 'splash'; s.style.left = '50%'; s.style.top = '60%'; el.append(s); setTimeout(() => s.remove(), 700); }

// ---- Bài 48: Chuyến tàu trên đồi. Đưa từng bạn trượt về ga gần nhất; đoạn sau có sương mù nên phải nhìn chữ số ----
function gTrain(host, end) {
  const dig = [[1, 4], [5, 5], [6, 9], [1, 9]], Q = [[10, 0, 0], [10, 1, 0], [10, 2, 0], [10, 3, 1], [10, 1, 1], [100, 0, 0], [100, 1, 0], [100, 2, 0], [100, 3, 1], [100, 0, 1]], WHO = times(2, () => shuffle(Object.keys(FNAME))).flat(), had = new Set(); let i = 0, bad = 0;
  const train = () => `<div class="wagons"><svg viewBox="0 0 104 92" class="eng" aria-hidden="true">${engine}</svg>${Q.map((_, k) => `<i>${k < i ? friend(WHO[k]) : ''}</i>`).join('')}</div>`;
  const step = () => {
    const [p, d, fog] = Q[i]; let n; do { const x = R(...dig[d]); n = p === 10 ? R(101, 988) * 10 + x : R(11, 98) * 100 + x * 10 + R(1, 9); } while (had.has(n)); had.add(n);
    const lo = Math.floor(n / p) * p, hi = lo + p, ans = roundTo(n, p), who = WHO[i], nm = FNAME[who]; let busy = false;
    const g = gScene(host, 'b48', { title: 'Chuyến tàu trên đồi', at: i, tot: Q.length, face: () => capy('vui'), prop: `${train()}<div class="hillx ${fog ? 'fog' : ''}">${hill(p, lo, [n], who)}${fog ? `<div class="mist"><svg viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true">${times(14, k => `<ellipse cx="${20 + k * 44}" cy="${[90, 150, 60, 190][k % 4]}" rx="110" ry="70" fill="#fff" opacity=".9"/>`).join('')}</svg><div>${friend(who)}<b>${f(n)}</b></div></div>` : ''}</div><div class="gas">${[lo, hi].map((v, k) => `<button type="button" data-v="${v}"><small>Ga ${k ? 'bên phải' : 'bên trái'}</small><b>${f(v)}</b></button>`).join('')}</div>` });
    g.act.querySelectorAll('[data-tap]').forEach(e => e.removeAttribute('data-tap'));
    g.hint = `Làm tròn đến ${hangP(p)} thì nhìn chữ số ${p === 10 ? 'hàng đơn vị' : 'hàng chục'}. Dưới 5 về ga bên trái, từ 5 trở lên về ga bên phải.`;
    g.say(i === 0 ? `Các bạn đang chơi trên đồi thì tàu sắp chạy! ${nm} cầm vé <b>${f(n)}</b>. Đưa ${nm} về ga <b>tròn chục</b> gần nhất nhé.` : i === 5 ? `Sang ngọn đồi lớn hơn. Hai ga bây giờ là số <b>tròn trăm</b>. ${nm} cầm vé <b>${f(n)}</b>, về ga nào?` : fog ? `Sương mù che hết đồi rồi! Chỉ còn nhìn được vé <b>${f(n)}</b> của ${nm}. Làm tròn đến <b>${hangP(p)}</b> thì về ga nào?` : `${nm} cầm vé <b>${f(n)}</b>. Làm tròn đến <b>${hangP(p)}</b> thì về ga nào?`);
    host.querySelectorAll('.gas button').forEach(b => b.onclick = async () => {
      if (busy) return; const v = +b.dataset.v, ball = g.$('.ball');
      if (v !== ans) { bad++; snd('no'); wobble(fog ? g.$('.mist div') : b); return g.say(`Ga ${f(v)} xa hơn. ${rWhy(n, p).replace(/ nên làm tròn.*$/, '.')}`, 'Vậy phải về ga nào?'); }
      busy = true; snd('ok'); b.classList.add('on'); g.$('.hillx').classList.remove('fog'); g.say(rWhy(n, p)); if (fog) await wait(600); if (!g.here()) return; roll(g.act, 0, ball); await wait(1300); if (!g.here()) return;
      g.$('.wagons').children[i + 1].innerHTML = friend(who); snd('win'); g.cheer(); await wait(1500); if (!g.here()) return; i++; if (i < Q.length) return step();
      g.say('Mọi người lên tàu đủ rồi. <b>Tu tu, khởi hành!</b>'); g.$('.wagons').classList.add('leave'); await wait(2400); if (g.here()) end(gradeBy(bad), 'Chuyến tàu đã khởi hành!');
    });
  };
  step();
}

// ---- Bài 49: Thám tử Mây. Trả lời câu hỏi để lấy manh mối, dùng manh mối loại dần các bạn ----
const LOST = [['vương miện lễ hội', () => svg(80, 60, '<path d="M8 52 4 14l20 16L40 4l16 26 20-16-4 38z" fill="#ffc93c" stroke="#d99a1c" stroke-width="3" stroke-linejoin="round"/><circle cx="40" cy="38" r="6" fill="#f0476a"/><circle cx="22" cy="42" r="4" fill="#5fc0b2"/><circle cx="58" cy="42" r="4" fill="#5fc0b2"/>', 'lost'), 'Mình chỉ mượn vương miện để lau cho thật sáng thôi!'], ['chiếc bánh kem khổng lồ', () => svg(80, 60, '<path d="M8 56h64V34H8z" fill="#ff8fb8"/><path d="M18 34h44V18H18z" fill="#fff0b8"/><path d="M8 36q8 12 16 0 8 12 16 0 8 12 16 0 8 12 16 0" fill="#fff"/><circle cx="40" cy="11" r="7" fill="#e2365f"/>', 'lost'), 'Mình mang bánh đi cắm nến để làm mọi người bất ngờ!']];
// Tạo vụ án: 6 số gần giống nhau và các manh mối, mỗi manh mối loại ít nhất một số, cuối cùng còn đúng một
function makeCase() {
  const cl = n => { const d = digs(n), p = R(0, 3), x = R(1, 9) * 100, r = pick([10, 100]); return pick([
    () => ({ t: `Số cần tìm <b>lớn hơn ${f(n - x)}</b>.`, ok: m => m > n - x, why: m => cmpWhy(m, n - x) }), () => ({ t: `Số cần tìm <b>bé hơn ${f(n + x)}</b>.`, ok: m => m < n + x, why: m => cmpWhy(m, n + x) }),
    () => ({ t: `<b>Chữ số hàng ${HANG[p]} là ${d[3 - p]}</b>.`, ok: m => digs(m)[3 - p] === d[3 - p], why: m => `${f(m)} có chữ số hàng ${HANG[p]} là ${digs(m)[3 - p]}.` }),
    () => ({ t: `Làm tròn đến <b>${hangP(r)}</b> thì được <b>${f(roundTo(n, r))}</b>.`, ok: m => roundTo(m, r) === roundTo(n, r), why: m => `Làm tròn ${f(m)} đến ${hangP(r)} được ${f(roundTo(m, r))}.` }),
    () => { const up = roundTo(n, r) > n; return { t: `Làm tròn đến ${hangP(r)} thì phải làm tròn <b>${up ? 'lên' : 'xuống'}</b>.`, ok: m => (Math.floor(m / (r / 10)) % 10 >= 5) === up, why: m => rWhy(m, r), skip: n % r === 0 }; }])(); };
  for (;;) {
    const n = R(2100, 7800), all = nums(6, () => pick([() => n, () => n + pick([-1, 1]) * R(1, 60), () => n + pick([-1, 1]) * R(1, 9) * 100, () => swaps(n)[0] || n + 7, () => R(1100, 8900)])()).filter(x => x > 1000 && x < 9900 && x % 10); if (all.length < 6 || !all.includes(n)) continue;
    let rest = all; const cs = [];
    for (let k = 0; k < 60 && rest.length > 1 && cs.length < 4; k++) { const c = cl(n); if (c.skip || cs.some(o => o.t === c.t)) continue; const left = rest.filter(c.ok), cut = rest.length - left.length; if (cut < 1 || cut > 2) continue; if (cs.length === 3 && left.length !== 1) continue; c.cut = rest.filter(m => !c.ok(m)); cs.push(c); rest = left; }
    if (rest.length === 1 && cs.length >= 3) return { n, all: shuffle(all), cs };
  }
}
function gCase(host, end) {
  const POOL = LESSONS.filter(l => l.cd === 8).flatMap(l => l.dang.flatMap(d => d.y)), had = new Set(), TITLE = 'Thám tử Mây'; let cs = 0, bad = 0;
  const start = () => {
    if (cs === 2) return end(gradeBy(bad), 'Hai vụ án đều được phá!');
    const [name, art, sorry] = LOST[cs], K = makeCase(), WHO = shuffle(Object.keys(FNAME)), out = new Set(), sheet = () => `<div class="case">${K.all.map((n, i) => `<button type="button" class="sus ${out.has(n) ? 'on' : ''}" data-n="${n}">${friend(WHO[i])}<b>${f(n)}</b></button>`).join('')}</div>`, face = () => cat('vui', { ...(S.fit.cat || {}), eyes: 'tron' });
    const scene = (k, extra, tools) => gScene(host, 'b49', { title: `${TITLE}, vụ ${cs + 1}`, at: k, tot: K.cs.length + 1, face, tools, prop: extra + sheet() });
    const ask = k => {
      const g = scene(k, `<button type="button" class="envel" aria-label="Mở thư"><svg viewBox="0 0 120 80" aria-hidden="true"><rect x="3" y="3" width="114" height="74" rx="10" fill="#fff6e0" stroke="#d99a6c" stroke-width="3"/><path d="M6 8l54 40 54-40" fill="none" stroke="#d99a6c" stroke-width="4"/><circle cx="60" cy="46" r="14" fill="#e2365f"/><path transform="translate(50 37) scale(.84)" d="${HEART}" fill="#fff"/></svg><b>Mở thư ${k + 1}</b></button>`);
      g.$('.hint').remove(); g.say(k ? 'Vẫn còn nhiều bạn quá! Mở lá thư tiếp theo để lấy manh mối.' : `${cs ? 'Vụ án thứ hai!' : 'Lễ hội sắp bắt đầu thì có chuyện!'} <b>${cap(name)}</b> biến mất. Mỗi bạn giữ một con số. Mở thư, trả lời đúng để lấy manh mối.`);
      host.querySelectorAll('.case .sus').forEach(b => b.disabled = true);
      g.$('.envel').onclick = () => {
        snd('tap'); host.innerHTML = `<div class="gtop"><b>${TITLE}, vụ ${cs + 1}</b><span>Thư ${k + 1}: trả lời để lấy manh mối</span></div><div class="qh letter"></div>`;
        renderQ(host.querySelector('.qh'), freshAny(POOL, had), ok => { if (!ok) bad++; cut(k); scrollTo({ top: 0 }); }, 'Xem manh mối');
      };
    };
    const cut = k => {
      const c = K.cs[k]; let left = c.cut.length; const g = scene(k, `<p class="wish clue">Manh mối: ${c.t}</p>`);
      g.hint = `Xét từng bạn còn lại. Số nào không đúng với manh mối thì chạm để loại.`; g.say(`Đọc manh mối rồi chạm vào những bạn <b>không phù hợp</b> để loại. Có <b>${left}</b> bạn cần loại.`);
      host.querySelectorAll('.case .sus').forEach(b => { const n = +b.dataset.n; if (out.has(n)) { b.disabled = true; return; } b.onclick = async () => {
        if (!left || out.has(n)) return;
        if (c.ok(n)) { bad++; snd('no'); wobble(b); return g.say(`Khoan đã! ${c.why(n)}`, 'Bạn này vẫn đúng manh mối.'); }
        out.add(n); left--; snd('ok'); b.classList.add('on'); g.say(c.why(n), left ? `Còn ${left} bạn cần loại.` : 'Loại đủ rồi!'); if (left) return;
        await wait(2000); if (!g.here()) return; if (k + 1 < K.cs.length) ask(k + 1); else reveal();
      }; });
    };
    const reveal = async () => {
      const g = scene(K.cs.length, ''); g.$('.hint').remove(); const b = host.querySelector(`.sus[data-n="${K.n}"]`), i = K.all.indexOf(K.n); g.say(`Chỉ còn <b>${FNAME[WHO[i]]}</b> với số <b>${f(K.n)}</b>!`); await wait(1700); if (!g.here()) return;
      b.classList.add('found'); b.insertAdjacentHTML('afterbegin', art()); snd('win'); burst(b, 20); g.$('.face').innerHTML = friend(WHO[i], 'fr big'); g.cheer(); g.say(sorry, 'Thám tử Mây phá án thành công!');
      g.$('.gtools').innerHTML = `<button type="button" class="go">${cs ? 'Xem kết quả' : 'Vụ án tiếp theo'}</button>`; g.$('.gtools .go').onclick = () => { cs++; start(); };
    };
    ask(0);
  };
  start();
}
