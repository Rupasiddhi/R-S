/* පොත්ගුල: tipitaka.lk කියවනයේ OCR පෙළ → data/23_pothgula/<id>.bin (මුද්‍රිත පිටුවකට කොටසක්); index.json හි scans වෙතින් books වෙත.
   භාවිතය: node tools/build_tipitaka_ocr.mjs <ocr ෆෝල්ඩරය>   (<අංකය>.ocr; tools/build_tipitaka_lk.mjs හා build_sent_*.mjs වලට පසුව)
   පාඨය OCR පෙළ එලෙසමය: කියවීමේ විශ්වාසය 0.7ට අඩු පේළි හැර. {n} = උඩු අංකය (කියවනයේ මෙන් ⁿ ලෙස). 166 (පාලිභාෂාවතරණය 2) හි OCR පෙළක් නැත.
   රුවන්මල් නිඝණ්ටුව (1758) tools/build_ruwanmal.py මගින් සෑදූ bin එකෙනි. */
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'data/23_pothgula'), DIR = process.argv[2], IDX = path.join(OUT, 'index.json'), M = JSON.parse(fs.readFileSync(IDX, 'utf8'));
const BAD = 'මේ පොතේ මුද්‍රණය මැකී ඇති බැවින් OCR පාඨය ඉතා දුර්වලය; වචන බොහොමයක් වැරදිය. කියවීමට මුද්‍රිත පිටුව බලන්න.';
const B = { 192: ['kaccayana-hendinvima'], 218: ['balavabodhini'], 221: ['balavatara-sugama-sannaya', BAD], 182: ['akhyata-nayadipaniya'], 206: ['pali-vyakarana-samalocana'], 1766: ['vuttodaya-lankananda'], 1747: ['subodhalankara-1947'], 1721: ['subodhalankara-lankananda'], 179: ['abhidhanappadipika-1997'], 1728: ['pali-padamalava-1'] };
const U = '⁰¹²³⁴⁵⁶⁷⁸⁹', one = s => s.replace(/\{([^{}]*)\}/g, (a, x) => (/^\d+$/.test(x) ? x.replace(/\d/g, d => U[d]) : x)).replace(/\*{2,}/g, '*').replace(/\u200c/g, '').replace(/\s+/g, ' ').trim().replace(/^\|/, '¦');
for (const [n, [id, warn]] of Object.entries(B)) {
    const s = M.scans.find(x => x.id === +n), old = M.books.findIndex(x => x.id === id), m = s || (old >= 0 && { ...M.books[old], pages: M.books[old].n }); if (!m) throw new Error(n);
    const J = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(DIR, n + '.ocr')))); if (J.pages.length !== m.pages || J.pages.some((p, i) => p.page !== i + 1)) throw new Error(`${n} පිටු ${J.pages.length}/${m.pages}`);
    let drop = 0, lines = 0; const S = J.pages.map(p => {
        const bad = new Set(p.lines.filter(l => l.ocr.conf < 0.7).map(l => l.id)), T = [], F = []; lines += p.lines.length; drop += bad.size;
        for (const e of p.entries) { const g = e.segments.filter(x => !x.lines.length || !x.lines.every(y => bad.has(y))).map(x => one(x.text)).filter(Boolean); if (g.length) (e.type === 'footnote' ? F : T).push(e.type === 'gatha' ? g.join('\n') : g.join(' ')); }
        return [2, 'පිටුව ' + p.page, T.join('\n') + (F.length ? '\n**පාදසටහන්**\n' + F.join('\n') : '')];
    });
    fs.writeFileSync(path.join(OUT, id + '.bin'), zlib.gzipSync(JSON.stringify(S), { level: 9 }));
    const rec = { id, title: m.title, author: m.author, year: m.year, about: `මුද්‍රිත පිටු ${m.pages}ක්. ${warn ? warn : 'OCR පාඨය පිටුවෙන් පිටුවට; මුද්‍රිත පිටුවද සමඟම බැලිය හැක.'}`, kind: 'ocr', ocr: +n, n: S.length, src: m.src, ...(warn ? { warn } : {}), f: m.f };
    if (old >= 0) M.books[old] = rec; else M.books.push(rec); M.scans = M.scans.filter(x => x.id !== +n); console.log(id, S.length, 'ඉවත් කළ පේළි', drop + '/' + lines, Math.round(fs.statSync(path.join(OUT, id + '.bin')).size / 1024) + ' KB', 'හිස් පිටු', S.filter(x => !x[2]).map(x => x[1].slice(6)).join());
}
// රුවන්මල් නිඝණ්ටුව
{
    const id = 'ruwanmal-nighantuva', S = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(OUT, id + '.bin')))), q = M.books.findIndex(b => b.id === id);
    const rec = { id, title: 'රුවන්මල් නිඝණ්ටුව හෙවත් නාමරත්න මාලාව', author: 'හයවැනි පරාක්‍රමබාහු රජු; ඩී. පී. ද අල්විස් විජයසේකර (සංස්කරණය)', year: '1914', about: 'සිංහල පද්‍ය නිඝණ්ටුවක්: ගී 768ක පර්යාය පද හා නානාර්ථ, සිංහල හා ඉංග්‍රීසි අර්ථ සමඟ; අකාරාදි පදසූචියද ඇත. ගී 8–743 හා 752–768 සෝදුපත් නොබැලූ OCR පාඨයකි; ගී 1–7, 744–751, මුල් පිටු හා පදසූචිය සෝදුපත් බැලූ පිටපතකිනි.', warn: 'ගී 8–743 හා 752–768 සෝදුපත් නොබැලූ OCR පාඨයකි; අකුරු වැරදි තිබිය හැක. උපුටා දැක්වීමට පෙර මුද්‍රිත පොත සමඟ සසඳන්න.', kind: 'grammar', scan: 1758, n: S.length, toc: S.map(x => [x[0], x[1]]), f: 'dict' };
    if (q >= 0) M.books[q] = rec; else { const k = M.books.findIndex(b => b.ocr); M.books.splice(k, 0, rec); }
}
fs.writeFileSync(IDX, JSON.stringify(M)); console.log('පොත්', M.books.length, 'PDF', M.scans.length);
