/* PDF කාඩ්පත. (1) Claude වැනි AI ඇප් එකක iframe එකක් තුළ — MCP Apps (2026-01-26); (2) pdf.html#… ලෙස වෙබ් අඩවියේ.
   PDF එක සෑදෙන්නේ පරිශීලකයාගේ උපාංගයේමය; කිසිවක් සේවාදායකයක ගබඩා නොවේ. */
(function () {
    'use strict';
    const $ = id => document.getElementById(id), M = window.PdfMd, host = window.parent !== window; let caps = {}, input = {}, blob = null, D = null, busy = 0, made = '', id = 0; const wait = new Map();
    const say = (t, bad) => { $('st').textContent = t; $('st').className = bad ? 'bad' : ''; size(); };
    const post = m => window.parent.postMessage(Object.assign({ jsonrpc: '2.0' }, m), '*');
    const req = (method, params) => new Promise((ok, no) => { const n = ++id; wait.set(n, { ok, no }); post({ id: n, method, params }); });
    function size() { if (host) post({ method: 'ui/notifications/size-changed', params: { width: Math.ceil(document.documentElement.getBoundingClientRect().width), height: Math.ceil(document.body.getBoundingClientRect().height) } }); }
    const theme = c => { if (!c) return; if (c.theme) document.documentElement.dataset.theme = c.theme; const s = c.safeAreaInsets; if (s) document.body.style.padding = ['top', 'right', 'bottom', 'left'].map(k => `${Math.max(k === 'left' || k === 'right' ? 12 : 10, +s[k] || 0)}px`).join(' '); };
    const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(b); });
    async function pack(o) { const s = new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate')), u = new Uint8Array(await new Response(s).arrayBuffer()); let t = ''; u.forEach(c => { t += String.fromCharCode(c); }); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    async function unpack(t) { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')), u = Uint8Array.from(s, c => c.charCodeAt(0)); return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).text()); }
    function thumbs(pages) {
        const b = $('pg'); b.textContent = '';
        pages.slice(0, 3).forEach((p, i) => { const c = document.createElement('canvas'); c.width = 360; c.height = Math.round(360 * p.height / p.width); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(p, 0, 0, c.width, c.height); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${i + 1} පිටුව`); b.appendChild(c); });
        $('n').textContent = `පිටු ${pages.length}`;
    }
    async function make(d) {
        const k = JSON.stringify(d); if (busy || k === made) return; busy = 1; made = k; D = d; blob = null; $('t').textContent = d.title; $('go').disabled = true; say('PDF එක සකසමින්…');
        try { blob = await window.PadaPdf.build(Object.assign(M.model(d), { wait: 9000, onPages: thumbs })); $('go').disabled = false; $('go').textContent = host && !caps.downloadFile ? 'වෙබ් අඩවියෙන් බාගන්න' : '📥 PDF බාගන්න'; say('PDF එක සූදානම්.'); } catch (e) { console.error(e); made = ''; say('PDF එක සෑදීමට නොහැකි විය. නැවත ඉල්ලන්න.', 1); }
        busy = 0;
    }
    $('go').addEventListener('click', async () => {
        if (!blob || busy) return; busy = 1; $('go').disabled = true; const name = M.fileName(D.title);
        try {
            if (!host) { window.PadaPdf.save(blob, name); say('✓ PDF එක බාගත විය.'); }
            else if (caps.downloadFile) { const r = await req('ui/download-file', { contents: [{ type: 'resource', resource: { uri: 'file:///' + name, mimeType: 'application/pdf', blob: await b64(blob) } }] }); say(r && r.isError ? 'බාගත කිරීම සම්පූර්ණ නොවීය. නැවත උත්සාහ කරන්න.' : '✓ බාගත කිරීම ආරම්භ විය.', r && r.isError); }
            else { const r = await req('ui/open-link', { url: `${window.RS_SITE}/pdf.html#${await pack(D)}` }); say(r && r.isError ? 'පිටුව විවෘත කිරීමට නොහැකි විය.' : 'විවෘත වූ පිටුවෙන් PDF එක බාගන්න.', r && r.isError); }
        } catch (e) { console.error(e); say('බාගත කිරීමට නොහැකි විය. නැවත උත්සාහ කරන්න.', 1); }
        busy = 0; $('go').disabled = false;
    });
    // සබැඳියක් නැතිව විවෘත කළ විට: AI පිළිතුර අලවා PDF එකක් (කාඩ්පත නොපෙනෙන ChatGPT වැනි ඇප් සඳහා)
    function paste() {
        $('t').textContent = 'AI පිළිතුරක් PDF කිරීම'; $('pf').hidden = false; $('go').hidden = true; say('');
        $('pf').addEventListener('submit', async e => {
            e.preventDefault(); if (busy) return; const content = M.math($('px').value).trim(); if (!content) { say('පාඨය අලවන්න.', 1); return; }
            const m = content.match(/^\s*#{1,6}\s+(.+)$/m), title = $('pt').value.replace(/\u200c/g, '').trim() || (m ? M.runs(m[1]).map(r => r[0]).join('').trim().slice(0, 150) : '') || 'රූපසිද්ධි';
            $('go').hidden = false; made = ''; await make({ title, subtitle: '', content, app: '', pasted: 1 }); $('go').scrollIntoView({ block: 'nearest' });
        });
    }
    if (!host) {
        document.documentElement.classList.add('web');
        if (location.hash.length > 1) unpack(location.hash.slice(1).split(/[?&]/)[0]).then(d => make({ title: String(d.title || 'රූපසිද්ධි'), subtitle: String(d.subtitle || ''), content: String(d.content || ''), app: String(d.app || '') })).catch(() => say('සබැඳිය සම්පූර්ණ නැත. නැවත AI ඇප් එකෙන් ඉල්ලන්න.', 1));
        else paste(); return;
    }
    window.addEventListener('message', e => {
        const m = e.data; if (e.source !== window.parent || !m || m.jsonrpc !== '2.0') return;
        if (m.method === undefined) { const w = wait.get(m.id); if (w) { wait.delete(m.id); if (m.error) w.no(new Error(m.error.message)); else w.ok(m.result); } return; }
        const p = m.params || {};
        if (m.method === 'ui/notifications/tool-input') input = p.arguments || {};
        else if (m.method === 'ui/notifications/tool-result') { const s = p.structuredContent || {}; if (p.isError) { say((p.content && p.content[0] && p.content[0].text) || 'PDF එක සෑදීමට නොහැකි විය.', 1); return; } make({ title: String(s.title || input.title || 'රූපසිද්ධි'), subtitle: String(s.subtitle || input.subtitle || ''), content: String(input.content || ''), app: String(s.app || '') }); }
        else if (m.method === 'ui/notifications/tool-cancelled') say('නවත්වන ලදී.', 1);
        else if (m.method === 'ui/notifications/host-context-changed') theme(p);
        else if (m.id !== undefined) post(m.method === 'ping' || m.method === 'ui/resource-teardown' ? { id: m.id, result: {} } : { id: m.id, error: { code: -32601, message: 'Method not found' } });
    });
    new ResizeObserver(size).observe(document.body);
    req('ui/initialize', { appInfo: { name: 'rupasiddhi-pdf', version: '1.0.0' }, appCapabilities: { availableDisplayModes: ['inline'] }, protocolVersion: '2026-01-26' }).then(r => { caps = r.hostCapabilities || {}; theme(r.hostContext); post({ method: 'ui/notifications/initialized' }); size(); }).catch(e => { console.error(e); say('AI ඇප් එක සමඟ සම්බන්ධ වීමට නොහැකි විය.', 1); });
})();
