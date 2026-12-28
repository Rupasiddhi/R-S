/* අට්ඨකථා හා ටීකා සම්පූර්ණ පාඨය: පදයක් වැඩියෙන්ම විවරණය කළ ඡේද.
   දත්ත: data/14_atuwa/ (tools/build_commentary.py) — © Vipassana Research Institute, වාණිජ නොවන භාවිතයට. */
(function (root) {
    'use strict';
    let load = null, M = null, wait = null; const C = new Map();
    async function gz(name) {
        if (!C.has(name)) {
            const p = load(name).then(async b => { const u = new Uint8Array(b); return JSON.parse(u[0] === 0x1f && u[1] === 0x8b ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(b)); });
            p.catch(() => C.delete(name)); C.set(name, p); if (C.size > 24) C.delete(C.keys().next().value);
        }
        return C.get(name);
    }
    const ready = () => { if (M) return Promise.resolve(M); if (!wait) { wait = Promise.resolve(root.AtuwaMeta || load('meta.js')).then(() => (M = root.AtuwaMeta)); wait.catch(() => { wait = null; }); } return wait; };
    const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
    async function para(i) {
        await ready(); if (i < 0) return null;
        const c = await gz(`tx_${String(Math.floor(i / M.ch)).padStart(3, '0')}.bin`).catch(() => null), p = c && c[i % M.ch]; if (!p) return null;
        return { i, layer: M.books[p[0]][0], book: M.books[p[0]][1], bi: p[0], vol: Math.floor(p[1] / 10000), page: p[1] % 10000, num: p[2], head: M.heads[p[3]], text: p[4] };
    }
    // keys: පදය හා එහි ප්‍රකෘති → { total, a: [ඡේද අංක], t: [ඡේද අංක] } (හොඳම ඒවා මුලින්)
    async function find(keys) {
        await ready(); const o = { total: 0, a: [], t: [] };
        for (const k of [...new Set(keys)].filter(Boolean)) {
            const d = await gz(`lm_${String(fnv(k.replace(/ṃ/g, 'M')) % M.shards).padStart(3, '0')}.bin`), e = Object.prototype.hasOwnProperty.call(d, k) && d[k]; if (!e) continue;
            o.total = Math.max(o.total, e[0]); e[1].forEach(x => { if (!o.a.includes(x)) o.a.push(x); }); e[2].forEach(x => { if (!o.t.includes(x)) o.t.push(x); });
        }
        return o;
    }
    root.Atuwa = { find, para, ready, setLoader(f) { load = f; } };
})(typeof window !== 'undefined' ? window : globalThis);
