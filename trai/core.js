// Hàm dùng chung: số ngẫu nhiên, đọc số, chữ số La Mã, hình vẽ SVG
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[R(0, a.length - 1)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uniq = a => [...new Set(a)];
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const f = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const nb = h => String(h).replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0'); // số không bị ngắt dòng giữa chừng
const digs = n => String(n).split('').map(Number);
const cap = s => s[0].toUpperCase() + s.slice(1);
const NAMES = ['Lan', 'Bình', 'Na', 'Hoa', 'Minh', 'Tuấn', 'Hà', 'Sơn'];
const HANG = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn'];

// ---- Đọc số (theo cách đọc trong sách: linh, mốt, tư, lăm) ----
const CS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
function read2(n) {
  const t = Math.floor(n / 10), u = n % 10;
  if (!t) return CS[u];
  const a = t === 1 ? 'mười' : CS[t] + ' mươi';
  if (!u) return a;
  return a + ' ' + (u === 1 && t > 1 ? 'mốt' : u === 4 && t > 1 ? 'tư' : u === 5 ? 'lăm' : CS[u]);
}
function read3(n, full) {
  const h = Math.floor(n / 100), r = n % 100;
  if (!h && !full) return read2(r);
  return CS[h] + ' trăm' + (!r ? '' : r < 10 ? ' linh ' + (r === 4 ? 'tư' : CS[r]) : ' ' + read2(r));
}
function readNum(n) {
  if (n >= 1000) { const k = Math.floor(n / 1000), r = n % 1000; return read3(k) + ' nghìn' + (r ? ' ' + read3(r, true) : ''); }
  return read3(n);
}
const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
const partsOf = n => { const d = digs(n), L = d.length; return d.map((x, i) => x * 10 ** (L - 1 - i)).filter(x => x); };
const compo = n => { const d = digs(n), L = d.length; return d.map((x, i) => `${x} ${HANG[L - 1 - i]}`).join(', ').replace(/, ([^,]*)$/, ' và $1'); };
const roundTo = (n, p) => Math.floor((n + p / 2) / p) * p;

// ---- Hình vẽ ----
const svg = (w, h, body, cls = '', label = '') => `<svg viewBox="0 0 ${w} ${h}" class="${cls}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" ${o}>${s}</text>`;

function clock(h, m, o = {}) {
  const lab = o.rom ? ROM : null, C = 100; let b = '';
  for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, r = i % 5 ? 84 : 80; b += `<line x1="${C + r * Math.sin(a)}" y1="${C - r * Math.cos(a)}" x2="${C + 88 * Math.sin(a)}" y2="${C - 88 * Math.cos(a)}" stroke="#405165" stroke-width="${i % 5 ? 1.2 : 3}"/>`; }
  for (let i = 1; i <= 12; i++) { const a = i * 30 * Math.PI / 180; b += T(C + 66 * Math.sin(a), C - 66 * Math.cos(a), lab ? lab[i] : i, `font-size="${lab ? 18 : 24}" font-weight="700" fill="#1d2b45"`); }
  const ha = (h % 12) * 30 + m / 2, ma = m * 6;
  b += `<g class="hh" transform="rotate(${ha} 100 100)"><path d="M95 104 97 58 100 50 103 58 105 104z" fill="#1a63c9"/></g><g class="mh" transform="rotate(${ma} 100 100)"><path d="M96.500 106 98 30 100 22 102 30 103.500 106z" fill="#3a9c8c"/><circle cx="100" cy="40" r="16" fill="transparent"/></g><circle cx="100" cy="100" r="6" fill="#1d2b45"/>`;
  return svg(200, 200, `<circle cx="100" cy="100" r="98" fill="${o.c || '#9ac3f4'}"/><circle cx="100" cy="100" r="90" fill="#fffdf5"/>${b}`, 'clock', o.hide ? 'Mặt đồng hồ' : 'Đồng hồ kim');
}
// Bảng hàng với các thẻ số
function pv(n, L = String(n).length, lit = -1, upto = 9) {
  const d = String(n).padStart(L, '0').split('').map(Number);
  return `<div class="pv" style="--n:${L}">${d.map((x, i) => { const p = L - 1 - i; return `<div class="${p === lit ? 'lit' : ''}"><b>${cap(HANG[p])}</b><span>${times(i <= upto ? x : 0, () => `<u class="p${p}">${f(10 ** p)}</u>`).join('')}</span><em>${i <= upto ? x : '?'}</em></div>`; }).join('')}</div>`;
}
// Tia số: vals là các số; ô '?' là số cần tìm
const line = (vals, mark = -1) => { const n = vals.length, s = 560 / n; return svg(600, 86, `<path d="M10 24H588m-12-8 12 8-12 8" fill="none" stroke="currentColor" stroke-width="3"/>${vals.map((v, i) => { const x = 14 + s * (i + .5); return `<line x1="${x}" x2="${x}" y1="15" y2="33" stroke="currentColor" stroke-width="3"/>${i === mark ? `<circle cx="${x}" cy="24" r="10" fill="#1a63c9"/>` : ''}${T(x, 62, typeof v === 'number' ? f(v) : v, `font-size="${n > 7 ? 24 : 32}" font-weight="700" fill="${i === mark ? '#1a63c9' : 'currentColor'}"`)}`; }).join('')}`, 'line'); };
// Trục làm tròn: vị trí của n giữa hai số tròn
function roundLine(n, p, arrow = 1) {
  const lo = Math.floor(n / p) * p, x = 60 + 480 * (n - lo) / p, up = roundTo(n, p) > lo;
  return svg(600, 138, `<path d="M60 74H540" stroke="currentColor" stroke-width="4"/>${times(11, i => `<line x1="${60 + 48 * i}" x2="${60 + 48 * i}" y1="${i % 5 ? 67 : 60}" y2="${i % 5 ? 81 : 88}" stroke="currentColor" stroke-width="3"/>`).join('')}${T(68, 114, f(lo), 'font-size="33" font-weight="700" fill="currentColor"')}${T(300, 114, f(lo + p / 2), 'font-size="32" fill="currentColor"')}${T(530, 114, f(lo + p), 'font-size="33" font-weight="700" fill="currentColor"')}${arrow ? `<path d="M${x} 44Q${(x + (up ? 540 : 60)) / 2} 6 ${up ? 540 : 60} 52" fill="none" stroke="#1a63c9" stroke-width="4" stroke-dasharray="7 6"/>` : ''}<circle cx="${x}" cy="74" r="11" fill="#1a63c9"/>${T(Math.min(510, Math.max(90, x + (up ? -52 : 52))), 26, f(n), 'font-size="36" font-weight="800" fill="#1a63c9"')}`, 'line');
}

// Bảng so sánh hai số theo từng hàng
function cmpView(a, b, hot = -1) {
  const L = Math.max(String(a).length, String(b).length), row = n => { const d = String(n).padStart(L, ' ').split(''); return `<b>${f(n)}</b>` + d.map((x, i) => `<i class="${i === hot ? 'hot' : i < hot ? 'old' : ''}">${x}</i>`).join(''); };
  return `<div class="cmpv" style="--n:${L}"><b>Số</b>${times(L, i => `<small>${cap(HANG[L - 1 - i])}</small>`).join('')}${row(a)}${row(b)}</div>`;
}
const big = s => `<div class="big">${s}</div>`;
const tiles = a => `<div class="tiles">${a.map(x => `<span>${x}</span>`).join('')}</div>`;

// ---- Nhân vật ----
const HEART = 'M12 21C4 15 1 11 1 7a5.500 5.500 0 0 1 11-1.500A5.500 5.500 0 0 1 23 7c0 4-3 8-11 14z';
const heart = on => svg(24, 24, `<path d="${window.TRAI ? 'M14 1 4 14h7l-2 9L20 9h-7z' : HEART}" fill="${on ? window.TRAI ? '#ffc21f' : 'var(--hot)' : 'none'}" stroke="${window.TRAI ? '#e08a00' : 'var(--hot)'}" stroke-width="2"/>`, 'heart');
const star = on => svg(24, 24, `<path d="M12 1.500l3.200 6.800 7.300.9-5.400 5.100 1.400 7.400L12 18.100l-6.500 3.600 1.400-7.400L1.500 9.200l7.300-.9z" fill="${on ? '#ffbf2e' : 'none'}" stroke="${on ? '#c98200' : 'currentColor'}" stroke-width="1.500" stroke-linejoin="round"/>`, 'star');
const stars = n => `<span class="stars" role="img" aria-label="${n} trên 3 sao">${times(3, i => star(i < n)).join('')}</span>`;
// Mèo Mây: mèo trắng mũm mĩm, má phính, có mảng lông đào và xám
function catArt(wear, mood = 'vui') {
  const e = mood === 'mung' ? '<path d="M33 83q9-13 18 0M89 83q9-13 18 0" stroke="#1d2b45" stroke-width="4.500" fill="none" stroke-linecap="round"/>' : mood === 'buon' ? '<path d="M33 78q9 8 18 0M89 78q9 8 18 0" stroke="#1d2b45" stroke-width="4.500" fill="none" stroke-linecap="round"/>' : '<g fill="#2c1230"><ellipse cx="42" cy="79" rx="9.500" ry="11"/><ellipse cx="98" cy="79" rx="9.500" ry="11"/></g><path d="M34 84a9.500 11 0 0 0 16 0q-8-5-16 0zM90 84a9.500 11 0 0 0 16 0q-8-5-16 0z" fill="#4fb3a2"/><g fill="#fff"><circle cx="45.500" cy="74" r="4"/><circle cx="101.500" cy="74" r="4"/><circle cx="38" cy="83" r="1.800"/><circle cx="94" cy="83" r="1.800"/></g>';
  const D = k => drawWear(wear, k, 'cat'), o = outfit(wear);
  const dau = `<path d="M19 58C12 34 17 20 24 18c9 0 21 8 28 17zM121 58c7-24 2-38-5-40-9 0-21 8-28 17z" fill="#fff" stroke="#ecc3d4" stroke-width="1.500"/><path d="M24 46c-2-11-1-17 2-19 6 2 11 5 15 9zM116 46c2-11 1-17-2-19-6 2-11 5-15 9z" fill="#ffb3cd"/>
  <path d="M70 27c33 0 52 16 58 40 7 27-14 48-58 48S5 94 12 67c6-24 25-40 58-40z" fill="#fff" stroke="#ecc3d4" stroke-width="1.500"/><path d="M88 29c22 5 35 18 40 37-18 4-38-10-40-37z" fill="#ffc79a"/><path d="M46 31C28 36 17 47 13 63c16 2 32-10 33-32z" fill="#cfc6d8"/><path d="M66 28v11M74 28v11" stroke="#e6cfd9" stroke-width="3.500" stroke-linecap="round"/>
  <ellipse cx="25" cy="95" rx="12" ry="8" fill="#ffa9c6"/><ellipse cx="115" cy="95" rx="12" ry="8" fill="#ffa9c6"/>${e}<path d="M65.500 88h9q0 4-4.500 6-4.500-2-4.500-6z" fill="#e8558a"/><path d="M58 96q6 7 12 0q6 7 12 0" stroke="#1d2b45" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M8 84l-9-3M8 91l-9 2M132 84l9-3M132 91l9 2" stroke="#d9b3c4" stroke-width="2" stroke-linecap="round"/>`;
  if (dangDung(o)) { // đứng: mũm mĩm hoặc thon gọn
    const F = dangCua(o, 'cat'), b = F.beo, [l, p] = F.ft, r = b ? 11 : 8;
    return `${D('back')}<path d="M${b ? 108 : 98} 140c22 4 32-8 27-22-4-9-15-6-13 2 2 7-6 10-16 6z" fill="#ffc79a" stroke="#eeb08a" stroke-width="1.200"/><g fill="#fff" stroke="#ecc3d4" stroke-width="1.500">${[l, p].map(x => `<rect x="${x - r}" y="126" width="${r * 2}" height="32" rx="${r - 1}"/><ellipse cx="${x}" cy="156" rx="${b ? 17 : 13}" ry="${b ? 7.500 : 6.500}"/>`).join('')}</g><g fill="#ffb3cd"><ellipse cx="${l}" cy="157" rx="5.500" ry="3"/><ellipse cx="${p}" cy="157" rx="5.500" ry="3"/></g>${D('feet')}${WEAR[o.body] ? `<path d="M${b ? 40 : 52} ${b ? 92 : 78}h${b ? 60 : 36}l6 34H${b ? 34 : 46}z" fill="#fff"/>${D('body')}` : `<path d="M54 78Q43 96 44 120 46 137 70 137 94 137 96 120 97 96 86 78z" fill="#fff" stroke="#ecc3d4" stroke-width="1.500"/><ellipse cx="70" cy="119" rx="15" ry="13" fill="#fff0f5"/>${BODY.cat.arm}`}${o.neck ? D('neck') : WEAR[o.body] ? '' : '<path d="M52 86q18 9 36 0l1 5q-19 10-38 0z" fill="#ff5c9a"/><circle cx="70" cy="95" r="4.800" fill="#ffc93c"/><path d="M70 95v4M66 94h8" stroke="#b97a12" stroke-width="1.300"/>'}<g transform="translate(70 2) scale(${F.h}) translate(-70 -2)">${dau}${D('eyes')}${D('head')}</g>${D('hand')}`;
  }
  return `${D('back')}<path d="M108 146c22 4 32-8 27-22-4-9-15-6-13 2 2 7-6 10-16 6z" fill="#ffc79a" stroke="#eeb08a" stroke-width="1.200"/><path d="M70 98c36 0 54 18 52 38-1 16-20 23-52 23s-51-7-52-23c-2-20 16-38 52-38z" fill="#fff" stroke="#ecc3d4" stroke-width="1.500"/><path d="M112 114c12 14 13 32-4 40-8 3-18 4.500-28 5 22-9 34-24 32-45z" fill="#f8e3ec"/><ellipse cx="70" cy="142" rx="27" ry="15" fill="#fff3f7"/>${D('body')}
  <path d="M30 128q-12 4-8 14 8 6 16-2zM110 128q12 4 8 14-8 6-16-2z" fill="#fff" stroke="#ecc3d4" stroke-width="1.500"/><g fill="#fff" stroke="#ecc3d4" stroke-width="1.500"><ellipse cx="46" cy="156" rx="17" ry="8"/><ellipse cx="94" cy="156" rx="17" ry="8"/></g><g fill="#ffb3cd"><ellipse cx="46" cy="157" rx="6" ry="3.500"/><ellipse cx="94" cy="157" rx="6" ry="3.500"/></g>
  ${D('feet')}${dau}
  ${o.neck || o.body ? D('neck') : `<path d="M38 112q32 15 64 0l2 7q-34 16-68 0z" fill="#ff5c9a"/><circle cx="70" cy="124" r="7" fill="#ffc93c"/><path d="M70 124v6M64 122h12" stroke="#b97a12" stroke-width="1.800"/>`}${D('eyes')}${D('head')}${D('hand')}`;
}
const cat = (mood, wear = window.WORN?.('cat'), cls = 'pet') => `<svg viewBox="0 -14 140 178" class="${cls}" aria-hidden="true">${catArt(wear, mood)}</svg>`;
// Capybara Bơ: tròn ủm, má phính, đội quả quýt
function capyArt(mood = 'vui', wear) {
  const D = k => drawWear(wear, k, 'capy'), o = outfit(wear);
  const e = mood === 'mung' ? '<path d="M22 66q8-11 16 0M102 66q8-11 16 0" stroke="#3b2015" stroke-width="4.500" fill="none" stroke-linecap="round"/>' : '<ellipse cx="31" cy="66" rx="7" ry="8" fill="#3b2015"/><ellipse cx="109" cy="66" rx="7" ry="8" fill="#3b2015"/><g fill="#fff"><circle cx="33.500" cy="62.500" r="2.800"/><circle cx="111.500" cy="62.500" r="2.800"/></g>';
  const dau = `<circle cx="21" cy="36" r="11" fill="#a5713f"/><circle cx="119" cy="36" r="11" fill="#a5713f"/><circle cx="22" cy="38" r="5.500" fill="#f0b0a4"/><circle cx="118" cy="38" r="5.500" fill="#f0b0a4"/>
  <path d="M70 24c36 0 53 13 60 40 8 32-16 54-60 54S2 96 10 64c7-27 24-40 60-40z" fill="#cf9864"/><path d="M103 30c15 7 23 18 27 34 8 32-16 54-60 54 42-10 58-44 33-88z" fill="#b98050"/>
  <path d="M70 62c25 0 38 11 38 25s-14 26-38 26-38-12-38-26 13-25 38-25z" fill="#a9754a"/><ellipse cx="56" cy="70" rx="14" ry="5" fill="#fff" opacity=".13"/><path d="M56 80q6-6 10 1M84 80q-6-6-10 1" stroke="#3b2015" stroke-width="4.500" fill="none" stroke-linecap="round"/><path d="M70 86v6M58 95q6 7 12-1 6 8 12 1" stroke="#3b2015" stroke-width="3.500" fill="none" stroke-linecap="round"/>${e}
  <ellipse cx="18" cy="86" rx="11" ry="7.500" fill="#ff9d94" opacity=".85"/><ellipse cx="122" cy="86" rx="11" ry="7.500" fill="#ff9d94" opacity=".85"/>`, mu = `${D('eyes')}${o.head ? D('head') : `<circle cx="70" cy="12" r="15" fill="#ff9d2e"/><path d="M80 2a15 15 0 0 1-18 23 18 18 0 0 0 18-23z" fill="#e67f12"/><path d="M70-2q9-10 17-4-6 8-17 4z" fill="#5cae5f"/>`}`;
  if (dangDung(o)) {
    const F = dangCua(o, 'capy'), b = F.beo, [l, p] = F.ft, r = b ? 12 : 9.500;
    return `${D('back')}<g fill="#a5713f">${[l, p].map(x => `<rect x="${x - r}" y="124" width="${r * 2}" height="34" rx="${r - 1}"/>`).join('')}</g><g fill="#835632">${[l, p].map(x => `<ellipse cx="${x}" cy="156" rx="${b ? 18 : 14}" ry="${b ? 7.500 : 6.500}"/>`).join('')}</g><g fill="#e9a99b"><ellipse cx="${l}" cy="157" rx="6" ry="3"/><ellipse cx="${p}" cy="157" rx="6" ry="3"/></g>${D('feet')}${WEAR[o.body] ? `<path d="M${b ? 36 : 48} ${b ? 92 : 78}h${b ? 68 : 44}l6 34H${b ? 30 : 42}z" fill="#c08a58"/>${D('body')}` : `<path d="M52 78Q38 96 40 120 42 138 70 138 98 138 100 120 102 96 88 78z" fill="#c08a58"/><path d="M88 78Q102 96 100 120 98 138 70 138 92 128 86 84z" fill="#a5713f"/><ellipse cx="70" cy="118" rx="19" ry="15" fill="#e2b98a"/>${wide(1.12, 70, BODY.capy.arm)}`}${D('neck')}<g transform="translate(70 2) scale(${F.h}) translate(-70 -2)">${dau}${mu}</g>${D('hand')}`;
  }
  return `${D('back')}<path d="M70 92c42 0 64 20 63 44-1 17-24 24-63 24S8 153 7 136c-1-24 21-44 63-44z" fill="#c08a58"/><path d="M116 106c14 10 18 20 17 30-1 17-24 24-63 24 34-6 52-24 46-54z" fill="#a5713f"/><ellipse cx="70" cy="140" rx="36" ry="19" fill="#e2b98a"/>${D('body')}
  <path d="M26 128q-12 5-8 15 9 6 18-3zM114 128q12 5 8 15-9 6-18-3z" fill="#a5713f"/><g fill="#835632"><ellipse cx="44" cy="157" rx="18" ry="7.500"/><ellipse cx="96" cy="157" rx="18" ry="7.500"/></g><g fill="#e9a99b"><ellipse cx="44" cy="158" rx="7" ry="3.500"/><ellipse cx="96" cy="158" rx="7" ry="3.500"/></g>
  ${D('feet')}${dau}${D('neck')}${mu}${D('hand')}`;
}
const capy = (mood, wear = window.WORN?.('capy'), cls = 'pet') => `<svg viewBox="0 -14 140 178" class="${cls}" aria-hidden="true">${capyArt(mood, wear)}</svg>`;
const yuzu = '<svg viewBox="0 0 80 84" aria-hidden="true"><circle cx="40" cy="46" r="36" fill="#ffab3d"/><path d="M62 18a36 36 0 0 1-44 56 42 42 0 0 0 44-56z" fill="#ee8a1c"/><ellipse cx="26" cy="30" rx="10" ry="6" fill="#ffd28a" transform="rotate(-35 26 30)"/><path d="M40 12q14-16 28-6-10 13-28 6z" fill="#5cae5f"/></svg>';

// ---- Quy tắc viết đúng như câu trong sách giáo khoa (Toán 3 tập hai, Kết nối tri thức) ----
// Câu trong sách luôn đứng trước; công thức ngắn (gon) chỉ để minh hoạ thêm, tr là số trang.
const gon = (s, ten = 'Viết gọn') => `<small class="gon${ten === 'Nhớ thêm' ? ' dai' : ''}">${ten}: <b>${s}</b></small>`;
const luat = (cau, tr, g = '') => `${cau}${g}<small class="sgk">Sách giáo khoa trang ${tr}</small>`;
const LUAT = {
  so: luat('Số gồm 3 nghìn, 4 trăm, 2 chục và 1 đơn vị. Viết là: 3 421. Đọc là: Ba nghìn bốn trăm hai mươi mốt.', 4, gon('hàng nào không có thì viết chữ số 0', 'Nhớ thêm')),
  cmp: luat('Trong hai số, số nào có ít chữ số hơn thì bé hơn. Nếu hai số có cùng số chữ số thì so sánh từng cặp chữ số ở cùng một hàng, kể từ trái sang phải.', 9),
  lama: luat('Một số chữ số La Mã thường dùng. I: một. V: năm. X: mười.', 12, gon('I đứng sau thì cộng, I đứng trước V hoặc X thì trừ', 'Nhớ thêm')),
  tron: luat('Khi làm tròn số đến hàng chục, ta so sánh chữ số hàng đơn vị với 5. Khi làm tròn số đến hàng trăm, ta so sánh chữ số hàng chục với 5. Nếu chữ số đó bé hơn 5 thì làm tròn xuống, còn lại thì làm tròn lên.', '15 và 16'),
  cvTG: luat('Tổng độ dài các cạnh của hình tam giác, hình tứ giác là chu vi của hình đó.', 21),
  cvCN: luat('Muốn tính chu vi hình chữ nhật ta lấy chiều dài cộng chiều rộng (cùng đơn vị đo) rồi nhân với 2.', 23, gon('chu vi = (dài + rộng) × 2')),
  cvV: luat('Muốn tính chu vi hình vuông ta lấy độ dài một cạnh nhân với 4.', 23, gon('chu vi = cạnh × 4')),
  ss: luat('Hình nằm hoàn toàn trong hình khác thì có diện tích bé hơn. Hai hình gồm số ô vuông bằng nhau thì có diện tích bằng nhau.', 26),
  cm2: luat('Xăng-ti-mét vuông là một đơn vị đo diện tích. Xăng-ti-mét vuông là diện tích của hình vuông có cạnh dài 1 cm. Xăng-ti-mét vuông viết tắt là cm².', 28),
  dtCN: luat('Muốn tính diện tích hình chữ nhật ta lấy chiều dài nhân với chiều rộng (cùng đơn vị đo).', 30, gon('diện tích = dài × rộng')),
  dtV: luat('Muốn tính diện tích hình vuông ta lấy độ dài một cạnh nhân với chính nó.', 32, gon('diện tích = cạnh × cạnh')),
  canh: 'Muốn tìm độ dài một cạnh hình vuông ta lấy chu vi chia cho 4. Hình ghép thì chỉ tính đường bao bên ngoài.' + gon('cạnh = chu vi : 4'),
};
// ---- Trình bày bài giải như trong sách: câu trả lời, phép tính có đơn vị trong ngoặc, đáp số ----
const bai = (st, dap = '') => st.map(([a, b]) => `<span class="lg">${a} là:</span> <span class="lg pt">${b}</span> `).join('') + (dap ? `<span class="lg ds">Đáp số: ${dap}.</span>` : '');
const cau = (ten, tinh) => `<span class="nb">${ten} là:</span><span class="brk"></span><span class="nb">${tinh}</span>`;
