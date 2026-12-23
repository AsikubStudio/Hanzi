// Widoki jako funkcje zwracające HTML. Zdarzenia obsługuje app.js (delegacja po data-act).
import { CHARS, LEVELS, BY_HANZI } from './data.js';
import { state, isKnown, isHard, isVHard, streak, dayStamp, dayStats, overallStats, profileInfo, profileList, whoHas, knownCountOf, hasLegacy, legacyCount, currentId, streakOf, activeTodayOf, peerState, PROFILE_IDS, dayLitOf, savedDayOf, savedDay, rescueInfo, RESCUE_COST, RESCUE_PER_WEEK } from './store.js';
import { canSpeak } from './speak.js';
import { syncConfigured, prettyCode, backupMeta } from './sync.js';
import { dueDeck, dueCount, DUE_CAP, knownCount, hardCount, hardCharDeck, hardTextDeck, vhardDeck, customAsItems, peersOf, importCount, importCandidates } from './srs.js';
import { masteredByAll, noteOf, knownAt, hardAt, masteryOf, isMastered, MASTER_RUN, isHardWord, wordMastery, isWordMastered, sentToday, lastSent, pendingChallenge, charge, hardReady, HARD_COST, hintSentToday, stuckPeer, activeHint } from './store.js';
import { unlockedWords, almostWords, unlockedAt, isUnlocked, hardWordList, hardWordAt, wordSentence } from './wordlearn.js';
import { search } from './search.js';
import { PARTS, FAMS, ORIG, USES } from './family.js';
import { canRecord, template, TONE_TIPS } from './voice.js';
import { splitZh, wordInfo, newCount, canTranslate, charPys } from './zdania.js';
import { availableRecaps, recapSeen, awardWeek, earnedBadges, BADGE, backfillBadges } from './recap.js';
import { wordsWith, searchWords, BY_WORD } from './words.js';
import { PASS } from './write.js';
import { readableSentences, iPlusSentences } from './sentquiz.js';
import { TOPICS, BY_TOPIC, topicWords, entryOf, topicUnlocked, topicProgress, splitTW, isExtraWord, weeklyTopic } from './topics.js';
import { weekKey, weeklyTryOf, weeklyResult, WEEKLY_BONUS, boardAll, boardUnseen, NOTE_CATS } from './store.js';
import { toneOf, TONE_LABEL } from './quiz.js';
import { LESSONS, BY_LESSON, LEVELS as GLEVELS, ROLES, parseSent } from './grammar.js';
import { BOOKS, BY_BOOK, tokenize, plainZh } from './books.js';
import { wordSyllables } from './pinyin.js';
import { sceneSVG } from './bookart.js';
import { bestSentence } from './sentences.js';
import { FAMILIES, effectiveMode } from './themes.js';

export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

const svg = (d) =>
  `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

export const ICONS = {
  home: svg('<path d="M12 3l5 7h-3l4 6H6l4-6H7z"/><path d="M12 16v5"/>'),
  known: svg('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>'),
  hard: svg('<path d="M6 21V4"/><path d="M6 5h11l-2.2 4L17 13H6"/>'),
  sentences: svg('<path d="M4 5h8M8 3v2M5.5 9c1.4 2.4 3.4 4 6 5M10.5 5c-.9 4-3 7.2-6.5 9"/><path d="M12.5 21l4-9.5 4 9.5M14 17.5h5"/>'),
  camera: svg('<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  books: svg('<path d="M4 5c3-1 6-1 8 1v14c-2-2-5-2-8-1z"/><path d="M20 5c-3-1-6-1-8 1v14c2-2 5-2 8-1z"/>'),
  grammar: svg('<path d="M4 6h10M4 12h7M4 18h10"/><path d="M16 9l2 2 3-4"/><path d="M15 16h6"/>'),
  topics: svg('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h11"/>'),
  back: svg('<path d="M15 5l-7 7 7 7"/>'),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  users: svg('<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 6M17 14.2c2 .5 3.2 2.2 3.6 4.8"/>'),
  clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  sort: svg('<path d="M7 4v16M4 7l3-3 3 3"/><path d="M17 20V4M14 17l3 3 3-3"/>'),
  lock: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  bulb: svg('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'),
  translate: svg('<path d="M3.5 5.5h9M8 3.5v2M5.2 5.5c.6 3.2 2.8 5.6 5.8 7M11 5.5c-.6 3-3 5.8-7 7.5"/><path d="M12.5 20.5l3.6-9 3.6 9M13.9 17.4h4.4"/>'),
  chevron: svg('<path d="M7 10l5 5 5-5"/>'),
  link: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
  speaker: svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),
  target: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>'),
  pencil: svg('<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>'),
  camera: svg('<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  palette: svg('<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-.7-.4-1.2-.4-1.9 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1" fill="currentColor"/><circle cx="10" cy="7" r="1" fill="currentColor"/><circle cx="15" cy="7.5" r="1" fill="currentColor"/>'),
};

export const TABS = [
  ['home', 'Start'],
  ['known', 'Znane'],
  ['hard', 'Trudne'],
];

export function tabbarHTML(active) {
  return TABS.map(
    ([id, label]) =>
      `<a class="tab" href="#/${id}" ${id === active ? 'aria-current="page"' : ''}>${ICONS[id]}<span>${label}</span></a>`
  ).join('') + `<a class="tab tab-wide" href="#/topics" ${active === 'topics' ? 'aria-current="page"' : ''}>${ICONS.topics}<span>Tematy</span></a><a class="tab tab-wide" href="#/grammar" ${active === 'grammar' ? 'aria-current="page"' : ''}>${ICONS.grammar}<span>Gramatyka</span></a><a class="tab tab-wide" href="#/books" ${active === 'books' ? 'aria-current="page"' : ''}>${ICONS.books}<span>Książki</span></a><a class="tab tab-wide" href="#/sentences" ${active === 'sentences' ? 'aria-current="page"' : ''}>${ICONS.sentences}<span>Zdania</span></a>`; // na szerokim ekranie pasek boczny pokazuje wszystkie sekcje
}

const RANKS = [
  [0, 'Nasionko'], [10, 'Mech'], [50, 'Paproć'], [150, 'Młodnik'], [400, 'Ostoja'], [800, 'Puszcza'], [1500, 'Król lasu'],
];

export function rankInfo(known) {
  let i = 0;
  RANKS.forEach(([min], idx) => { if (known >= min) i = idx; });
  const cur = RANKS[i];
  const next = RANKS[i + 1];
  return {
    name: cur[1],
    next: next ? next[1] : null,
    left: next ? next[0] - known : 0,
    pct: next ? ((known - cur[0]) / (next[0] - cur[0])) * 100 : 100,
  };
}

// ——— Las: im więcej znanych znaków, tym gęstszy drzewostan na horyzoncie ———
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// Motywy chińskie: krasowe szczyty (shan shui), pagoda, bambus i chmury w stylu xiangyun.
function pagoda(x, y, sc) {
  let d = '';
  for (let k = 0; k < 3; k++) {
    const y0 = -k * 13;
    const bw = 8 - k * 1.6;
    const rw = 15 - k * 2.4;
    d += `<rect x="${-bw}" y="${y0 - 10}" width="${bw * 2}" height="9"/>`;
    d += `<path d="M${-rw} ${y0 - 12}Q${-bw} ${y0 - 12} 0 ${y0 - 19}Q${bw} ${y0 - 12} ${rw} ${y0 - 12}Q0 ${y0 - 8} ${-rw} ${y0 - 12}Z"/>`;
  }
  d += `<rect x="-13" y="-1" width="26" height="3"/><path d="M0 -45V-55" stroke-width="1.4"/><circle cx="0" cy="-47" r="1.6"/>`;
  return `<g class="pagoda" transform="translate(${x} ${y}) scale(${sc})">${d}</g>`;
}

function bamboo(x, h, lean = 0) {
  const top = 152 - h;
  let d = `<path class="stalk" d="M${x} 152Q${x + lean / 2} ${152 - h / 2} ${x + lean} ${top}"/>`;
  for (let ny = 150 - 14; ny > top; ny -= 14) {
    const t = (152 - ny) / h;
    const nx = x + lean * t * t * 0.9;
    d += `<path class="node" d="M${(nx - 2.2).toFixed(1)} ${ny}h4.4"/>`;
    if (ny < top + 46) {
      d += `<path class="leaf" d="M0 0Q8 -3 17 2Q8 4.5 0 0Z" transform="translate(${nx.toFixed(1)} ${ny}) rotate(${-24 - (ny % 3) * 8})"/>`;
      d += `<path class="leaf" d="M0 0Q-8 -3 -17 2Q-8 4.5 0 0Z" transform="translate(${nx.toFixed(1)} ${ny - 5}) rotate(${22 + (ny % 4) * 6})"/>`;
    }
  }
  return `<g class="bamboo">${d}</g>`;
}

const cloud = (x, y, sc) =>
  `<path class="cloud" transform="translate(${x} ${y}) scale(${sc})" d="M0 9C-7 9-7 0 1 0C1-7 12-8 14-1C19-4 27 0 24 6C30 6 30 12 24 12H4C-2 12-3 9 0 9ZM24 12C32 12 36 8 40 10C43 12 41 17 37 16C35 15.500 35.500 13 37.500 13"/>`;

function forestSVG(known) {
  const n = Math.min(26, 3 + Math.floor(known / 2));
  let trees = '';
  for (let i = 0; i < n; i++) {
    const x = 14 + (332 * (i + rnd(i))) / n;
    const h = 16 + rnd(i + 50) * 20;
    const y = 136 + rnd(i + 9) * 9;
    const w = h * 0.58;
    const pts = [
      [x, y - h], [x + w * 0.38, y - h * 0.5], [x + w * 0.2, y - h * 0.5], [x + w * 0.5, y],
      [x - w * 0.5, y], [x - w * 0.2, y - h * 0.5], [x - w * 0.38, y - h * 0.5],
    ].map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
    trees += `<polygon class="${rnd(i + 3) > 0.5 ? 't1' : 't2'}" points="${pts}"/>`;
  }
  return `<svg class="forest" viewBox="0 30 360 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <radialGradient id="halo"><stop class="s-pink" offset="0" stop-opacity=".55"/><stop class="s-pink" offset="1" stop-opacity="0"/></radialGradient>
      <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop class="s-cloud" offset="0" stop-opacity="0"/><stop class="s-cloud" offset=".55" stop-opacity=".16"/><stop class="s-cloud" offset="1" stop-opacity="0"/></linearGradient>
    </defs>
    <circle cx="262" cy="84" r="46" fill="url(#halo)"/><circle class="sun" cx="262" cy="84" r="18"/>
    <circle class="moongate" cx="262" cy="84" r="27"/>
    <path class="karst" d="M0 128V104Q8 100 14 84Q18 70 26 66Q34 64 38 80Q42 96 54 100Q60 80 66 62Q72 48 80 50Q88 54 90 72Q94 96 108 104Q122 100 130 88Q138 76 146 82Q152 92 156 104L170 112Q196 108 206 94Q214 82 222 86Q230 92 232 104Q246 112 262 106Q272 100 276 88Q282 70 292 66Q300 64 304 82Q308 100 322 106Q340 104 352 92L360 88V128Z"/>
    <rect x="0" y="86" width="360" height="40" fill="url(#mist)"/>
    ${cloud(236, 60, 0.8)}${cloud(318, 100, 0.55)}${cloud(150, 118, 0.5)}
    <path class="ridge-back" d="M0 118C40 92 82 108 124 94S204 78 252 98S330 90 360 102V180H0Z"/>
    ${pagoda(167, 85, 0.62)}
    ${trees}
    ${bamboo(334, 86, 5)}${bamboo(343, 70, -2)}${bamboo(351, 92, 4)}${bamboo(14, 58, 3)}${bamboo(22, 44, -2)}
    <path class="ridge-front" d="M0 152C60 136 112 150 172 140S292 128 360 144V180H0Z"/>
  </svg>`;
}

const chip = (label, active, act, data = '') =>
  `<button class="chip" type="button" data-act="${act}" ${data} aria-pressed="${active}">${label}</button>`;

// Znaki „mityczne” (stopa, jeleń): opalizująca obwódka, złota aura i iskry na kafelku i fiszce.
export const MYTHIC = new Set(['足', '脚', '鹿']);
const sparks = (n) => Array.from({ length: n }, (_, i) => `<i class="spark s${i + 1}" aria-hidden="true"></i>`).join('');
// „Bardzo trudne”: karmazynowy żar z iskrami. Znak mityczny zachowuje swoją poświatę i dostaje tylko znaczek w rogu.
const embers = (n) => Array.from({ length: n }, (_, i) => `<i class="ember-up e${i + 1}" aria-hidden="true"></i>`).join('');
export function glowOf(h, n) {
  const vh = isVHard(h);
  if (MYTHIC.has(h)) return { cls: ' mythic', html: sparks(n) + (vh ? '<i class="vh-badge" aria-hidden="true"></i>' : '') };
  if (vh) return { cls: ' vhard', html: embers(n + 1) };
  // Opanowane (znane, nie trudne): złota ramka z oddychającą poświatą (opóźnienie zależne od znaku, żeby nie pulsowały naraz).
  if (isKnown(h) && !isHard(h) && isMastered(h)) return { cls: masteredByAll(h) ? ' mastered both' : ' mastered', html: '', delay: ((h.codePointAt(0) * 37) % 45) / 10 };
  return { cls: '', html: '' };
}

const tile = (c, locked = false) => {
  const g = glowOf(c.hanzi, 2);
  return `<button class="tile${isHard(c.hanzi) ? ' is-hard' : isKnown(c.hanzi) ? ` is-known${isMastered(c.hanzi) ? ' is-mastered' : ''}` : ''}${locked ? ' is-locked' : ''}${g.cls}"${g.delay != null ? ` style="--gd:-${g.delay}s"` : ''} type="button" data-act="open" data-h="${esc(c.hanzi)}"${isVHard(c.hanzi) ? ' aria-description="bardzo trudny"' : ''}>
    <span class="hz">${esc(c.hanzi)}</span><span class="py">${esc(c.pinyin)}</span>${g.html}
  </button>`;
};

const header = (title, right = '') => `<header class="top"><h1>${title}</h1><div class="top-actions">${right}</div></header>`;

// ——— Seria: lampiony zapalają się dzień po dniu ———
const dayWord = (n) => (n === 1 ? 'dzień' : 'dni');
const isF = (id) => id === 'asia'; // forma czasownika (zapaliła / zapalił)

// Lampion (wspólny kształt): współrzędne lokalne, początek na środku zawieszenia.
// lit = zapalony: różowy korpus, jasne wnętrze i poświata; zgaszony: ciemny obrys.
function lampion(x, y, sc, lit, i, { saved = false, ign = false } = {}) {
  // Kolory przez klasy i zmienne CSS (--lamp*), żeby lampiony zmieniały się wraz z motywem; stan świecenia to klasa .lit.
  // saved = dzień uratowany przez drugą osobę (nefrytowy, nieruchomy); ign = dziś zapalony, gra raz animację zapalania.
  const glow = lit ? `<circle class="lamp-halo" cx="0" cy="21" r="24" fill="url(#${saved ? 'jadeGlow' : 'lampGlow'})" style="--d:${(i * 0.37).toFixed(2)}s"/>` : '';
  const body = lit
    ? '<ellipse class="lp-body" cx="0" cy="18" rx="11" ry="12"/><ellipse class="lp-hi" cx="0" cy="18" rx="6.2" ry="8.4" opacity=".9"/>'
    : '<ellipse class="lp-off" cx="0" cy="18" rx="11" ry="12" stroke-width="1.2"/>';
  return `<g transform="translate(${x} ${y}) scale(${sc})"><g class="lamp${lit ? ' lit' : ''}${lit && saved ? ' saved' : ''}${lit && ign ? ' ign' : ''}" style="--d:${(i * 0.45).toFixed(2)}s">
    ${glow}
    <path class="lp-cap-s" d="M0 -6V3" stroke-width="1" fill="none"/>
    ${body}
    <path class="lp-rib" d="M0 6V30M-6.2 7Q-9.8 18-6.2 29M6.2 7Q9.8 18 6.2 29" stroke-width=".9" fill="none"/>
    <rect class="lp-cap" x="-6" y="3" width="12" height="3.2" rx="1.2"/><rect class="lp-cap" x="-5" y="29.5" width="10" height="3.2" rx="1.2"/>
    <path class="lp-tassel" d="M0 32.7V39" stroke-width="1.1"/><circle class="lp-bead" cx="0" cy="40" r="1.5"/>${lit && ign ? igniteFX() : ''}
  </g></g>`;
}

// Zapalenie lampionu jak świecy: jasny rdzeń rośnie od środka, błysk, fala światła, promienie i drobinki (raz dziennie).
let igN = 0;
function igniteFX() {
  const id = `igf${++igN}`;
  const rays = Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2 + 0.2;
    return `<path class="ig-ray" d="M${(Math.cos(a) * 9).toFixed(1)} ${(18 + Math.sin(a) * 9).toFixed(1)}L${(Math.cos(a) * 30).toFixed(1)} ${(18 + Math.sin(a) * 30).toFixed(1)}" pathLength="1"/>`;
  }).join('');
  const dots = Array.from({ length: 12 }, (_, k) => {
    const a = (k / 12) * Math.PI * 2 + (k % 3) * 0.35, d = 16 + ((k * 7) % 13);
    return `<circle class="ig-p" cx="0" cy="18" r="${(1 + (k % 3) * 0.45).toFixed(2)}" style="--x:${(Math.cos(a) * d).toFixed(1)}px;--y:${(Math.sin(a) * d + 4).toFixed(1)}px"/>`;
  }).join('');
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".35" stop-color="#fffbe8" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <ellipse class="ig-core" cx="0" cy="18" rx="9" ry="10"/>${rays}${dots}
    <circle class="ig-ring" cx="0" cy="18" r="24"/><circle class="ig-flash" cx="0" cy="18" r="30" fill="url(#${id})"/>`;
}

// Animacja zapalania gra raz dziennie dla każdego dzisiejszego lampionu (na tym urządzeniu): lampion dostaje .ign,
// a app.js dopisuje .go i zapisuje „widziane”, dopiero gdy Start jest naprawdę na ekranie.
const IGN_KEY = 'bothanzi:ign';
export function igniteSeen() { try { return JSON.parse(localStorage.getItem(IGN_KEY)) || {}; } catch { return {}; } }
export function markIgnited(keys) {
  const m = igniteSeen();
  const today = dayStamp();
  for (const k of keys) m[k] = today;
  try { localStorage.setItem(IGN_KEY, JSON.stringify(m)); } catch { /* ignoruj */ }
}
const ignKey = (where, id) => `${currentId()}:${where}:${id}`;
const shouldIgnite = (where, id) => dayLitOf(id, 0) && igniteSeen()[ignKey(where, id)] !== dayStamp();

// Girlanda: dwa sznury na całą szerokość kafla, w lekkiej perspektywie (patrzymy w górę wzdłuż ulicy, punkt zbiegu pod kafelkiem).
// Sznur 1 (dni 1–7) jest bliżej, sznur 2 (dni 8–14) dalej, więc jest odrobinę węższy, niżej i z mniejszymi lampionami.
// Sznur rozciąga się z kontenerem (SVG bez proporcji), lampiony mają stały rozmiar w px i stoją w procentach szerokości.
// Zapalone lampiony to dni serii, ciemne to cel na kolejne dni. Od 14 dni dochodzą migoczące iskry.
const PER = 7, G = 1.12, VPX = 52, VPY = 472, Y0 = 5, A0 = 54;
const GARLAND_H1 = 62, GARLAND_H2 = 102;
export const garlandHeight = (days) => (days > 7 ? GARLAND_H2 : GARLAND_H1);

function rowGeom(r) {
  const sd = Math.pow(G, -r);
  const y = VPY - (VPY - Y0) * sd;
  return { y, sag: 9 * sd, sc: 0.92 * sd, xAt: (u) => VPX + (50 - VPX + u * A0) * sd };
}

function garlandHTML(days) {
  const h = garlandHeight(days);
  // Zapalony lampion g (od najstarszego) to dzień end − (L − 1 − g); end = dziś albo wczoraj.
  const me = currentId();
  const L = Math.min(days, 2 * PER);
  const end = me && dayLitOf(me, 0) ? 0 : -1;
  const ign = me && end === 0 && shouldIgnite('g', me);
  const meta = (g) => (g >= L || !me ? {} : { saved: Boolean(savedDayOf(me, end - (L - 1 - g))), ign: ign && g === L - 1 });
  const rows = [{ r: 0, lit: Math.min(days, PER) }];
  if (days > 7) rows.push({ r: 1, lit: Math.min(days - 7, PER) });
  let cords = '', lamps = '';
  for (const row of rows.slice().reverse()) { // dalszy sznur najpierw, żeby bliższy go zasłaniał
    const { y, sag, sc, xAt } = rowGeom(row.r);
    cords += `<path class="cord" d="M${xAt(-1).toFixed(2)} ${y.toFixed(1)}Q${xAt(0).toFixed(2)} ${(y + 2 * sag).toFixed(1)} ${xAt(1).toFixed(2)} ${y.toFixed(1)}" fill="none" vector-effect="non-scaling-stroke"/>`;
    for (let k = 0; k < PER; k++) {
      const t = (k + 0.5 + (row.r % 2) * 0.5) / (PER + (row.r % 2 ? 1 : 0));
      const ly = y + 2 * sag * t * (1 - t) + 1;
      const w = 28 * sc;
      const m = meta(row.r * PER + k);
      lamps += `<svg class="lamp-box"${m.ign ? ` data-ign="${ignKey('g', me)}"` : ''} style="left:${xAt(t * 2 - 1).toFixed(2)}%;top:${(ly - 8 * sc).toFixed(1)}px;width:${w.toFixed(1)}px;height:${(52 * sc).toFixed(1)}px;margin-left:${(-w / 2).toFixed(1)}px" viewBox="-14 -8 28 52" overflow="visible">${lampion(0, 0, 1, k < row.lit, row.r * PER + k, m)}</svg>`;
    }
  }
  const sparks = days >= 14 ? Array.from({ length: 9 }, (_, i) =>
    `<i class="ember" style="--x:${(4 + ((i * 53) % 92)).toFixed(0)}%;--y:${(14 + ((i * 37) % 70)).toFixed(0)}%;--d:${((i * 0.41) % 2.4).toFixed(2)}s"></i>`).join('') : '';
  return `<div class="garland" aria-hidden="true" style="height:${h}px">
    <svg class="cord-svg" viewBox="0 0 100 ${h}" preserveAspectRatio="none" overflow="visible">
      <defs><radialGradient id="lampGlow"><stop class="s-glow" offset="0" stop-opacity=".62"/><stop class="s-glow" offset="1" stop-opacity="0"/></radialGradient>
        <radialGradient id="jadeGlow"><stop offset="0" stop-color="#9fdcbf" stop-opacity=".6"/><stop offset="1" stop-color="#9fdcbf" stop-opacity="0"/></radialGradient></defs>
      ${cords}
    </svg>${lamps}${sparks}
  </div>`;
}

// Stan rozwinięcia sekcji „Kalendarz i statystyki” (domyślnie zwinięta; pamiętany do końca sesji).
let statsOpen = false;
export const setStatsOpen = (v) => { statsOpen = v; };

function streakTile(days, doneToday) {
  const tier = days === 0 ? 0 : days < 3 ? 1 : days < 7 ? 2 : days < 14 ? 3 : 4;
  const sv = !doneToday && currentId() ? savedDayOf(currentId(), 0) : null;
  const note = days === 0
    ? 'Zrób dziś jedną powtórkę, żeby zapalić pierwszy lampion.'
    : doneToday ? 'Dzisiejsza powtórka zaliczona.'
      : sv ? `Dzisiejszy lampion ${isF(sv.from) ? 'zapaliła' : 'zapalił'} ${esc(profileInfo(sv.from).name)}. Seria bezpieczna.` : 'Ćwicz dziś, żeby nie zgasł lampion.';
  return `<section class="streak-card${statsOpen ? ' is-open' : ''}" data-tier="${tier}" aria-label="Seria i statystyki nauki">
    <div class="streak" data-tier="${tier}" style="--gh:${garlandHeight(days)}px" role="group" aria-label="Seria: ${days} ${dayWord(days)}">
      ${garlandHTML(days)}
      <div class="streak-text"><b>${days}</b><span>${dayWord(days)} serii</span><small>${note}</small></div>
    </div>
    <button class="streak-toggle" type="button" data-act="toggle-stats" aria-expanded="${statsOpen}" aria-controls="streak-more">
      <span>Kalendarz i statystyki</span>
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
    <div class="streak-more" id="streak-more"><div class="streak-more-in"${statsOpen ? '' : ' inert'}>
      ${calendarHTML()}
      ${overallHTML()}
    </div></div>
  </section>`;
}

// ——— Kalendarz nauki (jak na GitHubie) i statystyki ogółem ———
const plural = (n, one, few, many) => (n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
export const cardsWord = (n) => `${n} ${plural(n, 'karta', 'karty', 'kart')}`;

export function fmtTime(ms) {
  const min = Math.round(ms / 60000);
  if (ms > 0 && min < 1) return '<1 min';
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${String(m).padStart(2, '0')} min` : `${h} h`;
}

const WEEKS = 18;
const MONTHS = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
const level = (r) => (r === 0 ? 0 : r < 5 ? 1 : r < 15 ? 2 : r < 30 ? 3 : 4);

// Opis dnia pod kalendarzem; offset 0 = dziś.
export function dayDetail(key) {
  const d = dayStats(key);
  const [y, m, dd] = key.split('-').map(Number);
  const label = key === dayStamp()
    ? 'Dziś'
    : new Date(y, m - 1, dd).toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'short' });
  return d.r || d.t
    ? `<b>${label}</b>: ${cardsWord(d.r)}${d.t ? `, ${fmtTime(d.t)}` : ''}`
    : `<b>${label}</b>: bez nauki`;
}

function calendarHTML() {
  const today = dayStamp();
  const dow = (new Date().getDay() + 6) % 7; // poniedziałek = 0
  const cols = [];
  let prevMonth = -1;
  for (let c = 0; c < WEEKS; c++) {
    const mondayKey = dayStamp((c - (WEEKS - 1)) * 7 - dow);
    const month = Number(mondayKey.slice(5, 7)) - 1;
    cols.push(month !== prevMonth ? `<span class="cal-m" style="grid-column:${c + 2}">${MONTHS[month]}</span>` : '');
    prevMonth = month;
  }
  const cells = [];
  for (let r = 0; r < 7; r++) {
    cells.push(`<span class="cal-w">${['Pn', '', 'Śr', '', 'Pt', '', ''][r]}</span>`);
    for (let c = 0; c < WEEKS; c++) {
      const off = (c - (WEEKS - 1)) * 7 + (r - dow);
      if (off > 0) { cells.push('<i class="cal-c future"></i>'); continue; }
      const key = dayStamp(off);
      const d = dayStats(key);
      cells.push(`<button type="button" class="cal-c l${level(d.r)}${key === today ? ' today sel' : ''}" data-act="cal-day" data-d="${key}" aria-label="${key}: ${cardsWord(d.r)}"></button>`);
    }
  }
  return `<div class="cal" role="group" aria-label="Kalendarz nauki">
    <div class="cal-months cal-cols" aria-hidden="true">${cols.join('')}</div>
    <div class="cal-grid cal-cols">${cells.join('')}</div>
    <p class="cal-detail" aria-live="polite">${dayDetail(today)}</p>
    <p class="cal-legend" aria-hidden="true"><span>mniej</span><i class="cal-c l0"></i><i class="cal-c l1"></i><i class="cal-c l2"></i><i class="cal-c l3"></i><i class="cal-c l4"></i><span>więcej</span></p>
  </div>`;
}

function overallHTML() {
  const o = overallStats();
  const retention = o.g ? `${Math.round((o.ok / o.g) * 100)}%` : '—';
  const item = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
  return `<div class="overall" role="group" aria-label="Ogółem">
    <h3>Ogółem</h3>
    <div class="overall-grid">
      ${item(fmtTime(o.t), 'czas nauki')}
      ${item(o.days, plural(o.days, 'dzień nauki', 'dni nauki', 'dni nauki'))}
      ${item(retention, 'retencja')}
      ${item(o.r, plural(o.r, 'powtórka', 'powtórki', 'powtórek'))}
    </div>
    <p class="overall-note">Retencja to odsetek poprawnych odpowiedzi w powtórkach i quizach.</p>
  </div>`;
}

// ——— Start: postęp, seria i poziomy HSK z listą wszystkich znaków ———
export function nextLearnLevel() {
  return LEVELS.find((l) => CHARS.some((c) => c.hsk === l.n && !isKnown(c.hanzi)))?.n ?? null;
}

// Zawartość listy rozwijanej poziomu (renderowana dopiero po otwarciu): znane znaki na różowo.
export function tierBodyHTML(n) {
  const list = CHARS.filter((c) => c.hsk === n);
  const todo = list.filter((c) => !isKnown(c.hanzi)).length;
  return `<div class="grid">${list.map((c) => tile(c)).join('')}</div>
    ${todo
      ? `<div class="btn-row"><button class="btn small" type="button" data-act="learn-open" data-lv="${n}">Ucz się nieznanych (${todo})</button></div>`
      : '<p class="hint">Wszystkie znaki z tego poziomu są już znane.</p>'}`;
}

// ——— Odznaki w dolnej części obrazka na Starcie (tylko zdobyte) i karta podsumowania ———
function heroBadgesHTML() {
  backfillBadges();
  const list = earnedBadges();
  if (!list.length) return '';
  return `<div class="hero-badges" role="group" aria-label="Zdobyte odznaki">${list.map((b) => `<button class="hb-badge" type="button" data-act="badge-open" data-id="${b.id}" aria-label="Odznaka: ${b.name}">${b.svg}</button>`).join('')}</div>`;
}
export function badgeSheetView(id) {
  const b = BADGE[id];
  const got = state.badges?.[id];
  const when = got ? new Date(got.at).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet sheet-badge" role="dialog" aria-modal="true" aria-label="Odznaka: ${b.name}">
      <div class="grab" aria-hidden="true"></div>
      <div class="badge-big">${b.svg}</div>
      <h2>${b.name}</h2>
      <p class="muted">${b.how}</p>
      <p class="badge-story">${b.story}</p>
      ${got ? `<p class="badge-when">Zdobyta: ${when}</p>` : ''}
      <div class="btn-col"><button class="btn" type="button" data-act="close-sheet">Zamknij</button></div>
    </section>`;
}
function recapCardHTML() {
  const list = availableRecaps();
  if (!list.length) return '';
  list.forEach((r) => awardWeek(r)); // odznaki tygodnia i miesiąca przyznawane, gdy podsumowanie jest gotowe
  return list.map((r) => {
    const seen = recapSeen(r);
    const label = r.kind === 'week' ? 'Twój tydzień jest gotowy' : 'Twój miesiąc jest gotowy';
    return `<button class="recap-card${seen ? ' seen' : ''}" type="button" data-act="recap-open" data-key="${r.key}">
      <span class="recap-ic" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="recap-t"><b>${label}</b><span>${seen ? 'Obejrzyj jeszcze raz' : 'Podsumowanie w kilku slajdach'}</span></span>
      <span class="recap-go" aria-hidden="true">›</span></button>`;
  }).join('');
}

// ——— Koło ratunkowe ———
const lifering = '<span class="lifering" aria-hidden="true"></span>';
function lifelineCardHTML() {
  if (hintSentToday()) return '';
  const s = stuckPeer();
  if (!s) return '';
  return `<section class="chal-card life"><div class="chal-ic">${lifering}</div>
    <div class="chal-t"><b>${nameOf(s.to)} utknął(-ęła) na <span class="life-hz" lang="zh">${esc(s.h)}</span></b><span>${s.n} błędy z rzędu. Podrzucisz wskazówkę?</span></div>
    <button class="btn primary chal-go" type="button" data-act="hint-open" data-to="${s.to}" data-h="${esc(s.h)}">Pomóż</button></section>`;
}
const HINT_TEMPLATES = [['Skojarzenie: ', 'Skojarzenie'], ['Zdanie: ', 'Zdanie przykładowe'], ['Części: ', 'Rozbij na części']];
export function hintSheetView(to, h) {
  const c = BY_HANZI.get(h);
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <form class="sheet sheet-hint" id="hint-form" data-to="${to}" data-h="${esc(h)}" role="dialog" aria-modal="true" aria-label="Wskazówka dla: ${nameOf(to)}">
      <div class="grab" aria-hidden="true"></div>
      <h2>${lifering}Wskazówka dla: ${nameOf(to)}</h2>
      <div class="hint-char"><span lang="zh">${esc(h)}</span><span><b>${esc(c?.pinyin || '')}</b><small>${esc(c?.pl || '')}</small></span></div>
      <div class="chips" role="group" aria-label="Szablony">${HINT_TEMPLATES.map(([t, l]) => `<button class="chip" type="button" data-act="hint-tpl" data-t="${esc(t)}">${l}</button>`).join('')}</div>
      <label class="hint-l">Twoja wskazówka (do 80 znaków)
        <textarea id="hint-text" name="text" maxlength="80" rows="3" placeholder="np. jiào jak w 睡觉, jué jak w 觉得" required></textarea></label>
      <p class="muted hint-n" id="hint-n">0 / 80</p>
      <div class="btn-col"><button class="btn primary" type="submit">Wyślij wskazówkę</button><button class="btn" type="button" data-act="close-sheet">Anuluj</button></div>
    </form>`;
}
// Złota karteczka w quizie pisemnym (zamiast podpowiedzi ze zdaniem): pokazuje się po dotknięciu.
// Przycisk i karteczka osobno: w quizie pisemnym obok przycisku „Podpowiedź: zdanie” (oba dostępne).
function lifeHintBtnHTML(c) {
  const x = !c.word && activeHint(c.hanzi);
  return x ? `<button class="mhint-btn life-btn" type="button" data-act="life-hint" data-id="${esc(x.id)}">${ICONS.bulb}Wskazówka od: ${nameOf(x.from)}</button>` : '';
}
function lifeNoteHTML(c) {
  const x = !c.word && activeHint(c.hanzi);
  return x ? `<p class="life-note" id="life-note" hidden><b>Wskazówka od: ${nameOf(x.from)}</b> ${esc(x.text)}</p>` : '';
}
export const flashHintHTML = (c) => {
  const x = !c.word && !c.key?.startsWith('c:') && activeHint(c.hanzi);
  return x ? `<p class="life-note"><b>Wskazówka od: ${nameOf(x.from)}</b> ${esc(x.text)}</p>` : '';
};

// ——— Wyzwanie dnia: czerwona koperta 红包 ———
export const CHALLENGE_MODES = [['text', 'Pisemny'], ['listen', 'Ze słuchu'], ['write', 'Pisanie']];
const MODE_NAME = Object.fromEntries(CHALLENGE_MODES);
const hongbao = (cls = '') => `<span class="hongbao ${cls}" aria-hidden="true"><i class="hb-flap"></i><b class="hb-seal">福</b></span>`;
const nameOf = (id) => esc(profileInfo(id).name);

function challengeCardHTML() {
  const me = currentId();
  const peers = PROFILE_IDS.filter((id) => id !== me);
  if (!peers.length) return '';
  const pend = pendingChallenge();
  if (pend) {
    return `<section class="chal-card${pend.hard ? ' gold' : ''}"><div class="chal-ic">${hongbao(`wiggle${pend.hard ? ' gold' : ''}`)}</div>
      <div class="chal-t"><b>${pend.hard ? 'Trudne wyzwanie' : 'Wyzwanie'} od: ${nameOf(pend.from)}</b><span>Czeka na Twoją odpowiedź</span></div>
      <button class="btn primary chal-go" type="button" data-act="challenge-open">Otwórz</button></section>`;
  }
  const last = lastSent();
  if (sentToday() && last) {
    const st = !last.done ? `<span>Wysłane <b lang="zh">${esc(last.h)}</b> · czeka na odpowiedź</span>`
      : `<span class="${last.ok ? 'chal-ok' : 'chal-bad'}">${nameOf(last.to)}: <b lang="zh">${esc(last.h)}</b> ${last.ok ? 'dobrze ✓' : last.ok === null ? 'pominięte' : 'źle ✗'}</span>`;
    return `<section class="chal-card done"><div class="chal-ic">${hongbao()}</div>
      <div class="chal-t"><b>Wyzwanie dnia: ${nameOf(last.to)}</b>${st}<small>Kolejne jutro</small></div></section>`;
  }
  const to = peers[0];
  const n = Object.keys(peerState(to).known || {}).length;
  const prev = last?.done ? `<small class="${last.ok ? 'chal-ok' : 'chal-bad'}">Ostatnio ${nameOf(last.to)}: <b lang="zh">${esc(last.h)}</b> ${last.ok ? 'dobrze ✓' : last.ok === null ? 'pominięte' : 'źle ✗'}</small>` : '';
  return `<section class="chal-card"><div class="chal-ic">${hongbao(n ? 'wiggle' : '')}</div>
    <div class="chal-t"><b>Wyzwanie dnia</b><span>${n ? `Sprawdź, czy ${nameOf(to)} pamięta jeden znak` : `${nameOf(to)} nie ma jeszcze znanych znaków`}</span>${prev}</div>
    ${n ? `<button class="btn primary chal-go" type="button" data-act="challenge-pick" data-to="${to}">Wyślij</button>` : ''}</section>`;
}

// ——— Trudne wyzwanie: złota koperta z obrysem postępu (ładunek dobrych odpowiedzi) ———
// Mała złota koperta: obrys = postęp, w pieczęci jedna kłódka (po odblokowaniu 難).
const goldEnvelope = (pct, ready, cls = '') => `<span class="genv${ready ? ' ready' : ''} ${cls}" aria-hidden="true">
    <i class="genv-flap"></i>
    <svg viewBox="-4 -4 46 58"><rect class="genv-track" x="0" y="0" width="38" height="50" rx="6"/><rect class="genv-perim" x="0" y="0" width="38" height="50" rx="6" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${(100 - pct).toFixed(1)}"/></svg>
    <b class="genv-seal">${ready ? '難' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'}</b></span>`;

export function hardChallengeCardHTML(animate = false) {
  const me = currentId();
  const to = PROFILE_IDS.find((id) => id !== me);
  if (!to) return '';
  const n = charge();
  const ready = hardReady();
  const pct = Math.max(0, Math.min(100, (n / HARD_COST) * 100)); // przy ujemnym ładunku (po wydatkach) pasek pusty
  const last = lastSent(true);
  const prev = last ? (!last.done ? `<small>Ostatnie: <b lang="zh">${esc(last.h)}</b> · czeka na odpowiedź</small>`
    : `<small class="${last.ok ? 'chal-ok' : 'chal-bad'}">Ostatnie: ${nameOf(last.to)} <b lang="zh">${esc(last.h)}</b> ${last.ok ? 'dobrze ✓' : last.ok === null ? 'pominięte' : 'źle ✗'}</small>`) : '';
  const hardN = (peerState(to).hard || []).filter((h) => BY_HANZI.has(h)).length;
  if (!ready) {
    return `<section class="chal-card gold locked"><div class="chal-ic">${goldEnvelope(pct, false)}</div>
      <div class="chal-t"><b>Trudne wyzwanie</b><span><b class="num">${Math.min(n, HARD_COST)}</b> / ${HARD_COST} dobrych odpowiedzi w quizach</span>
      <span class="gbar" role="progressbar" aria-label="Postęp do trudnego wyzwania" aria-valuemin="0" aria-valuemax="${HARD_COST}" aria-valuenow="${Math.min(n, HARD_COST)}"><i style="width:${pct.toFixed(1)}%"></i></span>${prev}</div></section>`;
  }
  return `<section class="chal-card gold ready${animate ? ' unlocking' : ''}"><div class="chal-ic">${goldEnvelope(100, true, animate ? 'pop' : '')}</div>
    <div class="chal-t"><b>Trudne wyzwanie odblokowane</b><span>${hardN ? `Wybierz znak z trudnych: ${nameOf(to)}` : `${nameOf(to)} nie ma trudnych znaków`}</span>${prev}</div>
    ${hardN ? `<button class="btn primary chal-go gold-btn" type="button" data-act="challenge-pick" data-to="${to}" data-hard="1">Wyślij</button>` : ''}
    ${animate ? `<span class="unlock-burst" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="--a:${i * 30}deg"></i>`).join('')}</span>` : ''}</section>`;
}

// Arkusz wyboru: znane (albo trudne — przy trudnym wyzwaniu) znaki odbiorcy; bardzo trudne na karmazynowo, opanowane na złoto.
export function challengeSheetView(to, sel, mode, hard = false) {
  const p = peerState(to) || {};
  const vh = new Set(p.vhard || []);
  const hs = new Set(p.hard || []);
  const list = CHARS.filter((c) => (hard ? hs.has(c.hanzi) : p.known?.[c.hanzi]));
  const tiles = list.map((c) => {
    const m = (p.okRun?.[c.hanzi] || 0) >= MASTER_RUN;
    // Kolejność ważności: bardzo trudny > trudny (tylko przy zwykłym wyzwaniu; w trudnym wszystkie są trudne) > opanowany.
    const hd = !hard && hs.has(c.hanzi);
    const cls = vh.has(c.hanzi) ? ' c-vhard' : hd ? ' c-hard' : m ? ' c-master' : '';
    return `<button class="tile chal-tile${cls}${sel === c.hanzi ? ' sel' : ''}" type="button" data-act="challenge-sel" data-h="${esc(c.hanzi)}" aria-pressed="${sel === c.hanzi}"
      aria-label="${esc(c.hanzi)} ${esc(c.pinyin)}${vh.has(c.hanzi) ? ', bardzo trudny' : hd ? ', trudny' : m ? ', opanowany' : ''}"><span class="hz" lang="zh">${esc(c.hanzi)}</span><span class="py">${esc(c.pinyin)}</span></button>`;
  }).join('');
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet sheet-chal${hard ? ' gold' : ''}" role="dialog" aria-modal="true" aria-label="${hard ? 'Trudne wyzwanie' : 'Wyzwanie'} dla: ${nameOf(to)}">
      <div class="grab" aria-hidden="true"></div>
      <h2>${hard ? goldEnvelope(100, true) : hongbao()}${hard ? 'Trudne wyzwanie' : 'Wyzwanie'} dla: ${nameOf(to)}</h2>
      <p class="muted">${hard ? 'Wybierz jeden z jej/jego trudnych znaków' : 'Wybierz jeden z jej/jego znanych znaków'} i sposób odpytania. Dobra odpowiedź przybliża opanowanie, zła je zeruje, a znak wraca w najbliższym ćwiczeniu.</p>
      <div class="chips" role="group" aria-label="Sposób odpytania">${CHALLENGE_MODES.map(([m, l]) => chip(l, mode === m, 'challenge-mode', `data-m="${m}"`)).join('')}</div>
      <p class="chal-legend"><i class="lg-vh"></i>bardzo trudne ${hard ? '' : '<i class="lg-h"></i>trudne '}<i class="lg-m"></i>opanowane</p>
      <div class="grid chal-grid">${tiles}</div>
      <div class="btn-col">
        <button class="btn primary" type="button" data-act="challenge-send" ${sel ? '' : 'disabled'}>${sel ? `Wyślij <span lang="zh">${esc(sel)}</span> · ${MODE_NAME[mode]}` : 'Wybierz znak'}</button>
        <button class="btn" type="button" data-act="close-sheet">Anuluj</button>
      </div>
    </section>`;
}

// Ekran otwarcia koperty (pełny ekran, nie do zamknięcia). Znaku nie pokazujemy (byłby podpowiedzią przy słuchu i pisaniu).
export function challengeIntroView(c) {
  return `<div class="chal-intro${c.hard ? ' gold' : ''}">
      <p class="chal-from">${c.hard ? 'Trudne wyzwanie' : 'Wyzwanie'} od: ${nameOf(c.from)}</p>
      <div class="chal-stage run">
        <div class="chal-card-in"><span class="q">?</span><small>${MODE_NAME[c.mode] || ''}</small></div>
        <div class="chal-env"></div><div class="chal-flap"></div><b class="chal-seal">${c.hard ? '難' : '福'}</b>
        ${[[-90, -70], [85, -80], [-110, 10], [105, 0], [0, -115], [-50, -110], [55, -108], [-120, -40], [118, -45]].map(([x, y]) => `<i class="chal-sp" style="--x:${x}px;--y:${y}px"></i>`).join('')}
      </div>
      <div class="chal-start"><button class="btn primary" type="button" data-act="challenge-start">Odpowiedz</button></div>
    </div>`;
}

// Wynik: złota karta, która po chwili sama odlatuje z podmuchem wiatru (z płatkami / złotym pyłem); dotknięcie zamyka od razu.
export function challengeDoneView(c, ok) {
  const x = BY_HANZI.get(c.h);
  const bits = Array.from({ length: 16 }, () => `<i class="blow-bit" style="left:${(30 + Math.random() * 40).toFixed(0)}%;top:${(30 + Math.random() * 40).toFixed(0)}%;--x:${(120 + Math.random() * 200).toFixed(0)}px;--y:${(Math.random() * 160 - 80).toFixed(0)}px;--d:${(Math.random() * 0.25).toFixed(2)}s"></i>`).join('');
  return `<div class="chal-intro chal-done${c.hard ? ' gold' : ''}" data-act="challenge-close" role="status" aria-live="polite">
      <p class="chal-from">${c.hard ? 'Trudne wyzwanie' : 'Wyzwanie'} od: ${nameOf(c.from)}</p>
      <div class="chal-blow">
        <div class="chal-result ${ok ? 'ok' : 'bad'}"><span class="hz" lang="zh">${esc(c.h)}</span>
          ${x ? `<span class="res-py">${esc(x.pinyin)} · ${esc(x.pl.split(/[;,]/)[0])}</span>` : ''}
          <b>${ok ? 'Dobrze!' : 'Tym razem nie'}</b>
          <small>${ok ? 'Znak przybliża się do opanowania.' : 'Opanowanie wyzerowane. Znak wróci w najbliższym ćwiczeniu.'}</small></div>
        ${bits}
      </div>
      <span></span>
    </div>`;
}

export function homeView(ui) {
  const recapHTML = recapCardHTML(); // najpierw: przyznaje odznaki tygodnia, żeby od razu były w obrazku
  const known = knownCount();
  const total = CHARS.length;
  const r = rankInfo(known);
  const due = dueCount();
  const st = streak();
  const next = nextLearnLevel();

  const ctas = [
    due > 0 ? `<button class="btn primary" data-act="study-due">Powtórka na dziś (${due > DUE_CAP ? `${DUE_CAP} z ${due}` : due})</button>` : '',
    next ? `<button class="btn${due > 0 ? '' : ' primary'}" data-act="learn-open" data-lv="${next}">Ucz się nowych znaków</button>` : '',
  ].join('');

  const levels = LEVELS.map((lv) => {
    const all = CHARS.filter((c) => c.hsk === lv.n).length;
    if (!all) return '';
    const k = knownCount(lv.n);
    const open = ui.openTiers.has(lv.n);
    return `<details class="tier" data-lv="${lv.n}" ${open ? 'open' : ''}>
      <summary>
        <span class="tier-head"><b>${lv.label}</b><span class="tier-count">${k}/${all}</span><span class="chev">${ICONS.chevron}</span></span>
        <span class="bar${k === all ? ' full' : ''}" role="progressbar" aria-label="${lv.label}" aria-valuemin="0" aria-valuemax="${all}" aria-valuenow="${k}"><i style="width:${(k / all) * 100}%"></i></span>
      </summary>
      <div class="tier-body">${open ? tierBodyHTML(lv.n) : ''}</div>
    </details>`;
  }).join('');

  return `
    <h1 class="sr-only">BotHanzi</h1>
    <section class="hero">
      ${forestSVG(known)}
      <div class="hero-text">
        <p class="hero-rank">${r.name}</p>
        <p class="hero-sub">${known} z ${total} znaków</p>
        <div class="bar on-dark" role="progressbar" aria-label="Postęp do kolejnej rangi" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(r.pct)}"><i style="width:${r.pct}%"></i></div>
        <p class="hero-next">${r.next ? `${r.left} do rangi „${r.next}”` : 'Najwyższa ranga osiągnięta'}</p>
      </div>
      ${heroBadgesHTML()}
      ${heroNotesBtn()}
    </section>
    ${recapHTML}
    ${ctas ? `<div class="cta-row">${ctas}</div>` : ''}
    ${weeklyCardHTML()}
    ${weekCardHTML()}
    <section class="stats" aria-label="Statystyki">
      <div class="stat"><b>${known}</b><span>znane</span></div>
      <div class="stat"><b>${due}</b><span>do powtórki</span></div>
    </section>
    ${streakTile(st, Boolean(state.activity[dayStamp()]))}
    ${challengeCardHTML()}
    <div id="hard-chal">${hardChallengeCardHTML()}</div>
    ${lifelineCardHTML()}
    <section>
      <h2>Poziomy HSK</h2>
      <div class="levels">${levels}</div>
    </section>`;
}

// ——— Znane ———
export const QUIZ_SIZES = ['10', '30', '50', 'custom'];
export const NEWEST_SIZES = ['10', 'custom']; // przy włączonym zegarze „Najnowsze”

// Zegar „Najnowsze” w rogu panelu ćwiczeń (włączony = quiz bierze ostatnio dodane znaki).
const newestBtn = (on, act, what) => `<button class="newest-btn${on ? ' on' : ''}" type="button" data-act="${act}" aria-pressed="${on}"
    aria-label="${on ? `Odpytuj z najnowszych ${what}. Wyłącz, by losować` : `Odpytuj tylko z najnowszych ${what}`}">${ICONS.clock}<span>Najnowsze</span></button>`;
// Ikona sortowania obok lupy: przełącza kolejność listy (wg HSK ↔ od najnowszych).
const sortBtn = (on, act) => `<button class="icon-btn${on ? ' on' : ''}" type="button" data-act="${act}" aria-pressed="${on}"
    aria-label="${on ? 'Sortowanie: od najnowszych. Przełącz na kolejność HSK' : 'Sortuj od najnowszych'}" title="${on ? 'Od najnowszych' : 'Wg HSK'}">${ICONS.sort}</button>`;
export const QUIZ_MODES = [['text', 'Pisemny'], ['listen', 'Ze słuchu'], ['write', 'Pisanie'], ...(canRecord ? [['speak', 'Wymowa']] : [])];
const QUIZ_START = { text: 'Zacznij quiz', listen: 'Zacznij słuchanie', write: 'Zacznij pisanie', speak: 'Zacznij wymowę' };
const LISTEN_CHIPS = [['mix', 'Mieszane'], ['py', 'Pinyin'], ['hz', 'Znak'], ['pl', 'Znaczenie']];

export function quizCount(ui) {
  const kc = knownCount();
  if (!kc) return 0;
  if (ui.quizSize === 'custom') return Math.min(kc, Math.max(1, parseInt(ui.quizCustom, 10) || 1));
  return Math.min(kc, Number(ui.quizSize));
}

export function knownGridHTML(ui) {
  let list = ui.knownQuery.trim()
    ? search(ui.knownQuery).filter((c) => isKnown(c.hanzi))
    : CHARS.filter((c) => isKnown(c.hanzi));
  if (ui.knownLevel) list = list.filter((c) => c.hsk === ui.knownLevel);
  if (ui.knownSort === 'new') list = [...list].sort((a, b) => knownAt(b.hanzi) - knownAt(a.hanzi));
  if (!list.length) {
    return `<div class="empty small"><p>${ui.knownQuery.trim() ? `Wśród znanych nie ma wyników dla „${esc(ui.knownQuery)}”.` : 'Brak znanych znaków na tym poziomie.'}</p></div>`;
  }
  return `<div class="grid">${list.map((c) => tile(c)).join('')}</div>`;
}

// ——— Słowa (przełącznik Znaki / Słowa w Znanych i Trudnych) ———
const segHTML = (tab, act, nChars, nWords) => `<div class="seg" role="tablist" aria-label="Znaki czy słowa">
    <button type="button" role="tab" class="seg-b" data-act="${act}" data-t="chars" aria-selected="${tab !== 'words'}">Znaki <span>${nChars}</span></button>
    <button type="button" role="tab" class="seg-b" data-act="${act}" data-t="words" aria-selected="${tab === 'words'}">Słowa <span>${nWords}</span></button></div>`;

const meaning1 = (x) => x.pl.split(/[;,]/)[0].trim();
// Kafelek słowa: złota ramka = opanowane, różowy = trudne.
const wordTile = (x) => `<button class="tile wtile${isHardWord(x.w) ? ' is-hard' : ` is-known${isWordMastered(x.w) ? ' is-mastered' : ''}`}" type="button" data-act="open-word" data-w="${esc(x.w)}">
    <span class="hz" lang="zh">${esc(x.w)}</span><span class="py">${esc(x.pinyin)}</span><span class="wm">${esc(meaning1(x))}</span></button>`;

const WORD_QUIZ_MODES = [['text', 'Pisemny'], ['listen', 'Ze słuchu'], ['sentence', 'Zdania'], ['iplus', 'Nowe słowo w zdaniu'], ...(canRecord ? [['speak', 'Wymowa']] : [])];
const WORD_QUIZ_START = { text: 'Zacznij quiz', listen: 'Zacznij słuchanie', sentence: 'Zacznij zdania', iplus: 'Zacznij', speak: 'Zacznij wymowę' };
export function wQuizCount(ui) {
  const n = ui.wQuizMode === 'sentence' ? readableSentences().length : ui.wQuizMode === 'iplus' ? iPlusSentences().length : unlockedWords().length;
  if (!n) return 0;
  const k = ui.wQuizSize === 'custom' ? Math.max(1, parseInt(ui.wQuizCustom, 10) || 1) : Number(ui.wQuizSize);
  return Math.min(n, k);
}

function filterWords(list, ui) {
  if (ui.wordQuery.trim()) { const hit = new Set(searchWords(ui.wordQuery, 2000).map((x) => x.w)); list = list.filter((x) => hit.has(x.w)); }
  if (ui.wordLevel) list = list.filter((x) => x.hsk === ui.wordLevel);
  return list;
}

export function knownWordsGridHTML(ui) {
  let list = filterWords(unlockedWords(), ui);
  if (ui.wordSort === 'new') list = [...list].sort((a, b) => unlockedAt(b) - unlockedAt(a));
  if (!list.length) return `<div class="empty small"><p>${ui.wordQuery.trim() ? `Wśród Twoich słów nie ma wyników dla „${esc(ui.wordQuery)}”.` : 'Brak słów na tym poziomie.'}</p></div>`;
  return `<div class="grid wgrid">${list.map(wordTile).join('')}</div>`;
}

export function hardWordsGridHTML(ui) {
  let list = filterWords(hardWordList(), ui);
  if (ui.wordSort === 'new') list = [...list].sort((a, b) => hardWordAt(b.w) - hardWordAt(a.w));
  if (!list.length) return `<div class="empty small"><p>${ui.wordQuery.trim() ? `Wśród trudnych słów nie ma wyników dla „${esc(ui.wordQuery)}”.` : 'Brak trudnych słów na tym poziomie.'}</p></div>`;
  return `<div class="grid wgrid">${list.map(wordTile).join('')}</div>`;
}

// „Prawie odblokowane”: brakujący znak na złoto; dotknięcie otwiera słowo.
function almostHTML() {
  const list = almostWords(12);
  if (!list.length) return '';
  return `<section class="almost" aria-label="Prawie odblokowane słowa"><h3 class="res-h">Prawie odblokowane</h3>
    <p class="muted">Brakuje jednego znaku (na złoto). Naucz się go, a słowo trafi do listy.</p>
    <div class="almost-list">${list.map((x) => `<button class="almost-w" type="button" data-act="open-word" data-w="${esc(x.w)}" aria-label="${esc(x.w)}, brakuje znaku ${esc(x.miss)}">
      <span lang="zh">${[...x.w].map((ch) => (ch === x.miss ? `<b>${esc(ch)}</b>` : esc(ch))).join('')}</span><small>${esc(meaning1(x))}</small></button>`).join('')}</div></section>`;
}

const wordLevelChips = (list, ui) => {
  const lv = [1, 2, 3].filter((n) => list.some((x) => x.hsk === n));
  return `<div class="chips" role="group" aria-label="Filtr poziomu">${[chip('Wszystkie', !ui.wordLevel, 'word-level', 'data-lv="0"'),
    ...lv.map((n) => chip(`HSK ${n}`, ui.wordLevel === n, 'word-level', `data-lv="${n}"`))].join('')}</div>`;
};
const wordTools = (ui, has) => (has ? `<button class="icon-btn${ui.wordSearchOpen ? ' on' : ''}" type="button" data-act="word-search" aria-pressed="${ui.wordSearchOpen}" aria-label="Szukaj wśród słów">${ICONS.search}</button>${sortBtn(ui.wordSort === 'new', 'word-sort')}` : '');
const wordSearchBox = (ui) => (ui.wordSearchOpen ? `<div class="searchbox inline">${ICONS.search}
      <input id="wq" type="search" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false"
        placeholder="Szukaj wśród słów" value="${esc(ui.wordQuery)}" aria-label="Szukaj wśród słów"></div>` : '');

function knownWordsView(ui) {
  const list = unlockedWords();
  const n = list.length;
  const seg = segHTML('words', 'known-tab', knownCount(), n);
  if (!n) {
    return `${header('Znane słowa')}${seg}
      <div class="empty small"><p>Żadne słowo HSK 1–3 nie składa się jeszcze wyłącznie z Twoich znanych znaków. Poznawaj kolejne znaki, a słowa odblokują się same.</p></div>
      ${almostHTML()}`;
  }
  const sizeChips = (ui.wNewest ? NEWEST_SIZES : QUIZ_SIZES).map((k) => chip(k === 'custom' ? 'Własna' : k, ui.wQuizSize === k, 'wquiz-size', `data-n="${k}"`)).join('');
  return `${header('Znane słowa', `<span class="count">${n}</span>${wordTools(ui, true)}`)}
    ${seg}
    ${wordSearchBox(ui)}
    <section class="panel quiz-setup">
      <h2>Odpytaj się</h2>${newestBtn(Boolean(ui.wNewest), 'wquiz-newest', 'słów')}
      <div class="chips" role="group" aria-label="Rodzaj quizu">${WORD_QUIZ_MODES.map(([m, l]) => chip(l, ui.wQuizMode === m, 'wquiz-mode', `data-m="${m}"`)).join('')}</div>
      ${ui.wQuizMode === 'listen' ? `<div class="chips" role="group" aria-label="Rodzaj pytań">${LISTEN_CHIPS.map(([m, l]) => chip(m === 'hz' ? 'Słowo' : l, ui.listenType === m, 'listen-type', `data-m="${m}"`)).join('')}</div>` : ''}
      ${ui.wQuizMode === 'sentence' ? `<p class="muted sq-info">${readableSentences().length ? `Zdania tylko z Twoich znanych znaków: ${readableSentences().length}. Ułóż zdanie z klocków albo przetłumacz je na polski.` : 'Jeszcze żadne zdanie z bazy nie składa się wyłącznie z Twoich znanych znaków. Poznawaj kolejne znaki.'}</p>` : ''}
      ${ui.wQuizMode === 'iplus' ? `<p class="muted sq-info">${iPlusSentences().length ? `Zdania, w których znasz wszystko poza jednym nowym słowem: ${iPlusSentences().length}. Zgadnij jego znaczenie z kontekstu.` : 'Na razie nie ma zdań z dokładnie jednym nowym słowem. Poznawaj kolejne znaki.'}</p>` : ''}
      <div class="chips" role="group" aria-label="Liczba pytań w quizie">${sizeChips}</div>
      ${ui.wQuizSize === 'custom' ? `<label class="num">Liczba słów (1–${n})
        <input id="wquiz-n" type="number" inputmode="numeric" min="1" max="${n}" value="${esc(ui.wQuizCustom)}"></label>` : ''}
      <div class="btn-row"><button class="btn primary" type="button" data-act="start-wquiz">${WORD_QUIZ_START[ui.wQuizMode] || 'Zacznij quiz'} (${wQuizCount(ui)}${ui.wNewest ? ' najnowszych' : ''})</button></div>
    </section>
    ${wordLevelChips(list, ui)}
    <div id="word-grid">${knownWordsGridHTML(ui)}</div>
    ${almostHTML()}`;
}

export function knownView(ui) {
  if (ui.knownTab === 'words' && knownCount()) return knownWordsView(ui);
  const kc = knownCount();
  const levels = LEVELS.filter((l) => knownCount(l.n) > 0);
  const chips = [chip('Wszystkie', !ui.knownLevel, 'known-level', 'data-lv="0"'),
    ...levels.map((l) => chip(l.label, ui.knownLevel === l.n, 'known-level', `data-lv="${l.n}"`))].join('');

  if (!kc) {
    return `${header('Znane znaki')}
      <div class="empty"><p>Tu pojawią się znaki, które już znasz.</p><a class="btn" href="#/home">Wróć na Start</a></div>`;
  }

  const sizeChips = (ui.quizNewest ? NEWEST_SIZES : QUIZ_SIZES).map((n) =>
    chip(n === 'custom' ? 'Własna' : n, ui.quizSize === n, 'quiz-size', `data-n="${n}"`)).join('');

  const lupa = `<button class="icon-btn${ui.knownSearchOpen ? ' on' : ''}" type="button" data-act="known-search" aria-pressed="${ui.knownSearchOpen}" aria-label="Szukaj wśród znanych">${ICONS.search}</button>${sortBtn(ui.knownSort === 'new', 'known-sort')}`;

  return `${header('Znane znaki', `<span class="count">${kc}</span>${lupa}`)}
    ${segHTML('chars', 'known-tab', kc, unlockedWords().length)}
    ${ui.knownSearchOpen ? `<div class="searchbox inline">${ICONS.search}
      <input id="kq" type="search" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false"
        placeholder="Szukaj wśród znanych" value="${esc(ui.knownQuery)}" aria-label="Szukaj wśród znanych znaków"></div>` : ''}
    <section class="panel quiz-setup">
      <h2>Odpytaj się</h2>${newestBtn(Boolean(ui.quizNewest), 'quiz-newest', 'znanych')}
      <div class="chips" role="group" aria-label="Rodzaj quizu">${QUIZ_MODES.map(([m, l]) => chip(l, ui.quizMode === m, 'quiz-mode', `data-m="${m}"`)).join('')}</div>
      ${ui.quizMode === 'listen' ? `<div class="chips" role="group" aria-label="Rodzaj pytań">${LISTEN_CHIPS.map(([m, l]) => chip(l, ui.listenType === m, 'listen-type', `data-m="${m}"`)).join('')}</div>` : ''}
      <div class="chips" role="group" aria-label="Liczba znaków w quizie">${sizeChips}</div>
      ${ui.quizSize === 'custom' ? `<label class="num">Liczba znaków (1–${kc})
        <input id="quiz-n" type="number" inputmode="numeric" min="1" max="${kc}" value="${esc(ui.quizCustom)}"></label>` : ''}
      <div class="btn-row"><button class="btn primary" type="button" data-act="start-quiz">${QUIZ_START[ui.quizMode]} (${quizCount(ui)}${ui.quizNewest ? ' najnowszych' : ''})</button></div>
    </section>
    <div class="chips" role="group" aria-label="Filtr poziomu">${chips}</div>
    <div id="known-grid">${knownGridHTML(ui)}</div>`;
}

// ——— Trudne: znaki oznaczone jako trudne (jak „Znane”), ćwiczenie fiszkami i własne fiszki ———
export function hardGridHTML(ui) {
  let list = ui.hardQuery.trim()
    ? search(ui.hardQuery).filter((c) => isHard(c.hanzi))
    : CHARS.filter((c) => isHard(c.hanzi));
  if (ui.hardLevel) list = list.filter((c) => c.hsk === ui.hardLevel);
  if (ui.hardSort === 'new') list = [...list].sort((a, b) => hardAt(b.hanzi) - hardAt(a.hanzi));
  else list = [...list.filter((c) => isVHard(c.hanzi)), ...list.filter((c) => !isVHard(c.hanzi))]; // bardzo trudne na początku
  if (!list.length) {
    return `<div class="empty small"><p>${ui.hardQuery.trim() ? `Wśród trudnych nie ma wyników dla „${esc(ui.hardQuery)}”.` : 'Brak trudnych znaków na tym poziomie.'}</p></div>`;
  }
  return `<div class="grid">${list.map((c) => tile(c)).join('')}</div>`;
}

export const HARD_MODES = [['cards', 'Fiszki'], ['text', 'Pisemny'], ['listen', 'Ze słuchu'], ['write', 'Pisanie']];
// Liczba kart w ćwiczeniu trudnych: Wszystkie / 10 / 30 / 50 / Własna (jak w „Odpytaj się”).
export const HARD_SIZES = ['all', '10', '30', '50', 'custom'];
const HARD_NEWEST_SIZES = ['10', 'custom'];
export function hardCap(ui, n) {
  if (!n || ui.hardSize === 'all') return n;
  const k = ui.hardSize === 'custom' ? Math.max(1, parseInt(ui.hardCustom, 10) || 1) : Number(ui.hardSize);
  return Math.min(n, k);
}
export const hardLabel = (ui, vh, n) => `${vh ? 'Ćwicz b. trudne' : 'Ćwicz trudne'} (${hardCap(ui, n)}${ui.hardNewest && !vh ? ' najnowszych' : ''})`;
const VHARD_START = { cards: 'Ćwicz b. trudne', text: 'Ćwicz b. trudne', listen: 'Ćwicz b. trudne', write: 'Ćwicz b. trudne' };
const HARD_START = { cards: 'Ćwicz trudne', text: 'Ćwicz trudne', listen: 'Ćwicz trudne', write: 'Ćwicz trudne' }; // tryb widać na chipie

// Przyciski importu od pozostałych profili (tylko gdy mają znaki, których nie masz).
function importBtns() {
  return peersOf().map((id) => {
    const n = importCount(id);
    if (!n) return '';
    const name = esc(profileInfo(id).name);
    return `<button class="btn" type="button" data-act="import-open" data-p="${id}" aria-label="Importuj znaki od profilu ${name} (${n})">${ICONS.users}Od: ${name} (${n})</button>`;
  }).join('');
}

// Arkusz importu: dwie grupy (trudne / znane u drugiej osoby). `off` = znaki pominięte tylko w tym imporcie.
export function importSheetView(pid, off) {
  const { hard, known } = importCandidates(pid);
  const name = esc(profileInfo(pid).name);
  const group = (key, label, list) => {
    if (!list.length) return '';
    const on = list.filter((c) => !off.has(c.hanzi)).length;
    const st = on === list.length ? 'all' : on ? 'some' : 'none';
    return `<section class="imp-group">
      <button class="imp-head" type="button" data-act="import-group" data-g="${key}" aria-pressed="${st === 'none' ? 'false' : st === 'all' ? 'true' : 'mixed'}">
        <span class="imp-cb ${st}" aria-hidden="true">${st === 'all' ? ICONS.check : st === 'some' ? '<i></i>' : ''}</span>${label} <span class="muted">${on}/${list.length}</span></button>
      <div class="grid imp-grid">${list.map((c) => `<button class="tile imp-tile${off.has(c.hanzi) ? ' off' : ''}" type="button" data-act="import-toggle" data-h="${esc(c.hanzi)}" aria-pressed="${!off.has(c.hanzi)}" aria-label="${esc(c.hanzi)} ${esc(c.pinyin)}, ${esc(c.pl)}">
        <span class="hz" lang="zh">${esc(c.hanzi)}</span><span class="py">${esc(c.pinyin)}</span></button>`).join('')}</div>
    </section>`;
  };
  const n = [...hard, ...known].filter((c) => !off.has(c.hanzi)).length;
  const body = hard.length + known.length
    ? `${group('hard', 'Trudne', hard)}${group('known', 'Znane', known)}`
    : '<p class="muted">Nie ma nic nowego do zaimportowania.</p>';
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet sheet-import" role="dialog" aria-modal="true" aria-label="Import znaków od profilu ${name}">
      <div class="grab" aria-hidden="true"></div>
      <h2>${avatarHTML(pid, 'sm')}Znaki od: ${name}</h2>
      <p class="muted">Tych znaków nie masz ani w znanych, ani w trudnych. Dotknij znak, żeby go pominąć. Pominięte pojawią się znowu przy następnym imporcie.</p>
      ${body}
      <div class="btn-col">
        <button class="btn primary" type="button" data-act="import-go" ${n ? '' : 'disabled'}>${n ? `Dodaj ${n} do trudnych` : 'Nic nie wybrano'}</button>
        <button class="btn" type="button" data-act="close-sheet">Anuluj</button>
      </div>
    </section>`;
}

const HARD_WORD_MODES = [['cards', 'Fiszki'], ['text', 'Pisemny'], ['listen', 'Ze słuchu']];
export const whCap = (ui, n) => {
  if (!n || ui.whSize === 'all') return n;
  const k = ui.whSize === 'custom' ? Math.max(1, parseInt(ui.whCustom, 10) || 1) : Number(ui.whSize);
  return Math.min(n, k);
};

function hardWordsView(ui) {
  const list = hardWordList();
  const n = list.length;
  const seg = segHTML('words', 'hard-tab', CHARS.filter((c) => isHard(c.hanzi)).length, n);
  const mode = ui.whMode || 'cards';
  const sizes = (ui.whNewest ? HARD_NEWEST_SIZES : HARD_SIZES).map((k) => chip(k === 'all' ? 'Wszystkie' : k === 'custom' ? 'Własna' : k, ui.whSize === k, 'wh-size', `data-n="${k}"`)).join('');
  return `${header('Trudne słowa', `<span class="count">${n}</span>${wordTools(ui, n > 0)}`)}
    ${seg}
    ${n ? wordSearchBox(ui) : ''}
    <section class="panel quiz-setup">
      <h2>Ćwicz trudne</h2>${newestBtn(Boolean(ui.whNewest), 'wh-newest', 'trudnych słów')}
      <div class="chips" role="group" aria-label="Rodzaj ćwiczenia">${HARD_WORD_MODES.map(([m, l]) => chip(l, mode === m, 'wh-mode', `data-m="${m}"`)).join('')}</div>
      ${mode === 'listen' ? `<div class="chips" role="group" aria-label="Rodzaj pytań">${LISTEN_CHIPS.map(([m, l]) => chip(m === 'hz' ? 'Słowo' : l, ui.listenType === m, 'listen-type', `data-m="${m}"`)).join('')}</div>` : ''}
      <div class="chips" role="group" aria-label="Liczba słów">${sizes}</div>
      ${ui.whSize === 'custom' ? `<label class="num">Liczba słów (1–${n})
        <input id="wh-n" type="number" inputmode="numeric" min="1" max="${n}" value="${esc(ui.whCustom)}"></label>` : ''}
      <div class="btn-row"><button class="btn primary" type="button" data-act="study-hard-words" ${n ? '' : 'disabled'}>${n ? `Ćwicz trudne (${whCap(ui, n)}${ui.whNewest ? ' najnowszych' : ''})` : 'Brak trudnych słów'}</button></div>
    </section>
    ${n ? `${wordLevelChips(list, ui)}<div id="word-grid">${hardWordsGridHTML(ui)}</div>`
      : '<div class="empty small"><p>Tu pojawią się słowa, które sprawiają Ci kłopot. Otwórz słowo i wybierz „Dodaj do trudnych”.</p></div>'}`;
}

// ——— Szuflada (☰): pełna lista sekcji; na dole zostają 3 zakładki szybkiego dostępu ———
const DRAWER = [['home', 'Start'], ['known', 'Znane'], ['hard', 'Trudne'], null, ['topics', 'Tematy'], ['grammar', 'Gramatyka'], ['books', 'Książki'], ['sentences', 'Zdania']];
export function drawerHTML(active, fresh = {}) {
  return `<div class="drawer-scrim" data-act="drawer-close"></div>
    <nav class="drawer-panel" aria-label="Wszystkie sekcje">
      <p class="drawer-h">BotHanzi</p>
      ${DRAWER.map((x) => (x ? `<a class="drawer-it${x[0] === active ? ' on' : ''}" href="#/${x[0]}" ${x[0] === active ? 'aria-current="page"' : ''}>${ICONS[x[0]]}<span>${x[1]}</span>${fresh[x[0]] ? '<small>nowe</small>' : ''}</a>` : '<i class="drawer-sep" aria-hidden="true"></i>')).join('')}
    </nav>`;
}

// ——— Zdania: polski → chiński, znane / trudne / nowe ———
// Zdanie po chińsku w schemacie A: znane zwykłe, trudne różowe, nowe wyszarzone; każde słowo da się tapnąć.
// Z pinyinem (py): pod każdym znakiem jego sylaba; przy trudnych różowa, przy znanych i nowych szara.
export function zhMarkHTML(zh, key, tip = -1, py = false) {
  const out = [];
  splitZh(zh).forEach((x, i) => {
    // Interpunkcja trzyma się poprzedniego słowa, żeby „。” nie spadał sam do nowej linii.
    if (x.p) { const p = `<span class="zx-p">${esc(x.t)}</span>`; if (out.length) out[out.length - 1] = `<span class="zx-g">${out[out.length - 1]}${p}</span>`; else out.push(p); return; }
    const inner = py ? (() => { const s = charPys(x.t); return [...x.t].map((h, k) => `<span class="zx-c"><span class="zx-h">${esc(h)}</span><small>${esc(s[k] || '')}</small></span>`).join(''); })() : esc(x.t);
    out.push(`<button class="zx-w ${x.s}${i === tip ? ' on' : ''}" type="button" data-act="zx-tip" data-k="${esc(key)}" data-i="${i}" lang="zh">${inner}</button>`);
  });
  return out.join('');
}
function zxTipHTML(zh, i) {
  const x = splitZh(zh)[i];
  if (!x || x.p) return '';
  const info = wordInfo(x.t);
  const st = { k: 'znasz', h: 'trudne', n: 'nowe' }[x.s];
  const open = info.inDb ? `<button class="btn" type="button" data-act="${info.word ? 'open-word' : 'open'}" data-w="${esc(x.t)}" data-h="${esc(x.t)}">Karta</button>` : '';
  const chars = !info.inDb && [...x.t].length > 1 ? `<p class="zx-tchars">${[...x.t].map((h) => { const c = BY_HANZI.get(h) || BY_WORD.get(h); return c ? `<button class="zx-tc" type="button" data-act="${BY_HANZI.has(h) ? 'open' : 'open-word'}" data-h="${esc(h)}" data-w="${esc(h)}"><span lang="zh">${esc(h)}</span> ${esc((c.pinyin || '').split(/[;,]/)[0])}</button>` : `<span class="zx-tc off"><span lang="zh">${esc(h)}</span></span>`; }).join('')}</p>` : '';
  return `<div class="zx-tip"><button class="zx-tx" type="button" data-act="zx-tip-close" aria-label="Zamknij wyjaśnienie">✕</button><p class="zx-th"><b lang="zh">${esc(x.t)}</b> <span>${esc(info.py)}</span><i class="zx-st ${x.s}">${st}</i>${speakBtn(x.t)}</p>
    <p class="zx-tpl">${info.pl ? esc(info.pl.split(/[;,]/).slice(0, 3).join(', ')) : 'Tego słowa nie ma jeszcze w bazie.'}</p>${chars}
    <div class="zx-tb">${open}${info.inDb && x.s !== 'h' ? `<button class="btn" type="button" data-act="zx-hard" data-w="${esc(x.t)}">Do trudnych</button>` : ''}</div></div>`;
}
export function sentencesView(ui, SX, list) {
  const res = SX.zh ? `<section class="zx-res" aria-live="polite">
      <p class="zx-pl">${esc(SX.pl)}</p>
      <p class="zx-zh${SX.py ? ' py' : ''}">${zhMarkHTML(SX.zh, 'cur', SX.tipK === 'cur' ? SX.tip : -1, SX.py)}</p>
      <div class="zx-row"><button class="chip${SX.py ? ' on' : ''}" type="button" data-act="zx-py">Pinyin</button>${speakBtn(SX.zh)}${micBtn(SX.zh)}<span class="zx-leg"><i class="k"></i>znasz <i class="h"></i>trudne <i class="n"></i>nowe</span></div>
      ${SX.tipK === 'cur' ? zxTipHTML(SX.zh, SX.tip) : ''}
      ${SX.saved ? '<p class="muted zx-ok">Zapisane w Twoich zdaniach.</p>' : '<button class="btn primary zx-save" type="button" data-act="zx-save">Zapisz zdanie</button>'}
    </section>` : '';
  const cards = list.map((x) => {
    const n = newCount(x.zh);
    const hd = splitZh(x.zh).filter((y) => !y.p && y.s === 'h').length;
    return `<article class="zx-card"><p class="zx-zh sm${SX.py ? ' py' : ''}">${zhMarkHTML(x.zh, x.id, SX.tipK === x.id ? SX.tip : -1, SX.py)}</p><p class="zx-pl">${esc(x.pl)}</p>
      ${SX.tipK === x.id ? zxTipHTML(x.zh, SX.tip) : ''}
      <div class="zx-meta">${n ? `<span><b>${n}</b> ${n === 1 ? 'nowe słowo' : n < 5 ? 'nowe słowa' : 'nowych słów'}${hd ? ` · ${hd} w trudnych` : ''}</span>` : hd ? `<span>${hd} w trudnych, reszta znana</span>` : '<span>Wszystko znasz ✓</span>'}
        <span class="zx-acts">${speakBtn(x.zh)}${micBtn(x.zh)}${n ? `<button class="chip" type="button" data-act="zx-learn" data-id="${esc(x.id)}">Dodaj do nauki</button>` : ''}<button class="chip zx-del" type="button" data-act="zx-del" data-id="${esc(x.id)}" aria-label="Usuń zdanie">✕</button></span></div></article>`;
  }).join('');
  return `<section class="page zx-page">
    <h1 class="t-h">Zdania</h1>
    <div class="chips zx-dir" role="group" aria-label="Kierunek tłumaczenia"><button class="chip${SX.dir !== 'PL' ? ' on' : ''}" type="button" data-act="zx-dir" data-d="ZH">Polski → chiński</button><button class="chip${SX.dir === 'PL' ? ' on' : ''}" type="button" data-act="zx-dir" data-d="PL">Chiński → polski</button></div>
    <p class="muted zx-intro">${SX.dir === 'PL' ? 'Wklej albo sfotografuj chiński tekst (np. wiadomość): przetłumaczę go na polski i pokażę, które słowa już znasz.' : 'Napisz albo sfotografuj polskie zdanie: przetłumaczę je na chiński i pokażę, które słowa już znasz.'}</p>
    ${canTranslate() ? '' : '<p class="muted">Tłumacz nie jest skonfigurowany (docs/TLUMACZ.md).</p>'}
    <form id="zx-form" class="zx-form">
      <textarea name="pl" rows="2" maxlength="500" placeholder="${SX.dir === 'PL' ? '我可以用卡付钱吗？' : 'Czy mogę zapłacić kartą?'}" aria-label="${SX.dir === 'PL' ? 'Tekst po chińsku' : 'Zdanie po polsku'}" ${SX.dir === 'PL' ? 'lang="zh"' : ''}>${esc(SX.input || '')}</textarea>
      <div class="zx-fb"><label class="btn zx-cam" aria-label="Zdjęcie tekstu">${ICONS.camera}<span>Zdjęcie</span><input type="file" accept="image/*" capture="environment" data-act="zx-photo" hidden></label>
        <button class="btn primary" type="submit" ${SX.busy ? 'disabled' : ''}>${SX.busy ? 'Tłumaczę…' : 'Przetłumacz'}</button></div>
      ${SX.ocr ? `<p class="zx-ocr" role="status">${esc(SX.ocr.msg)} ${Math.round((SX.ocr.p || 0) * 100)}%<i style="width:${Math.round((SX.ocr.p || 0) * 100)}%"></i></p>` : ''}
      ${SX.err ? `<p class="zx-err" role="alert">${esc(SX.err)}</p>` : ''}
    </form>
    ${res}
    <div class="zx-lh"><h2 class="t-more">Moje zdania${list.length ? ` · ${list.length}` : ''}</h2>${list.length ? `<button class="chip${SX.py ? ' on' : ''}" type="button" data-act="zx-py" aria-pressed="${SX.py}">Pinyin</button>` : ''}</div>
    ${cards || '<div class="empty small"><p>Zapisane zdania pojawią się tutaj. Przy każdym zobaczysz, ile słów jest jeszcze nowych.</p></div>'}
  </section>`;
}

// ——— Tematy ———
const WEEK_PL = ['pon', 'wt', 'śr', 'czw', 'pt', 'sob', 'nd'];
const COLOR_HEX = { 红色: '#d8423a', 黄色: '#f2c94c', 蓝色: '#3b7dd8', 绿色: '#3faa6a', 白色: '#f4f1ea', 黑色: '#1a1a1a', 粉色: '#f59ec0', 紫色: '#8e5bc8', 灰色: '#8c8c8c', 橙色: '#f08a2c',
  深蓝色: '#1f3f8a', 藏青色: '#1b2440', 浅蓝色: '#9cc4f0', 天蓝色: '#5ab4ea', 深绿色: '#1f6b3e', 浅绿色: '#9fe0a8', 深红色: '#8e1f1f', 酒红色: '#6e1830',
  深灰色: '#4a4a4a', 浅灰色: '#cfcfcf', 浅粉色: '#fbd3e2', 深紫色: '#4b2470', 棕色: '#8a5a2b', 咖啡色: '#6f4a2e', 深棕色: '#4a2e18', 米色: '#e8dcc0',
  卡其色: '#b9a36a', 青绿色: '#2ec4b6', 橄榄绿: '#6b7a2e', 薄荷绿: '#a8e6cf', 金色: 'linear-gradient(135deg,#f7e08a,#c9a227 55%,#f2d36b)', 银色: 'linear-gradient(135deg,#f2f2f2,#a9a9a9 55%,#e0e0e0)',
  彩色: 'conic-gradient(#e74c3c,#f1c40f,#2ecc71,#3498db,#9b59b6,#e74c3c)', 深色: '#2a2a2a', 浅色: '#efeae0',
  粉红色: '#f4a6c0', 橘色: '#f28c28', 金黄色: '#f0b429', 雪白: '#ffffff', 漆黑: '#050505', 碧绿: '#13a87a', 紫红色: '#9b2c5e', 宝蓝色: '#1e4fd0',
  墨绿色: '#1c3b2e', 军绿色: '#4b5320', 咖色: '#7b5236', 奶白色: '#f8f1e0', 杏色: '#f2c9a0', 驼色: '#c19a6b', 香槟色: '#f1ddb1', 雾霾蓝: '#8fa3b8', 牛仔蓝: '#3e5f8a',
  透明: 'repeating-conic-gradient(#cfcfcf 0 25%, #ffffff 0 50%) 0 0/8px 8px' };
const NUM_AR = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
function tw(s, { cls = '', label = null, style = '', hz = null } = {}) {
  const { w, label: own } = splitTW(s);
  label ??= own;
  const e = entryOf(w);
  if (!e) return '';
  const on = topicUnlocked(w);
  const ex = !on && isExtraWord(w);
  return `<button class="tw${on ? '' : ex ? ' lock extra' : ' lock'}${MYTHIC.has(w) ? ' mythic' : ''}${cls ? ` ${cls}` : ''}" type="button" data-act="topic-word" data-w="${esc(w)}" ${style ? `style="${style}"` : ''} aria-label="${esc(w)}, ${esc(e.pl)}${on ? '' : ex ? ', słowo spoza listy znaków' : ', jeszcze nieodblokowane'}"><span class="tw-hz${[...(hz ?? w)].length >= 4 ? ' long' : ''}" lang="zh">${esc(hz ?? w)}</span><span class="tw-pl">${esc(label ?? e.pl.split(/[;,(]/)[0].trim())}</span></button>`;
}
// Reguła: chińskie fragmenty są klikalne (karta znaku/słowa) i mają pinyin obok.
function ruleSegs(run) {
  const out = [];
  for (let i = 0; i < run.length;) {
    let len = Math.min(6, run.length - i);
    while (len > 1 && !entryOf(run.slice(i, i + len))) len--;
    out.push(run.slice(i, i + len));
    i += len;
  }
  return out;
}
function richRule(html) {
  return html.replace(/<b>|<\/b>/g, '').replace(/\p{Script=Han}+/gu, (run) => ruleSegs(run).map((w) => {
    const e = entryOf(w);
    return e ? `<button class="rz" type="button" data-act="topic-word" data-w="${esc(w)}"><span lang="zh">${esc(w)}</span><small>${esc(e.pinyin)}</small></button>` : esc(w);
  }).join(''));
}
function topicBlock(b) {
  const ws = b.words;
  let body = '';
  if (b.kind === 'week') {
    const today = (new Date().getDay() + 6) % 7;
    body = `<div class="tl-week">${ws.map((w, i) => tw(w, { cls: i === today ? 'today' : '', label: WEEK_PL[i], hz: w.replace('星期', '') })).join('')}</div><p class="tl-note" lang="zh">星期 + …</p>`;
  } else if (b.kind === 'axis') {
    body = `<div class="tl-axis">${ws.map((w, i) => (i ? '<span class="tl-arr" aria-hidden="true">›</span>' : '') + tw(w, { cls: i === 2 ? 'today' : '' })).join('')}</div>`;
  } else if (b.kind === 'sun') {
    const pos = [[10, 64], [27, 30], [50, 9], [73, 30], [90, 64], [50, 90]];
    body = `<div class="tl-sun"><svg viewBox="0 0 300 150" aria-hidden="true"><path d="M12 132Q150 -18 288 132" fill="none" stroke="var(--sun-arc, rgba(242,196,90,.5))" stroke-width="3"/><circle cx="150" cy="44" r="10" fill="#f2c45a"/><path d="M4 133h292" stroke="currentColor" opacity=".25"/></svg>
      ${ws.map((w, i) => tw(w, { cls: 'abs', style: `left:${pos[i][0]}%;top:${pos[i][1]}%` })).join('')}</div>`;
  } else if (b.kind === 'months') {
    body = `<div class="tl-grid c4">${ws.map((w) => tw(w)).join('')}</div>`;
  } else if (b.kind === 'numbers') {
    body = `<div class="tl-grid c6">${ws.map((w, i) => tw(w, { label: NUM_AR[i] })).join('')}</div>`;
  } else if (b.kind === 'family') {
    const P = { 爷爷: [32, 8], 奶奶: [68, 8], 爸爸: [32, 34], 妈妈: [68, 34], 哥哥: [10, 62], 姐姐: [30, 62], 弟弟: [70, 62], 妹妹: [90, 62], 儿子: [36, 90], 女儿: [64, 90] };
    body = `<div class="tl-family"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M32 8H68M50 8V34M32 34H68M50 34V50M10 50H90M10 50V62M30 50V62M70 50V62M90 50V62M50 62V76M36 76H64M36 76V90M64 76V90" fill="none" stroke="currentColor" stroke-width=".5" opacity=".3" vector-effect="non-scaling-stroke"/></svg>
      <span class="tw me abs" style="left:50%;top:62%"><span class="tw-hz" lang="zh">我</span><span class="tw-pl">ja</span></span>
      ${ws.map((w) => (P[w] ? tw(w, { cls: 'abs', style: `left:${P[w][0]}%;top:${P[w][1]}%` }) : '')).join('')}</div>`;
  } else if (b.kind === 'cross') {
    const g = (a) => `<div class="tl-cross">${a.map((w) => (w ? (w === '·' ? '<span class="tl-dot" aria-hidden="true"></span>' : tw(w)) : '<span></span>')).join('')}</div>`;
    body = `<div class="tl-crosses">${g(['前', '上', '后', '左', '·', '右', '里', '下', '外'])}${g(['', '北', '', '西', '·', '东', '', '南', ''])}</div>`;
  } else if (b.kind === 'clock') {
    const ticks = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<line x1="${50 + Math.sin(a) * 40}" y1="${50 - Math.cos(a) * 40}" x2="${50 + Math.sin(a) * 44}" y2="${50 - Math.cos(a) * 44}" stroke="currentColor" stroke-width="${i % 3 ? 1 : 2.2}" opacity=".6"/>`; }).join('');
    body = `<div class="tl-clock"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/>${ticks}
      <line x1="50" y1="50" x2="${50 + Math.sin(Math.PI * 2 * 3.5 / 12) * 24}" y2="${50 - Math.cos(Math.PI * 2 * 3.5 / 12) * 24}" stroke="var(--tc)" stroke-width="4" stroke-linecap="round"/>
      <line x1="50" y1="50" x2="50" y2="86" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="50" cy="50" r="3" fill="var(--tc)"/></svg>
      <p class="tl-clock-t"><span lang="zh">三点半</span><small>sāndiǎnbàn · 3:30</small></p></div>
      <div class="tl-grid c4">${ws.map((w) => tw(w)).join('')}</div>`;
  } else if (b.kind === 'colors') {
    body = `<div class="tl-grid c${b.cols || 5}">${ws.map((s) => tw(s, { cls: 'sw', style: `--sw:${COLOR_HEX[splitTW(s).w] || '#888'}` })).join('')}</div>`;
  } else {
    body = `<div class="tl-grid c4">${ws.map((w) => tw(w)).join('')}</div>`;
  }
  return `<div class="t-blk${b.vulg ? ' t-vulg' : ''}">${b.more ? '<h3 class="t-more">Częste i trudniejsze</h3>' : b.vulg ? '<h3 class="t-more">Mocniej: potocznie i wulgarnie</h3>' : ''}${b.rule ? `<p class="t-rule">${richRule(b.rule)}</p>` : ''}${body}</div>`;
}
export function topicsView(ui) {
  const t = ui.topicId && BY_TOPIC.get(ui.topicId);
  if (t) {
    const p = topicProgress(t);
    return `<section class="topic" style="--tc:${t.color}">
      <a class="t-back" href="#/topics">${ICONS.back || '‹'} Tematy</a>
      <header class="t-head"><span class="t-ico" lang="zh">${esc(t.icon)}</span><div><h1>${esc(t.name)}</h1><p class="muted">${p.done} z ${p.total} słów odblokowanych${p.extra ? ` · +${p.extra} spoza listy` : ''}</p><div class="t-bar"><i style="width:${Math.round((p.done / (p.total || 1)) * 100)}%"></i></div></div></header>
      <p class="t-legend"><span><i class="lg on"></i>znasz wszystkie znaki</span><span><i class="lg off"></i>jeszcze nie znasz</span>${p.extra ? '<span><i class="lg ex"></i>spoza listy znaków</span>' : ''}<span><i class="lg now"></i>dziś</span></p>
      ${t.blocks.map(topicBlock).join('')}
      <p class="muted t-hint">Każde słowo możesz dotknąć: pokaże wymowę i tłumaczenie.${p.extra ? ' Słowa w kropkowanej ramce mają znaki spoza Twojej listy, więc nie odblokujesz ich nauką znaków: otwórz je i dodaj do trudnych, jeśli chcesz się ich uczyć.' : ''}</p>
      <div class="panel t-quiz"><h2>Quiz tematu</h2><p class="muted">${p.done >= 2 ? `Pytania z ${p.done} odblokowanych słów tego tematu.` : 'Poznaj co najmniej 2 słowa z tego tematu, żeby zrobić quiz.'}</p>
        <div class="btn-row"><button class="btn primary" type="button" data-act="topic-quiz" data-t="${t.id}" data-m="text" ${p.done >= 2 ? '' : 'disabled'}>Pisemny</button><button class="btn" type="button" data-act="topic-quiz" data-t="${t.id}" data-m="listen" ${p.done >= 2 ? '' : 'disabled'}>Ze słuchu</button></div></div>
    </section>`;
  }
  return `<section class="topics">
    <h1 class="t-title">Tematy</h1><p class="muted">Słowa pogrupowane po znaczeniu, z krótką regułą i ilustracją.</p>
    <div class="t-list">${TOPICS.map((x) => { const p = topicProgress(x); const pc = Math.round((p.done / (p.total || 1)) * 100); return `<a class="t-card" href="#/topics/${x.id}" style="--tc:${x.color}"><span class="t-ico" lang="zh">${esc(x.icon)}</span><span class="t-txt"><b>${esc(x.name)}</b><small>${p.done} / ${p.total}${pc === 100 ? ' · ukończony' : pc >= 80 ? ' · prawie!' : ''}</small><span class="t-bar"><i style="width:${pc}%"></i></span></span></a>`; }).join('')}</div>
  </section>`;
}

export function hardView(ui) {
  if (ui.hardTab === 'words') return hardWordsView(ui);
  const hardChars = CHARS.filter((c) => isHard(c.hanzi));
  const custom = customAsItems();
  const mode = ui.hardMode || 'cards';
  // fiszki: trudne + własne; pisemny: trudne + własne z pinyinem i znaczeniem; słuch/pisanie: tylko znaki z bazy
  const total = mode === 'cards' ? hardCount() : mode === 'text' ? hardTextDeck().length : hardCharDeck().length;
  const levels = LEVELS.filter((l) => hardChars.some((c) => c.hsk === l.n));
  const chips = [chip('Wszystkie', !ui.hardLevel, 'hard-level', 'data-lv="0"'),
    ...levels.map((l) => chip(l.label, ui.hardLevel === l.n, 'hard-level', `data-lv="${l.n}"`))].join('');
  const lupa = `<button class="icon-btn${ui.hardSearchOpen ? ' on' : ''}" type="button" data-act="hard-search" aria-pressed="${ui.hardSearchOpen}" aria-label="Szukaj wśród trudnych">${ICONS.search}</button>${sortBtn(ui.hardSort === 'new', 'hard-sort')}`;

  const customList = custom.map((c) => `<li class="row"><div class="row-main"><span class="hz-sm">${esc(c.hanzi)}</span><span><b>${esc(c.pinyin)}</b><small>${esc(c.pl || c.en)}</small></span></div>
      <button class="icon-btn" data-act="del-custom" data-id="${esc(c.key.slice(2))}" aria-label="Usuń fiszkę ${esc(c.hanzi)}">${ICONS.close}</button></li>`).join('');

  return `${header('Trudne znaki', `<span class="count">${hardChars.length}</span>${hardChars.length ? lupa : ''}`)}
    ${segHTML('chars', 'hard-tab', hardChars.length, hardWordList().length)}
    ${ui.hardSearchOpen && hardChars.length ? `<div class="searchbox inline">${ICONS.search}
      <input id="hq" type="search" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false"
        placeholder="Szukaj wśród trudnych" value="${esc(ui.hardQuery)}" aria-label="Szukaj wśród trudnych znaków"></div>` : ''}
    <section class="panel quiz-setup">
      <h2>Ćwicz trudne</h2>${newestBtn(Boolean(ui.hardNewest), 'hard-newest', 'trudnych')}
      <div class="chips" role="group" aria-label="Rodzaj ćwiczenia">${HARD_MODES.map(([m, l]) => chip(l, mode === m, 'hard-mode', `data-m="${m}"`)).join('')}</div>
      ${mode === 'listen' ? `<div class="chips" role="group" aria-label="Rodzaj pytań">${LISTEN_CHIPS.map(([m, l]) => chip(l, ui.listenType === m, 'listen-type', `data-m="${m}"`)).join('')}</div>` : ''}
      <div class="chips" role="group" aria-label="Liczba kart">${(ui.hardNewest ? HARD_NEWEST_SIZES : HARD_SIZES).map((n) => chip(n === 'all' ? 'Wszystkie' : n === 'custom' ? 'Własna' : n, ui.hardSize === n, 'hard-size', `data-n="${n}"`)).join('')}</div>
      ${ui.hardSize === 'custom' ? `<label class="num">Liczba kart (1–${total})
        <input id="hard-n" type="number" inputmode="numeric" min="1" max="${total}" value="${esc(ui.hardCustom)}"></label>` : ''}
      <div class="btn-row"><button class="btn primary" type="button" data-act="study-hard" ${total ? '' : 'disabled'}>${total ? hardLabel(ui, false, total) : 'Brak trudnych znaków'}</button>${vhardDeck().length ? `<button class="btn primary vh-btn" type="button" data-act="study-vhard">${hardLabel(ui, true, vhardDeck().length)}</button>` : ''}</div>
    </section>
    ${hardChars.length
      ? `<div class="chips" role="group" aria-label="Filtr poziomu">${chips}</div><div id="hard-grid">${hardGridHTML(ui)}</div>`
      : '<div class="empty small"><p>Tu pojawią się znaki, które sprawiają Ci kłopot. Otwórz dowolny znak i wybierz „Dodaj do trudnych”.</p></div>'}
    <section class="panel">
      <h2>Własne fiszki</h2>
      ${custom.length ? `<ul class="rows">${customList}</ul>` : ''}
      <div class="btn-row"><button class="btn" type="button" data-act="new-card">${ICONS.plus}Własna fiszka</button>${importBtns()}</div>
    </section>`;
}

// ——— „Ucz się nowych”: wybór liczby znaków (5 / 10 / 15 / własna) ———
export const LEARN_SIZES = ['5', '10', '15', 'custom'];

export function learnTodo(lv) { return CHARS.filter((c) => c.hsk === lv && !isKnown(c.hanzi)).length; }

export function learnCount(lv) {
  const todo = learnTodo(lv);
  const p = state.learnPref || { size: '10', custom: 12 };
  const n = p.size === 'custom' ? parseInt(p.custom, 10) || 1 : Number(p.size);
  return Math.min(todo, Math.max(1, n));
}

export function learnSheetView(lv) {
  const todo = learnTodo(lv);
  const p = state.learnPref || { size: '10', custom: 12 };
  const label = LEVELS.find((l) => l.n === lv)?.label || `HSK ${lv}`;
  const chips = LEARN_SIZES.map((n) => chip(n === 'custom' ? 'Własna' : n, p.size === n, 'learn-size', `data-n="${n}"`)).join('');
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet sheet-learn" role="dialog" aria-modal="true" aria-label="Ucz się nowych znaków">
      <div class="grab" aria-hidden="true"></div>
      <h2>Ucz się nowych znaków</h2>
      <p class="muted">${label}: zostało ${todo} ${plural(todo, 'nieznany znak', 'nieznane znaki', 'nieznanych znaków')}. Ile chcesz się teraz nauczyć?</p>
      <div class="chips learn-chips" role="group" aria-label="Liczba znaków">${chips}</div>
      ${p.size === 'custom' ? `<label class="num">Liczba znaków (1–${todo})
        <input id="learn-n" type="number" inputmode="numeric" min="1" max="${todo}" value="${esc(p.custom)}"></label>` : ''}
      <div class="btn-col">
        <button class="btn primary" type="button" id="learn-go" data-act="learn-go" data-lv="${lv}">Zacznij (${learnCount(lv)})</button>
        <button class="btn" type="button" data-act="close-sheet">Anuluj</button>
      </div>
    </section>`;
}

// ——— Wyniki wyszukiwania (panel pod górnym paskiem) ———
// Wiersz słowa: dotknięcie otwiera kartę słowa, osobny przycisk czyta słowo na głos.
export const wordRowHTML = (x) => `<li class="row"><button class="row-main" type="button" data-act="open-word" data-w="${esc(x.w)}">
    <span class="hz-w" lang="zh">${esc(x.w)}</span>
    <span><b>${esc(x.pinyin)}</b><small>${esc(x.pl)} · ${esc(x.en)}</small></span>
  </button>${speakBtn(x.w)}</li>`;

export function resultsHTML(list, query) {
  if (!query.trim()) return '';
  const words = searchWords(query);
  if (!list.length && !words.length) {
    return `<div class="empty small"><p>Brak wyników dla „${esc(query)}”. Spróbuj krótszej frazy albo innego języka.</p></div>`;
  }
  const n = list.length + words.length;
  const chars = list.length ? `<ul class="rows">${list.map((c) => `<li class="row"><button class="row-main" data-act="open" data-h="${esc(c.hanzi)}">
      <span class="hz-sm">${esc(c.hanzi)}</span>
      <span><b>${esc(c.pinyin)}</b><small>${esc(c.pl)} · ${esc(c.en)}</small></span>
      ${isKnown(c.hanzi) ? '<i class="dot" title="Znany"></i>' : ''}
    </button></li>`).join('')}</ul>` : '';
  const ws = words.length ? `<h3 class="res-h">Słowa (${words.length})</h3><ul class="rows">${words.map(wordRowHTML).join('')}</ul>` : '';
  return `<p class="muted count-line">${n} ${n === 1 ? 'wynik' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'wyniki' : 'wyników'}</p>${chars}${ws}`;
}

// Słowa zawierające znak (w karcie znaku).
export function wordsSectionHTML(hanzi) {
  const list = wordsWith(hanzi);
  if (!list.length) return '';
  return `<section class="words" aria-label="Słowa z tym znakiem"><h3 class="res-h">Słowa z tym znakiem</h3>
    <ul class="rows">${list.slice(0, 8).map(wordRowHTML).join('')}</ul>
    ${list.length > 8 ? `<p class="muted words-more">i ${list.length - 8} więcej: wpisz znak w wyszukiwarce</p>` : ''}</section>`;
}

// Sylaby słowa z zachowanymi znakami tonów (do kafelków znaków spoza listy): 小美 Xiǎoměi → ['xiǎo', 'měi'].
function sylMarked(w, py) {
  const low = String(py || '').toLowerCase();
  const list = wordSyllables(w, low);
  if (!list) return null;
  const groups = [];
  for (const ch of low.replace(/['’\s-]/g, '').normalize('NFD')) { if (/[\u0300-\u036f]/.test(ch) && groups.length) groups[groups.length - 1] += ch; else if (/[a-z]/.test(ch)) groups.push(ch); }
  let i = 0;
  return list.map(({ s }) => { const g = groups.slice(i, i + s.length).join('').normalize('NFC'); i += s.length; return g; });
}
export function wordSheetView(x) {
  const lv = LEVELS.find((l) => l.n === x.hsk);
  const sy = sylMarked(x.w, x.pinyin);
  const chars = [...new Set(x.w)].filter((h) => /\p{Script=Han}/u.test(h));
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet" role="dialog" aria-modal="true" aria-label="Słowo ${esc(x.w)}">
      <div class="grab" aria-hidden="true"></div>
      <p class="word-hz" lang="zh">${esc(x.w)}</p>
      <p class="sheet-py">${esc(x.pinyin)}${speakBtn(x.w)}${micBtn(x.w)}</p>
      <div class="sheet-meta"><p class="pill">${lv ? lv.label : 'Poza HSK'}</p>${isUnlocked(x) ? '<p class="pill pill-ok">odblokowane</p>' : ''}</div>
      ${isUnlocked(x) ? wordMasteryHTML(x.w) : ''}
      <dl class="meanings"><div><dt>Polski</dt><dd>${esc(x.pl)}</dd></div><div><dt>English</dt><dd>${esc(x.en)}</dd></div></dl>
      ${sentenceHTML(x.w)}
      <h3 class="res-h">Pisanie</h3>
      <figure class="word-strokes" data-w="${esc(x.w)}"></figure>
      ${chars.length > 1 ? `<h3 class="res-h">Znaki w tym słowie</h3>
      <div class="grid word-chars">${chars.map((h) => { const c = BY_HANZI.get(h); if (c) return tile(c);
        const e = BY_WORD.get(h); const py = e?.pinyin || sy?.[[...x.w].indexOf(h)] || '';
        return e ? `<button class="tile is-extra" type="button" data-act="book-word" data-w="${esc(h)}"><span class="hz">${esc(h)}</span><span class="py">${esc(py)}</span></button>`
          : `<div class="tile is-extra" title="Znak spoza listy znaków"><span class="hz">${esc(h)}</span><span class="py">${esc(py)}</span></div>`; }).join('')}</div>` : ''}
      <div class="btn-col">
        <button class="btn${isHardWord(x.w) ? '' : ' primary'}" type="button" data-act="toggle-hard-word" data-w="${esc(x.w)}">${isHardWord(x.w) ? 'Usuń z trudnych słów' : 'Dodaj do trudnych'}</button>
        <button class="btn" type="button" data-act="close-sheet">Zamknij</button>
      </div>
    </section>`;
}

// ——— Zdanie przykładowe: znak pogrubiony na różowo, nieznane znaki z bazy przyciemnione ———
// target = znak albo słowo (wtedy zdanie z wordSentence, a całe słowo jest wyróżnione).
export function sentenceHTML(target, st = [...target].length > 1 ? wordSentence(target) : (bestSentence(target) || wordSentence(target))) {
  if (!st) return '';
  let hasUnknown = false;
  const chars = [...st.zh];
  const tl = [...target].length;
  const hit = new Array(chars.length).fill(false);
  for (let i = 0; i + tl <= chars.length; i++) if (chars.slice(i, i + tl).join('') === target) for (let k = 0; k < tl; k++) hit[i + k] = true;
  const zh = chars.map((ch, i) => {
    if (hit[i]) return `<mark class="s-t">${esc(ch)}</mark>`;
    // Każdy znak z kartą da się kliknąć (szare = jeszcze nieznane).
    if (BY_HANZI.has(ch)) { const u = !isKnown(ch); if (u) hasUnknown = true; return `<button class="s-c${u ? ' s-u' : ''}" type="button" data-act="open" data-h="${esc(ch)}">${esc(ch)}</button>`; }
    if (BY_WORD.has(ch)) return `<button class="s-c" type="button" data-act="open-word" data-w="${esc(ch)}">${esc(ch)}</button>`;
    return esc(ch);
  }).join('');
  const on = state.showTr;
  return `<div class="sentence${on ? ' show-tr' : ''}">
    ${speakBtn(st.zh)}
    <button class="tr-btn" type="button" data-act="toggle-tr" aria-pressed="${on}" aria-label="Pokaż tłumaczenie zdania" title="Tłumaczenie">${ICONS.translate}</button>
    <p class="s-zh" lang="zh">${zh}</p>
    <p class="s-py">${esc(st.py)}</p>
    <p class="s-pl">${esc(st.pl)}</p>
    ${hasUnknown ? '<p class="s-note">Przyciemnione znaki jeszcze nie są znane. Dotknij znaku, żeby otworzyć jego kartę.</p>' : ''}
  </div>`;
}

// Przycisk wymowy (Web Speech API); bez obsługi syntezy mowy w ogóle się nie pokazuje.
export const speakBtn = (text) => (canSpeak
  ? `<button class="speak-btn" type="button" data-act="speak" data-t="${esc(text)}" aria-label="Posłuchaj wymowy: ${esc(text)}">${ICONS.speaker}</button>` : '');

// ——— Wymowa: mikrofon, wykres tonu, ocena ———
export const micBtn = (text) => (canRecord
  ? `<button class="speak-btn mic-btn" type="button" data-act="voice-open" data-t="${esc(text)}" aria-label="Sprawdź swoją wymowę: ${esc(text)}">${ICONS.mic}</button>` : '');
const TONE_MARK = { 1: 'ā', 2: 'á', 3: 'ǎ', 4: 'à', 5: '·' };
// Wykres: kolumna na sylabę, różowe pasmo = wzorzec tonu, zielona linia = Twój głos (półtony względem Twojej średniej).
export function voiceChartSVG(want, res) {
  const W = 320, H = 150, top = 12, bot = 26, n = want.length, cw = W / n;
  // Skala dopasowana do głosu (min. ±8 półtonów, maks. ±14), żeby mocny ton nie „przyklejał się” płasko do krawędzi.
  const all = (res?.syl || []).flatMap((s) => s.st.filter(Number.isFinite)).map(Math.abs).sort((a, b) => a - b);
  const R = Math.min(14, Math.max(8, (all[Math.floor(all.length * 0.95)] || 0) + 1));
  const y = (v) => top + ((R - Math.max(-R, Math.min(R, v))) / (2 * R)) * (H - top - bot);
  const cols = want.map((w, i) => {
    const pad = Math.min(10, cw * 0.15);
    const x0 = i * cw + pad, x1 = (i + 1) * cw - pad;
    const tp = template(w, 24, { prev: want[i - 1], last: i === n - 1 });
    const path = (pts) => pts.map((v, k) => `${k ? 'L' : 'M'}${(x0 + ((x1 - x0) * k) / (pts.length - 1)).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    const s = res?.syl?.[i];
    let mine = '';
    if (s) {
      const runs = []; let cur = [];
      s.st.forEach((v, k) => { if (Number.isFinite(v)) cur.push([k, v]); else if (cur.length) { runs.push(cur); cur = []; } });
      if (cur.length) runs.push(cur);
      const L = Math.max(1, s.st.length - 1);
      mine = runs.filter((r) => r.length > 1).map((r) => `<path class="vc-me" d="${r.map(([k, v], j) => `${j ? 'L' : 'M'}${(x0 + ((x1 - x0) * k) / L).toFixed(1)} ${y(v).toFixed(1)}`).join('')}"/>`).join('');
    }
    const short = n > 4;
    const lab = s ? `<text class="vc-lab ${s.ok ? 'ok' : 'bad'}" x="${(x0 + x1) / 2}" y="${H - 7}">${s.ok ? '✓' : '✗'}${short ? w : ` ${w}. ton`}</text>` : `<text class="vc-lab" x="${(x0 + x1) / 2}" y="${H - 7}">${short ? w : `${TONE_MARK[w]} ${w === 5 ? 'neutralny' : `${w}. ton`}`}</text>`;
    return `${i ? `<line class="vc-sep" x1="${i * cw}" x2="${i * cw}" y1="${top}" y2="${H - bot}"/>` : ''}<path class="vc-ref" d="${path(tp)}"/>${mine}${lab}`;
  }).join('');
  return `<svg class="vc-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Wykres tonu: wzorzec i Twój głos"><line class="vc-mid" x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}"/>${cols}</svg>`;
}
export function voiceVerdictHTML(want, res) {
  if (!res) return '<p class="vc-msg">Dotknij mikrofonu i powiedz to na głos. Nagrywanie kończy się samo po chwili ciszy.</p>';
  if (res.empty) return '<p class="vc-msg bad">Nie słychać głosu. Mów bliżej telefonu, trochę głośniej.</p>';
  if (res.ok) return `<p class="vc-msg ok"><b>Dobre tony!</b> ${want.length > 1 ? 'Wszystkie sylaby pasują do wzorca.' : 'Kształt pasuje do wzorca.'}</p>`;
  const bad = res.syl.map((s, i) => ({ ...s, i })).filter((s) => !s.ok);
  const b = bad[0];
  if (want.length > 4) return `<p class="vc-msg bad"><b>Dobre tony: ${want.length - bad.length} z ${want.length}.</b> Zaznaczone ✗ popraw; pierwsza do poprawy to sylaba ${b.i + 1}. ${TONE_TIPS[b.want]}</p>`;
  return `<p class="vc-msg bad"><b>${want.length > 1 ? `Sylaba ${b.i + 1}: ` : ''}brzmiało jak ${b.got === 5 ? 'bardzo krótki dźwięk' : `${b.got}. ton`}.</b> ${b.want === 3 && b.i < want.length - 1 ? 'Trzeci ton przed inną sylabą: tylko nisko, bez wznoszenia na końcu (pół-trzeci ton).' : TONE_TIPS[b.want]}</p>`;
}
export function voiceSheetView(v, res = null) {
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet sheet-voice" role="dialog" aria-modal="true" aria-label="Wymowa: ${esc(v.text)}">
      <div class="grab" aria-hidden="true"></div>
      ${v.sentence ? '' : `<div class="fam-row"><button class="fam-pill back" type="button" data-act="voice-back" data-t="${esc(v.text)}">‹ Karta <span lang="zh">${esc(v.text)}</span></button></div>`}
      <h2>Wymowa</h2>
      <p class="vc-hz${v.sentence ? ' sent' : ''}" lang="zh">${esc(v.text)}</p><p class="vc-py">${esc(v.pinyin)}</p>
      <div class="vc-body">${voiceBodyHTML(v, res)}</div>
    </section>`;
}
export function voiceBodyHTML(v, res) {
  return `<div class="vc-chart">${voiceChartSVG(v.want, res)}</div>
    <div class="vc-v" aria-live="polite">${voiceVerdictHTML(v.want, res)}</div>
    <button class="vc-rec" type="button" data-act="voice-rec" aria-label="Nagraj wymowę">${ICONS.mic}<i class="vc-lvl"></i></button>
    <div class="vc-acts"><button class="btn" type="button" data-act="voice-ref" data-t="${esc(v.text)}">${ICONS.speaker}Wzór</button><button class="btn" type="button" data-act="voice-me" ${res && !res.empty ? '' : 'disabled'}>${ICONS.speaker}Ty</button></div>
    <p class="vc-note">Wykres: różowe pasmo to kształt tonu, zielona linia to Twój głos. Ocena jest przybliżona.</p>`;
}
export function speakView(Q, v) {
  const c = Q.deck[Q.i];
  const r = Q.last && Q.last.item === c ? Q.last : null;
  const last = Q.i + 1 >= Q.deck.length;
  return `${sessionTop(Q, r && !r.pending ? Q.i + 1 : Q.i, 'Zakończ')}
    <div class="stage vc-stage"><p class="sq-k">Powiedz na głos</p><p class="vc-hz" lang="zh">${esc(c.hanzi)}</p><p class="vc-py">${esc(c.pinyin)}</p><p class="muted">${esc((c.pl || '').split(/[;,]/)[0])}</p></div>
    <div class="vc-body">${voiceBodyHTML(v, r?.res || null)}</div>
    ${r ? `<div class="quiz-form vc-next">${r.ok ? '' : '<button class="btn" type="button" data-act="voice-pass">Zalicz mimo to</button>'}<button class="btn primary" type="button" data-act="quiz-next" id="qz-next">${last ? 'Zobacz wynik' : 'Dalej'}</button></div>` : ''}`;
}

// ——— Ostatnie 7 dni: Ty i druga osoba (lampiony = dni z nauką) ———
const WEEKDAY = ['N', 'P', 'W', 'Ś', 'C', 'P', 'S'];
const miniLamp = (lit, i, saved = false, ign = false) => `<svg class="ml" viewBox="-12 -4 24 46" aria-hidden="true"><g class="lamp${lit ? ' lit' : ''}${lit && saved ? ' saved' : ''}${lit && ign ? ' ign' : ''}" style="--d:${(i * 0.4).toFixed(1)}s">${lit
  ? '<ellipse class="lp-body" cx="0" cy="18" rx="11" ry="12"/><ellipse class="lp-hi" cx="0" cy="18" rx="6.2" ry="8.4" opacity=".9"/>'
  : '<ellipse class="lp-off" cx="0" cy="18" rx="11" ry="12" stroke-width="1.4"/>'}<path class="lp-rib" d="M0 6V30M-6.2 7Q-9.8 18-6.2 29M6.2 7Q9.8 18 6.2 29" stroke-width="1" fill="none"/><rect class="lp-cap" x="-6" y="3" width="12" height="3.2" rx="1.2"/><rect class="lp-cap" x="-5" y="29.5" width="10" height="3.2" rx="1.2"/><path class="lp-tassel" d="M0 32.7V39" stroke-width="1.2"/><circle class="lp-bead" cx="0" cy="40" r="1.6"/>${lit && ign ? igniteFX() : ''}</g></svg>`;

function weekRow(id) {
  const act = peerState(id).activity || {};
  const p = profileInfo(id);
  const n = streakOf(id);
  const today = act[dayStamp()] || 0;
  const other = id !== currentId();
  const ign = shouldIgnite('w', id);
  const lamps = [...Array(7)].map((_, k) => {
    const off = k - 6;
    const d = new Date();
    d.setDate(d.getDate() + off);
    const sv = savedDayOf(id, off);
    const inner = `${miniLamp(dayLitOf(id, off), k, Boolean(sv), off === 0 && ign)}<small>${WEEKDAY[d.getDay()]}</small>`;
    // Pusty lampion drugiej osoby (dziś/wczoraj), gdy ma serię do uratowania: da się go dotknąć (bez żadnego wyróżnienia).
    if (other && rescueInfo(id, off)) {
      return `<button class="mc mc-btn${off === 0 ? ' today' : ''}" type="button" data-act="rescue-open" data-to="${id}" data-off="${off}" aria-label="Uratuj serię: ${esc(p.name)}, ${off === 0 ? 'dziś' : 'wczoraj'}">${inner}</button>`;
    }
    return `<span class="mc${off === 0 ? ' today' : ''}${sv ? ' saved' : ''}" ${off === 0 && ign ? ` data-ign="${ignKey('w', id)}"` : ''}>${inner}</span>`;
  }).join('');
  const todayTxt = today ? `dziś: ${today} ${plural(today, 'karta', 'karty', 'kart')}` : 'dziś: brak';
  return `<div class="mrow" role="group" aria-label="${esc(p.name)}: seria ${n} ${dayWord(n)}, ${todayTxt}">
    ${avatarHTML(id, 'md')}<div class="mname"><b>${esc(p.name)}</b><small>${todayTxt}</small></div>
    <div class="mlamps">${lamps}</div><div class="mn"><b>${n}</b><small>${dayWord(n)}</small></div></div>`;
}

export function weekCardHTML() {
  const me = currentId();
  const other = PROFILE_IDS.find((id) => id !== me);
  if (!me || !other) return '';
  return `<section class="week" aria-label="Ostatnie 7 dni">${weekRow(me)}${weekRow(other)}</section>`;
}

// ——— Ratunek serii ———
// Duży lampion okienka: zgaszony na starcie; app.js zapala go od środka (nefryt) po „Uratuj serię”.
export const rescueLampSVG = (lit = false) => `<svg class="rs-lamp" viewBox="-14 -6 28 52" aria-hidden="true">
  <defs><clipPath id="rs-cp"><ellipse cx="0" cy="18" rx="11" ry="12"/></clipPath>
    <radialGradient id="rs-jf" cx="0" cy="18" r="14" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e6fbef"/><stop offset=".35" stop-color="#8fd4b2"/><stop offset="1" stop-color="#3f8a6a"/></radialGradient>
    <radialGradient id="rs-fl"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".3" stop-color="#e9fff3" stop-opacity=".85"/><stop offset=".6" stop-color="#9fdcbf" stop-opacity=".35"/><stop offset="1" stop-color="#9fdcbf" stop-opacity="0"/></radialGradient>
    <radialGradient id="rs-hl"><stop offset="0" stop-color="#9fdcbf" stop-opacity=".5"/><stop offset="1" stop-color="#9fdcbf" stop-opacity="0"/></radialGradient></defs>
  <circle class="rs-halo" cx="0" cy="18" r="18" fill="url(#rs-hl)" opacity="${lit ? 0.85 : 0}"/>
  <path class="rs-cs" d="M0 -4V3" stroke-width="1" style="stroke:${lit ? '#c9973f' : 'var(--lamp-off-cap)'}"/>
  <ellipse class="rs-shell" cx="0" cy="18" rx="11" ry="12" stroke-width="1.4" style="fill:var(--lamp-off-fill);stroke:${lit ? '#3f8a6a' : 'var(--lamp-off-stroke)'}"/>
  <g clip-path="url(#rs-cp)"><circle class="rs-fill" cx="0" cy="18" r="${lit ? 15 : 0}" fill="url(#rs-jf)"/></g>
  <path class="rs-rib" d="M0 6V30M-6.2 7Q-9.8 18-6.2 29M6.2 7Q9.8 18 6.2 29" stroke-width="1" fill="none" style="stroke:${lit ? '#1f4a38' : 'var(--lamp-off-rib)'}"/>
  <rect class="rs-cap" x="-6" y="3" width="12" height="3.2" rx="1.2" style="fill:${lit ? '#c9973f' : 'var(--lamp-off-cap)'}"/><rect class="rs-cap" x="-5" y="29.5" width="10" height="3.2" rx="1.2" style="fill:${lit ? '#c9973f' : 'var(--lamp-off-cap)'}"/>
  <path class="rs-cs" d="M0 32.7V39" stroke-width="1.2" style="stroke:${lit ? '#3f8a6a' : 'var(--lamp-off-stroke)'}"/><circle class="rs-bead" cx="0" cy="40" r="1.6" style="fill:${lit ? '#c9973f' : 'var(--lamp-off-stroke)'}"/>
  <circle class="rs-ring" cx="0" cy="18" r="0" fill="none" stroke="#d9f7e8" stroke-width="1.2" opacity="0"/>
  <circle class="rs-flash" cx="0" cy="18" r="0" fill="url(#rs-fl)" opacity="0"/></svg>`;

const costRow = (label, from) => `<div class="rs-cost"><span>${label}</span><span><b>${from}</b> → <span class="${from - RESCUE_COST < 0 ? 'neg' : ''}">${String(from - RESCUE_COST).replace('-', '−')}</span></span></div>`;

export function rescueSheetView(info) {
  const name = esc(profileInfo(info.to).name);
  const f = isF(info.to);
  const n = info.before;
  const txt = info.off === 0
    ? `${name} dziś nie ${f ? 'ćwiczyła' : 'ćwiczył'}, a ma serię <b>${n} ${dayWord(n)}</b>. Zapal ${f ? 'jej' : 'mu'} lampion, a seria przetrwa ten dzień.`
    : `${name} wczoraj nie ${f ? 'ćwiczyła' : 'ćwiczył'} i ${f ? 'straciła' : 'stracił'} serię <b>${n} ${dayWord(n)}</b>. Zapal ${f ? 'jej' : 'mu'} wczorajszy lampion, a seria wróci.`;
  const acts = info.used
    ? `<p class="rs-used">Wszystkie ${RESCUE_PER_WEEK} ratunki w tym tygodniu wykorzystane. Kolejne od poniedziałku.</p><button class="btn" type="button" data-act="close-sheet">Zamknij</button>`
    : `<button class="btn primary rs-go" type="button" data-act="rescue-go" data-to="${info.to}" data-off="${info.off}">Uratuj serię</button><button class="btn" type="button" data-act="close-sheet">Anuluj</button>`;
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet sheet-rescue" role="dialog" aria-modal="true" aria-label="Uratuj serię: ${name}">
      <div class="grab" aria-hidden="true"></div>
      <div class="rs-stage"><i class="rs-glow" aria-hidden="true"></i>${rescueLampSVG()}</div>
      <h2>Uratuj serię: ${name}</h2>
      <p class="muted">${txt}</p>
      ${costRow('Ty', info.mine)}${costRow(name, info.theirs)}
      <p class="rs-note">Ratunek kosztuje ${RESCUE_COST} dobrych odpowiedzi każde z Was. Do ${RESCUE_PER_WEEK} razy w tygodniu${info.used ? '' : `, w tym tygodniu ${info.left === 1 ? 'został' : 'zostały'} Ci <b>${info.left} z ${RESCUE_PER_WEEK}</b>`}.</p>
      <div class="rs-acts"><div class="btn-col">${acts}</div>
        <div class="rs-done" aria-live="polite"><div class="rs-ok"></div><button class="btn" type="button" data-act="close-sheet" tabindex="-1">Zamknij</button></div></div>
      <canvas class="rs-cv" aria-hidden="true"></canvas>
    </section>`;
}

// Wiadomość dla uratowanej osoby (raz, po wejściu do aplikacji).
export function rescueNoteView(x) {
  const who = esc(profileInfo(x.from).name);
  const day = savedDay(x);
  const FROM = ['z niedzieli', 'z poniedziałku', 'z wtorku', 'ze środy', 'z czwartku', 'z piątku', 'z soboty'];
  const wd = FROM[new Date(`${day}T12:00:00`).getDay()];
  const when = day === dayStamp() ? 'dzisiejszy lampion' : `lampion ${wd}${day === dayStamp(-1) ? ' (wczoraj)' : ''}`;
  return `<div class="sheet-backdrop" data-act="rescue-ok"></div>
    <section class="sheet sheet-rescue is-note" role="dialog" aria-modal="true" aria-label="Seria uratowana">
      <div class="grab" aria-hidden="true"></div>
      <div class="rs-stage"><i class="rs-glow on" aria-hidden="true"></i>${rescueLampSVG(true)}</div>
      <h2>Seria uratowana</h2>
      <p class="muted">${who} ${isF(x.from) ? 'zapaliła' : 'zapalił'} Twój ${when}.</p>
      <div class="btn-col"><button class="btn" type="button" data-act="rescue-ok">OK</button></div>
    </section>`;
}

// ——— Profile: awatary, kto ma znak, ekran wyboru, edycja, synchronizacja ———
export function avatarHTML(id, size = 'md') {
  const p = profileInfo(id);
  const inner = p.avatar
    ? `<img src="${esc(p.avatar)}" alt="" draggable="false">`
    : `<span aria-hidden="true">${esc([...p.name][0]?.toUpperCase() || '?')}</span>`;
  return `<span class="av av-${size}" data-p="${id}">${inner}</span>`;
}

// Małe awatary osób, które mają znak w „Znanych”; czerwona obwódka, gdy jest w ich „Trudnych”.
export function whoHTML(hanzi, cls = '') {
  const list = whoHas(hanzi);
  if (!list.length) return '';
  const word = (p) => (p.hard ? 'trudny' : p.mastered ? 'opanowany' : 'znany');
  const label = list.map((p) => `${p.name}: ${word(p)}`).join(', ');
  return `<span class="who ${cls}" role="img" aria-label="${esc(label)}">${list.map((p) =>
    `<span class="who-i ${p.hard ? 'is-hard' : p.mastered ? 'is-mastered' : 'is-known'}" title="${esc(p.name)}: ${word(p)}">${avatarHTML(p.id, 'sm')}</span>`).join('')}</span>`;
}

// Mały lampion serii pod profilem: zapalony, gdy seria trwa (z poświatą, jeśli dziś już była nauka), zgaszony bez serii.
function lampSVG(id, n, today) {
  return `<svg class="pick-lamp" viewBox="-14 -6 28 50" aria-hidden="true"><defs><radialGradient id="pl-${id}"><stop class="s-glow" offset="0" stop-opacity=".7"/><stop class="s-glow" offset="1" stop-opacity="0"/></radialGradient></defs>${n && today ? `<circle class="lamp-halo" cx="0" cy="21" r="24" fill="url(#pl-${id})"/>` : ''}${lampion(0, 0, 1, n > 0, 0).replace(/<circle class="lamp-halo"[^>]*>/, '')}</svg>`;
}

function pickStreakHTML(id) {
  const n = streakOf(id);
  const today = activeTodayOf(id);
  const label = n ? `Seria: ${n} ${dayWord(n)}${today ? ', dziś już była nauka' : ', dziś jeszcze nie było nauki'}` : 'Brak serii';
  return `<span class="pick-streak${n ? ' on' : ''}" role="img" aria-label="${label}" title="${label}">${lampSVG(id, n, today)}<b>${n}</b><span>${n ? dayWord(n) : 'bez serii'}</span></span>`;
}

export function profilePickerView() {
  const legacy = hasLegacy()
    ? `<div class="picker-note"><p>Znaleziono postęp z poprzedniej wersji (${legacyCount()} ${plural(legacyCount(), 'znak', 'znaki', 'znaków')}). Trafi do profilu, który teraz wybierzesz.</p><button class="link-btn" type="button" data-act="drop-legacy">Nie przenoś</button></div>`
    : '';
  const items = profileList().map((p) => {
    const n = knownCountOf(p.id);
    return `<li class="pick">
      <button class="pick-main" type="button" data-act="pick-profile" data-id="${p.id}" aria-label="Wejdź jako ${esc(p.name)}">
        ${avatarHTML(p.id, 'xl')}<b>${esc(p.name)}</b><small>${n} ${plural(n, 'znak', 'znaki', 'znaków')}</small>
      </button>
      ${pickStreakHTML(p.id)}
      <button class="link-btn" type="button" data-act="edit-profile" data-id="${p.id}">${ICONS.pencil} Edytuj</button>
    </li>`;
  }).join('');
  return `<div class="picker-in">
      <svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><g id="ant2"><path d="M27 33C22 27 20 21 18 11"/><path d="M23 25L12 21"/><path d="M20 17L20 8"/><path d="M25 29L16 30"/></g><use href="#ant2" transform="translate(64 0) scale(-1 1)"/></g><path d="M25 35Q32 30 39 35L32 56Z" fill="currentColor" opacity=".55"/></svg>
      <h1 class="sr-only">Wybierz profil</h1>
      ${legacy}
      <ul class="picks">${items}</ul>
      <button class="link-btn" type="button" data-act="open-sync">${ICONS.link} Połącz z drugim telefonem</button>
    </div>`;
}

export function profileSheetView(id, { picker = false } = {}) {
  const p = profileInfo(id);
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <form class="sheet sheet-profile" id="profile-form" data-id="${id}" role="dialog" aria-modal="true" aria-label="Profil ${esc(p.name)}">
      <div class="grab" aria-hidden="true"></div>
      <h2>Profil</h2>
      <div class="av-edit">${avatarHTML(id, 'xxl')}</div>
      <div class="av-actions">
        <button class="link-btn" type="button" data-act="pick-photo">${ICONS.camera} ${p.avatar ? 'Zmień zdjęcie' : 'Dodaj zdjęcie'}</button>
        ${p.avatar ? '<button class="link-btn" type="button" data-act="remove-photo">Usuń zdjęcie</button>' : ''}
      </div>
      <input type="file" id="av-file" accept="image/*" hidden>
      <label>Nazwa<input name="name" value="${esc(p.name)}" maxlength="16" required autocomplete="off"></label>
      <div class="btn-col">
        <button class="btn primary" type="submit">Zapisz</button>
        ${picker ? '' : '<button class="btn" type="button" data-act="switch-profile">Zmień profil</button><button class="btn" type="button" data-act="open-sync">Synchronizacja</button>'}
        <button class="btn" type="button" data-act="close-sheet">Zamknij</button>
      </div>
    </form>`;
}

export function syncSheetView(status, code) {
  let body;
  if (!syncConfigured()) {
    body = `<p class="muted">Synchronizacja nie jest jeszcze włączona w tej instalacji aplikacji. Do połączenia dwóch telefonów potrzebna jest darmowa baza Firebase; kroki są w pliku <b>docs/FIREBASE.md</b>. Do tego czasu każdy profil żyje tylko na tym urządzeniu.</p>`;
  } else if (!code) {
    body = `<p class="muted">Kod parowania łączy telefony: dzięki niemu każdy widzi postęp drugiej osoby, a profile są kopiowane na oba urządzenia.</p>
      <div class="btn-col"><button class="btn primary" type="button" data-act="sync-new">Utwórz kod na tym telefonie</button></div>
      <p class="muted sync-or">albo wpisz kod z drugiego telefonu</p>
      <form id="sync-form" class="sync-join"><input name="code" placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Kod parowania" maxlength="16"><button class="btn primary" type="submit">Połącz</button></form>`;
  } else {
    const st = status.state === 'syncing' ? 'Synchronizuję…'
      : status.state === 'error' ? status.msg
      : status.at ? `Zsynchronizowano o ${new Date(status.at).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}.` : 'Czekam na pierwszą synchronizację.';
    body = `<p class="muted">Wpisz ten kod na drugim telefonie (Połącz z drugim telefonem):</p>
      <p class="sync-code" aria-label="Kod parowania">${esc(prettyCode(code))}</p>
      <p class="sync-status${status.state === 'error' ? ' is-err' : ''}" role="status">${esc(st)}</p>
      <div class="btn-col">
        <button class="btn" type="button" data-act="sync-copy">Skopiuj kod</button>
        <button class="btn primary" type="button" data-act="sync-now">Synchronizuj teraz</button>
        <button class="btn" type="button" data-act="bk-open">Kopie zapasowe</button>
        <button class="btn sync-off" type="button" data-act="sync-off" data-n="0" aria-label="Rozłącz ten telefon (dotknij 3 razy)">
          <svg class="chain" viewBox="0 0 64 28" aria-hidden="true">
            <g class="lk lk1"><rect x="2" y="9" width="16" height="10" rx="5"/></g>
            <g class="lk lk2"><rect x="13" y="9" width="16" height="10" rx="5"/></g>
            <g class="lk lk3"><rect x="24" y="9" width="16" height="10" rx="5"/></g>
            <g class="pad"><path class="shackle" d="M44 13v-4a6 6 0 0 1 12 0v4"/><rect class="body" x="41" y="13" width="18" height="13" rx="3"/><circle class="hole" cx="50" cy="19" r="1.8"/></g>
          </svg><span class="so-t">Rozłącz ten telefon</span></button>
      </div>`;
  }
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet sheet-sync" role="dialog" aria-modal="true" aria-label="Synchronizacja">
      <div class="grab" aria-hidden="true"></div>
      <h2>Synchronizacja</h2>
      ${body}
      ${syncConfigured() && code ? '' : '<div class="btn-col"><button class="btn" type="button" data-act="close-sheet">Zamknij</button></div>'}
    </section>`;
}

// ——— Kopie zapasowe (automatyczne, raz dziennie, 30 dni) ———
const DAY_FMT = (d) => { const s = new Date(`${d}T12:00:00`).toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' }); return s[0].toUpperCase() + s.slice(1); };
const metaTxt = (m) => `${m.known ?? 0} ${znakow(m.known ?? 0)} · ${m.days ?? 0} ${(m.days ?? 0) === 1 ? 'dzień' : 'dni'} nauki`;
export function backupSheetView(B, recOf) {
  let body;
  if (B.loading) body = '<p class="muted">Wczytuję listę kopii…</p>';
  else if (B.err) body = `<p class="sync-status is-err">${esc(B.err)}</p>`;
  else if (B.confirm) {
    const c = B.confirm, now = backupMeta(recOf(c.pid).state), name = profileInfo(c.pid).name;
    body = `<div class="bk-confirm"><p><b>${esc(name)}</b>: przywrócić stan z <b>${esc(DAY_FMT(c.day))}</b>?</p>
      <table class="bk-diff"><tr><th></th><th>Teraz</th><th>Z kopii</th></tr>
        <tr><td>Znane znaki</td><td>${now.known}</td><td>${c.meta.known ?? '?'}</td></tr>
        <tr><td>Trudne słowa</td><td>${now.words}</td><td>${c.meta.words ?? '?'}</td></tr>
        <tr><td>Dni nauki</td><td>${now.days}</td><td>${c.meta.days ?? '?'}</td></tr></table>
      <p class="muted">Obecny stan zapisze się najpierw jako osobna kopia, więc to da się cofnąć. Drugi telefon pobierze przywrócony stan przy synchronizacji.</p>
      <div class="btn-col"><button class="btn primary" type="button" data-act="bk-restore" ${B.busy ? 'disabled' : ''}>${B.busy ? 'Przywracam…' : 'Przywróć'}</button><button class="btn" type="button" data-act="bk-cancel">Anuluj</button></div></div>`;
  } else {
    const days = [...new Set(B.list.map((x) => x.day + (x.pre ? '-r' : '')))];
    body = B.list.length ? `<div class="bk-list">${days.map((dk) => {
      const items = B.list.filter((x) => x.day + (x.pre ? '-r' : '') === dk);
      return `<div class="bk-day"><p class="bk-dh">${esc(DAY_FMT(items[0].day))}${items[0].pre ? ' · <i>przed przywróceniem</i>' : ''}</p>${items.map((x) => `<div class="bk-row"><span><b>${esc(profileInfo(x.pid)?.name || x.pid)}</b><small>${esc(metaTxt(x.meta))}</small></span><button class="chip" type="button" data-act="bk-pick" data-id="${esc(x.id)}">Przywróć</button></div>`).join('')}</div>`;
    }).join('')}</div>` : '<p class="muted">Nie ma jeszcze żadnej kopii. Pierwsza powstanie przy najbliższej synchronizacji.</p>';
  }
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet sheet-bk" role="dialog" aria-modal="true" aria-label="Kopie zapasowe">
      <div class="grab" aria-hidden="true"></div>
      <h2>Kopie zapasowe</h2>
      <p class="muted">Raz dziennie aplikacja sama zapisuje w chmurze kopię obu profili. Trzyma ostatnie 30 dni.</p>
      ${body}
      ${B.confirm ? '' : `<div class="btn-col"><button class="btn" type="button" data-act="bk-now" ${B.busy ? 'disabled' : ''}>Zrób kopię teraz</button><button class="btn" type="button" data-act="open-sync">Wróć</button></div>`}
    </section>`;
}

// ——— Wybór motywu (arkusz od dołu): rodzina kolorów; tryb ciemny/jasny przełącza się osobnym przyciskiem w nagłówku ———
export function themeSheetView(current, mode) {
  const eff = effectiveMode(mode || 'auto');
  const card = (t) => `<button class="theme-card" type="button" data-act="set-theme" data-id="${t.id}" aria-pressed="${t.id === current}">
      <span class="theme-sw" aria-hidden="true">${t.sw[eff].map((c, i) => `<i style="background:${c}${i === 0 ? ';box-shadow:inset 0 0 0 1px rgba(128,128,128,.45)' : ''}"></i>`).join('')}</span>
      <b>${esc(t.name)}</b><small>${esc(t.note)}</small>
    </button>`;
  const group = (g, title) => `<h3 class="theme-group">${title}</h3><div class="theme-grid">${FAMILIES.filter((f) => f.group === g).map(card).join('')}</div>`;
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet sheet-themes" role="dialog" aria-modal="true" aria-label="Motyw kolorystyczny">
      <div class="grab" aria-hidden="true"></div>
      <h2>Motyw kolorystyczny</h2>
      <p class="muted theme-note">Motyw zapisuje się w profilu: ${esc(profileInfo(currentId())?.name || '')}. Drugi profil ma własny.</p>
      ${group('pink', 'Różowy akcent')}
      ${group('own', 'Własny akcent')}
      <div class="btn-col"><button class="btn" type="button" data-act="close-sheet">Gotowe</button></div>
    </section>`;
}

// ——— Karta znaku (arkusz od dołu) ———
// Postęp do opanowania (dobre odpowiedzi z rzędu w quizach) jako kropki pod pinyinem.
function masteryHTML(h) {
  const n = masteryOf(h);
  const dots = Array.from({ length: MASTER_RUN }, (_, i) => `<i${i < n ? ' class="f"' : ''}></i>`).join('');
  const txt = n >= MASTER_RUN ? 'Opanowany' : `Opanowanie ${n}/${MASTER_RUN}`;
  return `<p class="mastery${n >= MASTER_RUN ? ' done' : ''}" title="${MASTER_RUN} dobre odpowiedzi z rzędu w quizie dają opanowanie; błąd zeruje"><span class="mastery-dots" aria-hidden="true">${dots}</span>${txt}</p>`;
}

function wordMasteryHTML(w) {
  const n = wordMastery(w);
  const dots = Array.from({ length: MASTER_RUN }, (_, i) => `<i${i < n ? ' class="f"' : ''}></i>`).join('');
  return `<p class="mastery${n >= MASTER_RUN ? ' done' : ''}" title="${MASTER_RUN} dobre odpowiedzi z rzędu w quizie słów dają opanowanie; błąd zeruje"><span class="mastery-dots" aria-hidden="true">${dots}</span>${n >= MASTER_RUN ? 'Opanowane' : `Opanowanie ${n}/${MASTER_RUN}`}</p>`;
}

// ——— Notatki do znaku: ołówek (z kreskami w kolorach autorów) i zwijany panel na papierze ———
const NOTE_IDS = () => { const me = currentId(); return [...PROFILE_IDS.filter((id) => id !== me), me].filter(Boolean); };
export function notesBtnHTML(h) {
  const marks = NOTE_IDS().filter((id) => noteOf(id, h)).map((id) => `<i class="nb-u nb-${id}"></i>`).join('');
  return `<button class="notes-btn" type="button" data-act="notes-toggle" data-h="${esc(h)}" aria-expanded="false" aria-label="Notatki do znaku${marks ? ' (są notatki)' : ''}">${ICONS.pencil}<span class="nb-marks">${marks}</span></button>`;
}
export function notesInnerHTML(h, edit = false) {
  const me = currentId();
  const lines = NOTE_IDS().map((id) => {
    const n = noteOf(id, h);
    if (id === me) {
      if (edit || !n) return `<form class="note-edit" data-h="${esc(h)}"><input name="t" maxlength="120" value="${n ? esc(n.t) : ''}" placeholder="Twoja notatka, np. skojarzenie" autocomplete="off" autocapitalize="sentences" class="nt-${id}" aria-label="Twoja notatka">
        <button class="nb-save" type="submit">Zapisz</button></form>`;
      return `<button class="note-l nt-${id} mine" type="button" data-act="note-edit" data-h="${esc(h)}">${avatarHTML(id, 'sm')}<span>${esc(n.t)}<small>Ty · dotknij, żeby zmienić</small></span></button>`;
    }
    return n ? `<div class="note-l nt-${id}">${avatarHTML(id, 'sm')}<span>${esc(n.t)}<small>${esc(profileInfo(id).name)}</small></span></div>` : '';
  }).join('');
  return lines;
}
export const notesPanelHTML = (h) => `<div class="notes-panel" data-h="${esc(h)}" hidden>${notesInnerHTML(h)}</div>`;

// ——— Trening jednego znaku: okienko z trybem i liczbą powtórzeń ———
const SOLO_MODES = [['cards', 'Fiszka'], ['text', 'Pisemny'], ['listen', 'Ze słuchu'], ['write', 'Pisanie']];
export function soloSheetView(c, mode, n, custom) {
  const chip = (on, act, val, label) => `<button class="chip${on ? ' on' : ''}" type="button" data-act="${act}" data-v="${val}" aria-pressed="${on}">${label}</button>`;
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet sheet-solo" role="dialog" aria-modal="true" aria-label="Ćwicz znak ${esc(c.hanzi)}">
      <div class="grab" aria-hidden="true"></div>
      <span class="solo-hz" lang="zh">${esc(c.hanzi)}</span><span class="solo-py">${esc(c.pinyin)}</span>
      <h2>Ćwicz ten znak</h2>
      <p class="solo-lab">Sposób</p>
      <div class="chips solo-chips">${SOLO_MODES.map(([m, l]) => chip(m === mode, 'solo-mode', m, l)).join('')}</div>
      <p class="solo-lab">Ile razy</p>
      <div class="chips solo-chips">${[1, 3, 5].map((k) => chip(!custom && n === k, 'solo-n', k, `${k}×`)).join('')}${chip(custom, 'solo-n', 'custom', 'Własne')}</div>
      ${custom ? `<label class="solo-custom">Liczba powtórzeń (1–30)<input id="solo-k" type="number" inputmode="numeric" min="1" max="30" value="${n}"></label>` : ''}
      <div class="btn-col"><button class="btn primary" type="button" data-act="solo-go" data-h="${esc(c.hanzi)}">Zacznij</button>
        <button class="btn" type="button" data-act="solo-back" data-h="${esc(c.hanzi)}">Wróć do znaku</button></div>
    </section>`;
}

export function sheetView(c) {
  const lv = LEVELS.find((l) => l.n === c.hsk);
  const known = isKnown(c.hanzi);
  const hard = isHard(c.hanzi);
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet" role="dialog" aria-modal="true" aria-label="Znak ${esc(c.hanzi)}">
      <div class="grab" aria-hidden="true"></div>
      ${famPillHTML(c.hanzi)}
      <div class="writing">
        <figure class="wbox"><div class="wframe"><span class="wglyph" lang="zh">${esc(c.hanzi)}</span></div><figcaption>Pismo drukowane</figcaption></figure>
        <figure class="wbox stroke-box" data-h="${esc(c.hanzi)}"><div class="wframe"></div><figcaption class="stroke-count">Kolejność kresek</figcaption></figure>
      </div>
      <p class="sheet-py">${esc(c.pinyin)}${speakBtn(c.hanzi)}${micBtn(c.hanzi)}</p>
      <div class="sheet-meta"><p class="pill">${lv ? lv.label : ''}</p>${whoHTML(c.hanzi)}${currentId() ? notesBtnHTML(c.hanzi) : ''}</div>
      ${currentId() ? notesPanelHTML(c.hanzi) : ''}
      ${known ? masteryHTML(c.hanzi) : ''}
      <dl class="meanings"><div><dt>Polski</dt><dd>${esc(c.pl)}</dd></div><div><dt>English</dt><dd>${esc(c.en)}</dd></div></dl>
      ${sentenceHTML(c.hanzi)}
      ${wordsSectionHTML(c.hanzi)}
      <div class="btn-col">
        ${currentId() ? `<button class="btn solo-btn" type="button" data-act="solo-open" data-h="${esc(c.hanzi)}">${ICONS.target}Ćwicz ten znak</button>` : ''}
        <button class="btn primary" data-act="toggle-known" data-h="${esc(c.hanzi)}">${known ? 'Usuń ze znanych' : 'Oznacz jako znany'}</button>
        <button class="btn" data-act="toggle-hard" data-h="${esc(c.hanzi)}">${hard ? 'Usuń z trudnych' : 'Dodaj do trudnych'}</button>
        <button class="btn${isVHard(c.hanzi) ? ' vh-on' : ''}" data-act="toggle-vhard" data-h="${esc(c.hanzi)}">${isVHard(c.hanzi) ? 'Już nie bardzo trudny' : 'Bardzo trudny'}</button>
      </div>
    </section>`;
}

// ——— Rodziny dźwiękowe: część znaczeniowa + część wymowy, znaki o tej samej części wymowy ———
export const famOf = (h) => (PARTS[h] ? PARTS[h][2] : FAMS[h] && BY_HANZI.has(h) ? h : null);
export const famMembers = (f) => (FAMS[f] ? FAMS[f][2] : []);
// Znak bez części wymowy: historia, części w kolorach, znaki z tą samą częścią.
const usesOf = (k, not) => (USES[k] || []).filter((x) => x !== not && BY_HANZI.has(x));
export const hasOrigin = (h) => Boolean(ORIG[h] || usesOf(h, h).length >= 2);
function famPillHTML(h) {
  const f = famOf(h);
  if (!f && hasOrigin(h)) return `<div class="fam-row"><button class="fam-pill" type="button" data-act="fam-open" data-h="${esc(h)}">Skąd ten znak?</button></div>`;
  if (!f) return '';
  const n = famMembers(f).length;
  return `<div class="fam-row"><button class="fam-pill" type="button" data-act="fam-open" data-h="${esc(h)}" aria-label="Rodzina dźwiękowa ${esc(f)}: ${n} ${n === 1 ? 'znak' : n < 5 ? 'znaki' : 'znaków'}"><span lang="zh">${esc(f)}</span> Rodzina${n > 1 ? ` · ${n}` : ''}</button></div>`;
}
const toneless = (p) => p.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ü/g, 'u').toLowerCase();
const firstPy = (p) => p.split(/[;,]/)[0].trim();
const znakow = (n) => (n === 1 ? 'znak' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'znaki' : 'znaków');
export function familySheetView(h) {
  const f = famOf(h);
  const c = BY_HANZI.get(h);
  if (!f || !c) return '';
  const [fpy, fpl, ins, outs] = FAMS[f];
  const pt = PARTS[h];
  const py = firstPy(c.pinyin);
  let eq, hint;
  if (pt) {
    const [sem, semPl] = pt;
    const same = toneless(py) === toneless(fpy);
    const how = same ? (py === fpy ? 'ta sama sylaba i ten sam ton' : 'ta sama sylaba, inny ton') : 'podobne brzmienie';
    eq = `<div class="fam-eq">${sem ? `<div class="fam-part s"><b lang="zh">${esc(sem)}</b><span>znaczenie${semPl ? `: ${esc(semPl)}` : ''}</span></div><span class="fam-plus">+</span>` : ''}<div class="fam-part p"><b lang="zh">${esc(f)}</b><span>wymowa: ${esc(fpy)}</span></div></div>`;
    hint = `${sem ? `${esc(semPl ? semPl[0].toUpperCase() + semPl.slice(1) : sem)} podpowiada znaczenie, a ` : ''}${esc(f)} ${esc(fpy)}${fpl ? ` (${esc(fpl)})` : ''} podpowiada wymowę: ${how}.`;
  } else {
    eq = `<div class="fam-eq"><div class="fam-part p"><b lang="zh">${esc(f)}</b><span>wymowa: ${esc(fpy)}</span></div></div>`;
    hint = `Ten znak to część wymowy całej rodziny: znaki z ${esc(f)} w środku często czyta się podobnie do ${esc(fpy)}.`;
  }
  const chips = ins.map((m) => {
    const x = BY_HANZI.get(m);
    if (!x) return '';
    const mark = isHard(m) ? '<i class="fam-dot hard" aria-label="trudny"></i>' : isKnown(m) ? '<i class="fam-dot known" aria-label="znany"></i>' : '';
    return `<button class="fam-ch${m === h ? ' on' : ''}" type="button" data-act="fam-pick" data-h="${esc(m)}" aria-pressed="${m === h}">${mark}<span class="fam-mini" data-fg="${esc(m)}"><span class="fp-txt" lang="zh">${esc(m)}</span></span><b>${esc(firstPy(x.pinyin))}</b><small>${esc(x.pl.split(/[;,]/)[0])}</small></button>`;
  }).join('');
  const out = outs.length ? `<p class="fam-out">Poza bazą: ${outs.map(([o, p]) => `<span lang="zh">${esc(o)}</span> ${esc(p)}`).join(' · ')}</p>` : '';
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet sheet-fam" role="dialog" aria-modal="true" aria-label="Rodzina dźwiękowa ${esc(f)}">
      <div class="grab" aria-hidden="true"></div>
      <div class="fam-row"><button class="fam-pill back" type="button" data-act="fam-back" data-h="${esc(h)}">‹ Karta <span lang="zh">${esc(h)}</span></button></div>
      <h2>Rodzina <span lang="zh">${esc(f)}</span> <span class="fam-h-py">${esc(fpy)}</span></h2>
      <p class="fam-lb">Budowa znaku</p>
      <div class="fam-top"><span class="fam-big" data-fg="${esc(h)}"><span class="fp-txt" lang="zh">${esc(h)}</span></span>
        <div><p class="fam-name"><span lang="zh">${esc(h)}</span> <b>${esc(py)}</b>${speakBtn(h)}</p><p class="muted">${esc(c.pl.split(/[;,]/).slice(0, 2).join(','))}</p></div></div>
      ${eq}
      <p class="fam-hint">${hint}</p>
      ${ORIG[h]?.[0] ? `<p class="fam-story">${esc(ORIG[h][0])}</p>` : ''}
      <p class="fam-lb">Rodzina <span lang="zh">${esc(f)}</span> ${esc(fpy)} · ${ins.length} ${znakow(ins.length)} w bazie</p>
      <div class="fam-grid">${chips}</div>
      ${out}
      <div class="btn-col">${ins.length >= 2 && canSpeak ? `<button class="btn primary" type="button" data-act="fam-listen" data-f="${esc(f)}">Ćwicz rodzinę ze słuchu</button>` : ''}<button class="btn" type="button" data-act="close-sheet">Zamknij</button></div>
    </section>`;
}

const famChip = (m, h) => {
  const x = BY_HANZI.get(m);
  if (!x) return '';
  const mark = isHard(m) ? '<i class="fam-dot hard" aria-label="trudny"></i>' : isKnown(m) ? '<i class="fam-dot known" aria-label="znany"></i>' : '';
  return `<button class="fam-ch${m === h ? ' on' : ''}" type="button" data-act="fam-pick" data-h="${esc(m)}" aria-pressed="${m === h}">${mark}<span class="fam-mini"><span class="fp-txt plain" lang="zh">${esc(m)}</span></span><b>${esc(firstPy(x.pinyin))}</b><small>${esc(x.pl.split(/[;,]/)[0])}</small></button>`;
};
export function originSheetView(h) {
  const c = BY_HANZI.get(h);
  if (!c || !hasOrigin(h)) return '';
  const [story, comps, mask] = ORIG[h] || ['', [], ''];
  const py = firstPy(c.pinyin);
  const eq = comps.length >= 2 ? `<div class="fam-eq">${comps.map(([k, g], i) => `${i ? '<span class="fam-plus">+</span>' : ''}<div class="fam-part c${i}"><b lang="zh">${esc(k)}</b><span>${g ? esc(g) : '&nbsp;'}</span></div>`).join('')}</div>` : '';
  // Znaki z tą samą częścią: najpierw te, w których ten znak jest częścią, potem dla każdej części.
  const groups = [[h, usesOf(h, h)], ...comps.map(([k]) => [k, usesOf(k, h)])].filter(([, a]) => a.length);
  const grid = groups.map(([k, a]) => `<p class="fam-lb">${k === h ? `Znaki, w których jest <span lang="zh">${esc(k)}</span>` : `Inne znaki z <span lang="zh">${esc(k)}</span>`}</p><div class="fam-grid">${a.slice(0, 6).map((m) => famChip(m, h)).join('')}</div>`).join('');
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet sheet-fam" role="dialog" aria-modal="true" aria-label="Skąd ten znak: ${esc(h)}">
      <div class="grab" aria-hidden="true"></div>
      <div class="fam-row"><button class="fam-pill back" type="button" data-act="fam-back" data-h="${esc(h)}">‹ Karta <span lang="zh">${esc(h)}</span></button></div>
      <h2>Skąd ten znak?</h2>
      <div class="fam-top"><span class="fam-big" data-fg="${esc(h)}" data-mask="${esc(mask)}"><span class="fp-txt plain" lang="zh">${esc(h)}</span></span>
        <div><p class="fam-name"><span lang="zh">${esc(h)}</span> <b>${esc(py)}</b>${speakBtn(h)}</p><p class="muted">${esc(c.pl.split(/[;,]/).slice(0, 2).join(','))}</p></div></div>
      ${eq}
      ${story ? `<p class="fam-story">${esc(story)}</p>` : ''}
      ${grid}
      <div class="btn-col"><button class="btn" type="button" data-act="close-sheet">Zamknij</button></div>
    </section>`;
}

// Wyniki wyszukiwania w oknie „Własna fiszka”: dotknięcie dodaje znak do trudnych (albo go stamtąd usuwa).
export function cardResultsHTML(q) {
  if (!q.trim()) return '';
  const list = search(q).slice(0, 8);
  if (!list.length) return '<p class="muted">Nie ma takiego znaku w bazie. Wpisz go ręcznie poniżej.</p>';
  return `<ul class="rows">${list.map((c) => {
    const hard = isHard(c.hanzi);
    return `<li class="row"><button class="row-main cf-row${hard ? ' is-hard' : ''}" type="button" data-act="cf-toggle" data-h="${esc(c.hanzi)}" aria-pressed="${hard}">
      <span class="hz-sm">${esc(c.hanzi)}</span>
      <span><b>${esc(c.pinyin)}</b><small>${esc(c.pl)} · ${esc(c.en)}</small></span>
      <span class="cf-state">${hard ? 'trudny ✓' : 'dodaj'}</span></button></li>`;
  }).join('')}</ul>`;
}

export function formView() {
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <form class="sheet" id="card-form" role="dialog" aria-modal="true" aria-label="Własna fiszka">
      <div class="grab" aria-hidden="true"></div>
      <h2>Dodaj do trudnych</h2>
      <label>Szukaj znaku<input id="cf-q" type="search" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="np. 好, hao albo dobry"></label>
      <div id="cf-results" class="cf-results" aria-live="polite">${cardResultsHTML('')}</div>
      <details class="cf-manual">
        <summary>Nie ma w bazie? Wpisz ręcznie</summary>
        <label>Znak lub słowo<input name="hanzi" maxlength="12" lang="zh" autocomplete="off"></label>
        <label>Pinyin<input name="pinyin" maxlength="40" autocomplete="off" autocapitalize="off"></label>
        <label>Znaczenie po polsku<input name="pl" maxlength="80" autocomplete="off"></label>
        <label>Znaczenie po angielsku<input name="en" maxlength="80" autocomplete="off"></label>
        <label>Notatka<input name="note" maxlength="120" autocomplete="off"></label>
        <div class="btn-col"><button class="btn primary" type="submit">Zapisz fiszkę</button></div>
      </details>
      <div class="btn-col"><button class="btn" type="button" data-act="close-sheet">Gotowe</button></div>
    </form>`;
}

// Zwijana lista słów na odkrytej fiszce (domyślnie zwinięta, żeby nie zdradzać i nie zasłaniać karty).
const CARD_WORDS = 6;
export function cardWordsHTML(hanzi) {
  const list = wordsWith(hanzi);
  if (!list.length) return '';
  return `<details class="card-words"><summary>Słowa z tym znakiem (${list.length})</summary>
    <ul>${list.slice(0, CARD_WORDS).map((x) => `<li><span class="cw-hz" lang="zh">${esc(x.w)}</span><span class="cw-py">${esc(x.pinyin)}</span><span class="cw-pl">${esc(x.pl)}</span></li>`).join('')}</ul>
    ${list.length > CARD_WORDS ? `<p class="cw-more">i ${list.length - CARD_WORDS} więcej w karcie znaku</p>` : ''}</details>`;
}

// ——— Sesja fiszek ———
const MODES = {
  review: { left: 'Jeszcze raz', tip: 'Przesuń w prawo, gdy znasz, w lewo, gdy nie, w górę, żeby pominąć.' },
  learn: { left: 'Trudny', tip: 'Przesuń w prawo, żeby dodać do znanych, w lewo, do trudnych, w górę, żeby pominąć.' },
};

export function sessionView(S) {
  const c = S.deck[S.i];
  const m = MODES[S.mode];
  const pct = (S.i / S.deck.length) * 100;
  return `<div class="session-top">
      <button class="icon-btn" data-act="end-session" aria-label="Zakończ sesję">${ICONS.close}</button>
      <div class="bar on-dark" role="progressbar" aria-valuemin="0" aria-valuemax="${S.deck.length}" aria-valuenow="${S.i}"><i style="width:${pct}%"></i></div>
      <span class="session-n">${S.i + 1}/${S.deck.length}</span>
    </div>
    <div class="stage">
      <div class="card${S.flipped ? ' is-flipped' : ''}${glowOf(c.hanzi, 4).cls}" id="card" tabindex="0" aria-label="Fiszka. Dotknij, aby odkryć odpowiedź.">
        ${glowOf(c.hanzi, 4).html}
        <div class="card-hz${c.word ? ` is-word len-${Math.min(4, [...c.hanzi].length)}` : ''}" lang="zh">${esc(c.hanzi)}</div>
        <div class="card-back">
          <p class="card-py">${esc(c.pinyin)}${speakBtn(c.hanzi)}</p>
          <p class="card-pl">${esc(c.pl)}</p>
          <p class="card-en">${esc(c.en)}</p>
          ${c.note ? `<p class="card-note">${esc(c.note)}</p>` : ''}
          ${flashHintHTML(c)}
          ${c.key.startsWith('c:') ? '' : sentenceHTML(c.hanzi)}
          ${c.key.startsWith('c:') ? '' : cardWordsHTML(c.hanzi)}
        </div>
        ${whoHTML(c.hanzi, 'card-who')}
        <p class="card-hint">Dotknij, aby odkryć</p>
        <span class="stamp stamp-yes">Znam</span><span class="stamp stamp-no">${m.left}</span><span class="stamp stamp-skip">Dalej</span>
      </div>
    </div>
    <div class="session-actions">
      <button class="btn miss" data-act="answer" data-dir="no">${m.left}</button>
      <button class="btn skip" data-act="answer" data-dir="skip">Dalej</button>
      <button class="btn hit" data-act="answer" data-dir="yes">Znam</button>
    </div>
    <p class="session-tip">${m.tip}</p>`;
}

export function summaryView(S) {
  const graded = S.hit + S.miss.length;
  const learn = S.mode === 'learn';
  const lines = learn
    ? [`Dodano do znanych: ${S.hit}`, `Dodano do trudnych: ${S.miss.length}`]
    : [S.miss.length ? `Do powtórki zostało ${S.miss.length}.` : graded ? 'Wszystko poszło dobrze.' : 'Nic nie oceniono.'];
  if (S.skipped) lines.push(`Pominięte: ${S.skipped}`);
  return `<div class="session-top"><button class="icon-btn" data-act="end-session" aria-label="Zamknij">${ICONS.close}</button></div>
    <div class="summary">
      ${learn ? '' : `<p class="summary-score">${S.hit}<span>/${graded}</span></p>`}
      ${lines.map((l) => `<p class="summary-line">${l}</p>`).join('')}
      <div class="btn-col">
        ${!learn && S.miss.length ? '<button class="btn primary" data-act="retry-missed">Powtórz błędne</button>' : ''}
        <button class="btn ${!learn && S.miss.length ? '' : 'primary'}" data-act="end-session">Zamknij</button>
      </div>
    </div>`;
}

// ——— Quiz: pinyin → ton → znaczenie ———
const TONE_GLYPH = { 1: 'ā', 2: 'á', 3: 'ǎ', 4: 'à', 5: 'a' };

// Rząd przycisków tonu; s = numer sylaby (słowa mają rząd na każdą sylabę), cur = wybrany ton.
const toneRow = (cur, s = 0) => [1, 2, 3, 4, 5].map((t) =>
    `<button class="tone" type="button" data-act="quiz-tone" data-t="${t}" data-s="${s}" role="radio" aria-checked="${cur === t}" aria-label="${TONE_LABEL[t]}">
      <span class="tone-g">${TONE_GLYPH[t]}</span><span class="tone-n">${t === 5 ? 'lekki' : t}</span></button>`).join('');

// Podpowiedź do znaczenia: zdanie z tym znakiem/słowem, same znaki (bez pinyinu, tłumaczenia i czytania).
function hintSentence(c) {
  if (c.key?.startsWith('c:')) return '';
  const st = c.word ? wordSentence(c.hanzi) : bestSentence(c.hanzi);
  if (!st) return '';
  const chars = [...st.zh], tl = [...c.hanzi].length, hit = new Array(chars.length).fill(false);
  for (let i = 0; i + tl <= chars.length; i++) if (chars.slice(i, i + tl).join('') === c.hanzi) for (let k = 0; k < tl; k++) hit[i + k] = true;
  return chars.map((ch, i) => (hit[i] ? `<mark>${esc(ch)}</mark>` : esc(ch))).join('');
}
const meaningHint = (c) => (hintSentence(c)
  ? `<button class="mhint-btn" type="button" data-act="meaning-hint" id="mhint-btn" aria-controls="mhint-s">${ICONS.bulb}Podpowiedź: zdanie</button>` : '');

export function quizAskView(Q) {
  const c = Q.deck[Q.i];
  const pct = (Q.i / Q.deck.length) * 100;
  const word = Boolean(c.word);
  const chars = [...c.hanzi];
  const tones = word
    ? `<div class="tone-rows">${chars.map((ch, s) => `<div class="tone-line"><span class="tone-ch" lang="zh">${esc(ch)}</span>
        <div class="tones" role="radiogroup" aria-label="Ton sylaby ${s + 1} (${esc(ch)})">${toneRow(Q.tones?.[s] ?? null, s)}</div></div>`).join('')}</div>`
    : `<div class="tones" role="radiogroup" aria-labelledby="tone-label">${toneRow(Q.tone)}</div>`;
  return `<div class="session-top">
      <button class="icon-btn" data-act="end-session" aria-label="Zakończ quiz">${ICONS.close}</button>
      <div class="bar on-dark" role="progressbar" aria-valuemin="0" aria-valuemax="${Q.deck.length}" aria-valuenow="${Q.i}"><i style="width:${pct}%"></i></div>
      <span class="session-n">${Q.i + 1}/${Q.deck.length}</span>
    </div>
    <div class="stage quiz-stage"><div class="quiz-hz${word ? ` is-word len-${Math.min(4, chars.length)}` : ''}" lang="zh">${esc(c.hanzi)}</div></div>
    <form class="quiz-form" id="qz-form" autocomplete="off">
      <label>1. Pinyin bez tonu${word ? ' (całe słowo)' : ''}
        <input id="qz-py" name="py" inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${word ? 'np. women albo wo3men5' : 'np. ma'}">
      </label>
      <div class="field"><span id="tone-label">2. ${word ? 'Tony sylab' : 'Ton'}</span>
        ${tones}
      </div>
      <div class="hint-row">${meaningHint(c)}${lifeHintBtnHTML(c)}</div>${lifeNoteHTML(c)}
      <label>3. Znaczenie (po polsku lub angielsku)
        <input id="qz-mean" name="meaning" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="np. koń">
      </label>
      <p class="mhint-s" id="mhint-s" lang="zh" hidden>${hintSentence(c)}</p>
      <button class="btn primary" type="submit">Sprawdź</button>
    </form>`;
}

export function quizResultView(Q) {
  const r = Q.last;
  const c = r.item;
  const t = toneOf(c.pinyin);
  const plain = c.pinyin.normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
  // Słowo: ton każdej sylaby, np. „3 · lekki”.
  const toneTxt = (arr) => arr.map((x) => (x == null ? '?' : x === 5 ? 'lekki' : x)).join(' · ');
  const row = (label, part, yours, right, extra = '', tag = '') => `<li class="qrow ${part.ok ? 'ok' : 'bad'}">
      <span class="qmark">${part.ok ? ICONS.check : ICONS.close}<span class="sr-only">${part.ok ? 'Dobrze' : 'Błąd'}</span></span>
      <span class="qbody"><b>${label}${tag}</b><small>Twoja odpowiedź: ${yours ? esc(yours) : 'brak'}${part.ok ? '' : `<br>Poprawnie: ${esc(right)}`}</small></span>${extra}</li>`;
  // „Zalicz” przy błędnym znaczeniu (rozumiem znak, choć wpisałem inaczej); po zaliczeniu przycisk cofa.
  const canOverride = r.pending && !r.meaningRaw;
  const overrideBtn = canOverride ? `<button class="q-override${r.override ? ' on' : ''}" type="button" data-act="quiz-override" aria-pressed="${r.override}"
      aria-label="${r.override ? 'Cofnij zaliczenie znaczenia' : 'Zalicz znaczenie mimo innej odpowiedzi'}">${r.override ? 'Cofnij' : `${ICONS.check}Zalicz`}</button>` : '';
  const overrideTag = r.override ? '<span class="q-tag">zaliczone ręcznie</span>' : '';
  const last = Q.i + 1 >= Q.deck.length;
  return `<div class="session-top">
      <button class="icon-btn" data-act="end-session" aria-label="Zakończ quiz">${ICONS.close}</button>
      <div class="bar on-dark" role="progressbar" aria-valuemin="0" aria-valuemax="${Q.deck.length}" aria-valuenow="${Q.i + 1}"><i style="width:${((Q.i + 1) / Q.deck.length) * 100}%"></i></div>
      <span class="session-n">${Q.i + 1}/${Q.deck.length}</span>
    </div>
    <div class="stage quiz-stage">
      <div class="quiz-hz small${c.word ? ' is-word' : ''}" lang="zh">${esc(c.hanzi)}</div>
      <p class="quiz-answer">${esc(c.pinyin)}${speakBtn(c.hanzi)}${!c.word && BY_HANZI.has(c.hanzi) ? notesBtnHTML(c.hanzi) : ''}</p>
      <p class="quiz-meaning">${esc(c.pl)} · ${esc(c.en)}</p>
    </div>
    <ul class="qrows">
      ${row('Pinyin', r.py, r.py.val, plain)}
      ${c.word ? row('Tony', r.tone, r.tone.val.some((x) => x != null) ? toneTxt(r.tone.val) : '', toneTxt(r.tone.want)) : row('Ton', r.tone, r.tone.val ? TONE_LABEL[r.tone.val] : '', TONE_LABEL[t])}
      ${row('Znaczenie', r.meaning, r.meaning.val, `${c.pl}; ${c.en}`, overrideBtn, overrideTag)}
    </ul>
    ${!c.word && BY_HANZI.has(c.hanzi) ? `<div class="q-notes">${notesPanelHTML(c.hanzi)}</div>` : ''}
    <div class="quiz-form"><button class="btn primary" type="button" data-act="quiz-next" id="qz-next">${last ? 'Zobacz wynik' : 'Dalej'}</button></div>`;
}

export function quizSummaryView(Q) {
  const max = Q.deck.length * 3;
  const text = !Q.mode || Q.mode === 'text';
  return `<div class="session-top"><button class="icon-btn" data-act="end-session" aria-label="Zamknij">${ICONS.close}</button></div>
    <div class="summary">
      <p class="summary-score">${Q.full}<span>/${Q.deck.length}</span></p>
      <p class="summary-line">${Q.deck[0]?.sent ? 'zdań' : Q.deck[0]?.word ? 'słów' : 'znaków'} ${text ? 'w pełni poprawnie' : 'poprawnie'}</p>
      ${text ? `<p class="summary-line">Punkty: ${Q.pts} z ${max}</p>` : ''}
      ${Q.miss.length ? `<ul class="miss-list" aria-label="Znaki do powtórki">${Q.miss.map((c) => `<li><span class="hz-sm" lang="zh">${esc(c.hanzi)}</span><span>${esc(c.pinyin)}</span></li>`).join('')}</ul>` : ''}
      <div class="btn-col">
        ${Q.miss.length ? `<button class="btn primary" data-act="quiz-retry">Powtórz błędne</button>${Q.mode !== 'sentence' && Q.miss.some((c) => (c.word ? !isHardWord(c.hanzi) : !c.key.startsWith('c:') && !isHard(c.hanzi))) ? '<button class="btn" data-act="quiz-to-hard">Dodaj błędne do trudnych</button>' : ''}` : ''}
        <button class="btn ${Q.miss.length ? '' : 'primary'}" data-act="end-session">Zamknij</button>
      </div>
    </div>`;
}

// ——— Quiz ze słuchu ———
const sessionTop = (Q, n, closeLabel) => `<div class="session-top">
      <button class="icon-btn" data-act="end-session" aria-label="${closeLabel}">${ICONS.close}</button>
      <div class="bar on-dark" role="progressbar" aria-valuemin="0" aria-valuemax="${Q.deck.length}" aria-valuenow="${n}"><i style="width:${(n / Q.deck.length) * 100}%"></i></div>
      <span class="session-n">${Q.i + 1}/${Q.deck.length}</span>
    </div>`;

const LISTEN_PROMPT = { py: 'Jak to się czyta?', hz: 'Który to znak?', pl: 'Co to znaczy?' };
const LISTEN_PROMPT_W = { ...LISTEN_PROMPT, hz: 'Które to słowo?' };

export function listenView(Q) {
  const c = Q.deck[Q.i];
  const q = Q.q;
  const res = Q.step === 'result' ? Q.last : null;
  const opts = q.options.map((o, i) => {
    const cls = res ? (o.ok ? ' ok' : res.pick === i ? ' bad' : '') : '';
    return `<button class="lopt${q.type === 'hz' ? ' hz' : ''}${cls}" type="button" data-act="listen-pick" data-i="${i}" ${res ? 'disabled' : ''} ${q.type === 'hz' ? 'lang="zh"' : ''}>${esc(o.label)}</button>`;
  }).join('');
  const reveal = res ? `<div class="listen-reveal ${res.ok ? 'ok' : 'bad'}">
      <span class="hz-sm" lang="zh">${esc(c.hanzi)}</span>
      <span><b>${esc(c.pinyin)}</b><small>${esc(c.pl)} · ${esc(c.en)}</small></span></div>
    <div class="quiz-form"><button class="btn primary" type="button" data-act="quiz-next" id="qz-next">${Q.i + 1 >= Q.deck.length ? 'Zobacz wynik' : 'Dalej'}</button></div>` : '';
  return `${sessionTop(Q, res ? Q.i + 1 : Q.i, 'Zakończ quiz')}
    <div class="stage listen-stage">
      <button class="listen-play" type="button" data-act="listen-play" aria-label="Odtwórz jeszcze raz">${ICONS.speaker}</button>
      <button class="listen-slow" type="button" data-act="listen-slow">wolniej</button>
      <p class="listen-q">${(c.word ? LISTEN_PROMPT_W : LISTEN_PROMPT)[q.type]}</p>
    </div>
    <div class="lopts" role="group" aria-label="Odpowiedzi">${opts}</div>
    ${reveal}`;
}

// ——— Tryb „Zdanie”: ułóż z klocków albo przetłumacz ———
export function sentenceView(Q) {
  const c = Q.deck[Q.i];
  const r = Q.step === 'result' ? Q.last : null;
  const last = Q.i + 1 >= Q.deck.length;
  const sel = Q.sel || [];
  if (c.type === 'iplus') {
    const at = c.hanzi.indexOf(c.nw);
    const zh = at < 0 ? esc(c.hanzi) : `${esc(c.hanzi.slice(0, at))}<mark class="ip-w">${esc(c.nw)}</mark>${esc(c.hanzi.slice(at + c.nw.length))}`;
    const opts = c.options.map((o, i) => `<button class="lopt${r ? (o.ok ? ' ok' : Q.ipPick === i ? ' bad' : '') : ''}" type="button" data-act="ip-pick" data-i="${i}" ${r ? 'disabled' : ''}>${esc(o.label)}</button>`).join('');
    const info = r ? `<div class="sq-reveal ${r.ok ? 'ok' : 'bad'}"><b>${r.ok ? 'Dobrze!' : 'Nie tym razem'}</b>
        <p class="ip-new"><span lang="zh">${esc(c.nw)}</span> <b>${esc(c.wpy)}</b> · ${esc(c.wpl.split(/[;,]/).slice(0, 2).join(','))}</p>
        <p class="sq-ans-py">${esc(c.pinyin)}</p><p class="sq-ans-pl">${esc(c.pl)}</p>
        <button class="btn ip-card" type="button" data-act="${BY_WORD.get(c.nw) ? 'open-word' : 'open'}" data-w="${esc(c.nw)}" data-h="${esc(c.nw)}">Karta: <span lang="zh">${esc(c.nw)}</span></button></div>
      <div class="quiz-form"><button class="btn primary" type="button" data-act="quiz-next" id="qz-next">${last ? 'Zobacz wynik' : 'Dalej'}</button></div>` : '';
    return `${sessionTop(Q, r ? Q.i + 1 : Q.i, 'Zakończ quiz')}
      <div class="stage sq-stage"><p class="sq-k">Co znaczy nowe słowo?</p><p class="sq-zh ip-zh" lang="zh">${zh}</p>
        ${Q.showPy || r ? `<p class="sq-py">${esc(c.pinyin)}</p>` : `<button class="sq-pybtn" type="button" data-act="sq-py">Pokaż pinyin</button>`}${speakBtn(c.hanzi)}</div>
      <div class="lopts" role="group" aria-label="Znaczenie nowego słowa">${opts}</div>
      ${info}`;
  }
  if (c.type === 'build') {
    const picked = sel.map((k, j) => `<button class="sq-tile on" type="button" data-act="sq-unpick" data-j="${j}" lang="zh" ${r ? 'disabled' : ''}>${esc(c.parts[k])}</button>`).join('');
    const pool = c.order.map((k) => `<button class="sq-tile" type="button" data-act="sq-pick" data-k="${k}" lang="zh" ${sel.includes(k) || r ? 'disabled' : ''}>${esc(c.parts[k])}</button>`).join('');
    return `${sessionTop(Q, r ? Q.i + 1 : Q.i, 'Zakończ quiz')}
      <div class="stage sq-stage"><p class="sq-k">Ułóż zdanie</p><p class="sq-pl">${esc(c.pl)}</p></div>
      <div class="sq-line${r ? (r.ok ? ' ok' : ' bad') : ''}" aria-label="Twoje zdanie">${picked || '<span class="sq-ph">Dotykaj klocków poniżej</span>'}</div>
      ${r ? sqReveal(c, r, last) : `<div class="sq-pool">${pool}</div>
      <div class="sq-btns"><button class="btn" type="button" data-act="sq-clear" ${sel.length ? '' : 'disabled'}>Wyczyść</button><button class="btn primary" type="button" data-act="sq-check" ${sel.length === c.parts.length ? '' : 'disabled'}>Sprawdź</button></div>`}`;
  }
  return `${sessionTop(Q, r ? Q.i + 1 : Q.i, 'Zakończ quiz')}
    <div class="stage sq-stage"><p class="sq-k">Przetłumacz</p><p class="sq-zh" lang="zh">${esc(c.hanzi)}</p>
      ${Q.showPy || r ? `<p class="sq-py">${esc(c.pinyin)}</p>` : `<button class="sq-pybtn" type="button" data-act="sq-py">Pokaż pinyin</button>`}${speakBtn(c.hanzi)}</div>
    ${r ? sqReveal(c, r, last) : `<form class="quiz-form sq-form" id="sq-form" autocomplete="off"><label>Po polsku<input id="sq-in" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="np. Uczę się chińskiego."></label>
      <button class="btn primary" type="submit">Sprawdź</button></form>`}`;
}
function sqReveal(c, r, last) {
  const mine = c.type === 'tr' ? `<small>Twoja odpowiedź: ${r.val ? esc(r.val) : 'brak'}</small>` : '';
  const over = c.type === 'tr' && !r.auto ? `<button class="q-override${r.ok ? ' on' : ''}" type="button" data-act="sq-override" aria-pressed="${r.ok}">${r.ok ? 'Cofnij' : `${ICONS.check}Zalicz`}</button>` : '';
  return `<div class="sq-reveal ${r.ok ? 'ok' : 'bad'}"><b>${r.ok ? (r.auto ? 'Dobrze!' : 'Zaliczone ręcznie') : 'Nie tym razem'}</b>${over}
      <p class="sq-ans" lang="zh">${esc(c.hanzi)}</p><p class="sq-ans-py">${esc(c.pinyin)}</p><p class="sq-ans-pl">${esc(c.pl)}</p>${mine}</div>
    <div class="quiz-form"><button class="btn primary" type="button" data-act="quiz-next" id="qz-next">${last ? 'Zobacz wynik' : 'Dalej'}</button></div>`;
}

// ——— Napisz znak ———
export const WRITE_HINTS = 2; // ile pierwszych kresek można podejrzeć w trybie Pisanie

export function writeView(Q) {
  const c = Q.deck[Q.i];
  const r = Q.step === 'result' ? Q.last : null;
  const head = `<div class="write-head"><p class="write-py">${esc(c.pinyin)}${speakBtn(c.hanzi)}</p><p class="write-pl">${esc(c.pl)}</p></div>`;
  if (!r) {
    return `${sessionTop(Q, Q.i, 'Zakończ quiz')}
      <div class="stage write-stage">
        ${head}
        <div class="wpad"><svg class="hint-svg" id="hint-svg" viewBox="0 0 1024 1024" aria-hidden="true"></svg><canvas id="wpad" aria-label="Pole do pisania znaku palcem"></canvas>
          <button class="hint-btn" type="button" data-act="write-hint" id="w-hint" ${(Q.hints || 0) >= WRITE_HINTS ? 'disabled' : ''}
            aria-label="Podpowiedź: pokaż kolejną kreskę (zostało ${WRITE_HINTS - (Q.hints || 0)})">${ICONS.bulb}<span class="hint-n">${WRITE_HINTS - (Q.hints || 0)}</span></button></div>
        <div class="write-tools">
          <button class="btn ghost" type="button" data-act="write-undo" id="w-undo" disabled>Cofnij kreskę</button>
          <button class="btn ghost" type="button" data-act="write-clear" id="w-clear" disabled>Wyczyść</button>
        </div>
      </div>
      <div class="quiz-form">
        <button class="btn primary" type="button" data-act="write-check" id="w-check" disabled>Sprawdź</button>
        <button class="btn ghost" type="button" data-act="write-giveup">Nie pamiętam</button>
      </div>`;
  }
  const last = Q.i + 1 >= Q.deck.length;
  let body;
  if (r.gaveUp) {
    body = `<p class="write-verdict bad">Zapamiętaj wzór. Ten znak wróci do powtórki.</p>
      <div class="quiz-form"><button class="btn primary" type="button" data-act="write-verdict" data-ok="0" id="qz-next">${last ? 'Zobacz wynik' : 'Dalej'}</button></div>`;
  } else {
    const pct = Math.round(r.score * 100);
    const good = r.score >= PASS;
    body = `<p class="write-verdict ${good ? 'ok' : 'bad'}">${good ? 'Wygląda dobrze' : 'Kształt odbiega od wzoru'} <b>${pct}%</b></p>
      <p class="write-note">Kreski: wzór ${r.strokes}, Ty ${r.drawn}. Zielony to wzór, różowy to Twój rysunek. Wielkość i położenie nie wpływają na ocenę.</p>
      <div class="quiz-form">
        <button class="btn primary" type="button" data-act="write-verdict" data-ok="${good ? 1 : 0}" id="qz-next">${good ? 'Zaliczone' : 'Do powtórki'}</button>
        <button class="btn ghost" type="button" data-act="write-verdict" data-ok="${good ? 0 : 1}">${good ? 'Jednak do powtórki' : 'Jednak zaliczone'}</button>
      </div>`;
  }
  return `${sessionTop(Q, Q.i + 1, 'Zakończ quiz')}
    <div class="stage write-stage">
      ${head}
      <div class="wpad result"><canvas id="wres" aria-label="Wzór znaku i Twój rysunek"></canvas></div>
    </div>
    ${body}`;
}

// ——— Gramatyka ———
// Zdanie jako rząd kafelków: znak, pinyin i (opcjonalnie) rola w zdaniu w kolorze roli.
function gramSent(segs, { roles = true, act = 'gram-word', picked = null, gl = null } = {}) {
  return `<div class="g-sent">${segs.map((x, i) => {
    if (!x.py && /^[，。？！,.?!]$/.test(x.t)) return `<span class="g-punct" lang="zh">${esc(x.t)}</span>`;
    const R = ROLES[x.r] || ROLES.X;
    const st = roles && R.name ? ` style="--rc:${R.c}"` : '';
    return `<button class="gw${roles && R.name ? ' has-r' : ''}${picked === i ? ' on' : ''}" type="button" data-act="${act}" data-i="${i}" data-t="${esc(x.t)}"${st}><span lang="zh">${esc(x.t)}</span><small>${esc(x.py)}</small>${gl?.[i] ? `<i class="gl">${esc(gl[i])}</i>` : ''}${roles && R.name ? `<em>${esc(R.name)}</em>` : ''}</button>`;
  }).join('')}</div>`;
}
// Polskie zdanie z kolorami: {indeksy|słowo} → słowo w kolorze roli chińskiego odpowiednika; dotknięcie podświetla odpowiednie kafelki.
function gramPl(pa, segs) {
  let out = ''; let last = 0;
  for (const m of pa.matchAll(/\{([\d,]+)\|([^}]*)\}/g)) {
    out += esc(pa.slice(last, m.index));
    const ids = m[1].split(',').map(Number);
    const c = ids.map((i) => ROLES[segs[i]?.r]).find((R) => R?.name)?.c || 'var(--ink)';
    out += `<button class="pw" type="button" data-act="gram-hl" data-ids="${ids.join(',')}" style="--rc:${c}">${esc(m[2])}</button>`;
    last = m.index + m[0].length;
  }
  return out + esc(pa.slice(last));
}
function gramExample(e) {
  const segs = parseSent(e.s);
  if (!e.gl) return `<div class="g-exm">${gramSent(segs)}<p class="g-pl">${esc(e.pl)}</p></div>`;
  const lit = segs.map((x, i) => (e.gl[i] ? `<span style="--rc:${(ROLES[x.r] || ROLES.X).c}"${ROLES[x.r]?.name ? ' class="c"' : ''}>${esc(e.gl[i])}</span>` : '')).filter(Boolean).join(' ');
  return `<div class="g-exm">${gramSent(segs, { gl: e.gl })}
    <p class="g-lit"><small>Dosłownie (szyk chiński)</small>${lit}</p>
    <p class="g-plc"><small>Po polsku</small>${gramPl(e.pa, segs)}</p></div>`;
}
const gramBest = (id) => state.gram?.[id] || 0;
export function gramWordSheet(t) {
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet" role="dialog" aria-modal="true" aria-label="Słowa w ${esc(t)}"><div class="grab" aria-hidden="true"></div>
      <p class="word-hz" lang="zh">${esc(t)}</p><p class="muted" style="text-align:center">Dotknij słowa, żeby zobaczyć tłumaczenie.</p>
      <p class="t-rule g-split">${richRule(t)}</p>
      <button class="btn" type="button" data-act="close-sheet">Zamknij</button></section>`;
}
function gramExercise(l, g) {
  const it = g.items[g.i];
  const head = `<div class="g-ex-top"><span>Zadanie ${g.i + 1} / ${g.items.length}</span><span class="g-score">✓ ${g.ok}</span><button class="g-x" type="button" data-act="gram-exit" aria-label="Zakończ ćwiczenie">✕</button></div><div class="g-prog"><i style="width:${(g.i / g.items.length) * 100}%"></i></div>`;
  const done = g.res != null;
  const verdict = done ? `<p class="g-verdict ${g.res ? 'ok' : 'bad'}">${g.res ? 'Dobrze!' : 'Nie tym razem.'}</p>` : '';
  const next = done ? `<button class="btn primary g-next" type="button" data-act="gram-next">${g.i + 1 < g.items.length ? 'Dalej' : 'Wynik'}</button>` : '';
  let body = '';
  if (it.k === 'order') {
    const pool = g.pool.map((si, j) => (g.pick.includes(j) ? `<span class="gw ghost"></span>` : `<button class="gw" type="button" data-act="gram-pick" data-j="${j}"><span lang="zh">${esc(it.segs[si].t)}</span></button>`)).join('');
    const ans = g.pick.map((j, k) => `<button class="gw" type="button" data-act="gram-unpick" data-k="${k}" ${done ? 'disabled' : ''}><span lang="zh">${esc(it.segs[g.pool[j]].t)}</span></button>`).join('');
    body = `<p class="g-q">Ułóż zdanie: <b>„${esc(it.pl)}”</b></p>
      <div class="g-answer${done ? (g.res ? ' ok' : ' bad') : ''}">${ans || '<span class="muted">Dotykaj kafelków poniżej w dobrej kolejności</span>'}</div>
      ${done ? `<p class="g-sub">Poprawnie:</p>${gramSent(it.segs)}` : `<div class="g-pool">${pool}</div><div class="btn-row"><button class="btn" type="button" data-act="gram-clear" ${g.pick.length ? '' : 'disabled'}>Wyczyść</button><button class="btn primary" type="button" data-act="gram-check" ${g.pick.length === g.pool.length ? '' : 'disabled'}>Sprawdź</button></div>`}`;
  } else if (it.k === 'role') {
    const R = ROLES[it.want];
    body = `<p class="g-q">Wskaż w zdaniu: <b style="color:${R.c}">${esc(R.name)}</b><br><small class="muted">${esc(R.tip)}</small></p>
      ${done ? gramSent(it.segs) : gramSent(it.segs, { roles: false, act: 'gram-role' })}<p class="g-sub">${esc(it.pl)}</p>`;
  } else if (it.k === 'fill') {
    const [a, b] = it.q.split('___');
    body = `<p class="g-q">Uzupełnij lukę: <small class="muted">„${esc(it.pl)}”</small></p>
      <p class="g-fillq" lang="zh">${esc(a)}<span class="g-gap${done ? (g.res ? ' ok' : ' bad') : ''}">${done ? esc(it.a) : '？'}</span>${esc(b)}</p>
      <div class="g-opts">${it.o.map((o) => `<button class="btn${done && o === it.a ? ' g-right' : ''}${done && o === g.val && !g.res ? ' g-wrong' : ''}" type="button" data-act="gram-opt" data-v="${esc(o)}" ${done ? 'disabled' : ''} lang="zh">${esc(o)}</button>`).join('')}</div>`;
  } else {
    body = `<p class="g-q">Które zdanie jest poprawne?</p>
      <div class="g-opts col">${it.o.map((o) => `<button class="btn g-fix${done && o === it.good ? ' g-right' : ''}${done && o === g.val && !g.res ? ' g-wrong' : ''}" type="button" data-act="gram-opt" data-v="${esc(o)}" ${done ? 'disabled' : ''} lang="zh">${esc(o)}</button>`).join('')}</div>
      ${done ? `<p class="g-why">${richRule(esc(it.why))}</p>` : ''}`;
  }
  return `<div class="panel g-ex">${head}${body}${verdict}${next}</div>`;
}
export function grammarView(ui) {
  const l = ui.gramId && BY_LESSON.get(ui.gramId);
  if (l) {
    const g = ui.gr && ui.gr.id === l.id ? ui.gr : null;
    const best = gramBest(l.id);
    if (g && g.end) {
      const pct = Math.round((g.ok / g.items.length) * 100);
      return `<section class="topic gram"><a class="t-back" href="#/grammar">${ICONS.back || '‹'} Gramatyka</a>
        <div class="panel g-end"><p class="g-end-hz" lang="zh">${esc(l.icon)}</p><h2>${g.ok} / ${g.items.length}</h2><p class="muted">${pct >= 90 ? 'Świetnie, ta lekcja jest opanowana.' : pct >= 60 ? 'Dobrze! Jeszcze jedna runda i będzie pewnie.' : 'Przeczytaj jeszcze raz regułę i spróbuj ponownie.'}</p>
        <div class="btn-row"><button class="btn primary" type="button" data-act="gram-start" data-id="${l.id}">Jeszcze raz</button><button class="btn" type="button" data-act="gram-exit">Wróć do lekcji</button></div></div></section>`;
    }
    if (g) return `<section class="topic gram"><a class="t-back" href="#/grammar">${ICONS.back || '‹'} Gramatyka</a>
      <header class="t-head"><span class="t-ico g-ico" lang="zh">${esc(l.icon)}</span><div><h1>${esc(l.title)}</h1><p class="muted">Ćwiczenia (schemat i reguła są ukryte, żeby nie podpowiadać)</p></div></header>
      ${gramExercise(l, g)}</section>`;
    const used = [...new Set(l.ex.flatMap((e) => parseSent(e.s).map((x) => x.r)))].filter((r) => ROLES[r]?.name);
    return `<section class="topic gram">
      <a class="t-back" href="#/grammar">${ICONS.back || '‹'} Gramatyka</a>
      <header class="t-head"><span class="t-ico g-ico" lang="zh">${esc(l.icon)}</span><div><h1>${esc(l.title)}</h1><p class="muted">${esc(l.sub)}${best ? ` · najlepszy wynik ${best}%` : ''}</p></div></header>
      <p class="t-rule">${richRule(l.rule)}</p>
      <h3 class="t-more">Schemat zdania</h3>
      <p class="muted g-howto">Pod każdym znakiem jest dosłowne znaczenie, a w polskim zdaniu te same kolory pokazują, gdzie „wędruje” każde słowo. Dotknij polskiego słowa, żeby podświetlić jego chiński odpowiednik.</p>
      ${l.ex.map(gramExample).join('')}
      <div class="g-legend">${used.map((r) => `<p><i style="background:${ROLES[r].c}"></i><b>${esc(ROLES[r].name)}</b> <span>${esc(ROLES[r].tip)}</span></p>`).join('')}</div>
      ${l.points?.length ? `<h3 class="t-more">Warto wiedzieć</h3><ul class="g-points">${l.points.map((p) => `<li>${richRule(esc(p))}</li>`).join('')}</ul>` : ''}
      ${`<div class="panel t-quiz"><h2>Ćwiczenia</h2><p class="muted">Ułóż zdania, wskaż części zdania, uzupełnij luki i popraw błędy.${best ? ` Twój najlepszy wynik: ${best}%.` : ''}</p>
        <div class="btn-row"><button class="btn primary" type="button" data-act="gram-start" data-id="${l.id}">Ćwicz</button></div></div>`}
    </section>`;
  }
  return `<section class="topics gram"><h1 class="t-title">Gramatyka</h1>
    <p class="muted">Jak budować chińskie zdania: szyk, 了, 把, porównania i inne. Każda lekcja ma kolorowy schemat zdania i ćwiczenia.</p>
    ${GLEVELS.map(([lv, name]) => `<h3 class="t-more">${esc(name)}</h3><div class="t-list g-list">${LESSONS.filter((x) => x.lv === lv).map((x) => { const b = gramBest(x.id); return `<a class="t-card g-card" href="#/grammar/${x.id}"><span class="t-ico g-ico" lang="zh">${esc(x.icon)}</span><span class="t-txt"><b>${esc(x.title)}</b><small>${esc(x.sub)}${b ? ` · ${b}%` : ''}</small><span class="t-bar"><i style="width:${b}%"></i></span></span></a>`; }).join('')}</div>`).join('')}
  </section>`;
}

// ——— Wyzwanie tygodnia (karta na Start) ———
export function weeklyCardHTML() {
  const me = currentId();
  if (!me) return '';
  const wk = weekKey();
  const t = weeklyTopic(wk);
  if (!t) return '';
  const left = 7 - ((new Date().getDay() + 6) % 7);
  const mine = weeklyTryOf(me, wk);
  const row = (id) => { const info = profileInfo(id);
    const tr = weeklyTryOf(id, wk);
    return `<p class="wk-row">${avatarHTML(id, 'sm')}<b>${esc(info.name)}</b>${tr ? `<span class="wk-mid">${tr.pct == null ? (Date.now() - (tr.at || 0) > 36e5 ? 'przerwany' : 'w trakcie…') : `${tr.pct}%`}</span>` : '<span class="wk-no">jeszcze nie</span>'}</p>`; };
  return `<section class="wk-card" style="--tc:${t.color}">
    <div class="wk-top"><span class="t-ico" lang="zh">${esc(t.icon)}</span><div><small>Wyzwanie tygodnia · ${left === 1 ? 'ostatni dzień' : `jeszcze ${left} dni`}</small><b>${esc(t.name)}</b><span>Quiz z podstawowych słów tematu · +${WEEKLY_BONUS} pkt za ukończenie. Masz jedno podejście w tygodniu, a wyjście z quizu też je zużywa.</span></div></div>
    <div class="wk-rows">${PROFILE_IDS.map(row).join('')}</div>
    <div class="btn-row">${mine ? '' : `<button class="btn primary" type="button" data-act="weekly-quiz">Quiz tygodnia</button>`}<a class="btn" href="#/topics/${t.id}">Zobacz temat</a></div>
  </section>`;
}

// ——— Wspólne notatki ———
const NOTE_ICON = svg('<path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 14h8M8 18h5"/>');
export function heroNotesBtn() {
  const n = boardUnseen();
  return `<button class="hero-notes" type="button" data-act="board-open" aria-label="Notatki${n ? `, ${n} nowe` : ''}">${NOTE_ICON}${n ? `<i>${n}</i>` : ''}</button>`;
}
const fmtNoteTime = (t) => { const d = new Date(t); return `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
export function boardSheetView(f = {}) {
  const me = currentId();
  const list = boardAll().filter((n) => !f.filter || n.cat === f.filter);
  const ed = f.edit ? boardAll().find((n) => n.id === f.edit && n.by === me) : null;
  const cat = f.cat || ed?.cat || 'idea';
  const catName = Object.fromEntries(NOTE_CATS);
  return `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet board" role="dialog" aria-modal="true" aria-label="Notatki"><div class="grab" aria-hidden="true"></div>
      <h2>Notatki</h2><p class="muted">Pomysły na zmiany, błędy i słowa do dodania. Widzicie je oboje.</p>
      <form class="bd-form" id="bd-form">
        <div class="bd-cats">${NOTE_CATS.map(([k, n]) => `<button type="button" class="bd-cat c-${k}${k === cat ? ' on' : ''}" data-act="board-cat" data-c="${k}">${n}</button>`).join('')}</div>
        <textarea id="bd-text" rows="3" maxlength="1000" placeholder="Np. dodać temat „Sport”">${ed ? esc(ed.text) : ''}</textarea>
        <div class="btn-row">${ed ? `<button class="btn" type="button" data-act="board-cancel">Anuluj</button>` : ''}<button class="btn primary" type="submit">${ed ? 'Zapisz zmiany' : 'Dodaj notatkę'}</button></div>
      </form>
      <div class="bd-filter"><button type="button" class="bd-f${!f.filter ? ' on' : ''}" data-act="board-filter" data-c="">Wszystkie</button>${NOTE_CATS.map(([k, n]) => `<button type="button" class="bd-f${f.filter === k ? ' on' : ''}" data-act="board-filter" data-c="${k}">${n}</button>`).join('')}</div>
      <div class="bd-list">${list.length ? list.map((n) => `<article class="bd-note${n.by === me ? ' mine' : ''}${n.st ? ` st-${n.st}` : ''}">
        <header>${avatarHTML(n.by, 'sm')}<b>${esc(profileInfo(n.by).name)}</b><span class="bd-cat c-${n.cat}">${esc(catName[n.cat] || 'Inne')}</span>${n.st ? `<span class="bd-st ${n.st}">${n.st === 'done' ? '✓ Zrobione' : '⏳ Oczekuje'}</span>` : ''}<time>${fmtNoteTime(n.at)}${n.edAt ? ' · edytowano' : ''}</time></header>
        <p>${esc(n.text).replace(/\n/g, '<br>')}</p>
        <div class="bd-acts"><button type="button" class="st${n.st === 'done' ? ' on' : ''}" data-act="board-st" data-by="${n.by}" data-id="${n.id}" data-s="done">✓ Zrobione</button><button type="button" class="st${n.st === 'wait' ? ' on' : ''}" data-act="board-st" data-by="${n.by}" data-id="${n.id}" data-s="wait">⏳ Oczekuje</button>${n.by === me ? `<button type="button" data-act="board-edit" data-id="${n.id}">Edytuj</button><button type="button" class="${f.confirm === n.id ? 'sure' : ''}" data-act="board-del" data-id="${n.id}">${f.confirm === n.id ? 'Na pewno usunąć?' : 'Usuń'}</button>` : ''}</div>
      </article>`).join('') : '<p class="muted bd-empty">Jeszcze nie ma notatek.</p>'}</div>
    </section>`;
}

// ——— Książki (mini-historie HSK 1–2) ———
const pyOf = (tok) => { if (tok.py) return tok.py; const e = entryOf(tok.t); return e ? String(e.pinyin).split(/[;,]/)[0].trim() : ''; };
// Słowo jest „nieznane”, gdy któryś jego znak z bazy jest nieznany albo nie ma w nim żadnego znaku z bazy (imiona, słowa spoza listy).
const tokUnknown = (w) => { const hz = [...w].filter((h) => BY_HANZI.has(h)); return !hz.length || !hz.every((h) => isKnown(h)); };
export const bookPyMode = () => { try { return localStorage.getItem('bothanzi:bookpy') || 'unk'; } catch { return 'unk'; } };
export function bookKnownPct(b) {
  const han = [...b.pages.map((p) => plainZh(p.zh)).join('')].filter((c) => BY_HANZI.has(c));
  return han.length ? Math.round((han.filter((c) => isKnown(c)).length / han.length) * 100) : 0;
}
// Interpunkcja zamykająca klei się do poprzedniego słowa, otwierająca do następnego (żadna linia nie zaczyna się od „。”).
const OPEN_P = /^[“‘（《「]+$/;
function bookText(zh, mode) {
  const groups = [];
  let pre = '';
  for (const t of tokenize(zh)) {
    if (!t.han) {
      const chars = [...t.t];
      let k = 0;
      while (k < chars.length && !OPEN_P.test(chars[k])) k++;   // część zamykająca
      const close = chars.slice(0, k).join(''), open = chars.slice(k).join('');
      if (close) { if (groups.length) groups[groups.length - 1].post += close; else pre += close; }
      pre += open;
      continue;
    }
    const unk = tokUnknown(t.t);
    const showPy = mode === 'all' || (mode === 'unk' && unk);
    groups.push({ pre, post: '', w: `<button class="bk-w${unk ? ' unk' : ''}" type="button" data-act="book-word" data-w="${esc(t.t)}"><small class="bk-py">${showPy ? esc(pyOf(t)) : '&nbsp;'}</small><span>${esc(t.t)}</span></button>` });
    pre = '';
  }
  return groups.map((g) => `<span class="bk-g">${g.pre ? `<span class="bk-p">${esc(g.pre)}</span>` : ''}${g.w}${g.post ? `<span class="bk-p">${esc(g.post)}</span>` : ''}</span>`).join('') + (pre ? `<span class="bk-p">${esc(pre)}</span>` : '');
}
export function booksView(ui) {
  const b = ui.bookId && BY_BOOK.get(ui.bookId);
  if (b) {
    const n = b.pages.length;
    const i = Math.max(0, Math.min(n, ui.bookPage || 0)); // i === n → strona końcowa
    const head = `<a class="t-back" href="#/books">${ICONS.back || '‹'} Książki</a>`;
    if (i === n) {
      const pct = bookKnownPct(b);
      const unk = [...new Set(b.pages.flatMap((p) => tokenize(p.zh).filter((t) => t.han && tokUnknown(t.t)).map((t) => t.t)))];
      return `<section class="bk-reader bk-${b.style}">${head}
        <div class="panel bk-end"><p class="bk-end-zh" lang="zh">完</p><h2>${esc(b.pl)}</h2><p class="muted">Koniec! Znasz ${pct}% znaków w tej książce.</p>
        ${unk.length ? `<h3 class="t-more">Słowa do poznania</h3><p class="bk-unk">${unk.map((w) => `<button class="bk-w unk" type="button" data-act="book-word" data-w="${esc(w)}"><small class="bk-py">${esc(pyOf({ t: w }))}</small><span>${esc(w)}</span></button>`).join('')}</p>` : ''}
        <div class="btn-row"><a class="btn" href="#/books/${b.id}/1">Od początku</a><a class="btn primary" href="#/books">Inne książki</a></div></div></section>`;
    }
    const p = b.pages[i];
    const mode = bookPyMode();
    return `<section class="bk-reader bk-${b.style}" data-book="${b.id}" data-page="${i}">
      ${head}
      <header class="bk-top"><div><b lang="zh">${esc(b.zh)}</b><small>${esc(b.pl)} · strona ${i + 1} z ${n}</small></div>
        <div class="bk-tools">
          <button class="bk-tool${mode !== 'unk' ? ' on' : ''}" type="button" data-act="book-py" aria-label="Pinyin: ${mode === 'all' ? 'nad wszystkimi' : mode === 'none' ? 'ukryty' : 'nad nieznanymi'}"><span lang="zh">拼</span><small>${mode === 'all' ? 'wszystko' : mode === 'none' ? 'brak' : 'nowe'}</small></button>
          <button class="bk-tool" type="button" data-act="book-say" aria-label="Odsłuchaj stronę">${ICONS.speaker}</button>
        </div></header>
      <div class="bk-prog"><i style="width:${((i + 1) / n) * 100}%"></i></div>
      <article class="bk-page">
        ${p.sc ? sceneSVG(p.sc, b.style, p.pl) : ''}
        <p class="bk-text${mode === 'none' ? ' nopy' : ''}" lang="zh">${bookText(p.zh, mode)}</p>
        <button class="bk-trbtn" type="button" data-act="book-tr" aria-expanded="${ui.bookTr ? 'true' : 'false'}">${ui.bookTr ? 'Ukryj tłumaczenie' : 'Pokaż tłumaczenie'}</button>
        ${ui.bookTr ? `<p class="bk-tr">${esc(p.pl)}</p>` : ''}
      </article>
      <nav class="bk-nav">
        ${i > 0 ? `<a class="btn" href="#/books/${b.id}/${i}" aria-label="Poprzednia strona">‹ Wstecz</a>` : '<span></span>'}
        <a class="btn primary" href="#/books/${b.id}/${i + 2}">${i + 1 < n ? 'Dalej ›' : 'Koniec ›'}</a>
      </nav>
    </section>`;
  }
  return `<section class="topics books"><h1 class="t-title">Książki</h1>
    <p class="muted">Krótkie historie z codziennym słownictwem HSK 1–2. Słowa, których jeszcze nie znasz, są podkreślone: dotknij, żeby zobaczyć wymowę i tłumaczenie.</p>
    <div class="bk-list">${BOOKS.map((x) => {
      const pr = state.books?.[x.id];
      const last = pr?.last || 0;
      const done = pr?.done;
      const pct = bookKnownPct(x);
      return `<a class="bk-card bk-${x.style}" href="#/books/${x.id}/${done ? 1 : Math.max(1, last + 1)}">
        <div class="bk-cover">${sceneSVG(x.pages[0].sc, x.style, x.pl)}<b lang="zh">${esc(x.zh)}</b></div>
        <div class="bk-meta"><h2>${esc(x.pl)}</h2><p>${esc(x.blurb)}</p>
          <small>${esc(x.level)} · ${x.pages.length} stron · znasz ${pct}% znaków</small>
          <span class="bk-state">${done ? '✓ Przeczytana' : last ? `Czytaj dalej · strona ${last + 1}` : 'Zacznij czytać'}</span></div></a>`;
    }).join('')}</div></section>`;
}
