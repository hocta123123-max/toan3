// Bản đồ đi từ dưới lên như trong trò chơi: phố, rừng, đồng lúa, núi, biển rồi lên trời.
// Mây và Bơ đứng ở bài vừa học; bài trước xong thì đi bộ sang bài kế. Lộ trình gợi ý luôn theo thứ tự (nextLesson).
const ld = (a, b) => `style="fill:light-dark(${a},${b})"`;
const DAT = { b45: ['#ffcfe0', '#54294c'], b46: ['#ffbfd7', '#4b2546'], b47: ['#ead6fb', '#45305f'], b48: ['#ffd6c6', '#5a3444'], b49: ['#ffc3da', '#50284a'], b50: ['#d3f0c6', '#2c4f40'], b51: ['#bbe6bd', '#264838'], b52: ['#a5dcb8', '#2d5547'], b53: ['#c5e9ab', '#334f35'], b54: ['#ffe7a6', '#5a4826'], b55: ['#d3e2fb', '#333f68'], b56: ['#ffe3b8', '#56442f'], b57: ['#ffd3e7', '#54294c'], b58: null };
// Cảnh vật cạnh mỗi bài, chân đặt ở (0, 0), rộng khoảng 120
const gan = (h, x, y, w, k) => h.replace(/<svg([^>]*?) class="[^"]*"/, '<svg$1').replace('<svg', `<svg x="${x}" y="${y}" width="${w}" height="${k}"`);
const NOI = {
  b45: () => `<g transform="translate(-52 -274) scale(.43)">${shopHouse(0, '#fff0dc', '#e8558a', '#ff8fb8', 230)}</g>`,
  b46: () => `<ellipse cy="-14" rx="66" ry="20" fill="var(--w2)"/>${gan(croc('L'), -52, -92, 104, 84)}`,
  b47: () => gan(castle(true), -66, -102, 132, 102),
  b48: () => `<path d="M-66-3H66" stroke="#8a5563" stroke-width="6"/><g transform="translate(-52 -82)">${engine}</g>`,
  b49: () => `<g transform="translate(0 -4)">${wheel(0, -68, 44)}</g>`,
  b50: () => `${sakura(0, 0, .5)}${lantern(-44, -40, .8)}${lantern(46, -46, .8, '#ff9d2e')}${lantern(4, -14, .7, '#9a74cf')}`,
  b51: () => `${dome(0, -66, .42, '#a884dc')}${dome(-42, -46, .28, '#ff8fb8')}${dome(42, -46, .28, '#5fc0b2')}`,
  b52: () => `${bigShroom(-14, -76, .5, '#f0476a')}${bigShroom(40, -42, .28, '#ff9d2e')}`,
  b53: () => `${leaf(4, -8, .36, -14, '#5fae58')}${leaf(-2, -8, .34, 190, '#7cc46c')}${gan(lady(), -32, -76, 66, 66)}`,
  b54: () => `<g transform="translate(6 -26) scale(.56)"><rect x="-70" y="-60" width="140" height="106" fill="#e8558a"/><path d="M-90-56 0-130 90-56z" fill="#a4627e"/><rect x="-26" y="-10" width="52" height="56" rx="20" fill="#fff0b8"/></g>${[-58, -44, 52, 62].map(x => luaV(x, 0, .7)).join('')}`,
  b55: () => `${nui(-24, 0, 52, 84, '#9fb7e8', '#8099d2')}${nui(26, 0, 50, 108, '#b7a4ea', '#9883d4')}`,
  b56: () => `<ellipse cy="-10" rx="72" ry="22" fill="#5bb6d8"/>${taus(0, -42, .46, '#d6266f')}`,
  b57: () => `<path d="M-52 0V-64H20V0z" fill="#ff9cc0"/><path d="M-52-64l24-22v22l24-22v22l24-22v22z" fill="#e8558a"/><rect x="24" y="-104" width="14" height="104" fill="#a4627e"/><path d="M20 0V-44q20-22 42 0V0z" fill="#94dccd"/><g fill="#fff0b8"><rect x="-42" y="-48" width="18" height="18" rx="4"/><rect x="-12" y="-48" width="18" height="18" rx="4"/><rect x="-28" y="-22" width="22" height="22" rx="8"/></g>${keoM(41, -20, .7, '#ff5c9a')}`,
  b58: () => `<g transform="translate(0 -56)"><circle r="38" fill="#ffb35c"/><path d="M-30-22q30 12 62 2M-37 8q36 16 73 2" stroke="#f09a3c" stroke-width="6" fill="none"/><ellipse rx="64" ry="13" fill="none" stroke="#ffe08a" stroke-width="7" transform="rotate(-16)"/></g>`,
};
const may = matchMedia('(prefers-reduced-motion: reduce)');

// Tính chỗ đứng của từng bài theo bề rộng màn hình: điện thoại đi zíc zắc, màn rộng đi hình chữ S
function xepBanDo(W) {
  const hep = W < 640, Wc = Math.min(W, 1240), x0 = (W - Wc) / 2, N = [], hang = [], bien = [], RH = hep ? 196 : 300; let u = hep ? 110 : 116, dao = false;
  for (const [cd, ten] of CHUDE) {
    bien.push({ cd, ten, u: u + (hep ? 34 : 40) }); u += hep ? 212 : 224; const L = LESSONS.filter(l => l.cd === cd);
    for (let i = 0; i < L.length;) {
      const con = L.length - i, n = hep ? 1 : con === 4 ? 2 : Math.min(3, con), fr = hep ? [.27] : n === 3 ? [.25, .56, .87] : n === 2 ? [.38, .78] : [.5];
      const row = L.slice(i, i + n).map((l, k) => { const f = dao ? 1 - fr[k] : fr[k], up = hep ? 0 : k % 2 ? 26 : -8; return { l, x: x0 + f * Wc, u: u + up, tx: hep ? 0 : dao ? -1 : 1, lx: hep ? x0 + (dao ? .25 : .75) * Wc : x0 + f * Wc + (dao ? 1 : -1) * Math.min(Wc * .155, 176), lu: hep ? u - 44 : u + Math.max(up, k ? (k - 1) % 2 ? 26 : -8 : -8) + 34 }; });
      hang.push({ u, id: row[0].l.id }); N.push(...row); dao = !dao; i += n; u += RH;
    }
    u -= hep ? 52 : 84;
  }
  const c = N.at(-1); if (!hep) { c.lx = 2 * c.x - c.lx; c.lu += 40; }
  const H = u + (hep ? 250 : 260), Y = a => a.forEach(o => { o.y = H - o.u; if (o.lu !== undefined) o.ly = H - o.lu; }); Y(N); Y(hang); Y(bien);
  const K = hep ? 74 : Math.min(150, Wc * .1), dau = { x: W / 2, y: H + 10, tx: 0 }, cuoi = { x: W / 2, y: hep ? 172 : 176, tx: 0 };
  const doan = (a, b) => { const v = p => p.tx ? [p.tx * (a.tx && a.tx === b.tx ? (b.x - a.x) * p.tx * .45 : K), 0] : [0, -Math.min(K, Math.abs(a.y - b.y) * .5)], [ax, ay] = v(a), [bx, by] = v(b); return `C${a.x + ax} ${a.y + ay} ${b.x - bx} ${b.y - by} ${b.x} ${b.y}`; };
  const P = [dau, ...N, cuoi]; let d = `M${dau.x} ${dau.y}`; const den = []; for (let i = 1; i < P.length; i++) { d += doan(P[i - 1], P[i]); den.push(d); }
  return { W, H, RH, hep, N, hang, bien, d, den };
}
function veBanDo(m) {
  const { W, H, hep, N, hang } = m; let seed = 7; const rd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const song = (y, a, ph) => { let s = `M0 ${y}`; const n = Math.max(2, Math.round(W / 260)), w = W / n; for (let i = 0; i < n; i++) s += `q${w / 2} ${(i + ph) % 2 ? a : -a} ${w} 0`; return s; };
  const troi = hang.at(-1), mep = troi.y + (hep ? 104 : 150), sao = times(Math.round(W * mep / 9000), () => `<circle cx="${(rd() * W).toFixed()}" cy="${(rd() * mep * .8).toFixed()}" r="${(1 + rd() * 2.4).toFixed(1)}"/>`).join('');
  const dat = [...hang].reverse().slice(1).map((h, i) => { const y = h.y - m.RH * .5 + (hep ? -6 : -10); return `<path d="${song(y, 40, i)}V${H}H0z" ${ld(...DAT[h.id])}/><path d="${song(y + 5, 40, i)}" fill="none" stroke="#fff" stroke-width="7" opacity=".38"/>`; }).join('');
  // cây, nấm, lúa rải hai bên đường, tránh đường đi, tên bài và cảnh vật
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', m.d); const tong = p.getTotalLength(), ne = times(Math.ceil(tong / 40), i => { const q = p.getPointAtLength(i * 40); return [q.x, q.y, 62]; });
  N.forEach(n => ne.push([n.x, n.y + 62, 116], [n.x, n.y - 50, 86], [n.lx, n.ly - 48, 98])); m.bien.forEach(b => ne.push([W / 2, b.y, 150], [W / 2 - 100, b.y, 100], [W / 2 + 100, b.y, 100]));
  const cay = []; for (let i = 0; i < W * H / 2600 && cay.length < 90; i++) { const x = rd() * W, y = mep + 70 + rd() * (H - mep - 90); if (ne.every(([a, b, r]) => Math.hypot(a - x, b - y + 26) > r)) { cay.push([x, y]); ne.push([x, y - 26, 74]); } }
  const vung = y => { let id = hang.at(-1).id; for (const h of hang) if (y > h.y - m.RH * .5) { id = h.id; break; } return LESSONS.find(l => l.id === id); };
  const cayS = cay.sort((a, b) => a[1] - b[1]).map(([x, y], i) => { const l = vung(y), k = .34 + rd() * .14; x = +x.toFixed(); y = +y.toFixed(); return l.cd === 8 ? sakura(x, y, k) : l.cd === 9 ? i % 3 ? `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-10 0V-50H10V0z" fill="#8a5563"/><circle cy="-96" r="62" ${ld('#6fbf73', '#3f7d58')}/><circle cx="-18" cy="-114" r="24" ${ld('#92d58f', '#58966c')}/></g>` : bigShroom(x, y - 45, .3, ['#f0476a', '#ff9d2e', '#a884dc'][i % 9 / 3 | 0]) : l.id === 'b55' ? `<path d="M${x} ${y}l-34 0 22-34h-14l24-34h-12l26-40 26 40h-12l24 34h-14l22 34z" transform="translate(${x} ${y}) scale(.6) translate(${-x} ${-y})" fill="#4f9b63"/>` : l.id === 'b57' ? keoM(x, y - 20, .9, ['#ff5c9a', '#ffc93c', '#5fc0b2'][i % 3]) : luaV(x, y, .7) + luaV(x + 22, y + 6, .6); }).join('');
  const may1 = [[.04, .3, .8], [.7, .2, .9], [.3, .62, .7], [.84, .78, .8]].map(([x, y, k]) => cloud(x * W, 60 + y * (mep - 60), k)).join('');
  return `<svg class="bdat" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="btroi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33246c"/><stop offset=".55" stop-color="#7a58b8"/><stop offset="1" stop-color="#f3a9cf"/></linearGradient></defs><rect width="${W}" height="${mep + 80}" fill="url(#btroi)"/><g fill="#fff" class="bsao">${sao}</g><g class="drift" opacity=".85">${may1}</g>${dat}${cayS}
  <path d="${m.d}" class="dg1"/><path d="${m.d}" class="dg2"/><path d="${m.d}" class="dg3"/><path class="dgx"/>${N.map(n => `<g transform="translate(${n.lx.toFixed()} ${n.ly.toFixed()}) scale(${hep ? .92 : W < 900 ? .95 : 1.25})"><ellipse rx="70" ry="13" fill="#4a1f3d" opacity=".12"/>${NOI[n.l.id]()}</g>`).join('')}</svg>`;
}

let BD = null; // bản đồ đang mở
function home() {
  document.title = 'Toán 3 cùng Mây và Bơ'; const giu = document.body.classList.contains('bd') && main.querySelector('.bando') ? scrollY : null;
  document.body.classList.add('bd'); BD?.thoi(); const hop = document.querySelector('.theb'); hop?.close();
  const goi = nextLesson(), xongHet = LESSONS.every(l => st(l.id).game), m = xepBanDo(document.documentElement.clientWidth), at = i => m.N.findIndex(n => n.l.id === i), daHoc = l => { const s = st(l.id); return s.nho || s.hoc || s.game || Object.keys(s.d2).length || Object.keys(s.ph || {}).length; };
  const dang = l => l.dang.reduce((a, _, i) => a + Math.min(MASTER, st(l.id).d2[i] || 0), 0) / l.dang.length / MASTER;
  main.innerHTML = `<h1 class="bten">Toán 3 cùng Mây và Bơ</h1><section class="bando" style="height:${m.H}px" aria-label="Bản đồ bài học">${veBanDo(m)}
  <div class="bsap" style="top:${m.hep ? 96 : 92}px"><b>Chủ đề 11</b><span>Sắp mở</span></div>
  ${m.bien.map(b => `<h2 class="bbien" style="top:${b.y}px"><small>Chủ đề ${b.cd}</small>${nb(b.ten)}</h2>`).join('')}
  ${m.N.map(({ l, x, y }) => { const s = st(l.id), tt = s.game ? 'xong' : l === goi ? 'goi' : daHoc(l) ? 'do' : 'xa'; return `<button type="button" class="nut ${tt}" data-bai="${l.id}" style="left:${x}px;top:${y}px;--p:${Math.round((s.game ? 1 : dang(l)) * 100)}%" aria-label="Bài ${l.so}. ${l.ten}. ${s.game ? `Đã xong, ${s.game} trên 3 sao` : l === goi ? 'Bài nên học tiếp' : tt === 'do' ? 'Đang học dở' : 'Chưa học'}"><b>${l.so}</b>${s.game ? stars(s.game) : ''}<span>${nb(l.ten).replace(/-/g, '\u2011')}</span></button>`; }).join('')}
  <div class="doi" aria-hidden="true"><p class="noi"></p>${cat('mung')}${capy('mung')}</div>
  <div class="bduoi"><button type="button" class="go" data-bai="${goi.id}" data-di="1">${xongHet ? 'Ôn lại' : daHoc(goi) || goi !== LESSONS[0] ? 'Học tiếp' : 'Bắt đầu'} bài ${goi.so}</button><a class="ghostb" href="#tiem">${coin}<b>${S.xu}</b><span>Tiệm</span></a><button type="button" class="ghostb" id="xemst">Sticker</button></div></section>
  <section class="band album"><h2>Bộ sưu tập sticker</h2><p>${S.stk < STICK.length ? `Bạn có ${S.stk} trên ${STICK.length} sticker. Đúng ngay lần đầu thêm ${EVERY - S.pts % EVERY} câu nữa là có sticker mới. Chơi xong mỗi trò cũng được tặng một cái.` : 'Bạn đã sưu tập đủ tất cả sticker!'}</p><div class="stks">${STICK.map((x, i) => i < S.stk ? `<figure>${sticker(i)}<figcaption>${x[0]}</figcaption></figure>` : '<figure class="lock"><span>?</span></figure>').join('')}</div></section>
  <section class="band ward"><div class="me">${cat('mung')}${capy('mung')}</div><div><h2>Tiệm thời trang</h2><p>Dùng xu để đổi váy áo, mũ, kính và cánh cho Mây và Bơ. Bạn đã có ${S.own.length} trên ${Object.keys(WEAR).length} món.</p><div class="row left0">${coins()}<a class="go" href="#tiem">Vào tiệm</a></div></div></section><p class="cre">Giọng đọc: Piper, giọng VAIS1000 (CC BY 4.0)</p>`;
  const khung = main.querySelector('.bando'), doi = khung.querySelector('.doi'), noi = khung.querySelector('.noi'), $p = d => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); return p; };
  const duong = $p(m.d), dai = m.den.map(d => $p(d).getTotalLength()); khung.querySelector('.dgx').setAttribute('d', m.den[xongHet ? m.N.length - 1 : at(goi.id)]);
  let cho2 = 0, cho = 0, raf = 0, di = false, theo = false;
  const dat = s => { const q = duong.getPointAtLength(s); cho = s; doi.style.left = q.x + 'px'; doi.style.top = q.y + 'px'; return q; };
  const nhin = y => scrollTo({ top: khung.offsetTop + y - innerHeight * .56, behavior: 'instant' });
  const loi = t => { noi.textContent = t; noi.hidden = !t; clearTimeout(cho2); if (t) cho2 = setTimeout(() => { noi.hidden = true; }, 9000); const r = noi.offsetWidth / 2, x = parseFloat(doi.style.left); noi.style.setProperty('--l', Math.max(r + 8 - x, Math.min(0, m.W - 8 - r - x)) + 'px'); };
  // đi bộ dọc theo đường, màn hình đi theo cho đến khi học sinh tự cuộn
  const toi = (i, xong, nhanh) => { cancelAnimationFrame(raf); const a = cho, b = dai[i]; if (may.matches || Math.abs(a - b) < 4) { nhin(dat(b).y); return xong?.(); }
    di = theo = true; loi(''); doi.classList.add('buoc'); const T0 = performance.now(), ms = Math.min(nhanh ? 1300 : 3200, 500 + Math.abs(a - b) * 2.4);
    const buoc = t => { const k = Math.min(1, Math.max(0, (t - T0) / ms)), e = k * k * (3 - 2 * k), q = dat(a + (b - a) * e); if (theo) nhin(q.y); if (k < 1) return raf = requestAnimationFrame(buoc); di = false; doi.classList.remove('buoc'); xong?.(); }; raf = requestAnimationFrame(buoc); };
  const thoiTheo = () => { theo = false; }; addEventListener('wheel', thoiTheo, { passive: true }); addEventListener('touchstart', thoiTheo, { passive: true });
  BD = { W: m.W, thoi: () => { cancelAnimationFrame(raf); removeEventListener('wheel', thoiTheo); removeEventListener('touchstart', thoiTheo); BD = null; } };
  const vao = l => { S.vt = l.id; save(true); toi(at(l.id), () => { if (location.hash === '#' + l.id) route(); else location.hash = l.id; }, true); };

  // Thẻ của một bài. Nhảy qua bài chưa xong thì hỏi lại trước
  const the = l => {
    const s = st(l.id), i = LESSONS.indexOf(l), sot = LESSONS.slice(0, i).filter(x => !st(x.id).game), nhay = sot.length && !daHoc(l), d = document.querySelector('dialog.theb') || document.body.appendChild(Object.assign(document.createElement('dialog'), { className: 'theb' }));
    d.onclick = e => { if (e.target === d || e.target.closest('[data-dong]')) return d.close(); const b = e.target.closest('[data-vao]'); if (b) { d.close(); vao(LESSONS.find(x => x.id === b.dataset.vao)); } };
    const ds = sot.length > 4 ? `${sot.length} bài, bắt đầu từ bài ${sot[0].so}` : 'bài ' + sot.map(x => x.so).join(', ').replace(/, (\d+)$/, ' và $1');
    d.setAttribute('aria-labelledby', 'thet'); d.innerHTML = `<button type="button" class="dongx" data-dong aria-label="Đóng"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/></svg></button><svg viewBox="0 -14 140 178" class="pet" aria-hidden="true">${stopArt(l.id)}</svg>` + (nhay
      ? `<h2 id="thet">Bạn đã chắc chưa?</h2><p>Bạn muốn sang <b>bài ${l.so}</b>, nhưng chưa học xong ${ds}. Học theo thứ tự sẽ dễ hiểu hơn đấy!</p><div class="cot2"><button type="button" class="go" data-vao="${sot[0].id}">Học bài ${sot[0].so} trước</button><button type="button" class="ghostb" data-vao="${l.id}">Chắc rồi, sang bài ${l.so}</button></div>`
      : `<small>Bài ${l.so}</small><h2 id="thet">${nb(l.ten)}</h2>${stars(s.game)}<p>Đã vững ${learned(l)}/${l.dang.length} dạng bài. Trò chơi: ${l.game.ten}.</p><div class="cot2"><button type="button" class="go" data-vao="${l.id}">${s.game ? 'Ôn lại' : daHoc(l) ? 'Học tiếp' : 'Vào học'}</button></div>`);
    snd('tap'); d.showModal(); };
  khung.onclick = e => { const b = e.target.closest('[data-bai]'); if (!b || di) return; const l = LESSONS.find(x => x.id === b.dataset.bai); if (b.dataset.di) vao(l); else the(l); };
  main.querySelector('#xemst').onclick = () => main.querySelector('.album').scrollIntoView({ behavior: may.matches ? 'auto' : 'smooth' });

  // Mây và Bơ đứng ở bài vừa học; bài đó xong rồi thì đi tiếp đến bài gợi ý
  const cu = at(S.vt), dich = at(goi.id), chaoo = () => { const l = m.N.find(n => n.l.id === S.vt)?.l; loi(xongHet ? 'Mình đi hết đường rồi, giỏi quá!' : l && l !== goi ? `Mình đang ở bài ${l.so}` : goi === LESSONS[0] && !daHoc(goi) ? 'Mình bắt đầu ở đây nhé!' : `Tiếp theo là bài ${goi.so} nhé!`); };
  const y = dat(dai[cu < 0 ? dich : cu]).y; if (cu < 0) S.vt = goi.id; if (giu === null) nhin(y); else scrollTo({ top: giu, behavior: 'instant' });
  if (cu >= 0 && cu !== dich && !xongHet && st(S.vt).game) { S.vt = goi.id; save(true); toi(dich, chaoo); } else chaoo();
}
let hd = 0; addEventListener('resize', () => { clearTimeout(hd); hd = setTimeout(() => { if (BD && BD.W !== document.documentElement.clientWidth) { document.body.classList.remove('bd'); home(); } }, 200); });
