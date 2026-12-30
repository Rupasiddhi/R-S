// AI පරිවර්තනය: ලබාගන්නා දේ තේරීම (සම්පූර්ණ / සන්නය + තේරුම / තේරුම / සන්නය). AI සේවයට නොයවයි — පිළිතුර අනුකරණයකි.
// ධාවනය: python3 -m http.server 8123  →  node tests/ai-want.browser.js [රූප ෆෝල්ඩරය]
const { chromium } = require('playwright'), assert = require('assert'), D = process.argv[2];
const SN = '## සන්නය\n**භික්ඛූ**, භික්ෂූහු; **භගවතො**, භාග්‍යවතුන් වහන්සේට; **වදිංසු**, පැවසූහ.\n', TR = '## පරිවර්තනය\nභික්ෂූහු භාග්‍යවතුන් වහන්සේට පැවසූහ.\n', AN = '## පදච්ඡේදය\nභික්ඛූ භගවතො වදිංසු\n## පද සම්බන්ධය\n| පදය | අර්ථය | සම්බන්ධය | ව්‍යාකරණය |\n|---|---|---|---|\n| භික්ඛූ | භික්ෂූහු | උක්ත කර්තෘ | පු. |\n## අන්වය\n[භික්ඛූ] [භගවතො] [වදිංසු]\n## සටහන්\nනැත\n';
(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 1100 }, serviceWorkers: 'block', acceptDownloads: true }), sent = []; p.setDefaultTimeout(20000); p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
    await p.addInitScript(() => { localStorage.setItem('rsAiKey:gemini', 'AIzaTEST'); });
    await p.route('https://generativelanguage.googleapis.com/**', r => {
        const s = JSON.parse(r.request().postData()).system_instruction, only = s.split('# Output for this request')[1] || ''; sent.push(only);
        const sn = /\n## සන්නය/.test(only), tr = /\n## පරිවර්තනය/.test(only), text = !only ? SN + TR + AN : (sn ? SN : '') + (tr ? TR : '');
        r.fulfill({ contentType: 'text/event-stream', headers: { 'access-control-allow-origin': '*' }, body: `data: ${JSON.stringify({ event_type: 'step.delta', delta: { type: 'text', text } })}\n\ndata: ${JSON.stringify({ event_type: 'interaction.completed', interaction: { status: 'completed', usage: {} } })}\n\n` });
    });
    await p.addInitScript(() => { try { if (!localStorage.rsLang) localStorage.rsLang = 'si'; } catch (e) { /* භාෂාව තේරීම */ } }); await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.showVakya);
    const open = async () => { await p.evaluate(() => showVakya('භික්ඛූ භගවතො වදිංසු')); await p.waitForSelector('.ai-want'); }, pick = w => p.locator(`.ai-want input[value=${w}]`).check(), heads = () => p.locator('#aiOut .ai-sec > h4').allInnerTexts(), run = async () => { const n = sent.length; await p.locator('[data-ai=go]').click(); await p.waitForFunction(() => !document.querySelector('.ai-wait') && document.querySelector('.ai-out')); assert.strictEqual(sent.length, n + 1); };
    await p.evaluate(() => localStorage.setItem('rsAiModel', 'gemini-3.8-flash'));   // ඉවත් කළ මොඩලයක් තේරී තිබුණත් හොඳම එකට මාරු වේ
    await open(); assert.deepStrictEqual(await p.locator('#aiModel option').evaluateAll(l => l.map(x => x.value)), ['gemini-helium', 'gemini-4-hydrogen', 'gemini-4-carbon']); assert.strictEqual(await p.locator('#aiModel').inputValue(), 'gemini-helium');
    assert.strictEqual(await p.locator('.ai-want input:checked').getAttribute('value'), 'all');
    await pick('tr'); await run(); assert.deepStrictEqual(await heads(), ['පරිවර්තනය']); assert(/## පරිවර්තනය/.test(sent[0]) && !/\n## සන්නය/.test(sent[0]));
    if (D) await p.locator('#vkAi').screenshot({ path: D + '/W-tr.png' });
    await pick('sn'); assert.deepStrictEqual(await heads(), ['පරිවර්තනය']); assert(/නැවත ලබාගන්න/.test(await p.locator('#vkAi').innerText()));   // නැති කොටසක්: පෙර පිළිතුර රැඳේ
    await run(); assert.deepStrictEqual(await heads(), ['සන්නය']); assert(!/⚠️ ස්වයංක්‍රීය/.test(await p.locator('#aiOut').innerText()));
    await pick('all'); await run(); assert.strictEqual(sent[2], ''); assert.deepStrictEqual(await heads(), ['සන්නය', 'පරිවර්තනය', 'පදච්ඡේදය', 'පද සම්බන්ධය', 'අන්වය', 'සටහන්']);
    for (const [w, h] of [['tr', ['පරිවර්තනය']], ['sn', ['සන්නය']], ['both', ['සන්නය', 'පරිවර්තනය']]]) { await pick(w); assert.deepStrictEqual(await heads(), h); } assert.strictEqual(sent.length, 3);   // සම්පූර්ණ පිළිතුරකින් තේරීමට නව ඉල්ලීමක් නැත
    await pick('tr'); const d = p.waitForEvent('download'); await p.locator('[data-vk=pdfdl]').click(); await (await d).saveAs((D || require('os').tmpdir()) + '/ai-want.pdf');
    await p.reload(); await p.waitForFunction(() => window.showVakya); await open(); assert.strictEqual(await p.locator('.ai-want input:checked').getAttribute('value'), 'tr');
    if (D) { await p.setViewportSize({ width: 390, height: 900 }); await p.locator('#vkAi').screenshot({ path: D + '/W-m.png' }); }
    // Claude ගිණුමෙන්: සබැඳිය තේරීමට අනුව; යතුරක් නැතත් පෙනේ; දිගු පාඨයක් URL එකට නොදමයි
    const ask = async () => new URL(await p.locator('[data-vk=claude]').getAttribute('href')).searchParams.get('q');
    await pick('sn'); assert(/want: sannaya/.test(await ask()) && /භික්ඛූ භගවතො වදිංසු$/.test(await ask()));
    await p.evaluate(() => localStorage.clear()); await p.addInitScript(() => localStorage.removeItem('rsAiKey:gemini')); await p.reload(); await p.waitForFunction(() => window.showVakya); await open();
    await pick('tr'); assert(/want: translation/.test(await ask())); assert(await p.locator('[data-vk=claude]').isVisible());
    if (D) await p.locator('#vkAi').screenshot({ path: D + '/W-claude.png' });
    await p.evaluate(() => showVakya('භික්ඛූ භගවතො වදිංසු. '.repeat(60))); await p.waitForFunction(() => document.querySelector('[data-vk=claude]') && !document.querySelector('[data-vk=claude]').href.includes('?q='));
    await b.close(); console.log('AI තේරීම් පරීක්ෂණ සමත් ✔');
})().catch(e => { console.log(e.message); process.exit(1); });
