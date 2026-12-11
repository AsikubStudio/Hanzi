// Generuje js/sentx.js z tools/sentx-*.tsv (zh \t pinyin \t pl). Zdania przykładowe do słów z tematów.
import fs from 'fs';
const rows = [];
for (const f of fs.readdirSync('tools').filter((f) => /^sentx-\d+\.tsv$/.test(f)).sort()) {
  for (const l of fs.readFileSync('tools/' + f, 'utf8').split('\n')) { if (!l.trim()) continue; const p = l.split('\t'); if (p.length !== 3) throw new Error(f + ': ' + l); rows.push(p.map((s) => s.trim())); }
}
fs.writeFileSync('js/sentx.js', `// Zdania przykładowe do słów z tematów (generowane: node tools/build-sentx.mjs). Tylko do kart słów,\n// nie trafiają do quizów zdaniowych (część jest wulgarna).\nexport const SENTX = ${JSON.stringify(rows).replace(/\],\[/g, '],\n  [')};\n`);
console.log(rows.length);
