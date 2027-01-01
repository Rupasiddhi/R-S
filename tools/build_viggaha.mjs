// පද විග්‍රහ: "සීලං අස්ස අත්ථීති සීලවා" → data/24_vivarana/vg.bin   (gzip JSON { යතුර: [[විග්‍රහය, පදය, වර්ගය, පොතේ අංකය හෝ -1], …], '#': [පොත්වල නම්] })
// මූලාශ්‍ර: 1. අටුවා-ටීකා (data/14_atuwa; © Vipassana Research Institute)   2. කච්චායනවිග්ගහටීකා (tools/kaccayana_viggaha_tika.txt): දෙවන මූලාශ්‍රය; සමාස, තද්ධිත, කිතක වර්ගය හඳුනා ගැනීමටද
// පාඨය වෙනස් නොකරයි; වර්ගය දෙන්නේ විග්‍රහයේ හැඩයෙන් පැහැදිලි නම් පමණි.   භාවිතය: node tools/build_viggaha.mjs [නියැදි පද…]
import fs from 'fs'; import zlib from 'zlib'; import { createRequire } from 'module';
const rq = createRequire(import.meta.url), { key } = rq('../js/vivarana.js'), R = new URL('../data/', import.meta.url), { sinhala } = rq('../api/_lib/data.js'), L = 'a-zāīūṅñṭḍṇḷṃ';
/* ---------- පදය විග්‍රහයෙන්ම සෑදේද: පදයේ අකුරුවලින් අඩකටවත් වඩා විග්‍රහයේ තිබිය යුතුයි ---------- */
const flat = s => s.replace(/ā/g, 'a').replace(/ī/g, 'i').replace(/ū/g, 'u').replace(/[ṅñṇṃm](?=[kgcjṭḍtdpb])/g, 'n').replace(/([a-zṭḍṇḷñ])\1/g, '$1').replace(/([kgcjṭḍtdpb])\1h/g, '$1h');
const stem = w => flat(w).replace(/([aeiou]|ṃ|aṃ)+$/, '');
// “අත්ථීති, එතස්සාති” වැනි විග්‍රහ වචන පදයේ කොටස් ලෙස නොගනී (අත්තා ← අත්ථීති)
const bare = b => b.replace(/(^| )(atthīti|santīti|atthi|santi|etthāti|ettha|(m?et|y|im|m)?(assa|assā|esaṃ|āsaṃ|esanti|āsanti|assāti|issāti)|yena|etenāti|anenāti|etāyāti|etassa|etassā|so|sā|taṃ|te|ca|cāti|vā)(?= |$)/g, '$1').replace(/ +/g, ' ').trim();
function covered(w, body) { body = bare(body);
    const a = stem(w), ws = flat(body).split(' '); let i = 0, hit = 0;
    while (i < a.length) { let b = 0; for (const x of ws) for (let n = a.length - i; n > b; n--) { const at = x.indexOf(a.slice(i, i + n)); if (at >= 0 && (at === 0 || n >= 4 || i > 0 && n >= 3)) { b = n; break; } } if (b >= 2) { hit += b; i += b; } else i++; }
    return a.length ? hit / a.length : 0;
}
// පදයේ මුල විග්‍රහයේ පදයක මුලක්ද (නිෂේධ අ- / අන්- හැර: න මනාපං → අමනාපො)
const heads = (w, b) => { const a = stem(w), ws = flat(bare(b)).split(' '), at = x => x.length > 1 && ws.some(y => y.startsWith(x.slice(0, x.length > 3 ? 3 : 2)) || y.startsWith(x.slice(0, 2)) && x.length < 7); return at(a) || /(^| )(na|natthi|n'atthi|abhāvo)( |$)/.test(b) && /^an?/.test(a) && (at(a.replace(/^an/, '')) || at(a.slice(1))); };
/* ---------- වර්ගය ---------- */
const REL = '(?:yassa|yassā|yesaṃ|yāsaṃ|yasmiṃ|yena|yehi|assa|assā|etassa|etassā|etesaṃ|metesaṃ|etāsaṃ|yassāti|yesaṃti)';
function type(b) {
    if (/(^| )(yena|yassa|yassā|yesaṃ) .* (so|sā|te|taṃ)$/.test(b) && !/atthīti/.test(b)) return 'bahu'; if (/^\S+ (eva|yeva)( vā)? \S+$/.test(b) && !/ti$/.test(b)) return 'kamma';
    b = b.replace(/,/g, '').replace(/ vā$/, '').replace(/ (so|sā)(yaṃ)?$| te$/, ''); if (/samāhaṭ|samāhār/.test(b)) return 'digu'; if (/(etassa|yassa|assa) \S+ssāti$/.test(b)) return 'bahu'; const w = b.split(' ');
    if (new RegExp(`(?:^| )\\S* ?${REL} (?:\\S+ )?(?:atthi|santi|atthī|santī)t[iī]`).test(b) || /(atthīti|santīti)$/.test(b) && new RegExp(`(^| )${REL}( |$)|massa `).test(b)) return 'atthi';
    if (/(^| )(yassa|yassā|yesaṃ|yāsaṃ|yasmiṃ)( |āti|ti|$)|(assāti|etassāti|etassā?ti|etesanti|metesanti|esanti|yesanti|yassāti)( so| sā| te)?$|(^| )(yena|yassa) .* (so|sā|te|taṃ)$/.test(b) && !/atthīti/.test(b)) return 'bahu';
    if (/ ca (so|sā|taṃ|te|tāni|tā) .*c[āa](ti|eti)?$|ñca taṃ .*c[āa](ti)?$/.test(b)) return 'kamma';
    if (/^(\S+( ca|ñca) )+\S+( c[āa]|ñc[āa])(ti)?$/.test(b)) return 'dvanda';
    if (/^na \S+$/.test(b)) return 'na'; if (/ bhāvo$/.test(b) && w.length === 2) return 'bhava';
    if (/(etthāti|etenāti|etāyāti|anenāti|etehīti|etasmāti|etasminti)$/.test(b) && !/(?:[aāieoī]ti|nti)( |$)/.test(w.slice(0, -1).join(' '))) return 'bahu';
    return /(etthāti|etenāti|etāyāti|anenāti|etehīti|etasmāti|etasminti|[aāieoī]tīti|ntīti|tabb\S+ti|nīy\S+ti|iyatīti|atīti|īyatīti|etīti|otīti)$/.test(b) ? 'kita' : '';
}
const G = new Map(), put = (b, w, i, ty) => { const k = key(w), s = b.toLowerCase().replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, ''); if (!G.has(k)) G.set(k, new Map()); const M = G.get(k), o = M.get(s); if (o) o[4]++; else M.set(s, [b, w, ty === undefined ? type(b) : ty, i, 1]); };
/* ---------- 1. අටුවා-ටීකා ---------- */
const A = fs.readdirSync(new URL('14_atuwa/', R)).filter(f => /^tx_/.test(f)).sort().flatMap(f => JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('14_atuwa/' + f, R)))));
const END = `(?:[aāeiīo]tīti|ntīti|atthīti|santīti|ttāti|tthāti|nāti|yāti|ssāti|sanāti|s[aā]nti|minti|cāti|bb\\S{0,3}ti|hīti|smāti)`, QUO = /[‘’]{1,2}/g;
// ශීර්ෂ පදයෙන් (**X**ti), වාක්‍ය කොමාවකින් හෝ තිතකින් පසු ආරම්භ වේ
const RX = new RegExp(`(?:^|[.;,–)] |\\*\\*[’‘]*n?ti |\\bvā )((?:[${L}]+ ){0,11}[${L}]*${END}(?: vā| pi)?),? ([${L}]{3,40})(?=[.,;]| vā[.,;]|, )`, 'gi'), SO = new RegExp(`(?:^|[.;] |\\*\\*[’‘]*n?ti )((?:[${L}]+ )?(?:yena|yassa|yassā|yesaṃ|assa) (?:[${L}]+ ){1,6}?[${L}]+, (?:so|sā|te|taṃ)) ([${L}]{4,40})(?=[.,;])`, 'gi'), BH = new RegExp(`(?:^|[.;,] |\\*\\*[’‘]*n?ti )([${L}]{3,30}(?:ssa|no|ānaṃ|āya|ūnaṃ|īnaṃ) bhāvo) ([${L}]{4,40})(?=[.,;])`, 'gi');
const LEAD = /^(tattha|ettha|tatra|iti|idāni|tasmā|atha|athavā|apica|hi|pana|kiṃ|kasmā|ca|vā|evaṃ|tena|tathā|aparo nayo|puna|api ca|keci|apare|paṭhame|dutiye|tatiye|catutthe|pañcame|chaṭṭhe|sattame|aṭṭhame|navame|dasame|ekādasame) /i, NOT = /^(attho|adhippāyo|āha|vuttaṃ|vuccati|vuccanti|veditabb|daṭṭhabb|dasseti|dassent|sambandh|yojanā|padaṃ|vacanaṃ|ayaṃ|idaṃ|evaṃ|taṃ|te|so|sā|ettha|pāṭho|ādi|ādīsu|ādinā|vadanti|vadati|pucchi|evarūp|attha|imehi|tesaṃ|tassa)/;
A.forEach((p, i) => { const t = p[4].replace(QUO, '').replace(/\*\*[^*]{1,80}\*\*n?ti /g, '. ').replace(/\*\*/g, ''); for (const re of [RX, SO, BH]) for (const m of t.matchAll(re)) {
    let b = m[1].replace(/\*\*/g, '').trim(); let w = m[2].toLowerCase(); while (LEAD.test(b)) b = b.replace(LEAD, '');
    if (NOT.test(w) || b.split(' ').length < (re === BH ? 2 : 1) || b.length < 6 || /ti \S+.*ti$/.test(b) && /\b(āha|vuttaṃ|vuccati)\b/.test(b)) continue;
    b = b.toLowerCase().replace(/ (vā|pi)$/, ''); w = w.replace(/([oī])ti$/, '$1'); if (/(ati|eti|āti|anti|enti|[ei]|āya|ena|assa|esu|ūti|āhi|ehi|ato)$/.test(w) && !/[^n]t[ti]i$|[^t]i$/.test(w)) continue;
    // "… සඞ්ගණිකා, සා ආරාමො එතස්සාති": පෙර කොටසද ගනී
    if (/^(so|sā|taṃ|te|tāni) /.test(b) && t[m.index] === ',') { const h = t.slice(Math.max(0, m.index - 160), m.index).replace(/^[\s\S]*[.;,–]|^[\s\S]*\*\*n?ti /, '').replace(/\*\*/g, '').trim().toLowerCase(); if (h && h.split(' ').length < 8) b = h + ', ' + b; }
    const ws = b.split(' '); if (ws[0] === w && ws.length > 2) { ws.shift(); b = ws.join(' '); } if (ws.length > 10 || /(tabb[aā]ṃ?|ādi|mānaṃ)$/.test(w) || ws.slice(0, -1).some(x => /[īo]ti$/.test(x) || /āti$/.test(x) && !/(rāti|dāti|nāti|ṇhāti|yāti|hāti|bhāti|ghāti)$/.test(x)) || !heads(w, b) || /(^| )yathā |ādinā |(^| )(na |)(hotīti|bhavatīti|vuccatīti|paccupaṭṭhātīti|upaṭṭhātīti|paccupatiṭṭhatīti|sampajjatīti)( vā)?$/.test(b)) continue;
    const k = type(b), c = Math.max(covered(w, b), /(^| )(na|natthi) /.test(b) && /^an?/.test(w) ? covered(w.replace(/^a(n(?=[aāiīuūeo]))?(?:([kgcjṭḍtdpb])(?=\2))?/, ''), b) : 0); if (!k || k === 'kita' && ws.length > 8 || c < (k === 'kita' && ws.length < 3 ? .4 : .62) || k === 'bahu' && ws.some(x => flat(x).includes(stem(w)))) continue; put(b, w, i);
} });
const n1 = G.size, H = new Set(G.keys()); let n2 = 0;
/* ---------- 2. කච්චායනවිග්ගහටීකා: දෙවන මූලාශ්‍රය ---------- */
// අටුවා-ටීකාවල වඩා හොඳ අර්ථ ඇති, නොගැළපෙන නිරුක්ති (පරිශීලකයාගේ තීරණය)
const SKIP = new Set(['vatthālaṅkārādīhi na garahitabbanti']), CL = new Map(), CLS = { 'සමාසන්ත': 'samasa', 'තද්ධිතන්ත': 'taddhita', 'කිතන්ත': 'kita' };
const SI = {}; const V = { 'අ': 'a', 'ආ': 'ā', 'ඉ': 'i', 'ඊ': 'ī', 'උ': 'u', 'ඌ': 'ū', 'එ': 'e', 'ඔ': 'o' }, VS = { 'ා': 'ā', 'ි': 'i', 'ී': 'ī', 'ු': 'u', 'ූ': 'ū', 'ෙ': 'e', 'ො': 'o', '්': '' };
for (const c of 'k kh g gh ṅ c ch j jh ñ ṭ ṭh ḍ ḍh ṇ t th d dh n p ph b bh m y r l v s h ḷ'.split(' ')) SI[sinhala(c + 'a')] = c;
const rom = s => { let o = ''; s = s.replace(/[\u200b-\u200d]/g, ''); for (let i = 0; i < s.length; i++) { const c = s[i]; if (SI[c]) { o += SI[c]; if (s[i + 1] in VS) o += VS[s[++i]]; else o += 'a'; } else o += V[c] || (c === 'ං' ? 'ṃ' : c); } return o; };
for (const l of fs.readFileSync(new URL('../tools/kaccayana_viggaha_tika.txt', import.meta.url), 'utf8').split('\n')) {
    if (l[0] === '=') { const [a, c] = l.slice(2).split(' | '); CL.set(key(rom(a)), CLS[c]); }
    if (!l || /^[#@=]/.test(l)) continue; const x = rom(l.replace(/\([^)]*\)/g, ' ').replace(/[.,;‘’'"]+/g, ' ')).replace(/\s+/g, ' ').trim(), a = x.split(' '), w = a.pop(), b = a.join(' ').replace(/ṃti\b/g, 'nti').replace(/ vā$/, '');
    if (/[^a-zāīūṅñṭḍṇḷṃ ]/.test(x) || w.length < 4 || !b || SKIP.has(b) || a.length === 1 && !/ti$/.test(b)) continue;
    const c = covered(w, b), k = type(b) || (a.length === 2 && !/ti(pi)?$/.test(b) && /(ssa|no|ya|naṃ|sā|ena|esu|e|to|hi)$/.test(a[0]) && c > .75 ? 'tapp' : ''); if (c < .6) continue; n2++; put(b, w, -1, k || CL.get(key(w)) || '');
}
/* ---------- තේරීම: අට්ඨකථා ටීකාවලට පෙර, වාර ගණන, කෙටි බව; පදයකට අටුවා-ටීකා 8ක් හා පොතේ 1–2ක් දක්වා ---------- */
const w = {}; new Function('window', fs.readFileSync(new URL('14_atuwa/meta.js', R), 'utf8'))(w); const lay = w.AtuwaMeta.books.map(b => b[0]), O = {}, cnt = {};
for (const [k, M] of [...G].sort((a, b) => (a[0] < b[0] ? -1 : 1))) O[k] = pick([...M.values()].sort((a, b) => sc(b) - sc(a) || a[3] - b[3]));
function pick(l) { const at = l.filter(x => x[3] >= 0).slice(0, 8), bk = l.filter(x => x[3] < 0).sort((a, b) => !a[2] - !b[2]); return at.concat(bk.slice(0, at.length ? 1 : 2)); }
function sc(x) { return (x[3] < 0 ? 0 : lay[A[x[3]][0]] === 'a' ? 2 : 1) + Math.min(2, Math.log2(x[4])) - Math.abs(x[0].split(' ').length - 4) * .12; }
const BN = w.AtuwaMeta.books.map(b => b[1]); Object.values(O).flat().forEach(x => { x[3] = x[3] < 0 ? -1 : A[x[3]][0]; x.length = 4; }); const all = Object.values(O).flat(); all.forEach(x => { cnt[x[2] || '?'] = (cnt[x[2] || '?'] || 0) + 1; });
const b = zlib.gzipSync(JSON.stringify(Object.assign({ '#': BN }, O)), { level: 9 }); if (process.argv[2] !== '--try') fs.writeFileSync(new URL('24_vivarana/vg.bin', R), b);
console.log('අටුවා-ටීකා පද', n1, '| විග්ගහටීකා විග්‍රහ', n2, '| යතුරු', Object.keys(O).length, '| විග්‍රහ', Object.values(O).flat().length, JSON.stringify(cnt), 'KB', b.length >> 10);
process.argv.slice(3).forEach(x => console.log(x, JSON.stringify(O[key(x)])));
if (process.env.N) { const l = Object.values(O).flat(), e = l.length / process.env.N; for (let i = 0; i < process.env.N; i++) { const x = l[(i * e + e / 2) | 0]; console.log(x[2] || '?', '|', x[0], '=>', x[1], x[3] < 0 ? '(V)' : ''); } }
