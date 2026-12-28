/**
 * ==========================================================================
 * පද විග්‍රහය — තිර පිටුව (js/pada-view.js)
 * මුල් පිටුවේ කොටුවෙන්, ප්‍රධාන සෙවුමෙන් හෝ පැති මෙනුවෙන් ඕනෑම පදයක් විග්‍රහ කර පෙන්වයි.
 * ගණනය කිරීම් සියල්ල js/pada-engine.js තුළය.
 * ==========================================================================
 */
(function () {
    'use strict';
    const E = window.PadaEngine, DIR = 'data/9_padakosa/';
    const esc = s => (typeof escapeHtml === 'function' ? escapeHtml(s) : String(s));
    const S = E.toSinhala;
    const LEVEL = {
        book: ['📗', 'ග්‍රන්ථ සාධනය', 'ඇප් එකේ ඇති ග්‍රන්ථ සාධනයම'],
        naya: ['📘', 'පොතේ නයින්', 'රූපසිද්ධියේ සමාන පදයක සාධන පියවර / සූත්‍ර මේ පදයට යොදා සකස් කළේ'],
        dict: ['📙', 'ශබ්දකෝෂ නිරුක්තිය', 'ශබ්දකෝෂයේ (DPD) නිරුක්තියට රූපසිද්ධි සූත්‍ර ගළපා සකස් කළේ — ග්‍රන්ථය සමඟ සසඳා බලන්න'],
        guess: ['⚠️', 'අනුමානය', 'ශබ්දකෝෂයේ නැති පදයකි — අවසාන අකුරු අනුව පමණක් කළ අනුමානයකි']
    };
    const EXAMPLES = ['ධම්මස්ස', 'ගච්ඡන්ති', 'තඤ්හි', 'පටිපන්නො', 'ලොකුත්තරං', 'සම්මාසම්බුද්ධස්සෙව'];
    const ST = { q: '', words: [], wi: 0, res: null, a: 0, lab: 0, g: null, cell: null, b: 0, sp: 0, busy: 0 };

    // දත්ත ගොනු පූරණය
    const loaded = {};
    E.setLoader(file => loaded[file] || (loaded[file] = new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = DIR + file; s.onload = () => ok(true);
        s.onerror = () => { delete loaded[file]; s.remove(); no(new Error(file)); };
        document.head.appendChild(s);
    })));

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
    function stepsHtml(steps, final) {
        return `<div class="pv-steps">${steps.map((s, i) => `
            <div class="pv-step"><span class="pv-no">${i + 1}</span>
                <span class="pv-f">${formatNamaFormula(esc(s.formula).replace(/&#39;/g, "'"), s.rule || '')}</span>
                <span class="pv-r">${ruleHtml(s.rule)}${s.note ? `<small>${esc(s.note)}</small>` : ''}</span></div>`).join('')}</div>
            <div class="nama-siddha-box"><span class="nama-result-label">සිද්ධ රූපය:</span> <span class="nama-result-word">${esc(final)}</span></div>`;
    }
    const badge = l => `<span class="pv-badge pv-${l}" title="${LEVEL[l][2]}">${LEVEL[l][0]} ${LEVEL[l][1]}</span>`;
    const card = (title, body, cls) => `<div class="panel-card pv-card ${cls || ''}"><h3 class="section-heading">${title}</h3>${body}</div>`;
    const btns = (items, on, act) => `<div class="pv-tabs" role="tablist">${items.map((t, i) => `<button type="button" role="tab" aria-selected="${i === on}" class="pv-tab ${i === on ? 'active' : ''}" data-act="${act}" data-i="${i}">${t}</button>`).join('')}</div>`;

    /* ---------- තේරුම් ---------- */
    function sensesHtml(list, max) {
        const li = list.slice(0, max || 99).map(s => `<li>${s.si ? `<span class="pv-si">${esc(s.si)}</span>${s.siOk ? '<span class="pv-ok" title="පරිවර්තකයන් තහවුරු කළ තේරුමකි">✓</span>' : '<span class="pv-un" title="තහවුරු නොකළ පරිවර්තනයකි — ඉංග්‍රීසි තේරුම සමඟ සසඳන්න">නොතහවුරු</span>'}` : ''}<span class="pv-en" lang="en">${esc(s.en)}${s.lit ? ` <i>(lit. ${esc(s.lit)})</i>` : ''}</span></li>`);
        return `<ol class="pv-senses">${li.join('')}</ol>`;
    }
    function firstSense(g) { const s = g.senses.find(x => x.si) || g.senses[0]; return s ? (s.si || s.en).split(/[;,]/)[0] : ''; }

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
    function formSteps(g) {
        const labs = g.inflected;
        let lab, w = ST.res.w, custom = false;
        if (ST.cell) { lab = E.parseLabel(ST.cell.lab); w = ST.cell.w; custom = true; } else lab = labs[Math.min(ST.lab, labs.length - 1)];
        if (!lab) return '';
        const r = E.sadhana(Object.assign({}, g, { w }), lab);
        const title = lab.verb ? '⚙️ ආඛ්‍යාත පද සාධනය' : '⚙️ විභක්ති පද සාධනය';
        const pick = !custom && labs.length > 1 ? `<p class="pv-hint">මේ රූපය ${labs.length} ආකාරයකට විය හැක — වාක්‍යයේ අර්ථය අනුව තෝරන්න:</p>${btns(labs.map(l => l.text), Math.min(ST.lab, labs.length - 1), 'lab')}` : '';
        const back = custom ? `<button type="button" class="pv-link" data-act="cellclear">← යෙදූ පදයට (${S(ST.res.w)})</button>` : '';
        const head = `<p class="pv-now"><strong>${S(w)}</strong> — ${esc(lab.text)}${lab.kase ? ` <small>${esc(E.CASE_SENSE[lab.kase])}</small>` : ''}</p>`;
        if (!r) return card(title, back + pick + head + '<p class="pv-warn">මෙම රූපයේ සූත්‍රානුසාරී සාධනයක් සැකසීමට ප්‍රමාණවත් නිරුක්ති දත්ත නැත. ව්‍යාකරණ හැඳින්වීම පමණක් නිවැරදිව දැක්විය හැක.</p>', 'pv-form');
        const like = r.like && r.level === 'naya' ? `<p class="pv-hint">${badge(r.level)} පොතේ <button type="button" class="pv-link" data-act="src" data-s="${r.src.sub}" data-n="${r.src.num}">${esc(r.like)} → ${esc(r.likeWord)}</button> සාධනය අනුවයි.${r.gana ? ` ධාතු ගණය: ${esc(r.gana)}.` : ''}${r.partial ? ' මෙය විකල්ප රූපයකි.' : ''}</p>` : `<p class="pv-hint">${badge(r.level)}</p>`;
        return card(title, back + pick + head + like + stepsHtml(r.steps, r.final), 'pv-form');
    }
    function analysisHtml(g) {
        const r = g.r, rows = [];
        const add = (k, v) => { if (v) rows.push(`<div><dt>${k}</dt><dd>${v}</dd></div>`); };
        const base = E.basicForm(g);
        add('ප්‍රකෘතිය (මූල පදය)', `<b>${S(base)}</b> <span lang="pi-Latn">${esc(base)}</span>`);
        add('පද වර්ගය', esc(E.POS[r.pos] || r.pos));
        if (r.ctype) add('සමාසය', esc(E.samasaName(r.ctype)));
        const root = r.root && E.root(r.root);
        if (root) add('ධාතුව', `<b>√${S(r.root.replace(/[√\d. ]/g, ''))}</b>${root[4] ? ` (${S(root[4])})` : ''}${E.gana(root[0]) ? ` — ${E.gana(root[0])[2]} ගණය` : ''} <span lang="en">${esc(root[2])}</span>`);
        if (r.con) add('නිරුක්තිය', r.con.split('\n').map(l => esc(E.siPart(l)).replace(/&gt;/g, '→')).join('<br>'));
        if (r.from && /^[a-zāīūṅñṭḍṇḷṃ]+$/.test(r.from)) add('මූල ශබ්දය', `<button type="button" class="pv-link" data-act="go" data-q="${esc(r.from)}">${S(r.from)}</button>`);
        if (g.labels.length) add('මේ රූපය', g.labels.map(l => esc(l.text)).join('<br>'));
        else if (g.fixed) add('මේ රූපය', esc(r.grammar));
        return card('📖 තේරුම හා ව්‍යාකරණ හැඳින්වීම', `${sensesHtml(g.senses)}<dl class="pv-facts">${rows.join('')}</dl>`)
            + g.stemSteps.map(s => card(`${{ samasa: '🧩', sandhi: '🔗', kitaka: '🌱', taddhita: '🌿' }[s.kind]} ${esc(s.title)}`, `<p class="pv-hint">${badge(s.level)} ${s.kind === 'sandhi' ? '' : LEVEL.dict[2]}</p>${s.kind === 'sandhi' ? partsHtml(s.parts) : ''}${stepsHtml(s.steps, s.final)}`)).join('')
            + formSteps(g) + tableHtml(g);
    }
    function partsHtml(parts, info) {
        return `<div class="pv-parts">${parts.map(p => {
            const gs = info && info[p];
            return `<button type="button" class="pv-part" data-act="go" data-q="${esc(p)}"><b>${S(p)}</b>${gs && gs[0] ? `<small>${esc(E.POS[gs[0].r.pos] || '')}</small><span>${esc(firstSense(gs[0]))}</span>` : ''}<i>විග්‍රහය ›</i></button>`;
        }).join('<span class="pv-plus">+</span>')}</div>`;
    }

    /* ---------- පිටුව ---------- */
    function bookHtml(list) {
        const sel = list[Math.min(ST.b, list.length - 1)], d = sel.d, it = sel.item;
        const label = h => esc(h.kind === 'sadhana' ? [h.item.word, h.d.vibhatti, h.d.vacana].filter(Boolean).join(' · ') : `${h.num}. ${String(h.item.sutta_name || '').replace(/^\s*\d+\.\s*/, '').replace(/\[.*$/, '')}`);
        return card(`📗 ග්‍රන්ථයේ ඇති සාධනය`, `<p class="pv-hint">${badge('book')} මේ පදය ඇප් එකේ ග්‍රන්ථ සාධනවල ${list.length} තැනක ඇත.</p>
            ${list.length > 1 ? btns(list.slice(0, 12).map(label), Math.min(ST.b, list.length - 1), 'book') : `<p class="pv-now">${label(sel)}</p>`}
            ${it.meaning && sel.kind === 'sadhana' ? `<p class="pv-now"><small>${esc(it.word)} — ${esc(String(it.meaning).replace(/<[^>]*>/g, ''))}</small></p>` : ''}
            ${stepsHtml(d.steps, d.final_result || d.word)}
            ${sel.sub ? `<button type="button" class="pv-open" data-act="openbook">ග්‍රන්ථ පිටුව විවෘත කරන්න ›</button>` : ''}`, 'pv-book');
    }
    function kosaHits(w) {
        const idx = window.SabdaKosaIndex; if (!idx) return [];
        const out = [];
        idx.letters.forEach(m => (m.w || []).forEach((h, i) => { if (E.toRoman(String(h).replace(/[^\u0d80-\u0dff\u200d]/g, '')) === w) out.push([m.l, i, h]); }));
        return out;
    }
    function resultHtml() {
        const r = ST.res;
        if (!r) return '';
        if (r.error) return `<div class="panel-card pv-card"><p class="pv-warn">දත්ත පූරණය කිරීමට නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.</p></div>`;
        if (r.empty) return `<div class="panel-card pv-card"><p class="pv-warn">පාළි පදයක් සිංහල හෝ Roman අකුරින් ලියන්න.</p></div>`;
        const g = r.analyses[ST.a], sp = r.splits[ST.sp];
        const lead = g ? firstSense(g) : sp ? sp.parts.map(S).join(' + ') : '';
        let h = `<div class="panel-card pv-card pv-head"><div class="pv-word">${esc(r.si)}</div><div class="pv-roman" lang="pi-Latn">${esc(r.w)}</div>${lead ? `<div class="pv-lead">${esc(lead)}</div>` : ''}</div>`;
        const book = r.book.length ? bookHtml(r.book) : '';
        h += book;
        if (r.analyses.length) {
            if (r.analyses.length > 1) h += `<div class="panel-card pv-card pv-choose"><p class="pv-hint">මේ රූපයට විය හැකි පද ${r.analyses.length}ක් හමු විය. අර්ථයට ගැළපෙන්න තෝරන්න:</p>${btns(r.analyses.map(x => `<b>${S(E.basicForm(x))}</b> <small>${esc((E.POS[x.r.pos] || x.r.pos).split(' (')[0])} · ${esc(firstSense(x))}</small>`), ST.a, 'ana')}</div>`;
            h += analysisHtml(g);
        }
        if (r.splits.length) {
            const T = { sandhi: 'සන්ධි පදයක් ලෙස', samasa: 'සමාස පදයක් ලෙස', upa: 'උපසග්ග සහිත පදයක් ලෙස' };
            h += card('🔗 විසන්ධිය / පද බෙදීම', `<p class="pv-hint">${badge('naya')} මේ පදය ශබ්දකෝෂයේ තනි පදයක් ලෙස නැත. සන්ධි සූත්‍ර අනුව, සියලු කොටස් ශබ්දකෝෂගත වන ලෙස බෙදා ඇත.${r.splits.length > 1 ? ' බෙදීම් කිහිපයක් විය හැකි බැවින් වාක්‍යාර්ථය අනුව තෝරන්න:' : ''}</p>
                ${r.splits.length > 1 ? btns(r.splits.map(x => x.parts.map(S).join(' + ')), ST.sp, 'split') : ''}
                <p class="pv-now">${T[sp.type]}</p>${partsHtml(sp.parts, r.partInfo)}${stepsHtml(sp.steps, sp.final)}`);
            h += sp.parts.map(p => { const x = r.partInfo[p] && r.partInfo[p][0]; return x ? card(`▫️ ${S(p)}`, `<p class="pv-now">${esc(E.POS[x.r.pos] || x.r.pos)}${x.inflected.length ? ' — ' + x.inflected.slice(0, 3).map(l => esc(l.text)).join(' / ') : ''}</p>${sensesHtml(x.senses, 3)}<button type="button" class="pv-link" data-act="go" data-q="${esc(p)}">“${S(p)}” සම්පූර්ණ විග්‍රහය ›</button>`, 'pv-mini') : ''; }).join('');
        }
        if (r.guesses.length) {
            h += card('⚠️ අනුමාන විග්‍රහය', `<p class="pv-warn">“${esc(r.si)}” පදය ග්‍රන්ථ සාධනවල හෝ ශබ්දකෝෂයේ නැත; දන්නා කොටස්වලට බෙදීමටද නොහැකි විය. එබැවින් <b>තේරුම දැක්විය නොහැක.</b> අවසාන අකුරු පොතේ වරනැඟිලි සමඟ සසඳා විය හැකි ව්‍යාකරණය පමණක් පහත දක්වා ඇත. අක්ෂර වින්‍යාසයද පරීක්ෂා කරන්න.</p>
                ${r.guesses.map(x => `<details class="pv-tense"><summary>${badge('guess')} ප්‍රකෘතිය “${S(x.stem)}” (${E.GENDER[x.gender]}) නම්: ${x.labels.map(l => esc(l.text)).join(' / ')}</summary>${stepsHtml(x.steps.steps, x.steps.final)}</details>`).join('')}`);
        } else if (!r.found && !r.splits.length) h += `<div class="panel-card pv-card"><p class="pv-warn">“${esc(r.si)}” හඳුනාගත නොහැකි විය. අක්ෂර වින්‍යාසය පරීක්ෂා කරන්න.</p></div>`;
        const kh = kosaHits(r.w);
        if (kh.length) h += card('📘 ව්‍යාකරණ සද්දසින්ධු', kh.map(k => `<button type="button" class="pv-open" data-act="kosa" data-l="${esc(k[0])}" data-i="${k[1]}">${esc(k[2])} — පාරිභාෂික අර්ථය බලන්න ›</button>`).join(''));
        return h + `<div class="panel-card pv-card pv-legend"><h3 class="section-heading">ℹ️ විශ්වාසනීයත්වය</h3>
            <ul>${['book', 'naya', 'dict', 'guess'].map(l => `<li>${badge(l)} ${LEVEL[l][2]}.</li>`).join('')}</ul>
            <p>තේරුම් හා නිරුක්ති: <a href="https://digitalpalidictionary.github.io/" target="_blank" rel="noopener noreferrer">Digital Pāḷi Dictionary</a> © Bodhirasa Bhikkhu (<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a>). දත්ත මේ ඇප් එකට ගැළපෙන සේ සකස් කර ඇත. <span class="pv-ok">✓</span> තහවුරු කළ සිංහල තේරුම්; <span class="pv-un">නොතහවුරු</span> තහවුරු නොකළ පරිවර්තන.</p></div>`;
    }
    const boxHtml = (id, v) => `<form class="pv-box" data-pada-form><label for="${id}" class="pv-label">ඕනෑම පාළි පදයක් ලියන්න</label>
        <div class="pv-inputrow"><input id="${id}" type="text" value="${esc(v || '')}" placeholder="උදා: ධම්මස්ස / dhammassa" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button type="submit">විග්‍රහ කරන්න</button></div>
        <div class="pv-ex">${EXAMPLES.map(x => `<button type="button" class="sr-chip" data-pada="${x}">${x}</button>`).join('')}</div></form>`;

    function render(scroll) {
        const p = document.getElementById('viewPadaPanel');
        const words = ST.words.length > 1 ? `<div class="pv-tabs pv-words">${ST.words.map((w, i) => `<button type="button" class="pv-tab ${i === ST.wi ? 'active' : ''}" data-act="word" data-i="${i}">${esc(w)}</button>`).join('')}</div>` : '';
        p.innerHTML = `<div class="panel-card pv-card pv-hero"><h2 class="pv-title">🔬 පද විග්‍රහය</h2>${boxHtml('padaInput', ST.q)}${words}</div><div id="padaResult" aria-live="polite">${ST.busy ? '<div class="panel-card pv-card pv-hint">⏳ විග්‍රහ කරමින්…</div>' : resultHtml()}</div>`;
        if (scroll) { const vp = document.getElementById('mainViewport'); if (vp) vp.scrollTop = 0; window.scrollTo(0, 0); }
    }
    let seq = 0;
    async function run(i) {
        const my = ++seq;
        Object.assign(ST, { wi: i, a: 0, lab: 0, g: null, cell: null, b: 0, sp: 0, res: null, busy: 1 });
        render(true);
        let res;
        try { res = await E.analyze(ST.words[i] || ''); } catch (e) { console.error(e); res = { error: 1 }; }
        if (my !== seq) return;
        ST.res = res; ST.busy = 0;
        const g = res.analyses && res.analyses[0];
        if (g && g.inflected[0]) ST.g = g.inflected[0].gender;
        render(false);
    }
    window.hidePadaPanel = function () {
        const p = document.getElementById('viewPadaPanel'); if (p) p.style.display = 'none';
        const b = document.getElementById('btnPadaVigraha'); if (b) b.classList.remove('active');
        seq++; ST.busy = 0;
    };
    window.showPadaVigraha = function (q, opts) {
        const o = opts || {};
        AppState.currentMode = 'pada'; AppState.activeKhandaKey = null; AppState.activeSubKhandaId = null;
        if (typeof hideKosaPanel === 'function') hideKosaPanel();
        if (typeof switchTheme === 'function') switchTheme('intro-shadakara');
        ['viewIntroPanel', 'viewSuttaPanel'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = 'none'; });
        document.getElementById('viewPadaPanel').style.display = 'flex';
        const pager = document.getElementById('suttaPager'); if (pager) pager.innerHTML = '';
        const bi = document.getElementById('btnShadakaraIntro'); if (bi) bi.classList.remove('active');
        const b = document.getElementById('btnPadaVigraha'); if (b) b.classList.add('active');
        if (typeof renderKhandaTreeNavigation === 'function') renderKhandaTreeNavigation();
        if (typeof hideSidebarMenuNow === 'function' && isDrawerMode()) hideSidebarMenuNow();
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
    document.addEventListener('click', e => {
        const ex = e.target.closest('[data-pada]');
        if (ex) { showPadaVigraha(ex.dataset.pada); return; }
        const rl = e.target.closest('.pv-rule');
        if (rl) { navigateToSutta(rl.dataset.k, rl.dataset.s, Number(rl.dataset.n)); return; }
        const b = e.target.closest('#viewPadaPanel [data-act]');
        if (!b) return;
        const i = Number(b.dataset.i), d = b.dataset;
        const khandaOf = sub => (KHANDAS_CONFIG.find(k => k.subCategories.some(s => s.id === sub)) || {}).key;
        const keep = () => { const y = window.scrollY, vp = document.getElementById('mainViewport'), t = vp ? vp.scrollTop : 0; render(false); if (vp) vp.scrollTop = t; window.scrollTo(0, y); };
        switch (d.act) {
            case 'word': run(i); break;
            case 'ana': { ST.a = i; ST.lab = 0; ST.cell = null; const g = ST.res.analyses[i]; ST.g = g.inflected[0] ? g.inflected[0].gender : null; keep(); break; }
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

    /* ---------- මුල් පිටුවේ කොටුව ---------- */
    window.padaHomeCard = () => `<div class="panel-card pv-card pv-hero pv-home"><h2 class="pv-title">🔬 පද විග්‍රහය</h2>
        <p class="pv-hint">පදයක් ලියා එහි තේරුම, විසන්ධිය, පද සාධනය සහ සම්පූර්ණ වරනැඟිල්ල සූත්‍ර සමඟ බලන්න. ඇප් එකේ නැති පදද විග්‍රහ කරයි.</p>${boxHtml('padaHomeInput')}</div>`;
    document.addEventListener('DOMContentLoaded', () => { const b = document.getElementById('btnPadaVigraha'); if (b) b.addEventListener('click', ev => { ev.stopPropagation(); showPadaVigraha(''); }); });
})();
