// ධාවනය: node tests/mcp.test.js
'use strict';
const assert = require('assert'), D = require('../api/_lib/data.js'), mcp = require('../api/mcp.js');
const rpc = (method, params, id = 1) => { let o; const r = { setHeader() {}, end(x) { o = x && JSON.parse(x); } }; mcp({ method: 'POST', body: { jsonrpc: '2.0', id, method, params } }, r); return o; };
const call = (name, args) => rpc('tools/call', { name, arguments: args }).result;
const db = D.load();
for (let i = 1; i <= 684; i++) assert(db.byId.has('sutta:' + i), 'සූත්‍රය නැත: ' + i);
assert.strictEqual(db.byId.size, db.suttas.length + db.padas.length, 'id දෙවරක් යෙදී ඇත');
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
assert.strictEqual(rpc('nope').error.code, -32601);
assert.strictEqual(rpc('initialize', { protocolVersion: '2025-06-18' }).result.protocolVersion, '2025-06-18');
console.log('MCP පරීක්ෂණ සාර්ථකයි:', db.suttas.length, 'සූත්‍ර/අබ්‍යය,', db.padas.length, 'පද');
