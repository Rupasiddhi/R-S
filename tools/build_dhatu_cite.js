#!/usr/bin/env node
/* ධාතු උච්චාරණය ධාතුපාඨයේ ඇති ආකාරයටම (ගමු ගතිම්හි, පච පාකෙ, භිදි විදාරණෙ) → data/6_akhyata/08_dhatu_cite.js
   අනුපිළිවෙළ: පදරූපසිද්ධිය → සද්දනීති ධාතුමාලාව → අභිධානප්පදීපිකාටීකාව → DPD (ධාතුපාඨ / ධාතුමඤ්ජුසා). භාවිතය: node tools/build_dhatu_cite.js [--list] */
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), R = path.join(__dirname, '..') + '/';
globalThis.window = globalThis; const run = f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'));
for (const m of fs.readFileSync(R + 'index.html', 'utf8').matchAll(/src="(data\/[^"?]+)/g)) if (!/08_dhatu/.test(m[1])) run(m[1]);
run('js/pada-engine.js'); run('data/9_padakosa/core.js'); const T = globalThis.PadaEngine.toRoman, C = PadaKosaCore.roots;
const cl = t => String(t || '').replace(/<[^>]*>/g, ' ').replace(/\[[^\]]*\]/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ');
// රූපසිද්ධිය: "ගමු, සප්ප ගතිම්හි", "පච පාකෙ", "ඵුස ඵුසනෙ"
const LOC = '[\\u0d80-\\u0dff\\u200d]+(?:ෙ|ම්හි|ම්පි|යං|ෙසු|ාසු|ීසු|ිසු)', rupa = new Map();
const W = '[\\u0d80-\\u0dff\\u200d]+'; const texts = [];
for (const k in SuttaDatabase) if (/akhyata|kitaka/.test(k) && !/sadhana/.test(k)) for (const s of SuttaDatabase[k]) texts.push(cl(s.vutti));
for (const X of [globalThis.AkhyataTika, globalThis.KitakaTika]) for (const n in X || {}) X[n].filter(x => x.kind === 'rupa').forEach(x => texts.push(cl(x.pali)));
for (const t of texts) for (const m of t.matchAll(new RegExp(`(?:^|[.,;–-] ?|තථා |එවං )((?:${W}, ?){0,2}${W}) (${LOC})(?= ?(?:[,.–-]|$|[\\u0d80-\\u0dff]+පුබ්බ))`, 'g'))) {
    const art = T(m[2]); m[1].split(/, ?/).forEach(x => { const r = T(x); if (r.length > 8 || /(ti|nti|smiṃ|ssa|ṃ|o|e)$/.test(r)) return; if (!rupa.has(r)) rupa.set(r, new Map()); rupa.get(r).set(art, (rupa.get(r).get(art) || 0) + 1); });
}
// කිතක දර්ශකයේ (tools/build_rupa_kita.js) පොතෙන් ගත් ධාතු පාඨ
for (const l in globalThis.RupaKita || {}) { const d = RupaKita[l].d; if (!d || !d[1] || / /.test(d[1].replace(/^හිංසා /, ''))) continue; const r = T(d[0]), a = T(d[1]); if (!/[aāiīuūe]$/.test(r)) continue; if (!rupa.has(r)) rupa.set(r, new Map()); rupa.get(r).set(a, (rupa.get(r).get(a) || 0) + 2); }
const D = JSON.parse(zlib.gunzipSync(fs.readFileSync(R + 'data/13_saddaniti/text.bin')).toString()).d, sad = new Map();
D.forEach(e => e[0].forEach(r => { if (!sad.has(r)) sad.set(r, []); sad.get(r).push([e[1], e[2]]); }));
const strip = s => s.replace(/[√\d. ]/g, ''), vow = /[aāiīuūeo]$/;
// අර්ථ ගැළපීම: මුල් අකුරු 4 (හෝ උපසර්ගය හැර අකුරු 5) සමාන විය යුතුයි; DPD අර්ථ කිහිපයකින් තද අකුරු කළ එක මුලින්
const words = a => { const b = [...a.matchAll(/<b>(.*?)<\/b>/g)].map(m => m[1]).join(' '); return (b || a).replace(/<[^>]*>/g, '').toLowerCase().split(/[-,\s/]+/).filter(Boolean); };
const bare = x => x.replace(/^(saṃ|vi|upa|ava|pa)/, '').slice(0, 5);
const near = (a, b) => words(a).some(x => words(b).some(y => x.slice(0, 4) === y.slice(0, 4) || bare(x).length > 4 && bare(x) === bare(y)));
// අභිධානප්පදීපිකාටීකාව / රූපසිද්ධියේ පාඨ: DPD හි පාඨයක් නැති ධාතු; ඉංග්‍රීසි අර්ථයට ගැළපෙන බව තහවුරු කර තෝරාගත් ඒවා (පෙළේ ඇති බව පහත පරීක්ෂා කරයි)
const HAND = { '√kaṅkh 1': 'kaṅkha icchāyaṃ', '√kaṅkh 2': 'kaṅkha vicikicchāyaṃ', '√kañc 2': 'kañca dittiyaṃ', '√kā': 'kā sadde', '√kis': 'kisa tanukaraṇe', '√kuṇṭh': 'kuṇṭha paṭighāte', '√gal 1': 'gala secane', '√gā': 'gā sadde', '√ju': 'ju gatijavanesu', '√tur 1': 'tura turaṇahiṃsāsu', '√tur 2': 'tura vege', '√paṭ 1': 'paṭa vibhājane', '√plu 1': 'plu gatiyaṃ', '√phā': 'phā vuddhimhi', '√brū': 'brū viyattiyaṃ vācāyaṃ', '√bhaṇḍ': 'bhaṇḍa paribhāsane', '√mā': 'mā parimāṇe', '√mith': 'mitha saṅgame', '√ram 2': 'ramu uparame', '√lagg': 'lagga saṅge', '√saṅk': 'saṅka saṅkāyaṃ', '√sajj 1': 'sajja visajjanāliṅgananimmānesu', '√siṅgh': 'siṅgha ghāyane', '√sinā': 'sinā soceyye', '√su 3': 'su abhisave', '√suc 2': 'suca soceyye', '√vī': 'vī gamane', '√ṭaṅk': 'ṭaṅka bandhane', '√tas 3': 'tasi alaṅkāre' };
const plain = t => ' ' + t.toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-zāīūṅñṭḍṇḷṃ]+/g, ' ') + ' ';
const abh = plain(JSON.parse(zlib.gunzipSync(fs.readFileSync(R + 'data/15_abhidhana/text.bin')).toString()).t.map(x => x[2].replace(/\*\*/g, '')).join(' ')), rupaTxt = plain(texts.map(T).join(' '));
const out = {}, stat = { abhi: 0,  rupa: 0, sadd: 0, dpd: 0, bare: 0 }, list = [];
for (const k in C) {
    const b = strip(k), art = C[k][4] || '', cited = C[k][3] || '', multi = / \d/.test(k), v = vow.test(b);
    // උච්චාරණ රූප: gam → gama gami gamu; chind/bhind ආදිය DPD හි bhid ලෙස
    const forms = v ? [b] : [b + 'u', b + 'i', b + 'a', b.replace(/ñj$/, 'nja').replace(/ñc$/, 'nca')].filter((x, i, a) => vow.test(x) && a.indexOf(x) === i);
    let pick = null;
    for (const f of forms) if (rupa.has(f)) for (const [a, n] of rupa.get(f)) { const ok = art && near(a, art), sc = (ok ? 100 : 0) + n; if (!ok && (multi || !art || f !== cited)) continue; if (!pick || sc > pick[3]) pick = [f, a, 'r', sc]; }
    // එක් අර්ථයක් පමණක් ඇති ධාතුව: පොතේ අර්ථ වචනය වෙනස් වුවත් (ඡිදි ද්විධාකරණෙ)
    if (!pick && !multi) { const fs1 = forms.filter(f => rupa.has(f)); if (fs1.length === 1 && rupa.get(fs1[0]).size === 1) pick = [fs1[0], [...rupa.get(fs1[0]).keys()][0], 'r', 1]; }
    if (!pick && !cited) for (const f of forms) (sad.get(f) || []).forEach(([a, g]) => { const ok = art && near(a, art), sc = (ok ? 100 : 0) + (g === C[k][0] ? 10 : 0); if (!ok && (multi || art)) return; if (!pick || sc > pick[3]) pick = [f, a, 's', sc]; });
    if (!pick && !cited && HAND[k]) { const h = HAND[k], src = abh.includes(` ${h} `) ? 'a' : rupaTxt.includes(` ${h} `) ? 'r' : ''; if (!src) throw new Error('පෙළේ නැත: ' + h); const i = h.indexOf(' '); pick = [h.slice(0, i), h.slice(i + 1), src, 0]; }
    if (!pick) pick = cited ? [cited, art, 'd', 0] : [v ? b : b + 'a', art, '', 0];
    stat[{ r: 'rupa', s: 'sadd', a: 'abhi', d: 'dpd', '': 'bare' }[pick[2]]]++; out[k] = [pick[0], pick[1].replace(/<[^>]*>|\d/g, '').trim(), pick[2]]; if (pick[0] !== cited || pick[2] === 'r') list.push(`${k} [${cited} ${art}] → ${pick[0]} ${pick[1]} (${pick[2]})`);
}
console.log(rupa.size, sad.size, JSON.stringify(stat)); if (process.argv.includes('--list')) console.log(list.join('\n'));
fs.writeFileSync(R + 'data/6_akhyata/08_dhatu_cite.js', '/** ධාතුපාඨයේ උච්චාරණය: DPD ධාතුව → [ධාතුව, අර්ථය, මූලාශ්‍රය r රූපසිද්ධි / s සද්දනීති / a අභිධානප්පදීපිකාටීකා / d DPD ධාතුපාඨ] (tools/build_dhatu_cite.js) */\nwindow.DhatuCite = ' + JSON.stringify(out) + ';\n');
