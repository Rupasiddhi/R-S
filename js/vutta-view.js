/* ගාථා විග්‍රහය හා ගාථා බන්ධනය: js/vutta.js එන්ජිම + data/21_vutta/vutta.json (වුත්තාලංකාරයේ පෙළ) + ඇප් එකේ පද විග්‍රහය හා පරිවර්තන. */
(function () {
    'use strict';
    const V = window.Vutta, U = window.PadaUI, E = window.PadaEngine, K = window.VakyaUI, AB = window.Abhidhana; if (!V || !U || !E) return;
    const S = E.toSinhala, R = t => E.toRoman(String(t)), esc = K ? K.esc : s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
    const EX = ['යො සබ්බලොකමහිතො කරුණාධිවාසො, මොක්ඛාකරො රවිකුලම්බර පුණ්ණචන්දො; ඤෙය්‍යොදධිං සුවිපුලං සකලං විබුද්ධො, ලොකුත්තමං නමථ තං සිරසා මුනින්දං', 'න හි වෙරෙන වෙරානි, සම්මන්තීධ කුදාචනං; අවෙරෙන ච සම්මන්ති, එස ධම්මො සනන්තනො', 'Udakañhi nayanti nettikā, usukārā namayanti tejanaṃ; dāruṃ namayanti tacchakā, attānaṃ damayanti paṇḍitā'];
    const I = window.I18n && window.RS_EN; const T = { tab: 'an', q: '', r: null, words: null, parts: null, err: 0 }, C = { m: 'v119', L: [], at: 0, syn: '', res: null }; let B = null, wait = null, seq = 0;
    try { const s = JSON.parse(localStorage.getItem('rsGatha') || 'null'); if (s && Array.isArray(s.L)) { C.m = String(s.m); C.L = s.L.map(String); } } catch (e) { /* පෙරනිමිය */ }
    const save = () => { try { localStorage.setItem('rsGatha', JSON.stringify({ m: C.m, L: C.L })); } catch (e) { /* ignore */ } };
    const book = () => { if (!wait) { wait = fetch('data/21_vutta/vutta.json').then(r => { if (!r.ok) throw new Error('vutta ' + r.status); return r.json(); }).then(d => { d.by = new Map(d.v.map(x => [x.n, x])); return (B = d); }); wait.catch(() => { wait = null; }); } return wait; };
    const MARK = { G: '∪', L: '−' }, WN = { G: 'ගරු', L: 'ලහු' }, INV = { ම: 'GG', න: 'LLLL', භ: 'GLL', ජ: 'LGL', ස: 'LLG', ග: 'G', ල: 'L' };
    const sign = p => [...p].map(c => MARK[c] || '·').join(' ');

    /* ---------- අක්ෂර පේළිය ---------- */
    // [{ t, w, why, i: [syl a, b] }] ; w: G / L (පාදාන්ත හ්‍රස්වය pat අනුව, නැත්නම් ගරු)
    function cells(syl, a, W, pat) { let k = a; return W.map((x, i) => { const n = x.m || 1, c = { a: k, b: k + n, t: syl.slice(k, k + n).map(s => S(V.text(s))).join(''), w: pat ? pat[i] : x.w === 'X' ? 'G' : x.w, free: x.w === 'X', why: x.why, z: syl[k + n - 1].z }; k += n; return c; }); }
    const cellHtml = (c, cls, brk) => `<span class="vt-c vt-${c.w}${cls ? ' ' + cls : ''}${c.z ? ' vt-z' : ''}${brk ? ' vt-brk' : ''}" title="${esc(`${WN[c.w]} — ${c.why}`)}"><b lang="pi">${esc(c.t)}</b><i>${MARK[c.w]}</i></span>`;
    // groups: [[ලේබලය, අක්ෂර ගණන], …]
    function rowHtml(cs, groups, bad, brk) { let k = 0; return `<div class="vt-row">${groups.map(([l, n]) => { const g = cs.slice(k, k + n), o = k; k += n; return g.length ? `<span class="vt-g"><span class="vt-gc">${g.map((c, i) => cellHtml(c, bad && bad.includes(o + i) ? 'vt-bad' : '', brk && brk.includes(o + i + 1))).join('')}</span><small>${esc(l)}</small></span>` : ''; }).join('')}</div>`; }
    const gl = g => g.map(x => [V.NAME[x.g], x.n]), mattaOf = cs => V.matta(cs.map(c => c.w).join(''));
    function rowsHtml(syl, v) {
        const h = v.hit; let o = '';
        if (h && h.kind === 'ariya') {
            h.halves.forEach((x, i) => { const p = x.g.map(q => (q.n === 2 ? 'GG' : q.n === 1 ? (q.g === 'ල' ? 'L' : 'G') : INV[q.g])).join(''), cs = cells(syl, x.a, x.w, p); o += `<div class="vt-p"><h4>${h.halves.length > 1 ? ['පූර්වාර්ධය', 'අපරාර්ධය'][i] : 'අර්ධය'} <small>අක්ෂර ${cs.length} · මත්තා ${mattaOf(cs)}</small></h4>${rowHtml(cs, x.g.map((q, k) => [`${k + 1}. ${V.NAME[q.g]}`, q.n]), null, [x.cut - x.a])}</div>`; });
            return o + '<p class="pv-hint">රතු ඉර: ගණ තුනකින් පසු පාදය බෙදෙන තැන (20–21).</p>';
        }
        const nm = !h && v.near && v.near[0];
        v.P.forEach(([a], i) => {
            const cs = cells(syl, a, v.W[i]), w = cs.map(c => c.w).join(''), vat = h ? h.kind === 'vatta' : !!v.nearVatta && !(nm && nm.k <= 2); let g = gl(V.ganas(w)), l = '', bad = nm && (!v.nearVatta || nm.k <= 2) ? nm.d[i] : null, brk = null;
            if (vat && cs.length === 8) { g = [['අක්ෂර 4', 4], ...gl(V.ganas(w.slice(4, 7))), [WN[w[7]], 1]]; if (/^LL[GL]/.test(w.slice(1, 4))) bad = [1, 2, 3]; }
            if (h && h.kind === 'vetaliya') { const k = h.heads[i]; g = [[`මත්තා ${V.matta(w.slice(0, k))}`, k], ...gl(V.ganas(w.slice(k)))]; }
            if (h && h.kind === 'matta') { g = [['මත්තා 16', cs.length]]; const n = (h.per[i] || []).map(x => V.MS[x]); if (n.length) l = ` · ${n[0]}`; }
            if (h && h.yati && h.yati[i]) brk = h.yati[i].map(y => y.at - a);
            if (h && h.kind === 'upajati') l = ` · ${h.per[i]}`; else if (nm && nm.per && bad) l = ` · ${nm.per[i]}${bad.length ? ' (ආසන්න)' : ''}`;
            o += `<div class="vt-p"><h4>${i + 1} පාදය <small>අක්ෂර ${cs.length}${V.CHANDAS[cs.length] && !(h && /vetaliya|matta/.test(h.kind)) ? ` (${V.CHANDAS[cs.length]})` : ''} · මත්තා ${mattaOf(cs)}${esc(l)}</small></h4>${rowHtml(cs, g, bad, brk)}</div>`;
        });
        return o;
    }
    /* ---------- පොතේ සටහන ---------- */
    const BK = 'වුත්තාලංකාරය (වුත්තෝදය වර්ණනාව)';
    function bookHtml(no, open) {
        const x = B && B.by.get(no); if (!x) return '';
        return `<blockquote class="pv-q"><p lang="pi">${esc(x.s)}</p><cite>වුත්තෝදය ${no}</cite></blockquote>${I && RS_EN.metre(no, V) ? `<p class="vt-t en-only" lang="en">${esc(RS_EN.metre(no, V))}</p>` : ''}${x.t[0] ? `<p class="vt-t si-only" lang="si">${esc(x.t[0])}</p>` : ''}
            <details class="pv-tense" ${open ? 'open' : ''}><summary>පොතේ පද අරුත හා විස්තරය</summary><p class="pv-hint en-only" lang="en">The book is written in Sinhala; its text is shown as it stands.</p>${x.t[0] ? `<p class="vt-t en-only" lang="si">${esc(x.t[0])}</p>` : ''}${x.g ? `<p class="vt-t" lang="si">${esc(x.g)}</p>` : ''}${x.t.slice(1, 14).map(t => `<p class="vt-t" lang="si">${esc(t)}</p>`).join('')}<cite class="pv-src">${BK} · ${no}</cite></details>
            ${x.ex.length ? `<details class="pv-tense"><summary>මේ වුත්තයේ උදාහරණ ගාථා (${x.ex.length})</summary>${x.ex.map(e => `<blockquote class="pv-q"><p lang="pi">${esc(e.t)}</p>${e.src ? `<cite>${esc(e.src)}</cite>` : ''}<button type="button" class="pv-link" data-vtq="${esc(e.t)}">මේ ගාථාව විග්‍රහ කරන්න ›</button></blockquote>`).join('')}</details>` : ''}`;
    }
    const ganaLine = h => (h.m ? (h.m.g2 ? `විසම පාද: ${h.m.g} · සම පාද: ${h.m.g2}` : `සෑම පාදයකම: ${h.m.g}`) : '');
    const jati = h => ({ sama: 'සම වුත්ති', addha: 'අඩ්ඪසම වුත්ති', upajati: 'සම වුත්ති · උපජාති', vatta: 'විසම වුත්ති · වත්ත', vetaliya: 'මත්තා වුත්ති · වෙතාලීය ජාතිය', matta: 'මත්තා වුත්ති · මත්තාසමක ජාතිය', ariya: 'මත්තා වුත්ති · අරියා ජාතිය' }[h.kind]);
    function yatiHtml(syl, v) {
        const o = [], h = v.hit, test = (at, l) => { if (at >= syl.length) return; if (syl[at - 1].z) { o.push([1, `${l}: පදයේ අවසානයේම ය.`]); return; } const m = V.midWord(syl, at); o.push(m && m.ok ? [1, `${l}: පදයක් මැදට වැටේ; දෙපසම අක්ෂර එකකට වඩා ඇති බැවින් වරදක් නොවේ.`] : [0, `${l}: පදයක් මැදට වැටේ, එක් පසක ඇත්තේ එක් අක්ෂරයකි (යතිහීන දෝෂයකි).`]); };
        if (h && h.kind === 'ariya') h.halves.forEach((x, i) => { if (!i && h.halves.length > 1) test(x.b, 'පළමු අර්ධයේ අගය'); x.yati.forEach(([at, l]) => test(at, l)); });
        else { v.P.slice(0, -1).forEach(([, b], i) => { if (!syl[b - 1].z) test(b, `${i + 1} පාදයේ අගය`); }); if (!o.length) o.push([1, 'සියලු පාද පදයක අවසානයෙන්ම අවසන් වේ.']); if (h && h.yati) h.yati.forEach((ys, i) => ys.forEach((y, k) => test(y.at, `${i + 1} පාදයේ ${h.m.yati.slice(0, k + 1).reduce((a, b) => a + b, 0)} වන අක්ෂරයෙන් පසු`))); }
        return `<ul class="vt-ul">${(o.every(x => x[0]) && o.length > 5 ? [[1, 'වුත්තයේ නියමිත යති සියල්ල නිවැරදියි.']] : o).map(([k, t]) => `<li>${k ? '✓' : '⚠️'} ${esc(t)}</li>`).join('')}</ul>`;
    }
    function verseHtml(syl, v, i, n) {
        const h = v.hit; let o = '', ttl = n > 1 ? `ගාථාව ${i + 1} · ` : '';
        if (h) {
            const sub = [jati(h), h.of, ...(h.kinds || []).map(k => k[1]), h.note, ganaLine(h)].filter(Boolean);
            o += U.card(`${ttl}🎼 වුත්තය`, `<p class="vt-name">${esc(h.name)}</p><p class="vt-sub">${sub.map(esc).join(' · ')}</p>
                ${v.soft ? '<p class="pv-warn">මෙහි හ්‍රස්වයකට පසු එන පදමුල සංයෝගයක් ඇතත් එම හ්‍රස්වය ලහු ලෙස ගෙන ඇත (වුත්තෝදය 8–9).</p>' : ''}${v.merged ? `<p class="pv-warn">අක්ෂර දෙකක් එකක් ලෙස ගෙන ඇත: ${esc([...new Set(v.W.flat().filter(c => c.m).map(c => c.why))].join('; '))}. පොතේ උදාහරණවල (67, 127) ක්‍රමය මෙයයි.</p>` : ''}
                ${h.kind === 'vatta' && h.bad.some(Boolean) ? `<p class="pv-warn">${h.bad.map((x, k) => (x ? k + 1 : 0)).filter(Boolean).join(', ')} පාදයේ පළමු අක්ෂරයට පසු සගණයක් හෝ නගණයක් ඇත. වත්තයේ සාමාන්‍ය නියමයට (118) එය නොගැළපේ; ගාථාව වෙනස් නොකර එසේම තැබිය යුතුය (128).</p>` : ''}${h.m && h.m.alt ? `<p class="pv-hint">${esc(h.m.alt)}</p>` : ''}
                ${bookHtml(h.no)}${v.also.length ? `<p class="vt-sub"><b>මේ ලක්ෂණයටද ගැළපේ:</b> ${v.also.map(a => `${esc(a.name)} (${a.no})`).join(', ')}</p>` : ''}`);
        } else {
            const x = v.near && v.near[0], L = [];
            if (x && (!v.nearVatta || x.k <= 2)) L.push(`<li>${x.mix ? esc(x.name) : `ළඟම වුත්තය: <b>${esc(x.name)}</b> (${x.no})`}. ${x.k ? `නොගැළපෙන අක්ෂර ${x.k}ක් පහත රතුවෙන් පෙන්වා ඇත.` : ''}</li>`);
            if (v.nearVatta) L.push(`<li>වත්ත ජාතියට (118–127) සමීපයි. ${v.nearVatta.map((t, k) => (t ? `${k + 1} පාදය: ${esc(t)}` : '')).filter(Boolean).join('; ')}.</li>`);
            if (v.nearVet) L.push(`<li><b>${esc(v.nearVet.name)}</b> (${v.nearVet.no}) වුත්තයට සමීපයි. ${v.nearVet.per.map((p, k) => (p.ok ? '' : `${k + 1} පාදය: ${p.m === null ? 'පාදාන්තය නොගැළපේ' : `මුල මත්තා ${p.m}ක් (${p.want}ක් විය යුතුය)`}`)).filter(Boolean).join('; ')}.</li>`);
            const few = v.P.reduce((a, [p, q]) => a + q - p, 0) < 14;
            o += U.card(`${ttl}🎼 වුත්තය`, few ? '<p class="vt-name">පාඨය කෙටි වැඩියි</p><p class="pv-hint">වුත්තය තීරණය කිරීමට සම්පූර්ණ ගාථාවක් හෝ අර්ධයක් දෙන්න.</p>' : `<p class="vt-name">සාමඤ්ඤගාථා</p><p class="vt-sub">පොතේ එකදු වුත්තයකට හෝ සම්පූර්ණයෙන් නොගැළපේ.</p>${L.length ? `<ul class="vt-ul">${L.join('')}</ul>` : ''}${bookHtml(128)}<p class="pv-hint">ඔබ බැඳි ගාථාවක් නම් “ගාථා බන්ධනය” යටතේ නිවැරදි කරන්න. ලිවීමේ දෝෂ හෝ පාද වෙන් කිරීමද පරීක්ෂා කරන්න.</p>`);
        }
        const why = v.P.map(([a], k) => `<p class="vt-t"><b>${k + 1}.</b> ${cells(syl, a, v.W[k]).map(c => `<span lang="pi">${esc(c.t)}</span> ${WN[c.w]} (${esc(c.why)})`).join('; ')}</p>`).join('');
        return o + U.card('📏 පාද, ගරු ලහු හා ගණ', `<p class="vt-key"><span class="vt-c vt-G"><i>∪</i></span> ගරු (මත්තා 2) <span class="vt-c vt-L"><i>−</i></span> ලහු (මත්තා 1) <small>— වුත්තාලංකාරයේ සලකුණු ක්‍රමය</small></p>${rowsHtml(syl, v)}<details class="pv-tense"><summary>එක් එක් අක්ෂරය ගරු හෝ ලහු වීමට හේතුව</summary>${why}<p class="pv-hint">නියමය: වුත්තෝදය 7–8.</p></details><h4 class="vt-h">යතිය</h4>${yatiHtml(syl, v)}<p class="pv-hint">නියමය: වුත්තෝදය 10; සුබෝධාලඞ්කාර 48–53.</p>`);
    }
    /* ---------- ඇප් එකේ දත්ත: පද, පරිවර්තනය, විවරණ ---------- */
    function wordsHtml() {
        if (!T.words) return U.card('🔬 පද විග්‍රහය', '<p class="pv-hint">⏳ පද විග්‍රහ කරමින්…</p>');
        return U.card('🔬 පද විග්‍රහය', `<p class="pv-hint">සම්පූර්ණ විග්‍රහය, විසන්ධිය හා සාධනය සඳහා පදය ඔබන්න. මෙහි පෙන්වන්නේ පදයේ පළමු විග්‍රහය පමණි; සන්දර්භයට ගැළපෙන්නේදැයි බලන්න.</p><div class="vt-words">${T.words.map(w => `<button type="button" class="vt-w pv-w" data-w="${esc(w.r)}"><b lang="pi">${esc(S(w.r))}</b>${w.sp ? `<span lang="pi">${esc(w.sp)}</span>` : ''}${w.pos ? `<small>${esc(w.pos)}</small>` : ''}${w.si ? `<span>${esc(w.si)}</span>` : ''}${!w.pos && !w.sp ? '<small>විග්‍රහයක් හමු නොවීය</small>' : ''}</button>`).join('')}</div>`);
    }
    async function loadWords(my) {
        const seen = new Set(), out = [];
        for (const r of (R(T.q).toLowerCase().replace(/ṁ/g, 'ṃ').replace(/[’‘'\u200b-\u200d]/g, '').match(/[a-zāīūṅñṭḍṇḷṃ]+/g) || []).slice(0, 90)) {
            if (seen.has(r)) continue; seen.add(r); let a = null; try { a = await E.analyze(r); } catch (e) { console.error(e); } if (my !== seq) return;
            const g = a && a.analyses && a.analyses[0], sp = !g && a && a.splits && a.splits[0]; out.push({ r, pos: g ? U.posOf(g) : '', si: g ? U.partMeaning(g) : '', sp: sp ? sp.parts.map(S).join(' + ') : '' });
        }
        T.words = out; const b = document.getElementById('vtWords'); if (b) b.innerHTML = wordsHtml();
    }
    const partsHtml = () => (T.err ? '<div class="panel-card pv-card"><p class="pv-warn">පරිවර්තන දත්ත පූරණය කිරීමට නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කරන්න.</p></div>' : !T.parts ? '<div class="panel-card pv-card pv-hint">⏳ ත්‍රිපිටක පෙළේ හා අටුවා ටීකාවල සොයමින්…</div>' : T.parts.map(p => K.partHtml(p) + K.atHtml(p)).join(''));
    async function loadParts(my) {
        const show = () => { const b = document.getElementById('vtParts'); if (b) b.innerHTML = partsHtml(); if (T.parts) K.aiParts(T.q, T.parts); };
        try { const p = await K.search(T.q); if (my !== seq) return; T.parts = p; show(); for (const x of p.slice(8)) x.at = { found: [], notes: [] }; for (const x of p.slice(0, 8)) { let r = null; try { r = await K.atSearch(x.text); } catch (e) { console.error(e); } if (my !== seq) return; x.at = r; show(); } } catch (e) { console.error(e); if (my !== seq) return; T.err = 1; show(); }
    }
    /* ---------- PDF: තිරයේ ඇති ගාථා විග්‍රහයම (වුත්ත පෙළ js/gatha-md.js; පරිවර්තනය js/vakya-view.js) ---------- */
    const G = window.GathaMd; if (G) G.setBook(() => { const b = B || { by: new Map() }; return I && I18n.en ? { by: { get: no => { const x = b.by.get(no), m = RS_EN.metre(no, V); return x && { s: x.s, g: '', t: m ? [m] : [], ex: x.ex }; } } } : b; }); // ඉංග්‍රීසියෙන්: පොතේ සිංහල විස්තරය වෙනුවට ඉංග්‍රීසි සටහන
    const pdfCard = () => (G && window.PdfMd && K.pdfRun ? `<div class="panel-card pv-card pv-share" id="vtPdf"><p class="vk-opt-h">PDF එකට ඇතුළත් කරන්න</p>${K.pdfOpts([['gv', 'වුත්තය, ගරු ලහු, ගණ හා යතිය'], ['gw', 'පද විග්‍රහය'], ['gb', 'බුද්ධ ජයන්ති පරිවර්තනය'], ['ga', 'අට්ඨකථා හා ටීකා විවරණ']])}<p class="pv-hint">ඉහත AI පරිවර්තනය ලබාගෙන ඇත්නම් එයද ඇතුළත් වේ.</p><div class="pv-pdfrow"><button type="button" class="pv-pdf" data-vtpdf="share">📤 PDF ලෙස බෙදාගන්න</button><button type="button" class="pv-pdf pv-dl" data-vtpdf="dl">📥 PDF බාගන්න</button></div><p class="pv-pdfmsg" role="status"></p></div>` : '');
    async function pdfModel() {
        const o = k => K.pdfOpt(k), r = T.r, q = T.q, X = { V, S }; await Promise.all([o('gw') && T.wp, (o('gb') || o('ga')) && T.pp, book().catch(() => null)]);
        const ai = K.pdfAi(), P = T.parts || [], bj = o('gb') && P.some(p => p.found.length), at = o('ga') && P.some(p => p.at && (p.at.notes.length || !p.found.length && p.at.found.length)), name = r.verses.map(v => v.hit && v.hit.name).filter(Boolean);
        const show = S(R(q)), D = [{ t: 'cover', text: 'ගාථා විග්‍රහය', sub: [[...new Set(name)].slice(0, 3).join(', '), new Date().toLocaleDateString('en-CA').replace(/-/g, '.')].filter(Boolean).join('  ·  ') }, { t: 'pali', label: 'පාළි ගාථාව', text: show }];
        if (o('gv')) r.verses.forEach((v, i) => D.push(...window.PdfMd.blocks(G.verse(X, r.syl, v, i, r.verses.length))));
        if (o('gw') && T.words) D.push({ t: 'h', text: 'පද විග්‍රහය' }, { t: 'cols', head: ['පදය', 'විග්‍රහය', 'අර්ථය'], rows: T.words.map(w => [[[S(w.r), 'b']], [w.sp, w.pos].filter(Boolean).join(' · ') || 'විග්‍රහයක් හමු නොවීය', w.si || '']) }, { t: 'note', runs: 'පදයේ පළමු විග්‍රහය පමණි; සන්දර්භයට ගැළපෙන්නේදැයි බලන්න.' });
        if (ai.length) D.push({ t: 'h', text: 'AI පරිවර්තනය' }, ...ai);
        D.push(...K.pdfSrc(bj, at)); if (o('gv')) D.push({ t: 'note', runs: G.SRC }); if (o('gw')) D.push({ t: 'note', runs: 'පද විග්‍රහය: Digital Pāḷi Dictionary © Bodhirasa Bhikkhu (CC BY-NC-SA 4.0), පාලි-සිංහල ශබ්දකෝෂ (CC BY-NC-ND 4.0).' });
        if (ai.length || bj || at) D.push(K.pdfNote(ai.length, bj, at));
        return { title: 'ගාථා විග්‍රහය', footer: 'රූපසිද්ධි සංහිතා — ගාථා විග්‍රහය', blocks: D };
    }
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-vtpdf]'); if (!b || b.disabled) return; const L = ['gv', 'gw', 'gb', 'ga'].map(k => K.pdfOpt(k)), say = t => { const m = document.querySelector('.pv-pdfmsg'); if (m) m.textContent = t; };
        if (K.aiBusy()) { say('AI පරිවර්තනය අවසන් වන තෙක් රැඳී, නැවත ඔබන්න.'); return; }
        if (!L.some(Boolean) && !K.aiKey()) { say('PDF එකට දැමීමට යමක් තෝරා නැත. ඉහත කොටසක් තෝරන්න.'); return; }
        K.pdfRun(b, b.dataset.vtpdf === 'dl', ['g', T.q, L, K.aiKey()].join('|'), pdfModel, 'gatha-vigrahaya.pdf', 'ගාථා විග්‍රහය');
    });
    /* ---------- බන්ධනය ---------- */
    const VET = { 29: 'GLGLG', 30: 'GLGLGG', 31: 'GLLGG' }, AR = { 17: ['30', '27'], 25: ['30', '30'], 26: ['27', '27'], 27: ['27', '30'] };
    const OPT = [['පහසුවෙන් පටන් ගන්න', [['v119', 'පථ්‍යාවත්තං (අක්ෂර 8)']]], ['සම වුත්ති', V.SAMA.map((m, i) => ['s' + i, `${m.name} (${m.no}) — අක්ෂර ${m.p.length}`])], ['අඩ්ඪසම වුත්ති', V.ADDHA.map((m, i) => ['a' + i, `${m.name} (${m.no})`])], ['වෙතාලීය ජාතිය', [['t29', 'වෙතාලීය (29)'], ['t30', 'ඔපච්ඡන්දසක (30)'], ['t31', 'ආපාතලිකා (31)']]], ['මත්තාසමක ජාතිය', [['m39', 'මත්තාසමකාදිය (39–44)']]], ['අරියා ජාතිය', [['r17', 'අරියා (17)'], ['r25', 'ගීති (25)'], ['r26', 'උපගීති (26)'], ['r27', 'උග්ගීති (27)']]]];
    const isM = m => OPT.some(([, l]) => l.some(x => x[0] === m)); if (!isM(C.m)) { C.m = 'v119'; C.L = []; }
    function plan() {
        const k = C.m[0], n = +C.m.slice(1), four = f => [0, 1, 2, 3].map(f), P = i => `${i + 1} පාදය`;
        if (k === 'v') return { no: 119, name: 'පථ්‍යාවත්තං', L: four(i => ({ l: P(i), rule: { p: i % 2 ? 'XXXXLGLX' : 'XXXXLGGX', vatta: 1 }, tip: `අක්ෂර 8. මුල් අක්ෂර 4න් පසු ${i % 2 ? 'ජගණය (− ∪ −)' : 'යගණය (− ∪ ∪)'}; පළමු අක්ෂරයට පසු සගණ, නගණ නොයෙදේ` })) };
        if (k === 's') { const m = V.SAMA[n]; return { no: m.no, name: m.name, m, L: four(i => ({ l: P(i), rule: { p: m.p }, yati: m.yati, tip: `${m.g}${m.yati ? ` · යතිය: ${m.yati.join(', ')} අක්ෂරවලින්` : ''}` })) }; }
        if (k === 'a') { const m = V.ADDHA[n]; return { no: m.no, name: m.name, m, L: four(i => ({ l: P(i), rule: { p: i % 2 ? m.q : m.p }, tip: i % 2 ? m.g2 : m.g })) }; }
        if (k === 't') return { no: n, name: { 29: 'වෙතාලීය', 30: 'ඔපච්ඡන්දසක', 31: 'ආපාතලිකා' }[n], L: four(i => ({ l: P(i), rule: { vet: i % 2 ? 8 : 6, tail: VET[n] }, tip: `මුලින් මත්තා ${i % 2 ? '8 (නොකඩවා ලහු හයක් නැතිව)' : '6'}, අගින් ${sign(VET[n])}` })) };
        if (k === 'm') return { no: 39, name: 'මත්තාසමක', L: four(i => ({ l: P(i), rule: { ms: 1 }, tip: 'මත්තා 16; අග ගරු' })) };
        return { no: n, name: { 17: 'අරියා', 25: 'ගීති', 26: 'උපගීති', 27: 'උග්ගීති' }[n], L: AR[n].map((t, i) => ({ l: ['පූර්වාර්ධය', 'අපරාර්ධය'][i], rule: { ar: t }, tip: t === '30' ? 'මත්තා 30: මත්තා 4 බැගින් ගණ 7ක් හා ගරුවක්. ඔත්තේ ගණ ජගණ නොවේ; 6 වැන්න ජගණ හෝ ලහු 4' : 'මත්තා 27: 6 වන ගණය වෙනුවට එක් ලහුවක් පමණි; ඔත්තේ ගණ ජගණ නොවේ' })) };
    }
    function yatiBad(c, y) { if (!y) return []; let k = 0; return y.slice(0, -1).map(n => (k += n)).filter(at => c.syl.length > at && !c.syl[at - 1].z && !(V.midWord(c.syl, at) || {}).ok); }
    function liveHtml(p, i) {
        const line = R(C.L[i] || ''), c = V.check(line, p.rule), w = c.w, t = c.syl.map(s => S(V.text(s))); let grid = '', st = '';
        const cls = k => (c.cells[k] ? 'vt-s-' + c.cells[k] : '');
        if (p.rule.p) {
            const pt = p.rule.p, br = new Set(); if (p.yati) { let k = 0; p.yati.slice(0, -1).forEach(n => { k += n; br.add(k); }); }
            for (let k = 0; k < Math.max(pt.length, t.length); k++) { const x = pt[k], g = w[k] && (w[k].w === 'X' ? (x === 'X' || !x ? 'L' : k === pt.length - 1 ? 'G' : 'L') : w[k].w); grid += `<span class="vt-c ${cls(k)}${c.syl[k] && c.syl[k].z ? ' vt-z' : ''}${br.has(k + 1) ? ' vt-brk' : ''}"><i title="අවශ්‍ය">${x ? MARK[x] || '·' : '+'}</i><b lang="pi">${t[k] ? esc(t[k]) : '&nbsp;'}</b><i class="vt-got" title="ඔබේ">${g ? MARK[g] : ''}</i></span>`; }
            st = `අක්ෂර ${t.length} / ${pt.length}`;
        } else {
            const g = c.gana ? (() => { const o = c.gana.map(q => [V.NAME[q.g], q.n]), s = o.reduce((a, q) => a + q[1], 0); if (s < t.length) o.push(['…', t.length - s]); return o; })() : c.cut > 0 ? [[`මත්තා ${p.rule.vet}`, c.cut], ['පාදාන්තය', t.length - c.cut]] : [[`මත්තා ${c.matta || 0}`, t.length]]; let k = 0;
            grid = g.map(([l, n]) => { const a = k; k += n; return n > 0 ? `<span class="vt-g"><span class="vt-gc">${t.slice(a, a + n).map((x, j) => `<span class="vt-c ${cls(a + j)}${c.syl[a + j].z ? ' vt-z' : ''}"><b lang="pi">${esc(x)}</b><i>${MARK[w[a + j].w === 'X' ? (c.ok ? 'G' : 'L') : w[a + j].w]}</i></span>`).join('')}</span><small>${l}</small></span>` : ''; }).join('');
            st = p.rule.vet ? `පාදාන්තයට පෙර මත්තා ${c.cut > 0 ? p.rule.vet : c.ok ? p.rule.vet : '—'} / ${p.rule.vet}` : `මත්තා ${c.matta || 0} / ${c.goal}`; if (c.kinds && c.kinds.length && c.ok) st += ` · ${c.kinds.map(x => V.MS[x]).join(', ')}`;
        }
        const E1 = c.err.map(x => x.t); yatiBad(c, p.yati).forEach(at => E1.push(`${at} වන අක්ෂරයෙන් පසු යතිය පදයක් මැදට වැටේ; එක් පසක ඇත්තේ එක් අක්ෂරයකි`));
        const next = c.need && !c.err.length ? ` · ඊළඟට: ${sign(c.need.slice(0, 6))}` : '';
        return `<div class="vt-row">${grid}</div><p class="vt-st ${c.ok && !E1.length ? 'vt-ok' : ''}">${c.ok && !E1.length ? '✓ පාදය නිවැරදියි · ' : ''}${st}${next}</p>${c.cells.includes('wait') ? '<p class="pv-hint">අවසාන හ්‍රස්වය ගරු වීමට ඊළඟ පදය සංයෝගයකින් ආරම්භ විය යුතුය.</p>' : ''}${E1.length ? `<ul class="vt-ul vt-err">${E1.slice(0, 4).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
    }
    const need = () => { const p = plan().L[C.at]; if (!p || !p.rule.p) return null; const c = V.check(R(C.L[C.at] || ''), p.rule); return c.need; };
    const chip = r => { const w = V.weights(r); if (!w) return ''; const n = need(), f = n === null ? -1 : V.fit(r, n); return `<button type="button" class="vt-chip ${f === 2 ? 'vt-fit' : f === 1 ? 'vt-may' : f === 0 ? 'vt-no' : ''}" data-vtadd="${esc(r)}" title="${f === 2 ? 'මීළඟ තැනට ගැළපේ' : f === 1 ? 'ඊළඟ පදය සංයෝගයකින් ඇරඹේ නම් ගැළපේ' : f === 0 ? 'මීළඟ තැනට නොගැළපේ' : ''}"><b lang="pi">${esc(S(r))}</b><i>${sign(w)}</i></button>`; };
    function synHtml() {
        const r = C.res; if (!r) return ''; if (r.busy) return '<p class="pv-hint">⏳ සොයමින්…</p>'; if (r.err) return '<p class="pv-warn">දත්ත පූරණය කිරීමට නොහැකි විය.</p>';
        const lab = need() === null ? '' : `<p class="pv-hint">${esc(plan().L[C.at].l)}ට: <span class="vt-chip vt-fit">ගැළපේ</span> <span class="vt-chip vt-may">ඊළඟ පදය සංයෝගයකින් ඇරඹේ නම්</span> <span class="vt-chip vt-no">නොගැළපේ</span>. පදය ඔබන විට පාදයට එක් වේ.</p>`;
        return `${lab}<p class="vt-t"><b>ලියූ පදය:</b> ${chip(r.q)}</p>${r.l.length ? r.l.map(x => `<blockquote class="pv-q"><p lang="pi">${esc(S(x.text.toLowerCase()))}</p><cite>අභිධානප්පදීපිකා ${x.no} · ${esc(S(x.head.toLowerCase()))}</cite><div class="vt-chips">${x.w.map(chip).join('')}</div></blockquote>`).join('') : '<p class="pv-hint">අභිධානප්පදීපිකාවේ මේ පදය හමු නොවීය.</p>'}${r.l.length ? '<p class="pv-hint">එකම ගාථාවේ වෙනත් අර්ථ ඇති පදද තිබිය හැක. අර්ථයත්, විභක්තියත් ඔබ තෝරාගත යුතුය; මෙහි බලන්නේ ගරු ලහු පමණි.</p>' : ''}`;
    }
    async function synRun(q) {
        const r = (R(q).toLowerCase().match(/[a-zāīūṅñṭḍṇḷṃ]+/) || [])[0]; if (!r) return; const o = C.res = { q: r, l: [], busy: 1 }; C.syn = q; const paint = () => { const b = document.getElementById('vtSyn'); if (b && C.res === o) b.innerHTML = synHtml(); }; paint();
        try {
            await AB.ready(); const a = await E.analyze(r).catch(() => null), lem = [...new Set([...((a && a.analyses) || []).map(g => g.r.lemma), r, r.replace(/o$|aṃ$/, 'a')])], seen = new Set();
            for (const l of lem) for (const x of AB.find(l, () => false)) if (!seen.has(x.no) && o.l.length < 6) { seen.add(x.no); const x2 = x.text.replace(/\*\*/g, ''), w = [...new Set(x2.toLowerCase().replace(/\([^)]*\)+/g, ' ').replace(/[’‘']/g, '').match(/[a-zāīūṅñṭḍṇḷṃ]+/g) || [])].filter(t => V.weights(t).length > 1); o.l.push(Object.assign({}, x, { text: x2, w })); }
        } catch (e) { console.error(e); o.err = 1; } o.busy = 0; paint();
    }
    const licHtml = () => (B ? B.keep.map(k => `<li><b>${esc(k.h)}</b> ${k.w !== '=' && /^[GL]{2}$/.test(k.w) ? `<small>(${WN[k.w[0]]} → ${WN[k.w[1]]})</small>` : ''}<br>${k.x.map(([a, b]) => `<span lang="pi">${esc(a)} → <b>${esc(b)}</b></span>`).join('; ')}<br>${k.s ? `<button type="button" class="pv-rule" data-k="1_sandhi" data-s="${k.s[0]}" data-n="${k.s[1]}"><b>${k.s[1]}</b> රූපසිද්ධි සූත්‍රය</button>` : `<small>${esc(k.c)}</small>`}</li>`).join('') : '');
    const fullText = p => { const L = C.L.slice(0, p.L.length).map(x => x.trim().replace(/[,;.]+$/, '')); return L.length === 2 ? `${L[0]};\n${L[1]}.` : `${L[0]}, ${L[1]};\n${L[2]}, ${L[3]}.`; };
    function composeHtml() {
        const p = plan(); while (C.L.length < p.L.length) C.L.push(''); if (C.at >= p.L.length) C.at = 0;
        return U.card('✍️ 1. වුත්තය තෝරන්න', `<select id="vtMetre" class="vt-sel" aria-label="වුත්තය">${OPT.map(([g, l]) => `<optgroup label="${g}">${l.map(x => `<option value="${x[0]}" ${x[0] === C.m ? 'selected' : ''}>${x[1]}</option>`).join('')}</optgroup>`).join('')}</select>${p.m && p.m.alt ? `<p class="pv-hint">${esc(p.m.alt)}</p>` : ''}${bookHtml(p.no)}`)
            + U.card('✍️ 2. පාද බඳින්න', `<p class="vt-key"><span class="vt-c vt-G"><i>∪</i></span> ගරු <span class="vt-c vt-L"><i>−</i></span> ලහු ${p.L[0].rule.p ? '<span class="vt-c"><i>·</i></span> කැමති එකක්. උඩ පේළිය අවශ්‍ය රටාව, යට පේළිය ඔබේ අක්ෂරවල බර.' : ''}</p>${p.L.map((x, i) => `<div class="vt-p"><label for="vtL${i}"><b>${x.l}</b> <small>${esc(x.tip)}</small></label><input id="vtL${i}" class="vt-in" data-vtl="${i}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" lang="pi" maxlength="300" placeholder="සිංහල හෝ Roman අකුරින්…" value="${esc(C.L[i])}"><div id="vtLive${i}" class="vt-live">${liveHtml(x, i)}</div></div>`).join('')}
                <div class="pv-pdfrow"><button type="button" class="pv-pdf" data-vt="check">මුළු ගාථාව විග්‍රහ කරන්න</button><button type="button" class="pv-pdf pv-dl" data-vt="copy">පිටපත් කරන්න</button><button type="button" class="pv-pdf pv-dl" data-vt="clear">මකන්න</button></div><p class="vt-msg pv-hint" role="status"></p>`)
            + U.card('📚 3. ගැළපෙන පද සොයන්න', `<p class="pv-hint">පදයක් ලියන්න. අභිධානප්පදීපිකාවේ සමානාර්ථ පද, ඒවායේ ගරු ලහු සමඟ ලැබේ. පදය එක් වන්නේ ඔබ අවසන් වරට ලියූ පාදයටයි.</p><form id="vtSynForm" class="pv-inputrow"><input id="vtSynIn" type="text" autocomplete="off" aria-label="පදය" placeholder="උදා: බුද්ධො" value="${esc(C.syn)}"><button type="submit">සොයන්න</button></form><div id="vtSyn">${synHtml()}</div>`)
            + (B ? U.card('🛠️ වෘත්තය රැකීමේ විධි (ඡන්දානුරක්ඛණ)', `<p class="pv-hint">අර්ථය නොවෙනස්ව ගරු ලහු ගළපා ගැනීමට ග්‍රන්ථවල පෙන්වා ඇති විධි. ලකුණු කළ තැන්වල පමණක්, පරෙස්සමින් යොදන්න.</p><ul class="vt-ul vt-lic">${licHtml()}</ul><h4 class="vt-h">යති නියම</h4>${B.yati.map(y => `<blockquote class="pv-q"><p lang="pi">${esc(y.p)}</p><p>${esc(y.a)}</p><cite>${esc(y.c)}</cite></blockquote>`).join('')}`) : '');
    }
    /* ---------- පිටුව ---------- */
    const anBox = () => `<form id="vtForm"><label for="vtInput">පාළි ගාථාවක් ලියන්න / අලවන්න</label><textarea id="vtInput" rows="4" maxlength="4000" placeholder="පාද කොමාවකින් හෝ පේළියකින් වෙන් කරන්න. සිංහල හෝ Roman අකුරින්…">${esc(T.q)}</textarea><button type="submit">ගාථාව විග්‍රහ කරන්න</button></form>${T.r ? '' : `<div class="pv-ex">${EX.map(x => `<button type="button" class="sr-chip" data-vtq="${esc(x)}">${esc(x.split(/[,]/)[0])}…</button>`).join('')}</div>`}`;
    const legend = '<div class="panel-card pv-card pv-legend"><p>වුත්ත නියම හා විස්තර: වුත්තාලංකාරය (වුත්තෝදය වර්ණනාව) — <a href="https://paramaththa2026-ship-it.github.io/Pali-Bhashawatharanaya/" target="_blank" rel="noopener noreferrer">පාලි භාෂාවතරණය අඩවිය</a>. තවත් මූලාශ්‍ර: වුත්තෝදය පාළි, සුබෝධාලඞ්කාරය (යති), නමක්කාරපාළි හා නමක්කාරටීකා (උදාහරණ, ඡන්දානුරක්ඛණ), පදරූපසිද්ධි, සද්දනීති, ජාතකටීකා, අභිධානප්පදීපිකා — ඡට්ඨසඞ්ගායනා පෙළ © Vipassana Research Institute. වුත්තය හඳුනාගන්නේ ස්වයංක්‍රීයවයි.</p></div>';
    function render(top) {
        const p = document.getElementById('viewPadaPanel'), b = document.getElementById('btnGatha'), v = document.getElementById('btnPadaVigraha'); if (b) b.classList.add('active'); if (v) v.classList.remove('active');
        const tab = (k, t) => `<button type="button" class="pv-tab ${T.tab === k ? 'active' : ''}" data-vttab="${k}" aria-pressed="${T.tab === k}">${t}</button>`;
        p.innerHTML = `<div class="panel-card pv-card pv-hero vt-hero"><h2 class="pv-title">🎼 ගාථා විග්‍රහය හා බන්ධනය</h2><div class="pv-tabs">${tab('an', 'ගාථා විග්‍රහය')}${tab('co', 'ගාථා බන්ධනය')}</div>${T.tab === 'an' ? anBox() : '<p class="pv-hint">වුත්තයක් තෝරා, පාදයෙන් පාදය ලියන්න. ලියන විටම ගරු ලහු පරීක්ෂා වේ.</p>'}</div>
            ${T.bookErr ? '<div class="panel-card pv-card"><p class="pv-warn">පොතේ පෙළ පූරණය කිරීමට නොහැකි විය; වුත්තය හඳුනාගැනීම පමණක් පෙන්වයි.</p></div>' : ''}
            ${T.tab === 'co' ? composeHtml() : T.r ? `${T.r.verses.map((x, i) => verseHtml(T.r.syl, x, i, T.r.verses.length)).join('')}<div id="vtWords">${wordsHtml()}</div>${K && K.search ? `${K.aiOpen(T.q, T.parts, T.pp)}<div id="vtParts">${partsHtml()}</div>${pdfCard()}` : ''}` : ''}${legend}`;
        if (top) { const m = document.getElementById('mainViewport'); if (m) m.scrollTop = 0; window.scrollTo({ top: 0, behavior: 'instant' }); }
    }
    window.showVutta = async function (q, opts) {
        const o = opts || {}; U.openPanel(); q = String(q || '').trim().slice(0, 4000); T.tab = o.tab === 'co' ? 'co' : 'an'; const st = T.tab === 'co' ? 2 : q || 1;
        if (!o.noHistory && !window.__histRestoring && (history.state || {}).vutta !== st) { try { history.pushState({ vutta: st }, ''); } catch (e) { /* ignore */ } }
        const same = T.tab === 'co' || q && q === T.q && T.r; let my = seq;
        if (!same) { my = ++seq; Object.assign(T, { q, r: null, words: null, parts: null, err: 0 }); if (q) { const r = V.analyse(R(q)); if (r.verses.length) T.r = r; } }
        if (!same && T.r) { T.wp = loadWords(my); T.pp = K && K.search ? loadParts(my) : null; } render(true);
        if (!B) { try { await book(); T.bookErr = 0; } catch (e) { console.error(e); T.bookErr = 1; } const h = document.querySelector('#viewPadaPanel .vt-hero'), f = document.activeElement; if (h && !(f && h.parentNode.contains(f) && /INPUT|TEXTAREA/.test(f.tagName))) render(); }
    };
    const live = i => { const p = plan(), b = document.getElementById('vtLive' + i); if (b) b.innerHTML = liveHtml(p.L[i], i); const s = document.getElementById('vtSyn'); if (s && C.res && !C.res.busy) s.innerHTML = synHtml(); };
    document.addEventListener('input', e => { const i = e.target.dataset && e.target.dataset.vtl; if (i === undefined) return; C.L[+i] = e.target.value; C.at = +i; save(); live(+i); });
    document.addEventListener('focusin', e => { const i = e.target.dataset && e.target.dataset.vtl; if (i === undefined || C.at === +i) return; C.at = +i; const s = document.getElementById('vtSyn'); if (s && C.res && !C.res.busy) s.innerHTML = synHtml(); });
    document.addEventListener('change', e => { if (e.target.id === 'vtMetre' && isM(e.target.value)) { C.m = e.target.value; save(); render(); const s = document.getElementById('vtMetre'); if (s) s.focus(); } });
    document.addEventListener('submit', e => { if (e.target.id === 'vtForm') { e.preventDefault(); const i = document.getElementById('vtInput'); i.blur(); if (i.value.trim()) showVutta(i.value); } else if (e.target.id === 'vtSynForm') { e.preventDefault(); synRun(document.getElementById('vtSynIn').value); } });
    document.addEventListener('click', async e => {
        const d = (e.target.closest('[data-vttab],[data-vtq],[data-vt],[data-vtadd]') || {}).dataset; if (!d) return;
        if (d.vttab) { showVutta(d.vttab === 'an' ? T.q : '', { tab: d.vttab }); return; } if (d.vtq) { showVutta(d.vtq); return; }
        if (d.vtadd) { const i = C.at, x = document.getElementById('vtL' + i); C.L[i] = `${(C.L[i] || '').trim()} ${/[a-z]/i.test(C.L[i] || '') ? d.vtadd : S(d.vtadd)}`.trim(); if (x) x.value = C.L[i]; save(); live(i); return; }
        const p = plan(), say = t => { const m = document.querySelector('.vt-msg'); if (m) m.textContent = t; }, full = p.L.every((x, i) => (C.L[i] || '').trim());
        if (d.vt === 'clear') { if (C.L.some(x => x.trim()) && !window.confirm('ලියූ පාද සියල්ල මකන්නද?')) return; C.L = []; C.at = 0; save(); render(); return; }
        if (!full) { say('පළමුව සියලු පාද ලියන්න.'); return; }
        if (d.vt === 'check') { showVutta(fullText(p)); return; }
        let ok = false; try { await navigator.clipboard.writeText(fullText(p)); ok = true; } catch (x) { /* පරණ WebView */ } say(ok ? '✓ ගාථාව පිටපත් කළා.' : 'පිටපත් කිරීමට නොහැකි විය.');
    });
    // භාෂාව මාරු කළ විට: පදවල අර්ථ එම භාෂාවෙන් නැවත
    document.addEventListener('rslang', () => { if (T.words && T.q) { const my = seq; loadWords(my); } });
    document.addEventListener('DOMContentLoaded', () => { const b = document.getElementById('btnGatha'); if (b) b.addEventListener('click', ev => { ev.stopPropagation(); showVutta('', { tab: T.tab }); }); });
})();
