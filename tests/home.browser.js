// මුල් පිටුව: නමස්කාරය මුලින්ම; ගාථාව හා තේරුම පෙනේ; සන්නය හා ෂඩාකාර විවරණය ක්ලික් කළ පසු පමණි.
// ධාවනය: python3 -m http.server 8123  →  node tests/home.browser.js [රූප ෆෝල්ඩරය]
const { chromium } = require('playwright'), assert = require('assert'), D = process.argv[2];
(async () => {
    const b = await chromium.launch();
    await Promise.all([['desktop', 1200, 900], ['mobile', 390, 844], ['tablet', 900, 760], ['narrow', 320, 700]].map(async ([n, width, height]) => {
        const p = await b.newPage({ viewport: { width, height }, serviceWorkers: 'block' }), errs = [];
        p.setDefaultTimeout(20000); p.on('pageerror', e => errs.push(e.message));
        await p.addInitScript(() => { try { if (!localStorage.rsLang) localStorage.rsLang = 'si'; } catch (e) { /* භාෂාව තේරීම */ } }); await p.goto('http://localhost:8123/index.html');
        const vis = s => p.locator(s).first().isVisible();
        await p.waitForFunction(() => { const i = document.querySelector('.home-buddha'); return i && i.complete && i.naturalWidth > 0; });
        // නමස්කාරය මුලින්ම
        assert.strictEqual(await p.evaluate(() => document.querySelector('#viewIntroPanel').firstElementChild.className), 'panel-card home-namo'); assert(await vis('.namo-wheel')); await p.waitForTimeout(2700);
        assert(await vis('.home-verse') && await vis('.home-meaning'));
        assert(!await vis('.home-sanna') && !await vis('.intro-hero-banner'), 'ක්ලික් කිරීමට පෙර වසා තිබිය යුතුය');
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'පළල ඉක්මවයි');
        assert(await p.evaluate(() => [...document.querySelectorAll('.home-verse span')].every(x => x.offsetHeight < parseFloat(getComputedStyle(x).lineHeight) * 1.5)), 'ගාථා පාදයක් කැඩී ඇත');
        if (D) await p.screenshot({ path: `${D}/home-${n}.png` });
        await p.click('#homeSanna > summary'); assert(await vis('.home-sanna') && !await vis('.intro-hero-banner'));
        // සම්පූර්ණ විග්‍රහය: පාද හතරේ ම අක්ෂර ගාථාවට හා වසන්තතිලකා රටාවට සමයි
        const g = await p.evaluate(() => ({ h: [...document.querySelectorAll('.home-vigraha h3')].length, m: [...document.querySelectorAll('.hv-marks')].map(x => x.textContent.replace(/ /g, '')),
            s: HOME_VIGRAHA.syl.map(x => x.replace(/ /g, '')), l: HOME_GATHA.lines.map(x => x.replace(/[ ,;.]/g, '')), w: document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.hv-table')].every(t => t.scrollWidth <= t.parentNode.clientWidth) }));
        // අන්වය: සිරසා ක්‍රියාවට (වන්දාමි) කලින්ම, කර්මයට පසුව — සන්නය, පද සම්බන්ධය, අන්වය තුනේම
        for (const l of await p.evaluate(() => [HOME_GATHA.sanna.map(x => x[0]), HOME_VIGRAHA.rel.map(x => x[0]), HOME_VIGRAHA.anvaya])) assert.deepStrictEqual(l.slice(-3), ['බුද්ධං', 'සිරසා', 'වන්දාමි']);
        assert.strictEqual(g.h, 9); assert.deepStrictEqual(g.m, Array(4).fill('∪∪–∪–––∪––∪–∪∪')); assert.deepStrictEqual(g.s, g.l); assert(g.w, 'වගුව පළල ඉක්මවයි');
        if (D) await p.locator('.home-vigraha').screenshot({ path: `${D}/home-${n}-vigraha.png` });
        if (D) await p.screenshot({ path: `${D}/home-${n}-sanna.png` });
        await p.click('#homeShadakara > summary'); assert(await vis('.intro-hero-banner') && await vis('.colophon-card'));
        await p.click('#homeShadakara > summary'); assert(!await vis('.intro-hero-banner'));
        // මෙනු බොත්තම විවරණය විවෘත කරයි
        if (n === 'mobile') await p.click('#btnToggleSidebar');
        if (n !== 'narrow') { await p.click('#btnShadakaraIntro'); assert(await vis('.intro-hero-banner')); await p.waitForTimeout(500); if (D) await p.screenshot({ path: `${D}/home-${n}-menu.png` }); }
        if (n === 'desktop') { await p.evaluate(() => showSources()); await p.goBack(); assert(await vis('.home-verse') && !await vis('.intro-hero-banner')); }
        if (n === 'desktop' || n === 'mobile') {   // සබැඳිය: ගාථාව ඇප් එකේ විග්‍රහයෙන් විවෘත වේ
            await p.evaluate(() => showShadakaraIntro()); await p.click('.home-link'); await p.waitForFunction(() => /වසන්තතිලකා/.test(document.querySelector('#viewPadaPanel').innerText));
            assert(!await vis('.home-verse')); await p.waitForTimeout(1500); if (D) await p.screenshot({ path: `${D}/home-${n}-vutta.png` });
            await p.goBack(); assert(await vis('.home-verse'));
        }
        assert.deepStrictEqual(errs, []);
    }));
    await b.close(); console.log('✓ මුල් පිටුව');
})().catch(e => { console.error(e); process.exit(1); });
