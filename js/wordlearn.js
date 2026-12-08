// Nauka słów: słowa HSK 1–3 złożone wyłącznie ze znanych znaków („odblokowane”), trudne słowa, opanowanie, quizy.
// Opanowanie słów (wordOkRun) jest osobne od znaków: wynik słowa nie zmienia opanowania jego znaków.
import { WORDS, BY_WORD } from './words.js';
import { BY_HANZI } from './data.js';
import { state, save, isKnown, knownAt, isWordMastered, MASTER_RUN } from './store.js';
import { checkMeaning } from './quiz.js';
import { shuffle } from './srs.js';
import { wordSyllables } from './pinyin.js';
import { SENTENCES } from './sentences.js';
import { norm } from './search.js';

const chars = (x) => [...new Set(x.w)];
export const isUnlocked = (x) => chars(x).every((h) => isKnown(h));
export const unlockedWords = () => WORDS.filter(isUnlocked);
// Kiedy słowo się odblokowało = kiedy poznano ostatni z jego znaków.
export const unlockedAt = (x) => Math.max(...chars(x).map((h) => knownAt(h)));
export const hardWordAt = (w) => state.hardWordsAt?.[w] || ((state.hardWords || []).indexOf(w) + 1);

// „Prawie odblokowane”: brakuje dokładnie jednego znaku (który jest w bazie). Kolejność: poziom HSK, potem częstość.
export function almostWords(limit = 12) {
  const out = [];
  for (const x of WORDS) {
    const miss = chars(x).filter((h) => !isKnown(h));
    if (miss.length === 1 && BY_HANZI.has(miss[0])) out.push({ ...x, miss: miss[0] });
  }
  return out.sort((a, b) => a.hsk - b.hsk).slice(0, limit);
}

// Element talii (fiszki, quiz): klucz „w:<słowo>”, pole hanzi = słowo, word = true.
export const wordItem = (x) => ({ key: 'w:' + x.w, hanzi: x.w, pinyin: x.pinyin, pl: x.pl, en: x.en, hsk: x.hsk, note: '', word: true });
export const hardWordList = () => (state.hardWords || []).map((w) => BY_WORD.get(w)).filter(Boolean);

// Losowanie z wagą: opanowane słowa 3× rzadziej (jak znaki).
function weighted(pool, size) {
  return pool.map((x) => ({ x, k: Math.pow(Math.random(), isWordMastered(x.w) ? 3 : 1) }))
    .sort((a, b) => b.k - a.k).slice(0, size).map((o) => o.x);
}

export function wordQuizDeck(size, newest = false) {
  const pool = unlockedWords();
  const pick = newest ? [...pool].sort((a, b) => unlockedAt(b) - unlockedAt(a)).slice(0, size) : weighted(pool, size);
  return shuffle(pick).map(wordItem);
}

// Trudne słowa do ćwiczenia: `cap` sztuk; z zegarem „Najnowsze” ostatnio dodane, inaczej losowo.
export function hardWordDeck(cap, newest = false) {
  const list = hardWordList();
  const pick = newest ? [...list].sort((a, b) => hardWordAt(b.w) - hardWordAt(a.w)).slice(0, cap) : shuffle(list).slice(0, cap);
  return shuffle(pick).map(wordItem);
}

// Opanowanie słowa: MASTER_RUN dobrych z rzędu, błąd zeruje. Zwraca 'mastered' / 'lost' / null.
export function wordQuizResult(key, ok) {
  const w = key.slice(2);
  state.wordOkRun ||= {};
  const prev = state.wordOkRun[w] || 0;
  if (ok) state.wordOkRun[w] = prev + 1; else delete state.wordOkRun[w];
  (state.wordRunAt ||= {})[w] = Date.now();
  save();
  if (ok && prev + 1 === MASTER_RUN) return 'mastered';
  if (!ok && prev >= MASTER_RUN) return 'lost';
  return null;
}

// Tony sylab słowa (1–4, 5 = lekki) i sylaby bez tonów.
export const wordTones = (item) => (wordSyllables(item.hanzi, item.pinyin) || []).map((s) => s.tone);
export const wordPlain = (item) => (wordSyllables(item.hanzi, item.pinyin) || []).map((s) => s.s);

// Zdanie przykładowe ze słowem: najmniej nieznanych znaków, potem najkrótsze.
export function wordSentence(w) {
  let best = null;
  SENTENCES.forEach(([zh, py, pl], i) => {
    if (!zh.includes(w)) return;
    const unknown = [...new Set(zh)].filter((ch) => BY_HANZI.has(ch) && !isKnown(ch) && !w.includes(ch)).length;
    const key = unknown * 1000 + zh.length;
    if (!best || key < best.key) best = { key, zh, py, pl };
  });
  return best;
}

// ——— Quiz ze słuchu dla słów: pinyin / słowo / znaczenie, dystraktory z innych słów ———
const plainPy = (p) => norm(p).replace(/[\s']/g, '');
const meaning1 = (x) => x.pl.split(/[;,]/)[0].trim();
export function buildWordQuestion(item, type) {
  const me = BY_WORD.get(item.hanzi);
  const mineMeanings = new Set(me.pl.split(/[;,]/).map((s) => norm(s).trim()));
  const pool = WORDS.filter((o) => o.w !== me.w && plainPy(o.pinyin) !== plainPy(me.pinyin));
  const label = type === 'py' ? (o) => o.pinyin : type === 'hz' ? (o) => o.w : meaning1;
  let cands = pool;
  if (type === 'pl') cands = pool.filter((o) => !o.pl.split(/[;,]/).some((s) => mineMeanings.has(norm(s).trim())));
  // Najpierw słowa o tej samej długości i podobnym brzmieniu (wspólna pierwsza sylaba), potem ten sam poziom, potem reszta.
  const first = (wordPlain(item)[0] || '');
  const sameLen = (o) => [...o.w].length === [...me.w].length;
  const seen = new Set([label(me)]);
  const out = [];
  const take = (list) => { for (const o of shuffle(list)) { if (out.length >= 3) return; const l = label(o); if (!seen.has(l)) { seen.add(l); out.push(o); } } };
  take(cands.filter((o) => sameLen(o) && plainPy(o.pinyin).startsWith(first)));
  take(cands.filter((o) => sameLen(o) && o.hsk === me.hsk));
  take(cands);
  const options = shuffle([me, ...out]).map((o) => ({ label: label(o), ok: o === me, hanzi: o.w }));
  return { type, answer: label(me), options };
}

export function randomWordType(want = 'mix') {
  if (want !== 'mix') return want;
  return ['py', 'hz', 'pl'][Math.floor(Math.random() * 3)];
}

// Ocena pisemna słowa: pinyin bez tonów (całe słowo), ton każdej sylaby, znaczenie. Punkty jak przy znakach (0–3).
export function gradeWordAnswer({ py, tones, meaning }, item) {
  const want = wordTones(item);
  const typed = norm(py).replace(/[\s'’0-9]/g, '').replace(/v/g, 'u');
  const right = wordPlain(item).join('').replace(/v/g, 'u');
  const res = {
    py: { ok: typed !== '' && typed === right, val: py.trim() },
    tone: { ok: want.length > 0 && want.every((t, i) => tones[i] === t), val: tones, want },
    meaning: { ok: checkMeaning(meaning, item), val: meaning.trim() },
  };
  res.pts = Number(res.py.ok) + Number(res.tone.ok) + Number(res.meaning.ok);
  res.full = res.pts === 3;
  return res;
}
