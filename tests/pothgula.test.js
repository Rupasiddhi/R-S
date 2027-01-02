// ධාවනය: node tests/pothgula.test.js — පොත්ගුල (js/pothgula.js, data/23_pothgula, rs_library, rs_nirutti)
'use strict';
const assert = require('assert'), L = require('../api/_lib/pothgula.js'), P = globalThis.Pothgula, D = require('../api/_lib/data.js'), mcp = require('../api/mcp.js');
const call = (name, args) => new Promise(ok => mcp({ method: 'POST', body: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } } }, { setHeader() {}, end(x) { const r = JSON.parse(x).result; ok(Object.assign(r, { t: r.content[0].text })); } }));
(async () => {
    const M = await P.ready(); assert.strictEqual(M.books.length, 41);
    for (const b of M.books) { const B = await P.book(b.id); assert(B.length === b.n && b.toc.length === b.n && (b.ocr || B.some(x => x[2])) && B.every(x => x[1] && x[0] >= 1 && x[0] <= 3 && !/\[\*\d|undefined|\*{4}/.test(x[2])), b.id); assert(!B.some(x => /සංස්කාරක සටහන|සංශෝධන සටහන/.test(x[1])), b.id); }
    // සූත්‍ර සම්බන්ධතා: සෑම එකක්ම පවතින සූත්‍රයකට හා නම ගැළපෙන කොටසකට
    const db = D.load(), k = t => P.key(t).replace(/ළ/g, 'ල').replace(/ණ/g, 'න'); let same = 0, n = 0;
    for (const [s, l] of Object.entries(M.sutta)) { const e = db.byId.get('sutta:' + s); assert(e, s); for (const [id, i, j] of l) { const B = await P.book(id), t = id === 'balavatara-puccha' ? B[i][2].split('\n')[j] : B[i][1]; n++; if (k(t).includes(k(e.name).slice(0, 12))) same++; } }
    assert(n > 700 && same / n > 0.93, `${same}/${n}`);
    const w = await P.word(['buddha']); assert(w.voc.length && w.suci.some(x => /බුධ/.test(x.text)) && w.voc.every(x => x.si && !/\*/.test(x.si)));
    assert((await P.word(['පන'])).nip[0].title === 'පන' && !(await P.word(['zzz'])).suci.length); assert((await P.word(['saṅgha'])).voc.length);
    const r = await P.search('sarā sare'); assert(r.total > 3 && r.hits[0].text.length); assert(!(await P.search('ඤඤඤඤ')).total && !(await P.search('')).total);
    // පොත් නමින්: සිංහල, රෝම, කර්තෘ, වර්ෂය, සුළු අක්ෂර දෝෂ
    for (const [s, id] of [['සන්දේහවිඝාතනී', 'sandehavighatani'], ['සංදේය විඝාතනීය', 'sandehavighatani'], ['sandehavighātanī', 'sandehavighatani'], ['sandeha', 'sandehavighatani'], ['තත්ත්වදීපිකා', 'tatvadipika'], ['ශබ්දාවලිය', 'sinhala-sabdavaliya'], ['padyavabodhini', 'padyavabodhini'], ['සුභූති', 'abhidhana-suci'], ['1941', 'padyavabodhini'], ['රූපසිද්ධි ටීකා', 'rupasiddhi-tika'], ['tika', 'rupasiddhi-tika']]) assert(P.findBooks(s).slice(0, 2).some(b => b.id === id), s + ' → ' + P.findBooks(s).map(b => b.id));
    for (const s of ['', 'ක', 'zzzz', 'ලොපං', 'හස්තියා']) assert(!P.findBooks(s).length, s + P.findBooks(s).map(b => b.id));
    // මහාරූපසිද්ධිටීකා: කාණ්ඩ 7, සූත්‍ර පිළිවෙළට, කාණ්ඩයේ පරාසය තුළ
    { const t = P.meta('rupasiddhi-tika').toc, n = t.map(x => +(x[1].match(/^(\d+)\. /) || [])[1]).filter(Boolean); assert(t.filter(x => x[0] === 1).length === 7 && n.length > 290 && n.every((x, i) => !i || x > n[i - 1]) && M.sutta['1'].some(x => x[0] === 'rupasiddhi-tika')); assert((await P.book('rupasiddhi-tika'))[t.findIndex(x => /^13\. /.test(x[1]))][2].includes('පදච්ජෙදෙ')); }
    // tipitaka.lk Word පොත් 4 හා OCR PDF නාමාවලිය
    { const g = async id => P.book(id), K = await g('kaccayana-suttapatha'), A = await g('kaccayana-sutta-akaradi'), N = await g('nipatatthasangaho'), V = await g('varanegim-pali-sinhala'), all = B => B.map(x => x[2]).join('\n');
      assert(all(K).split('\n').filter(l => /^\d+[.,]/.test(l)).length === 675 && /^12, 13\. සරා සරෙ ලොපං\.$/m.test(all(K)) && N.length === 217 && N[216][1] === '216. හෙට්ඨා' && all(A).split('\n').length === 677 + A.length);
      assert(all(V).includes('| සෝ | ඕදනං | පචති |') && all(V).includes('පිසන්නෙමි/ මතු පිසමි') && !/[a-z´ïÿñ]/.test(all(V)) && ![K, A, N, V].some(B => /\u200c/.test(all(B))));
      assert(M.scans.length === 12 && M.scans.every(x => x.src === 'https://tipitaka.lk/library/' + x.id && x.title && x.pages > 0)); assert(P.findBooks('මුඛමත්තදීපනී').length === 2 && P.findScans('ලංකානන්ද').length === 3 && P.findBooks('ඔකඳපොල')[0].id === 'okandapola-sannaya' && M.folders.length === 9 && M.folders.every(([f, t]) => t && [...M.books, ...M.scans].some(x => x.f === f)) && [...M.books, ...M.scans].every(x => M.folders.some(y => y[0] === x.f)) && !P.findScans('zzzz').length && !P.findScans('').length && P.findBooks('කච්චායන සූත්‍රපාඨ')[0].id === 'kaccayana-suttapatha'); }
    { const O = M.books.filter(b => b.ocr); assert(O.length === 23 && O.every(b => b.toc[b.n - 1][1] === 'පිටුව ' + b.n && b.f)); const r1 = await P.search('නිග්ගහීතං ච ආගමො', 'kaccayana-1886'); assert(r1.total > 0 && r1.hits[0].title === 'පිටුව 18', JSON.stringify(r1.hits[0])); assert((await P.search('සරා සරෙ ලොපං')).hits.every(h => !P.meta(h.id).ocr) && (await P.search('සරා සරෙ ලොපං', null, 60, true)).hits.every(h => P.meta(h.id).ocr)); }
    // පාලිභාෂාවතරණය 3: පරිච්ඡේද 7, නිපාත 216, අකුරු අනුව වචන මාලාව, මුද්‍රිත පොත
    { const b = P.meta('palibhasavatarana-3'), B = await P.book(b.id), i = t => b.toc.findIndex(x => x[1].startsWith(t)); assert(b.scan === 168 && !b.ocr && !M.scans.some(x => x.id === 168) && b.toc.filter(x => x[0] === 1 && /පරිච්/.test(x[1])).length === 7);
      const a = i('සත්වෙනි'), z = i('උපග්‍රන්ථය'), n = new Set(b.toc.slice(a, z).map(x => +(x[1].match(/^(\d+)\./) || [])[1]).filter(Boolean)); assert(n.size > 208 && n.has(216)); assert(!/පාලිභාෂාවතරණය [ij]{2}/.test(B.map(x => x[2]).join('\n')) && B[i('47. පඨමා')][2].includes('උක්තාර්ථය නම්'));
      assert((await P.search('ගොත්‍රභූ', b.id)).total > 4 && P.findBooks('පාලිභාෂාවතරණය')[0].id === b.id && P.findScans('පාලිභාෂාවතරණය').length === 1); }
    // සන්දේහවිඝාතනී: රූ. 1–329 සියල්ල
    for (let i = 1; i <= 329; i++) { const x = (M.sutta[i] || []).find(y => y[0] === 'sandehavighatani'); assert(x && P.meta(x[0]).toc[x[1]][1].startsWith(i + '. '), 'SV ' + i); }
    { // හිමිකරු එවූ පිටපත: පෙර අඩු වූ ඡේද ඇත, කිසි දිගු ඡේදයක් එකම කොටසේ දෙවරක් නැත, පාදසටහන් 1172
        const B = JSON.parse(require('zlib').gunzipSync(require('fs').readFileSync(require('path').join(__dirname, '../data/23_pothgula/sandehavighatani.bin')))), at = n => B[M.sutta[n].find(y => y[0] === 'sandehavighatani')[1]][2], up = B.find(x => x[1] === 'උපසර්ග පද')[2];
        assert(B[0][1] === 'සංස්කරණ සටහන' && at(295).includes('62 “වොහාරවිසයො සද්දො') && at(308).includes('අපනෙත්වා ඉතො ආදදාතීති අපාදානං') && ['**ආ ඉති**', '**අති ඉති**', '**අපි ඉති**', '**අප ඉති**'].every(x => up.includes(x)));
        assert(up.includes('\nඋපගමනෙ නිසින්නං වා') && up.includes('උපමානං, උපමා-අධිකෙ උප ඛාරියං') && up.includes('සමුච්චය කරන ලදී, එහෙයින් “ආරකත්තා'));
        for (const x of B) { const L = x[2].split('\n').filter(l => l.length > 120 && !/^\[\d+\]/.test(l)); assert.strictEqual(new Set(L).size, L.length, 'දෙවරක්: ' + x[1]); }
        assert.strictEqual(B.reduce((a, x) => a + (x[2].split('**පාදසටහන්**')[1] || '').split('\n').filter(l => /^\[\d+\] /.test(l)).length, 0), 1172);
    }
    const q = await P.part(...M.sutta['13'].find(x => x[0] === 'balavatara-puccha')); assert(q.includes('සරා සරෙ ලොපං') && q.split('\n').length < 100);
    for (const [n, a, x] of [['rs_library', {}, 'tatvadipika'], ['rs_library', {}, 'mukhamattadipani-sannaya'], ['rs_library', {}, 'tipitaka.lk/library/1714'], ['rs_library', { book: 'kaccayana-1886' }, 'PDF පිටු 1–146'], ['rs_library', { book: 'kaccayana-1886', section: '17' }, 'අකුරු වැරදි තිබිය හැක'], ['rs_library', { query: 'මුඛමත්තදීපනී' }, 'mukhamattadipani-sannaya'], ['rs_library', { book: 'kaccayana-suttapatha', section: '2' }, 'සරා සරෙ ලොපං'], ['rs_library', { query: 'සන්දේහවිඝාතනී' }, 'නමින් ගැළපෙන පොත්'], ['rs_library', { book: 'palibhasavatarana-3' }, 'tipitaka.lk/library/168'], ['rs_library', { sutta: '60' }, 'සන්දේහවිඝාතනී'], ['rs_library', { sutta: '13' }, 'තත්වදීපිකාව'], ['rs_library', { query: 'උපසග්ග', book: 'nipataratanakara' }, 'section:'], ['rs_library', { book: 'tatvadipika' }, 'පටුන'], ['rs_library', { book: 'nipataratanakara', section: '5' }, 'නිපාතරතනාකරය'], ['rs_nirutti', { word: 'buddho' }, 'සුභූති'], ['rs_nirutti', { word: 'පන' }, 'නිපාතරතනාකරය'], ['rs_sutta', { number: '13' }, 'rs_library']]) { const r = await call(n, a); assert(!r.isError && r.t.includes(x) && !/undefined|\[object|\u0002/.test(r.t), n + JSON.stringify(a) + r.t.slice(0, 200)); }
    for (const [n, a] of [['rs_library', { book: 'zz' }], ['rs_library', { book: 'tatvadipika', section: '9999' }], ['rs_library', { sutta: '9999' }], ['rs_nirutti', { word: '!!' }]]) assert((await call(n, a)).isError, JSON.stringify(a));
    console.log('pothgula: OK', `${same}/${n}`);
})().catch(e => { console.error(e); process.exit(1); });
