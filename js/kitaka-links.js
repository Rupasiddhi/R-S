// කිතක පද සාධනය (07b_kitaka_pada_sadhana) හි පද, ඒවා සෑදීමට අදාළ සූත්‍රවලට සම්බන්ධ කිරීම.
// සාධන පිටපත් නොකරයි: “අදාළ විශේෂ සූත්‍ර” (sutta_refs) හා පියවරවල යෙදුණු කිතක සූත්‍ර (රූ. 543–684) එම දත්තවලින්ම ගනී.
// එබැවින් කිතක පද සාධනයට අලුතින් එක් කරන පදයක් අදාළ සූත්‍ර පිටුවලටද ඉබේම එයි. ඇප් එකට හා MCP (api/_lib/data.js) දෙකටම පොදුය.
(function (root) {
    const SUB = '07b_kitaka_pada_sadhana';
    const key = s => String(s || '').replace(/[\u200b-\u200d]/g, '').replace(/^\d+\.\s*/, '').replace(/\s*\([^()]*\)\s*$/, '').replace(/[.\s]+$/, '').trim();
    // → [{ item, at: [stem_steps හි මේ සූත්‍රය යෙදෙන පියවර], notes: පියවරක් නොවේ නම් සූත්‍රය සඳහන් සටහන් }]
    function kitakaLinks(DB, sub, sutta) {
        const n = sutta && sutta.sutta_number;
        if (!Number.isInteger(n) || n < 1 || sutta.is_appendix || /_sadhana$/.test(sub || '')) return [];
        const name = key(sutta.sutta_name);
        return ((DB || {})[SUB] || []).map(item => {
            const at = (item.stem_steps || []).map((s, i) => key(s.rule) === name ? i : -1).filter(i => i >= 0);
            const ref = (String(item.sutta_refs || '').match(/\d+/g) || []).map(Number).includes(n);
            if (!ref && !(at.length && n >= 543 && n <= 684)) return null;
            return { item, at, notes: at.length ? [] : (item.notes || []).filter(x => /රූ\. \d/.test(x)) };
        }).filter(Boolean);
    }
    if (typeof module === 'object' && module.exports) { module.exports = kitakaLinks; return; }
    root.kitakaLinks = kitakaLinks;

    let now = [];
    root.showKitakaLink = function (i) {
        const o = now[i], box = document.getElementById('kitakaLinkBody');
        if (!o || !box) return;
        document.querySelectorAll('.ks-tabs .ps-form-tab').forEach((b, k) => { b.classList.toggle('active', k === i); b.setAttribute('aria-pressed', k === i); });
        box.innerHTML = (o.at.length ? `<p class="ks-hint">මෙම සූත්‍රය යෙදෙන පියවර: <strong>${o.at.map(x => x + 1).join(', ')}</strong></p>`
            : `<p class="ks-hint">මෙම සූත්‍රය වෙනම පියවරක් ලෙස නොයෙදේ.</p>${o.notes.map(x => `<p class="ps-note">• ${x}</p>`).join('')}`)
            + root.renderNamaDerivationTable({ steps: o.item.stem_steps, final_result: o.item.word })
            + `<button type="button" class="ps-form-tab ks-open" onclick="navigateToSutta('7_kibbhidhana', '${SUB}', ${o.item.sutta_number})">${o.item.word} — විභක්තිය සහිත සම්පූර්ණ පද සාධනය ▸</button>`;
        const rows = box.querySelectorAll('tbody tr:not(.deriv-part)');
        o.at.forEach(x => rows[x] && rows[x].classList.add('ks-hit'));
    };
    // සූත්‍ර පිටුවට කාඩ්පත එක් කිරීම (js/app.js selectSuttaItem): උදාහරණවලට පසුව, සටහන් හා ටීකාවලට පෙර
    root.renderKitakaLinks = function (num, sub) {
        const panel = document.getElementById('viewSuttaPanel'), s = root.AppState && root.AppState.currentSutta;
        if (!panel || !s || String(s.sutta_number) !== String(num)) return;
        now = kitakaLinks(root.SuttaDatabase, sub, s);
        if (!now.length) return;
        const card = document.createElement('div');
        card.className = 'panel-card nama-derivation-card ks-card';
        card.innerHTML = `<h3 class="section-heading"><span class="heading-icon">⚙️</span> මෙම සූත්‍රයට අදාළ කිතක පද සාධන <span class="kk-tika-hint">(${now.length}) — පදයක් ක්ලික් කරන්න</span></h3>
            <div class="ps-form-tabs ks-tabs">${now.map((o, i) => `<button type="button" class="ps-form-tab" onclick="showKitakaLink(${i})"><span class="ps-form-tab-word">${o.item.word}</span></button>`).join('')}</div>
            <div id="kitakaLinkBody"></div>`;
        const ex = panel.querySelector('#saraDerivationContainer'), after = ex && ex.closest('.panel-card'), before = [...panel.children].find(x => x.classList.contains('kkn-panel'));
        if (after) after.after(card); else if (before) before.before(card); else panel.appendChild(card);
        root.showKitakaLink(0);
    };
})(typeof window !== 'undefined' ? window : globalThis);
