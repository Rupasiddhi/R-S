// පාළි පාඨයක් පරිවර්තනයට අවශ්‍ය දේ: ඇප් එකේ උපදෙස් (js/ai-prompt.js) + පද විග්‍රහය, ජයන්ති පරිවර්තනය, අට්ඨකථා/ටීකා විවරණ (js/ai-message.js).
// පරිවර්තනය ලියන්නේ සම්බන්ධ වූ AI එකයි; මෙය AI සේවයක් අමතන්නේ නැත, පාඨ ගබඩා කරන්නේද නැත.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib');
const PROMPT = require('../../js/ai-prompt.js'), DATA = require('./data.js');
const ROOT = path.join(__dirname, '..', '..');
const WANT = { translation: 'tr', sannaya: 'sn', both: 'both', full: 'all' };
const LIM = { bj: 5000, at: 8000, n: 10, dict: 3, other: 4 };                    // AI එකේ කවුළුව පිරී නොයන සේ
let wait = null;

function boot() {
    const w = { console, Response, Blob, DecompressionStream, TextDecoder, SuttaDatabase: DATA.load().w.SuttaDatabase };
    w.window = w; vm.createContext(w);
    const run = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), w, { filename: f });
    const bin = dir => async f => { if (f === 'meta.js') return run(dir + f); const b = await fs.promises.readFile(path.join(ROOT, dir, f)), u = b[0] === 0x1f && b[1] === 0x8b ? zlib.gunzipSync(b) : b; return u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength); };
    for (const m of fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="(data\/(\d+)_[^"]+\.js)"/g)) if (+m[2] > 7) run(m[1]);
    ['pada-engine', 'pali-sinhala', 'vakya', 'atuwa', 'ai-message', 'vutta', 'abhidhana', 'dhatu', 'vivarana', 'maha-kosa', 'pothgula', 'nama', 'gatha-pada'].forEach(f => run(`js/${f}.js`));
    const { PadaEngine: E, PaliSinhala: PS, Vakya: V, Atuwa: AT } = w;
    E.setLoader(async f => run('data/9_padakosa/' + f)); E.setAttLoader(async f => run('data/10_atthakatha/' + f));
    PS.setRoman(E.toRoman); PS.setLoader(bin('data/16_pali_sinhala/')); V.setLoader(bin('data/12_bjt/')); AT.setLoader(bin('data/14_atuwa/')); w.Abhidhana.setLoader(bin('data/15_abhidhana/')); w.Dhatu.setRoman(E.toRoman); w.Vivarana.setLoader(bin('data/24_vivarana/')); w.MahaKosa.setRoman(E.toRoman); w.MahaKosa.setLoader(bin('data/25_maha_kosa/')); w.Dhatu.setLoader(bin('data/22_dhatu/')); w.Pothgula.setLoader(bin('data/23_pothgula/')); w.Pothgula.setSinhala(E.toSinhala); w.SinhalaNama.setLoader(bin('data/26_sinhala_nama/'));
    return E.ready().then(() => { const D = { E, V, PS, AT, VV: w.Vivarana, MK: w.MahaKosa, PG: w.Pothgula, AB: w.Abhidhana, SN: w.SinhalaNama, DT: w.Dhatu }, M = w.PaliMessage(D); return { E, V, PS, AT, V2: w.Vutta, AB: w.Abhidhana, DT: w.Dhatu, MK: w.MahaKosa, M, GP: w.GathaPada(Object.assign({ M }, D)) }; });
}
const engine = () => { if (!wait) { wait = Promise.resolve().then(boot); wait.catch(() => { wait = null; }); } return wait; };

// රෝම අකුරින් ආ පාළි පාඨය සිංහල අකුරට (දිගු පාඨ ඇප් එකෙන් එන්නේ එසේය). පාළි නොවන අකුරු ඇත්නම් හෝ අකුරක් වෙනස් වේ නම් එලෙසම තබයි
function sinhalaText(E, t) {
    if (/[\u0d80-\u0dff]/.test(t)) return t; const r = t.toLowerCase().replace(/[ṁŋ]/g, 'ṃ'); if (/[^aāiīuūeokgṅcjñṭḍṇtdnpbmyrlvshḷṃ\P{L}]/u.test(r)) return t;
    const s = E.toSinhala(r); return E.toRoman(s) === r ? s : t;
}
// → { error } හෝ { text }
async function translate({ text, want = 'full', continued = false }) {
    const X = await engine(), { E, V, M } = X, t0 = String(text).normalize('NFC').trim(), t = sinhalaText(E, t0), w = WANT[want];
    if (!V.tokens(t).length) return { error: 'පාළි පාඨයක් දෙන්න (සිංහල අකුරින් හෝ රෝම අකුරින්).' };
    const list = M.chunks(t, w), q = list[0], rest = list.length - 1, used = [];
    const parts = await M.search(q); for (const p of parts) p.at = await M.atSearch(p.text).catch(() => null);
    const GA = require('./gatha.js'), vt = w === 'all' ? GA.verseOnly(X, q) : '';                // ගාථාවක් නම් වුත්තය, ගරු ලහු, ගණ, යතිය (වුත්තෝදය, වුත්තාලංකාරය)
    const msg = await M.message(q, parts, '', b => used.push(...b), vt ? Object.assign({ verse: 1 }, LIM) : LIM), bj = parts.some(p => p.found.length);
    const src = [vt && 'වුත්තෝදය, වුත්තාලංකාරය, සුබෝධාලඞ්කාරය (ගාථාවේ වුත්තය, ගරු ලහු, ගණ හා යතිය)', bj && 'බුද්ධ ජයන්ති පරිවර්තනය (tipitaka.lk)', used.length && 'අට්ඨකථා/ටීකා: ' + used.join(', ') + ' (© Vipassana Research Institute)', 'පද අර්ථ: අටුවා-ටීකා, සන්න, පාලි-සිංහල ශබ්දකෝෂ, ධාතු පොත්', 'සිංහල විභක්ති රූප: සිංහල ශබ්දාවලිය (ටී. කරුණාරත්න, 1883)', 'ව්‍යාකරණ විග්‍රහය: Digital Pāḷi Dictionary'].filter(Boolean).join('; ');
    const next = rest ? `\n\n# Next part\nThe text is long, so this result covers only its first part, the text in <pali_text>. ${rest} more part${rest > 1 ? 's' : ''} remain${rest > 1 ? '' : 's'}. Write the answer for this part, then call rs_translate again with only the remaining text, the same want, and continued: true, until all of it is done. The remaining text begins: “${(t === t0 ? x => x : E.toRoman)(list[1].slice(0, 80))}”` : '';
    return { text: `${continued ? 'Same method and answer format as in the first rs_translate result.' : PROMPT.systemFor(w)}\n\n# Text and reference material\n${msg}${vt ? `\n\n# Verse analysis\nThis text is a verse. Begin your answer with the analysis between the tags, copied in full with its tables and rule quotations, and then write the translation sections. It was computed by the app; do not change, shorten or recompute it.\n<verse_analysis>\n${vt}\n</verse_analysis>` : ''}\n\n# Sources used\n${src}\nAfter the answer, add one short line naming these sources and saying that this is an AI translation that may contain errors.${next}` };
}
module.exports = { translate, engine, WANT, sinhalaText };
