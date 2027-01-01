/* අටුවා-ටීකා අනුව පදයේ අර්ථය: "**මිච්ඡාසතී**ති සතිපටිපක්ඛභූතො අකුසලචිත්තුප්පාදො" වැනි විවරණ (data/24_vivarana — tools/build_vivarana.mjs)
   සිංහල අර්ථ (si.txt) ඒ විවරණ අනුව මේ ඇප් එකට සකස් කළ ඒවාය. */
(function (root) {
    'use strict';
    const NSH = 64, C = new Map(); let load = null, SI = null;
    // පඨමා විභක්ති රූප එකම යතුරකට: dhammo, dhammaṃ, dhammā → dhamma
    const key = w => String(w).toLowerCase().replace(/ṁ/g, 'ṃ').replace(/ṃ$/, '').replace(/[oā]$/, 'a').replace(/ī$/, 'i').replace(/ū$/, 'u');
    const shard = k => { let h = 2166136261; for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619); return (h >>> 0) % NSH; };
    const once = (n, f) => { if (!C.has(n)) { const p = load(n).then(f); p.catch(() => C.delete(n)); C.set(n, p); } return C.get(n); };
    const gz = async b => { const u = new Uint8Array(b); return JSON.parse(u[0] === 0x1f && u[1] === 0x8b ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(b)); };
    const parse = b => { const m = new Map(); new TextDecoder().decode(b).split('\n').forEach(l => { const x = l.match(/^([^#=]+)=(.+)$/); if (x) m.set(key(x[1].trim()), x[2].split(';').map(y => y.trim()).filter(Boolean)); }); return m; };
    /* w: ලියූ රූපය, names: ප්‍රකෘති → { si: [සිංහල අර්ථ], gl: [{ head, text, para, n }] } ; ලියූ රූපයම විවරණය කළ තැන් මුලින් */
    async function find(w, names) {
        const ks = [...new Set([...names, w].filter(Boolean).map(x => key(String(x).replace(/[\s\d.√]+/g, ''))))], S = SI || (SI = await once('si.txt', parse).catch(() => null)), gl = [], seen = new Set();
        for (const k of ks) { const d = await once(`gl_${String(shard(k)).padStart(2, '0')}.bin`, gz); for (const [head, text, para, n] of (Object.prototype.hasOwnProperty.call(d, k) && d[k]) || []) if (!seen.has(text)) { seen.add(text); gl.push({ head, text, para, n }); } }
        const nm = names.map(key), same = x => (x.head === w ? 2 : nm.includes(key(x.head)) ? 1 : 0);
        return { si: (S && ks.map(k => S.get(k)).find(Boolean)) || [], gl: gl.map((x, i) => [x, i]).sort((a, b) => same(b[0]) - same(a[0]) || a[1] - b[1]).map(x => x[0]) };
    }
    /* පද විග්‍රහ (vg.bin, tools/build_viggaha.mjs) → [{ v: විග්‍රහය, head, type, book }] ; අටුවා-ටීකා මුලින්, කච්චායනවිග්ගහටීකා (own: false) අවසානයට */
    async function viggaha(w, names) {
        const d = await once('vg.bin', gz), out = [];
        for (const k of new Set([...names, w].filter(Boolean).map(x => key(String(x).replace(/[\s\d.√]+/g, ''))))) if (k !== '#' && Object.prototype.hasOwnProperty.call(d, k)) for (const [v, head, type, b] of d[k]) out.push({ v, head, type, at: b >= 0, book: b >= 0 ? d['#'][b] : 'කච්චායනවිග්ගහටීකා' });
        return out.sort((a, b) => b.at - a.at);
    }
    const api = { viggaha, key, shard, NSH, find, setLoader(f) { load = f; } };
    root.Vivarana = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
