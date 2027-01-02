// සමාස සූත්‍ර පිටුවේ “සූත්‍රයෙන් සෑදෙන සියලු පද” හි පදයක් එබූ විට එහි පද සාධනය එතැනම පෙන්වීම.
// සාධන පිටපත් නොකරයි: සමාස පද සාධන (0xb_samasa_*_sadhana), නැතිනම් සමාස සූත්‍රවල උදාහරණ, ඒ දත්තවලින්ම ගනී.
(function (root) {
    const norm = s => String(s || '').replace(/[\u200b-\u200d]/g, '').replace(/\s*\([^()]*\)\s*$/, '').trim();
    const key = s => norm(s).replace(/^\d+\.\s*/, '').replace(/[.\s]+/g, '');
    const khandaOf = id => /_taddhita_/.test(id) ? '5_taddhita' : /_kitaka_/.test(id) ? '7_kitaka' : '4_samasa';

    // → { word, meaning, notes, steps, final_result, item } | null
    function samasaSadhana(DB, word, sutta) {
        const w = norm(word), subs = Object.keys(DB || {}).filter(k => /^0\d+b?_samasa_/.test(k));
        for (const k of [...subs.filter(k => /_sadhana$/.test(k)), ...Object.keys(DB || {}).filter(k => /^0\d+b_(taddhita|kitaka)_.*_sadhana$/.test(k))]) {
            const item = DB[k].find(x => norm(x.word) === w);
            if (item) return { word: item.word, meaning: item.meaning, notes: item.notes || [], steps: [...(item.stem_steps || []), ...(((item.derivations || [])[0] || {}).steps || [])], final_result: item.word, item };
        }
        for (const s of [sutta, ...subs.flatMap(k => DB[k])]) {
            const ex = ((s && s.examples) || []).find(x => x && norm(x.word) === w && (x.steps || []).length);
            if (ex) return { word: ex.word, meaning: '', notes: [], steps: ex.steps, final_result: ex.final_result, item: null };
        }
        return null;
    }

    // නීතියේ සඳහන් සූත්‍රවල රූපසිද්ධි අංක — සූත්‍ර නාමයෙන්ම සොයා ගනී
    let nums = null;
    function ruleNumbers(DB, rule) {
        if (!nums) {
            nums = new Map();
            Object.values(DB || {}).forEach(l => l.forEach(s => { if (Number.isInteger(s.sutta_number) && s.sutta_number > 0 && !s.derivations && !s.is_appendix) nums.set(key(s.sutta_name), s.sutta_number); }));
        }
        return String(rule || '').replace(/\([^()]*\)/g, '').split(/,(?=\s*පකති චස්ස)|\.(?:\s|$)/).map(x => nums.get(key(x))).filter(Boolean);
    }
    if (typeof module === 'object' && module.exports) { module.exports = { samasaSadhana, ruleNumbers }; return; }

    root.samasaWordBadge = function (word, sutta) {
        if (!/^0\d_samasa_/.test((sutta && sutta.sub_khanda_id) || '') || !samasaSadhana(root.SuttaDatabase, word, sutta)) return `<span class="sara-word-badge">${word}</span>`;
        return `<button type="button" class="sara-word-badge sm-word" aria-pressed="false" onclick="showSamasaSadhana(this)">${word}</button>`;
    };
    root.showSamasaSadhana = function (btn) {
        const box = document.getElementById('samasaSadhanaBody'), s = root.AppState && root.AppState.currentSutta;
        if (!box) return;
        const open = btn.getAttribute('aria-pressed') === 'true';
        document.querySelectorAll('.sm-word').forEach(b => { const on = b === btn && !open; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
        const o = open ? null : samasaSadhana(root.SuttaDatabase, btn.textContent, s);
        if (!o) { box.innerHTML = ''; return; }
        const steps = o.steps.map(x => { const n = ruleNumbers(root.SuttaDatabase, x.rule); return { ...x, rule: x.rule + (n.length ? ` <small class="sm-num">(රූ. ${n.join(', ')})</small>` : '') }; });
        box.innerHTML = `<h4 class="sm-title">${o.word} — පද සාධනය</h4>${o.meaning ? `<p class="ks-hint">${o.meaning}</p>` : ''}`
            + root.renderNamaDerivationTable({ steps, final_result: o.final_result })
            + o.notes.map(x => `<p class="ps-note">• ${x}</p>`).join('')
            + (o.item ? `<button type="button" class="ps-form-tab ks-open" onclick="navigateToSutta('${khandaOf(o.item.sub_khanda_id)}', '${o.item.sub_khanda_id}', ${o.item.sutta_number})">${o.word} — පද සාධන පිටුවට ▸</button>` : '');
        // සාධනය තිරයෙන් පහළ නම් පමණක්: එබූ පදය ඉහළට ගෙන, ඒ යටින් සාධනය පෙන්වීම
        if (box.getBoundingClientRect().top > root.innerHeight * 0.55) btn.scrollIntoView({ behavior: 'instant', block: 'start' });
    };
})(typeof window !== 'undefined' ? window : globalThis);
