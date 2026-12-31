// අට්ඨකථා හා ටීකා කොටස්වල සීමා → data/14_atuwa/sec.bin   (gzip JSON [[ග්‍රන්ථ අංකය, අවසාන ඡේදය, [[ආරම්භ ඡේදය, මාතෘකා අංකය], …]], …])
// js/atuwa.js මෙයින් අට්ඨකථාවක කොටසට අදාළ ටීකා කොටස සොයයි. tools/build_commentary.py ධාවනය කළ පසු මෙයද ධාවනය කරන්න.   භාවිතය: node tools/build_tika_link.mjs
import fs from 'fs'; import zlib from 'zlib';
const D = new URL('../data/14_atuwa/', import.meta.url), out = []; let n = 0;
for (const f of fs.readdirSync(D).filter(x => /^tx_/.test(x)).sort()) for (const p of JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL(f, D))))) {
    let b = out[out.length - 1]; if (!b || b[0] !== p[0]) out.push(b = [p[0], n, []]);
    const s = b[2][b[2].length - 1]; if (!s || s[1] !== p[3]) b[2].push([n, p[3]]); b[1] = n++;
}
const z = zlib.gzipSync(JSON.stringify(out), { level: 9 }); fs.writeFileSync(new URL('sec.bin', D), z);
console.log('ග්‍රන්ථ', out.length, 'කොටස්', out.reduce((a, b) => a + b[2].length, 0), 'ඡේද', n, 'KB', (z.length / 1e3).toFixed(1));
