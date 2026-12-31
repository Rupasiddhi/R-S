// ගාථා විග්‍රහය හා බන්ධනය: ඇප් එකේ "ගාථා" පිටුවේ (js/vutta-view.js) තොරතුරුම Markdown ලෙස.
// ගරු ලහු, ගණ හා වුත්තය ගණනය කරන්නේ ඇප් එකේ js/vutta.js එන්ජිමමයි; AI එක නොවේ. පාඨ ගබඩා නොකරයි.
'use strict';
const fs = require('fs'), path = require('path'), TR = require('./translate.js'), ROOT = path.join(__dirname, '..', '..');
const PROMPT = require('../../js/ai-prompt.js');
// ප්‍රතිඵලය එකවර කියවිය හැකි විය යුතුය (api/mcp.js: GPAGE 30000): දිගු නම් පොදු ශබ්දකෝෂ අර්ථ හා වෙනත් සන්දර්භවල විවරණ මුලින් අඩු කරයි
const MAX = 29900, LIMS = [{ bj: 5000, at: 6000, n: 6 }, { bj: 5000, at: 6000, n: 6, dict: 2, other: 2 }, { bj: 5000, at: 5000, n: 5, dict: 1, other: 0 }, { bj: 4000, at: 4000, n: 3, dict: 0, other: 0 }, { bj: 3000, at: 3000, n: 3, dict: 0, other: 0, roots: 0 }];
const PARTS = ['vutta', 'words', 'translation', 'commentary'];
const GM = require('../../js/gatha-md.js'), { MARK, WN, BK, KEY, SRC, sign, table, quote, verse, bookText } = GM;
let B = null;
const book = () => { if (!B) { B = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/21_vutta/vutta.json'), 'utf8')); B.by = new Map(B.v.map(x => [x.n, x])); } return B; };
GM.setBook(book);
const roman = E => t => E.toRoman(String(t).normalize('NFC')).toLowerCase().replace(/ṁ/g, 'ṃ');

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
// method: true → AI එකට පරිවර්තනය ලියන ක්‍රමයද සමඟ (rs_gatha); false → ඇප් එකේ විග්‍රහය පමණි (rs_pdf)
async function gatha({ text, parts }, method = true, lvl = 0) {
    const X = await TR.engine(), t = TR.sinhalaText(X.E, String(text).normalize('NFC').trim()), want = parts && parts.length ? parts : PARTS, has = p => want.includes(p), Y = Object.assign({ S: X.E.toSinhala }, X), r = X.V2.analyse(roman(X.E)(t));
    if (!r.verses.length) return { error: 'පාළි ගාථාවක් දෙන්න (සිංහල හෝ රෝම අකුරින්).' };
    const o = ['# ගාථා විග්‍රහය', quote(t)], tr = has('translation'); let ref = '';
    if (has('vutta')) r.verses.forEach((v, i) => o.push(verse({ V: X.V2, S: Y.S }, r.syl, v, i, r.verses.length)));
    if (has('words')) o.push('## පද විග්‍රහය', 'පදයේ පළමු විග්‍රහය පමණි; සන්දර්භයට ගැළපෙන්නේදැයි බලන්න. (Digital Pāḷi Dictionary, පාලි-සිංහල ශබ්දකෝෂ)', await words(Y, t));
    if (tr || has('commentary')) {
        const M = X.M, ps = (await M.search(t)).slice(0, 8), used = []; for (const p of ps) p.at = await M.atSearch(p.text).catch(() => null);
        const m = await M.message(tr ? t : '', ps, '', b => used.push(...b), LIMS[lvl]), re = k => new RegExp(`<${k}>\\n([\\s\\S]*?)\\n</${k}>\\n*`), tag = k => (m.match(re(k)) || [])[1] || '';
        if (tr) { const b = tag('buddha_jayanti_translation'); o.push('## බුද්ධ ජයන්ති ත්‍රිපිටක පරිවර්තනය', b || 'මේ පාඨයට ජයන්ති පරිවර්තනයක් හමු නොවීය.'); }
        if (has('commentary')) { const c = tag('commentary'), l = tag('source_location'); if (l) o.push(`**පාඨය එන තැන:** ${l.replace(/\n/g, '; ')}`); o.push('## අට්ඨකථා හා ටීකා විවරණ', c || 'මේ පාඨයට විවරණයක් හමු නොවීය.'); if (c) o.push('පාළි පෙළ © Vipassana Research Institute.'); }
        // විග්‍රහයේ දැනටමත් ඇති කොටස් නැවත නොයවයි
        if (tr) ref = ['buddha_jayanti_translation', ...(has('commentary') ? ['commentary'] : [])].reduce((s, k) => s.replace(re(k), ''), m);
    }
    const body = [...o, SRC].join('\n\n'); if (!tr || !method) return { text: body };
    const out = `# How to answer
1. Give the user the analysis inside <app_analysis> in full and in the same order, with its tables, rule quotations and source line. The app computed it: do not change, shorten or recompute it.
2. Then, under the heading “# පරිවර්තනය (AI)”, translate the whole verse yourself by the method below, with all of its sections: සන්නය, පරිවර්තනය, පදච්ඡේදය, පද සම්බන්ධය, අන්වය, සටහන්. Its quality rests on the anvaya: a verse has its words out of order for the metre, so first resolve every sandhi and compound, find the finite verb and its kattā and kamma, join each adjective to its noun and restore the prose order (a word such as සිරසා, which tells how the action is done, goes after the kamma and its adjectives, directly before the verb); only then write the Sinhala, following that anvaya. The word table shows only the first possible analysis of each word: choose the one that fits the verse. Check the result against the Jayanti translation and the commentary in the analysis.
3. Close with one line saying that this translation is by AI and may contain errors, then one line offering the whole answer as a PDF. If the user wants it, call rs_pdf with items ["gatha:" followed by the verse] and, in content, your translation sections only.

<app_analysis>
${body}
</app_analysis>

# Method for the translation
${PROMPT.systemFor('all')}

# Text and reference material
${ref}`;
    return out.length > MAX && lvl < LIMS.length - 1 ? gatha({ text, parts }, method, lvl + 1) : { text: out };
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
