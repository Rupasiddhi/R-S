/* පොත්ගුල: tipitaka.lk පුස්තකාලයේ Word පොත් 4 → data/23_pothgula/*.bin, හා එහි ඇති PDF පොත් 36ක නාමාවලිය හා ෆෝල්ඩර → index.json “scans”
   භාවිතය: node tools/build_tipitaka_lk.mjs <folder>   (folder/d190, d188, d201, d234 = දිගහැරි docx; folder/../pdf/<අංකය>.ocr = tipitaka.lk කියවනයේ OCR පෙළ; tools/build_pothgula.py ධාවනය කළ පසු නැවත)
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
/* ---------- ෆෝල්ඩර: පොත්ගුලේ මුල් පිටුවේ පොත් හා PDF වෙන් කරන ආකාරය. පොතක් වෙනත් ෆෝල්ඩරයකට ගෙන යාමට මෙහි වෙනස් කර නැවත ධාවනය කරන්න ---------- */
M.folders = [['rupa', 'රූපසිද්ධිය'], ['kac', 'කච්චායනය'], ['bal', 'බාලාවතාරය'], ['mog', 'මොග්ගල්ලායනය'], ['gram', 'සන්ධි, නිපාත, ආඛ්‍යාත හා වෙනත් ව්‍යාකරණ'], ['chan', 'ඡන්දස් හා අලංකාර'], ['learn', 'පාලි ඉගෙනුම හා වරනැගීම්'], ['dict', 'ශබ්දකෝෂ, නිඝණ්ඩු හා නිරුක්ති'], ['sanna', 'සන්න හා ව්‍යාඛ්‍යා']];
const FB = { rupa: ['sandehavighatani', 'rupasiddhi-tika'], kac: ['kaccayana-suttapatha', 'kaccayana-sutta-akaradi', 'kaccayana-shadakara', 'kaccayanavannana', 'kaccayana-suttaniddesa', 'kaccayanasara-sannaya', 'niruttisaramanjusa', 'nyasappadipa'], bal: ['tatvadipika', 'balavatara-puccha', 'okandapola-sannaya', 'balavatara-saratthasangaha', 'balavatara-suttavannana'], gram: ['nipataratanakara', 'nipatatthasangaho', 'saddasaratthajalini', 'saddaniti', 'balappabodhana-sannaya', 'balappabodhana-tika', 'pali-vyakarana-vivaranaya', 'pali-dhatupatha'], learn: ['sinhala-sabdavaliya', 'varanegim-pali-sinhala', 'palibhasavatarana-3', 'pali-gadya-padya-racana', 'pali-patha-paddhati-2', 'pali-bhashava-1-2-3'], dict: ['abhidhana-suci', 'abhidhana-vocabulary', 'amara-sabdavali', 'ekakkharakosa-sannaya'], sanna: ['padyavabodhini', 'vinayamahanissaya', 'padyamadhu-sannaya', 'abhidhammatthasangaha-sannaya'] };
/* ---------- PDF නාමාවලිය: [ෆෝල්ඩරය, නම, කර්තෘ, වර්ෂය, පිටු, MB, අංකය, OCR නැත්නම් 1]. වර්ෂය, පිටු හා ප්‍රමාණය tipitaka.lk හි සඳහන් පරිදි; නැති ඒවා හිස්ය ---------- */
const ids = new Set(made.map(b => b.id)), SC = [
    ['kac', 'කච්චායනය ව්‍යාකරණය සහ හැඳින්වීම', 'මහාකච්චායන හිමි', '1995', 46, 29, 192],
    ['kac', 'කච්චායන සන්නය', 'හල්තොට ගිරිමානන්ද හිමි සහ අරියජෝති තිස්ස හිමි', '1914', 173, 89, 187],
    ['kac', 'කච්චායන භේදය (සන්න සහිත)', 'මහායස හිමි', '1907', 101, 90, 186],
    ['kac', 'කච්චායන නාමික රූපමාලා ආඛ්‍යාත රූපමාලා', 'රත්මලානේ ධර්මාරාම හිමි', '1949', 67, 12, 1744],
    ['kac', 'මුඛමත්තදීපනී (න්‍යාසය — කච්චායන වෘත්ති ටීකාව)', '', '1910', 670, 121, 229],
    ['kac', 'මුඛමත්තදීපනී සන්නය', 'විමලබුද්ධි හිමි', '', 526, 90, 1767],
    ['kac', 'කච්චායන සූත්‍ර පාඨය — සන්න සහිත', 'මුල්ලේරියාවේ ගුණරතන හිමි', '1904', 206, 117, 189],
    ['kac', 'කච්චායනය ව්‍යාකරණය', 'කච්චායන හිමි', '1886', 146, 12, 193],
    ['kac', 'කච්චායන වුත්ති', 'කච්චායන හිමි, සංඝනන්දි හිමි', '1904', 148, 19, 846],
    ['kac', 'කච්චායනව්‍යාකරණං', 'කච්චායන හිමි', '1913', 142, 25, 1258],
    ['bal', 'බාලාවතාර ටීකා', 'හික්කඩුවේ සුමංගල හිමි', '1913', 339, 236, 987],
    ['bal', 'බාලාවතාර සන්නය — ගඩලාදෙණි', 'ගඩලාදෙණි', '', 207, 123, 220],
    ['bal', 'බාලාවතාර ව්‍යාඛ්‍යා — බාලාවබොධිනී', 'වැලිවිටියේ පේමරතන හිමි', '', 199, 72, 218],
    ['bal', 'බාලාවතාර සුගම සන්නය', '', '', 171, 22, 221],
    ['bal', 'බාලාවතාරො — සුබොධිකාය ටීකාය', 'හික්කඩුවේ ශ්‍රී සුමංගල හිමි', '1892', 346, 47, 1801],
    ['bal', 'බාලාවතාර ලියනසන්නය (ඔකඳපොල සන්නය)', 'ඔකඳපොල ධම්මජෝති හිමි', '1927', 140, 72, 1832],
    ['mog', 'මොග්ගල්ලාන පංචිකා', 'මොග්ගල්ලාන මහාසාමි', '1931', 492, 69, 230],
    ['mog', 'මොග්ගල්ලායන ව්‍යාකරණ සහ සන්ධිදීපනී', 'මොග්ගල්ලාන හිමි', '1890', 207, 25, 233],
    ['mog', 'මොග්ගල්ලාන පංචිකා ප්‍රදීපය', 'තොටගමුවේ ශ්‍රී රාහුල සංඝරාජ හිමි', '1896', 212, 67, 231],
    ['mog', 'පදසාධනය (සන්න සහිත)', 'පියදස්සි හිමි', '1905', 207, 73, 1694],
    ['mog', 'පදසාධනටීකා බුද්ධිප්පසාදනී', 'තොටගමුවේ ශ්‍රී රාහුල හිමි', '1908', 138, 102, 204],
    ['gram', 'ආඛ්‍යාත නය දීපනිය', 'ගල්වෙහෙර අමරඤාණ හිමි', '1936', 137, 101, 182],
    ['gram', 'පාලි ව්‍යාකරණ සමාලෝචනා', 'අඹන්පොළ ඥානවිමල හිමි', '1953', 113, 24, 206],
    ['gram', 'පාලි ව්‍යාකරණ විවරණය', 'මයිලෑවේ ශ්‍රී නිවාස හිමි', '1966', 306, 54, 1714],
    ['gram', 'සන්ධිදීපනී', 'යෝගියානේ නන්දාරාමතිස්ස හිමි', '1921', 100, 35, 1756],
    ['chan', 'වුත්තෝදය, සන්නය, විවරණය හා ටීකාව', 'සංඝරක්ඛිත හිමි', '1916', 88, 38, 238],
    ['chan', 'වුත්තොදය ලංකානන්ද ව්‍යාඛ්‍යාව', 'ලබුගම ලංකානන්ද හිමි (මූලය: සංඝරක්ඛිත හිමි)', '1936', 154, 29, 1766],
    ['chan', 'සුබෝධාලංකාරය', 'ලබුගම ලංකානන්ද හිමි (මූලය: සංඝරක්ඛිත හිමි)', '1947', 388, 54, 1747],
    ['chan', 'සුබොධාලඞ්කාර-ලඞ්කානන්ද ව්‍යාඛ්‍යා', 'ලබුගම ලංකානන්ද හිමි', '1937', 391, 95, 1721],
    ['chan', 'වෘත්තමාලාව', 'වැලිවිට සරණංකර හිමි', '1878', 33, 3.6, 1765],
    ['chan', 'වෘත්ත මාලාඛ්‍යාව (සංස්කෘත)', '', '', 11, 5.2, 1982],
    ['learn', 'පාලිභාෂාවතරණය 2', 'පොල්වත්තේ බුද්ධදත්ත හිමි', '1959', 238, 2, 166, 1],
    ['learn', 'පාලිභාෂාවතරණය 3', 'පොල්වත්තේ බුද්ධදත්ත හිමි', '', 231, 2.3, 168, 1],
    ['dict', 'අභිධානප්පදීපිකා හෙවත් පාලිනිඝණ්ඩු', 'වස්කඩුවේ සුභූති හිමි', '1883', 381, 21, 180],
    ['dict', 'අභිධානප්පදීපිකා හෙවත් පාලිනිඝණ්ඩු', 'රඹුක්වැල්ලේ විපස්සි හිමි', '1997', 326, 43, 179],
    ['dict', 'පාලි පදමාලාව (පළමුවන කොටස)', 'ජේ. ඩබ්ලිව්. පවුලස් ද සිල්වා', '1970', 225, 37, 1728]];
if (SC.length !== 36 || new Set(SC.map(x => x[6])).size !== 36 || SC.some(x => !M.folders.some(f => f[0] === x[0]))) throw new Error('scans');
/* ---------- OCR පාඨය ඇති පොත් (මුද්‍රිත පිටුවකට කොටසක්). මෙහි ඇත්තේ පුරාණ කෘති හා පැරණි මුද්‍රණ පමණි; නූතන හිමිකම් ඇති, දිනය අවිනිශ්චිත (218, 182) හා OCR දුර්වල (221) පොත් scans ලෙස මුද්‍රිත පිටුවලින්ම පෙන්වයි ---------- */
const TEXT = { 187: 'kaccayana-sannaya', 186: 'kaccayana-bheda', 1744: 'kaccayana-rupamala', 229: 'mukhamattadipani', 1767: 'mukhamattadipani-sannaya', 189: 'kaccayana-suttapatha-sanna', 193: 'kaccayana-1886', 846: 'kaccayana-vutti', 1258: 'kaccayana-1913', 987: 'balavatara-tika', 1801: 'balavatara-subodhika', 220: 'gadaladeni-sannaya', 230: 'moggallana-pancika', 233: 'moggallana-vyakarana', 231: 'pancika-pradipaya', 1694: 'padasadhana', 204: 'padasadhana-tika', 1756: 'sandhidipani', 238: 'vuttodaya-sannaya', 1765: 'vuttamala', 1982: 'vuttamalakhya', 180: 'abhidhanappadipika' };
const one = s => s.replace(/\*{2,}/g, '*').replace(/\u200c/g, '').replace(/\s+/g, ' ').trim().replace(/^\|/, '¦'); let drop = 0, lines = 0;
// මුද්‍රිත පිටුව සමඟ සසඳා නිවැරදි කළ OCR වැරදි: පොතේ අංකය → [PDF පිටුව, OCR පාඨය, මුද්‍රිත පාඨය]
const OFIX = { 229: [[117, 'ඉධ ලිඞ්ග්ච', 'ඉධ ලිඞ්ගඤ්ච'], [119, 'ඉධ ලිඞ්ග්ච', 'ඉධ ලිඞ්ගඤ්ච'], [150, 'හොති, ලොපෙ කතෙ තු', 'හොති, සරලොපෙ කතෙ තු'], [293, 'පඨමග්ගහණ්ඤ්ච', 'පඨමග්ගහණඤ්ච'], [117, 'ලිඞ්ග්ච නිපච්චතෙ\n', 'ලිඞ්ගඤ්ච නිපච්චතෙ\n'], [118, 'වසද්දො අත්ථවිසෙසං', 'චසද්දො අත්ථවිසෙසං'], [119, 'විභ්ති සඤ්ඤං', 'විභත්ති සඤ්ඤං'], [151, 'නන්වමාදෙසාදි නම්පි', 'නන්වමාදෙසාදී නම්පි'], [169, 'සබ්බයොනි නං, යොනීනන්ති', 'සබ්බයොනී නං, යොනීනන්ති'], [293, 'වචනං සි්ධෙ', 'වචනං සිද්ධෙ'], [293, 'සං° වත්තනතො', 'සං වත්තනතො'], [293, 'වග්ගහණං පඨමග්ගහණනු', 'චග්ගහණං පඨමග්ගහණනු'], [261, 'කිමතථමිදමුච්ච', 'කිමත්ථමිදමුච්ච'], [167, 'කිමතථමිදමුච්චතෙ', 'කිමත්ථමිදමුච්චතෙ'], [170, 'ස්මාස්මි නං යථා', 'ස්මාස්මි න්නං යථා'], [278, 'තං ාර කං', 'තං කාර කං'], [278, 'කතතුකම්මානං', 'කත්තුකම්මානං'], [278, 'ලොකියානමහිලක්ඛි', 'ලොකියානමභිලක්ඛි'], [278, 'සද්ද පපයොගා', 'සද්ද ප්පයොගා'], [280, 'යෙන වා සුණති, තං කාරකං කරණ සඤ්ඤං', 'යෙන වා සුණාති, තං කාරකං කරණ සඤ්ඤං'], [281, 'සුණති, තං කාරකං කම්මසඤ්ඤං හොතීති', 'සුණාති, තං කාරකං කම්මසඤ්ඤං හොතීති'], [287, 'වාදිභදෙ', 'වාදිභෙදෙ'], [294, 'කාලදඩානෙ', 'කාලද්ධානෙ'], [296, 'වග්ගහණෙනිත්ථම්භූතලක්ඛණාදිසුපි: හොති', 'චග්ගහණෙනිත්ථම්භූතලක්ඛණාදිසුපි හොති'], [300, 'තතියාඡ්ඨිසත්තම්‍යත්ථෙ', 'තතියාඡට්ඨිසත්තම්‍යත්ථෙ'], [303, 'සාමිස්මිං ඡට්ඨිවිභත්ති හොතීති', 'සාමිස්මිං ඡට්ඨීවිභත්ති හොතීති'], [160, 'අන්තග්ගහණත න්තුප්පච්චයස්සන්තො අත්ත්ව හොති', 'අන්තග්ගහණෙන න්තුප්පච්චයස්සන්තො අත්තඤ්ච හොති'], [162, 'අන්තො අන්තං හොති', 'අන්තො අත්තං හොති'], [179, 'සීලවා තිඨති', 'සීලවා තිට්ඨති'], [179, 'පුරිසො තිඨති', 'පුරිසො තිට්ඨති'], [179, 'සීලවන්තො තිඨන්ති', 'සීලවන්තො තිට්ඨන්ති'], [179, 'විභත්තිම්හිතිඤාපනත්ථං', 'විභත්තිම්හීති ඤාපනත්ථං'], [180, 'වග්ගහණෙන අනන්තරෙ', 'චග්ගහණෙන අනන්තරෙ'], [215, 'වග්ගහණෙන අබ්‍යග්ග', 'චග්ගහණෙන අබ්‍යග්ග'], [217, 'සබ්බග්ගාහණකරණං', 'සබ්බග්ගහණකරණං'], [217, 'චසද්දග්ගහණං කවචි', 'චසද්දග්ගහණං ක්වචි'], [218, 'සක්කතොති වග්ගහණඵලානි', 'සක්කතොති චග්ගහණඵලානි'], [218, 'භස්මිං වග්ගහණෙන', 'භස්මිං චග්ගහණෙන'], [218, 'චරන්තති්ඨන්ත', 'චරන්තතිට්ඨන්ත'], [248, '“ඔභාවො ්වචි', '“ඔභාවො ක්වචි'], [248, 'ඉතරං ්වචිග්ග', 'ඉතරං ක්වචිග්ග']] };
// පිටුවේ එන සෑම තැනකම වැරදි කියවූ වචන (මුද්‍රිත පිටුව සමඟ සසඳා බලන ලදී)
const WFIX = { 229: { 186: [['රඤ්ඤාරාජිනො', 'රඤ්ඤොරාජිනො'], ['අම්භස්ස', 'අම්හස්ස']], 187: [['රඤ්ඤාරාජිනො', 'රඤ්ඤොරාජිනො'], ['සමිම්හි', 'ස්මිම්හි'], ['පුරිමවාග්ගහණ්ච', 'පුරිමවාග්ගහණඤ්ච'], ['අතො මනෙනා', 'අතො නෙනා']], 205: [['රාජුදදෙසො', 'රාජුආදෙසො'], ['ඉච්චතෙසු', 'ඉච්චෙතෙසු']], 206: [['ච විග්ගහො චසුි ', 'ච විග්ගහො ච සුවි '], ['වග්ගහණ', 'චග්ගහණ'], ['රාජසද්දතො සුි ', 'රාජසද්දතො සුවි '], ['තත්ථ ච ධාරණං', 'තත්ථ ච අව ධාරණං']], 220: [['වග්ගහණමනු', 'චග්ගහණමනු']], 221: [['පරස්සඅල ', 'පරස්ස ආල '], ['වග්ගහණං', 'චග්ගහණං'], ['“ඇල ', '“ආල ']], 222: [['සමිංවචනස්ස', 'ස්මිංවචනස්ස'], ['ස්මින්ති: ', 'ස්මින්නි.” '], ['සද්දසස', 'සද්දස්ස']], 229: [['තතො සමින්ති', 'තතො ස්මින්නි'], ['තතො ස්මින්ති', 'තතො ස්මින්නි'], [' සමිනො', ' ස්මිනො'], ['තතා අත්ත', 'තතො අත්ත']], 230: [[' සමාවචනස්ස', ' ස්මාවචනස්ස'], ['අත්තග්ගහණ්ච', 'අත්තග්ගහණඤ්ච'], ['ඤෙය්‍යොච', 'ඤෙය්‍යොව'], [' සමාස්ස', ' ස්මාස්ස'], ['ස්මාච්චනං', 'ස්මාවචනං'], ['ස්මින්ති” ත්‍ය', 'ස්මින්නි” ත්‍ය'], ['තුම්භන්තු', 'තුම්හන්තු'], ['සමා නාවෙ', 'ස්මා නාවෙ']], 260: [['තුම්භන්තු', 'තුම්හන්තු'], ['අම්භස්ස', 'අම්හස්ස'], ['ස්මින්තී', 'ස්මින්නී'], [' සමාවචනං', ' ස්මාවචනං'], ['දඨබ්බා', 'දට්ඨබ්බා']] } };
// න්‍යාසයේ බැඳි අකුර ‘න්තු’ OCR යන්ත්‍රය ‘නතු’ ලෙස කියවා ඇත; මුද්‍රිත පිටුව සමඟ සසඳා බැලූ PDF පිටු පමණි
const NTU = { 229: [160, 161, 162, 178, 179, 180, 181, 219, 248] };
const ocrBooks = SC.filter(x => TEXT[x[6]]).map(([f, title, author, year, pages, mb, n]) => {
    const J = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(DIR, '../pdf', n + '.ocr')))); if (J.pages.length !== pages || J.pages.some((p, i) => p.page !== i + 1)) throw new Error(`${n} පිටු ${J.pages.length}/${pages}`);
    const S = J.pages.map(p => {
        // කියවීමේ විශ්වාසය 0.7ට අඩු පේළි (මැකුණු අකුරු, රටා) ඉවත් කරයි
        const bad = new Set(p.lines.filter(l => l.ocr.conf < 0.7).map(l => l.id)); lines += p.lines.length; drop += bad.size; const T = [], F = [];
        for (const e of p.entries) { const g = e.segments.filter(s => !s.lines.length || !s.lines.every(x => bad.has(x))).map(s => one(s.text)).filter(Boolean); if (!g.length) continue; (e.type === 'footnote' ? F : T).push(e.type === 'gatha' ? g.join('\n') : g.join(' ')); }
        return [2, 'පිටුව ' + p.page, T.join('\n') + (F.length ? '\n**පාදසටහන්**\n' + F.join('\n') : '')];
    });
    for (const [p, a, b] of OFIX[n] || []) { if (S[p - 1][2].split(a).length !== 2) throw new Error(`OFIX ${n}/${p} ${a}`); S[p - 1][2] = S[p - 1][2].replace(a, () => b); }
    for (const [p, l] of Object.entries(WFIX[n] || {})) for (const [a, b] of l) { if (!S[p - 1][2].includes(a)) throw new Error(`WFIX ${n}/${p} ${a}`); S[p - 1][2] = S[p - 1][2].split(a).join(b); }
    for (const p of NTU[n] || []) S[p - 1][2] = S[p - 1][2].replace(/නතු(?=ස්ස|ප්ප|ග්ග|ම්හි|සද්ද|ව\.)/g, 'න්තු');
    const id = TEXT[n]; fs.writeFileSync(path.join(OUT, id + '.bin'), zlib.gzipSync(JSON.stringify(S), { level: 9 })); ids.add(id);
    return { id, title, author, year, about: `මුද්‍රිත පිටු ${pages}ක්. OCR පාඨය පිටුවෙන් පිටුවට; මුද්‍රිත පිටුවද සමඟම බැලිය හැක.`, kind: 'ocr', ocr: n, n: S.length, src: src(n), f };
});
console.log('OCR පොත්', ocrBooks.length, 'ඉවත් කළ පේළි', drop + '/' + lines); M.scans = SC.filter(x => !TEXT[x[6]] && !M.books.some(b => b.scan === x[6])).map(([f, title, author, year, pages, mb, n]) => ({ f, title, author, year, pages, id: n, src: src(n) }));
M.books = M.books.filter(b => !ids.has(b.id)); const at = M.books.findIndex(b => b.id === 'kaccayana-shadakara'), nr = () => M.books.findIndex(b => b.id === 'nipataratanakara') + 1; M.books.splice(at, 0, made[0], made[1]); M.books.splice(nr(), 0, made[2]); M.books.push(made[3]);
for (const b of ocrBooks) FB[b.f] = [...(FB[b.f] || []), b.id]; M.books.push(...ocrBooks);
M.books.forEach(b => { b.f = (Object.entries(FB).find(x => x[1].includes(b.id)) || [])[0]; if (!b.f) throw new Error('ෆෝල්ඩරයක් නැත: ' + b.id); });
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(M)); console.log('පොත්', M.books.length, 'PDF', M.scans.length);
