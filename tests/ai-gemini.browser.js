// "Gemini හි අසන්න" බොත්තම හා API යතුරු මාර්ගෝපදේශය (සිංහල / English). Google වෙත කිසිවක් නොයවයි.
// ධාවනය: python3 -m http.server 8123  →  node tests/ai-gemini.browser.js [රූප ෆෝල්ඩරය]
const { chromium } = require('playwright'), assert = require('assert'), D = process.argv[2], SI = /[\u0d80-\u0dff]/;
const Q = 'භික්ඛූ භගවතො වදිංසු', PARA = 'එවං මෙ සුතං. එකං සමයං භගවා සාවත්ථියං විහරති ජෙතවනෙ අනාථපිණ්ඩිකස්ස ආරාමෙ. අථ ඛො අඤ්ඤතරා දෙවතා අභික්කන්තාය රත්තියා අභික්කන්තවණ්ණා කෙවලකප්පං ජෙතවනං ඔභාසෙත්වා යෙන භගවා තෙනුපසඞ්කමි. උපසඞ්කමිත්වා භගවන්තං අභිවාදෙත්වා එකමන්තං අට්ඨාසි. ';
(async () => {
    const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1000, height: 1100 }, serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(), google = [], errs = []; p.setDefaultTimeout(30000); p.on('pageerror', e => errs.push(e.message));
    await c.route(/^https?:\/\/(?!localhost)/, r => { if (/google/.test(r.request().url())) google.push([r.request().method(), r.request().url()]); return /gemini\.google/.test(r.request().url()) ? r.fulfill({ contentType: 'text/html', body: 'Gemini' }) : r.abort(); });
    await p.addInitScript(() => { try { if (!localStorage.rsLang) localStorage.rsLang = 'si'; } catch (e) { /* භාෂාව */ } });
    // Gemini බොත්තම “වෙනත් ක්‍රම” කොටස තුළය
    const other = async () => { await p.waitForSelector('.vk-other', { state: 'attached' }); await p.evaluate(() => { document.querySelector('.vk-other').open = true; }); await p.waitForSelector('[data-gemini]'); };
    const ready = () => p.waitForFunction(() => window.showVakya && window.showVutta), open = async q => { await p.evaluate(x => showVakya(x), q); await other(); };
    const ask = async (i = 0) => { const n = c.waitForEvent('page'); await p.locator('[data-gemini]').nth(i).click(); const g = await n; await g.waitForLoadState(); assert.strictEqual(g.url(), 'https://gemini.google.com/app'); await g.close(); await p.bringToFront(); return p.evaluate(() => navigator.clipboard.readText()); };
    const paliOf = t => t.split('<pali_text>\n').pop().split('\n</pali_text>')[0], shot = async (n, s) => { if (D) await p.locator(s).first().screenshot({ path: `${D}/${n}.png` }); };
    await p.goto('http://localhost:8123/index.html'); await ready(); await open(Q);
    // 1. යතුරක් නැතිව: උපදෙස් + පාඨය පිටපත් වී Gemini විවෘත වේ; අනෙක් ක්‍රම එසේම
    let t = await ask(); assert(t.startsWith(await p.evaluate(() => PaliAI.systemFor('all')))); assert.strictEqual(paliOf(t), Q); assert(/<automatic_word_analysis>\n\S/.test(t) && t.length <= 28000, t.length);
    assert(/✓ පිටපත් කළා/.test(await p.locator('.vk-gemmsg').innerText())); assert(await p.locator('.vk-gemgo').isVisible()); await shot('G-si', '#vkAi');
    await p.locator('#vkAi .ai-guide > summary').click(); for (const s of ['[data-vk=claude]', '#vkAi .ai-form', '#vkAi .ai-steps']) assert(await p.locator(s).first().isVisible(), s); assert.strictEqual(await p.locator('#vkAi .ai-steps li').count(), 5);
    // Pro ගිණුම: කිසිවක් කෙටි නොකරයි; තේරීම මතක තබා ගනී
    const freeLen = t.length; await p.locator('[name=gemPlan][value=pro]').check(); t = await ask(); assert(t.length >= freeLen && paliOf(t) === Q && !/කෙටි කර ඇත/.test(await p.locator('.vk-gemmsg').innerText())); assert.strictEqual(await p.evaluate(() => localStorage.rsGemPlan), 'pro'); await p.locator('[name=gemPlan][value=free]').check();
    await p.locator('.ai-want input[value=tr]').check(); t = await ask(); assert(/# Output for this request/.test(t));
    // 2. දිගු පාඨ: සීමාව තුළ, පාළි පාඨය නොකැපී
    await p.locator('.ai-want input[value=all]').check(); await open(PARA); t = await ask(); assert(t.length <= 28000, t.length); assert.strictEqual(paliOf(t).trim(), PARA.trim()); assert(/<\/automatic_word_analysis>/.test(t));
    await open(PARA.repeat(12)); const n = await p.locator('[data-gemini]').count(); assert(n > 1); let all = ''; for (let i = 0; i < n; i++) { t = await ask(i); assert(t.length <= 28000, `${i}: ${t.length}`); all += paliOf(t); } assert.strictEqual(all.replace(/\s/g, ''), PARA.repeat(12).replace(/\s/g, ''));
    // 3. පිටපත් කළ නොහැකි නම් Gemini විවෘත නොකරයි
    await open(Q); await p.evaluate(() => { window.__w = navigator.clipboard.writeText; navigator.clipboard.writeText = () => Promise.reject(new Error('x')); window.__x = document.execCommand; document.execCommand = () => false; }); const pages = c.pages().length; await p.locator('[data-gemini]').click(); await p.waitForSelector('.vk-gemmsg .pv-warn'); assert.strictEqual(c.pages().length, pages); assert.strictEqual(await p.locator('.vk-gemgo').count(), 0);
    // 4. ගාථා පිටුවේද
    await p.reload(); await ready(); await p.evaluate(() => showVutta('න හි වෙරෙන වෙරානි, සම්මන්තීධ කුදාචනං; අවෙරෙන ච සම්මන්ති, එස ධම්මො සනන්තනො')); await other(); assert(/සම්මන්තීධ/.test(paliOf(await ask())));
    // 5. ඉංග්‍රීසියෙන්: බොත්තම, පණිවිඩ, පියවර හා පිළිතුරේ භාෂාව
    await p.locator('#btnLang').click(); await open(Q); t = await ask(); assert(/Language of this answer: English/.test(t) && /Use no Sinhala script at all/.test(t)); assert(/Ask in Gemini/.test(await p.locator('.vk-gem').innerText()) && /Copied/.test(await p.locator('.vk-gemmsg').innerText()));
    for (const s of ['.vk-gem', '#vkAi .ai-guide']) assert(!SI.test(await p.locator(s).first().innerText()), await p.locator(s).first().innerText()); assert(/How to get your own free Gemini API key/.test(await p.locator('#vkAi .ai-guide').innerText())); await shot('G-en', '#vkAi');
    await open(PARA.repeat(12)); assert(/part 1 \/ \d/.test(await p.locator('[data-gemini]').first().innerText())); assert(!SI.test(await p.locator('.vk-gem').innerText()));
    await p.setViewportSize({ width: 390, height: 900 }); await open(Q); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await shot('G-m', '#vkAi');
    // 6. යතුරක් ඇති විට: AI බොත්තම එසේම, Gemini බොත්තමද; සැකසුම්වල මාර්ගෝපදේශය වසා ඇත
    await p.evaluate(() => localStorage.setItem('rsAiKey:gemini', 'AIzaTEST')); await p.reload(); await ready(); await open(Q); assert(await p.locator('[data-ai=go]').isVisible() && await p.locator('[data-gemini]').isVisible()); assert.strictEqual(await p.locator('.ai-set .ai-guide[open]').count(), 0); assert.strictEqual(await p.locator('.ai-set .ai-guide').count(), 1);
    assert(google.every(x => x[0] === 'GET' && !x[1].includes('?q=') && !/generativelanguage/.test(x[1])), JSON.stringify(google)); assert.deepStrictEqual(errs, []); await b.close(); console.log('Gemini බොත්තම හා යතුරු මාර්ගෝපදේශය පරීක්ෂණ සමත් ✔');
})().catch(e => { console.log(e.stack); process.exit(1); });
