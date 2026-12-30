/**
 * ==========================================================================
 * ෂඩාකාර හැඳින්වීම Render කරන ප්‍රධාන Controller එන්ජිම (js/shadakara-view.js)
 * - ගාථා පැහැදිලි විශාල අකුරින් රන්වන් රාමු තුළ මැදට (Centered) පෙන්වීම
 * - ඡේද නිසි ලෙස වෙන් කර දෙපස සමපාත (Justified) කිරීම
 * - පාලි පාඨ විශේෂිත Typography එකකින් ඉස්මතු කිරීම
 * ==========================================================================
 */

// මුල් පිටුවේ බුද්ධ වන්දනා ගාථාව. සන්නය: [පාළි, සිංහල අර්ථය] අන්වය පිළිවෙළින්
const HOME_GATHA = {
    lines: ['පඤ්ඤාපභාහතතමං කරුණානිධානං,', 'සංසාරසාගරනිමුග්ගජනස්ස නාථං;', 'රාගාදිදොසරහිතං සුවිසුද්ධසීලං,', 'වන්දාමි බුද්ධමසමං සිරසා මුනින්දං.'],
    meaning: 'ප්‍රඥා නමැති ආලෝකයෙන් මෝහ අඳුර නැසූ, කරුණාවට නිධානයක් වූ, සසර සයුරේ ගිලුණු ජනයාට පිළිසරණ වූ, රාගාදී දොසින් තොර, අතිශයින් පිරිසිදු සිල් ඇති, අසමසම මුනීන්ද්‍ර වූ බුදුරජාණන් වහන්සේට මම හිස නමා වන්දනා කරමි.',
    sanna: [['(අහං)', 'මම'], ['පඤ්ඤාපභාහතතමං', 'ප්‍රඥා නමැති ආලෝකයෙන් නසන ලද මෝහ අඳුර ඇති'], ['කරුණානිධානං', 'කරුණාවට නිධානයක් වූ'], ['සංසාරසාගරනිමුග්ගජනස්ස නාථං', 'සසර නමැති සයුරෙහි ගිලුණු ජනයාගේ පිළිසරණ වූ'], ['රාගාදිදොසරහිතං', 'රාගාදී දෝෂයන්ගෙන් තොර වූ'], ['සුවිසුද්ධසීලං', 'ඉතා පිරිසිදු සිල් ඇති'], ['අසමං', 'සම කෙනෙක් නැති'], ['මුනින්දං', 'මුනීන්ට ඉන්ද්‍ර වූ'], ['බුද්ධං', 'බුදුරජාණන් වහන්සේට'], ['සිරසා', 'හිසින්'], ['වන්දාමි', 'වඳිමි']]
};

// ගාථාවේ සම්පූර්ණ විග්‍රහය: “බුද්ධ වන්දනා ගාථාව – විග්‍රහය” PDF එකෙන්. ස්වයංක්‍රීය පද විග්‍රහයේ දෝෂ දෙක
// (“ජ + නස්ස”, සිරසා = “hair; braid”) එම PDF එකේ ම සටහන් අනුව නිවැරදි කර ඇත.
const HOME_VIGRAHA = {
    pada: 'පඤ්ඤාපභාහතතමං කරුණානිධානං සංසාරසාගරනිමුග්ගජනස්ස නාථං රාගාදිදොසරහිතං සුවිසුද්ධසීලං වන්දාමි බුද්ධං අසමං සිරසා මුනින්දං',
    rel: [
        ['(අහං)', 'මම', 'උක්ත කර්තෘ, “වන්දාමි” යන්නට', 'අම්හ, පඨමා ඒකවචන'],
        ['පඤ්ඤාපභාහතතමං', 'ප්‍රඥාලෝකයෙන් අඳුර නැසූ', 'විශේෂණ, “බුද්ධං” යන්නට', 'පුල්ලිඞ්ග, දුතියා ඒකවචන'],
        ['කරුණානිධානං', 'කරුණාවට නිධානයක් වූ', 'විශේෂණ, “බුද්ධං” යන්නට', 'නිධාන, නපුංසකලිඞ්ග, දුතියා ඒකවචන'],
        ['සංසාරසාගරනිමුග්ගජනස්ස', 'සසර සයුරේ ගිලුණු ජනයාගේ', 'සාමී, “නාථං” යන්නට (රූ. 315–316)', 'ජන, පුල්ලිඞ්ග, ඡට්ඨී ඒකවචන'],
        ['නාථං', 'පිළිසරණ වූ', 'විශේෂණ, “බුද්ධං” යන්නට', 'නාථ, පුල්ලිඞ්ග, දුතියා ඒකවචන'],
        ['රාගාදිදොසරහිතං', 'රාගාදී දොසින් තොර', 'විශේෂණ, “බුද්ධං” යන්නට', 'පුල්ලිඞ්ග, දුතියා ඒකවචන'],
        ['සුවිසුද්ධසීලං', 'ඉතා පිරිසිදු සිල් ඇති', 'විශේෂණ, “බුද්ධං” යන්නට', 'පුල්ලිඞ්ග, දුතියා ඒකවචන'],
        ['අසමං', 'සම කෙනෙක් නැති', 'විශේෂණ, “බුද්ධං” යන්නට', 'අසම, පුල්ලිඞ්ග, දුතියා ඒකවචන'],
        ['මුනින්දං', 'මුනීන්ද්‍ර වූ', 'විශේෂණ, “බුද්ධං” යන්නට', 'මුනින්ද, පුල්ලිඞ්ග, දුතියා ඒකවචන'],
        ['බුද්ධං', 'බුදුරජාණන් වහන්සේට', 'අනුක්ත කර්ම, “වන්දාමි” යන්නට (රූ. 284–285)', 'බුද්ධ, පුල්ලිඞ්ග, දුතියා ඒකවචන'],
        ['සිරසා', 'හිසින්', 'කරණ, “වන්දාමි” යන්නට (රූ. 291–292)', 'සිර, තතියා ඒකවචන'],
        ['වන්දාමි', 'වඳිමි', 'ආඛ්‍යාත (කර්තෘකාරක)', 'වන්ද ධාතු, වත්තමානා, උත්තම පුරුෂ ඒකවචන']
    ],
    anvaya: ['(අහං)', 'පඤ්ඤාපභාහතතමං', 'කරුණානිධානං', 'සංසාරසාගරනිමුග්ගජනස්ස නාථං', 'රාගාදිදොසරහිතං', 'සුවිසුද්ධසීලං', 'අසමං', 'මුනින්දං', 'බුද්ධං', 'සිරසා', 'වන්දාමි'],
    notes: [
        ['පඤ්ඤාපභාහතතමං', 'පඤ්ඤා එව පභා පඤ්ඤාපභා; පඤ්ඤාපභාය හතං තමං යෙන සො පඤ්ඤාපභාහතතමො, තං (බහුබ්බීහි). මෙහි “තමං” යනු මෝහ අඳුරයි; “-තම” ප්‍රත්‍යය නොවේ.'],
        ['කරුණානිධානං', '“නිධාන” නපුංසකලිඞ්ග නාමයක් බැවින් “බුද්ධං” හා ලිඞ්ගයෙන් සම නොවූව ද, විභක්තියෙන් හා වචනයෙන් සම ව එය විශේෂණය කරයි.'],
        ['සංසාරසාගරනිමුග්ගජනස්ස', 'සංසාරො එව සාගරො සංසාරසාගරො; තස්මිං නිමුග්ගො ජනො, තස්ස.'],
        ['සුවිසුද්ධසීලං', 'සුවිසුද්ධං සීලං යස්ස සො සුවිසුද්ධසීලො, තං (බහුබ්බීහි).']
    ],
    syl: ['පඤ් ඤා ප භා හ ත ත මං ක රු ණා නි ධා නං', 'සං සා ර සා ග ර නි මුග් ග ජ නස් ස නා ථං', 'රා ගා දි දො ස ර හි තං සු වි සුද් ධ සී ලං', 'වන් දා මි බුද් ධ ම ස මං සි ර සා මු නින් දං'],
    words: [
        ['පඤ්ඤාපභාහතතමං', 'පඤ්ඤාපභා + හත + තමං', ''],
        ['කරුණානිධානං', 'කරුණා + නිධානං', ''],
        ['සංසාරසාගරනිමුග්ගජනස්ස', 'සංසාරසාගර + නිමුග්ග + ජනස්ස', ''],
        ['නාථං', 'නාම පදයක් (කිතක නාම) · පුල්ලිඞ්ග — දුතියා එකවචන', 'පිහිට · ස්වාමියා · බුදුරජ · නාථ දෙව්රජ'],
        ['රාගාදිදොසරහිතං', 'රාග + ආදි + දොසරහිතං', ''],
        ['සුවිසුද්ධසීලං', 'සුවිසුද්ධ + සීලං', ''],
        ['වන්දාමි', 'ආඛ්‍යාත — වත්තමානා උත්තම පුරුෂ එකවචන / පඤ්චමී (ආණත්ති) උත්තම පුරුෂ එකවචන', 'නමස්කාර කරයි · වඳී · වඳියි · නමදියි'],
        ['බුද්ධමසමං', 'බුද්ධං + අසමං', ''],
        ['සිරසා', 'නාම පදයක් — තතියා එකවචන', 'හිසින්'],
        ['මුනින්දං', 'නාම පදයක් (නාම නාම) · පුල්ලිඞ්ග — දුතියා එකවචන', 'බුදුරද · මුනීන්ද්‍ර · මුනිරජ · බුදුරජ']
    ]
};

function homeVigrahaHtml() {
    const v = HOME_VIGRAHA;
    const table = (cls, head, rows) => `<table class="hv-table ${cls}"><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-h="${head[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    // ගරු ලහු හේතුව: වුත්තෝදය 7–8
    const why = x => /ං$/.test(x) ? 'ගරු: නිග්ගහීතය පරව' : /්$/.test(x) ? 'ගරු: සංයෝගයට පෙර' : /[ාීූෙො]$/.test(x) ? 'ගරු: දීඝ' : 'ලහු: හ්‍රස්ව';
    const mark = x => why(x).startsWith('ගරු') ? '∪' : '–';
    const gana = ['තගණ', 'භගණ', 'ජගණ', 'ජගණ', 'ගරු', 'ගරු'], cut = [[0, 3], [3, 6], [6, 9], [9, 12], [12, 13], [13, 14]];
    const pada = (line, n) => {
        const s = line.split(' '), marks = s.map(mark);
        return `<h4>${n + 1} පාදය: <span lang="pi">${HOME_GATHA.lines[n].replace(/[,;.]$/, '')}</span></h4>
            <p>අක්ෂර ${s.length} (සක්කරී) · මත්තා ${marks.reduce((t, m) => t + (m === '∪' ? 2 : 1), 0)}<br>සලකුණු: <span class="hv-marks">${marks.join(' ')}</span></p>
            ${table('hv-gana', ['ගණය', 'අක්ෂර', 'සලකුණු', 'හේතුව'], cut.map(([a, b], i) => [gana[i], s.slice(a, b).join(' · '), marks.slice(a, b).join(' '), s.slice(a, b).map(why).join('; ')]))}`;
    };
    return `
        <h3>පදච්ඡේදය</h3>
        <p lang="pi">${v.pada}</p>
        <h3>පද සම්බන්ධය</h3>
        ${table('hv-rel', ['පදය', 'අර්ථය', 'සම්බන්ධය', 'ව්‍යාකරණය'], v.rel)}
        <h3>අන්වය</h3>
        <p lang="pi">${v.anvaya.map(x => `[${x}]`).join(' ')}</p>
        <h3>සටහන්</h3>
        <ul>${v.notes.map(([p, t]) => `<li><b lang="pi">${p}:</b> ${t}</li>`).join('')}
            <li>මේ ගාථාව AI මගින් අලුතින් රචනා කළ එකකි; ත්‍රිපිටකයෙන් හෝ පැරණි ග්‍රන්ථයකින් ගත්තක් නොවේ. එබැවින් ජයන්ති පරිවර්තනයක් හෝ අටුවා විවරණයක් නැත.</li></ul>
        <h3>වුත්තය — වසන්තතිලකා</h3>
        <p>සම වුත්ති · සෑම පාදයකම: ත භ ජ ජ ග ග</p>
        <blockquote><span lang="pi">වුත්තා වසන්තතිලකා ත,භ,ජා ජ,ගා ගො.</span><br>— වුත්තෝදය 92</blockquote>
        <p><b>පද අරුත:</b> ත භ ජා = තගණ - භගණ - ජගණයෝ වෙත් ද; ජ ගා ගො = (නැවත) ජගණ - ගරු දෙකක් වෙත් ද; වසන්තතිලකා = (ඒ වුත්තය) “වසන්තතිලකා” යයි; වුත්තා = කියන ලදි.</p>
        <p><b>විස්තරය:</b> ඉදින් මෙම සක්කරී ඡන්දසෙහි යම් කිසි ගාථාවක සෑම පාදයක ම තගණ, භගණ, ජගණ දෙකක් හා ගරු දෙකක් යෙදේ නම් එම ගාථාව වසන්තතිලකා වුත්තය නම් වේ.</p>
        <p lang="pi">වසන්තෙ තිලකො විය (මෙඝො විය) තිලකො යස්සාති වසන්තතිලකා.</p>
        <p>යම් ගාථාවකට වසන්ත ඍතුවෙහි වළාකුළක් බඳු වන බැවින් වසන්තතිලකා නම් වේ.</p>
        <h3>පාද, ගරු ලහු හා ගණ</h3>
        <p>∪ = ගරු (මත්තා 2), – = ලහු (මත්තා 1); වුත්තාලංකාරයේ සලකුණු ක්‍රමය.</p>
        ${v.syl.map(pada).join('')}
        <p>ගරු ලහු නියමය: වුත්තෝදය 7–8.</p>
        <h3>යතිය</h3>
        <p>සියලු පාද පදයක අවසානයෙන්ම අවසන් වේ. නියමය: වුත්තෝදය 10; සුබෝධාලඞ්කාර 48–53.</p>
        <h3>පද විග්‍රහය</h3>
        ${table('hv-words', ['පදය', 'විග්‍රහය', 'අර්ථය'], v.words)}
        <p class="hv-src">මූලාශ්‍ර: වුත්තාලංකාරය (වුත්තෝදය වර්ණනාව), වුත්තෝදය, සුබෝධාලඞ්කාරය (යති); පද විග්‍රහයට Digital Pāḷi Dictionary, පාලි-සිංහල ශබ්දකෝෂ. වුත්තය හඳුනාගත්තේ ඇප් එකේ ස්වයංක්‍රීය එන්ජිමෙනි. සන්නය, පරිවර්තනය හා ව්‍යාකරණ විග්‍රහය AI මගින් කළ එකකි; දෝෂ තිබිය හැකි ය.</p>`;
}

// ධර්මචක්‍රය (SVG): අර අට, නිම් වළල්ලේ මුතු 24, මැද අට පෙති නෙළුම
function dhammaWheelSvg() {
    const turn = (n, body, off = 0) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${off + i * 360 / n})">${body}</g>`).join('');
    return `<svg class="namo-wheel" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
        <g class="namo-turn">
            <g class="w-gold">${turn(8, '<path d="M0-98C5-93 7-89 0-84C-7-89-5-93 0-98Z"/>')}</g>
            <circle class="w-rim" r="76" fill="none" stroke-width="15"/>
            <g class="w-line" fill="none" stroke-width="1.6"><circle r="84.5"/><circle r="67.5"/><circle r="24"/></g>
            <g class="w-pearl">${turn(24, '<circle cy="-76" r="2.7"/>', 7.5)}</g>
            <g class="w-red">${turn(8, '<path d="M-2.4-23L-3.6-44C-8-49-6-55 0-60C6-55 8-49 3.6-44L2.4-23Z"/><path d="M-9-67.5Q0-66 0-58Q0-66 9-67.5Z"/>')}</g>
            <g class="w-gold">${turn(8, '<path d="M0-21C6-15 5-9 0-5C-5-9-6-15 0-21Z"/>', 22.5)}</g>
            <circle class="w-red" r="5"/>
        </g>
    </svg>`;
}

function homeNamoHtml() {
    const vine = '<svg class="namo-vine" viewBox="0 0 220 40" aria-hidden="true" focusable="false"><path class="v-line" d="M4 20H128C150 20 150 6 164 6C176 6 177 20 167 20C160 20 160 13 165 13M128 20C150 20 150 34 164 34C176 34 177 20 167 20"/><path class="v-leaf" d="M184 20C190 11 200 11 212 20C200 29 190 29 184 20Z"/><circle class="v-leaf" cx="4" cy="20" r="3"/></svg>';
    return `
        <header class="panel-card home-namo">
            <div class="namo-crest">${vine}${dhammaWheelSvg()}${vine}</div>
            <p class="namo-text" lang="pi"><span>නමො තස්ස භගවතො</span> <span>අරහතො සම්මාසම්බුද්ධස්ස</span></p>
        </header>`;
}

function homeVandanaHtml() {
    const g = HOME_GATHA;
    return `
        <section class="panel-card home-vandana" aria-label="බුද්ධ වන්දනා ගාථාව">
            <img class="home-buddha" src="icons/buddha-dhammacakka.webp" width="660" height="1000" alt="ධර්මචක්‍ර මුද්‍රාවෙන් වැඩහිඳින බුදුපිළිමය, සාරනාත්">
            <div class="home-gatha">
                <p class="home-verse" lang="pi">${g.lines.map(l => `<span>${l}</span>`).join('')}</p>
                <p class="home-meaning">${g.meaning}</p>
                <small>වසන්තතිලකා වෘත්තය · මෙම ඇප් එකේ <button type="button" class="home-link" data-vtq="${g.lines.join(' ')}">ගාථා විග්‍රහය හා බන්ධනය</button> කොටස උපයෝගී කරගෙන AI මගින් අලුතින් නිර්මාණය කරන ලද ගාථාවකි (2026)</small>
            </div>
        </section>
        <details class="home-more" id="homeSanna">
            <summary>ගාථාවේ සන්නය හා සම්පූර්ණ විග්‍රහය</summary>
            <div class="home-more-body"><div class="panel-card home-vigraha"><h3>සන්නය</h3><p class="home-sanna">${g.sanna.map(([p, m]) => `<b lang="pi">${p},</b> ${m}`).join('; ')}.</p>${homeVigrahaHtml()}</div></div>
        </details>`;
}

function renderShadakaraFullIntro(openShadakara) {
    const data = window.ShadakaraDetails;
    const introPanel = document.getElementById('viewIntroPanel');
    
    if (!data) {
        console.error("දෝෂය: window.ShadakaraDetails දත්ත ගොනුව හමු නොවීය! (data/0_shadakara_intro/shadakara_details.js පරීක්ෂා කරන්න)");
        return;
    }
    if (!introPanel) return;

    // මුල් පිටුවේ පෙනෙන්නේ නමස්කාරය, වන්දනා ගාථාව හා තේරුම පමණි; සන්නය හා ෂඩාකාර විවරණය ක්ලික් කළ පසු
    introPanel.innerHTML = `${homeNamoHtml()}${homeVandanaHtml()}
        <details class="home-more" id="homeShadakara"${openShadakara ? ' open' : ''}>
        <summary>ෂඩාකාර විවරණය</summary>
        <div class="home-more-body">
        <!-- 01. ප්‍රාරම්භක හැඳින්වීම හා ආයාචනය -->
        <div class="panel-card intro-hero-banner">
            <span class="hero-badge">ප්‍රාරම්භක ව්‍යාකරණ ප්‍රවේශය</span>
            <h2 class="hero-title">${data.header_section.title}</h2>
            <div style="margin-top: 0.9rem;">
                <p class="hero-body-text">${data.header_section.lead_paragraph}</p>
            </div>
            
            <div class="appeal-box">
                <div class="appeal-title">☸ <strong>ශාසනික ආයාචනය</strong></div>
                <div class="appeal-content">
                    ${data.header_section.appeal
                        .split('. ')
                        .filter(s => s.trim().length > 0)
                        .map(sentence => `<p>${sentence.trim()}${sentence.endsWith('.') ? '' : '.'}</p>`)
                        .join('')}
                </div>
            </div>
        </div>

        <!-- 02. ෂඩාකාරය යනු කුමක්ද? -->
        <div class="panel-card">
            <h3 class="section-heading"><span class="heading-icon">⚜️</span> ${data.shadakara_definition.title}</h3>
            <p class="text-justified">${data.shadakara_definition.description}</p>
            
            <div class="verse-quote-box">
                <div class="verse-label">« ෂඩාකාර ලක්ෂණ ගාථාව »</div>
                <pre>${data.shadakara_definition.verse}</pre>
            </div>
            
            <div class="shadakara-interactive-grid">
                ${data.shadakara_definition.six_modes.map(m => `
                    <div class="shad-step-card">
                        <div class="shad-step-header">
                            <span class="shad-circle-num">${m.id}</span>
                            <h4 class="shad-step-title">${m.name}</h4>
                        </div>
                        <div class="shad-lakkhana-quote">
                            ${m.pali_lakkhana}
                        </div>
                        <p class="shad-meaning-text text-justified">${m.meaning}</p>
                    </div>
                `).join('')}
            </div>
        </div>

        <!-- 03. සූත්‍රයක කොටස් (අඤ්ඤෙ දීඝා ඇසුරින්) -->
        <div class="panel-card">
            <h3 class="section-heading"><span class="heading-icon">📖</span> ${data.sutta_structure.title}</h3>
            <div class="sutta-sample-block">
                <div><strong>මූල සූත්‍රය:</strong> <span class="pali-script-inline">${data.sutta_structure.sutta_text}</span></div>
                <div style="margin-top: 0.6rem;"><strong>වෘත්තිය:</strong> <em class="pali-highlight">${data.sutta_structure.vutti_text}</em></div>
            </div>
            
            <div class="four-parts-grid">
                ${data.sutta_structure.four_parts.map(p => `
                    <div class="part-mini-card">
                        <span class="part-tag">${p.part}</span>
                        <div class="part-content pali-highlight">${p.content}</div>
                    </div>
                `).join('')}
            </div>
        </div>

        <!-- 04. සූත්‍රයක ෂඩාකාරය කියන අනුපිළිවෙල -->
        <div class="panel-card">
            <h3 class="section-heading"><span class="heading-icon">📋</span> ${data.method_of_shadakara.title}</h3>
            <div class="table-responsive">
                <table class="timeline-step-table">
                    <tbody>
                        ${data.method_of_shadakara.steps.map(s => {
                            let formattedExample = s.example;
                            if (formattedExample.includes('|')) {
                                formattedExample = formattedExample
                                    .split('|')
                                    .map(part => `<div class="segmented-part text-justified">${part.trim()}</div>`)
                                    .join('');
                            } else {
                                formattedExample = formattedExample.replace(/\n\n/g, '</p><p class="text-justified">').replace(/\n/g, '<br>');
                            }

                            return `
                                <tr>
                                    <td>${s.order}</td>
                                    <td><p class="text-justified">${formattedExample}</p></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="paramparika-note-box">
                📌 <strong>පරම්පරාගත නියාමය:</strong> ${data.method_of_shadakara.paramparika_note}
            </div>
        </div>

        <!-- 05. සූත්‍ර වර්ග හය (6) විමර්ශනය -->
        <div class="panel-card">
            <h3 class="section-heading"><span class="heading-icon">⚖️</span> ${data.six_sutta_types.title}</h3>
            
            <div class="verse-quote-box">
                <div class="verse-label">« ඡබ්බිධ සූත්‍ර ලක්ෂණ ගාථාව »</div>
                <pre>${data.six_sutta_types.verse}</pre>
            </div>
            
            <div class="sutta-types-container">
                ${data.six_sutta_types.types.map(t => `
                    <div class="type-block">
                        <div class="type-block-header">
                            <h4>${t.name}</h4>
                            <span class="type-badge-kind">ලක්ෂණය</span>
                        </div>
                        <div class="type-block-body">
                            <p class="type-desc text-justified">${t.description}</p>${t.example ? `
                                <div class="type-example-box">
                                    <strong>නිදසුන:</strong> <span class="pali-script-inline">${t.example}</span>
                                </div>
                            ` : ''}

                            <!-- විධි සූත්‍ර ගාථාව හෝ අතිදේශ සූත්‍ර ගාථාව -->
                            ${t.verse ? `
                                <div class="verse-quote-box sub-verse-box">
                                    <div class="verse-label">« ${t.name} විවරණ ගාථාව »</div>
                                    <pre>${t.verse}</pre>
                                </div>
                            ` : ''}

                            <!-- විධි සූත්‍ර අටේ වගුව -->
                            ${t.eight_kinds ? `
                                <div class="table-responsive" style="margin-top: 1.1rem;">
                                    <table class="data-table">
                                        <thead>
                                            <tr>
                                                <th style="width: 150px;">විධිය</th>
                                                <th>විස්තරය</th>
                                                <th style="width: 220px;">නිදසුන</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${t.eight_kinds.map(k => `
                                                <tr>
                                                    <td style="font-weight: 700; color: var(--theme-primary);">${k.type}</td>
                                                    <td class="text-justified">${k.desc}</td>
                                                    <td><span class="pali-script-inline">${k.ex}</span></td>
                                                </tr>
                                            `).join('')}
                                        </tbody>
                                    </table>
                                </div>
                            ` : ''}

                            <!-- විධි සූත්‍ර දෙවැදෑරුම් බෙදීම -->
                            ${t.secondary_classification ? `
                                <div class="sub-classification-box">
                                    <strong>${t.secondary_classification.title}</strong>
                                    <ul style="margin: 0.5rem 0 0 1.2rem; line-height: 1.85;">
                                        ${t.secondary_classification.types.map(sc => `
                                            <li class="text-justified"><strong>${sc.name}:</strong>${sc.desc.replace(/\n/g, '<br>')}</li>
                                        `).join('')}
                                    </ul>
                                </div>
                            ` : ''}

                            <!-- අතිදේශ සය -->
                            ${t.six_kinds ? `
                                <div class="sub-grid-cards">
                                    ${t.six_kinds.map(sk => `
                                        <div class="sub-mini-card">
                                            <div class="sub-title">${sk.name}</div>
                                            <div class="sub-desc text-justified">${sk.desc}</div>
                                            <div style="margin-top: 0.5rem;">
                                                <small style="color: var(--text-muted); font-weight: 700;">නිදසුන:</small>
                                                <div class="pali-script-inline" style="display: block; margin-top: 0.25rem;">${sk.example}</div>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : ''}

                            <!-- අධිකාර තෙවැදෑරුම -->
                            ${t.three_kinds ? `
                                <div class="sub-grid-cards">
                                    ${t.three_kinds.map(tk => `
                                        <div class="sub-mini-card">
                                            <div class="sub-title">${tk.name}</div>
                                            <div class="sub-desc text-justified">${tk.desc}</div>
                                            <div style="margin-top: 0.5rem;">
                                                <small style="color: var(--text-muted); font-weight: 700;">නිදසුන:</small>
                                                <div class="pali-script-inline" style="display: block; margin-top: 0.25rem;">${tk.example}</div>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>

        <!-- 06. පද විග්‍රහ කිරීමේ ක්‍රමවේදය (නාම හා ආඛ්‍යාත) -->
        <div class="panel-card">
            <h3 class="section-heading"><span class="heading-icon">🔍</span> ${data.parsing_methodology.title}</h3>
            <div class="parsing-grid">
                <!-- නාම පද විග්‍රහය -->
                <div class="parsing-column">
                    <h4 class="parsing-title">🏷️ ${data.parsing_methodology.noun_parsing.heading}</h4>
                    <div class="stepper-flow">
                        ${data.parsing_methodology.noun_parsing.steps.map((st, i) => `
                            <div class="step-flow-item">
                                <span class="step-flow-num">${i + 1}</span>
                                <span>${st.replace(/^\d+\.\s*/, '')}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="parsing-note text-justified">
                        ${data.parsing_methodology.noun_parsing.special_notes}
                    </div>
                </div>

                <!-- ක්‍රියා පද විග්‍රහය -->
                <div class="parsing-column">
                    <h4 class="parsing-title">⚙️ ${data.parsing_methodology.verb_parsing.heading}</h4>
                    <div class="stepper-flow">
                        ${data.parsing_methodology.verb_parsing.steps.map((st, i) => `
                            <div class="step-flow-item">
                                <span class="step-flow-num">${i + 1}</span>
                                <span>${st.replace(/^\d+\.\s*/, '')}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="parsing-example-box">
                        <strong>නිදසුන:</strong> <span class="pali-script-inline">${data.parsing_methodology.verb_parsing.example.word}</span>
                        <p style="margin-top: 0.4rem; font-weight: 600;" class="text-justified">${data.parsing_methodology.verb_parsing.example.analysis}</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- 07. පූජෝපහාරය හා ප්‍රාර්ථනය -->
        <div class="panel-card colophon-card">
            <p class="colophon-text text-justified">${data.colophon.sources_acknowledgment}</p>
            <div class="colophon-blessing text-justified">
                🙏 ${data.colophon.final_blessing}
            </div>
        </div>
        </div>
        </details>
    `;
}