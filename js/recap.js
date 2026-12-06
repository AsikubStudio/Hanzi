// Podsumowania tygodnia i miesiąca (slajdy jak w krótkich filmach) i odznaki.
// Dane: state.log (odpowiedzi, czas), state.stats (godzina startu, błędy, tony, pisanie…), state.known (daty poznania),
// state.masteredAt, wyzwania i wskazówki (także w profilu drugiej osoby).
import { CHARS, BY_HANZI } from './data.js';
import { WORDS } from './words.js';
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
  const err = {}, seen = {}, lp = {}, conf = {};
  const tone = { n: 0, ok: 0, by: {} };
  let perfect = 0, longest = 0, wb = null, ww = null;
  for (const s of st) {
    addMap(err, s.err); addMap(seen, s.seen); addMap(lp, s.lp);
    if (s.tone) { tone.n += s.tone.n; tone.ok += s.tone.ok; addMap(conf, s.tone.conf); for (const [t, [n, ok]] of Object.entries(s.tone.by || {})) { const b = (tone.by[t] ||= [0, 0]); b[0] += n; b[1] += ok; } }
    perfect += s.perfect || 0;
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
    r, answers: L.r, prevAnswers: P.r, time: L.t, active: L.active, per: L.per, longest, perfect,
    bestDay: L.r ? { i: best, n: L.per[best], name: DAY_NAMES[new Date(r.days[best]).getDay()] } : null,
    start: firsts.length ? {
      avg: firsts.reduce((a, x) => a + x.m, 0) / firsts.length,
      median: [...firsts].sort((a, b) => a.m - b.m)[Math.floor(firsts.length / 2)].m,
      early: firsts.reduce((a, x) => (x.m < a.m ? x : a)), late: firsts.reduce((a, x) => (x.m > a.m ? x : a)), n: firsts.length,
    } : null,
    newChars, mastered, wordsTotal: wordsEnd.length, wordsNew,
    acc: L.g ? L.ok / L.g : null, prevAcc: P.g ? P.ok / P.g : null,
    hardest: top(err, 3), charOfWeek: top(seen, 1)[0] || null,
    wb, ww, tone, toneConf: top(conf, 1)[0] || null, pair: top(lp, 1)[0] || null,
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
];
export const BADGE = Object.fromEntries(BADGES.map((b) => [b.id, b]));

// Przyznaje odznaki za tydzień (każdą raz); zwraca te zdobyte właśnie w tym tygodniu.
export function awardWeek(r) {
  const x = computeRecap(state, r);
  x.ch = challengeStats(r);
  x.helped = hintsHelped(r);
  state.badges ||= {};
  let changed = false;
  for (const b of BADGES) if (!state.badges[b.id] && b.test(x)) { state.badges[b.id] = { at: Date.now(), week: r.key, fresh: true }; changed = true; }
  if (changed) save();
  return BADGES.filter((b) => state.badges[b.id]?.week === r.key);
}
export const earnedBadges = () => BADGES.filter((b) => state.badges?.[b.id]).sort((a, b) => state.badges[a.id].at - state.badges[b.id].at);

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
    add('rc8', `<span class="rc-k">Najtrudniejsze</span><div class="rc-top3">${x.hardest.map(([h, n]) => `<div><b lang="zh">${esc(h)}</b>${n} ${plural(n, 'błąd', 'błędy', 'błędów')}</div>`).join('')}</div>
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

  if (!month) {
    const won = BADGES.filter((b) => state.badges?.[b.id]?.week === r.key);
    if (won.length) {
      add('rc12', `<span class="rc-k">${won.length > 1 ? 'Odznaki tygodnia' : 'Odznaka tygodnia'}</span><div class="rc-badges n${Math.min(won.length, 3)}">${won.map((b) => `<div>${b.svg}<b>${b.name}</b><small>${b.how}</small></div>`).join('')}</div>`);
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
