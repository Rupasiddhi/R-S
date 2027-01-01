/* AI පරිවර්තනය: පරිශීලකයාගේම API යතුරෙන් (Google Gemini හෝ Anthropic Claude), බ්‍රවුසරයෙන් කෙළින්ම — server එකක් නැත.
   යතුර මේ උපාංගයේ පමණක් තබයි; අදාළ AI සේවයට හැර වෙන කොහේටවත් නොයවයි. කේතයට යතුරක් කිසිදා නොදමන්න. */
(function () {
    'use strict';
    const KEY = 'rsAiKey', MODEL = 'rsAiModel', G = 'https://generativelanguage.googleapis.com/v1beta/';
    // [id, නම, ඩොලර්/මිලියන ටෝකන: ආදානය, ප්‍රතිදානය, cache කියවීම, සේවය]
    const MODELS = [
        ['gemini-helium', 'Gemini Helium — නොමිලේ සීමාවක් ඇත; ඒවායින් හොඳම', 1.5, 7.5, 0.075, 'gemini'],
        ['gemini-4-hydrogen', 'Gemini Hydrogen — නොමිලේ සීමාවක් ඇත', 1.5, 7.5, 0.075, 'gemini'],
        ['gemini-4-carbon', 'Gemini Carbon — වඩාත් බලවත්; ගෙවන ගිණුම් සඳහා', 4, 20, 0.2, 'gemini'],
        ['claude-opus-5-6', 'Claude Opus 5.6 — වඩා නිවැරදි', 4, 20, 0.2, 'claude'],
        ['claude-sonnet-5-6', 'Claude Sonnet 5.6 — වියදම අඩු', 2, 10, 0.1, 'claude']];
    const SERVICE = { gemini: 'Google (Gemini)', claude: 'Anthropic (Claude)' };
    const get = (s, k) => { try { return s.getItem(k) || ''; } catch (e) { return ''; } };
    const keyOf = v => get(localStorage, KEY + ':' + v) || get(sessionStorage, KEY + ':' + v);
    const models = () => MODELS.filter(m => keyOf(m[5]));
    const cur = () => { const m = get(localStorage, MODEL), l = models(); return l.find(x => x[0] === m) || l[0] || MODELS[0]; };
    const model = () => cur()[0], service = () => SERVICE[cur()[5]], key = () => keyOf(cur()[5]);
    function setModel(m) { try { localStorage.setItem(MODEL, m); } catch (e) { /* ignore */ } }
    function forget() { ['gemini', 'claude'].forEach(v => { try { localStorage.removeItem(KEY + ':' + v); sessionStorage.removeItem(KEY + ':' + v); } catch (e) { /* ignore */ } }); }
    // යතුරේ හැඩයෙන් සේවය හඳුනාගනී: AIza… / AQ.… = Gemini, sk-ant-… = Claude
    const kind = k => (/^(AIza[\w-]{30,}|AQ\.[\w.-]{20,})$/.test(k) ? 'gemini' : /^sk-ant-(?!admin)[\w-]{20,}$/.test(k) ? 'claude' : '');
    async function save(k, keep) {
        k = String(k || '').replace(/\s+/g, ''); const v = kind(k);
        if (/^sk-ant-admin/.test(k)) return 'මෙය පරිපාලක (admin) යතුරකි. සාමාන්‍ය API යතුරක් භාවිත කරන්න.';
        if (!v) return 'යතුර හඳුනාගත නොහැක. Gemini යතුරු “AIza” හෝ “AQ.” ලෙසත්, Claude යතුරු “sk-ant-” ලෙසත් ආරම්භ වේ.';
        if (v === 'gemini') {                                                   // නොමිලේ ඇමතුමකින් යතුර පරීක්ෂා කිරීම
            try { const r = await fetch(G + 'models?pageSize=1', { headers: { 'x-goog-api-key': k } }); if (r.status === 400 || r.status === 401 || r.status === 403) return 'Google මේ යතුර පිළිගත්තේ නැත. අලුත් යතුරක් නම් විනාඩියකින් නැවත උත්සාහ කරන්න.'; } catch (e) { return 'යතුර පරීක්ෂා කළ නොහැක. අන්තර්ජාල සබඳතාව බලන්න.'; }
        }
        const n = KEY + ':' + v;
        try { localStorage.removeItem(n); sessionStorage.removeItem(n); (keep ? localStorage : sessionStorage).setItem(n, k); } catch (e) { return 'මේ උපාංගයේ යතුර තැබිය නොහැක.'; }
        setModel(MODELS.find(m => m[5] === v)[0]); if (v === 'gemini') { try { localStorage.removeItem(USE); localStorage.removeItem(LIM); } catch (e) { /* ignore */ } } return '';
    }
    /* ---------- දෛනික නොමිලේ සීමාව ----------
       Google API එකෙන් ඉතිරි ප්‍රමාණය විමසිය නොහැක. එබැවින් මේ උපාංගයෙන් යැවූ ඉල්ලීම් ගණන් කර, සීමාව පරිශීලකයා දුන් අගයෙන්
       හෝ Google හි 429 දෝෂයේ quotaValue අගයෙන් ගනී. දෛනික සීමාව පැසිෆික් වේලාවෙන් මධ්‍යම රාත්‍රියට අලුත් වේ. */
    const USE = 'rsAiUse', LIM = 'rsAiLim';
    const js = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
    const pt = () => { const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date()).forEach(x => { p[x.type] = x.value; }); return p; };
    const day = () => { const p = pt(); return `${p.year}-${p.month}-${p.day}`; };
    const resetAt = () => { const p = pt(); return new Date(Date.now() + ((24 - p.hour) * 3600 - p.minute * 60 - p.second) * 1000); };
    const usage = () => { const u = js(USE, {}); return u.day === day() ? u : { day: day(), m: {} }; };
    function note(id, f) { const u = usage(), x = u.m[id] = u.m[id] || { n: 0 }; f(x); put(USE, u); document.dispatchEvent(new CustomEvent('paliuse')); }
    // නොමිලේ ගිණුමක සාමාන්‍ය අගය (2026 දෙසැම්බර්, AI Studio වාර්තා අනුව; Google නිල ලේඛනවල නැත). Google හෝ පරිශීලකයා වෙනත් අගයක් දුන් විට එය ගනී
    const DEF = id => (/lite/.test(id) ? 500 : 20), sure = id => js(LIM, {})[id] || 0, limitOf = id => sure(id) || (isFree(id) ? DEF(id) : 0);
    function setLimit(id, n) { const l = js(LIM, {}); n = Math.max(0, Math.min(100000, Math.floor(+n) || 0)); if (n) l[id] = n; else delete l[id]; put(LIM, l); note(id, x => { delete x.out; }); }
    // → { used, limit, left (null = නොදනී), out, reset }
    function quota(id) { const x = usage().m[id] || { n: 0 }, est = !sure(id), limit = est && x.n >= DEF(id) && !x.out ? 0 : limitOf(id); return { used: x.n, limit, est, out: !!x.out, left: x.out ? 0 : limit ? Math.max(0, limit - x.n) : null, reset: resetAt() }; }
    const isFree = id => FREE.includes(id);
    // 429 දෝෂය කියවීම: දවසේ සීමාවද, විනාඩියේ සීමාවද, නැවත උත්සාහයට තත්පර
    function limitInfo(e) {
        const t = JSON.stringify(e.details || '') + ' ' + (e.message || ''), v = (Array.isArray(e.details) ? e.details : []).flatMap(d => d.violations || []), d = v.find(x => /PerDay/i.test(x.quotaId || '')), r = t.match(/retryDelay"?:\s*"?(\d+(?:\.\d+)?)s/) || t.match(/retry in (\d+(?:\.\d+)?)\s*s/i);
        return { day: !!d || /per ?day|\bRPD\b|daily/i.test(t), minute: !d && /per ?minute|\b[RT]PM\b/i.test(t), limit: d && +d.quotaValue || 0, wait: r ? Math.ceil(+r[1]) : 0 };
    }
    let sdk = null;
    const load = () => (window.AnthropicSDK ? Promise.resolve() : sdk = sdk || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/vendor/anthropic-sdk.js'; s.onload = () => ok(); s.onerror = () => { sdk = null; s.remove(); no(new Error('sdk')); }; document.head.appendChild(s); }));

    const { SYSTEM, extra, language, systemFor } = window.PaliPrompt;                     // උපදෙස්: js/ai-prompt.js
    // Google හි මුල් පණිවිඩය (දෝෂය හඳුනාගැනීමට)
    const why = e => { const m = String(e.message || '').replace(/\s+/g, ' ').slice(0, 160); return e.status || m ? ` [${[e.status || '', m].filter(Boolean).join(': ')}]` : ''; };
    const when = d => `${d.toDateString() === new Date().toDateString() ? 'අද' : 'හෙට'} ${(d.getHours() < 12 ? 'පෙ.ව. ' : 'ප.ව. ') + (d.getHours() % 12 || 12)}:${String(d.getMinutes()).padStart(2, '0')}ට`;
    // දෝෂ පණිවිඩ
    function explain(e) {
        if (e && e.name === 'AbortError') return 'නවතා දමන ලදි.';
        if (e && e.gemini) {
            const c = e.status, t = String(e.code || '') + ' ' + String(e.message || '');
            if (c === 401 || c === 403 || /api key/i.test(t)) return 'Google මේ යතුර පිළිගත්තේ නැත. අලුත් යතුරක් නම් විනාඩියකින් නැවත උත්සාහ කරන්න; නැත්නම් වෙනත් යතුරක් දමන්න.';
            if (c === 429 || /quota|exhausted|rate/i.test(t)) return limitInfo(e).day || quota(model()).out ? `අද නොමිලේ සීමාව අවසන්. නැවත ලැබෙන්නේ ${when(resetAt())}.` : 'Gemini භාවිත සීමාව ඉක්මවා ඇත. ටික වේලාවකින් නැවත උත්සාහ කරන්න; නැත්නම් වෙනත් මොඩලයක් තෝරන්න.' + why(e);
            if (c === 404) return 'මේ මොඩලය දැන් නොලැබේ. වෙනත් මොඩලයක් තෝරන්න.';
            if (/location|region|country/i.test(t)) return 'Gemini API ඔබේ රටට / ප්‍රදේශයට ලබාගත නොහැකි බව Google දන්වයි.';
            if (c >= 500 || /overload|unavailable|deadline|timeout/i.test(t)) return 'Gemini මොඩල සියල්ල දැන් කාර්යබහුලයි. විනාඩි කිහිපයකින් නැවත උත්සාහ කරන්න.' + why(e);
            return `AI පරිවර්තනය ලබාගත නොහැකි විය.` + why(e);
        }
        if (e instanceof TypeError) return 'AI සේවයට සම්බන්ධ විය නොහැක. අන්තර්ජාල සබඳතාව පරීක්ෂා කරන්න.';
        const A = window.AnthropicSDK || {}, is = c => A[c] && e instanceof A[c], m = String(e && e.message || '');
        if (is('APIUserAbortError')) return 'නවතා දමන ලදි.';
        if (is('AuthenticationError')) return 'යතුර පිළිගත්තේ නැත. එය අවලංගු කර හෝ වැරදි විය හැක. යතුර ඉවත් කර නිවැරදි එකක් දමන්න.';
        if (/credit balance/i.test(m)) return 'ඔබේ API ගිණුමේ මුදල් ශේෂය ප්‍රමාණවත් නැත. Claude Console හි Billing බලන්න.';
        if (is('PermissionDeniedError')) return 'මේ යතුරට මේ මොඩලය භාවිත කිරීමට අවසර නැත. වෙනත් මොඩලයක් තෝරන්න.';
        if (is('NotFoundError')) return 'මේ මොඩලය ඔබේ ගිණුමට නොලැබේ. වෙනත් මොඩලයක් තෝරන්න.';
        if (is('RateLimitError')) return 'ඉල්ලීම් වැඩියි. ටික වේලාවකින් නැවත උත්සාහ කරන්න.';
        if (is('APIConnectionError') || m === 'sdk') return 'AI සේවයට සම්බන්ධ විය නොහැක. අන්තර්ජාල සබඳතාව පරීක්ෂා කරන්න.';
        if (is('InternalServerError')) return 'AI සේවය දැන් කාර්යබහුලයි. ටික වේලාවකින් නැවත උත්සාහ කරන්න.';
        return 'AI පරිවර්තනය ලබාගත නොහැකි විය.' + (e && e.status ? ` (දෝෂය ${e.status})` : '');
    }
    let live = null;
    const stop = () => { if (live) { live.abort(); live = null; } };
    // onText(සම්පූර්ණ පෙළ මේ දක්වා) → { text, note, cost, model }
    const translate = (user, onText, onStatus, want) => (cur()[5] === 'gemini' ? geminiTry(user, onText, onStatus || (() => {}), want) : claude(user, onText, want));
    /* Gemini Interactions API; store:false = සංවාදය Google හි ගබඩා නොකරන ලෙස */
    // කාර්යබහුල නම් නැවත උත්සාහය; එසේත් නැත්නම් / සීමාව ඉක්මවා නම් වෙනත් නොමිලේ මොඩලයක් (ගෙවන මොඩලයකට ස්වයංක්‍රීයව මාරු නොවේ)
    const FREE = ['gemini-helium', 'gemini-4-hydrogen'];   // හොඳම එක මුලින්
    const nameOf = P => P[1].split(' — ')[0];
    async function geminiTry(user, onText, onStatus, want) {
        stop(); const ac = live = new AbortController(), first = cur(), chain = [first, ...FREE.filter(x => x !== first[0]).map(x => MODELS.find(m => m[0] === x))]; let err = null;
        const wait = ms => new Promise((ok, no) => { const t = setTimeout(ok, ms); ac.signal.addEventListener('abort', () => { clearTimeout(t); no(new DOMException('', 'AbortError')); }, { once: true }); });
        try {
            const open = chain.filter(P => !quota(P[0]).out), L = open.length ? open : [first], gone = new Set();   // අද අවසන් වූ බව දන්නා මොඩල මඟහරී; සියල්ල අවසන් නම් තේරූ එක පමණක් නැවත බලයි
            // කාර්යබහුල (503) පිළිතුරද දෛනික සීමාවෙන් වැය වේ. එබැවින් එකම මොඩලයට නැවත නොයවා ඊළඟ එකට යයි; සියල්ල කාර්යබහුල නම් පමණක් තත්පර 8කින් තවත් වටයක්
            for (let round = 0; round < 2; round++) {
                if (round) { if (gone.size === L.length) break; onStatus('මොඩල සියල්ල කාර්යබහුලයි. ටිකකින් නැවත උත්සාහ කරමින්…'); await wait(8000); }
                for (const P of L) for (let n = 0; n < 2 && !gone.has(P); n++) {
                    const nm = nameOf(P);
                    try { if (P !== first) onStatus(`${nameOf(first)} දැන් නොලැබේ. ${nm} උත්සාහ කරමින්…`); const x = await gemini(P, ac, user, onText, want); if (P !== first) x.swap = 1; return x; } catch (e) {
                        if (!e.gemini) throw e; err = err || e; onText('');
                        if (e.status === 429) {
                            const q = limitInfo(e);
                            if (q.day) { note(P[0], x => { x.out = 1; }); if (q.limit) { const l = js(LIM, {}); l[P[0]] = q.limit; put(LIM, l); } }
                            else if (!n && (q.minute || q.wait) && q.wait <= 65) { const w = (q.wait || 30) + 1; onStatus(`විනාඩියකට දෙන සීමාව ඉක්මවිණි. තත්පර ${w}කින් නැවත උත්සාහ කරයි…`); await wait(w * 1000); continue; }
                            gone.add(P); break;
                        }
                        if (e.status === 404) { gone.add(P); break; }
                        if (!(e.status >= 500 || !e.status || /overload|unavailable|deadline|timeout/i.test(`${e.code || ''} ${e.message}`))) throw e;
                        break;                                                  // කාර්යබහුල: ඊළඟ මොඩලය
                    }
                }
            }
            throw err;
        } finally { if (live === ac) live = null; }
    }
    async function gemini(P, ac, user, onText, want) {
        const fail = (status, x) => Object.assign(new Error((x && x.message) || ''), { gemini: 1, status, code: x && (x.status || x.code), details: x && x.details });
        {
            const r = await fetch(G + 'interactions', { method: 'POST', signal: ac.signal, headers: { 'x-goog-api-key': key(), 'content-type': 'application/json' }, body: JSON.stringify({ model: P[0], system_instruction: systemFor(want), input: user, stream: true, store: false, generation_config: { thinking_level: 'high', max_output_tokens: 65536 } }) });
            if (r.status >= 500) note(P[0], x => { x.n++; });                    // අසාර්ථක වුවත් Google දෛනික සීමාවට ගණන් කරයි
            if (!r.ok) throw fail(r.status, ((await r.json().catch(() => ({}))) || {}).error);
            note(P[0], x => { x.n++; delete x.out; });
            const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', text = '', end = null;
            const eat = block => {
                const d = block.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('\n'); if (!d || d === '[DONE]') return;
                const x = JSON.parse(d);
                if (x.event_type === 'error') throw fail(0, x.error);
                if (x.event_type === 'step.delta' && x.delta && x.delta.type === 'text') { text += x.delta.text; onText(text); }
                if (x.interaction && x.event_type !== 'interaction.created') end = x.interaction;
            };
            for (;;) { const { done, value } = await rd.read(); buf += done ? dec.decode() : dec.decode(value, { stream: true }); let m; while ((m = buf.match(/\r?\n\r?\n/))) { eat(buf.slice(0, m.index)); buf = buf.slice(m.index + m[0].length); } if (done) break; }
            if (buf.trim()) eat(buf);
            const u = (end && end.usage) || {}, c = u.total_cached_tokens || 0;
            return {
                text, model: P[1].split(' — ')[0], free: 1, lite: /lite/.test(P[0]) ? 1 : 0,
                note: end && end.status === 'completed' && text ? '' : text ? 'පිළිතුර සම්පූර්ණ නොවිය හැක. නැවත උත්සාහ කරන්න.' : 'AI සේවය පිළිතුරක් දුන්නේ නැත. නැවත උත්සාහ කරන්න.',
                cost: (((u.total_input_tokens || 0) - c) * P[2] + c * P[4] + ((u.total_output_tokens || 0) + (u.total_thought_tokens || 0)) * P[3]) / 1e6
            };
        }
    }
    async function claude(user, onText, want) {
        await load(); stop();
        const id = model(), client = new window.AnthropicSDK({ apiKey: key(), dangerouslyAllowBrowser: true });
        const stream = client.beta.messages.stream({
            model: id, max_tokens: 64000, output_config: { effort: 'high' },
            betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
            system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }, ...[extra(want), language()].filter(Boolean).map(text => ({ type: 'text', text }))],
            messages: [{ role: 'user', content: user }]
        });
        live = stream; let text = '';
        stream.on('text', d => { text += d; onText(text); });
        try {
            const r = await stream.finalMessage(), u = r.usage || {}, P = MODELS.find(x => x[0] === id);
            text = r.content.filter(b => b.type === 'text').map(b => b.text).join('');
            const served = MODELS.find(x => x[0] === r.model);
            return {
                text, model: served ? served[1].split(' — ')[0] : r.model || id,
                note: r.stop_reason === 'refusal' ? 'AI සේවය මේ ඉල්ලීමට පිළිතුරු දීම ප්‍රතික්ෂේප කළේය.' : r.stop_reason === 'max_tokens' ? 'පිළිතුර දිගු වැඩි නිසා අගින් කැපී ඇත. කෙටි කොටස් වශයෙන් උත්සාහ කරන්න.' : '',
                cost: ((u.input_tokens || 0) * P[2] + (u.cache_creation_input_tokens || 0) * P[2] * 1.25 + (u.cache_read_input_tokens || 0) * P[4] + (u.output_tokens || 0) * P[3]) / 1e6
            };
        } finally { if (live === stream) live = null; }
    }
    /* යතුර දමන පෝරමය: සැකසුම්, වාක්‍ය කොටුව හා AI කාඩ්පත තුළ එකම එකයි */
    const has = () => models().length > 0;
    const names = () => ['gemini', 'claude'].filter(keyOf).map(v => (v === 'gemini' ? 'Gemini' : 'Claude')).join(', ');
    const status = () => (has() ? `<b class="ai-on">✓ ${names()} යතුර තබා ඇත</b>` : '<b class="ai-off">යතුරක් නැත</b>');
    /* නොමිලේ Gemini යතුරක් ලබාගන්නා හැටි (Google: aistudio.google.com/docs/api-key, 2026 දෙසැම්බර්) */
    const guide = shut => `<details class="pv-tense ai-guide" ${shut || has() ? '' : 'open'}><summary>🔑 ඔබේම නොමිලේ Gemini API යතුරක් ලබාගන්නා හැටි</summary><ol class="ai-steps">
        <li><b>Google AI Studio විවෘත කරන්න.</b> <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">aistudio.google.com/apikey ↗</a> <span>ඔබේ Google (Gmail) ගිණුමෙන් පිවිසෙන්න.</span></li>
        <li><b>නියමවලට එකඟ වන්න.</b> <span>පළමු වර පමණක් Google හි නියම (Terms of Service) පෙන්වයි. එකඟ වූ විට යතුරක් ඉබේම සෑදී තිබිය හැක; එසේ නම් 4 වන පියවරට යන්න.</span></li>
        <li><b>“Create API key” ඔබන්න.</b> <span>ව්‍යාපෘතියක් (project) ඇසුවොත් ලැයිස්තුවේ ඇති එකක් තෝරන්න, නැත්නම් අලුත් එකක් සාදන්න.</span></li>
        <li><b>යතුර පිටපත් කරන්න (Copy).</b> <span>එය “AQ.” හෝ “AIza” ලෙස ආරම්භ වන දිගු අකුරු පෙළකි.</span></li>
        <li><b>මෙහි ආපසු ඇවිත් පහත කොටුවේ අලවන්න.</b> <span>ඉන්පසු “තබන්න” ඔබන්න.</span></li></ol>
        <p class="pv-hint">නොමිලේ සීමාවට සාමාන්‍යයෙන් බැංකු කාඩ්පතක් අවශ්‍ය නැත. අලුත් යතුරක් ක්‍රියාත්මක වීමට විනාඩියක් පමණ ගත විය හැක; පිළිගත්තේ නැත්නම් විනාඩියකින් නැවත උත්සාහ කරන්න. පාසල් හෝ කාර්යාල ගිණුමකින් යතුරක් සෑදිය නොහැකි නම් පෞද්ගලික Gmail ගිණුමක් භාවිත කරන්න. යතුර මුරපදයක් මෙන් රහසිගතව තබාගන්න; කිසිවෙකුට නොදෙන්න.</p></details>`;
    const formHtml = shut => `<div class="ai-key">${guide(shut)}
        <form class="ai-form"><label><span>${has() ? 'වෙනත් යතුරක් (Gemini හෝ Claude)' : 'API යතුර'}</span><span class="pv-inputrow ai-row"><input class="ai-in" type="password" placeholder="AIza… / AQ.… / sk-ant-…" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="submit">තබන්න</button></span></label>
        <label class="ai-keep"><input type="checkbox" class="ai-mem" checked> මේ උපාංගයේ මතක තබාගන්න</label><p class="ai-msg pv-warn" role="alert" hidden></p></form>
        <p class="pv-hint">යතුර තැබෙන්නේ මේ උපාංගයේ පමණයි; අදාළ AI සේවයට හැර වෙනත් server එකකට නොයවයි. බෙදාගන්නා පරිගණකයක නම් “මතක තබාගන්න” ඉවත් කරන්න. නොමිලේ Gemini සේවයේදී Google ඔබ යවන පාඨ ඔවුන්ගේ සේවා දියුණු කිරීමට යොදාගනී. <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener noreferrer">Claude යතුරක්</a> ද භාවිත කළ හැක (ගෙවිය යුතුයි).</p>
        ${has() ? '<button type="button" class="pv-open" data-aikey="forget">තබා ඇති යතුරු ඉවත් කරන්න</button>' : ''}</div>`;
    const changed = () => { paint(); document.dispatchEvent(new CustomEvent('paliai')); };
    // සැකසුම් පැනලයේ පේළිය
    let row = null;
    function paint(open) { if (row) row.innerHTML = `<details ${open ? 'open' : ''}><summary><span class="settings-label">AI පරිවර්තන යතුර</span>${status()}</summary>${formHtml()}</details>`; }
    document.addEventListener('DOMContentLoaded', () => {
        const seg = document.getElementById('settingsAppearance'), at = seg && seg.closest('.settings-row'); if (!at) return;
        row = document.createElement('div'); row.className = 'settings-row ai-set'; at.parentNode.insertBefore(row, at); paint();
    });
    document.addEventListener('submit', e => {
        const f = e.target; if (!f.classList || !f.classList.contains('ai-form')) return; e.preventDefault();
        const b = f.querySelector('button'), o = f.querySelector('.ai-msg'); b.disabled = true; o.hidden = true;
        save(f.querySelector('.ai-in').value, f.querySelector('.ai-mem').checked).then(m => { b.disabled = false; if (m) { o.textContent = m; o.hidden = false; } else changed(); });
    });
    document.addEventListener('click', e => { if (e.target.closest('[data-aikey=forget]')) { e.stopPropagation(); stop(); forget(); changed(); } }, true);
    window.PaliAI = { has, status, formHtml,  models, key, model, service, setModel, save, forget, translate, stop, explain, SYSTEM, systemFor, quota, usual: id => DEF(id), setLimit, isFree, when, freeModels: () => (keyOf('gemini') ? MODELS.filter(m => isFree(m[0])) : []) };
})();
