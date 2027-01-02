// ධාවනය: node tests/mcp.test.js
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path'), D = require('../api/_lib/data.js'), mcp = require('../api/mcp.js');
const rpc = (method, params, id = 1) => { let o; const r = { setHeader() {}, end(x) { o = x && JSON.parse(x); } }; mcp({ method: 'POST', body: { jsonrpc: '2.0', id, method, params } }, r); return o; };
const call = (name, args) => rpc('tools/call', { name, arguments: args }).result;
const db = D.load();
for (let i = 1; i <= 684; i++) assert(db.byId.has('sutta:' + i), 'සූත්‍රය නැත: ' + i);
assert.strictEqual(db.byId.size, db.suttas.length + db.padas.length + db.books.reduce((n, b) => n + b.items.length, 0), 'id දෙවරක් යෙදී ඇත');
for (const e of [...db.suttas, ...db.padas]) {
    const t = e.r.derivations ? D.renderPada(e) : D.renderSutta(e, ['sutta', 'vutti', 'sanna', 'shadakara', 'examples', 'tika', 'notes']);
    assert(t.length > 40 && !/undefined|\[object|<\/?(p|div|span|strong|td|li|br)\b/.test(t), 'පාඨ දෝෂය: ' + e.id);
    if (e.r.derivations) for (const d of e.r.derivations) assert(D.renderPada(e, d.word).includes(' = '), 'සාධනය නැත: ' + e.id + ' ' + d.word);
}
assert.strictEqual(D.search('sarā sare lopaṃ').hits[0].id, 'sutta:13');
assert.strictEqual(D.search('13').hits[0].id, 'sutta:13');
assert.strictEqual(D.sinhala('saññā buddhaṃ aṭṭhakathā'), 'සඤ්ඤා බුද්ධං අට්ඨකථා');
assert(call('rs_sadhana', { word: 'purisena' }).content[0].text.includes('අතො නෙන'));
{ const t = call('rs_sadhana', { word: 'පටිපන්නො' }).content[0].text; for (const x of ['පටි + පද + [ත → අන්න]', 'භිදාදිතො ඉන්න-අන්න-ඊණා වා', 'පටි + ප් + අන්න → පටිපන්න', 'සාධනය – කර්තෘ සාධනය']) assert(t.replace(/\*/g, '').includes(x), 'paṭipanno: ' + x + '\n' + t); }
for (const [w, xs] of [['කිච්චං', ['ක~ර්~ + ~ර්~ + ඉච්ච', 'රම්හි රන්තො රාදි නො', 'කිච්ච + සි→අං']], ['බුජ්ඣිතබ්බො', ['බු + [ධ් + ය → ඣ] + තබ්බ', 'බු + [ඣ්ඣ → ජ්ඣ] + තබ්බ']], ['ගන්තබ්බො', ['ග[ම් → න්] + තබ්බ']], ['භොත්තබ්බං', ['භො~ජ්~ + [ත → ත්ත] + බ්බ']], ['කාරෙතබ්බං', ['[ක → කා]ර් + එ', 'කාරෙ + තබ්බ']], ['කාරාපෙතබ්බං', ['කර් + ~ණ්~ + ආපෙ', 'කාර් + ආපෙ → කාරාපෙ']]]) { const t = call('rs_sadhana', { word: w }).content[0].text; xs.forEach(x => assert(t.includes(x), w + ': ' + x + '\n' + t)); }
// කිතක සූත්‍රවල උදාහරණ: පදය එක් වචනයක් විය යුතුය (වාක්‍ය, ධාතු නොවේ); විස්තර පේළි notes හි
{ const D = require('../api/_lib/data.js'), db = D.load(), ex = n => D.renderSutta(db.byId.get('sutta:' + n), ['examples']);
    for (const e of db.suttas) if (/^0\d_kitaka/.test(e.sub)) for (const x of e.r.examples || []) assert(!/[\s√+.]/.test(x.word) && x.steps.length && x.final_result === x.word, e.n + ' ' + x.word);
    for (const [n, x] of [[582, 'පරි+√කර → ඛර + ණ'], [626, 'පු(ච්ඡ+ත) → ට්ඨ'], [570, '[සටහන] යු > අන'], [560, '= තිතික්ඛාපෙතබ්බ']]) assert(ex(n).includes(x), n + ' ' + x);
    assert(!ex(572).includes('A B C')); }
// කිතක පද සාධන අදාළ සූත්‍ර පිටුවලද (js/kitaka-links.js): සෑම පදයක්ම සූත්‍රයකටවත් සම්බන්ධ විය යුතුය
{ const D = require('../api/_lib/data.js'), K = require('../js/kitaka-links.js'), db = D.load(), all = new Set(db.suttas.flatMap(e => K(db.w.SuttaDatabase, e.sub, e.r).map(o => o.item.word)));
    for (const x of db.w.SuttaDatabase['07b_kitaka_pada_sadhana']) assert(all.has(x.word), x.word);
    for (const [n, x] of [[551, 'ගන්තබ්බො: පියවර 5. ග[ම් → න්] + තබ්බ'], [560, 'භොත්තබ්බං: පියවර'], [560, '- කාරෙතබ්බං: '], [637, 'කාතබ්බං: පියවර'], [540, 'කාරාපෙතබ්බං: පියවර 4.']]) assert(D.renderSutta(db.byId.get('sutta:' + n), ['examples']).includes(x), n + ' ' + x);
    assert(!D.renderSutta(db.byId.get('sutta:13'), ['examples']).includes('කිතක පද සාධන')); }
// තවෙතුනාදිප්පච්චයන්ත පද (රූ. 636–645): නාම සංඥා නැති නිපාත; විභක්තිය ලොප් වේ
for (const [w, xs] of [['කාතවෙ', ['[කර් → කා] + තවෙ', 'කාතවෙ + ~සි~']], ['බුජ්ඣිය', ['බු[ඣ් → ජ්ඣ්] + ත්වා', 'බුජ්ඣ් + ඉ + ය → බුජ්ඣිය']], ['දිස්වා', ['දි~ස්~ + [ත්වා → ස්වා]']], ['නික්ඛම්ම', ['නි + [ඛ → ක්ඛ]ම්ම']], ['සමාපජ්ජිත්වා', ['ප[ද් + ය → ජ්]']]]) { const t = JSON.stringify(call('rs_sadhana', { word: w })); for (const x of xs) assert(t.includes(x), w + ' ' + x); }
{ const D = require('../api/_lib/data.js'), db = D.load(); for (let n = 636; n <= 645; n++) assert(/කිතක පද සාධන/.test(D.renderSutta(db.byId.get('sutta:' + n), ['examples'])), 'රූ. ' + n); }
// විභත්ති විධාන සූත්‍රවල පද සාධන 24 (රූ. 424–475): විග්‍රහ වාක්‍ය හැර සෑම පියවරකටම සූත්‍රයක්
{ const D = require('../api/_lib/data.js'), A = D.load().w.SuttaDatabase['01_akhyata_vibhatti'], ex = A.flatMap(s => (s.examples || []).map(e => [s.sutta_number, e]));
    assert.strictEqual(ex.length, 24);
    for (const [n, e] of ex) assert(e.steps.every((x, i) => x.rule || ([424, 428].includes(n) && i < 2)), n + ' ' + e.word);
    assert(ex.find(([n, e]) => n === 470 && e.word === 'අජ්ඣගා')[1].steps.some(x => x.rule.startsWith('අකාරාගමො'))); }
// ආදේශ ලොප විධි සූත්‍රවල ආඛ්‍යාත පද සාධන (රූ. 487, 488, 506): සෑම පියවරකටම සූත්‍රයක්
{ const D = require('../api/_lib/data.js'), db = D.load(), A = db.w.SuttaDatabase['02_akhyata_adesa'];
    for (const [n, ws] of [[487, ['ගමෙති']], [488, ['ගච්ඡරෙ', 'ජගාම', 'අගමාසි', 'අජ්ඣගා', 'අභවිස්ස']], [506, ['පිවාසති']]]) { const s = A.find(x => x.sutta_number === n), k = s.sutta_name.replace(/^\d+\. /, ''), t = D.renderSutta(db.byId.get('sutta:' + n), ['examples']);
        for (const w of ws) { const e = s.examples.find(x => x.word === w); assert(e && t.includes(w) && e.steps.every(x => x.rule) && e.steps.some(x => x.rule.startsWith(k)), n + ' ' + w); } } }
// අතීතප්පච්චයන්ත පද (රූ. 612–635)
for (const [w, xs] of [['තිණ්ණො', ['ත~ර්~ + [ත → ඉණ්ණ]', 'ත් + ඉණ්ණ → තිණ්ණ']], ['වුසිතවා', ['[ව → උ]ස් + ඉ + තවන්තු', 'වුසිතව් + ආ → වුසිතවා']], ['හුතාවී', ['හු + තාවී', 'හුතාවී + ~සි~']], ['දින්නො', ['භාවකම්මෙසු ත', 'කම්මනි දුතියායං ක්තො']], ['පහීනො', ['ප + හා + ඊ[ණ → න]']]]) { const t = call('rs_sadhana', { word: w }).content[0].text.replace(/\*/g, ''); for (const x of xs) assert(t.includes(x), w + ': ' + x + '\n' + t); }
// රූ. 330 සෑදෙන පද 20ටම සාධනයක්; නීතියේ සූත්‍ර අංක සූත්‍ර නාමයෙන්
{
    const { samasaSadhana, ruleNumbers } = require('../js/samasa-links.js'), D = require('../api/_lib/data.js').load(), DB = D.w.SuttaDatabase;
    const ws = D.byId.get('sutta:330').r.formed_words.flatMap(x => x.split(':')[1].split(',')).map(x => x.trim());
    assert(ws.length === 20);
    for (const x of ws) { const o = samasaSadhana(DB, x); assert(o && o.item && o.steps.at(-1).formula.replace(/ \+ ~සි~/, '') === x, x); }
    assert.deepStrictEqual(ruleNumbers(DB, 'තෙසං විභත්තියො ලොපා ච, පකති චස්ස සරන්තස්ස.'), [332, 333]);
    assert.deepStrictEqual(ruleNumbers(DB, 'සරලොපොමාදෙසප්පච්චයාදිම්හි සරලොපෙ තු පකති.'), [67]);
    assert(samasaSadhana(DB, 'බුද්ධො අසි') === null);
    // රූ. 330–360 සෑදෙන පද: පොතේ සූත්‍ර නාමයක් නැති නීතියක් නොතිබිය යුතුයි; අවසන් පියවර පදයට සමානයි
    for (const k in DB) if (/^0\db_samasa_/.test(k)) for (const e of DB[k].filter(x => x.arranged)) { const ss = [...e.stem_steps, ...e.derivations[0].steps]; assert(ss.at(-1).formula.replace(/ \+ ~(සි|යො)~$/, '') === e.word, e.word); assert(ss.every(s => s.rule && s.formula && !/undefined/.test(s.formula)), e.word); }
    for (const w of ['උපවධු', 'මහද්ධනං', 'අනාසවො', 'නිබ්බානං', 'පාචරියො', 'අන්තොසමාපත්ති', 'පුබ්බණ්හො', 'සහස්සථාමධනු', 'ඩංසමකසං', 'සුකසාලිකං']) assert(samasaSadhana(DB, w), w);
    assert(samasaSadhana(DB, 'අජ්ජවං').item.sub_khanda_id === '03b_taddhita_bhava_sadhana');
    // තද්ධිත: රූ. 361, 366–372, 390, 392, 397, 411, 413 සෑදෙන සියලු පදවලට එම සූත්‍ර පිටුවේම සාධනය තිබිය යුතුයි; හුදකලා පිලි (උදා. “ණ්-ායන”) නොතිබිය යුතුයි
    const nz = s => s.replace(/[\u200b-\u200d]/g, '');
    for (const s of ['01_taddhita_apacca', '04_taddhita_visesa', '06_taddhita_sankhya'].flatMap(k => DB[k]).filter(s => [361, 366, 367, 368, 369, 370, 371, 372, 390, 392, 397, 411, 413].includes(s.sutta_number))) {
        const have = s.examples.map(e => nz(e.word)), want = s.formed_words.filter(x => !/^වාක්/.test(x)).flatMap(x => x.replace(/^[^:]*: /, '').split(',')).map(x => nz(x.replace(/\([^)]*\)/, '').trim()));
        for (const w of want) assert(have.includes(w), s.sutta_number + ' ' + w);
        for (const e of s.examples) { assert(nz(e.final_result) === nz(e.word)); for (const x of e.steps) assert(x.rule && !/(^|[\s\-~→])[\u0dca-\u0ddf]/.test(x.formula), e.word + ' ' + x.formula); }
    }
    assert(DB['01b_taddhita_apacca_sadhana'].length === 51 && DB['04b_taddhita_visesa_sadhana'].length === 20 && DB['06b_taddhita_sankhya_sadhana'].length === 32);
}
// රූ. 1–194 (සන්ධි කාණ්ඩය හා නාම කාණ්ඩයේ මුල) ෂඩාකාරය: අංග හයම, සෑම කොටසකම මූලාශ්‍රය; උපුටන ඒ ග්‍රන්ථවල අකුරෙන් අකුර තිබිය යුතුයි
{
    const nz = s => s.replace(/<[^>]+>|\[පි\. \d+\]|\[\d+\]|\(\d+\)/g, '').replace(/[^\u0d80-\u0df3]/g, ''), w = D.load().w;
    const bin = (b, cut) => nz(JSON.parse(require('zlib').gunzipSync(require('fs').readFileSync(require('path').join(__dirname, '../data/23_pothgula', b + '.bin')))).map(x => (cut ? x[2].split('\n**පාදසටහන්**')[0] : x[2])).join(''));
    const all = Array.from({ length: 194 }, (_, i) => i + 1).map(n => D.load().byId.get('sutta:' + n).r), ksv = bin('kaccayana-shadakara');
    const book = { 'කාත්‍යායන ෂඩාකාර වර්ණනාව': ksv, 'තත්වදීපිකාව': bin('tatvadipika'), 'බාලාවතාර පුච්ඡාවිස්සජ්ජනය': bin('balavatara-puccha'), 'මහාරූපසිද්ධිටීකා': nz(JSON.stringify([w.SandhiTika, w.NamaTika])), 'මුඛමත්තදීපනී (න්‍යාසය)': bin('mukhamattadipani', true), 'කච්චායනවණ්ණනා': bin('kaccayanavannana'), 'රූපසිද්ධි වෘත්තිය': nz(Object.values(w.SuttaDatabase).flat().map(r => r.vutti || '').join('')) };
    let n = 0; const ny = new Set(), kv = new Set();
    for (const r of all) {
        const s = r.shadakara, id = 'රූ. ' + r.sutta_number, t = call('rs_sutta', { number: String(r.sutta_number), parts: ['shadakara'] }).content[0].text;
        assert.deepStrictEqual(Object.keys(s), ['sambandha', 'pada', 'padattha', 'padaviggaha', 'chodana', 'parihara'], id);
        assert(s.chodana.length && s.chodana.length === s.parihara.length && /මුද්‍රණය:/.test(t) && !/undefined|\[object/.test(t), id);
        for (const k in s) for (const d of s[k]) {
            for (const f of ['l', 'sinhala', 'grantha', 'sutraya', 'pituwa', 'mudrana', 'warga']) assert(d[f], id + k + f);
            const src = /^සෘජු/.test(d.warga) ? book[d.grantha] : /කාත්‍යායන/.test(d.warga) ? ksv : null;
            if (/^සෘජු/.test(d.warga)) assert(src, d.grantha);
            if (r.sutta_number >= 60 && /න්‍යාසය/.test(d.grantha)) { assert(/^\d+(–\d+)?$/.test(d.pituwa) && /1910/.test(d.mudrana), id + ' න්‍යාස පිටුව'); ny.add(+r.sutta_number); }
            if (r.sutta_number >= 60 && d.grantha === 'කච්චායනවණ්ණනා') { assert(/^\d+(–\d+)?$/.test(d.pituwa), id + ' වණ්ණනා පිටුව'); kv.add(+r.sutta_number); }
            if (src) for (const p of (d.pali || d.sinhala).split(/…|\(\d+\)|(?<=[.;?–]) /).map(nz).filter(Boolean)) { assert(src.includes(p), id + ' ' + d.grantha + ': ' + p); n++; }
        }
    }
    assert(n > 1500, String(n)); assert.strictEqual(ny.size, 135); assert.strictEqual(kv.size, 60); // රූ. 60–194 සියල්ලටම න්‍යාසය; රූ. 135–194 ට කච්චායනවණ්ණනා
}
// ‘පදං’ අංගය සෑම සූත්‍රයකම පද බෙදීමෙන් හා නිවැරදි පද ගණනින් ඇරඹේ: (අත්ථො + අක්ඛරසඤ්ඤාතො) පද - 2
{
    let n = 0;
    const count = { 347: 3, 349: 2, 364: 6, 376: 8, 398: 6, 410: 4, 413: 8, 415: 7, 416: 4, 423: 3 };    // සන්නයේ / තත්වදීපිකාවේ පද ගණන
    for (const [k, list] of Object.entries(D.load().w.SuttaDatabase)) if (!/sadhana/.test(k)) for (const r of list) {
        const p = (r.shadakara || {}).pada; if (!p) continue;
        const m = /^<b>\(([^()]+)\)<\/b> පද - (\d+)(<br>|$)/.exec(Array.isArray(p) ? p[0].sinhala : p);
        assert(m && m[1].split(' + ').length === +m[2], 'රූ. ' + r.sutta_number + ' පද බෙදීම');
        assert((Array.isArray(p) ? p[0].sinhala : p).includes(` (${m[2]}).`) && / යනු (ද )?පද/.test(Array.isArray(p) ? p[0].sinhala : p), 'රූ. ' + r.sutta_number + ' පද ගණන වාක්‍යය');
        if (+r.sutta_number <= 194 && +m[2] > 1) assert(p[0].sinhala.includes('<br>' + m[1].split(' + ').map(x => x + ' යනු ද').join(', ') + ' පදයෝය.'), 'රූ. ' + r.sutta_number + ' ‘යනු ද’ වාක්‍යය');
        // පාළි පද ගණන් පේළිය ශීර්ෂයට යටින්ම: ‘ආලපනෙ, සි, ගසඤ්ඤොති තීණි පදානි.’
        if (+r.sutta_number <= 194) assert(new RegExp(['', '(එකමෙව |එකං |එක)පදං', 'ද්වෙ පදානි', 'තීණි පදානි', 'චත්තාරි පදානි', 'පඤ්ච පදානි', 'ඡ පදානි', 'සත්ත පදානි'][m[2]] + '\\.$').test(p[0].pali) && p[0].pali.split(',').length === +m[2] && p[0].pali_src && !p.some(d => /^ඇප් එකේ කලින්/.test(d.grantha)), 'රූ. ' + r.sutta_number + ' පාළි පේළිය');
        if (count[r.sutta_number]) assert.strictEqual(+m[2], count[r.sutta_number], 'රූ. ' + r.sutta_number);
        const c = / පදානි\./.test(r.shadakara.pada_pali || '') && ['', '', 'ද්වෙ', 'තීණි', 'චත්තාරි', 'පඤ්ච', 'ඡ', 'සත්ත', 'අට්ඨ'][m[2]];
        if (c) assert(r.shadakara.pada_pali.includes(c + ' පදානි'), 'රූ. ' + r.sutta_number + ' පාළි පද ගණන');
        n++;
    }
    assert.strictEqual(n, 423);
    assert(call('rs_sutta', { number: '15', parts: ['shadakara'] }).content[0].text.includes('(වා + පරො + අසරූපා)** පද - 3\n') && /පදය:\*\* \*\*\([^()]+\)\*\* පද - \d\n/.test(call('rs_sutta', { number: '195', parts: ['shadakara'] }).content[0].text));
}
// රූ. 1: වෘත්ති ගාථාව වෙන් පේළිවල, අංග පහේ අධෝලිපිය සන්නය සමඟ
{
    const t = call('rs_sutta', { number: '1', parts: ['vutti', 'sanna'] }).content[0].text;
    assert(/හිතත්ථිකො;\nඋපට්ඨහං/.test(t) && t.includes('සන්නයේ අධෝලිපිය') && t.includes('5. සක්කච්චසිප්පපටිග්ගහණ'));
}
// රූපසිද්ධියේ ආරම්භක ගාථා දෙක, තේරුම හා සන්නය: සන්නයේ සෑම පදයක්ම ගාථාවේ තිබිය යුතුයි (සන්ධි හා සමාස බෙදීම් හැර)
{
    const e = D.load().byId.get('intro:sandhi').r, n = k => e[k].split('\n').filter(x => /^\d\. /.test(x)).length;
    assert(n('vutti') === 2 && n('vutti_meaning') === 2 && n('vutti_sanna') === 2);
    for (const w of ['විසුද්ධ', 'එකදිවාකරං', 'ජිනං', 'නමිත්වා', 'පදරූපසිද්ධිං', 'කරිස්සං']) assert(e.vutti_sanna.includes(`**${w}**`), w);
    assert(call('search', { query: 'තිබුද්ධඛෙත්තෙකදිවාකරං' }).content[0].text.includes('intro:sandhi'));
}
assert(call('rs_sutta', { number: '999' }).isError);
for (const [n, a] of [['search', {}], ['search', { query: 'x', khanda: 'zz' }], ['search', { query: 'x', limit: 99 }], ['rs_sutta', { number: '13', parts: ['zz'] }], ['rs_sadhana', { word: ' ' }], ['fetch', { id: 'nope' }], ['rs_guide', { zz: 1 }]]) assert(call(n, a).isError, 'දෝෂය හසු නොවීය: ' + n + JSON.stringify(a));
for (const t of rpc('tools/list').result.tools) assert(t.title && t.annotations.title && t.annotations.readOnlyHint === true && t.name.length <= 64);
{   // PDF: AI පිළිතුරේ LaTeX සරල පාඨයට; සාමාන්‍ය පාඨය නොවෙනස්ව
    const M = require('../js/pdf-md.js'), f = t => M.blocks(t).map(b => b.t + ':' + (b.text || b.runs.map(r => r[0]).join(''))).join('|');
    for (const [o, c] of [['\\[', '\\]'], ['\\\\[', '\\\\]'], ['$$', '$$'], ['[', ']'], ['', '']]) assert.strictEqual(f(`${o} \\text{පඤ්ඤා + ඉන්ද්‍රියං} \\rightarrow \\text{පඤ්ඤින්ද්‍රියං} ${c}`), 'p:පඤ්ඤා + ඉන්ද්‍රියං → පඤ්ඤින්ද්‍රියං', o);
    assert.strictEqual(f('මෙහි \\(\\text{න} + \\text{අසි} \\to \\text{නසි}\\) වේ.'), 'p:මෙහි න + අසි → නසි වේ.'); assert.strictEqual(f('\\[\n\\text{අ}\n\\]\n**උදාහරණ 1:**\n- ක'), 'p:අ|sub:උදාහරණ 1:|text:ක');
    assert.strictEqual(f('මිල $5 සහ $6 [1] {අ} (ක)'), 'p:මිල $5 සහ $6 [1] {අ} (ක)'); assert.strictEqual(M.blocks('\\[\\cancel{අ} + ඉ\\]')[0].runs[0][1], 'x');
}
{   // rs_pdf: කාඩ්පතේ පිටුව (MCP Apps) සේවාදායකයෙන් සම්පූර්ණව ලැබේ; vercel.json හි ගොනු ඇතුළත්
    const t = rpc('tools/list').result.tools.find(x => x.name === 'rs_pdf'), u = t._meta.ui.resourceUri, c = rpc('resources/read', { uri: u }).result.contents[0], inc = require('../vercel.json').functions['api/*.js'].includeFiles;
    assert(rpc('initialize', {}).result.capabilities.resources && rpc('resources/list').result.resources[0].uri === u && c.uri === u && c.mimeType === 'text/html;profile=mcp-app' && c.text.length < 300000 && c.text.includes('PadaPdf') && rpc('resources/read', { uri: 'ui://x' }).error);
    // AI පරිවර්තනයේ පාළි පාඨය හා පරිවර්තනය ඇප් එකේ PDF එකේ මෙන් කොටු තුළ; මූලාශ්‍ර පේළිය පිටත; වගුවක් ඇත්නම් හෝ ඇප් එකේ පාඨයේ නම් සාමාන්‍ය පරිදි
    const PM = require('../js/pdf-md.js'), ty = d => PM.model(Object.assign({ title: 'පාළි පරිවර්තනය' }, d)).blocks, MD = ty({ content: '# පාළි පරිවර්තනය\n## පාළි පාඨය\nඑකං සමයං\nභගවා\n## සන්නය\n**එකං**, එක්.\n## පරිවර්තනය\nඑක් කලෙක.\n\nදෙවැන්න.\n\nමූලාශ්‍ර: අටුවා. මෙය AI පරිවර්තනයකි.\n## සටහන්\n- අ' });
    assert.strictEqual(MD.map(b => b.t).join(), 'cover,pali,h,p,hero,p,h,text,note'); assert(MD[1].text === 'එකං සමයං\nභගවා' && MD[4].runs === 'එක් කලෙක.\nදෙවැන්න.');
    assert.strictEqual(ty({ content: '## 1. පාළි පාඨය:\n> අ\n# පරිවර්තනය (AI)\n## සන්නය\nආ' }).map(b => b.t).join(), 'cover,pali,h,h,p,note'); assert.strictEqual(ty({ content: '## පරිවර්තනය\n| අ | ආ |\n|---|---|\n| ක | ග |' }).map(b => b.t).join(), 'cover,h,cols,note'); assert.strictEqual(ty({ app: '## පරිවර්තනය\nඅ' }).map(b => b.t).join(), 'cover,h,p,note');
    for (const f of ['pada-pdf', 'pdf-md', 'pdf-card', 'pdf.html', 'icons/rs-pdf.jpg']) assert(inc.includes(f), f);
    assert(/always begin content with the heading “## පාළි පාඨය”/.test(t.description) && t.inputSchema.properties.content.description.includes('## පාළි පාඨය'));
    assert(/Never make that PDF with Python/.test(t.description) && call('rs_pdf', { title: 'x', content: 'අ' }).content[0].text.includes('/pdf.html')); assert.deepStrictEqual(c._meta['openai/widgetCSP'].redirect_domains, ['https://rupasiddhi.github.io']);
    const r = call('rs_pdf', { title: 'x', content: '# අ', items: ['sutta:13', 'sadhana:purisena'] }); assert(!r.isError && r.structuredContent.app.includes('සරා සරෙ ලොපං') && !r.content[0].text.includes('සරා')); assert(call('rs_pdf', { title: 'x' }).isError && call('rs_pdf', { title: 'x', items: ['nope'] }).isError);
}
for (const [n, a] of [['rs_guide', {}], ['rs_guide', { topic: 'shadakara' }], ['search', { query: 'purisena', limit: 2 }], ['fetch', { id: 'alphabet' }], ['rs_sutta', { number: 13 }], ['rs_sutta', { number: '13', parts: ['tika'] }]]) assert(!call(n, a).isError && call(n, a).content[0].text.length > 50);
// පෙළපොත්
{
    assert(db.books.length && db.books.every(b => b.title && b.author && b.source && b.items.every(e => e.s.text.length > 40 && !/<\/?[a-z]|&[a-z]+;|undefined/.test(e.s.text))));
    const T = (n, a) => { const r = call(n, a); assert(!r.isError, n + JSON.stringify(a)); return r.content[0].text; };
    assert(T('rs_book', {}).includes('11-4: ')); const l = T('rs_book', { section: '5' }); assert(l.includes('| 3. තතියා | පුරිසෙන | පුරිසෙභි: පුරිසෙහි |') && l.includes('බුද්ධදත්ත'));
    assert(T('rs_book', { section: '25-1' }).includes('අණ්ඩ = බිත්තරය'));
    const h = D.search('බිත්තරය', { kind: 'book' }).hits; assert(h.length && h.every(x => x.id.startsWith('book:')) && T('fetch', { id: h[0].id }).includes('බිත්තරය'));
    assert(!D.search('purisa', { kind: 'pada' }).hits.some(x => x.id.startsWith('book:')) && !D.search('sara', { khanda: '1_sandhi' }).hits.some(x => x.id.startsWith('book:')));
    for (const a of [{ book: 'zz' }, { section: '99' }]) assert(call('rs_book', a).isError); assert(call('rs_sutta', { number: h[0].id }).isError);
    // පෙළපොත් නිසා සූත්‍ර හා පද ප්‍රතිඵල පසුපසට නොයා යුතුය
    for (const [q, id] of [['purisena', 'sutta:83'], ['සරා සරෙ ලොපං', 'sutta:13'], ['කම්ම', 'pada:03b_napumsakalinga_sadhana:2']]) assert.strictEqual(D.search(q).hits[0].id, id, q);
}
assert.strictEqual(rpc('nope').error.code, -32601);
assert.strictEqual(rpc('initialize', { protocolVersion: '2025-06-18' }).result.protocolVersion, '2025-06-18');
// පරිවර්තනය: උපදෙස්, විවරණ හා තේරීම; පිළිතුර ලියන්නේ AI එකයි
(async () => {
    // ගාථා: ඇප් එකේ විග්‍රහයේ සියලු කොටස්; වුත්ත විස්තර, බන්ධන පරීක්ෂාව
    const G = (name, args) => new Promise(ok => mcp({ method: 'POST', body: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } } }, { setHeader() {}, end(x) { const r = JSON.parse(x).result; ok(Object.assign(r, { t: r.content[0].text })); } })), Q = 'උදකඤ්හි නයන්ති නෙත්තිකා, උසුකාරා නමයන්ති තෙජනං; දාරුං නමයන්ති තච්ඡකා, අත්තානං දමයන්ති පණ්ඩිතා';
    const g = (await G('rs_gatha', { text: Q })).t; for (const x of ['වුත්තය — වෙතාලීය', 'වුත්තෝදය 29', '4 පාදය', '| රගණ | යන් · ති · නෙත් | ∪ − ∪ | ගරු: සංයෝගයට පෙර', '## යතිය', '## පද විග්‍රහය (ග්‍රන්ථ අනුව)', 'ධාත්වත්ථවණ්ණනාව', 'දියාළුවෝ', 'ධම්මපද අට්ඨකථා']) assert(g.includes(x), x); assert(!/undefined|\[object| offset /.test(g));
    { const shown = g.slice(g.indexOf('<app_analysis>'), g.indexOf('</app_analysis>')); assert(!/පළමු විග්‍රහය පමණි|පරස්සපද/.test(shown) && g.includes('do not show that analysis')); }     // DPD පද විග්‍රහ වගුව නොපෙන්වයි; ග්‍රන්ථ අනුව සකස් කළ වගුව පෙන්වයි
    const g2 = (await G('rs_gatha', { text: 'yo pādapaṅkajamuduttalarājikehi, lokehi tīhivikalehi nirākulehi; sampāpuṇe nirupameyyatameva nātho, taṃ sabbalokamahitaṃ asamaṃ namāmi', parts: ['vutta'] })).t; assert(g2.includes('වසන්තතිලකා') && g2.includes('අක්ෂර 14') && !g2.includes('## පද විග්‍රහය'));
    const v = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/21_vutta/vutta.json'), 'utf8')).v; for (const x of v) { const r = await G('rs_vutta', { metre: String(x.n) }); assert(!r.isError && !/undefined|\[object/.test(r.t), x.n); for (const e of x.ex) assert(!/undefined|\[object/.test((await G('rs_gatha', { text: e.t, parts: ['vutta'] })).t)); }
    for (const [m, n] of [['වසන්තතිලකා', 92], ['vaṃsaṭṭha', 74], ['siloka', 119], ['සිලෝක', 119], ['anuṭṭhubha', 119], ['අරියා', 17]]) assert((await G('rs_vutta', { metre: m })).t.includes(`# වුත්තෝදය ${n}`), m);
    const an = g.slice(g.indexOf('<app_analysis>'), g.indexOf('</app_analysis>')); assert(an.includes('වුත්තෝදය 29') && an.includes('## බුද්ධ ජයන්ති') && !an.includes('Method') && g.includes('# Method for the translation') && g.includes('<pali_text>') && !g.includes('<buddha_jayanti_translation>') && !g2.includes('How to answer') && g.length < 30000);   // පරිවර්තන ක්‍රමයද සමඟ
    const gp = await G('rs_pdf', { title: 'ගාථා විග්‍රහය', items: ['gatha:' + Q], content: '## පරිවර්තනය\nදිය අදින්නෝ' }), ga = gp.structuredContent.app; assert(ga.includes('වුත්තෝදය 29') && ga.includes('## පද විග්‍රහය (ග්‍රන්ථ අනුව)') && ga.includes('## බුද්ධ ජයන්ති') && !/How to answer|# Method|undefined/.test(ga)); assert((await G('rs_pdf', { title: 'x', items: ['gatha:123'] })).isError);
    const tv = await G('rs_translate', { text: Q }), tp = await G('rs_translate', { text: 'එවං මෙ සුතං එකං සමයං භගවා සාවත්ථියං විහරති ජෙතවනෙ අනාථපිණ්ඩිකස්ස ආරාමෙ.' }), tt = await G('rs_translate', { text: Q, want: 'translation' });   // ගාථාවක් පරිවර්තනය කරන විට වුත්තයද; ගද්‍යයට හා “තේරුම පමණක්” ට නැත
    assert(tv.t.includes('<verse_analysis>') && tv.t.includes('වුත්තෝදය 29') && /# Sources used\nවුත්තෝදය, වුත්තාලංකාරය/.test(tv.t) && !tp.t.includes('<verse_analysis>') && !tt.t.includes('<verse_analysis>'));
    const ok4 = await G('rs_vutta', { metre: '119', lines: ['න හි වෙරෙන වෙරානි', 'සම්මන්තීධ කුදාචනං', 'අවෙරෙන ච සම්මන්ති', 'එස ධම්මො සනන්තනො'] }), no = await G('rs_vutta', { metre: '74', lines: ['බුද්ධං සරණං ගච්ඡාමි'] }); assert(ok4.t.includes('පාද 4න් 4ක් නිවැරදියි') && no.t.includes('පාද 1න් 0ක්') && no.t.includes('“බුද්” ගරු'));
    assert((await G('rs_vutta', { synonyms_of: 'බුද්ධො' })).t.includes('දසබලො [− − − ∪]') && (await G('rs_vutta', {})).t.includes('92. වසන්තතිලකා')); for (const [n, a] of [['rs_vutta', { metre: 'zzz' }], ['rs_vutta', { lines: ['x'] }], ['rs_vutta', { metre: '1', lines: ['x'] }], ['rs_gatha', { text: '123' }]]) assert((await G(n, a)).isError);
    const post = body => new Promise(ok => mcp({ method: 'POST', body }, { setHeader() {}, end(x) { ok(x && JSON.parse(x)); } })), msg = (args, id = 1) => ({ jsonrpc: '2.0', id, method: 'tools/call', params: { name: 'rs_translate', arguments: args } });
    const T = async a => { const r = (await post(msg(a))).result; assert(!r.isError, JSON.stringify(r)); return r.content[0].text; }, P = require('../js/ai-prompt.js'), DH = 'අප්පමාදො අමතපදං, පමාදො මච්චුනො පදං; අප්පමත්තා න මීයන්ති, යෙ පමත්තා යථා මතා.';
    const full = await T({ text: DH }); assert(full.startsWith(P.SYSTEM) && !full.includes('# Output for this request') && /<buddha_jayanti_translation>/.test(full) && /<commentary>/.test(full) && full.includes('ධම්මපද අට්ඨකථා') && !/undefined|\[object/.test(full));
    const tr = await T({ text: 'Appamādo amatapadaṃ, pamādo maccuno padaṃ', want: 'translation' }); assert(tr.includes(P.extra('tr')) && /<buddha_jayanti_translation>/.test(tr));
    const long = await T({ text: DH.repeat(1) + ' එවං මෙ සුතං එකං සමයං භගවා සාවත්ථියං විහරති ජෙතවනෙ.'.repeat(60), continued: true }); assert(/# Next part/.test(long) && !long.includes(P.SYSTEM.slice(0, 60)));
    for (const a of [{ text: '123' }, { text: '' }, { text: DH, want: 'zz' }, { text: DH, continued: 'yes' }, { text: 'ක'.repeat(20001) }]) assert((await post(msg(a))).result.isError, JSON.stringify(a).slice(0, 60));
    const batch = await post([msg({ text: DH, want: 'sannaya' }, 7), { jsonrpc: '2.0', id: 8, method: 'ping' }]); assert.deepStrictEqual(batch.map(x => x.id), [7, 8]);
    console.log('MCP පරීක්ෂණ සාර්ථකයි:', db.suttas.length, 'සූත්‍ර/අබ්‍යය,', db.padas.length, 'පද');
})().catch(e => { console.error(e); process.exit(1); });
