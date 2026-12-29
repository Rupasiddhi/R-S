/* අභිධානප්පදීපිකාව හා එහි ටීකාව: පදයක් එන ගාථා (සමානාර්ථ පද / අර්ථ) හා ටීකාවේ විග්‍රහය, ධාතුව.
   දත්ත: data/15_abhidhana/text.bin (tools/build_abhidhana.js) — © Vipassana Research Institute, වාණිජ නොවන භාවිතයට. */
(function (root) {
    'use strict';
    let load = null, D = null, wait = null, byNo = null;
    async function ready() {
        if (D) return D;
        if (!wait) { wait = (async () => {
            const buf = await load('text.bin'), u = new Uint8Array(buf);
            const t = u[0] === 0x1f && u[1] === 0x8b ? await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(buf);
            const d = JSON.parse(t); byNo = new Map(d.v.map((x, i) => [x[0], i])); D = d; return D;
        })(); wait.catch(() => { wait = null; }); }
        return wait;
    }
    const own = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : []);
    // ඡේදයෙන් පදය තද අකුරින් එන වාක්‍යය හා ඊළඟ වාක්‍යය (ධාතුව / ප්‍රත්‍යය කියන තැන) — පාඨය වෙනස් නොකර
    function excerpt(text, mk) {
        const ss = text.match(/[^.?]+(?:[.?]+(?:\)|\*\*)*\s*|$)/g) || [text], W = /[a-zāīūṅñṭḍṇḷṃ]+/g;
        let bold = false; const hit = ss.map(s => { let h = false; s.split('**').forEach((x, i) => { if (i) bold = !bold; if (bold && (x.toLowerCase().match(W) || []).some(mk)) h = true; }); return h; });
        const a = hit.indexOf(true); if (a < 0) return null;
        let i = a, j = a + 1; while (j < ss.length && ss.slice(i, j + 1).join('').length < 420 && (j === a + 1 || hit[j])) j++;
        let c = ss.slice(i, j).join('').trim(); if ((ss.slice(0, i).join('').split('**').length - 1) % 2) c = '**' + c; if ((c.split('**').length - 1) % 2) c += '**';
        return (i ? '… ' : '') + c + (j < ss.length ? ' …' : '');
    }
    /* lemma: ශබ්දකෝෂ ප්‍රකෘතිය; mk: පදයේ රූපයක්ද යන්න → [{no, head, text, t: [{text, cut}]}], ටීකාව විවරණය කළ ගාථා මුලින් */
    function find(lemma, mk) {
        if (!D) return []; const iv = own(D.iv, lemma), it = own(D.it, lemma), m = new Map(iv.map(i => [i, []]));
        it.forEach(k => { const [a, b] = D.t[k]; let i = iv.find(x => D.v[x][0] >= a && D.v[x][0] <= b); if (i === undefined) i = byNo.get(a); if (i === undefined) return; if (!m.has(i)) { const f = D.v[i][2].toLowerCase(); if (!f.replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '').includes(lemma.slice(0, Math.max(3, lemma.length - 1)))) return; m.set(i, []); } m.get(i).push(k); });
        return [...m].map(([i, ks]) => ({ no: D.v[i][0], head: D.h[D.v[i][1]], text: D.v[i][2], t: ks.map(k => { const c = excerpt(D.t[k][2], mk); return { text: D.t[k][2], cut: c && c.length < D.t[k][2].length ? c : null }; }) }))
            .sort((a, b) => (b.t.length > 0) - (a.t.length > 0) || a.no - b.no);
    }
    root.Abhidhana = { ready, find, excerpt, verse: n => (D && byNo.has(n) ? D.v[byNo.get(n)] : null), setLoader(f) { load = f; } };
})(typeof window !== 'undefined' ? window : globalThis);
