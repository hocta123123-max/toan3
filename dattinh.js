// Dùng chung cho chủ đề 10: đặt tính rồi tính (cộng, trừ, nhân, chia), tính nhẩm, bài toán có lời văn, khung trò chơi nhiều chặng.
// Lời từng bước theo cách các em được dạy ở lớp: "2 cộng 2 bằng 4, nhớ 1 là 5, viết 5." và "3 nhớ 1 là 4; 4 trừ 4 bằng 0, viết 0."
const DAU = o => o === '-' ? '−' : o;
const HG = ['đơn vị', 'chục', 'trăm', 'nghìn'];
function trace(op, a, b) {
  if (op === ':') return traceDiv(a, b);
  const A = digs(a).reverse(), B = digs(b).reverse(), st = [], res = op === '+' ? a + b : op === '-' ? a - b : a * b, S = op === '×' ? A.length : Math.max(A.length, B.length); let c = 0;
  for (let i = 0; i < S; i++) {
    const x = A[i], y = B[i], last = i === S - 1; let say, d, nc = 0;
    if (op === '+') {
      const s = (x ?? 0) + (y ?? 0) + c; nc = !last && s > 9 ? 1 : 0; d = nc ? s - 10 : s; const end = `, viết ${d}${nc ? ' nhớ 1' : ''}.`, z = x ?? y;
      say = x === undefined || y === undefined ? c ? `${z} thêm 1 bằng ${s}${end}` : `Hạ ${z}, viết ${z}.` : c ? `${x} cộng ${y} bằng ${x + y}, nhớ 1 là ${s}${end}` : `${x} cộng ${y} bằng ${s}${end}`;
    } else if (op === '-') {
      const viet = v => last && !v && i ? '.' : `, viết ${v}${nc ? ' nhớ 1' : ''}.`, z = (y ?? 0) + c, pre = c && y !== undefined ? `${y} nhớ 1 là ${z}; ` : '';
      if (y === undefined && !c) { d = x; say = `Hạ ${x}, viết ${x}.`; }
      else if (x < z) { nc = 1; d = x + 10 - z; say = `${pre}${x} không trừ được ${z}, lấy ${x + 10} trừ ${z} bằng ${d}${viet(d)}`; }
      else { d = x - z; say = `${pre}${x} trừ ${z} bằng ${d}${viet(d)}`; }
    } else {
      const p = b * x, s = p + c; nc = last ? 0 : Math.floor(s / 10); d = last ? s : s % 10;
      say = `${b} nhân ${x} bằng ${p}${c ? `, thêm ${c} bằng ${s}` : ''}, viết ${d}${nc ? ` nhớ ${nc}` : ''}.`;
    }
    st.push({ say, nho: nc }); c = nc;
  }
  return { op, a, b, res, st, rem: 0, W: Math.max(A.length, op === '×' ? 1 : B.length, String(res).length) };
}
function traceDiv(a, b) {
  const D = digs(a), st = []; let i = 0, cur = D[0], prev = null; if (cur < b && D.length > 1) { i = 1; cur = cur * 10 + D[1]; }
  for (; i < D.length; i++) {
    if (prev !== null) cur = prev * 10 + D[i];
    const q = Math.floor(cur / b), r = cur - q * b;
    st.push({ i, cur, q, r, say: `${prev === null ? '' : prev ? `Hạ ${D[i]}, được ${cur}; ` : `Hạ ${D[i]}; `}${cur} chia ${b} được ${q}, viết ${q}. ${q} nhân ${b} bằng ${q * b}; ${cur} trừ ${q * b} bằng ${r}, viết ${r}.` }); prev = r;
  }
  return { op: ':', a, b, D, st, res: Math.floor(a / b), rem: a % b };
}
const pt = t => `${f(t.a)} ${DAU(t.op)} ${f(t.b)}`, kq = t => f(t.res) + (t.rem ? ` (dư ${t.rem})` : '');
const buoc = t => t.st.map(s => `<span class="lg">${s.say}</span>`).join('') + `<span class="lg pt"><b>${pt(t)} = ${kq(t)}</b></span>`;
// Phép tính theo cột. kieu: 'cham' chạm từng cột để hiện kết quả; 'trong' ô trống ở kết quả; 'du' hiện đủ.
// an: các chữ số bị giấu, ví dụ { a: [0], r: [1, 2] } (vị trí tính từ hàng đơn vị); som: số bước đã làm sẵn
function cot(t, kieu = 'du', { an, som = 0, res = t.res, ha } = {}) {
  if (t.op === ':') return chia(t, kieu, som, ha);
  const n = t.st.length, W1 = Math.max(t.W, String(res).length), g = (v, c, k) => { const s = String(v), d = s[s.length - 1 - c]; return d === undefined ? '' : an?.[k]?.includes(c) ? `[[${d}]]` : d; };
  const col = c => {
    const s = Math.min(c, n - 1), nho = c && c < n ? t.st[c - 1].nho : 0, d = g(res, c, 'r'), hien = kieu === 'du' || s < som;
    const r = kieu === 'trong' && d !== '' && !hien ? `[[${d}]]` : hien ? d : d === '' ? '' : `<em data-s="${s}">${d}</em>`;
    const cham = kieu === 'cham' && c < n;
    return `<${cham ? `button type="button" data-tap="${c}" aria-label="Hàng ${HG[c]}"` : 'div'} class="cc${c % 3 === 2 && c < W1 - 1 ? ' g' : ''}"><u>${nho && !an && kieu !== 'trong' ? (hien || c - 1 < som ? nho : `<em data-s="${c - 1}">${nho}</em>`) : ''}</u><i>${g(t.a, c, 'a')}</i><i>${g(t.b, c, 'b')}</i><b>${r}</b></${cham ? 'button' : 'div'}>`;
  };
  return `<div class="cot${t.op === '-' ? ' tru' : ''}"><div class="cs">${DAU(t.op)}</div>${times(W1, j => col(W1 - 1 - j)).join('')}</div>`;
}
// ha: học sinh tự hạ chữ số tiếp theo (thêm ô trống cho chữ số được hạ)
function chia(t, kieu, som = 0, ha = 0) {
  const n = t.D.length, num = (v, k) => kieu === 'du' || k < som ? v : kieu === 'trong' ? `[[${v}]]` : `<em data-s="${k}">${v}</em>`;
  const row = (s, k) => `<div>${times(n, i => `<i>${i === s.i ? num(s.r, k) : i === s.i + 1 ? (kieu === 'cham' ? `<em class="ha" data-s="${k + 1}">${t.D[i]}</em>` : `<span class="ha">${ha && k >= som ? `[[${t.D[i]}]]` : t.D[i]}</span>`) : ''}</i>`).join('')}</div>`;
  return `<div class="chia"><div class="cl"><div>${t.D.map(d => `<i>${d}</i>`).join('')}</div>${t.st.map(row).join('')}</div><div class="cr"><div>${t.b}</div><div class="th">${t.st.map((s, k) => kieu === 'cham' ? `<button type="button" data-tap="${k}" aria-label="Chữ số thứ ${k + 1} của thương">${num(s.q, k)}</button>` : `<i>${num(s.q, k)}</i>`).join('')}</div></div></div>`;
}
// ---- Kiểu câu hỏi 'dt': gõ từng chữ số vào đúng cột; con trỏ tự nhảy theo thứ tự tính ----
W.dt = (q, el, api) => {
  const ans = []; el.innerHTML = `<div class="dtw">${q.tpl.replace(/\[\[(\d)\]\]/g, (_, a) => `<button type="button" class="bl o" data-b="${ans.push(a) - 1}" aria-label="Ô trống ${ans.length}"></button>`)}</div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}<button type="button" data-k="x" class="del">Xoá</button></div>`;
  const bl = [...el.querySelectorAll('.bl')], v = ans.map(() => ''), O = q.ord || ans.map((_, i) => ans.length - 1 - i); let cur = O[0], done = false;
  const draw = () => bl.forEach((b, i) => { b.textContent = v[i]; b.classList.toggle('cur', i === cur && !done); });
  const key = k => { if (done) return; if (k === 'x') { if (!v[cur]) cur = O[Math.max(0, O.indexOf(cur) - 1)]; v[cur] = ''; } else { v[cur] = k; snd('tap'); const p = O.indexOf(cur), e = [...O.slice(p + 1), ...O.slice(0, p)].find(i => !v[i]); if (e !== undefined) cur = e; } bl[cur].classList.remove('no'); draw(); };
  bl.forEach((b, i) => b.onclick = () => { cur = i; b.classList.remove('no'); draw(); });
  el.querySelector('.keys').onclick = e => { const k = e.target.dataset.k; if (k) key(k); };
  KEYS = { el, key, enter: () => api.check() }; draw();
  return { check() { const e = O.find(i => !v[i]); if (e !== undefined) { cur = e; draw(); return null; } bl.forEach((b, i) => { b.classList.toggle('no', v[i] !== ans[i]); b.classList.toggle('ok', v[i] === ans[i]); }); const s = O.find(i => v[i] !== ans[i]); if (s === undefined) return true; cur = s; setTimeout(() => { if (!done) { v[s] = ''; draw(); } }, 700); return false; },
    reveal() { done = true; ans.forEach((a, i) => v[i] = a); draw(); bl.forEach(b => { b.disabled = true; b.classList.remove('no'); b.classList.add('ok'); }); el.querySelector('.keys').remove(); } };
};
const HD = {
  '+': 'Viết hai số sao cho các chữ số cùng một hàng thẳng cột với nhau.|Cộng từ phải sang trái, bắt đầu từ hàng đơn vị.|Cộng được từ 10 trở lên thì viết chữ số hàng đơn vị và nhớ 1 sang cột bên trái.',
  '-': 'Viết hai số sao cho các chữ số cùng một hàng thẳng cột với nhau.|Trừ từ phải sang trái, bắt đầu từ hàng đơn vị.|Không trừ được thì lấy thêm 10 để trừ, rồi nhớ 1 sang cột bên trái.',
  '×': 'Nhân lần lượt từ phải sang trái, bắt đầu từ hàng đơn vị.|Nhân được từ 10 trở lên thì viết chữ số hàng đơn vị, nhớ chữ số hàng chục.|Nhân xong cột tiếp theo mới thêm số đã nhớ.',
  ':': 'Chia từ trái sang phải. Chữ số đầu bé hơn số chia thì lấy hai chữ số.|Mỗi lượt: chia, viết vào thương; nhân rồi trừ nhẩm, chỉ viết số còn lại. Rồi hạ chữ số tiếp theo.|Số bị chia ở lượt đó bé hơn số chia thì viết 0 ở thương.',
  ha: 'Chia lượt đầu, viết chữ số vào thương. Nhân rồi trừ nhẩm, chỉ viết số còn lại.|Hạ chữ số tiếp theo của số bị chia xuống bên cạnh số còn lại.|Lấy số vừa ghép được chia tiếp, làm như thế đến khi hạ hết các chữ số.',
};
// Thứ tự điền của phép chia: chữ số của thương, rồi số dư của lượt đó
const dtQ = (op, a, b, ask, o = {}) => { const t = trace(op, a, b), n = t.st.length, L = o.ha ? 2 * n - 1 : n; return { t: 'dt', ask: ask || 'Tính.', tpl: cot(t, 'trong', { ha: o.ha }), ord: op !== ':' ? undefined : o.ha ? times(n, k => [L + k, 2 * k, 2 * k + 1]).flat().slice(0, -1) : times(n * 2, i => i % 2 ? (i - 1) / 2 : n + i / 2), sig: `${a}${op}${b}`, hint: HD[op], hp: () => `<div class="dtw nho1">${cot(t, 'trong', { som: 1, ha: o.ha }).replace(/\[\[\d\]\]/g, '<s>?</s>')}</div><p>${t.st[0].say}</p>`, why: buoc(t), ...o }; };
const datQ = (op, a, b) => dtQ(op, a, b, `Đặt tính rồi tính: <span class="nb"><b>${f(a)} ${DAU(op)} ${f(b)}</b></span>${op === ':' ? '. Bạn tự hạ từng chữ số nhé!' : ''}`, op === ':' ? { ha: 1, hint: HD.ha } : {});
// Tìm chữ số thích hợp: giấu vài chữ số của phép tính
const soQ = (op, a, b, an, o) => { const t = trace(op, a, b); return { t: 'dt', ask: 'Tìm chữ số thích hợp cho mỗi ô trống.', tpl: cot(t, 'du', { an }), sig: `so${a}${op}${b}`, why: buoc(t), ...o }; };
const dungsai = (op, a, b, sai) => { const t = trace(op, a, b), ok = Math.random() < .5, r = ok ? t.res : sai; return tf(`Bơ tính <b>${f(a)} ${DAU(op)} ${f(b)}</b> như thế này. Đúng hay sai?`, ok, { pic: `<div class="dtw">${cot(t, 'du', { res: r })}</div>`, sig: `ds${a}${op}${b}${ok}`, hint: HD[op] + '|Tính lại rồi so với kết quả của Bơ.', why: buoc(t) }); };
// Chọn cách đặt tính đúng: chữ số cùng hàng phải thẳng cột
const thangQ = (op, a, b) => { const W = [3, 2, 1, 0, -1], hang = (n, k) => W.map(c => `<i${c === 2 ? ' class="g"' : ''}>${[...String(n)].reverse()[c - k] ?? ''}</i>`).join(''), o = k => `<span class="mc"><em>${DAU(op)}</em><span>${hang(a, 0)}${hang(b, k)}</span></span>`, d = String(a).length - String(b).length; return ch(`Đặt tính để tính <b>${f(a)} ${DAU(op)} ${f(b)}</b>. Cách viết nào đúng?`, o(0), d > 1 ? [o(1), o(2)] : [o(1), o(-1)], { sig: `dat${a}${op}${b}`, hint: 'Chữ số hàng đơn vị phải thẳng cột với chữ số hàng đơn vị.|Rồi kiểm tra tiếp hàng chục, hàng trăm.', why: `Viết ${f(b)} dưới ${f(a)}, chữ số hàng đơn vị thẳng cột với chữ số hàng đơn vị, hàng chục thẳng cột với hàng chục.` }); };
// ---- Sinh số ----
const loc = (g, ok) => { for (let i = 0; i < 4000; i++) { const x = g(); if (ok(x)) return x; } return g(); };
const nhoL = (op, a, b) => trace(op, a, b).st.map(s => s.nho ? 1 : 0).join('');
const congS = (re, lb = 4, la = 4) => loc(() => [R(10 ** (la - 1), 10 ** la - 1), R(10 ** (lb - 1), 10 ** lb - 1)], ([a, b]) => a + b < 10000 && re.test(nhoL('+', a, b)));
const truS = (re, lb = 4) => loc(() => [R(1001, 9999), R(10 ** (lb - 1), 10 ** lb - 1)], ([a, b]) => a - b > 99 && re.test(nhoL('-', a, b)) && !/0/.test(String(a).slice(1, -1)));
const nhanS = (re, m = [2, 9]) => loc(() => [R(1001, 4999), R(...m)], ([a, b]) => a * b < 10000 && a % 10 && re.test(nhoL('×', a, b)));
const chiaS = ok => loc(() => [R(1001, 9999), R(2, 9)], ([a, b]) => ok(traceDiv(a, b)));
// ---- Cảnh lý thuyết ----
const canhF = F => F.map(q => ({ ...q, say: glue(q.say), end: glue(q.end || ''), tp: q.tp }));
const hienS = (act, k) => act.querySelectorAll(`[data-s="${k}"]`).forEach(e => e.classList.add('sh'));
// Chạm từng cột (hoặc từng chữ số của thương) để tính
const tinhC = (op, a, b, say, o = {}) => { const t = trace(op, a, b); return { who: o.who, seq: 1, say, tp: t.st.map(s => s.say), end: `<b>${pt(t)} = ${kq(t)}</b>${o.end ? `<span class="lg">${o.end}</span>` : ''}`, no: op === ':' ? 'Chia từ trái sang phải. Chạm vào ô đang nhún nhảy nhé.' : 'Tính từ phải sang trái. Chạm vào cột đang nhún nhảy nhé.', on: hienS, h: `<div class="tinh">${o.pic ? `<div class="tpic">${o.pic}</div>` : ''}<div class="solp dtb">${cot(t, 'cham')}</div></div>` }; };
// Tính nhẩm bằng xe nghìn, thùng trăm. dong: ba dòng theo mẫu của sách
const nhomV = n => `<span class="nh">${digs(n).flatMap((d, i, A) => times(d, () => thing(A.length - 1 - i))).join('')}</span>`;
const nhamC = (op, a, b, dong, say, end, o = {}) => ({ who: 'cat', seq: 1, say, end, tp: dong.map(x => x[1]), h: `<div class="nham"><div class="nhp"><span class="nk">${nhomV(a)}<b>${f(a)}</b></span><em>${DAU(op)}</em><span class="nk">${op === '×' || op === ':' ? `<b class="to">${b}</b>` : nhomV(b)}<b>${op === '×' || op === ':' ? '' : f(b)}</b></span></div><div class="solb solo">${dong.map(([x], i) => `<button type="button" data-tap="${i}"><b>${x.length > 28 && innerWidth < 620 ? x.replace(/^(.*?) (= .*)$/, '<span class="lg">$1</span><span class="lg">$2</span>') : x}</b></button>`).join('')}</div></div>`, ...o });
// Sơ đồ đoạn thẳng: rows = [tên, [[dài, chữ, màu]]]; dưới cùng là câu hỏi
const sodo = (rows, hoi = '') => svg(420, rows.length * 62 + (hoi ? 44 : 8), rows.map(([n, S], i) => { let x = 118; return T(56, i * 62 + 36, n, 'font-size="20" font-weight="800" fill="currentColor"') + S.map(([w, s, c = '#ffb6d0']) => { const g = `<rect x="${x}" y="${i * 62 + 14}" width="${w}" height="44" rx="9" fill="${c}" stroke="#4a1f3d" stroke-width="2.500"/>${T(x + w / 2, i * 62 + 37, s, `font-size="${Math.min(21, Math.floor(w * 1.6 / Math.max(1, s.length)))}" font-weight="800" fill="#4a1f3d"`)}`; x += w; return g; }).join(''); }).join('') + (hoi ? T(250, rows.length * 62 + 26, hoi, 'font-size="23" font-weight="800" fill="#d6266f"') : ''), 'sodo');
const toan = (pic, say, st, end, dap) => giaiP(pic, say + ' Chạm từng dòng.', st, end, dap);
// Bài toán có lời văn: de là đề, dong là [câu lời giải, biểu thức, kết quả, đơn vị]; to=1: có chỗ trống cho cả phép tính
const N1 = s => String(s).replace(/\d+/g, m => f(+m));
const toanQ = (de, dong, dap, dv, o = {}) => {
  const why = bai(dong.map(([a, b, c, d]) => [a, `${N1(b)} = ${typeof c === 'string' ? c : f(c)} (${d})`]), `${typeof dap === 'number' ? f(dap) : dap} ${dv}`), hint = o.hint || 'Đọc kĩ đề: đã biết gì, hỏi gì?|Viết câu lời giải cho từng phép tính.|Tính xong nhớ ghi đơn vị trong ngoặc và viết đáp số.', w = { hint, why };
  let i = 0; const doi = []; dong.forEach(([, b]) => { const n = b.match(/\d+/g).length; if (/^\d+ [+×] \d+$/.test(b)) doi.push([i, i + 1]); i += n + 1; });
  return o.to ? baiGiai(de, dong.map(([a, b, c, d]) => [a + ' là:', `${b.replace(/\d+/g, m => `[[${m}]]`)} = [[${c}]] (${d})`]), `[[${dap}]] ${dv}`, { ...w, doi })
    : fill(de, dong.map(([a, , c, d]) => `<span>${a}: <span class="nb">[[${c}]] ${d}</span></span>`).join('<span class="brk"></span>'), w);
};
// ---- Trò chơi nhiều chặng: vong là danh sách hàm trả về { loi, goi, h, go, lam(api) } ----
function choiVong(host, end, { id, title, faces, vong, msg, nen }) {
  let bad = 0; const TOT = vong.length;
  const go = i => {
    if (i === TOT) return end(gradeBy(bad), msg); const r = vong[i](); let busy = false, miss = 0;
    const g = gScene(host, id, { title, at: i, tot: TOT, face: faces[i % faces.length], prop: `<div class="nen">${nen(i, TOT)}</div>${r.h}`, tools: r.go ? `<button type="button" class="go">${r.go}</button>` : '' });
    g.say(r.loi); g.hint = r.goi;
    const api = { g, $: g.$, all: s => [...host.querySelectorAll(s)], say: (h, e) => g.say(h, e), get busy() { return busy; },
      sai(el, h, e) { if (busy) return; if (miss++ < 2) bad++; snd('no'); if (el) wobble(el); g.say(h, e); },
      async dung(h) { if (busy) return; busy = true; snd('win'); g.say(h); g.cheer(); const n = g.$('.nen'); n.innerHTML = nen(i + 1, TOT); n.classList.add('len'); burst(n, 16); await wait(2500); if (g.here()) go(i + 1); } };
    r.lam(api);
  };
  go(0);
}
// Chặng chọn một: ds = [[hình hoặc chữ, đúng?, lời khi sai]]
const vChon = (loi, goi, ds, dung) => () => { const D = shuffle(ds); return { loi, goi, h: `<div class="vchon n${D.length}">${D.map(([x], i) => `<button type="button" data-i="${i}">${x}</button>`).join('')}</div>`, lam: a => a.all('.vchon button').forEach((b, i) => b.onclick = () => { if (a.busy) return; if (!D[i][1]) return a.sai(b, D[i][2] || 'Chưa đúng rồi. Bạn tính lại nhé.'); b.classList.add('on'); a.dung(dung); }) }; };
// Chặng chọn hai món có tổng (hoặc hiệu) bằng số cho trước
const vCap = (loi, goi, ds, dich, op, veO, dung) => () => ({ loi, goi, h: `<div class="vchon cap n${ds.length}">${ds.map((x, i) => `<button type="button" data-i="${i}" data-v="${x}">${veO(x)}</button>`).join('')}</div>`, lam: a => { let s = []; a.all('.cap button').forEach(b => b.onclick = () => { if (a.busy) return; snd('tap'); if (s.includes(b)) { s = []; b.classList.remove('on'); return; } b.classList.add('on'); s.push(b); if (s.length < 2) return; const [x, y] = s.map(e => +e.dataset.v).sort((p, q) => q - p), k = op === '+' ? x + y : x - y; if (k === dich) return a.dung(`${f(x)} ${DAU(op)} ${f(y)} = <b>${f(k)}</b>. ${dung}`); const o = s; s = []; o.forEach(e => e.classList.remove('on')); a.sai(b, `${f(x)} ${DAU(op)} ${f(y)} = <b>${f(k)}</b>, không phải ${f(dich)}.`); }); } });
// Chặng đặt tính: ghép từng thẻ số vào phép tính, mỗi bước có lời
const vTinh = (op, a0, b0, loi, dung, skin = '') => () => {
  const t = trace(op, a0, b0), n = t.st.length;
  return { loi, goi: HD[op].replace(/\|/g, ' '), h: `<div class="vtinh"><div class="solp dtb">${cot(t, 'trong').replace(/\[\[(\d)\]\]/g, '<span class="o" data-a="$1"></span>')}</div><div class="the ${skin}">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k => `<button type="button" data-n="${k}">${k}</button>`).join('')}</div></div>`,
    lam: a => {
      const O = a.all('.o'), L = op === ':' ? times(n * 2, i => O[i % 2 ? (i - 1) / 2 : n + i / 2]) : O.reverse(); let k = 0;
      const buocK = () => op === ':' ? Math.floor(k / 2) : Math.min(k, n - 1), mark = () => L.forEach((e, i) => e.classList.toggle('cur', i === k)); mark();
      a.all('.the button').forEach(b => b.onclick = () => {
        if (a.busy) return; const e = L[k], s = t.st[buocK()].say; if (b.dataset.n !== e.dataset.a) return a.sai(b, `Chưa đúng. ${s}`);
        e.textContent = e.dataset.a; e.classList.add('co'); snd('tap'); k++; if (k === L.length) { mark(); return a.dung(`<b>${pt(t)} = ${kq(t)}</b>. ${dung}`); } mark(); a.say(op === ':' && k % 2 ? `Viết ${e.dataset.a} vào thương. Bây giờ nhân rồi trừ nhẩm: còn lại mấy?` : s);
      });
    } };
};
