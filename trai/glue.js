// Giữ số, số kèm đơn vị và công thức luôn nằm trọn trên một dòng, ở mọi màn hình.
// Trang vẽ chữ ở rất nhiều chỗ, nên thay vì nhớ gọi hàm ở từng nơi, ta theo dõi trang và dán mọi chữ mới hiện ra:
// dấu cách trong số và công thức đổi thành dấu cách không ngắt dòng. Dòng nào dài quá khung thì thu chữ nhỏ lại cho vừa.
const GLUE = (() => {
  const NUM = '(?:\\d{1,3}(?: \\d{3})+(?!\\d)|\\d+)', UNIT = '(?:cm²|cm|dm|mm|km|kg|ml|m|lít|nghìn|trăm|chục|đơn vị|ô vuông|ô|que|giờ|cạnh|viên|bước chân|g)(?![\\p{L}²:])';
  const WORD = '(?:(?:độ dài |số đo )?(?:một )?cạnh(?! hình)|(?:chiều )?(?:dài|rộng)|(?:chu vi|diện tích|cạnh)(?: hình (?:vuông|chữ nhật))?)(?!\\p{L})';
  const ATOM = `\\(*(?:${NUM}(?: ${UNIT})?|\\?|[\uE000\uE001](?: ${UNIT})?|[IVX]+(?!\\p{L})|${WORD})\\)*`;
  const OP = '(?: ?[+−×=<>\uE001] ?| : )';
  const RE = new RegExp(`(?<![\\p{L}\\d])${ATOM}(?:${OP}${ATOM})+(?: \\((?:cm²|dư \\d+|[\\p{L}-]+(?: [\\p{L}-]+)?)\\))?|(?:${NUM}|\uE000) ${UNIT}|${NUM}|dấu [<>=]`, 'giu');
  const SKIP = 'svg,script,style,textarea,input', BOX = '.end,.bub,.fb>div,.hintbox,.opts button,.rulebox,.tpl,.it,.zl,.ask p,.act,.panel';
  const inner = e => { const s = getComputedStyle(e); return e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); };
  // khung chữ chứa một mẩu chữ: đi lên qua các thẻ cùng dòng như <b>, <span>
  const blockOf = e => { while (e.parentElement && !e.matches('button,.bl') && /^(inline|contents)$/.test(getComputedStyle(e).display)) e = e.parentElement; return e; };
  // chữ của một khung, kèm vị trí của từng kí tự; ô trống được tính là một kí tự
  function read(b) {
    const map = []; let s = '';
    (function go(n) {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) { for (let i = 0; i < c.data.length; i++) map.push([c, i]); s += c.data; }
        else if (c.nodeType !== 1 || c.matches(SKIP)) continue;
        else if (c.matches('.bl,mark')) { map.push([c, -1]); s += c.matches('mark') ? '\uE001' : '\uE000'; }
        else if (c.tagName === 'BR' || c.matches('.brk') || !/^(inline|contents)$/.test(getComputedStyle(c).display) && !(b.matches('.tpl') && c.matches('.nb,b'))) { map.push([null, 0]); s += '\n'; }
        else go(c);
      }
    })(b);
    return [s.replace(/[\t\u00a0]/g, ' ').replace(/\n/g, (_, i) => map[i][0] ? ' ' : '\n'), map];
  }
  const range = (map, i, j) => { const r = document.createRange(), [a, x] = map[i], [c, y] = map[j]; x < 0 ? r.setStartBefore(a) : r.setStart(a, x); y < 0 ? r.setEndAfter(c) : r.setEnd(c, y + 1); return r; };
  const paint = (map, i, j, ch, only) => { for (let k = i; k < j; k++) { const [n, o] = map[k]; if (o < 0 || !/[ \u00a0\n]/.test(n.data[o]) || n.data[o] === ch || (only && !only(k))) continue; n.replaceData(o, 1, ch); } };
  function glue(b) {
    if (b.dataset.fit) { b.style.fontSize = ''; delete b.dataset.fit; b.classList.remove('tight'); }
    let [s, map] = read(b); const hits = [...s.matchAll(RE)].map(m => [m.index, m.index + m[0].length, m[0]]).filter(h => /[ +−×=<>\uE001]|\d{4}/.test(h[2])); if (!hits.length && !b.matches('.tpl')) return;
    for (const [i, j] of hits) paint(map, i, j, '\u00a0');
    if (b.matches('.tpl')) for (const [i, j] of hits.slice().reverse()) { // khung có ô trống: gói cả công thức lại
      const r = range(map, i, j - 1), up = n => (n.nodeType === 3 ? n.parentElement : n).closest('.nb'); if (r.commonAncestorContainer.nodeType === 3 || up(r.commonAncestorContainer)) continue;
      const A = up(r.startContainer), Z = up(r.endContainer); if (A) r.setStartBefore(A); if (Z) r.setEndAfter(Z);
      try { const w = document.createElement('span'); w.className = 'nb'; r.surroundContents(w); } catch { /* công thức nằm vắt qua thẻ khác: để nguyên */ }
    }
    if (!b.offsetParent) return;
    let room = inner(b), pad = b.offsetWidth - room; for (let e = b.parentElement; e && e !== document.body; e = e.parentElement) if (e.matches(BOX)) room = Math.min(room, inner(e) - pad); if (room < 20) return;
    // bề ngang lớn nhất của các công thức (chia cho zoom vì bóng nói có thể đang phóng to dần); cut: tính riêng hai phần trước và sau dấu bằng
    const wide = cut => { [s, map] = read(b); const zoom = b.getBoundingClientRect().width / b.offsetWidth || 1; let w = b.matches('.tpl') ? Math.max(0, ...[...b.querySelectorAll('.nb')].map(x => Math.max(x.offsetWidth, x.scrollWidth))) : 0; for (const m of s.matchAll(RE)) { let i = m.index; for (const t of cut ? m[0].split(/ (?==)/) : [m[0]]) { let z = i + t.length - 1; while (z + 1 < s.length && /[^\s\uE000\uE001]/.test(s[z + 1])) z++; const q = [...range(map, i, z).getClientRects()].filter(r => r.width); if (q.length) w = Math.max(w, (Math.max(...q.map(r => r.right)) - Math.min(...q.map(r => r.left))) / zoom); i += t.length + 1; } } return w; };
    let w = wide(); if (w <= room + 1) return;
    b.dataset.fit = 1; if (b.matches('.tpl')) { b.classList.add('tight'); w = wide(); }
    const size = () => parseFloat(getComputedStyle(b).fontSize), LOW = 16.5; let cut = false;
    // chữ phải nhỏ quá mới vừa thì cho xuống dòng, nhưng chỉ ngay trước dấu bằng
    if (size() * room / w < LOW && !b.matches('.tpl')) for (const m of s.matchAll(RE)) paint(map, m.index, m.index + m[0].length, ' ', k => s[k + 1] === '=' && (cut = true));
    if (cut) w = wide(true);
    for (let k = 0; k < 3 && w > room + 1 && size() > 15; k++) { b.style.setProperty('font-size', Math.max(15, Math.floor(size() * room / w * 10 - 1) / 10) + 'px', 'important'); w = wide(cut); }
  }
  function run(roots) {
    const B = new Set(), T = /[\d=<>×?]/;
    for (const r of roots) {
      if (!r.isConnected || (r.nodeType === 3 ? r.parentElement : r).closest(SKIP)) continue;
      if (r.nodeType === 3) { if (T.test(r.data)) B.add(blockOf(r.parentElement)); continue; }
      const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, n => T.test(n.data) || /cạnh|rộng/.test(n.data) || n.parentElement.closest('.tpl') ? 1 : 2); let n;
      while (n = w.nextNode()) if (!n.parentElement.closest(SKIP)) { const t = n.parentElement.closest('.tpl'); B.add(t && !n.parentElement.closest('.bl') ? t : blockOf(n.parentElement)); }
    }
    B.forEach(b => { if (!b.closest('.keys')) glue(b); }); seer.takeRecords();
  }
  const seer = new MutationObserver(list => { const S = new Set(); for (const m of list) { if (m.type === 'characterData') S.add(m.target); else if (!m.target.closest?.('.bl')) m.addedNodes.forEach(n => (n.nodeType === 1 || n.nodeType === 3) && S.add(n)); } if (S.size) run(S); });
  seer.observe(document.body, { childList: true, characterData: true, subtree: true });
  // xoay máy, đổi cỡ cửa sổ, hoặc phông chữ vừa tải xong: đo lại
  let t; const again = () => { clearTimeout(t); t = setTimeout(() => run([document.body]), 80); };
  addEventListener('resize', again); document.fonts?.ready.then(again); document.fonts?.addEventListener?.('loadingdone', again);
  return { run };
})();
