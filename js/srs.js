// Prosty system Leitnera: 5 pudełek, im wyższe, tym rzadziej karta wraca.
import { CHARS, BY_HANZI } from './data.js';
import { BY_WORD } from './words.js';
import { state, save, dayStamp, isKnown, isHard, addHard, knownAt, hardAt, isMastered, MASTER_RUN, peerState, currentId, PROFILE_IDS, statHardMaster } from './store.js';

const INTERVAL_DAYS = [0, 1, 3, 7, 16, 35]; // indeks = numer pudełka

export const VHARD_RUN = 3; // tyle błędów z rzędu robi ze znaku „bardzo trudny”

// Zwraca 'vhard', gdy ta ocena właśnie zrobiła ze znaku „bardzo trudny” (aplikacja pokazuje wtedy komunikat).
// Wynik w quizie (pisemny / ze słuchu / pisanie) liczy się do opanowania: MASTER_RUN dobrych z rzędu, błąd zeruje.
// Zwraca 'mastered' (właśnie opanowany), 'lost' (stracił opanowanie) albo null.
export function quizResult(key, ok) {
  if (!BY_HANZI.has(key)) return null;
  state.okRun ||= {};
  const prev = state.okRun[key] || 0;
  if (ok) state.okRun[key] = prev + 1; else delete state.okRun[key];
  (state.runAt ||= {})[key] = Date.now(); // znacznik dla synchronizacji: nowsza seria wygrywa przy scalaniu
  state.masteredAt ||= {};
  if (ok && prev + 1 === MASTER_RUN) { state.masteredAt[key] = Date.now(); if (isHard(key)) statHardMaster(); }
  if (!ok && prev >= MASTER_RUN) delete state.masteredAt[key];
  save();
  if (ok && prev + 1 === MASTER_RUN) return 'mastered';
  if (!ok && prev >= MASTER_RUN) return 'lost';
  return null;
}

// Losowanie bez zwracania z wagami (Efraimidis–Spirakis): opanowane znaki mają 3× mniejszą szansę.
const MASTERED_WEIGHT = 1 / 3;
function weightedSample(pool, size) {
  return pool
    .map((c) => ({ c, k: Math.pow(Math.random(), 1 / (isMastered(c.hanzi) ? MASTERED_WEIGHT : 1)) }))
    .sort((a, b) => b.k - a.k)
    .slice(0, size)
    .map((x) => x.c);
}

export function grade(key, ok) {
  const cur = state.srs[key] || { box: 1 };
  const box = ok ? Math.min(5, cur.box + 1) : 1;
  // Opanowane znaki wracają rzadziej (termin × 1,5).
  const days = ok && BY_HANZI.has(key) && isMastered(key) ? Math.round(INTERVAL_DAYS[box] * 1.5) : INTERVAL_DAYS[box];
  state.srs[key] = { box, due: dayStamp(days) };
  let res = null;
  if (BY_HANZI.has(key)) {
    (state.runAt ||= {})[key] = Date.now();
    if (ok) delete state.missRun[key];
    else {
      state.missRun[key] = (state.missRun[key] || 0) + 1;
      if (state.missRun[key] >= VHARD_RUN && !state.vhard.includes(key)) {
        addHard(key);
        state.vhard = [...state.vhard, key];
        res = 'vhard';
      }
    }
  }
  save();
  return res;
}

export function fromChar(c) {
  return { key: c.hanzi, hanzi: c.hanzi, pinyin: c.pinyin, en: c.en, pl: c.pl, hsk: c.hsk, note: '' };
}

function fromCustom(c) {
  return { key: 'c:' + c.id, hanzi: c.hanzi, pinyin: c.pinyin || '', en: c.en || '', pl: c.pl || '', hsk: 0, note: c.note || '' };
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ——— Powtórka na dziś (mądrzejsza): znane znaki i trudne słowa z minionym terminem, uporządkowane wg pilności ———
// Kolejność: bardzo trudne, trudne, najbardziej przeterminowane, potem reszta (losowo przy remisie). Dzienny limit kart.
export const DUE_CAP = 30;
const daysLate = (due, today) => Math.max(0, Math.round((new Date(today) - new Date(due || today)) / 864e5));

function dueAll() {
  const today = dayStamp();
  const vh = new Set(state.vhard || []);
  const items = [];
  for (const c of CHARS) {
    if (!isKnown(c.hanzi)) continue;
    const due = state.srs[c.hanzi]?.due ?? today;
    if (due > today) continue;
    const late = daysLate(due, today);
    items.push({ item: fromChar(c), score: (vh.has(c.hanzi) ? 1000 : isHard(c.hanzi) ? 500 : 0) + Math.min(late, 60) * 5 + Math.random() });
  }
  // Trudne słowa: termin z SRS (nowe = od razu).
  for (const w of state.hardWords || []) {
    const x = BY_WORD.get(w);
    if (!x) continue;
    const due = state.srs['w:' + w]?.due ?? today;
    if (due > today) continue;
    items.push({ item: { key: 'w:' + w, hanzi: w, pinyin: x.pinyin, pl: x.pl, en: x.en, hsk: x.hsk, note: '', word: true }, score: 400 + Math.min(daysLate(due, today), 60) * 5 + Math.random() });
  }
  return items.sort((a, b) => b.score - a.score).map((o) => o.item);
}

export const dueCount = () => dueAll().length;
export function dueDeck(cap = DUE_CAP) {
  return dueAll().slice(0, cap);
}

// Generator talii z „Znanych”: opcjonalnie jeden poziom HSK i limit liczby kart.
export function knownDeck({ level = null, size = 20 } = {}) {
  const pool = CHARS.filter((c) => isKnown(c.hanzi) && (!level || c.hsk === level));
  return shuffle(weightedSample(pool, size)).map(fromChar);
}

export function knownCount(level = null) {
  return CHARS.filter((c) => isKnown(c.hanzi) && (!level || c.hsk === level)).length;
}

// Talia „trudnych”: znaki z bazy oznaczone przez użytkownika + własne fiszki.
export function hardDeck() {
  const own = state.hard.map((h) => BY_HANZI.get(h)).filter(Boolean).map(fromChar);
  return shuffle([...own, ...state.custom.map(fromCustom)]);
}

// Trudne do quizu pisemnego: znaki z bazy + własne fiszki, które mają pinyin i znaczenie (bez nich nie da się ocenić odpowiedzi).
export function hardTextDeck() {
  return hardDeck().filter((c) => c.pinyin.trim() && (c.pl.trim() || c.en.trim()));
}

// Trudne do quizu ze słuchu i pisania: tylko znaki z bazy (potrzebny głos, dystraktory i kreski).
// Własna fiszka trafia tu, gdy jej znak jest w bazie; ocena idzie wtedy na sam znak.
export function hardCharDeck() {
  const set = new Set(state.hard.filter((h) => BY_HANZI.has(h)));
  state.custom.forEach((c) => { if (BY_HANZI.has(c.hanzi)) set.add(c.hanzi); });
  return shuffle([...set].map((h) => fromChar(BY_HANZI.get(h))));
}

// Same „bardzo trudne” (znaki z bazy), dla fiszek i quizów.
export function vhardDeck() {
  return shuffle(state.vhard.filter((h) => BY_HANZI.has(h)).map((h) => fromChar(BY_HANZI.get(h))));
}

// ——— Import od drugiego profilu: jego trudne i znane znaki, których ja nie mam ani w znanych, ani w trudnych ———
// Działa w obie strony (każdy profil widzi pozostałe). Znak trudny i znany u drugiej osoby trafia do grupy „trudne”.
export const peersOf = () => PROFILE_IDS.filter((id) => id !== currentId());

export function importCandidates(pid) {
  const p = peerState(pid) || {};
  const mine = (h) => isKnown(h) || isHard(h);
  const pHard = new Set(p.hard || []);
  return {
    hard: CHARS.filter((c) => pHard.has(c.hanzi) && !mine(c.hanzi)),
    known: CHARS.filter((c) => p.known?.[c.hanzi] && !pHard.has(c.hanzi) && !mine(c.hanzi)),
  };
}

export function importCount(pid) {
  const { hard, known } = importCandidates(pid);
  return hard.length + known.length;
}

// Dodaje wybrane znaki do moich trudnych; zwraca ich liczbę.
export function importToHard(list) {
  let n = 0;
  list.forEach((h) => { if (BY_HANZI.has(h) && !isHard(h) && !isKnown(h)) { addHard(h); n++; } });
  save();
  return n;
}

export function hardCount() {
  return state.hard.filter((h) => BY_HANZI.has(h)).length + state.custom.length;
}

export function customAsItems() {
  return state.custom.map(fromCustom);
}

// Tryb „Ucz się nowych”: nieznane znaki z jednego poziomu, w kolejności z bazy, max `size` kart.
export function learnDeck(level, size = 20) {
  return CHARS.filter((c) => c.hsk === level && !isKnown(c.hanzi)).slice(0, size).map(fromChar);
}

// Quiz: losowe znane znaki albo `size` ostatnio dodanych (newest), w losowej kolejności.
export function quizDeck(size, newest = false) {
  if (!newest) return knownDeck({ size });
  const pool = CHARS.filter((c) => isKnown(c.hanzi)).sort((a, b) => knownAt(b.hanzi) - knownAt(a.hanzi));
  return shuffle(pool.slice(0, size).map(fromChar));
}

// Kiedy element talii trafił do trudnych: znak z bazy wg hardAt, własna fiszka wg czasu w jej id (Date.now w base36).
export function hardItemAt(item) {
  if (item.key.startsWith('c:')) return parseInt(item.key.slice(2), 36) || 0;
  return hardAt(item.hanzi);
}

// `k` najnowszych z talii trudnych, w losowej kolejności.
export function newestOf(deck, k) {
  return shuffle([...deck].sort((a, b) => hardItemAt(b) - hardItemAt(a)).slice(0, k));
}
