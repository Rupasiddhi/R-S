// සන්ධි කාණ්ඩයේ මුල: රූපසිද්ධියේ ආරම්භක ගාථා, තේරුම හා සන්නය (data/1_sandhi/00_sandhi_intro.js)
function renderSandhiIntro(s, targetContainerId = 'viewSuttaPanel') {
    const el = document.getElementById(targetContainerId);
    if (!el || !s) return;
    const md = parseSannaMarkdownBold, [namo, ...verses] = s.vutti.split('\n\n'), mean = s.vutti_meaning.split('\n'), sanna = s.vutti_sanna.split('\n');
    const strip = t => t.replace(/^\d+\. /, ''), [lead, ...points] = s.extended_commentary.split('\n');
    el.innerHTML = `
        <div class="panel-card sanna-banner-card">
            <div class="tag-row" style="display:flex; gap:0.5rem; align-items:center; margin-bottom:0.4rem; flex-wrap:wrap;">
                <span class="sanna-category-badge">${s.sutta_type}</span>
                <span class="badge badge-khanda">${s.khanda_badge}</span>
            </div>
            <h2 class="sanna-sutta-title">${s.sutta_name}</h2>
            <p class="namo-text" lang="pi">${namo}</p>
        </div>
        ${verses.map((v, i) => `
        <section class="panel-card" aria-label="${['පළමු', 'දෙවන'][i]} ගාථාව">
            <h3 class="section-heading">${['පළමු', 'දෙවන'][i]} ගාථාව</h3>
            <p class="home-verse" lang="pi" style="text-align:center">${strip(v).split('\n').map(l => `<span>${l}</span>`).join('')}</p>
            <div class="sanna-vutti-box">
                <span class="vutti-label">තේරුම:</span>
                <div class="sanna-vutti-meaning"><p>${strip(mean[i])}</p></div>
                <p class="sanna-vm-note">සන්දේහවිඝාතනී සන්නය අනුව මේ ඇප් එකට සකස් කළ සරල තේරුමකි.</p>
                <hr class="sanna-sanna-divider">
                <span class="vutti-label">පදයෙන් පද සන්නය:</span>
                <div class="sanna-vutti-sanna-box"><p class="sanna-sanna-text">${md(strip(sanna[i]))}</p></div>
            </div>
        </section>`).join('')}
        <details class="home-more">
            <summary>ගාථාවලින් දැක්වෙන කරුණු</summary>
            <div class="home-more-body"><div class="panel-card"><p class="sanna-vm-note">${lead.replace(/^.*?\((.*)\):$/, '$1')}</p>${points.map(p => `<p style="margin:0.5rem 0; line-height:1.9">${md(p)}</p>`).join('')}</div></div>
        </details>
        <div class="panel-card"><p class="sanna-vm-note">මූලාශ්‍රය: ${s.source}. ${s.corrections}</p></div>`;
}
