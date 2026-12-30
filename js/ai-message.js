/* AI වෙත යවන පණිවිඩය: පාඨය + පද විග්‍රහය (DPD) + ජයන්ති පරිවර්තනය + අට්ඨකථා/ටීකා විවරණ.
   ඇප් එකටත් (js/vakya-view.js) Claude සම්බන්ධතාවටත් (api/_lib/translate.js) පොදුය. */
(function (root) {
    'use strict';
    root.PaliMessage = function ({ E, V, PS, AT, VV, MK }) {
    const S = E.toSinhala, MAXW = 150;
    const plain = t => t.replace(/\*\*|__|\$\$|\{[^}]*\}/g, '');
    const sinh = t => t.replace(/‘‘/g, '“').replace(/’’/g, '”').replace(/[A-Za-zāīūṅñṭḍṇḷṃṁĀĪŪṄÑṬḌṆḶṂṀ]+/g, w => S(w.toLowerCase().replace(/ṁ/g, 'ṃ')));
    const atCite = p => `${p.book}${p.head ? ` · ${sinh(p.head)}` : ''}${p.num ? ` · § ${p.num}` : ''}${p.page ? ` · පි. ${p.page}${p.vol > 1 ? ` (කාණ්ඩ ${p.vol})` : ''}` : ''}`;
    /* දිගු පාඨ කොටස්වලට: වාක්‍ය 12ක් / පද 150ක් පමණ බැගින්, එවිට පිළිතුර අගින් නොකැපේ */
    // පද සම්බන්ධ වගුව නැති විට පිළිතුර කෙටි බැවින් කොටස් විශාල කළ හැක (ඉල්ලීම් අඩු වේ)
    const CH = { all: [150, 12, 15], both: [250, 20, 25], sn: [250, 20, 25], tr: [300, 25, 30] };
    function aiChunks(q, w) {
        const [CH_W, CH_S, CH_M] = CH[w || 'all'], u = []; let cur = '';
        (q.match(/[^.?!।॥\n]*(?:[.?!।॥]+[’”"')\]]*|\n\s*\n|\n|$)/g) || []).forEach(x => {     // වරහන් හෝ කෙටි ග්‍රන්ථ සංකේත (ධ. ස.) මැදින් නොකඩයි
            cur += x; if (!cur.trim()) return; const open = (cur.match(/\(/g) || []).length > (cur.match(/\)/g) || []).length;
            if (!open && /[.?!।॥]\S*\s*$|\n\s*\n$/.test(cur) && V.tokens(cur).length > 2) { u.push(cur); cur = ''; }
        });
        if (cur.trim()) u.push(cur);
        if (u.length <= CH_M && V.tokens(q).length <= CH_W * 1.3) return [q];
        const out = []; let n = 0, k = 0;
        u.forEach(x => { const w = V.tokens(x).length; if (!out.length || n + w > CH_W || k >= CH_S) { out.push(x); n = w; k = 1; } else { out[out.length - 1] += x; n += w; k++; } });
        if (out.length > 1 && V.tokens(out[out.length - 1]).length < 12) { const l = out.pop(); out[out.length - 1] += l; }
        return out.map(x => x.trim());
    }
    /* කොටස් වෙන් කිරීම: හිස් පේළිවලින්; මුළු කොටසම හමු නොවේ නම් වාක්‍ය වශයෙන් */
    async function search(q) {
        const out = [], one = async t => ({ text: t, show: t.trim(), short: V.tokens(t).length < 2, found: (await V.find(t)).filter(r => V.enough(r, t)).slice(0, 6) });
        for (const b of q.split(/\n\s*\n/).map(x => x.trim()).filter(x => V.tokens(x).length)) {
            const p = await one(b); if (p.found.length && p.found[0].cover > 0.9) { out.push(p); continue; }
            const ss = (b.match(/[^.!?।॥\n]+[.!?।॥\n]*/g) || []).filter(x => V.tokens(x).length);
            if (ss.length < 2) { out.push(p); continue; }
            const ps = []; for (const s of ss.slice(0, 40)) ps.push(await one(s));
            // වාක්‍ය වශයෙන් සෙවීමෙන් වැඩි යමක් නොලැබුණොත් මුළු කොටසේ ප්‍රතිඵලයම තැබීම
            const n = ps.reduce((a, x) => a + (x.found.length ? V.tokens(x.text).length * x.found[0].cover : 0), 0) / V.tokens(b).length;
            if (p.found.length ? n < p.found[0].cover + 0.1 : !n) { out.push(p); continue; }
            ps.forEach(x => {                                                   // එකම ඡේදයට හෝ නොහමු වූ අනුයාත වාක්‍ය එක් කිරීම
                const l = out[out.length - 1], key = y => (y.found[0] ? y.found[0].file + y.found[0].entries.map(e => e.pali).join('|') : '');
                if (l && l.split && key(l) === key(x)) { l.text += ' ' + x.text; l.show += ' ' + x.show; if (l.found[0]) l.found[0].cover = Math.min(l.found[0].cover, x.found[0].cover); } else out.push(Object.assign(x, { split: 1 }));
            });
        }
        return out;
    }
    // දිගු ඡේදයක් නම් එක් එක් වාක්‍යයටද විවරණ සොයයි; පාඨය අට්ඨකථා/ටීකාවක නම් එහි පෙර-පසු ඡේදද ගනී
    async function atSearch(text) {
        const r = await AT.search(text), ss = (text.match(/[^.?!]+[.?!]*/g) || []).filter(x => V.tokens(x).length > 2).slice(0, 14);
        const own = new Set(r.found.flatMap(f => (f.cover > 0.9 ? f.paras.map(q => q.i) : [])));
        if (ss.length > 1) {
            const rs = []; for (const s of ss) rs.push((await AT.search(s)).notes);
            const have = new Set(r.notes.map(x => x.p.i)), max = Math.min(14, 5 + ss.length);
            for (let k = 0; k < 3; k++) rs.forEach(n => { const x = n[k]; if (x && r.notes.length < max && !have.has(x.p.i) && !own.has(x.p.i)) { have.add(x.p.i); r.notes.push(x); } });
            r.notes.sort((a, b) => (a.p.layer > b.p.layer) - (a.p.layer < b.p.layer));
        }
        const f = r.found[0]; r.ctx = [];
        if (f) for (const i of [f.paras[0].i - 1, f.paras[f.paras.length - 1].i + 1]) { const q = await AT.para(i); if (q && q.bi === f.paras[0].bi) r.ctx.push(q); }
        return r;
    }
    // lim: සම්බන්ධතාවකට යවන විට පෙළේ උපරිම දිග { bj, at, n }
    async function message(q, parts, prev, onUsed, lim = {}) {
        const L = Object.assign({ bj: 9000, at: 12000, n: 16 }, lim); if (PS) await PS.ready().catch(() => null);
        const siOf = x => { const u = PS ? [...new Set(PS.find([x.r.lemma, E.basicForm(x)]).flatMap(e => PS.units(e.html).slice(0, 4)))].slice(0, 6) : []; return u.length ? ` | සිංහල ශබ්දකෝෂ (අටුවා-ටීකා හා ජයන්ති පරිවර්තනයට පසුව පමණක් බලන්න): ${u.join(', ')}` : ''; };
        /* අර්ථ පෙළගැස්ම: අටුවා-ටීකා විවරණ, සන්න හා පොත් (මහා කෝෂය), මුද්‍රිත ශබ්දකෝෂ, අවසානයට DPD */
        const cutTo = (t, k) => (t.length > k ? t.slice(0, k).replace(/\s+\S*$/, '') + '…' : t);
        const srcOf = async (w, r) => {
            const nm = (r.analyses || []).slice(0, 3).flatMap(x => [x.r.lemma, E.basicForm(x)]), v = VV ? await VV.find(w, nm).catch(() => null) : null, m = MK ? (await MK.find(w, nm).catch(() => [])).filter(x => !/^[අඋ]$/.test(x.code)) : [], same = m.filter(x => x.same);
            const gl = v ? v.gl.slice(0, 2).map(x => `${sinh(x.head)}: ${cutTo(sinh(x.text), 110)}`) : [], sn = (same.length ? same : m).slice(0, 4).map(x => `${x.same ? '' : x.pali + ' '}${x.si}`);
            return `${gl.length ? ` | අටුවා-ටීකා විවරණ: ${gl.join(' ॥ ')}` : ''}${v && v.si.length ? ` | ඒ අනුව සිංහල: ${v.si.slice(0, 3).join(', ')}` : ''}${sn.length ? ` | සන්නවල: ${[...new Set(sn)].join(', ')}` : ''}`;
        };
        const seen = new Set(), rows = [];
        for (const w of V.tokens(q).slice(0, MAXW)) {
            if (seen.has(w.r)) continue; seen.add(w.r); const r = await E.analyze(w.r).catch(() => null); if (!r) continue;
            const g = x => `${x.r.lemma} [${x.r.pos}] ${x.inflected.slice(0, 4).map(l => l.verb ? `${l.tense} ${l.person} ${l.num}` : l.kase ? `${l.gender || ''} ${l.kase} ${l.num}` : '').filter(Boolean).join(' / ')}${siOf(x)} | DPD: ${x.senses.slice(0, 2).map(s => s.en).filter(Boolean).join('; ')}`;
            const t = r.analyses && r.analyses.length ? r.analyses.slice(0, 3).map(g).join(' || ') : r.splits && r.splits.length ? 'sandhi: ' + r.splits.slice(0, 2).map(s => s.parts.join(' + ')).join(' or ') : 'unknown';
            rows.push(`${S(w.r)} (${w.r})${await srcOf(w.r, r)}: ${t}`);
        }
        const ph = MK ? (await MK.phrases(q).catch(() => [])).slice(0, 12) : []; if (ph.length) rows.push('සන්නවල වාක්‍ය ඛණ්ඩ: ' + ph.map(x => `${x.pali} = ${x.si}`).join('; '));
        const bj = parts.filter(p => p.found.length).map(p => p.found[0].entries.map(e => `${plain(e.pali)}\n→ ${plain(e.sinh)}`).join('\n')).join('\n\n').slice(0, L.bj);
        const at = parts.filter(p => p.at), un = [...new Map(at.flatMap(p => p.at.notes).map(x => [x.p.i, x])).values()], k = Math.max(400, Math.min(1300, Math.floor(L.at / (un.length || 1))));
        const cx = at.filter(p => !p.found.length && p.at.found.length).slice(0, 4).flatMap(p => p.at.ctx || []).map(q => sinh(AT.excerpt(q.text, 0, 600) || q.text).replace(/\*\*/g, '')).join('\n\n');
        if (onUsed) onUsed([...new Set(un.slice(0, L.n).map(x => x.p.book))]);
        const loc = at.filter(p => !p.found.length && p.at.found.length).map(p => atCite(p.at.found[0].paras[0])), cm = un.slice(0, L.n).map(x => `[${atCite(x.p)}]\n${sinh(AT.excerpt(x.p.text, x.at, k) || x.p.text).replace(/\*\*/g, '')}`).join('\n\n');
        return `${prev ? `<preceding_text>\n${prev}\n</preceding_text>\n\n` : ''}<pali_text>\n${q}\n</pali_text>\n\n<automatic_word_analysis>\n${rows.join('\n')}\n</automatic_word_analysis>${bj ? `\n\n<buddha_jayanti_translation>\n${bj}\n</buddha_jayanti_translation>` : ''}${loc.length ? `\n\n<source_location>\n${loc.join('\n')}\n</source_location>` : ''}${cx ? `\n\n<source_context>\n${cx}\n</source_context>` : ''}${cm ? `\n\n<commentary>\n${cm}\n</commentary>` : ''}\n\nTranslate the text in <pali_text>.`;
    }
    return { plain, sinh, atCite, chunks: aiChunks, search, atSearch, message };
    };
})(typeof window !== 'undefined' ? window : globalThis);
