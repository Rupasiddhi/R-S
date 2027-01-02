// අරුත.lk (pitaka.lk/dict හි නව සංස්කරණය) ශබ්දකෝෂ → data/27_aruta/*.bin (gzip JSON: { ab: කෙටි යෙදුම්, rows: [[ශීර්ෂ පද, අර්ථය]] })
// මූලාශ්‍රය: https://github.com/pnfo/arutha.lk — GPL-3.0. ධාවනය: node tools/build_aruta.mjs <arutha.lk ෆෝල්ඩරය>
// පාලි ශබ්දකෝෂ දෙක හා DPD මෙහි ගන්නේ නැත: ඒවා දැනටමත් 16_pali_sinhala/ හා 9_padakosa/ හි ඇත.
// පාඨය අරුත.lk පෙන්වන ආකාරයටම: එහි data/dict-fixes නිවැරදි කිරීම් හා අවකාශ/අදෘශ්‍ය අකුරු පිරිසිදු කිරීම පමණි.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const src = path.join(process.argv[2], 'data'), out = new URL('../data/27_aruta/', import.meta.url).pathname; fs.mkdirSync(out, { recursive: true });
const clean = s => s.normalize('NFC').replace(/f\u0db4/g, '\u0dc6').replace(/(^|[^\u0dca])\u200d+/g, '$1').replace(/\u200d+(?=$|[^\u0d9a-\u0dc6])/g, '')
    .replace(/[\u00a0\t]/g, ' ').replace(/[\u0000-\u0008\u000b-\u001f\u007f\u00ad\u200b\u200c\ufeff]/g, '').replace(/ {2,}/g, ' ')
    .replace(/ +([,;:)\]])/g, '$1').replace(/([([]) +/g, '$1').replace(/ +\.(?=\s|$)/g, '.').replace(/([,;])(?: ?\1)+/g, '$1').replace(/(?<!\.)\.\.(?!\.)/g, '.').trim();
// මෙහිදී එක් කළ නිවැරදි කිරීම්: එකම පිල්ලම දෙවරක් (කරනවාා), හා පහත OWN ([ශීර්ෂ පදය, තිබූ පාඨය, නිවැරදි පාඨය]; හිස් = කියවිය නොහැකි අරුත ඉවත් කිරීම)
const twice = s => s.replace(/([\u0dca-\u0ddf])\1+/g, '$1').replace(/එ්/g, 'ඒ').replace(/ඏෟ/g, 'ඐ');
const OWN = [['ආශ්‍රය', 'අැසුරරුඇ/ යමක්', 'ඇසුර; යමක්'], ['අංගණය', '=arcola', '=areola'], ['piracy', 'µëÞ[Ø භාවිතය', ''], ['planosome', 'ëÙµ÷Àß{×', ''], ['ex-warehouse', 'ගුදµමන්', ''], ['phosphorescent', '[a.] ස්එූරදීප්ත', ''], ['excruciating', 'caවර', ''], ['aerugo', '[Che.] එෘගෝ', '']];
const renum = L => { const n = L.slice(1).filter(l => !/^\d+\.\s*$/.test(l)); return [L[0], ...(n.length === 1 ? [n[0].replace(/^\d+\.\s*/, '')] : n.map((l, i) => l.replace(/^\d+\./, i + 1 + '.')))]; };
const tsv = f => fs.readFileSync(path.join(src, 'dict-fixes', f), 'utf8').split('\n').filter(l => l.trim() && l[0] !== '#').map(l => l.split('\t').map(x => x.replace(/\\n/g, '\n').normalize('NFC')));
const senses = new Map(tsv('senses.tsv'));
const used = new Set();
for (const [name, file, fix, ab] of [['sankshiptha', 'sankshiptha.txt', 'sankshiptha.tsv', 'sankshiptha.json'], ['akshara', 'akshara_vinyasa.txt', 'akshara.tsv', 'akshara.json'], ['english', 'english_to_sinhala.txt', 'english-sinhala.tsv', 'sinhala-english.json']]) {
    const eng = name === 'english', F = new Map(), rows = [], st = { fixed: 0, missed: [], senses: 0, twice: 0, skipped: [] };
    for (const [w, a, b] of tsv(fix)) F.set(w, [...(F.get(w) || []), [a, b]]);
    const split = L => L.split('\n').map(clean).filter(Boolean);
    for (const block of fs.readFileSync(path.join(src, 'dicts', file), 'utf8').replace(/\r\n?/g, '\n').split(/\n\s*\n/)) {
        let L = split(block); if (!L.length) continue; if (L.length < 2) { st.skipped.push(L[0]); continue; }
        for (const [a, b] of F.get(L[0]) || F.get(L[0].split(/\s*,\s*/)[0]) || []) { const t = L.join('\n'); if (t.includes(a)) { L = split(t.replace(a, () => b)); st.fixed++; } else st.missed.push(L[0] + ': ' + a); }
        if (eng) L = L.map((l, i) => { const m = i && l.match(/^((?:\d+\.\s*)?(?:\[[^\]]*\]\s*)*)(.+)$/); if (m && senses.has(m[2])) { st.senses++; return m[1] + senses.get(m[2]); } return l; });
        const was = L.join('\n'); L = L.map(twice); if (L.join('\n') !== was) st.twice++;
        for (const [w, a, b] of OWN) if (w === L[0] && L.join('\n').includes(a)) { L = L.join('\n').replace(a, () => b).split('\n'); if (!b) L = renum(L); used.add(w); }
        rows.push([L[0], L.slice(1).join('\n')]);
    }
    const j = JSON.stringify({ ab: JSON.parse(fs.readFileSync(path.join(src, 'abbrev', ab), 'utf8')), rows }), z = zlib.gzipSync(j, { level: 9 }); fs.writeFileSync(out + name + '.bin', z);
    console.log(name, rows.length, 'KB', z.length >> 10, 'නිවැරදි', st.fixed, 'senses', st.senses, 'පිල්ලම්', st.twice, 'නොගැළපුණු', st.missed.length, st.missed.slice(0, 5), 'අර්ථයක් නැති', st.skipped.length, st.skipped.slice(0, 8));
}
if (used.size !== OWN.length) throw new Error('OWN: ' + OWN.map(x => x[0]).filter(w => !used.has(w)));
