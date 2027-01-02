/* පොත්ගුල: tipitaka.lk පුස්තකාලයේ Word පොත් 4 → data/23_pothgula/*.bin, හා එහි ඇති OCR PDF පොත් 22ක නාමාවලිය → index.json “scans”
   භාවිතය: node tools/build_tipitaka_lk.mjs <folder>   (folder/d190, d188, d201, d234 = දිගහැරි docx; tools/build_pothgula.py ධාවනය කළ පසු නැවත)
   පාඨය වෙනස් නොකරයි: ZWNJ (අකුරු වෙන් කර පෙන්වන නොපෙනෙන ලකුණ) ඉවත් කිරීමත්, FM Abhaya අකුරු යුනිකෝඩ් කිරීමත් පමණි. */
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'data/23_pothgula'), DIR = process.argv[2], URL_ = 'https://tipitaka.lk/library/';
const un = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (a, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
const si = s => s.replace(/[^\u0d80-\u0dff]/g, ''), short = t => (t.length <= 90 ? t : t.slice(0, 90).replace(/\s+\S*$/, '') + ' …');
/* ---------- FM Abhaya → යුනිකෝඩ්: මේ ගොනුවේ එන අකුරු පමණි; නොදන්නා අකුරක් ආවොත් නවතී ---------- */
const CON = { l: 'ක', L: 'ඛ', p: 'ච', ';': 'ත', ':': 'ථ', o: 'ද', O: 'ධ', k: 'න', m: 'ප', n: 'බ', N: 'භ', u: 'ම', h: 'ය', ',': 'ල', j: 'ව', Y: 'ශ', I: 'ෂ', i: 'ස', y: 'හ', U: 'ඹ', r: 'ර' };
const SPEC = { 'ÿ': 'දු', 'ï': 'ම්', 'ñ': 'මි', 'F': 'ත්' }, IND = { w: 'අ', W: 'උ', T: 'ඔ', t: 'එ', '´': 'ඕ' }, PUN = { $: '/', '}': '=', ' ': ' ' };
function fm(s) {
    let o = '', i = 0; while (i < s.length) {
        const c = s[i]; if (c === 'w' && s[i + 1] === 'd') { o += 'ආ'; i += 2; continue; } if (c === 't' && s[i + 1] === 'a') { o += 'ඒ'; i += 2; continue; } if (c === 'T' && s[i + 1] === 'j') { o += 'ඔ'; i++; continue; }
        if (c in IND) { o += IND[c]; i++; continue; } if (c in PUN) { o += PUN[c]; i++; continue; }
        let e = false; if (c === 'f') { e = true; i++; } const k = s[i]; let b = CON[k] || SPEC[k]; if (!b) throw new Error(`FM අකුර “${k}” — ${s}`); i++;
        if (s[i] === '%') { b += '්‍ර'; i++; } if (s[i] === 'H') { b += '්‍ය'; i++; }
        if (e) { if (s[i] === 'd') { i++; if (s[i] === 'a') { i++; b += 'ෝ'; } else b += 'ො'; } else if (s[i] === 'a') { i++; b += 'ේ'; } else b += 'ෙ'; }
        else { const V = { a: '්', d: 'ා', s: 'ි', S: 'ී', q: 'ු', '=': 'ු', e: 'ැ', D: 'ෘ' }; if (k === 'r' && s[i] === 'e') { b += 'ු'; i++; } else if (s[i] === '_') { i++; o = o + 'ර්'; if (s[i] === 'D') { b += 'ෘ'; i++; } } else if (V[s[i]] && !(k in SPEC)) { b += V[s[i]]; i++; } }
        if (s[i] === 'x') { b += 'ං'; i++; } o += b;
    } return o;
}
/* ---------- Word → ඡේද හා වගු ---------- */
const cellText = x => { const R = []; for (const [r] of x.matchAll(/<w:r[ >][\s\S]*?<\/w:r>/g)) { let t = ''; for (const e of r.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br)\b[^>]*>/g)) t += e[1] !== undefined ? un(e[1]).replace(/\u00a0/g, ' ') : ' '; if (!t) continue; const f = /w:ascii="FMAbhaya"/.test(r) && !/[\u0d80-\u0dff]/.test(t), l = R[R.length - 1]; if (l && l[0] === f) l[1] += t; else R.push([f, t]); } return R.map(([f, t]) => (f ? fm(t) : t)).join('').replace(/\u200c/g, '').replace(/\s+/g, ' ').trim(); };
const doc = id => [...fs.readFileSync(path.join(DIR, 'd' + id, 'word/document.xml'), 'utf8').matchAll(/<w:tbl>[\s\S]*?<\/w:tbl>|<w:p[ >][\s\S]*?<\/w:p>/g)].map(([s]) => (s.startsWith('<w:tbl>') ? { rows: [...s.matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)].map(([r]) => [...r.matchAll(/<w:tc>[\s\S]*?<\/w:tc>/g)].flatMap(([c]) => [cellText(c), ...new Array(+(c.match(/gridSpan w:val="(\d+)"/) || [0, 1])[1] - 1).fill('')])) } : { t: cellText(s), bold: /<w:b\/>/.test(s) })).filter(x => x.rows || x.t);
const raw = B => si(B.map(x => (x.rows ? x.rows.flat().join('') : x.t)).join('')).length, row = c => `| ${c.join(' | ')} |`, all = S => si(S.map(x => x[2]).join('')).length;
const M = JSON.parse(fs.readFileSync(path.join(OUT, 'index.json'), 'utf8')), made = [], src = id => URL_ + id;
function put(b, S, want, got) {
    if (want !== got) throw new Error(`${b.id} අකුරු ${got}/${want}`); if (S.some(x => !x[2])) S.forEach(x => { x[2] = x[2] || ''; });
    fs.writeFileSync(path.join(OUT, b.id + '.bin'), zlib.gzipSync(JSON.stringify(S), { level: 9 })); made.push({ ...b, n: S.length, toc: S.map(x => [x[0], short(x[1])]) }); console.log(b.id, 'කොටස්', S.length, 'අකුරු', got + '/' + want);
}
/* 1. කච්චායන සූත්‍රපාඨය: කප්පය → කණ්ඩය */
{
    const B = doc(190), S = []; let buf = [], kappa = null, head = [];
    const flush = () => { if (!buf.length) return; const n = buf.map(t => +(t.match(/^(\d+)/) || [])[1]).filter(Boolean), e = buf.find(t => /කණ්ඩො\.?$/.test(t)); S.push([2, `${e ? e.replace(/^ඉති\s+/, '').replace(/\.$/, '') : 'සමාප්තිය'}${n.length ? ` · ${n[0]}–${n[n.length - 1]}` : ''}`, buf.join('\n')]); buf = []; };
    for (const { t } of B) {
        const k = t.match(/^(?:කච්\.රූ\.සි\s*)?(\d)\.\s*(සන්ධි|නාම|කාරක|සමාස|තද්ධිත|ආඛ්‍යාති?|කිබ්බිධාන|උණාදිකප්ප)$/);
        if (k) { flush(); kappa = [1, `${k[1]}. ${k[2]}`, `**${t}**`]; if (head.length) { kappa[2] = head.join('\n') + '\n' + kappa[2]; head = []; } S.push(kappa); continue; }
        if (!kappa) { head.push(t); continue; }
        if (/නිට්ඨිතං\.?$/.test(t) && !buf.length) { S[S.length - 1][2] += '\n' + t; continue; }
        buf.push(t); if (/කණ්ඩො\.?$/.test(t)) flush();
    } flush();
    put({ id: 'kaccayana-suttapatha', title: 'කච්චායන සූත්‍රපාඨය', author: 'මහාකච්චායන හිමි', year: '', about: 'කච්චායන ව්‍යාකරණයේ සූත්‍ර, කප්ප හා කණ්ඩ අනුව. පළමු අංකය කච්චායන, දෙවැන්න රූපසිද්ධි සූත්‍ර අංකයයි.', kind: 'grammar', src: src(190) }, S, raw(B), all(S));
}
/* 2. කච්චායන සූත්‍ර අකාරාදිය: මුල් අකුර අනුව වගු */
{
    const B = doc(188), T = B.filter(x => x.rows).flatMap(x => x.rows), H = T[0], S = []; let last = '';
    for (const r of T.slice(1)) { const c = r[3].normalize('NFC')[0]; if (c !== last) { S.push([S.length ? 2 : 1, c, [row([H[3], H[0], H[1], H[2]])]]); last = c; } S[S.length - 1][2].push(row([r[3], r[0], r[1], r[2]])); }
    const extra = si(H.join('')).length * (S.length - 1); S.forEach(x => { x[2] = x[2].join('\n'); }); S.forEach(x => { x[0] = 2; });
    // එකම අකුර නැවත වෙනම එන්නේ නම් මූලයේ පිළිවෙළ එලෙසමය
    put({ id: 'kaccayana-sutta-akaradi', title: 'කච්චායන සූත්‍ර අකාරාදිය', author: '', year: '', about: 'කච්චායන සූත්‍ර අකාරාදි පිළිවෙළට; කච්චායන, රූපසිද්ධි හා බාලාවතාර සූත්‍ර අංක සමඟ. 0 = එම පොතේ නැත.', kind: 'grammar', src: src(188) }, S, raw(B), all(S) - extra);
}
/* 3. නිපාතත්ථසඞ්ගහො: එක් එක් නිපාතය කොටසකි */
{
    const B = doc(201), S = [[1, 'නිපාතත්ථසංගහො', []]]; let no = 0;
    for (const { t } of B.slice(0)) {
        const m = t.match(/^0?(\d{1,3})\s*(?=[අ-ෆ])(.+)$/); if (m && +m[1] === no + 1) { no++; S.push([2, `${no}. ${m[2].split(/\s*[-–=(]/)[0].trim()}`, [`**${t.replace(/\*/g, '')}**`]]); } else S[S.length - 1][2].push(t);
    }
    if (no !== 216) throw new Error('නිපාත ' + no); S.forEach(x => { x[2] = x[2].join('\n'); });
    put({ id: 'nipatatthasangaho', title: 'නිපාතත්ථසඞ්ගහො', author: '', year: '', about: 'නිපාත 216ක සිංහල අර්ථ, අටුවා, ටීකා හා ව්‍යාකරණ පොත්වලින් ගත් පාළි නිදසුන් සමඟ.', kind: 'grammar', src: src(201) }, S, raw(B), all(S));
}
/* 4. වරනැගීම්: වගු දෙකයි */
{
    const B = doc(234), T = B.filter(x => x.rows), ttl = ['ක්‍රියා වරනැගීම: පාළි හා සිංහල වාක්‍ය', 'සිංහල නාම වරනැගීම'], S = T.map((x, i) => [i ? 2 : 1, ttl[i] || `වගුව ${i + 1}`, x.rows.filter(r => r.some(Boolean)).map((r, j) => (!j && r.filter(Boolean).length === 1 ? `**${r.find(Boolean)}**` : row(r))).join('\n')]); S[0][0] = 2; if (T.length !== 2 || B.length !== 2) throw new Error('වගු');
    put({ id: 'varanegim-pali-sinhala', title: 'වරනැගීම් — පාළි හා සිංහල වාක්‍ය', author: '', year: '', about: '“පච” ධාතුවෙන් පාළි වාක්‍ය හා ඒවායේ සිංහල, පුරුෂ, වචන හා කාල අනුව; සිංහල නාම වරනැගීමේ වගුවද සමඟ.', kind: 'grammar', src: src(234) }, S, raw(B), all(S));
}
/* ---------- OCR PDF නාමාවලිය: [සම්ප්‍රදාය, නම, කර්තෘ, වර්ෂය, පිටු, MB, අංකය]. වර්ෂය හා පිටු ගණන tipitaka.lk හි සඳහන් පරිදි; නැති ඒවා හිස්ය ---------- */
const G = ['කච්චායන සම්ප්‍රදාය', 'මොග්ගල්ලායන සම්ප්‍රදාය', 'බාලාවතාර සම්ප්‍රදාය', 'ඡන්දස්, අලංකාර, ආඛ්‍යාත හා නිඝණ්ඩු'];
const SC = [
    [0, 'කච්චායනය ව්‍යාකරණය සහ හැඳින්වීම', 'මහාකච්චායන හිමි', '1995', 46, 29, 192], [0, 'කච්චායන සන්නය', 'හල්තොට ගිරිමානන්ද හිමි සහ අරියජෝති තිස්ස හිමි', '1914', 173, 89, 187], [0, 'කච්චායන භේදය (සන්න සහිත)', 'මහායස හිමි', '1907', 101, 90, 186],
    [0, 'කච්චායන නාමික රූපමාලා ආඛ්‍යාත රූපමාලා', 'රත්මලානේ ධර්මාරාම හිමි', '1949', 67, 12, 1744], [0, 'මුඛමත්තදීපනී (න්‍යාසය — කච්චායන වෘත්ති ටීකාව)', '', '1910', 670, 121, 229], [0, 'මුඛමත්තදීපනී සන්නය', 'විමලබුද්ධි හිමි', '', 526, 90, 1767],
    [1, 'මොග්ගල්ලාන පංචිකා', 'මොග්ගල්ලාන මහාසාමි', '1931', 492, 69, 230], [1, 'මොග්ගල්ලායන ව්‍යාකරණ සහ සන්ධිදීපනී', 'මොග්ගල්ලාන හිමි', '1890', 207, 25, 233], [1, 'මොග්ගල්ලාන පංචිකා ප්‍රදීපය', 'තොටගමුවේ ශ්‍රී රාහුල සංඝරාජ හිමි', '1896', 212, 67, 231],
    [1, 'පදසාධනය (සන්න සහිත)', 'පියදස්සි හිමි', '1905', 207, 73, 1694], [1, 'පදසාධනටීකා බුද්ධිප්පසාදනී', 'තොටගමුවේ ශ්‍රී රාහුල හිමි', '1908', 138, 102, 204],
    [2, 'බාලාවතාර ටීකා', 'හික්කඩුවේ සුමංගල හිමි', '1892', 339, 236, 987], [2, 'බාලාවතාර සන්නය — ගඩලාදෙණි', 'ගඩලාදෙණි', '', 207, 123, 220], [2, 'බාලාවතාර ව්‍යාඛ්‍යා — බාලාවබොධිනී', 'වැලිවිටියේ පේමරතන හිමි', '', 199, 72, 218], [2, 'බාලාවතාර සුගම සන්නය', '', '', 171, 22, 221],
    [3, 'වුත්තෝදය, සන්නය, විවරණය හා ටීකාව', 'සංඝරක්ඛිත හිමි', '1916', 88, 38, 238], [3, 'වුත්තොදය ලංකානන්ද ව්‍යාඛ්‍යාව', 'ලබුගම ලංකානන්ද හිමි (මූලය: සංඝරක්ඛිත හිමි)', '1936', 154, 29, 1766], [3, 'සුබෝධාලංකාරය', 'ලබුගම ලංකානන්ද හිමි (මූලය: සංඝරක්ඛිත හිමි)', '1947', 388, 54, 1747],
    [3, 'සුබොධාලඞ්කාර-ලඞ්කානන්ද ව්‍යාඛ්‍යා', 'ලබුගම ලංකානන්ද හිමි', '1937', 391, 95, 1721], [3, 'ආඛ්‍යාත නය දීපනිය', 'ගල්වෙහෙර අමරඤාණ හිමි', '1936', 137, 101, 182], [3, 'අභිධානප්පදීපිකා හෙවත් පාලිනිඝණ්ඩු', 'වස්කඩුවේ සුභූති හිමි', '1883', 381, 21, 180], [3, 'අභිධානප්පදීපිකා හෙවත් පාලිනිඝණ්ඩු', 'රඹුක්වැල්ලේ විපස්සි හිමි', '1997', 326, 43, 179]];
if (SC.length !== 22 || new Set(SC.map(x => x[6])).size !== 22) throw new Error('scans'); M.scans = SC.map(([g, title, author, year, pages, mb, n]) => ({ g: G[g], title, author, year, pages, mb, src: src(n) }));
const ids = new Set(made.map(b => b.id)); M.books = M.books.filter(b => !ids.has(b.id)); const at = M.books.findIndex(b => b.id === 'kaccayana-shadakara'), nr = () => M.books.findIndex(b => b.id === 'nipataratanakara') + 1; M.books.splice(at, 0, made[0], made[1]); M.books.splice(nr(), 0, made[2]); M.books.push(made[3]);
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(M)); console.log('පොත්', M.books.length, 'OCR', M.scans.length);
