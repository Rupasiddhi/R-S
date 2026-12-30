// ව්‍යාකරණ සද්දසින්ධු: නිවැරදි කළ Word පිටපතේ පාඨය data/8_sabdakosa/sk_*.js හා sabdakosa_index.js වෙත (පවතින පිළිවෙළ, අක්ෂර කාණ්ඩ හා කොටස් වර්ග රැකගනිමින්)
// භාවිතය: node tools/build_sabdakosa.mjs <සද්දසින්ධු.docx වෙතින් ලබාගත් පාඨය.txt>   (පේළියකට ඡේදයක්, **තද**, වගු පේළිය '| a | b |', [Heading2] ශෛලිය)
import fs from 'fs'; import vm from 'vm';
const DIR = new URL('../data/8_sabdakosa/', import.meta.url), w = {}; w.window = w; vm.createContext(w);
const files = fs.readdirSync(DIR).filter(f => /^(sk_\d+|sabdakosa_index)\.js$/.test(f)).sort(), src = Object.fromEntries(files.map(f => [f, fs.readFileSync(new URL(f, DIR), 'utf8')]));
files.forEach(f => vm.runInContext(src[f], w));
const L = fs.readFileSync(process.argv[2], 'utf8').replace(/\u0c28/g, 'න') /* සිංහල “න” වෙනුවට තෙලිඟු අකුරක් */.split('\n'), a = L.findIndex(l => /^\[Heading2\] අ\./.test(l)), z = L.findIndex(l => /^\[Heading1\] සංශෝධන සටහන/.test(l));
const E = []; let skip = false;
for (const l of L.slice(a, z)) {
    if (/^\[Heading/.test(l)) { skip = /Heading1/.test(l); continue; } if (/^[❖\s]*$/.test(l) || l === '**ව්‍යාකරණසද්දසින්ධු**') continue;
    const m = l.match(/^\*\*([^*]+?)\.?\*\* {2}(?=\S)(.*)$/); if (m) { E.push([m[1].trim(), [m[2].trim()]]); skip = false; } else if (!skip) E.at(-1)[1].push(l.replace(/^\[\w+\] /, '').trim());
}
const all = Object.entries(w.SabdaKosaData).flatMap(([k, l]) => l.map(e => [k, e])); if (all.length !== E.length) throw new Error(`ප්‍රවිෂ්ට ගණන වෙනස්: ${all.length} / ${E.length}`);
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), html = t => esc(t.replace(/\t/g, ' ').replace(/ {2,}/g, ' ')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*\*/g, ''), Z = t => t.replace(/<[^>]*>/g, '').replace(/[^\u0d80-\u0dff]/g, '');
const lev = (x, y) => { const p = Array.from({ length: y.length + 1 }, (_, i) => i); for (let i = 1; i <= x.length; i++) { let d = p[0]; p[0] = i; for (let j = 1; j <= y.length; j++) { const t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, d + (x[i - 1] !== y[j - 1])); d = t; } } return p[y.length]; };
let heads = 0, bodies = 0; const log = [];
all.forEach(([k, e], i) => {
    const [h, body] = E[i], H = Z(h); if (H && lev(Z(e.h), H) > 3) throw new Error(`${i}: ${e.h} ≠ ${h}`);
    if (H && Z(e.h) !== H) { log.push(`${e.h}→${h}`); heads++; e.h = h; }
    const b = []; let t = []; const old = e.b, flush = () => { if (t.length) b.push(['tbl', `<table class="sk-tbl">${t.join('')}</table>`]); t = []; };
    body.forEach(l => { if (l.startsWith('|')) { t.push(`<tr>${l.replace(/^\|\s*|\s*\|?$/g, '').split(' | ').map(c => `<td>${html(c.trim())}</td>`).join('')}</tr>`); return; } flush();
        const x = html(l), o = old.find(q => q[0] !== 'tbl' && Z(q[1]) === Z(x)); b.push([o ? o[0] : b.length && /^<b>[^<]*<\/b>( ?(යි|ති)[.,]?)?$/.test(x) ? 'v' : 'p', x]); }); flush();
    const A = Z(old.map(x => x[1]).join('')), B = Z(b.map(x => x[1]).join(''));
    if (B.length < A.length * .8 && A.length - B.length > 40) log.push(`කෙටි: ${e.h} ${A.length}→${B.length}`);
    if (A !== B) bodies++; e.b = b;
});
for (const f of files) {
    const nl = src[f].indexOf('\n'), rest = src[f].slice(nl + 1);
    if (f.startsWith('sk_')) { const k = rest.match(/\{\}\)\["(.+?)"\]/)[1]; fs.writeFileSync(new URL(f, DIR), src[f].slice(0, nl + 1) + `(window.SabdaKosaData = window.SabdaKosaData || {})["${k}"] = ${JSON.stringify(w.SabdaKosaData[k])};\n`); }
    else { w.SabdaKosaIndex.letters.forEach(m => { m.w = w.SabdaKosaData[m.l].map(e => e.h); }); fs.writeFileSync(new URL(f, DIR), src[f].slice(0, src[f].indexOf('window.SabdaKosaIndex')) + `window.SabdaKosaIndex = ${JSON.stringify(w.SabdaKosaIndex)};\n`); }
}
console.log('ප්‍රවිෂ්ට', all.length, 'ශීර්ෂ වෙනස්', heads, 'පාඨ වෙනස්', bodies); console.log(log.join('\n'));
