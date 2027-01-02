/* අරුත ශබ්දකෝෂය පිටුව: සිංහල, පාලි හෝ ඉංග්‍රීසි වචනයක අර්ථ එක තැන. දත්ත: js/aruta.js, js/pali-sinhala.js */
(function () {
    'use strict';
    const A = window.Aruta, PS = window.PaliSinhala, el = id => document.getElementById(id), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    A.setLoader(async f => { const r = await fetch('data/27_aruta/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); });
    const V = 'viewArutaPanel', LATIN = /[a-zāīūṅñṭḍṇḷṃ]/i, go = (w, t) => `<button type="button" class="ar-w" data-ar="${esc(w)}">${esc(t || w)}</button>`;
    let seq = 0;
    const line = (l, ab) => A.runs(l, ab).map(([t, k, v]) => (k === 'ab' ? (v ? `<abbr title="${esc(v)}">${esc(t)}</abbr>` : `<i>${esc(t)}</i>`) : k === 'see' ? `${go(v)} බ.` : esc(t))).join('');
    const entry = e => `<div class="ar-e"><h4>${esc(e.head)}</h4>${e.text.split('\n').map(l => `<p>${line(l, e.ab)}</p>`).join('')}</div>`;
    const pali = e => `<div class="ar-e"><h4>${esc(e.head)}</h4><p>${PS.runs(e).map(([t, m]) => (t === '\n' ? '<br>' : m ? `<i>${esc(t)}</i>` : esc(t))).join('')}${e.page ? ` <small>(පි. ${e.page})</small>` : ''}</p></div>`;
    const group = (L, f) => [...new Set(L.map(e => e.src))].map(s => `<section class="panel-card ar-g"><h3>${esc(s.name)}</h3><p class="pg-hint">${esc(s.by)}</p>${L.filter(e => e.src === s).map(f).join('')}</section>`).join('');
    const head = q => `<div class="panel-card pg-head"><h2>අරුත ශබ්දකෝෂය</h2><p class="pg-hint">සිංහල, පාලි හෝ ඉංග්‍රීසි වචනයක් ලියන්න. පාලි වචන රෝම අකුරෙන් (dhamma) ද ලිවිය හැක.</p><form class="pg-search" role="search"><input type="search" id="arQ" value="${esc(q)}" placeholder="වචනය" aria-label="ශබ්දකෝෂයේ සොයන්න" autocomplete="off"><button type="submit">සොයන්න</button></form></div>`;
    const ABOUT = `<div class="panel-card"><h3 class="section-heading">මෙහි ඇති ශබ්දකෝෂ</h3><ul class="ar-src"><li>සංක්ෂිප්ත සිංහල ශබ්දකෝෂය — සිංහල ශබ්දකෝෂ කාර්යාංශය (වචන 46,026)</li><li>අක්ෂර වින්‍යාස ශබ්දකෝෂය — සිංහල ශබ්දකෝෂ කාර්යාංශය (වචන 9,204)</li><li>ඉංග්‍රීසි-සිංහල ශබ්දකෝෂය (වචන 63,290)</li><li>පාලි-සිංහල අකාරාදිය — පොල්වත්තේ බුද්ධදත්ත හිමි</li><li>පාලි-සිංහල ශබ්දකෝෂය — මඩිතියවෙල සිරි සුමඞ්ගල හිමි</li></ul><p class="pg-hint">මූලාශ්‍රය: <a href="https://arutha.lk/" target="_blank" rel="noopener">අරුත.lk</a> (pitaka.lk ශබ්දකෝෂයේ නව සංස්කරණය).</p></div>`;
    async function paint(q) {
        const my = ++seq, p = el(V); if (!q) { p.innerHTML = head('') + ABOUT; return; }
        p.innerHTML = head(q) + '<div class="panel-card pg-hint" role="status">සොයමින්…</div>';
        try {
            const lat = LATIN.test(q), E = window.PadaEngine, si = lat ? (E ? E.toSinhala(q) : searchEffectiveQuery(q).q) : q;
            const [a, b] = await Promise.all([A.find(q), lat ? A.find(si) : null, PS.ready()]); if (my !== seq) return;
            // රෝම අකුරෙන් ලියූ විට: ඉංග්‍රීසි වචනය ලෙස ද, සිංහල අකුරට හරවා ද
            const hits = [...(b ? b.hits : []), ...a.hits], P = PS.find([E ? E.toRoman(si) : si]), near = [...new Set([...a.near, ...(b ? b.near : [])])], en = a.english.length ? a.english : b ? b.english : [];
            let h = group(hits.filter(e => e.src !== A.SRC[2]), entry) + group(P, pali) + group(hits.filter(e => e.src === A.SRC[2]), entry);
            if (!h && !en.length) h = `<div class="panel-card"><p class="pg-hint">“${esc(q)}” යන වචනය ශීර්ෂ පදයක් ලෙස නැත.${near.length ? ' පහත වචන බලන්න.' : ' කෙටි කොටසක් හෝ වෙනත් අක්ෂර වින්‍යාසයක් උත්සාහ කරන්න.'}</p></div>`;
            if (en.length) h += `<section class="panel-card ar-g"><h3>ඉංග්‍රීසි වචන</h3><div class="ar-near">${en.slice(0, 40).map(w => go(w)).join('')}</div></section>`;
            if (near.length) h += `<section class="panel-card ar-g"><h3>“${esc(q)}” යන්නෙන් ඇරඹෙන වචන</h3><div class="ar-near">${near.map(w => go(w)).join('')}</div></section>`;
            if (si.length > 1) h += `<button type="button" class="pv-open" data-arin="${esc(si)}">අර්ථ විස්තර තුළත් “${esc(si)}” සොයන්න</button>`;
            p.innerHTML = head(q) + h;
        } catch (e) { console.error(e); if (my === seq) p.innerHTML = head(q) + '<div class="panel-card"><p class="pg-hint" role="alert">ශබ්දකෝෂය පූරණය කළ නොහැකි විය. අන්තර්ජාල සම්බන්ධතාව බලා නැවත උත්සාහ කරන්න.</p></div>'; }
    }
    function hide() { const p = el(V), b = el('btnAruta'); if (p) { p.style.display = 'none'; p.innerHTML = ''; } if (b) b.classList.remove('active'); seq++; }
    window.showAruta = function (q, opts) {
        q = String(q || '').trim(); if (typeof hideKosaPanel === 'function') hideKosaPanel(); else if (window.hidePadaPanel) window.hidePadaPanel();
        AppState.currentMode = 'aruta'; AppState.activeKhandaKey = null; AppState.activeSubKhandaId = null; if (typeof switchTheme === 'function') switchTheme('intro-shadakara');
        ['viewIntroPanel', 'viewSuttaPanel'].forEach(id => { const e = el(id); if (e) e.style.display = 'none'; });
        const pager = el('suttaPager'); if (pager) pager.innerHTML = ''; const bi = el('btnShadakaraIntro'); if (bi) bi.classList.remove('active');
        el(V).style.display = 'flex'; el('btnAruta').classList.add('active');
        if (typeof renderKhandaTreeNavigation === 'function') renderKhandaTreeNavigation(); if (typeof hideSidebarMenuNow === 'function' && isDrawerMode()) hideSidebarMenuNow();
        const st = { aruta: q || 1 }; if (!(opts && opts.noHistory) && !window.__histRestoring && JSON.stringify(history.state) !== JSON.stringify(st)) { try { history.pushState(st, ''); } catch (e) { /* ignore */ } }
        const vp = el('mainViewport'); if (vp) vp.scrollTop = 0; window.scrollTo(0, 0); return paint(q);
    };
    const prev = window.hidePadaPanel; window.hidePadaPanel = function () { hide(); if (prev) prev(); };
    document.addEventListener('DOMContentLoaded', () => {
        const p = el(V); el('btnAruta').addEventListener('click', e => { e.stopPropagation(); window.showAruta(); });
        p.addEventListener('submit', e => { e.preventDefault(); window.showAruta(el('arQ').value); });
        p.addEventListener('click', async e => {
            const w = e.target.closest('[data-ar]'), b = e.target.closest('[data-arin]'); if (w) { window.showAruta(w.dataset.ar); return; } if (!b) return;
            const r = await A.inside(b.dataset.arin); if (!b.isConnected) return;
            b.outerHTML = `<h3 class="ar-in">අර්ථ විස්තර තුළ: ${r.total}${r.total > r.hits.length ? ` — මුල් ${r.hits.length} දැක්වේ` : ''}</h3>${group(r.hits, entry)}`;
        });
    });
})();
