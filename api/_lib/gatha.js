// ගාථා විග්‍රහය හා බන්ධනය: ඇප් එකේ "ගාථා" පිටුවේ (js/vutta-view.js) තොරතුරුම Markdown ලෙස.
// ගරු ලහු, ගණ හා වුත්තය ගණනය කරන්නේ ඇප් එකේ js/vutta.js එන්ජිමමයි; AI එක නොවේ. පාඨ ගබඩා නොකරයි.
'use strict';
const fs = require('fs'), path = require('path'), TR = require('./translate.js'), ROOT = path.join(__dirname, '..', '..');
const LIM = { bj: 5000, at: 6000, n: 6 }, MARK = { G: '∪', L: '−' }, WN = { G: 'ගරු', L: 'ලහු' }, INV = { ම: 'GG', න: 'LLLL', භ: 'GLL', ජ: 'LGL', ස: 'LLG', ග: 'G', ල: 'L' };
const PARTS = ['vutta', 'words', 'translation', 'commentary'], BK = 'වුත්තාලංකාරය (වුත්තෝදය වර්ණනාව)';
const KEY = '∪ = ගරු (මත්තා 2), − = ලහු (මත්තා 1); වුත්තාලංකාරයේ සලකුණු ක්‍රමය. තද අකුරින්: නොගැළපෙන අක්ෂර.';
const SRC = `මූලාශ්‍ර: ${BK}, වුත්තෝදය, සුබෝධාලඞ්කාරය (යති), නමක්කාරපාළි හා ටීකා (උදාහරණ). වුත්තය හඳුනාගත්තේ රූපසිද්ධි ඇප් එකේ ස්වයංක්‍රීය එන්ජිමෙනි.`;
let B = null;
const book = () => { if (!B) { B = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/21_vutta/vutta.json'), 'utf8')); B.by = new Map(B.v.map(x => [x.n, x])); } return B; };
const sign = p => [...p].map(c => MARK[c] || '·').join(' '), cell = s => String(s).replace(/\|/g, '/').replace(/\s*\n\s*/g, ' ');
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map(r => `| ${r.map(cell).join(' | ')} |`).join('\n');
const quote = t => `> ${String(t).trim().replace(/\s*\n\s*/g, '\n> ')}`;
const roman = E => t => E.toRoman(String(t).normalize('NFC')).toLowerCase().replace(/ṁ/g, 'ṃ');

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
/* ---------- පද ---------- */
async function words({ E, V, PS, S }, text) {
    const seen = new Set(), rows = []; await PS.ready().catch(() => null);
    for (const w of V.tokens(text).slice(0, 90)) {
        if (seen.has(w.r)) continue; seen.add(w.r); const a = await E.analyze(w.r).catch(() => null), g = a && a.analyses && a.analyses[0], sp = !g && a && a.splits && a.splits[0];
        if (!g) { rows.push([S(w.r), sp ? sp.parts.map(S).join(' + ') : 'විග්‍රහයක් හමු නොවීය', '']); continue; }
        const n = E.nounKind(g), pos = n ? [n.t, g.r.pos === 'adj' ? 'විශේෂණ' : '', n.g].filter(Boolean).join(' · ') : (E.POS[g.r.pos] || g.r.pos).split(' (')[0];
        const si = [...new Set(PS.find([g.r.lemma, E.basicForm(g)]).flatMap(e => PS.units(e.html).slice(0, 4)))].slice(0, 4), en = g.senses.slice(0, 2).map(s => s.en).filter(Boolean).join('; ');
        const inf = [...new Set(g.inflected.map(l => String(l.text || '').split(' · ').filter(x => x && !(n && x === n.g) && x !== 'පරස්සපද').join(' ')).filter(Boolean))].slice(0, 3).join(' / ');
        rows.push([S(w.r), [pos, inf].filter(Boolean).join(' — '), si.join(' · ') || en]);
    }
    return table(['පදය', 'විග්‍රහය', 'අර්ථය'], rows);
}
async function gatha({ text, parts }) {
    const X = await TR.engine(), t = String(text).normalize('NFC').trim(), want = parts && parts.length ? parts : PARTS, has = p => want.includes(p), Y = Object.assign({ S: X.E.toSinhala }, X), r = X.V2.analyse(roman(X.E)(t));
    if (!r.verses.length) return { error: 'පාළි ගාථාවක් දෙන්න (සිංහල හෝ රෝම අකුරින්).' };
    const o = ['# ගාථා විග්‍රහය', quote(t)];
    if (has('vutta')) r.verses.forEach((v, i) => o.push(verse({ V: X.V2, S: Y.S }, r.syl, v, i, r.verses.length)));
    if (has('words')) o.push('## පද විග්‍රහය', 'පදයේ පළමු විග්‍රහය පමණි; සන්දර්භයට ගැළපෙන්නේදැයි බලන්න. (Digital Pāḷi Dictionary, පාලි-සිංහල ශබ්දකෝෂ)', await words(Y, t));
    if (has('translation') || has('commentary')) {
        const M = X.M, ps = (await M.search(t)).slice(0, 8), used = []; for (const p of ps) p.at = has('commentary') ? await M.atSearch(p.text).catch(() => null) : null;
        const m = await M.message('', ps, '', b => used.push(...b), LIM), tag = k => ((m.match(new RegExp(`<${k}>\\n([\\s\\S]*?)\\n</${k}>`)) || [])[1] || '');
        if (has('translation')) { const b = tag('buddha_jayanti_translation'); o.push('## පරිවර්තනය (බුද්ධ ජයන්ති ත්‍රිපිටකය)', b || 'මේ පාඨයට ජයන්ති පරිවර්තනයක් හමු නොවීය. (පරිවර්තනයක් අවශ්‍ය නම්: rs_translate)'); }
        if (has('commentary')) { const c = tag('commentary'), l = tag('source_location'); if (l) o.push(`**පාඨය එන තැන:** ${l.replace(/\n/g, '; ')}`); o.push('## අට්ඨකථා හා ටීකා විවරණ', c || 'මේ පාඨයට විවරණයක් හමු නොවීය.'); if (c) o.push('පාළි පෙළ © Vipassana Research Institute.'); }
    }
    return { text: [...o, SRC].join('\n\n') };
}
/* ---------- වුත්ත විස්තර හා බන්ධනය ---------- */
const VET = { 29: 'GLGLG', 30: 'GLGLGG', 31: 'GLLGG' }, AR = { 17: ['30', '27'], 25: ['30', '30'], 26: ['27', '27'], 27: ['27', '30'] };
const MORE = { 17: 'අරියා', 25: 'ගීති', 26: 'උපගීති', 27: 'උග්ගීති', 28: 'අරියාගීති', 29: 'වෙතාලීය', 30: 'ඔපච්ඡන්දසක', 31: 'ආපාතලිකා', 39: 'මත්තාසමක', 40: 'විසිලොක', 41: 'වානවාසිකා', 42: 'චිත්‍රා', 43: 'උපචිත්‍රා', 44: 'පාදාකුලක', 65: 'උපජාති', 118: 'වත්ත', 119: 'පථ්‍යාවත්ත' };
function plan(V, no) {
    const four = f => [0, 1, 2, 3].map(f), P = i => `${i + 1} පාදය`, ms = V.SAMA.filter(m => m.no === no), a = V.ADDHA.find(m => m.no === no);
    if (no === 118 || no === 119) return four(i => ({ l: P(i), rules: [{ p: no === 119 && i % 2 ? 'XXXXLGLX' : 'XXXXLGGX', vatta: 1 }], tip: `අක්ෂර 8. මුල් අක්ෂර 4න් පසු ${no === 119 && i % 2 ? 'ජගණය (− ∪ −)' : 'යගණය (− ∪ ∪)'}; පළමු අක්ෂරයට පසු සගණ, නගණ නොයෙදේ` }));
    if (ms.length) return four(i => ({ l: P(i), rules: ms.map(m => ({ p: m.p })), yati: ms[0].yati, tip: `${ms.map(m => `${m.g}  [${sign(m.p)}]`).join(' හෝ ')}${ms[0].yati ? ` · යතිය: ${ms[0].yati.join(', ')} අක්ෂරවලින්` : ''}` }));
    if (a) return four(i => ({ l: P(i), rules: [{ p: i % 2 ? a.q : a.p }], tip: `${i % 2 ? a.g2 : a.g}  [${sign(i % 2 ? a.q : a.p)}]` }));
    if (no === 65) return four(i => ({ l: P(i), rules: [63, 64].map(n => ({ p: V.byNo(n).p })), tip: `ඉන්දවජිරා [${sign(V.byNo(63).p)}] හෝ උපෙන්දවජිරා [${sign(V.byNo(64).p)}]` }));
    if (VET[no]) return four(i => ({ l: P(i), rules: [{ vet: i % 2 ? 8 : 6, tail: VET[no] }], tip: `මුලින් මත්තා ${i % 2 ? '8 (නොකඩවා ලහු හයක් නැතිව)' : '6'}, අගින් ${sign(VET[no])}` }));
    if (no >= 39 && no <= 44) return four(i => ({ l: P(i), rules: [{ ms: 1 }], kind: no < 44 ? no : 0, tip: 'මත්තා 16; අග ගරු' }));
    if (AR[no]) return AR[no].map((t, i) => ({ l: ['පූර්වාර්ධය', 'අපරාර්ධය'][i], rules: [{ ar: t }], tip: t === '30' ? 'මත්තා 30: මත්තා 4 බැගින් ගණ 7ක් හා ගරුවක්. ඔත්තේ ගණ ජගණ නොවේ; 6 වැන්න ජගණ හෝ ලහු 4' : 'මත්තා 27: 6 වන ගණය වෙනුවට එක් ලහුවක් පමණි; ඔත්තේ ගණ ජගණ නොවේ' }));
    return null;
}
const nameKey = R => t => R(t).replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/([a-z])\1+/g, '$1').replace(/[aeiou]m$/, '').replace(/[aeiou]$/, '');
function findMetre(V, R, q) {
    const s = String(q).trim(); if (/^\d+$/.test(s)) return +s >= 1 && +s <= 137 ? [+s] : [];
    const k = nameKey(R), key = k(s), L = [...V.SAMA.map(m => [m.no, m.name]), ...V.ADDHA.map(m => [m.no, m.name]), ...Object.entries(MORE).map(([n, m]) => [+n, m])]; if (!key) return [];
    if (/ශ්ලෝක|සිලෝක|අනුෂ්ටු/.test(s) || /^(silok|s?h?lok|anu(s|sh)?th?ub)/.test(key)) return [119];               // සිලෝකය = අනුට්ඨුභ වත්තය
    const e = L.filter(x => k(x[1]) === key), p = e.length ? e : key.length > 3 ? L.filter(x => k(x[1]).startsWith(key) || key.startsWith(k(x[1]))) : []; return [...new Set(p.map(x => x[0]))];
}
const keep = () => ['## වෘත්තය රැකීමේ විධි (ඡන්දානුරක්ඛණ)', 'අර්ථය නොවෙනස්ව ගරු ලහු ගළපා ගැනීමට ග්‍රන්ථවල පෙන්වා ඇති විධි; පරෙස්සමින් පමණක් යොදන්න.', book().keep.map(k => `- **${k.h}**${/^[GL]{2}$/.test(k.w) ? ` (${WN[k.w[0]]} → ${WN[k.w[1]]})` : ''}: ${k.x.map(([a, b]) => `${a} → ${b}`).join('; ')} — ${k.s ? `රූ. ${k.s[1]}` : k.c}`).join('\n'), '## යති නියම', book().yati.map(y => `> ${y.p}\n> — ${y.c}\n\n${y.a}`).join('\n\n')].join('\n\n');
function checkLine(V, S, R, line, p) {
    const rs = p.rules.map(q => V.check(R(line), q)), i = rs.reduce((b, c, k) => (c.ok && !rs[b].ok || c.ok === rs[b].ok && c.err.length + c.need.length < rs[b].err.length + rs[b].need.length ? k : b), 0), c = rs[i], rule = p.rules[i], err = c.err.map(x => x.t.replace(/“([^”]+)”/g, (m, s) => `“${S(s)}”`)), t = c.syl.map(s => S(V.text(s)));
    if (rule.p && c.need) err.push(`තව අක්ෂර ${c.need.length}ක් අවශ්‍යයි: ${sign(c.need)}`);
    if (rule.p && c.cells.includes('wait') && !c.ok) err.push('අවසාන හ්‍රස්වය ගරු වීමට ඊළඟ පදය සංයෝගයකින් ආරම්භ විය යුතුය');
    if (p.kind && c.ok && !(c.kinds || []).includes(p.kind)) err.push(`${V.MS[p.kind]} ලක්ෂණය (${p.kind}) නැත; ඇත්තේ ${c.kinds.map(k => V.MS[k]).join(', ')}`);
    if (p.yati) { let k = 0; p.yati.slice(0, -1).forEach(n => { k += n; if (c.syl.length > k && !c.syl[k - 1].z && !(V.midWord(c.syl, k) || {}).ok) err.push(`${k} වන අක්ෂරයෙන් පසු යතිය පදයක් මැදට වැටේ; එක් පසක ඇත්තේ එක් අක්ෂරයකි`); }); }
    if (!c.ok && !err.length) err.push(rule.vet ? `මුල මත්තා ${rule.vet}ක් හා පාදාන්තය ${sign(rule.tail)} සම්පූර්ණ නැත` : `සම්පූර්ණ නැත: මත්තා ${c.matta || 0}${c.goal ? ` / ${c.goal}` : ''}`);
    const ok = c.ok && !err.length, w = c.w.map((x, k) => (x.w === 'X' ? (rule.p && (rule.p[k] === 'L' || k < rule.p.length - 1) ? 'L' : 'G') : x.w)), rows = [['අක්ෂර', ...t]]; if (rule.p) rows.push(['අවශ්‍ය', ...t.map((_, k) => (rule.p[k] ? MARK[rule.p[k]] || '·' : '+'))]); rows.push(['ඔබේ', ...w.map((x, k) => (c.cells[k] === 'bad' || c.cells[k] === 'over' ? `**${MARK[x]}** ✗` : MARK[x]))]);
    return { ok, text: `**${p.l}: ${line.trim() || '(හිස්)'}** — ${ok ? '✓ නිවැරදියි' : '✗ නිවැරදි කළ යුතුය'}\n\n${t.length ? table(['', ...t.map((_, k) => k + 1)], rows) : ''}${err.length ? `\n\n${err.map(x => `- ${x}`).join('\n')}` : ''}` };
}
async function synonyms(X, word, need) {
    const { E, AB, V2: V } = X, S = E.toSinhala, r = (roman(E)(word).match(/[a-zāīūṅñṭḍṇḷṃ]+/) || [])[0]; if (!r) return '';
    await AB.ready(); const a = await E.analyze(r).catch(() => null), lem = [...new Set([...((a && a.analyses) || []).map(g => g.r.lemma), r, r.replace(/o$|aṃ$/, 'a')])], seen = new Set(), o = [`## සමානාර්ථ පද: ${S(r)}  [${sign(V.weights(r))}]`];
    for (const l of lem) for (const x of AB.find(l, () => false)) if (!seen.has(x.no) && seen.size < 6) { seen.add(x.no); const t = x.text.replace(/\*\*/g, ''), w = [...new Set(t.toLowerCase().replace(/\([^)]*\)+/g, ' ').replace(/[’‘']/g, '').match(/[a-zāīūṅñṭḍṇḷṃ]+/g) || [])].filter(q => V.weights(q).length > 1); o.push(`${quote(S(t.toLowerCase()))}\n> — අභිධානප්පදීපිකා ${x.no} · ${S(x.head.toLowerCase())}\n\n${w.map(q => `${S(q)} [${sign(V.weights(q))}]`).join(', ')}`); }
    o.push(seen.size ? 'එකම ගාථාවේ වෙනත් අර්ථ ඇති පදද තිබිය හැක. අර්ථයත්, විභක්තියත් තෝරාගත යුතුය; මෙහි බලන්නේ ගරු ලහු පමණි.' : 'අභිධානප්පදීපිකාවේ මේ පදය හමු නොවීය.'); return o.join('\n\n');
}
async function vutta({ metre, lines, synonyms_of: syn }) {
    const X = await TR.engine(), V = X.V2, S = X.E.toSinhala, R = roman(X.E), o = [];
    if (lines && lines.length && !metre) return { error: 'Invalid arguments: give "metre" with "lines". To find the metre of an existing verse, use rs_gatha.' };
    if (metre) {
        const f = findMetre(V, R, metre); if (!f.length) return { error: `“${String(metre).slice(0, 60)}” නමින් වුත්තයක් හමු නොවීය. නම් හා අංක සඳහා rs_vutta තර්ක නොමැතිව භාවිත කරන්න.` };
        if (f.length > 1) return { error: `“${String(metre).slice(0, 60)}” නමට ගැළපෙන වුත්ත කිහිපයකි: ${f.map(n => `${(V.byNo(n) || {}).name || MORE[n]} (${n})`).join(', ')}. අංකය දෙන්න.` };
        const no = f[0], P = plan(V, no), nm = (V.byNo(no) || {}).name || MORE[no]; o.push(`# වුත්තෝදය ${no}${nm ? ` — ${nm}` : ''}`); if (P) o.push(KEY, P.map(p => `- ${p.l}: ${p.tip}`).join('\n'));
        if (lines && lines.length) {
            if (!P) return { error: `වුත්තෝදය ${no} සඳහා පාද පරීක්ෂාවක් නැත. පරීක්ෂා කළ හැකි වුත්ත: rs_vutta (තර්ක නොමැතිව).` };
            if (lines.length > P.length) return { error: `Invalid arguments: at most ${P.length} lines for this metre, one ${P.length === 2 ? 'half-verse' : 'pāda'} per line` };
            const r = lines.map((l, i) => checkLine(V, S, R, String(l), P[i])), n = r.filter(x => x.ok).length; o.push('## බැඳි පාද පරීක්ෂාව', `පාද ${r.length}න් ${n}ක් නිවැරදියි.${n === P.length ? ' ගාථාව වුත්තයට සම්පූර්ණයෙන් ගැළපේ.' : ''} (ව්‍යාකරණය හා අර්ථය මෙයින් පරීක්ෂා නොකෙරේ.)`, ...r.map(x => x.text)); if (n < r.length) o.push(keep());
        } else o.push('## පොතේ පෙළ', bookText(no, 5), ...(P ? [keep()] : []));
    }
    if (syn) o.push(await synonyms(X, syn));
    if (!o.length) {
        const row = m => `- ${m.no}. ${m.name} — ${m.g2 ? `විසම: ${m.g}; සම: ${m.g2}` : `${m.g} (අක්ෂර ${m.p.length})`}${m.yati ? `; යති ${m.yati.join(', ')}` : ''}`;
        o.push('# වුත්ත ලැයිස්තුව', 'අංක: වුත්තෝදය ගාථා අංක (1–137). 28 හා 120–127 හැර අනෙක් සියල්ලට බැඳි පාද lines මගින් පරීක්ෂා කළ හැක.', '## මත්තා වුත්ති', Object.entries(MORE).filter(([n]) => n < 65).map(([n, m]) => `- ${n}. ${m}`).join('\n'), '## සම වුත්ති', V.SAMA.map(row).join('\n'), '- 65. උපජාති — ඉන්දවජිරා හා උපෙන්දවජිරා මිශ්‍ර', '## අඩ්ඪසම වුත්ති', V.ADDHA.map(row).join('\n'), '## විසම වුත්ති', '- 118. වත්ත\n- 119. පථ්‍යාවත්ත (සිලෝක; අක්ෂර 8)\n- 120–127. විපරීතපථ්‍යාවත්ත, චපලාවත්ත, විපුලා ආදිය');
    }
    return { text: [...o, SRC].join('\n\n') };
}
// පරිවර්තනයට (translate.js): පාඨය ගාථාවක් නම් එහි වුත්ත විග්‍රහය; ගද්‍ය නම් ''
function verseOnly(X, text) {
    const r = X.V2.analyse(roman(X.E)(text)), ok = v => (v.P.length >= 2 && v.hit) || (v.P.length >= 4 && (v.nearVatta || v.nearVet || (v.near || []).length)); if (!r.verses.length || !r.verses.every(ok)) return '';
    return r.verses.map((v, i) => verse({ V: X.V2, S: X.E.toSinhala }, r.syl, v, i, r.verses.length)).join('\n\n');
}
module.exports = { gatha, vutta, verseOnly, PARTS, SRC };
