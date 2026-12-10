// Tryb „Zdanie”: zdania z bazy, w których znasz wszystkie znaki z bazy.
// Dwa rodzaje pytań: „Ułóż zdanie” (z rozsypanych klocków) i „Przetłumacz” (chiński → polski, ocena po słowach).
import { SENTENCES } from './sentences.js';
import { BY_HANZI } from './data.js';
import { BY_WORD } from './words.js';
import { isKnown } from './store.js';
import { norm } from './search.js';

const PUNCT = /[。，！？、；：“”‘’「」（）《》,.!?;:\s]/;
const isHan = (ch) => /\p{Script=Han}/u.test(ch);

// Zdanie da się przeczytać, gdy każdy jego znak z bazy jest znany (znaki spoza bazy nie blokują).
export const readableSentences = () => SENTENCES
  .map((s, i) => ({ s, i }))
  .filter(({ s }) => { const hz = [...s[0]].filter(isHan); return hz.length >= 2 && hz.every((h) => !BY_HANZI.has(h) || isKnown(h)); });

// Klocki: najdłuższe pasujące słowa (do 4 znaków), reszta pojedynczo; bez interpunkcji.
export function segment(zh) {
  const chars = [...zh].filter((ch) => !PUNCT.test(ch));
  const out = [];
  for (let i = 0; i < chars.length;) {
    let len = Math.min(4, chars.length - i);
    while (len > 1 && !BY_WORD.has(chars.slice(i, i + len).join(''))) len--;
    out.push(chars.slice(i, i + len).join(''));
    i += len;
  }
  return out;
}
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export function sentenceDeck(n) {
  return shuffle(readableSentences()).slice(0, n).map(({ s, i }) => {
    const parts = segment(s[0]);
    // Układanie ma sens od 3 klocków; krótsze zdania zawsze do tłumaczenia.
    const type = parts.length >= 3 && Math.random() < 0.5 ? 'build' : 'tr';
    let order = shuffle(parts.map((_, k) => k));
    if (order.every((k, j) => k === j) && parts.length > 1) order = [...order.slice(1), order[0]];
    return { key: `s:${i}`, sent: true, type, hanzi: s[0], pinyin: s[1], pl: s[2], en: '', parts, order };
  });
}

// Ocena tłumaczenia: ile ważnych słów z polskiego zdania pojawia się w odpowiedzi (porównanie po rdzeniu 4 liter).
const STOP = new Set(['jest', 'sie', 'nie', 'to', 'ten', 'ta', 'na', 'w', 'z', 'do', 'i', 'a', 'o', 'co', 'czy', 'mi', 'ci', 'mnie', 'jak']);
const words = (t) => norm(String(t).replace(/\(.*?\)/g, ' ')).replace(/[^a-z0-9ąćęńóśźż\s]/g, ' ').split(/\s+/).filter(Boolean);
const stem = (w) => w.slice(0, Math.max(3, Math.min(4, w.length)));
export function gradeTranslation(input, pl) {
  const ref = words(pl).filter((w) => !STOP.has(w));
  const mine = new Set(words(input).map(stem));
  if (!ref.length) return words(input).length > 0;
  const hit = ref.filter((w) => mine.has(stem(w))).length;
  return hit / ref.length >= 0.6;
}

// ——— Zdania i+1: znasz wszystkie znaki z bazy poza jednym słowem (albo znakiem) ———
// Nieznane znaki muszą leżeć w jednym klocku (segment); ten klocek to nowe słowo, którego znaczenie zgadujesz z kontekstu.
const entry = (w) => BY_WORD.get(w) || (BY_HANZI.get(w) ? { w, ...BY_HANZI.get(w) } : null);
const mean1 = (x) => x.pl.split(/[;,]/)[0].trim();
export function iPlusSentences() {
  const out = [];
  SENTENCES.forEach((s, i) => {
    const unk = [...s[0]].filter((h) => isHan(h) && BY_HANZI.has(h) && !isKnown(h));
    if (!unk.length || unk.length > 3) return;
    const parts = segment(s[0]);
    const idx = parts.map((p, k) => ([...p].some((h) => unk.includes(h)) ? k : -1)).filter((k) => k >= 0);
    if (idx.length !== 1) return;
    const e = entry(parts[idx[0]]);
    if (!e || parts.length < 2) return;
    out.push({ s, i, parts, t: idx[0], e });
  });
  return out;
}
export function iPlusDeck(n) {
  const pool = [...BY_WORD.values()].filter((x) => x.pl);
  return shuffle(iPlusSentences()).slice(0, n).map(({ s, i, parts, t, e }) => {
    const right = mean1(e);
    const mine = new Set(e.pl.split(/[;,]/).map((x) => norm(x).trim()));
    const len = [...e.w].length;
    const cands = shuffle(pool.filter((x) => x.w !== e.w && !x.pl.split(/[;,]/).some((y) => mine.has(norm(y).trim()))));
    const seen = new Set([norm(right)]);
    const opts = [];
    for (const list of [cands.filter((x) => [...x.w].length === len && x.hsk === e.hsk), cands.filter((x) => [...x.w].length === len), cands]) {
      for (const x of list) { if (opts.length >= 3) break; const m = mean1(x); if (!seen.has(norm(m))) { seen.add(norm(m)); opts.push(m); } }
    }
    const options = shuffle([{ label: right, ok: true }, ...opts.map((label) => ({ label, ok: false }))]);
    return { key: `i:${i}`, sent: true, type: 'iplus', hanzi: s[0], pinyin: s[1], pl: s[2], en: '', parts, t, nw: e.w, wpy: e.pinyin, wpl: e.pl, options };
  });
}
