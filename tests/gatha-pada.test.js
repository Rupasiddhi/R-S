// ගාථාවේ පද විග්‍රහය ග්‍රන්ථ අනුව (js/gatha-pada.js). ධාවනය: node tests/gatha-pada.test.js
'use strict';
const assert = require('assert'), TR = require('../api/_lib/translate.js');
(async () => {
    const { GP } = await TR.engine(), of = async (t, w) => { const r = GP.rows(await GP.analyse(t, new Map())).find(x => x[0].replace('· ', '') === w); assert(r, w); return r; }, has = async (t, w, ...xs) => { const r = (await of(t, w)).join(' | '); xs.forEach(x => assert(r.includes(x), w + ': ' + x + ' — ' + r)); return r; };
    // සන්ධි හා සමාස: රූපසිද්ධි සූත්‍ර අංක සමඟ
    await has('සම්මන්තීධ', 'සම්මන්තීධ', 'සන්ධි: සම්මන්ති + ඉධ', 'රූ. 13, 17');
    await has('දුක්ඛමන්වෙති', 'දුක්ඛමන්වෙති', 'දුක්ඛං + අන්වෙති'); await has('ලොකුත්තමං', 'ලොකුත්තමං', 'සමාස: ලොක + උත්තමං');
    // විග්‍රහ වාක්‍ය ග්‍රන්ථවලින්, මූලාශ්‍රය සමඟ
    await has('නෙත්තිකා', 'නෙත්තිකා', 'නෙතීති නෙත්තිකො', 'අභිධානප්පදීපිකා ටීකා', 'පඨමා බහුවචන'); await has('අනුත්තරො', 'අනුත්තරො', 'නත්ථි එතස්ස උත්තරො [පදරූපසිද්ධිය]');
    await has('නමථ', 'නමථ', 'මධ්‍යම පුරුෂ', 'නමු — නමනෙ', 'ධාත්වත්ථවණ්ණනාව 926');
    // නිවැරදි ප්‍රකෘතිය
    await has('සත්ථා', 'සත්ථා', 'සත්ථු · පඨමා එකවචන'); await has('ධම්මා', 'ධම්මා', 'ධම්ම · පඨමා බහුවචන'); await has('වත', 'වත', 'අබ්‍යය'); assert(!/මහී/.test((await of('සබ්බලොකමහිතො', 'මහිතො')).join()));
    // තහවුරු නොවන බෙදීමක් අනුමානයෙන් නොදක්වයි
    assert.strictEqual((await of('කරුණාධිවාසො', 'කරුණාධිවාසො'))[1], GP.NONE);
    const all = JSON.stringify(GP.rows(await GP.analyse('න හි වෙරෙන වෙරානි සම්මන්තීධ කුදාචනං අවෙරෙන ච සම්මන්ති එස ධම්මො සනන්තනො', new Map()))); assert(!/undefined|\[object|NaN/.test(all));
    console.log('පද විග්‍රහ (ග්‍රන්ථ අනුව) පරීක්ෂණ සාර්ථකයි');
})().catch(e => { console.error(e); process.exit(1); });
