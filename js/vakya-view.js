/* පාළි වාක්‍ය / ඡේද පරිවර්තන පිටුව:
   ත්‍රිපිටක පෙළ නම් බුද්ධ ජයන්ති පරිවර්තනය; පරිශීලකයාගේ යතුරෙන් AI පරිවර්තනය හා AI සඳහා සකස් කළ පාඨය. */
(function () {
    'use strict';
    const V = window.Vakya, U = window.PadaUI, E = window.PadaEngine; if (!V || !U || !E) return;
    const DIR = 'data/12_bjt/', S = E.toSinhala, MAXW = 150;
    V.setLoader(async f => {
        if (f === 'meta.js') return new Promise((ok, no) => { const s = document.createElement('script'); s.src = DIR + f; s.onload = () => ok(); s.onerror = () => { s.remove(); no(new Error(f)); }; document.head.appendChild(s); });
        const r = await fetch(DIR + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer();
    });
    // පාඨය සෙවීම හා AI පණිවිඩය: js/ai-message.js
    const { plain, sinh, atCite, chunks, search, atSearch, message, claudeLink, glossOf } = window.PaliMessage({ E, V, PS: window.PaliSinhala, AT: window.Atuwa, VV: window.Vivarana, MK: window.MahaKosa, PG: window.Pothgula, AB: window.Abhidhana, SN: window.SinhalaNama, DT: window.Dhatu });
    const aiChunks = (q, w) => chunks(q, w || wantNow);
    const T = { q: '', parts: null, ai: null, words: [], busy: 0, err: 0 }; let seq = 0;
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const EX = ['මනොපුබ්බඞ්ගමා ධම්මා මනොසෙට්ඨා මනොමයා', 'Appamādo amatapadaṃ, pamādo maccuno padaṃ', 'සබ්බපාපස්ස අකරණං කුසලස්ස උපසම්පදා'];

    // tipitaka.lk සංකේත: **තද**, __යටි ඉර__, $$…$$, {අධෝලිපි}. පාඨය වෙනස් නොවේ; හැඩගැස්වීම පමණි.
    const mark = h => h.replace(/\*\*([^*]*)\*\*/g, '<b>$1</b>').replace(/__([^_]*)__/g, '<u>$1</u>').replace(/\$\$([^$]*)\$\$/g, '$1').replace(/\{([^}]*)\}/g, '<sup>$1</sup>').replace(/\n/g, '<br>');
    function paliHtml(t, hit) {
        return mark(esc(t).replace(/(\{[^}]*\})|([\u0d80-\u0ddf][\u0d80-\u0ddf\u200d’‘]*)/g, (m, fn, w) => {
            if (fn) return fn;
            const r = E.toRoman(w.replace(/[’‘]/g, '')); return `<span class="pv-w${hit && hit.has(V.norm(r)) ? ' pv-hit' : ''}" data-w="${r}">${w}</span>`;
        }));
    }
    const cite = r => `${r.path.map(esc).join(' › ')} · පි. ${r.page}`;
    const hitSet = t => new Set(V.tokens(t).map(x => x.n));
    function resultHtml(r, text) {
        const hit = hitSet(text);
        const notes = r.notes.map(([p, [a, b]]) => [...a, ...b].map(x => `<li>${mark(esc(x))}</li>`).join('')).join('');
        return `${r.entries.map(e => `<div class="vk-pair"><p class="vk-pali" lang="pi">${paliHtml(e.pali, hit)}</p>${e.sinh.trim() ? `<p class="vk-sinh" lang="si">${mark(esc(e.sinh))}</p>` : '<p class="pv-hint">මෙහි සිංහල පරිවර්තනයක් මූලාශ්‍රයේ නැත.</p>'}</div>`).join('')}
            <cite class="pv-src">${cite(r)}</cite>${notes ? `<details class="pv-tense"><summary>මේ පිටුවේ අධෝලිපි</summary><ul class="vk-notes">${notes}</ul></details>` : ''}`;
    }
    /* අට්ඨකථා හා ටීකා (js/atuwa.js): පාඨය ඇති තැන් හා එය විවරණය කරන ඡේද */
    const AT = window.Atuwa;
    const atFound = p => (p.at && p.at.found.length ? p.at.found : null);
    function atText(q, at, hit) {
        const f = AT.excerpt(q.text, at, 520), h = t => paliHtml(sinh(t), hit).replace(/\*\*/g, '');
        return `<blockquote class="pv-q"><p lang="pi">${h(f || q.text)}</p><cite>${esc(atCite(q))}</cite>${f ? `<details class="pv-tense"><summary>සම්පූර්ණ ඡේදය</summary><p lang="pi">${h(q.text)}</p></details>` : ''}</blockquote>`;
    }
    function atHtml(p) {
        if (!AT) return '';
        if (p.at === undefined) return '<div class="panel-card pv-card pv-hint">⏳ අට්ඨකථා හා ටීකාවල සොයමින්…</div>';
        if (!p.at) return '<div class="panel-card pv-card"><p class="pv-warn">අට්ඨකථා හා ටීකා දත්ත පූරණය කිරීමට නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කරන්න.</p></div>';
        const hit = hitSet(p.text), src = r => `<blockquote class="pv-q">${r.paras.map(q => { const f = AT.excerpt(q.text, Math.max(0, firstHit(q.text, p.text)), 520); return `<p lang="pi">${paliHtml(sinh(f || q.text), hit).replace(/\*\*/g, '')}</p>`; }).join('')}<cite>${esc(atCite(r.paras[0]))}</cite></blockquote>`;
        const F = p.at.found, b = p.found[0], pc = F.length ? Math.round(F[0].cover * 100) : 0; let o = '';
        if (F.length && !b) o += U.card('📜 අට්ඨකථා හා ටීකා පෙළේ ඇත', `<p class="pv-hint">${pc === 100 ? '✓ දුන් පාඨය සම්පූර්ණයෙන්ම හමු විය.' : `දුන් පාඨයෙන් ${pc}%ක් ගැළපේ; පාඨ වෙනස්කම් තිබිය හැක.`} මේ ග්‍රන්ථවල සිංහල පරිවර්තනයක් යෙදුමේ නැත; පරිවර්තනය AI මඟින් ලබාගන්න.</p>${src(F[0])}${F.length > 1 ? `<details class="pv-tense"><summary>මේ පාඨය ඇති වෙනත් තැන් (${F.length - 1})</summary>${F.slice(1).map(src).join('')}</details>` : ''}`);
        if (p.at.notes.length) o += U.card('📑 අට්ඨකථා හා ටීකා විවරණය', `<p class="pv-hint">මේ පාඨයේ පද උපුටා විවරණය කරන ඡේද (ස්වයංක්‍රීයව තෝරාගත්). AI පරිවර්තනයටද මේවා යොදාගනී.</p>${p.at.notes.map(x => atText(x.p, x.at, hit)).join('')}`);
        if (F.length && b) o += U.card('📜 අට්ඨකථා හා ටීකාවල උපුටා ඇති තැන්', `<details class="pv-tense"><summary>තැන් ${F.length}ක්</summary>${F.map(src).join('')}</details>`);
        return o;
    }
    // ඡේදයේ, දුන් පාඨයේ පද දෙකක් එක ළඟ එන මුල් තැන
    function firstHit(t, q) { const h = new Set(V.pairs(V.tokens(q))), k = V.tokens(t.replace(/\*\*/g, '  ')), g = V.pairs(k), i = g.findIndex(x => h.has(x)); return i < 0 ? 0 : k[i].at; }
    function partHtml(p) {
        const b = p.found[0];
        if (!b && atFound(p)) return '';
        if (!b) return U.card('📖 ත්‍රිපිටක පෙළේ හමු නොවීය', `<p class="vk-q" lang="pi">${paliHtml(p.show)}</p><p class="pv-hint">${p.short ? 'ත්‍රිපිටකයේ සෙවීමට අවම වශයෙන් පද දෙකක් අවශ්‍යයි.' : 'මේ පාඨය බුද්ධ ජයන්ති ත්‍රිපිටක පෙළේ හෝ අට්ඨකථා හා ටීකා පෙළේ හමු නොවීය (පට්ඨානය මෙහි ඇතුළත් නැත).'} AI පරිවර්තනය ඉහතින් ලබාගන්න.</p>`);
        const pc = Math.round(b.cover * 100);
        return U.card('📖 බුද්ධ ජයන්ති පරිවර්තනය', `<p class="pv-hint">${pc === 100 ? '✓ දුන් පාඨය ත්‍රිපිටක පෙළේ ඇත.' : `දුන් පාඨයෙන් ${pc}%ක් මේ ඡේදයට ගැළපේ; පාඨ වෙනස්කම් තිබිය හැක.`} ගැළපෙන පද තද පාටින් දැක්වේ. සම්පූර්ණ ඡේදයේ පරිවර්තනය මෙහි ඇත.</p>${resultHtml(b, p.text)}
            ${p.found.length > 1 ? `<details class="pv-tense"><summary>මේ පාඨය ඇති වෙනත් තැන් (${p.found.length - 1})</summary>${p.found.slice(1).map(r => `<div class="vk-other">${resultHtml(r, p.text)}</div>`).join('')}</details>` : ''}`);
    }
    // පද විග්‍රහ කොටුවට යටින් පෙනෙන වෙනම කාඩ්පත
    const keyBox = () => (window.PaliAI ? `<details class="vk-key pv-tense"><summary>🤖 AI යතුර: ${PaliAI.status()}</summary>${PaliAI.formHtml()}</details>` : '');
    const boxCard = (open, slim) => `<details class="panel-card pv-card vk-box" ${open ? 'open' : ''}><summary><h2 class="pv-title">📖 වාක්‍ය හා ඡේද පරිවර්තනය</h2></summary>
            <form id="vakyaForm"><label for="vakyaInput">පාළි වාක්‍යයක් හෝ ඡේදයක් ලියන්න / අලවන්න</label><textarea id="vakyaInput" rows="${slim ? 2 : 4}" maxlength="8000" placeholder="සිංහල හෝ Roman අකුරින්…">${esc(T.q)}</textarea><button type="submit">පරිවර්තනය කරන්න</button></form>
            ${slim ? '' : `<div class="pv-ex">${EX.map(x => `<button type="button" class="sr-chip" data-vakya="${esc(x)}">${esc(x)}</button>`).join('')}</div>`}${slim ? '' : keyBox()}</details>`;
    /* AI පරිවර්තනය (js/ai.js) — පරිශීලකයාගේම API යතුරෙන්; ඔබන තෙක් කිසිවක් නොයවයි */
    const A = window.PaliAI;
    const copyBox = () => `<details class="pv-tense"><summary>යතුරක් නැතිව: පිටපත් කර වෙනත් AI ඇප් එකකට දමන්න</summary><p class="pv-hint">පාළි පාඨය, නීති, පද විග්‍රහය හා අට්ඨකථා/ටීකා විවරණ පිටපත් වේ. එය ඔබ භාවිත කරන AI ඇප් එකක අලවන්න.</p><button type="button" class="pv-open" data-vk="ai">පිටපත් කරන්න</button><p class="vk-aimsg" role="status"></p></details>`;
    /* තමන්ගේ Gemini ගිණුමෙන් (Free / Pro), යතුරක් නැතිව: උපදෙස් හා පාඨය පිටපත් කර Gemini විවෘත කරයි; අලවන්නේ පරිශීලකයායි.
       Free ගිණුමේ කියවිය හැකි ප්‍රමාණය (ටෝකන 32,000) ඉක්මවන විට විවරණ කෙටි කරයි; දිගු පාඨ කොටස් වශයෙන් */
    const GEM = 'https://gemini.google.com/app', GEM_MAX = 28000, GEM_LIM = [{}, { dict: 2, other: 3, bj: 5000 }, { dict: 1, other: 0, bj: 5000, at: 8000 }, { dict: 1, other: 0, bj: 3000, at: 5500, n: 5 }, { dict: 1, other: 0, bj: 2500, at: 4000, n: 4 }, { dict: 0, other: 0, bj: 2500, at: 4000, n: 4 }, { dict: 0, other: 0, roots: 0, bj: 3000, at: 4000, n: 6 }, { dict: 0, other: 0, roots: 0, bj: 1500, at: 2000, n: 3 }];
    const gemini = { key: '', p: null };
    // ගිණුම: Free නම් සීමාවට ගැළපෙන සේ කෙටි කරයි; Pro නම් API මාර්ගයේ මෙන් කිසිවක් කෙටි නොකරයි
    const PLAN = { free: ['Free ගිණුම', 'සීමාවට ගැළපෙන සේ විවරණ කෙටි කර යවයි'], pro: ['Pro ගිණුම (ගෙවන)', 'අටුවා-ටීකා හා පද විග්‍රහය කිසිවක් කෙටි නොකර යවයි'] };
    let plan = 'free'; try { if (localStorage.getItem('rsGemPlan') === 'pro') plan = 'pro'; } catch (e) { /* පෙරනිමිය */ }
    async function geminiBuild(i) {
        const pro = plan === 'pro', q = T.q, ch = aiChunks(q); let parts = T.parts, prev = '';
        if (ch.length > 1) { parts = await search(ch[i]); if (AT) for (const p of parts) p.at = await atSearch(p.text).catch(() => null); prev = i ? ch[i - 1].slice(-700) : ''; } else if (T.atP) { await T.atP; parts = T.parts; }
        const head = `${window.PaliPrompt.chatFor(wantNow)}\n\n---\n\n`; let t = '', cut = 0;
        for (const l of GEM_LIM) { t = head + await message(ch[i], parts || [], prev, null, l); if (pro || t.length <= GEM_MAX) break; cut = 1; }
        // තවමත් දිග නම් පද විග්‍රහයේ අග පේළි අඩු කරයි; පාළි පාඨය කිසිදා නොකපයි
        if (!pro && t.length > GEM_MAX) t = t.replace(/(<automatic_word_analysis>\n)([\s\S]*?)(\n<\/automatic_word_analysis>)/, (m, a, b, c) => { const k = Math.max(0, b.length - (t.length - GEM_MAX)); return a + b.slice(0, b.lastIndexOf('\n', k) + 1).trimEnd() + c; });
        return { t, cut };
    }
    // එකම පාඨය නැවත නොසාදයි: දෙවන වර එබූ විට වහාම පිටපත් වේ
    function geminiText(i) {
        const key = [T.q, wantNow, plan, i, inEn() ? 'en' : 'si', T.parts ? 1 : 0].join('|');
        if (gemini.key !== key) { gemini.key = key; const p = gemini.p = geminiBuild(i); p.catch(() => { if (gemini.p === p) gemini.key = ''; }); }
        return gemini.p;
    }
    const geminiBox = () => { const n = aiChunks(T.q).length; return `<div class="vk-gem"><fieldset class="ai-want"><legend>ඔබේ Gemini ගිණුම</legend>${Object.keys(PLAN).map(k => `<label class="${k === plan ? 'on' : ''}"><input type="radio" name="gemPlan" value="${k}" ${k === plan ? 'checked' : ''}><span><b>${PLAN[k][0]}</b><small>${PLAN[k][1]}</small></span></label>`).join('')}</fieldset><div class="vk-gemb">${Array.from({ length: n }, (_, i) => `<button type="button" class="pv-pdf" data-gemini="${i}">✨ Gemini හි අසන්න${n > 1 ? ` · කොටස ${i + 1} / ${n}` : ''}</button>`).join('')}</div>
            <p class="pv-hint">API යතුරක් නැතිව, ඔබේම Gemini ගිණුමෙන් (Free හෝ Pro). උපදෙස් හා මේ පාඨය පිටපත් වී Gemini විවෘත වේ; එහි කොටුවේ අලවා (Paste) යවන්න.</p>${n > 1 ? '<p class="pv-hint">පාඨය දිගු නිසා කොටස් කර ඇත. එක් කොටසක පිළිතුර ලැබුණු පසු ඊළඟ කොටස අලුත් චැට් එකක අලවන්න.</p>' : ''}<div class="vk-gemmsg" role="status"></div></div>`; };
    async function geminiAsk(b) {
        const my = seq, w = wantNow, pl = plan, all = [...b.parentNode.querySelectorAll('button')], label = b.innerHTML, say = h => { const s = document.querySelector('.vk-gemmsg'); if (s) s.innerHTML = h; };
        all.forEach(x => { x.disabled = true; }); b.textContent = '⏳ සකසමින්…'; say(''); let r = null, ok = false;
        try { r = await geminiText(+b.dataset.gemini); if (my !== seq || w !== wantNow || pl !== plan) return; ok = await copy(r.t); } catch (e) { console.error(e); } finally { all.forEach(x => { x.disabled = false; }); b.innerHTML = label; }
        if (!r) { say('<p class="pv-warn">පාඨය සකස් කළ නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.</p>'); return; }
        if (!ok) { say('<p class="pv-warn">පිටපත් කළ නොහැකි විය. බොත්තම නැවත ඔබන්න.</p>'); return; }
        // Gemini විවෘත වීම බ්‍රවුසරය අවහිර කළොත් සබැඳිය පහත ඇත
        say(`<p>✓ පිටපත් කළා. දැන් Gemini හි කොටුවේ අලවා (Paste) යවන්න.</p>${r.cut ? '<p class="pv-hint">Free ගිණුමේ සීමාවට ගැළපෙන සේ විවරණ හා පද විග්‍රහය කෙටි කර ඇත. පාළි පාඨය සම්පූර්ණයි.</p>' : ''}<p><a class="vk-gemgo" href="${GEM}" target="_blank" rel="noopener noreferrer">Gemini විවෘත නොවූයේ නම් මෙතැන ඔබන්න ↗</a></p>`);
        const a = document.querySelector('.vk-gemmsg .vk-gemgo'); if (a) a.click();
    }
    /* තමන්ගේ Claude ගිණුමෙන්: Rupasiddhi සම්බන්ධතාවේ rs_translate මෙවලම (api/mcp.js) මේ උපදෙස් හා විවරණම Claude වෙත දෙයි */
    const CLAUDE_ADD = 'https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Rupasiddhi&connectorUrl=https%3A%2F%2Frupasiddhi.vercel.app%2Fapi%2Fmcp';
    const inEn = () => (window.I18n && I18n.en ? '\n\nPlease write all the meanings, the translation and the explanations in English.' : '');
    const claudeAsk = () => (T.gatha && wantNow === 'all' ? `Rupasiddhi සම්බන්ධතාවේ rs_gatha මෙවලම යොදාගෙන මේ පාළි ගාථාව සම්පූර්ණයෙන් විග්‍රහ කරන්න. මෙවලමෙන් ලැබෙන වුත්තය, නියමය, ගරු ලහු, ගණ, යතිය, පද විග්‍රහය හා විවරණ සියල්ල දක්වා, එහි ක්‍රමයට අනුව සන්නය, තේරුම, පදච්ඡේදය, පද සම්බන්ධය හා අන්වයද ලියන්න.\n\n${T.q}${inEn()}` : `Rupasiddhi සම්බන්ධතාවේ rs_translate මෙවලම (want: ${{ all: 'full', both: 'both', tr: 'translation', sn: 'sannaya' }[wantNow]}) යොදාගෙන, එහි ක්‍රමයට අනුව මේ පාළි පාඨය සිංහලට පරිවර්තනය කරන්න. අවශ්‍ය දේ: ${WANT[wantNow][0]}.${wantNow === 'all' ? ' ගාථාවක් නම් මෙවලමෙන් ලැබෙන වුත්තය, ගරු ලහු, ගණ හා යතිය ද (වුත්තෝදය, වුත්තාලංකාරය අනුව) සම්පූර්ණයෙන් දක්වන්න.' : ''}\n\n${T.q}`);
    // දිගු පාඨයකට: කෙටි උපදෙස; පාඨය රෝම අකුරින් යයි, මෙවලම එය සිංහල අකුරට හරවයි
    const claudeShort = t => { const g = T.gatha && wantNow === 'all', en = g && inEn(); return `Call the Rupasiddhi connector's ${g ? 'rs_gatha tool' : `rs_translate tool (want: ${{ all: 'full', both: 'both', tr: 'translation', sn: 'sannaya' }[wantNow]})`} with the Pāḷi text below, complete and unchanged, and answer by the method and in the format it returns. Write ${en ? 'all the meanings, the translation and the explanations in English' : 'the whole answer in Sinhala'}, with the Pāḷi in Sinhala script as the tool returns it.\n\n${t}`; };
    const claudeTo = () => claudeLink(claudeAsk(), claudeShort, T.q);
    const claudeBox = open => `<details class="pv-tense vk-claude" ${open ? 'open' : ''}><summary>යතුරක් නැතිව: ඔබේ Claude ගිණුමෙන් පරිවර්තනය කරන්න <span class="ai-rec">නිර්දේශිතයි</span></summary><p class="pv-hint">මේ ඇප් එකේ පරිවර්තන උපදෙස්, පද විග්‍රහය හා අට්ඨකථා/ටීකා විවරණ Claude විසින්ම කියවා, ඉහත තේරූ දේ ලියා දෙයි.</p><p><b>1.</b> පළමු වර පමණක්: <a href="${CLAUDE_ADD.replace(/&/g, '&amp;')}" target="_blank" rel="noopener noreferrer">Rupasiddhi සම්බන්ධ කරන්න ↗</a> <small>(Continue → No sign-in → Add)</small></p><p><b>2.</b> <a class="pv-open" data-vk="claude" href="${esc(claudeTo().url)}" target="_blank" rel="noopener noreferrer">මේ පාඨය Claude හි විවෘත කරන්න ↗</a></p><p class="vk-clmsg pv-hint" role="status">${claudeTo().paste ? '<b>මේ පාඨය දිගු නිසා Claude හි එය නොලියැවේ. බොත්තම එබූ විට පිටපත් වේ; Claude හි පණිවිඩ කොටුවේ Ctrl + V (දුරකථනයේ: Paste) මගින් අලවා යවන්න.</b>' : 'පාඨය Claude හි ලියැවී නැත්නම් එය අලවන්න (බොත්තම එබූ විට පිටපත් වේ).'}</p><p class="vk-clpdf pv-hint"><b>PDF එකක් ගැනීමට:</b> <span>පිළිතුර ලැබුණු පසු Claude හි මෙසේ ලියන්න:</span> <b>“පාළි පාඨයත් සමඟ මේ පිළිතුර Rupasiddhi හි rs_pdf මෙවලමෙන් PDF කරන්න”</b></p></details>`;
    /* තමන්ගේ ChatGPT ගිණුමෙන්: පණිවිඩය සබැඳියෙන් කොටුවේ ලියැවේ; යවන්නේ පරිශීලකයායි. “@Rupasiddhi” ලියා ඇති විට ChatGPT මෙවලම කැඳවයි (2027-01-01 පරීක්ෂා කළේය).
       සබැඳියට ගැළපෙන සේ උපදෙස කෙටි ඉංග්‍රීසියෙන්; මෙවලම නැතිව මතකයෙන් පරිවර්තනය කිරීම වළක්වයි */
    const GPT = 'https://chatgpt.com/', GPT_MAX = 4000;
    const gptAsk = t => { const g = T.gatha && wantNow === 'all'; return `@Rupasiddhi Call the ${g ? 'rs_gatha tool' : `rs_translate tool (want: ${{ all: 'full', both: 'both', tr: 'translation', sn: 'sannaya' }[wantNow]})`} with the Pāḷi text below, complete and unchanged, and answer by the method and in the format it returns. Choose the meanings by the commentary passages it returns. Write ${inEn() ? 'the meanings, the translation and the explanations in English' : 'the whole answer in Sinhala, with the Pāḷi in Sinhala script'}. If you cannot call the tool, do not translate from memory; say so.${window.RSConnect ? ` ${RSConnect.check}` : ''}\n\n${t}`; };
    const gptTo = () => claudeLink(gptAsk(T.q), gptAsk, T.q, GPT, GPT_MAX);
    const gptBox = open => `<details class="pv-tense vk-gpt" ${open ? 'open' : ''}><summary>යතුරක් නැතිව: ඔබේ ChatGPT ගිණුමෙන් පරිවර්තනය කරන්න</summary><p><b>1.</b> පළමු වර පමණක්: <a href="connect.html#${inEn() ? 'en' : 'si'}-chatgpt" target="_blank" rel="noopener">ChatGPT වෙත Rupasiddhi එක් කරන ආකාරය ↗</a></p><p><b>2.</b> <a class="pv-open" data-vk="gpt" href="${esc(gptTo().url)}" target="_blank" rel="noopener noreferrer">මේ පාඨය ChatGPT හි විවෘත කරන්න ↗</a></p><p><b>3.</b> ChatGPT හි <b>Think</b> ඔබා යවන්න.</p><p class="vk-gptmsg pv-hint" role="status">${gptTo().paste ? '<b>මේ පාඨය දිගු නිසා ChatGPT හි එය නොලියැවේ. බොත්තම එබූ විට පිටපත් වේ; ChatGPT හි පණිවිඩ කොටුවේ අලවා (Paste) යවන්න.</b>' : 'පණිවිඩය ChatGPT හි ලියැවී නැත්නම් එය අලවන්න (බොත්තම එබූ විට පිටපත් වේ).'}</p><p class="pv-hint">Rupasiddhi එක් කළ ගිණුමට ඇතුළු වී සිටිය යුතුයි. මෙවලම නොකැඳවූයේ නම්, කොටුවේ @ ටයිප් කර Rupasiddhi තෝරා නැවත යවන්න.</p></details>`;
    /* තමන්ගේ Gemini ගිණුමෙන්, Rupasiddhi සම්බන්ධ කර ඇති විට: මෙවලමම උපදෙස් හා විවරණ දෙන නිසා පණිවිඩය කෙටිය, කොටස් කිරීම අවශ්‍ය නැත.
       Gemini සබැඳියකින් පණිවිඩයක් භාර නොගනී; එබැවින් පිටපත් කර Gemini විවෘත කරයි. අලවද්දී “@” නමක් ලෙස හඳුනා නොගන්නා බැවින් @Rupasiddhi තෝරන්නේ පරිශීලකයායි (2027-01-01 පරීක්ෂා කළේය) */
    const gemcAsk = t => { const g = T.gatha && wantNow === 'all'; return `Call the ${g ? 'rs_gatha tool' : `rs_translate tool (want: ${{ all: 'full', both: 'both', tr: 'translation', sn: 'sannaya' }[wantNow]})`} with the Pāḷi text below, complete and unchanged, and answer by the method and in the format it returns. Write ${inEn() ? 'the meanings, the translation and the explanations in English' : 'the whole answer in Sinhala, with the Pāḷi in Sinhala script'}. If you cannot call the tool, do not translate from memory; say so.\n\n${t}`; };
    const gemcBox = open => `<details class="pv-tense vk-gemc" ${open ? 'open' : ''}><summary>යතුරක් නැතිව: ඔබේ Gemini ගිණුමෙන් පරිවර්තනය කරන්න <span class="ai-rec">Gemini Pro නිර්දේශිතයි</span></summary><p class="pv-hint">මේ ඇප් එකේ පරිවර්තන උපදෙස්, පද විග්‍රහය හා අට්ඨකථා/ටීකා විවරණ Gemini විසින්ම Rupasiddhi මෙවලමෙන් කියවා, ඉහත තේරූ දේ ලියා දෙයි.</p><p><b>1.</b> පළමු වර පමණක්: <a href="connect.html#${inEn() ? 'en' : 'si'}-gemini" target="_blank" rel="noopener">Gemini වෙත Rupasiddhi එක් කරන ආකාරය ↗</a></p><p><b>2.</b> <button type="button" class="pv-open" data-vk="gemc">පිටපත් කර Gemini විවෘත කරන්න ↗</button></p><p><b>3.</b> Gemini හි මොඩල තේරීමෙන් <b>Pro</b> තෝරන්න. හොඳ පරිවර්තනයක් ලැබෙන්නේ එයිනි.</p><p><b>4.</b> Gemini හි පණිවිඩ කොටුවේ @ ටයිප් කර Rupasiddhi තෝරන්න. ඉන්පසු අලවා (Paste) යවන්න.</p><div class="vk-gemcmsg" role="status"></div><p class="pv-hint">පරිගණකයේ Gemini ඇප් එක භාවිත කරන්නේ නම්, එය විවෘත කර එහි අලවන්න. ඔබේ ගිණුමට Rupasiddhi එක් කළ නොහැකි නම්, පහත “වෙනත් ක්‍රම” තුළ ඇති Gemini බොත්තම භාවිත කරන්න.</p></details>`;
    async function gemcOpen() {
        const ok = await copy(gemcAsk(T.q)), s = document.querySelector('.vk-gemcmsg'); if (!s) return;
        s.innerHTML = ok ? `<p>✓ පිටපත් කළා. Gemini හි Pro තෝරා, @ ටයිප් කර Rupasiddhi තෝරා, අලවා (Paste) යවන්න.</p><p><a class="vk-gemgo" href="${GEM}" target="_blank" rel="noopener noreferrer">Gemini විවෘත නොවූයේ නම් මෙතැන ඔබන්න ↗</a></p>` : '<p class="pv-warn">පිටපත් කළ නොහැකි විය. බොත්තම නැවත ඔබන්න.</p>';
        if (ok) s.querySelector('a').click();
    }
    /* පරිවර්තනයට නිර්දේශ කරන්නේ API යතුර හා Claude: එකම අටුවා පාඨයේ සන්නය සැසඳූ විට (2027-01-01) ඒ දෙක නීති වඩා හොඳින් පිළිපැද්දේය. අනෙක් ක්‍රම හැකිළූ කොටසක */
    const otherBox = copyToo => `<details class="pv-tense vk-other" ${document.querySelector('.vk-other[open]') ? 'open' : ''}><summary>පරිවර්තනයට වෙනත් ක්‍රම (Gemini ඇප් එක, ChatGPT)</summary><p class="pv-hint">මේ ක්‍රමවලින් ලැබෙන පරිවර්තනයේ ගුණාත්මකභාවය වරින් වර වෙනස් විය හැක. හැකි නම් API යතුරක් හෝ Claude භාවිත කරන්න.</p><p class="ai-rech">Rupasiddhi සම්බන්ධ නොකර, Gemini හි</p>${geminiBox()}${gptBox(document.querySelector('.vk-gpt[open]'))}${copyToo ? copyBox() : ''}</details>`;
    /* ලබාගන්නා දේ තේරීම: සම්පූර්ණ විග්‍රහය / සන්නය + තේරුම / තේරුම පමණයි / සන්නය පමණයි (මේ උපාංගයේ මතක තබයි) */
    const WANT = { all: ['සම්පූර්ණ විග්‍රහය', 'සන්නය, තේරුම, පදච්ඡේදය, පද සම්බන්ධය හා අන්වය'], both: ['සන්නය + තේරුම', 'සන්නය හා සිංහල තේරුම පමණයි'], tr: ['තේරුම පමණයි', 'සාමාන්‍ය සිංහල තේරුම පමණයි'], sn: ['සන්නය පමණයි', 'පදයෙන් පදයට අර්ථය පමණයි'] };
    const WSEC = { tr: /^(පරිවර්තනය|සටහන්)/, sn: /^(සන්නය|සටහන්)/, both: /^(සන්නය|පරිවර්තනය|සටහන්)/ };
    let wantNow = 'all'; try { const v = localStorage.getItem('rsAiWant'); if (WANT[v]) wantNow = v; } catch (e) { /* පෙරනිමිය */ }
    // ලැබුණු පිළිතුරේ (a) තේරූ කොටස් ඇත්ද: සම්පූර්ණ පිළිතුරකින් ඕනෑම එකක් නැවත ඉල්ලීමක් නැතිව පෙන්විය හැක
    const covers = (got, w) => got === w || got === 'all' || got === 'both' && w !== 'all';
    const shown = a => (covers(a.want, wantNow) ? wantNow : a.want);
    const wantHtml = a => `<fieldset class="ai-want" ${a && a.busy ? 'disabled' : ''}><legend>ලබාගන්නා දේ</legend>${Object.keys(WANT).map(k => `<label class="${k === wantNow ? 'on' : ''}"><input type="radio" name="aiWant" value="${k}" ${k === wantNow ? 'checked' : ''}><span><b>${WANT[k][0]}</b><small>${WANT[k][1]}</small></span></label>`).join('')}</fieldset>${a && a.done && !a.busy && !covers(a.want, wantNow) ? `<p class="pv-hint">පහත ඇත්තේ “${WANT[a.want][0]}” පිළිතුරයි. “${WANT[wantNow][0]}” සඳහා “නැවත ලබාගන්න” ඔබන්න.</p>` : ''}`;
    const pickSec = (ps, w) => { const l = WSEC[w] ? ps.filter(p => !p.sen && WSEC[w].test(p.h) && !(/^සටහන්/.test(p.h) && p.lines.every(x => /^නැත[.]?$/.test(x)))) : ps; return l.length ? l : ps; };
    // AI පිළිතුර කොටස්වලට: { h: මාතෘකාව, lines, rows } — "# වාක්‍යය n" වාක්‍ය වෙන් කරයි
    function aiParts(t) {
        const out = []; let c = null; const cl = x => x.replace(/\*\*|__|`/g, '').trim();
        t.split('\n').forEach(l => {
            const m = l.match(/^\s*(#{1,4})\s*(.*)$/); if (m) { out.push(c = { h: cl(m[2]).replace(/^\d+[.)]\s*/, ''), sen: m[1].length === 1 || /^වාක්‍ය(ය)?\s*\d/.test(cl(m[2])), lines: [], rows: [] }); return; }
            if (!l.trim()) return; if (!c) out.push(c = { h: '', lines: [], rows: [] });
            if (/^\s*\|/.test(l)) { const r = l.trim().replace(/^\||\|$/g, '').split('|').map(cl); if (!r.every(x => /^:?-*:?$/.test(x)) && r[0] !== 'පදය') c.rows.push(r); } else { c.lines.push(cl(l.replace(/^\s*[-•]\s+/, ''))); (c.raw = c.raw || []).push(l.trim()); }
        });
        return out;
    }
    // සන්නයේ පේළියක් → [[පාළි, අර්ථය], …]; "**පාළි**, අර්ථය; …" (තද සලකුණු නැත්නම් මුල් කොමාවෙන්)
    function sanna(l) {
        if (!/\*\*/.test(l)) return l.split(/;\s*/).filter(Boolean).map(x => { const i = x.indexOf(','); return i > 0 ? [x.slice(0, i).trim(), x.slice(i + 1).trim()] : ['', x.trim()]; });
        const o = []; l.split(/\*\*([^*]*)\*\*/).forEach((x, i) => { if (i % 2) o.push([x.replace(/[,;\s]+$/, '').trim(), '']); else { const t = x.replace(/\*/g, '').replace(/^[\s,–—:=-]+/, '').replace(/[;\s]+$/, ''); if (!t) return; if (o.length) o[o.length - 1][1] = t; else o.push(['', t]); } });
        return o;
    }
    const aiWords = s => (s.replace(/\([^)]*\)/g, ' ').match(/[\u0d80-\u0ddf\u200d]+/g) || []).map(x => x.replace(/\u200d/g, ''));
    // පරීක්ෂාව: පදච්ඡේදයේ සෑම පදයක්ම අන්වයේ ඇත්ද
    function aiMissing(ps) {
        const miss = []; let need = null;
        ps.forEach(p => { if (/^පදච්/.test(p.h)) need = aiWords(p.lines.join(' ')); else if (/^අන්වය/.test(p.h) && need) { const h = aiWords(p.lines.join(' ')); need.forEach(w => { const k = h.indexOf(w); if (k < 0) miss.push(w); else h.splice(k, 1); }); need = null; } });
        return miss;
    }
    // සන්නයේ මඟහැරුණු පද (වාක්‍ය සියල්ල විග්‍රහ කර ඇති විට)
    function sannaMissing(ps) {
        const q = ps.find(p => /^සන්නය/.test(p.h)); if (!q) return [];
        const h = aiWords((q.raw || []).flatMap(sanna).map(x => x[0].replace(/[()]/g, ' ')).join(' ')), m = [];
        ps.filter(p => /^පදච්/.test(p.h)).forEach(p => aiWords(p.lines.join(' ')).forEach(w => { const k = h.indexOf(w); if (k < 0) m.push(w); else h.splice(k, 1); }));
        return m;
    }
    function aiText(t, done, w) {
        const all = aiParts(t), ps = pickSec(all, w), miss = done && ps.some(p => /^අන්වය/.test(p.h)) ? aiMissing(all) : [], sm = done && ps.some(p => /^සන්නය/.test(p.h)) ? sannaMissing(all) : [], pali = /^(පදච්|අන්වය)/;
        return ps.map(p => (p.sen ? `<h4 class="ai-sen">${esc(p.h)}</h4>` : '') + (p.sen && !p.lines.length && !p.rows.length ? '' : `<section class="ai-sec${/^පරිවර්තනය/.test(p.h) ? ' ai-main' : ''}">${p.h && !p.sen ? `<h4>${esc(p.h)}</h4>` : ''}${/^සන්නය/.test(p.h) ? (p.raw || []).map(l => `<p class="ai-sn">${sanna(l).map(([a, b], i, L) => `${a ? `<b lang="pi">${esc(a)}</b>${b ? ', ' : ''}` : ''}${esc(b)}${i < L.length - 1 ? '; ' : ''}`).join('')}</p>`).join('') : p.lines.map(x => `<p${pali.test(p.h) ? ' lang="pi"' : ''}>${esc(x)}</p>`).join('')}${p.rows.length ? `<div class="ai-tab" role="table">${p.rows.map(r => `<div role="row"><b role="cell" lang="pi">${esc(r[0])}</b><span role="cell">${esc(r[1] || '')}</span><i role="cell">${esc(r[2] || '')}</i><small role="cell">${esc(r.slice(3).join(' · '))}</small></div>`).join('')}</div>` : ''}</section>`)).join('')
            + (sm.length ? `<p class="pv-warn">⚠️ ස්වයංක්‍රීය පරීක්ෂාව: මේ පද සන්නයේ එසේම නැත — <span lang="pi">${esc(sm.join(', '))}</span>.</p>` : '')
            + (miss.length ? `<p class="pv-warn">⚠️ ස්වයංක්‍රීය පරීක්ෂාව: මේ පද පදච්ඡේදයේ ඇතත් අන්වයේ එසේම නැත — <span lang="pi">${esc(miss.join(', '))}</span>. එම තැන් පරීක්ෂා කරන්න, නැත්නම් නැවත ලබාගන්න.</p>` : '');
    }
    /* බලා සිටින සජීවිකරණය: කැරකෙන ධර්ම චක්‍රය + වාක්‍යයේ පද එකින් එක බැබළීම. ප්‍රගති ප්‍රතිශතයක් නොව, ගත වූ කාලය පමණක් පෙන්වයි */
    const WHEEL = `<svg class="ai-wheel" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="4.5"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(d => `<path d="M24 19.5V6" transform="rotate(${d} 24 24)"/><circle cx="24" cy="2.6" r="1.5" fill="currentColor" stroke="none" transform="rotate(${d} 24 24)"/>`).join('')}</svg>`;
    const TIPS = ['පඨමං කරෙ පදච්ඡෙදං — මුලින්ම පද වෙන් කරන්න', 'ආදො ක්‍රියා තතො කත්තා — ක්‍රියාව, ඉන්පසු කර්තෘ', 'කර්ම, කරණ, සම්ප්‍රදාන, අවධි, ආධාර ගලපන්න', 'තබ්බිසෙසනං — විශේෂණය විශේෂ්‍යයට යා කරන්න', 'අධ්‍යාහාර පද ( ) තුළ දක්වන්න', 'අන්වයට අනුව සිංහල අර්ථය ලියන්න'];
    function aiWait(a) {
        const ws = [...new Set(T.words.map(x => x.r))].slice(0, 12), n = ws.length;
        return `<div class="ai-wait${a.text ? ' ai-writing' : ''}" role="status"><div class="ai-top">${WHEEL}<div><b class="ai-st">${esc(a.text ? `පිළිතුර ලියමින්…${a.step ? ` ${a.step}` : ''}` : a.status || 'AI වාක්‍යය විග්‍රහ කරමින්…')}</b><small><span class="ai-t" aria-hidden="true">${aiTime(a)}</span> · සාමාන්‍යයෙන් විනාඩියක් පමණ</small></div></div>
            ${a.text ? '' : `<div class="ai-words" lang="pi" aria-hidden="true" style="--n:${n}">${ws.map((w, i) => `<span style="--i:${i}">${esc(S(w))}</span>`).join('')}</div><p class="ai-tip" aria-hidden="true">${TIPS[0]}</p>`}<div class="ai-bar" aria-hidden="true"></div></div>`;
    }
    const aiTime = a => { const t = Math.max(0, Math.round((Date.now() - a.t0) / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
    let tick = 0;
    function aiTick(a) {                                                         // තත්පරයකට වරක් කාලය; තත්පර 5කට වරක් අන්වය ක්‍රමයේ ඊළඟ පියවර
        clearInterval(tick); tick = setInterval(() => {
            if (T.ai !== a || !a.busy) { clearInterval(tick); return; }
            const t = document.querySelector('#aiOut .ai-t'), p = document.querySelector('#aiOut .ai-tip'), n = Math.round((Date.now() - a.t0) / 1000); if (t) t.textContent = aiTime(a);
            if (p && n % 5 === 0) { p.classList.add('ai-fade'); setTimeout(() => { p.textContent = TIPS[(n / 5) % TIPS.length]; p.classList.remove('ai-fade'); }, 300); }
        }, 1000);
    }
    const aiOut = () => { const a = T.ai; return !a ? '' : `<div class="ai-body">${a.text ? `<div class="ai-out" lang="${a.lang || 'si'}">${aiText(a.text, a.done, shown(a))}</div>` : ''}</div>${a.busy ? aiWait(a) : ''}${a.err ? `<p class="pv-warn">${esc(a.err)}</p>` : ''}${a.done && a.used ? `<p class="pv-hint">📑 ${a.used.length ? `<b>AI වෙත දුන් විවරණ ග්‍රන්ථ:</b> ${esc(a.used.join(', '))}` : 'මේ පාඨයට අට්ඨකථා හෝ ටීකා විවරණයක් හමු නොවූ නිසා, AI වෙත දුන්නේ පාඨය හා නීති පමණි.'}</p>` : ''}${a.done ? `<p class="pv-hint">⚠️ <b>AI පරිවර්තනයකි; වැරදි විය හැක.</b> ග්‍රන්ථ සමඟ සසඳන්න. ${esc(a.model)}${a.swap ? ' (තේරූ මොඩලය නොලැබුණු නිසා)' : ''}${a.lite ? ' · <b class="ai-off">සරල මොඩලයකි: වැරදි වැඩි විය හැක; ප්‍රධාන මොඩලයක සීමාව අලුත් වූ පසු නැවත ලබාගන්න</b>' : ''} · ${a.free ? 'නොමිලේ සීමාව තුළ නම් වියදමක් නැත; ගෙවන ගිණුමක නම් ' : ''}දළ වියදම ඩොලර් ${a.cost < 0.01 ? a.cost.toFixed(4) : a.cost.toFixed(3)}</p>` : ''}`; };
    /* නොමිලේ සීමාව: අද භාවිතය, ඉතිරිය හා අලුත් වන වේලාව */
    const nm = m => m[1].split(' — ')[0];
    function quotaHtml(open) {
        const L = A.freeModels(); if (!L.length || !A.isFree(A.model())) return '';
        const q = A.quota(A.model()), need = T.ai && T.ai.done ? 0 : aiChunks(T.q).length, m = L.find(x => x[0] === A.model());
        const line = q.out ? `<b class="ai-off">අද සීමාව අවසන්</b> · නැවත ලැබෙන්නේ ${A.when(q.reset)}` : q.left === null ? `අද ඉල්ලීම් ${q.used}ක් · <b>ඉතිරිය නොදනී</b>` : `<b class="${q.left > 3 ? 'ai-on' : 'ai-off'}">ඉතිරි ${q.est ? 'ආසන්න වශයෙන් ' : ''}${q.left} / ${q.limit}</b>`;
        const bar = q.limit ? `<div class="ai-q" role="img" aria-label="භාවිත ${q.used}, සීමාව ${q.limit}"><i style="width:${q.out ? 100 : Math.min(100, Math.round(100 * q.used / q.limit))}%"></i></div>` : '';
        const warn = !q.out && q.left !== null && need > q.left ? `<p class="pv-warn">මේ පාඨයට ඉල්ලීම් ${need}ක් අවශ්‍යයි; ${nm(m)} හි ඉතිරිය ${q.left}යි. සීමාව අවසන් වුවහොත් වෙනත් නොමිලේ මොඩලයකට මාරු වේ.</p>` : need > 1 ? `<p class="pv-hint">මේ පාඨය දිගු නිසා ඉල්ලීම් ${need}ක් වැය වේ.</p>` : '';
        return `${warn}<details class="pv-tense ai-quota" ${open ? 'open' : ''}><summary><span>නොමිලේ සීමාව: ${line}</span></summary>${bar}
            <div class="ai-qt">${L.map(x => { const y = A.quota(x[0]); return `<label><b>${nm(x)}</b><span>අද ${y.used}${y.out ? ' · <b class="ai-off">අවසන්</b>' : y.left !== null ? ` · ඉතිරි ${y.est ? '≈ ' : ''}${y.left}` : ''}</span><input type="number" inputmode="numeric" min="0" data-qlim="${x[0]}" value="${y.est ? '' : y.limit}" placeholder="${y.est ? `≈ ${A.usual(x[0])}` : ''}" aria-label="${nm(x)} දෛනික සීමාව"></label>`; }).join('')}</div>
            <p class="pv-hint">ඉතිරි ප්‍රමාණය Google යෙදුම්වලට දන්වන්නේ නැත. එබැවින් මෙහි ගණන් කරන්නේ <b>මේ උපාංගයෙන්</b> යැවූ ඉල්ලීම් පමණි; එම යතුර වෙනත් තැනක භාවිත කළොත් සැබෑ ඉතිරිය අඩු විය හැක. ඔබ කිසිවක් ලිවිය යුතු නැත: මුලින් ගන්නේ නොමිලේ ගිණුමක සාමාන්‍ය සීමාවයි, සීමාව ඉක්මවූ විට Google දන්වන නියම අගය ස්වයංක්‍රීයව සටහන් වේ. නියම භාවිතය බැලීමට: <a href="https://aistudio.google.com/rate-limit" target="_blank" rel="noopener noreferrer">Google AI Studio</a>. සීමාව අලුත් වන්නේ ${A.when(q.reset)}.</p></details>`;
    }
    const quotaPaint = () => { const b = document.getElementById('aiQuota'); if (b && !b.contains(document.activeElement)) b.innerHTML = quotaHtml(!!b.querySelector('details[open]')); };
    document.addEventListener('paliuse', quotaPaint);
    document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.qlim; if (k) { const v = e.target.value; e.target.blur(); A.setLimit(k, v); quotaPaint(); } });
    function aiCard() {
        const head = '<h3 class="section-heading">🤖 AI පරිවර්තනය</h3>', wrap = b => `<div class="panel-card pv-card" id="vkAi">${head}${b}</div>`;
        if (!A) return wrap(copyBox());
        if (!A.key()) return wrap(`${wantHtml()}<p class="ai-rech">API යතුරෙන්, මෙතැනම <span class="ai-rec">නිර්දේශිතයි</span></p><p class="pv-hint">ඔබේම <b>Google Gemini</b> යතුරකින් (නොමිලේ ලබාගත හැක) පරිවර්තනයක්, අන්වයක් හා පද සම්බන්ධයක් මෙතැනම ලබාගන්න.</p>${A.formHtml(1)}${claudeBox(1)}${gemcBox(document.querySelector('.vk-gemc[open]'))}${otherBox(1)}`);
        const a = T.ai, act = `<div class="ai-act"><button type="button" class="pv-pdf" data-ai="${a && a.busy ? 'stop' : 'go'}">${a && a.busy ? 'නවත්වන්න' : a && a.done ? 'නැවත ලබාගන්න' : '🤖 AI පරිවර්තනය ලබාගන්න'}</button>
            <select id="aiModel" aria-label="AI මොඩලය" ${a && a.busy ? 'disabled' : ''}>${A.models().map(m => `<option value="${m[0]}" ${m[0] === A.model() ? 'selected' : ''}>${m[1]}</option>`).join('')}</select></div><div id="aiQuota">${quotaHtml()}</div>`;
        // පිළිතුර මුලින්, බොත්තම් ඊට පහළින්
        return wrap(`${wantHtml(a)}${a ? '' : act}<div id="aiOut" aria-live="polite">${aiOut()}</div>${a ? act : `<p class="pv-hint">ඔබන විට පාළි පාඨය, පද විග්‍රහය${T.parts && T.parts.some(p => p.found.length) ? ', ජයන්ති පරිවර්තනය' : ''}, අට්ඨකථා/ටීකා විවරණ හා අන්වය නීති ${esc(A.service())} වෙත යවයි.</p>`}${claudeBox(document.querySelector('.vk-claude[open]'))}${gemcBox(document.querySelector('.vk-gemc[open]'))}${otherBox(!a)}`);
    }
    const aiPaint = () => { const b = document.getElementById('vkAi'); if (b) b.outerHTML = aiCard(); };
    // AI වෙත යවන පණිවිඩය (js/ai-message.js): පාඨය හා වර්ගය + පද හා ධාතු අර්ථ + ජයන්ති පරිවර්තනය + අදාළ අට්ඨකථා/ටීකා
    // කොටස්වල පිළිතුරු එකක් ලෙස: සන්නය, පරිවර්තනය, වාක්‍ය (අලුත් අංක), සටහන්
    function aiJoin(list) {
        list = list.filter(Boolean); if (list.length < 2) return list[0] || '';
        const G = { sn: [], tr: [], se: [], nt: [] }; let no = 0;
        list.forEach(t => {
            let to = null, head = 0;
            t.split('\n').forEach(l => {
                const m = l.match(/^\s*(#{1,4})\s*(.*)$/), h = m && m[2].replace(/\*/g, '').trim();
                if (m) {
                    if (/^සන්නය/.test(h)) { to = G.sn; return; } if (/^පරිවර්තනය/.test(h)) { to = G.tr; return; } if (/^සටහන්/.test(h)) { to = G.nt; return; }
                    to = G.se; if (m[1].length === 1 || /^වාක්‍ය(ය)?\s*\d/.test(h)) { head = 1; to.push(`# වාක්‍යය ${++no}`); return; }
                    if (!head) { head = 1; to.push(`# වාක්‍යය ${++no}`); } to.push(l); return;
                }
                if (to && l.trim() && !(to === G.nt && /^\W*නැත\W*$/.test(l.replace(/[\s.*-]/g, '')))) to.push(l);
            });
        });
        return [G.sn.length && `## සන්නය\n${G.sn.join('\n')}`, G.tr.length && `## පරිවර්තනය\n${G.tr.join('\n')}`, G.se.join('\n'), `## සටහන්\n${G.nt.join('\n') || 'නැත'}`].filter(Boolean).join('\n');
    }
    async function aiMessage(q, parts, prev) {
        if (!parts && T.atP) await T.atP;
        return message(q || T.q, parts || T.parts || [], prev, u => { if (T.ai) T.ai.used = [...new Set([...(T.ai.used || []), ...u])]; });
    }
    async function aiRun() {
        const my = seq, a = T.ai = { text: '', busy: 1, t0: Date.now(), want: wantNow, lang: window.I18n && I18n.en ? 'en' : 'si' }; aiPaint(); toBox(); aiTick(a);
        // සජීවිකරණය නැවත ආරම්භ නොවන සේ වෙනස් වූ කොටස පමණක් අලුත් කිරීම
        const live = () => { const o = document.getElementById('aiOut'); if (!o || T.ai !== a) return; const w = o.querySelector('.ai-wait'), b = o.querySelector('.ai-body'); if (!w || !b || !!a.text !== w.classList.contains('ai-writing')) { o.innerHTML = aiOut(); return; } if (a.text) { b.innerHTML = `<div class="ai-out" lang="${a.lang || 'si'}">${aiText(a.text, 0, a.want)}</div>`; if (a.step) w.querySelector('.ai-st').textContent = `පිළිතුර ලියමින්… ${a.step}`; } else w.querySelector('.ai-st').textContent = a.status || 'AI වාක්‍යය විග්‍රහ කරමින්…'; }; let last = 0;
        try {
            const ch = aiChunks(T.q, a.want), got = a.got = []; a.cost = 0;
            for (let i = 0; i < ch.length; i++) {
                if (ch.length > 1) { a.step = `කොටස ${i + 1} / ${ch.length}`; a.status = `දිගු පාඨයකි: ${a.step} විග්‍රහ කරමින්…`; live(); }
                let msg; if (ch.length === 1) msg = await aiMessage(); else { const ps = await search(ch[i]); if (AT) for (const p of ps) p.at = await atSearch(p.text).catch(() => null); msg = await aiMessage(ch[i], ps, i ? ch[i - 1].slice(-700) : ''); }
                if (my !== seq || T.ai !== a) return; if (a.halt) throw new DOMException('', 'AbortError');
                const r = await A.translate(msg, t => { a.text = aiJoin([...got, t]); const n = Date.now(); if (!t || n - last > 120) { last = n; live(); } }, st => { a.status = st; live(); }, a.want);
                if (r.text) got.push(r.text); a.text = aiJoin(got);
                Object.assign(a, { free: r.free, lite: a.lite || r.lite, swap: a.swap || r.swap, model: r.model, cost: a.cost + r.cost }); a.done = got.length ? 1 : 0;
                if (r.note) a.err = (ch.length > 1 ? `${a.step}: ` : '') + r.note; if (!r.text) break;
            }
        } catch (e) { if (a.done && a.step) { a.text = aiJoin(a.got); a.part = `⚠️ ${a.step} සිට ඉතිරි කොටස් පරිවර්තනය වී නැත.`; }
             if (!(window.AnthropicSDK && e instanceof AnthropicSDK.APIUserAbortError)) console.error('AI', e && e.status, e && e.name); a.err = [a.part, A.explain(e)].filter(Boolean).join(' '); }
        a.busy = 0; if (my === seq && T.ai === a) aiPaint();
    }
    document.addEventListener('paliai', () => { if (!A.key()) T.ai = null; aiPaint(); const k = document.querySelector('.vk-key'); if (k) k.outerHTML = keyBox(); });
    document.addEventListener('change', e => { if (e.target.name === 'gemPlan' && PLAN[e.target.value]) { plan = e.target.value; try { localStorage.setItem('rsGemPlan', plan); } catch (x) { /* ignore */ } aiPaint(); const r = document.querySelector('[name=gemPlan]:checked'); if (r) r.focus({ preventScroll: true }); } });
    document.addEventListener('change', e => { if (e.target.id === 'aiModel') { A.setModel(e.target.value); aiPaint(); } if (e.target.name === 'aiWant' && WANT[e.target.value]) { wantNow = e.target.value; try { localStorage.setItem('rsAiWant', wantNow); } catch (x) { /* ignore */ } aiPaint(); const r = document.querySelector('.ai-want input:checked'); if (r) r.focus({ preventScroll: true }); } });
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-ai]'); if (!b) return;
        if (b.dataset.ai === 'go') { if (!T.ai || !T.ai.busy) aiRun(); } else if (b.dataset.ai === 'stop') { if (T.ai) T.ai.halt = 1; A.stop(); }
    });
    const toBox = () => { const b = document.querySelector('#viewPadaPanel .vk-box') || document.getElementById('vkAi'); if (b) b.scrollIntoView({ block: 'start', behavior: 'instant' }); };
    const partsHtml = () => (T.parts || []).map(p => (AT && p.at === undefined && !p.found.length ? '' : partHtml(p)) + atHtml(p)).join('');
    async function loadAt(my) {
        if (!AT) return;
        for (const p of T.parts.slice(0, 12)) { let r = null; try { r = await atSearch(p.text); } catch (e) { console.error(e); } if (my !== seq) return; p.at = r; const b = document.getElementById('vkParts'); if (b) b.innerHTML = partsHtml(); }
        T.parts.slice(12).forEach(p => { p.at = { found: [], notes: [] }; }); const b = document.getElementById('vkParts'); if (b && T.parts.length > 12) b.innerHTML = partsHtml();
    }
    function render(top) {
        const p = document.getElementById('viewPadaPanel');
        p.innerHTML = `${U.wordHero()}${boxCard(true, T.words.length > 0)}
            ${T.words.length && !T.busy ? aiCard() : ''}${window.RSAsk ? RSAsk.card({ text: T.q }) : ''}
            ${T.busy ? '<div class="panel-card pv-card pv-hint">⏳ ත්‍රිපිටක පෙළේ සොයමින්…</div>' : ''}
            ${T.err ? '<div class="panel-card pv-card"><p class="pv-warn">ත්‍රිපිටක දත්ත පූරණය කිරීමට නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.</p></div>' : ''}
            <div id="vkParts">${partsHtml()}</div>
            ${T.parts ? '<div class="panel-card pv-card pv-share"><p class="vk-opt-h">PDF එකට ඇතුළත් කරන්න</p>' + pdfOpts([['bj', 'බුද්ධ ජයන්ති පරිවර්තනය'], ['at', 'අට්ඨකථා හා ටීකා පාඨ']]) + '<div class="pv-pdfrow"><button type="button" class="pv-pdf" data-vk="pdf">📤 PDF ලෙස බෙදාගන්න</button><button type="button" class="pv-pdf pv-dl" data-vk="pdfdl">📥 PDF බාගන්න</button></div><p class="pv-pdfmsg" role="status"></p></div>' : ''}
            <div class="panel-card pv-card pv-legend"><p>පාළි පෙළ හා සිංහල පරිවර්තනය: බුද්ධ ජයන්ති ත්‍රිපිටකය © <a href="https://tipitaka.lk/" target="_blank" rel="noopener noreferrer">tipitaka.lk</a> (<a href="https://creativecommons.org/licenses/by-nd/4.0/" target="_blank" rel="noopener noreferrer">CC BY-ND 4.0</a>) — පාඨය වෙනස් කර නැත${window.BJTMeta ? `; ${window.BJTMeta.date} දින පිටපත` : ''}. අට්ඨකථා හා ටීකා: ඡට්ඨසඞ්ගායනා ත්‍රිපිටකය (CST) © Vipassana Research Institute, වාණිජ නොවන භාවිතයට. AI වෙත යවන පද විග්‍රහය: Digital Pāḷi Dictionary (CC BY-NC-SA 4.0).</p></div>`;
        if (top) { const vp = document.getElementById('mainViewport'); if (vp) vp.scrollTop = 0; window.scrollTo({ top: 0, behavior: 'instant' }); if (T.q) toBox(); }
    }
    async function run() {
        const my = ++seq; if (A) A.stop(); Object.assign(T, { parts: null, ai: null, words: [], err: 0, busy: 1, atP: null }); render(true);
        let parts = null, err = 0;
        try { parts = await search(T.q); } catch (e) { console.error(e); err = 1; }
        if (my !== seq) return;
        T.words = V.tokens(T.q).slice(0, MAXW).map(x => ({ r: x.r })); T.parts = parts; T.err = err; T.busy = 0; render(true);
        T.atP = parts ? loadAt(my) : null;
    }
    /* ගාථා පිටුව (js/vutta-view.js): එම AI කාඩ්පතම, එම පිළිතුරම. ජයන්ති හා විවරණ සොයන්නේ ගාථා පිටුවයි */
    function aiOpen(q, parts, atP) {
        T.gatha = 1;
        if (q !== T.q || !T.words.length) { seq++; if (A) A.stop(); Object.assign(T, { q, parts: null, ai: null, words: V.tokens(q).slice(0, MAXW).map(x => ({ r: x.r })), err: 0, busy: 0 }); }
        if (parts && !T.parts) T.parts = parts; if (atP) T.atP = atP; return aiCard();
    }
    const aiParts2 = (q, parts) => { if (q !== T.q) return; T.parts = parts; const b = document.getElementById('vkParts'); if (b) b.innerHTML = partsHtml(); };
    window.showVakya = function (q, opts) {
        U.openPanel(); q = String(q || '').trim().slice(0, 8000); T.gatha = 0;
        if (!(opts && opts.noHistory) && !window.__histRestoring && (history.state || {}).vakya !== (q || 1)) { try { history.pushState({ vakya: q || 1 }, ''); } catch (e) { /* ignore */ } }
        // ආපසු පැමිණි විට පෙර ප්‍රතිඵලය එසේම
        if (q && q === T.q && T.parts) { render(true); return; }
        T.q = q; if (V.tokens(q).length) run(); else { seq++; if (A) A.stop(); Object.assign(T, { parts: null, ai: null, words: [], busy: 0, err: 0 }); render(true); }
    };
    // අන්වය පෙළ → උපවාක්‍ය [[පද සමූහය, …], …]; [ ] ඇතුළත [ ] තිබිය හැක
    function anvayaGroups(t) {
        const cl = [[]]; let d = 0, cur = '';
        const flush = () => { const x = cur.replace(/\s+/g, ' ').trim().replace(/^[.,;]+$/, ''); if (x) cl[cl.length - 1].push(x); cur = ''; };
        for (const c of t) {
            if (c === '[') { if (!d++) flush(); else cur += c; } else if (c === ']') { if (d && !--d) flush(); else if (d) cur += c; }
            else if ((c === '|' || c === '\n') && !d) { flush(); if (cl[cl.length - 1].length) cl.push([]); } else cur += c;
        }
        flush(); return cl.filter(x => x.length);
    }
    /* PDF පිළිවෙළ: පාළි පාඨය → පරිවර්තනය → (වාක්‍යයෙන් වාක්‍යයට) 1 පදච්ඡේදය, 2 පද සම්බන්ධය, 3 අන්වය → සටහන් → ජයන්ති පරිවර්තනය → මූලාශ්‍ර */
    const PDEF = { gv: 1, gw: 1, gb: 1 };                                            // ගාථා පිටුවේ පෙරනිමි
    const pdfOpt = k => { try { const v = localStorage.getItem('rsPdf:' + k); return v === null ? !!(k in pdfOpt ? pdfOpt[k] : PDEF[k]) : v === '1'; } catch (e) { return !!(k in pdfOpt ? pdfOpt[k] : PDEF[k]); } };
    const pdfOpts = l => l.map(o => `<label class="ai-keep"><input type="checkbox" data-pdfopt="${o[0]}" ${pdfOpt(o[0]) ? 'checked' : ''}> ${o[1]}</label>`).join('');
    document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.pdfopt; if (!k) return; pdfOpt[k] = e.target.checked; try { localStorage.setItem('rsPdf:' + k, e.target.checked ? '1' : '0'); } catch (x) { /* ignore */ } const s = document.querySelector('.pv-pdfmsg'); if (s) s.textContent = ''; });
    const KP = t => (window.I18n ? I18n.keep(t) : t);                                  // මූලාශ්‍රයේ සිංහලය ඉංග්‍රීසි PDF එකේ එසේම
    function aiBlocks() {
        const w = shown(T.ai), ps = pickSec(aiParts(T.ai.text), w), B = [];
        const main = ps.find(p => /^පරිවර්තනය/.test(p.h)), miss = w === 'all' ? aiMissing(ps) : []; let n = 0;
        const sn = ps.find(p => /^සන්නය/.test(p.h));
        if (sn) { B.push({ t: 'h', text: 'සන්නය' }); (sn.raw || []).forEach((l, k, R) => B.push({ t: 'text', runs: sanna(l).flatMap(([a, b], i, L) => [a ? [a, 'ba'] : '', `${a && b ? ', ' : ''}${b}${i < L.length - 1 ? '; ' : ''}`]), px: 26, after: k < R.length - 1 ? 10 : 24 })); }
        if (main) B.push({ t: 'hero', label: 'සිංහල පරිවර්තනය', runs: main.lines.join('\n') });
        const notes = [];
        ps.forEach(p => {
            if (p === main || p === sn) return;
            if (p.sen) { B.push({ t: 'sen', text: p.h }); n = 0; p.lines.forEach(x => B.push({ t: 'text', runs: x })); return; }
            if (/^සටහන්/.test(p.h)) { notes.push(...p.lines.filter(x => !/^නැත[.]?$/.test(x))); return; }
            if (p.h) B.push({ t: 'num', no: ++n, text: p.h });
            const tx = p.lines.join('\n');
            if (/^පදච්/.test(p.h)) B.push({ t: 'words', list: tx.split(/[\s|+]+/).filter(x => /[\u0d80-\u0dff]/.test(x)) });
            else if (/^අන්වය/.test(p.h) && /\[/.test(tx)) B.push({ t: 'anvaya', clauses: anvayaGroups(tx) });
            else p.lines.forEach(x => B.push({ t: 'text', runs: x }));
            if (p.rows.length) B.push({ t: 'rel', rows: p.rows });
        });
        if (notes.length) { B.push({ t: 'h', text: 'සටහන්' }); notes.forEach(x => B.push({ t: 'text', runs: x, dot: 1, after: 4 })); }
        if (miss.length) B.push({ t: 'note', runs: `ස්වයංක්‍රීය පරීක්ෂාව: පදච්ඡේදයේ ඇති මේ පද අන්වයේ එසේම නැත — ${miss.join(', ')}. එම තැන් පරීක්ෂා කරන්න.` });
        return window.I18n && T.ai.lang !== 'en' ? I18n.keepAll(B.map(b => Object.assign({}, b))) : B;
    }
    // ජයන්ති පරිවර්තනය (bj) හා අට්ඨකථා/ටීකා (at) කොටස්
    function srcBlocks(jy, at) {
        const P = T.parts || [], bj = jy ? P.filter(p => p.found.length) : [], B = [];
        if (bj.length) B.push({ t: 'h', text: 'බුද්ධ ජයන්ති පරිවර්තනය' });
        bj.forEach(p => { const r = p.found[0]; r.entries.forEach((e, i) => { B.push({ t: 'quote', runs: [[plain(e.pali), 'b']], cite: i === r.entries.length - 1 ? `${r.path.join(' › ')} · පි. ${r.page}` : '' }); if (e.sinh.trim()) B.push({ t: 'text', runs: KP(plain(e.sinh)), after: 18 }); }); });
        const bold = t => sinh(t).split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(x => (/^\*\*/.test(x) ? [x.replace(/\*\*/g, ''), 'b'] : x.replace(/\*\*/g, '')));
        const src = at ? P.filter(p => !p.found.length && atFound(p)) : [], nt = [...new Map(P.filter(p => p.at && at).flatMap(p => p.at.notes).map(x => [x.p.i, x])).values()].slice(0, 12);
        if (src.length) { B.push({ t: 'h', text: 'පාඨය ඇති ග්‍රන්ථය' }); src.forEach(p => { const r = p.at.found[0]; B.push({ t: 'quote', runs: bold(r.paras.map(q => AT.excerpt(q.text, firstHit(q.text, p.text), 520) || q.text).join('\n')), cite: atCite(r.paras[0]) }); }); }
        if (nt.length) { B.push({ t: 'h', text: 'අට්ඨකථා හා ටීකා විවරණය' }); nt.forEach(x => B.push({ t: 'quote', runs: bold(AT.excerpt(x.p.text, x.at, 520) || x.p.text), cite: atCite(x.p) })); }
        return B;
    }
    function noteBlock(ai, bj, at) {
        return ({ t: 'note', runs: [ai ? `පරිවර්තනය හා විග්‍රහය: ${T.ai.model} (AI). වැරදි තිබිය හැක; ග්‍රන්ථ සමඟ සසඳන්න.\nAI වෙත යැවූ පද විග්‍රහය: Digital Pāḷi Dictionary © Bodhirasa Bhikkhu — CC BY-NC-SA 4.0; Pāli notes by Ven. Diddeniye Ariyadassana Thero.` : '', bj ? `${ai ? '\n' : ''}පාළි පෙළ හා ජයන්ති පරිවර්තනය: බුද්ධ ජයන්ති ත්‍රිපිටකය © tipitaka.lk — CC BY-ND 4.0 (creativecommons.org/licenses/by-nd/4.0).` : '', at ? `${ai || bj ? '\n' : ''}අට්ඨකථා හා ටීකා: ඡට්ඨසඞ්ගායනා ත්‍රිපිටකය (CST) © Vipassana Research Institute — වාණිජ නොවන භාවිතයට.` : ''].join('') });
    }
    function pdfModel() {
        const ai = T.ai && T.ai.done, w = ai ? shown(T.ai) : 'all', bj = pdfOpt('bj') && T.parts.some(p => p.found.length), at = pdfOpt('at') && T.parts.some(p => p.at && (p.at.notes.length || !p.found.length && atFound(p))), date = new Date().toLocaleDateString('en-CA').replace(/-/g, '.');
        const show = T.parts.map(p => plain(p.show).trim()).join('\n'), B = [{ t: 'cover', text: 'පාළි පරිවර්තනය', sub: `${ai ? { all: 'සන්නය, පදච්ඡේදය, පද සම්බන්ධය හා අන්වය සහිතව', both: 'සන්නය හා තේරුම', tr: 'සිංහල තේරුම', sn: 'සන්නය' }[w] : bj ? 'බුද්ධ ජයන්ති ත්‍රිපිටක පරිවර්තනය' : 'අට්ඨකථා හා ටීකා විවරණය සහිතව'}  ·  ${date}` }];
        B.push({ t: 'pali', label: 'පාළි පාඨය', text: show, center: show.length < 260 });
        if (ai) B.push(...aiBlocks()); B.push(...srcBlocks(bj, at), noteBlock(ai, bj, at));
        return { title: 'පාළි පරිවර්තනය', footer: 'රූපසිද්ධි සංහිතා — පාළි පරිවර්තනය', blocks: B };
    }
    async function copy(t) {
        try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* පරණ WebView */ }
        const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select();
        let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* ignore */ } a.remove(); return ok;
    }
    let pdf = null;
    const pdfSay = t => { const s = document.querySelector('.pv-pdfmsg'); if (s) s.textContent = t; };
    // බෙදාගැනීම (dl = 0) හෝ බාගැනීම (dl = 1); එකම key එකට PDF එක නැවත නොසාදයි
    async function pdfRun(b, dl, key, model, name, title) {
        key += '|' + (window.I18n && I18n.lang || 'si');
        const both = b.parentNode.querySelectorAll('.pv-pdf'), label = b.innerHTML;
        both.forEach(x => { x.disabled = true; }); b.textContent = '⏳ PDF සකසමින්…'; pdfSay('');
        try {
            if (!pdf || pdf.key !== key) { await new Promise(r => setTimeout(r, 30)); const m = await model(); pdf = { key, blob: await PadaPdf.build(m) }; }
            const r = await PadaPdf[dl ? 'download' : 'share'](pdf.blob, name, title);
            pdfSay({ shared: '', canceled: '', saved: `✓ PDF එක බාගත විය: ${name}`, documents: `✓ PDF එක Documents ෆෝල්ඩරයේ සුරැකිණි: ${name}`, tap: '✓ PDF සූදානම් — බොත්තම නැවත ඔබන්න.' }[r]);
        } catch (err) { console.error(err); pdfSay('PDF එක සෑදීමට නොහැකි විය. නැවත උත්සාහ කරන්න.'); }
        both.forEach(x => { x.disabled = false; }); b.innerHTML = label;
    }
    window.VakyaUI = { card: boxCard, paliHtml, mark, esc, partHtml, atHtml, search, atSearch, sinh, glossOf, aiOpen, aiParts: aiParts2, pdfOpt, pdfOpts, pdfAi: () => (T.ai && T.ai.done ? aiBlocks() : []), pdfSrc: srcBlocks, pdfNote: noteBlock, pdfRun, aiKey: () => (T.ai && T.ai.done ? shown(T.ai) + T.ai.text : ''), aiBusy: () => !!(T.ai && T.ai.busy) };
    document.addEventListener('submit', e => { if (e.target.id !== 'vakyaForm') return; e.preventDefault(); const i = document.getElementById('vakyaInput'); i.blur(); if (i.value.trim()) showVakya(i.value); });
    document.addEventListener('click', async e => {
        const x = e.target.closest('[data-vakya]'); if (x) { showVakya(x.dataset.vakya); return; }
        const g = e.target.closest('[data-gemini]'); if (g) { if (!g.disabled) geminiAsk(g); return; }
        const b = e.target.closest('[data-vk]'); if (!b || b.disabled) return;
        if (b.dataset.vk === 'gemc') { gemcOpen(); return; }
        if (b.dataset.vk === 'gpt') { const ok = await copy(gptAsk(T.q)), s = document.querySelector('.vk-gptmsg'); if (s) s.textContent = ok ? (gptTo().paste ? '✓ පණිවිඩය පිටපත් කළා. දැන් ChatGPT හි පණිවිඩ කොටුවේ අලවා (Paste) යවන්න.' : '✓ පණිවිඩය පිටපත් කළා. ChatGPT හි එය ලියැවී නැත්නම් අලවන්න.') : 'පිටපත් කිරීමට නොහැකි විය; පාඨය ChatGPT හි අතින් අලවන්න.'; return; }
        if (b.dataset.vk === 'claude') { const ok = await copy(claudeAsk()), s = document.querySelector('.vk-clmsg'); if (s) s.textContent = ok ? (claudeTo().paste ? '✓ පාඨය පිටපත් කළා. දැන් Claude හි පණිවිඩ කොටුවේ Ctrl + V (දුරකථනයේ: Paste) මගින් අලවා යවන්න.' : '✓ පාඨය පිටපත් කළා. Claude හි එය ලියැවී නැත්නම් අලවන්න.') : 'පිටපත් කිරීමට නොහැකි විය; පාඨය Claude හි අතින් අලවන්න.'; return; }
        if (b.dataset.vk === 'ai') { const ok = await copy(`${A.systemFor(wantNow)}\n\n---\n\n${await aiMessage()}`), s = document.querySelector('.vk-aimsg'); if (s) s.textContent = ok ? '✓ පිටපත් කළා. දැන් AI ඇප් එකක අලවන්න.' : 'පිටපත් කිරීමට නොහැකි විය.'; return; }
        const ai = T.ai && T.ai.done ? T.ai.text : '', key = [T.q, pdfOpt('bj'), pdfOpt('at'), ai, ai && shown(T.ai)].join('|');
        if (!ai && !T.parts.some(p => p.found.length && pdfOpt('bj') || pdfOpt('at') && p.at && (atFound(p) || p.at.notes.length))) { pdfSay(T.parts.some(p => p.found.length || atFound(p)) ? 'PDF එකට දැමීමට යමක් තෝරා නැත. ඉහත කොටසක් තෝරන්න, නැත්නම් AI පරිවර්තනය ලබාගන්න.' : 'PDF එකට දැමීමට පරිවර්තනයක් තවම නැත. පළමුව AI පරිවර්තනය ලබාගන්න.'); return; }
        pdfRun(b, b.dataset.vk === 'pdfdl', key, async () => { if (T.atP) await T.atP; return pdfModel(); }, 'pali-parivartanaya.pdf', 'පාළි පරිවර්තනය');
    });
})();
