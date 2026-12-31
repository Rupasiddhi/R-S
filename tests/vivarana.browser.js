// පද විග්‍රහයේ අටුවා-ටීකා අර්ථය මුලින්, DPD අවසානයට. ධාවනය: python3 -m http.server 8123  →  node tests/vivarana.browser.js [රූප ෆෝල්ඩරය]
const { chromium } = require('playwright'), assert = require('assert'), D = process.argv[2];
(async () => {
    const b = await chromium.launch(), errs = [];
    await Promise.all([['මිච්ඡාසති', 400], ['micchāvimutti', 1100], ['buddho', 400], ['dhammaṃ', 400]].map(async ([q, w], i) => {
        const p = await b.newPage({ viewport: { width: w, height: 900 }, serviceWorkers: 'block', acceptDownloads: true }); p.setDefaultTimeout(40000); p.on('pageerror', e => errs.push(q + e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
        await p.addInitScript(() => { try { if (!localStorage.rsLang) localStorage.rsLang = 'si'; } catch (e) { /* භාෂාව තේරීම */ } }); await p.goto('http://localhost:8123/index.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.showPadaVigraha && window.AppState); await p.evaluate(x => showPadaVigraha(x), q);
        await p.waitForFunction(() => { const e = document.querySelector('#padaSum .pv-q cite'); return e && / · /.test(e.textContent) && !document.querySelector('#padaSum').textContent.includes('⏳'); }); await p.waitForTimeout(2500);
        const t = await p.locator('#padaSum').innerText(), at = t.indexOf('අට්ඨකථා'), dp = t.lastIndexOf('Digital Pāḷi'); assert(at >= 0 && at < 80 && (dp < 0 || dp > at), q); if (dp > 0) assert(!/<cite>|පාලි-සිංහල|AI/.test(t.slice(dp)), t); if (!i) assert(t.includes('සතියට විරුද්ධව'));
        assert(await p.evaluate(() => { const c = [...document.querySelectorAll('.pv-card h3')].map(x => x.textContent), a = c.findIndex(x => /DPD/.test(x)), s = c.findIndex(x => /අභිධානප්පදීපිකා|සද්දනීති|ධාතු/.test(x)); return (PadaEngine.dpdMeanings ? a > 0 && a > s : a < 0 && !/DPD අර්ථ|Digital Pāḷi Dictionary \(DPD\)/.test(document.querySelector('#padaResult').innerText)) && document.documentElement.scrollWidth <= innerWidth + 1; }), q);
        if (D) { for (const [id, n] of [['padaSum', 's'], ['padaPick', 'k']]) { const e = p.locator('#' + id); if (await e.count() && await e.innerText()) await e.screenshot({ path: `${D}/v${i}${n}.png` }); }
            if (!i) { const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'PDF බාගන්න' }).first().click()]); await d.saveAs(D + '/viv.pdf'); } }
        await p.close();
    }));
    await b.close(); assert.deepStrictEqual(errs, []); console.log('vivarana browser: OK');
})().catch(e => { console.error(e); process.exit(1); });
