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
