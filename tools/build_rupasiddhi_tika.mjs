/* පොත්ගුල: මහාරූපසිද්ධිටීකා → data/23_pothgula/rupasiddhi-tika.bin, index.json
   මූලාශ්‍රය: ඇප් එකේ හිමිකරු සැපයූ Word පිටපත. භාවිතය: node tools/build_rupasiddhi_tika.mjs <දිගහැරි docx හි word/document.xml>   (tools/build_pothgula.py ධාවනය කළ පසු නැවත)
   පොතේ පාඨය වෙනස් නොකරයි. Word පිටපතේ සූත්‍ර මාතෘකා නැති බැවින් කොටස් වෙන් කරන්නේ ඇප් එකේ සූත්‍රවලට දැනටමත් සම්බන්ධ කර ඇති මේ ටීකාවේම පාඨය (data/N_ කාණ්ඩ _tika.js) හා සැසඳීමෙනි.
   පිටු අග “*1 …” පාඨභේද ඒ ඒ කොටසේ පාදසටහන් වේ; යොමුව සොයාගත නොහැකි ඒවා තිබූ තැනම තබයි. */
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'data/23_pothgula'), ID = 'rupasiddhi-tika', FN = '\n**පාදසටහන්**\n';
const D = createRequire(import.meta.url)(path.join(ROOT, 'api/_lib/data.js')), si = s => s.replace(/[^\u0d80-\u0dff]/g, ''), short = t => (t.length <= 90 ? t : t.slice(0, 90).replace(/\s+\S*$/, '') + ' …');
const names = new Map(D.load().suttas.filter(e => e.id.startsWith('sutta:')).map(e => [+e.n, e.name.replace(/\[\]\([^)]*\)/g, '').replace(/\u200c/g, '').replace(/[.\s]+$/, '')]));
const un = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (a, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
/* ---------- Word → ඡේද ---------- */
const P = [...fs.readFileSync(process.argv[2], 'utf8').matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(([p]) => {
    const rs = []; for (const [r] of p.matchAll(/<w:r[ >][\s\S]*?<\/w:r>/g)) {
        let t = ''; for (const e of r.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br)\b[^>]*>/g)) t += e[1] !== undefined ? un(e[1]) : ' '; if (!t) continue;
        const b = /<w:b(?: w:val="(?:1|true)")?\/>/.test((r.match(/<w:rPr>[\s\S]*?<\/w:rPr>/) || [''])[0]), l = rs[rs.length - 1]; if (l && (l[0] === b || !t.trim())) l[1] += t; else rs.push([b, t]);
    }
    return { center: /<w:jc w:val="center"/.test(p), rs, t: rs.map(r => r[1]).join('').replace(/\s+/g, ' ').trim() };
}).filter(p => p.t);
/* ---------- “*1” පාඨභේද: යොමුව → සටහන ---------- */
const isN = p => /^\*\s?\d/.test(p.t), ents = t => [...t.matchAll(/\*\s?(\d+)\s*((?:(?!\*\s?\d)[\s\S])*)/g)].map(m => [m[1], m[2].trim()]); let from = 0, left = 0;
for (let i = 0; i < P.length; i++) {
    if (!isN(P[i])) continue; let j = i; while (P[j + 1] && isN(P[j + 1])) j++;
    const E = P.slice(i, j + 1).flatMap(p => ents(p.t)), R = []; for (let k = from; k < i; k++) P[k].t.replace(/\*\s?(\d+)/g, (a, n) => { R.push([k, n]); });
    if (new Set(E.map(e => e[0])).size === E.length && E.every(e => R.filter(r => r[1] === e[0]).length === 1)) { E.forEach(e => { const k = R.find(r => r[1] === e[0])[0]; (P[k].notes = P[k].notes || {})[e[0]] = e[1]; }); for (let k = i; k <= j; k++) P[k].drop = 1; } else { left += E.length; }
    i = j; from = j + 1;
}
/* ---------- කාණ්ඩ හා සූත්‍ර ---------- */
const KH = [['1_sandhi/sandhi', 'සන්ධිකණ්ඩ', 1, 59], ['2_nama/nama', 'නාමකණ්ඩ', 60, 282], ['3_karaka/karaka', 'කාරකකණ්ඩ', 283, 329], ['4_samasa/samasa', 'සමාසකණ්ඩ', 330, 360], ['5_taddhita/taddhita', 'තද්ධිතකණ්ඩ', 361, 423], ['6_akhyata/akhyata', 'ආඛ්‍යාතකණ්ඩ', 424, 544], ['7_kitaka/kitaka', 'කිතකකණ්ඩ', 545, 684]];
const grams = s => { const o = new Set(); for (let i = 0; i + 6 <= s.length; i++) o.add(s.slice(i, i + 6)); return o; };
const ends = P.map((p, i) => (p.center && /^ඉති රූපසිද්ධිටීකායං/.test(p.t) ? i : -1)).filter(i => i > 0); if (ends.length !== 7) throw new Error('කාණ්ඩ ' + ends.length);
const S = [], add = (lv, t) => { const x = { lv, t, b: [], f: [] }; S.push(x); return x; }; let a = 0, weak = 0, strong = 0;
KH.forEach(([file, kname], ki) => {
    const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'data', file + '_tika.js'), 'utf8'))(w); const T = Object.values(w)[0], hi = ki === 6 ? P.length : ends[ki] + 1, L = P.slice(a, hi).filter(p => !p.drop); a = hi;
    const N = [], G = []; for (const [s, l] of Object.entries(T)) { const t = l.filter(x => x.kind === 'tika').map(x => si(x.pali.replace(/<[^>]+>/g, ''))); if (t.length) { N.push(+s); G.push(t.map(grams)); } }
    // එක් එක් ඡේදය එක් එක් සූත්‍රයේ ටීකාවට සමාන ප්‍රමාණය; පොතේ පිළිවෙළ රැකෙන හොඳම බෙදීම (dynamic programming). 0 = කාණ්ඩයේ ආරම්භය
    const sim = L.map(p => { const g = [...grams(si(p.t))]; return [0, ...G.map(x => { const v = g.filter(q => x.some(y => y.has(q))).length / (g.length || 1); return v > 0.3 ? v * g.length : 0; })]; });
    const n = N.length + 1, back = []; let cur = new Array(n).fill(0).map((_, k) => (k ? -Infinity : 0));
    sim.forEach(r => { const nx = [], bk = []; let best = -Infinity, bi = 0; for (let k = 0; k < n; k++) { if (cur[k] >= best) { best = cur[k]; bi = k; } nx[k] = best + r[k]; bk[k] = bi; } back.push(bk); cur = nx; });
    let k = cur.indexOf(Math.max(...cur)); const at = []; for (let i = L.length - 1; i >= 0; i--) { at[i] = k; k = back[i][k]; }
    // ගැළපීමක් නැති ඡේද පෙර කොටසට
    for (let i = 0; i < L.length; i++) if (at[i] !== (i ? at[i - 1] : 0) && !sim[i][at[i]]) at[i] = i ? at[i - 1] : 0;
    let x = add(1, kname), last = 0, cut = ''; if (!ki) x = add(2, 'ආරම්භක ගාථා'); L.forEach((p, i) => {
        // පළමු සූත්‍රයේ ටීකාව, උපසර්ග හා නිපාත: ඇප් එකේ සූත්‍ර යටතේ නැති බැවින් පාඨයෙන්ම
        if (!ki && !at[i] && /අත්ථො අක්ඛරසඤ්ඤාතොති වාක්/.test(p.t)) { x = add(2, `1. ${names.get(1)}`); x.n = 1; } if (ki === 1 && cut) { x = add(2, cut); cut = ''; }
        if (at[i] !== last) { x = add(2, `${N[at[i] - 1]}. ${names.get(N[at[i] - 1])}`); x.n = N[at[i] - 1]; last = at[i]; } if (at[i] && sim[i][at[i]]) strong++; else weak++;
        let t = p.center && p.t.length < 60 ? `**${p.t}**` : p.rs.map(([b, s]) => (b ? s.split(/(\*\s?\d*)/).map(q => (q.trim() && !/^\*\s?\d*$/.test(q) ? q.replace(/^(\s*)([\s\S]*?)(\s*)$/, '$1**$2**$3') : q)).join('') : s)).join('').replace(/\s+/g, ' ').trim();
        if (ki === 1 && p.center) cut = /^විභත්තිප්පච්චයවිධානං නිට්ඨිතං/.test(p.t) ? 'උපසග්ගවිවරණං' : /^උපසග්ගවිවරණං/.test(p.t) ? 'නිපාතවිවරණං' : '';
        const no = p.notes || {}; t = t.replace(/\*\*|\*\s?(\d+)/g, (m, d) => { if (!d || !(d in no)) return m; x.f.push(no[d]); return `[${x.f.length}]`; }); x.b.push(t);
    });
});
const B = S.map(x => [x.lv, x.t, x.b.join('\n') + (x.f.length ? FN + x.f.map((t, i) => `[${i + 1}] ${t}`).join('\n') : '')]);
const src = si(P.map(p => p.t).join('')).length, dst = si(S.map(x => x.b.join('') + x.f.join('')).join('')).length; if (src !== dst) throw new Error(`අකුරු ${dst}/${src}`);
fs.writeFileSync(path.join(OUT, ID + '.bin'), zlib.gzipSync(JSON.stringify(B), { level: 9 }));
const F = path.join(OUT, 'index.json'), M = JSON.parse(fs.readFileSync(F, 'utf8')); M.books = M.books.filter(b => b.id !== ID);
M.books.splice(1, 0, { id: ID, title: 'මහාරූපසිද්ධිටීකා', author: 'බුද්ධප්‍රිය මහාස්ථවිර', year: '', about: 'රූපසිද්ධියේ පාළි ටීකාව සම්පූර්ණයෙන්: සන්ධියේ සිට කිතකය දක්වා කාණ්ඩ හතම, සූත්‍ර අනුව.', kind: 'grammar', n: B.length, toc: B.map(x => [x[0], short(x[1])]) });
for (const n of Object.keys(M.sutta)) { M.sutta[n] = M.sutta[n].filter(x => x[0] !== ID); if (!M.sutta[n].length) delete M.sutta[n]; }
// අනෙක් සූත්‍රවල මේ ටීකාව සූත්‍ර පිටුවේම ඇති බැවින් සම්බන්ධ කරන්නේ එහි නැති පළමු සූත්‍රය පමණි
const one = S.findIndex(x => x.n === 1); if (one < 0) throw new Error('sutta 1'); M.sutta[1].splice(1, 0, [ID, one, 0]);
fs.writeFileSync(F, JSON.stringify(M));
console.log(`කොටස් ${B.length} (සූත්‍ර ${S.filter(x => x.n).length}), අකුරු ${dst}/${src}, පාදසටහන් ${S.reduce((c, x) => c + x.f.length, 0)}, තැනම තැබූ ${left}, ඡේද ගැළපුණු ${strong} නොගැළපුණු ${weak}, විශාලම ${Math.max(...B.map(x => x[2].length))}, බයිට් ${fs.statSync(path.join(OUT, ID + '.bin')).size}`);
