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

    /* ---------- වාක්‍ය සෙවීම (tools/build_commentary_index.py) ---------- */
    const IX = new Map(), NIX = 256, WIN = 4;
    async function raw(name) {
        if (!IX.has(name)) { const p = load(name).then(async b => { const u = new Uint8Array(b); return u[0] === 0x1f && u[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; }); p.catch(() => IX.delete(name)); IX.set(name, p); if (IX.size > 90) IX.delete(IX.keys().next().value); }
        return IX.get(name);
    }
    async function postings(h) {
        const u = new Uint32Array(await raw(`ix_${String(h % NIX).padStart(3, '0')}.bin`)), n = u[0], k = Math.floor(h / NIX);
        let a = 0, b = n - 1;
        while (a <= b) { const m = (a + b) >> 1, x = u[2 + m]; if (x === k) { const o = 2 + n + m, s = 2 + n + n + 1; return u.subarray(s + u[o], s + u[o + 1]); } if (x < k) a = m + 1; else b = m - 1; }
        return [];
    }
    // "kāla’’nti" → "kālaṃ ti", "gato**ti" → "gato ti" (build_commentary_index.py හි prep() හා සමානයි)
    const prep = t => t.replace(/(?:’’|\*\*)+nti/g, 'ṃ ti').replace(/(?:’’|\*\*)+ti/g, ' ti');
    const spans = t => [...t.matchAll(/\*\*(.+?)\*\*((?:’’|\*\*)*n?ti)?|‘‘(.+?)’’((?:\*\*)*n?ti)?/g)].map(m => ({ at: m.index, b: !!m[1] && !/^‘‘/.test(m[1]), s: (m[1] || m[3]).replace(/[’‘]{2}/g, '') + (/nti$/.test(m[2] || m[4] || '') ? 'ṃ' : '') }));
    /* text → { found: [{ cover, paras }], notes: [{ p, at }] }
       found: පාඨයම ඇති තැන් (අට්ඨකථා මුලින්); notes: පාඨයේ පද උපුටා විවරණය කරන ඡේද */
    async function search(text) {
        const V = root.Vakya; await ready();
        const ts = V.tokens(text), out = { found: [], notes: [] }; if (ts.length < 2) return out;
        // "යසොකරොති" = "යසොකරො + ති": මුද්‍රිත පෙළේ උපුටන පදය වෙන්ව ඇති නිසා දෙයාකාරයටම
        const t2 = []; ts.forEach((t, i) => { if (/..ti$/.test(t.n)) t2.push({ n: t.n.slice(0, -2), i }, { n: 'ti', i }); else t2.push({ n: t.n, i }); });
        const h1 = V.pairs(ts), PR = h1.map((h, i) => [h, i, i + 1]); V.pairs(t2).forEach((h, k) => { if (!h1.includes(h)) PR.push([h, t2[k].i, t2[k + 1].i]); });
        const hs = PR.map(x => x[0]);
        let q = [...new Set(hs)]; if (q.length > 48) q = [...new Set([...V.picks(h1, WIN), ...V.picks(V.pairs(t2), WIN)])]; if (q.length > 60) { const s = q.length / 60; q = Array.from({ length: 60 }, (_, i) => q[Math.floor(i * s)]); }
        const need = new Set(hs), votes = new Map(), df = [];
        (await Promise.all(q.map(postings))).forEach((ids, i) => { df[i] = ids.length; ids.forEach(id => { if (!votes.has(id)) votes.set(id, []); votes.get(id).push(i); }); });
        const ps = new Map(), get = async i => { if (!ps.has(i)) { const p = await para(i); if (p) { const h = V.pairs(V.tokens(prep(p.text))); p.hit = new Set(h.filter(x => need.has(x))); } ps.set(i, p); } return ps.get(i); };
        const cl = [];
        [...votes.keys()].sort((a, b) => a - b).forEach(id => { const c = cl[cl.length - 1]; if (c && id - c.hi <= 2) { c.hi = id; votes.get(id).forEach(x => c.s.add(x)); } else cl.push({ lo: id, hi: id, s: new Set(votes.get(id)) }); });
        const wt = i => 1 / Math.log2(df[i] + 2); cl.forEach(c => { c.v = [...c.s].reduce((a, i) => a + wt(i), 0); });
        cl.sort((a, b) => b.v - a.v || (a.hi - a.lo) - (b.hi - b.lo) || a.lo - b.lo);
        const top = cl.length ? cl[0].v : 0, used = new Set();
        for (const c of cl.filter(c => c.v >= top * (hs.length > 14 ? 0.5 : 0.08)).slice(0, hs.length > 14 ? 16 : 40)) {
            if (out.found.filter(r => r.cover === 1).length > 5) break;
            const w = []; for (let i = Math.max(0, c.lo - 1); i <= Math.min(c.hi + 1, c.lo + 60); i++) { const p = await get(i); if (p) w.push(p); }
            const got = new Set(), keep = [];
            w.slice().sort((a, b) => b.hit.size - a.hit.size || a.i - b.i).forEach(p => { const f = [...p.hit].filter(x => !got.has(x)).length; if (f && (!keep.length || p.bi === keep[0].bi)) { keep.push(p); p.hit.forEach(x => got.add(x)); } });
            if (!keep.length) continue;
            const cov = new Set(); PR.forEach(([h, a, b]) => { if (got.has(h)) { cov.add(a); cov.add(b); } });
            const r = { cover: cov.size / ts.length, paras: keep.sort((a, b) => a.i - b.i) }; if (V.enough(r, text)) out.found.push(r);
        }
        out.found.sort((a, b) => b.cover - a.cover || (a.paras[0].layer > b.paras[0].layer) - (a.paras[0].layer < b.paras[0].layer) || a.paras[0].i - b.paras[0].i);
        if (out.found.length && out.found[0].cover > 0.9) out.found = out.found.filter(r => r.cover > out.found[0].cover - 0.15);     // පාඨයම ඇති තැනක් ඇත්නම්, පද කිහිපයක් පමණක් උපුටන ඡේද විවරණ ලෙස
        out.found.length = Math.min(out.found.length, 5); out.found.forEach(r => r.paras.forEach(p => used.add(p.i)));
        // විවරණය: දුර්ලභ යුගල වැඩි ඡේද හා ඒවාට යාබද ඡේද තෝරා, උපුටා දැක්වූ (තද / ‘‘ ’’) පද ගැළපීමෙන් තරා කිරීම
        const sc = [...votes].map(([id, v]) => [id, v.reduce((a, i) => a + wt(i), 0)]).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 30);
        const cand = new Set(); sc.forEach(([id], k) => { cand.add(id); if (k < 8) { cand.add(id - 1); cand.add(id + 1); cand.add(id + 2); } });
        out.found.forEach(r => { const e = r.paras[r.paras.length - 1].i; for (let k = 1; k <= 8; k++) cand.add(e + k); });       // ගාථාවට පසුව එන විවරණය
        const qw = new Set(ts.map(t => t.n).filter(n => n.length > 2)), list = [];
        for (const id of cand) {
            if (id < 0 || used.has(id)) continue; const p = await get(id); if (!p) continue;
            const ws = new Set(), dn = new Set(); let at = -1, ok = 0, sco = 0;
            spans(p.text).forEach(s => { const t = V.tokens(s.s), b = t.filter(x => qw.has(x.n)); if (b.length && b.length >= t.length * 0.5) {
                const full = qw.size > 3 && new Set(b.map(x => x.n)).size >= qw.size * 0.7, k = b.map(x => x.n).join(' '); b.forEach(x => ws.add(x.n));
                if (!dn.has(k)) { dn.add(k); sco += full ? 0.5 : s.b ? 2 + 0.5 * (b.length - 1) : 1; if (at < 0 || (!full && !ok)) { at = s.at; ok = full ? 0 : 1; } } } });
            if (ws.size >= Math.min(2, qw.size) && sco >= 2) list.push({ p, at, score: sco, ws });
        }
        // එකම පද නැවත නැවත විවරණය කරන ඡේද වෙනුවට අලුත් පද එක් කරන ඒවාට මුල් තැන
        const seen = new Map();
        while (list.length && out.notes.length < 5) {
            list.forEach(x => { x.v = x.score * [...x.ws].reduce((a, w) => a + 1 / (1 + (seen.get(w) || 0)), 0) / x.ws.size; }); list.sort((a, b) => b.v - a.v || a.p.i - b.p.i);
            const x = list.shift(); out.notes.push({ p: x.p, at: x.at }); x.ws.forEach(w => seen.set(w, (seen.get(w) || 0) + 1));
        }
        out.notes.sort((a, b) => (a.p.layer > b.p.layer) - (a.p.layer < b.p.layer));                 // අට්ඨකථා, ඉන්පසු ටීකා
        return out;
    }
    // දිගු ඡේදයක at අසල කොටස (වාක්‍ය සීමාවලින්); කෙටි නම් null
    function excerpt(t, at, n) {
        if (t.length <= n * 1.3) return null;
        let s = at > n * 0.3 ? Math.max(t.lastIndexOf('. ', at), t.lastIndexOf('? ', at)) + 2 : 0; if (s < 2 || at - s > n * 0.6) s = at > n * 0.3 ? t.lastIndexOf(' ', at - 60) + 1 : 0;
        let e = t.indexOf('. ', s + n * 0.8) + 1; if (!e || e - s > n * 1.4) e = t.indexOf(' ', s + n); if (e <= 0) e = t.length;
        let c = t.slice(s, e); const odd = x => (x.match(/\*\*/g) || []).length % 2; if (odd(t.slice(0, s))) c = '**' + c; if (odd(c)) c += '**';
        return (s ? '… ' : '') + c + (e < t.length ? ' …' : '');
    }
    /* ලක්ඛණාදි චතුෂ්කය (tools/build_catukka.py): පදයේ ප්‍රකෘති → [{ p, l, r, u, d, text }] */
    const nomKey = w => w.replace(/ṃ$/, '').replace(/o$/, 'a').replace(/ā$/, 'a').replace(/ī$/, 'i').replace(/ū$/, 'u');
    async function catukka(keys, max) {
        const L = await gz('ck.bin'), K = new Set(keys.filter(Boolean).map(nomKey)), out = [];
        for (const x of L) if (K.has(nomKey(x[1][0]))) { const p = await para(x[0]); if (p) out.push({ p, l: x[2], r: x[3], u: x[4], d: x[5], at: x[6] }); if (out.length >= 12) break; }
        // චතුෂ්කය සම්පූර්ණ ඒවා මුලින්; එකම පාඨය නැවත නොදක්වයි
        const seen = new Set(); return out.sort((a, b) => !a.d.length - !b.d.length || (a.p.layer > b.p.layer) - (a.p.layer < b.p.layer) || a.p.i - b.p.i).filter(x => { const k = [x.l, x.r, x.u].join('|').toLowerCase(); return !seen.has(k) && seen.add(k); }).slice(0, max || 3);
    }
    /* චෝදනාව හා පරිහාරය: පදය ගැන ප්‍රශ්නයක් නඟා විසඳන වාක්‍ය ("kasmā … ti ce", "nanu …") */
    async function codana(ids, hit, max) {
        const out = [];
        for (const i of ids) {
            const p = await para(i); if (!p) continue; const ss = p.text.split(/(?<=[.?!])\s+/);
            for (let k = 0; k < ss.length; k++) {
                const q = ss[k].replace(/\*\*/g, ''); if (!/(^|[\s‘–-])(nanu|kasmā|kathaṃ pan|kimatthaṃ|codan|codako)/i.test(q) || !/\?$|ti ce|codan|codako/.test(q.trim()) || q.length > 420) continue;
                if (!(q.match(/[a-zāīūṅñṭḍṇḷṃ’]+/gi) || []).some(w => hit(w.replace(/’/g, '').toLowerCase()))) continue;
                let t = ss[k], e = k + 1; while (e < ss.length && t.length < 420 && e < k + 4) t += ' ' + ss[e++];
                if (e > k + 1) out.push({ p, text: (k ? '… ' : '') + t + (e < ss.length ? ' …' : '') }); break;
            }
            if (out.length >= (max || 2)) break;
        }
        return out;
    }
    /* ---------- අට්ඨකථාව ↔ ටීකාව, පෙළ → අට්ඨකථාව (tools/build_tika_link.mjs → sec.bin) ----------
       ග්‍රන්ථ අංක meta.js හි අනුපිළිවෙළයි; tests/ai-message.test.js මගින් ඒවා පරීක්ෂා කරයි. */
    const TIKA = { 0: [3, 30, 31], 1: [4], 2: [5], 6: [9], 7: [10], 8: [11], 12: [17], 13: [18], 14: [19], 15: [20], 16: [21], 22: [26], 23: [27], 24: [28], 25: [29], 55: [56, 57], 58: [63, 64, 67, 68], 59: [65, 67, 68, 72], 60: [65, 67, 68, 72], 61: [65, 67, 68, 72], 62: [65, 67, 68, 72], 66: [69], 73: [70], 74: [77, 80], 75: [78], 76: [79, 81], 86: [88], 87: [89] };
    const MULA = { 'dn-1': [0], 'dn-2': [1], 'dn-3': [2], 'mn-1': [6], 'mn-2': [7], 'mn-3': [8], 'sn-1': [12], 'sn-2': [13], 'sn-3': [14], 'sn-4': [15], 'sn-5': [16], 'an-1': [22], 'an-2': [23], 'an-3': [23], 'an-4': [23], 'an-5': [24], 'an-6': [24], 'an-7': [24], 'an-8': [25], 'an-9': [25], 'an-10': [25], 'an-11': [25],
        'kn-khp': [32], 'kn-dhp': [33], 'kn-ud': [34], 'kn-iti': [35], 'kn-snp': [36], 'kn-vv': [37], 'kn-pv': [38], 'kn-thag': [39, 40], 'kn-thig': [41], 'kn-ap': [42], 'kn-bv': [43], 'kn-cp': [44], 'kn-jat': [45, 46, 47, 48, 49, 50, 51], 'kn-mn': [52], 'kn-nc': [53], 'kn-ps': [54], 'kn-nett': [55],
        'vp-prj': [58], 'vp-pct': [59], 'vp-mv': [60], 'vp-cv': [61], 'vp-pv': [62], 'ap-dhs': [74], 'ap-vbh': [75], 'ap-kvu': [76], 'ap-dhk': [76], 'ap-pug': [76], 'ap-yam': [76] };
    const inv = o => { const r = {}; Object.keys(o).forEach(k => o[k].forEach(v => (r[v] = r[v] || []).push(/^\d+$/.test(k) ? +k : k))); return r; };
    const ATTHA = inv(TIKA), TEXT = inv(MULA), pre = f => String(f).split('-').slice(0, 2).join('-');
    // "4. Maṅgalasuttavaṇṇanā", "මඞ්ගල සුත්තං" (රෝම අකුරින්) → එකම යතුර
    const stem = h => root.Vakya.norm(String(h || '').toLowerCase().replace(/[\d().\-–\s]+/g, '').replace(/ṁ/g, 'ṃ').replace(/(vaṇṇanā|vibhāvanā|yojanā)$/, '').replace(/ṃ$/, '').replace(/o$/, 'a'));
    const forms = n => { const m = n.length > 4 && n.match(/^(.{2,}?)ti(adi[a-zM]*)?$/); return m ? [n, m[1]] : [n]; };      // "X ti", "X tiādi…"
    const lemmas = t => { const o = new Map(); spans(t).forEach(s => { const k = root.Vakya.tokens(s.s).map(x => x.n); if (k.length && k.length < 9 && !o.has(k.join(' '))) o.set(k.join(' '), { k, at: s.at }); }); return [...o.values()]; };
    // උපුටන පද පාඨයේ එම අනුපිළිවෙළින්ම තිබේදැයි; දිගු පද හා පද කිහිපයක උද්ධෘත වැඩි බරක් ගනී
    function hits(ls, seq) {
        let v = 0, at = -1; const S = seq.map(forms), has = new Map(); S.forEach((f, i) => f.forEach(x => { if (!has.has(x)) has.set(x, []); has.get(x).push(i); }));
        for (const { k, at: a } of ls) { const f0 = forms(k[0]), st = new Set(f0.flatMap(x => has.get(x) || [])); if (![...st].some(i => k.every((y, j) => S[i + j] && forms(y).some(z => S[i + j].includes(z))))) continue; v += k.length > 1 ? 1 + 0.5 * k.length : k[0].length > 3 ? Math.min(1.2, k[0].length / 6) : 0; if (at < 0) at = a; }
        return { v, at };
    }
    const secs = async bs => { const d = await gz('sec.bin'); return d.filter(b => bs.includes(b[0])).flatMap(([b, end, l]) => l.map(([s, h], i) => ({ b, lo: s, hi: i + 1 < l.length ? l[i + 1][0] - 1 : end, key: stem(M.heads[h]), sub: !/^\s*\d|sutta/i.test(M.heads[h]) }))); };
    /* bs: ග්‍රන්ථ, keys: මාතෘකා යතුරු, num: § අංකය, score(ඡේදය) → { v, at }.  මාතෘකාව නොගැළපුණොත් කුඩා ග්‍රන්ථයක් මුළුමනින්, දැඩි සීමාවකින් */
    async function pick(bs, keys, num, score, max, wide, sub) {
        if (!bs.length) return []; await ready(); const all = await secs(bs), K = new Set(keys.filter(k => k.length > 3)); let on = 0, l = all.filter(s => (on = K.has(s.key) ? s.b + 1 : sub && s.sub && on === s.b + 1 ? on : 0)), min = 0.8;   // sub: සූත්‍රය යටතේ එන උපමාතෘකාද
        if (!l.length) { if (!wide || all.reduce((a, s) => a + s.hi - s.lo + 1, 0) > 5200) return []; l = all; min = 3; }
        const out = []; for (const s of l) for (let i = s.lo; i <= s.hi; i++) { const p = await para(i); if (!p) continue; const h = score(p); if (h.v >= min) out.push({ p, at: h.at, v: h.v + (num && p.num === num ? 1 : 0) }); }
        out.sort((a, b) => b.v - a.v || a.p.i - b.p.i); const top = out.length ? out[0].v : 0; return out.filter(x => x.v >= top * 0.3).slice(0, max);
    }
    const seqOf = t => root.Vakya.tokens(prep(t)).map(x => x.n);
    // අට්ඨකථා ඡේදයක (text: එහි අවශ්‍ය කොටස) පද විවරණය කරන ටීකා ඡේද
    const tikaOf = (p, text, max = 4) => { const q = seqOf(text); return pick(TIKA[p.bi] || [], [stem(p.head)], p.num, t => hits(lemmas(t.text), q), max, 1); };
    // ටීකා ඡේදයක් විවරණය කරන අට්ඨකථා ඡේද
    const atthaOf = (p, text, max = 2) => { const q = seqOf(text), l = lemmas(p.text).filter(x => hits([x], q).v); return l.length ? pick(ATTHA[p.bi] || [], [stem(p.head)], p.num, t => hits(l, seqOf(t.text)), max, 1) : Promise.resolve([]); };
    // පෙළ ගොනුවකට (dn-1-3) හා එහි මාතෘකාවලට (රෝම අකුරින්) අදාළ අට්ඨකථා ඡේද
    const mulaAttha = (file, heads, text, wide, max = 4) => { const q = seqOf(text); return pick(MULA[pre(file)] || [], heads.map(stem), 0, t => hits(lemmas(t.text), q), max, wide, 1); };
    const books = { tika: bi => TIKA[bi] || [], attha: bi => ATTHA[bi] || [], text: bi => TEXT[bi] || [], ofText: f => MULA[pre(f)] || [], pre };
    root.Atuwa = { tikaOf, atthaOf, mulaAttha, books, stem, lemmas, hits, seqOf, catukka, codana, find, para, ready, search, excerpt, setLoader(f) { load = f; } };
})(typeof window !== 'undefined' ? window : globalThis);
