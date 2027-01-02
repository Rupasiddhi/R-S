/* අරුත.lk (pitaka.lk/dict හි නව සංස්කරණය) ශබ්දකෝෂ: සංක්ෂිප්ත සිංහල ශබ්දකෝෂය, අක්ෂර වින්‍යාස ශබ්දකෝෂය, ඉංග්‍රීසි-සිංහල.
   දත්ත: data/27_aruta/ (tools/build_aruta.mjs). පාලි ශබ්දකෝෂ දෙක js/pali-sinhala.js හි ඇත. */
(function (root) {
    'use strict';
    const SRC = [
        { f: 'sankshiptha', name: 'සංක්ෂිප්ත සිංහල ශබ්දකෝෂය', by: 'සිංහල ශබ්දකෝෂ කාර්යාංශය' },
        { f: 'akshara', name: 'අක්ෂර වින්‍යාස ශබ්දකෝෂය', by: 'සිංහල ශබ්දකෝෂ කාර්යාංශය' },
        { f: 'english', name: 'ඉංග්‍රීසි-සිංහල ශබ්දකෝෂය', by: 'අරුත.lk' }
    ];
    let load = null, wait = null, D = null;
    const key = w => String(w).normalize('NFC').replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
    // අක්ෂර වින්‍යාසයේ සුළු වෙනස්කම්: න/ණ, ල/ළ, ස/ශ/ෂ, අඞ්ක/අංක
    const loose = w => key(w).replace(/[ඞඤණනම]්(?=[ක-ඳප-ඹ])/g, 'ං').replace(/ණ/g, 'න').replace(/ළ/g, 'ල').replace(/[ශෂ]/g, 'ස');
    const senseOf = l => l.replace(/^\d+\.\s*/, '').replace(/^(\[[^\]]*\]\s*)+/, '').trim();
    const put = (m, k, i) => { const l = m.get(k); if (!l) m.set(k, [i]); else if (!l.includes(i)) l.push(i); };
    async function read(f) {
        const buf = await load(f + '.bin'), u = new Uint8Array(buf);
        const t = u[0] === 0x1f && u[1] === 0x8b ? await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(buf);
        const { ab, rows } = JSON.parse(t), ex = new Map(), lo = new Map(), back = new Map();
        rows.forEach((r, i) => {
            r[0].split(/\s*,\s*/).forEach(w => { put(ex, key(w), i); put(lo, loose(w), i); });
            if (f === 'english') r[1].split('\n').forEach(l => put(back, key(senseOf(l)), i));
        });
        return { ab, rows, ex, lo, back, keys: [...ex.keys()].sort() };
    }
    function ready() { if (!wait) { wait = Promise.all(SRC.map(s => read(s.f))).then(x => (D = x)); wait.catch(() => { wait = null; }); } return wait; }
    const row = (k, i) => ({ src: SRC[k], head: D[k].rows[i][0], text: D[k].rows[i][1], ab: D[k].ab });
    function has(w) { return !!D && D.slice(0, 2).some(d => d.ex.has(key(w))); }
    /* q → { hits: ශීර්ෂ පදය ගැළපෙන ප්‍රවිෂ්ට, english: එම සිංහල අර්ථය ඇති ඉංග්‍රීසි පද, near: එම අකුරින් ඇරඹෙන පද } */
    async function find(q, max = 40) {
        await ready(); const k = key(q), out = { hits: [], english: [], near: [] }; if (!k) return out;
        D.forEach((d, n) => (d.ex.get(k) || d.lo.get(loose(q)) || []).forEach(i => out.hits.push(row(n, i))));
        out.english = [...new Set((D[2].back.get(k) || []).map(i => D[2].rows[i][0]))];
        const near = new Set(); D.forEach(d => { let a = 0, b = d.keys.length; while (a < b) { const m = (a + b) >> 1; if (d.keys[m] < k) a = m + 1; else b = m; } for (let n = 0; n < max && a < d.keys.length && d.keys[a].startsWith(k); a++) if (d.keys[a] !== k) { near.add(d.rows[d.ex.get(d.keys[a])[0]][0].split(/\s*,\s*/).find(w => key(w) === d.keys[a])); n++; } });
        out.near = [...near].sort((x, y) => x.length - y.length || (x < y ? -1 : 1)).slice(0, max);
        return out;
    }
    // අර්ථ විස්තර තුළ වචනය ඇති සිංහල ප්‍රවිෂ්ට
    async function inside(q, max = 60) {
        await ready(); const k = key(q), hits = []; let total = 0; if (k.length < 2) return { total, hits };
        D.slice(0, 2).forEach((d, n) => d.rows.forEach((r, i) => { const t = key(r[1]); let a = t.indexOf(k); while (a > 0 && /[\u0d80-\u0dff]/.test(t[a - 1])) a = t.indexOf(k, a + 1); if (a >= 0) { total++; if (hits.length < max) hits.push(row(n, i)); } }));
        return { total, hits };
    }
    // පේළියක කොටස්: [පෙළ, වර්ගය, තේරුම] — වර්ගය: '' පෙළ, 'ab' කෙටි යෙදුම, 'see' "… බ." යොමුව
    function runs(line, ab) {
        const o = []; let p = 0;
        for (const m of line.matchAll(/\[([^\][]{1,24})\]|(^|[\s(])((?:[^\s().]{1,9}\.)+)(?=[\s)]|$)|([^\s;,.()[\]]+) බ\./g)) {
            const a = m[1] || m[3]; let at = m.index, t = m[0], k = '', v = '';
            if (m[4]) { if (!has(m[4])) continue; k = 'see'; v = m[4]; } else { if (!Object.prototype.hasOwnProperty.call(ab, a)) { if (!m[1]) continue; } else v = ab[a]; k = 'ab'; if (!m[1]) { at += m[2].length; t = a; } }
            if (at < p) continue; if (at > p) o.push([line.slice(p, at), '', '']); o.push([t, k, v]); p = at + t.length;
        }
        if (p < line.length) o.push([line.slice(p), '', '']); return o;
    }
    const api = { SRC, ready, find, inside, runs, has, key, setLoader(f) { load = f; } };
    if (typeof module === 'object' && module.exports) module.exports = api; root.Aruta = api;
})(typeof window !== 'undefined' ? window : globalThis);
