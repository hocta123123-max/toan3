// Web trên link riêng tự nhận bản mới: so số bản của trang (BANWEB) với ban.txt trên mạng.
// Chỉ tải lại khi đang ở bản đồ hoặc sổ tay, không cắt ngang lúc học. Trang trên Claude không có BANWEB nên bỏ qua.
if (window.BANWEB) {
  let luc = 0; const ranh = () => !location.hash.includes('-') && !document.querySelector('dialog[open]');
  const xem = async () => {
    if (!ranh() || document.visibilityState !== 'visible' || Date.now() - luc < 60000) return; luc = Date.now();
    try {
      const r = await fetch('ban.txt', { cache: 'no-store' }); if (!r.ok) return; const moi = (await r.text()).trim();
      // mỗi bản chỉ thử tải lại một lần, tránh lặp khi mạng còn trả trang cũ
      if (!/^\d+$/.test(moi) || moi === BANWEB || sessionStorage.banThu === moi || !ranh()) return; sessionStorage.banThu = moi; location.reload();
    } catch { /* mất mạng: lần sau xem lại */ }
  };
  addEventListener('hashchange', () => setTimeout(xem, 300)); document.addEventListener('visibilitychange', xem); setInterval(xem, 300000); setTimeout(xem, 3000);
}
