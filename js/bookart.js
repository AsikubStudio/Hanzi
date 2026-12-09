// Ilustracje do mini-książek: proste sceny SVG złożone z elementów, w dwóch stylach:
// 'ink' – tusz i sylwetki (ciemne tło, złote akcenty), 'line' – kreska i pastele (jasne tło, ciepły kontur).
// Każdy element jest rysowany wokół punktu (0,0) = środek postaci; scena 320×180.

const INK = { sil: '#0b0f10', acc: '#e8c77a', acc2: '#a07c3a', line: '', sw: 0 };
const LINE = { sil: null, acc: '#ffe3a3', acc2: '#f5b3a8', line: '#5b4a3a', sw: 2 };

// Kolor wypełnienia: w tuszu wszystko jest sylwetką (chyba że to akcent), w kresce – podany pastel.
const mk = (P) => ({
  f: (pastel, accent = false) => (P === INK ? (accent ? P.acc : P.sil) : pastel),
  s: P === INK ? '' : ` stroke="${P.line}" stroke-width="${P.sw}" stroke-linejoin="round" stroke-linecap="round"`,
  ln: (w = 2) => (P === INK ? `stroke="${P.sil}" stroke-width="${w + 1}"` : `stroke="${P.line}" stroke-width="${w}"`) + ' fill="none" stroke-linecap="round"',
  ink: P === INK, P,
});

const SHIRT = { red: '#f29b9b', blue: '#9cc4f0', def: '#9fd3c7' };
const EL = {
  girl: (k, v) => `<circle cy="-24" r="10" fill="${k.f('#ffe0cc')}"${k.s}/><path d="M-11-27 Q0-42 11-27 L12-10 L8-14 L-8-14 L-12-10Z" fill="${k.f('#3d3027')}"${k.s}/>
    <path d="M-11-12 L11-12 L16 18 L-16 18Z" fill="${k.f(SHIRT[v] || SHIRT.def)}"${k.s}/><path d="M-6 18 L-7 34 M6 18 L7 34" ${k.ln(3)}/>
    ${k.ink ? '' : '<circle cx="-4" cy="-24" r="1.4" fill="#3d3027"/><circle cx="4" cy="-24" r="1.4" fill="#3d3027"/><path d="M-2-19 Q0-17 2-19" stroke="#3d3027" stroke-width="1.5" fill="none" stroke-linecap="round"/>'}`,
  boy: (k, v) => `<circle cy="-24" r="10" fill="${k.f('#ffe0cc')}"${k.s}/><path d="M-10-28 Q-6-38 2-36 Q10-36 10-27 Q4-31-10-28Z" fill="${k.f('#3d3027')}"${k.s}/>
    <path d="M-12-12 L12-12 L13 14 L-13 14Z" fill="${k.f(SHIRT[v] || '#b7c7f2')}"${k.s}/><path d="M-6 14 L-6 34 M6 14 L6 34" ${k.ln(4)}/>
    ${k.ink ? '' : '<circle cx="-4" cy="-24" r="1.4" fill="#3d3027"/><circle cx="4" cy="-24" r="1.4" fill="#3d3027"/><path d="M-3-19 Q0-16 3-19" stroke="#3d3027" stroke-width="1.5" fill="none" stroke-linecap="round"/>'}`,
  lady: (k) => `<circle cy="-24" r="10" fill="${k.f('#ffe0cc')}"${k.s}/><circle cy="-36" r="6" fill="${k.f('#9a9a9a')}"${k.s}/><path d="M-10-28 Q0-36 10-28" fill="${k.f('#9a9a9a')}"${k.s}/>
    <path d="M-12-12 L12-12 L15 22 L-15 22Z" fill="${k.f('#d9b3e6')}"${k.s}/><path d="M-6 22 L-6 34 M6 22 L6 34" ${k.ln(3)}/>
    ${k.ink ? '' : '<path d="M-6-24 h3 M3-24 h3" stroke="#3d3027" stroke-width="1.5"/><path d="M-3-19 Q0-16 3-19" stroke="#3d3027" stroke-width="1.5" fill="none"/>'}`,
  man: (k) => `<circle cy="-24" r="10" fill="${k.f('#ffe0cc')}"${k.s}/><path d="M-10-27 Q0-37 10-27Z" fill="${k.f('#3d3027')}"${k.s}/>
    <path d="M-13-12 L13-12 L13 14 L-13 14Z" fill="${k.f('#ffffff')}"${k.s}/><path d="M-9 0 h18" ${k.ln(2)}/><path d="M-6 14 L-6 34 M6 14 L6 34" ${k.ln(4)}/>
    ${k.ink ? '' : '<circle cx="-4" cy="-24" r="1.4" fill="#3d3027"/><circle cx="4" cy="-24" r="1.4" fill="#3d3027"/>'}`,
  bigman: (k) => `<circle cy="-32" r="11" fill="${k.f('#ffe0cc')}"${k.s}/><path d="M-11-35 Q0-46 11-35Z" fill="${k.f('#3d3027')}"${k.s}/>
    <path d="M-22-19 L22-19 L19 18 L-19 18Z" fill="${k.f('#8fa3b8')}"${k.s}/><path d="M-9 18 L-9 36 M9 18 L9 36" ${k.ln(6)}/>
    ${k.ink ? '' : '<path d="M-6-34 l4 2 M6-34 l-4 2" stroke="#3d3027" stroke-width="2"/><path d="M-4-26 h8" stroke="#3d3027" stroke-width="2"/>'}`,
  oldman: (k) => `<circle cy="-22" r="10" fill="${k.f('#ffe0cc')}"${k.s}/><path d="M-6-14 Q0-4 6-14Z" fill="${k.f('#ffffff', true)}"${k.s}/>
    <path d="M-12-10 L12-10 L14 16 L-14 16Z" fill="${k.f('#c9b48a')}"${k.s}/><path d="M-6 16 L-6 34 M6 16 L6 34" ${k.ln(4)}/><path d="M16-4 L20 34" ${k.ln(2)}/>
    ${k.ink ? '' : '<path d="M-6-24 h3 M3-24 h3" stroke="#3d3027" stroke-width="1.5"/>'}`,
  // Baibai jest biały także w stylu tuszu (jasna sylwetka zamiast czarnej).
  cat: (k) => { const w = k.ink ? '#ece6d6' : '#ffffff'; return `<ellipse cx="0" cy="6" rx="16" ry="11" fill="${w}"${k.s}/><circle cx="12" cy="-8" r="9" fill="${w}"${k.s}/>
    <path d="M6-14 L7-23 L12-16 M14-16 L19-23 L19-13" fill="${w}"${k.s}/><path d="M-15 8 Q-28 4-22-10" fill="none" stroke="${k.ink ? w : LINE.line}" stroke-width="${k.ink ? 4 : 3}" stroke-linecap="round"/>
    ${k.ink ? '<circle cx="9" cy="-9" r="1.7" fill="#2a3436"/><circle cx="15" cy="-9" r="1.7" fill="#2a3436"/><path d="M11.5-5 l1 1 l1-1" stroke="#c98a8a" stroke-width="1.2" fill="none"/>' : '<path d="M8-9 q1.5-2 3 0 M13-9 q1.5-2 3 0" stroke="#3d3027" stroke-width="1.4" fill="none"/>'}`; },
  dragon: (k) => `<path d="M-40 18 Q-30-10-8 0 Q10 10 18-10 Q24-24 36-22" fill="none" stroke="${k.ink ? INK.sil : LINE.line}" stroke-width="13" stroke-linecap="round"/>
    <path d="M-40 18 Q-30-10-8 0 Q10 10 18-10 Q24-24 36-22" fill="none" stroke="${k.ink ? INK.sil : '#9fe0a8'}" stroke-width="${k.ink ? 12 : 9}" stroke-linecap="round"/>
    <ellipse cx="40" cy="-24" rx="13" ry="9" fill="${k.f('#9fe0a8')}"${k.s}/><path d="M36-31 L32-42 M44-31 L46-42" ${k.ln(2)}/><circle cx="44" cy="-26" r="2" fill="${k.ink ? INK.acc : '#3d3027'}"/>
    <path d="M-20 0 L-24-10 L-14-4 L-12-14 L-4-4" fill="${k.f('#f5b3a8', true)}"${k.s}/><path d="M52-22 Q60-20 64-26" ${k.ln(1.5)}/>`,
  deer: (k) => `<ellipse cx="0" cy="2" rx="17" ry="10" fill="${k.f('#e7b98a')}"${k.s}/><path d="M-10 10 L-12 30 M-3 10 L-3 30 M6 10 L7 30 M13 8 L15 30" ${k.ln(2.5)}/>
    <path d="M12-4 L18-20" ${k.ln(5)}/><ellipse cx="22" cy="-22" rx="8" ry="6" fill="${k.f('#e7b98a')}"${k.s}/>
    <path d="M18-27 L14-40 L10-46 M14-40 L20-46 M24-27 L28-40 L34-44 M28-40 L26-48" ${k.ink ? `stroke="${INK.acc2}" stroke-width="2.5" fill="none" stroke-linecap="round"` : k.ln(2)}/>
    <circle cx="24" cy="-23" r="1.5" fill="${k.ink ? INK.acc : '#3d3027'}"/>${k.ink ? '' : '<circle cx="-6" cy="0" r="2" fill="#fff"/><circle cx="4" cy="-2" r="2" fill="#fff"/>'}`,
  horse: (k) => `<ellipse cx="0" cy="0" rx="20" ry="11" fill="${k.f('#c9a37a')}"${k.s}/><path d="M-14 8 L-14 30 M-6 8 L-6 30 M8 8 L8 30 M15 8 L15 30" ${k.ln(3)}/>
    <path d="M14-4 L24-22 L32-18 L24-2Z" fill="${k.f('#c9a37a')}"${k.s}/><path d="M-20-2 Q-30 4-28 14" ${k.ln(3)}/><path d="M16-10 L22-24" stroke="${k.ink ? INK.acc2 : '#5b4a3a'}" stroke-width="3"/>`,
  fish: (k) => `<path d="M-14 0 Q0-10 12 0 Q0 10-14 0Z" fill="${k.f('#9cc4f0', true)}"${k.s}/><path d="M12 0 L20-7 L20 7Z" fill="${k.f('#9cc4f0', true)}"${k.s}/>`,
  shirt: (k) => `<path d="M-14-14 L-6-18 Q0-14 6-18 L14-14 L18-4 L11-1 L11 16 L-11 16 L-11-1 L-18-4Z" fill="${k.f('#ffffff', true)}"${k.s}/>`,
  bed: (k) => `<rect x="-40" y="-6" width="80" height="18" rx="3" fill="${k.f('#fff8ee')}"${k.s}/><rect x="-40" y="-22" width="8" height="42" fill="${k.f('#c9a37a')}"${k.s}/><rect x="32" y="-8" width="8" height="28" fill="${k.f('#c9a37a')}"${k.s}/><rect x="-30" y="-14" width="18" height="9" rx="4" fill="${k.f('#ffffff')}"${k.s}/>`,
  house: (k) => `<path d="M-46-10 L0-38 L46-10Z" fill="${k.f('#f5b3a8')}"${k.s}/><path d="M-52-9 Q-46-16-40-11 M40-11 Q46-16 52-9" ${k.ln(2)}/><rect x="-38" y="-10" width="76" height="48" fill="${k.f('#fff8ee')}"${k.s}/>
    <rect x="-8" y="8" width="16" height="30" fill="${k.f('#ffe3a3', true)}"${k.s}/><rect x="16" y="0" width="14" height="12" fill="${k.f('#cde7f5', true)}"${k.s}/>`,
  shop: (k) => `<rect x="-40" y="-26" width="80" height="62" fill="${k.f('#fff8ee')}"${k.s}/><path d="M-44-26 L44-26 L40-38 L-40-38Z" fill="${k.f('#f29b9b')}"${k.s}/>
    <rect x="-30" y="-14" width="26" height="22" fill="${k.f('#cde7f5', true)}"${k.s}/><rect x="8" y="-6" width="20" height="42" fill="${k.f('#ffe3a3', true)}"${k.s}/>`,
  tree: (k) => `<rect x="-4" y="0" width="8" height="40" fill="${k.f('#8a6a45')}"${k.s}/><circle cx="0" cy="-14" r="24" fill="${k.f('#9fd3a7')}"${k.s}/><circle cx="-16" cy="-2" r="14" fill="${k.f('#9fd3a7')}"${k.s}/><circle cx="16" cy="-2" r="14" fill="${k.f('#9fd3a7')}"${k.s}/>`,
  moon: (k) => `<circle r="20" fill="${k.ink ? INK.acc : '#ffe3a3'}"${k.ink ? '' : k.s}/>${k.ink ? `<circle r="28" fill="none" stroke="${INK.acc}" stroke-opacity=".3" stroke-width="2"/>` : ''}`,
  bag: (k) => `<path d="M-18-10 L18-10 L22 16 L-22 16Z" fill="${k.f('#f2c9a0')}"${k.s}/><path d="M-9-10 Q-9-22 0-22 Q9-22 9-10" ${k.ln(2)}/>`,
  phone: (k) => `<rect x="-8" y="-14" width="16" height="28" rx="3" fill="${k.f('#3d3027')}"${k.s}/><rect x="-5" y="-10" width="10" height="18" fill="${k.ink ? INK.acc : '#cde7f5'}"/>
    <path d="M12-10 q4 4 0 8 M16-13 q7 7 0 14" ${k.ink ? `stroke="${INK.acc}" stroke-width="1.5" fill="none"` : k.ln(1.5)}/>`,
  table: (k) => `<rect x="-36" y="-6" width="72" height="7" rx="2" fill="${k.f('#c9a37a')}"${k.s}/><path d="M-28 1 L-28 26 M28 1 L28 26" ${k.ln(3)}/>`,
  cup: (k) => `<path d="M-9-8 L9-8 L7 10 L-7 10Z" fill="${k.f('#ffffff', true)}"${k.s}/><path d="M9-4 q7 0 6 6 q-1 4-7 3" ${k.ln(2)}/><path d="M-3-12 q2-4 0-8 M3-12 q2-4 0-8" ${k.ink ? `stroke="${INK.acc}" stroke-width="1.5" fill="none"` : k.ln(1.5)}/>`,
  bowl: (k) => `<path d="M-18-4 L18-4 Q16 14 0 14 Q-16 14-18-4Z" fill="${k.f('#ffffff', true)}"${k.s}/><path d="M-10-8 q4-6 8 0 q4-6 8 0" ${k.ink ? `stroke="${INK.acc}" stroke-width="1.5" fill="none"` : k.ln(1.5)}/><path d="M6-16 L22-6 M10-18 L24-9" ${k.ln(1.5)}/>`,
  apple: (k) => `<circle r="10" fill="${k.f('#f29b9b', true)}"${k.s}/><path d="M0-10 L2-16" ${k.ln(2)}/><path d="M2-15 q6-4 8 1 q-6 2-8-1Z" fill="${k.f('#9fd3a7')}"${k.s}/>`,
  clock: (k) => `<circle r="16" fill="${k.f('#fff8ee', true)}"${k.s}/><path d="M0 0 L0-10 M0 0 L7 3" stroke="${k.ink ? INK.sil : '#5b4a3a'}" stroke-width="2" stroke-linecap="round"/>`,
  heart: (k) => `<path d="M0 10 C-18-2-12-18 0-8 C12-18 18-2 0 10Z" fill="${k.ink ? INK.acc : '#f29b9b'}"${k.ink ? '' : k.s}/>`,
  splash: (k) => `<path d="M-14 0 q-6-10 2-14 q4 8 8 2 q2-10 10-6 q-2 8 6 10 q-4 8-12 6 q-8 6-14 2Z" fill="${k.ink ? INK.acc2 : '#e7c48a'}" fill-opacity=".85"/>`,
  zzz: (k) => `<text x="0" y="0" font-family="sans-serif" font-weight="700" font-size="16" fill="${k.ink ? INK.acc : '#5b4a3a'}">z</text><text x="10" y="-12" font-family="sans-serif" font-weight="700" font-size="20" fill="${k.ink ? INK.acc : '#5b4a3a'}">Z</text>`,
  notes: (k) => `<path d="M-6 4 L-6-14 L6-18 L6 0" ${k.ink ? `stroke="${INK.acc}" stroke-width="2" fill="none"` : k.ln(2)}/><circle cx="-9" cy="4" r="3.5" fill="${k.ink ? INK.acc : '#5b4a3a'}"/><circle cx="3" cy="0" r="3.5" fill="${k.ink ? INK.acc : '#5b4a3a'}"/>
    <path d="M18-10 L18-26" ${k.ink ? `stroke="${INK.acc}" stroke-width="2"` : k.ln(2)}/><circle cx="15" cy="-10" r="3.5" fill="${k.ink ? INK.acc : '#5b4a3a'}"/>`,
  tones: (k) => { const c = k.ink ? INK.acc : '#5b4a3a'; return `<g fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"><path d="M-70-10 h26"/><path d="M-30 0 L-8-16"/><path d="M6-8 Q14 6 22-4 Q26-12 30-14"/><path d="M44-16 L68 4"/></g>
    <g font-family="sans-serif" font-size="11" fill="${c}"><text x="-62" y="12">1</text><text x="-22" y="12">2</text><text x="14" y="12">3</text><text x="54" y="12">4</text></g>`; },
  plane: (k) => `<path d="M-30 0 L24-4 Q34-4 34 0 Q34 4 24 4 Z" fill="${k.f('#ffffff', true)}"${k.s}/><path d="M-4 0 L-14-16 L-6-16 L10 0 M-4 2 L-14 16 L-6 16 L10 2 M-26 0 L-32-10 L-26-10 L-20 0" fill="${k.f('#cde7f5', true)}"${k.s}/>`,
  car: (k) => `<path d="M-40 6 L-36-8 L-20-10 L-10-24 L16-24 L26-10 L40-6 L40 10 L-40 10Z" fill="${k.f('#ffe08a')}"${k.s}/><rect x="-6" y="-31" width="14" height="7" fill="${k.f('#ffffff', true)}"${k.s}/>
    <path d="M-8-20 L14-20 L20-10 L-16-10Z" fill="${k.f('#cde7f5', true)}"${k.s}/><circle cx="-24" cy="12" r="8" fill="${k.f('#3d3027')}"${k.s}/><circle cx="24" cy="12" r="8" fill="${k.f('#3d3027')}"${k.s}/>`,
  bus: (k) => `<rect x="-44" y="-26" width="88" height="44" rx="6" fill="${k.f('#9fd3c7')}"${k.s}/><rect x="-38" y="-20" width="20" height="14" fill="${k.f('#cde7f5', true)}"${k.s}/><rect x="-12" y="-20" width="20" height="14" fill="${k.f('#cde7f5', true)}"${k.s}/><rect x="14" y="-20" width="20" height="14" fill="${k.f('#cde7f5', true)}"${k.s}/>
    <circle cx="-26" cy="20" r="8" fill="${k.f('#3d3027')}"${k.s}/><circle cx="26" cy="20" r="8" fill="${k.f('#3d3027')}"${k.s}/>`,
  train: (k) => `<rect x="-70" y="-24" width="140" height="40" rx="8" fill="${k.f('#cfcfcf')}"${k.s}/><rect x="-70" y="4" width="140" height="6" fill="${k.f('#e24b4a', true)}"/>
    ${[-56, -30, -4, 22, 48].map((x) => `<rect x="${x}" y="-16" width="16" height="14" rx="2" fill="${k.f('#cde7f5', true)}"${k.s}/>`).join('')}`,
  menu: (k) => `<rect x="-16" y="-20" width="32" height="40" rx="2" fill="${k.f('#fff8ee', true)}"${k.s}/>${[-12, -4, 4, 12].map((y) => `<path d="M-10 ${y} h20" stroke="${k.ink ? INK.sil : '#5b4a3a'}" stroke-width="1.5" stroke-dasharray="3 2"/>`).join('')}`,
  gate: (k) => `<path d="M-70-6 L70-6 L60-22 L-60-22Z" fill="${k.f('#f29b9b')}"${k.s}/><path d="M-50-22 L50-22 L40-34 L-40-34Z" fill="${k.f('#f29b9b')}"${k.s}/>
    <rect x="-62" y="-6" width="124" height="44" fill="${k.f('#e57a6a')}"${k.s}/>${[-40, -14, 12, 38].map((x) => `<rect x="${x - 6}" y="12" width="14" height="26" rx="7" fill="${k.f('#3d3027')}"${k.s}/>`).join('')}
    <rect x="-8" y="-2" width="16" height="12" fill="${k.ink ? INK.acc : '#ffe3a3'}"/>`,
};

const BG = {
  ink: {
    night: '<rect width="320" height="180" fill="#1e292c"/><path d="M0 150 Q60 120 120 140 Q190 112 250 136 Q290 124 320 132 L320 180 L0 180Z" fill="#33403f"/>',
    day: '<rect width="320" height="180" fill="#3a4643"/><circle cx="262" cy="42" r="18" fill="#c9b27a" fill-opacity=".55"/><path d="M0 150 Q70 128 140 144 Q220 120 320 140 L320 180 L0 180Z" fill="#2a3533"/>',
    room: '<rect width="320" height="180" fill="#34403f"/><rect y="150" width="320" height="30" fill="#252f2f"/><rect x="230" y="30" width="54" height="44" fill="#2a3436" stroke="#e8c77a" stroke-opacity=".35"/>',
    cafe: '<rect width="320" height="180" fill="#3d322b"/><rect y="150" width="320" height="30" fill="#2a221d"/><circle cx="60" cy="34" r="9" fill="#e8c77a" fill-opacity=".7"/><circle cx="260" cy="34" r="9" fill="#e8c77a" fill-opacity=".7"/>',
    mount: '<rect width="320" height="180" fill="#151c1e"/><path d="M0 140 L50 70 L90 120 L150 50 L210 120 L250 80 L320 140 L320 180 L0 180Z" fill="#232c2e"/><path d="M0 160 Q80 140 160 156 Q240 140 320 156 L320 180 L0 180Z" fill="#0f1415"/>',
    rain: '<rect width="320" height="180" fill="#121719"/><path d="M0 150 L60 100 L110 140 L170 90 L240 140 L320 120 L320 180 L0 180Z" fill="#1e2628"/>' + Array.from({ length: 26 }, (_, i) => `<path d="M${(i * 37) % 320} ${(i * 53) % 150} l-4 12" stroke="#8fa3b8" stroke-opacity=".5" stroke-width="1.5"/>`).join(''),
  },
  line: {
    night: '<rect width="320" height="180" fill="#e9e4f2"/><rect y="152" width="320" height="28" fill="#d6cfe6"/>' + [[30, 30], [80, 50], [140, 22], [200, 44], [300, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#5b4a3a"/>`).join(''),
    day: '<rect width="320" height="180" fill="#eef6f2"/><circle cx="270" cy="38" r="16" fill="#ffe3a3" stroke="#5b4a3a" stroke-width="2"/><path d="M40 40 q10-10 20 0 q10-8 18 2 h-38Z" fill="#fff" stroke="#5b4a3a" stroke-width="2"/><rect y="152" width="320" height="28" fill="#cfe8d6"/>',
    room: '<rect width="320" height="180" fill="#f6efe3"/><rect y="152" width="320" height="28" fill="#ead9c0"/><rect x="232" y="28" width="54" height="42" fill="#cde7f5" stroke="#5b4a3a" stroke-width="2"/><path d="M259 28 v42 M232 49 h54" stroke="#5b4a3a" stroke-width="2"/>',
    cafe: '<rect width="320" height="180" fill="#f7ebe0"/><rect y="152" width="320" height="28" fill="#e8d2bd"/><path d="M60 0 v24 M260 0 v24" stroke="#5b4a3a" stroke-width="2"/><circle cx="60" cy="30" r="8" fill="#ffe3a3" stroke="#5b4a3a" stroke-width="2"/><circle cx="260" cy="30" r="8" fill="#ffe3a3" stroke="#5b4a3a" stroke-width="2"/>',
    mount: '<rect width="320" height="180" fill="#eef3f7"/><path d="M0 140 L50 70 L90 120 L150 50 L210 120 L250 80 L320 140 L320 180 L0 180Z" fill="#d7e6dc" stroke="#5b4a3a" stroke-width="2"/>',
    rain: '<rect width="320" height="180" fill="#e3e8ee"/><rect y="152" width="320" height="28" fill="#cfd8e2"/>' + Array.from({ length: 22 }, (_, i) => `<path d="M${(i * 37) % 320} ${(i * 53) % 150} l-4 12" stroke="#7d96b0" stroke-width="2" stroke-linecap="round"/>`).join(''),
  },
};

export function sceneSVG(sc, style = 'line', label = '') {
  if (!sc) return '';
  const P = style === 'ink' ? INK : LINE;
  const k = mk(P);
  const bg = (BG[style] || BG.line)[sc.bg] || '';
  const items = (sc.it || []).map(([n, x, y, s = 1, flip = 0, v]) => {
    const draw = EL[n];
    return draw ? `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${draw(k, v)}</g>` : '';
  }).join('');
  return `<svg class="bk-art" viewBox="0 0 320 180" role="img" aria-label="${label.replace(/"/g, '')}" preserveAspectRatio="xMidYMid slice">${bg}${items}</svg>`;
}
