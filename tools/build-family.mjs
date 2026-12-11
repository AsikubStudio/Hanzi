// Użycie: node tools/build-family.mjs ścieżka/do/makemeahanzi/dictionary.txt
import fs from 'fs';
import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DICT = process.argv[2] || 'dictionary.txt';
import { CHARS, BY_HANZI } from '../js/data.js';
import { WORDS } from '../js/words.js';
const D=new Map(fs.readFileSync(DICT,'utf8').trim().split('\n').map(l=>JSON.parse(l)).map(x=>[x.character,x]));
const RAD={'氵':'woda','忄':'serce','讠':'mowa','言':'mowa','扌':'ręka','手':'ręka','亻':'człowiek','人':'człowiek','口':'usta','女':'kobieta','木':'drzewo','艹':'trawa','辶':'droga, ruch','钅':'metal','金':'metal','纟':'nić','糸':'nić','月':'ciało, mięso','肉':'ciało, mięso','饣':'jedzenie','食':'jedzenie','礻':'duch','示':'duch','衤':'ubranie','衣':'ubranie','犭':'zwierzę','疒':'choroba','宀':'dach','广':'budynek','彳':'krok','足':'stopa','⻊':'stopa','目':'oko','日':'słońce','火':'ogień','灬':'ogień','土':'ziemia','石':'kamień','心':'serce','王':'jadeit','玉':'jadeit','贝':'pieniądze','页':'głowa','阝':'wzgórze, miasto','刂':'nóż','刀':'nóż','力':'siła','冫':'lód','米':'ryż','竹':'bambus','⺮':'bambus','虫':'owad','鸟':'ptak','马':'koń','鱼':'ryba','雨':'deszcz','车':'wóz','舟':'łódź','田':'pole','山':'góra','门':'drzwi','欠':'oddech','攵':'działanie','寸':'ręka','斤':'topór','尸':'ciało','巾':'tkanina','皿':'naczynie','走':'iść','酉':'wino','羊':'owca','耳':'ucho','方':'kierunek','风':'wiatr','白':'biały','立':'stać','穴':'jaskinia','子':'dziecko','夕':'wieczór','大':'duży','小':'mały','水':'woda','隹':'ptak','见':'widzieć','火':'ogień','牛':'krowa','禾':'zboże','广':'budynek','厂':'skała','户':'drzwi','几':'stolik','又':'ręka','止':'stopa','歹':'śmierć','戈':'włócznia','殳':'broń','弓':'łuk','矢':'strzała','自':'nos, sam','舌':'język','耂':'stary','毛':'sierść','气':'para','爫':'ręka','父':'ojciec','片':'deska','瓦':'dachówka','网':'sieć','罒':'sieć','羽':'pióro','角':'róg','豆':'fasola','身':'ciało','里':'wieś','青':'zielononiebieski','黑':'czarny','鼻':'nos','齿':'ząb','冖':'nakrycie','囗':'ogrodzenie','匚':'skrzynia','彡':'włosy','丬':'łóżko','⺈':'nóż','乙':'kręty','八':'osiem','十':'dziesięć','厶':'prywatny','廴':'krok','卩':'pieczęć','巳':'wąż','己':'ja','至':'dotrzeć','丁':'gwóźdź','冏':'jasny','尤':'szczególnie','舍':'dom','⺼':'ciało, mięso','革':'skóra','爪':'pazur','云':'chmura','厤':'kalendarz'};
const plOf=(h)=>{const c=BY_HANZI.get(h); if(c) return c.pl.split(/[;,]/)[0].trim(); if(RAD[h]) return RAD[h]; return null;};
const pyOf=(h)=>BY_HANZI.get(h)?.pinyin.split(/[;,]/)[0].trim() || D.get(h)?.pinyin?.[0] || '';
// znaki „poza bazą” tylko jeśli występują w słowach aplikacji
const wordChars=new Set(); for (const w of WORDS) for (const ch of w.w) wordChars.add(ch);
for (const f of ['topics','books','hskx','sentences','grammar']) for (const ch of fs.readFileSync(ROOT+'js/'+f+'.js','utf8').match(/[\u4e00-\u9fff]/g)||[]) wordChars.add(ch);
const IDC='⿰⿱⿲⿳⿴⿵⿶⿷⿸⿹⿺⿻';
function kidsOf(dec){
  if(!dec||!IDC.includes([...dec][0])) return [];
  const kids=[]; let i=1;
  const take=()=>{ const ch=[...dec.slice(i)][0]; if(!ch) return ''; const L=ch.length; if(IDC.includes(ch)){ const st=i; i+=L; const n='⿲⿳'.includes(ch)?3:2; for(let k=0;k<n;k++) take(); return dec.slice(st,i);} i+=L; return ch; };
  const n='⿲⿳'.includes([...dec][0])?3:2; for(let k=0;k<n;k++) kids.push(take());
  return kids;
}
const parts={}; const fam=new Map();
for (const c of CHARS){
  const d=D.get(c.hanzi); const e=d?.etymology;
  if(!(e?.type==='pictophonetic'&&e.phonetic)) continue;
  const dec=d.decomposition; // ⿰AB itp.
  // dzieci najwyższego poziomu
  const kids=kidsOf(dec);
  const pi=kids.findIndex(k=>k.includes(e.phonetic));
  let mask='';
  if(pi>=0 && d.matches) mask=d.matches.map(m=>!m?'-':(m[0]===pi?'p':'s')).join('');
  const sem=e.semantic||''; 
  parts[c.hanzi]=[sem, sem?(plOf(sem)||''):'', e.phonetic, mask];
  (fam.get(e.phonetic)||fam.set(e.phonetic,[]).get(e.phonetic)).push(c.hanzi);
}
const FAMS={};
for (const [p,m] of fam){
  const ins=(BY_HANZI.has(p)?[p]:[]).concat(m.filter(h=>h!==p));
  const out=[...D.values()].filter(x=>x.etymology?.phonetic===p && !BY_HANZI.has(x.character) && wordChars.has(x.character)).map(x=>[x.character,x.pinyin?.[0]||'']).slice(0,6);
  FAMS[p]=[pyOf(p), plOf(p)||'', ins, out];
}
// sprawdzenie dopasowania liczby kresek z plikami aplikacji
let bad=0, nof=0;
for (const [h,[,, ,mask]] of Object.entries(parts)) { const f=ROOT+'strokes/'+h.codePointAt(0).toString(16)+'.json'; if(!fs.existsSync(f)){nof++; continue;} const s=JSON.parse(fs.readFileSync(f)); if(s.s.length!==mask.length){bad++; parts[h][3]='';} }
const semMissing=[...new Set(Object.values(parts).filter(p=>p[0]&&!p[1]).map(p=>p[0]))];
console.log('parts',Object.keys(parts).length,'fams',Object.keys(FAMS).length,'mask mismatch',bad,'no stroke file',nof,'sem bez PL',semMissing.join(''));
const big=Object.entries(FAMS).filter(([p,f])=>f[2].length+f[3].length>=3).length; console.log('fams with >=3 total',big);
// ——— Pochodzenie znaków bez części wymowy: historia (PL), części w kolorach, znaki z tą samą częścią ———
const STORY=JSON.parse(fs.readFileSync(ROOT+'tools/etym-pl.json','utf8'));
const atom=(k)=>[...k].length===1 && k!=='？' && !IDC.includes(k);
const ORIG={}; const uses=new Map();
for (const c of CHARS){
  const d=D.get(c.hanzi); if(!d) continue;
  const kids=kidsOf(d.decomposition);
  for (const k of kids) if(atom(k)) (uses.get(k)||uses.set(k,new Set()).get(k)).add(c.hanzi);
  if (parts[c.hanzi]) continue;
  const story=STORY[c.hanzi]||'';
  // Znak-obrazek: rozkład na części nic nie mówi (日 to nie „usta + jeden”), zostaje sama historia.
  if (d.etymology?.type==='pictographic') kids.length=0;
  const comps=kids.filter(Boolean).map(k=>atom(k)?[k,plOf(k)||'']:[k,'']);
  const good=comps.filter(([k])=>atom(k)).length;
  if(!story && good<2) continue;
  let mask='';
  if (kids.length && d.matches) mask=d.matches.map(m=>!m||m[0]==null?'-':String(m[0])).join('');
  const f='strokes/'+c.hanzi.codePointAt(0).toString(16)+'.json';
  if (mask && fs.existsSync(ROOT+f)) { const sd=JSON.parse(fs.readFileSync(ROOT+f)); if (sd.s.length!==mask.length) mask=''; }
  ORIG[c.hanzi]=[story, comps.filter(([k])=>atom(k)), mask];
}
const USES={};
for (const [k,set] of uses){ const a=[...set]; if(a.length>=2 || BY_HANZI.has(k)) USES[k]=a.slice(0,12); }
console.log('ORIG',Object.keys(ORIG).length,'with story',Object.values(ORIG).filter(o=>o[0]).length,'USES',Object.keys(USES).length);
const out=`// Rodziny dźwiękowe: znak = część znaczeniowa + część wymowy (fonetyczna). Wygenerowane z makemeahanzi
// (dictionary.txt, Unihan/CJKlib, licencja LGPL) narzędziem tools/build-family.mjs.
// PARTS[znak] = [część znaczeniowa, jej znaczenie po polsku, część wymowy, maska kresek: s = znaczeniowa, p = wymowa, - = inna]
// FAMS[część wymowy] = [pinyin, znaczenie, znaki z bazy, [[znak, pinyin] spoza bazy (ze słów aplikacji)]]
export const PARTS = ${JSON.stringify(parts)};
export const FAMS = ${JSON.stringify(FAMS)};
// ORIG[znak] = [historia po polsku (tools/etym-pl.json), [[część, znaczenie]], maska kresek: cyfra = numer części]
// USES[część] = znaki z bazy, w których ta część jest jednym z głównych elementów
export const ORIG = ${JSON.stringify(ORIG)};
export const USES = ${JSON.stringify(USES)};
`;
fs.writeFileSync(ROOT+'js/family.js', out);
console.log('bytes', out.length);
