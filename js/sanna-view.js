/**
 * ==========================================================================
 * සංඥා සූත්‍ර Rendering Controller (js/sanna-view.js)
 * ==========================================================================
 */

// Global state එකක් නැතිනම් initialize කරගැනීම
window.AppState = window.AppState || {};

// Markdown bold (**...**) HTML <strong> බවට හරවන Helper ශ්‍රිතය (පාලි වචන පමණි)
function parseSannaMarkdownBold(text) {
    if (!text) return '';
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}

// වෘත්තිය: හිස් පේළියකින් වෙන් වූ, පේළි කිහිපයක කොටස ගාථාවකි
function renderSannaVutti(text) {
    return text.split('\n\n').map(b => b.includes('\n')
        ? `<p class="sanna-vutti-text sanna-vutti-gatha">${b.split('\n').join('<br>')}</p>`
        : `<p class="sanna-vutti-text">${b}</p>`).join('');
}

// සන්නයේ අධෝලිපි: `after` පාඨයට පසුව අංකය, සන්නයට යටින් විස්තරය
function renderSannaWithNotes(text, notes) {
    let html = parseSannaMarkdownBold(text);
    (notes || []).forEach((n, i) => { html = html.replace(n.after, m => `${m}<sup class="sanna-fn-ref"><a href="#sanna-fn-${i + 1}" id="sanna-fnref-${i + 1}" onclick="document.getElementById('sanna-fn-${i + 1}').scrollIntoView({ behavior: 'smooth', block: 'center' }); return false;">${i + 1}</a></sup>`); });
    return `<p class="sanna-sanna-text">${html}</p>` + ((notes || []).length ? `
        <div class="sanna-fn"><span class="vutti-label">අධෝලිපි:</span>${notes.map((n, i) => `<div class="sanna-fn-item" id="sanna-fn-${i + 1}"><sup>${i + 1}</sup><div>${n.paras.map(p => `<p>${parseSannaMarkdownBold(p)}</p>`).join('')}</div></div>`).join('')}</div>` : '');
}

// ලෝපය, ආදේශ සහ ඊතල හැඩගැස්වීම
function formatSannaFormula(text, rule) {
    if (!text) return '';
    let formatted = text.replace(/~([^~]+)~/g, '<span class="lopa-cut">$1</span>');
    formatted = formatted.replace(/([^\s~→\-+()<>]+)→([^\s~→\-+()<>]+)/g, function (m, a, b) { return '<span class="sub-box">' + a + '<span class="sub-arrow">➔</span>' + b + '</span>'; });
    formatted = formatted.replace(/→/g, '<span style="color: var(--theme-accent); font-weight: bold; margin: 0 4px;">➔</span>');
    formatted = formatted.replace(/\[(.*?)\]/g, '<span style="background: var(--theme-tint); border: 1px solid var(--border-soft); padding: 1px 6px; border-radius: 4px; color: var(--theme-primary); font-weight: 700;">$1</span>');
    return markSandhiLetters(text, formatted, !/^\s*නයෙ\s*පරං/.test(rule || ''));
}

// ෂඩාකාර කාඩ්පත් Helper
function renderSannaShadakaraCards(shadakara) {
    const modes = [
        { key: 'sambandha', paliKey: 'sambandha_pali', label: '1. සම්බන්ධො', icon: '1' },
        { key: 'pada', paliKey: 'pada_pali', label: '2. පදං', icon: '2' },
        { key: 'padattha', paliKey: 'padattha_pali', label: '3. පදත්‍ථො', icon: '3' },
        { key: 'padaviggaha', paliKey: 'padaviggaha_pali', label: '4. පදවිග්ගහො', icon: '4' },
        { key: 'chodana', paliKey: 'chodana_pali', label: '5. චොදනා', icon: '5' },
        { key: 'parihara', paliKey: 'parihara_pali', label: '6. පරිහාරො', icon: '6' }
    ];

    return modes.map(m => {
        const meaning = shadakara[m.key];
        const pali = shadakara[m.paliKey];
        if (!meaning && !pali) return '';
        return `
            <div class="shad-aspect-card">
                <div class="shad-card-header">
                    <span class="shad-number-badge">${m.icon}</span>
                    <h4 class="shad-card-title">${m.label}</h4>
                </div>
                ${pali ? `<div class="shad-lakkhana-box">${pali}</div>` : ''}
                <div class="shad-card-desc">${meaning || '--'}</div>
            </div>
        `;
    }).join('');
}

// අක්ෂර 41 සටහන (සූත්‍ර 2)
function renderSannaAkkharaChart(chart) {
    if (!chart) return '';
    const badges = (letters, cls = '') =>
        `<div class="sanna-badges-wrapper">${letters.map(l => `<span class="sanna-letter-badge ${cls}">${l}</span>`).join('')}</div>`;

    return `
        <div class="panel-card sanna-akkhara-card">
            <h3 class="section-heading"><span class="heading-icon">🔤</span> අක්ෂර එකචත්තාලීසය (41)</h3>
            ${chart.sara ? `<div class="sanna-group-header">⚜️ ස්වර (8)</div>${badges(chart.sara, 'sara')}` : ''}
            ${(chart.vagga || []).map(v => `<div class="sanna-group-header">⚜️ ${v.name}</div>${badges(v.letters)}`).join('')}
            ${chart.avagga ? `<div class="sanna-group-header">⚜️ අවර්ග (7)</div>${badges(chart.avagga)}` : ''}
            ${chart.niggahita ? `<div class="sanna-group-header">⚜️ නිග්ගහීත (1)</div>${badges(chart.niggahita, 'niggahita')}` : ''}
        </div>
    `;
}

// ස්ථාන විවරණ වගුව (සූත්‍ර 2)
function renderSannaPhonetics(phonetics) {
    if (!phonetics || !phonetics.sthana_classification) return '';
    return `
        <div class="panel-card sanna-phonetics-card">
            <h3 class="section-heading"><span class="heading-icon">🗣️</span> ස්ථාන-කරණ-ප්‍රයත්න විවරණය</h3>
            <div class="table-responsive">
                <table class="data-table">
                    <thead>
                        <tr><th>ස්ථානය</th><th>එහි උපදනා අක්ෂර</th></tr>
                    </thead>
                    <tbody>
                        ${phonetics.sthana_classification.map(row => `
                            <tr>
                                <td>${row.sthana}</td>
                                <td><code class="pali-script-inline">${row.letters}</code></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

// පරසංඥා නීති Grid (සූත්‍ර 11)
function renderSannaRules(rules) {
    if (!rules || rules.length === 0) return '';
    return `
        <div class="panel-card">
            <h3 class="section-heading"><span class="heading-icon">📜</span> පරසමඤ්ඤා (අන්‍ය ව්‍යාකරණ සංඥා)</h3>
            <div class="sanna-rules-grid">
                ${rules.map(r => `
                    <div class="sanna-rule-card">
                        <strong>${r.num}. ${r.rule}</strong>
                        <p>${r.content}</p>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// පද සාධන වගු Helper
function renderSannaDerivationTable(example) {
    if (!example) return '<div class="text-muted p-3">සාධන පියවර නොමැත.</div>';
    return `
        <div class="table-responsive">
            <table class="data-table deriv-table">
                <thead>
                    <tr>
                        <th style="width: 60px; text-align: center;">පියවර</th>
                        <th>සාධන පියවර / ක්‍රියාවලිය</th>
                        <th style="width: 280px;">අදාළ සූත්‍රය / නීතිය</th>
                    </tr>
                </thead>
                <tbody>
                    ${(example.steps || []).map((st, i) => `
                        <tr>
                            <td style="text-align: center; font-weight: bold; color: var(--text-muted);">${i + 1}</td>
                            <td style="font-size: 1.05rem; font-weight: 600;">${formatSannaFormula(st.formula || st.action, st.rule || '')}</td>
                            <td><span class="rule-badge">${st.rule || '-'}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>

        <div class="sanna-siddha-box">
            <span class="sanna-result-label">සිද්ධ රූපය (අවසන් ඵලය):</span>
            <span class="sanna-result-word">${example.final_result || example.word}</span>
        </div>
    `;
}

// ==========================================================================
// පාළි හෝඩිය (Pāḷi Alphabet) - සංඥා සූත්‍ර අවසානයේ අමුණුම
// අක්ෂරයක් ක්ලික් කළ විට එහි ස්ථානය හා ප්‍රයත්නය පෙන්වයි; පෙරහන් බොත්තම් වලින් වර්ග ඉස්මතු කළ හැක.
// ==========================================================================
const PA_FILTERS = [
    { key: 'all',    label: 'සියල්ල' },
    { key: 'sara',   label: 'ස්වර' },
    { key: 'aghosa', label: 'අඝෝෂ (11)' },
    { key: 'ghosa',  label: 'ඝෝෂ (21)' },
    { key: 'alpa',   label: 'සිථිල (10)' },
    { key: 'maha',   label: 'ධනිත (10)' }
];
const PA_GROUPS = {
    sara:   { label: 'ස්වර', en: 'Vowels' },
    vagga:  { label: 'වර්ග', en: 'Categorized' },
    avagga: { label: 'අවර්ග', en: 'Uncategorized' },
    nig:    { label: 'නිග්ගහීත', en: 'Anusvāra' }
};

function renderPaliAlphabetPage(s, container) {
    const a = s.pali_alphabet;
    window.AppState.currentSutta = s;
    window.AppState.currentTargetId = container.id;
    window.paData = a;

    // සිරස් කොටස් (colspan) ගණනය
    const order = [];
    a.columns.forEach(c => { const last = order[order.length - 1]; if (last && last.g === c.group) last.n++; else order.push({ g: c.group, n: 1 }); });

    const head1 = order.map(o => `<th colspan="${o.n}" class="pa-th-group pa-g-${o.g}">${PA_GROUPS[o.g].label} <small>${PA_GROUPS[o.g].en}</small></th>`).join('');
    const head2 = a.columns.map(c => `
        <th class="pa-th-col pa-g-${c.group}">
            <span class="pa-th-si">${c.si}</span>
            ${c.sub ? `<span class="pa-th-sub">${c.sub}</span>` : ''}
            <span class="pa-th-en">${c.en}</span>
        </th>`).join('');

    const body = a.rows.map((r, ri) => `
        <tr>
            <th scope="row" class="pa-th-row"><span class="pa-row-si">${r.si}</span><span class="pa-row-en">${r.en}</span></th>
            ${a.columns.map((c, ci) => {
                const items = (r.cells || {})[c.id] || [];
                return `<td class="pa-td pa-g-${c.group}">${items.map((it, ii) => `
                    <button type="button" class="pa-cell" data-r="${ri}" data-c="${ci}" data-i="${ii}" data-tags="${c.tags.join(' ')}"
                            onclick="paSelect(${ri}, ${ci}, ${ii})" aria-label="${it[0]} (${it[1]})">
                        <span class="pa-si">${it[0]}</span><span class="pa-ro">${it[1]}</span>
                    </button>`).join('')}</td>`;
            }).join('')}
        </tr>`).join('');

    container.innerHTML = `
        <div class="panel-card sanna-banner-card pa-banner">
            <div class="tag-row" style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap; margin-bottom:0.4rem;">
                <span class="sanna-category-badge">අමුණුම</span>
                <span class="badge badge-khanda">සංඥා සූත්‍ර</span>
            </div>
            <h2 class="sanna-sutta-title">🔤 පාළි හෝඩිය <span class="pa-title-en">Pāḷi Alphabet</span></h2>
            <div class="sanna-meaning-box">
                <p class="sanna-meaning-text">${s.sutta_meaning}</p>
            </div>
            <div class="pa-counts">
                <span><b>8</b> ස්වර</span><span><b>25</b> වර්ග</span><span><b>7</b> අවර්ග</span><span><b>1</b> නිග්ගහීත</span><span class="pa-total">= අක්ෂර <b>41</b></span>
            </div>
        </div>

        <div class="panel-card pa-card">
            <h3 class="section-heading"><span class="heading-icon">🎨</span> අක්ෂර සටහන</h3>
            <p class="pa-hint">👆 අක්ෂරයක් ක්ලික් කර එහි ස්ථානය හා ප්‍රයත්නය බලන්න. පහත බොත්තම් වලින් අදාළ වර්ගය ඉස්මතු කරන්න.</p>
            <div class="pa-filters" role="group" aria-label="පෙරහන">
                ${PA_FILTERS.map(f => `<button type="button" class="pa-filter ${f.key === 'all' ? 'active' : ''}" data-f="${f.key}" onclick="paFilter('${f.key}')">${f.label}</button>`).join('')}
            </div>
            <div class="pa-detail" id="paDetail" aria-live="polite">
                <span class="pa-detail-empty">අක්ෂරයක් තෝරන්න…</span>
            </div>
            <div class="table-responsive pa-scroll">
                <table class="pa-table">
                    <thead>
                        <tr><th rowspan="2" class="pa-corner">ස්ථානය<br><small>Place</small></th>${head1}</tr>
                        <tr>${head2}</tr>
                    </thead>
                    <tbody>${body}</tbody>
                </table>
            </div>
            <p class="pa-foot">ඝෝෂ-අඝෝෂ, සිථිල (අල්පප්‍රාණ)-ධනිත (මහාප්‍රාණ) ආදි සංඥා, සංඥා සූත්‍රවල කී පරිදි ය: ඝෝෂ 21 හා අඝෝෂ 11 ව්‍යඤ්ජනයෝ ය; සිථිල-ධනිත බෙදීම වර්ගාක්ෂරවලට පමණි; නිග්ගහීතය ශාසනික ක්‍රමයෙන් ඝෝෂ ද අඝෝෂ ද නොවේ.</p>
        </div>
    `;
}

function paSelect(ri, ci, ii) {
    const a = window.paData; if (!a) return;
    const row = a.rows[ri], col = a.columns[ci], it = row.cells[col.id][ii];
    document.querySelectorAll('.pa-cell.selected').forEach(b => b.classList.remove('selected'));
    const btn = document.querySelector(`.pa-cell[data-r="${ri}"][data-c="${ci}"][data-i="${ii}"]`);
    if (btn) btn.classList.add('selected');
    const grp = PA_GROUPS[col.group];
    const sanna = [col.si, col.sub].filter(Boolean).join(' · ');
    // රූපසිද්ධිය (සූ. 2): කරණ හා ප්‍රයත්න. ඝෝෂාදිය ශ්‍රුතිභේදයි, ප්‍රයත්නය නොවේ
    const karana = { 'තාලුජ': 'දිව මැද (ජිව්හාමජ්ඣං)', 'මුද්ධජ': 'දිව අග සමීපය (ජිව්හොපග්ගං)', 'දන්තජ': 'දිව අග (ජිව්හාග්ගං)' }[row.si] || 'තමන්ගේ ස්ථානයම (සකට්ඨානකරණ)';
    const prayatna = it[0] === 'අ' ? 'සංවෘත (සංවුත)' : col.group === 'sara' || it[0] === 'ස' || it[0] === 'හ' ? 'විවෘත (විවට)' : col.group === 'vagga' ? 'ස්පෘෂ්ට (ඵුට්ඨ)' : 'යරලව'.includes(it[0]) ? 'ඊෂත්ස්පෘෂ්ට (ඊසංඵුට්ඨ)' : '';
    const nasal = col.id === 'k5' ? ' හා නාසිකට්ඨානජ' : '';
    const el = document.getElementById('paDetail');
    if (el) el.innerHTML = `
        <span class="pa-big">${it[0]}</span>
        <span class="pa-detail-body">
            <span class="pa-detail-roman">${it[1]}</span>
            <span class="pa-detail-line"><b>ස්ථානය:</b> ${row.si}${nasal} <em>(${row.en})</em></span>
            <span class="pa-detail-line"><b>ගණය:</b> ${grp.label} <em>(${grp.en})</em></span>
            <span class="pa-detail-line"><b>කරණය:</b> ${karana}</span>
            ${prayatna ? `<span class="pa-detail-line"><b>ප්‍රයත්නය:</b> ${prayatna}</span>` : ''}
            <span class="pa-detail-line"><b>සංඥා:</b> ${sanna} <em>(${col.en})</em></span>
        </span>`;
}

function paFilter(key) {
    document.querySelectorAll('.pa-filter').forEach(b => b.classList.toggle('active', b.dataset.f === key));
    document.querySelectorAll('.pa-cell').forEach(b => {
        const on = key === 'all' || b.dataset.tags.split(' ').indexOf(key) !== -1;
        b.classList.toggle('dim', !on);
        b.classList.toggle('lit', key !== 'all' && on);
    });
}

// ප්‍රධාන Workspace Rendering Function
function renderSannaWorkspace(suttaData, targetContainerId = 'viewSuttaPanel') {
    const container = document.getElementById(targetContainerId);
    if (!container || !suttaData) return;

    if (suttaData.pali_alphabet) { renderPaliAlphabetPage(suttaData, container); return; }

    // සූත්‍රය සහ Active Index එක State එකට save කිරීම
    if (window.AppState.currentSutta !== suttaData) {
        window.AppState.activeExampleIndex = 0;
    }
    window.AppState.currentSutta = suttaData;
    window.AppState.currentTargetId = targetContainerId;

    const examples = suttaData.examples || [];
    if (!window.AppState.activeExampleIndex || window.AppState.activeExampleIndex >= examples.length) {
        window.AppState.activeExampleIndex = 0;
    }
    const activeIndex = window.AppState.activeExampleIndex;
    const currentExample = examples[activeIndex] || null;

    container.innerHTML = `
        <!-- 01. සූත්‍ර Top Banner -->
        <div class="panel-card sanna-banner-card">
            <div class="tag-row" style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.4rem; flex-wrap: wrap;">
                <span class="sanna-category-badge">සංඥා සූත්‍ර</span>
                <span class="badge badge-khanda">සන්ධිකණ්ඩ</span>
                ${suttaData.sutta_type ? `<span class="badge" style="background:var(--theme-tint); color:var(--theme-primary); border:1px solid var(--border-soft);">${suttaData.sutta_type}</span>` : ''}
            </div>

            <h2 class="sanna-sutta-title">${suttaData.sutta_name || suttaData.sutta}</h2>

            <!-- සූත්‍රයේ තේරුම -->
            ${suttaData.sutta_meaning ? `
                <div class="sanna-meaning-box">
                    <span class="vutti-label">සූත්‍රයේ තේරුම:</span>
                    <p class="sanna-meaning-text">${parseSannaMarkdownBold(suttaData.sutta_meaning)}</p>
                </div>
            ` : ''}

            <!-- වෘත්තිය සහ පදයෙන් පද සන්නය -->
            ${(suttaData.vutti || suttaData.vutti_sanna) ? `
                <div class="sanna-vutti-box">
                    ${suttaData.vutti ? `
                        <span class="vutti-label">සූත්‍ර වෘත්තිය (පාළි):</span>
                        ${renderSannaVutti(suttaData.vutti)}
                    ` : ''}

                    ${suttaData.vutti_meaning ? `
                        <hr class="sanna-sanna-divider">
                        <span class="vutti-label">වෘත්තියේ තේරුම:</span>
                        <div class="sanna-vutti-meaning">${suttaData.vutti_meaning.split('\n').map(x => `<p>${parseSannaMarkdownBold(x)}</p>`).join('')}</div>
                        <p class="sanna-vm-note">සන්දේහවිඝාතනී සන්නය අනුව මේ ඇප් එකට සකස් කළ සරල තේරුමකි.</p>
                    ` : ''}

                    ${suttaData.vutti && suttaData.vutti_sanna ? `<hr class="sanna-sanna-divider">` : ''}

                    ${suttaData.vutti_sanna ? `
                        <span class="vutti-label">වෘත්තියේ පදයෙන් පද සන්නය:</span>
                        <div class="sanna-vutti-sanna-box">
                            ${renderSannaWithNotes(suttaData.vutti_sanna, suttaData.vutti_sanna_notes)}
                        </div>
                    ` : ''}
                </div>
            ` : ''}
        </div>

        <!-- 02. ෂඩාකාර විමර්ශනය -->
        ${suttaData.shadakara ? `
            <div class="panel-card">
                <h3 class="section-heading"><span class="heading-icon">⚜️</span> සූත්‍ර ෂඩාකාර විමර්ශනය</h3>
                ${renderShadakaraExplorer(suttaData.shadakara)}
            </div>
        ` : ''}

        <!-- 02b. සන්නය — ෂඩාකාරයට පහළින්, විවෘතව -->
        ${renderExtraSanna(suttaData)}


        <!-- 03. අක්ෂර සටහන / ස්ථාන වගුව / පරසංඥා -->
        ${renderSannaAkkharaChart(suttaData.akkhara_chart)}
        ${renderSannaPhonetics(suttaData.phonetics_system)}
        ${renderSannaRules(suttaData.twenty_one_rules)}


        <!-- 05. පියවරෙන් පියවර පද සාධන පුවරුව -->
        ${examples.length > 0 ? `
            <div class="panel-card sanna-derivation-card">
                <h3 class="section-heading"><span class="heading-icon">⚙️</span> පියවරෙන් පියවර පද සාධන විධික්‍රමය</h3>

                <div class="example-tabs-list sanna-example-tabs">
                    ${examples.map((ex, idx) => `
                        <button type="button"
                                class="example-tab-btn ${idx === activeIndex ? 'active' : ''}"
                                onclick="switchSannaExample(${idx})">
                            ${ex.word || `උදාහරණය ${idx + 1}`}
                        </button>
                    `).join('')}
                </div>

                <div id="sannaDerivationContainer">
                    ${currentExample ? renderSannaDerivationTable(currentExample) : ''}
                </div>
            </div>
        ` : ''}
    `;
}

// උදාහරණ Tab ක්ලික් කළ විට (DOM-Direct Switch - පිටුව reload නොවේ)
function switchSannaExample(index) {
    if (!window.AppState) window.AppState = {};
    window.AppState.activeExampleIndex = index;

    const currentSutta = window.AppState.currentSutta;
    if (!currentSutta || !currentSutta.examples) return;

    // 1. Tab buttons වල active class එක මාරු කිරීම
    document.querySelectorAll('.sanna-example-tabs .example-tab-btn').forEach((btn, idx) => {
        btn.classList.toggle('active', idx === index);
    });

    // 2. සාධන වගුව පමණක් update කිරීම
    const derivationContainer = document.getElementById('sannaDerivationContainer');
    if (derivationContainer) {
        derivationContainer.innerHTML = renderSannaDerivationTable(currentSutta.examples[index]);
    } else {
        renderSannaWorkspace(currentSutta, window.AppState.currentTargetId || 'viewSuttaPanel');
    }
}