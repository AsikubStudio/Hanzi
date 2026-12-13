// Podsumowania tygodnia i miesiąca (slajdy jak w krótkich filmach) i odznaki.
// Dane: state.log (odpowiedzi, czas), state.stats (godzina startu, błędy, tony, pisanie…), state.known (daty poznania),
// state.masteredAt, wyzwania i wskazówki (także w profilu drugiej osoby).
import { CHARS, BY_HANZI } from './data.js';
import { WORDS, BY_WORD } from './words.js';
import { state, currentId, PROFILE_IDS, peerState, profileInfo, save } from './store.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ds = (d) => d.toLocaleDateString('sv-SE');
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const DAY_NAMES = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
const DAY_SHORT = ['N', 'P', 'W', 'Ś', 'C', 'P', 'S'];
const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const MONTHS_NOM = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'];
const plural = (n, a, b, c) => (n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
const hm = (min) => `${Math.floor(min / 60)}:${String(Math.round(min % 60)).padStart(2, '0')}`;

// ——— Zakresy ———
function range(from, to, kind) {
  const days = [];
  for (let d = new Date(from); d <= to; d = addDays(d, 1)) days.push(ds(d));
  return { kind, from: days[0], to: days[days.length - 1], days, key: `${kind}:${days[0]}` };
}
// Tydzień poniedziałek–niedziela zawierający `ref`.
function weekOf(ref) {
  const d = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
  const mon = addDays(d, -((d.getDay() + 6) % 7));
  return range(mon, addDays(mon, 6), 'week');
}
function monthOf(y, m) { return range(new Date(y, m, 1), new Date(y, m + 1, 0), 'month'); }

// Dostępne podsumowania: tydzień w niedzielę (bieżący) i poniedziałek (miniony); miesiąc 1. i 2. dnia (miniony).
export function availableRecaps(now = new Date()) {
  const out = [];
  const dow = now.getDay();
  if (dow === 0) out.push(weekOf(now));
  if (dow === 1) out.push(weekOf(addDays(now, -1)));
  if (now.getDate() <= 2) { const p = new Date(now.getFullYear(), now.getMonth() - 1, 1); out.push(monthOf(p.getFullYear(), p.getMonth())); }
  return out;
}
const prevRange = (r) => (r.kind === 'week' ? weekOf(addDays(new Date(r.from), -1)) : monthOf(new Date(r.from).getFullYear(), new Date(r.from).getMonth() - 1));

// ——— Liczenie ———
const inR = (r, day) => day >= r.from && day <= r.to;
const tsDay = (ts) => ds(new Date(ts));
const endTs = (r) => new Date(`${r.to}T23:59:59`).getTime();
const startTs = (r) => new Date(`${r.from}T00:00:00`).getTime();

function sumLog(S, r) {
  const o = { r: 0, g: 0, ok: 0, t: 0, active: 0, per: [] };
  for (const d of r.days) {
    const l = S.log?.[d] || {};
    const rr = Math.max(l.r || 0, S.activity?.[d] || 0);
    o.r += rr; o.g += l.g || 0; o.ok += l.ok || 0; o.t += l.t || 0;
    if (rr > 0) o.active++;
    o.per.push(rr);
  }
  return o;
}
const addMap = (into, m) => { for (const [k, v] of Object.entries(m || {})) into[k] = (into[k] || 0) + v; return into; };
const unlockedBy = (S, ts) => WORDS.filter((x) => [...new Set(x.w)].every((h) => S.known?.[h] && S.known[h] <= ts));

export function computeRecap(S, r) {
  const L = sumLog(S, r);
  const P = sumLog(S, prevRange(r));
  const st = r.days.map((d) => S.stats?.[d]).filter(Boolean);
  const firsts = r.days.map((d) => ({ d, m: S.stats?.[d]?.first })).filter((x) => x.m != null);
  const err = {}, seen = {}, lp = {}, conf = {}, errk = {};
  const tone = { n: 0, ok: 0, by: {} };
  let perfect = 0, longest = 0, wb = null, ww = null, wgood = 0, lbest = 0, hm = 0;
  for (const s of st) {
    addMap(err, s.err); addMap(seen, s.seen); addMap(lp, s.lp);
    for (const [h, m] of Object.entries(s.errk || {})) addMap(errk[h] ||= {}, m);
    if (s.tone) { tone.n += s.tone.n; tone.ok += s.tone.ok; addMap(conf, s.tone.conf); for (const [t, [n, ok]] of Object.entries(s.tone.by || {})) { const b = (tone.by[t] ||= [0, 0]); b[0] += n; b[1] += ok; } }
    perfect += s.perfect || 0; wgood += s.wgood || 0; hm += s.hm || 0; lbest = Math.max(lbest, s.lbest || 0);
    longest = Math.max(longest, s.longest || 0);
    if (s.wb && (!wb || s.wb.s > wb.s)) wb = s.wb;
    if (s.ww && (!ww || s.ww.s < ww.s)) ww = s.ww;
  }
  const newChars = CHARS.filter((c) => S.known?.[c.hanzi] && inR(r, tsDay(S.known[c.hanzi])));
  const mastered = Object.entries(S.masteredAt || {}).filter(([, t]) => inR(r, tsDay(t))).map(([h]) => h);
  const wordsEnd = unlockedBy(S, endTs(r));
  const wordsStart = new Set(unlockedBy(S, startTs(r) - 1).map((x) => x.w));
  const wordsNew = wordsEnd.filter((x) => !wordsStart.has(x.w));
  const top = (m, n) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);
  const best = L.per.indexOf(Math.max(...L.per));
  return {
    r, answers: L.r, prevAnswers: P.r, wgood, lbest, hm, time: L.t, active: L.active, per: L.per, longest, perfect,
    bestDay: L.r ? { i: best, n: L.per[best], name: DAY_NAMES[new Date(r.days[best]).getDay()] } : null,
    start: firsts.length ? {
      avg: firsts.reduce((a, x) => a + x.m, 0) / firsts.length,
      median: [...firsts].sort((a, b) => a.m - b.m)[Math.floor(firsts.length / 2)].m,
      early: firsts.reduce((a, x) => (x.m < a.m ? x : a)), late: firsts.reduce((a, x) => (x.m > a.m ? x : a)), n: firsts.length,
    } : null,
    newChars, mastered, wordsTotal: wordsEnd.length, wordsNew,
    acc: L.g ? L.ok / L.g : null, prevAcc: P.g ? P.ok / P.g : null,
    hardest: top(err, 3), errk, charOfWeek: top(seen, 1)[0] || null,
    wb, ww, tone, toneConf: top(conf, 1)[0] || null, pair: top(lp, 1)[0] || null, pairs: top(lp, 5), lpAll: lp, toneConfs: top(conf, 3),
  };
}

function challengeStats(r) {
  const me = currentId();
  const out = { sent: 0, sentOk: 0, sentDone: 0, got: 0, gotOk: 0, gotDone: 0, peer: null };
  for (const id of PROFILE_IDS) {
    if (id === me) continue;
    out.peer = id;
    for (const c of peerState(id).challenges || []) if (c.from === me && inR(r, c.day)) { out.sent++; if (c.done) { out.sentDone++; if (c.ok) out.sentOk++; } }
  }
  for (const c of state.challenges || []) if (inR(r, c.day)) { out.got++; if (c.done) { out.gotDone++; if (c.ok) out.gotOk++; } }
  return out;
}
// Powrót po przerwie: dzień nauki w zakresie, przed nim 7 dni bez nauki, a on i 2 kolejne dni z nauką.
function comebackIn(r) {
  const act = state.activity || {};
  const on = (d, k) => { const t = new Date(`${d}T12:00:00`); t.setDate(t.getDate() + k); return (act[ds(t)] || 0) > 0; };
  const before = (d) => { const t = new Date(`${d}T12:00:00`); t.setDate(t.getDate() - 7); const lim = ds(t); return Object.keys(act).some((k) => k < lim && act[k] > 0); };
  return r.days.some((d) => on(d, 0) && on(d, 1) && on(d, 2) && [1, 2, 3, 4, 5, 6, 7].every((k) => !on(d, -k)) && before(d)); // wcześniej musiała być jakaś nauka
}
// Dane „we dwoje” do odznak: ratunki serii, wspólnie opanowane znaki, pochwały, wspólne dni nauki.
function duoStats(r) {
  const me = currentId();
  const peer = PROFILE_IDS.find((id) => id !== me);
  const o = { rescued: 0, goldPair: 0, brags: 0, duoDays: 0, peer };
  if (!peer) return o;
  const P = peerState(peer);
  o.rescued = (P.saved || []).filter((x) => x.from === me && inR(r, tsDay(x.at))).length;
  for (const [h, t] of Object.entries(state.masteredAt || {})) {
    const u = P.masteredAt?.[h];
    if (!u || !state.known?.[h] || !P.known?.[h] || (state.okRun?.[h] || 0) < 3 || (P.okRun?.[h] || 0) < 3) continue;
    if (inR(r, tsDay(Math.max(t, u)))) o.goldPair++;
  }
  o.brags = (P.brags || []).filter((x) => x.from === me && inR(r, tsDay(x.at))).length + (state.brags || []).filter((x) => inR(r, tsDay(x.at))).length;
  o.duoDays = r.days.filter((d) => (state.activity?.[d] || 0) > 0 && (P.activity?.[d] || 0) > 0).length;
  return o;
}
function hintsHelped(r) {
  const me = currentId();
  let n = 0;
  for (const id of PROFILE_IDS) if (id !== me) for (const x of peerState(id).hints || []) if (x.from === me && x.helped && x.doneAt && inR(r, tsDay(x.doneAt))) n++;
  return n;
}

// ——— Odznaki ———
const B = (bg, rim, inner) => `<svg viewBox="0 0 100 100" aria-hidden="true">${bg.replace('RIM', rim)}${inner}</svg>`;
const ring = (fill) => `<circle cx="50" cy="50" r="46" fill="${fill}" stroke="RIM" stroke-width="4"/>`;
export const BADGES = [
  { id: 'maraton', name: 'Maratończyk', how: '7 dni nauki z rzędu w jednym tygodniu.', story: 'Siedem lampionów wokół konia 马, symbolu wytrwałości.',
    svg: B(ring('#3a2a12'), '#d9ae55', `<circle cx="50" cy="50" r="38" fill="none" stroke="#d9ae55" stroke-width="1" stroke-dasharray="2 3"/><g fill="#e2683f"><circle cx="50" cy="10" r="4"/><circle cx="81" cy="25" r="4"/><circle cx="89" cy="58" r="4"/><circle cx="68" cy="86" r="4"/><circle cx="32" cy="86" r="4"/><circle cx="11" cy="58" r="4"/><circle cx="19" cy="25" r="4"/></g><text x="50" y="63" text-anchor="middle" font-family="serif" font-size="36" fill="#f1cf7f">马</text>`),
    test: (x) => x.active >= 7 },
  { id: 'ptaszek', name: 'Ranny ptaszek', how: 'Zaczynaj naukę zwykle przed 9:00 (co najmniej 3 dni w tygodniu).', story: 'Wschodzące słońce i znak 晨, „poranek”.',
    svg: B(ring('#4a2a1a'), '#d9ae55', `<clipPath id="bpc"><circle cx="50" cy="50" r="44"/></clipPath><g clip-path="url(#bpc)"><circle cx="50" cy="62" r="20" fill="#f1cf7f"/><g stroke="#f1cf7f" stroke-width="2.5" stroke-linecap="round"><path d="M50 30v-8M30 40l-6-5M70 40l6-5M22 58h-8M78 58h8"/></g><rect x="0" y="62" width="100" height="40" fill="#2a1a10"/><path d="M8 70h84M18 78h64" stroke="#d9ae55" stroke-width="1.5" opacity=".6"/></g><text x="50" y="92" text-anchor="middle" font-family="serif" font-size="12" fill="#f1cf7f">晨</text>`),
    test: (x) => x.start && x.start.n >= 3 && x.start.median < 9 * 60 },
  { id: 'marek', name: 'Nocny marek', how: 'Zaczynaj naukę zwykle po 22:00 (co najmniej 3 dni w tygodniu).', story: 'Księżyc, gwiazdy i znak 夜, „noc”.',
    svg: B(ring('#1a1f3a'), '#d9ae55', `<path d="M58 24a24 24 0 1 0 14 40 20 20 0 1 1-14-40z" fill="#f1cf7f"/><g fill="#f6dca0"><circle cx="28" cy="30" r="1.8"/><circle cx="74" cy="30" r="1.4"/><circle cx="30" cy="70" r="1.3"/><circle cx="78" cy="72" r="1.8"/></g><text x="50" y="92" text-anchor="middle" font-family="serif" font-size="12" fill="#f1cf7f">夜</text>`),
    test: (x) => x.start && x.start.n >= 3 && x.start.median >= 22 * 60 },
  { id: 'perfekcja', name: 'Perfekcjonista', how: 'Skończ quiz (min. 5 pytań) bez jednego błędu.', story: 'Pędzlowe koło ensō i znak 完, „ukończony”, w nefrycie.',
    svg: `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill="#2b3b30" stroke="#9fd1ac" stroke-width="4"/><path d="M50 22a28 28 0 1 1-24 13" fill="none" stroke="#c8ecd1" stroke-width="7" stroke-linecap="round"/><text x="50" y="61" text-anchor="middle" font-family="serif" font-size="28" fill="#c8ecd1">完</text></svg>`,
    test: (x) => x.perfect >= 1 },
  { id: 'snajper', name: 'Snajper tonów', how: 'Trafiaj co najmniej 90% tonów (min. 30 tonów w tygodniu, quiz pisemny).', story: 'Celownik i cztery znaki tonów.',
    svg: B(ring('#3a1416'), '#d9ae55', `<circle cx="50" cy="50" r="20" fill="none" stroke="#f1cf7f" stroke-width="2"/><circle cx="50" cy="50" r="5" fill="#e8794f"/><path d="M50 16v16M50 68v16M16 50h16M68 50h16" stroke="#f1cf7f" stroke-width="3"/><g fill="none" stroke="#f6dca0" stroke-width="2.6" stroke-linecap="round"><path d="M20 24h10"/><path d="M68 30l8-8"/><path d="M20 76l5 5 5-5"/><path d="M70 72l8 8"/></g>`),
    test: (x) => x.tone.n >= 30 && x.tone.ok / x.tone.n >= 0.9 },
  { id: 'kolekcjoner', name: 'Kolekcjoner', how: 'Poznaj co najmniej 20 nowych znaków w jednym tygodniu.', story: 'Cztery znaki: 字 書 學 文.',
    svg: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="6" y="6" width="88" height="88" rx="14" fill="#5a1f1a" stroke="#d9ae55" stroke-width="4"/><path d="M50 14v72M14 50h72" stroke="#d9ae55" stroke-width="1" opacity=".5"/><g font-family="serif" fill="#f1cf7f" text-anchor="middle"><text x="30" y="40" font-size="20">字</text><text x="70" y="40" font-size="20" opacity=".7">书</text><text x="30" y="76" font-size="20" opacity=".7">学</text><text x="70" y="76" font-size="20">文</text></g></svg>`,
    test: (x) => x.newChars.length >= 20 },
  { id: 'pomoc', name: 'Pomocna dłoń', how: 'Twoja wskazówka z koła ratunkowego pomogła drugiej osobie odpowiedzieć dobrze.', story: 'Koło ratunkowe i znak 助, „pomoc”.',
    svg: B(ring('#3a2a12'), '#d9ae55', `<circle cx="50" cy="50" r="26" fill="none" stroke="#e8794f" stroke-width="11"/><g stroke="#f3ede2" stroke-width="11"><path d="M50 24v8M50 68v8M24 50h8M68 50h8"/></g><text x="50" y="57" text-anchor="middle" font-family="serif" font-size="18" fill="#f1cf7f">助</text>`),
    test: (x) => x.helped >= 1 },
  { id: 'mistrz', name: 'Mistrz wyzwań', how: 'Odpowiedz dobrze na wszystkie otrzymane wyzwania w tygodniu (min. 3).', story: 'Tarcza z czerwoną kopertą.',
    svg: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4l40 14v30c0 24-18 40-40 48C28 88 10 72 10 48V18z" fill="#7a1f1a" stroke="#d9ae55" stroke-width="4"/><rect x="34" y="30" width="32" height="40" rx="5" fill="#b8322c" stroke="#f1cf7f" stroke-width="2"/><path d="M34 30h32l-16 12z" fill="#9b2722" stroke="#f1cf7f" stroke-width="1.5"/><circle cx="50" cy="44" r="6" fill="#f1cf7f"/></svg>`,
    test: (x) => x.ch.got >= 3 && x.ch.gotDone === x.ch.got && x.ch.gotOk === x.ch.got },
  // ——— Nauka ———
  { id: 'kaligraf', name: 'Kaligraf', how: 'Napisz w tygodniu 10 znaków z wynikiem co najmniej 90%.', story: 'Pędzel z kroplą tuszu i znak 书, „pisać”.',
    svg: B(ring('#2a1d12'), '#d9ae55', `<path d="M26 74C40 62 56 44 72 22" stroke="#f1cf7f" stroke-width="3" stroke-linecap="round"/><path d="M72 22l6-8 2 2-6 8z" fill="#7a4a12"/><path d="M24 76c-4 2-6 6-4 8 3 1 7-2 8-6z" fill="#1a1a1a"/><text x="58" y="70" text-anchor="middle" font-family="serif" font-size="26" fill="#f1cf7f">书</text>`),
    test: (x) => x.wgood >= 10 },
  { id: 'ucho', name: 'Dobre ucho', how: '20 dobrych odpowiedzi z rzędu w quizie ze słuchu.', story: 'Znak 耳, „ucho”, i fale dźwięku.',
    svg: B(ring('#16253a'), '#d9ae55', `<text x="42" y="64" text-anchor="middle" font-family="serif" font-size="38" fill="#f1cf7f">耳</text><g fill="none" stroke="#9fd1ff" stroke-width="2.6" stroke-linecap="round"><path d="M66 40a12 12 0 0 1 0 18"/><path d="M72 34a20 20 0 0 1 0 30"/><path d="M78 28a28 28 0 0 1 0 42" opacity=".6"/></g>`),
    test: (x) => x.lbest >= 20 },
  { id: 'pogromca', name: 'Pogromca trudnych', how: 'Opanuj w tygodniu 5 znaków z „Trudnych”.', story: 'Tarcza i przełamana czerwona flaga.',
    svg: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4l40 14v30c0 24-18 40-40 48C28 88 10 72 10 48V18z" fill="#3a1416" stroke="#d9ae55" stroke-width="4"/><path d="M34 24v52" stroke="#f1cf7f" stroke-width="3" stroke-linecap="round"/><path d="M36 26h14l-4 8 4 8H36z" fill="#d8423a"/><path d="M54 28h14l-4 8 4 8H54z" fill="#d8423a" transform="rotate(14 60 36)"/><path d="M50 22l4 10-4 6 4 10" stroke="#f1cf7f" stroke-width="2" fill="none"/><path d="M40 66l18-6M44 74l14-4" stroke="#f1cf7f" stroke-width="2" opacity=".7"/></svg>`,
    test: (x) => x.hm >= 5 },
  { id: 'zlota', name: 'Złota rączka', how: 'Opanuj w tygodniu 10 nowych znaków.', story: 'Złota płytka ze znakiem 熟, „dobrze znany”.',
    svg: `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="bdg-gt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc8e"/><stop offset=".55" stop-color="#d9a441"/><stop offset="1" stop-color="#b98126"/></linearGradient></defs><rect x="6" y="6" width="88" height="88" rx="18" fill="#3a2a12" stroke="#d9ae55" stroke-width="4"/><rect x="22" y="20" width="56" height="62" rx="12" fill="url(#bdg-gt)" stroke="#fbe7a6" stroke-width="2"/><text x="50" y="60" text-anchor="middle" font-family="serif" font-size="30" fill="#5a1a10">熟</text><g fill="#fff3c4"><path d="M80 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M16 78l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/></g></svg>`,
    test: (x) => x.mastered.length >= 10 },
  { id: 'slowa', name: 'Słowotwórca', how: 'Odblokuj w tygodniu 15 nowych słów.', story: 'Dwa znaki 词 i 语 spięte złotą klamrą w jedno słowo.',
    svg: B(ring('#163a36'), '#d9ae55', `<rect x="16" y="32" width="32" height="36" rx="8" fill="#245a52" stroke="#9fdcbf" stroke-width="2"/><rect x="52" y="32" width="32" height="36" rx="8" fill="#245a52" stroke="#9fdcbf" stroke-width="2"/><text x="32" y="58" text-anchor="middle" font-family="serif" font-size="20" fill="#e6fbef">词</text><text x="68" y="58" text-anchor="middle" font-family="serif" font-size="20" fill="#e6fbef">语</text><path d="M44 50h12" stroke="#f1cf7f" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#f1cf7f"/>`),
    test: (x) => x.wordsNew.length >= 15 },
  { id: 'wytrwaly', month: true, name: 'Wytrwały', how: 'Ucz się każdego dnia przez cały miesiąc (odznaka miesięczna).', story: 'Księżyc 月 w pełni i trzydzieści lampionów.',
    svg: B(ring('#121a33'), '#d9ae55', `<circle cx="50" cy="50" r="22" fill="#f6e3a8"/><circle cx="43" cy="44" r="4" fill="#e5cf8c"/><circle cx="57" cy="56" r="3" fill="#e5cf8c"/><text x="50" y="58" text-anchor="middle" font-family="serif" font-size="22" fill="#8a6a22">月</text>${Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2 - Math.PI / 2; return `<circle cx="${(50 + Math.cos(a) * 36).toFixed(1)}" cy="${(50 + Math.sin(a) * 36).toFixed(1)}" r="2.2" fill="${i % 5 ? '#e2683f' : '#f1cf7f'}"/>`; }).join('')}`),
    test: (x) => x.active >= x.r.days.length },
  // ——— We dwoje ———
  { id: 'aniol', name: 'Anioł stróż', how: 'Uratuj serię drugiej osoby.', story: 'Nefrytowy lampion ratunku ze skrzydłami.',
    svg: B(ring('#1f3a30'), '#d9ae55', `<path d="M38 48C22 40 16 30 18 22c8 4 16 10 22 20M62 48c16-8 22-18 20-26-8 4-16 10-22 20" fill="#e6fbef" opacity=".9"/><path d="M50 26v6" stroke="#c9973f" stroke-width="1.6"/><ellipse cx="50" cy="52" rx="14" ry="16" fill="#3f8a6a"/><ellipse cx="50" cy="52" rx="8" ry="11" fill="#8fd4b2"/><path d="M50 36v32M42 38q-5 14 0 28M58 38q5 14 0 28" stroke="#1f4a38" stroke-width="1.2" fill="none"/><rect x="42" y="33" width="16" height="4" rx="1.5" fill="#c9973f"/><rect x="43" y="67" width="14" height="4" rx="1.5" fill="#c9973f"/><path d="M50 71v8" stroke="#3f8a6a" stroke-width="1.6"/>`),
    test: (x) => x.duo.rescued >= 1 },
  { id: 'para', name: 'Złota para', how: 'W tygodniu przybywa 5 znaków opanowanych przez Was oboje.', story: 'Dwie złote płytki 金 i znak 双, „para”.',
    svg: B(ring('#3a1416'), '#d9ae55', `<defs><linearGradient id="bdg-gp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc8e"/><stop offset=".55" stop-color="#d9a441"/><stop offset="1" stop-color="#b98126"/></linearGradient></defs><rect x="16" y="28" width="32" height="40" rx="8" fill="url(#bdg-gp)" stroke="#fbe7a6" stroke-width="1.5" transform="rotate(-8 32 48)"/><rect x="52" y="28" width="32" height="40" rx="8" fill="url(#bdg-gp)" stroke="#fbe7a6" stroke-width="1.5" transform="rotate(8 68 48)"/><text x="32" y="56" text-anchor="middle" font-family="serif" font-size="20" fill="#5a1a10" transform="rotate(-8 32 48)">金</text><text x="68" y="56" text-anchor="middle" font-family="serif" font-size="20" fill="#5a1a10" transform="rotate(8 68 48)">金</text><text x="50" y="88" text-anchor="middle" font-family="serif" font-size="12" fill="#f1cf7f">双</text>`),
    test: (x) => x.duo.goldPair >= 5 },
  { id: 'kibic', name: 'Kibic', how: 'Pochwal się kamieniem milowym albo dostań pochwałę od drugiej osoby.', story: 'Konfetti i znak 赞, „brawo”.',
    svg: B(ring('#5a1f1a'), '#d9ae55', `<rect x="20" y="20" width="6" height="10" rx="1" fill="#ff8fb4" transform="rotate(-20 23 25)"/><rect x="72" y="22" width="6" height="10" rx="1" fill="#9fdcbf" transform="rotate(25 75 27)"/><rect x="16" y="66" width="6" height="10" rx="1" fill="#f6dc8e" transform="rotate(40 19 71)"/><rect x="76" y="64" width="6" height="10" rx="1" fill="#ff6b4a" transform="rotate(-30 79 69)"/><circle cx="34" cy="16" r="2.5" fill="#f6dc8e"/><circle cx="66" cy="82" r="2.5" fill="#ff8fb4"/><circle cx="84" cy="44" r="2" fill="#fff"/><circle cx="14" cy="46" r="2" fill="#9fdcbf"/><text x="50" y="64" text-anchor="middle" font-family="serif" font-size="36" fill="#f1cf7f">赞</text>`),
    test: (x) => x.duo.brags >= 1 },
  { id: 'duet', name: 'Duet idealny', how: 'Oboje uczcie się wszystkie 7 dni tygodnia.', story: 'Dwa lampiony na jednej nici i siedem dni.',
    svg: B(ring('#2a1a24'), '#d9ae55', `<path d="M14 30Q50 52 86 30" fill="none" stroke="#f1cf7f" stroke-width="1.6"/>${[34, 66].map((cx) => `<path d="M${cx} 40v4" stroke="#c9973f"/><ellipse cx="${cx}" cy="56" rx="12" ry="13" fill="#f07aa0"/><ellipse cx="${cx}" cy="56" rx="6.5" ry="9" fill="#ffd9e5"/><rect x="${cx - 7}" y="42" width="14" height="3.5" rx="1.2" fill="#5c1f3a"/><rect x="${cx - 6}" y="67" width="12" height="3.5" rx="1.2" fill="#5c1f3a"/>`).join('')}<g fill="#f1cf7f">${[26, 33, 41, 50, 59, 67, 74].map((cx, i) => `<circle cx="${cx}" cy="${[84, 86, 87, 87.5, 87, 86, 84][i]}" r="1.8"/>`).join('')}</g>`),
    test: (x) => x.duo.duoDays >= 7 },
  // ——— Dla zabawy ———
  { id: 'sixseven', name: 'Six-seven', how: 'Zrób dokładnie 67 kart w jednym dniu.', story: '67, po chińsku 六七.',
    svg: `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,4 90,27 90,73 50,96 10,73 10,27" fill="#3a1416" stroke="#d9ae55" stroke-width="4"/><text x="50" y="62" text-anchor="middle" font-family="Georgia,serif" font-size="34" font-weight="700" fill="#f1cf7f">67</text><text x="50" y="82" text-anchor="middle" font-family="serif" font-size="12" fill="#e8794f">六七</text><path d="M30 26l4 4M70 26l-4 4" stroke="#f1cf7f" stroke-width="2" stroke-linecap="round"/></svg>`,
    test: (x) => x.per.includes(67) },
  { id: 'osemka', name: 'Szczęśliwa ósemka', how: 'Zrób dokładnie 88 kart w jednym dniu.', story: 'Czerwona koperta 红包 z ósemką 八, która w Chinach przynosi szczęście.',
    svg: B(ring('#3a1416'), '#d9ae55', `<rect x="30" y="20" width="40" height="58" rx="6" fill="#c8302a" stroke="#f1cf7f" stroke-width="2"/><path d="M30 26q20 16 40 0" fill="#a82620" stroke="#f1cf7f" stroke-width="1.6"/><circle cx="50" cy="34" r="7" fill="#f1cf7f"/><circle cx="50" cy="34" r="2.6" fill="#a82620"/><text x="50" y="68" text-anchor="middle" font-family="serif" font-size="22" fill="#f6dc8e">八</text><g fill="#f1cf7f"><circle cx="20" cy="30" r="1.8"/><circle cx="80" cy="66" r="1.8"/><circle cx="78" cy="28" r="1.4"/></g>`),
    test: (x) => x.per.includes(88) },
  { id: 'weekend', name: 'Weekendowy wojownik', how: 'Zrób w sobotę i niedzielę więcej kart niż od poniedziałku do piątku (min. 30).', story: 'Miecz i dwa słońca weekendu, 周末.',
    svg: B(ring('#3a2410'), '#d9ae55', `<circle cx="28" cy="30" r="9" fill="#f6b84a"/><circle cx="72" cy="30" r="9" fill="#f6b84a"/><g stroke="#f6b84a" stroke-width="2" stroke-linecap="round"><path d="M28 16v-3M28 47v-3M14 30h-3M45 30h-3M72 16v-3M72 47v-3M58 30h-3M89 30h-3"/></g><path d="M32 78L66 36" stroke="#e6e9ee" stroke-width="5" stroke-linecap="round"/><path d="M66 36l4-6 2 2-4 6z" fill="#e6e9ee"/><path d="M30 70l10 8" stroke="#f1cf7f" stroke-width="4" stroke-linecap="round"/><path d="M33 75l-6 7" stroke="#7a4a12" stroke-width="4" stroke-linecap="round"/><text x="50" y="92" text-anchor="middle" font-family="serif" font-size="11" fill="#f1cf7f">周末</text>`),
    test: (x) => x.r.kind === 'week' && x.per.length === 7 && x.per[5] + x.per[6] >= 30 && x.per[5] + x.per[6] > x.per.slice(0, 5).reduce((a, b) => a + b, 0) },
  { id: 'smok', name: 'Powrót smoka', how: 'Wróć do nauki po co najmniej 7 dniach przerwy i ucz się 3 dni z rzędu.', story: 'Smok 龙 wynurzający się z chmur.',
    svg: B(ring('#13283a'), '#d9ae55', `<path d="M14 72q8-8 16 0q8-8 16 0q8-8 16 0q8-8 16 0q6-6 10-2" fill="none" stroke="#9fd1ff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/><path d="M22 80q8-6 14 0q8-6 14 0" fill="none" stroke="#9fd1ff" stroke-width="2" stroke-linecap="round" opacity=".5"/><path d="M30 70C30 52 40 40 54 36" fill="none" stroke="#d42a1f" stroke-width="9" stroke-linecap="round"/><path d="M30 70C30 52 40 40 54 36" fill="none" stroke="#f2c45a" stroke-width="2.4" stroke-dasharray="3 4"/><path d="M50 30c8-6 20-6 26 2 4 4 4 8 0 9l-18 1c-6 0-10-6-8-12z" fill="#d42a1f"/><path d="M56 30c-2-8-8-12-14-12M60 29c2-6 2-12-2-16" stroke="#f6dc8e" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="62" cy="33" r="2.4" fill="#fff6c9"/><circle cx="62.6" cy="33" r="1.1" fill="#1a0a05"/><path d="M76 38c6 2 10 0 14-4M74 41c6 4 10 4 14 2" stroke="#f6dc8e" stroke-width="1.4" fill="none"/><text x="78" y="68" text-anchor="middle" font-family="serif" font-size="13" fill="#f1cf7f">龙</text>`),
    test: (x) => x.comeback },
];
export const BADGE = Object.fromEntries(BADGES.map((b) => [b.id, b]));

// Przyznaje odznaki za tydzień (każdą raz); zwraca te zdobyte właśnie w tym tygodniu.
export function awardWeek(r) {
  const x = computeRecap(state, r);
  x.ch = challengeStats(r);
  x.helped = hintsHelped(r);
  x.duo = duoStats(r);
  x.comeback = comebackIn(r);
  state.badges ||= {};
  let changed = false;
  for (const b of BADGES) if (!state.badges[b.id] && Boolean(b.month) === (r.kind === 'month') && b.test(x)) { state.badges[b.id] = { at: Math.min(Date.now(), endTs(r)), week: r.key, fresh: true }; changed = true; }
  if (changed) save();
  return BADGES.filter((b) => state.badges[b.id]?.week === r.key);
}
// Jednorazowo: odznaki z minionych tygodni i miesięcy (do 10 tygodni wstecz – tyle trzymamy statystyk),
// gdyby któraś przepadła przy synchronizacji. Odznaka z danymi tygodnia, w którym ją zdobyto.
export function backfillBadges() {
  if (state.badgeFix >= 1) return;
  const now = new Date();
  for (let k = 10; k >= 1; k--) awardWeek(weekOf(addDays(now, -7 * k)));
  for (let k = 3; k >= 1; k--) awardWeek(monthOf(now.getFullYear(), now.getMonth() - k));
  for (const b of Object.values(state.badges || {})) delete b.fresh;
  state.badgeFix = 1;
  save();
}
export const earnedBadges = () => BADGES.filter((b) => state.badges?.[b.id]).sort((a, b) => state.badges[a.id].at - state.badges[b.id].at);

// Rodzaj błędu przy „Najtrudniejszych”: najczęstszy (remis → oba), ze słuchu z czym mylony.
const ERR_KIND = { py: 'zły pinyin', tone: 'zły ton', mean: 'złe znaczenie', listen: 'ze słuchu', write: 'pisanie', flash: 'nie pamiętałem w powtórkach' };
function errKindHTML(h, x) {
  const m = Object.entries(x.errk?.[h] || {}).sort((a, b) => b[1] - a[1]);
  if (!m.length) return '';
  const max = m[0][1];
  const parts = m.filter(([, n]) => n === max).slice(0, 2).map(([k]) => {
    if (k !== 'listen') return ERR_KIND[k] || k;
    const pair = Object.entries(x.lpAll || {}).filter(([p]) => p.split('/').includes(h)).sort((a, b) => b[1] - a[1])[0];
    const other = pair && pair[0].split('/').find((c) => c !== h);
    return other ? `ze słuchu, mylony z <span lang="zh">${esc(other)}</span>` : ERR_KIND.listen;
  });
  return `<small class="rc-ek">${m.length > 1 && max > 1 ? 'najczęściej: ' : ''}${parts.join(', ')}</small>`;
}

// ——— Slajdy ———
function rangeTitle(r) {
  const a = new Date(r.from), b = new Date(r.to);
  if (r.kind === 'month') return `${MONTHS_NOM[a.getMonth()]} ${a.getFullYear()}`;
  return a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]}` : `${a.getDate()} ${MONTHS[a.getMonth()]} – ${b.getDate()} ${MONTHS[b.getMonth()]}`;
}
const pct = (a, b) => (b ? Math.round(((a - b) / b) * 100) : null);
const timeTxt = (ms) => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
const strokesSVG = (h, raw, score, label) => {
  const paths = (raw || []).map((s) => `<path d="M${s.map(([x, y]) => `${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)}`).join(' L')}"/>`).join('');
  return `<div class="rc-wr"><div class="rc-wr-pad"><span class="rc-wr-ref" lang="zh">${esc(h)}</span><svg viewBox="0 0 100 100" aria-hidden="true"><g>${paths}</g></svg></div><span>${label}</span><b lang="zh">${esc(h)} · ${Math.round(score * 100)}%</b></div>`;
};

export function buildSlides(r) {
  const me = currentId();
  const x = computeRecap(state, r);
  const ch = challengeStats(r);
  const month = r.kind === 'month';
  const S = [];
  const add = (cls, html) => S.push({ cls, html });
  const noun = month ? 'miesiąc' : 'tydzień';

  add('rc1', `<span class="rc-k">${rangeTitle(r)}</span><span class="rc-big">Twój ${noun}</span><span class="rc-s">z chińskim</span><span class="rc-foot">Dotknij albo przesuń, żeby przejść dalej</span>`);

  const ch1 = pct(x.answers, x.prevAnswers);
  add('rc2', `<span class="rc-k">Fiszki i odpowiedzi</span><span class="rc-big">${x.answers}</span>
    <span class="rc-s">${ch1 == null ? `w tym ${month ? 'miesiącu' : 'tygodniu'}` : `${ch1 >= 0 ? '+' : ''}${ch1}% vs poprzedni ${noun}`}</span>
    <span class="rc-foot">${timeTxt(x.time)} nauki${x.longest ? `<br>najdłuższa sesja: ${timeTxt(x.longest)}` : ''}</span>`);

  if (!month && x.bestDay) {
    const max = Math.max(...x.per, 1);
    add('rc3', `<span class="rc-k">Najproduktywniejszy dzień</span><span class="rc-big">${x.bestDay.name[0].toUpperCase()}${x.bestDay.name.slice(1)}</span><span class="rc-s">${x.bestDay.n} ${plural(x.bestDay.n, 'odpowiedź', 'odpowiedzi', 'odpowiedzi')}</span>
      <div class="rc-wk">${x.per.map((n, i) => `<div><i class="${i === x.bestDay.i ? 'top' : ''}" style="height:${Math.max(3, (n / max) * 90)}px"></i>${DAY_SHORT[new Date(r.days[i]).getDay()]}</div>`).join('')}</div>`);
  }
  if (month) {
    const cells = r.days.map((d) => { const n = Math.max(state.log?.[d]?.r || 0, state.activity?.[d] || 0); const lv = n === 0 ? 0 : n < 15 ? 1 : n < 40 ? 2 : n < 80 ? 3 : 4; return `<i class="l${lv}"></i>`; }).join('');
    const pad = (new Date(r.from).getDay() + 6) % 7;
    add('rc3', `<span class="rc-k">${rangeTitle(r)} w kalendarzu</span><div class="rc-cal">${'<b></b>'.repeat(pad)}${cells}</div><span class="rc-foot">${x.active} ${plural(x.active, 'dzień', 'dni', 'dni')} nauki</span>`);
  }

  if (x.start) {
    const m = x.start.median;
    const tag = m < 9 * 60 ? 'Ranny ptaszek' : m < 12 * 60 ? 'Przedpołudniowy uczeń' : m < 17 * 60 ? 'Popołudniowy uczeń' : m < 22 * 60 ? 'Wieczorny uczeń' : 'Nocny marek';
    const dn = (d) => DAY_NAMES[new Date(d).getDay()].slice(0, 3);
    add('rc4', `<span class="rc-k">Zwykle zaczynasz o</span><span class="rc-big">${hm(x.start.avg)}</span><span class="rc-s">${tag}</span>
      <span class="rc-foot">najwcześniej: ${dn(x.start.early.d)} ${hm(x.start.early.m)}<br>najpóźniej: ${dn(x.start.late.d)} ${hm(x.start.late.m)}</span>`);
  }

  if (x.newChars.length || x.mastered.length || x.wordsNew.length) {
    const mset = new Set(x.mastered);
    const tiles = [...x.mastered.slice(0, 6).map((h) => `<span class="g" lang="zh">${esc(h)}</span>`), ...x.newChars.filter((c) => !mset.has(c.hanzi)).slice(0, 10).map((c) => `<span lang="zh">${esc(c.hanzi)}</span>`)].slice(0, 14).join('');
    add('rc5', `<span class="rc-k">Nowe w tym ${month ? 'miesiącu' : 'tygodniu'}</span>
      <div class="rc-row3"><div><b>${x.newChars.length}</b><small>${plural(x.newChars.length, 'znak', 'znaki', 'znaków')}</small></div><div><b>${x.wordsNew.length}</b><small>słów odblok.</small></div><div><b>${x.mastered.length}</b><small>opanowanych</small></div></div>
      <div class="rc-tiles">${tiles}</div>`);
  }

  if (x.wordsTotal) {
    const ex = [...x.wordsNew.slice(0, 4).map((w) => `<span class="nw" lang="zh">${esc(w.w)}</span>`), ...WORDS.filter((w) => x.wordsNew.indexOf(w) < 0 && [...new Set(w.w)].every((h) => state.known?.[h])).slice(0, 8 - Math.min(4, x.wordsNew.length)).map((w) => `<span lang="zh">${esc(w.w)}</span>`)].join('');
    add('rc6', `<p class="rc-sent">Z Twoimi znanymi znakami możesz już złożyć <b>${x.wordsTotal} ${plural(x.wordsTotal, 'słowo', 'słowa', 'słów')}!</b></p>${x.wordsNew.length ? `<span class="rc-plus">+${x.wordsNew.length} w tym ${month ? 'miesiącu' : 'tygodniu'}</span>` : ''}<div class="rc-ws">${ex}</div>`);
  }

  if (x.acc != null) {
    const a = Math.round(x.acc * 100), d = x.prevAcc != null ? a - Math.round(x.prevAcc * 100) : null;
    const C = 2 * Math.PI * 40;
    add('rc7', `<span class="rc-k">Skuteczność</span><div class="rc-ring"><svg viewBox="0 0 96 96"><circle cx="48" cy="48" r="40" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="8"/><circle class="rc-arc" cx="48" cy="48" r="40" fill="none" stroke="#f1cf7f" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" style="--off:${(C * (1 - x.acc)).toFixed(1)};--c:${C.toFixed(1)}"/></svg><b>${a}%</b></div>
      ${d != null ? `<span class="rc-s rc-c">${d >= 0 ? '+' : ''}${d} pp vs poprzedni ${noun}</span>` : ''}${x.perfect ? `<span class="rc-foot">${x.perfect} ${plural(x.perfect, 'quiz', 'quizy', 'quizów')} bezbłędnie</span>` : ''}`);
  }

  if (x.hardest.length) {
    add('rc8', `<span class="rc-k">Najtrudniejsze</span><div class="rc-top3">${x.hardest.map(([h, n]) => `<div><b lang="zh">${esc(h)}</b><span>${n} ${plural(n, 'błąd', 'błędy', 'błędów')}${errKindHTML(h, x)}</span></div>`).join('')}</div>
      <button class="rc-btn" type="button" data-act="recap-hard" data-h="${esc(x.hardest.map(([h]) => h).join(''))}">Dodaj wszystkie do trudnych</button>`);
  }

  if (x.wb && x.ww && x.wb.h !== undefined) {
    add('rc9', `<span class="rc-k">Pisanie</span><div class="rc-wrs">${strokesSVG(x.wb.h, x.wb.raw, x.wb.s, 'najlepiej')}${x.ww.h !== x.wb.h || x.ww.s !== x.wb.s ? strokesSVG(x.ww.h, x.ww.raw, x.ww.s, 'najsłabiej') : ''}</div>`);
  }

  if (x.charOfWeek) {
    const c = BY_HANZI.get(x.charOfWeek[0]);
    add('rc10', `<span class="rc-k">Znak ${month ? 'miesiąca' : 'tygodnia'}</span><div class="rc-huge" lang="zh">${esc(x.charOfWeek[0])}</div><span class="rc-s rc-c">widziany ${x.charOfWeek[1]} ${plural(x.charOfWeek[1], 'raz', 'razy', 'razy')}${c ? `<br>${esc(c.pinyin)} · ${esc(c.pl.split(/[;,]/)[0])}` : ''}</span>`);
  }

  if (ch.peer && (ch.sent || ch.got)) {
    const nm = esc(profileInfo(ch.peer).name);
    add('rc11', `<span class="rc-k">Wyzwania</span><div class="rc-ch">
      ${!month ? `<div>Wysłane do: ${nm}<br><b>${ch.sent}/7</b> dni</div>` : `<div>Wysłane do: ${nm}<br><b>${ch.sent}</b></div>`}
      ${ch.sent ? `<div>${nm} odpowiedział(a) dobrze<br><b>${ch.sentOk}/${ch.sentDone || ch.sent}</b></div>` : ''}
      ${ch.got ? `<div>Ty na wyzwania od: ${nm}<br><b>${ch.gotOk}/${ch.got}</b> dobrze</div>` : ''}</div>`);
  }

  {
    const won = BADGES.filter((b) => state.badges?.[b.id]?.week === r.key);
    if (won.length) {
      add('rc12', `<span class="rc-k">${won.length > 1 ? `Odznaki ${month ? 'miesiąca' : 'tygodnia'}` : `Odznaka ${month ? 'miesiąca' : 'tygodnia'}`}</span><div class="rc-badges n${Math.min(won.length, 3)}${won.length > 3 ? ' many' : ''}">${won.map((b) => `<div>${b.svg}<b>${b.name}</b><small>${b.how}</small></div>`).join('')}</div>`);
    }
  }

  if (x.tone.n >= 8) {
    const lab = { 1: 'ā', 2: 'á', 3: 'ǎ', 4: 'à', 5: 'a' };
    // Każda kolumna: ile razy dany ton był dobrze rozpoznany (procent i liczby). Poniżej 75% na czerwono.
    const cells = [1, 2, 3, 4].map((t) => {
      const b = x.tone.by[t];
      const p = b && b[0] ? Math.round((b[1] / b[0]) * 100) : null;
      return `<div class="${p != null && p < 75 ? 'bad' : ''}"><b>${lab[t]}</b><span>${t}. ton</span><strong>${p == null ? '–' : `${p}%`}</strong><small>${b && b[0] ? `${b[1]} z ${b[0]}` : 'brak'}</small></div>`;
    }).join('');
    const conf = x.toneConf ? x.toneConf[0].split('>') : null;
    add('rc13', `<span class="rc-k">Tony</span><span class="rc-big rc-mid">${conf ? `Mylisz tony ${Math.min(conf[0], conf[1])} i ${Math.max(conf[0], conf[1])}` : 'Tony pod kontrolą'}</span><div class="rc-tones">${cells}</div>
      <span class="rc-tnote">Procent = ile razy dobrze rozpoznany ton w quizie pisemnym. ${Math.round((x.tone.ok / x.tone.n) * 100)}% wszystkich tonów dobrze (${x.tone.ok} z ${x.tone.n}).</span>
      <span class="rc-foot">${conf ? `najczęściej dajesz ${conf[0]}. ton zamiast ${conf[1]}. (${x.toneConf[1]}×)` : ''}${x.pair ? `<br>para mylona ze słuchu: <span lang="zh">${esc(x.pair[0].replace('/', ' / '))}</span>` : ''}</span>`);
  }

  // Mapa pomyłek: pary mylone ze słuchu i tony mylone w quizie pisemnym, z treningiem tylko tych par.
  if (x.pairs.length || x.toneConfs.length) {
    const pyOf = (h) => (BY_HANZI.get(h)?.pinyin || BY_WORD.get(h)?.pinyin || '').split(/[;,]/)[0].trim();
    const rows = x.pairs.map(([k, n]) => {
      const [a, b] = k.split('/');
      return `<li><span class="cf-hz" lang="zh">${esc(a)}</span><span class="cf-x">⇄</span><span class="cf-hz" lang="zh">${esc(b)}</span><span class="cf-py">${esc(pyOf(a))} / ${esc(pyOf(b))}</span><b>${n}×</b></li>`;
    }).join('');
    const trows = x.toneConfs.map(([k, n]) => { const [p, w] = k.split('>'); return `<li class="cf-t"><span>${p}. ton zamiast ${w}.</span><b>${n}×</b></li>`; }).join('');
    const keys = x.pairs.map(([k]) => k).join(',');
    add('rc13 rc-conf', `<span class="rc-k">Mapa pomyłek</span><span class="rc-big rc-mid">${x.pairs.length ? `${x.pairs.length === 1 ? 'Para, którą mylisz' : `${x.pairs.length} ${plural(x.pairs.length, 'para', 'pary', 'par')}, które mylisz`}` : 'Tony do poćwiczenia'}</span>
      <ul class="cf-list">${rows}${trows}</ul>
      ${x.pairs.length ? `<button class="btn primary rc-train" type="button" data-act="conf-train" data-k="${esc(keys)}">Trenuj te pary ze słuchu</button>` : ''}
      <span class="rc-foot">Pary to znaki pomylone w quizie ze słuchu, tony z quizu pisemnego.</span>`);
  }

  const peer = PROFILE_IDS.find((id) => id !== me);
  if (peer) {
    const P = computeRecap(peerState(peer), r);
    if (P.answers) {
      const both = r.days.filter((d, i) => x.per[i] > 0 && P.per[i] > 0).length;
      const av = (id) => { const p = profileInfo(id); return p.avatar ? `<img class="rc-av" src="${p.avatar}" alt="">` : `<span class="rc-av">${esc(p.name[0])}</span>`; };
      add('rc14', `<span class="rc-k">Wy dwoje</span><div class="rc-vs"><div>${av(me)}<b>${x.answers}</b><i>odpowiedzi</i></div><span>vs</span><div>${av(peer)}<b>${P.answers}</b><i>odpowiedzi</i></div></div>
        <div class="rc-vs"><div><b>${x.newChars.length}</b><i>nowych</i></div><span></span><div><b>${P.newChars.length}</b><i>nowych</i></div></div>
        <span class="rc-foot">razem: ${x.newChars.length + P.newChars.length} nowych znaków<br>wspólne dni nauki: ${both}/${r.days.length}</span>`);
    }
  }

  if (month) {
    // Wzrost liczby znanych znaków dzień po dniu.
    const pts = r.days.map((d) => CHARS.filter((c) => state.known?.[c.hanzi] && tsDay(state.known[c.hanzi]) <= d).length);
    const lo = Math.min(...pts), hi = Math.max(...pts, lo + 1);
    const poly = pts.map((n, i) => `${((i / Math.max(1, pts.length - 1)) * 130).toFixed(1)},${(76 - ((n - lo) / (hi - lo)) * 66).toFixed(1)}`).join(' ');
    add('rc15', `<span class="rc-k">Wzrost w miesiącu</span><svg class="rc-growth" viewBox="0 0 130 80"><polyline points="${poly}"/></svg><span class="rc-s">znane znaki: ${pts[0]} → ${pts[pts.length - 1]}</span>`);
  }

  add('rc16', `<span class="rc-k">Do zobaczenia ${month ? 'za miesiąc' : 'za tydzień'}</span><span class="rc-big">加油!</span><span class="rc-s">jiāyóu · dasz radę</span><button class="rc-btn rc-save" type="button" data-act="recap-save">Zapisz jako obrazek</button>`);
  return { slides: S, x, title: rangeTitle(r) };
}

// Obrazek do zapisania/udostępnienia: najważniejsze liczby na płótnie.
export async function recapImage(r) {
  const { x, title } = buildSlides(r);
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1350;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 1350);
  grd.addColorStop(0, '#7a1f1a'); grd.addColorStop(1, '#2a1214');
  g.fillStyle = grd; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = '#f1cf7f'; g.font = '600 46px serif'; g.fillText('BotHanzi', 80, 120);
  g.fillStyle = '#fff'; g.font = '400 84px serif'; g.fillText(`Twój ${r.kind === 'month' ? 'miesiąc' : 'tydzień'}`, 80, 250);
  g.fillStyle = '#f6dca0'; g.font = '400 42px sans-serif'; g.fillText(title, 80, 320);
  const rows = [
    ['Odpowiedzi', String(x.answers)],
    ['Czas nauki', timeTxt(x.time)],
    ['Nowe znaki', String(x.newChars.length)],
    ['Opanowane', String(x.mastered.length)],
    ['Słowa do złożenia', String(x.wordsTotal)],
    ['Skuteczność', x.acc == null ? '–' : `${Math.round(x.acc * 100)}%`],
  ];
  rows.forEach(([k, v], i) => {
    const y = 470 + i * 120;
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '400 40px sans-serif'; g.fillText(k, 80, y);
    g.fillStyle = '#fff'; g.font = '600 64px serif'; g.textAlign = 'right'; g.fillText(v, 1000, y + 6); g.textAlign = 'left';
  });
  if (x.hardest.length) { g.fillStyle = '#f6dca0'; g.font = '400 40px sans-serif'; g.fillText(`Najtrudniejsze: ${x.hardest.map(([h]) => h).join('  ')}`, 80, 1240); }
  return new Promise((res) => c.toBlob(res, 'image/png'));
}

export const recapSeen = (r) => Boolean(state.recapSeen?.[r.key]);
export function markRecapSeen(r) { (state.recapSeen ||= {})[r.key] = true; save(); }
