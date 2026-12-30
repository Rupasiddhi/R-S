/* මහා කෝෂය: සන්න හා පොත්වලින් එකතු කළ පාළි පද-අර්ථ (data/25_maha_kosa/pada.txt) හා ධාතු අර්ථ (dhatu.txt).
   ගොනු දෙකම සාමාන්‍ය පෙළ ගොනුය — tools/build_maha_kosa.mjs මගින් සෑදේ; අතින් කළ නිවැරදි කිරීම් fix.txt හි. */
(function (root) {
    'use strict';
    const C = {}, L = 'a-zāīūṅñṭḍṇḷṃ'; let load = null, R = t => t;
    const NAS = { k: 'ṅ', g: 'ṅ', c: 'ñ', j: 'ñ', ṭ: 'ṇ', ḍ: 'ṇ', t: 'n', d: 'n', p: 'm', b: 'm' };
    const norm = w => String(w).toLowerCase().replace(/ṁ/g, 'ṃ').replace(/ṃ(?=[kgcjṭḍtdpb])/g, (m, i, s) => NAS[s[i + 1]]).replace(new RegExp(`[^${L} ]`, 'g'), '').trim();
    const put = (m, k, v) => { const l = m.get(k); if (!l) m.set(k, [v]); else if (!l.includes(v)) l.push(v); };
    const file = (n, f) => { if (!C[n]) { C[n] = Promise.resolve(load(n)).then(b => f(new TextDecoder().decode(b).split('\n'))); C[n].catch(() => { C[n] = null; }); } return C[n]; };
    // "# @ර	නම" පේළි = මූලාශ්‍ර; අනෙක්: පදය ⇥ ප්‍රකෘති ⇥ අර්ථය ⇥ මූලාශ්‍රය ⇥ තැන ⇥ වාර ගණන
    const parse = ls => {
        const D = { src: {}, rows: [], form: new Map(), lem: new Map(), phr: new Map() };
        for (const l of ls) {
            if (l[0] === '#') { const m = l.match(/^# @(\S+)\t(.+)$/); if (m) D.src[m[1]] = m[2]; continue; }
            const x = l.split('\t'); if (x.length < 5) continue;
            const e = { pali: x[0], lemmas: x[1] ? x[1].split(' ') : [], si: x[2], s: x[3], ref: x[4], n: +x[5] || 1 }, k = norm(R(x[0]));
            D.rows.push(e); if (k.includes(' ')) { e.key = k; put(D.phr, k.split(' ')[0], e); } else { put(D.form, k, e); e.lemmas.forEach(y => put(D.lem, norm(y), e)); }
        }
        return D;
    };
    const ready = () => file('pada.txt', parse);
    const out = (D, e) => ({ pali: e.pali, si: e.si, src: D.src[e.s] || e.s, code: e.s, ref: e.ref, n: e.n });
    /* w: ලියූ රූපය, names: ප්‍රකෘති → [{ pali, si, src, ref, n, same }]: ලියූ රූපයේම අර්ථ මුලින්, ඉන්පසු එම පදයේ වෙනත් විභක්ති රූප */
    async function find(w, names) {
        const D = await ready(), k = norm(w), a = D.form.get(k) || [], b = [...new Set((names || []).filter(Boolean).flatMap(n => { const x = norm(String(n).replace(/[\s\d.√]+/g, '')); return [...(D.lem.get(x) || []), ...(D.form.get(x) || [])]; }))].filter(e => !a.includes(e));
        const s = l => [...l].sort((x, y) => y.n - x.n); return [...s(a).map(e => Object.assign(out(D, e), { same: true })), ...s(b).map(e => out(D, e))];
    }
    // පෙළක එන වාක්‍ය ඛණ්ඩ (පද දෙකක් හෝ වැඩි ගණනක්) එහි අර්ථය සමඟ
    async function phrases(text) {
        const D = await ready(), ws = norm(R(text)).split(/\s+/), t = ` ${ws.join(' ')} `;
        return [...new Set(ws.flatMap(w => D.phr.get(w) || []))].filter(e => t.includes(` ${e.key} `)).sort((a, b) => b.key.length - a.key.length).map(e => out(D, e));
    }
    // ධාතු: ව්‍යඤ්ජනාන්ත රූපය (gam) ⇥ ධාතු නාම ⇥ ගණ ⇥ පාළි අර්ථය ⇥ සිංහල අර්ථය ⇥ මූලාශ්‍රය ⇥ අංකය
    const bare = r => { const m = r.match(/^(.*[aāiīuūeo])([kgcjṭḍtdpb]h?)i$/); return m ? m[1] + NAS[m[2][0]] + m[2] : /[aāiīuūeo][^aāiīuūeo]+[auū]$/.test(r) ? r.slice(0, -1) : r; };
    const pd = ls => { const D = { src: {}, m: new Map(), rows: [] }; for (const l of ls) { if (l[0] === '#') { const m = l.match(/^# @(\S+)\t(.+)$/); if (m) D.src[m[1]] = m[2]; continue; } const x = l.split('\t'); if (x.length < 7) continue; const e = { bare: x[0], roots: x[1], gana: x[2], pali: x[3], si: x[4], code: x[5], src: D.src[x[5]] || x[5], no: x[6] }; D.rows.push(e); put(D.m, x[0], e); } return D; };
    async function dhatu(names) { const D = await file('dhatu.txt', pd); return [...new Set(names.filter(Boolean).flatMap(n => { const r = norm(R(n)); return D.m.get(bare(r)) || D.m.get(r) || []; }))]; }
    // Dhatu.find ප්‍රතිඵලයට සිංහල අර්ථ එක් කරයි (dhatu.txt හි එම පොතේ එම අංකයෙන්)
    async function fillDhatu(d) {
        const D = await file('dhatu.txt', pd); if (!D.no) { D.no = new Map(); D.rows.forEach(e => { if (e.si) D.no.set(e.code + '|' + e.no, e.si); }); }
        if (d) { [...d.v, ...d.d].forEach(x => { x.si = D.no.get('ව|' + x.no) || ''; }); d.p.forEach(x => { x.si = D.no.get('පා|' + x.no) || ''; }); } return d;
    }
    const api = { fillDhatu, ready, find, phrases, dhatu, norm, bare, parse, parseDhatu: pd, NAME: 'මහා කෝෂය', setLoader(f) { load = f; }, setRoman(f) { R = f; } };
    root.MahaKosa = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
