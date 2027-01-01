// ධාවනය: node tests/vivarana.test.js — අටුවා-ටීකා විවරණ (js/vivarana.js, data/24_vivarana)
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path'), zlib = require('zlib'), V = require('../js/vivarana.js'), D = path.join(__dirname, '../data/24_vivarana/');
V.setLoader(async f => { const b = await fs.promises.readFile(D + f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); });
(async () => {
    const m = await V.find('micchāsati', ['micchāsati']); assert(m.si.length && m.gl.some(x => x.text === 'satipaṭipakkhabhūto akusalacittuppādo')); assert.deepStrictEqual(await V.find('zzzz', []), { si: [], gl: [] });
    const seen = new Set(), bad = []; for (const l of fs.readFileSync(D + 'si.txt', 'utf8').split('\n')) { if (!l || l[0] === '#') continue; const [w, s] = l.split('='), k = V.key(w); assert(s && !/[a-z]/i.test(s) && !seen.has(k), l); seen.add(k); if (!(await V.find(w, [])).gl.length) bad.push(w); }
    assert.deepStrictEqual(bad, []);
    // පාඨය මූලාශ්‍රයේ ඡේදයේම තිබිය යුතුය
    const tx = new Map(); let n = 0; for (const k of [...seen].slice(0, 80)) for (const g of (await V.find(k, [])).gl.slice(0, 2)) { const c = Math.floor(g.para / 400), f = path.join(D, `../14_atuwa/tx_${String(c).padStart(3, '0')}.bin`); if (!tx.has(c)) tx.set(c, JSON.parse(zlib.gunzipSync(fs.readFileSync(f)))); assert(tx.get(c)[g.para % 400][4].includes(g.text), k); n++; }
    // පද විග්‍රහ: අටුවා-ටීකා මුලින්, කච්චායනවිග්ගහටීකා පසුව
    const vg = async w => V.viggaha(w, []), ty = async (w, t) => assert((await vg(w)).some(x => x.type === t), w + ' ' + t);
    let l = await vg('bahussuto'); assert(l[0].at && l.some(x => x.v === 'sā yena bahu sutā, so') && l.every(x => x.type === 'bahu') && !l[l.length - 1].at);
    l = await vg('nagaraṃ'); assert(l.length && l[0].v === 'nagaṃ rāti ādadāti gaṇhātīti' && !l.some(x => /garahitabb/.test(x.v)));
    for (const [w, t] of Object.entries({ dhammavinayo: 'kamma', sīlavā: 'atthi', lokuttaro: 'kita', saṅgaṇikārāmo: 'bahu', tilokaṃ: 'digu', ghatamadhutelāni: 'dvanda', godhano: 'bahu', visālakkho: 'bahu' })) await ty(w, t);
    assert.deepStrictEqual(await vg('#'), []); const VG = JSON.parse(zlib.gunzipSync(fs.readFileSync(D + 'vg.bin'))); assert(Object.keys(VG).length > 4000 && Object.entries(VG).every(([k, v]) => k === '#' || v.every(x => x[0] && V.key(x[1]) === k && x[3] < VG['#'].length)));
    console.log('vivarana: OK', seen.size, n);
})().catch(e => { console.error(e); process.exit(1); });
