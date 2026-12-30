/* ධාත්වත්ථවණ්ණනාව (කුළුපණ වජිරඤාණ හිමි, 1927) හා පාලි ධාතුපාඨය: ධාතුවක අර්ථ, ගණ, රූප හා පොතේම පද විග්‍රහ.
   දත්ත: data/22_dhatu/text.bin (tools/build_dhatu.py). පොත්වල පාඨය එසේම; මෙහි කරන්නේ සෙවීම පමණි. */
(function (root) {
    'use strict';
    let load = null, D = null, wait = null, R = t => t, exact, bares, defs;
    const GANA = ['', 'භූවාදි', 'රුධාදි', 'දිවාදි', 'ස්වාදි', 'කියාදි', 'ගහාදි', 'තනාදි', 'චුරාදි'];
    const NAS = { k: 'ṅ', g: 'ṅ', c: 'ñ', j: 'ñ', ṭ: 'ṇ', ḍ: 'ṇ', t: 'n', d: 'n', p: 'm', b: 'm' }, L = 'a-zāīūṅñṭḍṇḷṃ';
    const rom = t => R(String(t)).toLowerCase().replace(/ṁ/g, 'ṃ').replace(/ṃ(?=[kgcjṭḍtdpb])/g, (m, i, s) => NAS[s[i + 1]]);
    // ධාතුවේ ව්‍යඤ්ජනාන්ත රූපය: පච → pac; ඉ-අනුබන්ධයෙන් නිග්ගහීතාගමය: අකි → aṅk
    function bare(r) {
        const m = r.match(/^(.*[aāiīuūeo])([kgcjṭḍtdpb]h?)i$/); if (m) return m[1] + NAS[m[2][0]] + m[2];
        return /[aāiīuūeo][^aāiīuūeo]+[auū]$/.test(r) ? r.slice(0, -1) : r;
    }
    const add = (m, k, v) => { if (!m.has(k)) m.set(k, []); if (!m.get(k).includes(v)) m.get(k).push(v); };
    // “…තීති X”, “…එත්ථාති X”: පොත ඒ ධාතුවෙන් විග්‍රහ කරන පද
    const DEF = new RegExp(`(?:t[iī]ti|[aā]ti|antīti|assāti|tth[aā]ti|etenāti|etāyāti|ta?bboti|yoti|bbanti)(?: vā| pi)? ([${L}]{3,})(?=[,.;(]| vā[,.( ]|\\s*$)`, 'g'), NOT = /^(atth[oā]|vutt|pāṭh|pāḷi|vada|ādi|ādī|ādayo|ādinā|ettha|tattha|yoj|dhātu|paṭh|keci|eke|apare|aññe|sadd|viggah|ñā|vucc|ca$|pana$|daṭṭh|veditabb|rūpaṃ$|iccād|ācariy|suttaṃ$|gāthā|pad[ao]|dassan|nāma$|abhidhān|katthaci|kathaṃ|yathā|tathā|bhagavā|bhikkhave|āha)|(attho|tthasaṅgahe|tthasaṅgaho|mañjūsāyaṃ|ṭīkāyaṃ|vuttiyaṃ|niyaṃ|bhaṭṭo)$/;
    function boot(d) {
        D = d; exact = new Map(); bares = new Map(); defs = new Map();
        [['v', 1], ['p', 1]].forEach(([k, j]) => d[k].forEach((e, i) => e[j].forEach(x => { const r = rom(x); add(exact, k + r, i); add(bares, k + bare(r), i); })));
        d.v.forEach((e, i) => { for (const m of rom(e[4]).replace(/[’‘']/g, '').matchAll(DEF)) if (!NOT.test(m[1])) add(defs, m[1], i); });
        return D;
    }
    async function ready() {
        if (D) return D;
        if (!wait) { wait = (async () => { const b = await load('text.bin'), u = new Uint8Array(b); return boot(JSON.parse(u[0] === 0x1f && u[1] === 0x8b ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(b))); })(); wait.catch(() => { wait = null; }); }
        return wait;
    }
    const V = (i, words) => { const e = D.v[i], t = rom(e[4]), w = words.filter(x => x.length > 2 && new RegExp(`(?<![${L}])${x}(?![${L}])`).test(t)); return { no: e[0], roots: e[1], artha: e[2], gana: e[3], ganaName: e[3].map(g => GANA[g]).join(', '), text: e[4], notes: e[5], own: w, def: words.some(x => (defs.get(x) || []).includes(i)) }; };
    const P = i => { const e = D.p[i]; return { no: e[0], roots: e[1], artha: e[2], ganaName: e[3] }; };
    /* names: ධාතු නාම (gamu, gam); words: සෙවූ පදය හා එහි මුල් රූප; gana: ශබ්දකෝෂයේ ගණය
       → { v: ධාත්වත්ථවණ්ණනාවේ එම ධාතුව, p: ධාතුපාඨයේ, d: වෙනත් ධාතුවකින් මේ පදය විග්‍රහ කළ තැන් } */
    function find(names, words, gana) {
        const ns = [...new Set((names || []).filter(Boolean).map(rom))], ws = [...new Set((words || []).filter(Boolean).map(rom))];
        const get = k => { const a = ns.flatMap(n => exact.get(k + n) || []), b = ns.flatMap(n => bares.get(k + bare(n)) || []); return [...new Set([...a, ...b])]; };
        const vi = get('v'), rank = x => (x.def ? 4 : 0) + (x.own.length ? 2 : 0) + (gana && x.gana.includes(gana) ? 1 : 0);
        const v = vi.map(i => V(i, ws)).map((x, i) => [x, i]).sort((a, b) => rank(b[0]) - rank(a[0]) || a[1] - b[1]).map(x => x[0]);
        return { v, p: get('p').map(P), d: [...new Set(ws.flatMap(w => defs.get(w) || []))].filter(i => !vi.includes(i)).map(i => V(i, ws)) };
    }
    root.Dhatu = { ready, find, rom, bare, GANA, isRoot: w => !!D && ['v', 'p'].some(k => exact.has(k + rom(w))), all: () => D, defs: () => defs,
        NAME: 'ධාත්වත්ථවණ්ණනාව', BY: 'කුළුපණ වජිරඤාණ හිමි, 1927', PNAME: 'පාලි ධාතුපාඨය', PBY: 'Andersen හා Smith සංස්කරණය (1921) ඇසුරින්', setLoader(f) { load = f; }, setRoman(f) { R = f; } };
})(typeof window !== 'undefined' ? window : globalThis);
