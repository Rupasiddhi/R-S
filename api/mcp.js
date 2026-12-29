// රූපසිද්ධි MCP server — Claude, ChatGPT, Gemini CLI වැනි AI මෙවලම්වලට රූපසිද්ධිය කියවීමට.
// ලිපිනය: https://rupasiddhi.vercel.app/mcp — කියවීමට පමණයි; ගිණුමක් හෝ යතුරක් අවශ්‍ය නැත; ප්‍රශ්න ගබඩා නොකරයි.
'use strict';
const D = require('./_lib/data.js');

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const PAGE = 14000;                                          // පිළිතුරක උපරිම අකුරු ගණන; ඉතිරිය offset මගින්
const KH = Object.keys(D.KHANDA), PARTS = ['sutta', 'vutti', 'sanna', 'shadakara', 'examples', 'tika', 'notes'];
const ro = title => ({ title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });
const str = description => ({ type: 'string', description });

const TOOLS = [
    { name: 'rs_guide', description: 'Overview of the Rupasiddhi app (Padarūpasiddhi Pāḷi grammar with Sinhala sannaya and the ṣaḍākāra method): section list with sutta ranges, how to cite, sources. With topic "shadakara", explains the six-part ṣaḍākāra method.', inputSchema: { type: 'object', properties: { topic: { type: 'string', enum: ['overview', 'shadakara'] } } }, annotations: ro('Rupasiddhi guide') },
    { name: 'search', description: 'Search Rupasiddhi suttas, vutti, Sinhala sannaya, ṣaḍākāra, ṭīkā, examples and word derivations. Sinhala script or romanised Pāḷi (e.g. "සරා සරෙ ලොපං", "purisena", "13"). All words must occur in the same part. Returns ids for fetch.', inputSchema: { type: 'object', properties: { query: str('Pāḷi or Sinhala words, a word form, or a sutta number'), khanda: { type: 'string', enum: KH, description: 'Limit to one kaṇḍa' }, kind: { type: 'string', enum: ['sutta', 'pada'], description: 'sutta = rules and commentary; pada = declined/derived words' }, limit: { type: 'integer', minimum: 1, maximum: 50 } }, required: ['query'] }, annotations: ro('Search Rupasiddhi') },
    { name: 'fetch', description: 'Read one item by the id that search returned: "sutta:13", "pada:01b_pullinga_sadhana:1", "intro:karaka", "alphabet".', inputSchema: { type: 'object', properties: { id: str('Item id'), offset: { type: 'integer', minimum: 0, description: 'Continue a long text from this character' } }, required: ['id'] }, annotations: ro('Read an item') },
    { name: 'rs_sutta', description: 'Read a sutta by its Rūpasiddhi number (1–684; upasagga "උ1"…, nipāta "නි1"…). By default gives the meaning, vutti, sannaya, ṣaḍākāra and examples; ask for "tika" or "notes" through parts.', inputSchema: { type: 'object', properties: { number: str('Sutta number, e.g. "13"'), parts: { type: 'array', items: { type: 'string', enum: PARTS } }, offset: { type: 'integer', minimum: 0 } }, required: ['number'] }, annotations: ro('Read a sutta') },
    { name: 'rs_sadhana', description: 'Declension table and step-by-step derivation (pada sādhana) of a Pāḷi word, each step with its sutta. word is a headword or an inflected form, e.g. "පුරිස" or "purisena"; form selects one form or case ("තතියා එකවචන").', inputSchema: { type: 'object', properties: { word: str('Pāḷi word in Sinhala or roman script'), form: str('One form or case to derive fully'), offset: { type: 'integer', minimum: 0 } }, required: ['word'] }, annotations: ro('Derive a word') }
].map(t => ({ name: t.name, title: t.annotations.title, ...t }));

const INSTRUCTIONS = `Rupasiddhi gives read-only access to the රූපසිද්ධි සංහිතා app: all 684 suttas of Padarūpasiddhi with vutti, Sinhala sannaya, the ṣaḍākāra analysis, ṭīkā, and step-by-step word derivations. Use it for Pāḷi grammar questions: suttas, sandhi, declension, kāraka, samāsa, taddhita, ākhyāta, kitaka, or how a word is formed.
Search or read before answering; do not give a sutta number or a derivation step from memory. Cite suttas as "රූ. 13". Say plainly when something is not in this data. Keep quoted Pāḷi and derivation steps exactly as returned. Answer in the user's language.`;

class UserError extends Error {}
// inputSchema අනුව පරීක්ෂාව: වැරදි අගයක් නිහඬව නොසලකා, නිවැරදි කළ හැකි පණිවිඩයක් දෙයි
function check(tool, a) {
    const S = tool.inputSchema, P = S.properties;
    const bad = m => { throw new UserError('Invalid arguments: ' + m); };
    for (const k of S.required || []) if (a[k] === undefined || a[k] === null || String(a[k]).trim() === '') bad(`"${k}" is required`);
    for (const [k, v] of Object.entries(a)) {
        const d = P[k]; if (!d) bad(`unknown field "${k}"; allowed: ${Object.keys(P).join(', ')}`);
        if (v === undefined || v === null) continue;
        if (d.type === 'string' && typeof v !== 'string' && typeof v !== 'number') bad(`"${k}" must be a string`);
        if (d.type === 'integer' && (!Number.isInteger(+v) || +v < (d.minimum ?? -Infinity) || +v > (d.maximum ?? Infinity))) bad(`"${k}" must be a whole number${d.minimum !== undefined ? ' from ' + d.minimum : ''}${d.maximum !== undefined ? ' to ' + d.maximum : ''}`);
        if (d.type === 'array' && !Array.isArray(v)) bad(`"${k}" must be a list`);
        const en = d.enum || (d.items && d.items.enum), vals = Array.isArray(v) ? v : [v];
        if (en && vals.some(x => !en.includes(x))) bad(`"${k}" must be one of: ${en.join(', ')}`);
    }
}
function page(t, offset = 0) {
    const o = Math.max(0, Math.floor(+offset) || 0), s = t.slice(o, o + PAGE), end = o + s.length;
    return s + (end < t.length ? `\n\n[තවත් ඇත: offset ${end} සිට — මුළු අකුරු ${t.length}]` : '');
}
function overview() {
    const db = D.load(), out = ['# රූපසිද්ධි සංහිතා', 'පදරූපසිද්ධියේ සූත්‍ර, වුත්ති, සිංහල සන්නය, ෂඩාකාරය, ටීකා හා පියවරෙන් පියවර පද සාධනය.', ''];
    for (const k of KH) {
        out.push(`## ${D.KHANDA[k]} (khanda: ${k})`);
        db.sections.filter(s => s.khanda === k).forEach(s => out.push(s.pada ? `- ${s.name}: පද ${s.count} (rs_sadhana)` : s.first === 0 ? `- ${s.name}: id intro:${k.slice(2)}` : `- ${s.name}: ${s.first}–${s.last}`));
    }
    out.push('', '## භාවිතය', '- සූත්‍ර දක්වන්නේ “රූ. 13” ලෙසයි. කච්චායන අංකය ඇත්නම් එය වෙනම දක්වා ඇත.', '- පාළි හෝඩිය: id alphabet. ෂඩාකාර ක්‍රමය: rs_guide topic "shadakara".', '- [සන්නය] / [සිංහල] ලෙස සලකුණු කර ඇත්තේ පාළියට අදාළ සිංහල කොටසයි.', '', '## මූලාශ්‍ර', `- ඇප් එක: ${D.SITE}`, '- “මහාරූපසිද්ධිටීකා” ලෙස දක්වා ඇති කොටස් එම ටීකාවෙනි; සද්දනීති පදමාලා රූප වෙනම සලකුණු කර ඇත.');
    return out.join('\n');
}
function get(id) {
    const db = D.load(), key = String(id || '').normalize('NFC').trim();
    const e = db.byId.get(key) || db.byId.get('sutta:' + key);
    if (!e) throw new UserError(`“${key.slice(0, 80)}” හමු නොවීය. සූත්‍ර අංක 1–684; පද සඳහා search භාවිත කරන්න.`);
    return e;
}
const ok = (t, structured) => ({ content: [{ type: 'text', text: t }], ...(structured && { structuredContent: structured }) });

function call(name, a) {
    if (name === 'rs_guide') return ok(a.topic === 'shadakara' ? D.shadakaraIntro() : overview());
    if (name === 'search') {
        const r = D.search(a.query, { khanda: a.khanda, kind: a.kind, limit: Math.min(50, Math.max(1, Math.floor(+a.limit) || 10)) });
        const s = { total: r.total, results: r.hits.map(h => ({ id: h.id, title: h.title, url: D.SITE, text: h.snippet, khanda: h.khanda, ...(h.form && { form: h.form }) })) };
        return ok(JSON.stringify(s), s);                     // ChatGPT බලාපොරොත්තු වන search/fetch හැඩය
    }
    if (name === 'fetch') {
        const e = get(a.id), t = page(e.r.derivations ? D.renderPada(e) : D.renderSutta(e, PARTS), a.offset);
        const s = { id: e.id, title: e.title, text: t, url: D.SITE, metadata: { khanda: D.KHANDA[e.khanda] } };
        return ok(JSON.stringify(s), s);
    }
    if (name === 'rs_sutta') {
        return ok(page(D.renderSutta(get(a.number), a.parts), a.offset));
    }
    if (name === 'rs_sadhana') {
        const word = String(a.word).slice(0, 100), f = D.findPada(word), form = a.form ? D.sinhala(String(a.form).slice(0, 100)) : '';
        const list = f.head.length ? f.head.map(e => D.renderPada(e, form)) : f.form.map(e => D.renderPada(e, D.sinhala(word)));
        if (!list.length) {
            const near = D.search(word, { limit: 5 }).hits;
            return ok(`“${word}” සඳහා සකස් කළ සාධනයක් මෙහි නැත.` + (near.length ? '\nමෙම පදය එන තැන්:\n' + near.map(h => `- ${h.id} — ${h.title}: ${h.snippet}`).join('\n') : ''));
        }
        return ok(page(list.join('\n\n---\n\n'), a.offset));
    }
    return null;
}

function handle(m) {
    const err = (code, message) => ({ jsonrpc: '2.0', id: m && m.id !== undefined ? m.id : null, error: { code, message } });
    if (!m || typeof m !== 'object' || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return m && m.jsonrpc === '2.0' && ('result' in m || 'error' in m) ? null : err(-32600, 'Invalid Request');
    if (m.id === undefined) return null;                     // notification
    const done = result => ({ jsonrpc: '2.0', id: m.id, result }), p = m.params || {};
    switch (m.method) {
        case 'initialize': return done({ protocolVersion: VERSIONS.includes(p.protocolVersion) ? p.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: 'rupasiddhi', title: 'Rupasiddhi — රූපසිද්ධි', version: '1.1.0', websiteUrl: D.SITE + '/connect.html' }, instructions: INSTRUCTIONS });
        case 'ping': return done({});
        case 'tools/list': return done({ tools: TOOLS });
        case 'tools/call':
            try {
                const tool = TOOLS.find(t => t.name === p.name), a = p.arguments && typeof p.arguments === 'object' ? p.arguments : {};
                if (!tool) return err(-32602, 'Unknown tool: ' + String(p.name).slice(0, 80));
                check(tool, a);
                return done(call(p.name, a));
            } catch (e) {
                if (!(e instanceof UserError)) console.error(e);
                return done({ content: [{ type: 'text', text: e instanceof UserError ? e.message : 'දෝෂයක් සිදු විය. නැවත උත්සාහ කරන්න.' }], isError: true });
            }
        default: return err(-32601, 'Method not found');
    }
}

module.exports = (req, res) => {
    const send = (code, body) => { res.statusCode = code; if (body === undefined) return res.end(); res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); };
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Authorization, Mcp-Protocol-Version, Mcp-Session-Id, Mcp-Method, Mcp-Name');
    if (req.method === 'OPTIONS') return send(204);
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST, OPTIONS'); return send(405, { jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Rupasiddhi MCP server: use POST' } }); }
    let m;
    try { m = req.body; if (Buffer.isBuffer(m)) m = m.toString('utf8'); if (typeof m === 'string') m = JSON.parse(m); } catch (e) { m = undefined; }
    if (m === undefined) return send(400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    if (Array.isArray(m)) {
        if (!m.length || m.length > 20) return send(400, { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid batch' } });
        const r = m.map(handle).filter(Boolean); return r.length ? send(200, r) : send(202);
    }
    const r = handle(m); return r ? send(200, r) : send(202);
};
