/**
 * ==========================================================================
 * සර සන්ධි Rendering Controller (js/nama-view.js)
 * ==========================================================================
 */

// Global state එකක් නැතිනම් initialize කරගැනීම
window.AppState = window.AppState || {};

// Markdown bold (**...**) HTML <strong> බවට හරවන Helper ශ්‍රිතය
function parseNamaMarkdownBold(text) {
    if (!text) return '';
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}

// ලෝපය, ආදේශ සහ ඊතල හැඩගැස්වීම
function formatNamaFormula(text, rule) {
    if (!text) return '';
    // පද මාරු වීම: පාසාද ⇄ උපරි → උපරි + පාසාද
    const sw = text.match(/^(\S+) ⇄ (\S+) → (\S+) \+ (\S+)$/);
    if (sw) return `<span class="swap-w swap-a">${sw[1]}</span> <span class="swap-ar" title="පද දෙක මාරු වේ">⇄</span> <span class="swap-w swap-b">${sw[2]}</span> <span class="sub-arrow">➔</span> <span class="swap-w swap-b">${sw[3]}</span> + <span class="swap-w swap-a">${sw[4]}</span>`;
    let formatted = text.replace(/~([^~]+)~/g, '<span class="lopa-cut">$1</span>');
    formatted = formatted.replace(/([^\s~→\-+()<>]+)→([^\s~→\-+()<>]+)/g, function (m, a, b) { return '<span class="sub-box">' + a + '<span class="sub-arrow">➔</span>' + b + '</span>'; });
    formatted = formatted.replace(/→/g, '<span style="color: var(--theme-accent); font-weight: bold; margin: 0 4px;">➔</span>');
    formatted = formatted.replace(/\[(.*?)\]/g, '<span style="background: var(--theme-tint); border: 1px solid var(--border-soft); padding: 1px 6px; border-radius: 4px; color: #8C2D00; font-weight: 700;">$1</span>');
    let out = markSandhiLetters(text, formatted, rule !== undefined && !/^\s*නයෙ\s*පරං/.test(rule || ''));
    // වියෝජන පියවර (ව්-අ සිට්ඨ්-අ + ණ්-අ): හයිෆනයෙන් වෙන් වූ ස්වර සලකුණු කිරීම
    if (/වියොජයෙ/.test(rule || '') && text.indexOf('→') === -1) {
        out = out.replace(/(\p{Script=Sinhala}[්ාැෑිීුූෙෛොෞ]?)-(අ|ආ|ඉ|ඊ|උ|ඌ|එ|ඔ)(?=\s|$|\+)/gu, (x, c, v) => c + '-<span class="ltr-hl ltr-v">' + v + '</span>');
    }
    return out;
}

// සූත්‍රයෙන් සෑදෙන සියලු පද හා ප්‍රභේද
function renderNamaFormedWords(formedWords) {
    if (!formedWords || formedWords.length === 0) return '';

    const hasCategories = formedWords.some(item => item.includes(':'));

    if (!hasCategories) {
        return `
            <div class="panel-card nama-formed-card">
                <h3 class="section-heading"><span class="heading-icon">✨</span> සූත්‍රයෙන් සෑදෙන සියලු පද</h3>
                <div class="nama-words-badges">
                    ${formedWords.map(word => `<span class="nama-word-badge">${word.trim()}</span>`).join('')}
                </div>
            </div>
        `;
    }

    return `
        <div class="panel-card nama-formed-card">
            <h3 class="section-heading"><span class="heading-icon">✨</span> සූත්‍රයෙන් සෑදෙන සියලු පද හා ප්‍රභේද</h3>
            <div class="nama-formed-groups">
                ${formedWords.map(item => {
                    const parts = item.split(':');
                    const categoryTitle = parts.length > 1 ? parts[0].trim() : '';
                    const wordsString = parts.length > 1 ? parts[1].trim() : parts[0].trim();
                    const wordsList = wordsString.split(',').map(w => w.trim()).filter(Boolean);

                    return `
                        <div class="nama-group-box">
                            ${categoryTitle ? `<div class="nama-group-title"><span class="group-bullet">⚜️</span> ${categoryTitle}</div>` : ''}
                            <div class="nama-words-badges">
                                ${wordsList.map(word => `<span class="nama-word-badge">${word}</span>`).join('')}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

// ෂඩාකාර කාඩ්පත් Helper
function renderNamaShadakaraCards(shadakara) {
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

// "නයෙ පරං යුත්තෙ" පියවර: ඉහත පියවරේ ස්වරලොපයෙන් පසු ව්‍යඤ්ජනය + ස්වරය එක්වීම සංකේතයෙන් පෙන්වීම
function namaJoinFormula(steps, i) {
    const st = steps[i];
    const cur = st.formula || st.action || '';
    if (i === 0 || !/^\s*නයෙ\s*පරං/.test(st.rule || '') || /[+→]/.test(cur)) return cur;
    const prev = (steps[i - 1].formula || '');
    if (prev.indexOf('→') !== -1 || !/\s?-\s?~[^~]+~/.test(prev)) return cur;
    let join = prev.replace(/\s?-\s?~[^~]+~/g, '');
    if (/~/.test(join) || join.indexOf(' + ') === -1) return cur;
    join = join.replace(/(්)\s?-\s?(?=(අ|ආ|ඉ|ඊ|උ|ඌ|එ|ඔ))/g, '$1 + ');
    return join + ' → ' + cur;
}

// කපා ඇති සි / යො හඳුන්වන සටහන (js/vibhatti-note.js)
function vibhattiNoteHtml(steps, i) {
    const n = vibhattiNote(steps, i);
    return n ? `<small class="vibh-note">ⓘ ${n}</small>` : '';
}

// පද සාධන වගු Helper
function renderNamaDerivationTable(example) {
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
                    ${(example.steps || []).map((st, i) => `${st.part && window.sadhanaPart ? `<tr class="deriv-part"><td colspan="3">${window.sadhanaPart(example.steps, i)}</td></tr>` : ''}
                        <tr>
                            <td style="text-align: center; font-weight: bold; color: var(--text-muted);">${i + 1}</td>
                            <td style="font-size: 1.05rem; font-weight: 600;">${formatNamaFormula(namaJoinFormula(example.steps, i), st.rule || '')}${vibhattiNoteHtml(example.steps, i)}</td>
                            <td><span class="rule-badge">${st.rule || '-'}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>

        <div class="nama-siddha-box">
            <span class="nama-result-label">සිද්ධ රූපය (අවසන් ඵලය):</span>
            <span class="nama-result-word">${example.final_result || example.word}</span>
        </div>
        ${example.usage ? `<div class="nama-usage-line"><span class="nama-usage-label">ප්‍රයෝග:</span> ${example.usage}</div>` : ''}
    `;
}

// ප්‍රධාන Workspace Rendering Function
function renderNamaWorkspace(suttaData, targetContainerId = 'viewSuttaPanel') {
    const container = document.getElementById(targetContainerId);
    if (!container || !suttaData) return;

    // සූත්‍රය සහ Active Index එක State එකට save කිරීම (Sync ගැටලුව වැළැක්වීමට)
    window.AppState.currentSutta = suttaData;
    window.AppState.activeExampleIndex = window.AppState.activeExampleIndex || 0;

    const examples = suttaData.examples || [];
    if (window.AppState.activeExampleIndex >= examples.length) {
        window.AppState.activeExampleIndex = 0;
    }
    const activeIndex = window.AppState.activeExampleIndex;
    const currentExample = examples[activeIndex] || null;

    container.innerHTML = `
        <!-- 01. සූත්‍ර Top Banner -->
        <div class="panel-card nama-banner-card">
            <div class="tag-row" style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.4rem;">
                <span class="nama-category-badge">${suttaData.sub_khanda_name || 'නාම'}</span>
                <span class="badge badge-khanda">නාමකණ්ඩ</span>
                ${suttaData.sutta_type ? `<span class="badge" style="background:var(--theme-tint); color:#8C2D00; border:1px solid var(--border-soft);">${suttaData.sutta_type}</span>` : ''}
            </div>
            
            <h2 class="nama-sutta-title">${suttaData.sutta_name || suttaData.sutta}</h2>

            <!-- සූත්‍රයේ තේරුම -->
            ${suttaData.sutta_meaning ? `
                <div class="nama-meaning-container">
                    <p class="nama-meaning-text">${parseNamaMarkdownBold(suttaData.sutta_meaning)}</p>
                </div>
            ` : ''}

            <!-- වෘත්තිය සහ සන්නය -->
            ${(suttaData.vutti || suttaData.vutti_sanna) ? `
                <div class="nama-vutti-container">
                    ${suttaData.vutti ? `
                        <span class="vutti-label">සූත්‍ර වෘත්තිය (පාළි):</span>
                        ${suttaData.vutti.split('\n').map(x => `<p class="nama-vutti-text">${x}</p>`).join('')}
                    ` : ''}
                    
                    ${suttaData.vutti_meaning ? `
                        <hr class="nama-sanna-divider">
                        <span class="vutti-label">වෘත්තියේ තේරුම:</span>
                        <div class="sanna-vutti-meaning">${suttaData.vutti_meaning.split('\n').map(x => `<p>${parseNamaMarkdownBold(x)}</p>`).join('')}</div>
                        <p class="sanna-vm-note">සන්දේහවිඝාතනී සන්නය අනුව මේ ඇප් එකට සකස් කළ සරල තේරුමකි.</p>
                    ` : ''}

                    ${suttaData.vutti && suttaData.vutti_sanna ? `<hr class="nama-sanna-divider">` : ''}
                    
                    ${suttaData.vutti_sanna ? `
                        <span class="vutti-label">වෘත්තියේ පදයෙන් පද සන්නය:</span>
                        ${suttaData.vutti_sanna.split('\n').map(x => `<p class="nama-sanna-text">${parseNamaMarkdownBold(x)}</p>`).join('')}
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


        <!-- 06. පියවරෙන් පියවර පද සාධන පුවරුව -->
        ${examples.length > 0 ? `
            <div class="panel-card nama-derivation-card">
                <h3 class="section-heading"><span class="heading-icon">⚙️</span> පියවරෙන් පියවර පද සාධන විධික්‍රමය</h3>
                
                <!-- උදාහරණ තේරීමේ Tabs -->
                <div class="example-tabs-list" style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem;">
                    ${examples.map((ex, idx) => `
                        <button type="button" 
                                class="example-tab-btn ${idx === activeIndex ? 'active' : ''}" 
                                onclick="switchNamaExample(${idx})">
                            ${ex.word || `උදාහරණය ${idx + 1}`}
                        </button>
                    `).join('')}
                </div>

                <!-- සාධන පියවර වගුව රඳවන Container එක -->
                <div id="namaDerivationContainer">
                    ${currentExample ? renderNamaDerivationTable(currentExample) : ''}
                </div>
            </div>
        ` : ''}

        <!-- 03. සූත්‍රයෙන් සෑදෙන සියලු පද -->
        ${renderNamaFormedWords(suttaData.formed_words)}

        <!-- 04. සෑදිය නොහැකි පද / ප්‍රත්‍යුදාහරණ -->
        ${suttaData.counter_examples ? `
            <div class="panel-card nama-counter-card">
                <h3 class="section-heading"><span class="heading-icon">🚫</span> සෑදිය නොහැකි පද / නීතිය නොවළඳින තැන් (ප්‍රත්‍යුදාහරණ)</h3>
                <div class="nama-counter-content">
                    ${Array.isArray(suttaData.counter_examples) 
                        ? suttaData.counter_examples.map(ce => `<div class="counter-line">✖ ${ce}</div>`).join('') 
                        : `<div class="counter-line">✖ ${suttaData.counter_examples}</div>`}
                </div>
            </div>
        ` : ''}
    `;
}

// උදාහරණ Tab ක්ලික් කළ විට ක්‍රියාත්මක වන සෘජු ශ්‍රිතය (DOM-Direct Switch)
function switchNamaExample(index) {
    if (!window.AppState) window.AppState = {};
    window.AppState.activeExampleIndex = index;

    const currentSutta = window.AppState.currentSutta;
    if (!currentSutta || !currentSutta.examples) return;

    // 1. Tab buttons වල active class එක මාරු කිරීම
    const buttons = document.querySelectorAll('.example-tabs-list .example-tab-btn');
    buttons.forEach((btn, idx) => {
        if (idx === index) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // 2. මුළු පිටුවම reload නොකර සාධන වගුව පමණක් update කිරීම
    const derivationContainer = document.getElementById('namaDerivationContainer');
    if (derivationContainer) {
        const example = currentSutta.examples[index];
        derivationContainer.innerHTML = renderNamaDerivationTable(example);
    } else {
        // Container එක සොයාගත නොහැකි නම් පමණක් workspace එක re-render කරයි
        renderNamaWorkspace(currentSutta);
    }
}