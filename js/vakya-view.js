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
    /* අට්ඨකථා හා ටීකා (js/atuwa.js): පාඨය ඇති තැන් හා එය විවරණය කරන ඡේද */
    const AT = window.Atuwa;
    const sinh = t => t.replace(/‘‘/g, '“').replace(/’’/g, '”').replace(/[A-Za-zāīūṅñṭḍṇḷṃṁĀĪŪṄÑṬḌṆḶṂṀ]+/g, w => S(w.toLowerCase().replace(/ṁ/g, 'ṃ')));
    const atCite = p => `${p.book}${p.head ? ` · ${sinh(p.head)}` : ''}${p.num ? ` · § ${p.num}` : ''}${p.page ? ` · පි. ${p.page}${p.vol > 1 ? ` (කාණ්ඩ ${p.vol})` : ''}` : ''}`;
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
    const aiOut = () => { const a = T.ai; return !a ? '' : `<div class="ai-body">${a.text ? `<div class="ai-out" lang="si">${aiText(a.text, a.done, shown(a))}</div>` : ''}</div>${a.busy ? aiWait(a) : ''}${a.err ? `<p class="pv-warn">${esc(a.err)}</p>` : ''}${a.done && a.used ? `<p class="pv-hint">📑 ${a.used.length ? `<b>AI වෙත දුන් විවරණ ග්‍රන්ථ:</b> ${esc(a.used.join(', '))}` : 'මේ පාඨයට අට්ඨකථා හෝ ටීකා විවරණයක් හමු නොවූ නිසා, AI වෙත දුන්නේ පාඨය හා නීති පමණි.'}</p>` : ''}${a.done ? `<p class="pv-hint">⚠️ <b>AI පරිවර්තනයකි; වැරදි විය හැක.</b> ග්‍රන්ථ සමඟ සසඳන්න. ${esc(a.model)}${a.swap ? ' (තේරූ මොඩලය නොලැබුණු නිසා)' : ''}${a.lite ? ' · <b class="ai-off">සරල මොඩලයකි: වැරදි වැඩි විය හැක; ප්‍රධාන මොඩලයක සීමාව අලුත් වූ පසු නැවත ලබාගන්න</b>' : ''} · ${a.free ? 'නොමිලේ සීමාව තුළ නම් වියදමක් නැත; ගෙවන ගිණුමක නම් ' : ''}දළ වියදම ඩොලර් ${a.cost < 0.01 ? a.cost.toFixed(4) : a.cost.toFixed(3)}</p>` : ''}`; };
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
        if (!A.key()) return wrap(`<p class="pv-hint">ඔබේම <b>Google Gemini</b> යතුරකින් (නොමිලේ ලබාගත හැක) පරිවර්තනයක්, අන්වයක් හා පද සම්බන්ධයක් මෙතැනම ලබාගන්න.</p>${A.formHtml()}${copyBox()}`);
        const a = T.ai, act = `<div class="ai-act"><button type="button" class="pv-pdf" data-ai="${a && a.busy ? 'stop' : 'go'}">${a && a.busy ? 'නවත්වන්න' : a && a.done ? 'නැවත ලබාගන්න' : '🤖 AI පරිවර්තනය ලබාගන්න'}</button>
            <select id="aiModel" aria-label="AI මොඩලය" ${a && a.busy ? 'disabled' : ''}>${A.models().map(m => `<option value="${m[0]}" ${m[0] === A.model() ? 'selected' : ''}>${m[1]}</option>`).join('')}</select></div><div id="aiQuota">${quotaHtml()}</div>`;
        // පිළිතුර මුලින්, බොත්තම් ඊට පහළින්
        return wrap(`${wantHtml(a)}${a ? '' : act}<div id="aiOut" aria-live="polite">${aiOut()}</div>${a ? act : `<p class="pv-hint">ඔබන විට පාළි පාඨය, පද විග්‍රහය${T.parts && T.parts.some(p => p.found.length) ? ', ජයන්ති පරිවර්තනය' : ''}, අට්ඨකථා/ටීකා විවරණ හා අන්වය නීති ${esc(A.service())} වෙත යවයි.</p>`}${a ? '' : copyBox()}`);
    }
    const aiPaint = () => { const b = document.getElementById('vkAi'); if (b) b.outerHTML = aiCard(); };
    // AI වෙත යවන පණිවිඩය: පාඨය + පද විග්‍රහය (DPD) + ජයන්ති පරිවර්තනය + දළ අන්වය
    /* දිගු පාඨ කොටස්වලට: වාක්‍ය 12ක් / පද 150ක් පමණ බැගින්, එවිට පිළිතුර අගින් නොකැපේ */
    // පද සම්බන්ධ වගුව නැති විට පිළිතුර කෙටි බැවින් කොටස් විශාල කළ හැක (ඉල්ලීම් අඩු වේ)
    const CH = { all: [150, 12, 15], both: [250, 20, 25], sn: [250, 20, 25], tr: [300, 25, 30] };
    function aiChunks(q, w) {
        const [CH_W, CH_S, CH_M] = CH[w || wantNow], u = []; let cur = '';
        (q.match(/[^.?!।॥\n]*(?:[.?!।॥]+[’”"')\]]*|\n\s*\n|\n|$)/g) || []).forEach(x => {     // වරහන් හෝ කෙටි ග්‍රන්ථ සංකේත (ධ. ස.) මැදින් නොකඩයි
            cur += x; if (!cur.trim()) return; const open = (cur.match(/\(/g) || []).length > (cur.match(/\)/g) || []).length;
            if (!open && /[.?!।॥]\S*\s*$|\n\s*\n$/.test(cur) && V.tokens(cur).length > 2) { u.push(cur); cur = ''; }
        });
        if (cur.trim()) u.push(cur);
        if (u.length <= CH_M && V.tokens(q).length <= CH_W * 1.3) return [q];
        const out = []; let n = 0, k = 0;
        u.forEach(x => { const w = V.tokens(x).length; if (!out.length || n + w > CH_W || k >= CH_S) { out.push(x); n = w; k = 1; } else { out[out.length - 1] += x; n += w; k++; } });
        if (out.length > 1 && V.tokens(out[out.length - 1]).length < 12) { const l = out.pop(); out[out.length - 1] += l; }
        return out.map(x => x.trim());
    }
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
        q = q || T.q; if (!parts && T.atP) await T.atP; parts = parts || T.parts || [];
        const PS = window.PaliSinhala; if (PS) await PS.ready().catch(() => null);
        const siOf = x => { const u = PS ? [...new Set(PS.find([x.r.lemma, E.basicForm(x)]).flatMap(e => PS.units(e.html).slice(0, 4)))].slice(0, 6) : []; return u.length ? ` | සිංහල ශබ්දකෝෂ (අටුවා-ටීකා හා ජයන්ති පරිවර්තනයට පසුව පමණක් බලන්න): ${u.join(', ')}` : ''; };
        const seen = new Set(), rows = [];
        for (const w of V.tokens(q).slice(0, MAXW)) {
            if (seen.has(w.r)) continue; seen.add(w.r); const r = await E.analyze(w.r).catch(() => null); if (!r) continue;
            const g = x => `${x.r.lemma} [${x.r.pos}] ${x.inflected.slice(0, 4).map(l => l.verb ? `${l.tense} ${l.person} ${l.num}` : l.kase ? `${l.gender || ''} ${l.kase} ${l.num}` : '').filter(Boolean).join(' / ')} = ${x.senses.slice(0, 2).map(s => s.en).filter(Boolean).join('; ')}${siOf(x)}`;
            const t = r.analyses && r.analyses.length ? r.analyses.slice(0, 3).map(g).join(' || ') : r.splits && r.splits.length ? 'sandhi: ' + r.splits.slice(0, 2).map(s => s.parts.join(' + ')).join(' or ') : 'unknown';
            rows.push(`${S(w.r)} (${w.r}): ${t}`);
        }
        const bj = parts.filter(p => p.found.length).map(p => p.found[0].entries.map(e => `${plain(e.pali)}\n→ ${plain(e.sinh)}`).join('\n')).join('\n\n').slice(0, 9000);
        const at = parts.filter(p => p.at), un = [...new Map(at.flatMap(p => p.at.notes).map(x => [x.p.i, x])).values()], k = Math.max(400, Math.min(1300, Math.floor(12000 / (un.length || 1))));
        const cx = at.filter(p => !p.found.length && p.at.found.length).slice(0, 4).flatMap(p => p.at.ctx || []).map(q => sinh(AT.excerpt(q.text, 0, 600) || q.text).replace(/\*\*/g, '')).join('\n\n');
        if (T.ai) T.ai.used = [...new Set([...(T.ai.used || []), ...un.slice(0, 16).map(x => x.p.book)])];
        const loc = at.filter(p => !p.found.length && p.at.found.length).map(p => atCite(p.at.found[0].paras[0])), cm = un.slice(0, 16).map(x => `[${atCite(x.p)}]\n${sinh(AT.excerpt(x.p.text, x.at, k) || x.p.text).replace(/\*\*/g, '')}`).join('\n\n');
        return `${prev ? `<preceding_text>\n${prev}\n</preceding_text>\n\n` : ''}<pali_text>\n${q}\n</pali_text>\n\n<automatic_word_analysis>\n${rows.join('\n')}\n</automatic_word_analysis>${bj ? `\n\n<buddha_jayanti_translation>\n${bj}\n</buddha_jayanti_translation>` : ''}${loc.length ? `\n\n<source_location>\n${loc.join('\n')}\n</source_location>` : ''}${cx ? `\n\n<source_context>\n${cx}\n</source_context>` : ''}${cm ? `\n\n<commentary>\n${cm}\n</commentary>` : ''}\n\nTranslate the text in <pali_text>.`;
    }
    async function aiRun() {
        const my = seq, a = T.ai = { text: '', busy: 1, t0: Date.now(), want: wantNow }; aiPaint(); toBox(); aiTick(a);
        // සජීවිකරණය නැවත ආරම්භ නොවන සේ වෙනස් වූ කොටස පමණක් අලුත් කිරීම
        const live = () => { const o = document.getElementById('aiOut'); if (!o || T.ai !== a) return; const w = o.querySelector('.ai-wait'), b = o.querySelector('.ai-body'); if (!w || !b || !!a.text !== w.classList.contains('ai-writing')) { o.innerHTML = aiOut(); return; } if (a.text) { b.innerHTML = `<div class="ai-out" lang="si">${aiText(a.text, 0, a.want)}</div>`; if (a.step) w.querySelector('.ai-st').textContent = `පිළිතුර ලියමින්… ${a.step}`; } else w.querySelector('.ai-st').textContent = a.status || 'AI වාක්‍යය විග්‍රහ කරමින්…'; }; let last = 0;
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
    document.addEventListener('change', e => { if (e.target.id === 'aiModel') { A.setModel(e.target.value); aiPaint(); } if (e.target.name === 'aiWant' && WANT[e.target.value]) { wantNow = e.target.value; try { localStorage.setItem('rsAiWant', wantNow); } catch (x) { /* ignore */ } aiPaint(); const r = document.querySelector('.ai-want input:checked'); if (r) r.focus({ preventScroll: true }); } });
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-ai]'); if (!b) return;
        if (b.dataset.ai === 'go') { if (!T.ai || !T.ai.busy) aiRun(); } else if (b.dataset.ai === 'stop') { if (T.ai) T.ai.halt = 1; A.stop(); }
    });
    const toBox = () => { const b = document.querySelector('#viewPadaPanel .vk-box'); if (b) b.scrollIntoView({ block: 'start', behavior: 'instant' }); };
    const partsHtml = () => (T.parts || []).map(p => (AT && p.at === undefined && !p.found.length ? '' : partHtml(p)) + atHtml(p)).join('');
    // දිගු ඡේදයක් නම් එක් එක් වාක්‍යයටද විවරණ සොයයි; පාඨය අට්ඨකථා/ටීකාවක නම් එහි පෙර-පසු ඡේදද ගනී
    async function atSearch(text) {
        const r = await AT.search(text), ss = (text.match(/[^.?!]+[.?!]*/g) || []).filter(x => V.tokens(x).length > 2).slice(0, 14);
        const own = new Set(r.found.flatMap(f => (f.cover > 0.9 ? f.paras.map(q => q.i) : [])));
        if (ss.length > 1) {
            const rs = []; for (const s of ss) rs.push((await AT.search(s)).notes);
            const have = new Set(r.notes.map(x => x.p.i)), max = Math.min(14, 5 + ss.length);
            for (let k = 0; k < 3; k++) rs.forEach(n => { const x = n[k]; if (x && r.notes.length < max && !have.has(x.p.i) && !own.has(x.p.i)) { have.add(x.p.i); r.notes.push(x); } });
            r.notes.sort((a, b) => (a.p.layer > b.p.layer) - (a.p.layer < b.p.layer));
        }
        const f = r.found[0]; r.ctx = [];
        if (f) for (const i of [f.paras[0].i - 1, f.paras[f.paras.length - 1].i + 1]) { const q = await AT.para(i); if (q && q.bi === f.paras[0].bi) r.ctx.push(q); }
        return r;
    }
    async function loadAt(my) {
        if (!AT) return;
        for (const p of T.parts.slice(0, 12)) { let r = null; try { r = await atSearch(p.text); } catch (e) { console.error(e); } if (my !== seq) return; p.at = r; const b = document.getElementById('vkParts'); if (b) b.innerHTML = partsHtml(); }
        T.parts.slice(12).forEach(p => { p.at = { found: [], notes: [] }; }); const b = document.getElementById('vkParts'); if (b && T.parts.length > 12) b.innerHTML = partsHtml();
    }
    function render(top) {
        const p = document.getElementById('viewPadaPanel');
        p.innerHTML = `${U.wordHero()}${boxCard(true, T.words.length > 0)}
            ${T.words.length && !T.busy ? aiCard() : ''}
            ${T.busy ? '<div class="panel-card pv-card pv-hint">⏳ ත්‍රිපිටක පෙළේ සොයමින්…</div>' : ''}
            ${T.err ? '<div class="panel-card pv-card"><p class="pv-warn">ත්‍රිපිටක දත්ත පූරණය කිරීමට නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.</p></div>' : ''}
            <div id="vkParts">${partsHtml()}</div>
            ${T.parts ? '<div class="panel-card pv-card pv-share"><p class="vk-opt-h">PDF එකට ඇතුළත් කරන්න</p>' + [['bj', 'බුද්ධ ජයන්ති පරිවර්තනය'], ['at', 'අට්ඨකථා හා ටීකා පාඨ']].map(o => `<label class="ai-keep"><input type="checkbox" data-pdfopt="${o[0]}" ${pdfOpt(o[0]) ? 'checked' : ''}> ${o[1]}</label>`).join('') + '<div class="pv-pdfrow"><button type="button" class="pv-pdf" data-vk="pdf">📤 PDF ලෙස බෙදාගන්න</button><button type="button" class="pv-pdf pv-dl" data-vk="pdfdl">📥 PDF බාගන්න</button></div><p class="pv-pdfmsg" role="status"></p></div>' : ''}
            <div class="panel-card pv-card pv-legend"><p>පාළි පෙළ හා සිංහල පරිවර්තනය: බුද්ධ ජයන්ති ත්‍රිපිටකය © <a href="https://tipitaka.lk/" target="_blank" rel="noopener noreferrer">tipitaka.lk</a> (<a href="https://creativecommons.org/licenses/by-nd/4.0/" target="_blank" rel="noopener noreferrer">CC BY-ND 4.0</a>) — පාඨය වෙනස් කර නැත${window.BJTMeta ? `; ${window.BJTMeta.date} දින පිටපත` : ''}. අට්ඨකථා හා ටීකා: ඡට්ඨසඞ්ගායනා ත්‍රිපිටකය (CST) © Vipassana Research Institute, වාණිජ නොවන භාවිතයට. AI වෙත යවන පද විග්‍රහය: Digital Pāḷi Dictionary (CC BY-NC-SA 4.0).</p></div>`;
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
        const my = ++seq; if (A) A.stop(); Object.assign(T, { parts: null, ai: null, words: [], err: 0, busy: 1, atP: null }); render(true);
        let parts = null, err = 0;
        try { parts = await search(T.q); } catch (e) { console.error(e); err = 1; }
        if (my !== seq) return;
        T.words = V.tokens(T.q).slice(0, MAXW).map(x => ({ r: x.r })); T.parts = parts; T.err = err; T.busy = 0; render(true);
        T.atP = parts ? loadAt(my) : null;
    }
    window.VakyaUI = { card: boxCard, paliHtml, mark, esc };
    window.showVakya = function (q, opts) {
        U.openPanel(); q = String(q || '').trim().slice(0, 8000);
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
    const pdfOpt = k => { try { return localStorage.getItem('rsPdf:' + k) === '1'; } catch (e) { return !!pdfOpt[k]; } };
    document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.pdfopt; if (!k) return; pdfOpt[k] = e.target.checked; try { localStorage.setItem('rsPdf:' + k, e.target.checked ? '1' : '0'); } catch (x) { /* ignore */ } const s = document.querySelector('.pv-pdfmsg'); if (s) s.textContent = ''; });
    function pdfModel() {
        const ai = T.ai && T.ai.done, w = ai ? shown(T.ai) : 'all', full = ai ? aiParts(T.ai.text) : [], ps = pickSec(full, w), bj = pdfOpt('bj') ? T.parts.filter(p => p.found.length) : [], date = new Date().toLocaleDateString('en-CA').replace(/-/g, '.');
        const show = T.parts.map(p => plain(p.show).trim()).join('\n'), B = [{ t: 'cover', text: 'පාළි පරිවර්තනය', sub: `${ai ? { all: 'සන්නය, පදච්ඡේදය, පද සම්බන්ධය හා අන්වය සහිතව', both: 'සන්නය හා තේරුම', tr: 'සිංහල තේරුම', sn: 'සන්නය' }[w] : bj.length ? 'බුද්ධ ජයන්ති ත්‍රිපිටක පරිවර්තනය' : 'අට්ඨකථා හා ටීකා විවරණය සහිතව'}  ·  ${date}` }];
        B.push({ t: 'pali', label: 'පාළි පාඨය', text: show, center: show.length < 260 });
        if (ai) {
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
        }
        if (bj.length) B.push({ t: 'h', text: 'බුද්ධ ජයන්ති පරිවර්තනය' });
        bj.forEach(p => { const r = p.found[0]; r.entries.forEach((e, i) => { B.push({ t: 'quote', runs: [[plain(e.pali), 'b']], cite: i === r.entries.length - 1 ? `${r.path.join(' › ')} · පි. ${r.page}` : '' }); if (e.sinh.trim()) B.push({ t: 'text', runs: plain(e.sinh), after: 18 }); }); });
        const bold = t => sinh(t).split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(x => (/^\*\*/.test(x) ? [x.replace(/\*\*/g, ''), 'b'] : x.replace(/\*\*/g, '')));
        const src = pdfOpt('at') ? T.parts.filter(p => !p.found.length && atFound(p)) : [], nt = [...new Map(T.parts.filter(p => p.at && pdfOpt('at')).flatMap(p => p.at.notes).map(x => [x.p.i, x])).values()].slice(0, 12);
        if (src.length) { B.push({ t: 'h', text: 'පාඨය ඇති ග්‍රන්ථය' }); src.forEach(p => { const r = p.at.found[0]; B.push({ t: 'quote', runs: bold(r.paras.map(q => AT.excerpt(q.text, firstHit(q.text, p.text), 520) || q.text).join('\n')), cite: atCite(r.paras[0]) }); }); }
        if (nt.length) { B.push({ t: 'h', text: 'අට්ඨකථා හා ටීකා විවරණය' }); nt.forEach(x => B.push({ t: 'quote', runs: bold(AT.excerpt(x.p.text, x.at, 520) || x.p.text), cite: atCite(x.p) })); }
        B.push({ t: 'note', runs: [ai ? `පරිවර්තනය හා විග්‍රහය: ${T.ai.model} (AI). වැරදි තිබිය හැක; ග්‍රන්ථ සමඟ සසඳන්න.\nAI වෙත යැවූ පද විග්‍රහය: Digital Pāḷi Dictionary © Bodhirasa Bhikkhu — CC BY-NC-SA 4.0; Pāli notes by Ven. Diddeniye Ariyadassana Thero.` : '', bj.length ? `${ai ? '\n' : ''}පාළි පෙළ හා ජයන්ති පරිවර්තනය: බුද්ධ ජයන්ති ත්‍රිපිටකය © tipitaka.lk — CC BY-ND 4.0 (creativecommons.org/licenses/by-nd/4.0).` : '', src.length || nt.length ? `${ai || bj.length ? '\n' : ''}අට්ඨකථා හා ටීකා: ඡට්ඨසඞ්ගායනා ත්‍රිපිටකය (CST) © Vipassana Research Institute — වාණිජ නොවන භාවිතයට.` : ''].join('') });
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
        if (b.dataset.vk === 'ai') { const ok = await copy(`${A.systemFor(wantNow)}\n\n---\n\n${await aiMessage()}`), s = document.querySelector('.vk-aimsg'); if (s) s.textContent = ok ? '✓ පිටපත් කළා. දැන් AI ඇප් එකක අලවන්න.' : 'පිටපත් කිරීමට නොහැකි විය.'; return; }
        const say = t => { const s = document.querySelector('.pv-pdfmsg'); if (s) s.textContent = t; }, label = b.innerHTML, dl = b.dataset.vk === 'pdfdl', both = b.parentNode.querySelectorAll('.pv-pdf'), ai = T.ai && T.ai.done ? T.ai.text : '', key = [T.q, pdfOpt('bj'), pdfOpt('at'), ai, ai && shown(T.ai)].join('|');
        if (!ai && !T.parts.some(p => p.found.length && pdfOpt('bj') || pdfOpt('at') && p.at && (atFound(p) || p.at.notes.length))) { say(T.parts.some(p => p.found.length || atFound(p)) ? 'PDF එකට දැමීමට යමක් තෝරා නැත. ඉහත කොටසක් තෝරන්න, නැත්නම් AI පරිවර්තනය ලබාගන්න.' : 'PDF එකට දැමීමට පරිවර්තනයක් තවම නැත. පළමුව AI පරිවර්තනය ලබාගන්න.'); return; }
        both.forEach(x => { x.disabled = true; }); b.textContent = '⏳ PDF සකසමින්…'; say('');
        try {
            if (!pdf || pdf.key !== key) { await new Promise(r => setTimeout(r, 30)); if (T.atP) await T.atP; pdf = { key, blob: await PadaPdf.build(pdfModel()) }; }
            const r = await PadaPdf[dl ? 'download' : 'share'](pdf.blob, 'pali-parivartanaya.pdf', 'පාළි පරිවර්තනය');
            say({ shared: '', canceled: '', saved: '✓ PDF එක බාගත විය: pali-parivartanaya.pdf', documents: '✓ PDF එක Documents ෆෝල්ඩරයේ සුරැකිණි: pali-parivartanaya.pdf', tap: '✓ PDF සූදානම් — බොත්තම නැවත ඔබන්න.' }[r]);
        } catch (err) { console.error(err); say('PDF එක සෑදීමට නොහැකි විය. නැවත උත්සාහ කරන්න.'); }
        both.forEach(x => { x.disabled = false; }); b.innerHTML = label;
    });
})();
