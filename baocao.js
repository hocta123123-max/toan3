// Nút "Báo lỗi" ở cuối mỗi trang. Báo cáo kèm sẵn chỗ đang xem (bài, phần, câu hỏi, đáp án đã nhập, cỡ màn hình).
// Lưu vào kho "baocao" của trang để Claude đọc; máy chưa đăng nhập Claude thì giữ trên máy và cho sao chép để dán vào chat.
const Bao = (() => {
  const KEY = 'toan3-baocao', chu = s => String(s || '').replace(/[\s\u00a0]+/g, ' ').trim().slice(0, 700);
  const cho = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const giu = a => { try { localStorage.setItem(KEY, JSON.stringify(a.slice(-30))); } catch { /* máy không cho lưu */ } };
  let kho = null; const mo = window.claude?.use ? Promise.resolve(claude.use('db')).then(d => kho = d, () => null) : Promise.resolve(null);
  const het = ms => new Promise((_, r) => setTimeout(() => r(Error('chậm')), ms));
  const chup = () => {
    const t = s => chu(main.querySelector(s)?.innerText), o = main.querySelector('.q');
    return { trang: location.hash.slice(1) || 'home', bai: t('h1'), muc: t('.steps [aria-current]'), noidung: o ? '' : chu(main.querySelector('.bub,.panel')?.innerText),
      cau: chu(o?.querySelector('.ask p')?.innerText), hinh: chu(o?.querySelector('.pic')?.innerText), dien: o ? chu([...o.querySelectorAll('.bl,[aria-pressed=true]')].map(b => b.innerText || '_').join(' | ')) : '', goiy: chu(o?.querySelector('.fb')?.innerText),
      man: `${innerWidth}x${innerHeight}`, dem: dark(), may: navigator.userAgent.slice(0, 200) };
  };
  const loi = r => ['BÁO LỖI WEB TOÁN 3', `Nội dung: ${r.viet}`, `Trang: ${[r.bai, r.muc, '#' + r.trang].filter(Boolean).join(', ')}`, r.cau && `Câu hỏi: ${[r.cau, r.hinh].filter(Boolean).join(' / ')}`, r.dien && `Đã điền: ${r.dien}`, r.goiy && `Trang trả lời: ${r.goiy}`, r.noidung && `Đang hiện: ${r.noidung}`, `Máy: ${r.man}, ${r.dem ? 'đêm' : 'ngày'}, ${r.may}`, `Lúc: ${r.luc}`].filter(Boolean).join('\n');
  const gui = async r => { if (Dong) { await Dong.gui(r); giu(cho().filter(x => x.id !== r.id)); return; } await Promise.race([mo, het(15000)]); if (!kho) throw Error('chưa đăng nhập'); await Promise.race([kho.doc('baocao/' + r.id).set(r), het(15000)]); giu(cho().filter(x => x.id !== r.id)); };
  mo.then(async () => { if (kho || Dong) for (const r of cho()) try { await gui(r); } catch { break; } });

  const d = document.createElement('dialog'); d.className = 'bao'; document.body.append(d); d.addEventListener('keydown', e => e.stopPropagation()); d.onclick = e => { if (e.target === d) d.close(); };
  const viet = () => { const c = chup(); d.innerHTML = `<form><h2>Báo lỗi</h2><p class="o"></p><label for="baot">Bạn thấy có vấn đề gì?</label><textarea id="baot" rows="4" maxlength="2000" placeholder="Ví dụ: đáp án sai, chữ bị che, hình khó hiểu"></textarea><p class="nho" aria-live="polite">Báo cáo tự kèm câu hỏi đang mở và cỡ màn hình.</p><div class="row"><button class="go">Gửi</button><button type="button" class="ghostb">Đóng</button></div></form>`;
    d.querySelector('.o').textContent = [c.bai, c.muc].filter(Boolean).join(', ') || 'Trang bản đồ'; const t = d.querySelector('textarea'), p = d.querySelector('.nho'), b = d.querySelector('.go'); d.querySelector('.ghostb').onclick = () => d.close();
    d.querySelector('form').onsubmit = async e => { e.preventDefault(); if (!t.value.trim()) { p.textContent = 'Bạn viết vài chữ về vấn đề trước nhé.'; return t.focus(); }
      const now = new Date(), r = { id: now.getTime().toString(36) + Math.random().toString(36).slice(2, 6), viet: t.value.trim(), ...c, luc: now.toLocaleString('vi-VN'), gio: now.getTime() };
      giu([...cho(), r]); b.disabled = true; p.textContent = 'Đang gửi…'; try { await gui(r); xong(); } catch { chep(r); } };
    if (!d.open) d.showModal(); t.focus(); };
  const xong = () => { d.innerHTML = '<h2>Đã gửi báo cáo</h2><p>Báo cáo đã được lưu. Khi muốn sửa, bạn nhắn Claude "đọc báo cáo" nhé.</p><div class="row"><button type="button" class="go">Xong</button></div>'; d.querySelector('.go').onclick = () => d.close(); };
  const chep = r => { d.innerHTML = `<h2>Chưa gửi thẳng được</h2><p>${Dong ? 'Mạng đang chậm hoặc chưa có mạng.' : 'Trang này chưa đăng nhập Claude, hoặc mạng đang chậm.'} Bạn bấm Sao chép rồi dán vào cuộc trò chuyện với Claude nhé.</p><textarea rows="6" readonly aria-label="Nội dung báo cáo"></textarea><p class="nho" aria-live="polite">Báo cáo vẫn được giữ trên máy này.</p><div class="row"><button type="button" class="go">Sao chép</button><button type="button" class="ghostb">Đóng</button></div>`;
    const t = d.querySelector('textarea'), p = d.querySelector('.nho'); t.value = loi(r); d.querySelector('.ghostb').onclick = () => d.close();
    d.querySelector('.go').onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch { t.focus(); t.select(); try { ok = document.execCommand('copy'); } catch { /* chọn sẵn để người dùng tự chép */ } } p.textContent = ok ? 'Đã sao chép. Bạn dán vào cuộc trò chuyện với Claude nhé.' : 'Máy chưa cho chép. Chữ đã được chọn sẵn, bạn nhấn giữ rồi chọn Sao chép.'; }; };
  const n = document.createElement('footer'); n.className = 'baof'; n.innerHTML = '<button type="button">Báo lỗi</button>'; main.after(n); n.firstChild.onclick = viet;
  return { chup, cho };
})();
