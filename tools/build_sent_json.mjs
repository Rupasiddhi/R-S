/* පොත්ගුල: ඇප් එකේ හිමිකරු 2027-01-02 එවූ JSON පොත් 8 → data/23_pothgula/<id>.bin, index.json
   භාවිතය: node tools/build_sent_json.mjs <ගොනු ෆෝල්ඩරය> [id …]   (ගොනු නම් වැදගත් නැත; SHA-256 අනුව හඳුනාගනී. tools/build_pothgula.py ධාවනය කළ පසු නැවත ධාවනය කරන්න)
   ගොනුවේ කොටස් වැකි මැදින් කැපී ඇති බැවින් ඒවා නොගෙන, ඡේද එකට ගෙන සූත්‍ර හා පරිච්ඡේද අනුව බෙදයි. පාඨය වෙනස් නොකරයි; සෑම ඡේදයක්ම පිළිවෙළින් ඇත්දැයි බලයි (මුද්‍රිත පිටු අංක [n] → [පි. n]).
   අකුරු 3000කට වඩා දිගු ඡේද කියවීමට පහසු වන සේ වැකි අවසානයෙන් පේළිවලට කැඩේ.
   රුවන්මල් නිඝණ්ටුව මෙහි නැත: එවූ ගොනුවේ ගී 8–743 (වගු) නැත. */
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import crypto from 'crypto'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'data/23_pothgula');
const NOTE = 'සංස්කරණ සටහන', COVER = 'මාතෘකා පිටුව', FNLOST = '(ඇප් එකේ සටහන: ලැබුණු ගොනුවේ පාදසටහන්, තද අකුරු හා වර්ණ සලකුණු නොතිබුණි; එබැවින් මෙහි කියැවෙන පාඨභේද හා සලකුණු මෙහි නැත.)';
const k = s => s.replace(/[^\u0d80-\u0dff]/g, ''), nm = t => k(t).replace(/ළ/g, 'ල').replace(/ං(?=[ක-ඞ])/g, 'ඞ්').replace(/ණ/g, 'න');
const D = createRequire(import.meta.url)(path.join(ROOT, 'api/_lib/data.js')), rupa = D.load().suttas.filter(e => e.id.startsWith('sutta:')).map(e => [String(e.n), nm(e.name)]);
const gram = s => { const o = new Map(); for (let i = 0; i < s.length - 1; i++) { const t = s.slice(i, i + 2); o.set(t, (o.get(t) || 0) + 1); } return o; }, RG = rupa.map(([n, t]) => [n, t, gram(t)]);
const dice = (t, u) => { const A = gram(t), G = gram(u); let c = 0; for (const [x, n] of A) c += Math.min(n, G.get(x) || 0); return 2 * c / (t.length + u.length - 2); };
// රූපසිද්ධි සූත්‍රය: පාඨය සමාන (හෝ අකුරු යුගල 90%කට වඩා සමාන) එකම එකක් ඇති විට පමණි
function rupaOf(t) { const e = rupa.filter(r => r[1] === t); if (e.length) return e.length === 1 ? e[0][0] : ''; const A = gram(t), R = RG.map(([n, u, G]) => { let c = 0; for (const [x, j] of A) c += Math.min(j, G.get(x) || 0); return [2 * c / (t.length + u.length - 2), n]; }).sort((a, b) => b[0] - a[0]); return R[0][0] > 0.9 && R[1][0] < R[0][0] - 0.1 ? R[0][1] : ''; }
const bin = id => JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(OUT, id + '.bin'))));
// කච්චායන සූත්‍ර 1–673: අංකය හා පාඨය දෙකම ගැළපිය යුතුය
const KN = {}; for (const [lv, t] of bin('kaccayanavannana')) { const m = t.match(/^(\d+)\. (.+)$/); if (lv === 3 && m) KN[m[1]] = nm(m[2]); }
const kacHead = st => l => { const m = l.match(/^(\d+)\. (.+)$/); if (m && +m[1] === st.n + 1 && l.length < 200 && dice(nm(m[2]), KN[m[1]]) > 0.5) { st.n++; return [3, l, 1, nm(m[2])]; } const s = l.match(/^\*\*\* (.+)$/); return s ? [3, s[1].replace(/\.$/, ''), 1, nm(s[1])] : null; };
// anchors: [ඡේදයේ මුල, මට්ටම, මාතෘකාව, 1 = ඡේදයම මාතෘකාවයි] පිළිවෙළට
const seq = A => { let i = 0; const f = l => { const a = A[i]; if (!a || !(a[0] instanceof RegExp ? a[0].test(l) : l.startsWith(a[0]))) return null; i++; return [a[1], a[2] || l.replace(/^\[[^\]]+\] /, '').replace(/[.—\s]+$/, ''), a[3] || 0]; }; f.end = () => { if (i < A.length) throw new Error('නැති තැන: ' + A[i][0]); }; return f; };
const NOV = /^\((නිරුත්තිසාරමඤ්ජූසා|න්‍යාසප්පදීප)යෙහි මෙම සූත්‍රයට (වෙනම )?විවරණයක් නැත\.\)$/;

const SPEC = {
    'kaccayana-suttaniddesa': { f: 'kac', title: 'කච්චායනසුත්තනිද්දෙසො', author: 'ඡප්පට මහාථෙර', year: '', page: 1, kac: 1, about: 'කච්චායන සූත්‍ර 1–673ට පාළි විවරණය, කප්ප හා කණ්ඩ අනුව: පද විභාගය, විභක්ති, සූත්‍රයේ වර්ගය හා නිදසුන්. සූත්‍ර අංක කච්චායන අංකයි; [පි.] යනු මුද්‍රිත පොතේ පිටු.',
        note: P => P.slice(0, 6), head: st => { const s = kacHead(st), a = seq([['නමො තස්ස', 1, 'ආරම්භක ගාථා']]); let kap = '', end = 0; return (l, nx) => { let r = a(l); if (r) return r; const was = end; end = 0;
            if (/^[1-8]\. \S+කප්ප$/.test(l)) { kap = l.replace(/^\d\. /, ''); return [1, l, 1]; } if (/^\S+කණ්ඩ$/.test(l)) return [2, l, 1]; if ((r = s(l))) return r;
            if (/සුත්තනිද්දෙස.* කණ්ඩො\.?$/.test(l) && l.length < 120) end = 1; else if (was && kap === 'උණාදිකප්ප') return [1, 'නිගමනය', 0]; else if (was) return [2, kap + ': නිගමනය', 0]; return null; }; } },
    'kaccayanasara-sannaya': { f: 'kac', title: 'සන්න සහිත කච්චායනසාරය', author: 'මහායස මහාථෙර; සන්නය: වැලිතොට ඤාණතිලක හිමි', year: '1892', about: 'කච්චායන ව්‍යාකරණයේ සාරය ගාථා 71කින්, නිද්දෙස හයකට බෙදා, පදගත සිංහල සන්නය හා භාවාර්ථය සමඟ.',
        cover: 5, head: () => seq([['සටහන: ', 1, NOTE], ['සංඥාපනය', 1, '', 1], ['සුද්ධිපත්‍රය', 1, '', 1], ['සන්නකාරකයන්ගේ ආරම්භ', 1, '', 1], ['කච්චායනසාරො', 1, '1. සාමඤ්ඤනිද්දෙසො'], ...['2. ආඛ්‍යාතනිද්දෙසො', '3. කිතනිද්දෙසො', '4. කාරකනිද්දෙසො', '5. සමාසනිද්දෙසො', '6. තද්ධිතනිද්දෙසො'].map(t => [/./, 1, t, 2]), ['සන්නකාරකයන්ගේ නිගමන', 1, '', 1]]) },
    niruttisaramanjusa: { f: 'kac', title: 'නිරුත්තිසාරමඤ්ජූසා (න්‍යාස ටීකා)', author: 'සද්ධම්මසිරි (දාඨානාගරාජගුරු) මහාථෙර', year: '', page: 1, kac: 1, about: 'මුඛමත්තදීපනියට (න්‍යාසයට) ලියූ විස්තර පාළි ටීකාව, කච්චායන සූත්‍ර අංක අනුව. පොතේ නිදානකථාව අනුව සක්කරාජ වර්ෂ 1010–1012 (බු.ව. 2192–2194) දී බුරුමයේදී රචිතයි. [පි.] යනු මුද්‍රිත පොතේ පිටු.',
        // ගොනුවේ කප්ප මාතෘකාව නිදානකථාවට පෙර යෙදී ඇත: එය ටීකාවේ ආරම්භයට
        move: P => { const i = P.indexOf('1. සන්ධිකප්පො'), j = P.indexOf('1. සන්ධි'); if (P[i + 1] !== 'පඨමො කණ්ඩො' || j < i) throw new Error('move'); P.splice(j, 0, ...P.slice(i, i + 2)); P.splice(i, 2); return P; },
        note: P => P.slice(0, 6), head: st => { const s = kacHead(st), a = seq([['[1-ක] නිදානකථා', 1], ['[4-ක] විඤ්ඤාපනමිදං', 2, 'විඤ්ඤාපනං'], ['[5-ක] නිද්දිසිතබ්බගන්ථා', 1], ['1. සන්ධිකප්පො', 1, '', 1], ['පඨමො කණ්ඩො', 2, '', 1], ['1. සන්ධි', 3, 'ටීකාවේ ආරම්භකථා']]), z = seq([['[717] නිගමන', 1, 'නිගමනය']]); return (l, nx) => a(l) || z(l) || kapHead(l) || s(l) || (/^\[\d+\] [3-8]\. [^ ]+$/.test(l) && !/^\d+\. /.test(nx || '') ? [3, l.replace(/^\[\d+\] \d\. /, '') + ': ආරම්භය', 0] : null); } },
    nyasappadipa: { f: 'kac', title: 'න්‍යාසප්පදීපො (සංප්‍යඞ්ටීකා)', author: '', year: '', page: 1, kac: 1, about: 'මුඛමත්තදීපනියට (න්‍යාසයට) ලියූ පැරණි පාළි ටීකාව, කච්චායන සූත්‍ර අංක අනුව. නිරුත්තිසාරමඤ්ජූසාවේ නිදානකථාව අනුව අරිමද්දනපුරයේ නරපතිජයසූර රජු දවස රාජ නිලධාරි ආචාර්යවරයෙකු විසින් රචිතයි. ටීකාවේ වෙනම විවරණයක් නැති සූත්‍ර ඒ බව දක්වා ඇත. [පි.] යනු මුද්‍රිත පොතේ පිටු.',
        note: P => P.slice(0, 6), head: st => { const s = kacHead(st), a = seq([['(සංප්‍යඞ්ටීකාපාඨ)', 1, 'ආරම්භකථා']]); return l => a(l) || kapHead(l) || s(l); } },
    'balavatara-saratthasangaha': { f: 'bal', title: 'සාරත්ථසඞ්ගහො (බාලාවතාරටීකා)', author: 'උත්තම මංගල බුද්ධඝෝෂ මහාථෙර; ගුණරතන හිමි (සංස්කරණය)', year: '1901', rup: 1, about: 'බාලාවතාරයේ පැරණි පාළි ටීකාව, සඤ්ඤා සිට කිතක දක්වා. මුල් පිටපතේ කියවිය නොහැකි තැන් [?] ලෙස ඇත; අවසානයේ 1901 මුද්‍රණයේ සුද්ධිපත්තං.',
        cover: 8, head: () => { const a = seq([['විඤ්ඤත්ති.', 1, '', 1], ['බාලාවතාරටීකා.', 1, 'ආරම්භගාථා']]); let n = 0; return l => { const r = a(l); if (r) return r; let m = l.match(/^\((\S+(?:කණ්ඩො|වණ්ණනා|පත්තං))\)$/); if (m) return [1, m[1], 1]; if (/^(සරසන්ධි|බ්‍යඤ්ජනසන්ධි|නිග්ගහීතසන්ධි|වොමිස්සකසන්ධි|පුමිත්ථිලිඞ්ගා|ඉත්ථිනපුංසකලිඞ්ගා|සඞ්ඛ්‍යාසද්දා|උපසග්ගනිපාත)$/.test(l)) return [2, l, 1]; m = l.match(/^(\d+)\. (.+)$/); if (m && +m[1] > n && l.length < 110) { n = +m[1]; return [3, l, 1, nm(m[2])]; } return null; }; } },
    'balavatara-suttavannana': { f: 'bal', title: 'බාලාවතාර සූත්‍රවර්ණනාව', author: 'වැලිතර ඤාණවිමල තිස්ස හිමි', year: '1914', rup: 1, about: 'බාලාවතාරයේ සූත්‍ර 464ක් සිංහලෙන්: සම්බන්ධය, පද විභාගය, පදාර්ථය, විග්‍රහය, නිර්දේශය හා සූත්‍රය උපන් සූත්‍රය. සූත්‍ර අංක පොතේ ඇති සැටියෙනි (අංක 385 එහි නැත).',
        cover: 34, head: () => { const a = seq([['විඥප්තිය.', 1, '', 1], ['TO', 1, 'කැපකිරීම'], ['ග්‍රන්ථාරම්භය.', 1, '', 1], ['බාලාවතාර සූත්‍රවර්ණනාව.', 1, 'සඤ්ඤා']]), z = seq([['(පඤ්ච සන්ධිය)', 2, 'පඤ්ච සන්ධිය', 1], ['බාලාවතාර රතනාකරපාරයාන', 1, 'අවසානය'], ['ග්‍රන්ථපරිසමාප්තිය.', 1, '', 1], ['ගුණානුස්මරණය', 1, '', 1]]); let n = 0, on = 0;
            const LV = { 9: [[1, 'සන්ධි'], [2, 'ස්වරසන්ධිය']], 43: [[1, 'නාමකාණ්ඩය'], [2, 'පුංලිඞ්ගය']], 213: [[1, 'සමාසය']], 239: [[1, 'තද්ධිතකාණ්ඩය']], 291: [[1, 'ආඛ්‍යාතකාණ්ඩය']], 362: [[1, 'කිතක කාණ්ඩය']], 430: [[1, 'කාරක කාණ්ඩය']] }, AFTER = { 'ස්වරසන්ධිය නිමි.': 'බ්‍යඤ්ජනසන්ධිය', 'බ්‍යඤ්ජනසන්ධිය නිමි.': 'නිග්ගහීතසන්ධිය', 'නිග්ගහීතසන්ධිය නිමි.': 'ව්‍යතිමිශ්‍රකසන්ධිය', 'පුංලිඞ්ගය නිමි.': 'ස්ත්‍රීලිඞ්ගය', 'ස්ත්‍රීලිඞ්ගය නිමි.': 'නපුංසකලිඞ්ගය', 'නපුංසකලිඞ්ගය නිමි.': 'සර්වනාම හා සෙසු නාම සූත්‍ර' }; let pend = null;
            const f = l => { const r = a(l); if (r) { if (r[1] === 'සඤ්ඤා') on = 1; return r; } if (!on) return null; const y = z(l); if (y) return y; const m = l.match(/^(\d+) (\D.*)$/); if (m && (+m[1] === n + 1 || (n === 384 && m[1] === '386')) && l.length < 250) { n = +m[1]; const pre = [...(LV[n] || []), ...(pend ? [[2, pend]] : [])]; pend = null; return [3, `${m[1]}. ${m[2]}`.replace(/\.$/, ''), 1, nm(m[2]), pre]; } if (AFTER[l]) pend = AFTER[l]; return null; }; f.end = () => { if (n !== 465 || pend) throw new Error('SV ' + n + pend); z.end(); }; return f; } },
    'pali-dhatupatha': { f: 'gram', title: 'පාලි ධාතුපාඨය', author: 'ඩයිනස් ඇන්ඩර්සන් හා හෙල්මර් ස්මිත් (සංස්කරණය)', year: '1921', about: 'පාළි ධාතු 639ක් අර්ථ සමඟ, ගණ හා අන්ත අකුර අනුව, සිංහල අකුරෙන්. මුල: Pāli Dhātupāṭha and Dhātumañjūsā (1921), පිටු 11–23.',
        cover: 6, head: () => l => { const m = l.match(/^([IVX]+(?:, (?:අ|බ්))?)\. — (.+? ගණය(?: \([^)]*\))?)/); return m ? [1, `${m[1]}. ${m[2]}`, m[0] === l ? 1 : 0] : null; } },
    'ekakkharakosa-sannaya': { f: 'dict', kind: 'dict', title: 'සන්න සහිත එකක්ඛරකොසය', author: 'සද්ධම්මකිත්ති මහාථෙර; සන්නය: වැලිතොට ඤාණතිලකතිස්ස හිමි', year: '1886', about: 'එක අකුරකින් වූ පාළි පදවල (ක, ඛං, ගො, ච, න …) අර්ථ ගාථා 120කින්, සිංහල සන්නය හා නිදසුන් සමඟ, අකුරු පිළිවෙළට.',
        cover: 14, head: () => seq([['සංඥාපනය.', 1, '', 1], ['පුබ්බාරම්භො.', 1, '', 1], ['සන්නසහිත', 1, 'එකක්ඛරකොසය: ආරම්භය'], ['(දැන් කච්චායනාදියෙහි', 1, 'ස්වර: අ'], ['(දැන් ආකාරයාගේ', 1, 'ස්වර: ආ'], ['(දැන් ඉකාරයාගේ', 1, 'ස්වර: ඉ'], ['(දැන් ඊකාර', 1, 'ස්වර: ඊ, උ'], ['(දැන් ඌකාර', 1, 'ස්වර: ඌ, එ, ඔ'],
            ['(මෙසේ ජිනවචනානුරූපවූ', 1, 'ක'], ['(දැන් ‘ඛං’', 1, 'ඛ'], ['(දැන් ‘ගො’', 1, 'ග'], ['(මෙසේ ශුද්ධනාමපදවූ ‘ගො’', 1, 'ගු, ගෙ, ඝ'], ['(මෙසේ කවර්ගයාගේ', 1, 'ච'], ...[['ච', 'ඡ'], ['ඡ', 'ජ'], ['ජ', 'ඣ'], ['ඣ', 'ඤ']].map(p), ['(මෙසේ චවර්ගීයාගේ', 1, 'ට'], ...[['ට', 'ඨ'], ['ඨ', 'ඩ']].map(p), ['(මෙසේ ‘ඩ’', 1, 'ඪ, ණ'], ['(මෙසේ මූර්ධන්‍ය ටවර්ගයාගේ', 1, 'ත'], ...[['ත', 'ථ'], ['ථ', 'ද']].map(p), ['(මෙසේ ‘ද’', 1, 'ධ'], ['(මෙසේ ‘ධ’', 1, 'න'], ['තවර්ගීය සමාප්තයි.', 1, 'ප', 2], ...[['ප', 'ඵ'], ['ඵ', 'බ'], ['බ', 'භ'], ['භ', 'ම']].map(p), ['(මෙසේ කවර්ගාදි', 1, 'ය'], ...[['ය', 'ර'], ['ර', 'ල'], ['ල', 'ව'], ['ව', 'ස'], ['ස', 'හ']].map(p), ['(දැන්‘ළ’', 1, 'ළ, අං'], ['නිගමන ගාථා', 1, '', 1]]) },
};
function p([a, b]) { return [new RegExp(`^\\(මෙසේ ?‘${a}’ ?කාරයාගේ`), 1, b]; }
function kapHead(l) { if (/^[2-4]\. \S+කප්පො$/.test(l) || l === '1. සන්ධිකප්පො') return [1, l, 1]; if (/^\S+ කණ්ඩො( \(\S+\))?$/.test(l)) return [2, l, 1]; return null; }

const dir = process.argv[2], only = process.argv.slice(3), SHAS = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/sent_json.sha256.json'), 'utf8')), bySha = new Map();
for (const f of fs.readdirSync(dir)) { const q = path.join(dir, f); if (fs.statSync(q).isFile()) bySha.set(crypto.createHash('sha256').update(fs.readFileSync(q)).digest('hex'), q); }
const IDX = path.join(OUT, 'index.json'), M = JSON.parse(fs.readFileSync(IDX, 'utf8')), norm = s => s.replace(/\s+/g, ' ').trim();
for (const [id, B] of Object.entries(SPEC)) {
    if (only.length && !only.includes(id)) continue; const file = bySha.get(SHAS[id]); if (!file) throw new Error(`${id}: ගොනුව හමු නොවීය, නැතහොත් වෙනස් වී ඇත`);
    const J = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\ufeff/, '')); let P = J.sections.flatMap(s => s.text.split(/\n\s*\n/)).flatMap(x => x.split('\n')).map(norm).filter(Boolean); const SRC = P.slice(); if (B.move) P = B.move(P);
    const S = [], add = (lv, t, src) => { const x = { lv, t, src: src || '', b: [] }; S.push(x); return x; }; let x = null, i = 0;
    if (B.note) { x = add(1, NOTE); x.b = B.note(P).slice(); i = x.b.length; x.b.push(FNLOST); x.app = 1; } else if (B.cover) { x = add(1, COVER); x.b = P.slice(0, B.cover); i = B.cover; }
    const st = { n: 0 }, H = B.head(st); let hold = 0; // 2 = ✻ ✻ ✻ හෝ දුන් ඡේදයට පසුව නව කොටස
    for (; i < P.length; i++) {
        const l = P[i], h = (id === 'kaccayanasara-sannaya' && x.t.match(/^[1-5]\./) ? (hold ? H(l) : null) : H(l, P[i + 1])); hold = l === '✻ ✻ ✻' ? 1 : 0;
        if (h && h[2] === 2 && id === 'ekakkharakosa-sannaya') { x.b.push(l); x = add(h[0], h[1]); continue; }
        if (!h) { x.b.push(l); continue; } for (const [lv, t] of h[4] || []) add(lv, t);
        x = add(h[0], h[1].replace(/\.$/, ''), h[2] === 1 ? l : ''); if (h[3]) x.key = h[3]; if (h[2] !== 1) x.b.push(l);
    }
    if (H.end) H.end(); if (B.kac && st.n !== 673) throw new Error(`${id}: සූත්‍ර ${st.n}`);
    for (const y of S) if (y.b.length && y.b[y.b.length - 1] === FNLOST) y.noteonly = 1;
    // පරීක්ෂාව: මූලයේ සෑම ඡේදයක්ම, එම පිළිවෙළට (මාරු කළ මාතෘකා පේළි දෙක හැර)
    const got = S.flatMap(y => [...(y.src ? [y.src] : []), ...y.b.filter(l => l !== FNLOST)]), want = B.move ? B.move(SRC.slice()) : SRC; if (got.length !== want.length || got.some((l, j) => l !== want[j])) throw new Error(`${id}: ඡේද ${got.length}/${want.length}`); if ([...got].sort().join('\n') !== [...SRC].sort().join('\n')) throw new Error(id + ': ඡේද වෙනස්');
    // වෙනම විවරණයක් නැති අනුයාත සූත්‍ර එක් කොටසකට
    let R = []; const nov = y => y.lv === 3 && y.src && y.b.length === 1 && NOV.test(y.b[0]) && /^\d+\. /.test(y.src);
    for (const y of S) { const z = R[R.length - 1]; if (nov(y)) { if (z && z.nv) { z.nv.push(y); continue; } R.push({ ...y, nv: [y] }); } else R.push(y); }
    R = R.map(y => { if (!y.nv) return y; if (y.nv.length === 1) return { ...y.nv[0], key: '' }; const n = y.nv.map(z => parseInt(z.src)); return { lv: 3, t: `සූත්‍ර ${n[0]}–${n[n.length - 1]}: වෙනම විවරණයක් නැත`, src: '', b: y.nv.flatMap(z => [z.src, ...z.b]) }; });
    // දීර්ඝ කොටස් බෙදීම
    const O = [], sent = l => { if (l.length <= 3000) return [l]; const o = []; let z = ''; for (const w of l.split(/(?<=[^\d\s]{2}[.?]) /)) { z += (z ? ' ' : '') + w; if (z.length > 900) { o.push(z); z = ''; } } if (z) o.push(z); if (o.join(' ') !== l) throw new Error('sent'); return o; }, pg = B.page ? l => l.replace(/\[(\d+(?:-ක)?)\]/g, '[පි. $1]') : l => l, VS = l => l.length < 90;
    for (const y of R) {
        y.b = y.b.flatMap(sent).map(pg); const len = l => l.length + 1, tot = y.b.reduce((a, l) => a + len(l), 0); if (tot <= 20000) { O.push(y); continue; }
        const n = Math.round(tot / 12000), tgt = tot / n; let z = { ...y, b: [] }, c = 0, q = 1; O.push(z);
        y.b.forEach((l, j) => { z.b.push(l); c += len(l); const nx = y.b[j + 1]; if (!nx || q >= n || c < tgt * q || ((VS(l) || VS(nx) || !/[.)”"—]$/.test(l)) && c < tgt * q + 5000)) return; q++; z = { ...y, t: `${y.t} — කොටස ${q}`, b: [], key: '', src: '' }; O.push(z); });
    }
    const link = {}, out = O.map((y, j) => { const r = y.key && (B.kac || B.rup) && !(y.b.length === 1 && NOV.test(y.b[0])) ? rupaOf(y.key) : ''; if (r) (link[r] = link[r] || []).push(j); return [y.lv, y.t, y.b.join('\n')]; });
    for (const y of out) if (!y[1] || /undefined|\*{4,}|\[\*\d|\t/.test(y[2]) || /සංස්කාරක සටහන|සංශෝධන සටහන/.test(y[1])) throw new Error(`${id}: ${y[1]}`);
    fs.writeFileSync(path.join(OUT, id + '.bin'), zlib.gzipSync(JSON.stringify(out), { level: 9 }));
    const short = t => (t.length <= 90 ? t : (t.slice(0, 90).replace(/\s+\S*$/, '').length > 45 ? t.slice(0, 90).replace(/\s+\S*$/, '') + ' …' : t.slice(0, 80).replace(/[^\u0d85-\u0dc6]+$/, '') + '…')), rec = { id, title: B.title, author: B.author, year: B.year, about: B.about, kind: B.kind || 'grammar', n: out.length, toc: out.map(y => [y[0], short(y[1])]), f: B.f };
    const at = M.books.findIndex(b => b.id === id); if (at >= 0) M.books[at] = rec; else { const q = M.books.findIndex(b => b.ocr); M.books.splice(q < 0 ? M.books.length : q, 0, rec); }
    for (const s of Object.keys(M.sutta)) { M.sutta[s] = M.sutta[s].filter(r => r[0] !== id); if (!M.sutta[s].length) delete M.sutta[s]; } for (const [r, v] of Object.entries(link)) for (const j of v) (M.sutta[r] = M.sutta[r] || []).push([id, j, 0]);
    console.log(id, 'කොටස්', out.length, 'ඡේද', SRC.length, 'දිගම', Math.max(...out.map(y => y[2].length)), 'KB', Math.round(fs.statSync(path.join(OUT, id + '.bin')).size / 1024), 'සබැඳි', Object.values(link).flat().length);
}
fs.writeFileSync(IDX, JSON.stringify(M));
