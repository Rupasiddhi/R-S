/* පාළි වාක්‍යයක් / ඡේදයක් බුද්ධ ජයන්ති ත්‍රිපිටක පෙළේ සොයා එහි සිංහල පරිවර්තනය ලබා ගැනීම.
   දත්ත: data/12_bjt/ (tools/build_bjt.py) — © tipitaka.lk, CC BY-ND 4.0; පාඨය කිසිසේත් වෙනස් නොකරයි. */
(function (root) {
    'use strict';
    let load = null, META = null;
    const cache = new Map();
    const FOLD = { 'ā': 'a', 'ī': 'i', 'ū': 'u', 'ṇ': 'n', 'ñ': 'n', 'ṅ': 'M', 'ḷ': 'l', 'ṭ': 't', 'ḍ': 'd', 'ṃ': 'M', 'ṁ': 'M', v: 'b' };
    // මුද්‍රණ අතර අක්ෂර වෙනස්කම් (දීර්ඝ/හ්‍රස්ව, ණ/න, ද්විත්ව, නිග්ගහීත) නොසලකන රූපය — build_bjt.py හි norm() හා සමානයි
    const norm = r => r.replace(/[āīūṇñṅḷṭḍṃṁv]/g, c => FOLD[c]).replace(/([bcdgjklmnpsty])\1/g, '$1').replace(/[nm](?=[bcdgjklmnpsthyr]|$)/g, 'M');
    // පෙළේ පද: [{ raw, r, n }]
    function tokens(t) {
        const s = String(t).normalize('NFC').replace(/\{[^}]*\}/g, '').replace(/[*_$]/g, '');
        const out = [];
        for (const m of s.matchAll(/[\u0d80-\u0ddf\u200b-\u200d’‘'\u0300-\u036fA-Za-zāīūṅñṭḍṇḷṃṁĀĪŪṄÑṬḌṆḶṂṀ]+/g)) {
            const raw = m[0].replace(/^[’‘'\u200b-\u200d]+|[’‘'\u200b-\u200d]+$/g, ''), bare = raw.replace(/[’‘'\u200b-\u200d]/g, '');
            if (!bare) continue;
            const r = /[\u0d80-\u0ddf]/.test(bare) ? root.PadaEngine.toRoman(bare) : bare.toLowerCase().replace(/ṁ/g, 'ṃ');
            const n = norm(r); if (n) out.push({ raw, r, n, at: m.index });
        }
        return out;
    }
    const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
    const pairs = ts => ts.slice(1).map((t, i) => fnv(ts[i].n + ' ' + t.n));
    const picks = (hs, w) => { if (hs.length <= w) return new Set(hs); const o = new Set(); for (let i = 0; i + w <= hs.length; i++) o.add(Math.min(...hs.slice(i, i + w))); return o; };

    async function gunzip(buf) {
        const u = new Uint8Array(buf);
        if (u[0] !== 0x1f || u[1] !== 0x8b) return buf;                       // server එක දැනටමත් දිගහැර ඇත්නම්
        return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }
    const file = name => {
        if (!cache.has(name)) {
            const p = load(name).then(gunzip); p.catch(() => cache.delete(name)); cache.set(name, p);
            if (cache.size > 160) cache.delete(cache.keys().next().value);
        }
        return cache.get(name);
    };
    async function ready() { if (!META) { if (!root.BJTMeta) await load('meta.js'); META = root.BJTMeta; } return META; }
    const docs = new Map();
    async function doc(i) {
        if (!docs.has(i)) { if (docs.size > 6) docs.delete(docs.keys().next().value); docs.set(i, JSON.parse(new TextDecoder().decode(await file(`tx_${META.files[i][0]}.bin`)))); }
        return docs.get(i);
    }
    async function postings(h) {
        const u = new Uint32Array(await file(`ix_${String(h % META.shards).padStart(3, '0')}.bin`)), n = u[0], k = Math.floor(h / META.shards);
        let a = 0, b = n - 1;
        while (a <= b) { const m = (a + b) >> 1, x = u[2 + m]; if (x === k) { const o = 2 + n + m, s = 2 + n + n + 1; return u.subarray(s + u[o], s + u[o + 1]); } if (x < k) a = m + 1; else b = m - 1; }
        return [];
    }
    const fileOf = id => { let a = 0, b = META.files.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (META.files[m][1] <= id) a = m; else b = m - 1; } return a; };
    const NIK = { 'vp': 'විනයපිටකය', 'dn': 'දීඝනිකාය', 'mn': 'මජ්ඣිමනිකාය', 'sn': 'සංයුත්තනිකාය', 'an': 'අඞ්ගුත්තරනිකාය', 'kn': 'ඛුද්දකනිකාය', 'ap': 'අභිධම්මපිටකය', 'anya': '' };
    const BOOK = { khp: 'ඛුද්දකපාඨ', dhp: 'ධම්මපද', ud: 'උදාන', iti: 'ඉතිවුත්තක', snp: 'සුත්තනිපාත', vv: 'විමානවත්ථු', pv: 'පෙතවත්ථු', thag: 'ථෙරගාථා', thig: 'ථෙරීගාථා', jat: 'ජාතක', mn: 'මහානිද්දෙස', nc: 'චූළනිද්දෙස', ps: 'පටිසම්භිදාමග්ග', ap: 'අපදාන', bv: 'බුද්ධවංස', cp: 'චරියාපිටක', nett: 'නෙත්තිප්පකරණ', petk: 'පෙටකොපදෙස' };
    // එකම පාඨය තැන් කිහිපයක ඇති විට: මුල් සූත්‍රය, නිද්දෙස / නෙත්ති වැනි පසු උද්ධෘතවලට පෙර
    const LATE = /^(kn-(mn|nc|ps|nett|petk|jat|ap)|ap|anya)(-|$)/, late = i => (LATE.test(META.files[i][0]) ? 1 : 0);
    function pathOf(fi, d, at) {
        const f = META.files[fi]; let h = new Map((f[3] || []).map(x => [x[0], x[1]]));
        for (let i = 0; i <= at; i++) { const e = d.e[i]; if (e[1] !== 'heading') continue; const l = e[2] || 1; [...h.keys()].forEach(k => { if (k <= l) h.delete(k); }); h.set(l, e[3]); }
        const clean = t => t.replace(/\{[^}]*\}|\*\*|__|\$\$/g, '').replace(/\s+/g, ' ').replace(/\.$/, '').trim();
        const [pre, bk] = f[0].split('-'), hs = [...h].sort((a, b) => b[0] - a[0]).map(x => clean(x[1])), name = pre === 'kn' && BOOK[bk];
        return [NIK[pre], name && !hs.some(x => x.startsWith(name.slice(0, -1))) ? name : '', ...hs].filter(Boolean);
    }

    /* එක් කොටසක් සෙවීම → [{ cover, path, page, entries: [{ pali, sinh, type }], notes, link }] (හොඳම එක මුලින්) */
    async function find(text) {
        await ready();
        const ts = tokens(text), hs = pairs(ts); if (!hs.length) return [];
        let q = [...(hs.length <= 14 ? new Set(hs) : picks(hs, META.win))];
        if (q.length > 40) { const s = q.length / 40; q = Array.from({ length: 40 }, (_, i) => q[Math.floor(i * s)]); }
        const votes = new Map();
        (await Promise.all(q.map(postings))).forEach((ids, i) => ids.forEach(id => { if (!votes.has(id)) votes.set(id, new Set()); votes.get(id).add(i); }));
        // අසල ඇති ඡේද එක් පොකුරක් ලෙස (දිගු උද්ධෘතයක් ඡේද කිහිපයක විහිදිය හැක)
        const cl = [];
        [...votes.keys()].sort((a, b) => a - b).forEach(id => {
            const c = cl[cl.length - 1], fi = fileOf(id);
            if (c && c.fi === fi && id - c.hi <= 3) { c.hi = id; votes.get(id).forEach(x => c.s.add(x)); } else cl.push({ fi, lo: id, hi: id, s: new Set(votes.get(id)) });
        });
        cl.sort((a, b) => b.s.size - a.s.size || late(a.fi) - late(b.fi) || (a.hi - a.lo) - (b.hi - b.lo) || a.lo - b.lo);
        const out = [], top = cl.length ? cl[0].s.size : 0;
        for (const c of cl.filter(c => c.s.size >= top * 0.6).slice(0, 8)) {
            const d = await doc(c.fi), base = META.files[c.fi][1], lo = Math.max(0, c.lo - base - 1), hi = Math.min(d.e.length - 1, c.hi - base + 1);
            const need = new Set(hs), used = [], got = new Set();
            for (let i = lo; i <= hi; i++) {
                const eh = pairs(tokens(d.e[i][3])), hit = [...new Set(eh)].filter(h => need.has(h));
                used.push({ i, hit, share: eh.length ? eh.filter(h => need.has(h)).length / eh.length : 0 });
            }
            // වැඩියෙන්ම ගැළපෙන ඡේදයෙන් පටන් ගෙන, අලුත් කොටස් එක් කරන ඡේද පමණක් තෝරා ගැනීම
            const keep = [];
            used.sort((a, b) => b.hit.length - a.hit.length || a.i - b.i).forEach(u => {
                const fresh = u.hit.filter(h => !got.has(h)).length;
                if (fresh && (!keep.length || fresh >= 2 || u.share > 0.5)) { keep.push(u.i); u.hit.forEach(h => got.add(h)); }
            });
            if (!keep.length) continue;
            // එකම පේළිය අසල ඡේද කිහිපයකම ඇත්නම් (ධම්මපදයේ 1 හා 2 ගාථා) ඒවාද වෙනම ප්‍රතිඵල ලෙස
            const sets = [keep.sort((a, b) => a - b)];
            if (keep.length === 1) used.filter(u => u.i !== keep[0] && u.hit.length === got.size).slice(0, 4).forEach(u => sets.push([u.i]));
            sets.forEach(keep => {
            const covered = new Set(); hs.forEach((h, i) => { if (got.has(h)) { covered.add(i); covered.add(i + 1); } });
            const pages = [...new Set(keep.map(i => d.e[i][0]))];
            out.push({
                cover: covered.size / ts.length, path: pathOf(c.fi, d, keep[0]), page: pages[0], late: late(c.fi), file: META.files[c.fi][0],
                entries: keep.map(i => ({ page: d.e[i][0], type: d.e[i][1], pali: d.e[i][3], sinh: d.e[i][4] })),
                notes: pages.filter(p => d.n[p]).map(p => [p, d.n[p]]), len: keep.reduce((n, i) => n + d.e[i][3].length, 0), id: base + keep[0]
            });
            });
        }
        return out.sort((a, b) => b.cover - a.cover || a.late - b.late || Math.round(a.len / 60) - Math.round(b.len / 60) || a.id - b.id);
    }
    /* පරිවර්තනයේ පදයක් සිංහලයට නඟා ඇති වචන හා උදාහරණ ඡේද (tools/build_bjt_words.py) */
    const wd = new Map();
    async function words(keys) {
        await ready(); const out = { words: [], ids: [], defs: [] };
        for (const k of [...new Set(keys)].filter(Boolean)) {
            const s = fnv(k.replace(/ṃ/g, 'M')) % 32;
            if (!wd.has(s)) wd.set(s, JSON.parse(new TextDecoder().decode(await file(`wd_${String(s).padStart(2, '0')}.bin`))));
            const d = wd.get(s), e = Object.prototype.hasOwnProperty.call(d, k) && d[k]; if (!e) continue;
            (e[2] || []).forEach(x => { if (!out.defs.some(y => y[0] === x[0])) out.defs.push(x); });
            e[0].forEach(x => { if (!out.words.includes(x)) out.words.push(x); }); e[1].forEach(x => { if (!out.ids.includes(x)) out.ids.push(x); });
        }
        out.defs = out.defs.slice(0, 4); const inDef = id => out.defs.some(d => id >= d[0] && id < d[0] + d[1]);
        out.ids = out.ids.filter(x => !inDef(x)).slice(0, 4); return out;
    }
    // පෙළේ පදය එන ඡේද: { total, ids } (විවරණය කළ තැන් මුලින්)
    async function pali(keys) {
        await ready(); const o = { total: 0, ids: [] };
        for (const k of [...new Set(keys)].filter(Boolean)) {
            const n = `lx_${String(fnv(k.replace(/ṃ/g, 'M')) % 128).padStart(3, '0')}.bin`;
            if (!wd.has(n)) wd.set(n, JSON.parse(new TextDecoder().decode(await file(n))));
            const d = wd.get(n), e = Object.prototype.hasOwnProperty.call(d, k) && d[k]; if (!e) continue;
            o.total = Math.max(o.total, e[0]); e[1].forEach(x => { if (!o.ids.includes(x)) o.ids.push(x); });
        }
        return o;
    }
    /* අට්ඨකථා ඡේදයක් විවරණය කරන පෙළ: pre = ගොනු නාම මුල් කොටස් (kn-snp), ls = උපුටන පද [{ k: [පද] }], keys = මාතෘකා යතුරු.
       පළමුව පද තුනකට වැඩි උද්ධෘත සෙවීමෙන්; නැත්නම් එම ග්‍රන්ථයේ ගොනු (හයක් දක්වා) කියවා */
    async function source(pre, ls, phrases, keys, stem, score) {
        await ready(); const mine = f => pre.includes(f.split('-').slice(0, 2).join('-'));
        for (const t of phrases.slice(0, 4)) { const r = (await find(t)).find(x => mine(x.file) && x.cover >= 0.8); if (r) return r; }
        const fs = META.files.map((f, i) => i).filter(i => mine(META.files[i][0])); if (!ls.length || !fs.length || fs.length > 6) return null;
        let best = null; const R = root.PadaEngine.toRoman;
        for (const i of fs) { const d = await doc(i); let on = 0;
            d.e.forEach((e, j) => { if (e[1] === 'heading') { on = keys.includes(stem(R(e[3].replace(/\{[^}]*\}/g, '')))) ? 1 : 0; return; } const h = score(ls, tokens(e[3]).map(x => x.n)).v, v = h + (on ? 1.5 : 0); if (h >= (on ? 0.8 : 1.8) && (!best || v > best.v)) best = { v, i, j }; }); }
        if (!best) return null; const d = await doc(best.i), e = d.e[best.j];
        return { cover: 0, path: pathOf(best.i, d, best.j), page: e[0], file: META.files[best.i][0], entries: [{ page: e[0], type: e[1], pali: e[3], sinh: e[4] }], notes: [] };
    }
    async function passages(ids) {
        await ready(); const out = [];
        for (const id of ids) { const fi = fileOf(id), d = await doc(fi), i = id - META.files[fi][1], e = d.e[i]; out.push({ path: pathOf(fi, d, i), page: e[0], pali: e[3], sinh: e[4] }); }
        return out;
    }
    root.Vakya = { find, source, words, pali, passages, tokens, norm, picks, pairs, ready, _postings: postings, _doc: doc, setLoader(f) { load = f; },
        // කෙටි පාඨයක අහඹු ගැළපීම් වැළැක්වීමට දැඩි සීමාවක්
        enough: (r, t) => { const n = tokens(t).length; return r.cover >= (n <= 4 ? 0.99 : n <= 7 ? 0.8 : 0.6); } };
})(typeof window !== 'undefined' ? window : globalThis);
