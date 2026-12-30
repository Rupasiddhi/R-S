// rs_pdf: MCP සේවාදායකය → කාඩ්පත (iframe) → PDF. Claude වෙනුවට කුඩා host එකක් අනුකරණය කරයි. ධාවනය: python3 -m http.server 8123 → node tests/pdf-card.browser.js [ෆෝල්ඩරය]
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), D = process.argv[2], mcp = require('../api/mcp.js');
const rpc = (method, params) => { let o; mcp({ method: 'POST', body: { jsonrpc: '2.0', id: 1, method, params } }, { setHeader() {}, end(x) { o = JSON.parse(x).result; } }); return o; };
const MD = '# අප්පමාද ගාථාව\n\nමෙය **පරීක්ෂණ** පාඨයකි.\n\n## සන්නය\n**අප්පමාදො**, නොපමාව; **අමතපදං**, නිවනට මාර්ගයයි; **පමාදො**, පමාව; **මච්චුනො පදං**, මරණයට මාර්ගයයි.\n\n## පද සම්බන්ධය\n| පදය | අර්ථය | සම්බන්ධය | ව්‍යාකරණය |\n|---|---|---|---|\n| අප්පමාදො | නොපමාව | කර්තෘ | පුල්ලිඞ්ග, පඨමා, එකවචන |\n| අමතපදං | නිවනට මාර්ගය | ප්‍රතිවිශේෂණ | නපුංසක, පඨමා |\n\n> අප්පමාදො අමතපදං, පමාදො මච්චුනො පදං\n\n- පළමු කරුණ\n- දෙවන කරුණ\n\n1. එක\n2. දෙක\n\nමූලාශ්‍ර: ධම්මපදය 21';
(async () => {
    const tool = rpc('tools/list').tools.find(t => t.name === 'rs_pdf'), res = rpc('resources/read', { uri: tool._meta.ui.resourceUri }).contents[0]; assert.strictEqual(res.mimeType, 'text/html;profile=mcp-app'); assert(!/ src="(js|icons)\//.test(res.text));
    const call = a => rpc('tools/call', { name: 'rs_pdf', arguments: a }); for (const a of [{ title: 'x' }, { content: 'x' }, { title: 'x', items: ['nope'] }, { title: 'x', items: ['sadhana:zzzz'] }, { title: 'x', content: 'ක'.repeat(60001) }]) assert(call(a).isError, JSON.stringify(a).slice(0, 50));
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 760, height: 700 }, deviceScaleFactor: 2, serviceWorkers: 'block' }), errs = []; p.setDefaultTimeout(30000); p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8123/privacy.html');
    // Claude මෙන්: sandbox iframe, බාහිර origin නැති, CSP සහිත
    const csp = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' ${res._meta.ui.csp.resourceDomains.join(' ')}; font-src ${res._meta.ui.csp.resourceDomains.join(' ')}; img-src data: blob:">`;
    const show = (args, result, caps, theme) => p.evaluate(([html, args, result, caps, theme]) => {
        document.body.innerHTML = ''; document.body.style.background = theme === 'dark' ? '#262624' : '#FAF9F5'; const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.style.cssText = 'width:100%;border:0;height:60px'; window.got = []; if (window.lis) window.removeEventListener('message', window.lis);
        window.lis = e => { const m = e.data; if (e.source !== f.contentWindow || m.jsonrpc !== '2.0') return; const send = x => f.contentWindow.postMessage(Object.assign({ jsonrpc: '2.0' }, x), '*'); window.got.push(m);
            if (m.method === 'ui/initialize') send({ id: m.id, result: { protocolVersion: '2026-01-26', hostInfo: { name: 't', version: '1' }, hostCapabilities: caps, hostContext: { theme } } });
            else if (m.method === 'ui/notifications/initialized') { send({ method: 'ui/notifications/tool-input', params: { arguments: args } }); send({ method: 'ui/notifications/tool-result', params: result }); }
            else if (m.method === 'ui/notifications/size-changed') f.style.height = m.params.height + 'px'; else if (m.id !== undefined) send({ id: m.id, result: {} }); };
        window.addEventListener('message', window.lis); f.srcdoc = html; document.body.appendChild(f);
    }, [res.text.replace('<head>', '<head>' + csp), args, result, caps, theme]);
    const fr = p.frameLocator('iframe'), ready = async () => { await p.waitForFunction(() => window.got.length > 2); await fr.locator('#go:not([disabled])').waitFor(); };
    const run = async (args, name, n) => { await show(args, call(args), { downloadFile: {} }, n % 2 ? 'dark' : 'light'); await ready(); await fr.locator('#go').click(); await p.waitForFunction(() => window.got.some(m => m.method === 'ui/download-file')); const r = await p.evaluate(() => window.got.find(m => m.method === 'ui/download-file').params.contents[0].resource), buf = Buffer.from(r.blob, 'base64'); assert.strictEqual(r.uri, 'file:///' + name); assert(buf.slice(0, 5).toString() === '%PDF-' && buf.length > 40000); if (D) { fs.writeFileSync(`${D}/p${n}.pdf`, buf); await p.screenshot({ path: `${D}/card${n}.png` }); } return +buf.toString('latin1').match(/\/Count (\d+)/)[1]; };
    assert.strictEqual(await run({ title: 'අප්පමාද ගාථාව', subtitle: 'ධම්මපදය 21', content: MD }, 'අප්පමාද ගාථාව.pdf', 0), 1);
    assert((await run({ title: 'සරා සරෙ ලොපං / පුරිසෙන', items: ['sutta:13', 'pada:01b_pullinga_sadhana:1', 'sadhana:purisena', 'book:palibhasavatarana-1:5'] }, 'සරා සරෙ ලොපං පුරිසෙන.pdf', 1)) > 3);
    const a = call({ title: 'x', items: ['sutta:13', 'sadhana:purisena', 'book:palibhasavatarana-1:5'] }).structuredContent.app; assert(!/id: |form ලෙස|පිළිතුරේ පොතේ/.test(a) && a.includes('පුරිසෙන'));
    assert.strictEqual(a.split('\nඅජ්ජුපොසථො\n  1.').length, 2);
    // බාගැනීම නොදෙන ඇප්: වෙබ් අඩවියේ pdf.html, පාඨය # කොටසේ (සේවාදායකයට නොයයි)
    const args = { title: 'අප්පමාද ගාථාව', content: MD }; await show(args, call(args), {}, 'light'); await ready(); await fr.locator('#go').click(); await p.waitForFunction(() => window.got.some(m => m.method === 'ui/open-link'));
    const url = await p.evaluate(() => window.got.find(m => m.method === 'ui/open-link').params.url); assert(url.startsWith('https://rupasiddhi.github.io/R-S/pdf.html#') && url.length < 4000, url.length);
    await p.goto(url.replace('https://rupasiddhi.github.io/R-S', 'http://localhost:8123')); await p.locator('#go:not([disabled])').waitFor(); const d = p.waitForEvent('download'); await p.locator('#go').click(); assert(['අප්පමාද ගාථාව.pdf', 'download'].includes((await d).suggestedFilename()));   // 'download': UTF-8 නොවන locale එකකදී Chromium
    assert(await p.evaluate(() => { const l = PdfMd.blocks('| a | b |\n|---|---|\n| 1 |\n\n---\n<script>x</script>'); return l.length === 2 && l[0].t === 'cols' && l[0].rows.length === 1; }));
    assert(await p.evaluate(() => { const l = PdfMd.blocks('ලොකග්ගපුග්ගලො\n  1. ලොක් - ~අ~ + අග්ග — සරා සරෙ ලොපං.\n  = ලොකග්ගපුග්ගලො'); return l.map(x => x.t).join() === 'sub,li,p' && l[1].runs[1][1] === 'x'; }));
    {   // සබැඳියක් නැති pdf.html: අලවන ලද AI පිළිතුර → PDF (ChatGPT හි කාඩ්පත නොපෙනෙන විට)
        await p.setViewportSize({ width: 390, height: 800 }); await p.goto('about:blank'); await p.goto('http://localhost:8123/pdf.html'); await p.locator('#pf').waitFor(); if (D) await p.screenshot({ path: `${D}/paste.png` });
        await p.fill('#px', process.env.RS_MD ? fs.readFileSync(process.env.RS_MD, 'utf8') : MD); await p.click('#pf button'); await p.locator('#go:not([disabled])').waitFor(); assert.strictEqual(await p.textContent('#t'), process.env.RS_MD ? 'කම්මධාරය සමාසය' : 'අප්පමාද ගාථාව');
        const dl = p.waitForEvent('download'); await p.click('#go'); const f = await (await dl).path(); assert(fs.readFileSync(f).subarray(0, 5).toString() === '%PDF-'); if (D) { fs.copyFileSync(f, `${D}/pasted.pdf`); await p.screenshot({ path: `${D}/paste2.png`, fullPage: true }); }
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    assert.deepStrictEqual(errs.filter(x => !/service ?worker/i.test(x)), []); await b.close(); console.log('✓ rs_pdf කාඩ්පත හා PDF');
})().catch(e => { console.error(e); process.exit(1); });
