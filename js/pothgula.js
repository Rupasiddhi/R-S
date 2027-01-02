/* පොත්ගුල: ව්‍යාකරණ, නිරුක්ති හා සන්න ග්‍රන්ථ (data/23_pothgula — tools/build_pothgula.py). මෙහි ඇත්තේ පූරණය හා සෙවීම පමණි; පාඨය පොත්වල ඇති සැටියෙනි. */
(function (root) {
    'use strict';
    const LINGA = { '.': 'පුං', ';': 'පුං · නපුං', f: 'ඉත්ථි', '.f': 'පුං · ඉත්ථි', ',': 'නපුං', 'f,': 'ඉත්ථි · නපුං', ':': 'තිලිඞ්ග', '-': 'අව්‍යය', P: 'බහුවචන' }, FN = '\n**පාදසටහන්**\n';
    const NAS = { ක: 'ඞ', ඛ: 'ඞ', ග: 'ඞ', ඝ: 'ඞ', ච: 'ඤ', ඡ: 'ඤ', ජ: 'ඤ', ඣ: 'ඤ', ට: 'ණ', ඨ: 'ණ', ඩ: 'ණ', ඪ: 'ණ', ත: 'න', ථ: 'න', ද: 'න', ධ: 'න', ප: 'ම', ඵ: 'ම', බ: 'ම', භ: 'ම' };
    let load = null, S = t => t, M = null, wait = null; const books = new Map(), low = new Map(); let D = null, dw = null;
    // සෙවීමට: ZWJ, තද ලකුණු හා විරාම නොසලකා; සිංහල ේ/ෝ පාළි ෙ/ො ලෙස
    const norm = t => String(t).normalize('NFC').replace(/[\u200b-\u200d*\u0002]/g, '').replace(/ේ/g, 'ෙ').replace(/ෝ/g, 'ො').replace(/ඒ/g, 'එ').replace(/ඕ/g, 'ඔ').toLowerCase().replace(/[^\u0d80-\u0dff0-9a-z]+/g, ' ').trim();
    const key = t => norm(t).replace(/ /g, '').replace(/ං(?=[ක-භ])/g, (m, i, s) => (NAS[s[i + 1]] ? NAS[s[i + 1]] + '්' : m));
    const gz = async b => { const u = new Uint8Array(b); return JSON.parse(u[0] === 0x1f && u[1] === 0x8b ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(b)); };
    const once = (f, get, set) => { if (!get()) { const p = f(); set(p); p.catch(() => set(null)); } return get(); };
    // OCR පොත්වල පටුන මුද්‍රිත (PDF) පිටු අංකයි; index.json කුඩාව තබා ගැනීමට මෙහිදී සාදයි
    const pages = m => { m.books.forEach(b => { if (b.ocr) b.toc = Array.from({ length: b.n }, (x, i) => [2, 'පිටුව ' + (i + 1)]); }); return m; };
    const ready = () => (M ? Promise.resolve(M) : once(async () => (M = pages(await gz(await load('index.json')))), () => wait, v => { wait = v; }));
    const book = id => once(async () => { await ready(); if (!M.books.some(b => b.id === id)) throw new Error('book ' + id); return gz(await load(id + '.bin')); }, () => books.get(id), v => (v ? books.set(id, v) : books.delete(id)));
    const meta = id => M && M.books.find(b => b.id === id);
    /* සූත්‍රයක පාඨය: පුච්ඡාවිස්සජ්ජනයේ සූත්‍රයේ ප්‍රශ්නයේ සිට ඊළඟ සූත්‍රය දක්වා; අනෙක් පොත්වල මුළු කොටසම */
    async function part(id, sec, line) {
        const B = await book(id); if (id !== 'balavatara-puccha') return B[sec][2];
        const o = []; for (let i = sec; i < B.length && i < sec + 4; i++) for (const l of B[i][2].split(FN)[0].split('\n').slice(i === sec ? line : 0)) {
            if (o.length && (o.length > 90 || /පු\.\**\s/.test(l.slice(0, 26)) && /කිමිදං\s*සුත්ත/.test(l.replace(/\*/g, '')))) return o.join('\n'); o.push(l); }
        return o.join('\n');
    }
    const forSutta = n => ((M && M.sutta[String(n)]) || []).map(([id, sec, line]) => ({ id, sec, line, book: meta(id), title: meta(id).toc[sec][1] }));
    /* ---------- පද: සූචියේ නිරුක්තිය, සිංහලාර්ථ කාණ්ඩය, නිපාතරතනාකරය ---------- */
    function entries(B, map, id) {
        B.forEach((x, si) => { const [t, notes = ''] = x[2].split(FN), fn = new Map([...notes.matchAll(/^\[(\d+)\] (.*)$/gm)].map(m => [m[1], m[2]]));
            t.split('\u0002').slice(1).forEach(e => { const m = e.match(/^\*\*(.+?)\*\*/); if (!m) return; const o = { id, sec: si, text: e.trim(), notes: [...e.matchAll(/\[(\d+)\]/g)].map(k => fn.get(k[1]) && [k[1], fn.get(k[1])]).filter(Boolean) };
                // “යුගල (ළ)” වැනි විකල්ප අකුරු, “අ, ආ” වැනි සමාන පද
                new Set([m[1].replace(/\([^)]*\)/g, ''), ...m[1].split(/[,—]/)].map(key)).forEach(k => { if (k) { if (!map.has(k)) map.set(k, []); map.get(k).push(o); } }); }); });
    }
    const words = () => (D ? Promise.resolve(D) : once(async () => {
        const [s, v, n] = await Promise.all(['abhidhana-suci', 'abhidhana-vocabulary', 'nipataratanakara'].map(book)), d = { s: new Map(), v: new Map(), n: new Map() };
        entries(s, d.s, 'abhidhana-suci'); entries(v, d.v, 'abhidhana-vocabulary');
        n.forEach((x, i) => { if (x[0] === 2 && !/\s/.test(x[1].replace(/,\s*/g, ','))) x[1].split(',').forEach(w => { const k = key(w); if (k) d.n.set(k, [...(d.n.get(k) || []), i]); }); });
        return (D = d);
    }, () => dw, v => { dw = v; }));
    const senses = o => { const m = o.text.match(/^\*\*(.+?)\*\*\s*(\.f|f,|[.;,:f\-P])?\s*([\s\S]*)$/); return { word: m[1], linga: LINGA[m[2]] || '', si: m[3].replace(/\*\*/g, '').trim(), sec: o.sec }; };
    // names: පදය හා එහි ප්‍රකෘති රූප (සිංහල හෝ රෝම). දීර්ඝ අන්තය කෙටි කළ රූපයද (රාජා → රාජ)
    async function word(names, nip) {
        const d = await words(), ks = [...new Set(names.filter(Boolean).map(w => key(S(String(w).replace(/[\d√.]/g, '')))))].filter(Boolean), all = m => { for (const k of ks) { const h = m.get(k) || m.get(k.replace(/ා$/, '').replace(/ී$/, 'ි').replace(/ූ$/, 'ු')); if (h) return h; } return []; };
        const n = nip === false ? [] : all(d.n), B = n.length ? await book('nipataratanakara') : null;
        return { suci: all(d.s), voc: all(d.v).map(senses), nip: n.map(i => ({ id: 'nipataratanakara', sec: i, title: B[i][1], text: B[i][2] })) };
    }
    /* ---------- සෙවීම: සියලු වචන එකම ඡේදයේ; අනුපිළිවෙලින්ම ඇති තැන් මුලින් ---------- */
    // ocr: OCR පොත්වලද (විශාල බැවින් ඉල්ලූ විට පමණි)
    async function search(q, id, limit = 60, ocr) {
        await ready(); const nq = norm(S(q)), T = nq.split(' ').filter(Boolean), hits = []; let total = 0; if (!nq || nq.length < 2 && !/[\u0d85-\u0dc6]/.test(nq)) return { total, hits };
        for (const b of M.books.filter(x => (id ? x.id === id : ocr ? x.ocr : !x.ocr))) {
            const B = await book(b.id); if (!low.has(b.id)) low.set(b.id, B.map(x => x[2].split('\n').map(norm))); const N = low.get(b.id);
            B.forEach((x, i) => { const tn = norm(x[1]), inT = T.every(t => tn.includes(t)); let L = null; N[i].forEach((l, j) => { if (!T.every(t => l.includes(t))) return; total++; L = L || x[2].split('\n'); const ex = l.includes(nq);
                hits.push({ id: b.id, book: b.title, sec: i, line: j, title: x[1], text: L[j].replace(/\u0002/g, ''), s: (ex ? 4 : 0) + (L[j][0] === '\u0002' && l.split(' ')[0] === T[0] ? 6 : 0) + (inT ? 2 : 0) }); });
                if (inT && !L) { total++; hits.push({ id: b.id, book: b.title, sec: i, line: 0, title: x[1], text: x[2].split('\n')[0].replace(/\u0002/g, ''), s: 8 }); } });
        }
        return { total, hits: hits.map((h, i) => [h, i]).sort((a, b) => b[0].s - a[0].s || a[1] - b[1]).slice(0, limit).map(x => x[0]), terms: T };
    }
    /* ---------- පොතේ නමින් සෙවීම: නම, කර්තෘ, වර්ෂය, id. දීර්ඝ/කෙටි, ණ/න, ළ/ල, ශ/ෂ/ස, මහප්‍රාණ නොසලකයි; ගැළපීමක් නැතිනම් අකුරු කිහිපයක වෙනස්කම්ද ඉඩ දෙයි ---------- */
    const SAME = { ණ: 'න', ළ: 'ල', ශ: 'ස', ෂ: 'ස', ඛ: 'ක', ඝ: 'ග', ඡ: 'ච', ඣ: 'ජ', ඨ: 'ට', ඪ: 'ඩ', ථ: 'ත', ධ: 'ද', ඵ: 'ප', භ: 'බ', ආ: 'අ', ඊ: 'ඉ', ඌ: 'උ', 'ී': 'ි', 'ූ': 'ු', 'ෛ': 'ෙ', 'ෞ': 'ො', 'ා': '' };
    const fold = t => key(t).replace(/[ඤඞඳඟඬඹ]/g, c => ({ ඤ: 'න', ඞ: 'න', ඳ: 'න්ද', ඟ: 'න්ග', ඬ: 'න්ඩ', ඹ: 'ම්බ' }[c])).replace(/[ං]/g, 'න්').replace(/./gu, c => (c in SAME ? SAME[c] : c)).replace(/ම්(?=[ක-න])/g, 'න්');
    // t තුළ w ට ආසන්නතම කොටසේ වෙනස (අකුරු ගණන)
    function near(w, t) { let a = new Array(t.length + 1).fill(0); for (let i = 1; i <= w.length; i++) { const b = [i]; for (let j = 1; j <= t.length; j++) b[j] = Math.min(a[j] + 1, b[j - 1] + 1, a[j - 1] + (w[i - 1] === t[j - 1] ? 0 : 1)); a = b; } return Math.min(...a); }
    function findBooks(q) {
        if (!M) return []; const raw = String(q).toLowerCase().split(/\s+/).filter(Boolean), W = raw.map(r => [fold(S(r)), r.replace(/[^a-z0-9]/g, '')]).filter(w => w[0] || w[1]); if (!W.length || W.map(w => w[0]).join('').length < 2) return [];
        const H = M.books.map(b => [b, fold(b.title), fold(`${b.author} ${b.year}`), b.id.replace(/-/g, '')]), inId = (w, h) => w[1].length > 2 && h[3].includes(w[1]), hit = (w, h) => h[1].includes(w[0]) || h[2].includes(w[0]) || inId(w, h);
        const r = H.filter(h => W.every(w => hit(w, h))); if (r.length) return r.map((h, i) => [h[0], W.every(w => h[1].includes(w[0]) || inId(w, h)) ? 0 : 1, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
        return H.map(h => [h[0], W.map(w => (hit(w, h) ? 0 : w[0].length < 6 ? 99 : near(w[0], h[1]) <= w[0].length / 4 ? 1 : 99)).reduce((a, b) => a + b, 0)]).filter(x => x[1] < 99).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    }
    // OCR PDF නාමාවලිය (ඇප් එකේ පාඨය නැති පොත්) නමින් හා කර්තෘගෙන්
    function findScans(q) {
        if (!M || !M.scans) return []; const W = String(q).split(/\s+/).map(r => fold(S(r))).filter(Boolean); if (W.join('').length < 2) return [];
        return M.scans.filter(x => { const t = fold(x.title), a = fold(`${x.author} ${x.year}`); return W.every(w => t.includes(w) || a.includes(w)); });
    }
    // පළමු ගැළපීම අවට වචන
    function snippet(t, T) { const w = t.replace(/\*\*/g, '').split(/\s+/); let i = w.findIndex(x => norm(x).includes(T[0])); if (i < 0) i = 0; const a = Math.max(0, i - 8); return (a ? '… ' : '') + w.slice(a, i + 20).join(' ') + (i + 20 < w.length ? ' …' : ''); }
    // පොත් ගණන: [ෆෝල්ඩරය, නම, පාඨය ඇප් එකේ ඇති, මුද්‍රිත පිටු පමණක් ඇති]
    const count = m => { const n = (L, f) => L.filter(x => x.f === f).length, s = m.scans || []; return { total: m.books.length + s.length, text: m.books.length, scan: s.length, folders: m.folders.map(([f, t]) => [f, t, n(m.books, f), n(s, f)]) }; };
    root.Pothgula = { count, ready, book, meta, part, forSutta, word, search, findBooks, findScans, snippet, norm, key, FN, all: () => M, setLoader(f) { load = f; }, setSinhala(f) { S = f; } };
})(typeof window !== 'undefined' ? window : globalThis);
