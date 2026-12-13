// Synchronizacja profili przez Firestore (REST, bez SDK i bez kont). Dwa telefony łączy kod parowania:
// dokumenty leżą w `rooms/<kod>/profiles/<asia|kuba>`, a kod (12 znaków, ok. 60 bitów) działa jak hasło.
// Dokument = { data: tekst JSON {name, avatar, state}, ts: liczba }. Zasady scalania opisane są w docs/ARCHITECTURE.md.
import { FIREBASE } from './config.js';
import { PROFILE_IDS, getRecord, putRecord, markBase, mergeState, getSyncCode, setSyncCode, onChange, dayStamp } from './store.js';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LEN = 12;

function config() {
  try {
    const o = JSON.parse(localStorage.getItem('bothanzi:fbcfg')); // nadpisanie do testów
    if (o?.projectId && o?.apiKey) return o;
  } catch { /* brak nadpisania */ }
  return FIREBASE;
}

// Zabezpieczenie przed literówkami przy wklejaniu kluczy (zbędny cudzysłów, spacja, nowa linia).
const clean = (v, re) => String(v || '').replace(re, '');
const projectId = () => clean(config().projectId, /[^a-z0-9-]/gi);
const apiKey = () => clean(config().apiKey, /[^A-Za-z0-9_-]/g);

export const syncConfigured = () => Boolean(projectId() && apiKey());

export function newCode() {
  const b = crypto.getRandomValues(new Uint8Array(CODE_LEN));
  return [...b].map((x) => ALPHABET[x % ALPHABET.length]).join('');
}
export const normalizeCode = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[01OI]/g, '');
export const validCode = (c) => c.length === CODE_LEN && [...c].every((ch) => ALPHABET.includes(ch));
export const prettyCode = (c) => c.match(/.{1,4}/g)?.join('-') || '';

// ——— Status (dla arkusza „Synchronizacja”) ———
let status = { state: 'off', at: 0, msg: '' }; // off | idle | syncing | ok | error
const statusListeners = new Set();
const setStatus = (s) => { status = { ...status, ...s }; statusListeners.forEach((fn) => fn(status)); };
export const getStatus = () => status;
export const onStatus = (fn) => statusListeners.add(fn);

// ——— REST ———
const docUrl = (id, mask = '') => {
  return `https://firestore.googleapis.com/v1/projects/${projectId()}/databases/(default)/documents/rooms/${getSyncCode()}/profiles/${id}?key=${apiKey()}${mask}`;
};

async function call(url, init) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 12000);
  try { return await fetch(url, { ...init, signal: ctl.signal }); } finally { clearTimeout(t); }
}

async function fetchRemote(id) {
  const res = await call(docUrl(id));
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(res.status === 403 ? 'Baza odrzuciła zapytanie (reguły lub klucz). Sprawdź docs/FIREBASE.md.' : `Błąd serwera (${res.status}).`);
  const f = (await res.json()).fields || {};
  const ts = Number(f.ts?.integerValue ?? 0);
  const body = JSON.parse(f.data?.stringValue || '{}');
  return { name: body.name, avatar: body.avatar ?? null, state: body.state || {}, ts };
}

async function pushRemote(id, rec) {
  const body = {
    fields: {
      data: { stringValue: JSON.stringify({ name: rec.name, avatar: rec.avatar, state: rec.state }) },
      ts: { integerValue: String(rec.ts) },
    },
  };
  const res = await call(docUrl(id, '&updateMask.fieldPaths=data&updateMask.fieldPaths=ts'), {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(res.status === 403 ? 'Baza odrzuciła zapis (reguły lub klucz). Sprawdź docs/FIREBASE.md.' : `Błąd zapisu (${res.status}).`);
}

// ——— Jeden profil: porównanie wersji ———
// base = wersja, o której wiemy, że jest w chmurze. A: brak w chmurze → wyślij. B: chmura bez zmian → wyślij nasze zmiany.
// C: chmura się zmieniła → bez zmian lokalnych bierzemy chmurę, inaczej scalamy i wysyłamy wynik.
async function syncProfile(id) {
  const remote = await fetchRemote(id);
  const local = getRecord(id); // czytane PO pobraniu: zmiany zrobione w trakcie pobierania (np. nowa odznaka) nie mogą przepaść
  if (!remote) {
    if (local.ts > 0) { await pushRemote(id, local); markBase(id, local.ts); }
    return;
  }
  if (remote.ts === local.base) {
    if (local.ts > local.base) { await pushRemote(id, local); markBase(id, local.ts); }
    return;
  }
  if (local.ts <= local.base) {
    putRecord(id, { ...remote, name: remote.name || local.name, base: remote.ts });
    return;
  }
  const ts = Math.max(local.ts, remote.ts) + 1;
  const newerRemote = remote.ts > local.ts;
  const merged = {
    name: (newerRemote ? remote.name : local.name) || local.name,
    avatar: newerRemote ? remote.avatar : local.avatar,
    state: mergeState(local.state, remote.state, local.ts, remote.ts),
    ts,
    base: 0,
  };
  await pushRemote(id, merged);
  const cur = getRecord(id);
  if (cur.ts !== local.ts) { // coś zapisano w trakcie wysyłania: scal jeszcze raz, wyślemy przy następnej synchronizacji
    const t2 = Math.max(Date.now(), ts + 1);
    putRecord(id, { ...merged, state: mergeState(cur.state, merged.state, t2, ts), ts: t2, base: ts });
  } else putRecord(id, { ...merged, base: ts });
}

let running = false;
let again = false;

export async function syncNow() {
  if (!syncConfigured() || !getSyncCode()) { setStatus({ state: 'off' }); return false; }
  if (running) { again = true; return false; }
  running = true;
  setStatus({ state: 'syncing' });
  try {
    for (const id of PROFILE_IDS) await syncProfile(id);
    setStatus({ state: 'ok', at: Date.now(), msg: '' });
    dailyBackup(); // w tle: błąd kopii nie psuje synchronizacji
    return true;
  } catch (e) {
    const offline = !navigator.onLine || e.name === 'AbortError' || e instanceof TypeError;
    setStatus({ state: 'error', msg: offline ? 'Brak połączenia. Spróbuję ponownie, gdy wróci internet.' : e.message });
    return false;
  } finally {
    running = false;
    if (again) { again = false; setTimeout(syncNow, 300); }
  }
}

export function connect(code) {
  setSyncCode(code);
  setStatus({ state: 'idle', msg: '' });
  return syncNow();
}

export function disconnect() {
  setSyncCode('');
  setStatus({ state: 'off', msg: '' });
}

// ——— Kopie zapasowe: raz dziennie migawka obu profili w rooms/<kod>/backups/<dzień>_<profil>, ostatnie 30 dni ———
// Dokument = { data: JSON {name, avatar, state}, ts, meta: JSON {known, words, streak} }. Reguły: docs/FIREBASE.md.
const BK_KEEP = 30;
const bkBase = () => `https://firestore.googleapis.com/v1/projects/${projectId()}/databases/(default)/documents/rooms/${getSyncCode()}/backups`;
const bkLast = () => { try { return localStorage.getItem(`bothanzi:bk:${getSyncCode()}`) || ''; } catch { return ''; } };
const bkMark = (d) => { try { localStorage.setItem(`bothanzi:bk:${getSyncCode()}`, d); } catch { /* brak */ } };
export function backupMeta(state) {
  const known = Object.keys(state?.known || {}).length;
  const words = (state?.hardWords || []).length;
  const days = Object.keys(state?.activity || {}).filter((k) => state.activity[k] > 0).length;
  return { known, words, days };
}
async function putBackup(docId, rec, onlyNew) {
  const body = { fields: {
    data: { stringValue: JSON.stringify({ name: rec.name, avatar: rec.avatar, state: rec.state }) },
    ts: { integerValue: String(rec.ts || 0) },
    meta: { stringValue: JSON.stringify(backupMeta(rec.state)) },
  } };
  const res = await call(`${bkBase()}/${docId}?key=${apiKey()}${onlyNew ? '&currentDocument.exists=false' : ''}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (res.ok) return true;
  if (onlyNew && (res.status === 409 || res.status === 400)) return true; // ten dzień już ma kopię (z drugiego telefonu)
  throw new Error(res.status === 403 ? 'Baza nie pozwala zapisać kopii: dodaj reguły kopii z docs/FIREBASE.md.' : `Błąd zapisu kopii (${res.status}).`);
}
let bkBusy = false;
export async function dailyBackup(force = false) {
  const day = dayStamp(0);
  if (bkBusy || (!force && bkLast() === day) || !getSyncCode()) return false;
  bkBusy = true;
  try {
    for (const id of PROFILE_IDS) { const r = getRecord(id); if (r.ts > 0) await putBackup(`${day}_${id}`, r, true); }
    bkMark(day);
    pruneBackups().catch(() => {});
    return true;
  } catch { return false; } finally { bkBusy = false; }
}
// Lista kopii (bez pełnych danych): [{ id, day, pid, ts, meta }], najnowsze najpierw.
export async function listBackups() {
  const res = await call(`${bkBase()}?key=${apiKey()}&pageSize=300&mask.fieldPaths=ts&mask.fieldPaths=meta`);
  if (!res.ok) throw new Error(res.status === 403 ? 'Baza nie pozwala czytać kopii: dodaj reguły kopii z docs/FIREBASE.md.' : `Błąd (${res.status}).`);
  const docs = (await res.json()).documents || [];
  return docs.map((d) => {
    const id = d.name.split('/').pop();
    const m = id.match(/^(\d{4}-\d{2}-\d{2})(?:-r(\d+))?_(\w+)$/);
    let meta = {}; try { meta = JSON.parse(d.fields?.meta?.stringValue || '{}'); } catch { /* brak */ }
    return m ? { id, day: m[1], pre: Boolean(m[2]), pid: m[3], ts: Number(d.fields?.ts?.integerValue || 0), meta } : null;
  }).filter(Boolean).sort((a, b) => (a.id < b.id ? 1 : -1));
}
async function pruneBackups() {
  const limit = dayStamp(-BK_KEEP);
  for (const b of await listBackups()) {
    if (b.day < limit) await call(`${bkBase()}/${b.id}?key=${apiKey()}`, { method: 'DELETE' });
  }
}
export async function fetchBackup(docId) {
  const res = await call(`${bkBase()}/${docId}?key=${apiKey()}`);
  if (!res.ok) throw new Error(`Nie udało się pobrać kopii (${res.status}).`);
  const f = (await res.json()).fields || {};
  const body = JSON.parse(f.data?.stringValue || '{}');
  return { name: body.name, avatar: body.avatar ?? null, state: body.state || {}, ts: Number(f.ts?.integerValue || 0) };
}
// Przywrócenie: najpierw kopia obecnego stanu (dzień-rGGMM), potem kopia nadpisuje profil lokalnie i w chmurze (bez scalania).
export async function restoreBackup(docId, pid) {
  const b = await fetchBackup(docId);
  const now = getRecord(pid);
  const t = new Date();
  await putBackup(`${dayStamp(0)}-r${String(t.getHours()).padStart(2, '0')}${String(t.getMinutes()).padStart(2, '0')}_${pid}`, now, false);
  const ts = Math.max(now.ts, b.ts, Date.now());
  const rec = { name: b.name || now.name, avatar: b.avatar ?? now.avatar, state: b.state, ts };
  await pushRemote(pid, rec);
  putRecord(pid, { ...rec, base: ts });
  return rec;
}

// ——— Uruchomienie: start, zmiany lokalne (z opóźnieniem), powrót do aplikacji, internet wrócił, odpytywanie co 90 s ———
export function initSync() {
  let timer;
  setStatus({ state: getSyncCode() && syncConfigured() ? 'idle' : 'off' });
  onChange((kind) => {
    if (kind !== 'local') return;
    clearTimeout(timer);
    timer = setTimeout(syncNow, 3500);
  });
  document.addEventListener('visibilitychange', () => { clearTimeout(timer); syncNow(); }); // wejście: pobierz zmiany, wyjście: wyślij od razu
  addEventListener('online', syncNow);
  setInterval(() => { if (!document.hidden) syncNow(); }, 90000);
  syncNow();
}
