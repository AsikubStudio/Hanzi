// Quiz ze słuchu: słyszysz znak i wybierasz pinyin, znak albo znaczenie. Pytania budowane z bazy, bez nowych danych.
import { CHARS } from './data.js';
import { norm } from './search.js';
import { readings } from './quiz.js';
import { shuffle } from './srs.js';
import { isKnown, isHard } from './store.js';

// ——— Podobne brzmienie sylab (bez tonów) ———
// Sylaba = nagłos + wygłos. Podobne: ten sam wygłos (hen/men/gen), ten sam nagłos i wygłos różny o jedną literę
// (hen/heng, han/hen) albo pary łatwe do pomylenia ze słuchu (z/zh, c/ch, s/sh, n/l, j/q/x).
const INI = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?/;
const split = (s) => { const i = (s.match(INI) || [''])[0] || ''; return [i, s.slice(i.length)]; };
const PAIRS = [['z', 'zh'], ['c', 'ch'], ['s', 'sh'], ['n', 'l'], ['j', 'q'], ['q', 'x'], ['j', 'x'], ['b', 'p'], ['d', 't'], ['g', 'k']];
const pairOk = (a, b) => PAIRS.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
function lev1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + (a.length >= b.length ? 1 : 0)) === b.slice(i + (b.length >= a.length ? 1 : 0));
}
// 2 = bardzo podobne (para do pomylenia albo jedna litera w wygłosie), 1 = ten sam wygłos, 0 = różne.
export function sylSim(a, b) {
  if (!a || !b || a === b) return 0;
  const [ia, fa] = split(a), [ib, fb] = split(b);
  if (fa === fb) return pairOk(ia, ib) ? 2 : 1;
  if (ia === ib && fa && fb && lev1(fa, fb)) return 2;
  return 0;
}
const mineFirst = (list) => [...shuffle(list.filter((o) => isKnown(o.hanzi) || isHard(o.hanzi))), ...shuffle(list.filter((o) => !isKnown(o.hanzi) && !isHard(o.hanzi)))];

export const LISTEN_TYPES = { py: 'Pinyin', hz: 'Znak', pl: 'Znaczenie' };

const plain = (p) => norm(p).replace(/\s+/g, '').replace(/v/g, 'u');
const exact = (p) => p.normalize('NFC').replace(/\s+/g, '').toLowerCase();
const first = (c) => readings(c.pinyin)[0] || c.pinyin;
const meaning = (c) => c.pl.split(/[;,]/)[0].trim();

// Znaki o innym brzmieniu niż c (żaden odczyt się nie pokrywa), więc nie ma dwóch dobrych odpowiedzi.
function differentSound(c, pool) {
  const mine = new Set(readings(c.pinyin).map(exact));
  return pool.filter((o) => o.hanzi !== c.hanzi && !readings(o.pinyin).some((r) => mine.has(exact(r))));
}

// Z podanych kandydatów bierze n różnych etykiet, w kolejności: ta sama sylaba bez tonu (inne tony),
// bardzo podobna sylaba, ten sam wygłos, potem ten sam poziom HSK i reszta. W każdej grupie najpierw znaki
// znane i trudne, żeby odpowiedzi się kojarzyły i trzeba było rozróżnić je po dźwięku.
let PREF = null;
function pick(c, cands, label, n) {
  const seen = new Set([label(c)]);
  const out = [];
  const take = (list, ordered) => {
    for (const o of ordered ? list : shuffle(list)) {
      const l = label(o);
      if (out.length >= n) return;
      if (!seen.has(l)) { seen.add(l); out.push(o); }
    }
  };
  const s = plain(first(c));
  const sim = (o) => Math.max(...readings(o.pinyin).map((r) => (plain(r) === s ? 3 : sylSim(s, plain(r)))));
  if (PREF) take(cands.filter((o) => PREF.has(o.hanzi)));
  for (const lv of [3, 2, 1]) take(mineFirst(cands.filter((o) => sim(o) === lv)), true);
  take(cands.filter((o) => o.hsk === c.hsk));
  take(cands);
  return out;
}

// Typy pytań możliwe dla znaku: przy znakach wieloodczytaniowych pomijamy pinyin (głos może czytać każde).
export function typesFor(c) {
  const t = ['hz', 'pl'];
  if (readings(c.pinyin).length === 1) t.push('py');
  return t;
}

// prefer: znaki, które mają pojawić się jako odpowiedzi w pierwszej kolejności (np. rodzina dźwiękowa).
export function buildQuestion(c, type, prefer = null) {
  const base = differentSound(c, CHARS);
  PREF = prefer ? new Set(prefer) : null;
  let label, answer, others;
  if (type === 'py') {
    // Pinyin jako etykieta: znak, który ma odczyt o tej samej sylabie, pokazuje właśnie ten odczyt (inny ton).
    const s = plain(first(c));
    label = (o) => (o === c ? first(c) : readings(o.pinyin).find((r) => plain(r) === s) || first(o)); answer = first(c);
    others = pick(c, base, label, 3);
  } else if (type === 'hz') {
    label = (o) => o.hanzi; answer = c.hanzi;
    others = pick(c, base, (o) => o.hanzi, 3);
  } else {
    // Znaczenie: odrzucamy kandydatów, których znaczenia pokrywają się z poprawnym (synonimy).
    const mine = new Set(c.pl.split(/[;,]/).map((s) => norm(s).trim()));
    const cands = CHARS.filter((o) => o.hanzi !== c.hanzi && !o.pl.split(/[;,]/).some((s) => mine.has(norm(s).trim())));
    label = meaning; answer = meaning(c);
    // Też najpierw znaczenia znaków o podobnym brzmieniu: trzeba usłyszeć, który to z nich.
    others = pick(c, differentSound(c, cands), meaning, 3);
  }
  const options = shuffle([c, ...others]).map((o) => ({ label: label(o), ok: o === c, hanzi: o.hanzi }));
  return { type, answer, options };
}

export function randomType(c, want = 'mix') {
  const ok = typesFor(c);
  if (want !== 'mix' && ok.includes(want)) return want;
  return ok[Math.floor(Math.random() * ok.length)];
}
