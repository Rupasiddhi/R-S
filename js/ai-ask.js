/* ප්‍රශ්න ඇසීම: පරිශීලකයාගේම ChatGPT / Claude ගිණුමෙන්, Rupasiddhi මෙවලම් යොදාගෙන.
   ප්‍රශ්නය සබැඳියෙන් එහි කොටුවේ ලියැවේ; යවන්නේ පරිශීලකයායි. මෙතැනින් කිසිවක් නොයවයි.
   Gemini ඇප් එක මෙහි නැත: එය සබැඳියකින් ප්‍රශ්නයක් භාර නොගනී (පරිවර්තනයට: js/vakya-view.js gemcBox). */
window.RSAsk = (function () {
    'use strict';
    const C = window.RSConnect; if (!C) return null;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const en = () => !!(window.I18n && I18n.en), lang = () => (en() ? 'en' : 'si');
    const TO = { gpt: ['https://chatgpt.com/', 4000], claude: ['https://claude.ai/new', 7000] };
    let q = '', ctx = {}, open = false;
    // ඉංග්‍රීසි දර්ශනයේදී පාළි පාඨය රෝම අකුරින්
    const pali = t => (en() && window.PadaEngine ? PadaEngine.toRoman(t) : t);
    /* සූදානම් ප්‍රශ්න: [ලේබලය, සිංහල, English]; w = සෙවූ පදය, t = පරිවර්තන පාඨය */
    const READY = [
        ['මේ පාඨයේ විභක්ති', c => c.text && `මේ පාඨයේ එක් එක් පදයේ විභක්තිය කුමක්ද? එය යෙදී ඇත්තේ ඇයි?\n\n${c.text}`, c => c.text && `Which case is each word of this passage in, and why is it used?\n\n${pali(c.text)}`],
        ['පදයක් සෑදෙන හැටි', c => `“${c.word || 'පුරිසෙන'}” පදය සෑදෙන්නේ කෙසේද? පියවරෙන් පියවර, සූත්‍ර සමඟ පෙන්වන්න.`, c => `How is the word “${pali(c.word || 'පුරිසෙන')}” formed? Show it step by step, with the suttas.`],
        ['සූත්‍රයක් පහදන්න', () => '“සරා සරෙ ලොපං” සූත්‍රය උදාහරණ සහිතව සරලව පහදන්න.', () => 'Explain the sutta “sarā sare lopaṃ” simply, with examples.'],
        ['ධාතුවක අර්ථය', () => '“ගමු” ධාතුවේ අර්ථ, ගණය හා රූප මොනවාද?', () => 'What are the meanings, the gaṇa and the forms of the root “gamu”?'],
        ['කාරකයක් පහදන්න', () => 'සම්පදාන කාරකය යෙදෙන්නේ කුමන තැන්වලද? සූත්‍ර හා උදාහරණ දෙන්න.', () => 'Where is the sampadāna kāraka used? Give the suttas and examples.']
    ];
    function link(who) {
        const [base, max] = TO[who], t = q.trim(); if (!t) return { url: '', paste: false };
        const u = `${base}?q=${encodeURIComponent(C.question(who, lang()) + t)}`; return u.length <= max ? { url: u, paste: false } : { url: base, paste: true };
    }
    const btn = (who, name) => { const l = link(who); return `<a class="pv-open" data-rsask="${who}" ${l.url ? `href="${esc(l.url)}"` : 'aria-disabled="true"'} target="_blank" rel="noopener noreferrer">${name}</a>`; };
    const btns = () => btn('gpt', 'ChatGPT ගෙන් අසන්න ↗') + btn('claude', 'Claude ගෙන් අසන්න ↗');
    const chips = () => READY.map((r, i) => (r[1](ctx) ? `<button type="button" class="sr-chip" data-rsready="${i}">${r[0]}</button>` : '')).join('');
    // c: { word } හෝ { text } — සූදානම් ප්‍රශ්නවලට යොදන පදය / පාඨය
    function card(c) {
        ctx = c || {};
        return `<details class="panel-card pv-card vk-box rs-ask" id="rsAsk" ${open ? 'open' : ''}><summary><h2 class="pv-title">❓ ප්‍රශ්නයක් අසන්න</h2></summary>
            <p class="pv-hint">පාළි ව්‍යාකරණ ප්‍රශ්නයක් ඔබේම ChatGPT හෝ Claude ගිණුමෙන් අසන්න. රූපසිද්ධියේ සූත්‍ර හා පොත් බලා, මූලාශ්‍රය සමඟ පිළිතුරු දෙන ලෙස පණිවිඩයෙන් ඉල්ලයි.</p>
            <label for="rsAskQ">ඔබේ ප්‍රශ්නය</label><textarea id="rsAskQ" rows="3">${esc(q)}</textarea>
            <p class="rs-ask-h">සූදානම් ප්‍රශ්න (ඔබා වෙනස් කරගන්න)</p><div class="pv-ex">${chips()}</div>
            <div class="rs-ask-b">${btns()}</div><p class="rs-ask-msg pv-hint" role="status"></p>
            <p class="pv-hint">පළමු වර පමණක්, ඔබේ ගිණුමට Rupasiddhi එක් කළ යුතුයි: <a href="connect.html#${lang()}-chatgpt" target="_blank" rel="noopener">ChatGPT ↗</a> · <a href="connect.html#${lang()}-claude" target="_blank" rel="noopener">Claude ↗</a></p></details>`;
    }
    const paint = () => { const b = document.querySelector('#rsAsk .rs-ask-b'); if (b) b.innerHTML = btns(); };
    const say = t => { const m = document.querySelector('#rsAsk .rs-ask-msg'); if (m) m.textContent = t; };
    document.addEventListener('input', e => { if (e.target.id === 'rsAskQ') { q = e.target.value; say(''); paint(); } });
    document.addEventListener('toggle', e => { if (e.target.id === 'rsAsk') open = e.target.open; }, true);
    document.addEventListener('click', async e => {
        const r = e.target.closest('[data-rsready]'), a = e.target.closest('[data-rsask]');
        if (r) { const x = READY[+r.dataset.rsready], i = document.getElementById('rsAskQ'); q = i.value = x[en() ? 2 : 1](ctx); say(''); paint(); i.focus(); return; }
        if (!a) return; const who = a.dataset.rsask, name = who === 'gpt' ? 'ChatGPT' : 'Claude';
        if (!q.trim()) { say('පළමුව ප්‍රශ්නය ලියන්න.'); document.getElementById('rsAskQ').focus(); return; }
        const long = link(who).paste, ok = await C.copy(C.question(who, lang()) + q.trim());
        say(!ok ? `පිටපත් කිරීමට නොහැකි විය; ප්‍රශ්නය ${name} හි අතින් අලවන්න.` : long ? `✓ ප්‍රශ්නය දිගු නිසා පිටපත් කළා. ${name} හි පණිවිඩ කොටුවේ අලවා (Paste) යවන්න.` : `✓ ප්‍රශ්නය පිටපත් කළා. ${name} හි එය ලියැවී නැත්නම් අලවන්න.`);
    });
    document.addEventListener('rslang', () => { paint(); document.querySelectorAll('#rsAsk a[href^="connect.html"]').forEach(x => x.setAttribute('href', x.getAttribute('href').replace(/#(si|en)-/, `#${lang()}-`))); });
    // සැකසුම් පැනලයෙන්: පද පිටුව විවෘත කර ප්‍රශ්න කොටසට යයි
    function show() {
        open = true; let d = document.getElementById('rsAsk'); const p = document.getElementById('viewPadaPanel');
        if (!d || !p || p.style.display === 'none') { window.showPadaVigraha(''); d = document.getElementById('rsAsk'); }
        if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); document.getElementById('rsAskQ').focus({ preventScroll: true }); }
    }
    return { card, show };
})();
