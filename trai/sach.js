// Các bài tập bám sát sách giáo khoa: trình bày "Bài giải, Đáp số", tia số, bảng hàng, máy làm tròn, tìm đường...
// thay: đổi một ý đã có thành kiểu bài trong sách; them: thêm ý mới vào cuối dạng.
const thay = (id, d, i, g) => { DANG[id][d].y[i] = g; };
const them = (id, d, ...g) => { DANG[id][d].y.push(...g); };
// Bài giải theo mẫu của sách. dong: các dòng [câu lời giải, phép tính]; dap: đáp số
const baiGiai = (ask, dong, dap, o) => fill(ask, `<div class="bg"><i>Bài giải</i>${dong.map(([a, b]) => `${a ? `<p>${a}</p>` : ''}${b ? `<p class="pt">${b}</p>` : ''}`).join('')}<p class="ds"><i>Đáp số:</i> ${dap}.</p></div>`, o);

// ---- Bài 45 ----
// Tia số (trang 5): điền số vào vạch
const tiaQ = () => { const a = pick([() => R(1001, 9989), () => R(1, 8) * 1000 + 997, () => R(11, 98) * 100 + 97, () => 9995])(), h = shuffle([1, 2, 3, 4]).slice(0, a === 9995 ? 2 : 3).sort((x, y) => x - y); if (a === 9995 && !h.includes(4)) h[1] = 4;
  return fill('Điền số vào ô trống dưới mỗi vạch của tia số.', `<div class="tia">${times(a === 9995 ? 6 : 5, i => `<span>${h.includes(i) ? `[[${a + i}]]` : f(a + i)}</span>`).join('')}</div>`, { sig: 'tia' + a + h, hint: 'Trên tia số, số đứng sau hơn số đứng trước 1 đơn vị.|Đếm thêm 1 từ số đã biết để sang vạch bên phải.|Hàng đơn vị là 9 thì thêm 1 sẽ nhớ sang hàng chục.', why: times(5, i => f(a + i)).join('; ') + '.' }); };
// Bảng hàng (trang 5): nghe cách đọc, điền chữ số từng hàng rồi viết số
const bangQ = () => { const n = N4z(), d = digs(n), k = shuffle([0, 1, 2, 3]).slice(0, 2); return fill(`Hoàn thành bảng, biết số đó đọc là <b>${readNum(n)}</b>.`, `<table class="tb hang"><tr>${['Nghìn', 'Trăm', 'Chục', 'Đơn vị'].map(x => `<th>${x}</th>`).join('')}</tr><tr>${d.map((x, i) => `<td>${k.includes(i) ? `[[${x}]]` : x}</td>`).join('')}</tr></table><span class="brk"></span><span class="nb">Viết số: [[${n}]]</span>`, { sig: 'bang' + n, hint: 'Nghe chữ số đứng trước từng từ "nghìn", "trăm", "mươi".|Nghe thấy "không trăm" hoặc "linh" thì hàng đó là 0.|Viết liền bốn chữ số từ trái sang phải.', why: `Số gồm ${compo(n)}. Viết là: ${f(n)}.` }); };
them('b45', 1, bangQ); them('b45', 2, tiaQ);

// ---- Bài 46 ----
const dsTong = () => { let n; do n = N4z(); while (partsOf(n).length < 2 || partsOf(n).length === 4); const ok = Math.random() < .5, p = partsOf(n), s = ok ? p : p.map((x, i) => i === p.length - 1 ? x * 10 : x), bad = !ok && sum(s) === n; return bad ? dsTong() : tf('Đúng hay sai?', ok, { pic: big(`${f(n)} = ${s.map(f).join(' + ')}`), hint: 'Viết số đã cho thành tổng các nghìn, trăm, chục, đơn vị.|So từng số hạng với tổng trong đề.', why: `${f(n)} = ${sumTxt(n)}.` }); };
// Số liệu cầu và núi lấy từ sách trang 10 và 11
const CAU = [['Cầu Nhật Tân', 3900], ['Cầu Đình Vũ – Cát Hải', 5440], ['Cầu Cần Thơ', 2750], ['Cầu Vĩnh Thịnh', 4480]], NUI = [['Pu Si Lung', 3083], ['Phan-xi-păng', 3143], ['Lảo Thần', 2826], ['Tây Côn Lĩnh', 2427]];
const cauQ = () => { const cau = Math.random() < .5, L = shuffle(cau ? CAU : NUI), m = R(0, 1), s = [...L].sort((a, b) => m ? b[1] - a[1] : a[1] - b[1]); return ch(cau ? `Rô-bốt đi qua bốn cây cầu. Cây cầu nào <b>${m ? 'dài' : 'ngắn'} nhất</b>?` : `Rô-bốt đến bốn đỉnh núi. Đỉnh núi nào <b>${m ? 'cao' : 'thấp'} nhất</b>?`, s[0][0], L.map(x => x[0]), { pic: `<ul class="list">${L.map(x => `<li>${x[0]}: <b>${f(x[1])}</b> m</li>`).join('')}</ul>`, sig: 'cau' + cau + m, hint: hCmp, why: s.map(x => f(x[1])).join(m ? ' &gt; ' : ' &lt; ') + '.' }); };
const deQ = () => { const k = kin4(), up = Math.random() < .5, s = [...k].sort((a, b) => up ? a - b : b - a); return ch(`Hai chú sóc ăn dần bốn túi hạt dẻ theo thứ tự từ túi <b>${up ? 'nhẹ nhất đến túi nặng nhất' : 'nặng nhất đến túi nhẹ nhất'}</b>. Túi nào được ăn <b>cuối cùng</b>?`, `${f(s[3])} g`, k.map(x => `${f(x)} g`), { hint: `Túi ăn cuối cùng là túi ${up ? 'nặng' : 'nhẹ'} nhất.|So sánh bốn số để tìm số ${up ? 'lớn' : 'bé'} nhất.`, why: s.map(f).join(up ? ' &lt; ' : ' &gt; ') + '.' }); };
them('b46', 0, dsTong); them('b46', 1, cauQ, deQ);

// ---- Bài 47 ----
// Đồng hồ điện tử (trang 14)
const dtR = () => { const h = R(1, 11), chieu = Math.random() < .5, t = x => `${x}:00`, H = chieu ? h + 12 : h; return ch(`Buổi <b>${chieu ? 'chiều hoặc tối' : 'sáng'}</b>, đồng hồ chỉ như hình vẽ. Đồng hồ điện tử nào chỉ cùng giờ?`, t(H), [chieu ? h : h + 12, H + 1, H > 1 ? H - 1 : H + 2].map(t), { pic: clock(h, 0, { rom: 1 }), sig: 'dt' + H, hint: 'Đọc số La Mã mà kim ngắn chỉ vào.|Buổi chiều hoặc tối thì lấy số giờ cộng thêm 12.|Ví dụ: 2 giờ chiều là 14 giờ.', hp: KEYR, why: `Kim ngắn chỉ ${ROM[h]} là ${h} giờ${chieu ? `. Buổi chiều hoặc tối: ${h} + 12 = ${h + 12}, là ${h + 12} giờ` : ' sáng'}.` }); };
const queR = () => { const Q = { I: 1, V: 2, X: 2 }, n = R(3, 20), m = R(2, 3), k = [...ROM[n]].reduce((s, c) => s + Q[c], 0); return fill(`Xếp I cần 1 que, xếp V hoặc X cần 2 que. Để xếp được <b>${m === 2 ? 'hai' : 'ba'} số ${n}</b> bằng chữ số La Mã thì dùng hết mấy que tính?`, `<span class="nb">Một số ${n}: [[${k}]] que</span> <span class="nb">${m === 2 ? 'Hai' : 'Ba'} số ${n}: [[${k * m}]] que</span>`, { hint: `Viết số ${n} bằng chữ số La Mã rồi đếm số que.|Lấy số que của một số nhân với ${m}.`, hp: KEYR, why: `${n} viết là ${ROM[n]}, cần ${k} que. ${bai([['Số que tính cần dùng', `${k} × ${m} = ${k * m} (que)`]])}` }); };
// Tìm đường cho linh dương (trang 14): chạm các số La Mã liên tiếp ở những ô kề nhau
W.duong = (q, el, api) => {
  el.innerHTML = `<div class="duong" style="--c:${q.C}">${q.o.map((x, i) => `<button type="button" data-o="${i}"${i === q.d[0] ? ' class="dau"' : ''}>${ROM[x]}</button>`).join('')}</div><p class="dich" aria-live="polite"></p>`;
  const bs = [...el.querySelectorAll('[data-o]')], p = el.querySelector('.dich'); let k = 0;
  const show = () => { bs.forEach((b, i) => { const j = q.d.indexOf(i); b.classList.toggle('on', j >= 0 && j < k); }); p.textContent = k ? `Đã đến ${ROM[q.a + k - 1]}` : `Bắt đầu từ ${ROM[q.a]}`; };
  bs.forEach((b, i) => b.onclick = () => { if (q.d.indexOf(i) === k) { k++; snd('tap'); show(); if (k === q.d.length) { bs.forEach(x => x.disabled = true); api.answer(true); } } else if (!b.classList.contains('on')) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); api.answer(false); } });
  show(); return { live: true, reveal() { k = q.d.length; show(); bs.forEach(b => b.disabled = true); } };
};
const duongR = () => { const C = 5, N = 25, ke = i => [i % C ? i - 1 : -1, i % C < C - 1 ? i + 1 : -1, i - C, i + C].filter(x => x >= 0 && x < N);
  for (;;) {
    const L = R(9, 11), a = R(1, 20 - L), d = [pick([0, 5, 10])]; while (d.length < L) { const n = ke(d[d.length - 1]).filter(x => !d.includes(x)); if (!n.length) break; d.push(pick(n)); } if (d.length < L) continue;
    const o = Array(N).fill(0); d.forEach((x, i) => o[x] = a + i);
    // ô nhiễu không được nối tiếp một ô trên đường đi, để chỉ có một đường đúng
    let ok = true; for (let i = 0; i < N; i++) if (!o[i]) { const cam = ke(i).filter(x => d.includes(x)).map(x => o[x] + 1), s = times(20, x => x + 1).filter(x => x !== a && !cam.includes(x)); if (!s.length) { ok = false; break; } o[i] = pick(s); } if (!ok) continue;
    return { t: 'duong', C, o, d, a, sig: o.join(), ask: `Tìm đường cho linh dương đến hồ uống nước. Chạm lần lượt các số từ <b>${ROM[a]}</b> đến <b>${ROM[a + L - 1]}</b>, đi sang ô kề bên cạnh.`, hint: `Bắt đầu từ ô màu vàng ở cột đầu tiên.|Số tiếp theo hơn 1 đơn vị và nằm ở ô kề bên: trên, dưới, trái hoặc phải.`, hp: KEYR, why: `Đường đi: ${d.map(x => ROM[o[x]]).join(', ')}.` };
  } };
thay('b47', 1, 13, queR); them('b47', 2, dtR, duongR);

// ---- Bài 48: máy làm tròn (trang 16) ----
const mayQ = () => { const p = pick([10, 100]), g = () => { let n; do n = R(1010, 9940); while (roundTo(n, 10) === roundTo(n, 100) || roundTo(n, 10) === n || n % 10 === 0); return n; }, v = nums(3, g), n = g(); return fill('Quan sát các máy "làm tròn số" rồi tìm số thích hợp với máy cuối cùng.', `<div class="may">${v.map(x => `<span><b>${f(x)}</b><i>▼</i><b>${f(roundTo(x, p))}</b></span>`).join('')}<span class="hoi"><b>${f(n)}</b><i>▼</i>[[${roundTo(n, p)}]]</span></div>`, { sig: 'may' + p + n, hint: `Xem ba máy đầu đã làm tròn đến hàng nào.|Các số ra đều tròn ${p === 10 ? 'chục' : 'trăm'}, nên máy làm tròn đến ${hangP(p)}.|${hRo(p).split('|')[0]}`, why: `Máy làm tròn đến ${hangP(p)}. ${rWhy(n, p)}` }); };
them('b48', 2, mayQ, mayQ);

// ---- Bài 49 ----
const diemQ = () => { const m = R(2, 7) * 1000, v = shuffle([m + R(1, 6) * 50, m + R(7, 15) * 50, m - R(1, 6) * 50, m - R(7, 15) * 50]), n = ['Mai', 'Nam', 'Việt', 'Rô-bốt'], up = Math.random() < .5; return multi(`Bốn bạn chơi "Đuổi hình bắt chữ". Những bạn nào nhận được <b>${up ? 'nhiều' : 'ít'} hơn ${f(m)} điểm</b>? Chọn tất cả.`, n.map((x, i) => [x, up ? v[i] > m : v[i] < m]), { pic: `<ul class="list">${n.map((x, i) => `<li>${x}: <b>${f(v[i])}</b> điểm</li>`).join('')}</ul>`, hint: `So sánh điểm của từng bạn với ${f(m)}.|Chọn các số ${up ? 'lớn' : 'bé'} hơn ${f(m)}.`, why: n.map((x, i) => `${x}: ${f(v[i])} ${v[i] > m ? '&gt;' : '&lt;'} ${f(m)}`).join('. ') + '.' }); };
them('b49', 0, termQ); thay('b49', 1, 8, diemQ);

// ---- Bài 50: bài giải theo mẫu trang 22 và 24 ----
thay('b50', 0, 2, () => { const v = tri(7, 20); return baiGiai(`Tính chu vi hình tam giác có độ dài các cạnh là <b>${v[0]} cm, ${v[1]} cm và ${v[2]} cm</b>.`, [['Chu vi hình tam giác là:', `[[${v[0]}]] + [[${v[1]}]] + [[${v[2]}]] = [[${sum(v)}]] (cm)`]], `[[${sum(v)}]] cm`, { doi: [[0, 1, 2]], hint: hS + '|Viết phép tính vào bài giải, đơn vị cm để trong ngoặc.', why: wS(v, 'cm') }); });
thay('b50', 1, 2, () => { const [w, h] = dims(6, 15, 3, 10); return baiGiai(`Tính chu vi hình chữ nhật có chiều dài <b>${w} cm</b>, chiều rộng <b>${h} cm</b>.`, [['Chu vi hình chữ nhật là:', `([[${w}]] + [[${h}]]) × [[2]] = [[${(w + h) * 2}]] (cm)`]], `[[${(w + h) * 2}]] cm`, { doi: [[0, 1]], hint: hR, why: wR(w, h) }); });
thay('b50', 2, 1, () => { const a = R(5, 25); return baiGiai(`Tính chu vi hình vuông có cạnh <b>${a} cm</b>.`, [['Chu vi hình vuông là:', `[[${a}]] × [[4]] = [[${a * 4}]] (cm)`]], `[[${a * 4}]] cm`, { doi: [[0, 1]], hint: hQ, why: wQ(a) }); });

// ---- Bài 52 ----
thay('b52', 0, 4, () => { const [w, h] = dims(5, 15, 3, 9), [s, n] = pick([['Một tấm gỗ', 'tấm gỗ'], ['Một tờ bìa', 'tờ bìa'], ['Một chiếc khăn', 'chiếc khăn']]); return baiGiai(`${s} hình chữ nhật có chiều rộng <b>${h} cm</b>, chiều dài <b>${w} cm</b>. Tính diện tích ${n} đó.`, [[`Diện tích ${n} là:`, `[[${w}]] × [[${h}]] = [[${w * h}]] (cm²)`]], `[[${w * h}]] cm²`, { doi: [[0, 1]], hint: hCN, why: wCN(w, h) }); });
thay('b52', 1, 3, () => { const a = R(3, 9), n = pick(['miếng bánh', 'viên gạch', 'tờ giấy màu']); return baiGiai(`${cap(n)} hình vuông có cạnh <b>${a} cm</b>. Tính diện tích ${n} đó.`, [[`Diện tích ${n} là:`, `[[${a}]] × [[${a}]] = [[${a * a}]] (cm²)`]], `[[${a * a}]] cm²`, { hint: hV, why: wCN(a, a, `Diện tích ${n}`) }); });

// ---- Bài 53 ----
// Mẫu trang 35: đổi đơn vị trước
thay('b53', 0, 2, () => { const a = R(2, 5), h = R(3, 9), P = (a * 10 + h) * 2; return baiGiai(`Tính chu vi hình chữ nhật có chiều dài <b>${a} dm</b> và chiều rộng <b>${h} cm</b>.`, [['', `Đổi ${a} dm = [[${a * 10}]] cm`], ['Chu vi hình chữ nhật là:', `([[${a * 10}]] + [[${h}]]) × 2 = [[${P}]] (cm)`]], `[[${P}]] cm`, { doi: [[1, 2]], hint: 'Hai số đo khác đơn vị. Đổi 1 dm = 10 cm trước.|' + hR.split('|')[0], why: `Đổi ${a} dm = ${a * 10} cm. ${wR(a * 10, h)}` }); });
// Tấm gỗ lát sàn (trang 37)
const goQ = () => { const n = R(3, 9), w = R(3, 9) * 5, h = R(4, 9); return fill(`Để sửa một mảng nền nhà cần <b>${n} tấm gỗ</b>, mỗi tấm hình chữ nhật có chiều dài <b>${w} cm</b>, chiều rộng <b>${h} cm</b>. Diện tích mảng nền cần sửa là bao nhiêu xăng-ti-mét vuông?`, `<span class="nb">Một tấm gỗ: [[${w * h}]] cm²</span> <span class="nb">Cả mảng nền: [[${w * h * n}]] cm²</span>`, { hint: `Tính diện tích một tấm gỗ.|Có ${n} tấm như thế thì nhân với ${n}.`, why: wCN(w, h, 'Diện tích một tấm gỗ') + bai([['Diện tích mảng nền cần sửa', `${w * h} × ${n} = ${w * h * n} (cm²)`]]) }); };
// Ba tờ giấy màu của Mai, Nam và Việt (trang 37): cùng chu vi nhưng diện tích khác nhau
const mauQ = () => { const a = R(4, 8), k = R(1, 2), N = [a + k, a - k], V = [a, a], M = [a + k + 1, a - k], t = ([w, h]) => `dài ${w} cm, rộng ${h} cm`; return mat(`Mai, Nam và Việt cắt ba tờ giấy màu. Tờ giấy của <b>Nam có chu vi bằng</b> tờ giấy của Việt nhưng có <b>diện tích bé hơn</b>. Kéo tên mỗi bạn vào đúng tờ giấy.`, shuffle([['Nam', t(N)], ['Việt', `hình vuông cạnh ${a} cm`], ['Mai', t(M)]]), { sig: 'mau' + a + k, hint: 'Tính chu vi của cả ba tờ giấy.|Hai tờ có chu vi bằng nhau là của Nam và Việt.|Trong hai tờ đó, tờ có diện tích bé hơn là của Nam.', why: wR(...N, 'cm', 'Chu vi tờ giấy của Nam') + wQ(a, 'cm', 'Chu vi tờ giấy của Việt') + wR(...M, 'cm', 'Chu vi tờ giấy của Mai') + wCN(...N, 'Diện tích tờ giấy của Nam') + wCN(...V, 'Diện tích tờ giấy của Việt') }); };
them('b53', 2, goQ, mauQ);
