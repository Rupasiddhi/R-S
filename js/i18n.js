/* දර්ශන භාෂාව: සිංහල / English.
   ගණනය කිරීම් හා දත්ත කිසිවක් වෙනස් නොකරයි; පෙන්වන පෙළ පමණක් පරිවර්තනය කරයි. ඉංග්‍රීසියේදී පාළි පාඨ රෝමානු අකුරින් පෙන්වයි.
   ශබ්දකෝෂය: js/i18n-en.js (RS_EN: exact = එකම වැකිය, tpl = රටා). පරිවර්තනයක් නැති සිංහල පෙළ එසේම තබයි (I18n.miss හි ලැයිස්තු වේ).
   lang="si" = මූලාශ්‍රයක සිංහල පෙළ (අත නොතබයි); lang="pi" = පාළි (රෝමානු කරයි). */
window.I18n = (function () {
    'use strict';
    const KEY = 'rsLang', root = document.documentElement, SI = /[\u0d80-\u0dff]/;
    const SKIP = '#viewSuttaPanel, #viewSourcesPanel, #viewPothgulaPanel, #viewArutaPanel, #viewKosaPanel, #langPick, .search-results, script, style, textarea, [data-noi18n], [lang="my"], body [lang="si"]';
    const ATTR = ['title', 'placeholder', 'aria-label', 'label', 'alt', 'data-h'];
    let lang = ''; try { lang = localStorage.getItem(KEY) || ''; } catch (e) { /* ගබඩාව නැත */ }
    if (lang !== 'en' && lang !== 'si') lang = '';

    /* ---------- සිංහල අකුරු → රෝමානු ---------- */
    const C = {}, V = {}, S = {};
    'ක k ඛ kh ග g ඝ gh ඞ ṅ ච c ඡ ch ජ j ඣ jh ඤ ñ ට ṭ ඨ ṭh ඩ ḍ ඪ ḍh ණ ṇ ත t ථ th ද d ධ dh න n ප p ඵ ph බ b භ bh ම m ය y ර r ල l ව v ස s හ h ළ ḷ ශ ś ෂ ṣ ඟ ṅg ඳ nd ඬ ṇḍ ඹ mb ඥ jñ ෆ f'.split(' ').forEach((x, i, a) => { if (i % 2) C[a[i - 1]] = x; });
    'අ a ආ ā ඇ æ ඈ ǣ ඉ i ඊ ī උ u ඌ ū ඍ ṛ එ e ඒ e ඔ o ඕ o ඓ ai ඖ au'.split(' ').forEach((x, i, a) => { if (i % 2) V[a[i - 1]] = x; });
    [['ා', 'ā'], ['ැ', 'æ'], ['ෑ', 'ǣ'], ['ි', 'i'], ['ී', 'ī'], ['ු', 'u'], ['ූ', 'ū'], ['ෘ', 'ṛ'], ['ෙ', 'e'], ['ේ', 'e'], ['ො', 'o'], ['ෝ', 'o'], ['ෛ', 'ai'], ['ෞ', 'au'], ['්', '']].forEach(x => { S[x[0]] = x[1]; });
    function roman(s) {
        s = String(s).normalize('NFC').replace(/[\u200b-\u200d\ufeff]/g, ''); let o = '';
        for (let i = 0; i < s.length; i++) {
            const c = s[i], n = s[i + 1];
            if (C[c]) { o += C[c]; if (n in S) { o += S[n]; i++; } else o += 'a'; } else if (c in V) o += V[c]; else if (c === 'ං') o += 'ṃ'; else if (c === 'ඃ') o += 'ḥ'; else o += c;
        }
        return o;
    }

    /* ---------- පරිවර්තනය ---------- */
    const norm = s => String(s).normalize('NFC').replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
    const D = new Map(), T = [], cache = new Map(), miss = new Map(), rom = new Map(), full = new Map();
    function load(x) {
        Object.keys(x.exact || {}).forEach(k => D.set(norm(k), x.exact[k]));
        (x.tpl || []).forEach(([re, f]) => T.push([new RegExp(re.source.replace(/\u200d\??/g, ''), re.flags), f])); cache.clear();
    }
    // සිංහල දත්ත වස්තුවක් හා එහිම හැඩයේ ඉංග්‍රීසි වස්තුවක් පේළියෙන් පේළිය යා කිරීම (පාඨය පාද වශයෙන් වෙන් කර පෙන්වන තැන් සඳහා | හා පේළි බිඳුම්වලින්ද)
    function zip(a, b) {
        if (typeof a === 'string') { if (typeof b !== 'string' || !SI.test(a)) return; D.set(norm(a), b); [/\n+/, / \| /, /(?<=\D\.) (?=\S)/, /^\d+\. /].forEach(r => { const x = a.split(r), y = b.split(r); if (x.length > 1 && x.length === y.length) x.forEach((k, i) => zip(k, y[i])); }); return; }
        if (a && b) Object.keys(b).forEach(k => zip(a[k], b[k]));
    }
    // පාළියෙහි නොයෙදෙන අකුරු හෝ හල් අකුරකින් අවසන් වීම = සිංහල පදයක්
    const letters = w => /[ඇඈැෑඳඟඹඬශෂෘඍඒඕේෝඥෛෞඓඖෆ]/.test(w), sinhala = w => letters(w) || /[ක-ෆ]්$/.test(w);
    const SEP = /( · | \/ |; |, | — | – | → | ← | \+ | = |: |\s*[()[\]“”‘’"|\n]+\s*)/;
    const EDGE = /^([^\u0d80-\u0dffA-Za-zĀ-ỹ]*)([\s\S]*?)([^\u0d80-\u0dffA-Za-zĀ-ỹ]*)$/;
    function known(k) {
        if (D.has(k)) return D.get(k);
        for (const [re, f] of T) { const m = re.exec(k); if (m) { const r = typeof f === 'function' ? f(m, sub) : f.replace(/\$(\d)/g, (_, i) => sub(m[i] || '')); if (r != null) return r; } }
        return null;
    }
    const sub = s => (SI.test(s) ? core(norm(s)) : s);
    function core(k) {
        let r = known(k); if (r != null) return r;
        const e = EDGE.exec(k); if (e && (e[1] || e[3]) && e[2]) { r = known(e[2]); if (r != null) return e[1] + r + e[3]; if (e[1] && e[3]) { r = known(e[2] + e[3]); if (r != null) return e[1] + r; } }
        const p = k.split(SEP); if (p.length > 1) return p.map((x, i) => (i % 2 ? x : tr(x))).join('');
        // පද මට්ටම: දන්නා වාක්‍ය ඛණ්ඩ දිගම ගැළපීමෙන්; ඉතිරිය පාළි නම් රෝමානු
        const w = k.split(' '), out = []; let bad = false, plain = 0, hits = 0;
        for (let i = 0; i < w.length;) {
            let j = Math.min(w.length, i + 6), hit = null; for (; j > i; j--) { hit = known(w.slice(i, j).join(' ')); if (hit != null) break; }
            if (hit != null) { if (hit) out.push(hit); hits += j - i; i = j; continue; }
            const q = EDGE.exec(w[i]); hit = q && q[2] && q[2] !== w[i] ? known(q[2]) : null;
            if (hit != null) { hits++; out.push(q[1] + hit + q[3]); } else { if ((w.length > 1 ? sinhala : letters)(q ? q[2] : w[i])) bad = true; if (SI.test(w[i])) plain++; out.push(roman(w[i])); } i++;
        }
        if (bad) { miss.set(k, (miss.get(k) || 0) + 1); return k; }
        // පාළි වැකියක ඇතුළත් “පඨමා” වැනි පදයක් පමණක් පරිවර්තනය නොවන සේ (ලිඞ්ගත්ථෙ පඨමා)
        if (hits && plain >= hits && !w.some(letters)) { const r1 = roman(k); rom.set(k, r1); return r1; }
        if (w.length > 1 && plain) rom.set(k, out.join(' '));
        return out.join(' ');
    }
    // KEEP සලකුණෙන් පසු ඇති පෙළ මූලාශ්‍රයක සිංහලය: එසේම තබයි (PDF සඳහා)
    const KEEP = '\u2060', keep = s => (lang === 'en' && s ? KEEP + s : s);
    function tr(s) {
        if (!s || !SI.test(s)) return s; const q = s.indexOf(KEEP); if (q >= 0) return tr(s.slice(0, q)) + s.slice(q + 1); let r = cache.get(s); if (r !== undefined) return r;
        const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); const n0 = miss.size + rom.size; r = m[1] + core(norm(m[2])) + m[3]; if (miss.size + rom.size > n0) full.set(norm(s), r);
        if (cache.size > 20000) cache.clear(); cache.set(s, r); return r;
    }

    /* PDF ආකෘතිය (PadaPdf.build): පාළි කොටස් රෝමානු, ඉතිරිය පරිවර්තනය */
    const deep = (x, f) => (typeof x === 'string' ? f(x) : Array.isArray(x) ? x.map(y => deep(y, f)) : x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, deep(y, f)])) : x);
    const pali = s => (s.includes(KEEP) || s.split(/[^\u0d80-\u0dff\u200d]+/).some(w => w && sinhala(norm(w))) ? tr(s) : roman(s)), PALI = { quote: ['runs'], pali: ['text'], words: ['list'], anvaya: ['clauses'], result: ['text'], step: ['runs'], inner: [], sub: [] };
    const pdf = m => Object.assign({}, m, { title: tr(m.title), footer: tr(m.footer), blocks: m.blocks.map(b => { const p = PALI[b.t] || [], o = {}; Object.keys(b).forEach(k => { o[k] = k === 't' ? b.t : deep(b[k], p.includes(k) ? pali : tr); }); return o; }) });

    /* ---------- DOM ---------- */
    const TX = new WeakMap(), AT = new WeakMap(), EMO = /^\s*[\p{Extended_Pictographic}\uFE0F☸⚜]+\s*/u;
    const en = () => lang === 'en';
    function text(n) {
        const cur = n.data, st = TX.get(n); if (!st && !SI.test(cur)) return;
        let src = cur; if (st) src = cur === st[1] ? st[0] : cur && st[1].endsWith(cur) && !SI.test(cur) ? st[0].replace(EMO, '') : cur;
        if (!en()) { if (st) { TX.delete(n); if (cur !== src) n.data = src; } return; }
        const el = n.parentElement; if (!el || el.closest(SKIP)) return;
        const pi = el.closest('[lang]'), t0 = pi && pi.lang === 'pi' ? roman(src) : tr(src), out = t0 === src && el.closest('.pv-f, .vk-notes') ? roman(src) : t0; // සාධන පියවරවල පාළි කොටස් (අප්පමාද් -)
        if (out === src) { TX.delete(n); return; } TX.set(n, [src, out]); if (out !== cur) n.data = out;
    }
    function attrs(el) {
        let st = AT.get(el);
        for (const a of ATTR) {
            const cur = el.getAttribute(a), o = st && st[a]; if (cur == null || (!o && !SI.test(cur))) continue;
            const src = o && cur === o[1] ? o[0] : cur;
            if (!en()) { if (cur !== src) el.setAttribute(a, src); continue; }
            if (el.closest(SKIP)) return; const out = tr(src); if (out === src) continue;
            if (!st) AT.set(el, st = {}); st[a] = [src, out]; if (out !== cur) el.setAttribute(a, out);
        }
        if (!en()) AT.delete(el);
    }
    function walk(r) {
        if (r.nodeType === 3) return text(r); if (r.nodeType !== 1 && r.nodeType !== 9) return;
        if (en() && r.nodeType === 1 && r.matches(SKIP)) return;
        if (r.nodeType === 1) attrs(r);
        const w = document.createTreeWalker(r, 5); let n; while ((n = w.nextNode())) n.nodeType === 3 ? text(n) : attrs(n);
    }
    const mo = new MutationObserver(l => l.forEach(m => { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'attributes') attrs(m.target); else text(m.target); }));
    function watch() { mo.disconnect(); if (en()) mo.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR }); }

    /* ---------- භාෂාව මාරු කිරීම ---------- */
    const TITLE = { en: 'Rūpasiddhi Saṃhitā — Pāḷi word analysis' }; let title = '';
    function paint() {
        root.classList.toggle('lang-en', en()); root.lang = en() ? 'en' : 'si';
        if (!title) title = document.title; if (title) document.title = en() ? TITLE.en : title;
        document.querySelectorAll('[data-setlang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setlang === lang)));
        const h = document.getElementById('btnLang'); if (h) { h.querySelector('span').textContent = en() ? 'සිං' : 'EN'; h.title = en() ? 'සිංහලෙන් බලන්න' : 'View in English'; h.setAttribute('aria-label', h.title); }
    }
    function set(v) {
        if (v !== 'en' && v !== 'si') return; const was = lang; lang = v;
        try { localStorage.setItem(KEY, v); } catch (e) { /* ගබඩාව නැත */ }
        const p = document.getElementById('langPick'); if (p) p.remove(); root.classList.remove('lang-pick');
        watch(); paint(); if (was !== v && document.body) { walk(document.body); document.dispatchEvent(new CustomEvent('rslang', { detail: v })); }
    }
    // පළමු පිවිසුම: භාෂාව තේරූ පසුව පමණක් ඇප් එක විවෘත වේ
    function pick() {
        const d = document.createElement('div'); d.id = 'langPick'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'langPickT');
        d.innerHTML = `<div class="lp-box"><img src="icons/rs-192.png" alt="" width="84" height="84"><h1 lang="si">රූපසිද්ධි සංහිතා</h1><p class="lp-sub">Rūpasiddhi Saṃhitā</p>
            <h2 id="langPickT"><span lang="si">භාෂාව තෝරන්න</span><small lang="en">Choose your language</small></h2>
            <button type="button" data-setlang="si" lang="si">සිංහල</button><button type="button" data-setlang="en" lang="en">English</button>
            <p class="lp-note"><span lang="si">පසුව ඕනෑම විටෙක වෙනස් කළ හැක.</span><br><span lang="en">You can change this at any time.</span></p></div>`;
        document.body.appendChild(d); d.querySelector('button').focus({ preventScroll: true });
        d.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const b = [...d.querySelectorAll('button')], i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); });
    }
    document.addEventListener('click', e => {
        const b = e.target.closest && e.target.closest('[data-setlang]'); if (b) { set(b.dataset.setlang); return; }
        if (e.target.closest && e.target.closest('#btnLang')) set(en() ? 'si' : 'en');
        const f = e.target.closest && e.target.closest('.en-foldb'); if (f) f.setAttribute('aria-expanded', String(f.parentNode.classList.toggle('open')));
    });
    if (!lang) root.classList.add('lang-pick');
    if (window.RS_EN) load(window.RS_EN);
    watch(); if (en()) { root.classList.add('lang-en'); root.lang = 'en'; }
    document.addEventListener('DOMContentLoaded', () => { if (window.RS_EN && RS_EN.zip) { RS_EN.zip().forEach(x => zip(x[0], x[1])); cache.clear(); } paint(); if (en()) walk(document.body); if (!lang) pick(); });
    return { get lang() { return lang; }, get en() { return en(); }, t: s => (en() ? tr(s) : s), tr, roman, keep, pdf, keepAll: x => (lang === 'en' ? deep(x, keep) : x), set, load, miss, rom, full };
})();
