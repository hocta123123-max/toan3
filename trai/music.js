// Nhạc nền tự tạo, nhịp vui có trống và bass. Không dùng bản nhạc có sẵn.
const Music = (() => {
  const _ = 0, SONG = {
    // Lúc làm bài: nhịp vừa, trống nhẹ
    hoc: { bpm: 112, vol: .5, drum: .5, ch: [[48, 60, 64, 67], [43, 59, 62, 67], [45, 60, 64, 69], [41, 60, 65, 69], [48, 60, 64, 67], [43, 59, 62, 67], [41, 60, 65, 69], [48, 60, 64, 67], [41, 60, 65, 69], [43, 59, 62, 67], [40, 59, 64, 67], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67], [48, 60, 64, 67], [48, 60, 64, 67]],
      mel: [76,_,79,_,_,76,79,_, 74,_,79,_,_,74,71,_, 72,_,76,_,_,72,76,_, 77,_,76,_,74,_,72,_, 76,_,79,_,_,76,84,_, 83,_,79,_,_,74,79,_, 81,_,79,77,_,76,74,_, 72,_,_,_,_,_,_,_,
        81,_,81,79,_,77,_,_, 79,_,79,77,_,74,_,_, 76,_,79,_,83,_,79,_, 81,_,_,76,_,_,_,_, 81,_,84,_,81,79,77,_, 79,_,83,_,79,77,74,_, 72,_,76,_,79,_,84,_, 84,_,_,_,_,_,_,_] },
    // Lúc chơi: nhanh, rộn ràng
    choi: { bpm: 138, vol: .56, drum: 1, ch: [[43, 59, 62, 67], [43, 59, 62, 67], [48, 60, 64, 67], [50, 57, 62, 66], [43, 59, 62, 67], [40, 59, 64, 67], [48, 60, 64, 69], [50, 57, 62, 66], [48, 60, 64, 67], [50, 57, 62, 66], [47, 59, 62, 66], [40, 59, 64, 67], [45, 60, 64, 69], [50, 57, 62, 66], [43, 59, 62, 67], [43, 59, 62, 67]],
      mel: [79,_,79,83,_,79,83,_, 86,_,83,_,79,_,_,_, 84,_,84,83,_,81,79,_, 81,_,78,_,74,_,_,_, 79,_,79,83,_,79,83,_, 88,_,86,_,83,_,79,_, 84,83,81,_,79,_,76,_, 78,_,81,_,_,_,_,_,
        88,_,_,88,86,_,84,_, 86,_,_,86,84,_,81,_, 83,_,_,83,81,_,78,_, 79,_,83,_,88,_,_,_, 84,_,81,_,84,_,88,_, 86,_,84,_,81,_,78,_, 79,_,83,_,86,_,83,_, 91,_,_,_,_,_,_,_] },
  };
  let on = true, want = null, cur = null, gain, step = 0, at = 0, timer, noise;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function note(c, out, m, t, len, v, type) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = hz(m); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .05); }
  function kick(c, out, t, v) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .11); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g).connect(out); o.start(t); o.stop(t + .18); }
  function hiss(c, out, t, v, len, f0, type) { if (noise?.sampleRate !== c.sampleRate) { noise = c.createBuffer(1, c.sampleRate * .2, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; q.type = type; q.frequency.value = f0; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(q).connect(g).connect(out); s.start(t); s.stop(t + len + .02); }
  function play(c, out, s, i, t) { // một nốt móc đơn
    const e = 30 / s.bpm, n = s.ch.length, C = s.ch[Math.floor(i / 8) % n], k = i % 8, round = Math.floor(i / (8 * n)) % 2, m = s.mel[i % s.mel.length], d = s.drum;
    if (m) { note(c, out, m, t, e * 2.4, .15, 'triangle'); note(c, out, m + 12, t, e * 1.2, .035, 'sine'); if (round) note(c, out, m - 12, t, e * 1.6, .05, 'triangle'); }
    if (k === 0 || k === 3 || k === 6) note(c, out, k === 6 ? C[0] + 7 : C[0], t, e * 1.5, .17, 'triangle'); // bass
    if (k % 2 === 1) for (const x of C.slice(1)) note(c, out, x, t, e * .7, .035, 'triangle'); // đàn đệm
    if (k % 4 === 0) kick(c, out, t, .26 * d); if (k % 4 === 2) hiss(c, out, t, .11 * d, .1, 1800, 'bandpass'); hiss(c, out, t, (k % 2 ? .035 : .02) * d, .04, 6500, 'highpass');
  }
  const stop = () => { clearInterval(timer); timer = null; if (gain) { const g = gain, t = AC.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .12); setTimeout(() => g.disconnect(), 1200); gain = null; } cur = null; home = null; };
  let soft = 1, low = 1, home = null; // soft: trang học thì nhỏ hơn; low: nhỏ lại khi có giọng đọc
  const level = () => gain && gain.gain.setTargetAtTime(SONG[cur].vol * 1.1 * soft * low, AC.currentTime, .2);
  function sync() { // chỉ coi là đang phát khi máy thật sự cho phát; nếu bị chặn thì lần chạm sau thử lại
    const w = on && !document.hidden && AC?.state === 'running' ? want : null; if (w === cur && (!w || home === AC)) return level(); stop(); if (!w) return;
    cur = w; home = AC; const s = SONG[w]; gain = AC.createGain(); gain.gain.value = 0; level(); gain.connect(OUT);
    step = 0; at = AC.currentTime + .1; timer = setInterval(() => { if (AC.state !== 'running') return; if (at < AC.currentTime - .5) at = AC.currentTime + .05; while (at < AC.currentTime + .6) { play(AC, gain, s, step++, at); at += 30 / s.bpm; } }, 150);
  }
  window.onSound = sync; window.S_music = () => on;
  document.addEventListener('visibilitychange', sync); ['pointerup', 'touchend', 'keyup'].forEach(e => document.addEventListener(e, sync));
  return { set(k, v = 1) { want = k; soft = v; sync(); }, toggle(v) { on = v; sync(); }, duck(v) { low = v ? .22 : 1; level(); }, state: () => cur, SONG, play };
})();
