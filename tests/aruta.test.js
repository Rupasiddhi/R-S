// ධාවනය: node tests/aruta.test.js — අරුත.lk ශබ්දකෝෂ (js/aruta.js, data/27_aruta)
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path'), A = require('../js/aruta.js'), D = path.join(__dirname, '../data/27_aruta/');
A.setLoader(async f => { const b = await fs.promises.readFile(D + f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); });
(async () => {
    const S = await A.ready(); assert.deepStrictEqual(S.map(d => d.rows.length), [46026, 9204, 63290]);
    for (const d of S) for (const r of d.rows) { assert(r[0] && r[1], JSON.stringify(r)); assert(!/([\u0dca-\u0ddf])\1|[µëÞØ\ufffd]/.test(r.join('\n')), JSON.stringify(r)); }
    let r = await A.find('අඞ්කුරය'); assert(r.hits.some(e => e.src.f === 'sankshiptha' && e.head === 'අංකුරය, අඞ්කුරය') && r.hits.some(e => e.src.f === 'akshara'));
    r = await A.find('ධර්‍මය'.replace('\u200d', '')); assert(r.hits.length, 'ZWJ නැතිව');
    r = await A.find('Melt'); assert(r.hits.length === 1 && r.hits[0].src.f === 'english');
    r = await A.find('පරමාණු බෝම්බය'); assert(r.english.includes('a-bomb'));
    r = await A.find('අංකු'); assert(!r.hits.length && r.near.includes('අංකුරය'));
    assert.deepStrictEqual((await A.find('  ')).near, []); assert((await A.inside('වත්සලා')).total >= 0 && (await A.inside('මිදුල')).hits.some(e => e.head === 'අංගණය'));
    const e = (await A.find('අංකුරය')).hits.find(x => x.src.f === 'akshara'), t = A.runs(e.text, e.ab); assert.strictEqual(t.map(x => x[0]).join(''), e.text); assert(t.some(x => x[0] === '[නා.]' && x[2] === 'නාමපදය') && t.some(x => x[0] === 'සං.' && x[1] === 'ab'), JSON.stringify(t));
    for (const d of S) for (const x of d.rows) for (const l of x[1].split('\n')) assert.strictEqual(A.runs(l, d.ab).map(y => y[0]).join(''), l);   // පාඨය නොවෙනස්ව
    console.log('aruta: OK');
})().catch(e => { console.error(e); process.exit(1); });
