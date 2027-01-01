// Bản đồ đi từ dưới lên như trong trò chơi: phố, rừng, đồng lúa, núi, biển rồi lên trời.
// Mây và Bơ đứng ở bài vừa học; bài trước xong thì đi bộ sang bài kế. Lộ trình gợi ý luôn theo thứ tự (nextLesson).
const ld = (a, b) => `style="fill:light-dark(${a},${b})"`;
const DAT = { b45: ['#d4e5fa', '#2e3d4f'], b46: ['#c5dcf9', '#2a3746'], b47: ['#ead6fb', '#45305f'], b48: ['#ffd6c6', '#394655'], b49: ['#c9dff9', '#2d3a4b'], b50: ['#d3f0c6', '#2c4f40'], b51: ['#bbe6bd', '#264838'], b52: ['#a5dcb8', '#2d5547'], b53: ['#c5e9ab', '#334f35'], b54: ['#ffe7a6', '#5a4826'], b55: ['#d3e2fb', '#333f68'], b56: ['#ffe3b8', '#56442f'], b57: ['#d7e7fb', '#2e3d4f'], b58: null };
// Cảnh vật cạnh mỗi bài, chân đặt ở (0, 0), rộng khoảng 120
const gan = (h, x, y, w, k) => h.replace(/<svg([^>]*?) class="[^"]*"/, '<svg$1').replace('<svg', `<svg x="${x}" y="${y}" width="${w}" height="${k}"`);
const NOI = {
  b45: () => `<g transform="translate(-52 -274) scale(.43)">${shopHouse(0, '#fff0dc', '#6499d9', '#9ac3f4', 230)}</g>`,
  b46: () => `<ellipse cy="-14" rx="66" ry="20" fill="var(--w2)"/>${gan(croc('L'), -52, -92, 104, 84)}`,
  b47: () => gan(castle(true), -66, -102, 132, 102),
  b48: () => `<path d="M-66-3H66" stroke="#5c6e83" stroke-width="6"/><g transform="translate(-52 -82)">${engine}</g>`,
  b49: () => `<g transform="translate(0 -4)">${wheel(0, -68, 44)}</g>`,
  b50: () => `${sakura(0, 0, .5)}${lantern(-44, -40, .8)}${lantern(46, -46, .8, '#ff9d2e')}${lantern(4, -14, .7, '#9a74cf')}`,
  b51: () => `${dome(0, -66, .42, '#a884dc')}${dome(-42, -46, .28, '#9ac3f4')}${dome(42, -46, .28, '#5fc0b2')}`,
  b52: () => `${bigShroom(-14, -76, .5, '#f05547')}${bigShroom(40, -42, .28, '#ff9d2e')}`,
  b53: () => `${leaf(4, -8, .36, -14, '#5fae58')}${leaf(-2, -8, .34, 190, '#7cc46c')}${gan(lady(), -32, -76, 66, 66)}`,
  b54: () => `<g transform="translate(6 -26) scale(.56)"><rect x="-70" y="-60" width="140" height="106" fill="#6499d9"/><path d="M-90-56 0-130 90-56z" fill="#69809d"/><rect x="-26" y="-10" width="52" height="56" rx="20" fill="#fff0b8"/></g>${[-58, -44, 52, 62].map(x => luaV(x, 0, .7)).join('')}`,
  b55: () => `${nui(-24, 0, 52, 84, '#9fb7e8', '#8099d2')}${nui(26, 0, 50, 108, '#b7a4ea', '#9883d4')}`,
  b56: () => `<ellipse cy="-10" rx="72" ry="22" fill="#5bb6d8"/>${taus(0, -42, .46, '#1a63c9')}`,
  b57: () => `<path d="M-52 0V-64H20V0z" fill="#a6caf5"/><path d="M-52-64l24-22v22l24-22v22l24-22v22z" fill="#6499d9"/><rect x="24" y="-104" width="14" height="104" fill="#69809d"/><path d="M20 0V-44q20-22 42 0V0z" fill="#94dccd"/><g fill="#fff0b8"><rect x="-42" y="-48" width="18" height="18" rx="4"/><rect x="-12" y="-48" width="18" height="18" rx="4"/><rect x="-28" y="-22" width="22" height="22" rx="8"/></g>${keoM(41, -20, .7, '#2f8bf0')}`,
  b58: () => `<g transform="translate(0 -56)"><circle r="38" fill="#ffb35c"/><path d="M-30-22q30 12 62 2M-37 8q36 16 73 2" stroke="#f09a3c" stroke-width="6" fill="none"/><ellipse rx="64" ry="13" fill="none" stroke="#ffe08a" stroke-width="7" transform="rotate(-16)"/></g>`,
};
const may = matchMedia('(prefers-reduced-motion: reduce)');

// một đoạn đường cong giữa hai chặng; tx là hướng đi ngang, 0 là đi thẳng lên
const doan = (a, b, K) => { const v = p => p.tx ? [p.tx * (a.tx && a.tx === b.tx ? (b.x - a.x) * p.tx * .45 : K), 0] : [0, -Math.min(K, Math.abs(a.y - b.y) * .5)], [ax, ay] = v(a), [bx, by] = v(b); return `C${a.x + ax} ${a.y + ay} ${b.x - bx} ${b.y - by} ${b.x} ${b.y}`; };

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
  const P = [dau, ...N, cuoi]; let d = `M${dau.x} ${dau.y}`; const den = []; for (let i = 1; i < P.length; i++) { d += doan(P[i - 1], P[i], K); den.push(d); }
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
  const cayS = cay.sort((a, b) => a[1] - b[1]).map(([x, y], i) => { const l = vung(y), k = .34 + rd() * .14; x = +x.toFixed(); y = +y.toFixed(); return l.cd === 8 ? sakura(x, y, k) : l.cd === 9 ? i % 3 ? `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-10 0V-50H10V0z" fill="#5c6e83"/><circle cy="-96" r="62" ${ld('#6fbf73', '#3f7d58')}/><circle cx="-18" cy="-114" r="24" ${ld('#92d58f', '#58966c')}/></g>` : bigShroom(x, y - 45, .3, ['#f05547', '#ff9d2e', '#a884dc'][i % 9 / 3 | 0]) : l.id === 'b55' ? `<path d="M${x} ${y}l-34 0 22-34h-14l24-34h-12l26-40 26 40h-12l24 34h-14l22 34z" transform="translate(${x} ${y}) scale(.6) translate(${-x} ${-y})" fill="#4f9b63"/>` : l.id === 'b57' ? keoM(x, y - 20, .9, ['#2f8bf0', '#ffc93c', '#5fc0b2'][i % 3]) : luaV(x, y, .7) + luaV(x + 22, y + 6, .6); }).join('');
  const may1 = [[.04, .3, .8], [.7, .2, .9], [.3, .62, .7], [.84, .78, .8]].map(([x, y, k]) => cloud(x * W, 60 + y * (mep - 60), k)).join('');
  return `<svg class="bdat" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="btroi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33246c"/><stop offset=".55" stop-color="#7a58b8"/><stop offset="1" stop-color="#b0cbec"/></linearGradient></defs><rect width="${W}" height="${mep + 80}" fill="url(#btroi)"/><g fill="#fff" class="bsao">${sao}</g><g class="drift" opacity=".85">${may1}</g>${dat}${cayS}
  <path d="${m.d}" class="dg1"/><path d="${m.d}" class="dg2"/><path d="${m.d}" class="dg3"/><path class="dgx"/>${N.map(n => `<g transform="translate(${n.lx.toFixed()} ${n.ly.toFixed()}) scale(${hep ? .92 : W < 900 ? .95 : 1.25})"><ellipse rx="70" ry="13" fill="#1d2b45" opacity=".12"/>${NOI[n.l.id]()}</g>`).join('')}</svg>`;
}

// Các chặng nhỏ của một bài, theo đúng thứ tự nên học. Mỗi chặng tối đa 3 sao:
// Nhớ lại và luyện tập tính theo số câu đúng ngay lần đầu, xem hết cách làm được 3 sao, trò chơi theo số lần sai.
const chang = l => {
  const s = st(l.id), d = i => Math.min(3, s.d2[i] || 0);
  return [{ h: 'nho', ten: 'Nhớ lại', ve: 'sach', sao: Math.min(3, s.nho || 0) },
    ...(l.phan ? l.phan.map((x, i) => ({ h: 'hoc-' + (i + 1), ten: x.ten, ve: i % 2 ? 'but' : 'bang', sao: d(i), da: s.ph?.[i] }))
      : [{ h: 'hoc', ten: 'Xem cách làm', ve: 'bang', sao: s.hoc ? 3 : 0 }, ...l.dang.map((x, i) => ({ h: 'tap-' + (i + 1), ten: x.ten, ve: 'but', sao: d(i) }))]),
    { h: 'choi', ten: l.game.ten, ve: 'choi', sao: Math.min(3, s.game || 0) }];
};
const tongSao = l => { const c = chang(l); return [c.reduce((a, x) => a + x.sao, 0), c.length * 3]; };
const changSau = l => { const c = chang(l), i = c.findIndex(x => !x.sao); return i < 0 ? c.length - 1 : i; };
const nhanSao = (a, b) => `<i class="tsao" role="img" aria-label="${a} trên ${b} sao">${star(1)}${a}/${b}</i>`;
const VE = {
  sach: () => '<g transform="translate(0 -34)"><path d="M0 24Q-26 8-56 18V-34Q-26-44 0-28 26-44 56-34V18Q26 8 0 24z" fill="#fff" stroke="#a884dc" stroke-width="6" stroke-linejoin="round"/><path d="M0-28V24" stroke="#a884dc" stroke-width="5"/><path d="M-44-18q18-5 32 2M-44-4q18-5 32 2M44-18q-18-5-32 2M44-4q-18-5-32 2" stroke="#9ac3f4" stroke-width="5" fill="none" stroke-linecap="round"/></g>',
  bang: () => `<path d="M-30 0-18-30M30 0 18-30" stroke="#5c6e83" stroke-width="7" stroke-linecap="round"/><rect x="-56" y="-98" width="112" height="70" rx="8" fill="#3f8f78" stroke="#c98a55" stroke-width="7"/><path d="M-38-78h34M-38-62h22" stroke="#fff" stroke-width="5" stroke-linecap="round"/><g transform="translate(24 -62)">${st5(15, '#ffd34d')}</g>`,
  but: () => '<rect x="-46" y="-92" width="74" height="90" rx="8" fill="#fff" stroke="#95bae8" stroke-width="6"/><path d="M-32-70h44M-32-52h44M-32-34h26" stroke="#c3d1e3" stroke-width="5" stroke-linecap="round"/><g transform="translate(34 -40) rotate(28)"><path d="M-9-44H9V22L0 38-9 22z" fill="#ffc93c"/><path d="M-9-44H9V-32H-9z" fill="#87b7f2"/><path d="M-4 31 0 38 4 31z" fill="#1d2b45"/></g>',
};
// Bản đồ nhỏ của một bài: phía trên là cảnh của bài, đường dẫn tới trò chơi
function xepBai(l, W) {
  const C = chang(l), hep = W < 640, Wc = Math.min(W, 1100), x0 = (W - Wc) / 2, N = [], RH = hep ? 184 : 262, canh = hep ? 190 : 150; let u = hep ? 176 : 200, dao = false;
  for (let i = 0; i < C.length;) {
    const con = C.length - i, n = hep ? 1 : con === 4 ? 2 : Math.min(3, con), fr = hep ? [.27] : n === 3 ? [.25, .56, .87] : [.38, .78];
    for (let k = 0; k < n; k++) { const f = dao ? 1 - fr[k] : fr[k], up = hep ? 0 : k % 2 ? 26 : -8; N.push({ c: C[i + k], i: i + k, x: x0 + f * Wc, u: u + up, tx: hep ? 0 : dao ? -1 : 1, lx: hep ? x0 + (dao ? .25 : .75) * Wc : x0 + f * Wc + (dao ? 1 : -1) * Math.min(Wc * .155, 170), lu: hep ? u - 44 : u + Math.max(up, k ? (k - 1) % 2 ? 26 : -8 : -8) + 34 }); }
    dao = !dao; i += n; u += RH;
  }
  // màn hình cao hơn bản đồ thì kéo dài phần trên cho kín
  const H = Math.max(u - RH + 170 + canh, innerHeight), P = [{ x: W / 2, y: H + 10, tx: 0 }, ...N], K = hep ? 70 : Math.min(140, Wc * .1), den = []; N.forEach(n => { n.y = H - n.u; n.ly = H - n.lu; });
  let d = `M${W / 2} ${H + 10}`; for (let i = 1; i < P.length; i++) { d += doan(P[i - 1], P[i], K); den.push(d); }
  return { W, H, RH, hep, N, d, den, canh: H - (u - RH) - 170 };
}
function veBai(l, m) {
  const { W, H, hep, N, canh } = m; let seed = 11 + l.so; const rd = () => (seed = seed * 16807 % 2147483647) / 2147483647, dat = DAT[l.id] || ['#e2d3fb', '#46356e'];
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', m.d); const ne = times(Math.ceil(p.getTotalLength() / 40), i => { const q = p.getPointAtLength(i * 40); return [q.x, q.y, 62]; });
  N.forEach(n => ne.push([n.x, n.y + 62, 116], [n.x, n.y - 50, 86], [n.lx, n.ly - 48, 98])); const cay = [];
  for (let i = 0; i < W * H / 2600 && cay.length < 40; i++) { const x = rd() * W, y = canh + 60 + rd() * (H - canh - 70); if (ne.every(([a, b, r]) => Math.hypot(a - x, b - y + 26) > r)) { cay.push([+x.toFixed(), +y.toFixed()]); ne.push([x, y - 26, 80]); } }
  const hoa = (x, y, c) => `<g transform="translate(${x} ${y})">${times(5, i => `<circle cx="${(9 * Math.cos(i * 1.257)).toFixed(1)}" cy="${(9 * Math.sin(i * 1.257)).toFixed(1)}" r="7" fill="${c}"/>`).join('')}<circle r="6" fill="#ffc93c"/></g>`;
  const trangTri = cay.sort((a, b) => a[1] - b[1]).map(([x, y], i) => i % 3 === 2 ? hoa(x, y, ['#fff', '#9ac3f4', '#c9a6f0'][i % 9 / 3 | 0]) : l.id === 'b58' ? `<g transform="translate(${x} ${y - 20})">${st5(17, '#ffe08a')}</g>` : l.id === 'b57' ? keoM(x, y - 20, .9, ['#2f8bf0', '#ffc93c', '#5fc0b2'][i % 3]) : l.id === 'b54' ? luaV(x, y, .7) + luaV(x + 22, y + 6, .6) : l.cd === 9 && i % 2 ? bigShroom(x, y - 45, .3, ['#f05547', '#ff9d2e', '#a884dc'][i % 3]) : sakura(x, y, .42)).join('');
  const w = W / 4, mep = `M0 ${canh}` + times(4, i => `q${w / 2} ${i % 2 ? 34 : -34} ${w} 0`).join('');
  return `${worldSvg(l.id, '0 120 1200 620', 'bcanh', 'xMidYMax slice').replace('<svg', `<svg style="height:${canh + 30}px"`).split('w' + l.id).join('bc' + l.id)}<svg class="bdat" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${mep}V${H}H0z" ${ld(...dat)}/><path d="${mep}" fill="none" stroke="#fff" stroke-width="7" opacity=".45"/>${trangTri}<path d="${m.d}" class="dg1"/><path d="${m.d}" class="dg2"/><path d="${m.d}" class="dg3"/><path class="dgx"/>${N.map(n => `<g transform="translate(${n.lx.toFixed()} ${n.ly.toFixed()}) scale(${n.c.ve === 'choi' ? hep ? 1 : 1.25 : hep ? .8 : 1})"><ellipse rx="66" ry="12" fill="#1d2b45" opacity=".12"/>${n.c.ve === 'choi' ? NOI[l.id]() : VE[n.c.ve]()}</g>`).join('')}</svg>`;
}

let BD = null; // bản đồ đang mở
// Mây và Bơ đi trên đường của bản đồ đang mở
const DOI = () => `<div class="doi" aria-hidden="true"><p class="noi"></p>${window.DI?.() || cat('mung') + capy('mung')}</div>`;
function diDuong(khung, m, den, ve) {
  const doi = khung.querySelector('.doi'), noi = khung.querySelector('.noi'), $p = d => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); return p; };
  const duong = $p(m.d), dai = m.den.map(d => $p(d).getTotalLength()); khung.querySelector('.dgx').setAttribute('d', m.den[den]);
  let hen = 0, cho = 0, raf = 0, theo = false;
  const dat = s => { const q = duong.getPointAtLength(s), dx = q.x - (parseFloat(doi.style.left) || q.x); if (Math.abs(dx) > .4 && s !== cho) doi.classList.toggle('lui', dx < 0); cho = s; doi.style.left = q.x + 'px'; doi.style.top = q.y + 'px'; return q; };
  const nhin = y => scrollTo({ top: khung.offsetTop + y - innerHeight * .56, behavior: 'instant' });
  const loi = t => { noi.textContent = t; noi.hidden = !t; clearTimeout(hen); if (t) hen = setTimeout(() => { noi.hidden = true; }, 9000); const r = noi.offsetWidth / 2, x = parseFloat(doi.style.left); noi.style.setProperty('--l', Math.max(r + 8 - x, Math.min(0, m.W - 8 - r - x)) + 'px'); };
  const o = { di: false, loi, nhin, dung: i => dat(dai[i]).y,
    // đi bộ dọc theo đường, màn hình đi theo cho đến khi học sinh tự cuộn
    toi(i, xong, nhanh) { cancelAnimationFrame(raf); const a = cho, b = dai[i]; if (may.matches || Math.abs(a - b) < 4) { nhin(dat(b).y); return xong?.(); }
      o.di = theo = true; loi(''); doi.classList.add('buoc'); const T0 = performance.now(), ms = Math.min(nhanh ? 1300 : 3200, 500 + Math.abs(a - b) * 2.4);
      const buoc = t => { const k = Math.min(1, Math.max(0, (t - T0) / ms)), e = k * k * (3 - 2 * k), q = dat(a + (b - a) * e); if (theo) nhin(q.y); if (k < 1) return raf = requestAnimationFrame(buoc); o.di = false; doi.classList.remove('buoc'); xong?.(); }; raf = requestAnimationFrame(buoc); } };
  const thoiTheo = () => { theo = false; }; addEventListener('wheel', thoiTheo, { passive: true }); addEventListener('touchstart', thoiTheo, { passive: true });
  BD = { W: m.W, ve, thoi: () => { clearTimeout(hen); cancelAnimationFrame(raf); removeEventListener('wheel', thoiTheo); removeEventListener('touchstart', thoiTheo); BD = null; } };
  return o;
}
// Dọn bản đồ cũ trước khi vẽ. Vẽ lại đúng bản đồ đang xem (vừa đồng bộ xong) thì trả về chỗ đang cuộn để giữ nguyên
function moBanDo(ten) { const giu = BD && main.querySelector('.bando')?.dataset.ten === ten && document.body.classList.contains('bd') ? scrollY : null; document.body.classList.add('bd'); document.body.classList.remove('hocp'); BD?.thoi(); document.querySelector('dialog.theb')?.close(); return giu; }
// Thẻ nổi giữa màn hình; bấm nút có data-vao thì gọi vao(giá trị)
function theNoi(h, vao) {
  const d = document.querySelector('dialog.theb') || document.body.appendChild(Object.assign(document.createElement('dialog'), { className: 'theb' }));
  d.onclick = e => { if (e.target === d || e.target.closest('[data-dong]')) return d.close(); const b = e.target.closest('[data-vao]'); if (b) { d.close(); vao(b.dataset.vao); } };
  d.setAttribute('aria-labelledby', 'thet'); d.innerHTML = `<button type="button" class="dongx" data-dong aria-label="Đóng"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/></svg></button>${h}`; snd('tap'); d.showModal();
}
const HOICHAC = (hinh, muon, ds, a, ta, b, tb) => `${hinh}<h2 id="thet">Bạn đã chắc chưa?</h2><p>Bạn muốn sang <b>${muon}</b>, nhưng chưa học xong ${ds}. Học theo thứ tự sẽ dễ hiểu hơn đấy!</p><div class="cot2"><button type="button" class="go" data-vao="${a}">${ta}</button><button type="button" class="ghostb" data-vao="${b}">${tb}</button></div>`;
const keRa = a => a.join(', ').replace(/, (\d+)$/, ' và $1');
const nutChang = (so, tt, x, y, p, id, nhan, sao, ten) => `<button type="button" class="nut ${tt}" data-bai="${id}" style="left:${x}px;top:${y}px;--p:${p}%" aria-label="${nhan}"><b>${so}</b>${sao}<span>${nb(ten).replace(/-/g, '\u2011')}</span></button>`;

function home() {
  document.title = 'Toán 3 cùng Mây và Bơ'; VE_DAU = 'home'; const giu = moBanDo('home');
  const goi = nextLesson(), xongHet = LESSONS.every(l => st(l.id).game), m = xepBanDo(document.documentElement.clientWidth), at = i => m.N.findIndex(n => n.l.id === i), daHoc = l => tongSao(l)[0] || Object.keys(st(l.id).ph || {}).length;
  main.innerHTML = `<h1 class="bten">Toán 3 cùng Mây và Bơ</h1><section class="bando" data-ten="home" style="height:${m.H}px" aria-label="Bản đồ bài học">${veBanDo(m)}
  <div class="bsap" style="top:${m.hep ? 96 : 92}px"><b>Chủ đề 11</b><span>Sắp mở</span></div>
  ${m.bien.map(b => `<h2 class="bbien" style="top:${b.y}px"><small>Chủ đề ${b.cd}</small>${nb(b.ten)}</h2>`).join('')}
  ${m.N.map(({ l, x, y }) => { const [a, b] = tongSao(l), tt = st(l.id).game ? 'xong' : l === goi ? 'goi' : daHoc(l) ? 'do' : 'xa'; return nutChang(l.so, tt, x, y, Math.round(a / b * 100), l.id, `Bài ${l.so}. ${l.ten}. ${a} trên ${b} sao. ${{ xong: 'Đã xong', goi: 'Bài nên học tiếp', do: 'Đang học dở', xa: 'Chưa học' }[tt]}`, a ? nhanSao(a, b) : '', l.ten); }).join('')}
  ${DOI()}
  <div class="bduoi"><button type="button" class="go" data-di="${goi.id}">${xongHet ? 'Ôn lại' : daHoc(goi) || goi !== LESSONS[0] ? 'Học tiếp' : 'Bắt đầu'} bài ${goi.so}</button><a class="ghostb" href="#tiem">${coin}<b>${S.xu}</b><span>${window.TRAI ? 'Ga-ra' : 'Tiệm'}</span></a><button type="button" class="ghostb" id="xemst">Sticker</button></div></section>${nutSoTay()}
  <section class="band album"><h2>Bộ sưu tập sticker</h2><p>${S.stk < STICK.length ? `Bạn có ${S.stk} trên ${STICK.length} sticker. Đúng ngay lần đầu thêm ${EVERY - S.pts % EVERY} câu nữa là có sticker mới. Chơi xong mỗi trò cũng được tặng một cái.` : 'Bạn đã sưu tập đủ tất cả sticker!'}</p><div class="stks">${STICK.map((x, i) => i < S.stk ? `<figure>${sticker(i)}<figcaption>${x[0]}</figcaption></figure>` : '<figure class="lock"><span>?</span></figure>').join('')}</div></section>
  <section class="band ward"><div class="me">${window.DI?.() || cat('mung') + capy('mung')}</div><div>${window.TRAI ? `<h2>Ga-ra xe</h2><p>Dùng xu để đổi xe, tàu và các bạn khổng lồ cho Mây và Bơ lái. Bạn đã có ${TATCA.filter(coMon).length} trên ${TATCA.length} món.</p>` : `<h2>Tiệm thời trang</h2><p>Dùng xu để đổi váy áo, mũ, kính và cánh cho Mây và Bơ. Bạn đã có ${S.own.length} trên ${Object.keys(WEAR).length} món.</p>`}<div class="row left0">${coins()}<a class="go" href="#tiem">${window.TRAI ? 'Vào ga-ra' : 'Vào tiệm'}</a></div></div></section><p class="cre">Giọng đọc do máy tạo (AI): VietTiny-TTS, giọng Trúc Ly</p>`;
  const khung = main.querySelector('.bando'), D = diDuong(khung, m, xongHet ? m.N.length - 1 : at(goi.id), home);
  const vao = id => { S.vt = id; save(true); D.toi(at(id), () => { location.hash = id; }, true); };
  // Thẻ của một bài. Nhảy qua bài chưa xong thì hỏi lại trước
  const the = l => {
    const [a, b] = tongSao(l), sot = LESSONS.slice(0, LESSONS.indexOf(l)).filter(x => !st(x.id).game), hinh = `<svg viewBox="0 -14 140 178" class="pet" aria-hidden="true">${stopArt(l.id)}</svg>`;
    theNoi(sot.length && !daHoc(l) ? HOICHAC(hinh, `bài ${l.so}`, sot.length > 4 ? `${sot.length} bài, bắt đầu từ bài ${sot[0].so}` : 'bài ' + keRa(sot.map(x => x.so)), sot[0].id, `Học bài ${sot[0].so} trước`, l.id, `Chắc rồi, sang bài ${l.so}`)
      : `${hinh}<small>Bài ${l.so}</small><h2 id="thet">${nb(l.ten)}</h2>${nhanSao(a, b)}<p>Bài này có ${chang(l).length} chặng. Chặng cuối là trò chơi ${l.game.ten}.</p><div class="cot2"><button type="button" class="go" data-vao="${l.id}">${st(l.id).game ? 'Ôn lại' : daHoc(l) ? 'Học tiếp' : 'Vào học'}</button></div>`, vao); };
  khung.onclick = e => { if (D.di) return; const g = e.target.closest('[data-di]'), b = e.target.closest('[data-bai]'); if (g) vao(g.dataset.di); else if (b) the(LESSONS.find(x => x.id === b.dataset.bai)); };
  main.querySelector('#xemst').onclick = () => main.querySelector('.album').scrollIntoView({ behavior: may.matches ? 'auto' : 'smooth' });
  // Mây và Bơ đứng ở bài vừa học; bài đó xong rồi thì đi tiếp đến bài gợi ý
  const cu = at(S.vt), dich = at(goi.id), chao = () => { const l = m.N.find(n => n.l.id === S.vt)?.l; D.loi(xongHet ? 'Mình đi hết đường rồi, giỏi quá!' : l && l !== goi ? `Mình đang ở bài ${l.so}` : goi === LESSONS[0] && !daHoc(goi) ? 'Mình bắt đầu ở đây nhé!' : daHoc(goi) ? `Học tiếp bài ${goi.so} nhé!` : `Tiếp theo là bài ${goi.so} nhé!`); };
  const y = D.dung(cu < 0 ? dich : cu); if (cu < 0) S.vt = goi.id; if (giu === null) D.nhin(y); else scrollTo({ top: giu, behavior: 'instant' });
  if (cu >= 0 && cu !== dich && !xongHet && st(S.vt).game) { S.vt = goi.id; save(true); D.toi(dich, chao); } else chao(); baoCongThuc();
}

// Trang của một bài: các chặng nhỏ, mỗi chặng có sao riêng
function vBai(l) {
  document.title = `Bài ${l.so} - Toán 3 cùng Mây và Bơ`; const giu = moBanDo(l.id), m = xepBai(l, document.documentElement.clientWidth), C = chang(l), goi = changSau(l), het = C.every(c => c.sao), [a, b] = tongSao(l), sau = nextLesson();
  main.innerHTML = `<div class="bten bba"><h1>Bài ${l.so}. ${nb(l.ten)}</h1><p>${nhanSao(a, b)}<small>Sách giáo khoa trang ${l.sgk}</small></p></div><section class="bando" data-ten="${l.id}" style="height:${m.H}px" aria-label="Các chặng của bài ${l.so}">${veBai(l, m)}
  ${m.N.map(({ c, i, x, y }) => { const tt = c.sao ? 'xong' : i === goi ? 'goi' : c.da ? 'do' : 'xa', ten = c.ve === 'choi' ? 'Trò chơi: ' + c.ten : c.ten; return nutChang(i + 1, tt, x, y, Math.round(c.sao / 3 * 100), i, `Chặng ${i + 1}. ${ten}. ${c.sao} trên 3 sao`, stars(c.sao), ten); }).join('')}
  ${DOI()}
  <div class="bduoi">${het ? sau !== l && !st(sau.id).game ? `<a class="go" href="#home">Đi tiếp bài ${sau.so}</a>` : '<a class="go" href="#home">Về bản đồ lớn</a>' : `<button type="button" class="go" data-di="${goi}">${a ? 'Đi tiếp' : 'Bắt đầu'} chặng ${goi + 1}</button><a class="ghostb" href="#home">Bản đồ lớn</a>`}${het ? `<a class="ghostb" href="#${l.id}-tap">Luyện trộn</a>` : ''}</div></section>${nutSoTay()}`; VE_DAU = l.id;
  const khung = main.querySelector('.bando'), D = diDuong(khung, m, het ? C.length - 1 : goi, () => vBai(l)), VC = S.vc ??= {};
  const vao = i => { i = +i; VC[l.id] = i; save(true); D.toi(i, () => { location.hash = `${l.id}-${C[i].h}`; }, true); };
  khung.onclick = e => { if (D.di) return; const g = e.target.closest('[data-di]'), n = e.target.closest('[data-bai]'); if (g) return vao(g.dataset.di); if (!n) return; const i = +n.dataset.bai, sot = C.map((c, k) => k < i && !c.sao ? k + 1 : 0).filter(Boolean);
    if (sot.length && !C[i].sao && !C[i].da) theNoi(HOICHAC(capy('mung'), `chặng ${i + 1}`, 'chặng ' + keRa(sot), sot[0] - 1, `Học chặng ${sot[0]} trước`, i, `Chắc rồi, sang chặng\u00a0${i + 1}`), vao); else vao(i); };
  const cu = VC[l.id] ?? -1, chao = () => { const i = VC[l.id]; D.loi(het ? a === b ? 'Đủ hết sao rồi, giỏi quá!' : 'Xong cả bài rồi! Chơi lại để thêm sao nhé.' : i === goi ? a ? `Tiếp theo là chặng ${goi + 1} nhé!` : 'Mình bắt đầu ở đây nhé!' : `Mình đang ở chặng ${i + 1}`); };
  const y = D.dung(cu < 0 ? goi : cu); if (cu < 0) VC[l.id] = goi; if (giu === null) D.nhin(y); else scrollTo({ top: giu, behavior: 'instant' });
  if (cu >= 0 && cu !== goi && !het && C[cu].sao) { VC[l.id] = goi; save(true); D.toi(goi, chao); } else chao(); baoCongThuc();
}
let hd = 0; addEventListener('resize', () => { clearTimeout(hd); hd = setTimeout(() => { if (BD && BD.W !== document.documentElement.clientWidth) { const ve = BD.ve; BD.thoi(); ve(); } }, 200); });
