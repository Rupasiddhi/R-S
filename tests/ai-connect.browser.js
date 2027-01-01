// "Antigravity වලට සම්බන්ධ කරන්න" බොත්තම හා connect.html මාර්ගෝපදේශය (සිංහල / English). පිටතට කිසිවක් නොයවයි.
// ධාවනය: python3 -m http.server 8123  →  node tests/ai-connect.browser.js [රූප ෆෝල්ඩරය]
const { chromium } = require('playwright'), assert = require('assert'), D = process.argv[2], SI = /[\u0d80-\u0dff]/, MCP = 'https://rupasiddhi.vercel.app/api/mcp';
(async () => {
    const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1000, height: 1100 }, serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(), errs = []; p.setDefaultTimeout(30000); p.on('pageerror', e => errs.push(e.message));
    await c.route(/^https?:\/\/(?!localhost)/, r => r.abort());
    const B = 'http://localhost:8123/', clip = () => p.evaluate(() => navigator.clipboard.readText()), shot = async (n, s) => { if (D) await (s ? p.locator(s) : p).screenshot({ path: `${D}/${n}.png` }); };
    const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), has = (s, t) => p.waitForFunction(([s, t]) => document.querySelector(s).textContent.includes(t), [s, t]);
    // උපදෙසේ ඇති JSON කොටස Antigravity ආකෘතියට නිවැරදිද
    const check = (t, si) => { const j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); assert.deepStrictEqual(j, { mcpServers: { rupasiddhi: { serverUrl: MCP } } }); assert(t.includes('~/.gemini/config/mcp_config.json')); assert.strictEqual(SI.test(t), si); };
    await p.addInitScript(() => { try { if (!localStorage.rsLang) localStorage.rsLang = 'si'; } catch (e) { /* භාෂාව */ } });
    // 1. සැකසුම්: සිංහල. බොත්තමෙන් පිටපත් වීම පමණයි; අලුත් පිටුවක් හෝ පිවිසීමක් නැත
    await p.goto(B + 'index.html'); await p.waitForFunction(() => window.AppState && window.RSConnect);
    await p.locator('#btnSettings').click(); await p.locator('#settingsAi summary').click(); assert.strictEqual(await p.locator('#settingsAiAnti').innerText(), 'Antigravity වලට සම්බන්ධ කරන්න'); assert.strictEqual(await p.locator('#settingsAiGuide').getAttribute('href'), 'connect.html');
    const pages = c.pages().length; await p.locator('#settingsAiAnti').click(); await has('#settingsAiAntiMsg', '✓'); check(await clip(), true); assert.strictEqual(c.pages().length, pages); assert.strictEqual(await p.locator('#settingsAiAntiText').isVisible(), false); await shot('A-si', '#settingsAi');
    // ප්‍රශ්නයක් අසන්න: සැකසුම්වලින් කොටස විවෘත වේ; හිස් ප්‍රශ්නයට සබැඳියක් නැත; ලියූ විට ChatGPT හා Claude සබැඳිවල ප්‍රශ්නය ඇත
    await p.locator('#settingsAiQ').click(); await p.waitForSelector('#rsAskQ'); assert.strictEqual(await p.locator('[data-rsask][href]').count(), 0); await p.locator('[data-rsready]').first().click();
    for (const w of ['gpt', 'claude']) assert(new URL(await p.locator(`[data-rsask=${w}]`).getAttribute('href')).searchParams.get('q').endsWith(await p.locator('#rsAskQ').inputValue())); await shot('Q-si', '#rsAsk'); await p.locator('#btnSettings').click();
    // 2. ඉංග්‍රීසි
    await p.locator('#settingsLang [data-setlang=en]').click(); assert(!/✓/.test(await p.locator('#settingsAiAntiMsg').innerText())); await p.locator('#settingsAiAnti').click(); await has('#settingsAiAntiMsg', '✓ Instruction copied'); check(await clip(), false);
    const t = await p.locator('#settingsAi').innerText(); assert(!SI.test(t), t); await shot('A-en', '#settingsAi');
    // 3. පිටපත් කළ නොහැකි නම් අතින් ගැනීමට පෙන්වයි
    await p.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('x')); document.execCommand = () => false; }); await p.locator('#settingsAiAnti').click(); await p.waitForSelector('#settingsAiAntiText', { state: 'visible' }); check(await p.locator('#settingsAiAntiText').inputValue(), false); assert(!/✓/.test(await p.locator('#settingsAiAntiMsg').innerText()));
    // 4. මාර්ගෝපදේශය: ඇප් එකේ භාෂාව, මාරු කිරීම, පිටපත් කිරීම
    await p.goto(B + 'connect.html'); assert(await p.locator('#en').isVisible() && !(await p.locator('#si').isVisible())); await shot('C-en');
    for (const l of ['en', 'si']) {
        await p.locator(`[data-l=${l}]`).click(); assert.deepStrictEqual(await p.locator('section:visible').evaluateAll(x => x.map(e => e.id)), [l]);
        for (const s of ['antigravity', 'claude', 'chatgpt']) { await p.locator(`#${l} .pick a[href="#${l}-${s}"]`).click(); assert(await p.locator(`#${l}-${s}`).isVisible()); }
        await p.locator(`#${l} [data-copy=prompt]`).click(); await has(`#${l} [data-copy=prompt]`, '✓'); check(await clip(), l === 'si'); assert.strictEqual(await p.locator(`#${l} [data-prompt]`).textContent(), await clip());
        await p.locator(`#${l} [data-copy=ask]`).click(); await has(`#${l} [data-copy=ask]`, '✓'); assert(/rs_translate/.test(await clip()) && SI.test(await clip()) === (l === 'si')); assert.strictEqual(await p.locator(`#${l} [data-ask]`).textContent(), await clip());
        await p.locator(`#${l} [data-copy=question]`).click(); await has(`#${l} [data-copy=question]`, '✓'); assert(/^@Rupasiddhi /.test(await clip()) && SI.test(await clip()) === (l === 'si')); assert.strictEqual(await p.locator(`#${l} [data-question]`).textContent(), await clip());
        await p.locator(`#${l} [data-copy=url]`).click(); await has(`#${l} [data-copy=url]`, '✓'); assert.strictEqual(await clip(), MCP);
    }
    assert(!/vercel\.app\/mcp|app%2Fmcp/.test(await p.content()));
    await p.goto(B + 'connect.html#en-chatgpt'); await p.reload(); assert(await p.locator('#en-chatgpt').isVisible()); assert(!SI.test(await p.locator('#en').innerText()));
    await p.goto(B + 'connect.html#si'); await p.reload(); await shot('C-si');
    await p.setViewportSize({ width: 360, height: 900 }); assert(await fits(), 'si 360'); await shot('C-m'); await p.locator('[data-l=en]').click(); assert(await fits(), 'en 360');
    assert.deepStrictEqual(errs, []); await b.close(); console.log('AI සම්බන්ධතා මාර්ගෝපදේශය හා Antigravity බොත්තම නිවැරදියි.');
})().catch(e => { console.error(e); process.exit(1); });
