/* පොත්ගුල පිටුව: පොත් ලැයිස්තුව, පටුන, කියවනය හා සෙවීම; සූත්‍ර පිටුවේ “වෙනත් පොත්වල මේ සූත්‍රය” කාඩ්පත. දත්ත: js/pothgula.js */
(function () {
    'use strict';
    const P = window.Pothgula, el = id => document.getElementById(id), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    P.setLoader(async f => { const r = await fetch('data/23_pothgula/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); });
    if (window.PadaEngine) P.setSinhala(window.PadaEngine.toSinhala);
    const KIND = [['grammar', 'ව්‍යාකරණ ග්‍රන්ථ'], ['dict', 'ශබ්දකෝෂ හා නිරුක්ති'], ['reader', 'සන්න හා ව්‍යාඛ්‍යා']], ERR = '<p class="pg-hint" role="alert">පොත පූරණය කළ නොහැකි විය. අන්තර්ජාල සම්බන්ධතාව බලා නැවත උත්සාහ කරන්න.</p>';
    const ST = { book: null, sec: 0, line: -1, q: '', scope: '' }; let seq = 0;

    /* ---------- පාඨය → HTML ---------- */
    const mark = (h, T) => (T && T.length ? h.replace(/(<[^>]*>)|([\u0d80-\u0dff\u200d]+)/g, (m, tag, w) => (w && T.some(t => P.norm(w).includes(t)) ? `<mark>${w}</mark>` : m)) : h);
    const inline = (t, T) => mark(esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*\*/g, ''), T).replace(/\[(?:මුල් )?පි(?:ටුව|\.)[^\]]*\]/g, m => `<span class="pg-page">${m}</span>`);
    function textHtml(t, o) {
        const L = t.split('\n'), out = [], T = o && o.terms; let tbl = [];
        const flush = () => { if (tbl.length) { out.push(`<div class="pg-tblw"><table class="pg-tbl">${tbl.join('')}</table></div>`); tbl = []; } };
        L.forEach((l, j) => {
            const at = ` data-l="${j}"${o && o.line === j ? ' class="pg-at' : ''}`, cl = c => (at.includes('class="') ? at + (c ? ' ' + c : '') + '"' : at + (c ? ` class="${c}"` : ''));
            if (/^\|.*\|$/.test(l)) { tbl.push(`<tr${cl('')}>${l.slice(1, -1).split(' | ').map(c => `<td>${inline(c.trim(), T)}</td>`).join('')}</tr>`); return; }
            flush();
            if (l[0] === '\u0002') out.push(`<p${cl('pg-ent')}>${inline(l.slice(1), T)}</p>`);
            else if (/^\*\*[^*]+\*\*$/.test(l) && l.length < 60) out.push(`<p${cl('pg-sub')}>${inline(l, T)}</p>`);
            else out.push(`<p${cl('')}>${inline(l, T)}</p>`);
        }); flush(); return out.join('');
    }

    /* ---------- පිටු ---------- */
    const cite = b => [b.author, b.year].filter(Boolean).map(esc).join(' · ');
    const searchBox = () => { const b = ST.book && P.meta(ST.book); return `<form class="pg-search" role="search"><input type="search" id="pgQ" value="${esc(ST.q)}" placeholder="${b ? 'මේ පොතේ සොයන්න' : 'පොතේ නම හෝ පොත්වල ඇති වචනයක්'} (සිංහල හෝ roman)" aria-label="${b ? 'මේ පොතේ සොයන්න' : 'පොත් නම් හා පොත්වල පාඨය සොයන්න'}" autocomplete="off"><button type="submit">සොයන්න</button></form>`; };
    const crumb = (...x) => `<nav class="pg-crumb" aria-label="ස්ථානය"><button type="button" data-pg="home">පොත්ගුල</button>${x.join('')}</nav>`;
    const card = b => `<button type="button" class="pg-book" data-pg="book" data-b="${b.id}"><strong>${esc(b.title)}</strong>${cite(b) ? `<small>${cite(b)}</small>` : ''}<span>${esc(b.about)}</span></button>`;
    // ඇප් එකේ පාඨය නැති, tipitaka.lk හි OCR PDF ලෙස ඇති පොත්
    const scan = x => `<a class="pg-book pg-scan" href="${esc(x.src)}" target="_blank" rel="noopener" data-src="${esc(x.src)}"><strong>${esc(x.title)}</strong>${cite(x) ? `<small>${cite(x)}</small>` : ''}<span>පිටු ${x.pages} · OCR PDF ${x.mb} MB ↗</span></a>`;
    const scansHtml = L => (L && L.length ? `<section class="pg-group pg-scans"><h3>OCR PDF පොත් ${L.length}</h3><p class="pg-hint">මේ පොත්වල පාඨය ඇප් එකේ නැත. බොත්තම එබූ විට tipitaka.lk පුස්තකාලයේ පිටුව විවෘත වේ.</p>${[...new Set(L.map(x => x.g))].map(g => `<div class="pg-sgroup"><h4>${esc(g)}</h4><div class="pg-books">${L.filter(x => x.g === g).map(scan).join('')}</div></div>`).join('')}</section>` : '');
    const booksHtml = L => (L.length ? `<section class="pg-group pg-found"><h3>පොත් ${L.length}</h3><div class="pg-books">${L.map(card).join('')}</div></section>` : '');
    // ලියද්දීම පොත් ලැයිස්තුව නමින් පෙරීම; ගැළපෙන පොතක් නැතිනම් සියල්ල පෙන්වයි (සෙවීමෙන් පාඨය බැලේ)
    function filterBooks(q) {
        const ids = new Set([...P.findBooks(q).map(b => b.id), ...P.findScans(q).map(x => x.src)]), g = el('viewPothgulaPanel').querySelectorAll('.pg-sgroup, .pg-group:not(.pg-found)'), on = ids.size > 0;
        g.forEach(s => { let n = 0; s.querySelectorAll('.pg-book').forEach(c => { c.hidden = on && !ids.has(c.dataset.b || c.dataset.src); if (!c.hidden) n++; }); s.hidden = !n; });
    }
    function homeHtml() {
        const M = P.all(); return `<div class="panel-card pg-head"><h2>පොත්ගුල</h2><p class="pg-hint">ව්‍යාකරණ, නිරුක්ති හා සන්න ග්‍රන්ථ ${M.books.length}ක්. රූපසිද්ධි සූත්‍ර ${Object.keys(M.sutta).length}ක් මේ පොත්වල අදාළ තැන්වලට සම්බන්ධ කර ඇත; ඒවා සූත්‍ර පිටුවේම බලන්න.</p>${searchBox()}</div>
            ${KIND.map(([k, t]) => `<section class="pg-group"><h3>${t}</h3><div class="pg-books">${M.books.filter(b => b.kind === k).map(card).join('')}</div></section>`).join('')}${scansHtml(M.scans)}`;
    }
    function bookHtml(b) {
        const row = (x, i) => `<button type="button" class="pg-t${x[0]}" data-pg="sec" data-s="${i}">${esc(x[1])}</button>`, tiles = b.kind === 'dict';
        return `${crumb()}<div class="panel-card pg-head"><h2>${esc(b.title)}</h2>${cite(b) ? `<p class="pg-hint">${cite(b)}</p>` : ''}<p>${esc(b.about)}</p>${b.src ? `<p class="pg-hint">මූලාශ්‍රය: <a href="${esc(b.src)}" target="_blank" rel="noopener">tipitaka.lk පුස්තකාලය</a></p>` : ''}${searchBox()}</div>
            <div class="panel-card"><h3 class="section-heading">පටුන</h3><div class="pg-toc${tiles ? ' pg-tiles' : ''}">${b.toc.map(row).join('')}</div></div>`;
    }
    function secHtml(b, B, terms) {
        const i = ST.sec, x = B[i], go = (k, t) => (B[k] ? `<button type="button" data-pg="sec" data-s="${k}"><small>${t}</small>${esc(b.toc[k][1])}</button>` : '<span></span>');
        return `${crumb(`<button type="button" data-pg="book" data-b="${b.id}">${esc(b.title)}</button>`)}<article class="panel-card pg-read" lang="si"><h2>${esc(x[1])}</h2>${x[2] ? textHtml(x[2], { line: ST.line, terms }) : '<p class="pg-hint">මේ මාතෘකාවේ පාඨය ඊළඟ කොටස්වල ඇත.</p>'}<p class="pg-src">${[esc(b.title), cite(b)].filter(Boolean).join(' — ')}</p></article>
            <nav class="pg-pager" aria-label="කොටස්">${go(i - 1, 'පෙර')}${go(i + 1, 'ඊළඟ')}</nav>`;
    }
    const hitsHtml = r => `<div class="panel-card"><h3 class="section-heading">ප්‍රතිඵල ${r.total}${r.total > r.hits.length ? ` — මුල් ${r.hits.length} දැක්වේ` : ''}</h3>${r.hits.length ? `<div class="pg-hits">${r.hits.map(h => `<button type="button" data-pg="hit" data-b="${h.id}" data-s="${h.sec}" data-l="${h.line}"><small>${esc(h.book)} · ${esc(h.title)}</small><span>${mark(esc(P.snippet(h.text, r.terms)), r.terms)}</span></button>`).join('')}</div>` : '<p class="pg-hint">ගැළපෙන තැනක් නැත. කෙටි කොටසක් හෝ වෙනත් අක්ෂර වින්‍යාසයක් උත්සාහ කරන්න.</p>'}</div>`;
    async function paint() {
        const my = ++seq, p = el('viewPothgulaPanel'); if (!p.innerHTML) p.innerHTML = '<div class="panel-card pg-hint" role="status">පොත්ගුල පූරණය වේ…</div>';
        try {
            await P.ready(); if (my !== seq) return; const b = ST.book && P.meta(ST.book);
            if (ST.q && ST.sec < 0) { p.innerHTML = (b ? bookHtml(b).split('<div class="panel-card"><h3')[0] : homeHtml().split('<section')[0] + booksHtml(P.findBooks(ST.q)) + scansHtml(P.findScans(ST.q))) + '<div class="panel-card pg-hint" role="status">සොයමින්…</div>'; const r = await P.search(ST.q, ST.book); if (my !== seq) return; p.lastElementChild.outerHTML = hitsHtml(r); return; }
            if (!b) p.innerHTML = homeHtml(); else if (ST.sec < 0) p.innerHTML = bookHtml(b);
            else { const B = await P.book(b.id); if (my !== seq) return; ST.sec = Math.min(ST.sec, B.length - 1); p.innerHTML = secHtml(b, B, ST.q ? P.norm(window.PadaEngine ? PadaEngine.toSinhala(ST.q) : ST.q).split(' ') : null); const at = p.querySelector('.pg-at'); if (at) { at.scrollIntoView({ block: 'center' }); return; } }
        } catch (e) { console.error(e); if (my === seq) p.innerHTML = crumb() + `<div class="panel-card">${ERR}</div>`; }
    }
    function hide() { const p = el('viewPothgulaPanel'), b = el('btnPothgula'); if (p) { p.style.display = 'none'; p.innerHTML = ''; } if (b) b.classList.remove('active'); seq++; }
    // at: { b: පොත, s: කොටස, l: පේළිය, q: සෙවුම }
    window.showPothgula = function (at, opts) {
        at = at || {}; if (typeof hideKosaPanel === 'function') hideKosaPanel(); else if (window.hidePadaPanel) window.hidePadaPanel();
        AppState.currentMode = 'pothgula'; AppState.activeKhandaKey = null; AppState.activeSubKhandaId = null; if (typeof switchTheme === 'function') switchTheme('intro-shadakara');
        ['viewIntroPanel', 'viewSuttaPanel'].forEach(id => { const e = el(id); if (e) e.style.display = 'none'; });
        const pager = el('suttaPager'); if (pager) pager.innerHTML = ''; const bi = el('btnShadakaraIntro'); if (bi) bi.classList.remove('active');
        Object.assign(ST, { book: at.b || null, sec: at.s === undefined ? -1 : +at.s, line: at.l === undefined ? -1 : +at.l, q: at.q || '' });
        el('viewPothgulaPanel').style.display = 'flex'; el('btnPothgula').classList.add('active');
        if (typeof renderKhandaTreeNavigation === 'function') renderKhandaTreeNavigation(); if (typeof hideSidebarMenuNow === 'function' && isDrawerMode()) hideSidebarMenuNow();
        const st = { pothgula: at }; if (!(opts && opts.noHistory) && !window.__histRestoring && JSON.stringify(history.state) !== JSON.stringify(st)) { try { history.pushState(st, ''); } catch (e) { /* ignore */ } }
        const vp = el('mainViewport'); if (vp) vp.scrollTop = 0; window.scrollTo(0, 0); return paint();
    };
    const prev = window.hidePadaPanel; window.hidePadaPanel = function () { hide(); if (prev) prev(); };

    /* ---------- සූත්‍ර පිටුව ---------- */
    const label = x => `<b>${esc(x.book.title)}</b> <small>${esc(x.id === 'balavatara-puccha' ? x.title : x.title.replace(/\s*\d+-\d+\.?$/, ''))}</small>`;
    window.pothgulaSutta = async function (num, sub) {
        const old = el('pgSutta'); if (old) old.remove(); if (/_sadhana$/.test(sub) || !/^\d+$/.test(String(num)) || +num === 0) return;
        try { await P.ready(); } catch (e) { console.error(e); return; }
        const L = P.forSutta(num), panel = el('viewSuttaPanel'); if (el('pgSutta')) el('pgSutta').remove(); if (!L.length || !panel || AppState.activeSubKhandaId !== sub || String(AppState.activeSuttaNumber === undefined ? num : AppState.activeSuttaNumber) !== String(num)) return;
        const s = document.createElement('section'); s.id = 'pgSutta'; s.className = 'panel-card kkn-panel';
        s.innerHTML = `<h3 class="section-heading"><span class="heading-icon">📚</span> වෙනත් පොත්වල මේ සූත්‍රය <span class="kk-tika-hint">(${L.length}) — බැලීමට ක්ලික් කරන්න</span></h3>${L.map((x, i) => `<details class="kk-tika" data-i="${i}"><summary><span class="kk-tika-icon">📖</span> ${label(x)}</summary><div class="kk-tika-body pg-read"><p class="pg-hint" role="status">පූරණය වේ…</p></div></details>`).join('')}`;
        s.querySelectorAll('details').forEach(d => d.addEventListener('toggle', async () => {
            if (!d.open || d.dataset.ok) return; const x = L[+d.dataset.i], b = d.querySelector('.pg-read'); d.dataset.ok = 1;
            try { b.innerHTML = textHtml(await P.part(x.id, x.sec, x.line)) + `<p class="pg-src">${esc(x.book.title)} — ${cite(x.book)}</p><button type="button" class="pv-open">පොතේ කියවන්න</button>`; b.querySelector('button').onclick = () => window.showPothgula(Object.assign({ b: x.id, s: x.sec }, x.line ? { l: x.line } : {})); }
            catch (e) { console.error(e); delete d.dataset.ok; b.innerHTML = ERR; }
        }));
        panel.appendChild(s);
    };
    window.PothgulaText = textHtml;

    document.addEventListener('DOMContentLoaded', () => {
        const b = el('btnPothgula'), p = el('viewPothgulaPanel'); b.addEventListener('click', e => { e.stopPropagation(); window.showPothgula(); });
        p.addEventListener('click', e => { const c = e.target.closest('[data-pg]'); if (!c) return; const d = c.dataset, k = d.pg;
            window.showPothgula(k === 'home' ? {} : k === 'book' ? { b: d.b } : k === 'sec' ? { b: ST.book, s: +d.s } : { b: d.b, s: +d.s, l: +d.l, q: ST.q }); });
        p.addEventListener('input', e => { if (e.target.id === 'pgQ' && !ST.book) filterBooks(e.target.value); });
        p.addEventListener('submit', e => { e.preventDefault(); const q = el('pgQ').value.trim(); window.showPothgula(Object.assign(ST.book ? { b: ST.book } : {}, q ? { q } : {})); });
    });
})();
