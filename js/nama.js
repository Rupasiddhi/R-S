/* සිංහල නාම වරනැගිල්ල: "සිංහල ශබ්දාවලිය" (ටී. කරුණාරත්න, 1883) — පරිවර්තනයේ සිංහල විභක්ති රූප සඳහා.
   අර්ථ දෙන පොතක් නොවේ. පොතේ වරනැගූ ශබ්ද හා "… මෙනි" යි එහි කියූ ශබ්ද පමණි; නොමැති පදයකට අනුමාන නොකරයි. */
(function (root) {
    'use strict';
    let load = null, wait = null;
    const SRC = 'සිංහල ශබ්දාවලිය (ටී. කරුණාරත්න, 1883)';
    // පොතේ 1883 අක්ෂර වින්‍යාසය: හෙතු, රොග, භාර්ය්‍යා = හේතු, රෝග, භාර්යා
    const FOLD = s => s.replace(/ේ/g, 'ෙ').replace(/ෝ/g, 'ො').replace(/ර්ය්‍ය/g, 'ර්ය');
    function parse(t) {
        const P = []; for (const l of t.split(/\r?\n/)) { if (!l || l[0] === '#') continue; if (l[0] === '=') { const [n, g] = l.slice(1).split('\t'); P.push({ n, g, c: {}, w: [] }); continue; } const p = P[P.length - 1]; if (l[0] === '+') { p.w = l.slice(1).split(' '); continue; } const [k, s, q] = l.split('\t'); p.c[k] = [s, q].map(x => (x ? x.split('/') : [])); }
        // ශබ්දයේ අගින් වෙනස් වන කොටස (d): මොනර → මොනරා (0), කිඳුරු → කිඳුරා (1). එම අගම ඇති ශබ්දවලට පමණක් එම රූප
        const by = new Map(), put = (k, e) => { if (!by.has(k)) by.set(k, []); by.get(k).push(e); };
        for (const p of P) {
            const all = Object.values(p.c).flat(2); let d = 0; while (d < p.n.length && !all.every(f => f.startsWith(p.n.slice(0, p.n.length - d)))) d++; const base = p.n.length - d;
            for (const w of [p.n, ...p.w]) {
                if (w !== p.n && (!base || (d && w.slice(-d) !== p.n.slice(-d)))) continue; const b = w.slice(0, w.length - d), conv = f => (w === p.n ? f : b + f.slice(base));
                const e = { stem: w, like: p.n, g: p.g, c: Object.fromEntries(Object.entries(p.c).map(([k, v]) => [k, v.map(l => l.map(conv))])) };
                for (const k of new Set([w, ...((e.c.nom || [[]])[0])])) put(k, e);
            }
        }
        const fold = new Map(); for (const [k, l] of by) { const f = FOLD(k); fold.set(f, [...(fold.get(f) || []), ...l]); }
        return { P, by, fold };
    }
    const ready = () => { if (!wait) { wait = load('nama.txt').then(b => parse(typeof b === 'string' ? b : new TextDecoder().decode(b))); wait.catch(() => { wait = null; }); } return wait; };
    // පදයක (ප්‍රකෘතිය හෝ පෙර විභක්ති එකවචනය) වරනැගිල්ල; ශබ්ද දෙකකට සමාන නම් හා රූප වෙනස් නම් null
    async function find(w) {
        w = String(w).normalize('NFC').trim(); const D = await ready(); let l = D.by.get(w) || [];
        if (!l.length) {        // දැන් ලියන අක්ෂර වින්‍යාසයෙන්: ප්‍රකෘති කොටස ඉල්ලූ පදයෙන්, ප්‍රත්‍යය පොතෙන්
            l = (D.fold.get(FOLD(w)) || []).map(e => { let n = 0; const all = Object.values(e.c).flat(2).map(f => f.replace(/ර්ය්‍ය/g, 'ර්ය')), k = FOLD(w); while (n < k.length && all.every(f => FOLD(f)[n] === k[n])) n++; const fix = f => w.slice(0, n) + f.replace(/ර්ය්‍ය/g, 'ර්ය').slice(n); return Object.assign({}, e, { stem: FOLD(e.stem) === k ? w : fix(e.stem), c: Object.fromEntries(Object.entries(e.c).map(([q, v]) => [q, v.map(x => x.map(fix))])) }); });
        }
        if (!l.length) return null;
        const nom = l.filter(e => e.stem !== w), u = nom.length ? nom : l; return new Set(u.map(e => JSON.stringify(e.c))).size === 1 ? u[0] : null;
    }
    // cases: [['dat','pl'],…] → ['පණ්ඩිතයන්ට (dat pl)', …]
    function pick(e, cases) {
        return [...new Set(cases.map(([k, n]) => { const f = ((e.c[k] || [])[n === 'pl' ? 1 : 0] || []).slice(0, 2); return f.length ? `${f.join(' / ')}${k === 'instr' && e.g !== 'a' ? ' විසින්' : ''} (${k} ${n})` : ''; }).filter(Boolean))];
    }
    const api = { SRC, ready, find, pick, setLoader(f) { load = f; } };
    if (typeof module === 'object' && module.exports) module.exports = api; root.SinhalaNama = api;
})(typeof window !== 'undefined' ? window : globalThis);
