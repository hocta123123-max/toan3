// Link riêng cho từng em (?em=mã): tiến độ, xu, đồ được lưu trên máy theo từng mã và gửi lên bảng Google Sheet.
// Mất mạng thì giữ trên máy rồi gửi sau. Hai máy cùng học thì cộng phần mới của cả hai, không ghi đè lên nhau.
const Dong = (() => {
  const em = new URLSearchParams(location.search).get('em'), BANG = window.BANG;
  if (!BANG || !/^[a-z0-9-]{6,60}$/.test(em || '')) return null;
  const K = 'toan3-gui-' + em, chep = x => JSON.parse(JSON.stringify(x)), CHUNG = ['xu', 'pts', 'stk'];
  const ma = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  // phần đi theo từng em; nhạc, tiếng, ngày đêm và danh sách câu gần đây là của từng máy
  const phan = s => chep({ xu: s.xu || 0, pts: s.pts || 0, stk: s.stk || 0, own: s.own, fit: s.fit, b: s.b, ...(s.lan ? { lan: s.lan } : {}) });
  const TRONG = { xu: 0, pts: 0, stk: 0, own: [], fit: { cat: {}, capy: {} }, b: {} };
  let M = { ten: '', rev: 0, goc: TRONG, cho: null, viec: [], dang: null };
  try { M = { ...M, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch { /* dùng trạng thái mới */ }
  // Người lớn yêu cầu xoá để học lại: XOA (xoa.js) ghi [dấu của mã, lần xoá]. Mỗi máy tự xoá sạch phần cũ một lần khi mở.
  // Lần xoá của máy nằm ở M.lan, không dựa vào S.lan vì trang bản cũ có thể đã chép S.lan từ bảng về
  const KEY = 'toan3-em-' + em, dau = [...em].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36), LAN = (window.XOA || []).find(x => x[0] === dau)?.[1] || 0;
  // thay hết tiến độ trên máy bằng s, chỉ giữ cài đặt nhạc, tiếng, ngày đêm
  const thay = (s, lan, rev) => { const { mode, mute, music } = JSON.parse(localStorage.getItem(KEY) || '{}'); localStorage.setItem(KEY, JSON.stringify({ mode, mute, music, ...s, lan })); M = { ten: M.ten, rev, goc: s, cho: null, viec: [], dang: null, lan }; localStorage.setItem(K, JSON.stringify(M)); };
  if (LAN > (M.lan || 0)) try { thay(chep(TRONG), LAN, M.rev); } catch { /* máy chặn lưu */ }
  const giu = () => { try { localStorage.setItem(K, JSON.stringify(M)); } catch { /* máy chặn lưu */ } };
  const giong = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // goc: bản đã lên bảng lần trước; may: bản trên máy này; bang: bản mới nhất trên bảng
  function gop(goc, may, bang) {
    const lon = (a = {}, b = {}) => { const r = { ...a }; for (const k in b) r[k] = Math.max(r[k] || 0, b[k] || 0); return r; }, r = chep(bang), xl = M.lan || 0;
    for (const k of CHUNG) r[k] = Math.max(0, (bang[k] || 0) + (may[k] || 0) - (goc[k] || 0));
    r.stk = Math.min(STICK.length, r.stk); r.own = [...new Set([...bang.own, ...may.own])];
    r.fit = giong(may.fit, goc.fit) ? bang.fit : may.fit;
    for (const [id, x] of Object.entries(may.b)) { const y = r.b[id] || {}; r.b[id] = { ...lon({ nho: y.nho, hoc: y.hoc, game: y.game }, { nho: x.nho, hoc: x.hoc, game: x.game }), d2: lon(y.d2, x.d2), ...(x.ph || y.ph ? { ph: lon(y.ph, x.ph) } : {}) }; }
    delete r.lan; if (xl) r.lan = xl;
    return chep(r);
  }
  const chu = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 300), html = h => { const t = document.createElement('template'); t.innerHTML = String(h || '').replace(/<(p|br|li|span class="lg)/g, ' <$1'); return chu(t.content.textContent); };
  // bảng tóm tắt gửi kèm để Google Sheet chỉ việc chép ra
  const tom = () => LESSONS.map(l => { const x = S.b[l.id] || {}, d = x.d2 || {}; return { bai: `Bài ${l.so}. ${l.ten}`, hoc: l.phan ? `${l.phan.filter((_, i) => x.ph?.[i]).length}/${l.phan.length} phần` : x.hoc ? 'Đã học' : '', sao: x.game || 0, dang: l.dang.map((y, i) => [html(y.ten), d[i] || 0]) }; });

  const nhan = document.createElement('p'); nhan.className = 'dong'; nhan.setAttribute('role', 'status');
  const bao = (t, k = '') => { nhan.className = 'dong ' + k; nhan.textContent = (M.ten ? M.ten + ': ' : '') + t; };
  let hoi = null, ban = false, them = false, hen = 0, den = 0, lai = false, mat = false, lui = 5000, loi = '';
  async function gui(b) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 25000);
    try { const r = await fetch(BANG, { method: 'POST', credentials: 'omit', body: JSON.stringify(b), signal: c.signal }); return await r.json(); } finally { clearTimeout(t); }
  }
  const goi = () => { const s = phan(S); if (!M.cho && (M.viec.length || !giong(s, M.goc))) { M.cho = { id: ma(), s, viec: M.viec.splice(0, 40) }; giu(); } return { em, rev: M.rev, ...(M.cho ? { id: M.cho.id, s: M.cho.s, viec: M.cho.viec, tom: tom() } : {}) }; };
  const len = () => { M.goc = M.cho.s; M.cho = null; };
  // Một lượt gửi và nhận. Trả về true khi bảng và máy đã khớp nhau
  async function luot() {
    const r = await gui(goi());
    if (r.loi) { loi = r.loi; throw Error(r.loi); }
    loi = ''; M.ten = r.ten; if (M.cho && r.nhan?.includes(M.cho.id)) len();
    if (r.s !== undefined) { // bảng có bản khác với bản máy này biết
      if ((r.s?.lan || 0) > (M.lan || 0)) { thay(r.s, r.s.lan, r.rev); location.reload(); return true; } // máy khác đã xoá để học lại
      const cu = (r.s?.lan || 0) < (M.lan || 0); // bảng còn bản trước lần xoá, hoặc vừa bị một trang bản cũ ghi lên
      if (M.cho) { M.viec = [...M.cho.viec, ...M.viec]; M.cho = null; }
      const bang = { ...TRONG, ...(cu ? {} : r.s) }, moi = gop(r.s && !cu ? M.goc : TRONG, phan(S), bang), doi = !giong(moi, phan(S));
      M.goc = chep(bang); nap(moi); if (doi) { save(true); veLai(); }
    }
    M.rev = r.rev; giu(); return !M.viec.length && giong(phan(S), M.goc);
  }
  // sửa tại chỗ vì trang đang mở có thể đang giữ bài học trong S.b
  const nap = moi => { const { b, ...con } = moi; Object.assign(S, con); for (const [id, x] of Object.entries(b)) { const y = S.b[id] ??= {}, d2 = Object.assign(y.d2 || {}, x.d2), ph = x.ph && Object.assign(y.ph || {}, x.ph); Object.assign(y, x, { d2 }, ph ? { ph } : {}); } };
  // đang làm bài thì không vẽ lại trang, chỉ đổi số xu
  const veLai = () => { const id = location.hash.slice(1); if (!id || !id.includes('-')) route(); else document.querySelectorAll('.coins b').forEach(b => b.textContent = S.xu); };
  async function dong() {
    clearTimeout(hen); den = 0; if (ban) { them = true; return false; } ban = true; them = false; if (!mat) bao('đang lưu…');
    try { let xong = false; for (let i = 0; i < 6 && !xong; i++) xong = await luot(); lui = 5000; mat = false; bao('đã lưu', 'ok'); lai = !xong || them; return true; }
    catch { mat = true; bao(loi === 'ma' ? 'link này không đúng, chưa lưu được' : 'chờ mạng, tạm lưu trên máy', 'cho'); lai = false; clearTimeout(hen); hen = setTimeout(dong, loi === 'ma' ? 600000 : lui); lui = Math.min(lui * 2, 120000); return false; }
    finally { ban = false; if (lai) sau(3000); }
  }
  // hẹn gửi; đã có hẹn sớm hơn thì giữ hẹn đó
  const sau = ms => { const t = Date.now() + ms; if (ban) { them = true; return; } if (den && den <= t) return; clearTimeout(hen); den = t; if (!loi && !mat) bao('đang lưu…'); hen = setTimeout(dong, ms); };
  addEventListener('online', () => sau(500));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') return sau(500);
    // sắp rời trang: gửi nốt, không chờ trả lời. Lần sau mở lại, bảng cho biết đã nhận hay chưa
    if (!ban) { const b = goi(); if (b.id) navigator.sendBeacon(BANG, JSON.stringify(b)); }
  });

  // Nhật ký: mỗi lượt luyện, trò chơi là một dòng; câu sai được chép lại đề và đáp án em đã điền
  const ghi = v => { M.viec.push(v); if (M.viec.length > 300) M.viec.shift(); M.dang = null; giu(); sau(1500); };

  const ket = (them = {}) => { const d = M.dang; if (!d) return; M.dang = null; const phut = Math.min(60, Math.round((d.cuoi - d.luc) / 6000) / 10); ghi({ luc: d.luc, bai: d.bai, muc: d.muc, dung: d.dung, tong: d.tong, phut, sai: d.sai, ...them }); };
  const bo = () => { if (M.dang?.tong) ket({ ghi: 'Dừng giữa chừng' }); else M.dang = null; };
  bo();
  return {
    KEY, ten: () => M.ten, gui: r => gui({ em, bao: r }).then(x => { if (!x.ok) throw Error('bảng'); }),
    luu: () => sau(6000),
    bat: (l, muc) => { bo(); M.dang = { luc: Date.now(), cuoi: Date.now(), bai: `Bài ${l.so}. ${l.ten}`, muc: html(muc), dung: 0, tong: 0, sai: [] }; giu(); },
    cau: ok => { const d = M.dang; if (!d) return; d.tong++; if (ok) d.dung++; d.cuoi = Date.now(); giu(); },
    sai: () => { const d = M.dang, q = window.QNOW, o = document.querySelector('.q'); if (!d || !q || !o || q === hoi || d.sai.length > 30) return; hoi = q;
      const dien = [...o.querySelectorAll('.w .bl,.w [aria-pressed=true],.w .no,.w .sel')].map(e => chu(e.innerText) || '_').join(' ; '), de = chu([o.querySelector('.ask p').innerText, o.querySelector('.pic')?.innerText, html(q.tpl?.replace(/\[\[.*?\]\]/g, '…'))].filter(Boolean).join(' / '));
      d.sai.push([de, dien, html(q.why)]); giu(); },
    ket, bo,
    // Lần đầu mở trên một máy: chờ lấy tiến độ cũ về rồi mới vào bài
    async mo() { document.querySelector('.snd').before(nhan); if (M.rev) { bao('đang lưu…'); dong(); return; } main.innerHTML = '<p class="moem">Mây và Bơ đang lấy tiến độ của bạn…</p>'; await Promise.race([dong(), new Promise(r => setTimeout(r, 15000))]); },
  };
})();
