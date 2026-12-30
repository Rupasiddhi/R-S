/* මූලාශ්‍ර: මේ ඇප් එකට භාවිත කළ ග්‍රන්ථ හා දත්ත — පුස්කොළ පොතක පත් ඉරු ලෙස.
   නව මූලාශ්‍රයක් එක් කළ විට මෙහි GROUPS හා data/LICENSES.md යන දෙකම යාවත්කාලීන කරන්න. */
(function () {
    'use strict';
    const A = (u, t) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t} ↗</a>`;
    const CC = (k, t) => A(`https://creativecommons.org/licenses/${k}/4.0/`, t);
    const VRI = `© Vipassana Research Institute (${A('https://tipitaka.org/', 'tipitaka.org')}) — වාණිජ නොවන භාවිතය සඳහා`;
    const PNFO = `යතුරුලියනය හා බෙදාහැරීම: ${A('https://github.com/pnfo/pali-sinhala-dictionary', 'pali-sinhala-dictionary')} — ${CC('by-nc-nd', 'CC BY-NC-ND 4.0')}`;
    // n: නම, w: කර්තෘ / සංස්කරණය, u: ඇප් එකේ භාවිතය, r: අයිතිය හා සබැඳි, m: ප්‍රධාන මූලාශ්‍රය
    const GROUPS = [
        { id: 'mula', c: '#9E251E', t: 'මූල ග්‍රන්ථය', s: 'ඇප් එක ගොඩනැඟී ඇත්තේ මේ මතය', L: [
            { m: 1, n: 'මහාරූපසිද්ධිය (පදරූපසිද්ධිය)', w: 'පූජ්‍ය චොළිය බුද්ධප්‍රිය මහාස්ථවිරයන් වහන්සේ', u: 'සූත්‍ර, වෘත්ති, උදාහරණ හා ඒවායේ පිළිවෙළ. පියවරෙන් පියවර පද සාධනයේත්, පද විග්‍රහයේත් පදනම මෙයයි. සූත්‍ර 1–175 හි වෘත්ති පාඨය ඡට්ඨසඞ්ගායනා සංස්කරණයෙනි.', r: VRI }] },
        { id: 'sanna', c: '#A8620A', t: 'සන්න හා ටීකා', s: 'මූල පාඨය තේරුම් ගැනීමට', L: [
            { n: 'සන්දේහවිඝාතනී — රූපසිද්ධි සන්නය', w: '1936 මුද්‍රණය ඇසුරින්', u: 'සන්ධි කාණ්ඩයේ හා නාම කාණ්ඩයේ පුල්ලිඞ්ග කොටසේ පදයෙන් පද සන්නය. වෘත්තියේ සරල තේරුම ද මේ සන්නය අනුව සකස් කර ඇත.' },
            { n: 'මහාරූපසිද්ධිටීකා', w: 'රූපසිද්ධියේ පුරාණ ටීකාව', u: 'කාණ්ඩ හතේ ම සූත්‍ර යටතේ දැක්වෙන ටීකා පාඨ.' },
            { n: 'මුඛමත්තදීපනී (න්‍යාස)', w: 'කච්චායන ව්‍යාකරණයේ පුරාණ විවරණය', u: 'සමාස කාණ්ඩයේ ටීකා විවරණ හා ෂඩාකාර හැඳින්වීම.' },
            { n: 'තත්ත්වදීපිකාව', w: 'ව්‍යාකරණ විවරණ ග්‍රන්ථය', u: 'නාම කාණ්ඩයේ ඉත්ථිලිඞ්ග කොටසේ හා ආඛ්‍යාත කාණ්ඩයේ විවරණ හා සටහන්.' },
            { n: 'පදරූපසිද්ධි සංස්කරණ පිටපත', w: 'සන්න හා පාද සටහන් සහිත පිටපත', u: 'කාරක, සමාස හා තද්ධිත කාණ්ඩවල විශේෂ සටහන්.' }] },
        { id: 'viyarana', c: '#1F7A4D', t: 'සෙසු ව්‍යාකරණ ග්‍රන්ථ', s: 'රූපසිද්ධියේ නොමැති තැන් සඳහා හා සැසඳීමට', L: [
            { n: 'සද්දනීතිය (සද්දනීතිප්පකරණං)', w: 'පදමාලා හා ධාතුමාලා', u: 'පද විග්‍රහයේ ධාතු හා ධාතු අර්ථ, පද විවරණ.', r: VRI },
            { n: 'ධාත්වත්ථවණ්ණනාව', w: 'පූජ්‍ය කුළුපණ වජිරඤාණ හිමි, මහාවිසුද්ධාරාමය, කොළඹ — 1927', u: 'පද විග්‍රහයේ ධාතු 1,797ක අර්ථ, ගණ, රූප හා පද විග්‍රහ. පාඨය වෙනස් කර නැත.' },
            { n: 'පාලි ධාතුපාඨය', w: 'Andersen හා Smith සංස්කරණය (1921) ඇසුරින් සිංහල අකුරට', u: 'පද විග්‍රහයේ ධාතු 643ක අර්ථ හා ගණ.' },
            { n: 'කච්චායනය හා කච්චායනවණ්ණනා', w: 'කච්චායන සූත්‍රපාඨය හා එහි විවරණය', u: 'ෂඩාකාර හැඳින්වීම හා සූත්‍ර විස්තර.' },
            { n: 'බාලාවතාරය හා එහි සන්න', w: 'කාරක කාණ්ඩයේ සන්නය (පි. 480–506), ගඩලාදෙණි සන්නය', u: 'කාරක හැඳින්වීමේ විශේෂ සටහන් හා ෂඩාකාර හැඳින්වීම.' },
            { n: 'නාම වරනැඟිල්ල හා ආඛ්‍යාත වරනැඟිල්ල', w: '1873 මුද්‍රණය', u: 'නාම ශබ්ද හා ක්‍රියා පද වරනැඟීම, ගාථා සන්නය.' },
            { n: 'පාලි භාෂාවතරණය II – අභ්‍යාස', w: 'අභ්‍යාස අඩවිය', u: 'පද 4,100ක පමණ සිංහල අර්ථ; සන්ධි පද බෙදීම් (පියවර රූපසිද්ධි සූත්‍ර අනුව); රූපසිද්ධියේ සාධනයක් නැති සමාස, කිතක, තද්ධිත හා ආඛ්‍යාත පදවල විස්තර.', r: A('https://paramaththa2026-ship-it.github.io/Pali-Bhashawatharanaya/', 'Pali-Bhashawatharanaya') },
            { n: 'පාලිභාෂාවතරණය 1', w: 'පූජ්‍ය පොල්වත්තේ බුද්ධදත්ත මහාස්ථවිරයන් වහන්සේ', u: 'ආරම්භක පාඩම්, අභ්‍යාස හා වචනමාලාව: AI සම්බන්ධතාව හරහා සිසුන්ගේ ප්‍රශ්නවලට පිළිතුරු දීමට.', r: `ඩිජිටල් පිටපත: ${A('https://pitaka.lk/books/', 'pitaka.lk')}` }] },
        { id: 'pitaka', c: '#2458A6', t: 'ත්‍රිපිටකය, අටුවා හා ටීකා', s: 'පද යෙදෙන තැන් බුද්ධ වචනයෙන් ම', L: [
            { n: 'බුද්ධ ජයන්ති ත්‍රිපිටකය', w: 'පාළි පෙළ හා සිංහල පරිවර්තනය', u: 'පද විග්‍රහයේ පෙළ පාඨ, වාක්‍ය හා ඡේද පරිවර්තනය. පාඨය කිසිසේත් වෙනස් කර නැත.', r: `© ${A('https://tipitaka.lk/', 'tipitaka.lk')} — ${CC('by-nd', 'CC BY-ND 4.0')}` },
            { n: 'ඡට්ඨසඞ්ගායනා අට්ඨකථා හා ටීකා', w: 'ඡට්ඨසඞ්ගායනා සංස්කරණය', u: 'පදයට අටුවා ටීකාවල දී ඇති අර්ථ විවරණ හා විග්‍රහ.', r: VRI }] },
        { id: 'kosa', c: '#6B3FA0', t: 'ශබ්දකෝෂ', s: 'පදවල තේරුම හා නිරුක්තිය', L: [
            { n: 'පාලි-සිංහල අකාරාදිය', w: 'පූජ්‍ය පොල්වත්තේ බුද්ධදත්ත මහාස්ථවිරයන් වහන්සේ — 1950', u: 'පද විග්‍රහයේ සිංහල අර්ථ (වචන 19,000ක් පමණ). පාඨය වෙනස් කර නැත.', r: PNFO },
            { n: 'පාලි-සිංහල ශබ්දකෝෂය', w: 'පූජ්‍ය මඩිතියවෙල සිරි සුමඞ්ගල ස්ථවිරයන් වහන්සේ', u: 'පද විග්‍රහයේ සිංහල අර්ථ, මුල් පොතේ පිටු අංකය සමඟ (වචන 23,000ක් පමණ). පාඨය වෙනස් කර නැත.', r: PNFO },
            { n: 'පාළි අභිධාන් ච්‍යොක් (පාළි-බුරුම අභිධානය)', w: 'ලෙඩි පණ්ඩිත ඌ මවුං ජී (1878–1939) — 1914', u: 'පද 7,537ක බුරුම අර්ථ. සිංහල තේරුම් AI පරිවර්තනයකි; ඒ සමඟ දැක්වෙන “AI එක් කළ සිංහල වචන” කිසිදු ග්‍රන්ථයකින් උපුටාගත් ඒවා නොවේ. දෙවර්ගයම විද්වතෙකු විසින් පරීක්ෂා කළ යුතුය.', r: `ඩිජිටල් පිටපත: ${A('https://github.com/winmetta/pali-myanmar-dictionaries', 'winmetta/pali-myanmar-dictionaries')} (pndaza සංඛ්‍යාංකනය)` },
            { n: 'Digital Pāḷi Dictionary', w: 'Bodhirasa Bhikkhu', u: 'පදවල තේරුම, ප්‍රකෘතිය, ධාතුව හා නිරුක්තිය. ඇප් එකට ගැළපෙන සේ තෝරා සකස් කර ඇත.', r: `© ${A('https://digitalpalidictionary.github.io/', 'Digital Pāḷi Dictionary')} — ${CC('by-nc-sa', 'CC BY-NC-SA 4.0')}` },
            { n: 'අභිධානප්පදීපිකාව හා ටීකාව', w: 'පුරාණ පාළි නිඝණ්ටුව', u: 'සමානාර්ථ පද, ගාථා හා පද විග්‍රහ.', r: VRI },
            { n: 'ව්‍යාකරණ සද්දසින්ධු', w: 'පූජ්‍ය විදුරුපොල පියතිස්ස මහානායක ස්ථවිරයන් වහන්සේ — 1939', u: 'ධාතු අර්ථ හා ව්‍යාකරණ පාරිභාෂික පද.' }] },
        { id: 'app', c: '#5B6470', t: 'ඇප් එකට ම සකස් කළ කොටස්', s: 'ග්‍රන්ථ පාඨ නොවන බව සලකන්න', L: [
            { m: 1, n: 'ෂඩාකාරය හැඳින්වීම හා පද සාධනය', w: 'සකස් කළේ: පූජ්‍ය දිද්දෙණිය අරියදස්සන ස්වාමීන් වහන්සේ', u: '“ෂඩාකාරය හැඳින්වීම” පිටුව, පද සාධනය පිළිබඳ තොරතුරු හා පද විග්‍රහයේ පාළි සටහන්.' },
            { n: 'සරල තේරුම් හා පද විග්‍රහ ක්‍රමය', w: 'රූපසිද්ධි සූත්‍ර අනුව', u: '“වෘත්තියේ තේරුම” සහ, ග්‍රන්ථවල නැති පදවලට දක්වන සාධන පියවර. ඒවායේ විශ්වාසනීය මට්ටම පද විග්‍රහයේ ලේබලයකින් දැක්වේ.' },
            { n: 'AI පරිවර්තනය (තෝරාගත් විට පමණි)', w: 'Google Gemini හෝ Anthropic Claude', u: 'ඔබේ ම යතුරෙන් ක්‍රියා කරයි. වැරදි තිබිය හැකි බැවින් ග්‍රන්ථ සමඟ සසඳන්න.' }] }
    ];
    window.SourcesList = GROUPS;

    const leaf = x => `<li class="src-leaf${x.m ? ' src-main' : ''}"><div class="src-in"><h4>${x.n}</h4><p class="src-w">${x.w}</p><p class="src-u">${x.u}</p>${x.r ? `<p class="src-r">${x.r}</p>` : ''}</div></li>`;
    const html = () => `<div class="panel-card src-hero">
            <span class="src-cord" aria-hidden="true"></span>
            <h2>මූලාශ්‍ර</h2>
            <p>මේ ඇප් එකේ දැක්වෙන කරුණු ගත්තේ පහත සඳහන් ග්‍රන්ථවලිනි. ඒවා රචනා කළ, රැකගත්, සංස්කරණය කළ සියලු උතුමන්ට කෘතඥතාව පුද කරමු.</p>
            <nav class="src-nav" aria-label="මූලාශ්‍ර කාණ්ඩ">${GROUPS.map(g => `<button type="button" data-src="${g.id}" style="--c:${g.c}">${g.t}<b>${g.L.length}</b></button>`).join('')}</nav>
        </div>
        ${GROUPS.map(g => `<section class="src-group" id="src-${g.id}" style="--c:${g.c}"><h3>${g.t}<small>${g.s}</small></h3><ul>${g.L.map(leaf).join('')}</ul></section>`).join('')}
        <div class="panel-card src-note"><p><b>භාවිත කිරීමේ දී:</b> මේ ඇතැම් මූලාශ්‍ර වාණිජ නොවන භාවිතයට පමණක් අවසර දී ඇත. එබැවින් උපුටා ගැනීමේ දී මුල් මූලාශ්‍රය සඳහන් කරන්න.</p>
            <p><b>වැරැද්දක් දුටුවොත්:</b> ඉහළ දකුණේ සැකසුම් (⚙) තුළ “අදහස් / යෝජනා එවන්න” මඟින් දන්වන්න.</p></div>`;

    const el = id => document.getElementById(id);
    function hide() {
        const p = el('viewSourcesPanel'), b = el('btnSources');
        if (p) p.style.display = 'none';
        if (b) b.classList.remove('active');
    }
    window.showSources = function (opts) {
        if (typeof hideKosaPanel === 'function') hideKosaPanel(); else if (window.hidePadaPanel) window.hidePadaPanel();
        AppState.currentMode = 'sources'; AppState.activeKhandaKey = null; AppState.activeSubKhandaId = null;
        if (typeof switchTheme === 'function') switchTheme('intro-shadakara');
        ['viewIntroPanel', 'viewSuttaPanel'].forEach(id => { const e = el(id); if (e) e.style.display = 'none'; });
        const p = el('viewSourcesPanel'); p.innerHTML = html(); p.style.display = 'flex';
        const pager = el('suttaPager'); if (pager) pager.innerHTML = '';
        const bi = el('btnShadakaraIntro'); if (bi) bi.classList.remove('active');
        el('btnSources').classList.add('active');
        if (typeof renderKhandaTreeNavigation === 'function') renderKhandaTreeNavigation();
        if (typeof hideSidebarMenuNow === 'function' && isDrawerMode()) hideSidebarMenuNow();
        if (!(opts && opts.noHistory) && !window.__histRestoring && !(history.state || {}).sources) { try { history.pushState({ sources: 1 }, ''); } catch (e) { /* ignore */ } }
        const vp = el('mainViewport'); if (vp) vp.scrollTop = 0; window.scrollTo(0, 0);
    };
    // වෙනත් ඕනෑම පිටුවක් විවෘත වන විට (සියල්ල hidePadaPanel අමතයි) මෙයද වැසේ
    const prev = window.hidePadaPanel;
    window.hidePadaPanel = function () { hide(); if (prev) prev(); };
    document.addEventListener('DOMContentLoaded', () => {
        const b = el('btnSources'); if (b) b.addEventListener('click', e => { e.stopPropagation(); window.showSources(); });
        const p = el('viewSourcesPanel'); if (p) p.addEventListener('click', e => { const c = e.target.closest('[data-src]'); if (c) el('src-' + c.dataset.src).scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
    });
})();
