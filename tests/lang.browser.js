// භාෂාව තේරීම හා ඉංග්‍රීසි දර්ශනය. ධාවනය: python3 -m http.server 8123 → node tests/lang.browser.js [රූප ෆෝල්ඩරය]
const { chromium } = require('playwright'), assert = require('assert'), D = process.argv[2], SI = /[\u0d80-\u0dff]/;
(async () => {
    const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1100, height: 1000 }, serviceWorkers: 'block' }), p = await c.newPage(), errs = []; p.setDefaultTimeout(30000); p.on('pageerror', e => errs.push(e.message));
    await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
    const U = 'http://localhost:8123/index.html', txt = s => p.locator(s).first().innerText(), shot = async n => { if (D) await p.screenshot({ path: `${D}/${n}.png` }); }, ready = () => p.waitForFunction(() => window.showVutta && window.showPadaVigraha && window.AppState);
    // මූලාශ්‍රවල සිංහලය (lang="si") හැර ඉතිරි දෘශ්‍ය පෙළේ සිංහල අකුරු
    const left = s => p.evaluate(s => { const o = [], t = document.createTreeWalker(document.querySelector(s), 4); let n; while ((n = t.nextNode())) { const e = n.parentElement; if (/[\u0d80-\u0dff]/.test(n.data) && e.getClientRects().length && !e.closest('[lang=si],[lang=my],[data-noi18n],textarea')) o.push(n.data.trim()); } return o; }, s);
    // 1. පළමු පිවිසුම: තේරීම දෙන තෙක් ඇප් එක සැඟවී ඇත
    await p.goto(U); await p.waitForSelector('#langPick'); await shot('l0'); assert.strictEqual(await p.locator('#btnGatha').isVisible(), false); assert.strictEqual(await p.locator('#langPick button').count(), 2);
    await p.keyboard.press('Escape'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); assert(await p.evaluate(() => !!document.activeElement.closest('#langPick')), 'focus');
    await p.locator('#langPick [data-setlang=en]').click(); assert.strictEqual(await p.locator('#langPick').count(), 0); await ready(); assert(await p.locator('#btnGatha').isVisible());
    // 2. මුල් පිටුව හා සැකසුම් ඉංග්‍රීසියෙන්
    assert.strictEqual(await p.evaluate(() => document.documentElement.lang), 'en'); assert(/Verse analysis/.test(await txt('#btnGatha'))); await shot('l1'); await p.evaluate(() => document.querySelectorAll('#mainViewport details').forEach(d => { d.open = true; }));
    assert.deepStrictEqual(await left('#mainViewport'), []);
    await p.locator('#settingsWrapper button, .settings-wrapper button').first().click(); await p.waitForSelector('#settingsPanel', { state: 'visible' }); await shot('l2'); assert.deepStrictEqual((await left('#settingsPanel')).filter(x => x !== 'Language / භාෂාව'), []); await p.keyboard.press('Escape');
    // 3. තේරීම මතක තබා ගනී
    await p.reload(); await ready(); assert.strictEqual(await p.locator('#langPick').count(), 0);
    // 4. පද විග්‍රහය: ඉංග්‍රීසි අර්ථය මුලට, පාළිය රෝමානු අකුරින්, සිංහල මූලාශ්‍ර වසා
    await p.evaluate(() => showPadaVigraha('පුරිසො')); await p.waitForSelector('#padaSum .en-only .pv-sum'); await p.waitForFunction(() => !/⏳/.test(document.querySelector('#viewPadaPanel').innerText)); assert(/man/.test(await txt('#padaSum .en-only .pv-sum')));
    const w = await txt('#viewPadaPanel'); assert(/puriso/.test(w) && /nominative/i.test(w) && /liṅgatthe paṭhamā/.test(w)); assert((await left('#viewPadaPanel')).length < 4, JSON.stringify(await left('#viewPadaPanel')));
    assert.strictEqual(await p.locator('#padaSum .en-fold .pv-dsrc').first().isVisible(), false); await p.locator('#padaSum .en-foldb').click(); assert(SI.test(await txt('#padaSum .en-fold'))); await shot('l3');
    // PDF ආකෘතියද ඉංග්‍රීසියෙන්
    const m = await p.evaluate(async () => { let m; const f = I18n.pdf; Object.assign(window, { __m: 0 }); I18n.pdf = x => (window.__m = f(x)); document.querySelector('[data-act=pdfdl]').click(); while (!window.__m) await new Promise(r => setTimeout(r, 100)); m = window.__m; I18n.pdf = f; return JSON.stringify([m.title, m.footer, m.blocks.filter(b => b.t === 'cover' || b.t === 'pali' || b.t === 'hero' || b.t === 'result')]); }); assert(!SI.test(m), m); assert(/puriso/.test(m) && /man/.test(m));
    // 5. ගාථා විග්‍රහය හා බන්ධනය
    await p.evaluate(() => showVutta('න හි වෙරෙන වෙරානි, සම්මන්තීධ කුදාචනං; අවෙරෙන ච සම්මන්ති, එස ධම්මො සනන්තනො')); await p.waitForSelector('.vt-w'); assert.strictEqual(await txt('.vt-name'), 'pathyāvattaṃ'); assert(/usual form of the eight-syllable verse/.test(await txt('#viewPadaPanel'))); assert(/hatred|enmity/i.test(await txt('#vtWords'))); await shot('l4');
    const g = await p.evaluate(async () => { const f = I18n.pdf; window.__g = 0; I18n.pdf = x => (window.__g = f(x)); document.querySelector('[data-vtpdf=dl]').click(); while (!window.__g) await new Promise(r => setTimeout(r, 100)); I18n.pdf = f; return JSON.stringify(window.__g.blocks); }); assert(/usual form of the eight-syllable verse/.test(g) && !/පදාර්ථ|අකුරු/.test(g));
    await p.locator('[data-vttab=co]').click(); await p.waitForSelector('#vtL0'); await p.locator('#vtL0').fill('na hi verena verāni'); assert(/✓ The line is correct/.test(await txt('#vtLive0'))); assert.deepStrictEqual(await left('#viewPadaPanel'), []); await shot('l5');
    assert(/Language of this answer: English/.test(await p.evaluate(() => PaliPrompt.systemFor('all'))));
    // 6. සිංහලයට ආපසු: සියල්ල එසේම
    await p.locator('#btnLang').click(); assert(/ගාථා විග්‍ර/.test((await txt('#btnGatha')))); assert(/පාදය නිවැරදියි/.test(await txt('#vtLive0'))); assert(!/Language of this answer/.test(await p.evaluate(() => PaliPrompt.systemFor('all'))));
    await p.evaluate(() => showPadaVigraha('පුරිසො')); await p.waitForSelector('#padaSum .en-fold .pv-dsrc'); assert.strictEqual(await p.locator('#padaSum .en-only').first().isVisible(), false); assert(await p.locator('#padaSum .en-fold .pv-dsrc').first().isVisible());
    await p.locator('#btnLang').click(); await p.waitForFunction(() => /puriso/.test(document.querySelector('.pv-word').textContent));
    assert.deepStrictEqual(errs, []); await b.close(); console.log('භාෂාව තේරීම හා ඉංග්‍රීසි දර්ශනය නිවැරදියි.');
})().catch(e => { console.error(e); process.exit(1); });
