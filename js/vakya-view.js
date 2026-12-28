/* පාළි වාක්‍ය / ඡේද පරිවර්තන පිටුව:
   ත්‍රිපිටක පෙළ නම් බුද්ධ ජයන්ති පරිවර්තනය; නැත්නම් පදයෙන් පද අර්ථය හා AI සඳහා සකස් කළ පාඨය. */
(function () {
    'use strict';
    const V = window.Vakya, U = window.PadaUI, E = window.PadaEngine; if (!V || !U || !E) return;
    const DIR = 'data/12_bjt/', S = E.toSinhala, MAXW = 150;
    V.setLoader(async f => {
        if (f === 'meta.js') return new Promise((ok, no) => { const s = document.createElement('script'); s.src = DIR + f; s.onload = () => ok(); s.onerror = () => { s.remove(); no(new Error(f)); }; document.head.appendChild(s); });
        const r = await fetch(DIR + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer();
    });
    const T = { q: '', parts: null, an: null, ai: null, words: [], busy: 0, err: 0 }; let seq = 0;
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const EX = ['මනොපුබ්බඞ්ගමා ධම්මා මනොසෙට්ඨා මනොමයා', 'Appamādo amatapadaṃ, pamādo maccuno padaṃ', 'සබ්බපාපස්ස අකරණං කුසලස්ස උපසම්පදා'];

    // tipitaka.lk සංකේත: **තද**, __යටි ඉර__, $$…$$, {අධෝලිපි}. පාඨය වෙනස් නොවේ; හැඩගැස්වීම පමණි.
    const mark = h => h.replace(/\*\*([^*]*)\*\*/g, '<b>$1</b>').replace(/__([^_]*)__/g, '<u>$1</u>').replace(/\$\$([^$]*)\$\$/g, '$1').replace(/\{([^}]*)\}/g, '<sup>$1</sup>').replace(/\n/g, '<br>');
    const plain = t => t.replace(/\*\*|__|\$\$|\{[^}]*\}/g, '');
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
    function partHtml(p) {
        const b = p.found[0];
        if (!b) return U.card('📖 ත්‍රිපිටක පෙළේ හමු නොවීය', `<p class="vk-q" lang="pi">${paliHtml(p.show)}</p><p class="pv-hint">${p.short ? 'ත්‍රිපිටකයේ සෙවීමට අවම වශයෙන් පද දෙකක් අවශ්‍යයි.' : 'මේ පාඨය බුද්ධ ජයන්ති ත්‍රිපිටක පෙළේ හමු නොවීය (අටුවා, ටීකා හා පට්ඨානය මෙහි ඇතුළත් නැත).'} පහත පදයෙන් පද අර්ථය බලන්න.</p>`);
        const pc = Math.round(b.cover * 100);
        return U.card('📖 බුද්ධ ජයන්ති පරිවර්තනය', `<p class="pv-hint">${pc === 100 ? '✓ දුන් පාඨය ත්‍රිපිටක පෙළේ ඇත.' : `දුන් පාඨයෙන් ${pc}%ක් මේ ඡේදයට ගැළපේ; පාඨ වෙනස්කම් තිබිය හැක.`} ගැළපෙන පද තද පාටින් දැක්වේ. සම්පූර්ණ ඡේදයේ පරිවර්තනය මෙහි ඇත.</p>${resultHtml(b, p.text)}
            ${p.found.length > 1 ? `<details class="pv-tense"><summary>මේ පාඨය ඇති වෙනත් තැන් (${p.found.length - 1})</summary>${p.found.slice(1).map(r => `<div class="vk-other">${resultHtml(r, p.text)}</div>`).join('')}</details>` : ''}`);
    }
    // එක් පදයක කෙටි විග්‍රහය
    async function gloss(w) {
        const r = await E.analyze(w), an = r.analyses && r.analyses[0];
        const j = await V.words(an ? [an.r.lemma] : [r.w]).then(x => x.words.slice(0, 4).join(' · ')).catch(() => '');
        const lab = g => { const l = g.inflected[0]; return l ? l.text + (g.inflected.length > 1 ? ` (+${g.inflected.length - 1})` : '') : U.posOf(g); };
        if (r.analyses && r.analyses.length) { const g = r.analyses[0]; return { j, m: U.partMeaning(g), l: lab(g), more: r.analyses.length - 1 }; }
        if (r.splits && r.splits.length) return { j, parts: r.splits[0].parts.map(p => { const g = (r.partInfo[p] || [])[0]; return { w: S(p), m: g ? U.partMeaning(g) : '', l: g ? lab(g) : '' }; }), more: 0 };
        if (r.abh && r.abh.length) return { m: r.abh[0].sense.split(/\s*\((?=\d+\)\s)/)[0].slice(0, 90) || r.abh[0].sense.slice(0, 90), l: r.abh[0].tagText, more: 0 };
        return j ? { j, m: '', l: '', more: 0 } : { none: 1 };
    }
    const tile = x => `<button type="button" class="vk-w" data-pada="${esc(S(x.r))}"><b lang="pi">${esc(S(x.r))}</b>${!x.g ? '<small>⏳</small>' : x.g.none ? '<small>හඳුනාගත නොහැක</small>'
        : (x.g.j ? `<em title="බුද්ධ ජයන්ති පරිවර්තනයේ යෙදූ වචන">🪷 ${esc(x.g.j)}</em>` : '') + (x.g.parts ? x.g.parts.map(p => `<span><i>${esc(p.w)}</i> ${esc(p.m)}</span><small>${esc(p.l)}</small>`).join('') : `<span>${esc(x.g.m)}</span><small>${esc(x.g.l)}${x.g.more > 0 ? ` · තවත් පද ${x.g.more}ක් විය හැක` : ''}</small>`)}</button>`;
    const allFound = () => T.parts && T.parts.every(p => p.found.length);
    const prompt = () => `පහත පාළි පාඨය සිංහලයට පරිවර්තනය කරන්න. ථේරවාද අටුවා සම්ප්‍රදාය අනුව අර්ථය ගන්න; අවිනිශ්චිත තැන් වෙන්ව සඳහන් කරන්න; පාඨයේ නැති දේ එකතු නොකරන්න.\n\nක්‍රමය: (1) සන්ධි වෙන් කරන්න. (2) ආඛ්‍යාත හා කාලපූර්ව ක්‍රියා හඳුනාගන්න. (3) කර්තෘ, කර්ම, කරණ, සම්ප්‍රදාන, අවධි, ආධාර ක්‍රියාවට සම්බන්ධ කරන්න. (4) සමාන ලිඞ්ග-විභක්ති-වචන ඇති විශේෂණ-විශේෂ්‍ය එක් කරන්න. (5) යො–සො, යෙන–තෙන, යදා–තදා, යථා–එවං, සචෙ වැනි සාපේක්ෂ යුගල ගලපන්න. (6) අත්‍යවශ්‍ය අධ්‍යාහාර පද පමණක් ( ) තුළ දක්වන්න. (7) ආලපන → කර්තෘ → කරණ → අවධි → සම්ප්‍රදාන → කර්ම → ආධාර → ආඛ්‍යාත පිළිවෙළට අන්වය දක්වා, ඉන්පසු සිංහල අර්ථය දෙන්න.\n\nපාළි:\n${T.q}\n\nපද විග්‍රහය (ශබ්දකෝෂයෙන් — සන්දර්භයට ගැළපෙන අර්ථය තෝරන්න):\n${T.words.filter(x => x.g && !x.g.none).map(x => `${S(x.r)} — ${x.g.j ? `ජයන්ති පරිවර්තනයේ: ${x.g.j}; ` : ''}${x.g.parts ? x.g.parts.map(p => `${p.w}: ${p.m} [${p.l}]`).join(' + ') : `${x.g.m} [${x.g.l}]`}`).join('\n')}${T.an && T.an.some(x => x.anvaya) ? `\n\nස්වයංක්‍රීය අන්වය යෝජනාව (පරීක්ෂා කරන්න):\n${T.an.filter(x => x.anvaya).map(x => x.anvaya).join('\n')}` : ''}`;

    // පද විග්‍රහ කොටුවට යටින් පෙනෙන වෙනම කාඩ්පත
    const boxCard = open => `<details class="panel-card pv-card vk-box" ${open ? 'open' : ''}><summary><h2 class="pv-title">📖 වාක්‍ය හා ඡේද පරිවර්තනය</h2></summary>
            <form id="vakyaForm"><label for="vakyaInput">පාළි වාක්‍යයක් හෝ ඡේදයක් ලියන්න / අලවන්න</label><textarea id="vakyaInput" rows="4" maxlength="8000" placeholder="සිංහල හෝ Roman අකුරින්…">${esc(T.q)}</textarea><button type="submit">පරිවර්තනය කරන්න</button></form>
            <div class="pv-ex">${EX.map(x => `<button type="button" class="sr-chip" data-vakya="${esc(x)}">${esc(x)}</button>`).join('')}</div></details>`;
    /* අන්වය හා සිංහල අර්ථය (js/anvaya.js) */
    const roman = t => paliHtml(/[\u0d80-\u0ddf]/.test(t) ? t : S(t.toLowerCase()));
    function anItem(x) {
        if (x.error) return '';
        const k = x.known, row = (n, v, c) => (v ? `<div class="vk-an ${c || ''}"><small>${n}</small><div>${v}</div></div>` : '');
        if (k) return `<div class="vk-sent">${row('පාළි', `<span lang="pi">${roman(x.text)}</span>`)}${row('අන්වය', `<span lang="pi">${paliHtml(k[1])}</span>`)}${row('සිංහල අර්ථය', esc(k[2]), 'vk-ansi')}<p class="pv-hint">✓ අන්වය පර්යේෂණ ලේඛනයේ (TPR Research) නිදසුනකි — ${esc(k[3])}.</p></div>`;
        return `<div class="vk-sent">${row('පාළි', `<span lang="pi">${roman(x.text)}</span>`)}${row('පදච්ඡේදය', x.split && `<span lang="pi">${paliHtml(x.split)}</span>`)}${row('අන්වය', `<span lang="pi">${paliHtml(x.anvaya)}</span>`)}${row('සිංහල අර්ථය (දළ)', esc(x.si), 'vk-ansi')}
            <details class="pv-tense"><summary>පද සම්බන්ධය (කාරක)</summary><table class="vk-roles"><tbody>${x.roles.map(([a, b, n]) => `<tr><th>${esc(a)}${n ? `<small> රූ. ${n}</small>` : ''}</th><td lang="pi">${paliHtml(b)}</td></tr>`).join('')}</tbody></table><p class="pv-hint">රූ. = අදාළ රූපසිද්ධි කාරකකණ්ඩ සූත්‍ර අංකය. සිංහල විභක්ති රූප සන්දේහවිඝාතනී සන්නයට අනුවය.</p></details>
            ${x.bjt && x.bjt.length ? `<p class="pv-hint">🪷 බුද්ධ ජයන්ති පරිවර්තනයේ එම පදයට යෙදූ වචනය (ස්වයංක්‍රීයව ගැළපූ): <span lang="pi">${paliHtml(x.bjt.join(', '))}</span></p>` : ''}
            ${x.unsure.length ? `<p class="pv-hint">⚠️ මේ පදවල සිංහල අර්ථය ශබ්දකෝෂයෙන් ස්වයංක්‍රීයව ගත් එකකි; පරීක්ෂා කරන්න: <span lang="pi">${paliHtml(x.unsure.join(', '))}</span></p>` : ''}</div>`;
    }
    const anCard = () => (!T.an ? (T.words.length && !T.busy ? '<div class="panel-card pv-card pv-hint" id="vkAn">⏳ අන්වය සකසමින්…</div>' : '') : `<div class="panel-card pv-card" id="vkAn"><h3 class="section-heading">🔗 අන්වය හා සිංහල අර්ථය</h3><p class="pv-hint">පද සම්බන්ධය ගලපා, <b>ආලපන → කර්තෘ → කරණ → අවධි → සම්ප්‍රදාන → කර්ම → ආධාර → ආඛ්‍යාත</b> පිළිවෙළට සැකසූ ස්වයංක්‍රීය යෝජනාවකි. [ ] පද සමූහ, ( ) මූල පාඨයේ නැති අධ්‍යාහාර පද, | උපවාක්‍ය. ${allFound() ? 'ඉහත බුද්ධ ජයන්ති පරිවර්තනය සමඟ සසඳන්න.' : 'දළ අර්ථයක් බැවින් පද අර්ථ සමඟ පරීක්ෂා කරන්න.'}</p>${T.an.map(anItem).join('')}${T.anCut ? '<p class="pv-hint">මුල් වාක්‍ය 25 පමණක් අන්වය කර ඇත.</p>' : ''}</div>`);
    /* AI පරිවර්තනය (js/ai.js) — පරිශීලකයාගේම API යතුරෙන්; ඔබන තෙක් කිසිවක් නොයවයි */
    const A = window.PaliAI;
    const copyBox = () => `<details class="pv-tense"><summary>යතුරක් නැතිව: පිටපත් කර වෙනත් AI ඇප් එකකට දමන්න</summary><p class="pv-hint">පාළි පාඨය, නීති හා පද විග්‍රහය පිටපත් වේ. එය ඔබ භාවිත කරන AI ඇප් එකක අලවන්න.</p><button type="button" class="pv-open" data-vk="ai" ${T.words.every(x => x.g) ? '' : 'disabled'}>පිටපත් කරන්න</button><p class="vk-aimsg" role="status"></p></details>`;
    function aiText(t) {
        const inl = x => { const h = esc(x).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*\*/g, ''); return h; };
        return t.split(/^##\s*/m).filter(x => x.trim()).map((sec, i) => {
            const k = sec.indexOf('\n'), has = /^##/m.test(t), h = has ? (k < 0 ? sec : sec.slice(0, k)).trim() : '', b = has ? (k < 0 ? '' : sec.slice(k + 1)) : sec;
            const body = b.split(/\n+/).map(x => x.replace(/^\s*[-•]\s+/, '').trim()).filter(Boolean).map(x => `<p>${inl(x)}</p>`).join('');
            return `<section class="ai-sec${/^පරිවර්තනය/.test(h) ? ' ai-main' : ''}">${h ? `<h4>${esc(h)}</h4>` : ''}${body}</section>`;
        }).join('');
    }
    const aiOut = () => { const a = T.ai; return !a ? '' : `${a.text ? `<div class="ai-out" lang="si">${aiText(a.text)}</div>` : ''}${a.busy ? `<p class="pv-hint">⏳ ${a.text ? 'ලියමින්…' : 'AI විසින් වාක්‍යය විග්‍රහ කරමින්… මෙයට විනාඩියක් පමණ ගත විය හැක.'}</p>` : ''}${a.err ? `<p class="pv-warn">${esc(a.err)}</p>` : ''}${a.done ? `<p class="pv-hint">⚠️ <b>AI පරිවර්තනයකි; වැරදි විය හැක.</b> ග්‍රන්ථ සමඟ සසඳන්න. ${esc(a.model)} · ${a.free ? 'නොමිලේ සීමාව තුළ නම් වියදමක් නැත; ගෙවන ගිණුමක නම් ' : ''}දළ වියදම ඩොලර් ${a.cost < 0.01 ? a.cost.toFixed(4) : a.cost.toFixed(3)}</p>` : ''}`; };
    function aiCard() {
        const head = '<h3 class="section-heading">🤖 AI පරිවර්තනය</h3>', wrap = b => `<div class="panel-card pv-card" id="vkAi">${head}${b}</div>`;
        if (!A) return wrap(copyBox());
        const form = first => `<form id="aiKeyForm"><label for="aiKey">API යතුර${first ? '' : ' (Gemini හෝ Claude)'}</label><div class="pv-inputrow ai-row"><input id="aiKey" type="password" placeholder="AIza… / AQ.… / sk-ant-…" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="submit">තබන්න</button></div>
            <label class="ai-keep"><input type="checkbox" id="aiKeep" checked> මේ උපාංගයේ මතක තබාගන්න</label><p class="vk-keymsg pv-warn" role="alert" hidden></p></form>
            <p class="pv-hint">යතුර තැබෙන්නේ මේ උපාංගයේ බ්‍රවුසරයේ පමණයි; අදාළ AI සේවයට හැර අපේ හෝ වෙනත් server එකකට නොයවයි. බෙදාගන්නා පරිගණකයක නම් “මතක තබාගන්න” ඉවත් කරන්න.</p>`;
        if (!A.key()) return wrap(`<p class="pv-hint">ඔබේම <b>Google Gemini</b> යතුරකින් (නොමිලේ ලබාගත හැක) පරිවර්තනයක්, අන්වයක් හා පද සම්බන්ධයක් මෙතැනම ලබාගන්න.</p>
            <details class="pv-tense" ${T.aiForm ? 'open' : ''}><summary>API යතුර එක් කරන්න</summary>
            <ol class="ai-steps"><li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a> වෙත ඔබේ Google ගිණුමෙන් පිවිසෙන්න.</li><li>“Create API key” ඔබා යතුර පිටපත් කරන්න. නොමිලේ සීමාවට සාමාන්‍යයෙන් බැංකු කාඩ්පතක් අවශ්‍ය නැත.</li><li>එය පහත අලවා “තබන්න” ඔබන්න.</li></ol>${form(1)}
            <p class="pv-hint"><b>සැලකිය යුතුයි:</b> නොමිලේ Gemini සේවයේදී Google ඔබ යවන පාඨ ඔවුන්ගේ සේවා දියුණු කිරීමට යොදාගනී; පෞද්ගලික දේ නොයවන්න. නොමිලේ සීමාව Google විසින් වෙනස් කළ හැක. <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener noreferrer">Claude යතුරක්</a> ද භාවිත කළ හැක (ගෙවිය යුතුයි).</p></details>${copyBox()}`);
        return wrap(`<p class="pv-hint">ඔබන විට පාළි පාඨය, පද විග්‍රහය${T.parts && T.parts.some(p => p.found.length) ? ', ජයන්ති පරිවර්තනය' : ''} හා අන්වය නීති ${esc(A.service())} වෙත යවයි.</p>
            <div class="ai-act"><button type="button" class="pv-pdf" data-ai="${T.ai && T.ai.busy ? 'stop' : 'go'}">${T.ai && T.ai.busy ? 'නවත්වන්න' : T.ai && T.ai.done ? 'නැවත ලබාගන්න' : '🤖 AI පරිවර්තනය ලබාගන්න'}</button>
            <select id="aiModel" aria-label="AI මොඩලය" ${T.ai && T.ai.busy ? 'disabled' : ''}>${A.models().map(m => `<option value="${m[0]}" ${m[0] === A.model() ? 'selected' : ''}>${m[1]}</option>`).join('')}</select></div>
            <div id="aiOut" aria-live="polite">${aiOut()}</div>
            <details class="pv-tense"><summary>යතුරු කළමනාකරණය</summary>${form()}<button type="button" class="pv-open" data-ai="forget">තබා ඇති යතුරු ඉවත් කරන්න</button></details>${copyBox()}`);
    }
    const aiPaint = () => { const b = document.getElementById('vkAi'); if (b) b.outerHTML = aiCard(); };
    // AI වෙත යවන පණිවිඩය: පාඨය + පද විග්‍රහය (DPD) + ජයන්ති පරිවර්තනය + දළ අන්වය
    async function aiMessage() {
        const seen = new Set(), rows = [];
        for (const w of T.words) {
            if (seen.has(w.r)) continue; seen.add(w.r); const r = await E.analyze(w.r).catch(() => null); if (!r) continue;
            const g = x => `${x.r.lemma} [${x.r.pos}] ${x.inflected.slice(0, 4).map(l => l.verb ? `${l.tense} ${l.person} ${l.num}` : l.kase ? `${l.gender || ''} ${l.kase} ${l.num}` : '').filter(Boolean).join(' / ')} = ${x.senses.slice(0, 2).map(s => s.en).filter(Boolean).join('; ')}`;
            const t = r.analyses && r.analyses.length ? r.analyses.slice(0, 3).map(g).join(' || ') : r.splits && r.splits.length ? 'sandhi: ' + r.splits.slice(0, 2).map(s => s.parts.join(' + ')).join(' or ') : 'unknown';
            const j = w.g && w.g.j ? ` {Jayanti uses: ${w.g.j}}` : ''; rows.push(`${S(w.r)} (${w.r}): ${t}${j}`);
        }
        const bj = (T.parts || []).filter(p => p.found.length).map(p => p.found[0].entries.map(e => `${plain(e.pali)}\n→ ${plain(e.sinh)}`).join('\n')).join('\n\n').slice(0, 9000);
        const dr = (T.an || []).filter(x => x.anvaya).map(x => x.anvaya).join('\n');
        return `<pali_text>\n${T.q}\n</pali_text>\n\n<automatic_word_analysis>\n${rows.join('\n')}\n</automatic_word_analysis>${dr ? `\n\n<automatic_anvaya_draft>\n${dr}\n</automatic_anvaya_draft>` : ''}${bj ? `\n\n<buddha_jayanti_translation>\n${bj}\n</buddha_jayanti_translation>` : ''}\n\nTranslate the text in <pali_text>.`;
    }
    async function aiRun() {
        const my = seq, a = T.ai = { text: '', busy: 1 }; aiPaint(); let last = 0;
        try {
            const r = await A.translate(await aiMessage(), t => { a.text = t; const n = Date.now(); if (T.ai === a && n - last > 120) { last = n; const o = document.getElementById('aiOut'); if (o) o.innerHTML = aiOut(); } });
            Object.assign(a, { text: r.text, done: r.text ? 1 : 0, err: r.note, free: r.free, model: r.model, cost: r.cost });
        } catch (e) { if (!(window.AnthropicSDK && e instanceof AnthropicSDK.APIUserAbortError)) console.error('AI', e && e.status, e && e.name); a.err = A.explain(e); }
        a.busy = 0; if (my === seq && T.ai === a) aiPaint();
    }
    document.addEventListener('submit', e => { if (e.target.id !== 'aiKeyForm') return; e.preventDefault(); const f = e.target, b = f.querySelector('button'); b.disabled = true; A.save(f.querySelector('#aiKey').value, f.querySelector('#aiKeep').checked).then(m => { b.disabled = false; if (m) { const o = f.querySelector('.vk-keymsg'); o.textContent = m; o.hidden = false; return; } aiPaint(); }); });
    document.addEventListener('change', e => { if (e.target.id === 'aiModel') { A.setModel(e.target.value); aiPaint(); } });
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-ai]'); if (!b) return;
        if (b.dataset.ai === 'go') { if (!T.ai || !T.ai.busy) aiRun(); } else if (b.dataset.ai === 'stop') A.stop(); else if (b.dataset.ai === 'forget') { A.stop(); A.forget(); T.aiForm = 1; T.ai = null; aiPaint(); }
    });
    function render(top) {
        const p = document.getElementById('viewPadaPanel');
        const done = T.words.filter(x => x.g).length;
        p.innerHTML = `${U.wordHero()}${boxCard(true)}
            ${T.busy ? '<div class="panel-card pv-card pv-hint">⏳ ත්‍රිපිටක පෙළේ සොයමින්…</div>' : ''}
            ${T.err ? '<div class="panel-card pv-card"><p class="pv-warn">ත්‍රිපිටක දත්ත පූරණය කිරීමට නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.</p></div>' : ''}
            ${T.parts ? `<div class="panel-card pv-card pv-share"><button type="button" class="pv-pdf" data-vk="pdf">📤 PDF ලෙස බෙදාගන්න</button><p class="pv-pdfmsg" role="status"></p></div>${T.parts.map(partHtml).join('')}` : ''}
            ${T.words.length && !T.busy ? aiCard() : ''}
            ${T.err ? '' : anCard()}
            ${T.words.length ? `<div class="panel-card pv-card"><h3 class="section-heading">🔤 පදයෙන් පද අර්ථය</h3><p class="pv-hint">මෙය පරිවර්තනයක් නොවේ: එක් එක් පදයේ සුලබම අර්ථයයි. 🪷 = බුද්ධ ජයන්ති පරිවර්තනයේ ඒ පදයට යෙදූ වචන (ස්වයංක්‍රීයව සොයාගත්); වාක්‍යය අනුව වෙනත් අර්ථයක් ගැළපිය හැක. පදයක් ස්පර්ශ කර සම්පූර්ණ පද විග්‍රහය බලන්න.</p><div class="vk-words">${T.words.map(tile).join('')}</div>${T.cut ? `<p class="pv-hint">මුල් පද ${MAXW} පමණක් දැක්වේ.</p>` : ''}</div>` : ''}
            <div class="panel-card pv-card pv-legend"><p>පාළි පෙළ හා සිංහල පරිවර්තනය: බුද්ධ ජයන්ති ත්‍රිපිටකය © <a href="https://tipitaka.lk/" target="_blank" rel="noopener noreferrer">tipitaka.lk</a> (<a href="https://creativecommons.org/licenses/by-nd/4.0/" target="_blank" rel="noopener noreferrer">CC BY-ND 4.0</a>) — පාඨය වෙනස් කර නැත${window.BJTMeta ? `; ${window.BJTMeta.date} දින පිටපත` : ''}. පද අර්ථ: Digital Pāḷi Dictionary (CC BY-NC-SA 4.0).</p></div>`;
        if (top) { const vp = document.getElementById('mainViewport'); if (vp) vp.scrollTop = 0; window.scrollTo(0, 0); }
    }
    /* කොටස් වෙන් කිරීම: හිස් පේළිවලින්; මුළු කොටසම හමු නොවේ නම් වාක්‍ය වශයෙන් */
    async function search(q) {
        const out = [], one = async t => ({ text: t, show: t.trim(), short: V.tokens(t).length < 2, found: (await V.find(t)).filter(r => V.enough(r, t)).slice(0, 6) });
        for (const b of q.split(/\n\s*\n/).map(x => x.trim()).filter(x => V.tokens(x).length)) {
            const p = await one(b); if (p.found.length && p.found[0].cover > 0.9) { out.push(p); continue; }
            const ss = (b.match(/[^.!?।॥\n]+[.!?।॥\n]*/g) || []).filter(x => V.tokens(x).length);
            if (ss.length < 2) { out.push(p); continue; }
            const ps = []; for (const s of ss.slice(0, 40)) ps.push(await one(s));
            // වාක්‍ය වශයෙන් සෙවීමෙන් වැඩි යමක් නොලැබුණොත් මුළු කොටසේ ප්‍රතිඵලයම තැබීම
            const n = ps.reduce((a, x) => a + (x.found.length ? V.tokens(x.text).length * x.found[0].cover : 0), 0) / V.tokens(b).length;
            if (p.found.length ? n < p.found[0].cover + 0.1 : !n) { out.push(p); continue; }
            ps.forEach(x => {                                                   // එකම ඡේදයට හෝ නොහමු වූ අනුයාත වාක්‍ය එක් කිරීම
                const l = out[out.length - 1], key = y => (y.found[0] ? y.found[0].file + y.found[0].entries.map(e => e.pali).join('|') : '');
                if (l && l.split && key(l) === key(x)) { l.text += ' ' + x.text; l.show += ' ' + x.show; if (l.found[0]) l.found[0].cover = Math.min(l.found[0].cover, x.found[0].cover); } else out.push(Object.assign(x, { split: 1 }));
            });
        }
        return out;
    }
    async function run() {
        const my = ++seq; if (A) A.stop(); Object.assign(T, { parts: null, an: null, ai: null, words: [], err: 0, busy: 1, cut: 0 }); render(true);
        let parts = null, err = 0;
        try { parts = await search(T.q); } catch (e) { console.error(e); err = 1; }
        if (my !== seq) return;
        const tk = V.tokens(T.q), by = new Map(); T.cut = tk.length > MAXW;
        T.words = tk.slice(0, MAXW).map(x => ({ r: x.r })); T.parts = parts; T.err = err; T.busy = 0; render(false);
        if (window.Anvaya) { let an = []; try { an = await Anvaya.translate(T.q); } catch (e) { console.error(e); } if (my !== seq) return; T.an = an; T.anCut = Anvaya.sentences(T.q).length > 25; const b = document.getElementById('vkAn'); if (b) b.outerHTML = an.length ? anCard() : ''; }
        for (let i = 0; i < T.words.length; i++) {
            const x = T.words[i];
            if (!by.has(x.r)) { let g; try { g = await gloss(x.r); } catch (e) { console.error(e); g = { none: 1 }; } by.set(x.r, g); }
            if (my !== seq) return;
            x.g = by.get(x.r);
            const box = document.querySelector('.vk-words'); if (box && box.children[i]) box.children[i].outerHTML = tile(x);
        }
        const ai = document.querySelector('[data-vk=ai]'); if (ai) ai.disabled = false;
    }
    window.VakyaUI = { card: boxCard, paliHtml, mark, esc };
    window.showVakya = function (q, opts) {
        U.openPanel(); q = String(q || '').trim().slice(0, 8000);
        if (!(opts && opts.noHistory) && !window.__histRestoring && (history.state || {}).vakya !== (q || 1)) { try { history.pushState({ vakya: q || 1 }, ''); } catch (e) { /* ignore */ } }
        // ආපසු පැමිණි විට පෙර ප්‍රතිඵලය එසේම
        if (q && q === T.q && T.parts && T.words.every(x => x.g)) { render(true); return; }
        T.q = q; if (V.tokens(q).length) run(); else { seq++; if (A) A.stop(); Object.assign(T, { parts: null, an: null, ai: null, words: [], busy: 0, err: 0 }); render(true); }
    };
    function pdfModel() {
        const B = [{ t: 'title', text: 'පාළි පරිවර්තනය' }], H = t => B.push({ t: 'h', text: t });
        T.parts.forEach(p => {
            const r = p.found[0];
            if (!r) { H('පාළි පාඨය'); B.push({ t: 'quote', runs: [[plain(p.show), 'b']], cite: 'ත්‍රිපිටක පෙළේ හමු නොවීය' }); return; }
            H('බුද්ධ ජයන්ති පරිවර්තනය');
            r.entries.forEach((e, i) => { B.push({ t: 'quote', runs: [[plain(e.pali), 'b']], cite: i === r.entries.length - 1 ? `${r.path.join(' › ')} · පි. ${r.page}` : '' }); if (e.sinh.trim()) B.push({ t: 'p', runs: plain(e.sinh) }); });
        });
        if (T.an && T.an.length) { H('අන්වය හා සිංහල අර්ථය'); T.an.filter(x => !x.error).forEach(x => { const k = x.known; B.push({ t: 'quote', runs: [[/[\u0d80-\u0ddf]/.test(x.text) ? plain(x.text) : S(x.text.toLowerCase()), 'b']], cite: k ? `අන්වය ලේඛන නිදසුනකි — ${k[3]}` : '' }); B.push({ t: 'p', runs: [['අන්වය: ', 'm'], k ? k[1] : x.anvaya] }); B.push({ t: 'p', runs: [[k ? 'සිංහල අර්ථය: ' : 'සිංහල අර්ථය (දළ, ස්වයංක්‍රීය): ', 'm'], [k ? k[2] : x.si, 'b']] }); }); }
        if (T.ai && T.ai.done) { H('AI පරිවර්තනය'); B.push({ t: 'p', runs: [[`${T.ai.model} — AI පරිවර්තනයකි; වැරදි විය හැක. ග්‍රන්ථ සමඟ සසඳන්න.`, 'm']] }); T.ai.text.replace(/\*\*/g, '').split('\n').map(x => x.trim()).filter(Boolean).forEach(x => (/^##/.test(x) ? B.push({ t: 'sub', text: x.replace(/^#+\s*/, '') }) : B.push({ t: 'p', runs: x }))); }
        H('පදයෙන් පද අර්ථය');
        T.words.filter(x => x.g).forEach((x, i) => B.push({ t: 'li', no: `${i + 1}.`, runs: [[S(x.r), 'b'], x.g.none ? '  —' : '', x.g.j ? `  ජයන්ති පරිවර්තනයේ: ${x.g.j}\n` : '', x.g.none ? '' : x.g.parts ? x.g.parts.map(p => `\n${p.w}: ${p.m}  (${p.l})`).join('') : `  ${x.g.m}`, x.g.l ? [`\n${x.g.l}`, 'm'] : ''] }));
        B.push({ t: 'note', runs: 'පාළි පෙළ හා සිංහල පරිවර්තනය: බුද්ධ ජයන්ති ත්‍රිපිටකය © tipitaka.lk — CC BY-ND 4.0 (creativecommons.org/licenses/by-nd/4.0). පද අර්ථ: Digital Pāḷi Dictionary © Bodhirasa Bhikkhu — CC BY-NC-SA 4.0. පදයෙන් පද අර්ථය පරිවර්තනයක් නොවේ.' });
        return { title: 'පාළි පරිවර්තනය', footer: 'රූපසිද්ධි සංහිතා — පාළි පරිවර්තනය', blocks: B };
    }
    async function copy(t) {
        try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* පරණ WebView */ }
        const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select();
        let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* ignore */ } a.remove(); return ok;
    }
    let pdf = null;
    document.addEventListener('submit', e => { if (e.target.id !== 'vakyaForm') return; e.preventDefault(); const i = document.getElementById('vakyaInput'); i.blur(); if (i.value.trim()) showVakya(i.value); });
    document.addEventListener('click', async e => {
        const x = e.target.closest('[data-vakya]'); if (x) { showVakya(x.dataset.vakya); return; }
        const b = e.target.closest('[data-vk]'); if (!b || b.disabled) return;
        if (b.dataset.vk === 'ai') { const ok = await copy(A ? `${A.SYSTEM}\n\n---\n\n${await aiMessage()}` : prompt()), s = document.querySelector('.vk-aimsg'); if (s) s.textContent = ok ? '✓ පිටපත් කළා. දැන් AI ඇප් එකක අලවන්න.' : 'පිටපත් කිරීමට නොහැකි විය.'; return; }
        const say = t => { const s = document.querySelector('.pv-pdfmsg'); if (s) s.textContent = t; }, label = b.textContent;
        b.disabled = true; b.textContent = '⏳ PDF සකසමින්…'; say('');
        try {
            for (let i = 0; i < 100 && T.words.some(w => !w.g); i++) await new Promise(r => setTimeout(r, 100));
            if (!pdf || pdf.q !== T.q) { await new Promise(r => setTimeout(r, 30)); pdf = { q: T.q, blob: await PadaPdf.build(pdfModel()) }; }
            const r = await PadaPdf.share(pdf.blob, 'pali-parivartanaya.pdf', 'පාළි පරිවර්තනය');
            say({ shared: '', canceled: '', saved: '✓ PDF එක බාගත විය.', tap: '✓ PDF සූදානම් — බොත්තම නැවත ඔබන්න.' }[r]);
        } catch (err) { console.error(err); say('PDF එක සෑදීමට නොහැකි විය. නැවත උත්සාහ කරන්න.'); }
        b.disabled = false; b.textContent = label;
    });
})();
