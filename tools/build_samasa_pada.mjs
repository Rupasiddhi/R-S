/* දිගු සමාස හා සන්ධි පද අතින් බෙදූ ලැයිස්තුව → data/19_sandhi_pada/samasa.js
   ධාවනය: node tools/build_samasa_pada.mjs      නිවැරදි කිරීම්: tools/samasa_pada.txt (පේළිය: පදය:කොටස්+කොටස්[:x|s][ # 2 | සටහන])
   x = අග පදය සමාසයේදී වෙනස් වේ (පටිසම්භිදා → …සම්භිදො), s = සන්ධියකි, # 2 = පරිශීලකයා තහවුරු කළ (නැත්නම් AI බෙදීමකි) */
import fs from 'fs'; import { createRequire } from 'module'; import { fileURLToPath } from 'url'; import path from 'path';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), { engine } = createRequire(import.meta.url)('../api/_lib/translate.js'), { E } = await engine(), out = {}, bad = [];
for (const l of fs.readFileSync(path.join(R, 'tools/samasa_pada.txt'), 'utf8').split(/\r?\n/)) {
    const [d, c = ''] = l.split('#').map(x => x.trim()), [by, note = ''] = c.split('|').map(x => x.trim()); if (!d) continue; const [k, p, f = ''] = d.split(':'), ps = p.split('+');
    const no = ps.filter(x => !E.forms(x).length && !E.pastOf(x)); if (no.length) { bad.push(`${k}: ${no.join(', ')}`); }
    if (out[k]) bad.push(k + ': දෙවරක්'); out[k] = [p, by === '2' ? 2 : 1, ...(f || note ? [f] : []), ...(note ? [note] : [])];
}
fs.writeFileSync(path.join(R, 'data/19_sandhi_pada/samasa.js'), `/** දිගු සමාස හා සන්ධි බෙදීම්: ප්‍රකෘතිය → [කොටස්, 1 = AI බෙදීම (මූලාශ්‍රවලින් තහවුරු කර නැත) | 2 = පරිශීලකයා තහවුරු කළ, x | s, සටහන]. tools/build_samasa_pada.mjs මගින්; වෙනස් කරන්නේ tools/samasa_pada.txt හිය */\nwindow.SamasaPada = {\n${Object.keys(out).sort().map(k => ` ${JSON.stringify(k)}: ${JSON.stringify(out[k])}`).join(',\n')}\n};\n`);
console.log('පද', Object.keys(out).length, '| ශබ්දකෝෂයේ නැති කොටස්:', bad.length); bad.forEach(x => console.log('  ' + x));
