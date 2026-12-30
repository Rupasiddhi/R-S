// ධාවනය: node tests/dhatu.test.js — ධාත්වත්ථවණ්ණනාව හා ධාතුපාඨය (js/dhatu.js, api rs_dhatu)
'use strict';
const assert = require('assert'), DH = require('../api/_lib/dhatu.js'), TR = require('../api/_lib/translate.js');
(async () => {
    const { E, DT } = await TR.engine(), d = await DT.ready();
    assert.strictEqual(d.v.reduce((n, e) => n + e[1].length, 0), 1797); assert.strictEqual(d.p.reduce((n, e) => n + e[1].length, 0), 643);
    for (const e of d.v) assert(e[1].every(r => /^[\u0d80-\u0dff\u200d]+$/.test(r)) && e[2] && e[3].every(g => g >= 1 && g <= 8), 'ප්‍රවිෂ්ටය: ' + e[0]);
    for (const [r, b] of [['paca', 'pac'], ['aki', 'aṅk'], ['gamu', 'gam'], ['bhū', 'bhū'], ['dā', 'dā'], ['cubi', 'cumb']]) assert.strictEqual(DT.bare(r), b);
    const f = DT.find(['gamu', 'gam'], ['gacchati'], 1); assert(f.v[0].no === '393' && f.v[0].own.includes('gacchati'));
    assert(DT.find(['paca'], []).p.some(x => x.artha === 'පාකෙ')); assert(!DT.find(['zz'], ['zz']).v.length && !DT.isRoot('buddho') && DT.isRoot('පච'));
    const dpd = E.toRoman('අග්ගි'), a = DT.find([], [dpd === 'aggi' ? 'aggi' : dpd]).d; assert(a.length && a.every(x => x.def));
    for (const [w, x] of [['පච', 'පාකෙ'], ['බුද්ධො', 'බුධ'], ['gacchati', 'ගතියං'], ['අග්ගි', 'විග්‍රහ කර ඇත']]) { const r = await DH.dhatu({ word: w }); assert(r.text.includes(x) && !/undefined|\[object/.test(r.text), w + ': ' + r.text.slice(0, 300)); }
    assert((await DH.dhatu({ word: '!!' })).error);
    console.log('dhatu: OK');
})().catch(e => { console.error(e); process.exit(1); });
