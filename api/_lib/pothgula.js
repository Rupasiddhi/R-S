// පොත්ගුල (rs_library) හා පද නිරුක්තිය (rs_nirutti): js/pothgula.js හා data/23_pothgula — ඇප් එකේ දත්තම.
'use strict';
const fs = require('fs'), path = require('path'), DIR = path.join(__dirname, '../../data/23_pothgula'), D = require('./data.js'), TR = require('./translate.js');
require('../../js/pothgula.js'); const P = globalThis.Pothgula;
P.setLoader(async f => { const b = await fs.promises.readFile(path.join(DIR, f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); }); P.setSinhala(D.sinhala);
const V = require('../../js/vivarana.js'), VD = path.join(__dirname, '../../data/24_vivarana'); V.setLoader(async f => { const b = await fs.promises.readFile(path.join(VD, f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); });
const cite = b => [b.title, [b.author, b.year].filter(Boolean).join(', ')].filter(Boolean).join(' — '), scan = x => `- ${cite(x)} (පිටු ${x.pages}): ${x.src}`, ON = b => `OCR පාඨය: අකුරු වැරදි තිබිය හැක; උපුටන විට එය කියන්න. ${b.warn ? b.warn + ' ' : ''}මුද්‍රිත පොත: ${b.src}`, SCAN = 'PDF ලෙස පමණක් ඇති පොත් (පාඨය මේ දත්තවල නැත; tipitaka.lk හි කියවිය හැක)', clean = t => t.replace(/\u0002/g, '- ');
const nameOf = n => { const e = D.load().byId.get('sutta:' + n); return e ? e.name.replace(/\[\]\([^)]*\)/g, '') : ''; };
async function library({ book, section, query, sutta }) {
    const M = await P.ready();
    if (sutta !== undefined && sutta !== '') {
        const n = String(sutta).replace(/^(රූ|සූ)[. ]*/, '').trim(), L = P.forSutta(n).filter(x => !book || x.id === book); if (!nameOf(n)) return { error: `රූපසිද්ධි සූත්‍ර ${String(sutta).slice(0, 20)} හමු නොවීය.` };
        if (!L.length) return { text: `රූ. ${n} (${nameOf(n)}) සූත්‍රය පොත්ගුලේ පොත්වල සම්බන්ධ කර නැත.` };
        const T = await Promise.all(L.map(x => P.part(x.id, x.sec, x.line)));
        return { text: `# රූ. ${n}. ${nameOf(n)} — වෙනත් පොත්වල\n\n` + L.map((x, i) => `## ${cite(x.book)}\n(${x.title}; book: ${x.id}, section: ${x.sec})${x.book.warn ? '\n' + x.book.warn : ''}\n\n${clean(T[i])}`).join('\n\n') };
    }
    if (book && !P.meta(book)) return { error: 'පොත හමු නොවීය. ඇති පොත්: ' + M.books.map(b => b.id).join(', ') };
    if (query) {
        const r = await P.search(String(query).slice(0, 120), book, 25), bk = book ? [] : P.findBooks(String(query).slice(0, 120)), named = bk.length ? `නමින් ගැළපෙන පොත්:\n${bk.map(b => `- **${b.id}**: ${cite(b)}. ${b.about}`).join('\n')}\n\n` : ''; if (!r.hits.length) return { text: named + `“${String(query).slice(0, 120)}” පොත්ගුලේ හමු නොවීය.` };
        const sc = book ? [] : P.findScans(String(query).slice(0, 120)), scans = sc.length ? `${SCAN}:\n${sc.map(scan).join('\n')}\n\n` : '';
        return { text: named + scans + `ප්‍රතිඵල ${r.total}${r.total > r.hits.length ? ` (මුල් ${r.hits.length})` : ''}. සම්පූර්ණ පාඨයට book හා section දී නැවත කියවන්න.${book ? '' : ' OCR පොත්වල සෙවීමට book ද දෙන්න.'}\n\n` + r.hits.map(h => `- **${h.book}** · ${h.title} (book: ${h.id}, section: ${h.sec})\n  ${P.snippet(h.text, r.terms)}`).join('\n') };
    }
    if (!book) return { text: '# පොත්ගුල\n\n' + M.folders.map(([f, t]) => { const B = M.books.filter(b => b.f === f), s = (M.scans || []).filter(x => x.f === f); return `## ${t}\n` + B.map(b => `- **${b.id}**: ${cite(b)}. ${b.ocr ? `OCR පාඨය, මුද්‍රිත පිටු ${b.n}` : `${b.about} (කොටස් ${b.n})`}`).join('\n') + (s.length ? `${B.length ? '\n\n' : ''}${SCAN}:\n${s.map(scan).join('\n')}` : ''); }).join('\n\n') };
    const b = P.meta(book); if (b && b.ocr && (section === undefined || section === '')) return { text: `# ${cite(b)}\n${ON(b)}\n\nsection 0–${b.n - 1} = PDF පිටු 1–${b.n}. මේ පොත තුළ සෙවීමට book හා query දෙන්න.` }; if (section === undefined || section === '') return { text: `# ${cite(b)}\n${b.about}${b.scan ? `\nමුද්‍රිත පොත: https://tipitaka.lk/library/${b.scan}` : ''}\n\n## පටුන (section අංක)\n` + b.toc.map((x, i) => `${'  '.repeat(x[0] - 1)}- ${i}: ${x[1]}`).join('\n') };
    const B = await P.book(book), i = Number(section); if (!Number.isInteger(i) || !B[i]) return { error: `section 0–${B.length - 1} අතර අංකයක් විය යුතුය.` };
    return { text: `# ${B[i][1]}\n${cite(b)} (section ${i}/${B.length - 1})${b.ocr ? '\n' + ON(b) : b.warn ? '\n' + b.warn : ''}\n\n${clean(B[i][2]) || '(මේ මාතෘකාවේ පාඨය ඊළඟ කොටස්වල ඇත)'}` };
}
async function nirutti({ word }) {
    const { E, AT, MK } = await TR.engine(), w = E.toRoman(String(word).slice(0, 80).normalize('NFC').replace(/[\s\d.]/g, '')).toLowerCase(); if (!/^[a-zāīūṅñṭḍṇḷṃ]+$/.test(w)) return { error: 'පාළි පදයක් දෙන්න (බුද්ධො, akkhara, පන).' };
    const r = await E.analyze(w).catch(() => null), o = [], seen = new Set(), S = E.toSinhala;
    for (const n of [[w], ...(r && r.analyses || []).slice(0, 4).map(g => [g.r.lemma, E.basicForm(g)])]) {
        const d = await P.word(n);
        d.voc.forEach(x => { const t = `- **${x.word}**${x.linga ? ` (${x.linga})` : ''}: ${x.si}`; if (!seen.has(t)) { seen.add(t); o.push([0, t]); } });
        d.suci.forEach(x => { if (!seen.has(x.text)) { seen.add(x.text); o.push([1, x.text + x.notes.map(k => `\n[${k[0]}] ${k[1]}`).join('')]); } });
        d.nip.forEach(x => { if (!seen.has(x.text)) { seen.add(x.text); o.push([2, `### ${x.title}\n${x.text}`]); } });
    }
    // අටුවා-ටීකා විවරණ මුලින්
    const gs = r && r.analyses || [], vv = await V.find(w, gs.slice(0, 4).flatMap(g => [g.r.lemma, E.basicForm(g)]));
    vv.si.forEach(x => o.push([-1, `- **සිංහල අර්ථය (මේ විවරණ අනුව ඇප් එකට සකස් කළ)**: ${x}`]));
    for (const x of vv.gl.slice(0, 8)) { const p = await AT.para(x.para).catch(() => null); o.push([-1, `- **${S(x.head)}**: ${S(x.text)}${p ? ` (${p.book}${p.head ? ` · ${S(p.head.toLowerCase())}` : ''} · පි. ${p.page})` : ''}`]); }
    // සන්න හා පොත් (මහා කෝෂය): ලියූ රූපයේම අර්ථ මුලින්
    const mk = (await MK.find(w, gs.slice(0, 4).flatMap(g => [g.r.lemma, E.basicForm(g)]))).filter(x => !/^[අඋ]$/.test(x.code)), sm = mk.filter(x => x.same); [...sm.slice(0, 15), ...mk.filter(x => !x.same).slice(0, sm.length ? 6 : 12)].forEach(x => o.push([-0.5, `- **${x.pali}** = ${x.si} (${x.src}${x.ref ? ` · ${x.ref}` : ''})`]));
    if (!o.length) return { text: `“${word}” අටුවා-ටීකා විවරණවල, අභිධානප්පදීපිකාසූචියේ හෝ නිපාතරතනාකරයේ හමු නොවීය.` };
    const H = ['අට්ඨකථා හා ටීකාවල පදය විවරණය කළ සැටි', 'සන්න හා පොත්වල අර්ථය (මහා කෝෂය)', 'අභිධානප්පදීපිකාසූචිය — සිංහල අර්ථ (වස්කඩුවේ සුභූති හිමි, 1893)', 'අභිධානප්පදීපිකාසූචිය — නිරුක්තිය හා නිදසුන් (අංක: අභිධානප්පදීපිකා ගාථා)', 'නිපාතරතනාකරය (ගුණානන්ද හිමි, 1931)'];
    return { text: `# ${S(w)}\n\n` + H.map((h, i) => [h, o.filter(x => x[0] === [-1, -0.5, 0, 1, 2][i])]).filter(x => x[1].length).map(([h, l]) => `## ${h}\n${l.map(x => x[1]).join(l[0][0] > 0 ? '\n\n' : '\n')}`).join('\n\n') };
}
// rs_sutta පිළිතුරේ අගට: මේ සූත්‍රය ඇති වෙනත් පොත්
const IDX = JSON.parse(fs.readFileSync(path.join(DIR, 'index.json'), 'utf8'));
const also = n => { const l = IDX.sutta[n]; return l ? `\n\n(මේ සූත්‍රය ${[...new Set(l.map(x => IDX.books.find(b => b.id === x[0]).title))].join(', ')} තුළද විස්තර වේ: rs_library { sutta: "${n}" })` : ''; };
module.exports = { library, nirutti, also };
