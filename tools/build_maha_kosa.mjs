// මහා කෝෂය සෑදීම: node tools/build_maha_kosa.mjs   [--fresh]   (පෙර සෙවූ ප්‍රකෘති පවතින pada.txt වෙතින් ගනී; --fresh දුන් විට සියල්ල නැවත සොයයි, විනාඩි 2ක් පමණ)
//  pada.txt  — සන්න හා පොත්වල "**පාළි**, සිංහල;" යුගල, අත්ථුද්ධාර, අටුවා-ටීකා අනුව සකස් කළ අර්ථ, අභිධාන වචනමාලාව
//  dhatu.txt — ධාත්වත්ථවණ්ණනා, ධාතුපාඨය, සද්දනීති, සද්දසින්ධු, තත්වදීපිකා යන පොත්වල ධාතු අර්ථ එක තැනකට
// පොල්වත්තේ බුද්ධදත්ත හා සුමඞ්ගල ශබ්දකෝෂ (CC BY-NC-ND) හා ජයන්ති පරිවර්තනය (CC BY-ND) මෙහි පිටපත් නොකරයි; tools/kosa.mjs ඒවා සමඟ එකට පෙන්වයි.
import fs from 'fs'; import os from 'os'; import zlib from 'zlib'; import { fork } from 'child_process'; import { createRequire } from 'module';
const req = createRequire(import.meta.url), ROOT = new URL('..', import.meta.url).pathname, OUT = ROOT + 'data/25_maha_kosa/', T = req('../api/_lib/translate.js');
const { E, DT } = await T.engine();
if (process.argv[2] === '--worker') {
    process.on('message', async ws => { const o = {}; for (const w of ws) { const r = await E.analyze(w).catch(() => null); o[w] = r ? [...new Set(r.analyses.slice(0, 6).map(g => String(g.r.lemma).replace(/[\s\d.√]+/g, '')))].slice(0, 3) : []; } process.send(o, () => process.exit(0)); });
} else {
    const K = req('../js/maha-kosa.js'), DATA = req('../api/_lib/data.js').load(), gz = f => JSON.parse(zlib.gunzipSync(fs.readFileSync(ROOT + f))), ab = f => { const b = fs.readFileSync(ROOT + f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
    const S = E.toSinhala, R = t => E.toRoman(t).toLowerCase(); K.setRoman(E.toRoman);
    const SRC = { 'අ': 'අටුවා-ටීකා විවරණ අනුව මේ ඇප් එකට සකස් කළ අර්ථ', 'උ': 'අත්ථුද්ධාර (අටුවා-ටීකා); සිංහල මේ ඇප් එකට සකස් කළ ඒවා', 'රූ': 'රූපසිද්ධි සන්නය', 'ගා': 'රූපසිද්ධි ගාථා සන්නය' };
    const BOOKS = { 'වි': 'vinayamahanissaya', 'ප': 'padyavabodhini', 'සා': 'saddasaratthajalini', 'ත': 'tatvadipika' }, IX = JSON.parse(fs.readFileSync(ROOT + 'data/23_pothgula/index.json')).books;
    for (const [c, id] of Object.entries(BOOKS)) { const b = IX.find(x => x.id === id); SRC[c] = [b.title, b.author, b.year].filter(Boolean).join(', '); }
    const M = new Map(), add = (p, m, s, ref) => {
        p = p.replace(/^[^:]*:-+\s*/, '').replace(/^\s*\d+\s*[.)]\s*/, '').replace(/\[[^\]]*\]|\([^)]*\)|[“”‘’"'?!–—\-]/g, ' ').replace(/[,.;:=]/g, ' ').replace(/\s+/g, ' ').trim();
        m = m.replace(/\[[^\]]*\]/g, '').replace(/<[^>]*>/g, ' ').replace(/^\s*\([^)]*\)\s*/, '').replace(/^\s*\(/, '').replace(/\s+/g, ' ').replace(/^[\s,=:–-]+|[\s,=:–-]+$/g, ''); if ((m.match(/\(/g) || []).length !== (m.match(/\)/g) || []).length) m = m.replace(/[()]/g, '').trim();
        if (!p || !m || m.length < 2 || m.length > 90 || p.split(' ').length > 5 || !/^[\u0d80-\u0dff\u200d ]+$/.test(p) || /[ශෂඥෘඖඓැෑෛෞ]|යනු$|පදාර්ථ|සන්ධි|සමාස/.test(p)) return;
        if (!/[\u0d80-\u0dff]/.test(m) || /^(යන(ු|මේ|ුයි|ාදි)?|ය|යි|ද|නම්|හා|සහ|හෝ|යනුවෙන්|මෙහි දී)($|[ ,])|රූ\. ?\d|සූත්‍රයෙන් |සෙස්ස|සුගම|^\d|\*\*/.test(m)) return;
        if (R(m).replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '') === R(p).replace(/ /g, '')) return;
        const k = p + '\t' + m, x = M.get(k); if (x) x.n++; else M.set(k, { p, m, s, ref, n: 1 });
    };
    // තද අකුරු පාළි පදය, ඊළඟට ලකුණක් හා සිංහල අර්ථය, අවසානයට ; හෝ .
    const RE = /\*\*([^*\n]{1,90}?)[,=]?\*\*\s*[,=]\s*([^*;.\n]{2,130}?)\s*(?=[;.\n]|$)/g, pairs = (t, s, ref) => { for (const m of t.replace(/<br\s*\/?>/g, '\n').matchAll(RE)) add(m[1], m[2], s, ref); };
    const walk = (o, s, ref) => { if (typeof o === 'string') { if (o.includes('**')) pairs(o, s, ref); } else if (o && typeof o === 'object') { const r = o.sutta_number ? 'රූ. ' + o.sutta_number : ref; Object.values(o).forEach(x => walk(x, s, r)); } };
    for (const l of fs.readFileSync(ROOT + 'data/24_vivarana/si.txt', 'utf8').split('\n')) { const x = l.match(/^([^#=]+)=(.+)$/); if (x) x[2].split(';').forEach(m => add(S(x[1].trim()), m.trim(), 'අ', '')); }
    { const w = {}; w.window = w; new Function('window', fs.readFileSync(ROOT + 'js/pada-attha.js', 'utf8'))(w); for (const [k, l] of Object.entries(w.PadaAttha)) l.forEach(x => add(S(k), x[1], 'උ', S(x[0]))); }
    walk(DATA.w.SuttaDatabase, 'රූ', ''); walk(DATA.w.NamaGathaSanna, 'ගා', '');
    for (const [c, id] of Object.entries(BOOKS)) gz(`data/23_pothgula/${id}.bin`).forEach((x, i) => pairs(x[2], c, `${i}. ${x[1]}`.replace(/\s+/g, ' ').split(' · ')[0].slice(0, 40).trim()));
    // නිවැරදි කිරීම්: "පදය = අර්ථය" එකතු කරයි; "- පදය = අර්ථය" ඉවත් කරයි
    SRC['නි'] = 'අතින් එක් කළ අර්ථ (fix.txt)'; for (const l of fs.readFileSync(OUT + 'fix.txt', 'utf8').split('\n')) { const x = l.match(/^(- )?([^#=]+)=(.+)$/); if (!x) continue; const p = x[2].trim(), m = x[3].trim(); if (x[1]) M.delete(p + '\t' + m); else add(p, m, 'නි', ''); }
    const rows = [...M.values()], ws = [...new Set(rows.filter(x => !x.p.includes(' ')).map(x => K.norm(R(x.p))))], n = Math.max(1, os.cpus().length), old = {};
    if (!process.argv.includes('--fresh') && fs.existsSync(OUT + 'pada.txt')) K.parse(fs.readFileSync(OUT + 'pada.txt', 'utf8').split('\n')).rows.forEach(e => { if (!e.key) old[K.norm(R(e.pali))] = e.lemmas; });
    const todo = ws.filter(w => !old[w]);
    const lem = Object.assign(old, ...!todo.length ? [] : await Promise.all([...Array(n)].map((_, i) => new Promise((ok, no) => { const c = fork(new URL(import.meta.url).pathname, ['--worker']); c.on('message', ok); c.on('error', no); c.on('exit', e => e && no(new Error('worker ' + e))); c.send(todo.filter((_, j) => j % n === i)); }))));
    const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0); rows.sort((a, b) => cmp(a.p, b.p) || b.n - a.n || cmp(a.m, b.m));
    fs.writeFileSync(OUT + 'pada.txt', `# මහා කෝෂය: පාළි පද හා සිංහල අර්ථ. සෑදීම: tools/build_maha_kosa.mjs. නිවැරදි කිරීම් fix.txt හි ලියන්න.\n# පදය ⇥ ප්‍රකෘති ⇥ අර්ථය ⇥ මූලාශ්‍රය ⇥ තැන ⇥ වාර ගණන\n${Object.entries(SRC).map(x => `# @${x[0]}\t${x[1]}`).join('\n')}\n` + rows.map(x => [x.p, (lem[K.norm(R(x.p))] || []).join(' '), x.m, x.s, x.ref, x.n].join('\t')).join('\n') + '\n');
    const by = {}; rows.forEach(x => { by[x.s] = (by[x.s] || 0) + 1; }); console.log('pada', rows.length, 'words', ws.length, 'lemma', ws.filter(w => (lem[w] || []).length).length, 'phrases', rows.filter(x => x.p.includes(' ')).length, by);

    // ---- ධාතු ----
    req('../js/saddaniti.js'); const SN = globalThis.Saddaniti; SN.setLoader(async f => ab('data/13_saddaniti/' + f)); const sn = await SN.ready(), dt = await DT.ready(), GANA = DT.GANA;
    const AR = new Map(); for (const g of fs.readFileSync(OUT + 'artha.txt', 'utf8').split(/[;\n]/)) { const x = g.match(/^\s*([^#=]+)=(.+)$/); if (x) x[1].trim().split(/\s+/).forEach(k => AR.set(K.norm(k), x[2].trim())); }
    const seg = w => { // සංයුක්ත අර්ථ පදයක් දන්නා කොටස්වලට: gatikampanesu → gati + kampan
        const best = Array(w.length + 1); best[0] = [];
        for (let i = 0; i < w.length; i++) if (best[i]) for (let j = w.length; j > i + 1; j--) { const v = AR.get(w.slice(i, j)); if (!v || (j - i < 4 && !/^(dān|khay|pāk|mod|mad|rosa?|vās|vadh)$/.test(w.slice(i, j)) && (i || j < w.length))) continue; for (const e of [j, /[aāiīu]/.test(w[j] || '') ? j + 1 : j]) if (!best[e] || best[e].length > best[i].length + 1) best[e] = [...best[i], v]; }
        return best[w.length];
    };
    const one = w => { if (w.length > 5) w = w.replace(/ca$/, ''); w = w.replace(/^([kctp])\1h/, '$1h').replace(/^cch/, 'ch').replace(/^([^aāiīuūeo])\1/, '$1'); if (/.ādān/.test(w)) return null; /* hiṃsā + dāna ද ādāna ද යන්න අවිනිශ්චිතයි */ if (SN.SI[w]) return [SN.SI[w]]; const c = w.replace(/(ā|i|u)?(yaṃ|mhi|smiṃ)$/, '$1').replace(/(esu|e|aṃ|a|āni|ani)$/, '').replace(/(ī|ā|ū)su$/, (m, v) => ({ ī: 'i', ā: 'ā', ū: 'u' })[v]); for (const x of [c, c.replace(/[aāiīu]$/, ''), c + 'i']) { const r = AR.has(x) ? [AR.get(x)] : seg(x); if (r) return r; } return null; };
    const miss = new Map(), artha = a => { const t = K.norm(R(a).replace(/[,.\-–;]/g, ' ').replace(/ñca(?= |$)/g, 'ṃ')).replace(/ṃ (?=ca)/g, 'ṃ '), full = SN.SI[t]; if (full) return full; const l = t.split(/\s+/).filter(x => x && !/^(ca|vā|pi|ti|attho|atthe|iti)$/.test(x)), o = l.map(one); if (!o.length || o.some(x => !x)) { l.forEach((x, i) => { if (!o[i]) miss.set(x, (miss.get(x) || 0) + 1); }); return ''; } return [...new Set(o.flat())].join('; '); };
    const DS = { 'ව': 'ධාත්වත්ථවණ්ණනා (කුළුපණ වජිරඤාණ හිමි, 1927)', 'පා': 'පාලි ධාතුපාඨය', 'නී': 'සද්දනීති ධාතුමාලා', 'සි': 'ව්‍යාකරණ සද්දසින්ධු (සිංහල අර්ථය පොතේමය)', 'ත': SRC['ත'] + ' (සිංහල අර්ථය පොතේමය)' }, Q = [], put = (roots, gana, pali, si, s, no) => { const r = roots.map(x => K.norm(R(x))).filter(Boolean); if (r.length) [...new Set(r.map(K.bare))].forEach(b => Q.push([b, roots.map(x => S(K.norm(R(x)))).join(', '), gana, pali.replace(/\s+/g, ' ').trim(), si.replace(/\s+/g, ' ').trim(), s, String(no)])); };
    dt.v.forEach(e => put(e[1], e[3].map(g => GANA[g]).join(', '), e[2], artha(e[2]), 'ව', e[0]));
    dt.p.forEach(e => put(e[1], Array.isArray(e[3]) ? e[3].join(', ') : String(e[3] || ''), e[2], artha(e[2]), 'පා', e[0]));
    sn.d.forEach(e => put(e[0], GANA[e[2]], S(e[1]), artha(S(e[1])), 'නී', 'පි. ' + sn.p[e[3]][2]));
    { const w = {}; w.window = w; const D = ROOT + 'data/8_sabdakosa/'; for (const f of fs.readdirSync(D).filter(f => /^sk_\d+\.js$/.test(f)).sort()) new Function('window', fs.readFileSync(D + f, 'utf8'))(w); for (const l of Object.values(w.SabdaKosaData)) l.forEach(e => { const x = E.kosaParse(e); if (x.type === 'dhatu') put([String(e.h).replace(/[^\u0d80-\u0dff\u200d]/g, '')], GANA[x.gana], x.pali, x.si || artha(x.pali), 'සි', ''); }); }
    gz('data/23_pothgula/tatvadipika.bin').forEach((x, i) => { for (const m of x[2].matchAll(/\*\*([^*\n ]{1,12})\*\*\s*ධාතු[ව]?\s+([^,.;*()\n]{2,40}?(?: අර්ථ|ාර්ථ))/g)) if (!/කෙරෙන්|ධාතු|ප්‍රත්‍ය/.test(m[2])) put([m[1]], '', '', m[2].replace(/ අර්ථ$/, '').replace(/ාර්ථ$/, ''), 'ත', i); });
    const seen = new Set(), q = Q.filter(x => { const k = x.slice(0, 6).join('|'); return !seen.has(k) && seen.add(k); }).map((x, i) => [x, i]).sort((a, b) => cmp(a[0][0], b[0][0]) || a[1] - b[1]).map(x => x[0]);
    fs.writeFileSync(OUT + 'dhatu.txt', `# මහා කෝෂය: ධාතු අර්ථ. සෑදීම: tools/build_maha_kosa.mjs. පාළි අර්ථය පොතේමය; සිංහල අර්ථය (පොතේම නොවන විට) artha.txt අනුව මේ ඇප් එකට සකස් කළ එකකි.\n# ධාතුව ⇥ නාම ⇥ ගණය ⇥ පාළි අර්ථය ⇥ සිංහල අර්ථය ⇥ මූලාශ්‍රය ⇥ අංකය/පිටුව\n${Object.entries(DS).map(x => `# @${x[0]}\t${x[1]}`).join('\n')}\n` + q.map(x => x.join('\t')).join('\n') + '\n');
    console.log('dhatu', q.length, 'roots', new Set(q.map(x => x[0])).size, 'with si', q.filter(x => x[4]).length, 'missing', [...miss].sort((a, b) => b[1] - a[1]).slice(0, +process.env.MISS || 25).map(x => x.join(':')).join(' '));
}
