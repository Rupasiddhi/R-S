/* ගාථාවක වුත්ත විග්‍රහය Markdown ලෙස: ඇප් එකේ PDF එකටත් (js/vutta-view.js) Claude සම්බන්ධතාවටත් (api/_lib/gatha.js) පොදුය.
   ගරු ලහු, ගණ හා වුත්තය ගණනය කරන්නේ js/vutta.js එන්ජිමයි. */
(function (root) {
'use strict';
const MARK = { G: '∪', L: '−' }, WN = { G: 'ගරු', L: 'ලහු' }, INV = { ම: 'GG', න: 'LLLL', භ: 'GLL', ජ: 'LGL', ස: 'LLG', ග: 'G', ල: 'L' };
const BK = 'වුත්තාලංකාරය (වුත්තෝදය වර්ණනාව)';
const KEY = '∪ = ගරු (මත්තා 2), − = ලහු (මත්තා 1); වුත්තාලංකාරයේ සලකුණු ක්‍රමය. තද අකුරින්: නොගැළපෙන අක්ෂර.';
const SRC = `මූලාශ්‍ර: ${BK}, වුත්තෝදය, සුබෝධාලඞ්කාරය (යති), නමක්කාරපාළි හා ටීකා (උදාහරණ). වුත්තය හඳුනාගත්තේ රූපසිද්ධි ඇප් එකේ ස්වයංක්‍රීය එන්ජිමෙනි.`;
let book = () => ({ by: new Map() });                       // { by: Map අංකය → සූත්‍රය } — data/21_vutta/vutta.json
const setBook = f => { book = f; };
const sign = p => [...p].map(c => MARK[c] || '·').join(' '), cell = s => String(s).replace(/\|/g, '/').replace(/\s*\n\s*/g, ' ');
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map(r => `| ${r.map(cell).join(' | ')} |`).join('\n');
const quote = t => `> ${String(t).trim().replace(/\s*\n\s*/g, '\n> ')}`;

/* ---------- වුත්තය ---------- */
const JATI = { sama: 'සම වුත්ති', addha: 'අඩ්ඪසම වුත්ති', upajati: 'සම වුත්ති · උපජාති', vatta: 'විසම වුත්ති · වත්ත', vetaliya: 'මත්තා වුත්ති · වෙතාලීය ජාතිය', matta: 'මත්තා වුත්ති · මත්තාසමක ජාතිය', ariya: 'මත්තා වුත්ති · අරියා ජාතිය' };
function bookText(no, ex) {
    const x = book().by.get(no); if (!x) return '';
    return [quote(x.s), `> — වුත්තෝදය ${no}`, '', x.g && `**පද අරුත:** ${x.g}`, x.t.length && `**විස්තරය:** ${x.t.slice(0, 14).filter(t => !/(විසම|සම) පාදය$/.test(t.trim())).join('\n')}`, ex && x.ex.length && `**උදාහරණ ගාථා:**\n${x.ex.slice(0, ex).map(e => quote(e.t + (e.src ? ` — ${e.src}` : ''))).join('\n\n')}`].filter(v => v !== undefined && v !== false && v !== 0).join('\n');
}
// syl[a…] හා W → අක්ෂර: { t, w, why }
function cells(X, syl, a, W, pat) { let k = a; return W.map((x, i) => { const n = x.m || 1, c = { t: syl.slice(k, k + n).map(s => X.S(X.V.text(s))).join(''), w: pat ? pat[i] : x.w === 'X' ? 'G' : x.w, why: x.why, z: syl[k + n - 1].z }; k += n; return c; }); }
function groups(cs, gs, bad) { let k = 0; return table(['ගණය', 'අක්ෂර', 'සලකුණු', 'හේතුව'], gs.map(([l, n]) => { const o = k, g = cs.slice(k, k + n); k += n; return g.length ? [l, g.map((c, i) => (bad && bad.includes(o + i) ? `**${c.t}**` : c.t)).join(' · '), g.map(c => MARK[c.w]).join(' '), g.map(c => `${WN[c.w]}: ${c.why}`).join('; ')] : null; }).filter(Boolean)); }
function padas(X, syl, v) {
    const { V } = X, h = v.hit, o = [], gl = g => g.map(x => [V.NAME[x.g], x.n]), mt = cs => V.matta(cs.map(c => c.w).join(''));
    if (h && h.kind === 'ariya') {
        h.halves.forEach((x, i) => { const cs = cells(X, syl, x.a, x.w, x.g.map(q => (q.n === 2 ? 'GG' : INV[q.g])).join('')); o.push(`**${h.halves.length > 1 ? ['පූර්වාර්ධය', 'අපරාර්ධය'][i] : 'අර්ධය'}** — අක්ෂර ${cs.length} · මත්තා ${mt(cs)}`, groups(cs, x.g.map((q, k) => [`${k + 1}. ${V.NAME[q.g]}`, q.n])), `ගණ තුනකින් පසු පාදය බෙදෙන්නේ ${x.cut - x.a} වන අක්ෂරයෙන් පසුවයි (20–21).`); });
        return o.join('\n\n');
    }
    const nm = !h && v.near && v.near[0];
    v.P.forEach(([a], i) => {
        const cs = cells(X, syl, a, v.W[i]), w = cs.map(c => c.w).join(''), vat = h ? h.kind === 'vatta' : !!v.nearVatta && !(nm && nm.k <= 2); let g = gl(V.ganas(w)), l = '', bad = nm && (!v.nearVatta || nm.k <= 2) ? nm.d[i] : null;
        if (vat && cs.length === 8) { g = [['මුල් අක්ෂර 4', 4], ...gl(V.ganas(w.slice(4, 7))), [`අග ${WN[w[7]]}`, 1]]; if (/^LL[GL]/.test(w.slice(1, 4))) bad = [1, 2, 3]; }
        if (h && h.kind === 'vetaliya') { const k = h.heads[i]; g = [[`මුල මත්තා ${V.matta(w.slice(0, k))}`, k], ...gl(V.ganas(w.slice(k)))]; }
        if (h && h.kind === 'matta') { g = [['මත්තා 16', cs.length]]; const n = (h.per[i] || []).map(x => V.MS[x]); if (n.length) l = ` · ${n[0]}`; }
        if (h && h.kind === 'upajati') l = ` · ${h.per[i]}`; else if (nm && nm.per && bad) l = ` · ${nm.per[i]}${bad.length ? ' (ආසන්න)' : ''}`;
        const line = cs.map(c => c.t + (c.z ? ' ' : '')).join('').trim();
        o.push(`**${i + 1} පාදය: ${line}** — අක්ෂර ${cs.length}${V.CHANDAS[cs.length] && !(h && /vetaliya|matta/.test(h.kind)) ? ` (${V.CHANDAS[cs.length]})` : ''} · මත්තා ${mt(cs)}${l}`, `සලකුණු: ${sign(w)}`, groups(cs, g, bad));
    });
    return o.join('\n\n');
}
function yati(X, syl, v) {
    const { V } = X, o = [], h = v.hit, test = (at, l) => { if (at >= syl.length) return; if (syl[at - 1].z) { o.push(`✓ ${l}: පදයේ අවසානයේම ය.`); return; } const m = V.midWord(syl, at); o.push(m && m.ok ? `✓ ${l}: පදයක් මැදට වැටේ; දෙපසම අක්ෂර එකකට වඩා ඇති බැවින් වරදක් නොවේ.` : `⚠️ ${l}: පදයක් මැදට වැටේ, එක් පසක ඇත්තේ එක් අක්ෂරයකි (යතිහීන දෝෂයකි).`); };
    if (h && h.kind === 'ariya') h.halves.forEach((x, i) => { if (!i && h.halves.length > 1) test(x.b, 'පළමු අර්ධයේ අගය'); x.yati.forEach(([at, l]) => test(at, l)); });
    else {
        v.P.slice(0, -1).forEach(([, b], i) => { if (!syl[b - 1].z) test(b, `${i + 1} පාදයේ අගය`); }); if (!o.length) o.push('✓ සියලු පාද පදයක අවසානයෙන්ම අවසන් වේ.');
        if (h && h.yati) h.yati.forEach((ys, i) => ys.forEach((y, k) => test(y.at, `${i + 1} පාදයේ ${h.m.yati.slice(0, k + 1).reduce((a, b) => a + b, 0)} වන අක්ෂරයෙන් පසු`)));
    }
    return o.map(x => `- ${x}`).join('\n');
}
function verse(X, syl, v, i, n) {
    const { V } = X, h = v.hit, ttl = n > 1 ? `ගාථාව ${i + 1}: ` : '', o = [];
    if (h) {
        const gana = h.m ? (h.m.g2 ? `විසම පාද: ${h.m.g} · සම පාද: ${h.m.g2}` : `සෑම පාදයකම: ${h.m.g}`) : '';
        o.push(`## ${ttl}වුත්තය — ${h.name}`, [JATI[h.kind], h.of, ...(h.kinds || []).map(k => k[1]), h.note, gana].filter(Boolean).join(' · '));
        if (v.soft) o.push('⚠️ මෙහි හ්‍රස්වයකට පසු එන පදමුල සංයෝගයක් ඇතත් එම හ්‍රස්වය ලහු ලෙස ගෙන ඇත (වුත්තෝදය 8–9).');
        if (v.merged) o.push(`⚠️ අක්ෂර දෙකක් එකක් ලෙස ගෙන ඇත: ${[...new Set(v.W.flat().filter(c => c.m).map(c => c.why))].join('; ')}. පොතේ උදාහරණවල (67, 127) ක්‍රමය මෙයයි.`);
        if (h.kind === 'vatta' && h.bad.some(Boolean)) o.push(`⚠️ ${h.bad.map((x, k) => (x ? k + 1 : 0)).filter(Boolean).join(', ')} පාදයේ පළමු අක්ෂරයට පසු සගණයක් හෝ නගණයක් ඇත. වත්තයේ සාමාන්‍ය නියමයට (118) එය නොගැළපේ; ගාථාව වෙනස් නොකර එසේම තැබිය යුතුය (128).`);
        if (h.m && h.m.alt) o.push(h.m.alt); o.push(bookText(h.no));
        if (v.also.length) o.push(`**මේ ලක්ෂණයටද ගැළපේ:** ${v.also.map(a => `${a.name} (${a.no})`).join(', ')}`);
    } else if (v.P.reduce((a, [p, q]) => a + q - p, 0) < 14) o.push(`## ${ttl}වුත්තය — පාඨය කෙටි වැඩියි`, 'වුත්තය තීරණය කිරීමට සම්පූර්ණ ගාථාවක් හෝ අර්ධයක් දෙන්න.');
    else {
        const x = v.near && v.near[0]; o.push(`## ${ttl}වුත්තය — සාමඤ්ඤගාථා`, 'පොතේ එකදු වුත්තයකට හෝ සම්පූර්ණයෙන් නොගැළපේ.');
        if (x && (!v.nearVatta || x.k <= 2)) o.push(`- ${x.mix ? x.name : `ළඟම වුත්තය: ${x.name} (${x.no})`}.${x.k ? ` නොගැළපෙන අක්ෂර ${x.k}ක් පහත තද අකුරින් පෙන්වා ඇත.` : ''}`);
        if (v.nearVatta) o.push(`- වත්ත ජාතියට (118–127) සමීපයි. ${v.nearVatta.map((t, k) => (t ? `${k + 1} පාදය: ${t}` : '')).filter(Boolean).join('; ')}.`);
        if (v.nearVet) o.push(`- ${v.nearVet.name} (${v.nearVet.no}) වුත්තයට සමීපයි. ${v.nearVet.per.map((p, k) => (p.ok ? '' : `${k + 1} පාදය: ${p.m === null ? 'පාදාන්තය නොගැළපේ' : `මුල මත්තා ${p.m}ක් (${p.want}ක් විය යුතුය)`}`)).filter(Boolean).join('; ')}.`);
        o.push(bookText(128));
    }
    o.push(`## ${ttl}පාද, ගරු ලහු හා ගණ`, KEY, padas(X, syl, v), 'ගරු ලහු නියමය: වුත්තෝදය 7–8.', `## ${ttl}යතිය`, yati(X, syl, v), 'නියමය: වුත්තෝදය 10; සුබෝධාලඞ්කාර 48–53.');
    return o.join('\n\n');
}

root.GathaMd = { MARK, WN, BK, KEY, SRC, sign, table, quote, verse, bookText, setBook };
if (typeof module !== 'undefined' && module.exports) module.exports = root.GathaMd;
})(typeof window !== 'undefined' ? window : globalThis);
