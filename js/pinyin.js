import { BY_HANZI } from './data.js';

// Podział pinyinu słowa (zapis ciągły, np. „wǒmen”) na sylaby z tonami. Dynamiczne dopasowanie do listy poprawnych sylab
// z warunkiem, że sylab jest tyle, ile znaków w słowie. Ton 5 = lekki.

const INITIALS = ['', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w'];
const FINALS = ['a', 'o', 'e', 'i', 'u', 'v', 'ai', 'ei', 'ao', 'ou', 'an', 'en', 'ang', 'eng', 'ong', 'er', 'ia', 'ie', 'iao', 'iu', 'ian', 'in', 'iang', 'ing', 'iong',
  'ua', 'uo', 'uai', 'ui', 'uan', 'un', 'uang', 'ue', 've', 'van', 'vn', 'r'];
// Zbiór szeroki (kilka niemożliwych kombinacji nie szkodzi: liczba sylab = liczba znaków ogranicza dopasowanie).
const SYL = new Set();
for (const i of INITIALS) for (const f of FINALS) SYL.add(i + f);

const MARKS = { '̄': 1, '́': 2, '̌': 3, '̀': 4 };

// Litera bez znaku tonu + ton (ü → v).
function letters(p) {
  const out = [];
  for (const ch of p.normalize('NFD').toLowerCase()) {
    if (MARKS[ch]) { if (out.length) out[out.length - 1].tone = MARKS[ch]; continue; }
    if (ch === '̈') { if (out.length) out[out.length - 1].c = 'v'; continue; }
    if (/[a-z]/.test(ch)) out.push({ c: ch, tone: 0 });
  }
  return out;
}

// Zwraca [{ s: 'wo', tone: 3 }, { s: 'men', tone: 5 }] albo null, gdy nie da się podzielić na n sylab.
// hint(i) = zbiór sylab (bez tonów) znaku nr i ze słownika znaków; zgodność z nim liczy się najmocniej (qù|nián, a nie qun|ian).
export function splitSyllables(pinyin, n, hint = null) {
  const L = letters(pinyin.replace(/['’\s-]/g, ''));
  const str = L.map((x) => x.c).join('');
  const memo = new Map();
  // Spośród możliwych podziałów wybiera ten, który najlepiej zgadza się z odczytami znaków i w którym najwięcej sylab
  // ma własny znak tonu (np. nǚ|ér, a nie nǚe|r);
  // przy remisie dłuższa pierwsza sylaba.
  const go = (pos, left) => {
    const k = pos * 16 + left;
    if (memo.has(k)) return memo.get(k);
    let best = null;
    if (pos === str.length) best = left === 0 ? { list: [], score: 0 } : null;
    else if (left > 0) {
      for (let len = Math.min(6, str.length - pos); len >= 1; len--) {
        const s = str.slice(pos, pos + len);
        if (!SYL.has(s)) continue;
        const marks = L.slice(pos, pos + len).filter((x) => x.tone).length;
        if (marks > 1) continue;
        const rest = go(pos + len, left - 1);
        if (!rest) continue;
        const tone = L.slice(pos, pos + len).reduce((t, x) => t || x.tone, 0) || 5;
        const fit = hint?.(n - left)?.has(s) ? 2 : 0;
        const cand = { list: [{ s, tone }, ...rest.list], score: rest.score + (marks ? 1 : 0) + fit };
        if (!best || cand.score > best.score) best = cand;
      }
    }
    memo.set(k, best);
    return best;
  };
  return go(0, n)?.list || null;
}

// Sylaby słowa z podpowiedzią z bazy znaków (dla 儿 dopuszczamy też samo „r”).
const plainSyl = (r) => letters(r).map((x) => x.c).join('');
export function wordSyllables(w, pinyin) {
  const chars = [...w];
  const hint = (i) => {
    const c = BY_HANZI.get(chars[i]);
    const set = new Set(c ? c.pinyin.split(/[;,]/).map((r) => plainSyl(r.trim())) : []);
    if (chars[i] === '儿') set.add('r');
    return set;
  };
  return splitSyllables(pinyin, chars.length, hint);
}
