// පාලි-සිංහල ශබ්දකෝෂ දෙක (පාඨය කිසිසේත් වෙනස් නොකර, gzip පමණක් කර) data/16_pali_sinhala/ වෙත.
// මූලාශ්‍රය: https://github.com/pnfo/pali-sinhala-dictionary — CC BY-NC-ND 4.0 (වෙනස් නොකළ යුතුය)
// ධාවනය: node tools/build_pali_sinhala.js <pali-sinhala-dictionary ෆෝල්ඩරය>
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const src = process.argv[2], out = path.join(__dirname, '..', 'data', '16_pali_sinhala');
fs.mkdirSync(out, { recursive: true });
for (const n of ['buddhadatta', 'sumangala']) {
    const b = fs.readFileSync(path.join(src, `${n}_dict.json`)), rows = JSON.parse(b);
    if (!Array.isArray(rows) || rows.length < 15000) throw new Error(n);
    fs.writeFileSync(path.join(out, `${n}.bin`), zlib.gzipSync(b, { level: 9 }));
    console.log(n, rows.length);
}
