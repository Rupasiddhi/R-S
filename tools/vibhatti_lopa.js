// දත්ත ගොනුවල සාධන පියවර: "තෙසං විභත්තියො ලොපා ච" පියවරේ ලොප් වන විභත්තිය කපා පෙන්වයි; අබ්‍යයීභාවයේ පද මාරුව (නගර ⇄ උප) ද (js/pada-engine.js lopaSteps, swapSteps).
// භාවිතය: node tools/vibhatti_lopa.js          → වෙනස්කම් ලැයිස්තුව පමණි
//         node tools/vibhatti_lopa.js --write  → ගොනු යාවත්කාලීන කරයි (නැවත ධාවනයෙන් වෙනසක් නොවේ)
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..');
const w = { console }; w.window = w; vm.createContext(w); const run = f => vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), w);
for (const m of fs.readFileSync(path.join(R, 'index.html'), 'utf8').matchAll(/src="(data\/[^"?]+)/g)) run(m[1]);
run('js/pada-engine.js'); const fix = a => w.PadaEngine.swapSteps(w.PadaEngine.lopaSteps(a)), W = process.argv.includes('--write');
let total = 0; const seen = new Set();
for (const d of ['data/4_samasa', 'data/5_taddhita', 'data/7_kitaka']) for (const f of fs.readdirSync(path.join(R, d)).filter(x => /^\d\d.*\.js$/.test(x))) {
    const p = path.join(R, d, f), src = fs.readFileSync(p, 'utf8'), nl = src.includes('\r\n') ? '\r\n' : '\n'; let n = 0;
    const out = src.replace(/^([ \t]*)("(?:steps|stem_steps)": )(\[\r?\n[\s\S]*?\r?\n\1\])/gm, (all, ind, key, arr) => {
        let a; try { a = JSON.parse(arr); } catch (e) { console.log('කියවිය නොහැක', f, arr.slice(0, 60)); return all; }
        const b = JSON.parse(JSON.stringify(fix(a))); if (JSON.stringify(a) === JSON.stringify(b)) return all;
        n++; const i = b.findIndex((x, k) => JSON.stringify(x) !== JSON.stringify(a[k])), id = b.slice(0, i + 2).map(x => x.formula).join('|'); if (!seen.has(id)) { seen.add(id); console.log(a[0].formula, '|', b[i].formula, '|', (b[i + 1] || {}).formula); }
        const step = (arr.match(/\n([ \t]*)\{/) || [, ind + '  '])[1].length - ind.length || 2;
        return ind + key + JSON.stringify(b, null, step).split('\n').map((l, k) => (k ? ind + l : l)).join(nl);
    });
    if (n) { total += n; console.log('  —', d + '/' + f, n); if (W) fs.writeFileSync(p, out); }
}
console.log('වෙනස් වූ සාධන:', total);
