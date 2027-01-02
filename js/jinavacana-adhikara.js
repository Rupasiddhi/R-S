// ==========================================================================
// ජිනවචනයුත්තං හි — සියලු නාම/සමාස/තද්ධිත පද සාධනවල මුල් පියවර
// ප්‍රාතිපදිකය සිද්ධ කිරීමට පෙර "ජිනවචනයුත්තං හි." සූත්‍රය පළමු පියවර ලෙස එක් කරයි
// (නාමකණ්ඩයේ 60 වන සූත්‍රයේ උදාහරණයේ මෙන්).
// ==========================================================================
(function () {
    const RULE = 'ජිනවචනයුත්තං හි.';
    const STARTS = [/^ලිඞ්ගඤ්ච නිපච්චතෙ/, /^තතො ච විභත්තියො/, /^ලිඞ්ගත්ථෙ පඨමා/];
    const SKIP_SUB = /^(00_sandhi_intro|01_sanna|02_sara|03_byanjana|04_niggahita|05_pakati|0\d_akhyata|0\d_kitaka|07_abyaya)/;

    const NAMA_SUB = /^0[1-6]b?_(pullinga|itthilinga|napumsakalinga|sabbanama|alinga|vibhattippaccaya)/;

    function fix(steps, anyRule) {
        if (!Array.isArray(steps) || !steps.length) return;
        const first = steps[0] || {};
        const rule = String(first.rule || '').trim();
        if (rule.indexOf('ජිනවචනයුත්තං හි') !== -1) return;
        if (!anyRule && !STARTS.some(re => re.test(rule))) return;
        const f = String(first.formula || '').trim();
        const stem = f.split(' + ')[0].replace(/\s*\(.*\)\s*$/, '').trim();
        if (!stem || /[~\[\]→=]/.test(stem)) return;
        steps.unshift({ formula: stem, rule: RULE });
    }

    // ආදේශ සූත්‍ර ("සො.", "අතො නෙන." ආදිය) — "සි → ඔ" ආදේශයක් බැවින් කොටුවක් සහිත ආදේශ ආකාරයෙන් (සි→ඔ) පෙන්වයි
    const SUBST_RULES = /^(සො\.|සබ්බයොනීනමාඑ|අතො නෙන|සබ්බනාමකාරතෙ පඨමො|ඝපතො ස්මිංසානං|ත්‍රතොථෙසු)/;
    function fixSubst(steps) {
        (steps || []).forEach(st => {
            if (!st || !SUBST_RULES.test(String(st.rule || '').trim())) return;
            const m = String(st.formula || '').match(/^(.*\+ )(\S+) → (\S+)$/);
            if (m) st.formula = m[1] + m[2] + '→' + m[3];
        });
    }

    // ඉත්ථිප්පච්චයන්ත ශබ්ද (කඤ්ඤ + ආ, නද + ඊ, භික්ඛු + ඉනී …): පොතේ මෙන් සාධන දෙකකි —
    // (1) ප්‍රකෘතිය (කඤ්ඤා) සෑදීම, (2) එම ප්‍රකෘතියෙන් විභක්ති රූපය සෑදීම. දෙකම "ජිනවචනයුත්තං හි" යන්නෙන් ඇරඹේ.
    const ITTHI = /^(ඉත්ථියමතො ආප්පච්චයො|නදාදිතො වා ඊ|ණව ණික|පතිභික්ඛුරාජීකාරන්තෙහි ඉනී)/;
    const rule = s => String((s && s.rule) || '').trim(), LINGA = 'ලිඞ්ගඤ්ච නිපච්චතෙ.';
    function splitStem(steps) {
        if (!Array.isArray(steps) || !steps.length || !/^ලිඞ්ගඤ්ච නිපච්චතෙ/.test(rule(steps[0]))) return;
        const p = steps.findIndex(s => ITTHI.test(rule(s))), n = steps.findIndex((s, i) => i > p && /^තද්ධිතසමාසකිතකා/.test(rule(s)));
        if (p < 1 || n < 0) return;
        const stem = steps[n].formula;
        steps[0] = { formula: String(steps[0].formula).split(/\s*\+\s*/)[0].trim(), rule: RULE, part: 1 };
        steps.splice(n, 0, { formula: stem, rule: RULE, part: 2 }, { formula: stem, rule: LINGA });
    }
    // ස්වර ලොපයට පෙර "පුබ්බමධොඨිතමස්සරං සරෙන වියොජයෙ" (ස්වරය වෙන් කිරීම) නැති තැන්වලට එය එක් කරයි
    const VIYOJ = 'පුබ්බමධොඨිතමස්සරං සරෙන වියොජයෙ.';
    function fixViyoja(steps) {
        for (let i = 1; i < (steps || []).length; i++) {
            const f = String(steps[i].formula || '');
            if (!/^සරලොපොමාදෙස/.test(rule(steps[i])) || !/්\s*-\s*~[අආඉඊඋඌඑඔ]~/.test(f) || /පුබ්බමධොඨිත/.test(rule(steps[i - 1]) + rule(steps[i]))) continue;
            steps.splice(i++, 0, { formula: f.replace(/~/g, '').split(' → ')[0], rule: VIYOJ });
        }
    }
    // සාධනයේ කොටස් දෙකේ මාතෘකා
    window.sadhanaPart = (steps, i) => {
        const p = steps[i].part, two = steps.find(s => s.part === 2);
        return !p || !two ? '' : p === 1 ? `1. “${two.formula}” ප්‍රකෘතිය සෑදීම` : `2. “${two.formula}” ප්‍රකෘතියෙන් විභක්ති රූපය සෑදීම`;
    };

    const db = window.SuttaDatabase || {};
    Object.keys(db).forEach(sub => {
        if (SKIP_SUB.test(sub)) return;
        (db[sub] || []).forEach(s => {
            ['examples', 'derivations'].forEach(k => (s[k] || []).forEach(ex => { fixSubst(ex.steps); splitStem(ex.steps); fixViyoja(ex.steps); fix(ex.steps, NAMA_SUB.test(sub)); }));
        });
    });
})();
