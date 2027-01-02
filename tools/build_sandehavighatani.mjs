/* පොත්ගුල: සන්දේහවිඝාතනී සන්නය (1936) → data/23_pothgula/sandehavighatani.bin, index.json
   මූලාශ්‍රය: ඇප් එකේ හිමිකරු 2027-01-02 එවූ «මහාරූපසිද්ධි සන්දේහවිඝාතනී අවසන් සංස්කරණය» (.docx.txt). එය පෙර තිබූ පුස්තකාල පිටපත වෙනුවටය; එහි උපසර්ග පද, රූ. 295 හා 308 කොටස්වල ඡේද අඩු වී, වෙනත් ඡේද දෙවරක් තිබුණි.
   භාවිතය: node tools/build_sandehavighatani.mjs <ගොනුව.txt>   (tools/build_pothgula.py ධාවනය කළ පසු නැවත ධාවනය කරන්න)
   පොතේ පාඨය වෙනස් නොකරයි. ගොනුවේ # මාතෘකා අනුව කොටස්; පාදසටහන් අංක කොටස අනුව 1 සිට; සූත්‍ර මාතෘකාවට ඇප් එකේ සූත්‍ර පාඨය, ඊට යටින් පිටපතේ පාඨය අංකය සමඟ.
   ගොනුවේ ඇති, පොතේ කොටසක් නොවන මේවා නොගනී: පටුන, වර්ණ සංකේත, අංක-සැසඳුම් සටහන, සංශෝධන සටහන. */
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import crypto from 'crypto'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'data/23_pothgula'), ID = 'sandehavighatani';
const RAW = fs.readFileSync(process.argv[2], 'utf8'), SHA = 'cf7a4bf51a3344eee35e72ba7cd1b5eb5921c36d424562524d0b5e76c2e84052';
if (crypto.createHash('sha256').update(RAW).digest('hex') !== SHA) throw new Error('වෙනත් ගොනුවකි: සීමා නැවත පරීක්ෂා කර SHA වෙනස් කරන්න');
const D = createRequire(import.meta.url)(path.join(ROOT, 'api/_lib/data.js')), L = RAW.split(/\r?\n/);
// හිමිකරුගේ තීරණය (2027-01-02): «අපි» සන්නය මැදට මාරු වී තිබූ «උප» පාළි කොටස නියම තැනට. වචන වෙනස් නැත; අදාළ පාදසටහන අගට ඒ බව.
{
    const A = 'උපගමනෙ නිසින්නං වා', Z = 'සාදිස්සෙ උපමානං, උපමා ', T = 'අධිකෙ උප ඛාරියං දොණො-', N = '[^913]: ', one = f => { const r = L.map((l, i) => (f(l) ? i : -1)).filter(i => i >= 0); if (r.length !== 1) throw new Error('මාරු තැන ' + r); return r[0]; };
    const i = one(l => l.startsWith('**සම්භාවනාය**') && l.includes(A)), j = one(l => l.startsWith(T)), a = L[i].indexOf(A), z = L[i].indexOf(Z, a) + Z.length; if (z < a + Z.length || j < i) throw new Error('මාරු සීමා');
    const move = L[i].slice(a, z); L[i] = L[i].slice(0, a) + L[i].slice(z); L[j] = move.trim() + '-' + L[j];
    L[one(l => l.startsWith(N))] += ' (ඇප් එකේ සටහන: «උපගමනෙ … උපමා» කොටස පිටපතේ තිබුණේ «අපි» සන්නය මැදය; එය මෙතැනට ගෙන ඇත.)';
}
const names = new Map(D.load().suttas.filter(e => e.id.startsWith('sutta:')).map(e => [String(e.n), e.name.replace(/\[\]\([^)]*\)/g, '').replace(/\u200c/g, '').replace(/[.\s]+$/, '')]));
const k = s => s.replace(/[^\u0d80-\u0dff]/g, ''), short = t => (t.length <= 90 ? t : (/^\S+\s+\S{70}/.test(t) ? t.slice(0, 80).replace(/[\u0d85-\u0dc6]?[\u0dca-\u0ddf\u200d]*$/, '') + '…' : t.slice(0, 90).replace(/\s+\S*$/, '') + ' …')), at = t => { const i = L.indexOf(t); if (i < 0 || L.indexOf(t, i + 1) >= 0) throw new Error(t); return i; };
const NOTE = new Map(L.map(l => l.match(/^\[\^(\d+)\]: (.*)$/)).filter(Boolean).map(m => [m[1], m[2].trim()])), used = [];
const S = [], sutta = {};
const fn = (s, x) => s.replace(/\[\^(\d+)\]/g, (a, n) => { if (!NOTE.has(n)) throw new Error('note ' + n); used.push(+n); x.f.push(`[${x.f.length + 1}] ${NOTE.get(n)}`); return `[${x.f.length}]`; });
// සංස්කරණ සටහන: වර්ණ සංකේත හා Word පටුනට පෙර කොටස
const e0 = at('# සංස්කරණ සටහන'); S.push({ lv: 1, t: 'සංස්කරණ සටහන', b: L.slice(e0 + 1, at('**වර්ණ සංකේත**')).filter(l => l.trim()), f: [] });
const b0 = at('# මුල් මුද්‍රණයේ ප්‍රස්තාවනාව'), b1 = at('# අංක-සැසඳුම් සටහන'); let x = null;
for (const l of L.slice(b0, b1)) {
    const h = l.match(/^(#+) (.*)$/); if (!l.trim()) continue;
    if (!h) { x.b.push(fn(l.trim(), x).replace(/\*\*(\s*)\*\*/g, '$1')); continue; }
    const m = h[1].length === 3 && h[2].match(/^(\d+)\. (.*)$/); if (h[1].length > 3 || h[1].length === 3 && !m) throw new Error(l);
    S.push(x = { lv: h[1].length, t: h[2].trim().replace(/\.$/, ''), b: [], f: [] }); if (!m) continue;
    const n = names.get(m[1]); if (!n || sutta[m[1]]) throw new Error('sutta ' + m[1]); x.t = `${m[1]}. ${n}`; sutta[m[1]] = S.length - 1; x.b.push(`(පිටපතේ සූත්‍ර පාඨය: ${fn(m[2].trim(), x)})`);
}
const B = S.map(x => [x.lv, x.t, x.b.join('\n') + (x.f.length ? `\n**පාදසටහන්**\n(සංස්කාරක සටහන් — පොතේ වචන නොවේ)\n${x.f.join('\n')}` : '')]);
// කිසිවක් නැති නොවූ බව: සූත්‍ර 1–329, සියලු පාදසටහන් පිළිවෙළින්, පාඨයේ අකුරු ගණන
if (Object.keys(sutta).length !== 329 || used.length !== NOTE.size || used.some((n, i) => n !== i + 1)) throw new Error(`සූත්‍ර ${Object.keys(sutta).length}, සටහන් ${used.length}/${NOTE.size}`);
const src = k(L.slice(b0, b1).filter(l => !/^#{1,2} /.test(l)).join('')).length, dst = k(S.slice(1).map(x => x.b.join('').replaceAll('(පිටපතේ සූත්‍ර පාඨය: ', '')).join('')).length; if (src !== dst) throw new Error(`අකුරු ${dst}/${src}`);
fs.writeFileSync(path.join(OUT, ID + '.bin'), zlib.gzipSync(JSON.stringify(B), { level: 9 }));
const F = path.join(OUT, 'index.json'), M = JSON.parse(fs.readFileSync(F, 'utf8')), old = M.books.find(b => b.id === ID), rec = { ...old, id: ID, title: 'සන්දේහවිඝාතනී — මහාරූපසිද්ධි සන්නය', author: 'බද්දේගම කීර්තිශ්‍රී ධම්මරතන හිමි (සංස්කරණය)', year: '1936', about: 'රූපසිද්ධි පාළිය හා පදගත සිංහල සන්නය: සන්ධි, නාම හා කාරක කාණ්ඩ (සූත්‍ර 1–329).', kind: 'grammar', n: B.length, toc: B.map(x => [x[0], short(x[1])]) };
if (old) M.books[M.books.indexOf(old)] = rec; else M.books.unshift(rec);
for (const [n, i] of Object.entries(sutta)) { const R = M.sutta[n] = M.sutta[n] || [], j = R.findIndex(x => x[0] === ID); if (j < 0) R.unshift([ID, i, 0]); else R[j] = [ID, i, 0]; }
fs.writeFileSync(F, JSON.stringify(M));
console.log(`කොටස් ${B.length}, සූත්‍ර ${Object.keys(sutta).length}, අකුරු ${dst}/${src}, සටහන් ${used.length}, විශාලම ${Math.max(...B.map(x => x[2].length))}, බයිට් ${fs.statSync(path.join(OUT, ID + '.bin')).size}, index ${fs.statSync(F).size}, සියලු සූත්‍ර ${Object.keys(M.sutta).length}`);
