// ධාවනය: node tests/mcp.test.js
'use strict';
const assert = require('assert'), D = require('../api/_lib/data.js'), mcp = require('../api/mcp.js');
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
assert(call('rs_sutta', { number: '999' }).isError);
for (const [n, a] of [['search', {}], ['search', { query: 'x', khanda: 'zz' }], ['search', { query: 'x', limit: 99 }], ['rs_sutta', { number: '13', parts: ['zz'] }], ['rs_sadhana', { word: ' ' }], ['fetch', { id: 'nope' }], ['rs_guide', { zz: 1 }]]) assert(call(n, a).isError, 'දෝෂය හසු නොවීය: ' + n + JSON.stringify(a));
for (const t of rpc('tools/list').result.tools) assert(t.title && t.annotations.title && t.annotations.readOnlyHint === true && t.name.length <= 64);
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
console.log('MCP පරීක්ෂණ සාර්ථකයි:', db.suttas.length, 'සූත්‍ර/අබ්‍යය,', db.padas.length, 'පද');
