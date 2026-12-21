/* Efek suara dibuat langsung dengan Web Audio, tanpa berkas tambahan. */
const Suara = (() => {
  let ac, desis, nyala = true;
  try { nyala = localStorage.getItem('suara') !== 'mati'; } catch {}
  function siap() {
    if (!nyala) return null;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      if (!desis) { desis = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = desis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      return ac;
    } catch { return null; }
  }
  function derau(mulai, lama, vol, tipe, f1, f2, q = 1) {
    const a = siap(); if (!a) return;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + mulai;
    s.buffer = desis; s.loop = true; f.type = tipe; f.Q.value = q;
    f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + lama);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.04, lama / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    s.connect(f).connect(g).connect(a.destination); s.start(t, Math.random()); s.stop(t + lama + 0.05);
  }
  function nada(mulai, lama, vol, f1, f2, tipe = 'sine') {
    const a = siap(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + mulai;
    o.type = tipe; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + lama);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + lama + 0.02);
  }
  const S = {
    get nyala() { return nyala; },
    ganti() { nyala = !nyala; try { localStorage.setItem('suara', nyala ? 'hidup' : 'mati'); } catch {} if (nyala) S.masuk('padat'); return nyala; },
    masuk(w) {
      if (w === 'cair') for (let i = 0; i < 5; i++) nada(i * 0.07, 0.09, 0.05, 380 + Math.random() * 300, 750 + Math.random() * 300);
      else if (w === 'gas') derau(0, 0.5, 0.05, 'bandpass', 2500, 900);
      else if (w === 'serbuk') derau(0, 0.35, 0.06, 'highpass', 4000, 6000);
      else { nada(0, 0.12, 0.09, 2100, 1700, 'triangle'); nada(0.09, 0.1, 0.05, 2500, 2200, 'triangle'); }
    },
    gelembung(lama = 3) { for (let t = 0; t < lama; t += 0.05 + Math.random() * 0.09) nada(t, 0.06, 0.03, 500 + Math.random() * 700, 1100 + Math.random() * 900); derau(0, lama, 0.025, 'highpass', 5000, 3500); },
    api(lama = 3) { derau(0, lama, 0.09, 'lowpass', 900, 350); for (let t = 0; t < lama; t += 0.08 + Math.random() * 0.2) derau(t, 0.03, 0.08, 'bandpass', 2500, 1500, 3); },
    ledak() { derau(0, 1.1, 0.4, 'lowpass', 1800, 60); nada(0, 0.6, 0.35, 130, 35); },
    uap(lama = 2) { derau(0, lama, 0.05, 'bandpass', 5000, 2500, 0.7); },
    listrik(lama = 2) { nada(0, lama, 0.03, 100, 101, 'sawtooth'); },
    kilat() { for (let i = 0; i < 6; i++) derau(i * 0.05, 0.05, 0.25, 'highpass', 3000, 1500); derau(0.3, 1.5, 0.25, 'lowpass', 500, 50); },
    diam() { nada(0, 0.18, 0.06, 260, 200, 'triangle'); },
    berhasil() { [523, 659, 784].forEach((f, i) => nada(i * 0.09, 0.35, 0.05, f, f, 'triangle')); },
    untuk(fx) {
      if (fx.kilat) S.kilat(); if (fx.ledak) S.ledak();
      if (fx.api || fx.pijar || fx.percik || fx.leleh) S.api(3);
      if (fx.gas || fx.buih) S.gelembung(3.2); if (fx.uap) S.uap(2.5); if (fx.elektro) { S.listrik(3); S.gelembung(3); }
      if (!Object.keys(fx).some(k => ['kilat', 'ledak', 'api', 'pijar', 'percik', 'leleh', 'gas', 'buih', 'uap', 'elektro'].includes(k))) S.masuk('cair');
    }
  };
  return S;
})();
