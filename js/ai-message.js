/* AI වෙත යවන පණිවිඩය: පාඨය හා එහි වර්ගය + පද හා ධාතු අර්ථ (ග්‍රන්ථවලින්) + ජයන්ති පරිවර්තනය + පාඨයටම අදාළ අට්ඨකථා/ටීකා විවරණ.
   ඇප් එකටත් (js/vakya-view.js) Claude සම්බන්ධතාවටත් (api/_lib/translate.js) පොදුය. */
(function (root) {
    'use strict';
    root.PaliMessage = function ({ E, V, PS, AT, VV, MK, PG, AB, SN, DT }) {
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
    /* ---------- පාඨයේ වර්ගය හා එයටම අදාළ විවරණ ----------
       පෙළ → එහි අට්ඨකථාව → ටීකාව;  අට්ඨකථාව → එහි ටීකාව + විවරණය වන පෙළ;  ටීකාව → එය විවරණය කරන අට්ඨකථාව */
    const R = E.toRoman, LAYER = { m: 'පෙළ (ත්‍රිපිටක පාළි)', a: 'අට්ඨකථා', t: 'ටීකා' };
    function kindOf(p) {
        const b = p.found[0], f = p.at && p.at.found[0], c = b ? b.cover || 0 : 0;
        if (b && !/^anya/.test(b.file) && (!f || c >= f.cover - 0.1)) return { k: 'm', b }; if (f) return { k: f.paras[0].layer, f }; return b ? { k: 'm', b } : null;
    }
    async function related(parts) {
        const o = { types: [], own: [], mula: [], say: [] }, have = new Set(), add = (l, rel) => l.forEach(x => { if (!have.has(x.p.i)) { have.add(x.p.i); o.own.push({ p: x.p, at: x.at, v: x.v || 0, rel }); } }), say = t => { if (!o.say.includes(t)) o.say.push(t); };
        // අට්ඨකථා / ටීකා පාඨයක් මැද උපුටා දැක්වූ පෙළ වාක්‍යයක් වෙනම පෙළක් ලෙස නොගනී: අනෙක් කොටස් ඇති තැනම එයද ඇත්නම් එහිම කොටසකි
        const list = parts.slice(0, 8), kinds = list.map(kindOf), near = kinds.filter(t => t && t.f).map(t => t.f.paras[0].i);
        kinds.forEach((t, i) => { if (!t || near.length < (t.f ? 2 : 1)) return; const score = f => near.filter(n => Math.abs(n - f.paras[0].i) < 60).length, f = ((list[i].at || {}).found || []).reduce((a, x) => (score(x) > (a ? score(a) : t.f ? 1 : 0) ? x : a), null); if (f) kinds[i] = { k: f.paras[0].layer, f }; });
        for (const [i, t] of kinds.entries()) if (t && t.k === 'm' && near.length) {
            const k = AT.seqOf(list[i].text); find: for (const n of new Set(near)) for (let j = n - 2; j < n + 5; j++) { const q = await AT.para(j); if (q && AT.hits([{ k, at: 0 }], AT.seqOf(q.text)).v) { kinds[i] = { k: q.layer, f: { cover: 1, paras: [q] } }; break find; } }
        }
        for (const [i, p] of list.entries()) {
            const t = kinds[i]; if (!t) continue; const B = AT.books;
            if (t.k === 'm') {
                o.types.push(`${LAYER.m}: ${t.b.path.map(plain).join(' · ')}`); // එකම ගාථාව / පාඨය පෙළෙහි තැන් කිහිපයක එයි නම් ඒ සියල්ලේම අට්ඨකථාව අදාළයි
                const twin = p.found.filter(x => x !== t.b && !/^anya/.test(x.file) && (x.cover || 0) >= (t.b.cover || 0) - 0.001).slice(0, 4), bs = [t.b, ...twin].flatMap(x => B.ofText(x.file)); if (twin.length) say(`මේ පාඨය පෙළෙහි මෙහිද එයි: ${uq(twin.map(x => x.path.map(plain).join(' · '))).join('; ')}`);
                const at = p.at ? p.at.notes.filter(x => bs.includes(x.p.bi)) : [];
                const l = await AT.mulaAttha(t.b.file, t.b.path.map(R), p.text, !at.length).catch(() => []), al = [...l, ...at.filter(x => !l.some(y => y.p.i === x.p.i))], a = [...al.filter((x, i) => al.findIndex(y => y.p.bi === x.p.bi) === i), ...al.filter((x, i) => al.findIndex(y => y.p.bi === x.p.bi) !== i)].slice(0, 4); add(a, 'අට්ඨකථාව');
                if (!a.length) say('මේ පෙළට එහිම අට්ඨකථාවෙන් විවරණයක් හමු නොවීය.');
                for (const x of a.slice(0, 2)) add(await AT.tikaOf(x.p, AT.excerpt(x.p.text, x.at, 900) || x.p.text, 2).catch(() => []), 'ඒ අට්ඨකථාවේ ටීකාව');
                continue;
            }
            const own = t.f.paras, h = own[0]; o.types.push(`${LAYER[t.k]}: ${atCite(h)}`); own.forEach(x => have.add(x.i));
            if (t.k === 'a') {
                const l = []; for (const x of own.slice(0, 3)) l.push(...await AT.tikaOf(x, p.text, 4).catch(() => [])); l.sort((x, y) => y.v - x.v); add(l.slice(0, 5), 'මේ අට්ඨකථාවේ ටීකාව');
                if (!B.tika(h.bi).length) say(`${h.book}: මෙයට සම්බන්ධ ටීකාවක් ඇප් එකේ නැත.`); else if (!l.length) say(`${h.book}: මේ පාඨයේ පද විවරණය කරන ටීකා ඡේදයක් හමු නොවීය.`);
                // විවරණය වන පෙළ: උපුටන පදවලින්
                const q = AT.seqOf(p.text), ls = AT.lemmas(own.map(x => x.text).join(' ')).filter(x => AT.hits([x], q).v), ph = [...own.map(x => x.text).join(' ').matchAll(/\*\*(.+?)\*\*/g)].map(m => m[1].replace(/[‘’]/g, '')).filter(x => V.tokens(x).length > 2 && AT.hits(AT.lemmas('**' + x + '**'), q).v);
                const m = B.text(h.bi).length ? await V.source(B.text(h.bi), ls, ph, [AT.stem(h.head)], AT.stem, AT.hits).catch(() => null) : null; if (m && !o.mula.some(x => x.entries[0].pali === m.entries[0].pali)) o.mula.push(m);
            } else { const l = []; for (const x of own.slice(0, 3)) l.push(...await AT.atthaOf(x, p.text).catch(() => [])); l.sort((x, y) => y.v - x.v); add(l.slice(0, 3), 'මේ ටීකාව විවරණය කරන අට්ඨකථාව'); if (!l.length) say(`${h.book}: මේ ටීකාව විවරණය කරන අට්ඨකථා ඡේදය හමු නොවීය.`); }
        }
        o.have = have; o.types = [...new Set(o.types)]; return o;
    }
    /* ---------- පද හා ධාතු අර්ථ ----------
       අනුපිළිවෙළ: මේ පාඨයේම විවරණය → වෙනත් අටුවා-ටීකා → සන්න හා පොත් → මුද්‍රිත ශබ්දකෝෂ → සිංහලාර්ථ කාණ්ඩය → අභිධානප්පදීපිකාව. DPD අර්ථ E.dpdMeanings විට පමණි. */
    const cutTo = (t, k) => (t.length > k ? t.slice(0, k).replace(/\s+\S*$/, '') + '…' : t), uq = l => [...new Set(l.filter(Boolean))];
    const ITI = /^(iti|ti)$/, short = w => w.replace(/ā$/, 'a').replace(/ī$/, 'i').replace(/ū$/, 'u');
    // තෝරාගත් විවරණ ඡේදවල "**X**ti අර්ථය" → X හි n රූපය → අර්ථය
    function localGloss(own) {
        const m = new Map(), top = new Map(); own.forEach(x => { if (!top.has(x.rel) || x.v > top.get(x.rel).v) top.set(x.rel, x); });
        own.forEach(x => { for (const g of x.p.text.matchAll(/\*\*(?:‘‘)?([^*]{2,60}?)(?:’’)?\*\*(?:’’)?(n?ti) ([^*]{4,260}?)(?:[.;](?=\s|$)|,(?= \*\*)|$)/g)) {
            const k = V.tokens(g[1] + (g[2] === 'nti' ? 'ṃ' : '')); if (k.length !== 1 || /^(ādi|ettha|idaṃ|vuttaṃ|vacanaṃ)/i.test(g[3])) continue; const v = [cutTo(sinh(g[3].trim()), 160), x.p.book, top.get(x.rel) === x]; if (!m.has(k[0].n)) m.set(k[0].n, []); if (m.get(k[0].n).length < 2) m.get(k[0].n).push(v);
        } });
        m.text = sq(own.map(x => x.p.text.replace(/\*\*/g, '')).join(' ')); return m;
    }
    /* පදයේ විග්‍රහ තෝරා ගැනීම. සර්වනාමයක් නම් එම විග්‍රහ පමණි (එතං: එත මිස එති නොවේ);
       සමාස / සන්ධි කොටසක් පදයේම ප්‍රකෘතිය නම් එය පමණි (පථ: පථ මිස පාති නොවේ) */
    const FUNC = /^(pron|ind)/;
    function reads(r, w, member) {
        let l = r ? r.analyses || [] : []; if (l[0] && l[0].r.pos === 'pron') l = l.filter(x => x.r.pos === 'pron'); const e = w.length > 2 ? l.filter(x => x.r.lemma === w) : [];
        return !e.length ? l : member ? e : [...e, ...l.filter(x => !e.includes(x))];
    }
    // එකම ප්‍රකෘතියට ධාතු කිහිපයක් ඇත්නම් වැඩිම විග්‍රහ ගණනක් ඇති ධාතුව (වුත්ත: වච 4, වප 1); සමාන නම් දෙකම
    function rootReads(l) {
        const n = new Map(); l.filter(x => x.r.lemma === l[0].r.lemma && x.r.root).forEach(x => { const k = x.r.root; if (!n.has(k)) n.set(k, { g: x, c: 0 }); n.get(k).c++; });
        const mx = Math.max(0, ...[...n.values()].map(x => x.c)); return [...n.values()].filter(x => x.c === mx).slice(0, 2).map(x => x.g);
    }
    // පදයේ බෙදීම: ධාතුව + ප්‍රත්‍යය හෝ සමාසයේ කොටස් (ව්‍යාකරණ දත්තවලින්; අර්ථ නොවේ)
    const con1 = g => String(g.r.con || '').split('\n')[0].replace(/\*/g, '').trim();
    function build(l) {
        const g = l[0]; if (!g || g.r.pos === 'sandhi') return ''; const c = rootReads(l), one = x => { const t = con1(x), k = E.citedRoot(x.r.root || '') || '', r = x.r.root ? '√' + String(k || x.r.root).replace(/[√\d. ]/g, '') : ''; return S(t && /√/.test(t) ? t.replace(/√[^\s+>]+/, r) : [r, t].filter(Boolean).join(': ')); };
        const o = uq((c.length ? c : [l.find(x => x.r.lemma === g.r.lemma && con1(x)) || g]).map(one)); return o.length ? 'බෙදීම: ' + o.join(' හෝ ') : '';
    }
    /* පද විග්‍රහය: අටුවා-ටීකාවල විග්‍රහය මුලින් (මේ පාඨයේම විවරණයේ ඇත්නම් එය), කච්චායනවිග්ගහටීකා දෙවනුව. සමාස, තද්ධිත, කිතක වර්ගය දෙකෙන්ම හඳුනා ගනී */
    const VTYPE = { bahu: 'බහුබ්බීහි: “… ඇති”', kamma: 'කම්මධාරය', tapp: 'තප්පුරිස', dvanda: 'ද්වන්ද: “…ද …ද”', digu: 'දිගු', na: 'නිෂේධ සමාසය', atthi: 'තද්ධිත: “… ඇති”', bhava: 'තද්ධිත: “… බව”', kita: 'කිතක', samasa: 'සමාසය', taddhita: 'තද්ධිත' };
    const sq = t => String(t).toLowerCase().replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '');
    async function viggaha(w, gs, local, n) {
        if (!VV || !VV.viggaha || w.length < 4 || (gs[0] && (FUNC.test(gs[0].r.pos) || gs[0].inflected.some(l => l.verb)))) return '';
        const l = await VV.viggaha(w, gs.flatMap(x => [x.r.lemma, E.basicForm(x)])).catch(() => []); if (!l.length) return '';
        // පදයේම ලිඟුවේ රූපය මුලින්; සත්ථා (ශාස්තෲ) සොයන විට සත්ථං (ආයුධය) නොගනී
        const nm = [w, ...gs.map(x => E.basicForm(x))].map(x => String(x || '').toLowerCase()), ex = x => nm.includes(x.head), nt = x => /ṃ$/.test(x.head); if (l.some(ex)) { const t = nt(l.find(ex)); for (let i = l.length; i--;) if (nt(l[i]) !== t) l.splice(i, 1); }
        const own = x => (local.text || '').includes(sq(x.v)), at = l.filter(x => x.at).sort((a, b) => own(b) - own(a) || ex(b) - ex(a)), bk = l.find(x => !x.at), st = x => x.v.split(' ').map(y => sq(y).slice(0, 4)), near = (a, b) => a.type === b.type && st(b).filter(y => st(a).includes(y)).length >= Math.min(st(a).length, st(b).length) * .6, pick = (n ? at : at.filter(own)).reduce((a, x) => (a.length < (own(at[0]) ? 1 : n || 1) && !a.some(y => near(y, x)) ? [...a, x] : a), []), ty = x => (VTYPE[x.type] ? ` → ${VTYPE[x.type]}` : ''), same = bk && pick.some(x => x.type === bk.type);
        if (!n && !pick.length) return ''; if (n && bk && !same && (bk.type || !pick.length)) pick.push(bk);
        return ' | විග්‍රහය: ' + pick.map(x => `${sinh(x.v)} ${sinh(x.head)}${ty(x)} [${own(x) ? 'මේ පාඨයේම විවරණයේ: ' : ''}${x.book}]`).join(' ॥ ');
    }
    async function meaning(w, gs, local, n) {
        const nm = gs.flatMap(x => [x.r.lemma, E.basicForm(x)]), o = [], tiny = w.length < 4;                    // ච, හි, පි වැනි නිපාතවල ස්වයංක්‍රීය විවරණ අවිශ්වාසනීයයි
        const lg = V.tokens(w).flatMap(t => local.get(t.n) || []).filter(x => x[2] || !gs.length || !FUNC.test(gs[0].r.pos));
        // (තත්ථ, එත්ථ වැනි පදවලට විවරණය ගන්නේ හොඳින්ම ගැළපෙන ඡේදයෙන් පමණි)
        if (lg.length) o.push('මේ පාඨයේම විවරණය: ' + lg.map(x => `${x[0]} (${x[1]})`).join(' ॥ '));
        const v = VV && !tiny ? await VV.find(w, nm).catch(() => null) : null, gl = v ? v.gl.filter(x => !lg.some(y => y[0].startsWith(sinh(x.text).slice(0, 30)))).slice(0, 2) : [];     // දැනටමත් ඉහත දැක්වූ විවරණය නැවත නොයවයි
        if (gl.length) o.push('අටුවා-ටීකා විවරණ: ' + gl.map(x => `${sinh(short(x.head) === w ? w : x.head)}: ${cutTo(sinh(x.text), 110)}`).join(' ॥ ')); if (v && v.si.length) o.push('ඒ අනුව සිංහල: ' + v.si.slice(0, 3).join(', '));
        const m = MK && !tiny ? (await MK.find(w, nm).catch(() => [])).filter(x => !/^[අඋ]$/.test(x.code)) : [], same = m.filter(x => x.same), sn = [...new Map((same.length ? same : m).map(x => [x.si, x])).values()].slice(0, 3);
        if (sn.length) o.push('සන්නවල: ' + uq(sn.map(x => `${x.same ? '' : x.pali + ' '}${x.si} [${x.src.split(/ — |,/)[0]}]`)).join(', '));
        const ds = PS && n && !(n < 3 && lg.length && sn.length) ? PS.find(uq([w, ...nm])) : [], by = new Map(); ds.forEach(e => { const u = PS.units(e.html).filter(x => x.trim()).slice(0, 4); if (!u.length) return; if (!by.has(e.src.short)) by.set(e.src.short, []); by.get(e.src.short).push(...u); });
        if (by.size) o.push('සිංහල ශබ්දකෝෂ: ' + [...by].map(([k, u]) => `${uq(u).slice(0, n).join(', ')} [${k}]`).join('; '));
        const sf = n ? await sinhalaForms(gs, [...(v ? v.si : []), ...[...by.values()].flat(), ...sn.map(x => x.si)]) : ''; if (sf) o.push(sf);
        const known = lg.length || (v && v.si.length) || sn.length || by.size;
        if (!known && PG) { const x = (await PG.word(uq([w, ...nm]), false).catch(() => ({ voc: [] }))).voc.slice(0, 2); if (x.length) { o.push('සිංහලාර්ථ කාණ්ඩය (සුභූති හිමි): ' + x.map(y => cutTo(y.si, 80)).join('; ')); return o; } }
        if (!known && AB && nm.length) { await AB.ready().catch(() => null); const x = AB.find(gs[0].r.lemma, y => nm.includes(y))[0]; if (x) o.push(`අභිධානප්පදීපිකා (${x.no}): ${cutTo(sinh(x.text).replace(/\s*\n\s*/g, ' / '), 150)}`); }
        return o;
    }
    // අර්ථය දෙන සිංහල නාමය මේ පදයේ විභක්තියෙන් හා වචනයෙන් (සිංහල ශබ්දාවලිය 1883): පණ්ඩිතානං → පණ්ඩිතයන්ට, පණ්ඩිතයන්ගේ
    async function sinhalaForms(gs, words) {
        const g = SN && gs.find(x => /^(masc|fem|nt)$/.test(x.r.pos) && x.inflected.some(l => l.kase)); if (!g) return '';
        const cs = [...new Map(g.inflected.filter(l => l.kase).map(l => [l.kase + l.num, [l.kase, l.num]])).values()].slice(0, 4);
        // පාළි පදයට සමීපම සිංහල නාමය මුලින් (පණ්ඩිත: උගතා ට පෙර පණ්ඩිතයා)
        const lem = S(g.r.lemma), near = w => { let i = 0; while (i < lem.length && lem[i] === w[i]) i++; return i > 1 ? i : 0; }, list = uq(words.map(x => String(x).replace(/[\s.,;!?]+$/, '').trim())).filter(w => !/\s/.test(w)).sort((a, b) => near(b) - near(a));
        for (const w of list) { const e = await SN.find(w).catch(() => null), f = e ? SN.pick(e, cs) : []; if (f.length) return 'සිංහල විභක්ති රූප: ' + f.join(', '); }
        return '';
    }
    const gram = x => `${x.r.lemma} [${x.r.pos}] ${x.inflected.slice(0, 4).map(l => l.verb ? `${l.tense} ${l.person} ${l.num}` : l.kase ? `${l.gender || ''} ${l.kase} ${l.num}` : '').filter(Boolean).join(' / ')}`.trim();
    async function rootOf(g) {
        if (!MK || !g.r.root) return null; const c = E.citedRoot(g.r.root), k = g.r.root.replace(/[√\d. ]/g, ''), i = E.root(g.r.root), gn = i && (E.gana(i[0]) || [])[2] || ''; let l = await MK.dhatu([c]).catch(() => []); if (!l.length) l = await MK.dhatu([k]).catch(() => []);
        const own = l.filter(x => gn && x.gana.startsWith(gn)), seen = new Map(); (own.length ? own : l).concat(l.filter(x => !x.gana)).forEach(x => { if (!x.si) return; const q = x.pali + '|' + x.si, y = seen.get(q), s = x.src.split(/ \(| — /)[0]; if (y) { if (!y.s.includes(s)) y.s.push(s); } else seen.set(q, { x, s: [s] }); });
        const a = [...seen.values()].slice(0, 4); return a.length ? { key: c + gn, head: `√${S(c || k)}${gn ? ` (${gn} ගණය)` : ''}`, t: a.map(({ x, s }) => `${x.pali ? x.pali + ' = ' : ''}${x.si} [${s.slice(0, 2).join(', ')}]`).join('; ') } : null;
    }
    /* “බලන්ති” වැනි පද: “බලං + ඉති” ලෙස බෙදුවද, භූවාදි ගණයේ ධාතුවකින් (√බල) සෑදුණු බහුවචන ක්‍රියාවක්ද විය හැක. ධාතු පොත්වල ඒ ධාතුව ඇති විට,
       ඊළඟ පදය “…න්තීති” වන නිර්වචනයක (බලන්ති අස්සසන්තීති බාලා) පමණක් දෙකම දක්වයි: “සුඛන්ති” වැනි පද බොහෝ විට “සුඛං + ඉති” ම වේ */
    async function verbToo(w, next) {
        const m = DT && /ntīti$/.test(next || '') && /^(.*[aāiīuūeo][^aāiīuūeoṃ]+)anti$/.exec(w); if (!m) return ''; try { await DT.ready(); } catch (e) { return ''; }
        const f = DT.find([m[1] + 'a']), x = f.v.find(y => y.gana.includes(1)) || f.p.find(y => /භූවාදි/.test(y.ganaName)); if (!x) return '';
        const a = [x.artha].flat().filter(Boolean)[0];
        return ` or verb: √${S(m[1] + 'a')} + අන්ති, ${w} [pr] pr 3rd pl${a ? ` (${sinh(String(a))})` : ''} (දෙකම විය හැක: සන්දර්භයෙන් හා විවරණයෙන් තෝරන්න)`;
    }
    async function wordTable(q, local, L) {
        const seen = new Set(), rows = [], roots = new Map(), D = L.dict;
        const root = async (l, w) => { const c = L.roots && l.length ? rootReads(l) : [], t = S(w) + (c.length > 1 ? ' (ධාතුව අනිශ්චිතයි)' : ''); for (const g of c) { const d = await rootOf(g); if (!d) continue; if (!roots.has(d.key)) roots.set(d.key, { d, w: [] }); if (!roots.get(d.key).w.includes(t)) roots.get(d.key).w.push(t); } };
        // ශබ්දකෝෂයේ නැති අතීත කෘදන්තය: එහි ක්‍රියාවේ ධාතුව හා අර්ථය (අස්සසිත ← අස්සසති)
        const past = async (p, pv, local) => {
            const all = reads(await E.analyze(pv.verb).catch(() => null), pv.verb, 1), gs = all.slice(0, 2), own = V.tokens(p).some(t => local.has(t.n)) ? await meaning(p, [], local, 0) : [], m = gs.length ? await meaning(pv.verb, gs, new Map(), D) : []; await root(all, p);
            return `${S(p)} = ${pv.stem} [pp] අතීත කෘදන්තය, ${S(pv.verb)} ක්‍රියාවෙන්${bl(all)}${own.length ? ' | ' + own.join(' | ') : ''}${m.length ? ` | ${S(pv.verb)}: ${m.join(' | ')}` : own.length ? '' : ' | ' + NONE}`;
        };
        // කෘදන්තයට අර්ථයක් නැත්නම් එහි ක්‍රියාවේ අර්ථය (පස්සසිත ← පස්සසති)
        const byVerb = async (p, gs) => { const pv = gs[0] && gs[0].r.pos === 'pp' && E.pastOf(p, 1); if (!pv) return []; const g = reads(await E.analyze(pv.verb).catch(() => null), pv.verb, 1).slice(0, 2), m = g.length ? await meaning(pv.verb, g, new Map(), D) : []; return m.length ? [`${S(pv.verb)}: ${m.join(' | ')}`] : []; };
        const MATTA = /^matt(a|o|ā|aṃ|ena|assa|e|āya|ato|āni)$/, tail = (p, i) => (i && MATTA.test(p) ? 'සමාසයක අග “මත්ත” බොහෝ විට “පමණ, මාත්‍රය” යන අර්ථයයි; “මත් වූ” නොවේ' : '');
        // කොටසක් (සන්ධි / සමාස): කෙටි විග්‍රහය හා අර්ථ; අර්ථයක් නැත්නම් null
        const piece = async (p, deep, i) => {
            const pv = E.pastOf(p); if (pv) return past(p, pv, local);
            const r = await E.analyze(p).catch(() => null), all = reads(r, p, 1), gs = all.slice(0, 2), sx = !!gs[0] && gs[0].r.pos === 'sandhi', m = sx ? [] : await meaning(p, gs, local, D); await root(all, p); if (!m.length) m.push(...await byVerb(p, gs)); if (tail(p, i)) m.unshift(tail(p, i)); let sub = [];
            if (!m.length && deep) for (const y of partsOf(gs[0], r)) { const z = await piece(y); if (z) sub.push(z); }
            return m.length || sub.length || gs.length ? `${S(p)}${gs[0] ? ` = ${gram(gs[0])}${bl(all)}` : ''}${m.length ? ' | ' + m.join(' | ') : sub.length ? ' { ' + sub.join(' + ') + ' }' : ' | ' + NONE}` : null;
        };
        const best = r => { if (r.splits[0].hand) return r.splits[0]; const n = s => s.parts.filter((x, i) => !i || !ITI.test(x)).length; return r.splits.slice(0, 3).reduce((a, s) => (n(s) < n(a) ? s : a)); };      // කොටස් අඩුම බෙදීම
        const bl = l => { const t = L.roots ? build(l) : ''; return t ? ' | ' + t : ''; };
        const sandhiOf = g => { const c = String(g.r.con || '').split('\n')[0].trim(); if (c) return c; const l = E.splits(g.r.lemma).filter(x => x.type === 'sandhi'); return l.length ? best({ splits: l }).parts.join(' + ') : ''; };
        const NONE = 'අර්ථය මූලාශ්‍රවල හමු නොවීය';
        const partsOf = (g, r) => { const c = g && (g.r.pos === 'sandhi' ? sandhiOf(g) : String(g.r.con || '').split('\n')[0]).split(/\s*\+\s*/).map(x => x.split('>')[0].trim()), sx = g && g.r.pos === 'sandhi', sp = r && !(r.analyses || []).length && r.splits && r.splits[0] && best(r); if (sp) return sp.parts.filter(x => !ITI.test(x)); return c && c.length > 1 && (g.r.ctype || sx) && c.every(x => /^[a-zāīūṅñṭḍṇḷṃ]+$/.test(x)) ? c.filter(x => (sx ? !ITI.test(x) : x.length > 2)) : []; };
        const toks = V.tokens(q).slice(0, MAXW), VN = L.verse ? 0 : toks.length > 12 ? 1 : 2;      // දිගු පාඨවල පදයකට විග්‍රහ එකක් (හා වර්ගය වෙනස් නම් පොතේ එකද)
        for (const [ti, w] of toks.entries()) {
            if (seen.has(w.r)) continue; seen.add(w.r); const pv = E.pastOf(w.r); if (pv) { rows.push(`${await past(w.r, pv, local)}${await viggaha(w.r, [], local, VN)}`.replace(' = ', ` (${w.r}): `)); continue; } const r = await E.analyze(w.r).catch(() => null); if (!r) continue; const all = reads(r, w.r), gs = all.slice(0, 3), head = `${S(w.r)} (${w.r})`;
            if (gs.length) {
                const sx = gs[0].r.pos === 'sandhi', m = sx ? [] : await meaning(w.r, gs, local, D); await root(all, w.r); if (!m.length) m.push(...await byVerb(w.r, gs)); const g = gs.map(x => gram(x) + (E.dpdMeanings ? ` {DPD: ${x.senses.slice(0, 2).map(s => s.en).filter(Boolean).join('; ')}}` : '')).join(' || ');
                rows.push(`${head}: ${sx ? `sandhi: ${sandhiOf(gs[0])}` : g + bl(all) + await viggaha(w.r, gs, local, VN)}${m.length ? ' | ' + m.join(' | ') : ''}`); let k = 0; if (!m.length) for (const p of partsOf(gs[0], r)) { const x = await piece(p, 1); if (x) { rows.push('  · ' + x); k++; } } if (!m.length && !k) rows[rows.length - 1] += ' | ' + NONE;
            } else if (r.splits && r.splits.length) {
                const b = best(r), ps = b.parts.filter(x => !ITI.test(x));
                rows.push(`${head}: ${b.type === 'samasa' ? 'compound' : 'sandhi'}: ${[b, ...r.splits.filter(s => s !== b)].slice(0, b.hand ? 1 : 2).map(s => s.parts.join(' + ')).join(' or ')}${await verbToo(w.r, toks[ti + 1] && toks[ti + 1].r)}${b.hand ? (b.hand === 2 ? ` (පරිශීලකයා තහවුරු කළ බෙදීම${b.note ? '; ' + b.note : ''})` : ' (AI බෙදීමකි; මූලාශ්‍රවලින් තහවුරු කර නැත)') : ps.length > 2 ? ' (ස්වයංක්‍රීය බෙදීමකි; අනිශ්චිතයි)' : ''}${await viggaha(w.r, [], local, VN)}`); for (const [i, p] of ps.entries()) { const x = await piece(p, 1, i); if (x) rows.push('  · ' + x); }
            } else { const m = await meaning(w.r, [], local, D); rows.push(`${head}: unknown${await viggaha(w.r, [], local, VN)} | ${m.length ? m.join(' | ') : NONE}`); }
        }
        return { rows, roots: [...roots.values()].slice(0, 45).map(x => `${x.d.head}: ${x.d.t} — ${x.w.slice(0, 4).join(', ')}`) };
    }
    /* lim: ප්‍රමාණ සීමා { bj, at, n, dict: ශබ්දකෝෂයකින් අර්ථ ගණන, other: වෙනත් සන්දර්භවල විවරණ ගණන, roots, verse: ගාථා විග්‍රහයේම විග්‍රහ ඇති බැවින් පාඨයේම විවරණයේ ඒවා පමණි }.
       සීමාව අඩු කළ විට මුලින්ම අඩු වන්නේ පොදු ශබ්දකෝෂ අර්ථ හා වෙනත් සන්දර්භවල විවරණයි; පාඨයටම අදාළ විවරණ අවසානයටයි */
    async function message(q, parts, prev, onUsed, lim = {}) {
        const L = Object.assign({ bj: 9000, at: 12000, n: 16, dict: 4, other: 8, roots: 1 }, lim); if (V.tokens(q).length > 60) L.dict = Math.min(L.dict, 2); if (PS) await PS.ready().catch(() => null);
        const rel = AT ? await related(parts).catch(e => { console.error(e); return null; }) : null, own = rel ? rel.own.slice(0, L.n) : [];
        const at = parts.filter(p => p.at), un = [...new Map(at.flatMap(p => p.at.notes).map(x => [x.p.i, x])).values()].filter(x => !rel || !rel.have.has(x.p.i)).slice(0, Math.min(L.other, L.n - own.length));
        const { rows, roots } = await wordTable(q, localGloss(own), L);
        if (rows.some(x => x.includes(' | විග්‍රහය: '))) rows.push('විග්‍රහ ගැන: පාඨයේම විවරණයේ එක මුලින්; කිහිපයක් නම් සන්දර්භයට ගැළපෙන එක. විග්‍රහය ස්වයංක්‍රීය බෙදීමට වඩා විශ්වාසනීයයි; නිරුක්තිය සාමාන්‍ය අර්ථය වෙනුවට නොයොදන්න.');
        const ph = MK ? (await MK.phrases(q).catch(() => [])).slice(0, 12) : []; if (ph.length) rows.push('සන්නවල වාක්‍ය ඛණ්ඩ: ' + ph.map(x => `${x.pali} = ${x.si}`).join('; '));
        const bjOf = r => r.entries.map(e => `${plain(e.pali)}\n→ ${plain(e.sinh)}`).join('\n');
        const bj = parts.filter(p => p.found.length).map(p => bjOf(p.found[0])).join('\n\n').slice(0, L.bj), mu = rel ? rel.mula.slice(0, 3).map(r => `[${r.path.map(plain).join(' · ')}]\n${bjOf(r)}`).join('\n\n').slice(0, Math.min(3000, L.bj)) : '';
        const cx = at.filter(p => !p.found.length && p.at.found.length).slice(0, 4).flatMap(p => p.at.ctx || []).map(q => sinh(AT.excerpt(q.text, 0, 600) || q.text).replace(/\*\*/g, '')).join('\n\n');
        if (onUsed) onUsed(uq([...own, ...un].map(x => x.p.book)));
        const share = Math.floor(L.at / (own.length * 2 + un.length || 1)), kO = Math.max(500, Math.min(1500, share * 2)), kU = Math.max(300, Math.min(700, share)), show = (x, k) => `[${x.rel ? x.rel + ': ' : ''}${atCite(x.p)}]\n${sinh(AT.excerpt(x.p.text, Math.max(0, x.at), k) || x.p.text).replace(/\*\*/g, '')}`;
        const cm = [own.length ? `### මේ පාඨයටම අදාළ විවරණ\n${own.map(x => show(x, kO)).join('\n\n')}` : '', un.length ? `### එම පදම විවරණය කරන වෙනත් තැන් (සන්දර්භය වෙනස් විය හැක)\n${un.map(x => show(x, kU)).join('\n\n')}` : ''].filter(Boolean).join('\n\n');
        const loc = rel ? [...rel.types, ...rel.say] : [], tag = (k, t) => (t ? `\n\n<${k}>\n${t}\n</${k}>` : '');
        return `${prev ? `<preceding_text>\n${prev}\n</preceding_text>\n\n` : ''}<pali_text>\n${q}\n</pali_text>${tag('source_location', loc.join('\n'))}\n\n<automatic_word_analysis>\n${rows.join('\n')}\n</automatic_word_analysis>${tag('root_meanings', roots.join('\n'))}${tag('buddha_jayanti_translation', bj)}${tag('explained_text', mu)}${tag('source_context', cx)}${tag('commentary', cm)}\n\nTranslate the text in <pali_text>.`;
    }
    // Claude විවෘත කරන සබැඳිය. සිංහල අකුරක් සබැඳියේ අකුරු 9ක් බැවින් දිගු පාඨය රෝම අකුරින්; ආපසු හැරවූ විට අකුරක් හෝ වෙනස් නම්, නැතහොත් එයත් දිගු වැඩි නම් අලවන්න (paste)
    function claudeLink(ask, short, q, NEW = 'https://claude.ai/new', max = 7000) {
        const to = t => NEW + '?q=' + encodeURIComponent(t), fits = u => u.length <= max; let u = to(ask); if (fits(u)) return { url: u, paste: false };
        const t = String(q).normalize('NFC').trim(), si = /[\u0d80-\u0dff]/.test(t), r = si ? E.toRoman(t) : t;
        if (!si || (!/[a-zāīūṅñṭḍṇḷṃ]/i.test(t) && E.toSinhala(r) === t)) { u = to(short(r)); if (fits(u)) return { url: u, paste: false }; }
        return { url: NEW, paste: true };
    }
    // පාඨයටම අදාළ අට්ඨකථා/ටීකා විවරණවල පද අර්ථ (js/gatha-pada.js)
    const glossOf = async parts => (AT ? localGloss((await related(parts)).own.slice(0, 16)) : new Map());
    return { plain, sinh, glossOf, atCite, chunks: aiChunks, search, atSearch, message, claudeLink };
    };
})(typeof window !== 'undefined' ? window : globalThis);
