// අටුවා-ටීකා පද විවරණ: "**X**ti අර්ථය." → data/24_vivarana/gl_NN.bin   (gzip JSON {යතුර: [[පදය, විවරණය, ඡේද අංකය, වාර ගණන], …]} හොඳම එක මුලින්)
// මූලාශ්‍රය: data/14_atuwa/tx_*.bin (© Vipassana Research Institute; වාණිජ නොවන භාවිතයට). පාඨය වෙනස් නොකරයි.   භාවිතය: node tools/build_vivarana.mjs
import fs from 'fs'; import zlib from 'zlib'; import { createRequire } from 'module';
const V = createRequire(import.meta.url)('../js/vivarana.js'), R = new URL('../data/', import.meta.url), OUT = new URL('24_vivarana/', R), NSH = V.NSH;
const A = fs.readdirSync(new URL('14_atuwa/', R)).filter(f => /^tx_/.test(f)).sort().flatMap(f => JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('14_atuwa/' + f, R)))));
const w = {}; new Function('window', fs.readFileSync(new URL('14_atuwa/meta.js', R), 'utf8'))(w); const lay = w.AtuwaMeta.books.map(b => b[0]);
// අර්ථයක් නොවන දේ: පාඨය ගැන සටහන්, කථා ආරම්භ, වෙනත් තැනකට යොමු කිරීම්
const BAD0 = /^(ettha|etthāpi|idaṃ|idha|imaṃ|iminā|imassa|imasmiṃ|ime|imāni|ca|pi|vā|pana|hi|evaṃ|etaṃ|ettāvatā|etena|etassa|ete|tassa|tattha|tatra|tena|yaṃ|yo|yena|yathā|yadi|kasmā|kiṃ|kathaṃ|keci|apare|āha|vadati|vuccati|ayaṃ|esa|so|sā|taṃ|dasseti|vuttaṃ|pāḷi|pāṭho|padaṃ|padassa|pade|padena|ettakaṃ|ito|atha|api|nāma|duka|tika|sabbaṃ|vacanaṃ|saddo|gāthā|gāthāya|sutt|satthā|bhagavā|pucch|vissajj|ādi|ādinā|ādīhi|ādīsu|ādīnaṃ|tiādi)(?=\s|$)/;
const BADX = /(kathesi|āha|vadati|dasseti|dassento|dassetuṃ|dassanatthaṃ|paṭhanti|pāṭho|pāṭhaseso|sambandho|sambandhitabb|yojetabb|yojanā|vibhatti|vacanaṃ|padaṃ|vuttanay|vuttamev|vuttan|vuttā|uttān|niddes|uddes|peyyāl|pucchati|pucchi|desetvā|sandhāya|vitthār|heṭṭhā|sesaṃ|ānetv|liṅgavipallās|veditabb|daṭṭhabb|gāthā|ārabbha|…pe…|jātaka|vattabb|avoca|vuccati|vuccanti|sakavādissa|karaṇavacan|sāmivacan|bhummavacan|\d)/;
const END = s => { const x = s.replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, ''); return /ṃ$/.test(x) ? 'ṃ' : /o$/.test(x) ? 'o' : /[āaeiīuū]$/.test(x) ? x.slice(-1).replace('ī', 'i').replace('ū', 'u') : ''; };
const G = new Map(); let n = 0;
A.forEach((p, i) => {
    for (const m of p[4].matchAll(/\*\*([^*]{2,60}?)\*\*(?:’’)?(n?ti) ([^*]{4,260}?)(?:[.;](?=\s|$)|,(?= \*\*)|$)/g)) {
        const h = (m[1].replace(/[‘’,.]/g, '').trim() + (m[2] === 'nti' ? 'ṃ' : '')).toLowerCase(), g = m[3].trim(); if (!/^[a-zāīūṅñṭḍṇḷṃ]{2,}$/.test(h) || /[?]|‘‘[^’]*$/.test(g)) continue;
        const l = g.toLowerCase(), ws = l.split(/\s+/); if (BAD0.test(l) || BADX.test(l.replace(/ti (attho|adhippāyo|vuttaṃ hoti)$/, ''))) continue;
        const core = l.replace(/,? ?(ti)? ?(attho|adhippāyo|vuttaṃ hoti)$/, '').split(/\s+/), k = V.key(h); if (V.key(core.join('')) === k) continue;
        // අර්ථය දක්වන පදය ශීර්ෂයේ විභක්තියේම තිබීම විශ්වාසයට හේතුවකි
        const same = END(core[core.length - 1]) === END(h) ? 2 : END(core[0]) === END(h) ? 1 : 0, sc = same + (/(attho|adhippāyo|vuttaṃ hoti)$/.test(l) ? 1 : 0) + (ws.length <= 9 ? 1.5 : ws.length <= 16 ? .5 : -1) + (ws.length > 1 && ws.length < 5 ? .4 : ws.length > 1 ? .2 : 0) + (lay[p[0]] === 'a' ? .4 : 0);
        if (sc < 1.4) continue; n++; if (!G.has(k)) G.set(k, new Map()); const M = G.get(k), s = V.key(l.replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '').replace(/ti(attho|adhippāyo|vuttaṃhoti)$/, '')), o = M.get(h + s); if (o) { o[3]++; if (sc > o[4]) o[4] = sc; } else M.set(h + s, [h, g, i, 1, sc]);
    }
});
const sh = Array.from({ length: NSH }, () => ({})); let kept = 0;
for (const [k, M] of G) {
    const l = [...M.values()].sort((a, b) => b[4] + Math.min(3, Math.log2(b[3]) * 1.2) - a[4] - Math.min(3, Math.log2(a[3]) * 1.2) || a[2] - b[2]), per = {}, o = [];
    for (const x of l) { per[x[0]] = (per[x[0]] || 0) + 1; if (per[x[0]] <= 4 && o.length < 10) o.push(x.slice(0, 4)); } sh[V.shard(k)][k] = o; kept += o.length;
}
fs.mkdirSync(OUT, { recursive: true }); let sz = 0; sh.forEach((o, i) => { const b = zlib.gzipSync(JSON.stringify(o), { level: 9 }); sz += b.length; fs.writeFileSync(new URL(`gl_${String(i).padStart(2, '0')}.bin`, OUT), b); });
console.log('විවරණ', n, 'යතුරු', G.size, 'තෝරාගත්', kept, 'MB', (sz / 1e6).toFixed(2));
