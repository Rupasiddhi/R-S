// අරුත ශබ්දකෝෂය පිටුව. ධාවනය: python3 -m http.server 8123  →  node tests/aruta.browser.js [රූප ෆෝල්ඩරය]
const { chromium } = require('playwright'), assert = require('assert'), D = process.argv[2], V = '#viewArutaPanel ';
(async () => {
    const b = await chromium.launch(), errs = [], p = await b.newPage({ viewport: { width: 400, height: 900 }, serviceWorkers: 'block' }); p.setDefaultTimeout(20000); p.on('pageerror', e => errs.push(e.message));
    await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.addInitScript(() => localStorage.setItem('rsLang', 'si')); await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.showAruta && window.AppState && window.showPothgula);
    const shot = async n => { if (D) await p.screenshot({ path: `${D}/${n}.png` }); }, fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), ask = async q => { await p.fill('#arQ', q); await p.press('#arQ', 'Enter'); await p.waitForSelector(V + '.ar-g'); }, txt = () => p.locator(V).innerText();
    await p.evaluate(() => document.getElementById('btnAruta').click()); await p.waitForSelector(V + '.ar-src'); await shot('ar-home');
    await ask('බුද්ධ'); let t = await txt(); for (const s of ['සංක්ෂිප්ත සිංහල ශබ්දකෝෂය', 'පාලි-සිංහල අකාරාදිය', 'පාලි-සිංහල ශබ්දකෝෂය']) assert(t.includes(s), s); assert(await p.locator(V + 'abbr[title]').count()); assert(await fits()); await shot('ar-si');
    await ask('dhamma'); assert((await txt()).includes('පාලි-සිංහල අකාරාදිය')); await ask('melt'); assert((await txt()).includes('ඉංග්‍රීසි-සිංහල')); await shot('ar-en');
    await p.locator(V + '.ar-near .ar-w').first().click(); await p.waitForSelector(V + '.ar-g'); await p.goBack(); await p.waitForFunction(() => (document.getElementById('arQ') || {}).value === 'melt');
    await ask('මිදුල'); await p.click(V + '[data-arin]'); await p.waitForSelector(V + '.ar-in'); assert((await txt()).includes('අංගණය'));
    await p.fill('#arQ', 'ක්ක්ක්'); await p.press('#arQ', 'Enter'); await p.waitForFunction(() => /ශීර්ෂ පදයක් ලෙස නැත/.test(document.getElementById('viewArutaPanel').innerText));
    await p.evaluate(() => showPothgula()); assert.strictEqual(await p.locator(V).isVisible(), false);
    await b.close(); assert.deepStrictEqual(errs, []); console.log('aruta browser: OK');
})().catch(e => { console.error(e); process.exit(1); });
