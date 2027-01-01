// ---- Giọng đọc: các đoạn thu sẵn trong thư mục giong/, nên máy nào cũng nghe được, không cần đăng nhập ----
// Mỗi câu được ghép từ những đoạn dài nhất có sẵn; số được ghép từ "ba nghìn", "hai trăm", "bốn mươi lăm".
// giong/muc-luc.json: tên gói -> danh sách [lời, số byte], các đoạn MP3 nằm nối nhau trong giong/<gói>.mp3.
// Nếu không tải được thì dùng giọng Claude của trang, rồi đến giọng tiếng Việt của máy.
const VOICE = {
  ban: '?g=2', // đổi số này mỗi lần thu lại giọng, để máy không ghép mục lục mới với tệp tiếng cũ
  t: null, id: 0, auto: false, on: [], idx: null, packs: {}, bufs: new Map(),
  // chữ để đọc: số, đơn vị, dấu và số La Mã đổi thành lời. num(n) cho biết cách viết một số thành lời
  text(s, num = n => n <= 10000 ? readNum(n) || 'không' : String(n)) {
    const N = n => ` ${num(+n)} `, SO = { I: 'i', V: 'vê', X: 'ích' };
    const AB = { A: 'a', B: 'bê', C: 'xê', D: 'dê', E: 'e', G: 'gờ', H: 'hát', K: 'ca', L: 'lờ', M: 'mờ', N: 'nờ', O: 'o', P: 'pê', Q: 'quy' };
    return s.replace(/[\u00a0\t]/g, ' ').replace(/\s*\n+\s*/g, '. ').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/cm²/g, 'xăng-ti-mét vuông').replace(/(?<!\p{L})cm(?!\p{L})/gu, 'xăng-ti-mét').replace(/(?<!\p{L})dm(?!\p{L})/gu, 'đề-xi-mét').replace(/(?<!\p{L})ml(?!\p{L})/gu, 'mi-li-lít').replace(/(?<!\p{L})kg(?!\p{L})/gu, 'ki-lô-gam').replace(/(?<!\p{L})km(?!\p{L})/gu, 'ki-lô-mét').replace(/(\d) ?g(?!\p{L})/gu, '$1 gam').replace(/(\d) ?m(?!\p{L})/gu, '$1 mét')
      .replace(/(?<!\p{L})[A-EGHK-Q]+(?!\p{L})/gu, r => [...r].map(c => AB[c]).join(' '))
      .replace(/ : /g, ' chia ').replace(/(?<!\p{L})[IVX]+(?!\p{L})/gu, r => SO[r] || (ROM.includes(r) ? N(ROM.indexOf(r)) : [...r].map(c => SO[c]).join(' '))).replace(/\d+/g, N)
      .replace(/</g, ' bé hơn ').replace(/>/g, ' lớn hơn ').replace(/=/g, ' bằng ').replace(/\+/g, ' cộng ').replace(/−/g, ' trừ ').replace(/×/g, ' nhân ').replace(/["“”()…]/g, ' ').replace(/\s+/g, ' ').replace(/ (?=[.,!?;:])/g, '').replace(/([.!?])(?:\s*\.)+/g, '$1').trim();
  },
  btn: () => `<button type="button" class="say" aria-pressed="${VOICE.auto}">${VOICE.auto ? 'Đang đọc' : 'Nghe'}</button>`,
  // Bấm Nghe: đọc câu này và tự đọc các câu sau; bấm lần nữa thì thôi
  wire(root) { const b = root.querySelector('.say'); if (b) b.onclick = () => { this.auto = !this.auto; b.setAttribute('aria-pressed', this.auto); b.textContent = this.auto ? 'Đang đọc' : 'Nghe'; if (this.auto) this.say(loiDoc(root.querySelector('.bub'))); else this.stop(); }; },
  stop() { this.id++; this.on.forEach(s => { try { s.stop(); } catch { /* đã xong */ } }); this.on = []; try { this.t?.stop()?.catch?.(() => {}); } catch { /* chưa nói */ } try { speechSynthesis.cancel(); } catch { /* không có */ } Music.duck(false); },
  async say(s, xong) {
    this.stop(); const me = this.id, txt = this.text(s); if (!txt) return;
    const end = () => { if (me === this.id) { Music.duck(false); xong?.(); } }; Music.duck(true); playback();
    try { if (!AC) newAC(); if (AC.state !== 'running') AC.resume()?.catch(() => {}); await this.recorded(txt, me, end); return; } catch { if (me !== this.id) return; }
    if (this.t) { try { await this.t.speak(txt, { language: 'vi', rate: .95 }); return end(); } catch (e) { if (me !== this.id) return; if (e?.code === 'not_granted') { this.t = null; return end(); } } }
    let v; try { v = speechSynthesis.getVoices().find(v => /^vi/i.test(v.lang)); } catch { /* không có */ }
    if (!v) { end(); toast('<div><b>Chưa tải được giọng đọc</b><p>Bạn kiểm tra mạng rồi bấm lại nhé.</p></div>'); return; }
    try { const u = new SpeechSynthesisUtterance(txt); u.voice = v; u.lang = 'vi-VN'; u.rate = .9; u.onend = u.onerror = end; speechSynthesis.speak(u); } catch { end(); }
  },
  // tải một tệp một lần; hỏng thì lần sau tải lại
  load(k, u, how) { return this.packs[k] ??= fetch(u).then(r => { if (!r.ok) throw Error(u); return r[how](); }).catch(e => { delete this.packs[k]; throw e; }); },
  async index() {
    if (this.idx) return this.idx; const j = await this.load('*', 'giong/muc-luc.json' + this.ban, 'json'), m = new Map();
    for (const [p, L] of Object.entries(j)) { let at = 0; for (const [k, n] of L) { m.set(k, [p, at, n]); at += n; } }
    return this.idx = m;
  },
  // tách câu thành các đoạn: [lời, quãng nghỉ sau đoạn (giây)]
  cut(txt, m) {
    const W = txt.normalize('NFC').toLowerCase().split(' ').map(w => { const e = w.match(/[.,!?;:]+$/)?.[0] || ''; return [w.slice(0, w.length - e.length), /[.!?:]/.test(e) ? 2 : e ? 1 : 0]; }).filter(w => /[\p{L}\d]/u.test(w[0])), out = [];
    for (let i = 0; i < W.length;) {
      let j = i, k = '', best = 0; while (j < W.length && j - i < 45) { k += (k ? ' ' : '') + W[j][0]; j++; if (m.has(k)) best = j; if (W[j - 1][1] === 2) break; }
      if (best) out.push([W.slice(i, best).map(w => w[0]).join(' '), [.03, .16, .34][W[best - 1][1]]]); else this.miss?.(W[i][0]); i = best || i + 1;
    }
    return out;
  },
  async clip(k, m) {
    if (this.bufs.has(k)) return this.bufs.get(k); const [p, at, n] = m.get(k), all = await this.load(p, `giong/${p}.mp3${this.ban}`, 'arrayBuffer');
    const b = await new Promise((ok, no) => { const r = AC.decodeAudioData(all.slice(at, at + n), ok, no); r?.catch?.(no); }), d = b.getChannelData(0);
    let x = 0, y = d.length - 1; while (x < y && Math.abs(d[x]) < .005) x++; while (y > x && Math.abs(d[y]) < .005) y--; // bỏ khoảng lặng do nén
    const c = { b, x: Math.max(0, x / b.sampleRate - .012), n: (y - x) / b.sampleRate + .04 }; if (this.bufs.size > 400) this.bufs.clear(); this.bufs.set(k, c); return c;
  },
  async recorded(txt, me, end) {
    const m = await this.index(), L = this.cut(txt, m); if (!L.length) throw Error('trống');
    const C = await Promise.all(L.map(x => this.clip(x[0], m))); if (me !== this.id) return;
    let at = AC.currentTime + .06; const g = AC.createGain(); g.gain.value = 1.5; g.connect(OUT);
    C.forEach((c, i) => { const s = AC.createBufferSource(); s.buffer = c.b; s.connect(g); s.start(at, c.x, c.n); at += c.n + L[i][1]; this.on.push(s); if (i === C.length - 1) s.onended = end; });
  },
};
try { window.claude?.use('tts').then(t => { VOICE.t = t; }).catch(() => {}); } catch { /* không có */ }
