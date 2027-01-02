/* පොත්ගුල: සන්දේහවිඝාතනී සන්නය (1936) → data/23_pothgula/sandehavighatani.bin, index.json
   මූලාශ්‍රය: බෞද්ධ ධර්ම පුස්තකාලයේ පිටපත, https://buddhistapps.vercel.app/books-data/sandehavighatani.json
   භාවිතය: node tools/build_sandehavighatani.mjs <sandehavighatani.json>   (tools/build_pothgula.py ධාවනය කළ පසු නැවත ධාවනය කරන්න)
   පොතේ පාඨය වෙනස් නොකරයි: කොටස් (1/4)… එකට එකතු කර සටහන් අංක නැවත යොදයි; සූත්‍ර මාතෘකාවට ඇප් එකේ සූත්‍ර පාඨය, වෙනස් නම් පිටපතේ පාඨයද දක්වයි. */
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'data/23_pothgula'), ID = 'sandehavighatani';
const D = createRequire(import.meta.url)(path.join(ROOT, 'api/_lib/data.js')), P = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).pages;
const names = new Map(D.load().suttas.filter(e => e.id.startsWith('sutta:')).map(e => [String(e.n), e.name.replace(/\[\]\([^)]*\)/g, '').replace(/\u200c/g, '').replace(/[.\s]+$/, '')]));
const k = s => s.replace(/[^\u0d80-\u0dff]/g, ''), short = t => (t.length <= 90 ? t : t.slice(0, 90).replace(/\s+\S*$/, '') + ' …');
const S = [], sutta = {}; let chap = '', prev = null;
for (const p of P) {
    const l = p.l.replace(/ \(\d+\/\d+\)$/, ''), m = l.match(/^සූත්‍රය (\d+)\. (.*)$/), top = (p.c || '').split(' › ')[0]; let x = prev && prev.l === l && prev.c === p.c ? prev : null;
    if (!x) {
        // කාණ්ඩයේ මාතෘකාව: තමන්ගේම පාඨයක් නැති (සන්ධි) කාණ්ඩයට හිස් කොටසක්
        if (/කාණ්ඩය/.test(top) && top !== chap && !S.some(s => s.t === top)) S.push({ lv: 1, t: top, b: [], f: [] }); if (/කාණ්ඩය/.test(top)) chap = top;
        x = { l, c: p.c, lv: m ? 3 : p.c ? 2 : 1, t: l, b: [], f: [] };
        if (m) { const n = names.get(m[1]); if (!n) throw new Error('sutta ' + m[1]); x.t = `${m[1]}. ${n}`; sutta[m[1]] = S.length; if (!/…$/.test(m[2]) && k(n) !== k(m[2])) x.b.push(`(පිටපතේ සූත්‍ර පාඨය: ${m[2]})`); }
        S.push(x); prev = x;
    }
    // අංකිත සටහන් පාඨයට; අංක නැති සටහන සූත්‍ර මාතෘකාව ගැනය
    const all = p.f || [], f = all.filter(t => /^\[\d+\] /.test(t)), off = x.k || 0; f.forEach((t, i) => { if (!t.startsWith(`[${i + 1}] `)) throw new Error('note ' + p.n); }); x.k = off + f.length;
    x.b.push(p.t.replace(/\[(\d+)\]/g, (a, n) => (+n <= f.length ? `[${+n + off}]` : a)).replace(/\*\*(\s*)\*\*/g, '$1')); f.forEach((t, i) => x.f.push(`[${off + i + 1}] ` + t.replace(/^\[\d+\] /, ''))); x.f.push(...all.filter(t => !f.includes(t)).map(t => 'සූත්‍ර පාඨය: ' + t));
}
const B = S.map(x => [x.lv, x.t, x.b.join('\n') + (x.f.length ? `\n**පාදසටහන්**\n(සංස්කාරක සටහන් — පොතේ වචන නොවේ)\n${x.f.join('\n')}` : '')]);
const src = k(P.map(p => p.t).join('')).length, dst = k(S.map(x => x.b.filter(t => !t.startsWith('(පිටපතේ සූත්‍ර පාඨය')).join('')).join('')).length; if (src !== dst) throw new Error(`අකුරු ${dst}/${src}`);
fs.writeFileSync(path.join(OUT, ID + '.bin'), zlib.gzipSync(JSON.stringify(B), { level: 9 }));
const F = path.join(OUT, 'index.json'), M = JSON.parse(fs.readFileSync(F, 'utf8')); M.books = M.books.filter(b => b.id !== ID);
M.books.unshift({ id: ID, title: 'සන්දේහවිඝාතනී — මහාරූපසිද්ධි සන්නය', author: 'බද්දේගම කීර්තිශ්‍රී ධම්මරතන හිමි (සංස්කරණය)', year: '1936', about: 'රූපසිද්ධි පාළිය හා පදගත සිංහල සන්නය: සන්ධි, නාම හා කාරක කාණ්ඩ (සූත්‍ර 1–329).', kind: 'grammar', n: B.length, toc: B.map(x => [x[0], short(x[1])]) });
for (const n of Object.keys(M.sutta)) { M.sutta[n] = M.sutta[n].filter(x => x[0] !== ID); if (!M.sutta[n].length) delete M.sutta[n]; }
for (const [n, i] of Object.entries(sutta)) (M.sutta[n] = M.sutta[n] || []).unshift([ID, i, 0]);
fs.writeFileSync(F, JSON.stringify(M));
console.log(`කොටස් ${B.length}, සූත්‍ර ${Object.keys(sutta).length}, අකුරු ${dst}/${src}, සටහන් ${S.reduce((a, x) => a + x.f.length, 0)}, විශාලම ${Math.max(...B.map(x => x[2].length))}, බයිට් ${fs.statSync(path.join(OUT, ID + '.bin')).size}, index ${fs.statSync(F).size}, සියලු සූත්‍ර ${Object.keys(M.sutta).length}`);
