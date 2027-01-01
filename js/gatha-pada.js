/* ගාථාවේ පද විග්‍රහය ග්‍රන්ථ අනුව: රූපසිද්ධියේ සන්ධි, සමාස, තද්ධිත හා විභක්ති නය, අටුවා-ටීකා විග්‍රහ, ධාතු පොත්, සන්න හා පාලි-සිංහල ශබ්දකෝෂ.
   ඇප් එකටත් (js/vutta-view.js) Claude සම්බන්ධතාවටත් (api/_lib/gatha.js) පොදුය.
   පදයේ ප්‍රකෘතිය හා ධාතුව හඳුනා ගැනීමට පමණක් පද දත්ත (DPD) යොදාගනී; එහි අර්ථ, විග්‍රහ හෝ සමාස වර්ග මෙහි නොපෙන්වයි.
   මූලාශ්‍රයකින් තහවුරු නොවන බෙදීමක් අනුමානයෙන් නොදක්වයි. */
(function (root) {
    'use strict';
    root.GathaPada = function ({ E, V, PS, VV, MK, PG, AB, DT, M }) {
    const S = E.toSinhala, NONE = 'ග්‍රන්ථවලින් තහවුරු කළ විග්‍රහයක් හමු නොවීය', MAXW = 90;
    const SRC = 'පද විග්‍රහය: පදරූපසිද්ධිය (සන්ධි, සමාස, තද්ධිත, විභක්ති), අටුවා-ටීකා විවරණ (© Vipassana Research Institute), ධාත්වත්ථවණ්ණනාව, පාලි ධාතුපාඨය, සන්න ග්‍රන්ථ, පාලි-සිංහල ශබ්දකෝෂ (CC BY-NC-ND 4.0). පදයේ ප්‍රකෘතිය හා ධාතුව හඳුනා ගැනීමට: Digital Pāḷi Dictionary © Bodhirasa Bhikkhu (CC BY-NC-SA 4.0).';
    const NOTE = 'රූප සමාන විභක්ති කිහිපයක් ඇති විට ඒවා සියල්ල ලියා ඇත (ආලපන හැර); ගාථාවට ගැළපෙන්නේ කුමක්දැයි අන්වයෙන් තෝරාගන්න. විග්‍රහ හා ශබ්දකෝෂ අර්ථ එම ග්‍රන්ථවල පොදුවේ දෙන ඒවාය.';
    const SRC1 = 'පද විග්‍රහයේ මූලාශ්‍ර: වරහන් තුළ නම් කළ ග්‍රන්ථ; පදය හඳුනා ගැනීමට Digital Pāḷi Dictionary © Bodhirasa Bhikkhu (CC BY-NC-SA 4.0).';
    const uq = l => [...new Set(l.filter(Boolean))], cut = (t, k) => (t.length > k ? t.slice(0, k).replace(/\s+\S*$/, '') + '…' : t), book1 = s => String(s).split(/ — |,/)[0].trim();
    const flat = t => E.toRoman(String(t)).toLowerCase().replace(/ṁ/g, 'ṃ').replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '');
    /* ---------- සූත්‍ර පාඨය → රූපසිද්ධි අංකය ---------- */
    let NO = null;
    function suttaNo(rule) {
        if (!NO) { NO = new Map(); Object.entries(E.db).forEach(([k, l]) => { if (!/_sadhana$|_intro$/.test(k)) (l || []).forEach(s => { const n = s.sutta_number, t = flat(String(s.sutta_name || '').replace(/\[.*$/, '')); if (n && t && !s.is_appendix && !NO.has(t)) NO.set(t, n); }); }); }
        return NO.get(flat(rule)) || 0;
    }
    const refs = rules => { const n = uq(rules.flatMap(r => String(r).split(/\.\s*/)).map(x => x.trim() && suttaNo(x))); return n.length ? `රූ. ${n.join(', ')}` : ''; };
    /* ---------- විග්‍රහ තේරීම ---------- */
    // එකම ප්‍රකෘතියේ නාමය විශේෂණයට පෙර (පණ්ඩිතා, විඤ්ඤූහි); පදයම පඨමා එකවචනය වන ප්‍රකෘතිය වෙනත් විභක්තියකට පෙර (මහිතො: මහිත මිස මහී නොවේ)
    function choose(a) {
        const l = a.analyses || [], top = l[0], nn = x => (x.inflected || []).some(y => y.kase) && x.r.pos !== 'pron', voc = x => (x.inflected || []).length > 0 && x.inflected.every(y => y.kase === 'voc');
        if (top && voc(top)) { const i = l.find(x => x.r.pos === 'ind'); if (i) return i; }                                       // වත (නිපාතය)
        if (top && top.r.pos === 'ind' && /ṃ$/.test(a.w) && !E.bookViggaha(top)) { const n = l.find(x => x.r.pos === 'nt'); if (n) return n; }      // දුක්ඛං
        if (top && nn(top) && /ā$/.test(a.w)) { const t = l.find(x => /[^aāiīuūeo]ar$/.test(x.r.lemma) && x.r.lemma.replace(/ar$/, 'ā') === a.w); if (t) return t; }      // සත්ථා: සත්ථු
        const g = top && /o$/.test(a.w) && nn(top) && E.basicForm(top) !== a.w ? l.find(x => nn(x) && E.basicForm(x) === a.w) || top : top;
        return g && g.r.pos === 'adj' ? l.find(x => x.r.lemma === g.r.lemma && /^(masc|fem|nt)$/.test(x.r.pos)) || g : g;
    }
    const stemOf = (l, pos) => (pos === 'masc' && l.length > 3 ? l.replace(/ā$/, 'a') : l).replace(/([^aāiīuūeo])ar$/, '$1u').replace(/([vm])ant$/, '$1antu').replace(/ant$/, 'anta').replace(/([^aāiīuūeo]a)s$/, '$1');       // රූපසිද්ධියේ ප්‍රකෘතිය: ගුණවන්තු, ගච්ඡන්ත, මන
    const lab = v => String((Array.isArray(v) ? v[1] : v) || '').split(' (')[0];
    const ADJ = /^(adj|pp|prp|ptp)$/;
    function split(a, g) {
        const vc = g && (g.inflected || []).some(l => l.verb) && String(g.r.con || '').split('\n')[0].match(/^([a-zāīūṅñṭḍṇḷ]+)[ṃd] \+ ([a-zāīūṅñṭḍṇḷṃ]+)$/);       // දුක්ඛමන්වෙති: දුක්ඛං + අන්වෙති
        if (vc && !/^(u|sa|ni|du)$/.test(vc[1])) { const c = [vc[1] + 'ṃ', vc[2]], js = E._joinAll(c, a.w); return { parts: c, type: 'sandhi', rules: js ? js.map(x => x.rule) : [] }; }
        if (g && g.r.pos !== 'sandhi') return null;
        if (g) { const c = String(g.r.con || '').split('\n')[0].split(/\s*\+\s*/).map(x => x.split('>')[0].trim()), k = E.splits(a.w)[0]; if (k && k.src) return k; const js = c.length > 1 && c.every(x => /^[a-zāīūṅñṭḍṇḷṃ]+$/.test(x)) && E._joinAll(c, a.w); return js ? { parts: c, type: 'sandhi', rules: js.map(x => x.rule) } : null; }
        // ස්වයංක්‍රීය බෙදීම: ග්‍රන්ථ අභ්‍යාසවලින් තහවුරු වූ ඒවා, කොටස් දෙකක පැහැදිලි බෙදීම්, හෝ සියලු කොටස් ශබ්දකෝෂවල ඇති දිගු පද වූ සමාස පමණි
        const l = a.splits || [], s = l[0]; if (s && (s.src || s.hand || (s.parts.length === 2 && s.cost < 12 && /^(samasa|sandhi)$/.test(s.type) && s.parts.every(p => p.length > 1)) || (s.type === 'upa' && s.parts.length === 2))) return s;
        const known = p => p.length > 3 && PS && PS.find([p, p.replace(/(o|aṃ|ā)$/, 'a'), p.replace(/ṃ$/, '')]).length > 0, y = l.find(x => x.parts.length < 4 && x.parts.slice(0, -1).every(p => /[aiu]$/.test(p)) && x.parts.every(known)); return y ? Object.assign({}, y, { type: 'samasa' }) : null;
    }
    function vibhatti(g, w) {
        const l = (g.inflected || []).filter(x => x.kase), by = new Map(), has = l.some(x => x.kase !== 'voc');
        l.forEach(x => { if (has && x.kase === 'voc') return; const k = x.num; if (!by.has(k)) by.set(k, []); const c = lab(E.CASE[x.kase]) || x.kase; if (!by.get(k).includes(c)) by.get(k).push(c); });
        const t = [...by].map(([n, c]) => `${c.join(' / ')} ${lab(E.NUM[n]) || n}`).join('; ');
        let like = ''; for (const x of l) { if (has && x.kase === 'voc') continue; try { const d = E.sadhana(g, x); if (d && d.like && d.level !== 'dict') { like = String(d.like).replace(/<[^>]*>/g, '').trim(); break; } } catch (e) { /* සාධනයක් නැත */ } }
        return t + (like && flat(like) !== w ? ` (රූපසිද්ධියේ “${like}” මෙන්)` : '');
    }
    /* ---------- විග්‍රහ වාක්‍ය: රූපසිද්ධිය → අටුවා-ටීකා → ධාත්වත්ථවණ්ණනාව ---------- */
    const reEnd = hs => new RegExp(`(?:īti|āti|ūti|eti|oti|bhāvo|nti)(?: vā| pi)? (?:${hs.join('|')})(?=[\\s,.;:’”(]|$)`);
    function sentence(t, hs) {        // "Tacchati tanuṃ karotīti tacchako, ṇvu" → "Tacchati tanuṃ karotīti tacchako"
        const x = String(t).replace(/\([^)]*\)/g, ' ').replace(/[‘’“”"*]/g, '').replace(/\s+/g, ' '), R = E.toRoman(x).toLowerCase().replace(/ṁ/g, 'ṃ'), m = R.match(reEnd(hs)); if (!m) return '';
        const end = m.index + m[0].length, st = Math.max(...['. ', '; ', ', ', ': ', '? ', '\n'].map(c => { const i = R.lastIndexOf(c, m.index); return i < 0 ? 0 : i + c.length; })), s = R.slice(st, end).replace(/^(tattha|ettha|tathā hi|atha vā|vā|ca) /, '').trim(), n = s.split(' ').length;
        return n > 1 && n < 8 && !/ānanti /.test(s) && !hs.some(h => s.split(' ')[0] === h + 'ti') ? s : '';
    }
    const HOMO = new Set(['sakala']);       // අභිධානප්පදීපිකා ටීකාවේ විග්‍රහය “කැබැල්ල” යන අර්ථයටය; “සියලු” යන්නට නොවේ
    async function viggaha(g, w) {
        const bk = E.bookViggaha(g); if (bk) return { t: bk.text, s: 'පදරූපසිද්ධිය' };
        const x = (g.stemSteps || []).find(y => y.vig && /^(samasa|taddhita|kitaka)$/.test(y.kind) && (y.level === 'book' || (y.level === 'naya' && (y.vigSanna || 0) < 3))); if (x) return { t: E.toSinhala(E.toRoman(x.vig)), s: ['පදරූපසිද්ධිය', 'රූපසිද්ධි සන්නය', 'රූපසිද්ධි නයින්'][x.vigSanna || 0], r: refs(x.steps.map(y => y.rule).filter(r => /සමාසො|තප්පුරිස|බහුබ්බීහි|කම්මධාරය|ද්වන්ද|දිගු|අබ්‍යයීභාව/.test(r || '')).slice(0, 1)) };
        if (g.r.pos === 'ptp' || HOMO.has(g.r.lemma)) return null; const lem = g.r.lemma, hs = uq([w, E.basicForm(g), lem, ...(/a$/.test(lem) ? ['o', 'aṃ', 'ā'].map(e => lem.slice(0, -1) + e) : [])]).filter(h => h.length > 3 && /^[a-zāīūṅñṭḍṇḷṃ]+$/.test(h)); if (!hs.length) return null;
        const gl = await E.glosses(uq([w, lem, E.basicForm(g)])).catch(() => []);
        for (const e of gl) { const s = sentence(e.text, hs); if (s) return { t: S(s), s: `${e.book}${e.page ? ` · පි. ${e.page}${e.vol > 1 ? ` (කාණ්ඩ ${e.vol})` : ''}` : ''}` }; }
        if (DT && g.r.root) for (const e of dhatuOf(g, w).v.filter(y => y.def)) { const s = sentence(e.text, hs); if (s) return { t: S(s), s: `${DT.NAME} ${e.no}` }; }
        return null;
    }
    const dhatuOf = (g, w) => DT.find([E.citedRoot(g.r.root), g.r.root.replace(/[√\d. ]/g, '')], [w, g.r.lemma, E.basicForm(g)], (E.root(g.r.root) || [])[0]);
    function dhatu(g, w) {
        if (!DT || !g.r.root) return null; const verb = (g.inflected || []).some(l => l.verb), gn = (E.root(g.r.root) || [])[0], d = dhatuOf(g, w);
        const v = d.v.find(x => (x.def || x.own.length || verb) && (!gn || x.gana.includes(gn))), p = !v && verb && d.p[0], e = v || p; if (!e) return null;
        return { t: `${E.toSinhala(E.toRoman(e.roots[0]))} — ${e.artha}${e.ganaName ? ` (${e.ganaName.split(' · ')[0]} ගණය)` : ''}`, s: `${v ? DT.NAME : DT.PNAME} ${e.no}` };
    }
    /* ---------- අර්ථය ---------- */
    async function artha(w, g, local) {
        const nm = g ? uq([g.r.lemma, E.basicForm(g)]) : [w.replace(/(o|aṃ|ā)$/, 'a')], o = [], tiny = w.length < 4, verb = !!g && (g.inflected || []).some(l => l.verb), func = !!g && /^(pron|ind|prefix)/.test(g.r.pos);
        const lg = V.tokens(w).flatMap(t => (local && local.get(t.n)) || []).find(x => x[2] || !func); if (lg && !tiny) o.push({ t: cut(lg[0], 120), s: `මේ පාඨයේම විවරණය: ${lg[1]}`, p: 1 });
        const v = VV && !tiny && !func ? await VV.find(w, nm).catch(() => null) : null; if (v && v.si.length) o.push({ t: v.si.slice(0, 3).join(', '), s: 'අටුවා-ටීකා අනුව' });
        const ds = () => { if (!PS) return; const e = PS.find(uq([...(func ? [w] : []), ...nm, w])).map(x => [x.src.short, uq(PS.units(x.html).map(y => y.trim())).slice(0, 3), x.page]).filter(x => x[1].length)[0]; if (e) o.push({ t: e[1].join(', '), s: `${e[0]} ශබ්දකෝෂය${e[2] ? `, පි. ${e[2]}` : ''}` }); };
        const sn = async other => { if (!MK || tiny || (g && g.r.pos === 'pron')) return; const l = (await MK.find(w, nm).catch(() => [])).filter(x => !/^[අඋ]$/.test(x.code)), x = l.find(y => (other ? !y.same : y.same)); if (x) o.push({ t: `${x.same ? '' : x.pali + ' = '}${x.si}`, s: `${book1(x.src)}${x.same ? '' : ' (වෙනත් විභක්තියකින්)'}` }); };
        const si = () => o.some(x => !x.p); if (verb) { if (!si()) ds(); if (!si()) await sn(); } else { await sn(); if (o.filter(x => !x.p).length < 2) ds(); if (!si()) await sn(1); }
        // වෙනත් තැනක විවරණය: නාම පදවලට, වෙනත් අර්ථයක් නැති විට පමණි (ක්‍රියාවක අර්ථය සන්දර්භයෙන් වෙනස් වේ)
        if (!o.length && v && !verb && v.gl.length) o.push({ t: `${S(v.gl[0].head)}: ${cut(M.sinh(v.gl[0].text), 100)}`, s: 'අටුවා-ටීකා, වෙනත් තැනක', p: 1 });
        if (!o.length && PG) { const x = (await PG.word(uq([w, ...nm]), false).catch(() => ({ voc: [] }))).voc[0]; if (x) o.push({ t: cut(x.si, 80), s: 'සිංහලාර්ථ කාණ්ඩය (සුභූති හිමි)' }); }
        if (!o.length && AB && g) { await AB.ready().catch(() => null); const x = AB.find(g.r.lemma, y => nm.includes(y))[0]; if (x) o.push({ t: cut(M.sinh(x.text).replace(/\s*\n\s*/g, ' / '), 120), s: `අභිධානප්පදීපිකා ${x.no}`, p: 1 }); }
        return o.slice(0, 3);
    }
    /* ---------- පදයක් → { r, sub, L: [{ k, t, s }], A: [{ t, s }] } ---------- */
    // සමාස කොටසක්: පූර්ව පදය ප්‍රකෘතියෙන්ම (රවි); අග "-තො" පදය පඤ්චමියක් ලෙස නොගනී (මහිතො)
    function member(a, g, w, sub, stem) {
        if (stem) return (a.analyses || []).find(x => x.r.lemma === w && !(x.inflected || []).some(l => l.verb)) || null;
        return sub === 2 && g && /to$/.test(w) && (g.inflected || []).length && g.inflected.every(l => l.kase === 'abl') ? null : g;
    }
    async function word(w, local, sub, deep, stem) {
        const a = await E.analyze(w).catch(() => null), g = a && member(a, choose(a), w, sub, stem), x = { r: w, sub, L: [], A: [] }, out = [x]; if (!a) return out;
        const sp = split(a, g), add = (k, t, s) => { if (t) x.L.push({ k, t, s: s || '' }); };
        if (sp) {
            add(sp.type === 'samasa' ? 'සමාස' : sp.type === 'upa' ? 'උපසර්ග' : 'සන්ධි', sp.parts.map(S).join(' + '), refs(sp.rules || []) || 'රූපසිද්ධි නයින්'); x.A = await artha(w, null, local).then(l => l.filter(y => !/වෙනත් තැනක/.test(y.s)));
            if (deep) for (const [i, p] of sp.parts.entries()) out.push(...await word(p, local, sp.type === 'samasa' ? 2 : 1, 0, sp.type === 'samasa' && i < sp.parts.length - 1)); return out;
        }
        if (g && g.r.pos !== 'sandhi') {
            const verb = (g.inflected || []).find(l => l.verb), noun = (g.inflected || []).some(l => l.kase);
            if (verb) add('ක්‍රියා', uq(g.inflected.filter(l => l.verb).map(l => l.text.replace(/ · (පරස්සපද|අත්තනොපද)/g, ''))).slice(0, 2).join(' / '));
            else if (noun) { add('නාම', `${S(stemOf(g.r.lemma, g.r.pos))}${ADJ.test(g.r.pos) ? ' (විශේෂණ)' : g.r.pos === 'pron' ? ' (සබ්බනාම)' : ''}${stem || (sub === 2 && g.inflected.every(l => !l.kase || l.kase === 'voc')) ? ' · විභක්තිය ලොප් වූ සමාස පදය' : ` · ${vibhatti(g, w)}`}`); }
            else add('පදය', String(E.POS[g.r.pos] || '').split(' (')[0]);
            if (!verb && !/^(ind|prefix|pron)$/.test(g.r.pos) || E.bookViggaha(g)) { const v = await viggaha(g, w); if (v) add('විග්‍රහය', v.t, [v.s, v.r].filter(Boolean).join(', ')); else if (g.r.ctype) { const c = String(g.r.con || '').split('\n')[0].split(/\s*\+\s*/).map(y => y.split('>')[0].trim()); if (c.length > 1 && c.every(y => /^[a-zāīūṅñṭḍṇḷṃ]+$/.test(y))) add('සමාස', c.map(S).join(' + ')); } }
            const d = dhatu(g, w); if (d) add('ධාතුව', d.t, d.s);
        }
        x.A = await artha(w, g && g.r.pos !== 'sandhi' ? g : null, local); return out;
    }
    // text: පාළි පාඨය; local: M.glossOf(parts) (මේ පාඨයේම අට්ඨකථා/ටීකා විවරණ) → පේළි
    async function analyse(text, local) {
        await Promise.all([PS && PS.ready(), DT && DT.ready()].map(p => Promise.resolve(p).catch(() => null))); const seen = new Set(), out = [];
        for (const t of V.tokens(text).slice(0, MAXW)) { if (seen.has(t.r)) continue; seen.add(t.r); out.push(...await word(t.r, local, 0, 1)); }
        return out;
    }
    // short: දිග සීමාවක් ඇති විට — එක් අර්ථයක් හා ආදර්ශ පදය නැතිව
    const small = l => l.map(x => Object.assign({}, x, { L: x.L.map(y => Object.assign({}, y, { t: y.t.replace(/ \(රූපසිද්ධියේ “[^”]*” මෙන්\)/, '') })), A: (x.A.filter(y => !y.p).length ? x.A.filter(y => !y.p) : x.A).slice(0, 1) }));
    const vig = x => (x.L.length ? x.L.map(l => `${l.k}: ${l.t}${l.s ? ` [${l.s}]` : ''}`).join('; ') : NONE), art = x => x.A.map(l => `${l.t} [${l.s}]`).join('; ') || (/^(සමාස|සන්ධි|උපසර්ග)$/.test((x.L[0] || {}).k) ? 'කොටස්වල අර්ථ පහත' : '—'), HEAD = ['පදය', 'විග්‍රහය', 'අර්ථය'];
    const rows = (l, short) => (short ? small(l) : l).map(x => [(x.sub ? '· ' : '') + S(x.r), vig(x), art(x)]);
    return { analyse, rows, HEAD, NOTE, SRC, SRC1, NONE };
    };
})(typeof window !== 'undefined' ? window : globalThis);
