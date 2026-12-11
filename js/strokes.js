// Animacja kolejności kresek. Dane: strokes/<kod-hex>.json = { s: [ścieżki obrysu], m: [[x,y]… mediany] }
// (wygenerowane z hanzi-writer-data narzędziem tools/build-strokes.mjs).
// Technika: każda kreska to obrys użyty jako clipPath; przez niego „rysujemy” grubą linię po medianie.

const NS = 'http://www.w3.org/2000/svg';
const cache = new Map();
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function loadStrokes(hanzi) {
  const cp = hanzi.codePointAt(0).toString(16);
  if (cache.has(cp)) return cache.get(cp);
  const r = await fetch(`strokes/${cp}.json`);
  if (!r.ok) throw new Error('brak danych kresek');
  const d = await r.json();
  cache.set(cp, d);
  return d;
}

const medianPath = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L');
const strokesWord = (n) => (n === 1 ? 'kreska' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'kreski' : 'kresek');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Rysowanie: odsłaniamy kreskę rosnącą kreską przerywaną. Dla zerowej długości ukrywamy element,
// bo zaokrąglone zakończenie narysowałoby kropkę.
function tween(el, len, ms, alive) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now) => {
      if (!alive()) return resolve(false);
      const p = Math.min(1, (now - t0) / ms);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // ease in-out
      const drawn = len * e;
      if (drawn > 0.5) {
        el.style.visibility = 'visible';
        el.style.strokeDasharray = `${drawn} ${len * 2}`;
      }
      if (p < 1) requestAnimationFrame(step);
      else { el.style.visibility = 'visible'; el.style.strokeDasharray = 'none'; resolve(true); } // na końcu zawsze pełna kreska
    };
    requestAnimationFrame(step);
  });
}

// Zwraca true, gdy animacja została zamontowana; false, gdy brak danych (zostaje statyczny znak).
export async function mountStrokes(box, hanzi) {
  let data;
  try { data = await loadStrokes(hanzi); } catch { return false; }
  if (!box.isConnected) return false;

  const id = 'sk' + Math.random().toString(36).slice(2, 7);
  const { s: outlines, m: medians } = data;
  const n = outlines.length;

  box.innerHTML = `
    <div class="wframe"><svg class="stroke-svg" viewBox="0 0 1024 1024" role="img" aria-label="Kolejność kresek znaku ${hanzi}">
      <defs>${outlines.map((d, i) => `<clipPath id="${id}c${i}"><path d="${d}"/></clipPath>`).join('')}</defs>
      <g class="stroke-grid"><path d="M512 0V1024M0 512H1024"/></g>
      <g transform="translate(0 900) scale(1 -1)">
        <g class="stroke-ghost">${outlines.map((d) => `<path d="${d}"/>`).join('')}</g>
        <g>${medians.map((m, i) => `<g clip-path="url(#${id}c${i})"><path class="stroke-line" d="${medianPath(m)}"/></g>`).join('')}</g>
      </g>
    </svg></div>
    <figcaption class="stroke-count" aria-live="off"></figcaption>`;
  // Subtelny przycisk „odtwórz ponownie” w rogu ramki (pomaga też, gdy telefon ma wyłączone animacje).
  const replay = document.createElement('button');
  replay.type = 'button';
  replay.className = 'stroke-replay';
  replay.setAttribute('aria-label', `Odtwórz kolejność kresek znaku ${hanzi}`);
  replay.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>';
  box.querySelector('.wframe').append(replay);

  const lines = [...box.querySelectorAll('.stroke-line')];
  const count = box.querySelector('.stroke-count');
  // Długości liczymy przy każdym starcie: na części telefonów getTotalLength() zwraca 0, zanim arkusz się wyrenderuje.
  let lens = [];
  const measure = () => { lens = lines.map((l) => { try { return l.getTotalLength() || 0; } catch { return 0; } }); };
  measure();
  const setHidden = (i) => { lines[i].style.visibility = 'hidden'; lines[i].style.strokeDasharray = `0 ${lens[i] * 2}`; lines[i].classList.remove('drawing'); };
  const setShown = (i) => { lines[i].style.visibility = 'visible'; lines[i].style.strokeDasharray = 'none'; lines[i].classList.remove('drawing'); };

  let token = 0;
  // once = jedno przejście i pełny znak (po dotknięciu „odtwórz” przy wyłączonych animacjach systemowych).
  const play = async (once = false) => {
    const mine = ++token;
    const alive = () => mine === token && box.isConnected;
    while (alive()) {
      measure();
      lines.forEach((_, i) => setHidden(i));
      count.textContent = `${n} ${strokesWord(n)}`;
      await sleep(350);
      for (let i = 0; i < n; i++) {
        if (!alive()) return;
        count.textContent = `kreska ${i + 1} z ${n}`;
        lines[i].classList.add('drawing');
        const ok = lens[i] > 0 ? await tween(lines[i], lens[i], 280 + lens[i] * 0.9, alive) : (setShown(i), alive());
        if (!ok) return;
        lines[i].classList.remove('drawing');
        await sleep(180);
      }
      count.textContent = `${n} ${strokesWord(n)}`;
      if (once) return;
      await sleep(1800);
    }
  };

  replay.addEventListener('click', (e) => {
    e.stopPropagation();
    replay.classList.remove('spin');
    void replay.offsetWidth; // restart obrotu ikony
    replay.classList.add('spin');
    play(reduced());
  });

  if (reduced()) {
    lines.forEach((_, i) => setShown(i));
    count.textContent = `${n} ${strokesWord(n)}`;
  } else {
    play();
  }
  return true;
}

// ——— Całe słowo: znaki obok siebie, rysowane po kolei (najpierw pierwszy znak, potem drugi…), w pętli ———
// Znak bez danych kresek pokazuje się jako zwykły druk i nie zatrzymuje animacji.
export async function mountWordStrokes(box, word) {
  const chars = [...word].filter((c) => /\p{Script=Han}/u.test(c));
  const datas = await Promise.all(chars.map((c) => loadStrokes(c).catch(() => null)));
  if (!box.isConnected || !datas.some(Boolean)) return false;
  const id = 'sw' + Math.random().toString(36).slice(2, 7);
  box.innerHTML = `<div class="wstrip">${chars.map((c, k) => {
    const d = datas[k];
    if (!d) return `<div class="wframe ws-cell"><span class="wglyph">${c}</span></div>`;
    return `<div class="wframe ws-cell"><svg class="stroke-svg" viewBox="0 0 1024 1024" role="img" aria-label="Kolejność kresek znaku ${c}">
      <defs>${d.s.map((p, i) => `<clipPath id="${id}${k}c${i}"><path d="${p}"/></clipPath>`).join('')}</defs>
      <g transform="translate(0 900) scale(1 -1)"><g class="stroke-ghost">${d.s.map((p) => `<path d="${p}"/>`).join('')}</g>
      <g>${d.m.map((m, i) => `<g clip-path="url(#${id}${k}c${i})"><path class="stroke-line" data-k="${k}" d="${medianPath(m)}"/></g>`).join('')}</g></g></svg></div>`;
  }).join('')}</div>`;
  const replay = document.createElement('button');
  replay.type = 'button'; replay.className = 'stroke-replay';
  replay.setAttribute('aria-label', `Odtwórz pisanie słowa ${word}`);
  replay.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>';
  box.append(replay);
  const lines = [...box.querySelectorAll('.stroke-line')];
  let lens = [];
  const measure = () => { lens = lines.map((l) => { try { return l.getTotalLength() || 0; } catch { return 0; } }); };
  const hide = (i) => { lines[i].style.visibility = 'hidden'; lines[i].style.strokeDasharray = `0 ${lens[i] * 2}`; lines[i].classList.remove('drawing'); };
  const show = (i) => { lines[i].style.visibility = 'visible'; lines[i].style.strokeDasharray = 'none'; lines[i].classList.remove('drawing'); };
  let token = 0;
  const play = async (once = false) => {
    const mine = ++token;
    const alive = () => mine === token && box.isConnected;
    while (alive()) {
      measure();
      lines.forEach((_, i) => hide(i));
      await sleep(350);
      for (let i = 0; i < lines.length; i++) {
        if (!alive()) return;
        if (i > 0 && lines[i].dataset.k !== lines[i - 1].dataset.k) await sleep(350); // przerwa między znakami
        lines[i].classList.add('drawing');
        const ok = lens[i] > 0 ? await tween(lines[i], lens[i], 240 + lens[i] * 0.8, alive) : (show(i), alive());
        if (!ok) return;
        lines[i].classList.remove('drawing');
        await sleep(120);
      }
      if (once) return;
      await sleep(2000);
    }
  };
  replay.addEventListener('click', (e) => { e.stopPropagation(); replay.classList.remove('spin'); void replay.offsetWidth; replay.classList.add('spin'); play(reduced()); });
  if (reduced()) { measure(); lines.forEach((_, i) => show(i)); } else play();
  return true;
}

// Znak pokolorowany na części (rodziny dźwiękowe): mask[i] = 's' (znaczenie), 'p' (wymowa), '-' (inna).
// Bez danych kresek albo przy niepasującej masce zostaje zwykły znak (tekst) w kolorze części wymowy.
export async function mountPartsGlyph(box, hanzi, mask, plain = false) {
  try {
    const d = await loadStrokes(hanzi);
    if (!box.isConnected) return;
    const ok = mask && mask.length === d.s.length;
    const cls = (i) => (!ok && plain ? 'fp-i' : ok ? (mask[i] === 'p' ? 'fp-p' : mask[i] === 's' ? 'fp-s' : /\d/.test(mask[i]) ? `fp-c${mask[i]}` : 'fp-o') : 'fp-p');
    box.innerHTML = `<svg viewBox="0 0 1024 1024" aria-hidden="true"><g transform="translate(0 900) scale(1 -1)">${d.s.map((p, i) => `<path class="${cls(i)}" d="${p}"/>`).join('')}</g></svg>`;
  } catch {
    if (box.isConnected) box.innerHTML = `<span class="fp-txt" lang="zh">${hanzi}</span>`;
  }
}
