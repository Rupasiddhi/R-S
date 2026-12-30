// ගාථා වුත්ත හඳුනාගැනීම: වුත්තාලංකාරයේ සූත්‍ර හා උදාහරණ, නමක්කාර ගාථා (ටීකාවේ නම්), බන්ධන පරීක්ෂාව. ධාවනය: node tests/vutta.test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert'), root = path.join(__dirname, '..'), w = { console }; w.window = w; vm.createContext(w);
for (const f of ['js/pada-engine.js', 'js/vutta.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), w);
const V = w.Vutta, R = w.PadaEngine.toRoman, D = JSON.parse(fs.readFileSync(path.join(root, 'data/21_vutta/vutta.json'), 'utf8')), by = new Map(D.v.map(x => [x.n, x]));
const ids = v => (v.hit ? [v.hit.no, ...(v.hit.kinds || []).map(k => k[0]), ...v.also.map(a => a.no)] : []);
assert.strictEqual(D.v.length, 137); D.v.forEach((x, i) => assert.strictEqual(x.n, i + 1));
// සම වුත්ත සූත්‍රයම එහි වුත්තයෙන් බැඳී ඇත
let n = 0; for (const m of V.SAMA) { if (m.alt || m.no === 38) continue; const { syl } = V.parse(R(by.get(m.no).s.replace(/\([^)]*\)/g, ' '))), ws = V.str(V.weigh(syl, 0, syl.length)); let ok = 0; for (let i = 0; i + m.p.length <= ws.length; i++) if ([...ws.slice(i, i + m.p.length)].every((c, k) => c === 'X' || c === m.p[k] || k === m.p.length - 1)) ok = 1; if (ok) n++; else console.log('සූත්‍රය නොගැළපේ', m.no, m.name, ws, m.p); }
// උදාහරණ ගාථා: 128 පොතේම සාමඤ්ඤගාථාවකි
let e = 0; D.v.forEach(x => x.ex.forEach(y => { const r = V.analyse(R(y.t)).verses; if (x.n === 128) { assert(!r[0].hit); return; } assert.strictEqual(r.length, 1, y.t); assert(ids(r[0]).includes(x.n), `${x.n}: ${y.t} → ${ids(r[0])}`); e++; }));
// විරාම ලකුණු නැතිවද එකම ප්‍රතිඵලය
const g = 'Yo pādapaṅkajamuduttalarājikehi lokehi tīhivikalehi nirākulehi sampāpuṇe nirupameyyatameva nātho taṃ sabbalokamahitaṃ asamaṃ namāmi'; assert.strictEqual(V.analyse(g).verses[0].hit.no, 92);
const one = (t, no) => { const v = V.analyse(R(t)).verses; assert.strictEqual(v.length, 1); assert(ids(v[0]).includes(no), `${no} ← ${ids(v[0])} ${t}`); return v[0]; };
one('Udakañhi nayanti nettikā, usukārā namayanti tejanaṃ; dāruṃ namayanti tacchakā, attānaṃ damayanti paṇḍitā', 29); one('මනොපුබ්බඞ්ගමා ධම්මා මනොසෙට්ඨා මනොමයා\nමනසා චෙ පදුට්ඨෙන භාසති වා කරොති වා\nතතො නං දුක්ඛමන්වෙති, චක්කං’ව වහතො පදං.', 119);
assert(!V.analyse(R('එවම්මෙ සුතං එකං සමයං භගවා සාවත්ථියං විහරති')).verses[0].hit); assert.strictEqual(V.analyse('').verses.length, 0); assert.strictEqual(V.analyse('123 ???').verses.length, 0);
// බන්ධනය: උදාහරණ ගාථා සියල්ලේ පාද එම වුත්තයේ රටාවට "නිවැරදියි" ලෙස ලැබිය යුතුය; අකුරක් වෙනස් කළ විට දෝෂය පෙන්විය යුතුය
let c = 0; D.v.forEach(x => x.ex.forEach(y => { const m = V.SAMA.filter(q => q.no === x.n), r = V.analyse(R(y.t)); if (!m.length || r.verses[0].merged || r.verses[0].soft || !r.verses[0].hit) return; r.verses[0].P.forEach(([a, b]) => { let t = '', p = r.syl[a].word; for (let i = a; i < b; i++) { const s = r.syl[i]; if (s.word !== p) { t += ' '; p = s.word; } t += V.text(s); } assert(m.some(q => V.check(t, { p: q.p }).ok) || r.syl[b - 1].z === 0, `${x.n}: ${t} ${JSON.stringify(V.check(t, { p: m[0].p }).err)}`); c++; }); }));
const k = V.check('ගාථං', { p: 'GG' }); assert.strictEqual(V.check(R('sabbe dhamma'), { p: 'GGGG' }).ok, true); assert.strictEqual(V.check('sabbe dhammā anattā', { p: 'GGGGLGL' }).ok, false);
assert(V.check('na hi verena verāni', { p: 'XXXXLGGX', vatta: 1 }).ok); assert(V.check('sammantīdha kudācanaṃ', { p: 'XXXXLGLX', vatta: 1 }).ok); assert(!V.check('sammantīdha kudācanaṃ', { p: 'XXXXLGGX', vatta: 1 }).ok);
assert(V.check('udakañhi nayanti nettikā', { vet: 6, tail: 'GLGLG' }).ok && V.check('usukārā namayanti tejanaṃ', { vet: 8, tail: 'GLGLG' }).ok);
assert.strictEqual(V.fit('buddho', 'GGL'), 2); assert.strictEqual(V.fit('buddho', 'GLL'), 0); assert.strictEqual(V.fit('dhamma', 'GGL'), 1); assert.strictEqual(V.fit('dhamma', 'GG'), 2);
console.log(`✓ සම වුත්ත සූත්‍ර ${n}, උදාහරණ ගාථා ${e}, බන්ධන පාද ${c}`); if (n < 55) process.exit(1);
