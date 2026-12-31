// සිංහල ශබ්දාවලිය (ටී. කරුණාරත්න, 1883) .docx → data/26_sinhala_nama/nama.txt
// භාවිතය: unzip -p "<පොත>.docx" word/document.xml > document.xml && node tools/build_nama.mjs document.xml
// ශුද්ධිපත්‍රය අනුව වරනැගිල්ලට නොගත යුතු රූප (අලියන්…, වේයින්…) හා තෙම / තුමූ / තොමෝ නිපාත සහිත රූප අත්හරියි. සර්වනාම හා සංඛ්‍යා ඇතුළත් නොවේ.
import fs from 'node:fs';
const x = fs.readFileSync(process.argv[2], 'utf8'), un = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const text = p => { let s = ''; for (const q of p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:br[^>]*\/>/g)) s += q[1] !== undefined ? un(q[1]) : ' / '; return s.replace(/\[මුල් පිටුව [^\]]*\]/g, '').normalize('NFC').trim(); };
const paras = s => [...s.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(m => m[0]);
const blocks = []; for (const m of x.matchAll(/<w:tbl>[\s\S]*?<\/w:tbl>|<w:p[ >][\s\S]*?<\/w:p>/g)) {
    if (m[0].startsWith('<w:tbl>')) { blocks.push({ rows: [...m[0].matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)].map(r => [...r[0].matchAll(/<w:tc>[\s\S]*?<\/w:tc>/g)].map(c => paras(c[0]).map(text).filter(Boolean).join(' / '))) }); continue; }
    const h = (m[0].match(/<w:pStyle w:val="Heading(\d)"/) || [])[1], t = text(m[0]); if (t && !/w:val="TOC/.test(m[0])) blocks.push({ h: +h || 0, t });
}
const CASE = [['පෙ', 'nom'], ['කම්', 'acc'], ['කතු', 'instr'], ['කර', 'instr'], ['සප', 'dat'], ['අව', 'abl'], ['සබ', 'gen'], ['අද', 'loc'], ['අල', 'voc']], caseOf = s => (CASE.find(c => s.startsWith(c[0])) || [])[1];
const BAD = { 'අලි': /යන්|යනි/, 'වේ': /වේයින්|වේයිනි/ };
const P = []; let g = '', cur = null;
const words = s => s.replace(/["'“”‘’()]/g, ' ').split(/[,\s]+/).filter(w => /^[\u0d80-\u0dff\u200d]{2,}$/.test(w) && !/^(යනාදි.*|ශබ්ද.*|ආදි.*)$/.test(w));
for (const b of blocks) {
    if (b.h === 1 || b.h === 2) { g = /පුංලි/.test(b.t) ? 'p' : /ස්ත්‍රීලි/.test(b.t) ? 'i' : /අචේතන|නපුංසක/.test(b.t) ? 'a' : ''; cur = null; continue; }
    if (!g) continue;
    if (b.h === 3) { const n = b.t.split(/ ශබ්දය/)[0].trim(); cur = { n, g, c: {}, w: [] }; P.push(cur); continue; }
    if (!cur) continue;
    if (b.rows) { for (const r of b.rows) { const k = caseOf(r[0] || ''); if (!k) continue; const f = s => (s || '').split(' / ').map(v => v.replace(/[.,]$/, '').replace(/(\S)\s*(කෙරෙහි|කෙරෙන්|කෙරේ)$/, '$1 $2').trim()).filter(v => v && !/[A-Za-z]/.test(v) && !/(තෙම|තුමූ|තුමු|තොමෝ|විසින්|කෙරෙන්|කෙරේ)$/.test(v) && !(BAD[cur.n] && BAD[cur.n].test(v))); if (!cur.c[k]) cur.c[k] = [f(r[1]), f(r[2])]; } continue; }
    if (/^සංස්කාරක සටහන/.test(b.t) || !/මෙනි|මෙන්/.test(b.t) || /^සෙස්ස/.test(b.t)) continue;
    const m = b.t.match(/['"“‘]?([^\s'"“”‘’]+?)['"”’]?\s*ශබ්දය\s*මෙන[ි්]/) || b.t.match(/['"“‘]([^\s'"“”‘’]+)['"”’]?\s*ශබ්දය/), to = m && (P.filter(p => p.n === m[1]).find(p => p === cur) || P.find(p => p.n === m[1])) || cur;
    to.w.push(...words(b.t.split(/යනාදි|යාදිය/)[0].split(/ශබ්දය/)[0]).filter(w => w !== to.n));
}
const out = ['# සිංහල ශබ්දාවලිය හෙවත් සිංහල නාම වරනැගිල්ල — ටී. කරුණාරත්න, ලක්මිණිපහන මුද්‍රණාලය, කොළඹ 1883 (tools/build_nama.mjs මගින්; අතින් සංස්කරණය නොකරන්න)', '# = ශබ්දය ⇥ p පුං / i ස්ත්‍රී / a අචේතන;  විභක්තිය ⇥ එකවචන ⇥ බහුවචන;  + එලෙසම වරනැගෙන ශබ්ද'];
for (const p of P) { if (!Object.keys(p.c).length) continue; out.push(`=${p.n}\t${p.g}`); for (const [k, [s, q]] of Object.entries(p.c)) out.push(`${k}\t${s.join('/')}\t${q.join('/')}`); if (p.w.length) out.push('+' + [...new Set(p.w)].join(' ')); }
fs.mkdirSync('data/26_sinhala_nama', { recursive: true }); fs.writeFileSync('data/26_sinhala_nama/nama.txt', out.join('\n') + '\n');
console.log('ශබ්ද', out.filter(l => l[0] === '=').length, 'එලෙස', P.reduce((a, p) => a + new Set(p.w).size, 0));
