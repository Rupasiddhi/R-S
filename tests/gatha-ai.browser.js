// ගාථා පිටුවේ AI පරිවර්තනය (පද විග්‍රහයේ ආකෘතියම) හා PDF. AI සේවයට නොයවයි — පිළිතුර අනුකරණයකි.
// ධාවනය: python3 -m http.server 8123  →  node tests/gatha-ai.browser.js [රූප ෆෝල්ඩරය]
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), D = process.argv[2], OUT = D || require('os').tmpdir();
const Q = 'න හි වෙරෙන වෙරානි, සම්මන්තීධ කුදාචනං; අවෙරෙන ච සම්මන්ති, එස ධම්මො සනන්තනො';
const A = '## සන්නය\n**ඉධ**, මේ ලෝකයෙහි; **වෙරානි**, වෛරයෝ; **වෙරෙන**, වෛරයෙන්; **කුදාචනං**, කිසි කලෙකත්; **න හි සම්මන්ති**, නොසන්සිඳෙත්.\n## පරිවර්තනය\nමේ ලෝකයෙහි වෛරයෙන් වෛරය කිසි කලෙකත් නොසන්සිඳේ.\n# වාක්‍යය 1\n## පදච්ඡේදය\nන හි වෙරෙන වෙරානි සම්මන්ති ඉධ කුදාචනං\n## පද සම්බන්ධය\n| පදය | අර්ථය | සම්බන්ධය | ව්‍යාකරණය |\n|---|---|---|---|\n| වෙරානි | වෛරයෝ | උක්ත කර්තෘ | නපුං. පඨමා බහු. |\n## අන්වය\n[ඉධ] [වෙරානි] [වෙරෙන] [කුදාචනං] [න හි සම්මන්ති]\n## සටහන්\nනැත\n';
(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 420, height: 900 }, serviceWorkers: 'block', acceptDownloads: true }), errs = [], sent = []; p.setDefaultTimeout(30000); p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { localStorage.setItem('rsAiKey:gemini', 'AIzaTEST'); const w = setInterval(() => { if (window.PadaPdf && !PadaPdf.__t) { const f = PadaPdf.build; PadaPdf.__t = 1; PadaPdf.build = m => { window.__m = m; return f(Object.assign(m, { onPages: c => { window.__pg = c.map(x => x.toDataURL('image/jpeg', .8)); } })); }; clearInterval(w); } }, 20); });
    await p.route('https://generativelanguage.googleapis.com/**', r => { sent.push(r.request().postData()); r.fulfill({ contentType: 'text/event-stream', headers: { 'access-control-allow-origin': '*' }, body: `data: ${JSON.stringify({ event_type: 'step.delta', delta: { type: 'text', text: A } })}\n\ndata: ${JSON.stringify({ event_type: 'interaction.completed', interaction: { status: 'completed', usage: {} } })}\n\n` }); });
    await p.addInitScript(() => { try { if (!localStorage.rsLang) localStorage.rsLang = 'si'; } catch (e) { /* භාෂාව තේරීම */ } }); await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.showVutta && window.PadaPdf && PadaPdf.__t);
    const pdf = async n => { const d = p.waitForEvent('download'); await p.locator('[data-vtpdf=dl]').click(); const x = await d; await x.saveAs(`${OUT}/${n}.pdf`); assert(fs.readFileSync(`${OUT}/${n}.pdf`).subarray(0, 5).toString() === '%PDF-'); await p.waitForFunction(() => !document.querySelector('[data-vtpdf=dl]').disabled); return p.evaluate(() => JSON.stringify(window.__m.blocks)); };
    await p.evaluate(q => showVutta(q), Q); await p.waitForSelector('#vkAi .ai-want');
    // AI නැතිවද PDF: වුත්තය, පද, ජයන්ති පරිවර්තනය
    let m = await pdf('gatha-1'); for (const x of ['පථ්‍යාවත්තං', '∪', 'යතිය', 'පද විග්‍රහය (ග්‍රන්ථ අනුව)', 'බුද්ධ ජයන්ති පරිවර්තනය', 'වුත්තෝදය']) assert(m.includes(x), x); assert(!m.includes('AI පරිවර්තනය') && !/undefined|\[object/.test(m));
    await p.locator('[data-ai=go]').click(); await p.waitForFunction(() => document.querySelector('#aiOut .ai-out') && !document.querySelector('.ai-wait'));
    assert.deepStrictEqual(await p.locator('#aiOut .ai-sec > h4').allInnerTexts(), ['සන්නය', 'පරිවර්තනය', 'පදච්ඡේදය', 'පද සම්බන්ධය', 'අන්වය', 'සටහන්']); assert(sent.length === 1 && /buddha_jayanti_translation/.test(sent[0]) && /<commentary>/.test(sent[0]));
    m = await pdf('gatha-2'); for (const x of ['AI පරිවර්තනය', 'උක්ත කර්තෘ', 'වෛරය කිසි කලෙකත් නොසන්සිඳේ', '"t":"anvaya"']) assert(m.includes(x), x);
    if (D) { (await p.evaluate(() => window.__pg)).forEach((u, i) => fs.writeFileSync(`${D}/gp${i + 1}.jpg`, Buffer.from(u.split(',')[1], 'base64'))); await p.locator('#vkAi').screenshot({ path: D + '/g-ai.png' }); await p.locator('#vtPdf').screenshot({ path: D + '/g-pdf.png' }); }
    // තේරීම් නැති කළ විට; පෙර පිළිතුර වාක්‍ය පිටුවේද, ආපසු පැමිණි විටද රැඳේ
    for (const k of ['gv', 'gw', 'gb']) await p.locator(`[data-pdfopt=${k}]`).uncheck(); m = await pdf('gatha-3'); assert(!m.includes('∪') && !m.includes('පද විග්‍රහය"') && m.includes('AI පරිවර්තනය'));
    const ask = async () => new URL(await p.locator('[data-vk=claude]').getAttribute('href')).searchParams.get('q'); assert(/rs_gatha/.test(await ask()));
    await p.evaluate(q => showVakya(q), Q); await p.waitForSelector('#vakyaForm'); assert((await p.locator('#aiOut .ai-sec').count()) > 4 && /rs_translate/.test(await ask())); await p.goBack(); await p.waitForSelector('#vtPdf'); assert((await p.locator('#aiOut .ai-sec').count()) > 4 && sent.length === 1);
    // වෙනත් ගාථාවක්: පරණ පිළිතුර නොපෙන්වයි
    await p.evaluate(() => showVutta('අප්පමාදො අමතපදං, පමාදො මච්චුනො පදං; අප්පමත්තා න මීයන්ති, යෙ පමත්තා යථා මතා')); await p.waitForSelector('#vkAi'); assert.strictEqual(await p.locator('#aiOut .ai-sec').count(), 0);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); assert.deepStrictEqual(errs, []); await b.close(); console.log('✓ ගාථා පිටුවේ AI පරිවර්තනය හා PDF');
})().catch(e => { console.error(e); process.exit(1); });
