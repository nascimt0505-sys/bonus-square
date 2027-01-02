/* Packs the word meanings into web/defs.js as two sorted lists of lines, which a phone can take in without building 129,000 objects.
   Usage: node tools/pack-defs.mjs meanings.json, where the file is {"defs":{"cat":["noun|a small…",…],…},"refs":{"cats":"cat|plural of cat",…}}.
   defs are words with their own meanings. refs are words explained through another one: "base|note".
   To get that file back from web/defs.js, for a correction: node tools/pack-defs.mjs --unpack > meanings.json */
import fs from 'node:fs';
const OUT = new URL('../web/defs.js', import.meta.url), KIND = { noun: 'n', verb: 'v', adj: 'a', adv: 'r' };
// Stand-ins, so that every character fits in one byte. A single wider one would double the memory the whole text takes.
const WIDE = ['…', '‘', '’', '—'], THIN = ['¦', '«', '»', '¬'], thin = s => WIDE.reduce((s, c, i) => s.replaceAll(c, THIN[i]), s), wide = s => THIN.reduce((s, c, i) => s.replaceAll(c, WIDE[i]), s);
const esc = s => thin(s).replace(/[\\`]|\$\{/g, '\\$&'), by = (a, b) => a[0] < b[0] ? -1 : 1;
const need = (ok, what) => { if (!ok) throw Error(what); };
if (process.argv[2] == '--unpack') {
  const w = {}; new Function('window', fs.readFileSync(OUT, 'utf8'))(w); const { notes, d, r } = w.DEFS, back = Object.fromEntries(Object.entries(KIND).map(x => x.reverse()));
  const rows = s => wide(s).split('\n').filter(Boolean).map(l => l.split('\t'));
  process.stdout.write(JSON.stringify({
    defs: Object.fromEntries(rows(d).map(([k, ...l]) => [k, l.map(x => { const i = x.indexOf('|'), p = x.slice(0, i); return (back[p] || p) + x.slice(i); })])),
    refs: Object.fromEntries(rows(r).map(([k, base, n]) => [k, base + '|' + (notes[n.charCodeAt(0) - 65] !== undefined && n.length == 1 ? notes[n.charCodeAt(0) - 65] : n).replace(/~$/, base)])) }));
} else {
  const { defs, refs } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  for (const [k, v] of [...Object.entries(defs), ...Object.entries(refs)]) need(/^[a-z]+$/.test(k) && [v].flat().every(x => !/[¦«»¬]/.test(x) && /^[\x20-\x7e\xa1-\xff]*$/.test(thin(x))), 'an unusual character: ' + k);
  for (const k in refs) need(!refs[k].includes('~'), 'has a ~: ' + k);
  const short = ([k, v]) => { const i = v.indexOf('|'), base = v.slice(0, i), n = v.slice(i + 1); return [k, base, n.endsWith(base) ? n.slice(0, -base.length) + '~' : n]; };
  const rs = Object.entries(refs).map(short), count = {}; rs.forEach(x => count[x[2]] = (count[x[2]] || 0) + 1);
  const notes = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 26).map(x => x[0]);
  const d = Object.entries(defs).sort(by).map(([k, l]) => [k, ...l.map(x => { const i = x.indexOf('|'); need(i >= 0, 'no kind: ' + k); const p = x.slice(0, i); return (KIND[p] || p) + x.slice(i); })].join('\t')).join('\n');
  const r = rs.sort(by).map(([k, base, n]) => { const i = notes.indexOf(n); need(i >= 0 || n.length > 1, 'note too short: ' + k); return [k, base, i < 0 ? n : String.fromCharCode(65 + i)].join('\t'); }).join('\n');
  fs.writeFileSync(OUT, `/* What words mean, made by tools/pack-defs.mjs and read by wordInfo() in app.js. Meanings from Open English WordNet (CC BY 4.0).\n   One word a line, in order. notes are the commonest endings of r, as A to Z; ~ stands for the other word, and ¦ « » ¬ for … ‘ ’ — */\nwindow.DEFS={notes:${JSON.stringify(notes)},\nd:\`${esc(d)}\n\`,\nr:\`${esc(r)}\n\`};\n`);
}
