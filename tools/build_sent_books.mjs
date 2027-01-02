/* පොත්ගුල: ඇප් එකේ හිමිකරු 2027-01-02 එවූ පොත් 12 → data/23_pothgula/<id>.bin, index.json
   භාවිතය: node tools/build_sent_books.mjs <ගොනු ෆෝල්ඩරය> [id …]   (ගොනු නම් වැදගත් නැත; SHA-256 අනුව හඳුනාගනී. tools/build_pothgula.py ධාවනය කළ පසු නැවත ධාවනය කරන්න)
   පොතේ පාඨය වෙනස් නොකරයි. ගොනුවේ # මාතෘකා අනුව කොටස්; ඉතා දීර්ඝ කොටස් ඡේද අතරින් «කොටස 2, 3…» ලෙස බෙදේ (B.cut). පාදසටහන් අංක කොටස අනුව 1 සිට.
   නොගන්නේ: Word පටුන, වර්ණ සංකේත හා සංස්කාරකවරුන්ගේ සංශෝධන ලැයිස්තු. සංස්කරණ සටහන පොත මුලින්ම. */
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import crypto from 'crypto'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'data/23_pothgula');
const LOG = '(ඇප් එකේ සටහන: සංස්කාරකගේ වර්ණ සලකුණු, Word පටුන හා සංශෝධන ලැයිස්තු මෙහි ඇතුළත් නැත.)', EDN = '(සංස්කාරක සටහන් — පොතේ වචන නොවේ)', OWN = '(මුල් පොතේ පාදසටහන්)';
// note, cover, body: ගොනුවේ පේළි සීමා [මුල, අග] (1 සිට). SHA එකෙන් ගොනුව ස්ථිරයි.
const SPEC = [
    { id: 'balappabodhana-sannaya', sha: 'aea762df', f: 'gram', kind: 'grammar', title: 'සන්න සහිත බාලප්පබොධනය', author: 'වැලිතර සුධම්මාලඞ්කාර හිමි', year: '1913', about: 'බාලප්පබොධනයේ කාරක, සමාස, තද්ධිත, ආඛ්‍යාත හා කිතක, පදගත සිංහල සන්නය හා විස්තරය සමඟ. සමහර තැන්වල OCR අකුරු දෝෂ ඉතිරිව ඇත; උපුටීමට පෙර මුද්‍රිත පොත සමඟ සසඳන්න.',
        note: [[2624, 2633]], cover: [[19, 63]], body: [[64, 2620]], fn: OWN },
    { id: 'balappabodhana-tika', sha: '23c48c93', f: 'gram', kind: 'grammar', title: 'බාලප්පබොධනං ටීකාසමෙතං', author: 'වැලිවිටියේ ධම්මරතන හිමි (සංස්කරණය)', year: '1887', about: 'බාලප්පබොධනයේ පාළි මූලය හා පාළි ටීකාව. [පි.] යනු 1887 මුද්‍රණයේ පිටු අංකයි.',
        note: [[1039, 1045]], cover: [[7, 21]], body: [[23, 1036]], fn: OWN, fnx: t => t.replace(/^මුල් පොතේ පාදසටහන: /, '') },
    { id: 'padyamadhu-sannaya', sha: '5d30633c', f: 'sanna', kind: 'reader', title: 'සන්න සහිත පද්‍යමධුව', author: 'බුද්ධප්‍රිය ස්වාමිපාද; හෙයියන්තුඩුවේ දෙවමිත්ත හිමි (සංස්කරණය)', year: '1887', about: 'බුදුගුණ ගැන පාළි ගාථා 104ක්, පැරණි පදගත සිංහල සන්නය සමඟ.',
        note: [[83, 99]], skip: [85], cover: [[3, 23]], body: [[101, 1360]], fn: OWN },
    { id: 'kaccayanavannana', sha: 'f55df820', f: 'kac', kind: 'grammar', title: 'කච්චායනවණ්ණනා', author: 'මහාවිජිතාවී හිමි', year: '', about: 'කච්චායන සූත්‍ර 1–673ට පාළි විවරණය, කප්ප හා කණ්ඩ අනුව. සූත්‍ර අංක කච්චායන අංකයි; [පි.] යනු මුද්‍රිත පොතේ පිටු.',
        note: [[13, 20]], cover: [], lead: 'නමස්කාරය හා ආරම්භක ගාථා', body: [[22, 4766]], page: true, kac: true, fn: EDN, fnm: '(සූත්‍ර පාඨභේද සංස්කාරකගේය; අනෙක් පාඨභේද පොතේය)' },
    { id: 'abhidhammatthasangaha-sannaya', sha: '13baacdd', f: 'sanna', kind: 'reader', title: 'අභිධර්මාර්ථ සඞ්ග්‍රහය — පුරාණ සන්නය', author: 'අනුරුද්ධ හිමි; සන්නය: සාරිපුත්ත සංඝරාජ හිමි', year: '1960', about: 'අභිධම්මත්ථසඞ්ගහයේ පරිච්ඡෙද නවය, පොළොන්නරු යුගයේ සිංහල සන්නය සමඟ. රන්දොඹේ පඤ්ඤාමොලිතිස්ස හිමියන්ගේ සංස්කරණයේ පස්වන මුද්‍රණයෙන්.',
        note: [[262, 289]], skip: [284], cover: [[3, 18]], body: [[205, 259], [290, 4155]], pre: x => x.replace(/^\*\* (.*)\*$/, '* $1') },
    { id: 'saddaniti', sha: 'e1e2576e', f: 'gram', kind: 'grammar', title: 'මහාසද්දනීතිප්පකරණං', author: 'අග්ගවංස මහාථෙර', year: '', about: 'සද්දනීතිය සම්පූර්ණයෙන්: පදමාලා, ධාතුමාලා හා සුත්තමාලා (පරිච්ඡෙද 1–28, සූත්‍ර 1–1347), සූත්‍රපාඨ සූචිය සමඟ.',
        note: [[23, 31]], cover: [[3, 19]], body: [[71, 21334]], nit: true, fn: EDN },
    { id: 'pali-vyakarana-vivaranaya', sha: 'df4746e9', f: 'gram', kind: 'grammar', title: 'පාලි ව්‍යාකරණ විවරණය', author: 'මයිලෑවේ ශ්‍රීනිවාස හිමි', year: '1966', scan: 1714, about: 'අක්ෂරයේ සිට ආඛ්‍යාතය දක්වා පාළි ව්‍යාකරණය කාණ්ඩ 10කින් සිංහලෙන්, නිදසුන් හා වගු සමඟ.',
        note: [[9703, 9712]], cover: [[3, 9]], body: [[35, 9624], [9673, 9700]] },
    { id: 'pali-gadya-padya-racana', sha: 'ff035e48', f: 'learn', kind: 'grammar', title: 'පාලි ගද්‍ය පද්‍ය රචනා', author: 'පොල්වත්තේ බුද්ධදත්ත හිමි', year: '1962', about: 'පාළි වාක්‍ය රචනය, සිංහලෙන් පාළියට නැගීම, ලිපි, භාෂා රීති, ක්‍රියාමාලාව, ගාථා බැඳීම හා සිංහල-පාලි වචනමාලාව, අභ්‍යාස සමඟ.',
        note: [[85, 85], [97, 115]], cover: [[57, 81]], body: [[327, 7438]], sup: 'drop', fn: OWN, initial: /^සංකේතයෝ/, initialT: 'සිංහල-පාලි වචනමාලාව' },
    { id: 'pali-patha-paddhati-2', sha: '4c8a91bc', f: 'learn', kind: 'grammar', title: 'පාලි පාඨ පද්ධති 2', author: 'වරකාගොඩ සීලරතන හිමි', year: '1964', about: 'පාළි පාඨ 30ක්, ඒ ඒ පාඨයට ව්‍යාකරණ හා අභ්‍යාස, වාක්‍ය විභාගය, රචනා රීති හා පාළි-සිංහල ශබ්ද මාලාව.',
        note: [[21, 36]], cover: [[3, 15]], body: [[183, 5443]], initial: /^සංකෙත/, initialT: 'ශබ්ද මාලාව' },
    { id: 'pali-bhashava-1-2-3', sha: '165b93f8', f: 'learn', kind: 'grammar', title: 'පාලි භාෂාව 1, 2, 3', author: 'වේරගොඩ අමරමෝලි හිමි', year: '1948', about: 'වර්ෂ තුනකට සකස් කළ පාළි පාඨමාලාව: සංඥා, සන්ධි, නාම, සමාස, ආඛ්‍යාත, කාරක, පාළියට නැගීම, ඡන්දස් හා අලංකාර, අකාරාදිය සමඟ.',
        cover: [[3, 31]], body: [[349, 9966]], sup: 'mark' },
    // මුද්‍රිත පිටුවලින් ගත් mukhamattadipani (ocr 229) එලෙසම ඇත; මේ වෙනම පිටපතකි. ෂඩාකාරයේ උපුටන ඒ පොතෙනි
    { id: 'mukhamattadipani-sutta', sha: 'f4ec154e', f: 'kac', kind: 'grammar', title: 'මුඛමත්තදීපනී — සූත්‍ර අනුව බෙදූ පිටපත', author: 'විමලබුද්ධි හිමි; වැලිවිටියේ ධම්මරතන හිමි (ශෝධනය)', year: '1910', about: 'න්‍යාසය කච්චායන සූත්‍ර 1–675ට වෙන් කර, පාඨභේද සමඟ (මේ පොතේ සූත්‍ර අංක අනුව). මේ පිටපතේ අකුරු වැරදි ඇත. උපුටා දැක්වීමට පෙර මුද්‍රිත පිටු සහිත «මුඛමත්තදීපනී (න්‍යාසය — කච්චායන වෘත්ති ටීකාව)» පොත බලන්න.',
        warn: 'මේ පිටපතේ අකුරු වැරදි ඇත. උපුටා දැක්වීමට පෙර මුද්‍රිත පිටු සහිත «මුඛමත්තදීපනී (න්‍යාසය — කච්චායන වෘත්ති ටීකාව)» පොත බලන්න.',
        note: [[1030, 1036]], cover: [[1, 12]], lead: 'ආරම්භගාථා', body: [[79, 1025], [1037, 10242]], kac: 675, fn: OWN, fnm: '(මුල් පොතේ පාඨභේද; පාඨයේ *, †, ‡, §, ‖, ¶ සලකුණු ඒ ඒ සටහනට අයත් තැන්ය)', fnx: t => t || '(එවූ ගොනුවේ මේ සටහන හිස්ය.)',
        pre: l => l.replace(/^((?:\[\^\d+\])+)(#+ .*)$/, '$2$1').replace(/^((?:\[\^\d+\])+)(?=\S)/, '$1 '),
        log: '(ඇප් එකේ සටහන: ඉහත ඇත්තේ එවූ ගොනුවේ සංස්කාරකගේ සටහනයි. මුද්‍රිත පිටු සමඟ සසඳා නිවැරදි කළ උපුටන 391ක් මේ පිටපත සමඟ සැසඳූ විට 144ක අකුරු වෙනස් විය; උදා: මුද්‍රිත පොතේ «ද්විපදමිදං» මෙහි සමහර තැන්වල «විපදමිදං» ලෙස ඇත. එබැවින් උපුටා දැක්වීමට පෙර මුද්‍රිත පිටු සහිත «මුඛමත්තදීපනී (න්‍යාසය — කච්චායන වෘත්ති ටීකාව)» පොත බලන්න. Word පටුන මෙහි ඇතුළත් නැත.)' },
    // පැරණි OCR පිටපත (tipitaka.lk 1832) වෙනුවට
    { id: 'okandapola-sannaya', sha: '2be85118', f: 'bal', kind: 'grammar', title: 'බාලාවතාර ලියනසන්නය (ඔකඳපොල සන්නය)', author: 'ඔකඳපොල ධම්මජෝති හිමි', year: '1927', scan: 1832, about: 'බාලාවතාරයේ පාළි මූලය හා ඔකඳපොල සන්නය, කාණ්ඩ අනුව, පද සූචිය සමඟ. 1927 මුද්‍රණය 1888 මුද්‍රණය සමඟ සසඳා සකස් කළ පිටපතකි; පද සූචියේ ඇත්තේ පොතේ ඡේද අංකයි.',
        note: [[5621, 5625]], skip: [49, 5623], cover: [[1, 40]], body: [[41, 5618]], pfx: 'පද සූචිය' },
];
const k = s => s.replace(/[^\u0d80-\u0dff]/g, ''), SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }, up = d => d.replace(/\d/g, c => SUP[c]);
// තද අකුරු කැබලි එක් කරයි (**අ** **ආ** → **අ ආ**); හිස් තද කොටස් ඉවත්
function bold(s) {
    const R = []; let on = false; for (const t of s.split('**')) { if (t) R.push([on, t]); on = !on; }
    if (/^\|.*\|$/.test(s.trim())) return '| ' + s.trim().slice(1, -1).split(' | ').map(c => bold(c.trim())).join(' | ') + ' |';
    for (const r of R) if (r[0] ? !/[\p{L}\p{N}]/u.test(r[1]) : !r[1].trim()) r[0] = null; const M = [];
    for (let i = 0; i < R.length; i++) { let [b, t] = R[i]; if (b === null) { const a = M[M.length - 1], n = R[i + 1]; b = a && n && a[0] && n[0] ? true : false; } const a = M[M.length - 1]; if (a && a[0] === b) a[1] += t; else M.push([b, t]); }
    return M.map(([b, t]) => { if (!b) return t; const m = t.match(/^(\s*)([\s\S]*?)(\s*)$/); return m[2] ? `${m[1]}**${m[2]}**${m[3]}` : t; }).join('').replace(/\* ?\*{3,}(?=[^*])/g, m => '* **').replace(/\*{3}(?=[^\s*])/g, '* **');
}
const dir = process.argv[2], only = process.argv.slice(3), files = new Map(); for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); if (fs.statSync(p).isFile()) files.set(f.slice(0, 8), p); }
const SHAS = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/sent_books.sha256.json'), 'utf8')), bySha = new Map([...files.values()].map(p => [crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'), p]));
const IDX = path.join(OUT, 'index.json'), M = JSON.parse(fs.readFileSync(IDX, 'utf8'));
const D = createRequire(import.meta.url)(path.join(ROOT, 'api/_lib/data.js')), nm = t => k(t.replace(/\[\]\([^)]*\)/g, '')).replace(/ළ/g, 'ල').replace(/ං(?=[ක-ඞ])/g, 'ඞ්').replace(/ණ/g, 'න');
const rupa = D.load().suttas.filter(e => e.id.startsWith('sutta:')).map(e => [String(e.n), nm(e.name)]);
// කච්චායන සූත්‍රයට රූපසිද්ධි සූත්‍රය: පාඨය සමාන (හෝ අකුරු යුගල 90%කට වඩා සමාන) එකම එකක් ඇති විට පමණි
const gram = s => { const o = new Map(); for (let i = 0; i < s.length - 1; i++) { const t = s.slice(i, i + 2); o.set(t, (o.get(t) || 0) + 1); } return o; }, RG = rupa.map(([n, t]) => [n, t, gram(t)]);
function rupaOf(t) { const e = rupa.filter(r => r[1] === t); if (e.length) return e.length === 1 ? e[0][0] : ''; const A = gram(t), R = RG.map(([n, u, G]) => { let c = 0; for (const [x, k] of A) c += Math.min(k, G.get(x) || 0); return [2 * c / (t.length + u.length - 2), n]; }).sort((a, b) => b[0] - a[0]); return R[0][0] > 0.9 && R[1][0] < R[0][0] - 0.1 ? R[0][1] : ''; }

for (const B of SPEC) {
    if (only.length && !only.includes(B.id)) continue; const file = bySha.get(SHAS[B.id]); if (!file) throw new Error(`${B.id}: ගොනුව හමු නොවීය, නැතහොත් වෙනස් වී ඇත (සීමා නැවත පරීක්ෂා කරන්න)`);
    const L = fs.readFileSync(file, 'utf8').split(/\r?\n/), NOTE = new Map(L.map(l => l.match(/^\[\^(\d+)\]: ?(.*)$/)).filter(Boolean).map(m => [m[1], m[2].trim()])), skip = new Set(B.skip || []), link = {};
    const clean = l => {
        if (B.pre) l = B.pre(l); l = l.replace(/<sup>\*+<\/sup>/g, '*').replace(/<sup>(\d+)<\/sup>/g, B.sup === 'drop' ? '' : (a, d) => up(d));
        if (B.sup === 'mark') l = l.replace(/^(\d+|\*)\t/, (a, d) => up(d) + ' ');
        l = l.replace(/^\*(?!\*)([^*].*[^*])\*$/, '$1').replace(/\t+/g, ' ');
        if (B.page) l = l.replace(/\[\s*(\*\*)?\s*(\d+)\s*(\*\*)?\s*\]/g, (a, x, n, y) => `${!x && y ? '**' : ''}[පි. ${n}]${x && !y ? '**' : ''}`);
        l = bold(l.replace(/\[(?:\*\*)+/g, m => (m.length % 4 ? '**[' : '['))).replace(/ {2,}/g, ' ').trim();
        return l;
    };
    const rows = R => { const o = []; for (const [a, b] of R) for (let i = a; i <= b; i++) { const l = B.kac > 1 && L[i - 1] ? B.pre(L[i - 1]) : L[i - 1]; if (skip.has(i) || !l || !l.trim() || /^\|( --- \|)+$/.test(l.trim()) || /^\[\^\d+\]:/.test(l)) continue; o.push([i, l]); } return o; };
    const S = [], add = (lv, t, src) => { const x = { lv, t, src: src || '', b: [] }; S.push(x); return x; };
    if (B.note) { const x = add(1, 'සංස්කරණ සටහන'); x.app = 1; x.b = rows(B.note).map(([, l]) => clean(l.replace(/^#+ /, ''))); x.b.push(B.log || LOG); }
    if (B.cover.length) { const x = add(1, 'මාතෘකා පිටුව'); x.b = rows(B.cover).map(([, l]) => clean(l.replace(/^#+ /, ''))); }
    let x = null, seen = 0, sut = 0, kap = ''; const body = rows(B.body); if (B.lead) x = add(1, B.lead);
    for (const [i, l] of body) {
        const h = l.match(/^(#+) (.*)$/);
        if (!h) {
            if (!x) throw new Error(`${B.id}:${i}`); const c = clean(l); if (!c) continue;
            // සද්දනීති සුත්තමාලා: සූත්‍ර 10 බැගින්
            const m = B.nit && i > 12839 && i < 18461 && c.match(/^(?:\(චා-\d+\) )?\*\*(\d+)\. /); if (m && +m[1] > sut && +m[1] <= sut + 5) { const n = +m[1]; if (!x.sa || Math.floor((n - 1) / 10) !== Math.floor((x.sa - 1) / 10)) { x = add(3, '', ''); x.kap = kap; x.sa = n; } sut = x.sz = n; }
            x.b.push(c); continue;
        }
        let lv = Math.min(h[1].length, 3), raw = h[2].replace(/<sup>.*?<\/sup>/g, ''), t = k(raw) ? bold(raw.replace(/\[\^\d+\]/g, '')).replace(/\*/g, '').replace(/\s+/g, ' ').trim().replace(/(?<=[\u0d80-\u0dff)])[.:]$/, '') : raw.trim();
        // කොටස් අවසන් වැකි මාතෘකා නොවේ
        if (/^ඉති |නිට්ඨිතං?$|^නිමි$/.test(t) && !B.kac) { x.b.push('**' + bold(raw).replace(/\*/g, '').trim() + '**'); continue; }
        if (B.kac > 1) t = t.replace(/[*†‡§‖¶]/g, ''); const src = raw.replace(/\[\^\d+\]/g, ''), refs = (raw.match(/\[\^\d+\]/g) || []).join('');
        if (B.nit && i > 12839) { t = t.replace(/^\(චා-\d+\) /, ''); if (lv === 2) kap = t.replace(/^\d+-/, ''); }
        if (B.pfx) { if (lv < 3) kap = t; else if (kap === B.pfx) t = `${kap}: ${t}`; }
        x = add(lv, t, src); if (B.nit && /^\(චා-\d+\)/.test(raw)) { x.b.push(raw.match(/^\(චා-\d+\)/)[0]); x.src = src.replace(/^\(චා-\d+\)/, ''); }
        if (B.kac && lv === 3) { const m = t.match(/^(\d+)\. (.+)$/); if (m) { seen++; if (+m[1] !== seen) throw new Error('සූ. ' + t); x.r = rupaOf(nm(m[2])); } }
        if (refs) { x.b.push(`**${B.kac > 1 ? src.trim() : x.t}**${refs}`); x.dup = 1; }
    }
    if (B.kac && seen !== (+B.kac > 1 ? B.kac : 673)) throw new Error('සූත්‍ර ' + seen);
    for (const y of S) if (y.sa) y.t = `${y.kap}: සූත්‍ර ${y.sa}–${y.sz}`;
    // අකුරු පරීක්ෂාව: මූල පේළි = ප්‍රතිදානය
    const strip = s => k(s.replace(/\[\^\d+\]/g, '').replace(/<sup>.*?<\/sup>/g, '')), want = body.map(([, l]) => strip(l)).join('').length, got = S.filter(y => !y.app && y.t !== 'මාතෘකා පිටුව').reduce((a, y) => a + strip(y.src).length + y.b.reduce((c, l, j) => c + (j === 0 && y.dup ? 0 : strip(B.page ? l.replace(/\[පි\. \d+\]/g, '') : l).length), 0), 0);
    if (want !== got) throw new Error(`${B.id}: අකුරු ${got}/${want}`);
    // දීර්ඝ කොටස් බෙදීම
    const O = []; for (const y of S) {
        const len = l => l.length + 1, tot = y.b.reduce((a, l) => a + len(l), 0), sub = (lv, t, b) => ({ ...y, lv, t, b, dup: 0, k: undefined, r: '', src: '' });
        const first = l => { const c = k(l.replace(/^\|?\s*(\[[^\]]*\])?[\s*]*/, '')); return /^[අ-ෆ]/.test(c) ? c[0] : ''; };
        // අකාරාදි: මුල් අකුර අනුව
        if (B.initial && B.initial.test(y.t)) { O.push({ ...y, b: [] }); let z = O[O.length - 1], on = false; for (const l of y.b) { if (!on) on = / \*\*සිංහල අර්ථ\*\* \|$|\*\* = \*\*/.test(l); const c = on ? first(l) : ''; if (c && c !== z.c && !/\*\*සිංහල අර්ථ/.test(l) && (!z.c || c > z.c)) { z = sub(3, `${B.initialT}: ${c}`, []); z.c = c; O.push(z); } z.b.push(l); } continue; }
        const letter = y.b.filter(l => /^\*\*[අ-ෆ]\*\*$/.test(l)).length; if (letter > 10) { O.push({ ...y, b: [] }); let z = O[O.length - 1]; for (const l of y.b) { const m = l.match(/^\*\*([අ-ෆ])\*\*$/); if (m) { z = sub(3, `${y.t}: ${m[1]}`, []); O.push(z); } z.b.push(l); } continue; }
        if (tot <= 20000) { O.push(y); continue; }
        const n = Math.round(tot / 12000), tgt = tot / n; let z = { ...y, b: [] }, c = 0, p = 1; O.push(z);
        y.b.forEach((l, j) => { z.b.push(l); c += len(l); const nx = y.b[j + 1]; if (!nx || p >= n || c < tgt * p) return; const end = /(නිමි|සමාප්තයි|සමත්තා|නිට්ඨිත[ොාං]*)[.\s*”"]*$/.test(l), prose = l.length > 160 && !/^\|/.test(nx) && !/^\*\*පාදසටහන්/.test(nx) && !/^\*\*/.test(l); if (c < tgt * p + 5000 && !end && !(prose && (/^\*\*/.test(nx) || c > tgt * p + 2000))) return; if (/^\|/.test(l) && /^\|/.test(nx) && c < tgt * p + 15000) return; p++; z = sub(y.lv, `${y.t} — කොටස ${p}`, []); O.push(z); });
    }
    // පාදසටහන්
    const used = [], out = O.map((y, i) => { const f = [], b = y.b.join('\n').replace(/\[\^(\d+)\]/g, (a, n) => { if (!NOTE.has(n)) throw new Error('note ' + n); used.push(n); f.push(`[${f.length + 1}] ${clean((B.fnx || (t => t))(NOTE.get(n)))}`); return `[${f.length}]`; }); if (y.r) (link[y.r] = link[y.r] || []).push(i); return [y.lv, y.t, b + (f.length ? `\n**පාදසටහන්**\n${B.fnm || B.fn}\n${f.join('\n')}` : '')]; });
    const inb = new Set(body.flatMap(([, l]) => (l.match(/\[\^(\d+)\]/g) || []).map(s => s.slice(2, -1)))); if (used.length !== inb.size) throw new Error(`සටහන් ${used.length}/${inb.size}`);
    for (const y of out) if (!y[1] || /undefined|\*{4,}|\[\*\d|<sup|\[\^/.test(y[2]) || /සංස්කාරක සටහන|සංශෝධන සටහන/.test(y[1])) throw new Error(`${B.id}: ${y[1]}: ${(y[2].match(/.{0,40}(undefined|\*{4,}|\[\*\d|<sup|\[\^).{0,40}/) || [''])[0]}`);
    fs.writeFileSync(path.join(OUT, B.id + '.bin'), zlib.gzipSync(JSON.stringify(out), { level: 9 }));
    const short = t => (t.length <= 90 ? t : (t.slice(0, 90).replace(/\s+\S*$/, '').length > 45 ? t.slice(0, 90).replace(/\s+\S*$/, '') + ' …' : t.slice(0, 80).replace(/[^\u0d85-\u0dc6]+$/, '') + '…')), rec = { id: B.id, title: B.title, author: B.author, year: B.year, about: B.about, kind: B.kind, ...(B.scan ? { scan: B.scan } : {}), ...(B.warn ? { warn: B.warn } : {}), n: out.length, toc: out.map(y => [y[0], short(y[1])]), f: B.f };
    let at = M.books.findIndex(b => b.id === B.id); if (at >= 0 && M.books[at].ocr) { M.books.splice(at, 1); at = -1; } if (at >= 0) M.books[at] = rec; else { const q = M.books.findIndex(b => b.ocr); M.books.splice(q < 0 ? M.books.length : q, 0, rec); }
    if (B.scan) M.scans = M.scans.filter(s => s.id !== B.scan);
    if (B.kac) { for (const s of Object.keys(M.sutta)) { M.sutta[s] = M.sutta[s].filter(r => r[0] !== B.id); if (!M.sutta[s].length) delete M.sutta[s]; } for (const [r, v] of Object.entries(link)) for (const i of v) (M.sutta[r] = M.sutta[r] || []).push([B.id, i, 0]); }
    const len = out.map(y => y[2].length); console.log(B.id, 'කොටස්', out.length, 'අකුරු', got, 'සටහන්', used.length, 'දිගම', Math.max(...len), 'KB', Math.round(fs.statSync(path.join(OUT, B.id + '.bin')).size / 1024), B.kac ? 'සබැඳි ' + Object.values(link).flat().length : '');
}
// කච්. 37 නිග්ගහීතඤ්ච (සන්ධි) රූ. 57 ට; රූ. 489 එම නමම ඇති ආඛ්‍යාත සූත්‍රයයි (කච්. 466)
{ const no = x => { const b = M.books.find(y => y.id === x[0]), m = b && b.toc && b.toc[x[1]] && b.toc[x[1]][1].match(/^(\d+)\. නිග්ගහීතඤ්ච/); return m ? +m[1] : 999; }, mv = (M.sutta['489'] || []).filter(x => no(x) < 60); M.sutta['489'] = M.sutta['489'].filter(x => !mv.includes(x)); M.sutta['57'].push(...mv); }
fs.writeFileSync(IDX, JSON.stringify(M));
