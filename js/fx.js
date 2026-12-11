// Efekty świętowania: kamienie milowe, pochwały, rekordy, Nowy Rok i urodziny.
// Wszystko w jednej nakładce nad aplikacją (canvas na fajerwerki, konfetti, płatki i smoka + okienko).
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Ozdobne czcionki ładowane z sieci tylko na potrzeby niespodzianek (bez sieci zostaje zwykła kursywa).
let fontsOn = false;
function loadFonts() {
  if (fontsOn) return;
  fontsOn = true;
  for (const href of [
    'https://cdn.jsdelivr.net/npm/@fontsource/great-vibes/index.css',
    'https://cdn.jsdelivr.net/npm/@fontsource/ma-shan-zheng/index.css',
    'https://cdn.jsdelivr.net/npm/@fontsource/cormorant-garamond/latin-ext-500-italic.css',
  ]) {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.append(l);
  }
}

// ——— Nakładka: tło, canvas i okienka; close() wygasza i sprząta ———
let OPEN = null;
export const fxOpen = () => Boolean(OPEN);
function overlay(cls, html) {
  const root = document.createElement('div');
  root.className = `fx ${cls}`;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.innerHTML = `<canvas class="fx-cv" aria-hidden="true"></canvas>${html}`;
  document.body.append(root);
  const cv = root.querySelector('.fx-cv');
  const dpr = devicePixelRatio || 1;
  const W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const x = cv.getContext('2d');
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  let raf = 0;
  const o = {
    root, x, W, H, parts: [], loop: null,
    start(fn) { o.loop = fn; const t0 = performance.now(); const f = (now) => { if (!root.isConnected) return; x.clearRect(0, 0, W, H); fn(now - t0, now); drawParts(o); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); },
    close(done) {
      root.classList.add('out');
      setTimeout(() => { cancelAnimationFrame(raf); root.remove(); if (OPEN === o) OPEN = null; done?.(); }, 420);
    },
  };
  OPEN = o;
  requestAnimationFrame(() => root.classList.add('in'));
  return o;
}

// Cząstki: iskry fajerwerków (kółka) i konfetti (prostokąciki).
const SPARK = ['#f6dc8e', '#ff8fb4', '#ff6b4a', '#ffd36b', '#fff', '#ffb347'];
function burst(o, bx, by, n = 60, power = 2.8, conf = false) {
  const c = SPARK[Math.floor(Math.random() * SPARK.length)];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = 0.8 + Math.random() * power;
    o.parts.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (conf ? 2 : 0), l: 1, c: conf ? SPARK[i % SPARK.length] : c, conf, s: conf ? 2 + Math.random() * 3 : 1.9, r: Math.random() * 6 });
  }
}
function drawParts(o) {
  const x = o.x;
  o.parts = o.parts.filter((p) => (p.l -= p.conf ? 0.011 : 0.012) > 0);
  for (const p of o.parts) {
    p.x += p.vx; p.y += p.vy; p.vy += p.conf ? 0.06 : 0.025; p.vx *= 0.985;
    x.globalAlpha = p.l; x.fillStyle = p.c;
    if (p.conf) { x.save(); x.translate(p.x, p.y); x.rotate((p.r += 0.12)); x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 1.6); x.restore(); }
    else { x.beginPath(); x.arc(p.x, p.y, p.s, 0, 7); x.fill(); }
  }
  x.globalAlpha = 1;
}
// Konfetti z miejsca na ekranie (np. z przycisku), rysowane na nakładce, jeśli jest otwarta.
export function confettiAt(el) {
  if (!OPEN || calm()) return;
  const r = el.getBoundingClientRect();
  for (let k = 0; k < 2; k++) burst(OPEN, r.left + r.width / 2, r.top + r.height / 2, 60, 5.5, true);
}

// ——— Kamień milowy: wpada z impetem, złota obracająca się ramka, licznik, promienie ———
export function showMilestone(n, peerName, { onBrag, onClose } = {}) {
  loadFonts();
  const o = overlay('fx-ms', `<div class="fx-rays" aria-hidden="true"></div>
    <div class="fx-frame fx-slam"><div class="fx-in">
      <span class="fx-num" aria-hidden="true">0</span><span class="sr-only">${n}</span>
      <span class="fx-t1">znanych znaków!</span><span class="fx-zh">了不起</span>
      <div class="fx-btns">${peerName ? `<button class="fx-btn fx-brag" type="button">Pochwal się: ${esc(peerName)}</button>` : ''}<button class="fx-btn fx-ok" type="button">Dalej</button></div>
    </div></div>`);
  const shk = document.getElementById('view');
  shk?.classList.add('fx-shake');
  setTimeout(() => shk?.classList.remove('fx-shake'), 600);
  const num = o.root.querySelector('.fx-num');
  let fired = 0;
  o.start((t) => {
    const k = Math.min(1, Math.max(0, (t - 250) / 900));
    num.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
    if (calm()) return;
    if (t > 120 && fired === 0) { fired = 1; for (let i = 0; i < 2; i++) burst(o, o.W / 2, o.H * 0.36, 70, 6.5, true); }
    if (t > 700 && fired < 7 && t > 700 + (fired - 1) * 480) { burst(o, 40 + Math.random() * (o.W - 80), 50 + Math.random() * o.H * 0.25); fired++; }
  });
  o.root.querySelector('.fx-brag')?.addEventListener('click', (e) => {
    const b = e.currentTarget;
    confettiAt(b);
    b.classList.add('boom');
    b.disabled = true;
    setTimeout(() => b.remove(), 450);
    onBrag?.();
  });
  o.root.querySelector('.fx-ok').addEventListener('click', () => o.close(onClose));
  o.root.querySelector('.fx-ok').focus({ preventScroll: true });
}

// ——— Pochwała od drugiej osoby: „X zna już Y znaków” ———
export function showBrag(fromName, avatarHTML, n, onClose) {
  loadFonts();
  const o = overlay('fx-ms', `<div class="fx-frame fx-pop"><div class="fx-in">
      <div class="fx-av">${avatarHTML}</div>
      <span class="fx-t1">${esc(fromName)} zna już</span><span class="fx-num">${n}</span><span class="fx-t1">znaków!</span><span class="fx-zh">了不起</span>
      <div class="fx-btns"><button class="fx-btn fx-ok" type="button">Brawo!</button></div>
    </div></div>`);
  let fired = 0;
  o.start((t) => {
    if (calm()) return;
    if (t > 300 && fired < 5 && t > 300 + fired * 450) { burst(o, 40 + Math.random() * (o.W - 80), 50 + Math.random() * o.H * 0.3); fired++; }
  });
  o.root.querySelector('.fx-ok').addEventListener('click', (e) => { confettiAt(e.currentTarget); setTimeout(() => o.close(onClose), 500); });
}

// ——— Chińskie imiona (raz na profil): dwie czerwone pieczęcie, znaczenie znaków ———
// names: [{ who, w, py, parts: [[znak, pinyin, znaczenie]] }], mine = indeks własnego imienia.
export function showNames(names, mine, onClose, onWrite) {
  loadFonts();
  const seal = (n, i) => `<div class="fn-seal${i === mine ? ' me' : ''}" style="--d:${0.25 + i * 0.35}s"><div class="fn-stamp" lang="zh">${esc(n.w)}</div>
      <span class="fn-who">${esc(n.who)}</span><b class="fn-py">${esc(n.py)}</b>
      <span class="fn-mn">${n.parts.map(([c, , m]) => `<span lang="zh">${esc(c)}</span> ${esc(m)}`).join('<br>')}</span></div>`;
  const o = overlay('fx-names', `<div class="fx-frame fx-pop fn-frame"><div class="fx-in">
      <span class="fn-h">Wasze chińskie imiona</span>
      <div class="fn-seals">${names.map(seal).join('')}</div>
      <p class="fn-why">Brzmią podobnie do Waszych imion, a znaki mają dobre znaczenie. Znajdziesz je też w bazie słów.</p>
      <div class="fx-btns fn-btns"><button class="fx-btn fn-ok" type="button">Super, zapisz</button><button class="fx-btn fn-write" type="button">Pokaż, jak napisać moje</button></div>
    </div></div>`);
  let fired = 0;
  o.start((t) => { if (!calm() && t > 900 && fired < 3 && t > 900 + fired * 500) { burst(o, 40 + Math.random() * (o.W - 80), 60 + Math.random() * o.H * 0.25, 50, 2.6); fired++; } });
  o.root.querySelector('.fn-ok').addEventListener('click', () => o.close(onClose));
  o.root.querySelector('.fn-write').addEventListener('click', () => o.close(onWrite || onClose));
}

// ——— Rekordy: małe okienka u góry, znikają same ———
let toastBox = null;
export function recordToast(zh, title, sub) {
  if (!toastBox || !toastBox.isConnected) {
    toastBox = document.createElement('div');
    toastBox.className = 'fx-toasts';
    toastBox.setAttribute('aria-live', 'polite');
    document.body.append(toastBox);
  }
  loadFonts();
  const d = document.createElement('div');
  d.className = 'fx-rt';
  d.innerHTML = `<i class="fx-ri" aria-hidden="true">${esc(zh)}</i><div><b>${esc(title)}</b><span>${sub}</span></div>`;
  const n = toastBox.children.length;
  toastBox.append(d);
  setTimeout(() => d.classList.add('in'), 60 + n * 700);
  setTimeout(() => { d.classList.remove('in'); d.classList.add('out'); setTimeout(() => d.remove(), 450); }, 3800 + n * 700);
}

// ——— Smok noworoczny (rysowany na canvasie: ciało za głową po śladzie, łuski, płetwy, łapy, głowa z wąsami) ———
function dragonDrawer(o) {
  const { x, W, H } = o;
  const trail = [];
  const head = (t) => { const u = t / 2600; return { x: -120 + u * (W + 300), y: H * 0.28 + Math.sin(u * Math.PI * 3) * Math.min(90, H * 0.12) + Math.sin(u * 11) * 8 }; };
  function drawHead(p, ang) {
    x.save(); x.translate(p.x, p.y); x.rotate(ang); x.scale(1.25, 1.25);
    for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? '#ff9a3c' : '#ffcf5a'; x.beginPath(); const y0 = -12 + i * 4; x.moveTo(-2, y0); x.quadraticCurveTo(-24, y0 - 10 + Math.sin(performance.now() / 200 + i) * 3, -40, y0 - 6 + i * 1.5); x.quadraticCurveTo(-22, y0 + 2, -2, y0 + 4); x.fill(); }
    x.strokeStyle = '#f6dc8e'; x.lineWidth = 3.2; x.lineCap = 'round'; x.beginPath(); x.moveTo(4, -13); x.quadraticCurveTo(-8, -30, -24, -36); x.moveTo(-6, -24); x.quadraticCurveTo(-2, -32, 4, -36); x.moveTo(-15, -31); x.lineTo(-17, -40); x.stroke();
    x.fillStyle = '#d42a1f'; x.beginPath(); x.moveTo(-8, -12); x.bezierCurveTo(0, -22, 18, -20, 26, -11); x.quadraticCurveTo(40, -8, 42, -1); x.quadraticCurveTo(43, 4, 38, 5); x.lineTo(12, 4); x.quadraticCurveTo(-6, 8, -8, -12); x.fill();
    x.fillStyle = '#ffcf5a'; x.beginPath(); x.moveTo(2, -15); x.quadraticCurveTo(12, -22, 22, -14); x.quadraticCurveTo(12, -17, 2, -13); x.fill();
    x.fillStyle = '#a81c14'; x.beginPath(); x.moveTo(-6, 5); x.quadraticCurveTo(16, 6, 38, 10); x.quadraticCurveTo(30, 19, 12, 17); x.quadraticCurveTo(-4, 16, -6, 5); x.fill();
    x.fillStyle = '#fff'; for (const tx of [16, 22, 28, 33]) { x.beginPath(); x.moveTo(tx, 5); x.lineTo(tx + 2, 9); x.lineTo(tx + 4, 5); x.fill(); }
    x.fillStyle = '#f6dc8e'; x.beginPath(); x.ellipse(39, -3, 3.2, 2.4, 0, 0, 7); x.fill();
    x.fillStyle = '#fff6c9'; x.beginPath(); x.ellipse(12, -9, 6, 4.2, -0.25, 0, 7); x.fill(); x.fillStyle = '#f2a623'; x.beginPath(); x.arc(13.5, -9, 2.8, 0, 7); x.fill(); x.fillStyle = '#1a0a05'; x.beginPath(); x.ellipse(13.5, -9, 1, 2.4, 0, 0, 7); x.fill();
    x.fillStyle = '#ffcf5a'; x.beginPath(); x.moveTo(6, 15); x.quadraticCurveTo(0, 26, -8, 30); x.quadraticCurveTo(4, 24, 12, 16); x.fill();
    const w = Math.sin(performance.now() / 170) * 5; x.strokeStyle = '#f6dc8e'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(38, -2); x.bezierCurveTo(54, -16 + w, 66, 2 - w, 84, -12 + w); x.moveTo(36, 8); x.bezierCurveTo(52, 22 - w, 64, 8 + w, 80, 24 - w); x.stroke();
    x.restore();
  }
  function body() {
    const L = 150, step = 3, pts = trail.slice(0, L);
    if (pts.length < 8) return;
    const wAt = (k) => 26 * (1 - k) + 4;
    for (let pass = 0; pass < 2; pass++) for (let i = pts.length - 1; i > step; i -= step) { const a = pts[i], b = pts[i - step], k = i / L; x.strokeStyle = pass ? `hsl(${3 + k * 12},80%,${47 - k * 10}%)` : '#6e0f0b'; x.lineWidth = wAt(k) + (pass ? 0 : 4); x.lineCap = 'round'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
    for (let i = pts.length - 1; i > step; i -= step) {
      const a = pts[i], b = pts[i - step], k = i / L, w = wAt(k); const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      x.strokeStyle = '#f2c45a'; x.lineWidth = w * 0.3; x.beginPath(); x.moveTo(a.x + nx * w * 0.3, a.y + ny * w * 0.3); x.lineTo(b.x + nx * w * 0.3, b.y + ny * w * 0.3); x.stroke();
      if (i % 6 === 0) { x.strokeStyle = 'rgba(120,10,8,.7)'; x.lineWidth = 1.2; x.beginPath(); x.arc(a.x - nx * w * 0.1, a.y - ny * w * 0.1, w * 0.28, Math.atan2(dy, dx) + 0.6, Math.atan2(dy, dx) + Math.PI - 0.6); x.stroke(); }
      if (i % 9 === 0) { x.fillStyle = i % 18 ? '#ff9a3c' : '#ffcf5a'; x.beginPath(); x.moveTo(a.x - nx * w * 0.45, a.y - ny * w * 0.45); x.lineTo(a.x - nx * (w * 0.45 + 12) - (dx / l) * 6, a.y - ny * (w * 0.45 + 12) - (dy / l) * 6); x.lineTo(b.x - nx * w * 0.45, b.y - ny * w * 0.45); x.fill(); }
    }
    for (const j of [24, 84]) {
      const a = pts[j], b = pts[j - 3]; if (!a || !b) continue;
      const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = wAt(j / L);
      const kx = a.x + nx * (w * 0.5 + 12), ky = a.y + ny * (w * 0.5 + 12);
      x.strokeStyle = '#c4231a'; x.lineWidth = 5; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(kx, ky); x.stroke();
      x.strokeStyle = '#f6dc8e'; x.lineWidth = 2; for (const s of [-0.6, 0, 0.6]) { const an = Math.atan2(ny, nx) + s; x.beginPath(); x.moveTo(kx, ky); x.lineTo(kx + Math.cos(an) * 7, ky + Math.sin(an) * 7); x.stroke(); }
    }
    const e = pts[pts.length - 1]; x.fillStyle = '#ff9a3c'; x.beginPath(); x.arc(e.x, e.y, 7 + Math.sin(performance.now() / 120) * 2, 0, 7); x.fill();
  }
  return (t) => {
    if (t > 3300) return false;
    const h = head(t); trail.unshift(h); if (trail.length > 160) trail.pop();
    body();
    const pr = head(t + 300); const g = x.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#ffd36b'); g.addColorStop(1, 'rgba(255,120,60,0)'); x.fillStyle = g; x.beginPath(); x.arc(pr.x, pr.y, 16, 0, 7); x.fill();
    const q = trail[4] || h; drawHead(h, Math.atan2(h.y - q.y, h.x - q.x));
    return true;
  };
}

// ——— Nowy Rok 2027 (tylko Asia): smok, fajerwerki, dwa okienka ———
const NY_FUN = 'Wszystkiego najlepszego z okazji nowego roku chiński smoku stopienny';
const NY_REAL = 'A tak serio, to życzę ci wszystkiego najlepszego w tym nowym roku, żeby spełniły się twoje marzenia oraz żebyś miała mniej rzeczy do zamartwiania się. Zdrowia dla rodzinki, pieniędzy, spełnienia, częstego uśmiechu, własnej marki ubrań, zleceń affiliate i czego tylko sobie jeszcze życzysz i pragniesz jeleniaku stopiaku!!';
export function showNewYear(onClose) {
  loadFonts();
  const o = overlay('fx-ny', `<div class="fx-frame fx-p1"><div class="fx-in"><i class="fx-shine"></i>
      <span class="fx-zh fx-zh-big">新年快乐</span><span class="fx-py">xīnnián kuàilè · 2027</span>
      <p class="fx-fancy">${NY_FUN}</p>
      <button class="fx-btn fx-xx" type="button">谢谢</button></div></div>
    <div class="fx-frame fx-p2"><div class="fx-in"><i class="fx-shine"></i>
      <span class="fx-zh">新年快乐</span><span class="fx-py">a tak serio…</span>
      <p class="fx-serious fx-script">${NY_REAL}<span class="fx-sig">Kuba</span></p>
      <button class="fx-btn fx-heart" type="button">❤<small>zamknij</small></button></div></div>`);
  const dragon = calm() ? () => false : dragonDrawer(o);
  let n = 0, shown = false, flying = true;
  const p1 = o.root.querySelector('.fx-p1'), p2 = o.root.querySelector('.fx-p2');
  o.start((t) => {
    if (!calm()) {
      if (t > n * 480 && n < 10) { burst(o, 30 + Math.random() * (o.W - 60), 40 + Math.random() * o.H * 0.4, 60, n % 3 === 0 ? 3.6 : 2.8); n++; }
      if (!flying && Math.random() < 0.02) burst(o, 30 + Math.random() * (o.W - 60), 40 + Math.random() * o.H * 0.35);
    }
    if (flying) flying = dragon(t);
    if ((!flying || t > 2300) && !shown) { shown = true; p1.classList.add('show'); p1.querySelector('button').focus({ preventScroll: true }); }
  });
  p1.querySelector('button').addEventListener('click', () => {
    p1.classList.replace('show', 'hide');
    setTimeout(() => { p2.classList.add('show'); p2.querySelector('button').focus({ preventScroll: true }); }, 380);
    if (!calm()) for (let i = 0; i < 3; i++) setTimeout(() => burst(o, 60 + Math.random() * (o.W - 120), 80 + Math.random() * 140, 90, 3.6), i * 180);
  });
  p2.querySelector('button').addEventListener('click', () => o.close(onClose));
}

// ——— Urodziny Asi (2 czerwca): płatki śliwy (mniej i wolniej), brzoskwinia długowieczności, życzenia ———
const BD_TEXT = '22 lata, co za stara dupa. Piszę te życzenia 6.12.2026, na ten moment nie jesteś jeszcze milionerem. Jeżeli w dniu urodzin dalej nim jesteś, to musiałaś się srogo opierdalać. Ale to nic, zakładam że dalej się znamy i lubimy jeżeli to widzisz, więc zakładam też że dalej będę chciał Ci pomagać w dążeniu do Twojego I MOJEGO celu bycia bogatymi. Wszystkiego najlepszego Asik, nie wiem co się będzie tego dnia działo, ale życzę Ci żeby dalej było tylko lepiej i milej. Nie przejmuj się i przyj dalej przed siebie pindolindo!!!';
const PEACH = '<svg class="fx-peach" viewBox="0 0 58 54" aria-hidden="true"><path d="M29 50C12 50 6 36 10 26 14 16 24 14 29 20 34 14 44 16 48 26 52 36 46 50 29 50Z" fill="#ffb3c8"/><path d="M29 50C18 48 14 36 18 28 21 22 27 22 29 26Z" fill="#ff8fb4" opacity=".7"/><path d="M29 20C29 14 33 9 38 8" stroke="#7a4a12" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M33 12C38 4 48 6 50 10 44 14 38 14 33 12Z" fill="#7fc49c"/><path d="M27 13C22 6 13 8 11 12 17 15 22 15 27 13Z" fill="#5fae82"/></svg>';
export function showBirthday(onClose) {
  loadFonts();
  const o = overlay('fx-bd', `<div class="fx-frame fx-pink fx-p1"><div class="fx-in">${PEACH}
      <span class="fx-zh">生日快乐</span><span class="fx-fancy fx-name">Asia!</span>
      <p class="fx-serious fx-script">${BD_TEXT}</p>
      <button class="fx-btn fx-pinkbtn" type="button">谢谢</button></div></div>`);
  const petals = [];
  const p1 = o.root.querySelector('.fx-p1');
  setTimeout(() => { p1.classList.add('show'); p1.querySelector('button').focus({ preventScroll: true }); }, 500);
  o.start((t, now) => {
    if (calm()) return;
    if (petals.length < 26 && Math.random() < 0.25) petals.push({ x: Math.random() * o.W, y: -10, vx: (Math.random() - 0.5) * 0.4, vy: 0.35 + Math.random() * 0.5, r: Math.random() * 6, s: 4 + Math.random() * 4, w: Math.random() * 6 });
    const x = o.x;
    for (const q of petals) {
      q.y += q.vy; q.x += q.vx + Math.sin(now / 900 + q.w) * 0.3; q.r += 0.012;
      if (q.y > o.H + 10) { q.y = -10; q.x = Math.random() * o.W; }
      x.save(); x.translate(q.x, q.y); x.rotate(q.r); x.fillStyle = '#ff9ec0'; x.globalAlpha = 0.85;
      for (let k = 0; k < 5; k++) { x.rotate(1.2566); x.beginPath(); x.ellipse(0, -q.s * 0.6, q.s * 0.42, q.s * 0.6, 0, 0, 7); x.fill(); }
      x.fillStyle = '#ffe28a'; x.beginPath(); x.arc(0, 0, q.s * 0.22, 0, 7); x.fill(); x.restore();
    }
  });
  p1.querySelector('button').addEventListener('click', (e) => { confettiAt(e.currentTarget); setTimeout(() => o.close(onClose), 500); });
}

// ——— Smok i jeleń w quizie: wychylają się z rogu na 3 sekundy z losowym komunikatem ———
const PET_MSG = {
  dragon: [
    'Ojojoj...', 'Ehhh...', 'Serio?', 'Niewiarygodne...', 'Na Boga...', 'Pięć razy z rzędu źle?!!', 'Kurwa, tragedia.', 'Bruhu...', 'I ty chcesz być milionerem?', 'A ja w ciebie wierzyłem...',
    'Smok właśnie spadł z chmury.', 'Czy ja dobrze widzę?', 'Nawet panda by to wiedziała.', 'Tony płaczą w kącie.', 'Konfucjusz przewraca się w grobie.',
    'Hmm… może przerwa na herbatę?', 'Lampiony przygasły ze wstydu.', 'To było odważne. I błędne.', 'Smok potrzebuje chwili.', 'Chyba ktoś tu klika na ślepo.',
    'Moja babcia smoczyca by to wiedziała.', 'Ała. Prosto w łuski.', 'Nie tak się umawialiśmy.', 'Zaraz zionę ogniem.', 'Mam tylko jedno pytanie: dlaczego?',
    'To nie był twój moment.', 'Weź głęboki oddech. Ja też.', 'Pięć? Serio pięć?', 'Cała wioska patrzy z niedowierzaniem.', 'Hańba na trzy pokolenia.',
    'Idę zapalić kadzidełko na twoje szczęście.', 'Każdy mistrz się mylił. Ale nie aż tak.', 'Spokojnie, ja tylko udaję, że się złoszczę.', 'Może chociaż pomyl się inaczej?', 'Następne pięć ma być dobrze. Patrzę.',
  ],
  deer: [
    'Super!!', 'Jestem dumny!!', 'Pięknie!', 'Trzymasz poziom!', 'Wow', 'Uwuśnie', 'Ale z ciebie mądry jeleń', 'Jeleń zawsze w ciebie wierzył!', 'Jak na przyszłego milionera przystało!', 'Płynie w tobie jelenia krew',
    'Za taką formę, wybrałbym dla ciebie wszystkie pestki z arbuza!', 'Trzymaj tak dalej, to zrobię ci płatki z lukrem',
    'Jeleń skacze z radości!', 'Tak się to robi!', 'Czysta klasa.', 'Mistrzostwo świata!', 'Konfucjusz byłby dumny.',
    'Lampiony świecą jaśniej!', 'Pięć na pięć, szacun.', 'Chińska babcia bije brawo.', 'Rogi mi rosną z dumy.', 'Ty to masz łeb!',
    'Panda jest pod wrażeniem.', 'Tony jak z radia.', 'Jak z podręcznika!', 'Jeleń robi fikołka.', 'Nie do zatrzymania!',
    'Idziesz jak burza.', 'Smok w kącie płacze z zazdrości.', 'Brawo, brawo, brawo!', 'Tak trzymać, przyszła legendo!', 'Hanzi drżą przed tobą.',
    'Kolejne pięć? Dawaj!', 'Piękne jak lampion o zmierzchu.', 'Należy ci się herbatka.', 'Jeleń stawia pierogi.', 'Szybciej niż pociąg w Szanghaju!',
  ],
};
const PET_SVG = {
  dragon: `<svg viewBox="0 0 150 170" aria-hidden="true"><path class="pet-tail" d="M108 150c22-4 34-20 30-40-4 10-12 16-22 16" fill="#d42a1f" stroke="#8e1510" stroke-width="2"/><path d="M120 112l10-6-2 10z" fill="#ffcf5a"/>
    <ellipse cx="78" cy="138" rx="40" ry="34" fill="#d42a1f"/><ellipse cx="78" cy="146" rx="24" ry="22" fill="#f2c45a"/><path d="M60 140h36M60 150h36M62 160h32" stroke="#d9a441" stroke-width="2"/>
    <g class="pet-head"><path d="M40 40l-8-22 16 14zM96 38l10-22-4 22z" fill="#f6dc8e"/><path d="M30 60l-12-6 10 12zM110 60l14-6-10 12z" fill="#ffcf5a"/>
    <ellipse cx="70" cy="72" rx="44" ry="38" fill="#e2372b"/><ellipse cx="62" cy="90" rx="26" ry="16" fill="#f07a4a"/><circle cx="50" cy="88" r="3" fill="#8e1510"/><circle cx="70" cy="90" r="3" fill="#8e1510"/>
    <path d="M38 60q10-6 20-1M80 58q10-6 22 0" stroke="#5a0f0a" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M40 68q8 4 16 0M82 66q8 4 16 0" stroke="#1a0a05" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M52 102q10-4 20 0" stroke="#5a0f0a" stroke-width="3" stroke-linecap="round" fill="none"/><ellipse cx="96" cy="84" rx="7" ry="4" fill="#ff8fb4" opacity=".6"/>
    <circle class="pet-puff" cx="44" cy="84" r="6" fill="#d8d8d8"/><circle class="pet-puff b" cx="40" cy="80" r="5" fill="#cfcfcf"/></g>
    <path d="M46 128c10 6 52 6 64 0" stroke="#8e1510" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M46 128c10 6 52 6 64 0" stroke="#e2372b" stroke-width="8" stroke-linecap="round" fill="none"/></svg>`,
  deer: `<svg viewBox="0 0 150 170" aria-hidden="true"><g class="pet-spark" fill="#f6dc8e"><path d="M22 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M124 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>
    <ellipse cx="86" cy="146" rx="42" ry="30" fill="#c8892b"/><ellipse cx="86" cy="152" rx="24" ry="18" fill="#f3d488"/>
    <g class="pet-head"><path d="M60 46C52 30 40 22 30 18M48 32l-12-2M56 40l-4-14M100 46c8-16 20-24 30-28M112 32l12-2M104 40l4-14" stroke="#f6dc8e" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M50 64l-20-8 14 18zM112 64l20-8-14 18z" fill="#e0a85a"/><ellipse cx="81" cy="80" rx="32" ry="34" fill="#e2b05a"/><ellipse cx="81" cy="100" rx="18" ry="14" fill="#f6dfa6"/><ellipse cx="81" cy="96" rx="6" ry="4.5" fill="#3a1a10"/>
    <path d="M62 74q6-6 12 0M88 74q6-6 12 0" stroke="#3a1a10" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M74 106q7 5 14 0" stroke="#3a1a10" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <ellipse cx="62" cy="88" rx="6" ry="3.5" fill="#ff8fb4" opacity=".55"/><ellipse cx="100" cy="88" rx="6" ry="3.5" fill="#ff8fb4" opacity=".55"/></g></svg>`,
};
let petEl = null;
export function showPet(kind) {
  petEl?.remove();
  const list = PET_MSG[kind];
  const msg = list[Math.floor(Math.random() * list.length)];
  const el = document.createElement('div');
  el.className = `pet pet-${kind}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="pet-bub"><b>${kind === 'dragon' ? '哼!' : '厉害!'}</b>${esc(msg)}</div>${PET_SVG[kind]}`;
  document.body.append(el);
  petEl = el;
  setTimeout(() => { if (petEl === el) { el.remove(); petEl = null; } }, 3100);
}

// ——— Wyzwanie tygodnia: zaliczone (+ kara dla drugiej osoby, gdy jesteś pierwszy/a) ———
// Zwój: papier zwija się do góry w tubę, czerwona wstęga oplata tubę, na wstęgę spada pieczęć 罚, zwój odlatuje.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const scrollHTML = (cls, inner) => `<div class="wz ${cls}"><i class="wz-rod wz-rt"></i><div class="wz-paper">${inner}</div><i class="wz-rod wz-rb"></i>
  <i class="wz-tube" aria-hidden="true"></i><span class="wz-band" aria-hidden="true"><i></i><i></i></span><span class="wz-seal" aria-hidden="true"><b>罚</b></span></div>`;
const setH = (wz) => wz.style.setProperty('--h', `${wz.querySelector('.wz-paper').offsetHeight}px`);
export function showWeekly(topicName, zh, { first, peerName, bonus, fem, onPunish }, onClose) {
  loadFonts();
  const pun = first && peerName;
  const o = overlay('fx-wk', `<div class="fx-ink" aria-hidden="true"></div>
    <div class="wk-stage">
      <p class="wk-t1 wk-hide">${pun ? 'Wygrywasz wyzwanie tygodnia' : 'Wyzwanie tygodnia'}</p><p class="wk-zh wk-hide">${esc(zh)}</p>
      <p class="wk-t2 wk-hide">${esc(topicName)} · <b>+${bonus}</b> punktów</p>
      ${pun ? `<p class="wk-t2 wk-hide">Masz lepszy wynik! Wymyśl karę dla: <b>${esc(peerName)}</b></p>
        <div class="wk-scroll">${scrollHTML('', `<textarea class="fx-pun-in" rows="3" maxlength="120" placeholder="Twoja kara…" aria-label="Kara dla: ${esc(peerName)}"></textarea><small class="fx-cnt">0 / 120</small>`)}</div>` : ''}
      <div class="wk-btns wk-hide">${pun ? `<button class="fx-btn fx-send" type="button"><span class="fx-send-seal" aria-hidden="true">罚</span>Wyślij karę</button><button class="fx-link fx-ok" type="button">Bez kary</button>` : '<button class="fx-btn fx-ok" type="button">Dalej</button>'}</div>
      <p class="wk-sent" aria-live="polite"></p>
    </div>`);
  let fired = 0;
  o.start((t) => {
    if (calm()) return;
    if (t > 150 && fired === 0) { fired = 1; burst(o, o.W / 2, o.H * 0.22, 60, 6, true); }
    if (t > 600 && fired < 5 && t > 600 + (fired - 1) * 550) { burst(o, 40 + Math.random() * (o.W - 80), 40 + Math.random() * o.H * 0.2); fired++; }
  });
  const inp = o.root.querySelector('.fx-pun-in');
  const cnt = o.root.querySelector('.fx-cnt');
  inp?.addEventListener('input', () => { cnt.textContent = `${inp.value.length} / 120`; inp.classList.remove('err'); });
  o.root.querySelector('.fx-send')?.addEventListener('click', async () => {
    const v = inp.value.trim();
    if (!v) { inp.focus(); inp.classList.add('err'); return; }
    onPunish?.(v);
    inp.blur();
    const wz = o.root.querySelector('.wz');
    const holder = o.root.querySelector('.wk-scroll');
    wz.querySelector('.wz-paper').innerHTML = `<p class="wz-text">${esc(v)}</p>`;
    o.root.classList.add('sending');
    const sent = o.root.querySelector('.wk-sent');
    if (calm()) { sent.innerHTML = `Kara poleciała do: <b>${esc(peerName)}</b>`; sent.classList.add('on'); wz.classList.add('hidden'); await wait(1800); return o.close(onClose); }
    // zwój jedzie na środek ekranu
    const r0 = holder.getBoundingClientRect();
    holder.style.transform = `translateY(${Math.round(o.H / 2 - (r0.top + r0.height / 2))}px)`;
    await wait(500);
    setH(wz);
    wz.classList.add('rolled');                         // papier zwija się do góry
    await wait(560); wz.classList.add('tubed');         // zostaje tuba
    await wait(220); wz.classList.add('banded');        // czerwona wstęga
    await wait(300); wz.classList.add('stamping');      // pieczęć 罚
    await wait(260);
    const r = wz.querySelector('.wz-seal').getBoundingClientRect();
    o.root.querySelector('.wk-stage').classList.add('thud');
    burst(o, r.left + r.width / 2, r.top + r.height / 2, 36, 4.2);
    await wait(650); wz.classList.add('flying');        // odlot ze smugą iskier
    const t0 = performance.now();
    const trail = setInterval(() => {
      const q = wz.querySelector('.wz-seal').getBoundingClientRect();
      burst(o, q.left + q.width / 2, q.top + q.height / 2, 5, 1.4);
      if (performance.now() - t0 > 950) clearInterval(trail);
    }, 50);
    await wait(1000);
    sent.innerHTML = `Kara poleciała do: <b>${esc(peerName)}</b>`;
    sent.classList.add('on');
    for (let k = 0; k < 3; k++) setTimeout(() => burst(o, o.W * (0.25 + k * 0.25), o.H * 0.3, 40, 5, true), k * 220);
    await wait(2000);
    o.close(onClose);
  });
  o.root.querySelector('.fx-ok').addEventListener('click', () => o.close(onClose));
}
// ——— U przegranego: zwinięty, zapieczętowany zwój spada, pieczęć i wstęga pękają, zwój się rozwija; potem pieczątka 输了 ———
const MOCK = ['Smok widział wszystko. Smok jest rozczarowany.', 'Jeleń mówi, że w przyszłym tygodniu też nie dasz rady.', 'Nawet pandy uczą się szybciej, a one cały dzień jedzą.', '慢慢来… ale nie AŻ tak wolno.', 'Gratulacje za zdobycie srebra (w dwuosobowym wyścigu).', 'Twoje znaki tęsknią. Bardzo.', 'Brawo za udział! Liczy się zabawa (nie liczy się).'];
const APPEAL = ['Odwołuję się', 'Na pewno?', 'Sąd nie słucha', 'Odwołanie odrzucone'];
export function showPunish(fromName, avatarHTML, topicName, text, onClose) {
  loadFonts();
  const mock = MOCK[Math.floor(Math.random() * MOCK.length)];
  const o = overlay('fx-lose', `<div class="fx-ink" aria-hidden="true"></div>
    <div class="wk-stage lz">
      <div class="wk-who"><div class="fx-av">${avatarHTML}</div><p class="wk-t1">Wyzwanie tygodnia</p><p class="wk-t2"><b>${esc(fromName)}</b> wygrywa „${esc(topicName)}”</p></div>
      ${scrollHTML('rolled tubed banded sealed hidden', `<small class="wz-lbl">Twoja kara</small><p class="wz-text"></p>`)}
      <div class="lz-bottom"><span class="lz-stamp" aria-hidden="true">输了</span><p class="fx-mock">${esc(mock)}</p>
        <div class="wk-btns"><button class="fx-btn fx-ok" type="button">Przyjmuję karę</button><button class="fx-link fx-appeal" type="button">${APPEAL[0]}</button></div></div>
    </div>`);
  o.start(() => {});
  const box = o.root.querySelector('.lz');
  const wz = o.root.querySelector('.wz');
  const tx = o.root.querySelector('.wz-text');
  (async () => {
    if (calm()) { tx.textContent = text; wz.className = 'wz'; box.classList.add('done'); return; }
    tx.textContent = text; setH(wz); tx.style.minHeight = `${tx.offsetHeight}px`; tx.textContent = ''; // wysokość papieru z pełnym tekstem
    await wait(450); wz.classList.remove('hidden'); wz.classList.add('dropin');
    await wait(1100); wz.classList.add('cracked');      // pieczęć i wstęga pękają
    const r = wz.querySelector('.wz-seal').getBoundingClientRect();
    burst(o, r.left + r.width / 2, r.top + r.height / 2, 30, 3.5);
    await wait(500); wz.classList.remove('tubed', 'banded');
    await wait(120); wz.classList.remove('rolled');     // rozwijanie w dół
    await wait(600);
    for (const ch of [...text]) { tx.textContent += ch; await wait(ch === ' ' ? 25 : 45); }
    await wait(300); box.classList.add('done');
    await wait(130); box.classList.add('thud');
  })();
  let ap = 0;
  const appeal = o.root.querySelector('.fx-appeal');
  appeal.addEventListener('click', () => {
    ap = Math.min(ap + 1, APPEAL.length - 1);
    appeal.textContent = APPEAL[ap];
    appeal.style.transform = ap < APPEAL.length - 1 ? `translate(${(Math.random() - 0.5) * 120}px, ${(Math.random() - 0.5) * 30}px)` : '';
    if (ap === APPEAL.length - 1) appeal.disabled = true;
  });
  o.root.querySelector('.fx-ok').addEventListener('click', () => o.close(onClose));
}
