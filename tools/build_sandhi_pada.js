#!/usr/bin/env node
/* "පාලි භාෂාවතරණය II – අභ්‍යාස" අඩවියේ (paramaththa2026-ship-it/Pali-Bhashawatharanaya) සන්ධි පද → data/19_sandhi_pada/index.js
   ගන්නේ සන්ධි පදය, කොටස් හා සිංහල අර්ථය පමණි (DICT "සන්ධි", SDL, TR). කිතක / තද්ධිත සාධන නොගනී — ඒවා DPD නිරුක්තියෙනි.
   සත්‍යාපනය: රූපසිද්ධි සන්ධි සූත්‍රවලින් කොටස් එක් කර එම පදයම ලැබෙන, සියලු කොටස් ශබ්දකෝෂගත ඒවා පමණක් තබයි.
   අඩවියේ කේතය ධාවනය නොකර JSON කොටස් පමණක් කියවයි.   භාවිතය: node tools/build_sandhi_pada.js <index.html> */
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/';
const src = fs.readFileSync(process.argv[2], 'utf8');
function read(name, from) {
    const i = src.indexOf(`var ${name}=`, from) + `var ${name}=`.length; let d = 0, q = 0, k = i;
    for (; k < src.length; k++) { const c = src[k]; if (q) { if (c === '\\') k++; else if (c === '"') q = 0; } else if (c === '"') q = 1; else if (c === '[' || c === '{') d++; else if ((c === ']' || c === '}') && !--d) break; }
    return JSON.parse(src.slice(i, k + 1));
}
const at = src.indexOf('var TR=['), TR = read('TR', at), SDL = read('SDL', at), DICT = read('DICT', at);
const clean = t => t.replace(/ත්‍ථ/g, 'ත්ථ').replace(/[\u200b-\u200f\ufeff"“”‘’'.,;?!]/g, '').trim(), si = t => /^[\u0d80-\u0dff]+$/.test(t);
const out = {}, made = {};
Object.values(DICT).flat().forEach(e => {
    if (e[1] !== 'සන්ධි') return;
    const h = clean(e[0].replace(/\s*[\d.]+$/, '')), p = e[2].split('+').map(clean);
    if (p.length > 1 && [h, ...p].every(si) && !out[h]) out[h] = [p, e[3].trim()];
});
function add(x) {
    const [a, b, r] = [x.a, x.b, x.r].map(clean); if (![a, b, r].every(si)) return;
    const p = made[r] = [...(made[a] || [a]), b], m = ((x.h || '').match(/=\s*(.+)$/) || [])[1] || '';
    if (!out[r]) out[r] = [p, m.trim()]; else if (!out[r][1]) out[r][1] = m.trim();
}
SDL.flat().forEach(add);
(function walk(o) { if (!o || typeof o !== 'object') return; if (o.a && o.b && o.r && o.steps) add(o); Object.values(o).forEach(walk); })(TR);

// පාඩම් පෙළේ "පදය (=අර්ථය)"; ඉන්පසු AI සකස් කළ අර්ථ (ලකුණ 1)
const les = {}; (function walk(o) { if (typeof o === 'string') { for (const m of o.replace(/<[^>]+>/g, '').matchAll(/([\u0d80-\u0dff\u200d]+)\s*[-–]?\s*\(\s*=\s*([^)]+)\)/g)) les[clean(m[1])] = les[clean(m[1])] || m[2].trim().replace(/\.$/, ''); } else if (o && typeof o === 'object') Object.values(o).forEach(walk); })(TR.map(t => t.l));
const aiM = Object.fromEntries(fs.readFileSync(path.join(__dirname, 'sandhi_mean_ai.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => { const [a, b] = l.split(' = '); return [clean(a), b.trim()]; }));
for (const h in out) if (!out[h][1]) { if (les[h]) out[h][1] = les[h]; else if (aiM[h]) { out[h][1] = aiM[h]; out[h][2] = 1; } }

globalThis.window = globalThis; const run = f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'));
for (const m of fs.readFileSync(R + 'index.html', 'utf8').matchAll(/src="(data\/[^"?]+)/g)) if (!/19_sandhi_pada/.test(m[1])) run(m[1]);
run('js/pada-engine.js'); const P = globalThis.PadaEngine; P.setLoader(async f => run('data/9_padakosa/' + f));
P.ready().then(() => {
    const keep = [], drop = [];
    Object.keys(out).sort().forEach(h => { const q = P.toRoman(h), p = out[h][0].map(P.toRoman); (P._joinAll(p, q) && p.every(x => P.forms(x).length) ? keep : drop).push([q, p.join('+'), out[h][1], ...(out[h][2] ? [1] : [])]); });
    fs.mkdirSync(R + 'data/19_sandhi_pada', { recursive: true });
    fs.writeFileSync(R + 'data/19_sandhi_pada/index.js', `/** සන්ධි පද: [කොටස්, සිංහල අර්ථය, 1 = අර්ථය AI සකස් කළේ]. මූලාශ්‍රය: පාලි භාෂාවතරණය II – අභ්‍යාස අඩවිය. සකස් කළේ tools/build_sandhi_pada.js මගින් (අතින් වෙනස් නොකරන්න) */\nwindow.SandhiPada = {\n${keep.map(x => ` ${JSON.stringify(x[0])}: ${JSON.stringify(x.slice(1))}`).join(',\n')}\n};\n`);
    console.log('තැබූ:', keep.length, 'අර්ථ සහිත:', keep.filter(x => x[2]).length, 'ඉවත් කළ:', drop.map(x => x[0]).join(' '));
});
