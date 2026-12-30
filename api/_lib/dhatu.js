// ධාතු සෙවීම (rs_dhatu): ධාත්වත්ථවණ්ණනාව හා පාලි ධාතුපාඨය — js/dhatu.js, ඇප් එකේ පද විග්‍රහයේ දත්තම.
'use strict';
const TR = require('./translate.js');
async function dhatu({ word }) {
    const { E, DT } = await TR.engine(); await DT.ready();
    const w = E.toRoman(String(word).slice(0, 80).normalize('NFC').replace(/[√\s\d.]/g, '')).toLowerCase(); if (!/^[a-zāīūṅñṭḍṇḷṃ]+$/.test(w)) return { error: 'ධාතුවක් හෝ පාළි පදයක් දෙන්න (පච, gamu, බුද්ධො).' };
    const r = await E.analyze(w).catch(() => null), S = E.toSinhala, seen = new Set(), o = [], own = DT.isRoot(w);
    const say = (x, h) => { if (seen.has(x.no)) return; seen.add(x.no); o.push(`### √${x.roots.join(', √')} — ${x.artha}${x.ganaName ? ` (${x.ganaName} ගණය)` : ''}${h}\n${DT.NAME}, අංක ${x.no}\n\n${x.text}${x.notes.map(t => '\n* ' + t).join('')}`); };
    const pats = new Map(), put = f => f.p.forEach(x => pats.set(x.no, x)), tag = x => (x.def ? ' — මේ පදය මෙහි විග්‍රහ කර ඇත' : '');
    if (own) { const f = DT.find([w], []); f.v.forEach(x => say(x, '')); put(f); }
    for (const g of (r && r.analyses || []).slice(0, 4)) {
        const bare = g.r.root ? g.r.root.replace(/[√\d. ]/g, '') : '', f = DT.find([bare && E.citedRoot(g.r.root), bare], [w, g.r.lemma, E.basicForm(g)], bare && E.root(g.r.root) ? E.root(g.r.root)[0] : 0);
        if (bare && f.v.some(x => !seen.has(x.no))) o.push(`## “${S(g.r.lemma)}” — ශබ්දකෝෂය (DPD) අනුව ධාතුව √${S(E.citedRoot(g.r.root))}`);
        [...f.v, ...f.d].forEach(x => say(x, tag(x))); put(f);
    }
    if (!(r && r.analyses || []).length) DT.find([], [w]).d.forEach(x => say(x, tag(x)));
    if (!seen.size && !pats.size) return { text: `“${word}” සඳහා ධාතුවක් ${DT.NAME} හෝ ${DT.PNAME} තුළ හමු නොවීය.` };
    if (pats.size) o.push(`## ${DT.PNAME}\n` + [...pats.values()].map(x => `- ${x.no}. ${x.roots.map(k => '√' + k).join(' ')} — ${x.artha} (${x.ganaName})`).join('\n'));
    return { text: `# ධාතුව: ${S(w)}\n\n${o.join('\n\n')}\n\nමූලාශ්‍ර: ${DT.NAME} — ${DT.BY}; ${DT.PNAME} — ${DT.PBY}. එකම රූපයේ ධාතු කිහිපයක් ඇත්නම් පදයේ අර්ථයට ගැළපෙන එක තෝරන්න.` };
}
module.exports = { dhatu };
