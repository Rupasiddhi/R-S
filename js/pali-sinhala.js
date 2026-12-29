/* පාලි-සිංහල ශබ්දකෝෂ: පදයක සිංහල අර්ථ, ශබ්දකෝෂයේ නම හා පිටුව සමඟ.
   දත්ත: data/16_pali_sinhala/ (tools/build_pali_sinhala.js) — CC BY-NC-ND 4.0; පාඨය වෙනස් නොකරයි. */
(function (root) {
    'use strict';
    const SRC = [
        { f: 'buddhadatta', short: 'බුද්ධදත්ත', name: 'පාලි-සිංහල අකාරාදිය', by: 'පොල්වත්තේ බුද්ධදත්ත හිමි', ab: { 'පු': 'පුල්ලිඞ්ග', 'ඉ': 'ඉත්ථිලිඞ්ග', 'න': 'නපුංසකලිඞ්ග', '3': 'තිලිඞ්ග', 'නි': 'නිපාත', 'පූ.ක්‍රි': 'පූර්ව ක්‍රියා', 'ක්‍රි.වි': 'ක්‍රියා විශේෂණ' } },
        { f: 'sumangala', short: 'සුමඞ්ගල', name: 'පාලි-සිංහල ශබ්දකෝෂය', by: 'මඩිතියවෙල සිරි සුමඞ්ගල හිමි', ab: { 'පු': 'පුල්ලිඞ්ග', 'ඉ': 'ඉත්ථිලිඞ්ග', 'න': 'නපුංසකලිඞ්ග', 'ති': 'තිලිඞ්ග', 'අ': 'අව්‍යය', 'ක්‍රි': 'ක්‍රියා', 'පු.ක්‍රි': 'පූර්ව ක්‍රියා', 'd': 'ධාතු', 'භු': 'භූවාදි', 'රු': 'රුධාදි', 'දි': 'දිවාදි', 'සු': 'ස්වාදි', 'කි': 'කියාදි', 'ත': 'තනාදි', 'චු': 'චුරාදි' } }
    ];
    let load = null, D = null, wait = null, roman = x => x;
    // අක්ෂර වින්‍යාසයේ සුළු වෙනස්කම් (ං / වර්ගාන්ත, ණ / න, ළ / ල)
    const exact = w => w.toLowerCase().replace(/ṃ(?=[kg])/g, 'ṅ').replace(/ṃ(?=[cj])/g, 'ñ').replace(/ṃ(?=[ṭḍ])/g, 'ṇ').replace(/ṃ(?=[td])/g, 'n').replace(/ṃ(?=[pb])/g, 'm').replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '');
    const loose = w => exact(w).replace(/ṇ/g, 'n').replace(/ḷ/g, 'l');
    // "අටනි(නී)", "අකනිට්ඨ(ක)" → වරහන නැතිව, වරහන සමඟ, අවසාන අකුර වෙනුවට
    function heads(h) {
        h = h.replace(/\s+\.?(?:පු|ඉ|න|නි|අ|ස|පූ|3)\.?$/, '').trim(); if (!h.includes('(')) return [h];
        const o = [h.replace(/\([^)]*\)/g, ''), h.replace(/[()]/g, '')], m = h.match(/^(.*?)[ක-ෆ](?:්[ක-ෆ])*[ා-ෳ]?\(([^)]*[ා-ෳ])\)(.*)$/); if (m && !m[3].includes('(')) o.push(m[1] + m[2] + m[3]);
        return o;
    }
    async function ready() {
        if (D) return D;
        if (!wait) { wait = Promise.all(SRC.map(async s => {
            const buf = await load(s.f + '.bin'), u = new Uint8Array(buf);
            const t = u[0] === 0x1f && u[1] === 0x8b ? await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(buf);
            const rows = JSON.parse(t), ex = new Map(), lo = new Map(), put = (m, k, i) => { const l = m.get(k); if (!l) m.set(k, [i]); else if (!l.includes(i)) l.push(i); };
            rows.forEach((r, i) => heads(r[0]).forEach(h => { const w = roman(h); put(ex, exact(w), i); put(lo, loose(w), i); }));
            return { rows, ex, lo };
        })).then(x => (D = x)); wait.catch(() => { wait = null; }); }
        return wait;
    }
    /* words: ප්‍රකෘති (roman); පළමුව හමු වන එකේ → [{src, head, html, page}] */
    function find(words) {
        if (!D) return []; const out = [];
        D.forEach((d, k) => { let l = null; for (const f of [['ex', exact], ['lo', loose]]) { for (const w of words) { l = w && d[f[0]].get(f[1](w)); if (l) break; } if (l) break; }
            (l || []).forEach(i => out.push({ src: SRC[k], head: d.rows[i][0], html: d.rows[i][1], page: d.rows[i][2] || 0 })); });
        return out;
    }
    // කෙටි අර්ථ පමණක්: ව්‍යාකරණ සංකේත, ධාතු හා ව්‍යුත්පත්ති සටහන් හැර
    function units(html) {
        const o = []; String(html).split(/<br\s*\/?>/).forEach(l => {
            if (/<r [^>]*>d<\/r>/.test(l)) { const a = l.lastIndexOf(')'); if (a < 0) return; l = l.slice(a + 1); }
            l.replace(/<r [^>]*>[^<]*<\/r>/g, '').replace(/<[^>]*>/g, '').replace(/\([^)]*\)?/g, '').split(/[;,.]/).forEach(x => { x = x.replace(/\s+/g, ' ').trim(); if (x && x.length < 46 && !/[=+()0-9]/.test(x)) o.push(x); });
        }); return o;
    }
    // [පෙළ, ව්‍යාකරණ සංකේතයක්ද] කොටස්
    const runs = e => String(e.html).split(/(<r [^>]*>[^<]*<\/r>|<br\s*\/?>)/).filter(Boolean).map(x => { const m = x.match(/^<r [^>]*>([^<]*)<\/r>$/); return m ? [e.src.ab[m[1].trim().replace(/\.$/, '')] || m[1].trim(), 1] : /^<br/.test(x) ? ['\n', 0] : [x.replace(/<[^>]*>/g, ''), 0]; });
    root.PaliSinhala = { ready, find, units, runs, heads, SRC, setLoader(f) { load = f; }, setRoman(f) { roman = f; } };
})(typeof window !== 'undefined' ? window : globalThis);
