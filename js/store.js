// Stan aplikacji w localStorage. Jedno źródło prawdy: `state`.
// known:    { [hanzi]: timestamp }              znaki opanowane
// hard:     [hanzi]                              znaki z bazy dodane do „trudnych”
// hardAt:   { [hanzi]: timestamp }              kiedy znak trafił do trudnych (sortowanie „od najnowszych”; starsze zapisy go nie mają)
// vhard:    [hanzi]                              „bardzo trudne”: podzbiór trudnych (ręcznie albo po 3 błędach z rzędu)
// missRun:  { [hanzi]: błędy z rzędu }          licznik do automatycznego „bardzo trudnego”
// okRun:    { [hanzi]: dobre odpowiedzi z rzędu w quizach } ≥ 3 = znak opanowany (błąd zeruje)
// hardWords: [słowo], hardWordsAt: { [słowo]: timestamp }  trudne słowa (zakładka Trudne → Słowa)
// wordOkRun: { [słowo]: dobre z rzędu }       opanowanie słów (osobno od znaków)
// challenges: [{ id, from, h, mode, day, at, done, ok, doneAt }]  wyzwania dnia OTRZYMANE przez ten profil
//            (zapisuje je nadawca w profilu odbiorcy; odbiorca uzupełnia wynik; nadawca czyta wynik stąd)
// seenRes:  [id]                                  wyniki wysłanych wyzwań, które nadawca już widział (komunikat raz)
// priority: [hanzi]                               znaki po błędzie w wyzwaniu: trafiają do najbliższego ćwiczenia
// charge:   liczba dobrych odpowiedzi w quizach (też wyzwaniach); HARD_COST odblokowuje trudne wyzwanie, wysłanie je zużywa
// stats:    { [dzień]: { first, err, seen, tone, perfect, longest, wb, ww, lp } } dane do podsumowań (patrz statX)
// masteredAt: { [hanzi]: timestamp } kiedy znak został opanowany (podsumowania)
// hints:    [{ id, from, h, text, at, shown, done, helped }] wskazówki z koła ratunkowego OTRZYMANE przez ten profil
// badges:   { [id]: { at, week } } zdobyte odznaki
// recapSeen: { [klucz]: true } obejrzane podsumowania
// eggs:     niespodzianki STOPY / ALEK STANIO: null = domyślnie (Asia tak, Kuba nie), true/false = wybór profilu
// hardSeen: czy animacja odblokowania trudnego wyzwania już się pokazała (zerowane po wysłaniu)
// custom:   [{ id, hanzi, pinyin, en, pl, note }] własne fiszki
// srs:      { [key]: { box, due } }              powtórki (key = hanzi lub „c:<id>”)
// activity: { 'YYYY-MM-DD': liczba ocenionych kart }
// theme:    id rodziny kolorystycznej z js/themes.js ('las', 'herbata', 'zmierzch', 'noc', 'tusz', 'bursztyn', 'granat', 'luxury', 'cynober')
// themeMode: 'auto' | 'dark' | 'light' (null = starszy zapis; migracja w js/themes.js)
// log:      { 'YYYY-MM-DD': { r: powtórki, g: oceny do retencji, ok: poprawne, t: czas nauki w ms } }
// showTr:   czy pokazywać tłumaczenie zdań przykładowych (ikona tłumacza w rogu zdania)
// learnPref: { size: '5'|'10'|'15'|'custom', custom: liczba } ostatni wybór liczby znaków w „Ucz się nowych”

// Profile: dwie osoby (Asia, Kuba), każda z własnym stanem (jak wyżej) + nazwą i zdjęciem.
// localStorage `bothanzi:v2` = { v:2, profiles:{ asia:{ name, avatar, state, ts, base }, kuba:{…} }, sync:{ code }, legacy }.
//   ts   = czas ostatniej zmiany lokalnej, base = ts wersji, o której wiemy, że jest już w chmurze (patrz js/sync.js),
//   legacy = postęp z wersji sprzed profili (`bothanzi:v1`), czeka na przypisanie do profilu.
// `state` to roboczy stan AKTYWNEGO profilu (obiekt zmieniany w miejscu przy zmianie profilu). Aktywny profil żyje w sessionStorage,
// więc po świeżym uruchomieniu aplikacji wraca ekran wyboru, a odświeżenie strony w trakcie sesji go nie wywołuje.
// `bothanzi:ui` = { theme, themeMode } aktywnego profilu, czytane przez skrypt w <head> (motyw przed pierwszym malowaniem).

const KEY = 'bothanzi:v2';
const LEGACY_KEY = 'bothanzi:v1';
const UI_KEY = 'bothanzi:ui';
const ME_KEY = 'bothanzi:me';
const LAST_KEY = 'bothanzi:last';

export const PROFILE_IDS = ['asia', 'kuba'];
const NAMES = { asia: 'Asia', kuba: 'Kuba' };

const defaults = () => ({ known: {}, hard: [], hardAt: {}, vhard: [], missRun: {}, okRun: {}, hardWords: [], hardWordsAt: {}, wordOkRun: {}, challenges: [], seenRes: [], priority: [], charge: 0, hardSeen: false, eggs: null, stats: {}, masteredAt: {}, hints: [], saved: [], notes: {}, brags: [], cel: null, badges: {}, recapSeen: {}, custom: [], sents: [], srs: {}, activity: {}, log: {}, theme: 'las', themeMode: null, showTr: false, learnPref: { size: '10', custom: 12 } });
const clone = (o) => JSON.parse(JSON.stringify(o));
const emptyRec = (id) => ({ name: NAMES[id], avatar: null, state: defaults(), ts: 0, base: 0 });
const hasProgress = (s) => Boolean(s && (Object.keys(s.known || {}).length || (s.custom || []).length || Object.keys(s.activity || {}).length || (s.hard || []).length));

function loadDb() {
  const db = { v: 2, profiles: {}, sync: { code: '' }, legacy: null };
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch { /* uszkodzony zapis */ }
  for (const id of PROFILE_IDS) {
    const r = raw?.profiles?.[id] || {};
    db.profiles[id] = { ...emptyRec(id), ...r, state: { ...defaults(), ...(r.state || {}) } };
  }
  if (raw?.v === 2) {
    db.sync = { code: '', ...(raw.sync || {}) };
    db.legacy = raw.legacy || null;
  } else {
    try {
      const old = JSON.parse(localStorage.getItem(LEGACY_KEY));
      if (hasProgress(old)) db.legacy = { ...defaults(), ...old };
    } catch { /* brak starego zapisu */ }
  }
  return db;
}

const db = loadDb();
export const state = defaults();
let me = null;
const listeners = new Set();

function replaceState(src) {
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, defaults(), clone(src));
}

function persist() {
  try {
    if (me) db.profiles[me].state = state;
    localStorage.setItem(KEY, JSON.stringify(db));
    if (me) localStorage.setItem(UI_KEY, JSON.stringify({ theme: state.theme, themeMode: state.themeMode }));
  } catch { /* tryb prywatny / brak miejsca */ }
}

// kind: 'local' (zmiana zrobiona na tym urządzeniu → trzeba wysłać do chmury) | 'remote' (przyszły dane z chmury → odśwież widok)
function emit(kind) { listeners.forEach((fn) => fn(kind)); }
export function onChange(fn) { listeners.add(fn); }

export function save() {
  if (me) db.profiles[me].ts = Date.now();
  persist();
  emit('local');
}

// ——— Profile ———
export const currentId = () => me;

export function selectProfile(id) {
  if (!PROFILE_IDS.includes(id)) return false;
  if (me) db.profiles[me].state = clone(state);
  me = id;
  replaceState(db.profiles[id].state);
  db.profiles[id].state = state;
  try { sessionStorage.setItem(ME_KEY, id); localStorage.setItem(LAST_KEY, id); } catch { /* ignoruj */ }
  persist();
  return true;
}

export function leaveProfile() {
  if (!me) return;
  db.profiles[me].state = clone(state);
  me = null;
  try { sessionStorage.removeItem(ME_KEY); } catch { /* ignoruj */ }
  persist();
}

export function profileInfo(id) { const r = db.profiles[id]; return { id, name: r.name, avatar: r.avatar }; }
export const profileList = () => PROFILE_IDS.map(profileInfo);
export const peerState = (id) => (id === me ? state : db.profiles[id].state);
export const knownCountOf = (id) => Object.keys(peerState(id).known || {}).length;

export function setProfileName(id, name) {
  db.profiles[id].name = String(name).trim().slice(0, 16) || NAMES[id];
  db.profiles[id].ts = Date.now();
  persist();
  emit('local');
}

export function setProfileAvatar(id, dataUrl) {
  db.profiles[id].avatar = dataUrl || null;
  db.profiles[id].ts = Date.now();
  persist();
  emit('local');
}

// Kto ma znak: lista profili, w których jest „znany” lub „trudny” (trudny ma pierwszeństwo: obwódka na czerwono).
export function whoHas(h) {
  return PROFILE_IDS.flatMap((id) => {
    const s = peerState(id);
    const hard = (s.hard || []).includes(h);
    const mastered = !hard && Boolean(s.known?.[h]) && (s.okRun?.[h] || 0) >= MASTER_RUN; // opanowany: złota obwódka
    return hard || s.known?.[h] ? [{ ...profileInfo(id), hard, mastered }] : [];
  });
}

// ——— Postęp sprzed profili ———
export const legacyCount = () => (db.legacy ? Object.keys(db.legacy.known || {}).length : 0);
export const hasLegacy = () => Boolean(db.legacy);

export function adoptLegacy(id) {
  if (!db.legacy) return;
  const rec = db.profiles[id];
  const cur = id === me ? state : rec.state;
  const next = hasProgress(cur) ? mergeState(cur, db.legacy, 0, 1) : { ...defaults(), ...db.legacy };
  if (id === me) replaceState(next); else rec.state = next;
  rec.ts = Date.now();
  db.legacy = null;
  persist();
  emit('local');
}

export function dropLegacy() {
  db.legacy = null;
  persist();
}

// ——— Scalanie dwóch wersji tego samego profilu (zmiany na dwóch urządzeniach) ———
// Znane, trudne i własne fiszki: suma. SRS: dalsze pudełko wygrywa. Aktywność i log: większa wartość dnia.
// Pola pojedyncze (motyw itd.): wersja o nowszym `ts`.
// Scalanie obiektów liczników: liczby → większa (poza „first” = wcześniejsza minuta), true wygrywa, obiekty rekurencyjnie.
function deepMax(x, y) {
  if (x == null) return clone(y ?? {});
  if (y == null) return clone(x);
  const out = {};
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
    const p = x[k], q = y[k];
    if (p == null || q == null) out[k] = clone(p ?? q);
    else if (typeof p === 'number' && typeof q === 'number') out[k] = k === 'first' ? Math.min(p, q) : Math.max(p, q);
    else if (Array.isArray(p) || Array.isArray(q)) out[k] = Array.isArray(p) && Array.isArray(q) ? p.map((v, i) => (typeof v === 'number' ? Math.max(v, q[i] || 0) : v)) : clone(p);
    else if (typeof p === 'object' && typeof q === 'object') out[k] = deepMax(p, q);
    else out[k] = p === true || q === true ? true : p;
  }
  return out;
}
export function mergeState(a, b, tsA, tsB) {
  const newer = tsB > tsA ? b : a;
  const out = { ...defaults(), ...clone(newer) };
  out.known = { ...(b.known || {}), ...(a.known || {}) };
  for (const h of Object.keys(out.known)) out.known[h] = Math.max(a.known?.[h] || 0, b.known?.[h] || 0);
  out.hard = [...new Set([...(a.hard || []), ...(b.hard || [])])];
  out.hardAt = {};
  for (const h of out.hard) { const t = Math.max(a.hardAt?.[h] || 0, b.hardAt?.[h] || 0); if (t) out.hardAt[h] = t; }
  out.hardWords = [...new Set([...(a.hardWords || []), ...(b.hardWords || [])])];
  out.hardWordsAt = {};
  for (const w of out.hardWords) { const t = Math.max(a.hardWordsAt?.[w] || 0, b.hardWordsAt?.[w] || 0); if (t) out.hardWordsAt[w] = t; }
  // Wyzwania: suma po id; rozwiązana wersja wygrywa (wynik od odbiorcy). Ostatnie 40.
  const ch = new Map();
  for (const c of [...(a.challenges || []), ...(b.challenges || [])]) { const o = ch.get(c.id); if (!o || (c.done && !o.done)) ch.set(c.id, c); }
  out.challenges = [...ch.values()].sort((x, y) => x.at - y.at).slice(-40);
  // Wskazówki (koło ratunkowe): suma po id; wersja rozwiązana / pokazana wygrywa.
  const hm = new Map();
  for (const x of [...(a.hints || []), ...(b.hints || [])]) {
    const o = hm.get(x.id);
    hm.set(x.id, o ? { ...o, ...x, shown: o.shown || x.shown, done: o.done || x.done, helped: o.helped || x.helped } : x);
  }
  out.hints = [...hm.values()].sort((x, y) => x.at - y.at).slice(-40);
  // Uratowane dni serii (ratunek od drugiej osoby): suma po id; „pokazane” wygrywa.
  const sm = new Map();
  for (const x of [...(a.saved || []), ...(b.saved || [])]) { const o = sm.get(x.id); sm.set(x.id, o ? { ...o, ...x, shown: o.shown || x.shown } : x); }
  out.saved = [...sm.values()].sort((x, y) => x.at - y.at);
  // Pochwały kamieni milowych od drugiej osoby: suma po id; „pokazane” wygrywa.
  const bm = new Map();
  for (const x of [...(a.brags || []), ...(b.brags || [])]) { const o = bm.get(x.id); bm.set(x.id, o ? { ...o, ...x, shown: o.shown || x.shown } : x); }
  out.brags = [...bm.values()].sort((x, y) => x.at - y.at).slice(-30);
  // Notatki do znaków: nowsza wersja wygrywa (pusty tekst = usunięta, zostaje jako znacznik).
  out.notes = { ...(b.notes || {}), ...(a.notes || {}) };
  for (const k of Object.keys(out.notes)) { const x = a.notes?.[k], y = b.notes?.[k]; if (x && y) out.notes[k] = (y.at || 0) > (x.at || 0) ? y : x; }
  out.seenRes = [...new Set([...(a.seenRes || []), ...(b.seenRes || [])])].slice(-60);
  // Zapisane zdania (zakładka Zdania): suma po id; usunięte zostają jako znacznik, żeby nie wróciły z drugiego telefonu.
  const zm = new Map();
  for (const x of [...(a.sents || []), ...(b.sents || [])]) { const o = zm.get(x.id); zm.set(x.id, o ? { ...o, ...x, del: o.del || x.del } : x); }
  out.sents = [...zm.values()].sort((x, y) => x.at - y.at).slice(-300);
  out.vhard = [...new Set([...(a.vhard || []), ...(b.vhard || [])])].filter((h) => out.hard.includes(h));
  const ids = new Set();
  out.custom = [...(a.custom || []), ...(b.custom || [])].filter((c) => !ids.has(c.id) && ids.add(c.id));
  out.srs = { ...(b.srs || {}), ...(a.srs || {}) };
  for (const k of Object.keys(out.srs)) {
    const x = a.srs?.[k], y = b.srs?.[k];
    if (x && y) out.srs[k] = (y.box > x.box || (y.box === x.box && y.due > x.due)) ? y : x;
  }
  out.activity = { ...(b.activity || {}), ...(a.activity || {}) };
  for (const k of Object.keys(out.activity)) out.activity[k] = Math.max(a.activity?.[k] || 0, b.activity?.[k] || 0);
  // Serie dobrych odpowiedzi (opanowanie) i błędów: per znak wygrywa nowsza odpowiedź (runAt);
  // bez znaczników (dane sprzed zmiany) zostaje dłuższa seria dobrych, żeby opanowanie nie znikało.
  const runs = (okK, missK, atK) => {
    const ok = {}, miss = {}, at = {};
    const keys = new Set([...Object.keys(a[okK] || {}), ...Object.keys(b[okK] || {}), ...(missK ? [...Object.keys(a[missK] || {}), ...Object.keys(b[missK] || {})] : []), ...Object.keys(a[atK] || {}), ...Object.keys(b[atK] || {})]);
    for (const k of keys) {
      const ta = a[atK]?.[k] || 0, tb = b[atK]?.[k] || 0;
      const src = ta || tb ? (tb > ta ? b : a) : null;
      const o = src ? (src[okK]?.[k] || 0) : Math.max(a[okK]?.[k] || 0, b[okK]?.[k] || 0);
      if (o) ok[k] = o;
      if (missK) { const m = src ? (src[missK]?.[k] || 0) : (newer[missK]?.[k] || 0); if (m) miss[k] = m; }
      if (ta || tb) at[k] = Math.max(ta, tb);
    }
    out[okK] = ok; if (missK) out[missK] = miss; out[atK] = at;
  };
  runs('okRun', 'missRun', 'runAt');
  runs('wordOkRun', null, 'wordRunAt');
  out.masteredAt = {};
  for (const [k, n] of Object.entries(out.okRun)) if (n >= MASTER_RUN) { const t = Math.max(a.masteredAt?.[k] || 0, b.masteredAt?.[k] || 0); if (t) out.masteredAt[k] = t; }
  // Ładunek: per urządzenie maksimum (każde urządzenie tylko dolicza u siebie).
  out.chg = {};
  for (const id of new Set([...Object.keys(a.chg || {}), ...Object.keys(b.chg || {})])) {
    const x = a.chg?.[id] || {}, y = b.chg?.[id] || {};
    out.chg[id] = { e: Math.max(x.e || 0, y.e || 0), s: Math.max(x.s || 0, y.s || 0) };
  }
  // Statystyki dnia, odznaki, świętowania, obejrzane podsumowania: scalanie zamiast nadpisywania.
  out.stats = deepMax(a.stats, b.stats);
  out.cel = a.cel || b.cel ? deepMax(a.cel, b.cel) : null;
  out.recapSeen = { ...(b.recapSeen || {}), ...(a.recapSeen || {}) };
  out.gram = deepMax(a.gram, b.gram);
  out.books = deepMax(a.books, b.books);
  out.weekTry = deepMax(a.weekTry, b.weekTry);
  out.weekWin = deepMax(a.weekWin, b.weekWin);
  out.weekly = { ...(b.weekly || {}), ...(a.weekly || {}) };
  for (const k of Object.keys(out.weekly)) { const x = a.weekly?.[k], y = b.weekly?.[k]; if (x && y) out.weekly[k] = (y.at || 0) < (x.at || 0) ? y : x; }
  const pm = new Map();
  for (const x of [...(a.punish || []), ...(b.punish || [])]) { const o = pm.get(x.id); pm.set(x.id, o ? { ...o, ...x, shown: o.shown || x.shown } : x); }
  out.punish = [...pm.values()].sort((x, y) => x.at - y.at).slice(-20);
  const nm = new Map();
  for (const x of [...(a.board || []), ...(b.board || [])]) {
    const o = nm.get(x.id);
    const pick = !o ? x : (o.del || x.del) ? { ...((x.edAt || 0) > (o.edAt || 0) ? x : o), del: true, text: '' } : { ...((x.edAt || 0) > (o.edAt || 0) ? x : o) };
    if (o) { const s = (x.stAt || 0) >= (o.stAt || 0) ? x : o; pick.st = s.st; pick.stAt = s.stAt; } // status: nowszy wygrywa niezależnie od treści
    nm.set(x.id, pick);
  }
  out.board = [...nm.values()].sort((x, y) => x.at - y.at).slice(-200);
  out.boardSeen = Math.max(a.boardSeen || 0, b.boardSeen || 0);
  out.badges = { ...(b.badges || {}), ...(a.badges || {}) };
  for (const k of Object.keys(out.badges)) { const x = a.badges?.[k], y = b.badges?.[k]; if (x && y) { out.badges[k] = { ...((y.at || 0) < (x.at || 0) ? y : x) }; if (!(x.fresh && y.fresh)) delete out.badges[k].fresh; } }
  out.log = { ...(b.log || {}), ...(a.log || {}) };
  for (const k of Object.keys(out.log)) {
    const x = a.log?.[k], y = b.log?.[k];
    if (x && y) out.log[k] = y.r > x.r ? y : x;
  }
  return out;
}

// ——— Dostęp dla synchronizacji (js/sync.js) ———
export function getRecord(id) {
  const r = db.profiles[id];
  return { name: r.name, avatar: r.avatar, state: id === me ? state : r.state, ts: r.ts, base: r.base };
}

// Podmienia profil wersją z chmury albo po scaleniu; nie podbija ts i nie wywołuje wysyłki.
export function putRecord(id, next) {
  const r = db.profiles[id];
  Object.assign(r, { name: next.name, avatar: next.avatar, ts: next.ts, base: next.base });
  if (id === me) { replaceState(next.state); r.state = state; } else r.state = { ...defaults(), ...clone(next.state) };
  persist();
  emit('remote');
}

export function markBase(id, base) {
  db.profiles[id].base = base;
  persist();
}

export const getSyncCode = () => db.sync.code || '';
export function setSyncCode(code) {
  db.sync.code = code || '';
  persist();
}

{ // powrót do profilu z tej sesji (odświeżenie strony); świeże uruchomienie zawsze pokazuje wybór profilu
  let saved = null;
  try {
    saved = sessionStorage.getItem(ME_KEY);
    localStorage.removeItem('bothanzi:remember'); // pozostałość po usuniętej opcji „Zapamiętaj profil”
  } catch { /* ignoruj */ }
  if (PROFILE_IDS.includes(saved)) selectProfile(saved);
}

export function dayStamp(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString('sv-SE'); // YYYY-MM-DD w czasie lokalnym
}

export function isKnown(h) { return Boolean(state.known[h]); }
export const MASTER_RUN = 3; // tyle dobrych odpowiedzi z rzędu w quizach (pisemny, ze słuchu, pisanie) daje opanowanie
export const masteryOf = (h) => Math.min(MASTER_RUN, state.okRun?.[h] || 0);
export const isMastered = (h) => masteryOf(h) >= MASTER_RUN;
// Opanowany przez daną osobę (znany, nie trudny, 3 dobre z rzędu); przez oboje → złota płytka.
export const masteredBy = (id, h) => { const s = peerState(id); return Boolean(s.known?.[h]) && !(s.hard || []).includes(h) && (s.okRun?.[h] || 0) >= MASTER_RUN; };
export const masteredByAll = (h) => PROFILE_IDS.every((id) => masteredBy(id, h));

// ——— Notatki do znaków (każdy swoje; widać notatki obu osób) ———
export const noteOf = (id, h) => { const n = peerState(id).notes?.[h]; return n && n.t ? n : null; };
export function setNote(h, text) {
  const t = String(text || '').trim().slice(0, 120);
  state.notes ||= {};
  state.notes[h] = { t, at: Date.now() };
  save();
}

// ——— Słowa: trudne i opanowanie (niezależne od znaków) ———
export const isHardWord = (w) => (state.hardWords || []).includes(w);
export function toggleHardWord(w) {
  state.hardWords ||= []; state.hardWordsAt ||= {};
  if (isHardWord(w)) { state.hardWords = state.hardWords.filter((x) => x !== w); delete state.hardWordsAt[w]; }
  else { state.hardWords = [...state.hardWords, w]; state.hardWordsAt[w] = Date.now(); }
  save();
}
export const wordMastery = (w) => Math.min(MASTER_RUN, state.wordOkRun?.[w] || 0);
export const isWordMastered = (w) => wordMastery(w) >= MASTER_RUN;

// ——— Wyzwanie dnia (wysyłane drugiemu profilowi raz dziennie) ———
const challengeId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// Czy dziś już wysłałem zwykłe wyzwanie (do kogokolwiek)? Trudne wyzwania mają osobny limit (ładunek).
export function sentToday() {
  const today = dayStamp();
  return PROFILE_IDS.some((id) => id !== me && (db.profiles[id].state.challenges || []).some((c) => c.from === me && c.day === today && !c.hard));
}
// Moje ostatnio wysłane wyzwanie danego rodzaju (do pokazania statusu na Starcie).
export function lastSent(hard = false) {
  let best = null;
  for (const id of PROFILE_IDS) {
    if (id === me) continue;
    for (const c of db.profiles[id].state.challenges || []) if (c.from === me && Boolean(c.hard) === hard && (!best || c.at > best.at)) best = { ...c, to: id };
  }
  return best;
}
// ——— Koło ratunkowe: wskazówka dla drugiej osoby, gdy utknęła na znaku (3 błędy z rzędu) ———
const STUCK_RUN = 3;
const peerIds = () => PROFILE_IDS.filter((id) => id !== me);
export function hintSentToday() {
  const today = dayStamp();
  return peerIds().some((id) => (db.profiles[id].state.hints || []).some((x) => x.from === me && x.day === today));
}
// Znak, na którym druga osoba utknęła (najwięcej błędów z rzędu), i nie ma jeszcze ode mnie wskazówki.
export function stuckPeer() {
  for (const id of peerIds()) {
    const s = db.profiles[id].state;
    const mine = new Set((s.hints || []).filter((x) => x.from === me && !x.done).map((x) => x.h));
    const list = Object.entries(s.missRun || {}).filter(([h, n]) => n >= STUCK_RUN && !mine.has(h)).sort((x, y) => y[1] - x[1]);
    if (list.length) return { to: id, h: list[0][0], n: list[0][1] };
  }
  return null;
}
export function sendHint(to, h, text) {
  const r = db.profiles[to];
  if (!r || to === me) return null;
  const x = { id: challengeId(), from: me, h, text: String(text).trim().slice(0, 80), at: Date.now(), day: dayStamp(), shown: false, done: false, helped: false };
  r.state.hints = [...(r.state.hints || []), x].slice(-40);
  r.ts = Math.max(r.ts, r.base + 1);
  persist();
  emit('local');
  return x;
}
export const activeHint = (h) => (state.hints || []).find((x) => x.h === h && !x.done) || null;
export function markHintShown(id) {
  const x = (state.hints || []).find((y) => y.id === id);
  if (x && !x.shown) { x.shown = true; save(); }
}
// Dobra odpowiedź na znak zamyka wskazówkę; „pomogła”, jeśli była pokazana.
export function resolveHint(h) {
  const x = activeHint(h);
  if (!x) return;
  Object.assign(x, { done: true, helped: Boolean(x.shown), doneAt: Date.now() });
}
// Wskazówki, które pomogły drugiej osobie (dla nadawcy, raz).
export function takeHintResults() {
  const seen = new Set(state.seenRes || []);
  const out = [];
  for (const id of peerIds()) for (const x of db.profiles[id].state.hints || []) if (x.from === me && x.done && x.helped && !seen.has('h' + x.id)) out.push({ ...x, to: id });
  if (out.length) { state.seenRes = [...(state.seenRes || []), ...out.map((x) => 'h' + x.id)].slice(-60); save(); }
  return out;
}

// ——— Trudne wyzwanie: odblokowywane ładunkiem dobrych odpowiedzi ———
export const HARD_COST = 150;
// Ładunek = dobre odpowiedzi minus wydatki. Koszt ratunku serii u uratowanej osoby liczymy z listy `saved`
// (pole charge należy do niej i przy scalaniu wygrałaby jej wersja), u ratującego od razu z jego charge.
export const RESCUE_COST = 50;
// Ładunek liczony per urządzenie ({e: zdobyte, s: wydane}), żeby przy scalaniu dwóch urządzeń nic nie ginęło;
// stare pole charge zostaje jako stan początkowy sprzed tej zmiany.
const DEV = (() => { try { let d = localStorage.getItem('bothanzi:dev'); if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem('bothanzi:dev', d); } return d; } catch { return 'x'; } })();
const chgDev = () => (((state.chg ||= {})[DEV]) ||= { e: 0, s: 0 });
// Ratunki oznaczone jako darmowe (rescueFree) nie kosztują nikogo: u uratowanej nie są liczone, ratującemu wracają.
const freeSent = (id) => PROFILE_IDS.reduce((n, p) => n + (p === id ? 0 : (db.profiles[p]?.state?.saved || []).filter((x) => x.from === id && rescueFree(x)).length), 0);
const chargeOfState = (s, id) => (s.charge || 0) + Object.values(s.chg || {}).reduce((n, d) => n + (d.e || 0) - (d.s || 0), 0)
  - RESCUE_COST * (s.saved || []).filter((x) => !rescueFree(x)).length + RESCUE_COST * (id ? freeSent(id) : 0);
export const charge = () => chargeOfState(state, me);
export const chargeOf = (id) => chargeOfState(peerState(id), id);
export const hardReady = () => charge() >= HARD_COST;
export function addCharge() { chgDev().e++; save(); }
// ——— Wyzwanie tygodnia: co tydzień inny temat, jedno podejście do quizu, wygrywa lepszy wynik ———
export const WEEKLY_BONUS = 20;
export const weekKey = () => { const d = (new Date().getDay() + 6) % 7; return dayStamp(-d); }; // poniedziałek bieżącego tygodnia
export const prevWeekKey = () => { const d = (new Date().getDay() + 6) % 7; return dayStamp(-d - 7); };
export const weeklyOf = (id, wk = weekKey()) => peerState(id)?.weekly?.[wk] || null;
// Jedno podejście w tygodniu: zapisywane już przy starcie quizu (pct null = przerwany), potem wynik.
export const weeklyTryOf = (id, wk = weekKey()) => peerState(id)?.weekTry?.[wk] || null;
// Zwraca true, gdy to pierwszy zapisany wynik tygodnia (wtedy +20 punktów do trudnego wyzwania).
export function setWeeklyTry(wk, pct = null) {
  state.weekTry ||= {};
  state.weekTry[wk] = { at: state.weekTry[wk]?.at || Date.now(), pct };
  let paid = false;
  if (pct != null) { state.weekWin ||= {}; if (!state.weekWin[wk]) { state.weekWin[wk] = Date.now(); chgDev().e += WEEKLY_BONUS; paid = true; } }
  save();
  return paid;
}
// Wynik tygodnia: rozstrzygnięty, gdy oboje mają wynik, albo po końcu tygodnia (kto nie zagrał, przegrywa).
// Podejście bez wyniku (przerwany quiz) liczy się jako 0%, gdy ma ponad godzinę albo tydzień się skończył.
export function weeklyResult(wk = weekKey()) {
  if (PROFILE_IDS.length < 2) return null;
  const over = wk < weekKey();
  const pc = (id) => { const t = weeklyTryOf(id, wk); if (!t) return null; if (t.pct != null) return t.pct; return over || Date.now() - (t.at || 0) > 36e5 ? 0 : undefined; };
  const [a, b] = PROFILE_IDS.map(pc);
  if (a === undefined || b === undefined) return null;      // ktoś właśnie robi quiz
  if (a == null && b == null) return null;
  if ((a == null || b == null) && !over) return null;
  const sa = a ?? -1, sb = b ?? -1;
  return { tie: sa === sb, winner: sa > sb ? PROFILE_IDS[0] : sb > sa ? PROFILE_IDS[1] : null, pct: { [PROFILE_IDS[0]]: a, [PROFILE_IDS[1]]: b } };
}
// Odebranie wyniku (raz na tydzień): zwycięzca dostaje +50 punktów; remis tylko zamyka tydzień.
export function claimWeekly(wk, bonus) {
  state.weekWin ||= {};
  if (state.weekWin[wk]) return false;
  state.weekWin[wk] = Date.now();
  if (bonus) chgDev().e += WEEKLY_BONUS;
  save();
  return true;
}
// Kara od zwycięzcy tygodnia: zapis w profilu przegranego (jak pochwały), pokazywana mu raz.
export function sendPunish(to, wk, topic, text) {
  const r = db.profiles[to];
  if (!r || to === me) return;
  r.state.punish = [...(r.state.punish || []), { id: challengeId(), from: me, wk, topic, text: String(text || '').slice(0, 200), at: Date.now(), shown: false }].slice(-20);
  r.ts = Math.max(r.ts, r.base + 1);
  persist();
  emit('local');
}
export function takePunish() {
  const x = (state.punish || []).find((y) => !y.shown);
  if (x) { x.shown = true; save(); }
  return x || null;
}

// ——— Wspólne notatki (pomysły na zmiany): każdy trzyma swoje, widać notatki obojga ———
export const NOTE_CATS = [['idea', 'Pomysł'], ['bug', 'Błąd'], ['word', 'Słowo'], ['other', 'Inne']];
export function boardAll() {
  return PROFILE_IDS.flatMap((id) => (peerState(id)?.board || []).filter((n) => !n.del).map((n) => ({ ...n, by: id }))).sort((a, b) => b.at - a.at);
}
export const boardUnseen = () => boardAll().filter((n) => n.by !== me && Math.max(n.at, n.edAt || 0) > (state.boardSeen || 0)).length;
export function markBoardSeen() { state.boardSeen = Date.now(); save(); }
export function boardSave(id, cat, text) {
  text = String(text || '').trim().slice(0, 1000);
  if (!text) return false;
  state.board ||= [];
  const n = id && state.board.find((x) => x.id === id);
  if (n) Object.assign(n, { cat, text, edAt: Date.now() });
  else state.board.push({ id: challengeId(), at: Date.now(), cat, text });
  save();
  return true;
}
// Status notatki (zrobione / oczekuje) może ustawić każde z Was, także na notatce drugiej osoby.
export function boardStatus(by, id, st) {
  const r = db.profiles[by];
  const list = by === me ? state.board : r?.state?.board;
  const n = (list || []).find((x) => x.id === id);
  if (!n) return;
  n.st = n.st === st ? '' : st;
  n.stAt = Date.now();
  if (by !== me) r.ts = Math.max(r.ts, r.base + 1);
  save();
}
export function boardDel(id) {
  const n = (state.board || []).find((x) => x.id === id);
  if (n) { Object.assign(n, { del: true, text: '', edAt: Date.now() }); save(); }
}

// Książki: ostatnio czytana strona, najdalsza strona i czy przeczytana do końca.
export function setBookProgress(id, page, done) {
  state.books ||= {};
  const b = (state.books[id] ||= { last: 0, max: 0 });
  b.last = page; b.max = Math.max(b.max || 0, page); if (done) b.done = 1;
  save();
}
// Gramatyka: najlepszy wynik lekcji w procentach.
export function setGramBest(id, pct) { state.gram ||= {}; if (pct > (state.gram[id] || 0)) { state.gram[id] = pct; save(); } }
export function clearBadgeFresh(id) { if (state.badges?.[id]?.fresh) { delete state.badges[id].fresh; save(); } }
export function setEggs(on) { state.eggs = Boolean(on); save(); }
// Ukryte wyłączniki smoka i jelenia w quizach (domyślnie oba włączone).
export const petOn = (kind) => !state.petOff?.[kind];
export function togglePet(kind) { state.petOff = { ...(state.petOff || {}), [kind]: petOn(kind) }; save(); return petOn(kind); }
export function markHardSeen() { if (!state.hardSeen) { state.hardSeen = true; save(); } }
// Zapis wyzwania w profilu odbiorcy. ts podbijamy tylko o 1 ponad wersję z chmury: przy scalaniu prawdziwe zmiany
// odbiorcy (ts = czas) wygrywają w polach pojedynczych, a wyzwanie dochodzi przez sumę list.
export function sendChallenge(to, h, mode, hard = false) {
  const r = db.profiles[to];
  if (!r || to === me) return null;
  if (hard) {
    if (!hardReady()) return null;
    chgDev().s += HARD_COST; // nadwyżka przechodzi na kolejne
    state.hardSeen = false;
    save();
  }
  const c = { id: challengeId(), from: me, h, mode, day: dayStamp(), at: Date.now(), done: false, ...(hard ? { hard: true } : {}) };
  r.state.challenges = [...(r.state.challenges || []), c].slice(-40);
  r.ts = Math.max(r.ts, r.base + 1);
  persist();
  emit('local');
  return c;
}
export const pendingChallenge = () => (state.challenges || []).find((c) => !c.done) || null;
// Odpowiedź odbiorcy: wynik w wyzwaniu; błąd → znak do kolejki priorytetowej.
export function finishChallenge(id, ok) {
  const c = (state.challenges || []).find((x) => x.id === id);
  if (!c || c.done) return;
  Object.assign(c, { done: true, ok, doneAt: Date.now() }); // ok = null: pominięte (błąd techniczny, bez kary)
  if (ok === false) state.priority = [...new Set([...(state.priority || []), c.h])];
  save();
}
// Nowe wyniki moich wyzwań, których jeszcze nie widziałem (oznacza je jako widziane).
export function takeNewResults() {
  const seen = new Set(state.seenRes || []);
  const out = [];
  for (const id of PROFILE_IDS) {
    if (id === me) continue;
    for (const c of db.profiles[id].state.challenges || []) if (c.from === me && c.done && !seen.has(c.id)) out.push({ ...c, to: id });
  }
  if (out.length) { state.seenRes = [...(state.seenRes || []), ...out.map((c) => c.id)].slice(-60); save(); }
  return out;
}
export function takePriority() {
  const p = state.priority || [];
  if (p.length) { state.priority = []; save(); }
  return p;
}

export function isHard(h) { return state.hard.includes(h); }

export function toggleKnown(h) {
  if (state.known[h]) {
    delete state.known[h];
  } else {
    state.known[h] = Date.now();
    state.srs[h] ??= { box: 1, due: dayStamp(1) };
  }
  save();
}

// Dodanie do trudnych z datą (bez zapisu; wołający zapisuje).
export function addHard(h) {
  if (isHard(h)) return;
  state.hard = [...state.hard, h];
  (state.hardAt ||= {})[h] = Date.now();
}

// Kiedy element trafił do znanych / trudnych (do sortowania „od najnowszych”).
// Trudne bez daty (starsze zapisy) dostają swoją pozycję na liście, więc są starsze od każdego datowanego i zachowują kolejność.
export function knownAt(h) { return state.known[h] || 0; }
export function hardAt(h) {
  const t = state.hardAt?.[h];
  if (t) return t;
  const i = state.hard.indexOf(h);
  return i < 0 ? 0 : i + 1;
}

export function toggleHard(h) {
  if (isHard(h)) {
    state.hard = state.hard.filter((x) => x !== h);
    state.vhard = state.vhard.filter((x) => x !== h); // bez trudnego nie ma bardzo trudnego
    delete state.hardAt[h];
  } else {
    addHard(h);
  }
  save();
}

// „Bardzo trudny” zawsze jest też trudny (dodanie oznacza oba). Zdjęcie zostawia znak w trudnych i zeruje licznik błędów.
export function isVHard(h) { return state.vhard.includes(h); }
export function setVHard(h, on) {
  if (on) {
    addHard(h);
    if (!isVHard(h)) state.vhard = [...state.vhard, h];
  } else {
    state.vhard = state.vhard.filter((x) => x !== h);
    delete state.missRun[h];
  }
  save();
}

export function addCustom(card) {
  state.custom.push({ id: Date.now().toString(36), ...card });
  save();
}

export function removeCustom(id) {
  state.custom = state.custom.filter((c) => c.id !== id);
  delete state.srs['c:' + id];
  save();
}

const dayLog = (k) => (state.log[k] ||= { r: 0, g: 0, ok: 0, t: 0 });

// Jedna ocena karty. graded = karta liczy się do retencji (powtórki i quiz, nie tryb nauki); ok = zapamiętana.
// ——— Dane do podsumowań (dzień po dniu, ostatnie ~70 dni) ———
const dayX = (k = dayStamp()) => ((state.stats ||= {})[k] ||= {});
function pruneStats() {
  const keys = Object.keys(state.stats || {}).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 70))) delete state.stats[k];
}
// Pierwsza aktywność dnia (minuty od północy) — średnia godzina rozpoczęcia nauki.
function statFirst() {
  const d = dayX();
  if (d.first == null) { const n = new Date(); d.first = n.getHours() * 60 + n.getMinutes(); pruneStats(); }
}
// Każda oceniona odpowiedź na znak: ile razy widziany i ile błędów (najtrudniejsze, znak tygodnia).
// kinds: rodzaj błędu (py, tone, mean, listen, write, flash) – do „Najtrudniejszych” w podsumowaniu.
export function statSeen(h, ok, kinds = []) {
  const d = dayX();
  (d.seen ||= {})[h] = (d.seen[h] || 0) + 1;
  if (ok) return;
  (d.err ||= {})[h] = (d.err[h] || 0) + 1;
  for (const k of kinds) { const m = ((d.errk ||= {})[h] ||= {}); m[k] = (m[k] || 0) + 1; }
}
// Quiz ze słuchu: dobre odpowiedzi z rzędu (najdłuższy ciąg dnia do odznaki „Dobre ucho”).
export function statListen(ok) {
  state.lrun = ok ? (state.lrun || 0) + 1 : 0;
  const d = dayX();
  if (state.lrun > (d.lbest || 0)) d.lbest = state.lrun;
}
// Znak z „Trudnych” właśnie opanowany (odznaka „Pogromca trudnych”).
export function statHardMaster() { const d = dayX(); d.hm = (d.hm || 0) + 1; }
// Ton w quizie pisemnym: trafienia i pomyłki „wybrany>poprawny”.
export function statTone(ok, picked, want) {
  const t = (dayX().tone ||= { n: 0, ok: 0, conf: {}, by: {} });
  t.n++; if (ok) t.ok++;
  const b = (t.by[want] ||= [0, 0]); b[0]++; if (ok) b[1]++;
  if (!ok && picked) t.conf[`${picked}>${want}`] = (t.conf[`${picked}>${want}`] || 0) + 1;
}
// Para mylona w quizie ze słuchu.
export function statPair(a, b) {
  const d = dayX(); const k = [a, b].sort().join('/');
  (d.lp ||= {})[k] = (d.lp[k] || 0) + 1;
}
export function statPerfect() { const d = dayX(); d.perfect = (d.perfect || 0) + 1; save(); }
export function statLongest(ms) { const d = dayX(); if (ms > (d.longest || 0)) { d.longest = Math.round(ms); save(); } }
// Pisanie: najlepszy i najgorszy rysunek dnia (uproszczone kreski 0–1 do pokazania w podsumowaniu).
export function statWrite(h, score, raw) {
  const d = dayX();
  const slim = raw.map((s) => s.filter((_, i) => i % 3 === 0 || i === s.length - 1).map(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]));
  if (score >= 0.9) d.wgood = (d.wgood || 0) + 1;
  if (!d.wb || score > d.wb.s) d.wb = { h, s: Math.round(score * 100) / 100, raw: slim };
  if (!d.ww || score < d.ww.s) d.ww = { h, s: Math.round(score * 100) / 100, raw: slim };
  save();
}

export function logReview({ graded = false, ok = false } = {}) {
  statFirst();
  const k = dayStamp();
  state.activity[k] = (state.activity[k] || 0) + 1;
  const d = dayLog(k);
  d.r++;
  if (graded) { d.g++; if (ok) d.ok++; }
  save();
}

// Czas aktywnej nauki (ms) dopisywany do dzisiejszego dnia.
export function logTime(ms) {
  if (!(ms > 0)) return;
  dayLog(dayStamp()).t += Math.round(ms);
  save();
}

// Statystyki dnia; dni sprzed wprowadzenia `log` mają tylko liczbę powtórek z `activity`.
export function dayStats(k) {
  const l = state.log[k] || { r: 0, g: 0, ok: 0, t: 0 };
  return { ...l, r: Math.max(l.r, state.activity[k] || 0) };
}

export function overallStats() {
  const keys = new Set([...Object.keys(state.log), ...Object.keys(state.activity)]);
  const o = { t: 0, r: 0, g: 0, ok: 0, days: 0 };
  for (const k of keys) {
    const d = dayStats(k);
    o.t += d.t; o.r += d.r; o.g += d.g; o.ok += d.ok;
    if (d.r > 0) o.days++;
  }
  return o;
}

// Dzień serii: była nauka albo druga osoba uratowała ten dzień (nefrytowy lampion).
// Ręczna poprawka: lampion ratunkowy od Kuby dla Asi trafił na czwartek 10.12.2026, a miał być na środę 9.12.
// Poprawka działa przy odczycie, więc obejmuje też stare kopie z chmury i z drugiego telefonu.
// Dotyczy tylko tamtego ratunku (sprzed 23:00); dwa ratunki z 10.12 wieczorem trafiały przez nią na środę,
// więc czwartek dalej był pusty: liczą się teraz na czwartek i są darmowe (zwrot 2 × 50 dla obojga).
const FIX_T = Date.parse('2026-12-10T23:00:00+01:00');
const fixK = (x) => x.from === 'kuba' && x.day === '2026-12-10';
export const savedDay = (x) => (fixK(x) && !(x.at >= FIX_T) ? '2026-12-09' : x.day);
const rescueFree = (x) => fixK(x) && x.at >= FIX_T;
const litOf = (s) => {
  const act = s.activity || {};
  const sv = new Set((s.saved || []).map(savedDay));
  return (off) => { const k = dayStamp(off); return Boolean(act[k]) || sv.has(k); };
};
const runOf = (s) => {
  const on = litOf(s);
  let n = 0;
  // Dzisiejszy brak aktywności nie przerywa serii, jeśli wczoraj była.
  let offset = on(0) ? 0 : -1;
  while (on(offset)) { n++; offset--; }
  return n;
};
export const streak = () => runOf(state);

// Seria i aktywność dowolnego profilu (ekran wyboru, postęp drugiej osoby).
export const streakOf = (id) => runOf(peerState(id));
export const dayLitOf = (id, off = 0) => litOf(peerState(id))(off);
export const savedDayOf = (id, off = 0) => (peerState(id).saved || []).find((x) => savedDay(x) === dayStamp(off)) || null;

// ——— Ratunek serii: zapalam drugiej osobie pusty lampion (dziś albo wczoraj), do 3 razy w tygodniu, −50 ładunku dla obojga za każdy ———
const weekStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
export const RESCUE_PER_WEEK = 3;
const rescuesThisWeek = () => PROFILE_IDS.reduce((n, id) => n + (id === me ? 0 : (db.profiles[id].state.saved || []).filter((x) => x.from === me && x.at >= weekStart() && !rescueFree(x)).length), 0);
export const rescueLeft = () => Math.max(0, RESCUE_PER_WEEK - rescuesThisWeek());
// Czy pusty lampion drugiej osoby da się uratować; before = długość serii przed tym dniem (musi być co ratować).
export function rescueInfo(to, off) {
  if (!me || to === me || !PROFILE_IDS.includes(to) || (off !== 0 && off !== -1)) return null;
  const s = peerState(to);
  const on = litOf(s);
  if (on(off)) return null;
  let before = 0;
  for (let o = off - 1; on(o); o--) before++;
  if (!before) return null;
  return { to, off, day: dayStamp(off), before, left: rescueLeft(), used: rescueLeft() <= 0, mine: charge(), theirs: chargeOf(to) };
}
export function sendRescue(to, off) {
  const info = rescueInfo(to, off);
  if (!info || info.used) return null;
  const r = db.profiles[to];
  const x = { id: challengeId(), from: me, day: info.day, at: Date.now(), shown: false };
  r.state.saved = [...(r.state.saved || []), x];
  r.ts = Math.max(r.ts, r.base + 1); // jak przy wyzwaniach: prawdziwe zmiany odbiorcy wygrywają, ratunek dochodzi przez sumę listy
  chgDev().s += RESCUE_COST;
  save();
  return x;
}
// ——— Świętowanie: progi znanych znaków, rekordy i niespodzianki (stan: co już pokazano) ———
export const MILESTONES = [50, 100, 150, 200, 250, 500, 1000];
export const cel = () => state.cel || {};
export function setCel(p) { state.cel = { ...cel(), ...p }; save(); }
// „Pochwal się”: zapis w profilu drugiej osoby (jak wyzwania), pokaże się jej przy wejściu do aplikacji lub zakładki.
export function sendBrag(n) {
  for (const id of PROFILE_IDS) {
    if (id === me) continue;
    const r = db.profiles[id];
    r.state.brags = [...(r.state.brags || []), { id: challengeId(), from: me, n, at: Date.now(), shown: false }].slice(-30);
    r.ts = Math.max(r.ts, r.base + 1);
  }
  persist();
  emit('local');
}
export function takeBrag() {
  const x = (state.brags || []).find((y) => !y.shown);
  if (x) { x.shown = true; save(); }
  return x || null;
}

// Ratunek od drugiej osoby, którego jeszcze nie widziałem (pokazuję go raz po wejściu do aplikacji).
export function takeRescue() {
  const x = (state.saved || []).find((y) => !y.shown);
  // Kilka ratunków tego samego dnia pokazuję jako jedną wiadomość.
  if (x) { for (const y of state.saved) if (!y.shown && savedDay(y) === savedDay(x)) y.shown = true; save(); }
  return x || null;
}
export const activeTodayOf = (id) => Boolean((peerState(id).activity || {})[dayStamp()]);

export function setLearnPref(p) {
  state.learnPref = { ...(state.learnPref || { size: '10', custom: 12 }), ...p };
  save();
}

export function setShowTr(v) {
  state.showTr = Boolean(v);
  save();
}

export function setTheme(t) {
  state.theme = t;
  save();
}

export function setThemeMode(m) {
  state.themeMode = m;
  save();
}

// ——— Zdania (zakładka Zdania): polskie zdanie + chińskie tłumaczenie ———
export const sentsList = () => (state.sents || []).filter((x) => !x.del).sort((a, b) => b.at - a.at);
export function addSent(pl, zh) {
  state.sents ||= [];
  const dup = state.sents.find((x) => !x.del && x.zh === zh);
  if (dup) return dup;
  const x = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, pl, zh, at: Date.now() };
  state.sents.push(x);
  save();
  return x;
}
export function delSent(id) {
  const x = (state.sents || []).find((y) => y.id === id);
  if (x) { x.del = true; x.pl = ''; x.zh = ''; save(); }
}
