// Zakładka „Zdania”: polskie zdanie (wpisane albo ze zdjęcia) → chiński przez pośrednika DeepL (docs/TLUMACZ.md),
// podział na słowa i podświetlenie: znane zwykłym kolorem, trudne na różowo, nowe wyszarzone.
import { TRANSLATE_URL } from './config.js';
import { BY_HANZI } from './data.js';
import { BY_WORD } from './words.js';
import { getSyncCode, isKnown, isHard, isHardWord } from './store.js';
import { wordSyllables } from './pinyin.js';

// Pinyin wszystkich ~9500 znaków (Make Me a Hanzi), wczytywany przy pierwszym wejściu do Zdań: także dla znaków spoza bazy.
let PY = null, pyLoad = null;
export const pinyinReady = () => Boolean(PY);
export function loadPinyin() {
  if (PY) return Promise.resolve(false);
  return (pyLoad ||= fetch('dict/pinyin.json').then((r) => r.json()).then((d) => { PY = d; return true; }).catch(() => { pyLoad = null; return false; }));
}
const first = (p) => String(p || '').split(/[;,]/)[0].trim();
export const charPy = (h) => first(BY_HANZI.get(h)?.pinyin) || first(BY_WORD.get(h)?.pinyin) || PY?.[h] || '';
// Sylaby słowa ze znakami tonów, jedna na znak (z bazy słów w kontekście, inaczej znak po znaku).
export function charPys(w) {
  const chars = [...w];
  const x = chars.length > 1 && BY_WORD.get(w);
  if (x) {
    const low = String(x.pinyin || '').toLowerCase();
    const list = wordSyllables(w, low);
    if (list && list.length === chars.length) {
      const groups = [];
      for (const ch of low.replace(/['’\s-]/g, '').normalize('NFD')) { if (/[\u0300-\u036f]/.test(ch) && groups.length) groups[groups.length - 1] += ch; else if (/[a-z]/.test(ch)) groups.push(ch); }
      let i = 0;
      const out = list.map(({ s }) => { const g = groups.slice(i, i + s.length).join('').normalize('NFC'); i += s.length; return g; });
      if (out.every(Boolean)) return out;
    }
  }
  return chars.map((h) => (isHan(h) ? charPy(h) || '?' : ''));
}

const isHan = (c) => /\p{Script=Han}/u.test(c);

// Słowa z bazy (najdłuższe dopasowanie do 4 znaków), interpunkcja i inne znaki jako osobne kawałki.
export function splitZh(zh) {
  const ch = [...zh];
  const out = [];
  for (let i = 0; i < ch.length;) {
    if (!isHan(ch[i])) {
      let j = i;
      while (j < ch.length && !isHan(ch[j])) j++;
      out.push({ t: ch.slice(i, j).join(''), p: true });
      i = j;
      continue;
    }
    let len = 4;
    while (len > 1 && (i + len > ch.length || !ch.slice(i, i + len).every(isHan) || !BY_WORD.has(ch.slice(i, i + len).join('')))) len--;
    out.push({ t: ch.slice(i, i + len).join('') });
    i += len;
  }
  return out.map((x) => (x.p ? x : { ...x, s: wordStatus(x.t) }));
}

// k = znasz wszystkie znaki, h = trudne (słowo albo któryś znak), n = nowe.
export function wordStatus(w) {
  const hz = [...w].filter(isHan);
  if (isHardWord(w) || hz.some((h) => isHard(h))) return 'h';
  return hz.every((h) => isKnown(h)) ? 'k' : 'n';
}

// Pinyin i znaczenie słowa: z bazy słów, z bazy znaków albo złożone ze znaków.
export function wordInfo(w) {
  const x = BY_WORD.get(w);
  if (x) return { py: x.pinyin, pl: x.pl, word: true, inDb: true };
  const c = BY_HANZI.get(w);
  if (c) return { py: c.pinyin.split(/[;,]/)[0].trim(), pl: c.pl, word: false, inDb: true };
  return { py: charPys(w).join(' '), pl: '', word: false, inDb: false };
}

export const newCount = (zh) => splitZh(zh).filter((x) => !x.p && x.s === 'n').length;

export const canTranslate = () => Boolean(TRANSLATE_URL);

// Tłumaczenie przez pośrednika. Zwraca { text } albo rzuca Error z polskim komunikatem.
export async function translate(text, to = 'ZH') {
  const code = getSyncCode();
  if (!code) throw new Error('Tłumacz działa po połączeniu telefonów kodem parowania (Ustawienia → Synchronizacja).');
  let r;
  try {
    r = await fetch(TRANSLATE_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Room': code }, body: JSON.stringify({ text: text.slice(0, 500), to }) });
  } catch {
    throw new Error('Brak połączenia z tłumaczem. Sprawdź internet i spróbuj jeszcze raz.');
  }
  let d = {};
  try { d = await r.json(); } catch { /* pusta odpowiedź */ }
  if (r.ok && d.text) return d.text;
  const msg = {
    room: 'Kod parowania nie zgadza się z ustawieniem tłumacza (ROOM_CODE w Cloudflare).',
    origin: 'Tłumacz nie przyjmuje zapytań z tego adresu aplikacji (ALLOWED_ORIGINS w Cloudflare).',
    quota: 'Wyczerpany miesięczny limit tłumaczeń DeepL. Wróci na początku miesiąca.',
    config: 'Tłumacz nie ma klucza DeepL (DEEPL_KEY w Cloudflare).',
    empty: 'Wpisz zdanie do przetłumaczenia.',
  }[d.error];
  throw new Error(msg || 'Tłumacz nie odpowiedział poprawnie. Spróbuj za chwilę.');
}

// ——— Zdjęcie tekstu: rozpoznawanie pisma (Tesseract.js) w telefonie, wczytywane dopiero przy pierwszym użyciu ———
const TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
let tessLoad = null;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  return (tessLoad ||= new Promise((ok, bad) => {
    const s = document.createElement('script');
    s.src = TESS; s.async = true;
    s.onload = () => (window.Tesseract ? ok(window.Tesseract) : bad(new Error('ocr')));
    s.onerror = () => { tessLoad = null; bad(new Error('ocr')); };
    document.head.append(s);
  }));
}
// Rozpoznaje polski tekst ze zdjęcia. onProgress(0–1, opis).
export async function readPhoto(file, onProgress, lang = 'pol') {
  let T;
  try { T = await loadTesseract(); } catch { throw new Error('Nie udało się wczytać rozpoznawania tekstu. Sprawdź internet.'); }
  const res = await T.recognize(file, lang, {
    logger: (m) => { if (typeof m.progress === 'number') onProgress?.(m.progress, m.status === 'recognizing text' ? 'Rozpoznaję tekst' : 'Wczytuję słownik (tylko za pierwszym razem)'); },
  });
  let text = (res?.data?.text || '').replace(/-\n/g, '').replace(/\s*\n\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
  if (lang !== 'pol') text = text.replace(/(?<=\p{Script=Han})\s+|\s+(?=\p{Script=Han})/gu, ''); // chiński: bez spacji między znakami
  if (!text) throw new Error('Nie widać tekstu na zdjęciu. Spróbuj z bliska i przy lepszym świetle.');
  return text.slice(0, 500);
}
