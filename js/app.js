import { BY_HANZI } from './data.js';
import {
  state, isKnown, isHard, isVHard, setVHard, toggleKnown, toggleHard, isHardWord, toggleHardWord, sendChallenge, pendingChallenge, finishChallenge, takeNewResults, takePriority, addCharge, setGramBest, hardReady, markHardSeen, setEggs, clearBadgeFresh, sendHint, markHintShown, resolveHint, activeHint, takeHintResults, statSeen, statTone, statPair, statPerfect, statLongest, statWrite, statListen, petOn, togglePet, setNote, cel, setCel, MILESTONES, sendBrag, takeBrag, streak, dayStamp, dayStats, PROFILE_IDS, rescueInfo, sendRescue, takeRescue, addCustom, removeCustom, logReview, logTime, setTheme, setThemeMode, setShowTr, setLearnPref,
  currentId, selectProfile, leaveProfile, profileInfo, setProfileName, setProfileAvatar, hasLegacy, adoptLegacy, dropLegacy, onChange, getSyncCode,
} from './store.js';
import { initSync, syncNow, connect, disconnect, newCode, normalizeCode, validCode, prettyCode, getStatus, onStatus, dailyBackup, listBackups, restoreBackup } from './sync.js';
import { fileToAvatar } from './avatar.js';
import { speak, canSpeak } from './speak.js';
import { fromChar, knownCount, grade as gradeRaw, quizResult, importCandidates, importToHard, shuffle, dueDeck, hardDeck, hardCharDeck, hardTextDeck, vhardDeck, learnDeck, quizDeck, newestOf } from './srs.js';
import { search } from './search.js';
import { gradeAnswer, toneOf } from './quiz.js';
import { availableRecaps, buildSlides, markRecapSeen, recapImage } from './recap.js';
import { wordItem, wordQuizResult, wordQuizDeck, hardWordDeck, hardWordList, buildWordQuestion, randomWordType, gradeWordAnswer, unlockedWords } from './wordlearn.js';
import { BY_WORD } from './words.js';
import { buildQuestion, randomType } from './listen.js';
import { mountPad, scoreWriting, paintResult, paintReference } from './write.js';
import { loadStrokes } from './strokes.js';
import { normalizeTheme, themeAttr, themeMeta, effectiveMode } from './themes.js';
import { mountStrokes, mountWordStrokes, mountPartsGlyph } from './strokes.js';
import { PARTS } from './family.js';
import { analyze, score, sandhi, record, playSamples, voiceRef, addVoiceRef } from './voice.js';
import { wordTones } from './wordlearn.js';
import { showMilestone, showBrag, recordToast, showNewYear, showBirthday, fxOpen, showPet, showWeekly, showPunish, showNames } from './fx.js';
import { CNAMES } from './names.js';
import { translate, readPhoto, splitZh, loadPinyin, pinyinReady, charPys } from './zdania.js';
import { sentenceDeck, gradeTranslation, iPlusDeck } from './sentquiz.js';
import { BY_TOPIC, topicWords, entryOf, topicUnlocked } from './topics.js';
import { BY_LESSON, lessonExercises } from './grammar.js';
import { BY_BOOK, plainZh } from './books.js';
import { weeklyTopic, weeklyWords } from './topics.js';
import './charx.js'; // pojedyncze znaki ze słów tematów i książek (karty znaków spoza bazy)
import { setBookProgress, weekKey, prevWeekKey, weeklyTryOf, setWeeklyTry, weeklyResult, claimWeekly, sendPunish, takePunish, WEEKLY_BONUS, boardSave, boardDel, markBoardSeen, boardStatus, addSent, delSent, sentsList, getRecord } from './store.js';
import {
  sentencesView, backupSheetView, familySheetView, originSheetView, famMembers, voiceSheetView, voiceBodyHTML, speakView, drawerHTML, topicsView, grammarView, gramWordSheet, boardSheetView, booksView, bookPyMode, soloSheetView, sentenceView, fmtTime, cardsWord, notesBtnHTML, notesInnerHTML, badgeSheetView, rescueSheetView, rescueNoteView, markIgnited, hintSheetView, hardChallengeCardHTML, challengeSheetView, challengeIntroView, challengeDoneView, WRITE_HINTS, importSheetView, knownWordsGridHTML, hardWordsGridHTML, wQuizCount, whCap, tabbarHTML, homeView, knownView, hardView, cardResultsHTML, tierBodyHTML, resultsHTML, knownGridHTML, hardGridHTML, hardCap, hardLabel, quizCount, learnSheetView, learnCount, learnTodo,
  sheetView, wordSheetView, formView, listenView, writeView, themeSheetView, avatarHTML, profilePickerView, profileSheetView, syncSheetView, dayDetail, setStatsOpen, sessionView, summaryView, quizAskView, quizResultView, quizSummaryView,
} from './ui.js';

const $ = (sel) => document.querySelector(sel);
const view = $('#view');
const tabbar = $('#tabbar');
const sheetEl = $('#sheet');
const sessionEl = $('#session');
const toastEl = $('#toast');
const qInput = $('#q');
const qClear = $('#q-clear');
const panel = $('#searchpanel');
const pickerEl = $('#picker');
const appEl = $('#app');
const meBtn = $('#me-btn');

const ui = {
  tab: 'home',
  knownLevel: 0,
  knownQuery: '',
  knownSearchOpen: false,
  quizSize: '10',
  quizCustom: '15',
  quizMode: 'text', hardMode: 'cards', hardSize: 'all', hardCustom: '10',
  quizNewest: false, hardNewest: false, // zegar „Najnowsze”: quiz z ostatnio dodanych
  knownSort: 'hsk', hardSort: 'hsk', // kolejność listy: 'hsk' | 'new'
  // Przełącznik Znaki / Słowa i ustawienia sekcji słów (Znane: quiz ze słów; Trudne: ćwiczenie trudnych słów).
  knownTab: 'chars', hardTab: 'chars', wordQuery: '', wordSearchOpen: false, wordLevel: 0, wordSort: 'hsk',
  wQuizMode: 'text', wQuizSize: '10', wQuizCustom: '15', wNewest: false,
  whMode: 'cards', whSize: 'all', whCustom: '10', whNewest: false,
  listenType: 'mix',
  openTiers: new Set(),
  hardLevel: 0,
  hardQuery: '',
  hardSearchOpen: false,
};

// Zdania: stan formularza i wyniku tłumaczenia (nie zapisuje się; zapisane zdania są w state.sents).
const SX = { input: '', pl: '', zh: '', busy: false, err: '', py: false, tip: -1, tipK: null, saved: false, ocr: null, dir: (() => { try { return localStorage.getItem('bothanzi:zxdir') === 'PL' ? 'PL' : 'ZH'; } catch { return 'ZH'; } })() };
const VIEWS = { home: homeView, known: knownView, hard: hardView, topics: topicsView, grammar: grammarView, books: booksView, sentences: (u) => sentencesView(u, SX, sentsList()) };

// ——— Router ———
function currentTab() {
  let id = location.hash.replace('#/', '');
  if (id === 'cards') id = 'hard'; // stary adres zakładki „Fiszki”
  ui.topicId = null;
  if (id.startsWith('topics/')) { ui.topicId = decodeURIComponent(id.slice(7)); id = 'topics'; }
  ui.gramId = null;
  if (id.startsWith('grammar/')) { ui.gramId = decodeURIComponent(id.slice(8)); id = 'grammar'; }
  if (!ui.gramId || ui.gr?.id !== ui.gramId) ui.gr = null; // wyjście z lekcji kończy ćwiczenie
  const prevBook = `${ui.bookId}/${ui.bookPage}`;
  ui.bookId = null;
  if (id.startsWith('books/')) {
    const [bid, pg] = id.slice(6).split('/');
    ui.bookId = decodeURIComponent(bid); ui.bookPage = Math.max(0, (Number(pg) || 1) - 1); id = 'books';
    const b = BY_BOOK.get(ui.bookId);
    if (b) setBookProgress(b.id, Math.min(ui.bookPage, b.pages.length - 1), ui.bookPage >= b.pages.length);
    if (prevBook !== `${ui.bookId}/${ui.bookPage}`) ui.bookTr = false; // nowa strona: tłumaczenie schowane
  }
  return VIEWS[id] ? id : 'home';
}

function render({ keepScroll = false } = {}) {
  ui.tab = currentTab();
  const y = window.scrollY;
  view.innerHTML = VIEWS[ui.tab](ui);
  tabbar.innerHTML = tabbarHTML(ui.tab);
  if (ui.tab === 'topics') markSeen('topics');
  if (ui.tab === 'grammar') markSeen('grammar');
  if (ui.tab === 'books') markSeen('books');
  if (ui.tab === 'sentences') { markSeen('sentences'); if (!pinyinReady()) loadPinyin().then((ok) => { if (ok && ui.tab === 'sentences') render({ keepScroll: true }); }); }
  if (keepScroll) window.scrollTo(0, y);
  watchUnlock();
  armIgnite();
  celebrate();
  reloadIfIdle();
}

// ——— Świętowanie: Nowy Rok i urodziny (tylko Asia, raz), pochwała od drugiej osoby, kamień milowy znanych znaków ———
function celebrate() {
  const me = currentId();
  if (!me || S || Q || CHAL || STORY || !sheetEl.hidden || fxOpen()) return;
  const c = cel();
  const now = new Date();
  if (me === 'asia' && !c.ny2027 && now >= new Date(2027, 0, 1)) { setCel({ ny2027: true }); return showNewYear(celebrateLater); }
  if (me === 'asia' && !c.bd2027 && now >= new Date(2027, 5, 2) && now < new Date(2027, 6, 1)) { setCel({ bd2027: true }); return showBirthday(celebrateLater); }
  // Chińskie imiona: raz na profil, potem zostają w bazie słów (names.js).
  if (!c.cnames && CNAMES[me]) {
    setCel({ cnames: true });
    const ids = PROFILE_IDS.filter((id) => CNAMES[id]);
    const list = ids.map((id) => ({ who: profileInfo(id).name, ...CNAMES[id] }));
    return showNames(list, ids.indexOf(me), celebrateLater, () => { const x = BY_WORD.get(CNAMES[me].w); if (x) openWord(x, true); });
  }
  const pu = takePunish();
  if (pu && PROFILE_IDS.includes(pu.from)) return showPunish(profileInfo(pu.from).name, avatarHTML(pu.from, 'md'), BY_TOPIC.get(pu.topic)?.name || 'temat tygodnia', pu.text, celebrateLater);
  const b = takeBrag();
  if (b && PROFILE_IDS.includes(b.from)) return showBrag(profileInfo(b.from).name, avatarHTML(b.from, 'md'), b.n, celebrateLater);
  const n = knownCount();
  const passed = MILESTONES.filter((m) => m <= n).pop() || 0;
  if (c.ms == null) { setCel({ ms: passed }); return; } // pierwsze uruchomienie: bez świętowania progów z przeszłości
  if (passed > c.ms) {
    setCel({ ms: passed });
    const peer = PROFILE_IDS.find((id) => id !== me);
    showMilestone(passed, peer ? profileInfo(peer).name : '', { onBrag: () => sendBrag(passed), onClose: celebrateLater });
  }
}
function celebrateLater() { setTimeout(() => { celebrate(); if (!fxOpen()) openChallenge(); }, 300); }

// Rekordy po sesji: najwięcej kart w dniu, najdłuższa sesja, okrągłe serie (małe okienka u góry).
function checkRecords(ms) {
  if (!currentId()) return;
  const c = cel();
  const patch = {};
  const today = dayStamp();
  const prevLong = Math.max(0, ...Object.values(state.stats || {}).map((d) => d.longest || 0));
  if (ms >= 10 * 60000 && prevLong > 0 && ms > prevLong) recordToast('长', 'Najdłuższa sesja', `<span class="up">${fmtTime(ms)}</span> · poprzednio ${fmtTime(prevLong)}`);
  const keys = new Set([...Object.keys(state.log || {}), ...Object.keys(state.activity || {})]);
  keys.delete(today);
  const prevMax = Math.max(0, ...[...keys].map((k) => dayStats(k).r));
  const r = dayStats(today).r;
  if (prevMax >= 20 && r > prevMax && c.dayRec !== today) { patch.dayRec = today; recordToast('纪', 'Rekord dnia!', `<span class="up">${cardsWord(r)}</span> · poprzedni ${prevMax}`); }
  const st = streak();
  let sm = c.streakMs;
  const reached = [14, 30, 50, 100].filter((v) => v <= st).pop() || 0;
  if (sm == null || st < sm) sm = sm == null ? reached : 0;
  if (reached > sm) { recordToast('火', `Seria ${reached} dni!`, 'Lampiony płoną bez przerwy'); sm = reached; }
  if (sm !== c.streakMs) patch.streakMs = sm;
  if (Object.keys(patch).length) setCel(patch);
}

// Dzisiejsze lampiony (.ign) zapalają się raz dziennie, ale tylko gdy Start jest naprawdę widoczny (bez sesji i arkusza).
function armIgnite() {
  if (ui.tab !== 'home' || !currentId() || document.hidden || S || Q || CHAL || !sheetEl.hidden) return;
  const boxes = [...view.querySelectorAll('[data-ign]')];
  if (!boxes.length) return;
  markIgnited(boxes.map((b) => b.dataset.ign));
  for (const b of boxes) { b.querySelector('.lamp.ign')?.classList.add('go'); b.removeAttribute('data-ign'); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) armIgnite(); });

// Po zapisie notatki: odśwież panel i kreski pod ołówkiem.
function refreshNotes(box, h, open) {
  if (!box) return;
  const panel = box.querySelector('.notes-panel');
  if (panel) { panel.innerHTML = notesInnerHTML(h); panel.hidden = !open; }
  const btn = box.querySelector('.notes-btn');
  if (btn) { btn.outerHTML = notesBtnHTML(h); const nb = box.querySelector('.notes-btn'); nb.classList.toggle('on', open); nb.setAttribute('aria-expanded', String(open)); }
}

const SOLO_KEY = 'bothanzi:solo';
const SOLO = (() => { try { return { mode: 'cards', n: 3, custom: false, ...JSON.parse(localStorage.getItem(SOLO_KEY)) }; } catch { return { mode: 'cards', n: 3, custom: false }; } })();
function saveSolo() { try { localStorage.setItem(SOLO_KEY, JSON.stringify({ mode: SOLO.mode, n: SOLO.n, custom: SOLO.custom })); } catch { /* ignoruj */ } }
function drawSolo() {
  const c = BY_HANZI.get(SOLO.h);
  if (!c) return;
  sheetEl.innerHTML = soloSheetView(c, SOLO.mode, SOLO.n, SOLO.custom);
  markDialog();
  if (SOLO.custom) $('#solo-k')?.focus({ preventScroll: true });
}

// ——— Szuflada z sekcjami: przycisk ☰ albo przesunięcie palcem od lewej krawędzi ———
const drawerEl = document.createElement('div');
drawerEl.className = 'drawer';
drawerEl.hidden = true;
document.body.append(drawerEl);
const SEEN_KEY = 'bothanzi:seen';
const seen = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY)) || {}; } catch { return {}; } };
function markSeen(k) { const s = seen(); if (s[k]) return; s[k] = 1; try { localStorage.setItem(SEEN_KEY, JSON.stringify(s)); } catch { /* ignoruj */ } }
function openDrawer() {
  if (!currentId() || S || Q || CHAL) return;
  drawerEl.innerHTML = drawerHTML(ui.tab, { topics: !seen().topics, grammar: !seen().grammar, books: !seen().books, sentences: !seen().sentences });
  drawerEl.hidden = false;
  requestAnimationFrame(() => drawerEl.classList.add('open'));
  drawerEl.querySelector('.drawer-it.on, .drawer-it')?.focus({ preventScroll: true });
}
function closeDrawer() {
  if (drawerEl.hidden) return;
  drawerEl.classList.remove('open');
  setTimeout(() => { if (!drawerEl.classList.contains('open')) drawerEl.hidden = true; }, 260);
}
window.addEventListener('hashchange', closeDrawer);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
// Zdania: Enter tłumaczy (Shift+Enter = nowa linia).
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing || !e.target.closest?.('#zx-form')) return;
  e.preventDefault(); e.target.form?.requestSubmit();
});
{
  let g = null;
  document.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    if (e.touches.length !== 1) { g = null; return; }
    if (!drawerEl.hidden) { g = { x: t.clientX, y: t.clientY, close: true }; return; }
    g = t.clientX < 22 && !S && !Q && !CHAL && sheetEl.hidden && currentId() ? { x: t.clientX, y: t.clientY, open: true } : null;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!g) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - g.x, dy = Math.abs(t.clientY - g.y);
    if (g.open && dx > 50 && dy < 60) openDrawer();
    if (g.close && dx < -50 && dy < 60) closeDrawer();
    g = null;
  }, { passive: true });
}

// ——— Ratunek serii: iskra leci łukiem od przycisku do pustego lampionu, który zapala się od środka jak świeca ———
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const rgbOf = (c) => (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
const mixRGB = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
function playRescue(box, done) {
  const cv = box.querySelector('.rs-cv');
  const btn = box.querySelector('.rs-go');
  const lamp = box.querySelector('.rs-lamp');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !cv?.getContext) { lightRescueLamp(box, 1, 0); return done(); }
  const s = box.getBoundingClientRect(), b = btn.getBoundingClientRect(), l = lamp.getBoundingClientRect();
  const dpr = devicePixelRatio || 1;
  const W = box.clientWidth, H = box.scrollHeight;
  Object.assign(cv.style, { width: `${W}px`, height: `${H}px` });
  cv.width = W * dpr; cv.height = H * dpr;
  const cx = cv.getContext('2d');
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const top = box.scrollTop;
  const P0 = { x: b.left - s.left + b.width / 2, y: b.top - s.top + top + 6 };
  const P3 = { x: l.left - s.left + l.width / 2, y: l.top - s.top + top + l.height * (24 / 52) };
  const P1 = { x: P0.x - 80, y: P0.y - (P0.y - P3.y) * 0.45 }, P2 = { x: P3.x + 70, y: P3.y + 80 };
  const bz = (t) => { const u = 1 - t; return { x: u * u * u * P0.x + 3 * u * u * t * P1.x + 3 * u * t * t * P2.x + t * t * t * P3.x, y: u * u * u * P0.y + 3 * u * u * t * P1.y + 3 * u * t * t * P2.y + t * t * t * P3.y }; };
  box.classList.add('lit');
  const FLY = 1300, IGN = 1300, t0 = performance.now();
  let parts = [], burst = false, fin = false;
  const from = {
    shell: rgbOf(getComputedStyle(box.querySelector('.rs-shell')).stroke),
    rib: rgbOf(getComputedStyle(box.querySelector('.rs-rib')).stroke),
    cap: rgbOf(getComputedStyle(box.querySelector('.rs-cap')).fill),
  };
  function frame(now) {
    if (!box.isConnected) return;
    const e = now - t0;
    cx.clearRect(0, 0, W, H);
    if (e < FLY) {
      const p = bz(easeIO(e / FLY));
      parts.push({ x: p.x + (Math.random() - 0.5) * 2, y: p.y + (Math.random() - 0.5) * 2, life: 1, r: 1.4 + Math.random() * 1.2, vx: (Math.random() - 0.5) * 0.2, vy: 0.15 + Math.random() * 0.2, dec: 0.028 });
      const g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 14);
      g.addColorStop(0, 'rgba(255,251,232,1)'); g.addColorStop(0.3, 'rgba(200,242,220,.75)'); g.addColorStop(1, 'rgba(159,220,191,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, 14, 0, 7); cx.fill();
    } else if (!burst) {
      burst = true;
      if (navigator.vibrate) try { navigator.vibrate(18); } catch { /* ignoruj */ }
      for (let i = 0; i < 38; i++) { const a = Math.random() * 6.28, v = 1.2 + Math.random() * 3.2; parts.push({ x: P3.x, y: P3.y, life: 1, r: 1.3 + Math.random() * 1.8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dec: 0.012 + Math.random() * 0.008, g: 0.03, drag: 1 }); }
      for (let i = 0; i < 10; i++) parts.push({ ray: 1, a: (i / 10) * 6.28 + Math.random() * 0.3, life: 1, dec: 0.03, len: 30 + Math.random() * 25 });
    }
    parts = parts.filter((q) => (q.life -= q.dec) > 0);
    for (const q of parts) {
      if (q.ray) {
        const r0 = 22 + (1 - q.life) * 34, r1 = r0 + q.len * q.life;
        cx.strokeStyle = `rgba(160,235,200,${q.life * 0.75})`; cx.lineWidth = 2 * q.life; cx.lineCap = 'round';
        cx.beginPath(); cx.moveTo(P3.x + Math.cos(q.a) * r0, P3.y + Math.sin(q.a) * r0); cx.lineTo(P3.x + Math.cos(q.a) * r1, P3.y + Math.sin(q.a) * r1); cx.stroke();
        continue;
      }
      q.x += q.vx; q.y += q.vy;
      if (q.drag) { q.vx *= 0.955; q.vy = q.vy * 0.955 + q.g; }
      cx.fillStyle = `rgba(140,220,180,${q.life * 0.9})`; cx.beginPath(); cx.arc(q.x, q.y, q.r * q.life, 0, 7); cx.fill();
    }
    if (e >= FLY) lightRescueLamp(box, clamp01((e - FLY) / IGN), 1, from);
    if (!fin && e > FLY + IGN * 0.7) { fin = true; done(); }
    if (e < FLY + IGN + 700 || parts.length) requestAnimationFrame(frame);
    else cx.clearRect(0, 0, W, H);
  }
  requestAnimationFrame(frame);
}
// k: postęp zapalania 0–1; flash = czy grać błysk (bez animacji od razu stan końcowy).
function lightRescueLamp(box, k, flash, from) {
  const q = (s) => box.querySelector(s);
  const core = easeOut(clamp01(k / 0.45));
  q('.rs-fill').setAttribute('r', (core * 15).toFixed(2));
  const fk = clamp01(k / 0.65);
  const fo = flash ? (fk < 0.12 ? fk / 0.12 : 1 - easeOut((fk - 0.12) / 0.88)) : 0;
  q('.rs-flash').setAttribute('r', (easeOut(fk) * 40).toFixed(2));
  q('.rs-flash').setAttribute('opacity', fo.toFixed(3));
  const rk = clamp01(k / 0.55);
  q('.rs-ring').setAttribute('r', (easeOut(rk) * 34).toFixed(2));
  q('.rs-ring').setAttribute('opacity', (flash && rk < 1 ? (1 - rk) * 0.9 : 0).toFixed(3));
  q('.rs-halo').setAttribute('opacity', (easeOut(clamp01((k - 0.1) / 0.9)) * 0.85).toFixed(3));
  const glow = q('.rs-glow');
  if (glow) glow.style.opacity = String(Math.max(fo, easeOut(k) * 0.7).toFixed(3));
  const f = from || { shell: [111, 159, 138], rib: [90, 138, 117], cap: [77, 123, 103] };
  q('.rs-shell').style.stroke = mixRGB(f.shell, [63, 138, 106], core);
  q('.rs-rib').style.stroke = mixRGB(f.rib, [31, 74, 56], core);
  box.querySelectorAll('.rs-cap, .rs-bead').forEach((c) => { c.style.fill = mixRGB(f.cap, [201, 151, 63], core); });
  box.querySelectorAll('.rs-cs').forEach((c, i) => { c.style.stroke = mixRGB(f.cap, i ? [63, 138, 106] : [201, 151, 63], core); });
}

// Animacja odblokowania trudnego wyzwania gra raz i dopiero wtedy, gdy użytkownik naprawdę widzi kartę na Starcie:
// zakładka Start, aplikacja na wierzchu, bez otwartej sesji ani arkusza, karta w co najmniej 60% na ekranie.
let unlockObs = null;
function watchUnlock() {
  unlockObs?.disconnect();
  unlockObs = null;
  if (ui.tab !== 'home' || !currentId() || !hardReady() || state.hardSeen) return;
  const box = $('#hard-chal');
  if (!box || !('IntersectionObserver' in window)) return;
  unlockObs = new IntersectionObserver((entries) => {
    const e = entries[0];
    if (!e?.isIntersecting || e.intersectionRatio < 0.6) return;
    if (document.hidden || S || Q || CHAL || !sheetEl.hidden || ui.tab !== 'home' || state.hardSeen) return;
    unlockObs.disconnect();
    unlockObs = null;
    box.innerHTML = hardChallengeCardHTML(true);
    markHardSeen();
  }, { threshold: [0.6, 1] });
  unlockObs.observe(box);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) watchUnlock(); });

window.addEventListener('hashchange', () => {
  if (!sheetEl.hidden) closeSheet();
  clearSearch();
  render();
  window.scrollTo(0, 0);
  view.focus({ preventScroll: true });
});

// ——— Wyszukiwarka globalna (górny pasek) ———
function refreshSearch() {
  const q = qInput.value;
  const has = q.trim() !== '';
  panel.hidden = !has;
  qClear.hidden = q === '';
  panel.innerHTML = has ? resultsHTML(search(q), q) : '';
}

function clearSearch() {
  qInput.value = '';
  refreshSearch();
}

qInput.addEventListener('input', refreshSearch);
qClear.addEventListener('click', () => { clearSearch(); qInput.focus(); });

// ——— Motyw ———
// Motyw = rodzina kolorów (state.theme, wybór w arkuszu z ikony palety) × tryb (state.themeMode: auto/ciemny/jasny;
// przełącznik słońce/księżyc w nagłówku ustawia ciemny lub jasny, a do czasu pierwszego kliknięcia trwa Auto = zgodnie z systemem).
// Zmienne CSS: css/themes.css.
// Wybór jest zapisany w profilu (osobno u Asi i Kuby); starsze zapisy migrują się przy pierwszym uruchomieniu.
const lastUi = () => { try { return JSON.parse(localStorage.getItem('bothanzi:ui')) || {}; } catch { return {}; } };
const themeSrc = () => (currentId() ? state : lastUi()); // na ekranie wyboru profilu: motyw ostatnio używanego profilu

function applyTheme() {
  const src = themeSrc();
  const n = normalizeTheme(src.theme, src.themeMode);
  if (currentId()) {
    if (state.theme !== n.theme) setTheme(n.theme);
    if (state.themeMode !== n.mode) setThemeMode(n.mode);
  }
  document.documentElement.setAttribute('data-theme', themeAttr(n.theme, n.mode));
  $('meta[name="theme-color"]').setAttribute('content', themeMeta(n.theme, n.mode));
  $('#mode-btn').setAttribute('aria-label', effectiveMode(n.mode) === 'dark' ? 'Przełącz na jasny tryb' : 'Przełącz na ciemny tryb');
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (themeSrc().themeMode === 'auto' || !themeSrc().themeMode) applyTheme(); });

function openThemes() {
  openSheet(themeSheetView(state.theme, state.themeMode));
}

function refreshThemeSheet() {
  const box = sheetEl.querySelector('.sheet');
  if (!box) return;
  const scroll = box.scrollTop;
  sheetEl.innerHTML = themeSheetView(state.theme, state.themeMode);
  sheetEl.querySelector('.sheet').scrollTop = scroll;
}

function pickTheme(el) {
  setTheme(el.dataset.id);
  applyTheme();
  refreshThemeSheet();
  sheetEl.querySelector(`.theme-card[data-id="${el.dataset.id}"]`)?.focus({ preventScroll: true });
}

function toggleMode() {
  setThemeMode(effectiveMode(state.themeMode) === 'dark' ? 'light' : 'dark');
  applyTheme();
  if (sheetEl.querySelector('.sheet-themes')) refreshThemeSheet();
}

// ——— Toast ———
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
}

// Ocena z komunikatem, gdy znak właśnie stał się „bardzo trudnym” (3 błędy z rzędu).
// quiz = true: odpowiedź z quizu (pisemny, ze słuchu, pisanie) liczy się też do opanowania.
function grade(key, ok, quiz = false, kinds = []) {
  if (BY_HANZI.has(key)) { statSeen(key, ok, kinds); if (ok) resolveHint(key); } // podsumowania; dobra odpowiedź zamyka wskazówkę
  if (gradeRaw(key, ok) === 'vhard') toast(`${key} jest teraz bardzo trudny`);
  if (!quiz) return;
  const word = key.startsWith('w:');
  const name = word ? key.slice(2) : key;
  if (ok) addCharge(); // ładunek trudnego wyzwania: każda dobra odpowiedź w quizie (znaki, słowa, wyzwania)
  const m = word ? wordQuizResult(key, ok) : quizResult(key, ok);
  if (m === 'mastered') toast(`${name} ${word ? 'opanowane' : 'opanowany'}`);
  else if (m === 'lost') toast(`${name} ${word ? 'traci' : 'traci'} opanowanie`);
}

// Przycięcie talii trudnych do wybranej liczby. Z zegarem „Najnowsze”: ostatnio dodane;
// bez niego bardzo trudne mają pierwszeństwo. Potem talia jest tasowana.
function capHard(deck) {
  const k = hardCap(ui, deck.length);
  if (ui.hardNewest) return newestOf(deck, k);
  if (k >= deck.length) return deck;
  const vh = deck.filter((c) => isVHard(c.hanzi));
  const rest = deck.filter((c) => !isVHard(c.hanzi));
  return shuffle([...vh, ...rest].slice(0, k));
}

// ——— Arkusz ———
let lastFocus = null;

// Okienka z polem tekstowym (własna fiszka, liczba znaków, profil, kod parowania) są wyśrodkowane,
// a warstwa arkusza dopasowuje się do widocznej części ekranu, więc klawiatura telefonu ich nie zasłania.
const TEXT_INPUT = 'input:not([type=file]):not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea';
function markDialog() {
  const box = sheetEl.querySelector('.sheet');
  // Pole notatki na karcie znaku się nie liczy: karta zostaje zwykłym arkuszem (przesuwanie w dół zamyka).
  if (box) box.classList.toggle('is-dialog', box.matches('.sheet-learn') || [...box.querySelectorAll(TEXT_INPUT)].some((el) => !el.closest('.notes-panel')));
}
new MutationObserver(markDialog).observe(sheetEl, { childList: true });

const vv = window.visualViewport;
function fitViewport() {
  if (!vv || sheetEl.hidden) return;
  sheetEl.style.top = `${vv.offsetTop}px`;
  sheetEl.style.height = `${vv.height}px`;
  sheetEl.style.bottom = 'auto';
  const f = document.activeElement;
  if (f && sheetEl.contains(f) && f.matches(TEXT_INPUT)) f.scrollIntoView({ block: 'nearest' });
}
vv?.addEventListener('resize', fitViewport);
vv?.addEventListener('scroll', fitViewport);
sheetEl.addEventListener('focusin', () => setTimeout(fitViewport, 50));

// Historia arkuszy: karta otwarta z innej karty (np. 月 z 一月) zapamiętuje poprzednią, a strzałka ‹ w lewym górnym rogu do niej wraca.
let SH_CUR = null, SH_STACK = [], SH_BACK = false;
const nav = (key, label, fn) => ({ key, label, fn });
function openSheet(html, at = null) {
  if (sheetEl.hidden) { lastFocus = document.activeElement; SH_STACK = []; SH_CUR = null; }
  if (at && SH_CUR && SH_CUR.key !== at.key && !SH_BACK) SH_STACK = [...SH_STACK.filter((x) => x.key !== at.key), SH_CUR].slice(-12);
  SH_CUR = at;
  sheetEl.innerHTML = html;
  const prev = at && SH_STACK[SH_STACK.length - 1];
  const box = sheetEl.querySelector('.sheet');
  if (prev && box) {
    box.querySelector('.fam-pill.back')?.closest('.fam-row')?.remove(); // własny „‹ Karta” zastępuje strzałka
    box.insertAdjacentHTML('afterbegin', `<button class="sheet-back" type="button" data-act="sheet-back" aria-label="Wróć do: ${prev.label.replace(/[<>&"]/g, '')}">‹ <span lang="zh">${prev.label.replace(/[<>&"]/g, '')}</span></button>`);
  }
  markDialog();
  sheetEl.hidden = false;
  fitViewport();
  requestAnimationFrame(() => sheetEl.classList.add('open'));
  sheetEl.querySelector('input,button.btn')?.focus({ preventScroll: true });
  // Karta słowa: animacja pisania całego słowa (znaki po kolei); bez danych kresek sekcja znika.
  const ws = sheetEl.querySelector('.word-strokes');
  if (ws) mountWordStrokes(ws, ws.dataset.w).then((ok) => { if (!ok && ws.isConnected) { ws.previousElementSibling?.remove(); ws.remove(); } });
}

let IMP = null; // { pid, off: Set } otwartego arkusza importu

// ——— Podsumowanie (slajdy): dotknięcie/przesunięcie w lewo = dalej, lewa krawędź/przesunięcie w prawo = wstecz ———
let STORY = null;
function openRecap(key) {
  const r = availableRecaps().find((x) => x.key === key);
  if (!r || STORY) return;
  const { slides } = buildSlides(r);
  const el = document.createElement('div');
  el.className = 'story';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', r.kind === 'week' ? 'Podsumowanie tygodnia' : 'Podsumowanie miesiąca');
  el.innerHTML = `<div class="story-bars">${slides.map(() => '<i><b></b></i>').join('')}</div>
    <button class="story-x" type="button" data-act="recap-close" aria-label="Zamknij podsumowanie">${'\u00d7'}</button>
    <div class="story-stage">${slides.map((s, i) => `<section class="story-slide ${s.cls}" data-i="${i}" aria-hidden="true">${s.html}</section>`).join('')}</div>
    <p class="sr-only" aria-live="polite" id="story-live"></p>`;
  document.body.append(el);
  document.body.classList.add('in-story');
  STORY = { r, el, i: -1, n: slides.length };
  storyGo(0, 1);
  markRecapSeen(r);
  bindStory(el);
}
function storyGo(i, dir) {
  if (!STORY) return;
  if (i >= STORY.n) return closeRecap();
  if (i < 0) i = 0;
  const all = STORY.el.querySelectorAll('.story-slide');
  all.forEach((s, k) => {
    s.classList.remove('on', 'from-r', 'from-l', 'to-l', 'to-r');
    s.setAttribute('aria-hidden', String(k !== i));
    if (k === STORY.i && k !== i) s.classList.add(dir > 0 ? 'to-l' : 'to-r');
  });
  const cur = all[i];
  cur.classList.add(dir > 0 ? 'from-r' : 'from-l');
  void cur.offsetWidth;
  cur.classList.add('on');
  STORY.el.querySelectorAll('.story-bars i').forEach((b, k) => { b.classList.toggle('f', k < i); b.classList.toggle('cur', k === i); });
  STORY.i = i;
  const live = STORY.el.querySelector('#story-live');
  if (live) live.textContent = `Slajd ${i + 1} z ${STORY.n}`;
}
function bindStory(el) {
  let sx = 0, sy = 0, down = false;
  const stage = el.querySelector('.story-stage');
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; down = true; sx = e.clientX; sy = e.clientY; });
  stage.addEventListener('pointerup', (e) => {
    if (!down) return;
    down = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return storyGo(STORY.i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const back = e.clientX < el.clientWidth * 0.3;
      storyGo(STORY.i + (back ? -1 : 1), back ? -1 : 1);
    }
  });
  stage.addEventListener('pointercancel', () => { down = false; });
}
function closeRecap() {
  if (!STORY) return;
  const el = STORY.el;
  STORY = null;
  el.classList.add('closing');
  document.body.classList.remove('in-story');
  setTimeout(() => el.remove(), 300);
  render({ keepScroll: true });
}

function redrawPick() {
  const sc = sheetEl.querySelector('.sheet')?.scrollTop || 0;
  sheetEl.innerHTML = challengeSheetView(PICK.to, PICK.sel, PICK.mode, PICK.hard);
  const s = sheetEl.querySelector('.sheet');
  if (s) s.scrollTop = sc;
}

// Wysłanie trudnego wyzwania: złota koperta na środku, klapka się zamyka, pieczęć 難 uderza (fala),
// koperta kurczy się w złotą kometę, która łukiem przelatuje przez ekran z iskrzącym śladem i wybucha fajerwerkiem.
function goldSend(h) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.createElement('div');
  root.className = 'gsend';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `<div class="gs-env"><i class="gs-body"></i><i class="gs-card" lang="zh">${h.replace(/[<>&"]/g, '')}</i><i class="gs-flap"></i><b class="gs-seal">難</b><i class="gs-wave"></i></div><i class="gs-comet"></i>`;
  document.body.append(root);
  const comet = root.querySelector('.gs-comet');
  const spark = (x, y, cls = 'gs-trail') => {
    const s = document.createElement('i');
    s.className = cls;
    s.style.left = `${x}px`; s.style.top = `${y}px`;
    root.append(s);
    setTimeout(() => s.remove(), 1200);
    return s;
  };
  // Ślad komety: iskry w miejscu, gdzie właśnie jest.
  const t0 = performance.now();
  const trail = () => {
    const t = performance.now() - t0;
    if (t > 1350 && t < 2350) {
      const r = comet.getBoundingClientRect();
      const s = spark(r.left + r.width / 2 + (Math.random() * 10 - 5), r.top + r.height / 2 + (Math.random() * 10 - 5));
      s.style.setProperty('--dx', `${Math.random() * 30 - 15}px`);
    }
    if (t < 2400) requestAnimationFrame(trail);
    else {
      const r = comet.getBoundingClientRect();
      for (let i = 0; i < 18; i++) {
        const s = spark(r.left + r.width / 2, r.top + r.height / 2, 'gs-burst');
        const a = (Math.PI * 2 * i) / 18, d = 60 + Math.random() * 50;
        s.style.setProperty('--x', `${Math.cos(a) * d}px`); s.style.setProperty('--y', `${Math.sin(a) * d}px`);
      }
    }
  };
  requestAnimationFrame(trail);
  setTimeout(() => root.remove(), 3500);
}

// Animacja wysłania: koperta odlatuje w górę.
function flyEnvelope() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = document.createElement('div');
  el.className = 'hb-fly';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<span class="hongbao"><i class="hb-flap"></i><b class="hb-seal">福</b></span>';
  document.body.append(el);
  setTimeout(() => el.remove(), 1600);
}

// Odświeżenie arkusza importu z zachowaniem przewinięcia i fokusu na dotkniętym elemencie.
function redrawImport() {
  const sc = sheetEl.querySelector('.sheet')?.scrollTop || 0;
  const f = document.activeElement;
  const key = f?.dataset?.h ? `[data-h="${CSS.escape(f.dataset.h)}"]` : f?.dataset?.g ? `[data-g="${f.dataset.g}"]` : null;
  sheetEl.innerHTML = importSheetView(IMP.pid, IMP.off);
  const s = sheetEl.querySelector('.sheet');
  if (s) s.scrollTop = sc;
  if (key) sheetEl.querySelector(key)?.focus({ preventScroll: true });
}

function closeSheet() {
  SH_STACK = []; SH_CUR = null;
  sheetEl.classList.remove('open');
  setTimeout(() => { if (!sheetEl.classList.contains('open')) { sheetEl.hidden = true; sheetEl.innerHTML = ''; watchUnlock(); armIgnite(); celebrate(); reloadIfIdle(); } }, 180);
  lastFocus?.focus?.({ preventScroll: true });
}

// Przesunięcie arkusza palcem w dół zamyka go (tylko układ mobilny; na dużym ekranie arkusz jest wyśrodkowany).
{
  let g = null;
  sheetEl.addEventListener('touchstart', (e) => {
    const box = e.target.closest('.sheet');
    if (!box || box.classList.contains('is-dialog') || e.touches.length !== 1 || matchMedia('(min-width: 900px)').matches) { g = null; return; }
    const y = e.touches[0].clientY;
    // Z uchwytu (górny pasek arkusza) przesuwanie działa zawsze, z reszty tylko gdy arkusz jest przewinięty do góry.
    g = { box, y, x: e.touches[0].clientX, t: Date.now(), on: false, top: box.scrollTop <= 0, handle: y - box.getBoundingClientRect().top < 48 };
  }, { passive: true });
  sheetEl.addEventListener('touchmove', (e) => {
    if (!g) return;
    const dy = e.touches[0].clientY - g.y;
    const dx = e.touches[0].clientX - g.x;
    if (!g.on) {
      if (dy < 8 || Math.abs(dy) < Math.abs(dx) || !(g.handle || (g.top && g.box.scrollTop <= 0))) return;
      g.on = true;
      g.box.style.transition = 'none';
    }
    e.preventDefault();
    const d = Math.max(0, dy);
    g.box.style.transform = `translateY(${d}px)`;
    const bd = sheetEl.querySelector('.sheet-backdrop');
    if (bd) bd.style.opacity = String(Math.max(0, 1 - d / 420));
  }, { passive: false });
  const end = (e) => {
    if (!g?.on) { g = null; return; }
    const { box } = g;
    const dy = (e.changedTouches?.[0]?.clientY ?? g.y) - g.y;
    const fast = dy / Math.max(1, Date.now() - g.t) > 0.6;
    g = null;
    box.style.transition = '';
    box.style.transform = '';
    const bd = sheetEl.querySelector('.sheet-backdrop');
    if (bd) bd.style.opacity = '';
    if (dy > 110 || (fast && dy > 40)) closeSheet();
  };
  sheetEl.addEventListener('touchend', end);
  sheetEl.addEventListener('touchcancel', end);
}

// Automatyczne czytanie przy pierwszym odkryciu (karta znaku, słowa, fiszka, wynik pytania). Bez komunikatów:
// brak głosu zgłasza dopiero ręczne dotknięcie głośnika.
const sayOnce = (text) => { if (canSpeak && text) speak(text); };

// ——— Niespodzianki: przy odkryciu odpowiedzi w fiszkach i quizach, raz na kartę ———
// Domyślnie tylko profil Asia; każdy profil może je włączyć/wyłączyć tajnym gestem: 5 szybkich dotknięć liczby dni serii na Starcie.
// STOPY 3,5% na 0,36 s, ALEK STANIO 8% na 0,75 s; styl liter losowany (opalizujący, karmazynowy żar, złoty blask).
const EGGS = [
  { p: 0.035, text: 'STOPY', ms: 360, cls: 'egg-s' },
  { p: 0.08, text: 'ALEK<br>STANIO', ms: 750, cls: 'egg-a' },
];
const EGG_STYLES = ['egg-myth', 'egg-ember', 'egg-gold'];
const eggsOn = () => (state.eggs ?? (currentId() === 'asia'));
function maybeEgg() {
  if (!eggsOn()) return;
  let r = Math.random();
  const egg = EGGS.find((e) => (r -= e.p) < 0);
  if (!egg) return;
  const el = document.createElement('div');
  const sp = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2, d = 90 + ((i * 37) % 50);
    return `<i style="--x:${Math.round(Math.cos(a) * d)}px;--y:${Math.round(Math.sin(a) * d)}px"></i>`;
  }).join('');
  el.className = `egg ${egg.cls} ${EGG_STYLES[Math.floor(Math.random() * EGG_STYLES.length)]}`;
  el.style.setProperty('--d', `${egg.ms}ms`);
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<span>${egg.text}</span>${sp}`;
  document.body.append(el);
  setTimeout(() => el.remove(), egg.ms + 50);
}

// ——— Wymowa: nagranie → wysokość głosu → tony sylab ———
let VOICE = null; // { v, ctx: 'sheet' | 'quiz', rec, res, busy }
function voiceItem(text) {
  const c = BY_HANZI.get(text);
  if (c && [...text].length === 1) { const py = c.pinyin.split(/[;,]/)[0].trim(); return { text, pinyin: py, want: [toneOf(py)] }; }
  const x = BY_WORD.get(text) || entryOf(text);
  if (x) {
    const tones = wordTones({ hanzi: text, pinyin: x.pinyin });
    if (tones.length && tones.length === [...text].length) return { text, pinyin: x.pinyin, want: sandhi(tones, [...text]) };
  }
  // Całe zdanie (zakładka Zdania): tony znak po znaku z podziału na słowa, bez interpunkcji.
  const han = [...text].filter((h) => /\p{Script=Han}/u.test(h));
  if (han.length < 2) return null;
  const sy = splitZh(text).filter((w) => !w.p).flatMap((w) => charPys(w.t));
  if (sy.length !== han.length || sy.some((p) => !p || p === '?')) return null;
  return { text, pinyin: sy.join(' '), want: sandhi(sy.map((p) => toneOf(p)), han), sentence: true };
}
const VOICE_DEF = { asia: 200, kuba: 120 };
async function voiceRecord() {
  if (!VOICE || VOICE.busy) return;
  VOICE.busy = true;
  const root = VOICE.ctx === 'quiz' ? sessionEl : sheetEl;
  const btn = root.querySelector('.vc-rec');
  btn?.classList.add('on');
  window.speechSynthesis?.cancel();
  let rec;
  try {
    rec = await record({ maxMs: 1600 + 650 * VOICE.v.want.length, onLevel: (l) => btn?.style.setProperty('--lvl', l.toFixed(2)) });
  } catch (e) {
    VOICE.busy = false; btn?.classList.remove('on');
    return toast(e?.name === 'NotAllowedError' ? 'Brak dostępu do mikrofonu. Zezwól na mikrofon w ustawieniach przeglądarki.' : 'Nie udało się włączyć mikrofonu.');
  }
  const pid = currentId() || 'x';
  const frames = analyze(rec.samples, rec.sr);
  const res = score(frames, VOICE.v.want, voiceRef(pid, VOICE_DEF[pid] || 160));
  if (!res.empty) addVoiceRef(pid, res.med);
  VOICE.busy = false;
  VOICE.rec = rec; VOICE.res = res;
  if (VOICE.ctx === 'quiz' && Q?.mode === 'speak') {
    const c = Q.deck[Q.i];
    Q.vrec = rec;
    if (!res.empty) Q.last = { item: c, ok: res.ok, res, pending: true, speak: true };
    else Q.last = Q.last?.item === c ? { ...Q.last, res } : null;
    drawSpeak(res.empty ? res : null);
    if (!res.empty) petCheck(res.ok);
  } else {
    const body = sheetEl.querySelector('.vc-body');
    if (body) body.innerHTML = voiceBodyHTML(VOICE.v, res);
  }
}
function drawSpeak(tmp = null) {
  const c = Q.deck[Q.i];
  const v = voiceItem(c.hanzi) || { text: c.hanzi, pinyin: c.pinyin, want: [toneOf(c.pinyin)] };
  VOICE = { v, ctx: 'quiz', rec: Q.vrec || null, res: null };
  sessionEl.innerHTML = speakView(Q, v);
  if (tmp) { const vv = sessionEl.querySelector('.vc-v'); if (vv) vv.innerHTML = '<p class="vc-msg bad">Nie słychać głosu. Mów bliżej telefonu, trochę głośniej.</p>'; }
  if (Q.step === 'result' || Q.last?.item === c) $('#qz-next')?.focus({ preventScroll: true });
}

let BK = { list: [] };
function drawBackups() { if (!sheetEl.hidden) openSheet(backupSheetView(BK, getRecord)); }
async function openBackups() {
  BK = { list: [], loading: true };
  openSheet(backupSheetView(BK, getRecord));
  try { BK.list = await listBackups(); } catch (e) { BK.err = e.message; }
  BK.loading = false;
  drawBackups();
}

function openFamily(h, say = false) {
  const html = familySheetView(h) || originSheetView(h);
  if (!html) return;
  const st = sheetEl.querySelector('.sheet')?.scrollTop || 0;
  const same = sheetEl.querySelector('.sheet-fam');
  openSheet(html, nav(`f:${h}`, h, () => openFamily(h)));
  if (same) { const s = sheetEl.querySelector('.sheet'); if (s) s.scrollTop = st; }
  if (say) sayOnce(h);
  for (const el of sheetEl.querySelectorAll('[data-fg]')) mountPartsGlyph(el, el.dataset.fg, el.dataset.mask ?? (PARTS[el.dataset.fg]?.[3] || ''), el.dataset.mask !== undefined);
}

function openVoice(v) {
  VOICE = { v, ctx: 'sheet' };
  openSheet(voiceSheetView(v), nav(`v:${v.text}`, v.text, () => openVoice(v)));
}

function openWord(x, say = false) {
  openSheet(wordSheetView(x), nav(`w:${x.w}`, x.w, () => openWord(x)));
  if (say) sayOnce(x.w);
}

function openChar(h, say = false) {
  const c = BY_HANZI.get(h);
  if (!c) return;
  openSheet(sheetView(c), nav(`c:${h}`, h, () => openChar(h)));
  if (say) sayOnce(h);
  const box = sheetEl.querySelector('.stroke-box');
  if (box) {
    mountStrokes(box, h).then((ok) => {
      if (!ok && box.isConnected) box.hidden = true; // brak danych kresek: zostaje samo pismo drukowane
      if (!ok) sheetEl.querySelector('.writing')?.classList.add('single');
    });
  }
}

// ——— Profile (Asia, Kuba) ———
function updateMe() {
  const id = currentId();
  meBtn.hidden = !id;
  if (!id) return;
  meBtn.innerHTML = avatarHTML(id, 'sm');
  meBtn.setAttribute('aria-label', `Profil: ${profileInfo(id).name}`);
}

function showPicker() {
  clearSearch();
  pickerEl.innerHTML = profilePickerView();
  pickerEl.hidden = false;
  appEl.inert = true;
  document.body.classList.add('in-picker');
  applyTheme();
  pickerEl.querySelector('.pick-main')?.focus({ preventScroll: true });
}

function refreshPicker() {
  if (pickerEl.hidden) return;
  const y = pickerEl.scrollTop;
  pickerEl.innerHTML = profilePickerView();
  pickerEl.scrollTop = y;
}

function enterProfile(id) {
  if (hasLegacy()) adoptLegacy(id); // postęp sprzed profili trafia do pierwszego wybranego profilu
  selectProfile(id);
  pickerEl.hidden = true;
  pickerEl.innerHTML = '';
  appEl.inert = false;
  document.body.classList.remove('in-picker');
  Object.assign(ui, { tab: 'home', knownLevel: 0, knownQuery: '', knownSearchOpen: false, hardLevel: 0, hardQuery: '', hardSearchOpen: false });
  ui.openTiers.clear();
  location.hash = '#/home';
  applyTheme();
  updateMe();
  render();
  window.scrollTo(0, 0);
  syncNow();
  checkChallenges();
}

function refreshProfileSheet() {
  const form = sheetEl.querySelector('#profile-form');
  if (!form) return;
  const name = form.elements.name.value;
  sheetEl.innerHTML = profileSheetView(form.dataset.id, { picker: !form.querySelector('[data-act="switch-profile"]') });
  sheetEl.querySelector('#profile-form').elements.name.value = name;
}

function refreshSyncSheet() {
  const box = sheetEl.querySelector('.sheet');
  if (!box?.classList.contains('sheet-sync')) return;
  const scroll = box.scrollTop;
  sheetEl.innerHTML = syncSheetView(getStatus(), getSyncCode());
  sheetEl.querySelector('.sheet').scrollTop = scroll;
}
onStatus(refreshSyncSheet);

onChange((kind) => {
  updateMe();
  refreshPicker();
  if (kind === 'remote' && currentId()) {
    applyTheme();
    if (!S && !Q && !CHAL) { render({ keepScroll: true }); checkChallenges(); }
  }
});

// ——— Zegar nauki: liczy aktywny czas w sesjach i quizach ———
// Pojedynczy odcinek (od pokazania karty do odpowiedzi) liczy się najwyżej CAP ms, żeby przerwa nie zawyżała czasu.
const CAP = 45000;
let clockAt = 0;
const clockStart = () => { clockAt = Date.now(); };
let sessAcc = 0; // aktywny czas bieżącej sesji (najdłuższa sesja dnia w podsumowaniu)
function clockTick(keepRunning = true) {
  if (!clockAt) return;
  const now = Date.now();
  const ms = Math.min(now - clockAt, CAP);
  logTime(ms);
  if (S || Q) sessAcc += ms;
  clockAt = keepRunning ? now : 0;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clockTick(false);
  else if (S || Q) clockStart();
});

// ——— Sesja fiszek (review / learn) ———
let S = null;

// Znak jako element talii (jak w srs.js).
const charItem = (h) => { const c = BY_HANZI.get(h); return c && { key: c.hanzi, hanzi: c.hanzi, pinyin: c.pinyin, en: c.en, pl: c.pl, hsk: c.hsk, note: '' }; };

// Znaki po błędzie w wyzwaniu dnia trafiają na początek najbliższego ćwiczenia ze znakami (każdego: znane, trudne).
function withPriority(deck) {
  if (!deck.length || deck.every((c) => c.word || c.sent)) return deck; // quizy samych słów bez wtrąceń znaków
  const pr = takePriority().filter((h) => !deck.some((c) => c.hanzi === h)).map(charItem).filter(Boolean);
  return pr.length ? [...pr, ...deck] : deck;
}

function startSession(deck, emptyMsg, mode = 'review', solo = false) {
  if (!deck.length) return toast(emptyMsg);
  if (mode !== 'learn' && !solo) deck = withPriority(deck);
  S = { mode, deck, i: 0, flipped: false, hit: 0, miss: [], skipped: 0, done: false };
  openSessionScreen();
  drawSession();
}

function openSessionScreen() {
  sessAcc = 0;
  clockStart();
  sessionEl.hidden = false;
  document.body.classList.add('in-session');
}

function drawSession() {
  sessionEl.innerHTML = S.done ? summaryView(S) : sessionView(S);
  if (!S.done) bindCard();
}

// ——— Wyzwanie dnia (odbiorca): otwiera się samo, nie da się go zamknąć przed odpowiedzią ———
let CHAL = null;   // otwarte wyzwanie
let PICK = null;   // { to, sel, mode } arkusza wysyłania

function challengeBg(on, gold = false) {
  let bg = document.getElementById('chal-bg');
  if (!on) { bg?.remove(); sessionEl.classList.remove('is-challenge'); return; }
  if (bg) bg.classList.toggle('gold', gold);
  if (!bg) {
    bg = document.createElement('div');
    bg.id = 'chal-bg';
    bg.setAttribute('aria-hidden', 'true');
    // Za treścią (warstwa pod ekranem sesji): zwykłe wyzwanie — płatki śliwy; trudne — złote liście miłorzębu 银杏.
    const leaf = () => {
      const size = (11 + Math.random() * 8).toFixed(0);
      return `<i class="ginkgo" style="left:${(Math.random() * 96).toFixed(1)}%;width:${size}px;height:${size}px;animation-duration:${(8 + Math.random() * 6).toFixed(1)}s;animation-delay:${(-Math.random() * 13).toFixed(1)}s"><svg viewBox="0 0 24 24" style="animation-duration:${(1.4 + Math.random() * 1.4).toFixed(2)}s"><path d="M12 22V14M12 14C4 13 2 7 4 3c3 3 6 2 8-1 2 3 5 4 8 1 2 4 0 10-8 11z"/></svg></i>`;
    };
    const petal = () => `<i class="petal" style="left:${(Math.random() * 100).toFixed(1)}%;animation-duration:${(7 + Math.random() * 6).toFixed(1)}s;animation-delay:${(-Math.random() * 12).toFixed(1)}s;--s:${(0.7 + Math.random() * 0.7).toFixed(2)}"></i>`;
    bg.innerHTML = gold ? Array.from({ length: 16 }, leaf).join('') : Array.from({ length: 18 }, petal).join('');
    bg.classList.toggle('gold', gold);
    document.body.append(bg);
  }
  sessionEl.classList.add('is-challenge');
}

function openChallenge() {
  const c = pendingChallenge();
  if (!c || S || Q || CHAL || !currentId() || fxOpen()) return;
  if (!BY_HANZI.has(c.h)) { finishChallenge(c.id, true); return; } // znak spoza bazy: nie da się odpytać
  CHAL = c;
  try {
    closeSheet();
    challengeBg(true, Boolean(c.hard));
    clockStart();
    sessionEl.hidden = false;
    document.body.classList.add('in-session');
    sessionEl.innerHTML = challengeIntroView(c);
  } catch { skipChallenge(); }
}

async function startChallenge() {
  if (!CHAL || Q) return;
  try {
    let mode = CHAL.mode;
    if (mode === 'listen' && !canSpeak) mode = 'text'; // bez głosu: pisemnie
    if (mode === 'write') { try { await loadStrokes(CHAL.h); } catch { mode = 'text'; } } // bez danych kresek: pisemnie
    if (!CHAL || Q) return;
    startQuiz([charItem(CHAL.h)], mode);
    if (!Q) throw new Error('quiz');
  } catch { skipChallenge(); }
}

// Awaryjne wyjście: wyzwanie, którego nie da się pokazać, jest pomijane bez kary (nikt nie zostaje zablokowany).
function skipChallenge() {
  if (!CHAL) return;
  finishChallenge(CHAL.id, null);
  CHAL = null;
  Q = null;
  challengeBg(false);
  endSession();
  toast('Nie udało się otworzyć wyzwania. Pominięto je bez kary.');
}

let closing = false;
function closeChallenge() {
  if (!CHAL || (Q && !Q.done) || closing) return;
  closing = true;
  // Płynne wygaszenie tła i ekranu, potem powrót do aplikacji.
  document.getElementById('chal-bg')?.classList.add('leaving');
  sessionEl.classList.add('fading');
  setTimeout(() => {
    closing = false;
    sessionEl.classList.remove('fading');
    CHAL = null;
    challengeBg(false);
    endSession();
  }, 420);
}

// Wyniki moich wyzwań (nadawca) i oczekujące wyzwanie (odbiorca): po wejściu do profilu, po synchronizacji, po sesji.
function checkChallenges() {
  if (!currentId()) return;
  for (const x of takeHintResults()) toast(`${profileInfo(x.to).name}: ${x.h} dobrze ✓ dzięki Twojej wskazówce`);
  for (const r of takeNewResults()) toast(`${profileInfo(r.to).name}: ${r.h} ${r.ok ? 'dobrze ✓' : r.ok === null ? 'pominięte' : 'źle ✗'}`);
  // Uratowana seria: najpierw wiadomość, wyzwanie otwiera się po „OK”.
  if (sheetEl.hidden && !S && !Q && !CHAL) {
    const x = takeRescue();
    if (x) { setTimeout(() => openSheet(rescueNoteView(x)), 300); return; }
  }
  setTimeout(openChallenge, 400);
}

function endSession() {
  if (CHAL && Q && !Q.done) return; // wyzwania nie da się przerwać
  if (CHAL && !Q) return;
  if (Q) commitText(); // wynik pisemny czekający na „Dalej”
  clockTick(false);
  if (!CHAL) checkRecords(sessAcc);
  if (sessAcc > 0) { statLongest(sessAcc); sessAcc = 0; }
  S = null;
  Q = null;
  sessionEl.hidden = true;
  sessionEl.innerHTML = '';
  document.body.classList.remove('in-session');
  render({ keepScroll: true });
  if (!CHAL) checkChallenges();
}

// dir: 'yes' | 'no' | 'skip'
function answer(dir) {
  if (!S || S.done) return;
  const c = S.deck[S.i];
  if (dir === 'skip') {
    S.skipped++;
  } else if (S.mode === 'learn') {
    if (dir === 'yes') { if (!isKnown(c.hanzi)) toggleKnown(c.hanzi); S.hit++; }
    else { if (!isHard(c.hanzi)) toggleHard(c.hanzi); S.miss.push(c); }
    logReview();
  } else {
    grade(c.key, dir === 'yes', false, ['flash']);
    logReview({ graded: true, ok: dir === 'yes' });
    if (dir === 'yes') S.hit++; else S.miss.push(c);
  }
  S.flipped = false;
  S.i++;
  if (S.i >= S.deck.length) S.done = true;
  clockTick(!S.done);
  drawSession();
}

function bindCard() {
  const card = $('#card');
  if (!card) return;
  let sx = 0, sy = 0, dx = 0, dy = 0, drag = false, moved = false;

  const flip = () => {
    S.flipped = !S.flipped;
    card.classList.toggle('is-flipped', S.flipped);
    if (S.flipped && S.said !== S.i) { S.said = S.i; sayOnce(S.deck[S.i].hanzi); maybeEgg(); } // tylko przy pierwszym odkryciu karty
    if (S.flipped) { const x = activeHint(S.deck[S.i].hanzi); if (x) markHintShown(x.id); } // wskazówka z koła ratunkowego na odwrocie
  };
  const reset = () => {
    card.style.transform = '';
    card.dataset.dir = '';
    card.style.setProperty('--pull', 0);
  };
  const fling = (dir, x, y, rot) => {
    card.style.transition = 'transform .18s ease-in, opacity .18s';
    card.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
    card.style.opacity = '0';
    setTimeout(() => answer(dir), 170);
  };

  card.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-act], .card-words')) return; // przyciski i lista słów na karcie (np. tłumaczenie) nie przewracają ani nie przeciągają karty
    drag = true; moved = false; sx = e.clientX; sy = e.clientY; dx = 0; dy = 0;
    card.setPointerCapture(e.pointerId);
    card.classList.add('dragging');
  });
  card.addEventListener('pointermove', (e) => {
    if (!drag) return;
    dx = e.clientX - sx; dy = e.clientY - sy;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved = true;
    const up = dy < -30 && Math.abs(dy) > Math.abs(dx);
    card.style.transform = up ? `translateY(${dy}px)` : `translateX(${dx}px) rotate(${dx / 22}deg)`;
    card.dataset.dir = up ? 'skip' : dx > 24 ? 'yes' : dx < -24 ? 'no' : '';
    card.style.setProperty('--pull', Math.min(1, (up ? Math.abs(dy) : Math.abs(dx)) / 110));
  });
  const release = () => {
    if (!drag) return;
    drag = false;
    card.classList.remove('dragging');
    if (dy < -100 && Math.abs(dy) > Math.abs(dx)) fling('skip', 0, -520, 0);
    else if (Math.abs(dx) > 100) { const ok = dx > 0; fling(ok ? 'yes' : 'no', ok ? 520 : -520, 0, ok ? 18 : -18); }
    else { reset(); if (!moved) flip(); }
  };
  card.addEventListener('pointerup', release);
  card.addEventListener('pointercancel', release);
  card.addEventListener('keydown', (e) => {
    if (e.target !== card) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); }
  });
}

// ——— Quiz: pinyin → ton → znaczenie ———
let Q = null;

function startQuiz(deck, mode = 'text', emptyMsg = 'Najpierw dodaj znane znaki.', solo = false, extra = {}) {
  if (!deck.length) return toast(emptyMsg);
  if (mode === 'listen' && !canSpeak) return toast('Ta przeglądarka nie obsługuje czytania na głos.');
  if (!CHAL && !solo) deck = withPriority(deck);
  Q = { mode, deck, i: 0, step: 'ask', tone: null, pts: 0, full: 0, miss: [], last: null, done: false, q: null, pad: null, challenge: CHAL?.id || null, solo, ...extra };
  openSessionScreen();
  drawQuiz();
}

function drawQuiz() {
  Q.pad?.destroy();
  Q.pad = null;
  if (Q.done && Q.challenge) {
    const ok = Q.full === 1;
    finishChallenge(Q.challenge, ok);
    sessionEl.innerHTML = challengeDoneView(CHAL, ok);
    // Karta sama odlatuje z wiatrem i ekran się zamyka (bez czekania na przycisk).
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = Q.challenge;
    setTimeout(() => { if (CHAL?.id === id) closeChallenge(); }, still ? 2600 : 3200);
    return;
  }
  if (Q.done && !Q.logged) { Q.logged = true; if (Q.deck.length >= 5 && Q.full === Q.deck.length) statPerfect(); if (Q.weekly) weeklyDone(Q); }
  if (Q.done) { sessionEl.innerHTML = quizSummaryView(Q); return; }
  if (Q.mode === 'listen') return drawListen();
  if (Q.mode === 'speak') return drawSpeak();
  if (Q.mode === 'write') return drawWrite();
  if (Q.mode === 'sentence') return drawSentence();
  sessionEl.innerHTML = Q.step === 'ask' ? quizAskView(Q) : quizResultView(Q);
  if (Q.step === 'ask') $('#qz-py')?.focus({ preventScroll: true });
  else $('#qz-next')?.focus({ preventScroll: true });
}

const speakMsg = (r) => {
  if (r === 'novoice') toast('Ten telefon nie ma chińskiego głosu. Zainstaluj go w ustawieniach mowy.');
  else if (r === 'unsupported') toast('Ta przeglądarka nie obsługuje czytania na głos.');
};

// ——— Smok i jeleń: 5 błędów albo 5 dobrych odpowiedzi z rzędu w quizie (nie w wyzwaniach) ———
function petCheck(ok) {
  if (!Q || Q.challenge) return;
  if (ok) { Q.okRun = (Q.okRun || 0) + 1; Q.badRun = 0; } else { Q.badRun = (Q.badRun || 0) + 1; Q.okRun = 0; }
  if (Q.okRun >= 5) { Q.okRun = 0; if (petOn('deer')) showPet('deer'); }
  if (Q.badRun >= 5) { Q.badRun = 0; if (petOn('dragon')) showPet('dragon'); }
}

// ——— Tryb „Zdanie” ———
function drawSentence() {
  const c = Q.deck[Q.i];
  sessionEl.innerHTML = sentenceView(Q);
  if (Q.step === 'ask' && c.type === 'tr') $('#sq-in')?.focus({ preventScroll: true });
  if (Q.step === 'result') $('#qz-next')?.focus({ preventScroll: true });
}
function sentenceResult(ok, val = '') {
  const c = Q.deck[Q.i];
  Q.last = { item: c, ok, auto: ok, val, pending: true };
  Q.step = 'result';
  petCheck(ok);
  clockTick();
  drawSentence();
  sayOnce(c.hanzi);
}

// ——— Quiz ze słuchu ———
function drawListen() {
  const c = Q.deck[Q.i];
  const fresh = Q.step === 'ask' && !Q.q;
  if (fresh) Q.q = c.word ? buildWordQuestion(c, randomWordType(ui.listenType)) : buildQuestion(c, randomType(c, ui.listenType), Q.prefer);
  sessionEl.innerHTML = listenView(Q);
  if (fresh) speakMsg(speak(c.hanzi));
  if (Q.step === 'result') $('#qz-next')?.focus({ preventScroll: true });
}

function listenPick(i) {
  if (Q.mode !== 'listen' || Q.step !== 'ask') return;
  const c = Q.deck[Q.i];
  const ok = Boolean(Q.q.options[i]?.ok);
  if (!ok && Q.q.options[i]?.hanzi) statPair(c.hanzi, Q.q.options[i].hanzi); // para mylona ze słuchu (znaki i słowa)
  statListen(ok);
  petCheck(ok);
  grade(c.key, ok, true, ['listen']);
  if (!Q.challenge) logReview({ graded: true, ok }); // wyzwanie od drugiej osoby nie liczy się do serii ani do dziennych kart
  if (ok) Q.full++; else Q.miss.push(c);
  Q.last = { item: c, pick: i, ok };
  Q.step = 'result';
  clockTick();
  drawListen();
  maybeEgg();
}

// ——— Napisz znak ———
function drawWrite() {
  const c = Q.deck[Q.i];
  sessionEl.innerHTML = writeView(Q);
  if (Q.step === 'ask') {
    const sync = () => {
      const n = Q.pad ? Q.pad.count() : 0;
      $('#w-undo').disabled = $('#w-clear').disabled = $('#w-check').disabled = n === 0;
    };
    Q.pad = mountPad($('#wpad'), sync);
  } else {
    const cv = $('#wres');
    if (Q.last.gaveUp) paintReference(cv, c.hanzi);
    else paintResult(cv, Q.last.res);
    $('#qz-next')?.focus({ preventScroll: true });
  }
}

async function writeCheck() {
  if (Q.mode !== 'write' || Q.step !== 'ask' || !Q.pad || !Q.pad.count()) return;
  const c = Q.deck[Q.i];
  const strokes = Q.pad.strokes.map((s) => s.map((p) => [...p]));
  let res;
  try { res = await scoreWriting(strokes, c.hanzi); } catch { return toast('Brak danych kresek tego znaku. Pominięto.'); }
  if (!Q || Q.mode !== 'write' || Q.step !== 'ask') return;
  Q.last = { item: c, score: res.score, strokes: res.strokes, drawn: strokes.length, res };
  if (BY_HANZI.has(c.hanzi)) statWrite(c.hanzi, res.score, strokes);
  Q.step = 'result';
  clockTick();
  drawWrite();
  sayOnce(c.hanzi);
  maybeEgg();
}

// Podpowiedź w Pisaniu: rysuje kolejną kreskę wzoru (najwyżej WRITE_HINTS, potem przycisk jest wyszarzony).
async function writeHint() {
  if (!Q || Q.mode !== 'write' || Q.step !== 'ask') return;
  const c = Q.deck[Q.i];
  const i = Q.hints || 0;
  let d;
  try { d = await loadStrokes(c.hanzi); } catch { return toast('Brak danych kresek tego znaku.'); }
  if (!Q || Q.deck[Q.i] !== c || Q.step !== 'ask' || (Q.hints || 0) !== i || i >= Math.min(WRITE_HINTS, d.s.length)) return;
  Q.hints = i + 1;
  const svg = $('#hint-svg');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    let g = svg.querySelector('g');
    if (!g) { g = document.createElementNS(NS, 'g'); g.setAttribute('transform', 'translate(0 900) scale(1 -1)'); svg.append(g); }
    const id = `hc${Q.i}_${i}`;
    g.insertAdjacentHTML('beforeend', `<clipPath id="${id}"><path d="${d.s[i]}"/></clipPath>
      <g clip-path="url(#${id})"><path class="hint-line" d="M${d.m[i].map(([x, y]) => `${x} ${y}`).join(' L')}"/></g>`);
    const line = g.querySelector(`[clip-path="url(#${id})"] .hint-line`);
    const len = line.getTotalLength() || 1;
    line.style.strokeDasharray = `${len} ${len}`;
    line.style.strokeDashoffset = String(len);
    requestAnimationFrame(() => requestAnimationFrame(() => { line.style.strokeDashoffset = '0'; }));
  }
  const btn = $('#w-hint');
  const left = Math.min(WRITE_HINTS, d.s.length) - Q.hints;
  if (btn) {
    btn.querySelector('.hint-n').textContent = String(Math.max(0, left));
    btn.setAttribute('aria-label', `Podpowiedź: pokaż kolejną kreskę (zostało ${Math.max(0, left)})`);
    if (left <= 0) btn.disabled = true;
  }
}

function writeGiveUp() {
  if (Q.mode !== 'write' || Q.step !== 'ask') return;
  Q.last = { item: Q.deck[Q.i], gaveUp: true };
  Q.step = 'result';
  clockTick();
  drawWrite();
  sayOnce(Q.last.item.hanzi);
  maybeEgg();
}

function writeVerdict(ok) {
  if (Q.mode !== 'write' || Q.step !== 'result') return;
  const c = Q.deck[Q.i];
  grade(c.key, ok, true, ['write']);
  if (!Q.challenge) logReview({ graded: true, ok }); // wyzwanie od drugiej osoby nie liczy się do serii ani do dziennych kart
  petCheck(ok);
  if (ok) Q.full++; else Q.miss.push(c);
  quizNext();
}

// s = numer sylaby (słowa); znak ma jeden rząd tonów (s = 0).
function setTone(t, s = 0) {
  if (Q.deck[Q.i]?.word) { (Q.tones ||= [])[s] = t; } else Q.tone = t;
  sessionEl.querySelectorAll(`.tone[data-s="${s}"]`).forEach((b) => b.setAttribute('aria-checked', String(Number(b.dataset.t) === t)));
}

function quizCheck() {
  const c = Q.deck[Q.i];
  const res = c.word
    ? gradeWordAnswer({ py: $('#qz-py').value, tones: [...c.hanzi].map((_, i) => Q.tones?.[i] ?? null), meaning: $('#qz-mean').value }, c)
    : gradeAnswer({ py: $('#qz-py').value, tone: Q.tone, meaning: $('#qz-mean').value }, c);
  // Ocena zapisuje się dopiero przy „Dalej” (commitText), żeby „Zalicz” przy znaczeniu mogło ją jeszcze zmienić.
  Q.last = { ...res, item: c, meaningRaw: res.meaning.ok, override: false, pending: true };
  petCheck(res.full);
  Q.step = 'result';
  clockTick();
  drawQuiz();
  sayOnce(c.hanzi);
  maybeEgg();
}

// Ręczne zaliczenie znaczenia (np. bez przedrostka liczebnikowego); drugie dotknięcie cofa.
function quizOverride() {
  const r = Q?.last;
  if (!r || !r.pending || r.meaningRaw) return;
  r.override = !r.override;
  r.meaning = { ...r.meaning, ok: r.override };
  r.pts = Number(r.py.ok) + Number(r.tone.ok) + Number(r.meaning.ok);
  r.full = r.pts === 3;
  drawQuiz();
}

function commitText() {
  const r = Q?.last;
  if (!r || !r.pending) return;
  r.pending = false;
  if (r.item.sent || r.speak) { if (!Q.challenge) logReview({ graded: true, ok: r.ok }); if (r.ok) Q.full++; else Q.miss.push(r.item); return; }
  // Podsumowania: trafienia tonów (słowo: każda sylaba osobno).
  if (r.item.word) r.tone.want.forEach((w, i) => statTone(r.tone.val[i] === w, r.tone.val[i], w));
  else statTone(r.tone.ok, r.tone.val, toneOf(r.item.pinyin));
  grade(r.item.key, r.full, true, [!r.py.ok && 'py', !r.tone.ok && 'tone', !r.meaning.ok && 'mean'].filter(Boolean));
  if (!Q.challenge) logReview({ graded: true, ok: r.full });
  Q.pts += r.pts;
  if (r.full) Q.full++; else Q.miss.push(r.item);
}

function quizNext() {
  commitText();
  Q.i++;
  Q.tone = null;
  Q.tones = [];
  Q.hints = 0;
  Q.q = null;
  Q.vrec = null;
  Q.sel = [];
  Q.showPy = false;
  Q.step = 'ask';
  if (Q.i >= Q.deck.length) Q.done = true;
  clockTick(!Q.done);
  drawQuiz();
}

// ——— Klawiatura ———
document.addEventListener('keydown', (e) => {
  if (STORY) {
    if (e.key === 'Escape') closeRecap();
    if (e.key === 'ArrowRight') storyGo(STORY.i + 1, 1);
    if (e.key === 'ArrowLeft') storyGo(STORY.i - 1, -1);
    return;
  }
  if (e.key === 'Escape') {
    if (!sheetEl.hidden) closeSheet();
    else if (S || Q) endSession();
    else if (qInput.value) clearSearch();
    return;
  }
  if (S && !S.done) {
    if (e.key === 'ArrowRight') answer('yes');
    if (e.key === 'ArrowLeft') answer('no');
    if (e.key === 'ArrowUp') answer('skip');
  }
  if (Q && Q.step === 'ask' && e.key === 'Enter' && e.target.id === 'qz-py') {
    e.preventDefault();
    $('#qz-mean').focus();
  }
});

// ——— Tajne przełączniki: 5 dotknięć „Odpytaj się” w Znanych = smok, „Ćwicz trudne” w Trudnych = jeleń ———
let petTaps = { k: '', t: [] };
document.addEventListener('click', (e) => {
  const h = e.target.closest?.('h2');
  if (!h || !currentId()) return;
  const txt = h.textContent.trim();
  const kind = ui.tab === 'known' && txt === 'Odpytaj się' ? 'dragon' : ui.tab === 'hard' && txt === 'Ćwicz trudne' ? 'deer' : null;
  if (!kind) return;
  const now = Date.now();
  petTaps = { k: kind, t: [...(petTaps.k === kind ? petTaps.t : []).filter((t) => now - t < 2000), now] };
  if (petTaps.t.length < 5) return;
  petTaps.t = [];
  const on = togglePet(kind);
  toast(`${kind === 'dragon' ? 'Smok' : 'Jeleń'} ${on ? 'włączony' : 'wyłączony'}`);
});

// ——— Tajny przełącznik niespodzianek: 5 dotknięć liczby dni serii w ciągu 2 s (bez animacji, tylko komunikat) ———
let eggTaps = [];
document.addEventListener('click', (e) => {
  if (!e.target.closest?.('.streak-text b') || !currentId()) return;
  const now = Date.now();
  eggTaps = [...eggTaps.filter((t) => now - t < 2000), now];
  if (eggTaps.length < 5) return;
  eggTaps = [];
  setEggs(!eggsOn());
  toast(state.eggs ? 'Niespodzianki włączone' : 'Niespodzianki wyłączone');
});

// ——— Akcje (delegacja zdarzeń) ———
const afterToggle = (h, msg) => {
  toast(msg);
  openChar(h);
  refreshSearch();
  render({ keepScroll: true });
};

const ACTIONS = {
  open: (el) => openChar(el.dataset.h, true),
  'open-word': (el) => { const x = BY_WORD.get(el.dataset.w); if (x) openWord(x, true); },
  'toggle-hard-word': (el) => {
    const x = BY_WORD.get(el.dataset.w);
    if (!x) return;
    toggleHardWord(x.w);
    toast(isHardWord(x.w) ? `Dodano ${x.w} do trudnych słów` : `Usunięto ${x.w} z trudnych słów`);
    sheetEl.innerHTML = wordSheetView(x);
    render({ keepScroll: true });
  },
  // ——— Słowa ———
  'known-tab': (el) => { ui.knownTab = el.dataset.t; ui.wordLevel = 0; ui.wordQuery = ''; ui.wordSearchOpen = false; render(); },
  'hard-tab': (el) => { ui.hardTab = el.dataset.t; ui.wordLevel = 0; ui.wordQuery = ''; ui.wordSearchOpen = false; render(); },
  'word-level': (el) => { ui.wordLevel = Number(el.dataset.lv); render({ keepScroll: true }); },
  'word-search': () => {
    ui.wordSearchOpen = !ui.wordSearchOpen;
    if (!ui.wordSearchOpen) ui.wordQuery = '';
    render({ keepScroll: true });
    if (ui.wordSearchOpen) $('#wq')?.focus({ preventScroll: true });
  },
  'word-sort': () => { ui.wordSort = ui.wordSort === 'new' ? 'hsk' : 'new'; render({ keepScroll: true }); toast(ui.wordSort === 'new' ? 'Od najnowszych' : 'Kolejność HSK'); },
  'wquiz-mode': (el) => { ui.wQuizMode = el.dataset.m; render({ keepScroll: true }); },
  'wquiz-size': (el) => { ui.wQuizSize = el.dataset.n; render({ keepScroll: true }); if (ui.wQuizSize === 'custom') $('#wquiz-n')?.focus({ preventScroll: true }); },
  'wquiz-newest': () => { ui.wNewest = !ui.wNewest; if (ui.wNewest && !['10', 'custom'].includes(ui.wQuizSize)) ui.wQuizSize = '10'; render({ keepScroll: true }); },
  'start-wquiz': () => (ui.wQuizMode === 'iplus'
    ? startQuiz(iPlusDeck(wQuizCount(ui)), 'sentence', 'Na razie nie ma zdań z jednym nowym słowem.')
    : ui.wQuizMode === 'sentence'
    ? startQuiz(sentenceDeck(wQuizCount(ui)), 'sentence', 'Jeszcze nie ma zdań tylko z Twoich znanych znaków.')
    : startQuiz(wordQuizDeck(wQuizCount(ui), ui.wNewest), ui.wQuizMode, 'Najpierw odblokuj słowa, poznając ich znaki.')),
  'sq-pick': (el) => { if (Q?.mode !== 'sentence' || Q.step !== 'ask') return; (Q.sel ||= []).push(Number(el.dataset.k)); drawSentence(); },
  'sq-unpick': (el) => { if (Q?.mode !== 'sentence' || Q.step !== 'ask') return; Q.sel.splice(Number(el.dataset.j), 1); drawSentence(); },
  'sq-clear': () => { if (Q?.mode !== 'sentence' || Q.step !== 'ask') return; Q.sel = []; drawSentence(); },
  'sq-check': () => {
    if (Q?.mode !== 'sentence' || Q.step !== 'ask') return;
    const c = Q.deck[Q.i];
    const built = (Q.sel || []).map((k) => c.parts[k]).join('');
    sentenceResult(built === c.parts.join(''));
  },
  'ip-pick': (el) => {
    if (Q?.mode !== 'sentence' || Q.step !== 'ask') return;
    const c = Q.deck[Q.i];
    const o = c?.options?.[Number(el.dataset.i)];
    if (!o) return;
    Q.ipPick = Number(el.dataset.i);
    sentenceResult(o.ok, o.label);
  },
  'sq-py': () => { if (Q?.mode !== 'sentence') return; Q.showPy = true; drawSentence(); },
  'sq-override': () => { const r = Q?.last; if (!r?.item?.sent || !r.pending || r.auto) return; r.ok = !r.ok; drawSentence(); },
  'wh-mode': (el) => { ui.whMode = el.dataset.m; render({ keepScroll: true }); },
  'wh-size': (el) => { ui.whSize = el.dataset.n; render({ keepScroll: true }); if (ui.whSize === 'custom') $('#wh-n')?.focus({ preventScroll: true }); },
  'wh-newest': () => { ui.whNewest = !ui.whNewest; if (ui.whNewest && !['10', 'custom'].includes(ui.whSize)) ui.whSize = '10'; render({ keepScroll: true }); },
  'study-hard-words': () => {
    const deck = hardWordDeck(whCap(ui, hardWordList().length), ui.whNewest);
    if ((ui.whMode || 'cards') === 'cards') return startSession(deck, 'Dodaj najpierw trudne słowa.');
    startQuiz(deck, ui.whMode, 'Dodaj najpierw trudne słowa.');
  },
  'close-sheet': closeSheet,
  theme: openThemes,
  'set-theme': pickTheme,
  mode: toggleMode,
  speak: (el) => {
    const r = speak(el.dataset.t);
    if (r === 'novoice') toast('Ten telefon nie ma chińskiego głosu. Zainstaluj go w ustawieniach mowy.');
    else if (r === 'unsupported') toast('Ta przeglądarka nie obsługuje czytania na głos.');
  },
  me: () => openSheet(profileSheetView(currentId())),
  'edit-profile': (el) => openSheet(profileSheetView(el.dataset.id, { picker: true })),
  'pick-profile': (el) => enterProfile(el.dataset.id),
  'drop-legacy': () => { dropLegacy(); refreshPicker(); },
  'switch-profile': () => {
    if (S || Q) return;
    closeSheet();
    syncNow();
    leaveProfile();
    showPicker();
  },
  'pick-photo': () => $('#av-file')?.click(),
  'remove-photo': () => { setProfileAvatar(sheetEl.querySelector('#profile-form').dataset.id, null); refreshProfileSheet(); },
  'open-sync': () => openSheet(syncSheetView(getStatus(), getSyncCode())),
  'sync-new': () => { connect(newCode()); refreshSyncSheet(); },
  'sync-now': () => syncNow(),
  // ——— Kopie zapasowe ———
  'bk-open': () => openBackups(),
  'bk-pick': (el) => { const x = BK.list.find((y) => y.id === el.dataset.id); if (!x) return; BK.confirm = x; drawBackups(); },
  'bk-cancel': () => { BK.confirm = null; drawBackups(); },
  'bk-now': async () => { BK.busy = true; drawBackups(); const ok = await dailyBackup(true); BK.busy = false; toast(ok ? 'Kopia zapisana.' : 'Nie udało się zapisać kopii (sprawdź reguły bazy w docs/FIREBASE.md).'); openBackups(); },
  'bk-restore': async () => {
    const c = BK.confirm; if (!c || BK.busy) return;
    BK.busy = true; drawBackups();
    try { await restoreBackup(c.id, c.pid); toast(`Przywrócono profil ${profileInfo(c.pid).name} z ${c.day}.`); closeSheet(); render(); }
    catch (e) { BK.busy = false; BK.confirm = null; BK.err = e.message; drawBackups(); }
  },
  // Rozłączenie wymaga 3 dotknięć w ciągu ~3 s: pękają kolejne ogniwa łańcucha, przy trzecim otwiera się kłódka.
  'sync-off': (el) => {
    const n = Number(el.dataset.n || 0) + 1;
    clearTimeout(el._t);
    el.dataset.n = n;
    el.classList.remove('b1', 'b2', 'b3');
    el.classList.add(`b${n}`);
    const t = el.querySelector('.so-t');
    if (n < 3) {
      t.textContent = n === 1 ? 'Dotknij jeszcze 2 razy' : 'Jeszcze raz, żeby rozłączyć';
      el._t = setTimeout(() => { el.dataset.n = 0; el.classList.remove('b1', 'b2'); t.textContent = 'Rozłącz ten telefon'; }, 3000);
      return;
    }
    t.textContent = 'Rozłączono';
    setTimeout(() => { disconnect(); refreshSyncSheet(); toast('Ten telefon jest rozłączony'); }, 650);
  },
  'sync-copy': async () => {
    const code = prettyCode(getSyncCode());
    try { await navigator.clipboard.writeText(code); toast('Skopiowano kod'); } catch { toast(code); }
  },
  'cal-day': (el) => {
    document.querySelectorAll('.cal-c.sel').forEach((n) => n.classList.remove('sel'));
    el.classList.add('sel');
    document.querySelector('.cal-detail').innerHTML = dayDetail(el.dataset.d);
  },
  'toggle-stats': (el) => {
    const card = el.closest('.streak-card');
    const open = !card.classList.contains('is-open');
    card.classList.toggle('is-open', open);
    el.setAttribute('aria-expanded', String(open));
    card.querySelector('.streak-more-in').toggleAttribute('inert', !open);
    setStatsOpen(open);
  },
  'toggle-tr': () => {
    setShowTr(!state.showTr);
    document.querySelectorAll('.sentence').forEach((d) => {
      d.classList.toggle('show-tr', state.showTr);
      d.querySelector('.tr-btn')?.setAttribute('aria-pressed', String(state.showTr));
    });
  },
  'toggle-known': (el) => {
    const h = el.dataset.h;
    toggleKnown(h);
    afterToggle(h, state.known[h] ? `Dodano ${h} do znanych` : `Usunięto ${h} ze znanych`);
  },
  'toggle-vhard': (el) => {
    const h = el.dataset.h;
    const on = !isVHard(h);
    setVHard(h, on);
    afterToggle(h, on ? `${h} oznaczono jako bardzo trudny` : `${h} nie jest już bardzo trudny`);
  },
  'toggle-hard': (el) => {
    const h = el.dataset.h;
    toggleHard(h);
    afterToggle(h, isHard(h) ? `Dodano ${h} do trudnych` : `Usunięto ${h} z trudnych`);
  },
  'known-level': (el) => { ui.knownLevel = Number(el.dataset.lv); render({ keepScroll: true }); },
  'known-search': () => {
    ui.knownSearchOpen = !ui.knownSearchOpen;
    if (!ui.knownSearchOpen) ui.knownQuery = '';
    render({ keepScroll: true });
    if (ui.knownSearchOpen) $('#kq')?.focus({ preventScroll: true });
  },
  'quiz-size': (el) => { ui.quizSize = el.dataset.n; render({ keepScroll: true }); },
  'start-quiz': () => startQuiz(quizDeck(quizCount(ui), ui.quizNewest), ui.quizMode),
  'quiz-newest': () => {
    ui.quizNewest = !ui.quizNewest;
    if (ui.quizNewest && !['10', 'custom'].includes(ui.quizSize)) ui.quizSize = '10';
    render({ keepScroll: true });
  },
  'hard-newest': () => {
    ui.hardNewest = !ui.hardNewest;
    if (ui.hardNewest && !['10', 'custom'].includes(ui.hardSize)) ui.hardSize = '10';
    render({ keepScroll: true });
  },
  'known-sort': () => { ui.knownSort = ui.knownSort === 'new' ? 'hsk' : 'new'; render({ keepScroll: true }); toast(ui.knownSort === 'new' ? 'Od najnowszych' : 'Kolejność HSK'); },
  'hard-sort': () => { ui.hardSort = ui.hardSort === 'new' ? 'hsk' : 'new'; render({ keepScroll: true }); toast(ui.hardSort === 'new' ? 'Od najnowszych' : 'Kolejność HSK'); },
  'quiz-mode': (el) => { ui.quizMode = el.dataset.m; render({ keepScroll: true }); },
  'listen-type': (el) => { ui.listenType = el.dataset.m; render({ keepScroll: true }); },
  'listen-pick': (el) => listenPick(Number(el.dataset.i)),
  'listen-play': () => speakMsg(speak(Q.deck[Q.i].hanzi)),
  'listen-slow': () => speakMsg(speak(Q.deck[Q.i].hanzi, 0.5)),
  'write-undo': () => Q.pad?.undo(),
  'write-clear': () => Q.pad?.clear(),
  'write-check': writeCheck,
  'write-giveup': writeGiveUp,
  'write-hint': writeHint,
  'meaning-hint': (el) => {
    const p = $('#mhint-s');
    if (!p) return;
    p.hidden = false;
    el.disabled = true;
    $('#qz-mean')?.focus({ preventScroll: true });
  },
  'write-verdict': (el) => writeVerdict(el.dataset.ok === '1'),
  'quiz-tone': (el) => setTone(Number(el.dataset.t), Number(el.dataset.s) || 0),
  'quiz-next': quizNext,
  'quiz-override': quizOverride,
  'quiz-retry': () => startQuiz(Q.miss.map((c) => ({ ...c })), Q.mode, undefined, Q.solo),
  'quiz-to-hard': () => {
    Q.miss.forEach((c) => {
      if (c.word) { if (!isHardWord(c.hanzi)) toggleHardWord(c.hanzi); } // słowa trafiają do trudnych słów
      else if (!c.key.startsWith('c:') && !isHard(c.hanzi)) toggleHard(c.hanzi); // własne fiszki już są w trudnych
    });
    toast('Dodano błędne znaki do trudnych');
  },
  'hard-level': (el) => { ui.hardLevel = Number(el.dataset.lv); render({ keepScroll: true }); },
  'hard-search': () => {
    ui.hardSearchOpen = !ui.hardSearchOpen;
    if (!ui.hardSearchOpen) ui.hardQuery = '';
    render({ keepScroll: true });
    if (ui.hardSearchOpen) $('#hq')?.focus({ preventScroll: true });
  },
  'study-due': () => startSession(dueDeck(), 'Nic do powtórki na dziś.'),
  'study-hard': () => {
    const mode = ui.hardMode || 'cards';
    const deck = capHard(mode === 'cards' ? hardDeck() : mode === 'text' ? hardTextDeck() : hardCharDeck());
    if (mode === 'cards') return startSession(deck, 'Dodaj najpierw trudne fiszki.');
    startQuiz(deck, mode, 'Dodaj najpierw trudne znaki z bazy.');
  },
  'study-vhard': () => {
    const mode = ui.hardMode || 'cards';
    const deck = capHard(vhardDeck());
    if (mode === 'cards') return startSession(deck, 'Nie masz bardzo trudnych znaków.');
    startQuiz(deck, mode, 'Nie masz bardzo trudnych znaków.');
  },
  'hard-size': (el) => { ui.hardSize = el.dataset.n; render({ keepScroll: true }); if (ui.hardSize === 'custom') $('#hard-n')?.focus({ preventScroll: true }); },
  'hard-mode': (el) => { ui.hardMode = el.dataset.m; render({ keepScroll: true }); },
  'learn-open': (el) => {
    const lv = Number(el.dataset.lv);
    if (!learnTodo(lv)) return toast('Wszystkie znaki z tego poziomu już znasz.');
    openSheet(learnSheetView(lv));
  },
  'learn-size': (el) => {
    setLearnPref({ size: el.dataset.n });
    const lv = Number(sheetEl.querySelector('#learn-go').dataset.lv);
    sheetEl.innerHTML = learnSheetView(lv);
    sheetEl.querySelector(el.dataset.n === 'custom' ? '#learn-n' : '#learn-go')?.focus({ preventScroll: true });
  },
  'learn-go': (el) => {
    const lv = Number(el.dataset.lv);
    const n = learnCount(lv);
    closeSheet();
    startSession(learnDeck(lv, n), 'Wszystkie znaki z tego poziomu już znasz.', 'learn');
  },
  'new-card': () => openSheet(formView()),
  // ——— Podsumowania i odznaki ———
  'recap-open': (el) => openRecap(el.dataset.key),
  'recap-close': closeRecap,
  'recap-hard': (el) => {
    const list = [...el.dataset.h].filter((h) => !isHard(h));
    list.forEach((h) => toggleHard(h));
    el.disabled = true;
    el.textContent = list.length ? `Dodano do trudnych (${list.length})` : 'Już są w trudnych';
  },
  'recap-save': async (el) => {
    if (!STORY) return;
    el.disabled = true;
    try {
      const blob = await recapImage(STORY.r);
      const name = `BotHanzi ${STORY.r.kind === 'week' ? 'tydzien' : 'miesiac'} ${STORY.r.from}.png`;
      const file = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }).catch(() => {});
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
    } finally { el.disabled = false; }
  },
  'notes-toggle': (el) => {
    const box = el.closest('.sheet, .session');
    const panel = box?.querySelector('.notes-panel');
    if (!panel) return;
    panel.hidden = !panel.hidden;
    el.setAttribute('aria-expanded', String(!panel.hidden));
    el.classList.toggle('on', !panel.hidden);
    if (!panel.hidden) { panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  },
  'note-edit': (el) => {
    const panel = el.closest('.notes-panel');
    if (!panel) return;
    panel.innerHTML = notesInnerHTML(el.dataset.h, true);
    panel.querySelector('input')?.focus();
  },
  // Trening jednego znaku z karty: okienko z trybem i liczbą (ostatni wybór zapamiętany na tym telefonie).
  'solo-open': (el) => { SOLO.h = el.dataset.h; drawSolo(); },
  // ——— Rodziny dźwiękowe ———
  'sheet-back': () => { const prev = SH_STACK.pop(); if (!prev) return; SH_BACK = true; try { prev.fn(); } finally { SH_BACK = false; } },
  'fam-open': (el) => openFamily(el.dataset.h),
  // ——— Zdania ———
  'zx-tip': (el) => {
    const k = el.dataset.k, i = Number(el.dataset.i);
    if (SX.tipK === k && SX.tip === i) { SX.tip = -1; SX.tipK = null; } else { SX.tip = i; SX.tipK = k; }
    const zh = k === 'cur' ? SX.zh : sentsList().find((x) => x.id === k)?.zh;
    const w = zh && splitZh(zh)[i];
    if (w && !w.p && SX.tipK) sayOnce(w.t);
    render({ keepScroll: true });
  },
  'zx-dir': (el) => { SX.dir = el.dataset.d === 'PL' ? 'PL' : 'ZH'; try { localStorage.setItem('bothanzi:zxdir', SX.dir); } catch { /* brak */ } SX.err = ''; render({ keepScroll: true }); },
  'zx-tip-close': () => { SX.tip = -1; SX.tipK = null; render({ keepScroll: true }); },
  'zx-py': () => { SX.py = !SX.py; render({ keepScroll: true }); },
  'zx-save': () => { if (!SX.zh) return; addSent(SX.pl, SX.zh); SX.saved = true; render({ keepScroll: true }); toast('Zapisane w Twoich zdaniach.'); },
  'zx-del': (el) => { delSent(el.dataset.id); if (SX.tipK === el.dataset.id) { SX.tip = -1; SX.tipK = null; } render({ keepScroll: true }); },
  'zx-hard': (el) => { const w = el.dataset.w; if ([...w].length === 1 && BY_HANZI.has(w)) { if (!isHard(w)) toggleHard(w); } else if (!isHardWord(w)) toggleHardWord(w); render({ keepScroll: true }); toast('Dodane do trudnych.'); },
  'zx-learn': (el) => {
    const x = sentsList().find((y) => y.id === el.dataset.id);
    if (!x) return;
    let n = 0;
    for (const w of splitZh(x.zh).filter((y) => !y.p && y.s === 'n')) {
      if ([...w.t].length > 1 && BY_WORD.has(w.t)) { if (!isHardWord(w.t)) { toggleHardWord(w.t); n++; } continue; }
      for (const h of w.t) {
        if (BY_HANZI.has(h)) { if (!isKnown(h) && !isHard(h)) { toggleHard(h); n++; } } else if (BY_WORD.has(h) && !isHardWord(h)) { toggleHardWord(h); n++; }
      }
    }
    render({ keepScroll: true });
    toast(n ? `Dodane do trudnych: ${n}.` : 'Tych słów nie ma jeszcze w bazie, więc nie da się ich dodać.');
  },
  'voice-open': (el) => { const v = voiceItem(el.dataset.t); if (!v) return toast('Dla tego słowa nie ma jeszcze wzorca tonów.'); openVoice(v); },
  'voice-back': (el) => { const t = el.dataset.t; if (BY_HANZI.has(t)) openChar(t); else { const x = BY_WORD.get(t); if (x) openWord(x); } },
  'voice-rec': () => voiceRecord(),
  'voice-ref': (el) => { if (canSpeak) speak(el.dataset.t, 0.7); },
  'voice-me': () => { if (VOICE?.rec) playSamples(VOICE.rec); else if (Q?.vrec) playSamples(Q.vrec); },
  'voice-pass': () => { if (Q?.mode !== 'speak' || !Q.last?.pending) return; Q.last.ok = true; drawSpeak(); },
  // Trening par z mapy pomyłek (podsumowanie tygodnia): wszystkie znaki/słowa z par, pomylone odpowiedzi idą jako pierwsze.
  'conf-train': (el) => {
    const items = [...new Set(String(el.dataset.k || '').split(',').flatMap((k) => k.split('/')).filter(Boolean))];
    const deck = items.map((w) => (BY_HANZI.has(w) ? fromChar(BY_HANZI.get(w)) : entryOf(w) ? wordItem(entryOf(w)) : null)).filter(Boolean);
    if (deck.length < 2) return;
    closeRecap();
    setTimeout(() => startQuiz(shuffle([...deck, ...deck]).slice(0, 12), 'listen', '', true, { prefer: items }), 250);
  },
  'fam-pick': (el) => openFamily(el.dataset.h, true),
  'fam-back': (el) => openChar(el.dataset.h),
  'fam-listen': (el) => {
    const m = famMembers(el.dataset.f).filter((h) => BY_HANZI.has(h));
    if (m.length < 2) return;
    const deck = shuffle([...m, ...m].map((h) => fromChar(BY_HANZI.get(h)))).slice(0, Math.max(6, Math.min(10, m.length * 2)));
    closeSheet();
    setTimeout(() => startQuiz(deck, 'listen', '', true, { prefer: m }), 200);
  },
  'solo-mode': (el) => { SOLO.mode = el.dataset.v; saveSolo(); drawSolo(); },
  'solo-n': (el) => { if (el.dataset.v === 'custom') { SOLO.custom = true; } else { SOLO.custom = false; SOLO.n = Number(el.dataset.v); } saveSolo(); drawSolo(); },
  'solo-back': (el) => openChar(el.dataset.h),
  'solo-go': (el) => {
    const c = BY_HANZI.get(el.dataset.h);
    if (!c) return;
    let n = SOLO.n;
    if (SOLO.custom) { n = Math.round(Number($('#solo-k')?.value)); if (!(n >= 1 && n <= 30)) return toast('Wpisz liczbę od 1 do 30.'); SOLO.n = n; saveSolo(); }
    const deck = Array.from({ length: n }, () => fromChar(c)); // pełne karty (z kluczem) jak w zwykłych taliach
    closeSheet();
    setTimeout(() => (SOLO.mode === 'cards' ? startSession(deck, '', 'review', true) : startQuiz(deck, SOLO.mode, '', true)), 200);
  },
  'drawer-open': () => openDrawer(),
  'drawer-close': () => closeDrawer(),
  'topic-word': (el) => {
    const w = el.dataset.w;
    const e = entryOf(w);
    if (!e) return;
    if (e.char) return openChar(w, true);
    openWord(e, true);
  },
  // ——— Książki ———
  'book-word': (el) => {
    const w = el.dataset.w; const e = entryOf(w);
    if (!e) return;
    if (e.char) return openChar(w, true);
    openWord(e, true);
  },
  'book-py': () => { const order = ['unk', 'all', 'none']; const m = order[(order.indexOf(bookPyMode()) + 1) % 3]; try { localStorage.setItem('bothanzi:bookpy', m); } catch { /* brak */ } render({ keepScroll: true }); toast(m === 'all' ? 'Pinyin nad wszystkimi słowami' : m === 'none' ? 'Pinyin ukryty' : 'Pinyin nad nieznanymi słowami'); },
  'book-tr': () => { ui.bookTr = !ui.bookTr; render({ keepScroll: true }); },
  'book-say': () => { const b = BY_BOOK.get(ui.bookId); const p = b?.pages[ui.bookPage]; if (p) speak(plainZh(p.zh), 0.75); },
  // ——— Notatki ———
  'board-open': () => { BOARD = {}; markBoardSeen(); render({ keepScroll: true }); openSheet(boardSheetView(BOARD)); },
  'board-cat': (el) => { BOARD.cat = el.dataset.c; const t = $('#bd-text')?.value; refreshBoard(t); },
  'board-filter': (el) => { BOARD.filter = el.dataset.c || null; refreshBoard($('#bd-text')?.value); },
  'board-edit': (el) => { BOARD = { filter: BOARD.filter, edit: el.dataset.id }; openSheet(boardSheetView(BOARD)); $('#bd-text')?.focus(); },
  'board-st': (el) => { boardStatus(el.dataset.by, el.dataset.id, el.dataset.s); openSheet(boardSheetView(BOARD)); },
  'board-cancel': () => { BOARD = { filter: BOARD.filter }; openSheet(boardSheetView(BOARD)); },
  'board-del': (el) => {
    const id = el.dataset.id;
    if (BOARD.confirm !== id) { BOARD.confirm = id; return refreshBoard($('#bd-text')?.value); }
    boardDel(id); BOARD.confirm = null; refreshBoard($('#bd-text')?.value); toast('Notatka usunięta.');
  },
  // ——— Wyzwanie tygodnia ———
  'weekly-quiz': () => {
    const wk = weekKey();
    const t = weeklyTopic(wk);
    if (!t) return;
    const deck = weeklyWords(t, wk).map((w) => { const e = entryOf(w); return e.char ? fromChar(BY_HANZI.get(w)) : wordItem(e); });
    if (deck.length < 2) return;
    if (weeklyTryOf(currentId(), wk)) return toast('Quiz tygodnia można zrobić tylko raz.');
    setWeeklyTry(wk);
    startQuiz(deck, 'text', '', true);
    if (Q) Q.weekly = { wk, id: t.id };
  },
  // ——— Gramatyka ———
  'gram-word': (el) => {
    const t = el.dataset.t;
    const e = entryOf(t);
    if (e) { if (e.char) return openChar(t, true); return openWord(e, true); }
    openSheet(gramWordSheet(t));
  },
  'gram-hl': (el) => {
    const box = el.closest('.g-exm'); if (!box) return;
    const ids = el.dataset.ids.split(',');
    box.querySelectorAll('.gw.hl, .pw.hl').forEach((x) => x.classList.remove('hl'));
    el.classList.add('hl');
    for (const i of ids) box.querySelector(`.gw[data-i="${i}"]`)?.classList.add('hl');
    clearTimeout(box._hl); box._hl = setTimeout(() => box.querySelectorAll('.hl').forEach((x) => x.classList.remove('hl')), 1800);
  },
  'gram-start': (el) => {
    const l = BY_LESSON.get(el.dataset.id);
    if (!l) return;
    ui.gr = { id: l.id, items: lessonExercises(l), i: 0, ok: 0, res: null, end: false };
    gramPrep();
    render(); document.querySelector('.g-ex, .g-end')?.scrollIntoView({ block: 'start' });
  },
  'gram-exit': () => { ui.gr = null; render(); window.scrollTo(0, 0); },
  'gram-pick': (el) => { const g = ui.gr; if (!g || g.res != null) return; const j = Number(el.dataset.j); if (!g.pick.includes(j)) g.pick.push(j); render({ keepScroll: true }); },
  'gram-unpick': (el) => { const g = ui.gr; if (!g || g.res != null) return; g.pick.splice(Number(el.dataset.k), 1); render({ keepScroll: true }); },
  'gram-clear': () => { const g = ui.gr; if (!g) return; g.pick = []; render({ keepScroll: true }); },
  'gram-check': () => {
    const g = ui.gr; if (!g || g.res != null) return;
    const it = g.items[g.i];
    gramAnswer(g.pick.map((j) => it.segs[g.pool[j]].t).join('') === it.segs.map((x) => x.t).join(''));
  },
  'gram-role': (el) => { const g = ui.gr; if (!g || g.res != null) return; const it = g.items[g.i]; gramAnswer(it.segs[Number(el.dataset.i)]?.r === it.want); },
  'gram-opt': (el) => { const g = ui.gr; if (!g || g.res != null) return; const it = g.items[g.i]; g.val = el.dataset.v; gramAnswer(g.val === (it.k === 'fix' ? it.good : it.a)); },
  'gram-next': () => {
    const g = ui.gr; if (!g) return;
    if (g.i + 1 >= g.items.length) { g.end = true; setGramBest(g.id, Math.round((g.ok / g.items.length) * 100)); render(); window.scrollTo(0, 0); return; }
    g.i++; gramPrep(); render({ keepScroll: true });
  },
  'topic-quiz': (el) => {
    const t = BY_TOPIC.get(el.dataset.t);
    if (!t) return;
    const deck = shuffle(topicWords(t).filter(topicUnlocked).map((w) => { const e = entryOf(w); return e.char ? fromChar(BY_HANZI.get(w)) : wordItem(e); })).slice(0, 20);
    if (deck.length < 2) return toast('Poznaj co najmniej 2 słowa z tego tematu.');
    startQuiz(deck, el.dataset.m, '', true);
  },
  'rescue-open': (el) => {
    const info = rescueInfo(el.dataset.to, Number(el.dataset.off));
    if (info) openSheet(rescueSheetView(info));
  },
  'rescue-go': (el) => {
    const box = el.closest('.sheet-rescue');
    if (!box || box.classList.contains('lit')) return;
    const to = el.dataset.to;
    if (!sendRescue(to, Number(el.dataset.off))) { toast('Nie udało się uratować serii.'); closeSheet(); return; }
    render({ keepScroll: true }); // nefrytowy lampion w „Ostatnich 7 dniach” (zapali się po zamknięciu okienka)
    const ok = box.querySelector('.rs-ok');
    if (ok) ok.textContent = `Seria uratowana: ${profileInfo(to).name}`;
    playRescue(box, () => {
      box.classList.add('done');
      box.querySelector('.rs-done .btn')?.removeAttribute('tabindex');
      box.querySelector('.rs-done .btn')?.focus({ preventScroll: true });
    });
  },
  'rescue-ok': () => { closeSheet(); setTimeout(openChallenge, 450); },
  'badge-open': (el) => {
    const id = el.dataset.id;
    clearBadgeFresh(id);
    openSheet(badgeSheetView(id));
  },
  // ——— Koło ratunkowe ———
  'hint-open': (el) => { openSheet(hintSheetView(el.dataset.to, el.dataset.h)); $('#hint-text')?.focus({ preventScroll: true }); },
  'hint-tpl': (el) => {
    const t = $('#hint-text');
    if (!t) return;
    t.value = (el.dataset.t + t.value.replace(/^(Skojarzenie|Zdanie|Części): /, '')).slice(0, 80);
    t.focus();
    $('#hint-n').textContent = `${t.value.length} / 80`;
  },
  'life-hint': (el) => {
    const p = $('#life-note');
    if (!p) return;
    p.hidden = false;
    el.disabled = true;
    markHintShown(el.dataset.id);
    $('#qz-mean')?.focus({ preventScroll: true });
  },
  // ——— Wyzwanie dnia ———
  'challenge-pick': (el) => { PICK = { to: el.dataset.to, sel: null, mode: 'text', hard: el.dataset.hard === '1' }; openSheet(challengeSheetView(PICK.to, PICK.sel, PICK.mode, PICK.hard)); },
  'challenge-sel': (el) => { if (!PICK) return; PICK.sel = el.dataset.h; redrawPick(); },
  'challenge-mode': (el) => { if (!PICK) return; PICK.mode = el.dataset.m; redrawPick(); },
  'challenge-send': () => {
    if (!PICK?.sel) return;
    const hard = PICK.hard;
    const c = sendChallenge(PICK.to, PICK.sel, PICK.mode, hard);
    const name = profileInfo(PICK.to).name;
    PICK = null;
    closeSheet();
    if (!c) return;
    if (hard) goldSend(c.h); else flyEnvelope();
    setTimeout(() => toast(`Wysłano ${hard ? 'trudne ' : ''}wyzwanie: ${c.h} → ${name}`), hard ? 2300 : 0);
    render({ keepScroll: true });
    syncNow();
  },
  'challenge-open': openChallenge,
  'challenge-start': startChallenge,
  'challenge-close': closeChallenge,
  // Import od drugiego profilu: pominięcia żyją tylko w tym arkuszu (IMP), więc przy kolejnym imporcie wracają.
  'import-open': (el) => { IMP = { pid: el.dataset.p, off: new Set() }; openSheet(importSheetView(IMP.pid, IMP.off)); },
  'import-toggle': (el) => {
    if (!IMP) return;
    const h = el.dataset.h;
    if (IMP.off.has(h)) IMP.off.delete(h); else IMP.off.add(h);
    redrawImport();
  },
  'import-group': (el) => {
    if (!IMP) return;
    const list = importCandidates(IMP.pid)[el.dataset.g].map((c) => c.hanzi);
    const allOn = list.every((h) => !IMP.off.has(h));
    list.forEach((h) => (allOn ? IMP.off.add(h) : IMP.off.delete(h)));
    redrawImport();
  },
  'import-go': () => {
    if (!IMP) return;
    const { hard, known } = importCandidates(IMP.pid);
    const n = importToHard([...hard, ...known].map((c) => c.hanzi).filter((h) => !IMP.off.has(h)));
    IMP = null;
    closeSheet();
    toast(`Dodano ${n} ${n === 1 ? 'znak' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'znaki' : 'znaków'} do trudnych`);
    render({ keepScroll: true });
  },
  'cf-toggle': (el) => {
    const h = el.dataset.h;
    toggleHard(h);
    $('#cf-results').innerHTML = cardResultsHTML($('#cf-q').value);
    toast(isHard(h) ? `${h} dodano do trudnych` : `${h} usunięto z trudnych`);
    render({ keepScroll: true });
  },
  'del-custom': (el) => { removeCustom(el.dataset.id); toast('Usunięto fiszkę'); render({ keepScroll: true }); },
  answer: (el) => answer(el.dataset.dir),
  'end-session': endSession,
  'retry-missed': () => {
    const deck = S.miss;
    S = { mode: S.mode, deck, i: 0, flipped: false, hit: 0, miss: [], skipped: 0, done: false };
    clockStart();
    drawSession();
  },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = ACTIONS[el.dataset.act];
  if (fn) fn(el);
});

document.addEventListener('submit', (e) => {
  if (e.target.id === 'zx-form') {
    e.preventDefault();
    const txt = String(new FormData(e.target).get('pl') || '').trim();
    const toPl = SX.dir === 'PL';
    if (!txt) return toast(toPl ? 'Wklej tekst po chińsku.' : 'Wpisz zdanie po polsku.');
    if (toPl && !/\p{Script=Han}/u.test(txt)) return toast('W tym kierunku wpisz tekst po chińsku.');
    if (SX.busy) return;
    // Stary wynik i otwarte wyjaśnienie znikają od razu, żeby nie mylić ich z nowym tłumaczeniem.
    Object.assign(SX, { input: txt, busy: true, err: '', tip: -1, tipK: null, zh: '', pl: '', saved: false });
    document.activeElement?.blur?.();
    render({ keepScroll: true });
    translate(txt, toPl ? 'PL' : 'ZH').then((out) => { Object.assign(SX, toPl ? { pl: out, zh: txt, saved: false } : { pl: txt, zh: out, saved: false }); })
      .catch((err) => { SX.err = err.message; })
      .finally(() => { SX.busy = false; if (ui.tab === 'sentences') { render({ keepScroll: true }); $('.zx-res')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
    return;
  }
  if (e.target.id === 'bd-form') {
    e.preventDefault();
    const txt = $('#bd-text').value;
    if (!txt.trim()) { $('#bd-text').focus(); return toast('Wpisz treść notatki.'); }
    boardSave(BOARD.edit, BOARD.cat || 'idea', txt);
    BOARD = { filter: BOARD.filter };
    openSheet(boardSheetView(BOARD));
    return;
  }
  if (e.target.id === 'sq-form') {
    e.preventDefault();
    if (Q?.mode !== 'sentence' || Q.step !== 'ask') return;
    const val = $('#sq-in').value.trim();
    if (!val) return toast('Wpisz tłumaczenie.');
    sentenceResult(gradeTranslation(val, Q.deck[Q.i].pl), val);
    return;
  }
  if (e.target.classList.contains('note-edit')) {
    e.preventDefault();
    const f = e.target, h = f.dataset.h;
    setNote(h, f.elements.t.value);
    refreshNotes(f.closest('.sheet, .session'), h, true);
    return;
  }
  if (e.target.id === 'hint-form') {
    e.preventDefault();
    const f = e.target;
    const text = (f.elements.text.value || '').trim();
    if (!text) return toast('Wpisz wskazówkę.');
    const x = sendHint(f.dataset.to, f.dataset.h, text);
    closeSheet();
    if (x) { toast(`Wysłano wskazówkę do ${x.h}`); render({ keepScroll: true }); syncNow(); }
    return;
  }
  if (e.target.id === 'qz-form') {
    e.preventDefault();
    quizCheck();
    return;
  }
  if (e.target.id === 'profile-form') {
    e.preventDefault();
    setProfileName(e.target.dataset.id, new FormData(e.target).get('name'));
    closeSheet();
    toast('Zapisano profil');
    return;
  }
  if (e.target.id === 'sync-form') {
    e.preventDefault();
    const code = normalizeCode(new FormData(e.target).get('code'));
    if (!validCode(code)) return toast('Kod ma 12 znaków (litery i cyfry).');
    connect(code);
    refreshSyncSheet();
    return;
  }
  if (e.target.id !== 'card-form') return;
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const hanzi = (f.hanzi || '').trim();
  if (!hanzi) return toast('Wpisz znak albo wybierz go z wyników wyszukiwania.');
  addCustom({ hanzi, pinyin: f.pinyin.trim(), pl: f.pl.trim(), en: f.en.trim(), note: f.note.trim() });
  closeSheet();
  toast('Zapisano fiszkę');
  render({ keepScroll: true });
});

document.addEventListener('change', async (e) => {
  if (e.target.dataset?.act === 'zx-photo') {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f || SX.ocr) return;
    SX.err = ''; SX.ocr = { p: 0, msg: 'Wczytuję rozpoznawanie tekstu' };
    render({ keepScroll: true });
    let last = 0;
    try {
      const text = await readPhoto(f, (p, msg) => {
        SX.ocr = { p, msg };
        const now = Date.now();
        if (now - last > 250 && ui.tab === 'sentences') { last = now; const el = $('.zx-ocr'); if (el) el.innerHTML = `${msg} ${Math.round(p * 100)}%<i style="width:${Math.round(p * 100)}%"></i>`; }
      }, SX.dir === 'PL' ? 'chi_sim' : 'pol');
      SX.input = text;
      toast('Sprawdź rozpoznany tekst i kliknij „Przetłumacz”.');
    } catch (err) { SX.err = err.message; }
    SX.ocr = null;
    if (ui.tab === 'sentences') render({ keepScroll: true });
    return;
  }
  if (e.target.id !== 'av-file' || !e.target.files?.[0]) return;
  const id = sheetEl.querySelector('#profile-form')?.dataset.id;
  if (!id) return;
  try {
    setProfileAvatar(id, await fileToAvatar(e.target.files[0]));
    refreshProfileSheet();
  } catch (err) {
    toast(err.message || 'Nie udało się wczytać zdjęcia.');
  }
});

document.addEventListener('input', (e) => {
  const id = e.target.id;
  if (id === 'kq') {
    ui.knownQuery = e.target.value;
    $('#known-grid').innerHTML = knownGridHTML(ui);
  } else if (id === 'cf-q') {
    $('#cf-results').innerHTML = cardResultsHTML(e.target.value);
  } else if (id === 'hq') {
    ui.hardQuery = e.target.value;
    $('#hard-grid').innerHTML = hardGridHTML(ui);
  } else if (id === 'learn-n') {
    setLearnPref({ custom: e.target.value });
    const go = $('#learn-go');
    if (go) go.textContent = `Zacznij (${learnCount(Number(go.dataset.lv))})`;
  } else if (id === 'hard-n') {
    ui.hardCustom = e.target.value;
    const a = $('[data-act="study-hard"]'), b = $('[data-act="study-vhard"]');
    if (a && !a.disabled) a.textContent = hardLabel(ui, false, Number(e.target.max));
    if (b) b.textContent = hardLabel(ui, true, vhardDeck().length);
  } else if (id === 'hint-text') {
    $('#hint-n').textContent = `${e.target.value.length} / 80`;
  } else if (id === 'wq') {
    ui.wordQuery = e.target.value;
    $('#word-grid').innerHTML = ui.tab === 'hard' ? hardWordsGridHTML(ui) : knownWordsGridHTML(ui);
  } else if (id === 'wquiz-n') {
    ui.wQuizCustom = e.target.value;
    const btn = $('[data-act="start-wquiz"]');
    if (btn) btn.textContent = btn.textContent.replace(/\(\d+/, `(${wQuizCount(ui)}`);
  } else if (id === 'wh-n') {
    ui.whCustom = e.target.value;
    const btn = $('[data-act="study-hard-words"]');
    if (btn) btn.textContent = btn.textContent.replace(/\(\d+/, `(${whCap(ui, hardWordList().length)}`);
  } else if (id === 'quiz-n') {
    ui.quizCustom = e.target.value;
    const btn = $('[data-act="start-quiz"]');
    if (btn) btn.textContent = btn.textContent.replace(/\(\d+/, `(${quizCount(ui)}`); // zostaje nazwa trybu i „najnowszych”
  } else if (id === 'qz-py') {
    // Cyfra na końcu (np. „ma3”) ustawia ton, a pole zostaje z samą sylabą.
    // Słowo: cyfry po sylabach („wo3men5”) ustawiają tony kolejnych sylab.
    if (Q && Q.deck[Q.i]?.word) {
      const digits = e.target.value.match(/[0-5]/g);
      if (digits) {
        const n = [...Q.deck[Q.i].hanzi].length;
        digits.forEach((d) => {
          const s = Math.min(n - 1, (Q.tones || []).findIndex((x) => x == null) < 0 ? (Q.tones || []).length : (Q.tones || []).findIndex((x) => x == null));
          setTone(d === '0' ? 5 : Number(d), s);
        });
        e.target.value = e.target.value.replace(/[0-5]/g, '');
      }
    } else {
      const m = e.target.value.match(/^(.*?)([0-5])$/);
      if (m && Q) { e.target.value = m[1]; setTone(m[2] === '0' ? 5 : Number(m[2])); }
    }
  }
});

// <details> nie bąbelkuje zdarzenia toggle, więc łapiemy je w fazie przechwytywania.
document.addEventListener('toggle', (e) => {
  const d = e.target;
  if (!d.matches?.('details.tier')) return;
  const n = Number(d.dataset.lv);
  if (d.open) {
    ui.openTiers.add(n);
    const body = d.querySelector('.tier-body');
    if (body && !body.innerHTML.trim()) body.innerHTML = tierBodyHTML(n);
  } else {
    ui.openTiers.delete(n);
  }
}, true);

// ——— Start ———
// Przy świeżym uruchomieniu najpierw ekran wyboru profilu; odświeżenie strony w trakcie sesji wraca od razu do profilu.
if (currentId()) {
  applyTheme();
  updateMe();
  render();
  checkChallenges();
} else {
  updateMe();
  showPicker();
}
initSync();

// Aktualizacje: sprawdzaj nową wersję przy każdym powrocie do aplikacji i co 30 min; gdy nowa wersja przejmie
// stronę, przeładuj ją (od razu albo po skończonej sesji/okienku), żeby nie trzeba było czyścić danych strony.
var reloadPending = false; // var: render() może zajrzeć tu przed tą linią
function reloadIfIdle() {
  if (!reloadPending || S || Q || CHAL || STORY || !sheetEl.hidden || fxOpen()) return;
  reloadPending = false;
  try { sessionStorage.setItem('bothanzi:updated', '1'); } catch { /* ignoruj */ }
  location.reload();
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    const check = () => reg.update().catch(() => { /* offline */ });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { check(); reloadIfIdle(); } });
    setInterval(check, 30 * 60 * 1000);
  }).catch(() => { /* offline-cache opcjonalny */ });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return; // pierwsza instalacja: nic do odświeżania
    reloadPending = true;
    reloadIfIdle();
  });
  try { if (sessionStorage.getItem('bothanzi:updated')) { sessionStorage.removeItem('bothanzi:updated'); setTimeout(() => toast('Zaktualizowano aplikację'), 600); } } catch { /* ignoruj */ }
}

// ——— Gramatyka: stan ćwiczenia ———
function gramPrep() {
  const g = ui.gr; const it = g.items[g.i];
  g.res = null; g.val = null; g.pick = [];
  g.pool = it.k === 'order' ? shuffle(it.segs.map((_, i) => i)) : [];
  if (it.k === 'order' && g.pool.every((v, i) => v === i) && g.pool.length > 1) g.pool.reverse(); // nigdy od razu w dobrej kolejności
}
function gramAnswer(ok) {
  const g = ui.gr;
  g.res = ok; if (ok) { g.ok++; addCharge(); }
  if (navigator.vibrate) try { navigator.vibrate(ok ? 15 : [30, 40, 30]); } catch { /* brak */ }
  render({ keepScroll: true });
}

// ——— Notatki: stan arkusza ———
let BOARD = {};
function refreshBoard(text) {
  const y = sheetEl.querySelector('.sheet')?.scrollTop || 0;
  openSheet(boardSheetView(BOARD));
  const ta = $('#bd-text'); if (ta && text != null) ta.value = text;
  const s = sheetEl.querySelector('.sheet'); if (s) s.scrollTop = y;
}

// ——— Wyzwanie tygodnia: wynik quizu ———
function weeklyDone(q) {
  const pct = Math.round((q.full / q.deck.length) * 100);
  const t = BY_TOPIC.get(q.weekly.id);
  const paid = setWeeklyTry(q.weekly.wk, pct);
  setTimeout(() => toast(`Wyzwanie tygodnia: ${pct}%${paid ? ` · +${WEEKLY_BONUS} pkt` : ''}`), 500);
}
// Nieużywane od v96 (wyzwanie tygodnia bez kar). Zostawione na przyszłość: schemat „lepszy wynik wygrywa i wysyła karę”
// razem z animacjami showWeekly (zwój z pieczęcią) i showPunish w fx.js.
function weeklyCheck(onClose) {
  const me = currentId();
  const peer = PROFILE_IDS.find((id) => id !== me);
  if (!me || !peer) return false;
  for (const wk of [weekKey(), prevWeekKey()]) {
    const r = weeklyResult(wk);
    if (!r) continue;
    if (r.tie) { if (claimWeekly(wk, false)) { toast(`Remis w wyzwaniu tygodnia (${r.pct[me] ?? 0}% : ${r.pct[peer] ?? 0}%).`); render({ keepScroll: true }); } continue; }
    if (r.winner !== me || !claimWeekly(wk, true)) continue;
    const t = weeklyTopic(wk);
    const ZH = ['太棒了', '厉害', '赢了'];
    render({ keepScroll: true });
    showWeekly(`${t?.name || 'Temat tygodnia'} · ${r.pct[me] ?? 0}% : ${r.pct[peer] ?? 0}%`, ZH[Math.floor(Math.random() * ZH.length)], {
      first: true, peerName: profileInfo(peer).name, bonus: WEEKLY_BONUS, fem: me === 'asia',
      onPunish: (txt) => { sendPunish(peer, wk, t?.id, txt); toast('Kara wysłana.'); },
    }, onClose);
    return true;
  }
  return false;
}

// ——— Książki: przewijanie stron palcem i strzałkami ———
function bookTurn(dir) {
  const r = document.querySelector('.bk-reader[data-book]');
  if (!r || !sheetEl.hidden) return;
  const i = Number(r.dataset.page) + dir;
  if (i < 0) return;
  location.hash = `#/books/${r.dataset.book}/${i + 1}`;
  window.scrollTo(0, 0);
}
let bkTouch = null;
document.addEventListener('touchstart', (e) => { bkTouch = e.target.closest?.('.bk-page') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
document.addEventListener('touchend', (e) => {
  if (!bkTouch) return;
  const dx = e.changedTouches[0].clientX - bkTouch.x, dy = e.changedTouches[0].clientY - bkTouch.y;
  bkTouch = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) bookTurn(dx < 0 ? 1 : -1);
}, { passive: true });
document.addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, textarea')) return;
  if (e.key === 'ArrowRight') bookTurn(1);
  else if (e.key === 'ArrowLeft') bookTurn(-1);
});
