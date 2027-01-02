// පොත්ගුල: ලැයිස්තුව, කියවනය, සෙවීම, සූත්‍ර පිටුව, පද විග්‍රහය, ආපසු බොත්තම. ධාවනය: python3 -m http.server 8123  →  node tests/pothgula.browser.js [රූප ෆෝල්ඩරය]
const { chromium } = require('playwright'), assert = require('assert'), D = process.argv[2];
(async () => {
    const b = await chromium.launch(), errs = [];
    const open = async (w, dark) => { const p = await b.newPage({ viewport: { width: w, height: 900 }, serviceWorkers: 'block' }); p.setDefaultTimeout(20000); p.on('pageerror', e => errs.push(e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.addInitScript(() => { try { if (!localStorage.rsLang) localStorage.rsLang = 'si'; } catch (e) { /* භාෂාව තේරීම */ } }); await p.goto('http://localhost:8123/index.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.showPothgula && window.AppState); if (dark) await p.evaluate(() => document.documentElement.classList.add('night-mode')); return p; };
    const shot = async (p, n) => { if (D) { await p.waitForTimeout(150); await p.screenshot({ path: `${D}/${n}.png` }); } }, fits = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), V = '#viewPothgulaPanel ';
    await Promise.all([[400, 0], [1200, 1]].map(async ([w, dark]) => {
        const p = await open(w, dark); await p.evaluate(() => showPothgula()); await p.waitForSelector(V + '.pg-folder'); assert.strictEqual(await p.locator(V + '.pg-folder').count(), 9); assert.strictEqual(await p.locator(V + '.pg-book').count(), 53); await p.click(V + '[data-f="bal"] summary'); assert(await fits(p)); await shot(p, 'home' + w);
        await p.click(V + '[data-b="tatvadipika"]'); await p.waitForSelector(V + '.pg-toc'); await shot(p, 'toc' + w); await p.click(V + '.pg-toc button:nth-child(15)'); await p.waitForSelector(V + '.pg-read'); assert(await fits(p)); await shot(p, 'read' + w);
        await p.goBack(); await p.waitForSelector(V + '.pg-toc'); await p.goBack(); await p.waitForSelector(V + '.pg-book');
        await p.fill('#pgQ', 'sarā sare lopaṃ'); await p.press('#pgQ', 'Enter'); await p.waitForSelector(V + '.pg-hits button'); assert(await p.locator(V + '.pg-hits mark').count() > 2); await shot(p, 'hits' + w); await p.click(V + '.pg-hits button'); await p.waitForSelector(V + '.pg-at');
        await p.evaluate(() => showPothgula({ b: 'sinhala-sabdavaliya', s: 6 })); await p.waitForSelector(V + '.pg-tbl'); assert(await fits(p)); await shot(p, 'tbl' + w);
        await p.evaluate(() => showPothgula({ b: 'abhidhana-suci' })); await p.waitForSelector(V + '.pg-tiles'); await shot(p, 'dict' + w);
        // සූත්‍ර පිටුව
        await p.evaluate(() => navigateToSutta('1_sandhi', Object.keys(SuttaDatabase).find(k => !/_sadhana$/.test(k) && SuttaDatabase[k].some(s => s.sutta_number === 13)), 13)); await p.waitForSelector('#pgSutta details'); assert.strictEqual(await p.locator('#pgSutta details').count(), 4); assert(!await p.locator('#viewPothgulaPanel').isVisible());
        for (let i = 0; i < 4; i++) { await p.locator('#pgSutta summary').nth(i).click(); await p.locator('#pgSutta details').nth(i).locator('.pg-src').waitFor(); } await p.locator('#pgSutta').scrollIntoViewIfNeeded(); assert(await fits(p)); await shot(p, 'sutta' + w);
        await p.locator('#pgSutta .pv-open').first().click(); await p.waitForSelector(V + '.pg-read');
        // පද විග්‍රහය
        for (const [q, t] of [['බුද්ධො', 'අභිධානප්පදීපිකාසූචිය'], ['පන', 'නිපාතරතනාකරය']]) { await p.evaluate(x => showPadaVigraha(x), q); await p.waitForFunction(x => { const e = document.getElementById('padaPg'); return e && e.textContent.includes(x); }, t); assert(!/undefined|\*\*/.test(await p.locator('#padaPg').textContent())); assert(await fits(p)); await p.evaluate(() => document.getElementById('padaPg').scrollIntoView()); await shot(p, 'pada' + (q === 'පන' ? 'n' : '') + w); }
        await p.locator('#padaPg [data-act="pgopen"]').first().click(); await p.waitForSelector(V + '.pg-read'); await p.close();
    }));
    await b.close(); assert.deepStrictEqual(errs, []); console.log('pothgula browser: OK');
})().catch(e => { console.error(e); process.exit(1); });
