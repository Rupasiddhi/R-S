/**
 * ==========================================================================
 * පද විග්‍රහය — තිර පිටුව (js/pada-view.js)
 * පැති මෙනුවේ බොත්තමෙන් හෝ ප්‍රධාන සෙවුමෙන් ඕනෑම පදයක් විග්‍රහ කර පෙන්වයි.
 * ගණනය කිරීම් සියල්ල js/pada-engine.js තුළය.
 * ==========================================================================
 */
(function () {
    'use strict';
    const E = window.PadaEngine, DIR = 'data/9_padakosa/';
    const esc = s => (typeof escapeHtml === 'function' ? escapeHtml(s) : String(s));
    const S = E.toSinhala;
    const VIGSRC = { 1: 'විග්‍රහය රූපසිද්ධි සන්නයෙන්', 2: 'විග්‍රහය පොතේ සමාන පදවල නයින්', 3: '', 4: '', 5: '' }, VIGGEN = { 3: 'පොතේ නැති පදයකි. සමාස වර්ගය හා කොටස් ශබ්දකෝෂයෙන් (DPD); විග්‍රහය හා පියවර රූපසිද්ධි නයින් ස්වයංක්‍රීයව සකස් කළේ — ගුරුවරයකුගෙන් තහවුරු කරගන්න', 4: 'පොතේ නැති පදයකි. සමාස වර්ගය හා කොටස් ශබ්දකෝෂයෙන් (DPD); විග්‍රහ වාක්‍යය නිසැකව කිව නොහැකි බැවින්, ලොප් වන විභත්තිය දක්වා ඇත්තේ අවසාන පදයේ පමණි', 5: 'පොතේ හා ශබ්දකෝෂයේ නැති පදයකි. සමාස වර්ගය නිසැකව කිව නොහැකි බැවින්, විග්‍රහ වාක්‍යයක් දක්වා නැත; ලොප් වන විභත්තිය දක්වා ඇත්තේ අවසාන පදයේ පමණි' };
    const GEN = 'පොතේ නැති පදයකි. ප්‍රකෘතිය හා ප්‍රත්‍යය ශබ්දකෝෂයෙන් (DPD); පියවර රූපසිද්ධි සූත්‍ර නයින් ඇප් එක ස්වයංක්‍රීයව සකස් කළේ, ගුරුවරයකුගෙන් තහවුරු කරගන්න', GENV = '. විග්‍රහ වාක්‍යයක් නොමැති තැන, ප්‍රත්‍යයේ අර්ථය සන්දර්භය අනුව තෝරාගත යුතුය';
    const genHint = s => (s.gen && s.kind === 'samasa' ? VIGGEN[3] : s.gen ? GEN + (s.kind === 'taddhita' && !s.vig && !s.indecl ? GENV : '') : '');
    // නාම පදයේ පොතේ සාධනයට පෙර ප්‍රකෘතියේ (සමාස / තද්ධිත / කිතක) පියවරද
    const bookSteps = h => (h.kind === 'sadhana' && Array.isArray(h.item.stem_steps) ? h.item.stem_steps.concat(h.d.steps) : h.d.steps);
    const LEVEL = {
        book: ['📗', 'ග්‍රන්ථ සාධනය', 'ඇප් එකේ ඇති ග්‍රන්ථ සාධනයම'],
        naya: ['📘', 'පොතේ නයින්', 'රූපසිද්ධියේ සමාන පදයක සාධන පියවර / සූත්‍ර මේ පදයට යොදා සකස් කළේ'],
        dict: ['📙', 'ශබ්දකෝෂ රටාව', 'රූප වරනැඟිල්ල පමණක් ශබ්දකෝෂ (DPD) රටාව අනුවයි — පද සාධනය සඳහා DPD භාවිත නොකරයි'],
        guess: ['⚠️', 'අනුමානය', 'ශබ්දකෝෂයේ නැති පදයකි — අවසාන අකුරු අනුව පමණක් කළ අනුමානයකි']
    };
    const EXAMPLES = ['ධම්මස්ස', 'ගච්ඡන්ති', 'තඤ්හි', 'පටිපන්නො', 'ලොකුත්තරං', 'සම්මාසම්බුද්ධස්සෙව'];
    const ST = { q: '', words: [], wi: 0, res: null, a: 0, lab: 0, g: null, cell: null, b: 0, sp: 0, busy: 0 };

    // දත්ත ගොනු පූරණය
    const loaded = {};
    const scriptLoader = dir => file => loaded[dir + file] || (loaded[dir + file] = new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = dir + file; s.onload = () => ok(true);
        s.onerror = () => { delete loaded[dir + file]; s.remove(); no(new Error(file)); };
        document.head.appendChild(s);
    }));
    E.setLoader(scriptLoader(DIR));
    E.setAttLoader(scriptLoader('data/10_atthakatha/'));
    E.setAbhLoader(f => PadaPack.load(f));
    E.setKosaLoader(l => kosaLoadLetter(l));
    const PS = window.PaliSinhala;
    if (PS) { PS.setRoman(E.toRoman); PS.setLoader(async f => { const r = await fetch('data/16_pali_sinhala/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); }); }

    const PM = window.PaliMyanmar, PB = window.PbKosa;
    if (PB) PB.setLoader(async f => { const r = await fetch('data/20_pb_kosa/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
    if (PM) PM.setLoader(async f => { const r = await fetch('data/17_pali_myanmar/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });

    /* ---------- සූත්‍ර නම → සූත්‍ර පිටුව ---------- */
    let RULES = null;
    const rnorm = s => String(s).replace(/<[^>]*>/g, '').replace(/\[.*$/, '').replace(/^\s*\d+\.\s*/, '').replace(/[^\u0d80-\u0dff]/g, '').replace(/ප්ප/g, 'ප');
    function ruleIndex() {
        if (RULES) return RULES;
        RULES = new Map();
        const db = window.SuttaDatabase || {};
        KHANDAS_CONFIG.forEach(k => k.subCategories.forEach(sub => {
            if (/_sadhana$|_intro$/.test(sub.id)) return;
            (db[sub.id] || []).forEach(s => { const n = rnorm(s.sutta_name || s.pali || ''); if (n.length > 1 && s.sutta_number && !RULES.has(n)) RULES.set(n, { k: k.key, s: sub.id, n: s.sutta_number }); });
        }));
        return RULES;
    }
    function ruleHtml(rule) {
        if (!rule) return '';
        return rule.split(' / ').map(alt => alt.split(/(?<=\.)\s+(?=[^(]|$)/).map(t => {
            const hit = ruleIndex().get(rnorm(t.replace(/\(.*?\)/g, '')));
            return hit ? `<button type="button" class="pv-rule" data-k="${hit.k}" data-s="${hit.s}" data-n="${hit.n}" title="සූත්‍රය විවෘත කරන්න"><b>${hit.n}</b> ${esc(t)}</button>` : `<span class="pv-rule-plain">${esc(t)}</span>`;
        }).join(' ')).join(' <i class="pv-or">හෝ</i> ');
    }
    const partLabel = (steps, i) => (steps[i].part && window.sadhanaPart ? window.sadhanaPart(steps, i) : '');
    // විභක්ති පියවරවල අවසන් එක් කිරීම ඇප් එකේ මෙන් "ඡින්නහත්ථ් + ඔ" පමණි (රූපය පහළ කොටුවේ)
    const bare = (s, p) => (p && /^නයෙ පරං/.test(s.rule || '') && /~\S+~/.test(p.formula) ? s.formula.replace(/^(\S+ \+ \S+) → \S+$/, '$1') : s.formula);
    function stepsHtml(steps, final) {
        // ඇප් එකේ පද සාධන පිටුවල වගුවම (renderNamaDerivationTable); සූත්‍ර අංකය ස්පර්ශ කළ විට සූත්‍රය විවෘත වේ
        return `<div class="table-responsive"><table class="data-table deriv-table pv-table"><thead><tr><th style="width: 60px; text-align: center;">පියවර</th><th>සාධන පියවර / ක්‍රියාවලිය</th><th style="width: 280px;">අදාළ සූත්‍රය / නීතිය</th></tr></thead><tbody>${E.displaySteps(steps, final).map((s, i, all) => `${partLabel(all, i) ? `<tr class="deriv-part"><td colspan="3">${esc(partLabel(all, i))}</td></tr>` : ''}
            <tr class="pv-step-row"><td style="text-align: center; font-weight: bold; color: var(--text-muted);">${i + 1}</td>
                <td class="pv-f" style="font-size: 1.05rem; font-weight: 600;">${formatNamaFormula(esc(bare(s, all[i - 1])).replace(/&#39;/g, "'"), s.rule || '')}${vibhattiNoteHtml(all, i)}</td>
                <td class="pv-r">${s.rule ? `<span class="rule-badge">${ruleHtml(s.rule)}</span>` : ''}${s.note ? `<small>${esc(s.note)}</small>` : ''}</td></tr>`).join('')}</tbody></table></div>
            <div class="nama-siddha-box"><span class="nama-result-label">සිද්ධ රූපය (අවසන් ඵලය):</span> <span class="nama-result-word">${esc(final)}</span></div>`;
    }
    const badge = l => `<span class="pv-badge pv-${l}" title="${LEVEL[l][2]}">${LEVEL[l][0]} ${LEVEL[l][1]}</span>`;
    const card = (title, body, cls) => `<div class="panel-card pv-card ${cls || ''}"><h3 class="section-heading">${title}</h3>${body}</div>`;
    const btns = (items, on, act) => `<div class="pv-tabs" role="tablist">${items.map((t, i) => `<button type="button" role="tab" aria-selected="${i === on}" class="pv-tab ${i === on ? 'active' : ''}" data-act="${act}" data-i="${i}">${t}</button>`).join('')}</div>`;

    /* ---------- තේරුම් ---------- */
    function sensesHtml(list, max) {
        const li = list.slice(0, max || 99).map(s => `<li data-sense="${s.i}">${s.si ? `<span class="pv-si" lang="si">${esc(tidy(s.si))}</span>${s.siOk ? '<span class="pv-ok" title="පරිවර්තකයන් තහවුරු කළ තේරුමකි">✓</span>' : '<span class="pv-un" title="තහවුරු නොකළ පරිවර්තනයකි — ඉංග්‍රීසි තේරුම සමඟ සසඳන්න">නොතහවුරු</span>'}` : ''}<span class="pv-en" lang="en">${esc(s.en)}${s.lit ? ` <i>(lit. ${esc(s.lit)})</i>` : ''}</span></li>`);
        return `<ol class="pv-senses">${li.join('')}</ol>`;
    }
    // වරහන්වලින් පිටත ; , වලින් අර්ථ වෙන් කිරීම; පුනරුක්ති හා වචනාර්ථ සටහන් (සා.අ.) හැර
    const units = t => (t.match(/(?:\([^)]*\)|[^;,(]|\()+/g) || []).map(x => x.replace(/\((?:[a-z .]+|දී)\)/gi, '').replace(/\s+/g, ' ').replace(/^[\s.]+|[\s.]+$/g, '')).filter(x => x && !/^සා\.\s*අ/.test(x));
    const uniq = a => { const seen = new Set(); return a.filter(x => { const k = x.replace(/[\s\u200d]/g, '').toLowerCase(); return !seen.has(k) && seen.add(k); }); };
    // පදයේ සියලු අර්ථ: එක් එක් අර්ථ කාණ්ඩයෙන් වරකට එක බැගින් — පළමු කාණ්ඩය පමණක් ඉස්මතු නොවන සේ
    const weave = ls => { const o = []; for (let i = 0; ls.some(l => i < l.length); i++) ls.forEach(l => { if (i < l.length) o.push(l[i]); }); return uniq(o); };
    // එකම වචනය නැවත නොඑන සේ (“නගරය; නගරය” → “නගරය”)
    const tidy = t => uniq((String(t).match(/(?:\([^)]*\)|[^;(]|\()+/g) || []).map(x => x.trim()).filter(Boolean)).join('; ');
    /* මුද්‍රිත පාලි-සිංහල ශබ්දකෝෂ (බුද්ධදත්ත, සුමඞ්ගල): ප්‍රකෘතියෙන් */
    const dictOf = g => (PS ? PS.find([g.r.lemma, E.basicForm(g)]) : []);
    const dictSi = l => PS ? PS.SRC.map(s => uniq(l.filter(e => e.src === s).flatMap(e => PS.units(e.html)))) : [];
    const entryHtml = e => PS.runs(e).map(([t, m]) => (t === '\n' ? '<br>' : m ? `<i class="pv-dab">${esc(t)}</i>` : esc(t))).join('');
    const dictRows = l => PS.SRC.map(s => { const x = l.filter(e => e.src === s); return x.length ? `<div class="pv-dsrc"><cite><b>${s.name}</b> — ${s.by}</cite>${x.map(e => `<p><b>${esc(e.head)}</b> <span lang="si">${entryHtml(e)}</span>${e.page ? ` <small>(පි. ${e.page})</small>` : ''}</p>`).join('')}</div>` : ''; }).join('');
    /* මූලාශ්‍ර අනුපිළිවෙළ අනිවාර්යයි: 1 අට්ඨකථා-ටීකා, 2 බුද්ධ ජයන්ති පරිවර්තනය, 3 මුද්‍රිත ශබ්දකෝෂ, 4 AI (බුරුමයෙන් පරිවර්තනය, එක් කළ වචන), අවසානයට DPD */
    const attSi = g => (on('att', 'tik') ? uniq([...(g.viv ? g.viv.si : []), ...[g.r.lemma, E.basicForm(g)].flatMap(k => (Object.prototype.hasOwnProperty.call(PadaAttha, k) ? PadaAttha[k].map(x => x[1]) : []))]) : []);
    const bjtSi = () => (on('pali') && ST.bjt && ST.bjt.words ? ST.bjt.words : []);
    const dpdSi = g => weave(g.senses.map(s => units(s.si)));
    const siOk = g => g.senses.some(s => s.si && s.siOk);
    /* පාලි භාෂාවතරණය II අභ්‍යාස අඩවිය: අර්ථ, හා රූපසිද්ධියේ සාධනයක් / පාඨයක් නැති පදවලට පමණක් සාධන විස්තර */
    const pbOf = g => (PB ? PB.find([g.r.lemma, E.basicForm(g)], g.r.pos) : []);
    const pbSi = g => (on('dict') ? weave(pbOf(g).map(e => units(e.mean))) : []);
    const pbSadh = g => (g.stemSteps.length || ST.res && ST.res.rupa && ST.res.rupa.length ? [] : pbOf(g).filter(e => e.k && (e.desc || e.steps.length) && !(e.k === 'a' && g.inflected[0] && E.sadhana(Object.assign({}, g, { w: ST.res.w }), g.inflected[0]))));
    const PBNOTE = 'අඩවියේ විස්තරය එසේම; රූපසිද්ධියෙන් උපුටාගත් සාධනයක් නොවේ — ග්‍රන්ථය සමඟ සසඳා බලන්න.';
    const pbHtml = (l, full) => l.map(e => card(`🌿 ${full ? `${S(e.word)} — ` : ''}${e.kind ? e.kind + ' පදය' : 'අර්ථය'}`, `<p class="pv-hint"><b>${PB.NAME}</b> — ${e.kind ? PBNOTE : PB.BY}</p>${full ? `<p class="pv-now" lang="si"><b>${esc(e.mean)}</b></p>` : ''}${e.desc ? `<p class="pv-now" lang="si">${esc(e.desc).replace(/\n/g, '<br>')}</p>` : ''}${e.vig ? `<p class="pv-now">විග්‍රහය: <b lang="pi">${esc(e.vig)}</b></p>` : ''}${e.steps.length ? `<p class="pv-now">${e.steps.map(esc).join(' → ')}</p>` : ''}${full ? e.books.map(b => `<p class="pv-hint" lang="si">${esc(b)}</p>`).join('') : ''}`)).join('');
    const pbLost = r => { const k = PB && !r.analyses.length && on('dict', 'sadh') ? PB.stem(r.w) : ''; return k ? PB.find([k]).map(e => (r.rupa && r.rupa.length ? Object.assign({}, e, { kind: '', desc: '', vig: '', steps: [] }) : e)) : []; };   // රූපසිද්ධියේ පාඨයක් ඇත්නම් අර්ථය පමණි
    const DPD = 'Digital Pāḷi Dictionary (DPD)';
    /* අටුවා-ටීකාවල පදය විවරණය කළ කෙටි අර්ථ (js/vivarana.js) */
    const VV = window.Vivarana; if (VV) VV.setLoader(async f => { const r = await fetch('data/24_vivarana/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); });
    const vivOf = g => (g && g.viv && on('att', 'tik') ? g.viv.gl.filter(x => !x.src || on(x.src.layer === 'a' ? 'att' : 'tik')) : []);
    const vivLine = x => `<span lang="pi">“<b>${S(x.head)}</b>${/ti$/.test(x.head) ? '' : 'ති'} ${esc(paliText(x.text))}”</span>`;
    const vivHtml = (g, n) => vivOf(g).slice(0, n).map(x => `<blockquote class="pv-q"><p lang="pi"><b>${S(x.head)}</b> — ${paliHtml(x.text)}</p>${x.src ? citeHtml(x.src) : '<cite>අට්ඨකථා · ටීකා</cite>'}</blockquote>`).join('');
    if (window.SinhalaNama) window.SinhalaNama.setLoader(async f => { const r = await fetch('data/26_sinhala_nama/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); });
    const MK = window.MahaKosa; if (MK) { MK.setRoman(E.toRoman); MK.setLoader(async f => { const r = await fetch('data/25_maha_kosa/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); }); }
    // සන්න හා පොත්වල අර්ථ: ලියූ රූපයේම අර්ථ; නැත්නම් එම පදයේ වෙනත් රූපවල, රූපය වරහන් තුළ
    const mkOf = g => { const l = (g.mk || []).filter(x => !/^[අඋ]$/.test(x.code)), a = l.filter(x => x.same); return a.length ? a : l.slice(0, 8); };
    const mkSi = g => uniq(mkOf(g).slice(0, 10).map(x => (x.same ? x.si : `${x.si} (${x.pali})`))), mkBy = g => [...new Set(mkOf(g).slice(0, 10).map(x => x.src.split(',')[0]))].slice(0, 4).join(', ');
    async function loadViv() {
        const r = ST.res, my = seq; if (!VV || !r) return;
        const main = r.analyses[ST.a], all = [...r.analyses.slice(0, 12), ...Object.values(r.partInfo || {}).flatMap(l => (l || []).slice(0, 1))].filter(g => g && g.r); if (!r.analyses.length) { r.vg = r.vg || { r: { lemma: r.w } }; all.push(r.vg); }
        try {
            await Promise.all(all.map(async g => { const a = [r.analyses.includes(g) || g === r.vg ? r.w : g.r.lemma, [g.r.lemma, E.basicForm && g !== r.vg ? E.basicForm(g) : '']]; if (!g.viv) g.viv = await VV.find(...a); if (MK && !g.mk) g.mk = await MK.find(...a).catch(() => []); }));
            if (my !== seq) return; paintViv();
            const m = main || r.vg; if (AT && m) await Promise.all(m.viv.gl.slice(0, 6).map(async x => { if (!x.src) x.src = await AT.para(x.para); }));
            if (m && m.viv && !m.viv.ok) { const h = m.viv.gl.splice(0, 6), y = x => (x.src && x.src.layer !== 'a' ? 1 : 0); m.viv.gl.unshift(...h.sort((x, z) => y(x) - y(z))); m.viv.ok = 1; }      // අට්ඨකථා මුලින්, ඉන්පසු ටීකා
        } catch (e) { console.error(e); }
        if (my === seq) paintViv();
    }
    function paintViv() {
        const r = ST.res, g = r.analyses[ST.a], b = document.getElementById('padaSum'), k = document.getElementById('padaPick'), v = document.getElementById('padaViv'); if (b && g) b.innerHTML = sumCard(g); if (k) k.innerHTML = pickHtml(r);
        if (v && r.vg && (vivOf(r.vg).length || (r.vg.mk || []).length)) v.innerHTML = !vivOf(r.vg).length ? card('📖 සන්න හා පොත් අනුව අර්ථය', `<p class="pv-sum" lang="si">${esc(mkSi(r.vg).join(' · '))}</p><p class="pv-hint">${esc(mkBy(r.vg))}</p>`) : card('📖 අට්ඨකථා හා ටීකා අනුව අර්ථය', `${r.vg.viv.si.length ? `<p class="pv-sum" lang="si">${esc(r.vg.viv.si.join(' · '))}</p>` : ''}${vivHtml(r.vg, 5)}`);
        document.querySelectorAll('.pv-partviv').forEach(e => { const x = (r.partInfo || {})[e.dataset.p]; if (x && x[0]) e.innerHTML = enRow(x[0]) + fold(sumHtml(x[0])); });
    }
    function siSources(g, main) {
        const d = on('dict') ? dictSi(dictOf(g)) : [], p = on('dict') ? dpdSi(g) : [];
        return [['අට්ඨකථා · ටීකා අනුව', 'පහත පාළි විවරණ අනුව සකස් කළ සිංහල', attSi(g)], main ? ['බුද්ධ ජයන්ති ත්‍රිපිටක පරිවර්තනය', 'මේ රූපයට යෙදූ වචන; ස්වයංක්‍රීයව සොයාගත්', bjtSi()] : null,
            MK && on('dict') ? ['සන්න හා පොත්', mkBy(g), mkSi(g)] : null, ...d.map((x, i) => [PS.SRC[i].name, PS.SRC[i].by, x]), PB ? [PB.NAME, PB.BY, pbSi(g)] : null, [DPD, siOk(g) ? 'තහවුරු කළ පරිවර්තන ඇතුළත්' : 'නොතහවුරු පරිවර්තනය', p]].filter(x => x && x[2].length);
    }
    // AI මගින් සකස් කළ සිංහල: වෙනත් මූලාශ්‍ර සමඟ මිශ්‍ර නොකර, සෑම විටම "AI" ලෙස නම් කර
    function aiSources(g, l) {
        const e = PM && on('dict') ? PM.find([g.r.lemma, E.basicForm(g)]) : null; if (!e) return [];
        const k = x => x.replace(/[\s\u200d]/g, ''), seen = new Set([...l.flatMap(x => x[2]), ...e.si].map(k)), more = e.ai.filter(x => !seen.has(k(x)));
        return [['AI පරිවර්තනය', `බුරුමයෙන්: ${PM.NAME}, ${PM.BY}`, e.si, e.my], ['AI එක් කළ සිංහල වචන', 'ග්‍රන්ථයකින් උපුටාගත් ඒවා නොවේ; සසඳා බලන්න', more]].filter(x => x[2].length);
    }
    const aiHtml = l => l.map(([n, by, x, my]) => `<div class="pv-dsrc pv-aisrc"><cite><b>🤖 ${esc(n)}</b> — ${esc(by)}</cite><p class="pv-sum" lang="si">${esc(x.join(' · '))}</p>${my ? `<details class="pv-my"><summary>මුල් බුරුම පාඨය</summary><p lang="my">${esc(my)}</p></details>` : ''}</div>`).join('');
    function sumHtml(g, main) {
        const l = siSources(g, main), wait = main && on('pali') && !ST.bjt ? '<p class="pv-hint">⏳ බුද්ධ ජයන්ති පරිවර්තනයේ වචන සොයමින්…</p>' : '';
        const row = ([n, by, x]) => `<div class="pv-dsrc"><cite><b>${esc(n)}</b> — ${esc(by)}</cite><p class="pv-sum" lang="si">${esc(few(x, 14))}</p></div>`, vh = vivHtml(g, main ? 4 : 2), at = l.filter(x => x[2] && /^අට්ඨකථා/.test(x[0])), dp = l.filter(x => x[0] === DPD), mid = l.filter(x => !at.includes(x) && !dp.includes(x));
        const com = main && on('att', 'tik') && !attSi(g).length && !vh ? '<div class="pv-dsrc"><cite><b>අට්ඨකථා · ටීකා</b> — පාළි විවරණ ඇත්නම් පහත “අත්ථුද්ධාරය” හා 5 වන කොටසේ</cite></div>' : '';
        return l.length || wait || vh || aiSources(g, l).length ? com + at.map(row).join('') + (vh ? `${at.length ? '' : '<div class="pv-dsrc"><cite><b>අට්ඨකථා · ටීකා අනුව</b> — පාළි විවරණය; පදයක් ස්පර්ශ කර තේරුම බලන්න</cite></div>'}${vh}` : '') + wait + mid.map(row).join('') + aiHtml(aiSources(g, l)) + dp.map(row).join('') : '';
    }
    // ඉංග්‍රීසි දර්ශනයේදී: DPD ඉංග්‍රීසි අර්ථය මුලින්; සිංහල මූලාශ්‍ර බොත්තමකින් විවෘත වේ (css/i18n.css .en-fold)
    const enRow = g => { const m = meanings(g).en; return m.length ? `<div class="pv-dsrc en-only"><cite lang="en"><b>Digital Pāḷi Dictionary (DPD)</b> — Bodhirasa Bhikkhu</cite><p class="pv-sum" lang="en">${esc(few(m, 14))}</p></div>` : ''; };
    const fold = (h, t) => (h ? `<div class="en-fold"><button type="button" class="en-foldb en-only" lang="en" aria-expanded="false">${t || 'Sources in Sinhala'}</button>${h}</div>` : '');
    const sumCard = g => { const h = sumHtml(g, 1), e = enRow(g); return h || e ? card('⭐ සිංහල අර්ථය — මූලාශ්‍ර අනුව', `${e}${on('att', 'tik') ? `<div class="en-only">${vivHtml(g, 4)}</div>` : ''}${fold(h)}`) : ''; };
    // ශබ්දකෝෂවල සම්පූර්ණ පාඨය
    const dictHtml = g => dictRows(dictOf(g)), dpdHtml = g => !E.dpdMeanings ? '' : `<div class="pv-dsrc"><cite><b>Digital Pāḷi Dictionary (DPD)</b> — Bodhirasa Bhikkhu; අර්ථ කාණ්ඩ වශයෙන්</cite>${sensesHtml(g.senses)}</div>`;
    const meanings = g => { const a = attSi(g), bd = dictSi(dictOf(g)), d = [...bd, pbSi(g)], p = dpdSi(g); return { src: [a.length && 'අටුවා-ටීකා', ...d.map((x, i) => x.length && (PS && PS.SRC[i] ? PS.SRC[i].short : 'පා.භා.')), p.length && 'DPD'].filter(Boolean), printed: a.length > 0 || bd.some(x => x.length), si: uniq([...a, ...weave(d), ...p]), first: uniq([...a, ...weave(d)]), dpd: p, en: weave(g.senses.map(s => s.en.replace(/\([^)]*\)/g, '').split(';').map(x => x.trim()).filter(Boolean))) }; };
    const few = (a, n) => a.slice(0, n).join(' · ') + (a.length > n ? ` · … (+${a.length - n})` : '');
    // නාම පදයක් (සමාස නාම) · පුල්ලිඞ්ග  /  ආඛ්‍යාත …
    const posOf = g => { const n = E.nounKind(g); return n ? [n.t, n.x && !n.k.includes(n.x) && /adj|pp|prp|ptp/.test(g.r.pos) && g.r.pos !== 'adj' ? n.x : g.r.pos === 'adj' ? 'විශේෂණ' : '', n.g].filter(Boolean).join(' · ') : (E.POS[g.r.pos] || g.r.pos).split(' (')[0]; };
    const KP = t => (window.I18n ? I18n.keep(t) : t);                                  // මූලාශ්‍රයේ සිංහලය ඉංග්‍රීසි PDF එකේ එසේම
    const EN = () => !!(window.I18n && I18n.en), best = m => (EN() && m.en.length || !m.si.length ? m.en : m.si);      // දර්ශන භාෂාව ඉංග්‍රීසි නම් DPD ඉංග්‍රීසි අර්ථය මුලට
    const partMeaning = g => { const m = meanings(g); return few(best(m), 4); };
    // එම අර්ථයටම ගැළපූ අටුවා-ටීකා විවරණ (DPD)
    /* ---------- තොරතුරු පෙරහන: පරිශීලකයා තෝරන කොටස් පමණක් (මේ උපාංගයේ මතක තබා ගනී) ---------- */
    const SECT = [['pali', '📖 ත්‍රිපිටකය හා ජයන්ති පරිවර්තනය'], ['dict', '📚 ශබ්දකෝෂ අර්ථ'], ['att', '📖 අට්ඨකථා'], ['tik', '📑 ටීකා'], ['vig', '✍️ පාළි විග්‍රහය'], ['gram', '🏷 ව්‍යාකරණ හැඳින්වීම'], ['sadh', '⚙️ පද සාධනය'], ['table', '📜 වරනැඟිල්ල'], ['sadd', '🧾 ධාතු පොත් හා සද්දනීතිය'], ['kosa', '📘 අනෙක් ශබ්දකෝෂ'], ['sim', '🔎 සමාන පද']];
    const PRESET = [['සියල්ල', SECT.map(x => x[0])], ['අර්ථ පමණක්', ['pali', 'dict', 'att', 'tik']], ['සිංහල අර්ථ පමණක්', ['pali', 'dict']], ['අට්ඨකථා හා ටීකා', ['att', 'tik']], ['විග්‍රහය හා සාධනය', ['vig', 'gram', 'sadh', 'table']]];
    let SEL = new Set(PRESET[0][1]);
    try { const v = JSON.parse(localStorage.getItem('padaFilter') || 'null'); if (Array.isArray(v)) { const k = v.filter(x => PRESET[0][1].includes(x)); if (k.length) SEL = new Set(k); } } catch (e) { /* පෙරනිමිය */ }
    const on = (...k) => k.some(x => SEL.has(x));
    const sameSel = l => l.length === SEL.size && l.every(x => SEL.has(x));
    function filterHtml(open) {
        const pr = PRESET.find(x => sameSel(x[1]));
        return `<details class="pv-filter" ${open ? 'open' : ''}><summary>🎚 පෙන්විය යුතු තොරතුරු: <b>${pr ? pr[0] : `කොටස් ${SEL.size}ක්`}</b></summary>
            <div class="pv-ex">${PRESET.map(([t, l], i) => `<button type="button" class="pv-tab ${sameSel(l) ? 'active' : ''}" aria-pressed="${sameSel(l)}" data-act="preset" data-i="${i}">${t}</button>`).join('')}</div>
            <div class="pv-checks" role="group" aria-label="පෙන්විය යුතු කොටස්">${SECT.map(([k, t]) => `<label class="${SEL.has(k) ? 'on' : ''}"><input type="checkbox" data-sect="${k}" ${SEL.has(k) ? 'checked' : ''}> ${t}</label>`).join('')}</div>
            <p class="pv-hint">තෝරාගත් කොටස් පමණක් පිටුවේත් PDF එකේත් පෙනේ. ඔබේ තේරීම මේ උපාංගයේ මතක තබා ගනී.</p></details>`;
    }
    function setFilter(l) {
        if (!l.length) { render(false); refresh(); return; }                    // අවම වශයෙන් එක් කොටසක්
        SEL = new Set(l); try { localStorage.setItem('padaFilter', JSON.stringify([...SEL])); } catch (e) { /* ignore */ }
        ST.fOpen = true; const y = window.scrollY, vp = document.getElementById('mainViewport'), t = vp ? vp.scrollTop : 0;
        render(false); if (vp) vp.scrollTop = t; window.scrollTo(0, y); refresh();
    }
    // දැනටමත් ලබාගත් දත්ත නැවත ඇඳීම; නව කොටස්වලට අවශ්‍ය දේ පමණක් පූරණය
    function refresh() {
        const r = ST.res; if (!r || r.empty || r.error || !r.w || ST.busy) return;
        paintAtt(); paintBjt(); paintSn(); paintSim(); paintAt(); loadRest();
    }
    function loadRest() {
        if (!ST.att) loadAtt();
        if (!ST.mg && on('dict', 'att', 'tik', 'sim')) loadMean();
        if (!ST.bjt && on('pali')) loadBjt();
        if (!ST.pl && on('pali')) loadPl();
        if (on('sadd') && !ST.sn || !ST.res.analyses.length) loadSn();
        if (on('kosa')) { loadAp(); loadPg(); }
        if (on('att', 'tik')) loadViv();
        if (!ST.sim && on('sim')) loadSim();
        if (!ST.at && on('att', 'tik')) loadAt();
        if (!ST.ck && on('att', 'tik')) loadCx(); else paintCx();
    }
    const senseCom = g => { if (!on('att', 'tik')) return []; const o = []; if (ST.mg) g.senses.forEach(s => { const x = ST.mg.ex[s.i]; if (x) comLines(x.com).slice(0, 1).forEach(m => o.push(m)); }); return o; };
    // අටුවා-ටීකා අනුව අර්ථ: අත්ථුද්ධාරය + කෙටි පද විවරණ
    function comPicks() {
        const G = ST.mg.list, w = ST.res.w, lt = t => t.toLowerCase().replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '');
        const us = G.filter(x => x.kind === 'u' && 'at'.includes(x.layer)).map(x => ({ x, t: x.text.split(/(?<=\.)\s/)[0] })).filter(o => /sadd/i.test(o.t) && /(dissat|dissan|vattat)/i.test(o.t) && o.t.length < 420).sort((a, b) => a.t.length - b.t.length);
        const same = x => /([a-zāīūṅñṭḍṇḷṃ]+)[.\s]*$/i.test(x.text) && RegExp.$1.toLowerCase() === x.word;
        const seen = new Set(), short = l => G.filter(x => x.kind === 'g' && x.layer === l && x.text.length < 170 && lt(x.text).startsWith(lt(x.word).slice(0, -1)))
            // "කුසලොති ඛන්ධාදීසු කුසලො" වැනි එම පදයම නැවත කියන විවරණ අවසානයට
            .sort((a, b) => (same(a) - same(b)) || ((b.word === w) - (a.word === w)) || (/attho/.test(b.text) - /attho/.test(a.text)) || a.text.length - b.text.length)
            .filter(x => { const k = lt(x.text); return !seen.has(k) && seen.add(k); });
        const done = new Set(), attha = [];
        ST.res.analyses.forEach(g => [g.r.lemma, E.basicForm(g)].forEach(k => { if (!done.has(k) && Object.prototype.hasOwnProperty.call(PadaAttha, k)) { done.add(k); attha.push([k, PadaAttha[k]]); } }));
        const quote = o => Object.assign({}, o.x, { text: o.t + (o.x.text.length > o.t.length ? ' …' : '') });
        const one = l => us.filter(o => o.x.layer === l).slice(0, 1).map(quote);
        return { attha, a: !on('att') ? [] : [...one('a'), ...short('a').slice(0, 2)], t: !on('tik') ? [] : [...one('t'), ...short('t').slice(0, 2)] };
    }
    function comMeanHtml() {
        if (!on('att', 'tik')) return '';
        if (!ST.mg) return '<p class="pv-hint">⏳ අට්ඨකථා-ටීකා අර්ථ සොයමින්…</p>';
        if (ST.mg.error) return '<p class="pv-warn">අට්ඨකථා-ටීකා දත්ත පූරණය කිරීමට නොහැකි විය.</p>';
        const c = comPicks(), mk = markOf(ST.res.analyses[ST.a]);
        if (!c.attha.length && !c.a.length && !c.t.length) return '<p class="pv-hint">මේ පදයට අට්ඨකථා-ටීකාවල කෙටි අර්ථ විවරණයක් හමු නොවීය.</p>';
        const qs = (l, n) => l.length ? `<h4 class="pv-ch">${n}</h4>${l.map(x => `<blockquote class="pv-q"><p lang="pi">${paliHtml(x.text, mk)}</p>${citeHtml(x)}</blockquote>`).join('')}` : '';
        return `<h4 class="pv-comt">📜 අට්ඨකථා · ටීකා අනුව අර්ථ</h4>${c.attha.map(([k, l]) => `<div class="pv-mean pv-attha"><span class="pv-mhead"><b>${S(k)}</b> <small>ශබ්දය යෙදෙන අර්ථ</small></span><ul>${l.map(([p, si]) => `<li><span class="pv-w" lang="pi" data-w="${p}">${S(p)}</span> — ${esc(si)}</li>`).join('')}</ul></div>`).join('')}
            ${qs(c.a, '📖 අට්ඨකථා')}${qs(c.t, '📑 ටීකා')}<p class="pv-hint">පාළි පාඨ ග්‍රන්ථවල ඇති සැටියෙනි; පදයක් ස්පර්ශ කර තේරුම බලන්න.${c.attha.length ? ' අර්ථ ලැයිස්තුවේ සිංහල තේරුම් මේ ඇප් එකට සකස් කළ ඒවාය.' : ''}</p>`;
    }
    /* ---------- බුද්ධ ජයන්ති පරිවර්තනය අනුව අර්ථය ---------- */
    function bjtHtml() {
        const j = ST.bjt; if (!on('pali') || !j || (!j.words.length && !j.ids.length && !j.defs.length)) return '';
        const U = window.VakyaUI, st = markOf(ST.res.analyses[ST.a]);
        const pass = e => `<div class="vk-other"><p class="vk-pali" lang="pi">${U.paliHtml(e.pali).replace(/class="pv-w" data-w="([^"]*)"/g, (m, w) => (st(w) ? `class="pv-w pv-hit" data-w="${w}"` : m))}</p>${e.sinh.trim() ? `<p class="vk-sinh" lang="si">${U.mark(U.esc(e.sinh))}</p>` : ''}<cite class="pv-src">${e.path.map(esc).join(' › ')} · පි. ${e.page}</cite></div>`;
        const D = j.defx || [], defs = D.length ? `<div class="pv-mean pv-bjt pv-def"><span class="pv-mhead"><b>📖 ත්‍රිපිටකයේම දැක්වෙන අර්ථය</b></span><small>“කතමො …?”, “අයං වුච්චති …”, “… නාම” ආදී ලෙස පෙළේම පදය විවරණය කළ තැන්.</small>${D[0].map(pass).join('')}${D.length > 1 ? `<details class="pv-tense"><summary>තවත් විවරණ (${D.length - 1})</summary>${D.slice(1).map(x => x.map(pass).join('')).join('<hr class="pv-hr">')}</details>` : ''}<small>© tipitaka.lk — CC BY-ND 4.0</small></div>` : j.defs.length && !j.defx ? '<p class="pv-hint">⏳ ත්‍රිපිටකයේ අර්ථ විවරණ සොයමින්…</p>' : '';
        return `${defs}<div class="pv-mean pv-bjt"><span class="pv-mhead"><b>🪷 බුද්ධ ජයන්ති පරිවර්තනයේ</b></span>
            ${j.words.length ? `<span class="pv-msi" lang="si">${j.words.map(esc).join(' · ')}</span><small>පාළි පෙළ හා පරිවර්තනය සසඳා ස්වයංක්‍රීයව සොයාගත් වචන; පහත ඡේදවලින් තහවුරු කරගන්න.</small>` : '<small>මේ පදයට යෙදූ වචන නිශ්චිතව වෙන් කළ නොහැකි විය; ඡේද බලන්න.</small>'}
            ${j.ids.length ? j.ex ? j.ex.map(pass).join('') + '<small>© tipitaka.lk — CC BY-ND 4.0</small>'
                : `<button type="button" class="pv-open" data-act="bjt">${j.busy ? '⏳ පූරණය වෙමින්…' : `📖 යෙදෙන තැන් හා පරිවර්තනය බලන්න (${j.ids.length})`}</button>` : ''}</div>`;
    }
    /* ---------- සද්දනීති සම්පූර්ණ ග්‍රන්ථය: ධාතු අර්ථ හා පදය එන තැන් ---------- */
    const SN = window.Saddaniti;
    if (SN) SN.setLoader(async f => { const r = await fetch('data/13_saddaniti/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); });
    const DT = window.Dhatu;
    if (DT) { DT.setLoader(async f => { const r = await fetch('data/22_dhatu/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); }); DT.setRoman(E.toRoman); }
    const dtSome = d => !!d && !!(d.v.length || d.p.length || d.d.length);
    const snText = (t, mk) => paliHtml(t, mk).replace(/\*\*([^*]*)\*\*/g, '<b>$1</b>').replace(/\*\*/g, '');
    const snCite = p => `<cite>${esc(p.book)}${p.head ? ' · ' + paliTitle(p.head) : ''} · පි. ${p.page}</cite>`;
    const snPara = (i, mk) => { const p = SN.para(i); return `<blockquote class="pv-q"><p lang="pi">${snText(p.text, mk)}</p>${snCite(p)}</blockquote>`; };
    // සෙවූ පදයට / තේරූ විග්‍රහයට අදාළ ධාතු හා ඡේද
    async function snFor(r, g) {
        await SN.ready();
        const bare = g && g.r.root ? g.r.root.replace(/[√\d. ]/g, '') : '', isRoot = SN.isRoot(r.w);
        const dh = bare ? SN.dhatu([E.citedRoot(g.r.root)], bare) : [];
        // ශබ්දකෝෂයේ ගණයට ගැළපෙන ධාතුව මුලින්
        const g0 = g && g.r.root && E.root(g.r.root) ? E.root(g.r.root)[0] : 0; dh.sort((a, b) => (b.gana === g0) - (a.gana === g0));
        // සෙවූ පදයම ධාතු නාමයක් නම් (හු, පච …) එම ධාතුද
        if (isRoot) SN.dhatu([r.w]).forEach(x => { if (!dh.some(y => y.at === x.at)) dh.push(x); });
        const dt = await DT.ready().then(() => DT.find([bare && E.citedRoot(g.r.root), bare, !g && r.w], [r.w, ...(g ? [g.r.lemma, E.basicForm(g)] : [])], g0)).then(d => (MK ? MK.fillDhatu(d).catch(() => d) : d)).catch(e => { console.error(e); return null; });
        const forms = g ? [g.r.lemma, E.basicForm(g), ...(g.pat >= 0 ? [].concat(...(E.patternTable(g) || []).map(c => c.forms)) : [])] : [];
        return { dh, dt, isRoot, own: isRoot && !!dh[0] && dh[0].roots.includes(r.w), men: SN.mentions([r.w, ...forms]).slice(0, 60) };
    }
    /* ධාත්වත්ථවණ්ණනාව හා ධාතුපාඨය: ධාතුව, අර්ථය, ගණය හා පොතේම විග්‍රහ. පාඨය පොතේ ඇති සැටියෙනි */
    const dtText = (t, mk) => esc(t).replace(/[\u0d80-\u0dff\u200d]+/g, w => { const r = E.toRoman(w); return `<span class="pv-w${mk && mk(r) ? ' pv-hit' : ''}" data-w="${r}">${w}</span>`; });
    const dtTag = x => (x.def ? ' <small>· ✍️ මේ පදය විග්‍රහ කර ඇත</small>' : x.own.length ? ' <small>· මේ පදය සඳහන් වේ</small>' : '');
    const dtEntry = (x, i, n, mk) => `<div class="pv-mean"><span class="pv-mhead"><b>${x.roots.map(esc).join(' · ')}</b>${x.ganaName ? ` <small>${esc(x.ganaName)} ගණය</small>` : ''}</span><span class="pv-msi"><b lang="pi">${dtText(x.artha)}</b>${x.si ? ` — ${esc(x.si)}` : ''}</span>
            <details class="pv-tense" ${i || !n ? '' : 'open'}><summary>පොතේ විවරණය (අංක ${esc(x.no)})${dtTag(x)}</summary><blockquote class="pv-q"><p lang="pi">${dtText(x.text, mk).replace(/\n/g, '<br>')}</p>${x.notes.map(t => `<p class="pv-hint">* ${esc(t)}</p>`).join('')}<cite>${esc(DT.NAME)} · අංක ${esc(x.no)}</cite></blockquote></details></div>`;
    function dtHtml() {
        const n = ST.sn, d = n && n.dt; if (!on('sadd') || !dtSome(d)) return '';
        const g = ST.res.analyses[ST.a], ws = [ST.res.w, ...(g ? [g.r.lemma, E.basicForm(g)] : [])].map(DT.rom), mk = w => ws.includes(DT.rom(w));
        return card('🌱 ධාතුව — ධාත්වත්ථවණ්ණනාව හා ධාතුපාඨය අනුව', `${d.v.length > 1 ? '<p class="pv-hint">එකම රූපයේ ධාතු කිහිපයකි. පදයේ අර්ථයට ගැළපෙන ධාතුව තෝරාගන්න.</p>' : ''}${d.v.length ? `<div class="pv-means">${d.v.map((x, i) => dtEntry(x, i, 1, mk)).join('')}</div>` : ''}
            ${d.d.length ? `<h4 class="pv-ch">${d.v.length ? 'පොත මේ පදය වෙනත් ධාතුවකින්ද විග්‍රහ කරයි' : 'පොත මේ පදය විග්‍රහ කරන තැන්'}</h4><div class="pv-means">${d.d.map((x, i) => dtEntry(x, i, !d.v.length, mk)).join('')}</div>` : ''}
            ${d.p.length ? `<h4 class="pv-ch">${esc(DT.PNAME)}</h4><ul class="pv-dt">${d.p.map(x => `<li><b lang="pi">${x.roots.map(r => '√' + esc(r)).join(' ')} — ${dtText(x.artha)}</b>${x.si ? ` — ${esc(x.si)}` : ''} <small>(${esc(x.ganaName)}, අංක ${esc(x.no)})</small></li>`).join('')}</ul>` : ''}
            <p class="pv-hint">${esc(DT.NAME)}: ${esc(DT.BY)}. ${esc(DT.PNAME)}: ${esc(DT.PBY)}. පාළි පාඨය පොත්වල ඇති සැටියෙනි; අර්ථයේ සිංහල මේ ඇප් එකට සකස් කළ එකකි. පදයක් ස්පර්ශ කර තේරුම බලන්න.</p>`);
    }
    const snDhatu = (x, i) => {
        const mk = w => x.roots.includes(w) || w === ST.res.w, ids = Array.from({ length: x.n }, (_, k) => x.at + k);
        return `<div class="pv-mean"><span class="pv-mhead"><b>${x.roots.map(S).join(' · ')}</b> <small>${esc(x.ganaName)} ගණය</small></span><span class="pv-msi"><span class="pv-w" data-w="${x.artha.split(' ')[0]}">${S(x.artha)}</span>${x.si ? ` — ${esc(x.si)}` : ''}</span>
            <details class="pv-tense" ${i ? '' : 'open'}><summary>සද්දනීති විවරණය (පි. ${SN.para(x.at).page})</summary>${snPara(ids[0], mk)}${x.n > 1 ? `<details class="pv-tense"><summary>ඉතිරි විවරණය — ඡේද ${x.n - 1}</summary>${ids.slice(1).map(k => snPara(k, mk)).join('')}</details>` : ''}</details></div>`;
    };
    function snHtml() {
        const n = ST.sn; if (!on('sadd') || !n) return ''; if (!(n.dh.length || n.men.length)) return dtHtml();
        const mk = markOf(ST.res.analyses[ST.a]), m = n.men.filter(i => !n.dh.some(d => i >= d.at && i < d.at + d.n)), k = ST.snMore ? m.length : 3;
        return dtHtml() + card(n.own ? `🌱 “${S(ST.res.w)}” ධාතුව — සද්දනීතිය අනුව අර්ථ` : '🧾 සද්දනීතිය (පදමාලා · ධාතුමාලා)', `${n.dh.length ? `<div class="pv-means">${n.dh.map(snDhatu).join('')}</div>` : ''}
            ${m.length ? `<h4 class="pv-ch">ග්‍රන්ථයේ මේ පදය එන තැන් (${m.length}${n.men.length === 60 ? '+' : ''})</h4>${m.slice(0, k).map(i => snPara(i, mk)).join('')}${m.length > k ? `<button type="button" class="pv-open" data-act="snmore">තවත් ${m.length - k}ක් බලන්න</button>` : ''}` : ''}
            <p class="pv-hint">පාළි පාඨය ග්‍රන්ථයේ ඇති සැටියෙනි; පදයක් ස්පර්ශ කර තේරුම බලන්න.${n.dh.some(x => x.si) ? ' ධාතු අර්ථවල සිංහල තේරුම් මේ ඇප් එකට සකස් කළ ඒවාය.' : ''}</p>`);
    }
    const paintSn = () => { const b = document.getElementById('padaSn'); if (b) b.innerHTML = snHtml(); };
    async function loadSn() {
        const r = ST.res, my = seq, id = ST.a; ST.snMore = false; if (!SN) return; if (!r.analyses.length && ST.sn) return paintSn();
        const n = await snFor(r, r.analyses[id]).catch(e => { console.error(e); return null; });
        if (my !== seq || id !== ST.a) return; ST.sn = n; paintSn();
    }
    /* ---------- අභිධානප්පදීපිකාව හා ටීකාව: සමානාර්ථ පද ගාථාව, විග්‍රහය හා ධාතුව ---------- */
    const AB = window.Abhidhana;
    if (AB) AB.setLoader(async f => { const r = await fetch('data/15_abhidhana/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); });
    const apList = g => { const d = ST.ap; return d && g && d.k === g.r.lemma ? d.l : []; };
    const apVerse = (x, mk) => x.text.split('\n').map(l => snText(l, mk)).join('<br>');
    function apHtml() {
        const g = ST.res.analyses[ST.a], L = apList(g); if (!on('kosa') || !L.length) return ''; const mk = markOf(g), k = ST.apMore ? L.length : 2;
        const one = x => `<blockquote class="pv-q"><p lang="pi">${apVerse(x, mk)}</p><cite>අභිධානප්පදීපිකා · ගාථා ${x.no} · ${paliTitle(x.head)}</cite></blockquote>${x.t.map(t => `<blockquote class="pv-q pv-apt"><p lang="pi">${snText(t.cut || t.text, mk)}</p>${t.cut ? `<details class="pv-tense"><summary>ටීකා ඡේදය සම්පූර්ණයෙන්</summary><p lang="pi">${snText(t.text, mk)}</p></details>` : ''}<cite>අභිධානප්පදීපිකාටීකා · ගාථා ${x.no}</cite></blockquote>`).join('')}`;
        return card('📗 අභිධානප්පදීපිකාව — පදය එන ගාථා', `<p class="pv-hint">පර්යාය (සමානාර්ථ) පද එකට දැක්වෙන ගාථා, ටීකාවේ විග්‍රහය හා ධාතුව සමඟ. ගාථාවක පද කාණ්ඩ කිහිපයක් තිබිය හැකිය. පදයක් ස්පර්ශ කර තේරුම බලන්න.</p>${L.slice(0, k).map(one).join('')}${L.length > k ? `<button type="button" class="pv-open" data-act="apmore">තවත් ගාථා ${L.length - k}ක් බලන්න</button>` : ''}`);
    }
    const paintAp = () => { const b = document.getElementById('padaAp'); if (b) b.innerHTML = apHtml(); };
    async function loadAp() {
        const g = ST.res.analyses[ST.a], my = seq, id = ST.a; if (!AB || !g) return;
        if (!ST.ap || ST.ap.k !== g.r.lemma) { try { await AB.ready(); } catch (e) { console.error(e); return; } if (my !== seq || id !== ST.a) return; ST.apMore = false; ST.ap = { k: g.r.lemma, l: AB.find(g.r.lemma, markOf(g)) }; }
        paintAp();
    }
    /* ---------- පොත්ගුල: අභිධානප්පදීපිකාසූචිය (නිරුක්ති, සිංහලාර්ථ) හා නිපාතරතනාකරය ---------- */
    const PG = window.Pothgula, pgSome = d => !!d && !!(d.suci.length || d.voc.length || d.nip.length);
    const pgNames = g => (g ? [g.r.lemma, E.basicForm(g)] : []).concat(ST.res.w), pgKey = g => ST.res.w + '|' + (g ? g.r.lemma : '');
    const pgGet = () => { const d = ST.pg; return d && ST.res && d.k === pgKey(ST.res.analyses[ST.a]) && pgSome(d.d) ? d.d : null; };
    const pgOpen = (id, sec) => `<button type="button" class="pv-open" data-act="pgopen" data-b="${id}" data-s="${sec}">පොතේ බලන්න</button>`;
    const pgSuci = x => `<blockquote class="pv-q"><p lang="pi">${dtText(x.text).replace(/\*\*(.+?)\*\*/gs, '<b>$1</b>').replace(/\*\*/g, '').replace(/\n/g, '<br>')}</p>${x.notes.map(([n, t]) => `<p class="pv-hint">[${n}] ${esc(t.replace(/\*\*/g, ''))}</p>`).join('')}<cite>අභිධානප්පදීපිකාසූචිය · වස්කඩුවේ සුභූති හිමි (1893)</cite></blockquote>`;
    const pgNip = x => `<div class="pg-read" lang="pi">${window.PothgulaText(x.text)}</div>`;
    function pgHtml() {
        const d = pgGet(); if (!on('kosa') || !d) return '';
        return (d.suci.length || d.voc.length ? card('📗 අභිධානප්පදීපිකාසූචිය — අර්ථය හා නිරුක්තිය', `${d.voc.length ? `<div class="pv-means">${d.voc.map(x => `<div class="pv-mean"><span class="pv-mhead"><b lang="pi">${esc(x.word)}</b>${x.linga ? ` <small>${x.linga}</small>` : ''}</span><span class="pv-msi" lang="si">${esc(x.si)}</span></div>`).join('')}</div>` : ''}${d.suci.map(x => (x.text.length > 900 ? `<details class="pv-tense"><summary>නිරුක්තිය හා නිදසුන් සම්පූර්ණයෙන්</summary>${pgSuci(x)}</details>` : pgSuci(x))).join('')}<p class="pv-hint">අංක වලින් දැක්වෙන්නේ අභිධානප්පදීපිකාවේ ගාථාය. පදයක් ස්පර්ශ කර තේරුම බලන්න.</p>${pgOpen(d.suci.length ? 'abhidhana-suci' : 'abhidhana-vocabulary', (d.suci[0] || d.voc[0]).sec)}`) : '')
            + d.nip.map(x => card(`📜 නිපාතරතනාකරය — “${esc(x.title)}”`, `${x.text.length > 1500 ? `<details class="pv-tense"><summary>අර්ථ හා නිදසුන් සම්පූර්ණයෙන්</summary>${pgNip(x)}</details>` : pgNip(x)}<p class="pv-hint">පරියත්තිවිසාරදාචරිය ගුණානන්ද හිමි (1931). පාඨය පොතේ ඇති සැටියෙනි.</p>${pgOpen(x.id, x.sec)}`)).join('');
    }
    const paintPg = () => { const b = document.getElementById('padaPg'); if (b) b.innerHTML = pgHtml(); };
    async function loadPg() {
        if (!PG || !ST.res) return; const g = ST.res.analyses[ST.a], my = seq, id = ST.a, k = pgKey(g);
        if (!ST.pg || ST.pg.k !== k) { let d; try { d = await PG.word(pgNames(g)); } catch (e) { console.error(e); return; } if (my !== seq || id !== ST.a) return; ST.pg = { k, d }; }
        paintPg();
    }
    /* ---------- අට්ඨකථා හා ටීකා සම්පූර්ණ පාඨයෙන්: පදය විවරණය කළ ඡේද ---------- */
    const AT = window.Atuwa;
    if (AT) { const sl = scriptLoader('data/14_atuwa/'); AT.setLoader(async f => { if (f === 'meta.js') return sl(f); const r = await fetch('data/14_atuwa/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); }); }
    // දිගු ඡේදයක පදය එන තැනින් පටන් ගෙන කොටසක් (සම්පූර්ණයම බොත්තමකින්)
    function focusText(t, mk) {
        if (t.length < 700) return null;
        let at = -1; for (const m of t.matchAll(PALI)) if (mk(m[0].replace(/[’'`]/g, '').toLowerCase())) { at = m.index; break; }
        let s = at > 260 ? Math.max(t.lastIndexOf('. ', at), t.lastIndexOf('? ', at)) + 2 : 0; if (s < 2 || at - s > 400) s = at > 260 ? t.lastIndexOf(' ', at - 160) + 1 : 0;
        let e = t.indexOf('. ', s + 520) + 1; if (!e || e - s > 1000) e = t.indexOf(' ', s + 700); if (e <= 0) e = t.length;
        if (!s && e >= t.length) return null;
        let c = t.slice(s, e); if ((c.match(/\*\*/g) || []).length % 2) c = (t.slice(0, s).match(/\*\*/g) || []).length % 2 ? '**' + c : c + '**';
        return (s ? '… ' : '') + c + (e < t.length ? ' …' : '');
    }
    const atMark = () => { const ms = [markOf(ST.res.analyses[ST.a]), ...ST.res.analyses.map(markOf)]; return w => ms.some(f => f(w)); };
    function atPara(p) {
        const mk = atMark(), f = ST.atOpen.has(p.i) ? null : focusText(p.text, mk);
        return `<blockquote class="pv-q"><p lang="pi">${snText(f || p.text, mk)}</p>${citeHtml(p)}<div class="pv-atb">${f ? `<button type="button" class="pv-link" data-act="atfull" data-i="${p.i}">සම්පූර්ණ ඡේදය</button>` : ''}<button type="button" class="pv-link" data-act="atnext" data-i="${p.i}">ඊළඟ ඡේදය ›</button></div>${(ST.atNext[p.i] || []).map(q => `<div class="pv-atn"><p lang="pi">${snText(q.text, mk)}</p>${citeHtml(q)}</div>`).join('')}</blockquote>`;
    }
    function atHtml() {
        const d = ST.at; if (!d || !(d.a.length && on('att')) && !(d.t.length && on('tik'))) return '';
        const sec = (l, n) => { const L = d[l]; if (!L.length || !on(l === 'a' ? 'att' : 'tik')) return ''; const got = L.slice(0, d.n[l]).map(i => d.p.get(i)).filter(Boolean); return `<h4 class="pv-comt">${n}</h4>${got.map(atPara).join('')}${L.length > d.n[l] ? `<button type="button" class="pv-open" data-act="atmore" data-l="${l}">${d.busy ? '⏳ පූරණය වෙමින්…' : `තවත් ${L.length - d.n[l]}ක් බලන්න`}</button>` : ''}`; };
        return card('📜 අට්ඨකථා හා ටීකා — පදය විවරණය කළ තැන්', `<p class="pv-hint">අට්ඨකථා හා ටීකා සම්පූර්ණ පාඨයෙන් මේ පදය එන ඡේද ${d.total.toLocaleString('en')}කින්, වැඩියෙන්ම විවරණය කළ ඒවා මුලින්. පදයක් ස්පර්ශ කර තේරුම බලන්න.</p>${sec('a', '📖 අට්ඨකථා')}${sec('t', '📑 ටීකා')}`);
    }
    const paintAt = () => { const b = document.getElementById('padaAtuwa'); if (b) b.innerHTML = atHtml(); };
    async function atFetch(d, l) { for (const i of d[l].slice(0, d.n[l])) if (!d.p.has(i)) d.p.set(i, await AT.para(i)); }
    async function loadAt() {
        const r = ST.res, my = seq; if (!AT) return;
        try {
            const d = Object.assign(await AT.find(r.analyses.length ? r.analyses.map(g => g.r.lemma) : [r.w]), { n: { a: 2, t: 2 }, p: new Map() });
            await Promise.all([atFetch(d, 'a'), atFetch(d, 't')]); if (my !== seq) return; ST.at = d; paintAt();
        } catch (e) { console.error(e); }
    }
    async function atAct(k, i, l) {
        const d = ST.at; if (!d) return;
        if (k === 'atfull') ST.atOpen.add(i);
        else if (k === 'atnext') { const L = ST.atNext[i] = ST.atNext[i] || [], p = await AT.para(i + L.length + 1), o = d.p.get(i); if (p && o && p.bi === o.bi) L.push(p); }
        else if (!d.busy) { d.busy = 1; paintAt(); d.n[l] += 4; try { await atFetch(d, l); } catch (e) { console.error(e); } d.busy = 0; }
        if (d === ST.at) paintAt();
    }
    /* ---------- සමාන පද ---------- */
    const chips = l => l.map(w => `<button type="button" class="sr-chip" data-pada="${esc(S(w))}">${S(w)}</button>`).join('');
    function simHtml() {
        if (!ST.sim || !on('sim')) return '';
        const w = ST.res.w, m = Object.assign({}, ST.sim);
        m.base = [...new Set(ST.res.analyses.map(g => E.basicForm(g)))].filter(x => x !== w);
        // පර්යාය පද (DPD): අර්ථයෙන් සමාන
        m.syn = ST.mg ? [...new Set([].concat(...ST.res.analyses.map(g => [].concat(...g.senses.map(s => ((ST.mg.ex[s.i] || {}).syn || '').split(',').map(x => x.trim()))))))].filter(x => /^[a-zāīūṅñṭḍṇḷṃ]+$/.test(x) && x !== w).slice(0, 14) : [];
        const rows = [['base', 'මුල් පදය (ප්‍රකෘතිය)'], ['syn', 'අර්ථයෙන් සමාන (පර්යාය පද)'], ['near', 'අක්ෂර වින්‍යාසයෙන් ආසන්න'], ['starts', 'මේ පදයෙන් ඇරඹෙන'], ['has', 'මේ පදය ඇතුළත්']].filter(([k]) => m[k].length);
        const ni = rows.findIndex(x => x[0] === 'near'); if (ST.res.analyses.length && ni >= 0) rows.push(...rows.splice(ni, 1));   // පදය හමු වී ඇත්නම් වින්‍යාස යෝජනා අවසානයට
        return rows.length ? card('🔎 සමාන පද — තෝරන්න', rows.map(([k, t]) => `<div class="pv-simrow"><small>${t}</small><div class="pv-ex">${chips(m[k])}</div></div>`).join('')) : '';
    }
    const paintSim = () => { const b = document.getElementById('padaSim'); if (b) b.innerHTML = simHtml(); };
    async function loadSim() {
        const r = ST.res, my = seq, m = await E.similar(r.w, r.analyses.map(g => E.basicForm(g))).catch(e => { console.error(e); return null; });
        if (my !== seq) return; ST.sim = m; paintSim();
    }
    let sugT = 0, sugN = 0;
    document.addEventListener('input', e => {
        if (e.target.id !== 'padaInput') return;
        clearTimeout(sugT); const v = e.target.value.split(/[\s,;।]+/).pop(), my = ++sugN;
        sugT = setTimeout(async () => { const l = v ? await E.suggest(v).catch(() => []) : [], b = document.querySelector('.pv-sug'); if (b && my === sugN) b.innerHTML = l.length ? chips(l) : ''; }, 180);
    });
    const paintBjt = () => { document.querySelectorAll('.pv-bjtbox').forEach(b => { b.innerHTML = bjtHtml(); }); const w = document.getElementById('padaSum'), g = ST.res && ST.res.analyses[ST.a]; if (w && g) w.innerHTML = sumCard(g); };
    async function loadBjt() {
        const r = ST.res, my = seq; if (!window.Vakya) return;
        const j = await Vakya.words(r.analyses.length ? r.analyses.map(g => g.r.lemma) : [r.w]).catch(e => { console.error(e); return null; });
        if (my !== seq || !j) return; ST.bjt = j; paintBjt();
        if (!j.defs.length) return;
        try { const x = []; for (const [at, n] of j.defs) x.push(await Vakya.passages(Array.from({ length: n }, (_, k) => at + k))); j.defx = x; } catch (e) { console.error(e); j.defx = []; }
        if (my === seq && ST.bjt === j) paintBjt();
    }
    async function openBjt() {
        const j = ST.bjt; if (!j || j.busy || j.ex) return; j.busy = 1; paintBjt();
        try { j.ex = await Vakya.passages(j.ids); } catch (e) { console.error(e); } j.busy = 0; if (j === ST.bjt) paintBjt();
    }
    async function loadMean() {
        const r = ST.res, my = seq; ST.mg = null;
        if (!r.analyses || !r.analyses.length) return;
        let mg;
        try {
            const [list, ex] = await Promise.all([E.glosses([].concat(...r.analyses.map(g => [g.r.lemma, E.basicForm(g)]))), E.extras([].concat(...r.analyses.map(g => g.senses.map(s => s.i))))]);
            mg = { list, ex };
        } catch (e) { console.error(e); mg = { error: 1, list: [], ex: {} }; }
        if (my !== seq) return;
        ST.mg = mg;
        const b = document.getElementById('padaMean'); if (b) b.innerHTML = udHtml(); const pk = document.getElementById('padaPick'); if (pk) pk.innerHTML = pickHtml(r);
        paintSim();
    }
    function meanRow(g) {
        const m = meanings(g);
        return `<span class="pv-mhead"><b>${S(E.basicForm(g))}</b> <small>${esc(posOf(g))}</small></span>${vivOf(g).slice(0, 2).map(x => `<span class="pv-mcom"><small>${x.src ? (x.src.layer === 'a' ? 'අටුවා' : 'ටීකා') : 'අටුවා-ටීකා'}:</small> ${vivLine(x)}</span>`).join('')}${senseCom(g).slice(0, vivOf(g).length ? 0 : 2).map(x => `<span class="pv-mcom"><small>${/t$/.test(x[1].split(' ')[0]) ? 'ටීකා' : /a$/.test(x[1].split(' ')[0]) ? 'අටුවා' : 'පෙළ'}:</small> <span lang="pi">${esc(paliText(x[2]))}</span>${x[1] ? ` <cite>${esc(refName(x[1]))}</cite>` : ''}</span>`).join('')}${m.first.length ? `<span class="pv-msi si-only" lang="si">${esc(few(m.first, 10))} <small class="pv-srcs">(${m.src.filter(x => x !== 'DPD').join(', ')})</small></span>` : ''}${on('dict') && (m.dpd.length || m.en.length) ? `<span class="pv-mdpd">${m.dpd.length ? `<span class="${m.first.length ? 'pv-mlow' : 'pv-msi'} si-only" lang="si">${esc(few(m.dpd, m.first.length ? 5 : 10))}${g.senses.some(s => s.si && s.siOk) ? '' : ' <span class="pv-un">නොතහවුරු</span>'} <small class="pv-srcs">(DPD)</small></span>` : ''}<span class="pv-en" lang="en">${esc(few(m.en, 8))}</span></span>` : ''}`;
    }
    // අත්ථුද්ධාරය: එකම පදයට ග්‍රන්ථ දක්වන විවිධ අර්ථ
    const udHtml = () => { const h = comMeanHtml(); return h ? `<div class="panel-card pv-card"><h3 class="section-heading">📚 අත්ථුද්ධාරය — පදයට ලැබෙන විවිධ අර්ථ</h3>${h}</div>` : ''; };
    // රූපයට විය හැකි පද කිහිපයක් ඇත්නම් තේරීම
    const pickHtml = r => r.analyses.length < 2 ? '' : `<h3 class="section-heading">📚 මේ රූපයට විය හැකි පද ${r.analyses.length}ක්</h3><p class="pv-hint">වාක්‍යයට ගැළපෙන පදය තෝරන්න; පහත විග්‍රහය ඊට අනුව වෙනස් වේ.</p><div class="pv-means">${r.analyses.map((g, i) => `<button type="button" class="pv-mean ${i === ST.a ? 'active' : ''}" aria-pressed="${i === ST.a}" data-act="ana" data-i="${i}">${meanRow(g)}</button>`).join('')}</div>`;

    /* ---------- පෙළ · අටුවා · ටීකා ---------- */
    // පාළි පාඨයක් සිංහල අකුරින්; සෑම පදයක්ම ස්පර්ශ කළ විට එහි විග්‍රහයට යයි
    const PALI = /[a-zA-ZāīūṅñṭḍṇḷṃĀĪŪṄÑṬḌṆḶṂ][a-zA-ZāīūṅñṭḍṇḷṃĀĪŪṄÑṬḌṆḶṂ’'`]*/g;
    function paliHtml(text, mark) {
        let out = '', at = 0;
        const plain = s => esc(s.replace(/‘‘/g, '“').replace(/’’/g, '”'));
        for (const m of text.replace(/’’/g, '\u201d').matchAll(PALI)) {
            const src = text.replace(/’’/g, '\u201d');
            const w = m[0].replace(/[’'`]/g, '').toLowerCase();
            out += plain(src.slice(at, m.index)) + `<span class="pv-w${mark && mark(w) ? ' pv-hit' : ''}" data-w="${w}">${S(w)}</span>`;
            at = m.index + m[0].length;
        }
        return out + plain(text.replace(/’’/g, '\u201d').slice(at));
    }
    // මූලාශ්‍ර කෙටි යෙදුම් (MNa …) → නම
    const REF = { VIN: 'විනය පාළි', VINa: 'විනය අට්ඨකථා', VINt: 'විනය ටීකා', DNa: 'දීඝනිකාය අට්ඨකථා', DNt: 'දීඝනිකාය ටීකා', MNa: 'මජ්ඣිමනිකාය අට්ඨකථා', MNt: 'මජ්ඣිමනිකාය ටීකා', SNa: 'සංයුත්තනිකාය අට්ඨකථා', SNt: 'සංයුත්තනිකාය ටීකා', ANa: 'අඞ්ගුත්තරනිකාය අට්ඨකථා', ANt: 'අඞ්ගුත්තරනිකාය ටීකා', DN: 'දීඝනිකාය', MN: 'මජ්ඣිමනිකාය', SN: 'සංයුත්තනිකාය', AN: 'අඞ්ගුත්තරනිකාය', KHPa: 'ඛුද්දකපාඨ අට්ඨකථා', DHPa: 'ධම්මපද අට්ඨකථා', UDa: 'උදාන අට්ඨකථා', ITIa: 'ඉතිවුත්තක අට්ඨකථා', SNPa: 'සුත්තනිපාත අට්ඨකථා', VVa: 'විමානවත්ථු අට්ඨකථා', PVa: 'පෙතවත්ථු අට්ඨකථා', THa: 'ථෙරගාථා අට්ඨකථා', THIa: 'ථෙරීගාථා අට්ඨකථා', APAa: 'අපදාන අට්ඨකථා', BVa: 'බුද්ධවංස අට්ඨකථා', CPa: 'චරියාපිටක අට්ඨකථා', JAa: 'ජාතක අට්ඨකථා', NIDD1: 'මහානිද්දෙස පාළි', NIDD1a: 'මහානිද්දෙස අට්ඨකථා', NIDD2: 'චූළනිද්දෙස පාළි', NIDD2a: 'චූළනිද්දෙස අට්ඨකථා', PM: 'පටිසම්භිදාමග්ග', PMa: 'පටිසම්භිදාමග්ග අට්ඨකථා', NPa: 'නෙත්තිප්පකරණ අට්ඨකථා', NPt: 'නෙත්තිප්පකරණ ටීකා', VISM: 'විසුද්ධිමග්ග', VISMa: 'විසුද්ධිමග්ග මහාටීකා', DHSa: 'ධම්මසඞ්ගණී අට්ඨකථා', DhSa: 'ධම්මසඞ්ගණී අට්ඨකථා', DHSt: 'ධම්මසඞ්ගණී ටීකා', ADHa: 'අභිධම්ම අට්ඨකථා', ADha: 'අභිධම්ම අට්ඨකථා', ADHt: 'අභිධම්ම ටීකා', ADht: 'අභිධම්ම ටීකා', VIBH: 'විභඞ්ග පාළි', VIBHa: 'විභඞ්ග අට්ඨකථා', VIBHt: 'විභඞ්ග ටීකා', PPa: 'පුග්ගලපඤ්ඤත්ති අට්ඨකථා', AP: 'අභිධානප්පදීපිකා', APt: 'අභිධානප්පදීපිකා ටීකා', SPM: 'සද්දනීති පදමාලා', SaPM: 'සද්දනීති පදමාලා', SaDM: 'සද්දනීති ධාතුමාලා', PRS: 'පදරූපසිද්ධි', KVa: 'කඞ්ඛාවිතරණී අට්ඨකථා', KVt: 'කඞ්ඛාවිතරණී ටීකා', VSa: 'විනයසඞ්ගහ අට්ඨකථා', VBt: 'වජිරබුද්ධි ටීකා', VMVt: 'විමතිවිනොදනී ටීකා', VAt: 'විනයාලඞ්කාර ටීකා', VVt: 'විනයවිනිච්ඡය ටීකා', PYt: 'පාචිත්‍යාදියොජනා', DHP: 'ධම්මපද', UD: 'උදාන', ITI: 'ඉතිවුත්තක', SNP: 'සුත්තනිපාත', TH: 'ථෙරගාථා', THI: 'ථෙරීගාථා', JA: 'ජාතක', VV: 'විමානවත්ථු', PV: 'පෙතවත්ථු', KHP: 'ඛුද්දකපාඨ', APA: 'අපදාන', BV: 'බුද්ධවංස', CP: 'චරියාපිටක' };
    const refName = r => { const m = String(r).trim().match(/^([A-Za-z]+[12]?a?t?)\s*(.*)$/), k = m && (REF[m[1]] ? m[1] : null); if (!k) { const n = String(r).match(/^([A-Z]+)([\d.]+)(.*)$/); return n && REF[n[1]] ? `${REF[n[1]]} ${n[2]}${n[3]}` : r; } return REF[k] + (m[2] ? ' ' + m[2] : ''); };
    const comLines = c => c.split('\n').map(l => l.match(/^\s*\(([^)]*)\)\s*(.*)$/) || [0, '', l]).filter(m => m[2].trim());
    const markOf = g => { const st = (g ? g.stem : ST.res.w).replace(/n$/, '').slice(0, Math.max(3, (g ? g.stem : ST.res.w).length)); return w => w === ST.res.w || (st.length > 2 && w.startsWith(st)); };
    const LAYER = { m: ['📜', 'පෙළ', 'ත්‍රිපිටක පාළියේ මේ පදය එන තැන් — පදය විවරණය කළ තැන් මුලින්, බුද්ධ ජයන්ති සිංහල පරිවර්තනය සමඟ'], u: ['🔎', 'අත්ථුද්ධාරය', 'එක් ශබ්දයක විවිධ අර්ථ අටුවා-ටීකා ආචාර්යයන් උදාහරණ සහිතව දැක්වූ තැන්'], a: ['📖', 'අට්ඨකථා', ''], t: ['📑', 'ටීකා', ''], b: ['📚', 'අභිධානප්පදීපිකා', 'ගාථා හා ටීකාව'], s: ['🧾', 'සද්දනීති', 'ධාතුමාලා, පදමාලා, පදරූපසිද්ධි'] };
    const citeHtml = x => `<cite>${esc(x.book)}${x.head ? ` · ${paliTitle(x.head)}` : ''}${x.num ? ` · ${x.kind === 'v' || x.layer === 'b' ? 'ගාථා' : '§'} ${esc(x.num)}` : ''}${x.page ? ` · පි. ${x.page}${x.vol > 1 ? ` (කාණ්ඩ ${x.vol})` : ''}` : ''}</cite>`;
    const paliTitle = h => esc(h.replace(PALI, w => S(w.toLowerCase().replace(/[’']/g, ''))));
    // පෙළ පාඨ: බුද්ධ ජයන්ති පාළිය + සිංහල පරිවර්තනය (වෙනස් නොකළ සම්පූර්ණ ඡේද)
    function plHtml(d) {
        const U = window.VakyaUI, mk = atMark(), got = d.ids.slice(0, d.n).map(i => d.p.get(i)).filter(Boolean);
        return `${got.map(e => `<blockquote class="pv-q"><p class="vk-pali" lang="pi">${U.paliHtml(e.pali).replace(/class="pv-w" data-w="([^"]*)"/g, (m, w) => (mk(w) ? `class="pv-w pv-hit" data-w="${w}"` : m))}</p>${e.sinh.trim() ? `<p class="vk-sinh" lang="si">${U.mark(U.esc(e.sinh))}</p>` : ''}<cite>${e.path.map(esc).join(' › ')} · පි. ${e.page}</cite></blockquote>`).join('')}
            ${d.ids.length > d.n ? `<button type="button" class="pv-open" data-act="plmore">${d.busy ? '⏳ පූරණය වෙමින්…' : `තවත් පෙළ පාඨ ${d.ids.length - d.n}ක් බලන්න`}</button>` : ''}<p class="pv-hint">පෙළ හා පරිවර්තනය: බුද්ධ ජයන්ති ත්‍රිපිටකය © tipitaka.lk — CC BY-ND 4.0; පිටු අංක ද එම මුද්‍රණයේය.${d.total > d.ids.length ? ` මුළු ඡේද ${d.total.toLocaleString('en')}න් තෝරාගත් ${d.ids.length}ක් පෙන්වයි.` : ''}</p>`;
    }
    async function plFetch(d) { for (const i of d.ids.slice(0, d.n)) if (!d.p.has(i)) d.p.set(i, (await Vakya.passages([i]))[0]); }
    async function loadPl() {
        const r = ST.res, my = seq; if (!window.Vakya) return;
        try { const d = Object.assign(await Vakya.pali(r.analyses.length ? r.analyses.map(g => g.r.lemma) : [r.w]), { n: 4, p: new Map() }); await plFetch(d); if (my !== seq) return; ST.pl = d; paintAtt(); } catch (e) { console.error(e); }
    }
    async function plMore() { const d = ST.pl; if (!d || d.busy) return; d.busy = 1; paintAtt(); d.n += 5; try { await plFetch(d); } catch (e) { console.error(e); } d.busy = 0; if (d === ST.pl) paintAtt(); }
    const layOn = l => on(...({ u: ['att', 'tik'], m: ['pali'], a: ['att'], t: ['tik'], b: ['kosa'], s: ['sadd'] }[l] || ['att']));
    function attHtml() {
        const A = ST.att;
        if (!A) return '<p class="pv-hint">⏳ අටුවා-ටීකා සොයමින්…</p>';
        if (A.error) return '<p class="pv-warn">අටුවා-ටීකා දත්ත පූරණය කිරීමට නොහැකි විය.</p>';
        const by = {}; A.list.filter(x => x.kind !== 'w').forEach(x => { const l = x.kind === 'u' ? 'u' : x.layer; if (layOn(l)) (by[l] = by[l] || []).push(x); });
        const pl = on('pali') && ST.pl && ST.pl.ids.length ? ST.pl : null; if (pl && !by.m) by.m = [];
        const ls = Object.keys(LAYER).filter(l => by[l]);
        if (!ls.length && A.list.some(x => x.kind !== 'w')) return '<p class="pv-hint">තෝරාගත් කොටස්වලට අදාළ විවරණයක් මෙහි නැත. ඉහළ “පෙන්විය යුතු තොරතුරු” හි තවත් කොටස් තෝරන්න.</p>';
        if (!ls.length) return '<p class="pv-hint">මේ පදය සඳහා අටුවා-ටීකා, අභිධානප්පදීපිකා හෝ සද්දනීති විවරණයක් හමු නොවීය.</p>';
        const L = ls.includes(ST.layer) ? ST.layer : ls[0], w = ST.res.w, mk = markOf(ST.res.analyses[ST.a]);
        const rows = by[L].slice().sort((a, b) => (b.word === w) - (a.word === w));
        const n = ST.more ? rows.length : 5;
        return `<div class="pv-tabs" role="tablist">${ls.map(l => `<button type="button" role="tab" aria-selected="${l === L}" class="pv-tab ${l === L ? 'active' : ''}" data-act="layer" data-l="${l}">${LAYER[l][0]} ${LAYER[l][1]} <small>${l === 'm' && pl ? pl.total.toLocaleString('en') : by[l].length}</small></button>`).join('')}</div>
            ${LAYER[L][2] ? `<p class="pv-hint">${LAYER[L][2]}.</p>` : ''}
            ${L === 'm' && pl ? plHtml(pl) : ''}
            ${rows.length && L === 'm' && pl ? '<h4 class="pv-ch">ඡට්ඨසඞ්ගායනා පෙළේ පද විවරණ</h4>' : ''}${rows.slice(0, n).map(x => `<blockquote class="pv-q${x.word === w ? ' pv-exact' : ''}">${x.word === w && L !== 's' ? '<span class="pv-same">මේ රූපයම</span>' : ''}<p lang="pi">${paliHtml(x.text, mk)}</p>${citeHtml(x)}</blockquote>`).join('')}
            ${rows.length > n ? `<button type="button" class="pv-open" data-act="more">තවත් ${rows.length - n}ක් බලන්න</button>` : ''}`;
    }
    /* ---------- ව්‍යාකරණ සද්දසින්ධු ---------- */
    const KN = '📘 ව්‍යාකරණ සද්දසින්ධු';
    const kosaOpen = (e, t) => window.KOSA_HIDDEN ? '' : `<button type="button" class="pv-link" data-act="kosa" data-l="${esc(e.l)}" data-i="${e.i}">${t}</button>`;
    const formsHtml = fs => fs.map(f => { const r = E.toRoman(f); return `<span class="pv-w${r === ST.res.w ? ' pv-hit' : ''}" data-w="${r}">${esc(f)}</span>`; }).join(', ');
    const dhatuLine = e => `<div class="pv-dhatu"><b>${esc(e.h)}</b> <span lang="pi">${esc(e.pali)}</span> <small>(${esc((E.gana(e.gana) || [])[2] || '')})</small> ${e.si ? `<span class="si-only">— <b class="pv-si" lang="si">${esc(e.si)}</b></span>` : ''}${e.forms.length ? `<br><small>රූප:</small> ${formsHtml(e.forms.slice(0, 14))}` : ''}</div>`;
    function dhatuHtml() {
        const es = (ST.att && ST.att.dhatu) || []; if (!es.length || !on('kosa')) return '';
        // පදයම උදාහරණයක් ලෙස එන අර්ථය ඇත්නම් එය පමණක් ඉහළින්; නැත්නම් හොඳම ගැළපීම
        const own = es.filter(e => e.own), main = own.length ? own : es.slice(0, 1), rest = es.filter(e => !main.includes(e));
        return `<cite class="pv-src">${KN}${own.length ? ' — මේ පදයම උදාහරණයක් ලෙස එයි' : ''}</cite>${main.map(dhatuLine).join('')}${rest.length ? `<details class="pv-tense"><summary>ධාතුවේ අනෙක් අර්ථ / ගණ (${rest.length})</summary>${rest.map(dhatuLine).join('')}</details>` : ''}`;
    }
    // පදයම ශීර්ෂයක් වන ප්‍රවිෂ්ට — සම්පූර්ණ අන්තර්ගතය
    function kosaCard() {
        const A = ST.att; if (!on('kosa') || !A || !A.kosa || !A.kosa.length) return '';
        const pada = A.kosa.filter(e => e.type === 'pada'), dh = A.kosa.filter(e => e.type === 'dhatu');
        const body = pada.map(e => {
            const html = kosaBlocksHtml(e.b), plain = e.b.map(b => b[1]).join(' ').replace(/<[^>]*>/g, ''), long = plain.length > 520;
            const lead = e.rest ? e.rest.slice(0, 330).replace(/\s\S*$/, '') : '';
            const vig = long && !ST.res.analyses.length ? e.vig.map(v => `<p lang="pi"><b>${paliHtml(E.toRoman(v.text))}</b> <small>(${esc(v.note)})</small></p>`).join('') : '';
            return `<div class="pv-kosa"><h4>${esc(e.h)}</h4>${vig}${long ? `${lead ? `<p>${esc(lead)} …</p>` : ''}<details class="pv-tense"><summary>සම්පූර්ණ විවරණය කියවන්න</summary>${html}</details>` : html}${kosaOpen(e, 'ශබ්දකෝෂ පිටුව ›')}</div>`;
        }).join('') + (dh.length ? `<p class="pv-hint">ධාතුවක් ලෙස:</p>${dh.map(dhatuLine).join('')}` : '');
        return card(KN, `<p class="pv-hint">විදුරුපොල පියතිස්ස මහානායක ස්ථවිරයන් වහන්සේගේ පාරිභාෂික ශබ්දකෝෂය.</p>${body}`);
    }

    /* ---------- බුරුම තිපිටක පාළි අභිධානය ---------- */
    const AN = '📕 තිපිටක පාළි-මියන්මා අභිධානය';
    // "(1) … (2) …" අර්ථ වෙන් කිරීම
    const abSenses = s => String(s || '').split(/\s*\((?=\d{1,2}\)\s)/).map(x => x.replace(/^\d{1,2}\)\s*/, '').trim()).filter(Boolean);
    // අර්ථ කොටසේම ඇති පාළි පාඨ (ඉංග්‍රීසි නොව) සිංහල අකුරින්
    const isPali = t => (t.match(/[āīūṅñṭḍṇḷṃ]/g) || []).length > t.length * 0.05 && !/\b(the|of|that|which|and|who|with|having)\b/i.test(t);
    const abText = t => t.length > 30 && isPali(t.slice(0, 300)) ? `<span lang="pi">${paliHtml(t)}</span>` : esc(t);
    const abCon = c => paliHtml(c.toLowerCase().replace(/\+/g, ' + ').replace(/\s+/g, ' '));
    const abWarn = '<p class="pv-hint">බුරුම භාෂාවෙන් වූ වෙළුම් 23ක මහා ශබ්දකෝෂයේ ඉංග්‍රීසි පරිවර්තනයයි (PM12E). විශ්වාස මට්ටම 7–10 වූ ප්‍රවිෂ්ට පමණි.</p>';
    function abEntry(e) {
        const ss = abSenses(e.sense);
        return `<div class="pv-ab"><h4>${S(e.word)} <small>${esc(e.word)}${e.tagText ? ` · ${esc(e.tagText)}` : ''} · විශ්වාස මට්ටම ${e.cl}/10</small></h4>
            ${e.con ? `<p><small>පද විභාගය:</small> <span lang="pi">${abCon(e.con)}</span></p>` : ''}
            ${ss.length > 1 ? `<ol class="pv-senses" lang="en">${ss.map(x => `<li>${abText(x)}</li>`).join('')}</ol>` : ss.length ? `<p lang="en">${abText(ss[0])}</p>` : ''}
            ${e.note ? `<details class="pv-tense"><summary>පාළි සටහන් හා මූලාශ්‍ර</summary><p lang="pi">${paliHtml(e.note)}</p></details>` : ''}</div>`;
    }
    // අභිධාන ගොනුව මේ උපාංගයට ඇතුළත් කිරීම
    const PACK_ERR = { bad: 'මෙය නිවැරදි අභිධාන ගොනුවක් නොවේ, නැතහොත් ගොනුව අසම්පූර්ණයි.', old: 'මේ බ්‍රව්සරය පැරණි වැඩියි. බ්‍රව්සරය (හෝ Android System WebView) යාවත්කාලීන කරන්න.' };
    async function paintPack(msg) {
        const box = document.getElementById('padaPack'); if (!box) return;
        const i = await PadaPack.info(); if (!box.isConnected) return;
        box.innerHTML = `<details class="panel-card pv-card pv-pack" ${msg ? 'open' : ''}><summary>${AN} <small>${i ? `✓ ඇතුළත් කර ඇත · පද ${i.entries.toLocaleString('en')}` : 'ගොනුවක් ඇතුළත් කර නැත'}</small></summary>
            <p class="pv-hint">අභිධාන ගොනුව (.json.gz) ඔබ සතු නම් මෙහි තෝරන්න. දත්ත මේ උපාංගයේ පමණක් තැන්පත් වේ; කිසිවකුට නොයවයි.</p>
            <label class="pv-pdf pv-packbtn">📂 ${i ? 'වෙනත් ගොනුවක් තෝරන්න' : 'ගොනුව තෝරන්න'}<input type="file" id="padaPackFile"></label>
            ${i ? '<button type="button" class="pv-tab" data-act="packdel">🗑 මේ උපාංගයෙන් ඉවත් කරන්න</button>' : ''}
            <p class="pv-pdfmsg" id="padaPackMsg" role="status">${esc(msg || '')}</p></details>`;
    }
    async function packChange(job, done) {
        const say = t => { const m = document.getElementById('padaPackMsg'); if (m) m.textContent = t; };
        const inp = document.getElementById('padaPackFile'); if (inp) inp.disabled = true;
        say('⏳ සකසමින්…');
        try { await job(); } catch (e) { console.error(e); if (inp) { inp.disabled = false; inp.value = ''; } say('⚠️ ' + (PACK_ERR[e.code] || 'තැන්පත් කළ නොහැකි විය. උපාංගයේ ඉඩ ප්‍රමාණය බලා නැවත උත්සාහ කරන්න.')); return; }
        if (ST.words.length) await run(ST.wi);
        paintPack(done);
    }
    const abhCard = () => { const A = ST.att; return on('kosa') && A && A.abh && A.abh.length ? card(AN, abWarn + A.abh.map(abEntry).join('')) : ''; };
    // DPD හි නැති නමුත් අභිධානයේ ඇති පද
    function abhUnknown(list) {
        return card(`${AN} — පදය හමු විය`, `<p class="pv-hint">මේ පදය ප්‍රධාන ශබ්දකෝෂයේ නැත; බුරුම අභිධානයේ ඇත.</p>${abWarn}${list.map(e => abEntry(e)
            + e.vig.map(v => `<div class="pv-vig"><p lang="pi">${paliHtml(v[0])}</p><cite>${AN}${v[1] ? ` · ${esc(v[1])}` : ''}</cite></div>`).join('')
            + e.forms.slice(0, 3).map(f => `<details class="pv-tense"><summary>${badge('naya')} ${S(ST.res.w)} — ${f.labels.map(l => esc(l.text)).join(' / ')}</summary>${stepsHtml(f.steps.steps, f.steps.final)}</details>`).join('')).join('<hr class="pv-hr">')}`);
    }

    // පාළි විග්‍රහය: ග්‍රන්ථවලින් උපුටාගත් වාක්‍ය; නැත්නම් පමණක් පොතේ නයින් සෑදූ එක (ලේබලය සමඟ)
    function vigHtml(g) {
        const bk = E.bookViggaha(g), out = [];
        if (bk) out.push(`<div class="pv-vig">${badge('book')} <p lang="pi">${paliHtml(E.toRoman(bk.text))} = <b>${esc(bk.word)}</b></p></div>`);
        else g.stemSteps.filter(x => x.level === 'naya' && x.vig && /^(samasa|taddhita)$/.test(x.kind)).forEach(x => out.push(`<div class="pv-vig">${badge(x.vigSanna >= 2 ? 'naya' : 'book')} <p lang="pi">${paliHtml(E.toRoman(x.vig))} = <b>${esc(x.final)}</b></p><cite>${['පදරූපසිද්ධිය', 'රූපසිද්ධි සන්නය', 'පොතේ සමාන පදවල නයින්', 'රූපසිද්ධි නයින්, ශබ්දකෝෂයේ (DPD) සමාස වර්ගය අනුව'][x.vigSanna]}</cite></div>`));
        if (!ST.att) return out.join('') || '<span class="pv-hint">⏳ සොයමින්…</span>';
        (ST.att.kosa || []).filter(e => e.type === 'pada').forEach(e => e.vig.forEach(v => out.push(`<div class="pv-vig"><p lang="pi">${paliHtml(E.toRoman(v.text), x => x === E.basicForm(g) || x.startsWith(g.stem))}</p><cite>${KN} · (${esc(v.note)})</cite></div>`)));
        const w = ST.res.w, list = ST.att.list.filter(x => x.kind === 'w');
        if (!list.length) pbOf(g).flatMap(e => e.books).slice(0, 3).forEach(b => out.push(`<div class="pv-vig"><p lang="si">${esc(b.replace(/\s*\[[^\]]+\]$/, ''))}</p><cite>${esc((b.match(/\[([^\]]+)\]$/) || [])[1] || '')} · ${PB.NAME}</cite></div>`));
        list.sort((a, b) => (b.word === w) - (a.word === w));
        const kit = g.r.deriv === 'kita' || KITA[g.r.pos];
        list.slice(0, ST.vigMore ? 9 : 3).forEach(x => { const sd = kit ? sadhanaOf(x.text) : ''; out.push(`<div class="pv-vig"><p lang="pi">${paliHtml(x.text, v => v === x.word)}</p>${sd ? `<small class="pv-sd">${sd} <i>(වාක්‍යයේ හැඩයෙන් හඳුනාගත්)</i></small>` : ''}${citeHtml(x)}</div>`); });
        // බුරුම අභිධානයේ පමණක් ඇති විග්‍රහ (මුල් පාඨයේ තහවුරු වූ ඒවා ඉහත ලැයිස්තුවේ ඇත)
        const lt = t => t.toLowerCase().replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, ''), have = new Set(list.map(x => lt(x.text)));
        const ab = [].concat(...(ST.att.abh || []).map(e => e.vig)).filter(v => !have.has(lt(v[0])) && have.add(lt(v[0])));
        if (ST.vigMore || !list.length) ab.slice(0, 4).forEach(v => out.push(`<div class="pv-vig"><p lang="pi">${paliHtml(v[0])}</p><cite>${AN}${v[1] ? ` · ${esc(v[1])}` : ''}</cite></div>`));
        const rest = Math.max(0, Math.min(9, list.length) - 3) + (list.length ? Math.min(4, ab.length) : 0);
        if (!ST.vigMore && rest) out.push(`<button type="button" class="pv-link" data-act="vigmore">තවත් විග්‍රහ ${rest}ක් ›</button>`);
        if (!out.length) { const n = E.viggahaNaya(g); if (n) out.push(`<div class="pv-vig"><p lang="pi">${paliHtml(n.text)}</p><cite>${badge('naya')} පොතේ විග්‍රහ නයින් සකස් කළේ; ග්‍රන්ථයකින් උපුටාගත් එකක් නොවේ.</cite></div>`); }
        return out.join('') || '<span class="pv-hint">ග්‍රන්ථවලින් සෘජු විග්‍රහ වාක්‍යයක් හමු නොවීය.</span>';
    }
    const attCard = () => !on('pali', 'att', 'tik', 'kosa', 'sadd') ? '' : card('📜 පෙළ · අටුවා · ටීකා අනුව අර්ථය', `<p class="pv-hint">ග්‍රන්ථවල ඇති පාළි විවරණ එසේම, මූලාශ්‍රය සමඟ. <b>ඕනෑම පදයක් ස්පර්ශ කර</b> එහි සිංහල තේරුම හා සාධනය බලන්න. පිටු අංකය: ඡට්ඨසඞ්ගායනා (TPR හි පිටු අංකයම).</p><div id="padaAtt">${attHtml()}</div>`, 'pv-att');
    // තේරූ විග්‍රහයට අදාළ විවරණ පසුව පූරණය කර එම කොටස පමණක් යාවත්කාලීන කිරීම
    async function loadAtt() {
        const r = ST.res, g = r.analyses[ST.a], my = seq, id = ST.a;
        ST.att = null; ST.layer = null; ST.more = false; ST.vigMore = false;
        try {
            const keys = g ? [g.r.lemma, E.basicForm(g)] : [r.w];
            if (g && g.r.root && E.citedRoot(g.r.root)) keys.push('√' + E.citedRoot(g.r.root));
            const hk = g ? [r.w, g.r.lemma, E.basicForm(g)] : [r.w];
            const [list, ex, kosa, dhatu, abh] = await Promise.all([E.glosses(keys), g ? E.extras(g.senses.map(s => s.i)) : {}, E.kosaEntries(hk).catch(() => []), g ? E.kosaRoots(g.r).catch(() => []) : [], g ? E.abhidhan(hk.slice(1)).catch(() => []) : []]);
            if (my !== seq || id !== ST.a) return;
            ST.att = { list, ex, kosa, dhatu, abh };
        } catch (e) { console.error(e); if (my !== seq || id !== ST.a) return; ST.att = { error: 1, list: [], ex: {} }; }
        paintAtt();
    }
    function paintAtt() {
        const box = document.getElementById('padaAtt'); if (box) box.innerHTML = attHtml();
        const kb = document.getElementById('padaKosa'); if (kb) kb.innerHTML = kosaCard();
        const ab = document.getElementById('padaAbh'); if (ab) ab.innerHTML = abhCard();
        const db = document.getElementById('padaDhatu'); if (db) db.innerHTML = dhatuHtml();
        // සද්දසින්ධුවේ ඇති පදයක් "නොදන්නා පදයක්" ලෙස අනුමාන කිරීම අනවශ්‍යයි
        const gb = document.getElementById('padaGuess'); if (gb && ST.att && ST.att.kosa && ST.att.kosa.length) gb.remove();
        const g = ST.res && ST.res.analyses[ST.a]; if (!g || !ST.att) return;
        const sy = document.getElementById('padaSyn'); if (sy) sy.innerHTML = synHtml(g);
        const vb = document.getElementById('padaVig'); if (vb) vb.innerHTML = vigHtml(g);
        const mk = markOf(g), words = s => s.split(',').map(x => x.trim()).filter(x => /^[a-zāīūṅñṭḍṇḷṃ]+$/.test(x)).slice(0, 12).map(x => `<span class="pv-w" data-w="${x}">${S(x)}</span>`).join(', ');
        document.querySelectorAll('#padaResult [data-sense]').forEach(li => {
            const x = ST.att.ex[li.dataset.sense]; if (!x || li.querySelector('.pv-more')) return;
            const h = [];
            comLines(x.com).slice(0, 4).forEach(m => h.push(`<div><b>අටුවා:</b> <span lang="pi">${paliHtml(m[2], mk)}</span>${m[1] ? ` <cite>${esc(refName(m[1]))}</cite>` : ''}</div>`));
            if (words(x.syn)) h.push(`<div><b>සමාන පද:</b> ${words(x.syn)}</div>`);
            if (words(x.ant)) h.push(`<div><b>විරුද්ධ පද:</b> ${words(x.ant)}</div>`);
            if (x.ex) h.push(`<div><b>යෙදෙන තැනක්:</b> <span lang="pi">${paliHtml(x.ex.replace(/\s*\n\s*/g, ' '), mk)}</span> <cite>${esc(refName(x.src.split(' ')[0]))}${x.src.indexOf(' ') > 0 ? ' · ' + paliTitle(x.src.slice(x.src.indexOf(' ') + 1)) : ''}</cite></div>`);
            if (h.length) li.insertAdjacentHTML('beforeend', `<div class="pv-more">${h.join('')}</div>`);
        });
    }

    /* ---------- වරනැඟිල්ල ---------- */
    function gendersOf(g) {
        const m = { masc: 1, fem: 1, nt: 1 }, out = [];
        (E.patternTable(g) || []).forEach(r => { if (r.lab.nom && m[r.lab.gender] && !out.includes(r.lab.gender)) out.push(r.lab.gender); });
        return out;
    }
    const chip = (w, o) => `<button type="button" class="ps-form-chip ${w === ST.res.w ? 'pv-me' : ''} ${o.on ? 'active' : ''}" data-act="cell" data-w="${w}" data-lab="${o.lab}">${S(w)}</button>`;
    function tableHtml(g) {
        if (g.pat < 0) return '';
        const rows = E.patternTable(g);
        const isOn = (w, lab) => ST.cell && ST.cell.w === w && ST.cell.lab === lab;
        if (rows.some(r => r.lab.verb)) {
            const tenses = [...new Set(rows.map(r => r.lab.tense))];
            const html = tenses.map(t => {
                const cell = (p, n, rf) => (rows.filter(r => r.lab.tense === t && r.lab.person === p && r.lab.num === n && r.lab.reflx === rf).flatMap(r => r.forms).map(w => { const lab = `${rf ? 'reflx ' : ''}${t} ${p} ${n}`; return chip(w, { lab, on: isOn(w, lab) }); }).join('') || '—');
                return `<details class="pv-tense" ${g.inflected.some(l => l.tense === t) || tenses.length === 1 ? 'open' : ''}><summary>${E.TENSE[t][1]}</summary>
                    <div class="table-responsive"><table class="data-table ps-decl-table pv-table"><thead><tr><th>පුරුෂ</th><th>එකවචන</th><th>බහුවචන</th></tr></thead><tbody>
                    ${[false, true].map(rf => `<tr class="pv-sub"><td colspan="3">${rf ? 'අත්තනොපද' : 'පරස්සපද'}</td></tr>` + ['3rd', '2nd', '1st'].map(p => `<tr><td>${E.PERSON[p][1].replace(' පුරුෂ', '')}</td><td><div class="ps-chip-row">${cell(p, 'sg', rf)}</div></td><td><div class="ps-chip-row">${cell(p, 'pl', rf)}</div></td></tr>`).join('')).join('')}
                    </tbody></table></div></details>`;
            }).join('');
            return card('📜 ආඛ්‍යාත වරනැඟිල්ල', `<p class="pv-hint">රූපයක් ස්පර්ශ කළ විට එහි සාධනය පහත පෙන්වයි. රූප: ශබ්දකෝෂ රටාව අනුව.</p>${html}`);
        }
        const gs = gendersOf(g), gen = gs.includes(ST.g) ? ST.g : gs[0];
        const decl = gen && E.declFor(g, gen);
        const row = c => {
            const f = n => decl ? decl.rows.find(r => r.kase === c)[n].map(x => x.w) : [...new Set(rows.filter(r => r.lab.nom && r.lab.kase === c && r.lab.num === n && (!gen || r.lab.gender === gen)).flatMap(r => r.forms))];
            const td = n => { const lab = `${gen || 'x'} ${c} ${n}`; return `<td><div class="ps-chip-row">${f(n).map(w => chip(w, { lab, on: isOn(w, lab) })).join('') || '—'}</div></td>`; };
            return `<tr><td>${E.CASE[c][1]}</td>${td('sg')}${td('pl')}</tr>`;
        };
        if (!rows.some(r => r.lab.nom)) return '';
        const src = decl ? `${badge(g.stem === decl.para.P ? 'book' : 'naya')} පොතේ “${esc(decl.para.item.word)}” ශබ්දය (${esc(decl.para.item.ending)}) අනුව වරනඟා ඇත.` : `${badge('dict')} පොතේ නයක් සමඟ සෘජුව නොගැළපෙන අවිධිමත් ශබ්දයකි; රූප ශබ්දකෝෂ රටාව අනුවයි.`;
        return card('📜 විභක්ති වරනැඟිල්ල', `${gs.length > 1 ? `<div class="pv-tabs">${gs.map(x => `<button type="button" class="pv-tab ${x === gen ? 'active' : ''}" data-act="gender" data-g="${x}">${E.GENDER[x]}</button>`).join('')}</div>` : ''}
            <p class="pv-hint">${src} රූපයක් ස්පර්ශ කළ විට එහි සාධනය පෙන්වයි.</p>
            <div class="table-responsive"><table class="data-table ps-decl-table pv-table"><thead><tr><th>විභක්ති</th><th>එකවචන</th><th>බහුවචන</th></tr></thead><tbody>${E.CASE_ORDER.map(row).join('')}</tbody></table></div>`);
    }

    /* ---------- එක් ප්‍රකෘතියක විග්‍රහය ---------- */
    // සමාස / තද්ධිත / කිතක පද: ප්‍රකෘතිය හා විභක්ති රූපය එකම සාධනයක් ලෙස
    const fullOf = g => (ST.cell ? null : E.fullSadhana(Object.assign({}, g, { w: ST.res.w }), g.inflected[Math.min(ST.lab, g.inflected.length - 1)]));
    function formSteps(g, bare) {
        const labs = g.inflected;
        let lab, w = ST.res.w, custom = false;
        if (ST.cell) { lab = E.parseLabel(ST.cell.lab); w = ST.cell.w; custom = true; } else lab = labs[Math.min(ST.lab, labs.length - 1)];
        if (!lab) return '';
        const r = E.sadhana(Object.assign({}, g, { w }), lab);
        const title = lab.verb ? '⚙️ ආඛ්‍යාත පද සාධනය' : '⚙️ විභක්ති පද සාධනය';
        const pick = !custom && labs.length > 1 ? `<p class="pv-hint">මේ රූපය ${labs.length} ආකාරයකට විය හැක — වාක්‍යයේ අර්ථය අනුව තෝරන්න:</p>${btns(labs.map(l => l.text), Math.min(ST.lab, labs.length - 1), 'lab')}` : '';
        const back = custom ? `<button type="button" class="pv-link" data-act="cellclear">← යෙදූ පදයට (${S(ST.res.w)})</button>` : '';
        const head = `<p class="pv-now"><strong>${S(w)}</strong> — ${esc(lab.text)}${lab.kase ? ` <small>${esc(E.CASE_SENSE[lab.kase])}</small>` : ''}</p>`;
        if (!r) return card(title, back + pick + head + '<p class="pv-warn">මෙම රූපය රූපසිද්ධියේ නයින් සාධනය කළ නොහැකි බැවින් සාධනයක් දක්වා නැත.</p>', 'pv-form');
        const like = r.like && r.level === 'naya' ? `<p class="pv-hint">${badge(r.level)} පොතේ <button type="button" class="pv-link" data-act="src" data-s="${r.src.sub}" data-n="${r.src.num}">${esc(r.like)} → ${esc(r.likeWord)}</button> සාධනය අනුවයි.${r.gana ? ` ධාතු ගණය: ${esc(r.gana)}.` : ''}${r.partial ? ' මෙය විකල්ප රූපයකි.' : ''}</p>` : `<p class="pv-hint">${badge(r.level)}</p>`;
        if (bare) return pick + head;
        return card(title, back + pick + head + like + stepsHtml(r.steps, r.final), 'pv-form');
    }
    /* ========== පද විග්‍රහයේ අංග හය (දීඝනිකාය අභිනවටීකාවේ අත්ථවණ්ණනා නය අනුව) ==========
       1 පද විභාගය, 2 පද සිද්ධිය, 3 විග්‍රහ වාක්‍යය, 4 පදාර්ථය, 5 සන්දර්භය, 6 ලක්ඛණාදි චතුෂ්කය */
    const SEC = [0, ['පද විභාගය', 'ව්‍යාකරණ තොරතුරු'], ['පද සිද්ධිය', 'පදය සෑදී ඇති ආකාරය'], ['විග්‍රහ වාක්‍යය', 'වචනාර්ථය'], ['පදාර්ථය', 'අර්ථ, අත්ථුද්ධාර, පර්යාය පද'], ['සන්දර්භය', 'යෙදෙන තැන් හා අටුවා ටීකා සාධක'], ['ලක්ඛණාදි චතුෂ්කය', 'ලක්ඛණ, රස, පච්චුපට්ඨාන, පදට්ඨාන']];
    const secHtml = (n, body) => (body ? `<details class="pv-sec" id="pvSec${n}" open><summary><span class="pv-secn">${n}</span><span class="pv-sect"><b>${SEC[n][0]}</b><small>${SEC[n][1]}</small></span></summary><div class="pv-secb">${body}</div></details>` : '');
    const ENDV = { a: 'අකාරාන්ත', 'ā': 'ආකාරාන්ත', i: 'ඉකාරාන්ත', 'ī': 'ඊකාරාන්ත', u: 'උකාරාන්ත', 'ū': 'ඌකාරාන්ත', o: 'ඔකාරාන්ත' };
    const isVerb = g => !!E.TENSE[g.r.pos], KITA = { pp: 1, prp: 1, ptp: 1 }, ABYA = { abs: 1, ger: 1, inf: 1, ind: 1 };
    // පද විභාගයේ කරුණු: [[නම, පෙළ], …] (පිටුව හා PDF දෙකටම)
    function factsOf(g) {
        const r = g.r, v = isVerb(g), base = E.basicForm(g), o = [], L = g.labels || [], root = r.root && E.root(r.root), one = L.length === 1 ? L[0] : null;
        const kind = v ? 'ආඛ්‍යාත' : r.pos === 'prefix' ? 'උපසර්ග' : r.pos === 'ind' ? 'නිපාත' : r.pos === 'sandhi' ? 'සන්ධි පදයකි (පද කිහිපයක්)' : ABYA[r.pos] ? 'කිතක (අබ්‍යය)' : 'නාම';
        const nk = E.nounKind(g), abya = E.abyaOf(g);
        if (nk) { o.push(['පද වර්ගය', nk.t]); if (nk.x) o.push([/සමාස/.test(nk.k) ? 'සමාස වර්ගය' : 'විශේෂය', nk.x]); }
        else o.push(['පද වර්ගය', `${kind}${!v && !['prefix', 'ind', 'sandhi'].includes(r.pos) ? ` — ${E.POS[r.pos] || r.pos}` : ''}`]);
        if (r.pos === 'prefix' || r.pos === 'ind') return o;
        o.push([v ? 'මූල ක්‍රියාපදය' : 'ප්‍රකෘතිය', EN() ? base : `${S(base)}  ${base}`]);
        if (!v && !ABYA[r.pos] && r.pos !== 'sandhi') { const e = /(vant|mant)$/.test(base) ? 'වන්තු / මන්තු ප්‍රත්‍යයාන්ත' : ENDV[base.slice(-1)]; if (e) o.push(['අන්තය', e]); }
        if (root) { o.push(['ධාතුව', (c => `√${S(c[0])}${c[1] ? ` (${S(c[1])})` : ''}`)(E.citeOf(r.root))]); if (E.gana(root[0])) o.push(['ගණය', `${E.gana(root[0])[2]} ගණය`]); }
        if (v) o.push(['කාරකය', /\bpass\b/.test(`${r.verb} ${r.grammar}`) ? 'කර්ම කාරක (කම්ම)' : /\bcaus/.test(`${r.verb} ${r.grammar}`) ? 'හේතු කර්තෘ (කාරිත)' : 'කර්තෘ කාරක']);
        if (nk && nk.g && (abya || !(one && one.nom))) o.push(['ලිංගය', abya ? `${nk.g} (අබ්‍යයීභාව සමාසය)` : nk.g]);
        if (abya) o.push(['විභක්තිය', 'විභත්ති සියල්ලටම “අං” (සූ. 336)']);
        else if (one && one.verb) o.push(['කාලය / විභක්තිය', E.TENSE[one.tense][1]], ['පුරුෂය', E.PERSON[one.person][1]], ['වචනය', E.NUM[one.num]], ['පදය', one.reflx ? 'අත්තනොපද' : 'පරස්සපද']);
        else if (one && one.nom) o.push(['ලිංගය', E.GENDER[one.gender] || one.gender], ['විභක්තිය', `${E.CASE[one.kase][1]}${E.CASE_SENSE[one.kase] ? ` — ${E.CASE_SENSE[one.kase]}` : ''}`], ['වචනය', E.NUM[one.num]]);
        else if (L.length) o.push([`විය හැකි රූප (${L.length})`, L.map(l => l.text).join('\n')]);
        else if (g.fixed) o.push(['මේ රූපය', r.grammar]);
        if (g.rule) o.push(['සටහන', 'ශබ්දකෝෂයේ රූප වගුවල නැති, ව්‍යාකරණ රීති අනුව හඳුනාගත් රූපයකි']);
        return o;
    }
    // කිතක විග්‍රහයකින් සාධනය හඳුනාගැනීම (වාක්‍යයේ හැඩයෙන්; සැකසහිත නම් හිස්)
    function sadhanaOf(t) {
        t = ' ' + t.toLowerCase().replace(/[^a-zāīūṅñṭḍṇḷṃ ]/g, ' ').replace(/\s+/g, ' ') + ' '; if (!/ti /.test(t) && !/naṃ \S+ $/.test(t) && !/bhāvo/.test(t)) return '';
        if (/ (etena|anena|iminā|etāya|imāya|tena|tāya)(ti)? /.test(t)) return 'කරණ සාධන';
        if (/ (ettha|etthāti|etasmiṃ|imasmiṃ|etissaṃ|etissā) /.test(t)) return 'අධිකරණ සාධන';
        if (/ (etasmā|etasmāti|imasmā) /.test(t)) return 'අපාදාන සාධන';
        if (/(īyat|iyat|iyyat|īyant|iyant|iyyant|riyat|ññat|bbhat|yhat|ccat|jjat)(i|ī|ti|īti) /.test(t)) return 'කම්ම සාධන';
        if (/(at|et|ot|āt|ant|ent|ont)īti /.test(t)) return 'කත්තු සාධන';
        if (/^ \S+naṃ \S+ $/.test(t) || /bhāvo/.test(t)) return 'භාව සාධන';
        return '';
    }
    const dl = l => (l.length ? `<dl class="pv-facts">${l.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v).replace(/\n/g, '<br>')}</dd></div>`).join('')}</dl>` : '');
    // පදුද්ධාරය: එකම අර්ථයට යෙදෙන පද (DPD) හා අභිධානප්පදීපිකා
    function synOf(g) {
        const A = ST.att; if (!A || A.error) return []; const o = new Set();
        g.senses.forEach(s => ((A.ex[s.i] || {}).syn || '').split(',').map(x => x.trim()).filter(x => /^[a-zāīūṅñṭḍṇḷṃ]+$/.test(x)).forEach(x => o.add(x))); return [...o];
    }
    function synHtml(g) {
        if (!on('dict', 'kosa')) return ''; const l = synOf(g), b = on('kosa') && ST.att && !ST.att.error ? ST.att.list.filter(x => x.layer === 'b').slice(0, 2) : []; if (!l.length && !b.length) return '';
        const mk = markOf(g); return card('🔗 පදුද්ධාරය — එකම අර්ථයට යෙදෙන පද', `${l.length ? `<div class="pv-ex">${chips(l.slice(0, 24))}</div>` : ''}${b.map(x => `<blockquote class="pv-q"><p lang="pi">${paliHtml(x.text, mk)}</p>${citeHtml(x)}</blockquote>`).join('')}`);
    }
    // චෝදනාව හා පරිහාරය, ලක්ඛණාදි චතුෂ්කය: අට්ඨකථා හා ටීකා පෙළෙන්
    const CK = [['l', 'ලක්ඛණ', 'සාමාන්‍ය හෝ ස්වභාව ලක්ෂණය'], ['r', 'රස', 'කෘත්‍යය හෝ සම්පත්තිය'], ['u', 'පච්චුපට්ඨාන', 'ඵලය හෝ වැටහෙන ආකාරය'], ['d', 'පදට්ඨාන', 'ආසන්න කාරණය']];
    const paliW = w => `<span class="pv-w" data-w="${esc(w.toLowerCase())}">${S(w.toLowerCase())}</span>`;
    const codHtml = () => { const l = ST.cod; if (!l || !l.length || !on('att', 'tik')) return ''; const mk = markOf(ST.res.analyses[ST.a]); return card('🔎 චෝදනාව හා පරිහාරය', `<p class="pv-hint">මේ පදය ගැන ග්‍රන්ථයේම නඟා විසඳන ප්‍රශ්න (ස්වයංක්‍රීයව සොයාගත්).</p>${l.map(x => `<blockquote class="pv-q"><p lang="pi">${snText(x.text, mk)}</p>${citeHtml(x.p)}</blockquote>`).join('')}`); };
    const ckHtml = () => { const l = ST.ck; if (!l || !l.length || !on('att', 'tik')) return ''; return secHtml(6, `<div class="panel-card pv-card">${l.map((x, i) => `${i === 1 ? `<details class="pv-tense"><summary>වෙනත් ග්‍රන්ථවල දැක්වෙන අයුරු (${l.length - 1})</summary>` : ''}<dl class="pv-facts pv-ck">${CK.map(([k, n, d]) => (x[k].length ? `<div><dt>${n}<small>${d}</small></dt><dd lang="pi">${x[k].map(paliW).join(' / ')}</dd></div>` : '')).join('')}</dl><blockquote class="pv-q"><p lang="pi">${snText(AT.excerpt(x.p.text, x.at, 420) || x.p.text, markOf(ST.res.analyses[ST.a]))}</p>${citeHtml(x.p)}</blockquote>`).join('')}${l.length > 1 ? '</details>' : ''}</div>`); };
    const paintCx = () => { const c = document.getElementById('padaCod'); if (c) c.innerHTML = codHtml(); const k = document.getElementById('padaCk'); if (k) k.innerHTML = ckHtml(); const n = document.getElementById('padaNav'); if (n) n.innerHTML = navHtml(); };
    async function loadCx() {
        const g = ST.res.analyses[ST.a], my = seq, id = ST.a; ST.cod = ST.ck = null; if (!AT || !g) return;
        try {
            const keys = [g.r.lemma, E.basicForm(g)], ck = await AT.catukka(keys, 3), f = await AT.find(keys), cod = await AT.codana([...f.a, ...f.t], markOf(g), 2);
            if (my !== seq || id !== ST.a) return; ST.ck = ck; ST.cod = cod;
        } catch (e) { console.error(e); return; }
        paintCx();
    }
    const navHtml = () => [1, 2, 3, 4, 5, 6].filter(n => document.getElementById('pvSec' + n)).map(n => `<button type="button" class="pv-tab" data-act="sec" data-i="${n}">${n}. ${SEC[n][0]}</button>`).join('');
    // රූපසිද්ධියේම පාඨය: පදය හා සූත්‍රය සමඟ
let SNO = null;
    const kitaNo = n => { if (!SNO) { SNO = new Map(); Object.entries(window.SuttaDatabase || {}).forEach(([k, l]) => { if (!/_sadhana$|_intro$/.test(k)) (l || []).forEach(x => { if (x.sutta_number && !SNO.has(x.sutta_number)) SNO.set(x.sutta_number, String(x.sutta_name).replace(/\[.*$/, '')); }); }); } return SNO.get(n) || `සූ. ${n}`; };
    // සමාස වර්ගය: පොත අනුව; නැත්නම් ශබ්දකෝෂය
    const smType = g => { const s = g.stemSteps.find(x => x.kind === 'samasa' && x.type); return s ? s.type : E.samasaName(g.r.ctype); };
    const bookKitaHtml = b => `<blockquote class="pv-q pv-exact"><p lang="pi">${paliHtml(E.toRoman(b.t), w => w === E.toRoman(b.w))}</p><cite>පදරූපසිද්ධිය · ${esc(kitaNo(b.n))}</cite></blockquote>`;
    function sectionsHtml(r, g) {
        const x = g.r, nip = x.pos === 'ind' || x.pos === 'prefix';
        const s1 = on('gram') ? card(`🏷 ${esc(ST.res.si)}`, dl(factsOf(g)) + (x.root && E.root(x.root) ? '<div id="padaDhatu"></div>' : '')) : '';
        const full = on('sadh') ? fullOf(g) : null;
        const steps = !on('sadh') ? '' : g.stemSteps.map(s => card(`${{ samasa: '🧩', sandhi: '🔗', kitaka: '🌱', taddhita: '🌿' }[s.kind]} ${esc(s.title)}`, `<p class="pv-hint">${badge(s.level)} ${s.kind === 'sandhi' ? '' : !s.steps.length ? 'පොතේ පාඨය පමණි; පියවරෙන් පියවර සාධනයක් මෙහි නැත' : s.level === 'book' ? 'පොතේ සාධනයේ පියවර එසේම' : s.gen ? genHint(s) : s.level === 'naya' ? VIGGEN[s.vigSanna] || (s.vigSanna ? `සූත්‍රය රූපසිද්ධියෙන්, ${VIGSRC[s.vigSanna]}; පියවර ඒ අනුව පෙළගස්වා ඇත` : 'සූත්‍රය හා විග්‍රහය රූපසිද්ධියෙනි; පියවර ඒ අනුව පෙළගස්වා ඇත') : ''}</p>${s.kind === 'sandhi' ? partsHtml(s.parts) : ''}${s.differ ? `<p class="pv-hint">ශබ්දකෝෂයේ (DPD) මෙය “${esc(s.differ)}” ලෙස ඇතත්, මෙහි ගත්තේ රූපසිද්ධියේ වර්ගයයි.</p>` : ''}${(s.books || []).map(bookKitaHtml).join('')}${full && full.stem === s ? (full.abya ? `<p class="pv-now"><strong>${S(ST.res.w)}</strong> — අබ්‍යයීභාව · නපුංසකලිඞ්ග <small>(අකාරාන්ත අබ්‍යයීභාවයෙන් පර විභත්තිවලට අං ආදේශ වේ)</small></p>` : formSteps(g, true)) + stepsHtml(full.steps, full.final) : s.steps.length ? stepsHtml(s.steps, s.final) : ''}`, full && full.stem === s ? 'pv-form' : '')).join('');
        const s2 = steps + (on('sadh') ? pbHtml(pbSadh(g)) : '') + (r.book.length && on('sadh') ? bookHtml(r.book) : '') + ((on('sadh') || ST.cell) && !full ? formSteps(g) : '') + (on('table') ? tableHtml(g) : '');
        const ty = x.ctype ? `<p class="pv-now">සමාසය: <b>${esc(smType(g))}</b></p>` : x.deriv === 'taddhita' ? '<p class="pv-now">තද්ධිත පදයකි</p>' : '';
        const s3 = nip || isVerb(g) || g.pat < 0 && x.pos !== 'sandhi' || !on('vig') ? '' : card('✍️ පාළි විග්‍රහය', x.pos === 'sandhi' ? '<p class="pv-hint">සන්ධි පදයක් බැවින් විග්‍රහ වාක්‍යයක් නැත. එක් එක් පදයේ විග්‍රහය එම පදය ස්පර්ශ කර බලන්න.</p>' : `${ty}<div id="padaVig">${vigHtml(g)}</div>`);
        const s4 = `<div id="padaSum">${sumCard(g)}</div><div id="padaMean">${udHtml()}</div><div class="pv-bjtbox pv-bjtalone"></div>` + (on('dict') && dictHtml(g) ? card('📖 ශබ්දකෝෂවල සම්පූර්ණ පාඨය', dictHtml(g)) : '') + `<div id="padaSyn">${synHtml(g)}</div><div id="padaAp">${apHtml()}</div><div id="padaPg">${pgHtml()}</div><div id="padaAbh"></div><div id="padaKosa"></div><div id="padaSn"></div>${on('dict') && E.dpdMeanings && g.senses.length ? card('📖 DPD අර්ථ', dpdHtml(g)) : ''}`;
        const s5 = `<div id="padaAtuwa"></div>${attCard()}<div id="padaCod"></div>${card('🧩 වාක්‍යයේ අනෙක් පද සමඟ සම්බන්ධය', '<p class="pv-hint">පදයක කාරක සම්බන්ධය හා එතැනට ගැළපෙන අර්ථය තීරණය වන්නේ වාක්‍යයෙනි. වාක්‍යය දුන් විට අන්වය, පද සම්බන්ධය හා සන්නය ලැබේ.</p><button type="button" class="pv-open" data-act="tosent">වාක්‍යයක් දී බලන්න ›</button>')}`;
        return `<div class="panel-card pv-card pv-navcard"><div class="pv-tabs" id="padaNav" aria-label="විග්‍රහයේ අංග"></div></div>${secHtml(1, s1)}${secHtml(2, s2)}${secHtml(3, s3)}${secHtml(4, s4)}${secHtml(5, on('pali', 'att', 'tik', 'kosa', 'sadd') ? s5 : '')}<div id="padaCk">${ckHtml()}</div>`;
    }
    function analysisHtml(g) { return sectionsHtml(ST.res, g); }
    function partsHtml(parts, info) {
        return `<div class="pv-parts">${parts.map(p => {
            const gs = info && info[p];
            return `<button type="button" class="pv-part" data-act="go" data-q="${esc(p)}"><b>${S(p)}</b>${gs && gs[0] ? `<small>${esc(posOf(gs[0]))}</small><span>${esc(partMeaning(gs[0]))}</span>` : ''}<i>විග්‍රහය ›</i></button>`;
        }).join('<span class="pv-plus">+</span>')}</div>`;
    }

    /* ---------- පිටුව ---------- */
    function bookHtml(list) {
        const sel = list[Math.min(ST.b, list.length - 1)], d = sel.d, it = sel.item;
        const label = h => esc(h.kind === 'sadhana' ? [h.item.word, h.d.vibhatti, h.d.vacana].filter(Boolean).join(' · ') : `${h.num}. ${String(h.item.sutta_name || '').replace(/^\s*\d+\.\s*/, '').replace(/\[.*$/, '')}`);
        return card(`📗 ග්‍රන්ථයේ ඇති සාධනය`, `<p class="pv-hint">${badge('book')} මේ පදය ඇප් එකේ ග්‍රන්ථ සාධනවල ${list.length} තැනක ඇත.</p>
            ${list.length > 1 ? btns(list.slice(0, 12).map(label), Math.min(ST.b, list.length - 1), 'book') : `<p class="pv-now">${label(sel)}</p>`}
            ${it.meaning && sel.kind === 'sadhana' ? `<p class="pv-now si-only"><small>${esc(it.word)} — ${esc(String(it.meaning).replace(/<[^>]*>/g, ''))}</small></p>` : ''}
            ${stepsHtml(bookSteps(sel), d.final_result || d.word)}
            ${sel.sub ? `<button type="button" class="pv-open" data-act="openbook">ග්‍රන්ථ පිටුව විවෘත කරන්න ›</button>` : ''}`, 'pv-book');
    }
    // පදය ධාතුවක් ලෙස: ව්‍යාකරණ සද්දසින්ධු හා ශබ්දකෝෂය අනුව
    function dhatuCard(r) {
        const d = r.dhatu;
        return card(`🌱 ධාතුවකි: √${S(r.w)}`, `<p class="pv-hint">“${esc(r.si)}” යනු විභත්ති ගත් පදයක් නොව, පද සෑදෙන ධාතුවකි.</p>${d.roots.map(x => `<p>${x.pali ? `<b lang="pi">${S(x.pali)}</b> — ` : ''}<span lang="en">${esc(x.en)}</span> <small>(${esc((E.gana(x.gana) || [])[2] || '')} ගණය)</small></p>`).join('')}`);
    }
    function resultHtml() {
        const r = ST.res;
        if (!r) return '';
        if (r.error) return `<div class="panel-card pv-card"><p class="pv-warn">දත්ත පූරණය කිරීමට නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.</p></div>`;
        if (r.empty) return `<div class="panel-card pv-card"><p class="pv-warn">පාළි පදයක් සිංහල හෝ Roman අකුරින් ලියන්න.</p></div>`;
        const g = r.analyses[ST.a], sp = r.splits[ST.sp];
        const lead = r.dhatu ? 'ධාතුව' : !g && sp ? sp.parts.map(S).join(' + ') : '';
        let h = `<div class="panel-card pv-card pv-head"><div class="pv-word">${esc(r.si)}</div><div class="pv-roman" lang="pi-Latn">${esc(r.w)}</div>${lead ? `<div class="pv-lead">${esc(lead)}</div>` : ''}</div>`;
        h += '<div id="padaSim"></div>';
        if (r.analyses.length > 1) h += `<div class="panel-card pv-card" id="padaPick">${pickHtml(r)}</div>`;
        if (r.found || r.splits.length || r.guesses.length || r.dhatu) h += pdfCard();
        const book = r.book.length && !r.analyses.length ? bookHtml(r.book) : '';
        h += book;
        if (r.analyses.length) {
            h += analysisHtml(g);
        }
        if (r.dhatu) h += dhatuCard(r);
        if (!r.analyses.length && !r.splits.length) h += '<div id="padaViv"></div><div id="padaSn"></div><div id="padaAtuwa"></div><div class="pv-bjtbox pv-bjtalone"></div>';
        if (r.abh && r.abh.length) h += abhUnknown(r.abh);
        if (r.rupa && r.rupa.length) h += card('📗 රූපසිද්ධියේ මේ පදය', r.rupa.map(b => `<p class="pv-hint">${badge('book')} ${b.k === 'S' ? 'සමාස' : 'තද්ධිත'} උදාහරණයකි; ශබ්දකෝෂයේ නැත.</p>${b.v ? `<p>විග්‍රහය: <b lang="pi">${esc(b.v)}</b></p>` : ''}${bookKitaHtml(b)}`).join(''));
        const lost = r.error ? [] : pbLost(r); if (lost.length) h += pbHtml(lost, 1);
        if (r.splits.length) {
            const T = { sandhi: 'සන්ධි පදයක් ලෙස', samasa: 'සමාස පදයක් ලෙස', upa: 'උපසග්ග සහිත පදයක් ලෙස' };
            const s2 = card('🔗 විසන්ධිය / පද බෙදීම', `<p class="pv-hint">${badge('naya')} මේ පදය ශබ්දකෝෂයේ තනි පදයක් ලෙස නැත. සන්ධි සූත්‍ර අනුව, සියලු කොටස් ශබ්දකෝෂගත වන ලෙස බෙදා ඇත.${r.splits.length > 1 ? ' බෙදීම් කිහිපයක් විය හැකි බැවින් වාක්‍යාර්ථය අනුව තෝරන්න:' : ''}</p>
                ${r.splits.length > 1 ? btns(r.splits.map(x => x.parts.map(S).join(' + ')), ST.sp, 'split') : ''}
                ${sp.hand ? `<p class="pv-warn">${sp.hand === 2 ? '✅ පරිශීලකයා තහවුරු කළ බෙදීමකි.' : '🤖 AI බෙදීමකි; මූලාශ්‍රවලින් තවම තහවුරු කර නැත. අඩුපාඩුවක් දුටුවොත් පසුව නිවැරදි කෙරේ.'}</p>${sp.note ? `<p class="pv-hint">${esc(sp.note)}</p>` : ''}` : ''}${spMeanHtml(r, sp)}<p class="pv-now">${T[sp.type]}</p>${partsHtml(sp.parts, r.partInfo)}${splitSteps(sp, r)}`);
            const s4 = sp.parts.map(p => { const x = r.partInfo[p] && r.partInfo[p][0]; return x ? card(`▫️ ${S(p)}`, `<p class="pv-now">${esc(posOf(x))}${x.inflected.length ? ' — ' + x.inflected.slice(0, 3).map(l => esc(l.text)).join(' / ') : ''}</p><div class="pv-partviv" data-p="${esc(p)}">${sumHtml(x)}</div>${on('dict') ? dictHtml(x) + dpdHtml(x) : ''}${r.partInfo[p].length > 1 ? `<p class="pv-hint">වෙනත් අර්ථ:</p><div class="pv-means">${r.partInfo[p].slice(1, 5).map(y => `<div class="pv-mean">${meanRow(y)}</div>`).join('')}</div>` : ''}<button type="button" class="pv-link" data-act="go" data-q="${esc(p)}">“${S(p)}” සම්පූර්ණ විග්‍රහය ›</button>`, 'pv-mini') : ''; }).join('');
            if (g) h += s2 + s4; else h += secHtml(2, s2) + secHtml(4, s4 + '<div id="padaKosa"></div><div id="padaSn"></div>') + secHtml(5, '<div class="pv-bjtbox pv-bjtalone"></div><div id="padaAtuwa"></div>' + attCard());
        }
        if (!r.analyses.length && !r.splits.length && !r.error) h += '<div id="padaKosa"></div>' + attCard();
        const dictHit = !r.analyses.length && PS && on('dict') ? PS.find([r.w]) : [];
        if (dictHit.length) h += card('📖 සිංහල ශබ්දකෝෂවල අර්ථය', dictRows(dictHit));
        if (r.guesses.length) {
            h += '<div id="padaGuess">' + card('⚠️ අනුමාන විග්‍රහය', `<p class="pv-warn">“${esc(r.si)}” පදය ${r.rupa && r.rupa.length ? 'ශබ්දකෝෂයේ නැත (රූපසිද්ධියේ පාඨය ඉහත ඇත)' : 'ග්‍රන්ථ සාධනවල හෝ ශබ්දකෝෂයේ නැත'}; දන්නා කොටස්වලට බෙදීමටද නොහැකි විය. එබැවින් <b>තේරුම දැක්විය නොහැක.</b> අවසාන අකුරු පොතේ වරනැඟිලි සමඟ සසඳා විය හැකි ව්‍යාකරණය පමණක් පහත දක්වා ඇත. අක්ෂර වින්‍යාසයද පරීක්ෂා කරන්න.</p>
                ${r.guesses.map(x => `<details class="pv-tense"><summary>${badge('guess')} ප්‍රකෘතිය “${S(x.stem)}” (${E.GENDER[x.gender]}) නම්: ${x.labels.map(l => esc(l.text)).join(' / ')}</summary>${stepsHtml(x.steps.steps, x.steps.final)}</details>`).join('')}`) + '</div>';
        } else if (!lost.length && !r.found && !r.splits.length && !r.dhatu && !dictHit.length) h += `<div class="panel-card pv-card"><p class="pv-warn">“${esc(r.si)}” හඳුනාගත නොහැකි විය. අක්ෂර වින්‍යාසය පරීක්ෂා කරන්න.</p></div>`;
        return h + `<div class="panel-card pv-card pv-legend"><h3 class="section-heading">ℹ️ විශ්වාසනීයත්වය</h3>
            <ul>${['book', 'naya', 'dict', 'guess'].map(l => `<li>${badge(l)} ${LEVEL[l][2]}.</li>`).join('')}</ul>
            <p>සිංහල අර්ථ: <b>පාලි-සිංහල අකාරාදිය</b> (පොල්වත්තේ බුද්ධදත්ත හිමි), <b>පාලි-සිංහල ශබ්දකෝෂය</b> (මඩිතියවෙල සිරි සුමඞ්ගල හිමි) — <a href="https://github.com/pnfo/pali-sinhala-dictionary" target="_blank" rel="noopener noreferrer">pnfo</a>, <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-ND 4.0</a>. තේරුම් හා නිරුක්ති: <a href="https://digitalpalidictionary.github.io/" target="_blank" rel="noopener noreferrer">Digital Pāḷi Dictionary</a> © Bodhirasa Bhikkhu (<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a>). දත්ත මේ ඇප් එකට ගැළපෙන සේ සකස් කර ඇත. පෙළ, අට්ඨකථා, ටීකා, අභිධානප්පදීපිකා හා සද්දනීති පාඨ: ඡට්ඨසඞ්ගායනා සංස්කරණය © <a href="https://tipitaka.org/" target="_blank" rel="noopener noreferrer">Vipassana Research Institute</a> (වාණිජ නොවන භාවිතය සඳහා). සිංහල පරිවර්තනය: බුද්ධ ජයන්ති ත්‍රිපිටකය © <a href="https://tipitaka.lk/" target="_blank" rel="noopener noreferrer">tipitaka.lk</a> (<a href="https://creativecommons.org/licenses/by-nd/4.0/" target="_blank" rel="noopener noreferrer">CC BY-ND 4.0</a>). තිපිටක පාළි-මියන්මා අභිධානය (ගොනුවක් ඇතුළත් කළ විට පමණි): <a href="https://pm12e.pali.tools/" target="_blank" rel="noopener noreferrer">PM12E ව්‍යාපෘතිය</a> (Tipiṭaka Pāḷi Reader හි PEU). ධාතු අර්ථ හා පාරිභාෂික පද: <b>ව්‍යාකරණ සද්දසින්ධු</b> — විදුරුපොල පියතිස්ස මහානායක ස්ථවිරයන් වහන්සේ. <span class="pv-ok">✓</span> තහවුරු කළ සිංහල තේරුම්; <span class="pv-un">නොතහවුරු</span> තහවුරු නොකළ පරිවර්තන.</p></div>`;
    }
    /* සම්පූර්ණ පදයේ අර්ථය: මූලාශ්‍රයෙන්, AI සකස් කළේ, නැත්නම් කොටස්වල අර්ථ එකතු කළ දළ අර්ථය */
    const ENC = { eva: 'ම', yeva: 'ම', api: 'ද', pi: 'ද', iti: 'යැයි', ti: 'යැයි', iva: 'මෙන්', va: 'මෙන්', ca: 'ද', 'vā': 'හෝ', na: 'නො', no: 'නො', hi: 'ඒකාන්තයෙන්', kho: 'වනාහි', 'ahaṃ': 'මම', 'ayaṃ': 'මේ', 'idaṃ': 'මෙය', 'etaṃ': 'එය', iha: 'මෙහි', idha: 'මෙහි', atthi: 'ඇත', asmi: 'වෙමි', amhi: 'වෙමි' };
    const ENC_EN = { eva: 'indeed', yeva: 'indeed', api: 'also', pi: 'also', iti: 'thus', ti: 'thus', iva: 'like', va: 'like', ca: 'and', 'vā': 'or', na: 'not', no: 'not', hi: 'for, indeed', kho: 'indeed', 'ahaṃ': 'I', 'ayaṃ': 'this', 'idaṃ': 'this', 'etaṃ': 'that', iha: 'here', idha: 'here', atthi: 'is', asmi: 'am', amhi: 'am' };
    const CASEMARK_EN = { instr: 'by, with', dat: 'to, for', abl: 'from', gen: 'of', loc: 'in, on' };
    const CASEMARK = { instr: 'විසින් / කරණකොට', dat: '…ට', abl: '…ගෙන්', gen: '…ගේ', loc: '…හි' };
    function spMean(r, sp) {
        if (sp.mean && !EN()) return { t: sp.mean, by: sp.meanAi ? '🤖 AI සකස් කළ අර්ථයකි; සසඳා බලන්න. බෙදීම: පාලි භාෂාවතරණය II අභ්‍යාස' : 'පාලි භාෂාවතරණය II අභ්‍යාස' };
        const l = sp.parts.map((p, i) => {
            if (ENC[p]) return (EN() ? ENC_EN : ENC)[p]; const g = r.partInfo[p] && r.partInfo[p][0]; if (!g) return '';
            const m = EN() ? meanings(g).en.concat('')[0] : [...dictSi(dictOf(g)), pbSi(g), attSi(g), dpdSi(g)].map(x => x.map(y => y.replace(/\s*\([^)]*\)/g, '').trim()).find(Boolean)).find(Boolean), lab = g.inflected[0], c = (sp.type !== 'samasa' || i === sp.parts.length - 1) && lab && !lab.verb && (EN() ? CASEMARK_EN : CASEMARK)[lab.kase];
            return m ? m + (c ? ` (${c})` : '') : '';
        });
        return l.every(Boolean) ? { t: l.join(' + '), by: 'දළ අර්ථය: කොටස්වල පළමු අර්ථ ස්වයංක්‍රීයව එක් කළේ; වාක්‍යයට අනුව සකසා ගන්න', rough: 1 } : null;
    }
    const splitSteps = (sp, r) => { const d = E.splitSadhana(sp, r.partInfo, r.w); return d ? `<p class="pv-now"><b>${esc(d.stem.title)}</b></p><p class="pv-hint">${badge(d.stem.level)} ${esc(d.stem.level === 'book' ? 'පොතේ සාධනයේ පියවර එසේම' : d.stem.gen ? genHint(d.stem) : VIGGEN[d.stem.vigSanna] || 'සූත්‍රය හා විග්‍රහය රූපසිද්ධියෙනි; පියවර ඒ අනුව පෙළගස්වා ඇත')}</p><p class="pv-now"><strong>${S(r.w)}</strong> — ${esc(d.lab.text)}</p>${stepsHtml(d.steps, d.final)}` : stepsHtml(sp.steps, sp.final); };
    const spMeanHtml = (r, sp) => { const m = spMean(r, sp); return m ? `<div class="pv-mean pv-whole"><span class="pv-hint">⭐ සම්පූර්ණ පදයේ අර්ථය</span><p><b>${S(r.w)}</b> — <strong>${esc(m.t)}</strong></p><small>${esc(m.by)}</small></div>` : ''; };
    /* ---------- PDF ලෙස බෙදාගැනීම ---------- */
    const paliText = t => String(t).replace(/‘‘/g, '“').replace(/’’/g, '”').replace(PALI, w => S(w.replace(/[’'`]/g, '').toLowerCase()));
    const citeText = x => { const d = document.createElement('div'); d.innerHTML = citeHtml(x); return d.textContent; };
    const formulaRuns = f => String(f).split(/(~[^~]+~)/).filter(Boolean).map(x => x[0] === '~' && x.length > 1 ? [x.replace(/~/g, ''), 'xb'] : [x.replace(/→/g, ' → ').replace(/ +/g, ' '), 'b']);
    function ruleText(rule, note) {
        const t = String(rule || '').split(' / ').map(alt => alt.split(/(?<=\.)\s+(?=[^(]|$)/).map(x => { const h = ruleIndex().get(rnorm(x.replace(/\(.*?\)/g, ''))); return (h ? h.n + '. ' : '') + x; }).join(' ')).join(' හෝ ');
        return [t, note ? [(t ? '\n' : '') + note, 'm'] : ''];
    }
    function pdfModel(want) {
        const r = ST.res, g = r.analyses[ST.a], A = ST.att && !ST.att.error ? ST.att : { list: [], ex: {}, kosa: [], dhatu: [], abh: [] }, B = [];
        const H = (t, rk) => B.push({ t: 'h', text: t, rk, top: 1 }), P = (...runs) => B.push({ t: 'p', runs });
        const steps = (ss, final) => { E.displaySteps(ss, final).forEach((s, i, all) => { const h = partLabel(all, i); if (h) B.push({ t: 'note', runs: [[h, 'b']] }); B.push({ t: 'step', no: String(i + 1), runs: formulaRuns(bare(s, all[i - 1])), rule: ruleText(s.rule, s.note) }); const vn = vibhattiNote(all, i); if (vn) B.push({ t: 'note', runs: `(${i + 1}) ${vn}` }); }); B.push({ t: 'result', text: final }); };
        const lv = l => `[${LEVEL[l][1]}] ${LEVEL[l][2]}.`, sp = !g && r.splits[ST.sp];
        if (r.analyses.length > 1 && on('dict')) {
            H('මේ රූපයට විය හැකි පද', 41);
            r.analyses.forEach((x, i) => { const m = meanings(x); B.push({ t: 'li', no: `${i + 1}.`, runs: [[S(E.basicForm(x)), 'b'], [`  ${posOf(x)}${i === ST.a ? '  ← පහත විග්‍රහය' : ''}`, 'm'], m.si.length && !EN() ? `\n${few(m.si, 10)}` : '', m.en.length ? [`\n${few(m.en, 8)}`, 'm'] : ''] }); });
        }
        if (want.att && ST.at && (ST.at.a.length && on('att') || ST.at.t.length && on('tik'))) {
            H('අට්ඨකථා හා ටීකා — පදය විවරණය කළ තැන්', 54);
            [...(on('att') ? ST.at.a.slice(0, 2) : []), ...(on('tik') ? ST.at.t.slice(0, 2) : [])].map(i => ST.at.p.get(i)).filter(Boolean).forEach(x => B.push({ t: 'quote', runs: paliText((ST.atOpen.has(x.i) ? x.text : focusText(x.text, atMark()) || x.text).replace(/\*\*/g, '')), cite: citeText(x) }));
        }
        const snp = (i, b) => { const p = SN.para(i); B.push({ t: 'quote', runs: b ? [[paliText(p.text.replace(/\*\*/g, '')), 'b']] : paliText(p.text.replace(/\*\*/g, '')), cite: `${p.book} · පි. ${p.page}` }); };
        if (r.rupa && r.rupa.length) { H('රූපසිද්ධියේ මේ පදය', 12); r.rupa.forEach(b => { if (b.v) P('විග්‍රහය: ', [b.v, 'b']); B.push({ t: 'quote', runs: b.t, cite: `පදරූපසිද්ධිය · ${kitaNo(b.n)}` }); }); }
        if (r.dhatu) {
            H('ධාතු අර්ථය', 11); r.dhatu.roots.forEach(x => P([x.pali ? S(x.pali) : '', 'b'], [`  ${x.en} (${(E.gana(x.gana) || [])[2] || ''} ගණය)`, 'm']));
            r.dhatu.kosa.forEach(e => P([`${e.h} — ${e.pali}`, 'b'], ` — ${KP(e.si)}`, [e.forms.length ? `\nරූප: ${e.forms.slice(0, 14).join(', ')}  (ව්‍යාකරණ සද්දසින්ධු)` : '  (ව්‍යාකරණ සද්දසින්ධු)', 'm']));
        }
        if (on('kosa') && want.mean && apList(g).length) {
            H('අභිධානප්පදීපිකාව අනුව', 47); const c = t => paliText(t.replace(/\*\*/g, ''));
            apList(g).slice(0, 2).forEach(x => { B.push({ t: 'quote', runs: x.text.split('\n').map(c).join('\n'), cite: `අභිධානප්පදීපිකා · ගාථා ${x.no}` }); x.t.slice(0, 2).forEach(t => B.push({ t: 'quote', runs: c(t.cut || t.text), cite: `අභිධානප්පදීපිකාටීකා · ගාථා ${x.no}` })); });
        }
        if (want.mean && pgGet() && on('kosa')) {
            const d = pgGet(), t0 = t => t.replace(/\*\*|\[\d+\]/g, ''), cut = t => (t.length > 700 ? t.slice(0, t.lastIndexOf(' ', 700)) + ' …' : t);
            if (d.suci.length || d.voc.length) { H('අභිධානප්පදීපිකාසූචිය අනුව', 47.2); d.voc.slice(0, 4).forEach(x => P([x.word, 'b'], x.linga ? [`  (${x.linga})`, 'm'] : '', ` — ${KP(x.si)}`)); d.suci.slice(0, 3).forEach(x => B.push({ t: 'quote', runs: cut(t0(x.text)), cite: 'අභිධානප්පදීපිකාසූචිය (වස්කඩුවේ සුභූති හිමි, 1893)' })); }
            if (d.nip.length) { H('නිපාතරතනාකරය අනුව', 47.3); d.nip.forEach(x => B.push({ t: 'quote', runs: cut(t0(x.text)), cite: `නිපාතරතනාකරය · “${x.title}”` })); }
        }
        if (on('sadd') && ST.sn && (want.mean || want.att) && dtSome(ST.sn.dt)) {
            H('ධාත්වත්ථවණ්ණනාව හා ධාතුපාඨය අනුව', 47.5); const d = ST.sn.dt, cut = t => (t.length > 700 ? t.slice(0, t.lastIndexOf(' ', 700)) + ' …' : t);
            [...d.v.slice(0, 3), ...d.d.slice(0, 2)].forEach(x => { P([`${x.roots.join(' · ')} — ${x.artha}`, 'b'], x.si ? ` — ${x.si}` : '', [x.ganaName ? `  (${x.ganaName} ගණය)` : '', 'm']); if (x.text) B.push({ t: 'quote', runs: cut(x.text), cite: `${DT.NAME} · අංක ${x.no}` }); });
            d.p.forEach(x => P([`${x.roots.map(r => '√' + r).join(' ')} — ${x.artha}`, 'b'], x.si ? ` — ${x.si}` : '', [`  (${x.ganaName}) — ${DT.PNAME}, අංක ${x.no}`, 'm']));
        }
        if (on('sadd') && ST.sn && (want.mean || want.att) && (ST.sn.dh.length || ST.sn.men.length)) {
            H('සද්දනීතිය අනුව', 48);
            ST.sn.dh.forEach(x => { P([`${x.roots.map(S).join(' · ')} — ${S(x.artha)}`, 'b'], x.si ? ` — ${x.si}` : '', [`  (${x.ganaName} ගණය)`, 'm']); for (let i = 0; i < Math.min(x.n, 3); i++) snp(x.at + i); });
            ST.sn.men.filter(i => !ST.sn.dh.some(d => i >= d.at && i < d.at + d.n)).slice(0, 3).forEach(i => snp(i));
        }
        if (on('pali') && ST.bjt && ST.bjt.defx && ST.bjt.defx.length) {
            H('ත්‍රිපිටකයේම දැක්වෙන අර්ථය', 42); const c = t => t.replace(/\*\*|__|\$\$|\{[^}]*\}/g, '');
            ST.bjt.defx[0].forEach(e => B.push({ t: 'quote', runs: [[c(e.pali), 'b'], `\n${KP(c(e.sinh))}`], cite: `${e.path.join(' › ')} · පි. ${e.page} — © tipitaka.lk, CC BY-ND 4.0` }));
        }
        if (on('pali') && ST.bjt && ST.bjt.words.length) {
            H('බුද්ධ ජයන්ති පරිවර්තනයේ යෙදූ වචන', 43); P([KP(ST.bjt.words.join(' · ')), 'b'], ['  (ස්වයංක්‍රීයව සොයාගත්)', 'm']);
            (ST.bjt.ex || []).forEach(e => { const c = t => t.replace(/\*\*|__|\$\$|\{[^}]*\}/g, ''); B.push({ t: 'quote', runs: [[c(e.pali), 'b'], `\n${KP(c(e.sinh))}`], cite: `${e.path.join(' › ')} · පි. ${e.page} — © tipitaka.lk, CC BY-ND 4.0` }); });
        }
        if (g && on('att', 'tik') && ST.mg && !ST.mg.error) {
            const c = comPicks();
            if (c.attha.length || c.a.length || c.t.length) H('අත්ථුද්ධාරය — පදයට ලැබෙන විවිධ අර්ථ', 41);
            c.attha.forEach(([k, l]) => { P([S(k), 'b'], ['  ශබ්දය යෙදෙන අර්ථ', 'm']); l.forEach(([p, si], i) => B.push({ t: 'li', no: `${i + 1}.`, runs: [[S(p), 'b'], ` — ${KP(si)}`] })); });
            [...c.a, ...c.t].forEach(x => B.push({ t: 'quote', runs: paliText(x.text), cite: `${x.book}${x.num ? ' · § ' + x.num : ''}${x.page ? ' · පි. ' + x.page : ''}${x.vol > 1 ? ` (කාණ්ඩ ${x.vol})` : ''}` }));
        }
        const dictPdf = l => PS && PS.SRC.forEach(s => l.filter(e => e.src === s).forEach(e => B.push({ t: 'li', no: '•', runs: [[e.head + '  ', 'b'], ...PS.runs(e).map(([t, k]) => (k ? [t + ' ', 'm'] : t)), [`\n${s.name} — ${s.by}${e.page ? `, පි. ${e.page}` : ''}`, 'm']] })));
        const senses = (list, max) => list.slice(0, max).forEach((s, i) => {
            B.push({ t: 'li', no: `${i + 1}.`, runs: [[EN() ? '' : tidy(s.si), 'b'], EN() ? '' : s.si ? [s.siOk ? '  ✓' : '  (නොතහවුරු)', 'm'] : '', [`${s.si && !EN() ? '\n' : ''}${s.en}`, EN() ? '' : 'm']] });
            const x = A.ex[s.i]; if (!x) return;
            if (on('att', 'tik')) comLines(x.com).slice(0, 2).forEach(m => B.push({ t: 'inner', runs: [['අටුවා: ', 'm'], paliText(m[2]), m[1] ? [` (${refName(m[1])})`, 'm'] : ''] }));
            if (x.syn) B.push({ t: 'inner', runs: [['සමාන පද: ', 'm'], paliText(x.syn)] });
        });
        if (g && on('dict', 'gram', 'vig')) {
            const facts = (l, t, rk) => { if (!l.length) return; H(t, rk); l.forEach(([k, v]) => B.push({ t: 'kv', key: k, runs: [[v, k === 'ප්‍රකෘතිය' ? 'b' : '']] })); };
            if (on('gram')) { facts(factsOf(g), '', 10); const own = A.dhatu.filter(e => e.own), d = own.length ? own : A.dhatu.slice(0, 1); d.forEach(e => B.push({ t: 'kv', key: 'ධාතු අර්ථය', runs: [[`${e.pali} — ${KP(e.si)}`, 'b'], [`${e.forms.length ? `. රූප: ${e.forms.slice(0, 10).join(', ')}` : ''} (ව්‍යාකරණ සද්දසින්ධු)`, 'm']] })); }
            if (vivOf(g).length) { H('අට්ඨකථා හා ටීකා අනුව අර්ථය', 40); if (attSi(g).length && !EN()) P([attSi(g).join(' · '), 'b']); vivOf(g).slice(0, 5).forEach(x => B.push({ t: 'quote', runs: [[S(x.head), 'b'], ` — ${paliText(x.text)}`], cite: x.src ? citeText(x.src) : 'අට්ඨකථා · ටීකා' })); }
            if (on('dict')) { if (dictOf(g).length && !EN()) { H('ශබ්දකෝෂවල අර්ථ', 45); dictPdf(dictOf(g)); } if (E.dpdMeanings && g.senses.length) { H('Digital Pāḷi Dictionary (DPD) අර්ථ', 49); P(['Bodhirasa Bhikkhu', 'm']); senses(g.senses, 99); } const ai = EN() ? [] : aiSources(g, siSources(g, 1)); if (ai.length) { H('AI මගින් සකස් කළ අර්ථ', 46); ai.forEach(([n, by, x]) => P([x.join(' · '), 'b'], [`\n${n} — ${by}`, 'm'])); } const sy = synOf(g); if (sy.length) { H('පදුද්ධාරය — එකම අර්ථයට යෙදෙන පද', 47); P(sy.slice(0, 30).map(S).join(', ')); } }
            const vg = [], bk = E.bookViggaha(g); if (on('vig') && g.pat >= 0 && !E.TENSE[g.r.pos]) {
                if (bk) vg.push([`${bk.text} = ${bk.word}`, 'ග්‍රන්ථ සාධනය']);
                A.kosa.filter(e => e.type === 'pada').forEach(e => e.vig.forEach(v => vg.push([paliText(E.toRoman(v.text)), `ව්‍යාකරණ සද්දසින්ධු · (${v.note})`])));
                A.list.filter(x => x.kind === 'w').slice(0, 6).forEach(x => vg.push([paliText(x.text), citeText(x)]));
                if (!vg.length) (A.abh || []).forEach(e => e.vig.slice(0, 4).forEach(v => vg.push([paliText(v[0]), `තිපිටක පාළි-මියන්මා අභිධානය${v[1] ? ' · ' + v[1] : ''}`])));
                if (!vg.length) { const n = E.viggahaNaya(g); if (n) vg.push([paliText(n.text), 'පොතේ විග්‍රහ නයින් සකස් කළේ; ග්‍රන්ථයකින් උපුටාගත් එකක් නොවේ']); }
            }
            if (vg.length) { H('', 30); if (g.r.ctype) P('සමාසය: ', [smType(g), 'b']); vg.forEach(v => { const sd = g.r.deriv === 'kita' || KITA[g.r.pos] ? sadhanaOf(E.toRoman(v[0])) : ''; B.push({ t: 'quote', runs: [[v[0], 'b'], sd ? [`   — ${sd}`, 'm'] : ''], cite: v[1] }); }); }
        }
        if (sp) {
            H('විසන්ධිය / පද බෙදීම', 21); B.push({ t: 'note', runs: lv('naya') }); steps(sp.steps, sp.final);
            if (want.mean) sp.parts.forEach(p => { const x = r.partInfo[p] && r.partInfo[p][0]; if (!x) return; B.push({ t: 'sub', text: S(p) }); P(posOf(x), x.inflected.length ? [` — ${x.inflected.slice(0, 3).map(l => l.text).join(' / ')}`, 'm'] : ''); if (E.dpdMeanings) senses(x.senses, 3); else { const m = meanings(x).si; if (m.length && !EN()) P([few(m, 8), 'b']); } });
        }
        const abs = g ? A.abh || [] : r.abh || [];
        if (on('kosa') && abs.length) { H('තිපිටක පාළි-මියන්මා අභිධානය', 49); abs.forEach(e => { P([S(e.word), 'b'], [`  ${e.word}${e.tagText ? ' · ' + e.tagText : ''}${e.con ? ' · ' + S(e.con.toLowerCase()) : ''}`, 'm']); abSenses(e.sense).forEach((x, i) => B.push({ t: 'li', no: `${i + 1}.`, runs: x.length > 30 && isPali(x.slice(0, 300)) ? paliText(x) : x })); if (!g) e.vig.forEach(v => B.push({ t: 'quote', runs: [[paliText(v[0]), 'b']], cite: `තිපිටක පාළි-මියන්මා අභිධානය${v[1] ? ' · ' + v[1] : ''}` })); }); }
        if (on('kosa') && !EN()) A.kosa.filter(e => e.type === 'pada').forEach(e => { H(`ව්‍යාකරණ සද්දසින්ධු — ${e.h}`, 49); e.b.filter(b => b[0] !== 'tbl').forEach(b => { const t = b[1].replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); if (t) P(t); }); });
        if (want.att) {
            const by = {}; A.list.filter(x => x.kind !== 'w').forEach(x => { const l = x.kind === 'u' ? 'u' : x.layer; if (layOn(l)) (by[l] = by[l] || []).push(x); });
            const ls = Object.keys(LAYER).filter(l => by[l]);
            if (on('pali') && ST.pl && ST.pl.ids.length) { H('පෙළ පාඨ (බුද්ධ ජයන්ති ත්‍රිපිටකය)', 52); const c = t => t.replace(/\*\*|__|\$\$|\{[^}]*\}/g, ''); ST.pl.ids.slice(0, ST.pl.n > 4 ? ST.pl.n : 3).map(i => ST.pl.p.get(i)).filter(Boolean).forEach(e => B.push({ t: 'quote', runs: [[c(e.pali), 'b'], `\n${KP(c(e.sinh))}`], cite: `${e.path.join(' › ')} · පි. ${e.page} — © tipitaka.lk, CC BY-ND 4.0` })); }
            if (ls.length) { H('පෙළ · අටුවා · ටීකා අනුව අර්ථය', 53); ls.forEach(l => { B.push({ t: 'sub', text: LAYER[l][1] }); by[l].slice().sort((a, b) => (b.word === r.w) - (a.word === r.w)).slice(0, l === 'u' ? 2 : 5).forEach(x => B.push({ t: 'quote', runs: paliText(x.text), cite: citeText(x) })); }); }
        }
        if (want.sadh) {
            const bh = r.book[ST.b]; if (bh) { H('ග්‍රන්ථයේ ඇති සාධනය', 23); P([bh.item.word || String(bh.item.sutta_name || '').replace(/\[.*$/, ''), 'b'], ` ${[bh.d.vibhatti, bh.d.vacana].filter(Boolean).join(' · ')}`); steps(bookSteps(bh), bh.d.final_result || bh.d.word); }
            const pbP = l => l.forEach(e => { H(`${S(e.word)}${e.kind ? ` — ${e.kind} පදය` : ''}`, 22); B.push({ t: 'note', runs: `${PB.NAME} — ${PBNOTE}` }); if (!g) P([KP(e.mean), 'b']); if (e.desc) P(KP(e.desc)); if (e.vig) P('විග්‍රහය: ', [e.vig, 'b']); if (e.steps.length) P(e.steps.join(' → ')); });
            pbP(g ? pbSadh(g) : pbLost(r));
            if (g) {
                const full = fullOf(g);
                g.stemSteps.forEach(s => { H(s.title, 22); (s.books || []).forEach(b => B.push({ t: 'quote', runs: b.t, cite: `පදරූපසිද්ධිය · ${kitaNo(b.n)}` })); B.push({ t: 'note', runs: !s.steps.length ? '[රූපසිද්ධිය] පොතේ පාඨය පමණි.' : s.level === 'book' ? '[රූපසිද්ධිය] පොතේ සාධනයේ පියවර එසේම.' : s.gen ? genHint(s) + '.' : s.level === 'naya' && s.kind !== 'sandhi' ? VIGGEN[s.vigSanna] || (s.vigSanna ? `[රූපසිද්ධිය අනුව] සූත්‍රය පොතෙන්, ${VIGSRC[s.vigSanna]}; පියවර ඒ අනුව පෙළගස්වා ඇත.` : '[රූපසිද්ධිය අනුව] සූත්‍රය හා විග්‍රහය පොතෙනි; පියවර ඒ අනුව පෙළගස්වා ඇත.') : lv(s.level) }); if (full && full.stem === s) { P([S(r.w), 'b'], full.abya ? ' — අබ්‍යයීභාව · නපුංසකලිඞ්ග' : ` — ${g.inflected[Math.min(ST.lab, g.inflected.length - 1)].text}`); steps(full.steps, full.final); } else if (s.steps.length) steps(s.steps, s.final); });
                const lab = ST.cell ? E.parseLabel(ST.cell.lab) : g.inflected[Math.min(ST.lab, g.inflected.length - 1)], w = ST.cell ? ST.cell.w : r.w;
                const s = lab && E.sadhana(Object.assign({}, g, { w }), lab);
                if (s && !full) { H(lab.verb ? 'ආඛ්‍යාත පද සාධනය' : 'විභක්ති පද සාධනය', 24); P([S(w), 'b'], ` — ${lab.text}`); B.push({ t: 'note', runs: lv(s.level) + (s.like && s.level === 'naya' ? ` (${s.like} → ${s.likeWord})` : '') }); steps(s.steps, s.final); }
            }
            if (!g && !sp && r.guesses.length && !A.kosa.length) { H('අනුමාන විග්‍රහය', 21); P('ශබ්දකෝෂයේ නැති පදයකි; තේරුම දැක්විය නොහැක. අවසාන අකුරු අනුව අනුමාන පමණි:'); r.guesses.forEach(x => P([S(x.stem), 'b'], ` (${E.GENDER[x.gender]}) — ${x.labels.map(l => l.text).join(' / ')}`)); }
        }
        if (want.table && g && g.pat >= 0) {
            const rows = E.patternTable(g), join = ws => [...new Set(ws)].flatMap((w, i) => [i ? ', ' : '', [S(w), w === r.w ? 'ab' : '']]);
            if (rows.some(x => x.lab.verb)) [...new Set(rows.map(x => x.lab.tense))].forEach(t => {
                H(`වරනැඟිල්ල — ${E.TENSE[t][1]}`, 27);
                const c = (p, n, rf) => join(rows.filter(x => x.lab.tense === t && x.lab.person === p && x.lab.num === n && x.lab.reflx === rf).flatMap(x => x.forms));
                B.push({ t: 'table', head: ['පුරුෂ', 'එකවචන', 'බහුවචන'], rows: [false, true].flatMap(rf => ['3rd', '2nd', '1st'].map(p => [[`${E.PERSON[p][1].replace(' පුරුෂ', '')}${rf ? ' (අත්තනො)' : ''}`], c(p, 'sg', rf), c(p, 'pl', rf)])) });
            }); else if (rows.some(x => x.lab.nom)) {
                const gs = gendersOf(g), gen = gs.includes(ST.g) ? ST.g : gs[0], decl = gen && E.declFor(g, gen);
                H(`විභක්ති වරනැඟිල්ල${gen ? ` — ${E.GENDER[gen]}` : ''}`, 27);
                const c = (k, n) => join(decl ? decl.rows.find(x => x.kase === k)[n].map(x => x.w) : rows.filter(x => x.lab.kase === k && x.lab.num === n && (!gen || x.lab.gender === gen)).flatMap(x => x.forms));
                B.push({ t: 'table', head: ['විභක්ති', 'එකවචන', 'බහුවචන'], rows: E.CASE_ORDER.map(k => [[E.CASE[k][1]], c(k, 'sg'), c(k, 'pl')]) });
            }
        }
        if (g && want.att && on('att', 'tik')) {
            (ST.cod || []).forEach((x, i) => { if (!i) H('චෝදනාව හා පරිහාරය', 55); B.push({ t: 'quote', runs: paliText(x.text.replace(/\*\*/g, '')), cite: citeText(x.p) }); });
            (ST.ck || []).forEach((x, i) => { H(i ? 'වෙනත් ග්‍රන්ථයක' : '', 60 + i); CK.forEach(([k, n]) => { if (x[k].length) B.push({ t: 'kv', key: n, runs: [[x[k].map(w => S(w.toLowerCase())).join(' / '), 'b']] }); }); B.push({ t: 'note', runs: citeText(x.p) }); });
        }
        // පිළිවෙළ: අංග හය (SEC); rk හි දස ස්ථානය = කොටස
        const G = []; B.forEach(b => { if (b.top || !G.length) G.push([]); G[G.length - 1].push(b); });
        G.forEach((x, i) => { x.i = i; x.rk = x[0].rk || 40; }); G.sort((a, b) => a.rk - b.rk || a.i - b.i); B.length = 0;
        const m = g ? meanings(g) : { si: [], en: [] }, main = few(best(m), 6), form = g ? (E.abyaOf(g) ? posOf(g) : g.labels.length ? g.labels.slice(0, 3).map(l => l.text).join('  /  ') : posOf(g)) : '';
        const part = !g && sp ? sp.parts.map(x => { const q = r.partInfo[x] && r.partInfo[x][0], y = q ? meanings(q) : null; return `${S(x)}${y && (y.si.length || y.en.length) ? ` — ${few(best(y), 3)}${EN() || y.printed || q.senses.some(z => z.si && z.siOk) ? '' : ' (නොතහවුරු)'}` : ''}`; }) : [];
        B.push({ t: 'cover', text: 'පද විග්‍රහය', sub: `තේරුම, විග්‍රහය හා සාධනය  ·  ${new Date().toLocaleDateString('en-CA').replace(/-/g, '.')}` }, { t: 'pali', label: r.w, text: r.dhatu ? `${r.si} (ධාතුව)` : part.length ? `${r.si} = ${sp.parts.map(S).join(' + ')}` : r.si, center: 1, big: 1 });
        const ss = g && !EN() ? siSources(g, 1) : [];
        if (g && want.mean && (main || ss.length)) B.push({ t: 'hero', label: ss.length ? 'සිංහල අර්ථය — මූලාශ්‍ර අනුව' : 'අර්ථය (ඉංග්‍රීසි)', runs: [...(ss.length ? ss.flatMap(([n, by, x], i) => [[`${i ? '\n' : ''}${few(x, 8)}`, 'b'], [`  — ${n}${/නොතහවුරු/.test(by) ? ' (නොතහවුරු)' : ''}`, 'm']]) : [[main, 'b']]), form ? `\n${form}` : ''] });
        else if (part.length && want.mean) B.push({ t: 'hero', label: 'පද බෙදීම හා අර්ථය', runs: (() => { const m = spMean(r, sp); return [...(m ? [[`${S(r.w)} — ${m.t}`, 'b'], [`\n${m.by.replace('🤖 ', '')}\n`, 'm']] : []), part.join('\n')]; })() });
        let cur = 0; G.forEach(x => x.forEach(b => { if (b.top) { const n = Math.floor(x.rk / 10); if ((g || sp) && n !== cur) { cur = n; B.push({ t: 'num', no: n, text: SEC[n][0] }); } if (!b.text) return; }
            if (b.t === 'result' && B.length && B[B.length - 1].t === 'step') B[B.length - 1].end = 1; B.push(b); }));
        B.push({ t: 'h', text: 'මූලාශ්‍ර' }, { t: 'note', runs: 'රූපසිද්ධි සංහිතා ඇප් එකෙන් සකස් කළ විග්‍රහයකි. සිංහල අර්ථ: පාලි-සිංහල අකාරාදිය (පොල්වත්තේ බුද්ධදත්ත හිමි), පාලි-සිංහල ශබ්දකෝෂය (මඩිතියවෙල සිරි සුමඞ්ගල හිමි) — github.com/pnfo/pali-sinhala-dictionary, CC BY-NC-ND 4.0. තේරුම් හා නිරුක්ති: Digital Pāḷi Dictionary © Bodhirasa Bhikkhu (CC BY-NC-SA 4.0). පෙළ, අට්ඨකථා, ටීකා, අභිධානප්පදීපිකා, සද්දනීති: ඡට්ඨසඞ්ගායනා © Vipassana Research Institute. ධාත්වත්ථවණ්ණනාව: කුළුපණ වජිරඤාණ හිමි (1927). පාලි ධාතුපාඨය: Andersen හා Smith සංස්කරණය (1921) ඇසුරින්. තිපිටක පාළි-මියන්මා අභිධානය: PM12E (pm12e.pali.tools). ව්‍යාකරණ සද්දසින්ධු: විදුරුපොල පියතිස්ස මහානායක ස්ථවිරයන් වහන්සේ. ✓ තහවුරු කළ සිංහල තේරුම්. වාණිජ නොවන භාවිතය සඳහා පමණි.' });
        return { title: `${r.si} — පද විග්‍රහය`, footer: `රූපසිද්ධි සංහිතා — පද විග්‍රහය: ${r.si}`, blocks: B };
    }
    const pdfCard = () => `<div class="panel-card pv-card pv-share"><div class="pv-pdfrow"><button type="button" class="pv-pdf" data-act="pdf">📤 PDF ලෙස බෙදාගන්න</button><button type="button" class="pv-pdf pv-dl" data-act="pdfdl">📥 PDF බාගන්න</button></div>
        <p class="pv-hint">ඉහළ “පෙන්විය යුතු තොරතුරු” හි තේරූ කොටස් පමණක් PDF එකට ඇතුළත් වේ.</p><p class="pv-pdfmsg" role="status"></p></div>`;
    let pdfReady = null;
    async function sharePdf(btn, dl) {
        const msg = document.querySelector('.pv-pdfmsg'), say = t => { if (msg) msg.textContent = t; };
        if (btn.disabled) return;
        const want = { mean: true, att: true, sadh: on('sadh'), table: on('table'), sel: [...SEL].join() };
        const key = JSON.stringify([EN(), ST.pl && ST.pl.n, ST.res.w, ST.a, ST.lab, ST.cell, ST.b, ST.sp, ST.g, want]);
        const both = btn.parentNode.querySelectorAll('.pv-pdf'), label = btn.innerHTML; both.forEach(x => { x.disabled = true; });
        try {
            if (!pdfReady || pdfReady.key !== key) {
                btn.textContent = '⏳ PDF සකසමින්…'; say('');
                await new Promise(r => setTimeout(r, 30));
                // අටුවා-ටීකා තවම පූරණය වේ නම් උපරිම තත්පර 6ක් රැඳීම
                for (let i = 0; i < 60 && !ST.att && ST.res.w; i++) await new Promise(r => setTimeout(r, 100));
                const m = pdfModel(want);
                pdfReady = { key, title: m.title, blob: await PadaPdf.build(m), name: `pada-vigraha-${ST.res.w.normalize('NFD').replace(/[^a-z]/g, '').slice(0, 50) || 'pada'}.pdf` };
            }
            const r = await PadaPdf[dl ? 'download' : 'share'](pdfReady.blob, pdfReady.name, pdfReady.title);
            say({ shared: '', canceled: '', saved: `✓ PDF එක බාගත විය: ${pdfReady.name}`, documents: `✓ PDF එක Documents ෆෝල්ඩරයේ සුරැකිණි: ${pdfReady.name}`, tap: '✓ PDF සූදානම් — බෙදාගැනීමට බොත්තම නැවත ඔබන්න.' }[r]);
        } catch (e) { console.error(e); say(`PDF එක ${dl ? 'බාගැනීමට' : 'බෙදාගැනීමට'} නොහැකි විය. නැවත උත්සාහ කරන්න.`); }
        both.forEach(x => { x.disabled = false; }); btn.innerHTML = label;
    }

    const boxHtml = (id, v) => `<form class="pv-box" data-pada-form><label for="${id}" class="pv-label">ඕනෑම පාළි පදයක් ලියන්න</label>
        <div class="pv-inputrow"><input id="${id}" type="text" value="${esc(v || '')}" placeholder="උදා: ධම්මස්ස / dhammassa" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button type="submit">විග්‍රහ කරන්න</button></div>
        <div class="pv-sug" aria-live="polite"></div>
        <div class="pv-ex">${EXAMPLES.map(x => `<button type="button" class="sr-chip" data-pada="${x}">${x}</button>`).join('')}</div></form>`;

    function render(scroll) {
        const p = document.getElementById('viewPadaPanel');
        const words = ST.words.length > 1 ? `<div class="pv-tabs pv-words">${ST.words.map((w, i) => `<button type="button" class="pv-tab ${i === ST.wi ? 'active' : ''}" data-act="word" data-i="${i}">${esc(w)}</button>`).join('')}</div>` : '';
        p.innerHTML = `${wordHero(ST.q, words + filterHtml(ST.fOpen))}${window.VakyaUI ? VakyaUI.card(!ST.words.length) : ''}${window.RSAsk ? RSAsk.card({ word: ST.words[ST.wi] || '' }) : ''}<div id="padaResult" aria-live="polite">${ST.busy ? '<div class="panel-card pv-card pv-hint">⏳ විග්‍රහ කරමින්…</div>' : resultHtml()}</div>`;
        p.insertAdjacentHTML('beforeend', '<div id="padaPack"></div>'); paintPack(); { const n = document.getElementById('padaNav'); if (n) n.innerHTML = navHtml(); }
        if (scroll) { const vp = document.getElementById('mainViewport'); if (vp) vp.scrollTop = 0; window.scrollTo(0, 0); }
    }
    let seq = 0;
    async function run(i) {
        const my = ++seq;
        Object.assign(ST, { wi: i, a: 0, lab: 0, g: null, cell: null, b: 0, sp: 0, res: null, mg: null, at: null, pl: null, atOpen: new Set(), atNext: {}, sim: null, sn: null, bjt: null, ck: null, cod: null, att: null, layer: null, more: false, busy: 1 });
        ST.fOpen = false; render(true);
        let res;
        const dict = Promise.all([PS, PM, PB].filter(Boolean).map(x => x.ready().catch(e => console.error(e))));   // ශබ්දකෝෂ නැතිවද විග්‍රහය ක්‍රියා කරයි
        try { res = await E.analyze(ST.words[i] || ''); await dict; } catch (e) { console.error(e); res = { error: 1 }; }
        // ධාතුවක් (ගමු, පච …) වැරදි ලෙස පද දෙකකට නොබෙදීමට
        if (SN && !res.error && !res.empty && !res.analyses.length) {
            try {
                const n = await snFor(res); ST.sn = my === seq ? n : ST.sn;
                const roots = E.rootsNamed(res.w), kosa = n.own || roots.length ? (await E.kosaEntries([res.w]).catch(() => [])).filter(e => e.type === 'dhatu') : [];
                if (n.own || roots.length || !res.splits.length && !(res.abh || []).length && !(res.rupa || []).length && !res.book.length && DT.isRoot(res.w)) { res.dhatu = { roots, kosa }; res.splits = []; res.guesses = []; }
            } catch (e) { console.error(e); }
        }
        if (my !== seq) return;
        ST.res = res; ST.busy = 0;
        const g = res.analyses && res.analyses[0];
        if (g && g.inflected[0]) ST.g = g.inflected[0].gender;
        render(false);
        if (!res.empty && !res.error && res.w) loadRest();
    }
    window.hidePadaPanel = function () {
        const p = document.getElementById('viewPadaPanel'); if (p) p.style.display = 'none';
        ['btnPadaVigraha', 'btnGatha'].forEach(x => { const b = document.getElementById(x); if (b) b.classList.remove('active'); });
        seq++; ST.busy = 0;
    };
    function openPanel() {
        AppState.currentMode = 'pada'; AppState.activeKhandaKey = null; AppState.activeSubKhandaId = null;
        if (typeof hideKosaPanel === 'function') hideKosaPanel();
        if (typeof switchTheme === 'function') switchTheme('intro-shadakara');
        ['viewIntroPanel', 'viewSuttaPanel'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
        document.getElementById('viewPadaPanel').style.display = 'flex';
        const pager = document.getElementById('suttaPager'); if (pager) pager.innerHTML = '';
        const bi = document.getElementById('btnShadakaraIntro'); if (bi) bi.classList.remove('active');
        const b = document.getElementById('btnPadaVigraha'), gb = document.getElementById('btnGatha'); if (b) b.classList.add('active'); if (gb) gb.classList.remove('active');
        if (typeof renderKhandaTreeNavigation === 'function') renderKhandaTreeNavigation();
        if (typeof hideSidebarMenuNow === 'function' && isDrawerMode()) hideSidebarMenuNow();
    }
    // වාක්‍ය පරිවර්තන පිටුව (vakya-view.js) සමඟ බෙදා ගන්නා කොටස්
    const wordHero = (q, tail) => `<div class="panel-card pv-card pv-hero"><h2 class="pv-title">🔬 පද විග්‍රහය</h2>${boxHtml('padaInput', q)}${tail || ''}</div>`;
    // භාෂාව මාරු කළ විට අර්ථ එම භාෂාවෙන් නැවත ඇඳීම
    document.addEventListener('rslang', () => { if (ST.res && !ST.busy && document.getElementById('padaSum')) { const vp = document.getElementById('mainViewport'), t = vp ? vp.scrollTop : 0, y = window.scrollY; render(false); if (vp) vp.scrollTop = t; window.scrollTo(0, y); refresh(); } });
    window.PadaUI = { openPanel() { seq++; ST.busy = 0; openPanel(); }, wordHero: () => wordHero(''), partMeaning, posOf, card };
    window.showPadaVigraha = function (q, opts) {
        const o = opts || {};
        openPanel();
        q = String(q || '').trim();
        if (!o.noHistory && !window.__histRestoring && (history.state || {}).pada !== (q || 1)) { try { history.pushState({ pada: q || 1 }, ''); } catch (e) { /* ignore */ } }
        ST.q = q; ST.words = q.split(/[\s,;।]+/).filter(Boolean).slice(0, 30);
        if (ST.words.length) run(0);
        else { ST.res = null; ST.busy = 0; render(true); const i = document.getElementById('padaInput'); if (i && !isDrawerMode()) i.focus(); }
    };

    /* ---------- සිදුවීම් ---------- */
    document.addEventListener('submit', e => {
        if (!e.target.matches('[data-pada-form]')) return;
        e.preventDefault();
        const i = e.target.querySelector('input'); i.blur();
        if (i.value.trim()) showPadaVigraha(i.value);
    });
    document.addEventListener('change', e => { if (e.target.id === 'padaPackFile') { const f = e.target.files[0]; if (f) packChange(() => PadaPack.importFile(f), '✓ අභිධානය ඇතුළත් කළා.'); return; } const k = e.target.dataset && e.target.dataset.sect; if (k) { const n = new Set(SEL); if (e.target.checked) n.add(k); else n.delete(k); setFilter(SECT.map(x => x[0]).filter(x => n.has(x))); } });
    document.addEventListener('click', e => {
        const ex = e.target.closest('[data-pada]');
        if (ex) { showPadaVigraha(ex.dataset.pada); return; }
        const pw = e.target.closest('.pv-w');
        if (pw) { showPadaVigraha(S(pw.dataset.w)); return; }
        const rl = e.target.closest('.pv-rule');
        if (rl) { navigateToSutta(rl.dataset.k, rl.dataset.s, Number(rl.dataset.n)); return; }
        const b = e.target.closest('#viewPadaPanel [data-act]');
        if (!b) return;
        const i = Number(b.dataset.i), d = b.dataset;
        const khandaOf = sub => (KHANDAS_CONFIG.find(k => k.subCategories.some(s => s.id === sub)) || {}).key;
        const keep = () => { const y = window.scrollY, vp = document.getElementById('mainViewport'), t = vp ? vp.scrollTop : 0; render(false); if (vp) vp.scrollTop = t; window.scrollTo(0, y); paintAtt(); paintSn(); paintSim(); paintAt(); };
        switch (d.act) {
            case 'word': run(i); break;
            case 'ana': { ST.a = i; ST.lab = 0; ST.cell = null; const g = ST.res.analyses[i]; ST.g = g.inflected[0] ? g.inflected[0].gender : null; ST.att = null; ST.sn = null; ST.ck = ST.cod = null; keep(); loadAtt(); loadSn(); loadAp(); loadPg(); loadViv(); loadCx(); break; }
            case 'sec': { const e = document.getElementById('pvSec' + i); if (e) { e.open = true; e.scrollIntoView({ block: 'start', behavior: 'smooth' }); } break; }
            case 'tosent': { const e = document.querySelector('.vk-box'); if (e) { e.open = true; e.scrollIntoView({ block: 'start', behavior: 'smooth' }); const t = document.getElementById('vakyaInput'); if (t) t.focus({ preventScroll: true }); } break; }
            case 'layer': ST.layer = d.l; ST.more = false; paintAtt(); break;
            case 'pdf': sharePdf(b); break;
            case 'pdfdl': sharePdf(b, true); break;
            case 'packdel': if (confirm('අභිධාන දත්ත මේ උපාංගයෙන් ඉවත් කරන්නද?')) packChange(() => PadaPack.remove(), '✓ ඉවත් කළා.'); break;
            case 'bjt': openBjt(); break;
            case 'plmore': plMore(); break;
            case 'preset': setFilter(PRESET[i][1]); break;
            case 'atfull': case 'atnext': case 'atmore': atAct(d.act, i, d.l); break;
            case 'apmore': ST.apMore = true; paintAp(); break;
            case 'pgopen': window.showPothgula({ b: b.dataset.b, s: +b.dataset.s }); break;
            case 'snmore': ST.snMore = true; paintSn(); break;
            case 'vigmore': ST.vigMore = true; paintAtt(); break;
            case 'more': ST.more = true; paintAtt(); break;
            case 'lab': ST.lab = i; ST.g = ST.res.analyses[ST.a].inflected[i].gender || ST.g; keep(); break;
            case 'gender': ST.g = d.g; keep(); break;
            case 'cell': { ST.cell = { w: d.w, lab: d.lab }; keep(); const f = document.querySelector('.pv-form'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
            case 'cellclear': ST.cell = null; keep(); break;
            case 'split': ST.sp = i; keep(); break;
            case 'book': ST.b = i; keep(); break;
            case 'go': showPadaVigraha(S(d.q)); break;
            case 'src': navigateToSutta(khandaOf(d.s), d.s, Number(d.n)); break;
            case 'kosa': if (typeof navigateToKosaEntry === 'function') navigateToKosaEntry(d.l, i); break;
            case 'openbook': { const h = ST.res.book[ST.b]; navigateToSutta(khandaOf(h.sub), h.sub, h.num); if (typeof openSearchedWord === 'function') openSearchedWord({ subId: h.sub, wi: h.i }); break; }
        }
    });

    /* ---------- පැති මෙනුවේ බොත්තම ---------- */
    document.addEventListener('DOMContentLoaded', () => { const b = document.getElementById('btnPadaVigraha'); if (b) b.addEventListener('click', ev => { ev.stopPropagation(); showPadaVigraha(''); }); });
})();
