// Sổ tay công thức: người dùng chỉ muốn vài công thức đắt giá (chu vi, diện tích), không có ví dụ, không có cách đặt tính. Mỗi thẻ mở khoá khi xong chặng dạy nó.
// bai, chang: chặng mở khoá (như trong chang()); cau: câu để đọc và thuộc, theo sách; ct: công thức viết gọn; tr: trang sách
const SOTAY = [
  { id: 'cvTG', bai: 'b50', chang: 'hoc-1', ten: 'Chu vi hình tam giác, tứ giác', cau: 'Tổng độ dài các cạnh của hình tam giác, hình tứ giác là chu vi của hình đó.', hinh: () => pg(TRI, ['2 cm', '4 cm', '3 cm']), ct: ['chu vi = tổng các cạnh'], tr: 'tập hai, trang 21' },
  { id: 'cvCN', bai: 'b50', chang: 'hoc-2', ten: 'Chu vi hình chữ nhật', cau: 'Muốn tính chu vi hình chữ nhật ta lấy chiều dài cộng chiều rộng (cùng đơn vị đo) rồi nhân với 2.', hinh: () => rec(6, 3, { a: 'dài', b: 'rộng', fs: 40, c: '#bdd8f8' }), ct: ['chu vi = (dài + rộng) × 2'], tr: 'tập hai, trang 23' },
  { id: 'cvV', bai: 'b50', chang: 'hoc-3', ten: 'Chu vi hình vuông', cau: 'Muốn tính chu vi hình vuông ta lấy độ dài một cạnh nhân với 4.', hinh: () => rec(4, 4, { a: 'cạnh', b: 'cạnh', fs: 40, c: '#d1b3f5' }), ct: ['chu vi = cạnh × 4'], tr: 'tập hai, trang 23' },
  { id: 'dtCN', bai: 'b52', chang: 'hoc-1', ten: 'Diện tích hình chữ nhật', cau: 'Muốn tính diện tích hình chữ nhật ta lấy chiều dài nhân với chiều rộng (cùng đơn vị đo).', hinh: () => rec(6, 3, { a: 'dài', b: 'rộng', fs: 40, c: '#94dccd' }), ct: ['diện tích = dài × rộng'], tr: 'tập hai, trang 30' },
  { id: 'dtV', bai: 'b52', chang: 'hoc-2', ten: 'Diện tích hình vuông', cau: 'Muốn tính diện tích hình vuông ta lấy độ dài một cạnh nhân với chính nó.', hinh: () => rec(4, 4, { a: 'cạnh', b: 'cạnh', fs: 40, c: '#ffd98a' }), ct: ['diện tích = cạnh × cạnh'], tr: 'tập hai, trang 32' },
  { id: 'canh', bai: 'b53', chang: 'hoc-1', ten: 'Tìm cạnh hình vuông', cau: 'Muốn tìm độ dài một cạnh hình vuông ta lấy chu vi chia cho 4.', hinh: () => rec(4, 4, { a: '?', b: '?', fs: 44, c: '#d1b3f5' }), ct: ['cạnh = chu vi : 4'] },
];
// Thẻ mở khi chặng dạy nó đã có sao, hoặc đã chơi xong trò chơi của bài
const daMo = x => { const l = LESSONS.find(l => l.id === x.bai); return !!(st(x.bai).game || chang(l).find(c => c.h === x.chang)?.sao); };
// cỡ chữ theo dòng dài nhất để công thức luôn nằm gọn trong khung
const ctS = x => `<div class="stk"><div class="stct" style="--n:${Math.max(16, ...x.ct.flatMap(c => c.split(/ (?==)/)).map(p => p.length))}">${x.ct.map(c => `<b>${c.replace(/</g, '&lt;').split(/ (?==)/).map(p => `<span class="nb">${nb(p)}</span>`).join(' ')}</b>`).join('')}</div></div>`;
let VE_DAU = 'home'; // quay lại đúng bản đồ vừa mở sổ tay
// Nút nổi trên các bản đồ, có chấm báo số công thức chưa xem
const nutSoTay = () => { const m = SOTAY.filter(x => daMo(x) && !(S.xem || []).includes(x.id)).length; return `<a class="nutst" href="#sotay" aria-label="Sổ tay công thức${m ? `, ${m} công thức mới` : ''}"><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="4" width="32" height="40" rx="5" fill="#1a63c9"/><path d="M15 4v40" stroke="#0f3f85" stroke-width="3"/><rect x="20" y="11" width="16" height="13" rx="3" fill="#fff"/><path d="M24 17.500h8M28 13.500v8" stroke="#1a63c9" stroke-width="2.600" stroke-linecap="round"/><path d="M5 12h9M5 20h9M5 28h9M5 36h9" stroke="#ffc93c" stroke-width="3.400" stroke-linecap="round"/></svg><span>Sổ tay</span>${m ? `<em>${m}</em>` : ''}</a>`; };
// S.mo: công thức đã báo. Máy mới mở lần đầu thì coi như đã báo hết những gì có sẵn
const khoiSoTay = () => { if (!S.mo) { S.mo = SOTAY.filter(daMo).map(x => x.id); S.xem = [...S.mo]; save(true); } };
function baoCongThuc() {
  const m = SOTAY.filter(x => daMo(x) && !S.mo.includes(x.id)); if (!m.length) return; S.mo.push(...m.map(x => x.id)); save(true);
  theNoi(`<svg viewBox="0 -14 140 178" class="pet" aria-hidden="true">${catArt(window.WORN?.('cat'), 'mung')}</svg><small>${m.length > 1 ? m.length + ' công thức mới' : 'Công thức mới'}</small><h2 id="thet">${m.length > 1 ? 'Sổ tay dày thêm rồi!' : m[0].ten}</h2>${m.length > 1 ? `<ul class="stds">${m.map(x => `<li>${x.ten}</li>`).join('')}</ul>` : ctS(m[0])}<div class="cot2"><button type="button" class="go" data-vao="x" autofocus>Xem trong sổ tay</button><button type="button" class="ghostb" data-dong>Để sau</button></div>`, () => { location.hash = 'sotay'; });
  snd('win');
}
function vSoTay() {
  document.title = 'Sổ tay công thức - Toán 3 cùng Mây và Bơ'; const co = SOTAY.filter(daMo), xem = S.xem || []; let che = false;
  const the = x => { const l = LESSONS.find(l => l.id === x.bai), i = chang(l).findIndex(c => c.h === x.chang) + 1;
    return daMo(x) ? `<article class="stthe" data-id="${x.id}"><h3>${x.ten}${xem.includes(x.id) ? '' : ' <em class="stmoi">Mới</em>'}</h3><div class="sth">${x.hinh()}</div><p class="stcau">${nb(x.cau)}</p><div class="stche">${ctS(x)}<button type="button" class="stlat">Chạm để xem</button></div><div class="stc"><small>${x.tr ? 'Sách giáo khoa ' + x.tr : `Học ở bài ${l.so}`}</small><button type="button" class="say">Nghe</button></div></article>`
      : `<a class="stthe khoa" href="#${l.id}"><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M11 20v-7a9 9 0 0 1 18 0v7" fill="none" stroke="currentColor" stroke-width="5"/><rect x="5" y="19" width="30" height="22" rx="6" fill="currentColor"/></svg><h3>${x.ten}</h3><p>Mở khoá khi xong bài\u00a0${l.so}, chặng\u00a0${i}</p></a>`; };
  main.innerHTML = `<header class="lh"><a href="#${VE_DAU}" class="back">Về bản đồ</a><h1>Sổ tay công thức</h1></header><section class="panel sotay"><div class="stdau"><p>Đã mở <b>${co.length}/${SOTAY.length}</b> công thức. ${co.length < SOTAY.length ? 'Học xong chặng nào, công thức của chặng đó hiện ra ở đây.' : 'Bạn đã mở hết sổ tay rồi, giỏi quá!'}</p>${co.length ? '<button type="button" class="ghostb" id="che" aria-pressed="false">Che đi để tự nhớ</button>' : ''}</div><div class="stluoi">${SOTAY.map(the).join('')}</div></section>`;
  const p = main.querySelector('.sotay'), nut = p.querySelector('#che');
  if (nut) nut.onclick = () => { che = !che; p.classList.toggle('che', che); nut.setAttribute('aria-pressed', che); nut.textContent = che ? 'Hiện tất cả' : 'Che đi để tự nhớ'; p.querySelectorAll('.hien').forEach(x => x.classList.remove('hien')); snd('tap'); };
  let doc = null; const thoi = () => { if (doc) { doc.textContent = 'Nghe'; doc = null; } };
  p.onclick = e => { const t = e.target.closest('[data-id]'); if (!t) return; if (e.target.closest('.stlat')) { t.classList.add('hien'); return snd('tap'); }
    const b = e.target.closest('.say'); if (!b) return; if (doc === b) { VOICE.stop(); return thoi(); } thoi(); doc = b; b.textContent = 'Dừng'; t.classList.add('hien'); VOICE.say(SOTAY.find(x => x.id === t.dataset.id).cau, () => { if (doc === b) thoi(); }); };
  S.xem = co.map(x => x.id); save(true);
}
