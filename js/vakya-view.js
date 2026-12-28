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
    const T = { q: '', parts: null, ai: null, words: [], busy: 0, err: 0 }; let seq = 0;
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
    const prompt = () => `පහත පාළි පාඨය සිංහලයට පරිවර්තනය කරන්න. ථේරවාද අටුවා සම්ප්‍රදාය අනුව අර්ථය ගන්න; අවිනිශ්චිත තැන් වෙන්ව සඳහන් කරන්න; පාඨයේ නැති දේ එකතු නොකරන්න.\n\nක්‍රමය: (1) සන්ධි වෙන් කරන්න. (2) ආඛ්‍යාත හා කාලපූර්ව ක්‍රියා හඳුනාගන්න. (3) කර්තෘ, කර්ම, කරණ, සම්ප්‍රදාන, අවධි, ආධාර ක්‍රියාවට සම්බන්ධ කරන්න. (4) සමාන ලිඞ්ග-විභක්ති-වචන ඇති විශේෂණ-විශේෂ්‍ය එක් කරන්න. (5) යො–සො, යෙන–තෙන, යදා–තදා, යථා–එවං, සචෙ වැනි සාපේක්ෂ යුගල ගලපන්න. (6) අත්‍යවශ්‍ය අධ්‍යාහාර පද පමණක් ( ) තුළ දක්වන්න. (7) ආලපන → කර්තෘ → කරණ → අවධි → සම්ප්‍රදාන → කර්ම → ආධාර → ආඛ්‍යාත පිළිවෙළට අන්වය දක්වා, ඉන්පසු සිංහල අර්ථය දෙන්න.\n\nපාළි:\n${T.q}\n\nපද විග්‍රහය (ශබ්දකෝෂයෙන් — සන්දර්භයට ගැළපෙන අර්ථය තෝරන්න):\n${T.words.filter(x => x.g && !x.g.none).map(x => `${S(x.r)} — ${x.g.j ? `ජයන්ති පරිවර්තනයේ: ${x.g.j}; ` : ''}${x.g.parts ? x.g.parts.map(p => `${p.w}: ${p.m} [${p.l}]`).join(' + ') : `${x.g.m} [${x.g.l}]`}`).join('\n')}`;

    // පද විග්‍රහ කොටුවට යටින් පෙනෙන වෙනම කාඩ්පත
    const keyBox = () => (window.PaliAI ? `<details class="vk-key pv-tense"><summary>🤖 AI යතුර: ${PaliAI.status()}</summary>${PaliAI.formHtml()}</details>` : '');
    const boxCard = (open, slim) => `<details class="panel-card pv-card vk-box" ${open ? 'open' : ''}><summary><h2 class="pv-title">📖 වාක්‍ය හා ඡේද පරිවර්තනය</h2></summary>
            <form id="vakyaForm"><label for="vakyaInput">පාළි වාක්‍යයක් හෝ ඡේදයක් ලියන්න / අලවන්න</label><textarea id="vakyaInput" rows="${slim ? 2 : 4}" maxlength="8000" placeholder="සිංහල හෝ Roman අකුරින්…">${esc(T.q)}</textarea><button type="submit">පරිවර්තනය කරන්න</button></form>
            ${slim ? '' : `<div class="pv-ex">${EX.map(x => `<button type="button" class="sr-chip" data-vakya="${esc(x)}">${esc(x)}</button>`).join('')}</div>`}${slim ? '' : keyBox()}</details>`;
    /* AI පරිවර්තනය (js/ai.js) — පරිශීලකයාගේම API යතුරෙන්; ඔබන තෙක් කිසිවක් නොයවයි */
    const A = window.PaliAI;
    const copyBox = () => `<details class="pv-tense"><summary>යතුරක් නැතිව: පිටපත් කර වෙනත් AI ඇප් එකකට දමන්න</summary><p class="pv-hint">පාළි පාඨය, නීති හා පද විග්‍රහය පිටපත් වේ. එය ඔබ භාවිත කරන AI ඇප් එකක අලවන්න.</p><button type="button" class="pv-open" data-vk="ai" ${T.words.every(x => x.g) ? '' : 'disabled'}>පිටපත් කරන්න</button><p class="vk-aimsg" role="status"></p></details>`;
    // AI පිළිතුර කොටස්වලට: { h: මාතෘකාව, lines, rows } — "# වාක්‍යය n" වාක්‍ය වෙන් කරයි
    function aiParts(t) {
        const out = []; let c = null; const cl = x => x.replace(/\*\*|__|`/g, '').trim();
        t.split('\n').forEach(l => {
            const m = l.match(/^\s*(#{1,4})\s*(.*)$/); if (m) { out.push(c = { h: cl(m[2]).replace(/^\d+[.)]\s*/, ''), sen: m[1].length === 1 || /^වාක්‍ය(ය)?\s*\d/.test(cl(m[2])), lines: [], rows: [] }); return; }
            if (!l.trim()) return; if (!c) out.push(c = { h: '', lines: [], rows: [] });
            if (/^\s*\|/.test(l)) { const r = l.trim().replace(/^\||\|$/g, '').split('|').map(cl); if (!r.every(x => /^:?-*:?$/.test(x)) && r[0] !== 'පදය') c.rows.push(r); } else c.lines.push(cl(l.replace(/^\s*[-•]\s+/, '')));
        });
        return out;
    }
    const aiWords = s => (s.replace(/\([^)]*\)/g, ' ').match(/[\u0d80-\u0ddf\u200d]+/g) || []).map(x => x.replace(/\u200d/g, ''));
    // පරීක්ෂාව: පදච්ඡේදයේ සෑම පදයක්ම අන්වයේ ඇත්ද
    function aiMissing(ps) {
        const miss = []; let need = null;
        ps.forEach(p => { if (/^පදච්/.test(p.h)) need = aiWords(p.lines.join(' ')); else if (/^අන්වය/.test(p.h) && need) { const h = aiWords(p.lines.join(' ')); need.forEach(w => { const k = h.indexOf(w); if (k < 0) miss.push(w); else h.splice(k, 1); }); need = null; } });
        return miss;
    }
    function aiText(t, done) {
        const ps = aiParts(t), miss = done ? aiMissing(ps) : [], pali = /^(පදච්|අන්වය)/;
        return ps.map(p => (p.sen ? `<h4 class="ai-sen">${esc(p.h)}</h4>` : '') + (p.sen && !p.lines.length && !p.rows.length ? '' : `<section class="ai-sec${/^පරිවර්තනය/.test(p.h) ? ' ai-main' : ''}">${p.h && !p.sen ? `<h4>${esc(p.h)}</h4>` : ''}${p.lines.map(x => `<p${pali.test(p.h) ? ' lang="pi"' : ''}>${esc(x)}</p>`).join('')}${p.rows.length ? `<div class="ai-tab" role="table">${p.rows.map(r => `<div role="row"><b role="cell" lang="pi">${esc(r[0])}</b><span role="cell">${esc(r[1] || '')}</span><i role="cell">${esc(r[2] || '')}</i><small role="cell">${esc(r.slice(3).join(' · '))}</small></div>`).join('')}</div>` : ''}</section>`)).join('')
            + (miss.length ? `<p class="pv-warn">⚠️ ස්වයංක්‍රීය පරීක්ෂාව: මේ පද පදච්ඡේදයේ ඇතත් අන්වයේ එසේම නැත — <span lang="pi">${esc(miss.join(', '))}</span>. එම තැන් පරීක්ෂා කරන්න, නැත්නම් නැවත ලබාගන්න.</p>` : '');
    }
    /* බලා සිටින සජීවිකරණය: කැරකෙන ධර්ම චක්‍රය + වාක්‍යයේ පද එකින් එක බැබළීම. ප්‍රගති ප්‍රතිශතයක් නොව, ගත වූ කාලය පමණක් පෙන්වයි */
    const WHEEL = `<svg class="ai-wheel" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="4.5"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(d => `<path d="M24 19.5V6" transform="rotate(${d} 24 24)"/><circle cx="24" cy="2.6" r="1.5" fill="currentColor" stroke="none" transform="rotate(${d} 24 24)"/>`).join('')}</svg>`;
    const TIPS = ['පඨමං කරෙ පදච්ඡෙදං — මුලින්ම පද වෙන් කරන්න', 'ආදො ක්‍රියා තතො කත්තා — ක්‍රියාව, ඉන්පසු කර්තෘ', 'කර්ම, කරණ, සම්ප්‍රදාන, අවධි, ආධාර ගලපන්න', 'තබ්බිසෙසනං — විශේෂණය විශේෂ්‍යයට යා කරන්න', 'අධ්‍යාහාර පද ( ) තුළ දක්වන්න', 'අන්වයට අනුව සිංහල අර්ථය ලියන්න'];
    function aiWait(a) {
        const ws = [...new Set(T.words.map(x => x.r))].slice(0, 12), n = ws.length;
        return `<div class="ai-wait${a.text ? ' ai-writing' : ''}" role="status"><div class="ai-top">${WHEEL}<div><b class="ai-st">${esc(a.text ? 'පිළිතුර ලියමින්…' : a.status || 'AI වාක්‍යය විග්‍රහ කරමින්…')}</b><small><span class="ai-t" aria-hidden="true">${aiTime(a)}</span> · සාමාන්‍යයෙන් විනාඩියක් පමණ</small></div></div>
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
    const aiOut = () => { const a = T.ai; return !a ? '' : `<div class="ai-body">${a.text ? `<div class="ai-out" lang="si">${aiText(a.text, a.done)}</div>` : ''}</div>${a.busy ? aiWait(a) : ''}${a.err ? `<p class="pv-warn">${esc(a.err)}</p>` : ''}${a.done ? `<p class="pv-hint">⚠️ <b>AI පරිවර්තනයකි; වැරදි විය හැක.</b> ග්‍රන්ථ සමඟ සසඳන්න. ${esc(a.model)}${a.swap ? ' (තේරූ මොඩලය නොලැබුණු නිසා)' : ''} · ${a.free ? 'නොමිලේ සීමාව තුළ නම් වියදමක් නැත; ගෙවන ගිණුමක නම් ' : ''}දළ වියදම ඩොලර් ${a.cost < 0.01 ? a.cost.toFixed(4) : a.cost.toFixed(3)}</p>` : ''}`; };
    function aiCard() {
        const head = '<h3 class="section-heading">🤖 AI පරිවර්තනය</h3>', wrap = b => `<div class="panel-card pv-card" id="vkAi">${head}${b}</div>`;
        if (!A) return wrap(copyBox());
        if (!A.key()) return wrap(`<p class="pv-hint">ඔබේම <b>Google Gemini</b> යතුරකින් (නොමිලේ ලබාගත හැක) පරිවර්තනයක්, අන්වයක් හා පද සම්බන්ධයක් මෙතැනම ලබාගන්න.</p>${A.formHtml()}${copyBox()}`);
        const a = T.ai, act = `<div class="ai-act"><button type="button" class="pv-pdf" data-ai="${a && a.busy ? 'stop' : 'go'}">${a && a.busy ? 'නවත්වන්න' : a && a.done ? 'නැවත ලබාගන්න' : '🤖 AI පරිවර්තනය ලබාගන්න'}</button>
            <select id="aiModel" aria-label="AI මොඩලය" ${a && a.busy ? 'disabled' : ''}>${A.models().map(m => `<option value="${m[0]}" ${m[0] === A.model() ? 'selected' : ''}>${m[1]}</option>`).join('')}</select></div>`;
        // පිළිතුර මුලින්, බොත්තම් ඊට පහළින්
        return wrap(`${a ? '' : act}<div id="aiOut" aria-live="polite">${aiOut()}</div>${a ? act : `<p class="pv-hint">ඔබන විට පාළි පාඨය, පද විග්‍රහය${T.parts && T.parts.some(p => p.found.length) ? ', ජයන්ති පරිවර්තනය' : ''} හා අන්වය නීති ${esc(A.service())} වෙත යවයි.</p>`}${a ? '' : copyBox()}`);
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
        return `<pali_text>\n${T.q}\n</pali_text>\n\n<automatic_word_analysis>\n${rows.join('\n')}\n</automatic_word_analysis>${bj ? `\n\n<buddha_jayanti_translation>\n${bj}\n</buddha_jayanti_translation>` : ''}\n\nTranslate the text in <pali_text>.`;
    }
    async function aiRun() {
        const my = seq, a = T.ai = { text: '', busy: 1, t0: Date.now() }; aiPaint(); toBox(); aiTick(a);
        // සජීවිකරණය නැවත ආරම්භ නොවන සේ වෙනස් වූ කොටස පමණක් අලුත් කිරීම
        const live = () => { const o = document.getElementById('aiOut'); if (!o || T.ai !== a) return; const w = o.querySelector('.ai-wait'), b = o.querySelector('.ai-body'); if (!w || !b || !!a.text !== w.classList.contains('ai-writing')) { o.innerHTML = aiOut(); return; } if (a.text) b.innerHTML = `<div class="ai-out" lang="si">${aiText(a.text)}</div>`; else w.querySelector('.ai-st').textContent = a.status || 'AI වාක්‍යය විග්‍රහ කරමින්…'; }; let last = 0;
        try {
            const r = await A.translate(await aiMessage(), t => { a.text = t; const n = Date.now(); if (!t || n - last > 120) { last = n; live(); } }, st => { a.status = st; live(); });
            Object.assign(a, { text: r.text, done: r.text ? 1 : 0, err: r.note, free: r.free, swap: r.swap, model: r.model, cost: r.cost });
        } catch (e) { if (!(window.AnthropicSDK && e instanceof AnthropicSDK.APIUserAbortError)) console.error('AI', e && e.status, e && e.name); a.err = A.explain(e); }
        a.busy = 0; if (my === seq && T.ai === a) aiPaint();
    }
    document.addEventListener('paliai', () => { if (!A.key()) T.ai = null; aiPaint(); const k = document.querySelector('.vk-key'); if (k) k.outerHTML = keyBox(); });
    document.addEventListener('change', e => { if (e.target.id === 'aiModel') { A.setModel(e.target.value); aiPaint(); } });
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-ai]'); if (!b) return;
        if (b.dataset.ai === 'go') { if (!T.ai || !T.ai.busy) aiRun(); } else if (b.dataset.ai === 'stop') A.stop();
    });
    const toBox = () => { const b = document.querySelector('#viewPadaPanel .vk-box'); if (b) b.scrollIntoView({ block: 'start', behavior: 'instant' }); };
    function render(top) {
        const p = document.getElementById('viewPadaPanel');
        const done = T.words.filter(x => x.g).length;
        p.innerHTML = `${U.wordHero()}${boxCard(true, T.words.length > 0)}
            ${T.words.length && !T.busy ? aiCard() : ''}
            ${T.busy ? '<div class="panel-card pv-card pv-hint">⏳ ත්‍රිපිටක පෙළේ සොයමින්…</div>' : ''}
            ${T.err ? '<div class="panel-card pv-card"><p class="pv-warn">ත්‍රිපිටක දත්ත පූරණය කිරීමට නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.</p></div>' : ''}
            ${T.parts ? T.parts.map(partHtml).join('') : ''}
            ${T.words.length ? `<div class="panel-card pv-card"><h3 class="section-heading">🔤 පදයෙන් පද අර්ථය</h3><p class="pv-hint">මෙය පරිවර්තනයක් නොවේ: එක් එක් පදයේ සුලබම අර්ථයයි. 🪷 = බුද්ධ ජයන්ති පරිවර්තනයේ ඒ පදයට යෙදූ වචන (ස්වයංක්‍රීයව සොයාගත්); වාක්‍යය අනුව වෙනත් අර්ථයක් ගැළපිය හැක. පදයක් ස්පර්ශ කර සම්පූර්ණ පද විග්‍රහය බලන්න.</p><div class="vk-words">${T.words.map(tile).join('')}</div>${T.cut ? `<p class="pv-hint">මුල් පද ${MAXW} පමණක් දැක්වේ.</p>` : ''}</div>` : ''}
            ${T.parts ? '<div class="panel-card pv-card pv-share"><button type="button" class="pv-pdf" data-vk="pdf">📤 PDF ලෙස බෙදාගන්න</button><p class="pv-pdfmsg" role="status"></p></div>' : ''}
            <div class="panel-card pv-card pv-legend"><p>පාළි පෙළ හා සිංහල පරිවර්තනය: බුද්ධ ජයන්ති ත්‍රිපිටකය © <a href="https://tipitaka.lk/" target="_blank" rel="noopener noreferrer">tipitaka.lk</a> (<a href="https://creativecommons.org/licenses/by-nd/4.0/" target="_blank" rel="noopener noreferrer">CC BY-ND 4.0</a>) — පාඨය වෙනස් කර නැත${window.BJTMeta ? `; ${window.BJTMeta.date} දින පිටපත` : ''}. පද අර්ථ: Digital Pāḷi Dictionary (CC BY-NC-SA 4.0).</p></div>`;
        if (top) { const vp = document.getElementById('mainViewport'); if (vp) vp.scrollTop = 0; window.scrollTo({ top: 0, behavior: 'instant' }); if (T.q) toBox(); }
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
        const my = ++seq; if (A) A.stop(); Object.assign(T, { parts: null, ai: null, words: [], err: 0, busy: 1, cut: 0 }); render(true);
        let parts = null, err = 0;
        try { parts = await search(T.q); } catch (e) { console.error(e); err = 1; }
        if (my !== seq) return;
        const tk = V.tokens(T.q), by = new Map(); T.cut = tk.length > MAXW;
        T.words = tk.slice(0, MAXW).map(x => ({ r: x.r })); T.parts = parts; T.err = err; T.busy = 0; render(true);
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
        T.q = q; if (V.tokens(q).length) run(); else { seq++; if (A) A.stop(); Object.assign(T, { parts: null, ai: null, words: [], busy: 0, err: 0 }); render(true); }
    };
    function pdfModel() {
        const B = [{ t: 'title', text: 'පාළි පරිවර්තනය' }], H = t => B.push({ t: 'h', text: t });
        T.parts.forEach(p => {
            const r = p.found[0];
            if (!r) { H('පාළි පාඨය'); B.push({ t: 'quote', runs: [[plain(p.show), 'b']], cite: 'ත්‍රිපිටක පෙළේ හමු නොවීය' }); return; }
            H('බුද්ධ ජයන්ති පරිවර්තනය');
            r.entries.forEach((e, i) => { B.push({ t: 'quote', runs: [[plain(e.pali), 'b']], cite: i === r.entries.length - 1 ? `${r.path.join(' › ')} · පි. ${r.page}` : '' }); if (e.sinh.trim()) B.push({ t: 'p', runs: plain(e.sinh) }); });
        });
        if (T.ai && T.ai.done) { H('AI පරිවර්තනය'); B.push({ t: 'p', runs: [[`${T.ai.model} — AI පරිවර්තනයකි; වැරදි විය හැක. ග්‍රන්ථ සමඟ සසඳන්න.`, 'm']] }); aiParts(T.ai.text).forEach(p => { if (p.h) B.push({ t: 'sub', text: p.h }); p.lines.forEach(x => B.push({ t: 'p', runs: x })); p.rows.forEach(r => B.push({ t: 'p', runs: [[r[0], 'b'], ` — ${r[1] || ''}`, [r[2] || r[3] ? `  (${r.slice(2).filter(Boolean).join('; ')})` : '', 'm']] })); }); }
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
