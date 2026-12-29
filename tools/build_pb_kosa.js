#!/usr/bin/env node
/* "පාලි භාෂාවතරණය II – අභ්‍යාස" අඩවියේ වචනමාලාව (DICT) → data/20_pb_kosa/words.json
   {පදය: [[වර්ගය, පද වර්ගය, අර්ථය, සටහන, විස්තරය, විග්‍රහය, පියවර, ග්‍රන්ථ විග්‍රහ], …]}
   වර්ගය: s සමාස, k කිතක, a ආඛ්‍යාත, t තද්ධිත, u උපසර්ග යෝග, '' අර්ථය පමණි. අඩවියේ කේතය ධාවනය නොකරයි.
   භාවිතය: node tools/build_pb_kosa.js <index.html> */
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/';
const src = fs.readFileSync(process.argv[2], 'utf8');
function read(name) {
    const i = src.lastIndexOf(`var ${name}={`) + `var ${name}=`.length; let d = 0, q = 0, k = i;
    for (; k < src.length; k++) { const c = src[k]; if (q) { if (c === '\\') k++; else if (c === '"') q = 0; } else if (c === '"') q = 1; else if (c === '[' || c === '{') d++; else if ((c === ']' || c === '}') && !--d) break; }
    return JSON.parse(src.slice(i, k + 1));
}
globalThis.window = globalThis; const run = f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'));
for (const m of fs.readFileSync(R + 'index.html', 'utf8').matchAll(/src="(data\/[^"?]+)/g)) run(m[1]);
run('js/pada-engine.js'); const P = globalThis.PadaEngine; P.setLoader(async f => run('data/9_padakosa/' + f));
const DICT = read('DICT'), sp = t => String(t).replace(/[\u200b\u200c\ufeff]/g, '').replace(/ත්‍ථ/g, 'ත්ථ').replace(/[ \t]+/g, ' ').trim(), key = t => P.toRoman(sp(t).replace(/\s*[\d.]+$/, ''));
const kind = t => /සමාසයකි|^සමාස පදයකි/.test(t) ? 's' : /^ආඛ්‍යාත පදයකි/.test(t) ? 'a' : /තද්ධිතයකි/.test(t) ? 't' : /^කිතක පදයකි/.test(t) ? 'k' : /^උපසර්ග යෝගයකි/.test(t) ? (/කෘදන්ත/.test(t) ? 'k' : 'u') : '';
P.ready().then(() => {
    const w = {}, n = {}; let bad = 0;
    for (const v of Object.values(DICT)) for (const e of v) {
        const k = key(e[0]), mean = sp(e[3]); if (!/^[a-zāīūṅñṭḍṇḷṃ]+$/.test(k) || !mean) { bad++; continue; }
        if (e[1] === 'සන්ධි') continue;                    // data/19_sandhi_pada
        const lines = e[5].split('\n').map(sp).filter(Boolean), K = kind(lines.join('\n')), desc = [], steps = []; let vg = '';
        if (K) lines.forEach(l => {
            if (/^විග්‍රහය:/.test(l)) vg = l.replace(/^විග්‍රහය:\s*/, '');
            else if (/^[^().:]*(\/\/)?$/.test(l) && (/[+>]/.test(l) || /\/\/$/.test(l) || steps.length)) steps.push(l.replace(/\/\/$/, '').trim());
            else desc.push(l);
        });
        const books = e[6].split('\n').map(x => sp(x).replace(/^\d+\.\s*/, '')).filter(x => /\[[^\]]+\]$/.test(x));   // ග්‍රන්ථය සඳහන් විග්‍රහ පමණි
        n[K] = (n[K] || 0) + 1; (w[k] = w[k] || []).push([K, sp(e[1]), mean, sp(e[4]), desc.join('\n'), vg, steps, books]);
    }
    fs.mkdirSync(R + 'data/20_pb_kosa', { recursive: true });
    fs.writeFileSync(R + 'data/20_pb_kosa/words.json', `{\n${Object.keys(w).sort().map(k => JSON.stringify(k) + ':' + JSON.stringify(w[k])).join(',\n')}\n}\n`);
    console.log('පද', Object.keys(w).length, 'වර්ග', n, 'නොගත්', bad);
});
