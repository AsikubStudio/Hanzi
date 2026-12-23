// Wymowa: nagranie z mikrofonu, wysokość głosu (F0) klatka po klatce, kształt tonu każdej sylaby i porównanie ze wzorcem.
// Wszystko liczy się w przeglądarce. Część obliczeniowa (analyze, classify) nie używa DOM, więc da się ją testować w Node.

// ——— Wysokość głosu: znormalizowana autokorelacja (NSDF) na sygnale zmniejszonym do ~12 kHz ———
const MIN_F0 = 70, MAX_F0 = 500;
export function analyze(samples, sr) {
  const k = Math.max(1, Math.round(sr / 12000));
  const fs = sr / k;
  const n = Math.floor(samples.length / k);
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j++) s += samples[i * k + j]; x[i] = s / k; }
  const win = Math.round(fs * 0.03), hop = Math.round(fs * 0.01);
  const lo = Math.floor(fs / MAX_F0), hi = Math.ceil(fs / MIN_F0);
  const frames = [];
  let peakRms = 0;
  for (let st = 0; st + win + hi < n; st += hop) {
    let e = 0;
    for (let i = 0; i < win; i++) e += x[st + i] * x[st + i];
    const rms = Math.sqrt(e / win);
    peakRms = Math.max(peakRms, rms);
    frames.push({ t: st / fs, rms, f0: 0, clar: 0, st });
  }
  for (const f of frames) {
    if (f.rms < Math.max(0.006, peakRms * 0.08)) continue;
    const st = f.st;
    let best = -1, bestLag = 0;
    const nsdf = new Float32Array(hi + 2);
    for (let lag = lo; lag <= hi + 1; lag++) {
      let ac = 0, m = 0;
      for (let i = 0; i < win; i++) { const a = x[st + i], b = x[st + i + lag]; ac += a * b; m += a * a + b * b; }
      nsdf[lag] = m > 0 ? (2 * ac) / m : 0;
    }
    // Kandydaci: wszystkie wyraźne maksima (do 5 najsilniejszych). Wybór między nimi robi śledzenie niżej.
    const cands = [];
    for (let lag = lo + 1; lag <= hi; lag++) {
      if (nsdf[lag] > nsdf[lag - 1] && nsdf[lag] >= nsdf[lag + 1] && nsdf[lag] >= 0.45) {
        const a = nsdf[lag - 1], b = nsdf[lag], c = nsdf[lag + 1];
        const d = a - 2 * b + c;
        const shift = d ? 0.5 * (a - c) / d : 0;
        cands.push({ f0: fs / (lag + shift), c: b });
      }
    }
    cands.sort((p, q) => q.c - p.c);
    f.cands = cands.slice(0, 5);
  }
  trackPitch(frames, peakRms);
  const clean = cleanTrack(frames.map((f) => f.f0));
  return frames.map(({ t, rms }, i) => ({ t, rms, f0: clean[i] }));
}

// Śledzenie wysokości (Viterbi): dla każdej klatki wybór kandydata albo „bez głosu” tak, żeby linia była
// jak najbardziej wyraźna i jednocześnie ciągła. Skok o oktawę kosztuje dużo, więc pojedyncze pomyłki
// harmonicznej (2× / ½×) przegrywają z płynnym przebiegiem.
function trackPitch(frames, peakRms) {
  const N = frames.length;
  if (!N) return;
  const states = frames.map((f) => [...(f.cands || []), null]);
  const local = (f, s) => {
    if (!s) return f.cands?.length ? 0.55 : 0;
    // Kara tylko dla „podharmonicznej”: gdy jest równie wyraźny kandydat o dwa razy wyższym tonie.
    const sub = f.cands.some((c) => c !== s && Math.abs(Math.log2(c.f0 / (2 * s.f0))) < 0.08 && c.c >= s.c - 0.04);
    return (1 - s.c) + (sub ? 0.15 : 0);
  };
  const trans = (a, b) => (!a && !b ? 0 : !a || !b ? 0.35 : 3 * Math.abs(Math.log2(b.f0 / a.f0)));
  let cost = states[0].map((s) => local(frames[0], s));
  const back = [states[0].map(() => -1)];
  for (let i = 1; i < N; i++) {
    const prev = states[i - 1], cur = states[i];
    const nc = [], nb = [];
    for (let j = 0; j < cur.length; j++) {
      let bv = Infinity, bk = 0;
      for (let k = 0; k < prev.length; k++) { const v = cost[k] + trans(prev[k], cur[j]); if (v < bv) { bv = v; bk = k; } }
      nc.push(bv + local(frames[i], cur[j])); nb.push(bk);
    }
    cost = nc; back.push(nb);
  }
  let j = cost.indexOf(Math.min(...cost));
  for (let i = N - 1; i >= 0; i--) {
    const s = states[i][j];
    frames[i].f0 = s && s.c >= 0.5 ? s.f0 : 0;
    j = back[i][j];
  }
}

// Porządkowanie przebiegu F0 (bez DOM, testowalne):
// 1) błędy oktawy względem mediany całej wypowiedzi (cały fragment, nie tylko pojedyncze klatki),
// 2) ciągłość: z kandydatów f, f/2, 2f wybierany ten najbliższy poprzedniej klatce,
// 3) wyrzucenie wysepek krótszych niż 40 ms, 4) mediana z 5 klatek, 5) krótkie dziury (≤ 60 ms) łatane liniowo.
export function cleanTrack(raw) {
  const f = raw.map((v) => v || 0);
  const sorted = f.filter(Boolean).sort((p, q) => p - q);
  if (sorted.length < 3) return f.map(() => 0);
  const med = sorted[Math.floor(sorted.length / 2)];
  const LIM = 1.75; // ≈ ±9,7 półtonu od mediany: dalej to prawie na pewno pomyłka o oktawę
  for (let i = 0; i < f.length; i++) {
    if (!f[i]) continue;
    while (f[i] > med * LIM && f[i] / 2 >= MIN_F0) f[i] /= 2;
    while (f[i] < med / LIM && f[i] * 2 <= MAX_F0) f[i] *= 2;
  }
  let prev = 0, gap = 99;
  for (let i = 0; i < f.length; i++) {
    if (!f[i]) { gap++; continue; }
    if (prev && gap <= 8) {
      const c = [f[i], f[i] / 2, f[i] * 2].filter((v) => v > med / LIM && v < med * LIM);
      const best = c.reduce((a, b) => (Math.abs(Math.log2(b / prev)) < Math.abs(Math.log2(a / prev)) ? b : a), f[i]);
      if (Math.abs(Math.log2(best / prev)) < Math.abs(Math.log2(f[i] / prev)) - 0.5) f[i] = best;
    }
    prev = f[i]; gap = 0;
  }
  for (let i = 0; i < f.length;) {
    if (!f[i]) { i++; continue; }
    let j = i; while (j < f.length && f[j]) j++;
    if (j - i < 4) for (let k = i; k < j; k++) f[k] = 0;
    i = j;
  }
  const sm = f.map((v, i) => {
    if (!v) return 0;
    const nb = f.slice(Math.max(0, i - 2), i + 3).filter(Boolean).sort((p, q) => p - q);
    return nb[Math.floor(nb.length / 2)];
  });
  for (let i = 0; i < sm.length; i++) {
    if (sm[i] || !i || !sm[i - 1]) continue;
    let j = i; while (j < sm.length && !sm[j]) j++;
    if (j < sm.length && j - i <= 6) {
      const a = Math.log2(sm[i - 1]), b = Math.log2(sm[j]);
      for (let k = i; k < j; k++) sm[k] = 2 ** (a + ((b - a) * (k - i + 1)) / (j - i + 1));
    }
    i = j;
  }
  return sm;
}

const semi = (f, ref) => 12 * Math.log2(f / ref);
const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);

// Fragment z głosem: od pierwszej do ostatniej klatki z F0 (krótkie przerwy w środku zostają).
export function voicedSpan(frames) {
  const idx = frames.map((f, i) => (f.f0 ? i : -1)).filter((i) => i >= 0);
  if (idx.length < 4) return null;
  return [idx[0], idx[idx.length - 1]];
}

// Kształt jednej sylaby → ton 1–4 (5 = za krótko, żeby ocenić). st = półtony względem średniej wysokości mówiącego.
export function classify(st, dur) {
  const v = st.filter((x) => Number.isFinite(x));
  if (v.length < 3 || dur < 0.06) return { tone: 5, why: 'short' };
  // W normalnym tempie sylaby są krótkie i ruch głosu mniejszy: progi łagodniejsze dla krótkich sylab.
  const k = dur < 0.14 ? 0.6 : dur < 0.22 ? 0.75 : 1;
  const q = Math.max(1, Math.round(v.length * 0.2));
  const s = mean(v.slice(0, q)), e = mean(v.slice(-q));
  let mi = 0; v.forEach((x, i) => { if (x < v[mi]) mi = i; });
  const min = v[mi], max = Math.max(...v), pos = mi / (v.length - 1);
  const range = max - min, avg = mean(v);
  if (range < 1.6 * k) return { tone: avg < -2.5 ? 3 : 1, s, e, min, avg };
  if (pos > 0.2 && pos < 0.8 && s - min > 1.2 * k && e - min > 1.2 * k) return { tone: 3, s, e, min, avg };
  if (e - s > 1.5 * k) return { tone: pos > 0.35 && s - min > 1 * k ? 3 : 2, s, e, min, avg };
  if (s - e > 1.8 * k) return { tone: s < -0.5 && e < -3 ? 3 : 4, s, e, min, avg };
  return { tone: avg < -2.5 ? 3 : 1, s, e, min, avg };
}

// Oczekiwane tony z regułami zmiany tonu (sandhi): 3+3 → 2+3, 不 przed 4. tonem → 2, 一 przed 4. → 2, przed 1–3 → 4.
export function sandhi(tones, chars = []) {
  const t = [...tones];
  for (let i = t.length - 2; i >= 0; i--) if (t[i] === 3 && t[i + 1] === 3) t[i] = 2;
  for (let i = 0; i < t.length - 1; i++) {
    if (chars[i] === '不' && t[i + 1] === 4) t[i] = 2;
    if (chars[i] === '一' && i < t.length - 1) t[i] = t[i + 1] === 4 ? 2 : t[i + 1] === 5 ? t[i] : 4;
  }
  return t;
}

// Kształty wzorcowe (skala Chao 1–5) jako krzywe półtonów: 5 ≈ +5, 3 ≈ 0, 1 ≈ −5.
const CHAO = { 1: [5, 5], 2: [3, 5], 3: [2, 1, 4], 4: [5, 1], 5: [3, 2] };
// Ton neutralny zależy od poprzedniego: po 1. nisko (2), po 2. średnio (3), po 3. wysoko (4), po 4. bardzo nisko (1).
const NEUTRAL = { 1: [2, 1.5], 2: [3, 2.5], 3: [4, 3.5], 4: [1.5, 1] };
// ctx: { prev, last } – 3. ton w środku słowa to „pół-trzeci”: tylko nisko, bez wznoszenia (tak się mówi naturalnie).
export function template(tone, n = 20, ctx = {}) {
  const p = tone === 3 && ctx.last === false ? [2, 1, 1] : tone === 5 && NEUTRAL[ctx.prev] ? NEUTRAL[ctx.prev] : CHAO[tone] || CHAO[5];
  return Array.from({ length: n }, (_, i) => {
    const x = (i / (n - 1)) * (p.length - 1);
    const k = Math.min(p.length - 2, Math.floor(x));
    const v = p[k] + (p[k + 1] - p[k]) * (x - k);
    return (v - 3) * 2.5;
  });
}

// Pełna ocena nagrania: want = oczekiwane tony (po sandhi), ref = średnia wysokość głosu tej osoby (Hz).
export function score(frames, want, ref) {
  const span = voicedSpan(frames);
  if (!span) return { ok: false, empty: true, syl: [] };
  const [a, b] = span;
  // Dłuższe wypowiedzi (zdania): przerwy między słowami wycięte, żeby sylaby dzieliły się po samym głosie.
  const seg = want.length > 4 ? frames.slice(a, b + 1).filter((f) => f.f0) : frames.slice(a, b + 1);
  const voiced = seg.filter((f) => f.f0).map((f) => f.f0).sort((p, q) => p - q);
  const med = voiced[Math.floor(voiced.length / 2)];
  // Średnia mówiącego: zapamiętana, a jeśli jej nie ma, to mediana tego nagrania.
  const base = ref || med;
  const n = want.length;
  const pts = splitPoints(seg, n);
  const parts = want.map((w, i) => {
    const part = seg.slice(pts[i], pts[i + 1]);
    const st = part.map((f) => (f.f0 ? semi(f.f0, base) : NaN));
    const vv = st.filter(Number.isFinite);
    return { w, st, vv, dur: part.filter((f) => f.f0).length * 0.01 };
  });
  const syl = parts.map(({ w, st, vv, dur }, i) => {
    const c = classify(vv, dur);
    let ok = w === 5 || c.tone === w;
    // Pół-trzeci ton (3. ton przed inną sylabą): wystarczy, że jest nisko – niżej niż średnia słowa albo niż początek następnej sylaby – i nie wznosi się wyraźnie.
    if (!ok && w === 3 && i < n - 1 && vv.length >= 2) {
      const tail = vv.slice(Math.floor(vv.length / 3));
      const low = mean(tail);
      const nx = parts[i + 1].vv;
      const nextStart = nx.length ? mean(nx.slice(0, Math.max(1, Math.ceil(nx.length / 3)))) : NaN;
      const all = mean(parts.flatMap((p) => p.vv));
      const rise = mean(vv.slice(-Math.max(1, Math.ceil(vv.length / 4)))) - Math.min(...vv);
      if ((low < all - 0.5 || low < nextStart - 0.8 || low < -1.5) && rise < 3) { ok = true; c.tone = 3; }
    }
    // Ostatnie sylaby w szybkiej mowie: 2. ton często tylko lekko wznosi się, 4. tylko lekko opada.
    if (!ok && dur < 0.2 && vv.length >= 3) {
      const d = mean(vv.slice(-2)) - mean(vv.slice(0, 2));
      if ((w === 2 && d > 0.8) || (w === 4 && d < -1)) { ok = true; c.tone = w; }
    }
    return { want: w, got: c.tone, ok, st };
  });
  return { ok: syl.every((s) => s.ok), syl, med, base, t0: frames[a].t, t1: frames[b].t };
}

// Granice sylab: zamiast dzielić równo, szukamy w pobliżu podziału miejsca, gdzie głos cichnie albo znika (spółgłoska, przerwa).
export function splitPoints(seg, n) {
  const pts = [0];
  if (n < 2 || seg.length < n * 4) { for (let i = 1; i <= n; i++) pts.push(Math.round((i * seg.length) / n)); return pts; }
  const peak = Math.max(...seg.map((f) => f.rms)) || 1;
  const per = seg.length / n;
  for (let i = 1; i < n; i++) {
    const p = Math.round(i * per), w = Math.max(2, Math.round(per * 0.4));
    let best = p, bv = Infinity;
    for (let k = Math.max(pts[i - 1] + 3, p - w); k <= Math.min(seg.length - 3, p + w); k++) {
      const r = ((seg[k - 1]?.rms || 0) + seg[k].rms + (seg[k + 1]?.rms || 0)) / (3 * peak);
      const v = (seg[k].f0 ? r : r * 0.3 - 0.2) + (0.12 * Math.abs(k - p)) / w;
      if (v < bv) { bv = v; best = k; }
    }
    pts.push(best);
  }
  pts.push(seg.length);
  return pts;
}

export const TONE_TIPS = {
  1: 'Pierwszy ton: wysoko i równo, jak długie „iiii”.',
  2: 'Drugi ton: głos idzie w górę, jak w pytaniu „co?”.',
  3: 'Trzeci ton: zejdź nisko, jakbyś się zastanawiał „hmm”.',
  4: 'Czwarty ton: zdecydowanie w dół, jak stanowcze „Nie!”.',
  5: 'Ton neutralny: krótko i lekko.',
};

// ——— Nagrywanie (przeglądarka) ———
export const canRecord = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia)
  && typeof window !== 'undefined' && Boolean(window.AudioContext || window.webkitAudioContext);

let ctx = null;
const getCtx = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());

// Nagrywa do maxMs albo do ~0.6 s ciszy po mowie. onLevel(0–1) do animacji przycisku. Zwraca { samples, sr }.
export async function record({ maxMs = 2500, onLevel } = {}) {
  const ac = getCtx();
  if (ac.state === 'suspended') await ac.resume();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
  const src = ac.createMediaStreamSource(stream);
  const proc = ac.createScriptProcessor(2048, 1, 1);
  const chunks = [];
  let heard = false, quiet = 0, peak = 0;
  return new Promise((resolve) => {
    const t0 = performance.now();
    let done = false;
    const stop = () => {
      if (done) return;
      done = true;
      proc.disconnect(); src.disconnect();
      stream.getTracks().forEach((t) => t.stop());
      const len = chunks.reduce((s, c) => s + c.length, 0);
      const samples = new Float32Array(len);
      let o = 0; for (const c of chunks) { samples.set(c, o); o += c.length; }
      resolve({ samples, sr: ac.sampleRate });
    };
    proc.onaudioprocess = (e) => {
      const d = e.inputBuffer.getChannelData(0);
      chunks.push(new Float32Array(d));
      let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i];
      const rms = Math.sqrt(s / d.length);
      peak = Math.max(peak, rms);
      onLevel?.(Math.min(1, rms * 12));
      if (rms > 0.02) { heard = true; quiet = 0; } else if (heard && rms < Math.max(0.008, peak * 0.12)) quiet += d.length / ac.sampleRate;
      if ((heard && quiet > 0.6) || performance.now() - t0 > maxMs) stop();
    };
    src.connect(proc); proc.connect(ac.destination);
  });
}

// Odtworzenie własnego nagrania.
export function playSamples({ samples, sr }) {
  const ac = getCtx();
  const buf = ac.createBuffer(1, samples.length, sr);
  buf.copyToChannel(samples, 0);
  const s = ac.createBufferSource();
  s.buffer = buf; s.connect(ac.destination); s.start();
}

// Średnia wysokość głosu (Hz) zapamiętana na urządzeniu dla profilu: mediana ostatnich nagrań.
export function voiceRef(pid, fallback) {
  try { const a = JSON.parse(localStorage.getItem(`bothanzi:vref:${pid}`) || '[]'); if (a.length >= 2) { const s = [...a].sort((p, q) => p - q); return s[Math.floor(s.length / 2)]; } } catch { /* brak */ }
  return fallback;
}
export function addVoiceRef(pid, hz) {
  if (!(hz > 60 && hz < 500)) return;
  try { const a = JSON.parse(localStorage.getItem(`bothanzi:vref:${pid}`) || '[]'); a.push(Math.round(hz)); localStorage.setItem(`bothanzi:vref:${pid}`, JSON.stringify(a.slice(-15))); } catch { /* brak */ }
}
