#!/usr/bin/env node
/* අභිධානප්පදීපිකා + අභිධානප්පදීපිකාටීකා → data/15_abhidhana/text.bin
   මූලාශ්‍රය: https://github.com/VipassanaTech/tipitaka-xml (romn/e0809n, e0810n) © Vipassana Research Institute, වාණිජ නොවන භාවිතයට.
   භාවිතය: node tools/build_abhidhana.js <e0809n.xml> <e0810n.xml>
   ප්‍රතිදානය: gzip JSON { h: [කණ්ඩ/වග්ග], v: [[ගාථා අංකය, h, පාඨය]], t: [[ගාථා අංකය (සිට), (දක්වා), පාඨය]], iv: {ලෙමා: [v…]}, it: {ලෙමා: [t…]} } */
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), R = path.join(__dirname, '..') + '/';
globalThis.window = globalThis; const run = f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'));
for (const m of fs.readFileSync(R + 'index.html', 'utf8').matchAll(/src="(data\/[^"?]+)/g)) run(m[1]);
run('js/pada-engine.js'); const P = globalThis.PadaEngine; P.setLoader(async f => run('data/9_padakosa/' + f));
const L = 'a-zāīūṅñṭḍṇḷṃ';
const paras = f => [...new TextDecoder('utf-16le').decode(fs.readFileSync(f)).matchAll(/<p rend="([^"]+)"([^>]*)>([\s\S]*?)<\/p>/g)].map(m => ({ r: m[1], n: (m[2].match(/n="([^"]+)"/) || [])[1], x: m[3] }));
const clean = x => x.replace(/<pb[^>]*>/g, '').replace(/<hi rend="paranum">[^<]*<\/hi>\s*<hi rend="dot">[^<]*<\/hi>/g, '').replace(/<note>(.*?)<\/note>/g, '($1)').replace(/<hi rend="bold">([\s\S]*?)<\/hi>/g, (m, a) => { const c = a.replace(/<[^>]*>/g, ''), z = c.match(/^(\s*)([\s\S]*?)(\s*)$/); return z[2] ? `${z[1]}**${z[2]}**${z[3]}` : c; }).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
(async () => {
    await P.ready();
    const h = [], v = [], t = []; let kh = '', vg = '', started = false, cur = null, last = 0;
    const head = () => { const s = [kh, vg].filter(Boolean).join(' · '); let i = h.indexOf(s); if (i < 0) i = h.push(s) - 1; return i; };
    for (const p of paras(process.argv[2])) {
        const x = clean(p.x);
        if (p.r === 'chapter') { kh = x.replace(/^\d+\. /, ''); vg = ''; started = true; cur = null; }
        else if (p.r === 'title') { vg = x.replace(/^\d+\. /, ''); cur = null; }
        else if (/Nigamana/.test(x) && p.r === 'bodytext') break;
        else if (!started) continue;
        else if (p.r === 'hangnum') { last = last + 1; cur = [last, head(), '']; v.push(cur); }
        else if (/^gatha/.test(p.r) && cur) cur[2] += (cur[2] ? '\n' : '') + x;
        else if (p.r === 'bodytext' && /paranum">(\d+)/.test(p.x)) { last++; v.push([last, head(), x.replace(/, (?=[a-z])/, ',\n')]); cur = null; }
        if (cur && p.r === 'hangnum') { const no = +p.n; if (no !== last && !(no === 81 && last === 811)) throw new Error(`ගාථා අංකය ${no} ≠ ${last}`); }
    }
    let a = 0, b = 0; started = false;
    for (const p of paras(process.argv[3])) {
        if (p.r === 'chapter') started = true; if (!started || !/^(bodytext|gatha)/.test(p.r)) continue;
        if (p.n) { const q = p.n.split('-').map(Number); if (a > 1200 && q[0] < 10) break; { a = q[0]; b = q[1] && q[1] > a ? q[1] : a; } }
        const x = clean(p.x); if (!x || !a) continue;
        if (/^gatha/.test(p.r) && t.length && t[t.length - 1][3]) { t[t.length - 1][2] += '\n' + x; t[t.length - 1][3] = p.r !== 'gathalast'; continue; }
        t.push([a, b, x, p.r !== 'bodytext' && p.r !== 'gathalast']);
    }
    // පද → ගාථා / ටීකා ඡේද: ප්‍රථමා විභක්ති රූප හා නිපාත
    const cache = new Map(), STOP = new Set('tu ca tha atha vā pi pume itthiyaṃ dvīsu tīsu siyā bhave mataṃ mato matā vuttā vutto vuttaṃ iti ti so sā taṃ te tāni yo yā yaṃ ete eso esā etaṃ dvayaṃ tikaṃ pañcakaṃ catukkaṃ chakkaṃ sattakaṃ aṭṭhakaṃ napuṃsake'.split(' '));
    const lem = async w => { if (cache.has(w)) return cache.get(w); let o = []; if (!STOP.has(w) && w.length > 1) { const an = await P.analyze(w).catch(() => null); if (an) o = [...new Set(an.analyses.filter(g => g.r.pos === 'ind' || g.labels.some(l => l.nom && l.kase === 'nom')).map(g => g.r.lemma))]; } cache.set(w, o); return o; };
    const iv = {}, it = {}, add = (I, l, i) => { const x = Object.prototype.hasOwnProperty.call(I, l) ? I[l] : (I[l] = []); if (x[x.length - 1] !== i) x.push(i); };
    for (let i = 0; i < v.length; i++) for (const m of v[i][2].toLowerCase().replace(/\*\*/g, '').matchAll(new RegExp(`(?<![${L}’'])[${L}]+(?![${L}’'])`, 'g'))) for (const l of await lem(m[0])) add(iv, l, i);
    for (let i = 0; i < t.length; i++) for (const m of t[i][2].toLowerCase().matchAll(/\*\*([^*]+)\*\*([a-zāīūṅñṭḍṇḷṃ’])?/g)) for (const w of (m[1].match(new RegExp(`[${L}]+`, 'g')) || []).slice(0, m[2] ? -1 : undefined)) for (const l of await lem(w)) add(it, l, i);
    const o = { h, v, t: t.map(x => x.slice(0, 3)), iv, it }, gz = zlib.gzipSync(Buffer.from(JSON.stringify(o)), { level: 9 }); gz[9] = 255; fs.writeFileSync(R + 'data/15_abhidhana/text.bin', gz);
    console.log(v.length, t.length, 'lemma', Object.keys(iv).length, Object.keys(it).length, gz.length, JSON.stringify(h));
    console.log(['buddha', 'dhamma', 'purisa', 'sodariya', 'nibbāna'].map(l => `${l} v${(iv[l] || []).map(i => v[i][0]).slice(0, 8)} t${(it[l] || []).map(i => t[i][0]).slice(0, 8)}`).join('\n')); console.log(v[0], v[v.length - 1], t[0], t[t.length - 1]);
})();
