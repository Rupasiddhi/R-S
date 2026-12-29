#!/usr/bin/env node
/* රූපසිද්ධියේ කිබ්බිධානකණ්ඩයේ පෙළෙන් "පදය → සූත්‍රය, ධාතුව, පොතේ පාඨය" දර්ශකය → data/7_kitaka/08_rupa_kita_index.js
   මූලාශ්‍රය: data/7_kitaka/01–06 (vutti) හා kitaka_tika.js ("rupa" කොටස්). පාඨය වෙනස් නොකරයි.
   පදයක් තෝරන්නේ ධාතුව හා ප්‍රත්‍යය ගැළපේ නම් පමණි (DPD ධාතුවෙන් සත්‍යාපනය). භාවිතය: node tools/build_rupa_kita.js [--list] */
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/';
globalThis.window = globalThis; const run = f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'));
for (const m of fs.readFileSync(R + 'index.html', 'utf8').matchAll(/src="(data\/[^"?]+)/g)) if (!/08_rupa/.test(m[1])) run(m[1]);
if (!globalThis.KitakaTika) run('data/7_kitaka/kitaka_tika.js'); run('js/pada-engine.js');
const P = globalThis.PadaEngine, T = P.toRoman; P.setLoader(async f => run('data/9_padakosa/' + f));
const SKIP = new Set(['āya', 'jala', 'lopa', 'adhikāra']);                 // පොතේ ධාතුව / අර්ථය DPD පදයෙන් වෙනස්
const NOT = /^(ana|aṇa|anā|ta|ita|ti|tabba|itabba|nta|māna|tuṃ|tvā|itvā|na)$/;
// සූත්‍රය → පිළිගත හැකි DPD ප්‍රත්‍ය
const OK = { yu: /^(ana|aṇa|anā)$/, ti: /^(ti|\*?a|ā|anā|ana)$/, ta: /^(ta|ita|na|ti|tāvī|tavant)$/, kicca: /^(tabba|itabba|anīya|aniya|aṇīya|\*?ya|ana)$/, nta: /^(nta|māna|āna)$/ };
const grp = n => (n >= 545 && n <= 560 ? 'kicca' : [591, 596, 597].includes(n) ? 'yu' : [599, 600, 609].includes(n) ? 'ti' : n >= 612 && n <= 635 || [606, 607, 608].includes(n) ? 'ta' : n === 646 || n === 650 ? 'nta' : '');
(async () => {
    await P.ready(); const out = {}, stat = {};
    const D = SuttaDatabase, src = [];
    for (const k in D) if (/^0[1-6]\w*_kitaka/.test(k)) for (const s of D[k]) { if (s.vutti) src.push([s.sutta_number, s.vutti]); (KitakaTika[s.sutta_number] || []).filter(x => x.kind === 'rupa').forEach(x => src.push([s.sutta_number, x.pali])); }
    for (const [n, raw] of src) {
        if (n > 611 && n < 646 && 0) continue;
        const txt = String(raw).replace(/<[^>]*>/g, '').replace(/\[[^\]]*\]/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ');
        // වාක්‍ය; ධාතු නිර්දේශය ("ඵුස ඵුසනෙ,") එන විට අලුත් කොටසක්
        for (const sen of txt.split(/(?<=[.])\s+/)) {
            const m = sen.match(/^(?:තථා |එවං |ධාතු )?([\u0d80-\u0dff\u200d]+(?:,? [\u0d80-\u0dff\u200d]+)?) ([\u0d80-\u0dff\u200d]+(?:ෙ|ම්හි|ෙසු|යං|සු)),? /), dh = m && !/ති$/.test(m[1]) ? m : null;
            const clean = sen.replace(/‘‘[^’]*’’/g, ' ');
            for (const tok of new Set(clean.match(/[\u0d80-\u0dff\u200d]+/g) || [])) {
                if (!/(ො|ං|ා|ී|ි|ු|ූ)$/.test(tok) || tok.length < 3) continue;
                const w = T(tok), a = await P.analyze(w).catch(() => null); if (!a) continue;
                const g = a.analyses.find(x => x.r.root && !P.TENSE[x.r.pos] && (x.r.deriv === 'kita' || /^(pp|prp|ptp)$/.test(x.r.pos) || x.r.suffix) && x.r.deriv !== 'taddhita' && !x.r.ctype && x.labels.some(l => l.kase === 'nom' && l.num === 'sg')); if (!g) continue;
                const gr = grp(n), sf = g.r.suffix || (g.r.pos === 'pp' ? 'ta' : ''); if (gr ? !OK[gr].test(sf) : NOT.test(sf)) continue;
                if (SKIP.has(g.r.lemma)) continue; const rt = g.r.root.replace(/[√\d. ]/g, ''), L = g.r.lemma;
                // ධාතු නිර්දේශය පදයේ ධාතුවට ගැළපේද; පදය ප්‍රතිඵලයක් ලෙස එන ආකාරය අනුව ලකුණු (විග්‍රහය තුළ කර්මයක් ලෙස එන පද නොගනී)
                const nr = x => x.replace(/[aāiuū]$/, '') || x, A = dh ? nr(T(dh[1].split(/[ ,]+/)[0])) : '', B = nr(rt), dhOk = !!A && (A.length < 3 || B.length < 3 ? A[0] === B[0] : A.slice(0, 2) === B.slice(0, 2));
                const at = clean.search(new RegExp('(^|[^\\u0d80-\\u0dff\\u200d])' + tok + '(?![\\u0d80-\\u0dff\\u200d])')), bef = clean.slice(0, at + 1).trim(), aft = clean.slice(at + tok.length + 1).trim();
                if (/^[\u0d80-\u0dff\u200d]+ති( |$|,|\.)/.test(aft) || /^වා? ?[\u0d80-\u0dff\u200d]+ති /.test(aft)) continue;
                const res = /(ති|ති වා)$/.test(bef) ? 3 : /[නණ]ං( වා)?$/.test(bef) ? 2 : /(එවං|තථා)$/.test(bef) || dhOk && /,$/.test(bef) ? 1.5 : /,$|^$/.test(bef) && (/^(එවං|තථා)/.test(sen) || /ති [\u0d80-\u0dff\u200d]+,/.test(bef)) ? 1 : (n >= 651 || n === 589) && /,$/.test(bef) ? 1.5 : 0; if (!res) continue;
                const sc = res + (dhOk ? 2 : 0) + (n === 589 && /^m?ma$/.test(sf) ? 4 : 0); if (out[L] && out[L].s >= sc) continue;
                out[L] = { n, w: tok, d: dhOk && !/ං$/.test(dh[1]) ? [dh[1].split(' ').find(x => x[0] === tok[0]) || dh[1].split(' ').pop(), (/ හිංසා$/.test(dh[1]) ? 'හිංසා' : '') + dh[2]] : null, t: n === 589 ? txt.trim() : sen.trim(), s: sc };
                // මේ පදයට අදාළ, උපුටා දැක්වූ සූත්‍ර: පදයෙන් පසු, ඊළඟ පදය තෙක් ("‘‘ක්වචි ධාතූ’’තිආදිනා ඵුසස්ස ඵස්සො")
                { const p0 = sen.search(new RegExp('(ති|වා|,|නං) ' + tok + '(?![\\u0d80-\\u0dff\\u200d])')), rest = p0 < 0 ? '' : sen.slice(sen.indexOf(tok, p0) + tok.length); let seg = rest.split(/ [\u0d80-\u0dff\u200d]+ති(?: වා)? (?=[\u0d80-\u0dff\u200d]+[ොං](?:[,. ]|$))/)[0]; if (!/^[,\s]*(?:[^,‘]{0,40},\s*)?‘‘/.test(seg) || /ති[ ,]/.test(seg.slice(0, seg.indexOf('‘‘')))) seg = '';
                    const tidy = c => c.split(/,\s*/).filter((y, i) => !i || /වුද්ධි|ලොප|ාදෙස|ත්තං|ාගම/.test(y) && !/ති$|ති /.test(y)).join(', '); const q = [...seg.matchAll(/‘‘([^’]+)’’([^‘]*)/g)].map(m => [m[1].replace(/[,.\s]+$/, ''), m[2].replace(/^(?:න්තිආදිනා|තිආදිනා|න්ති|ති)(?: ච)? ?/, '').replace(/[,.\s]+$/, '')]).map(([a, b]) => [a, tidy(b.split('.')[0]).slice(0, 90)]).filter(y => !/වත්තතෙ/.test(y[1])); if (q.length) out[L].q = q; if (/න වුද්ධි|වුද්ධි න/.test(seg)) out[L].nv = 1; }
                stat[n] = (stat[n] || 0) + 1;
            }
        }
    }
    // දිගු පාඨ: පදය අවට කොටස පමණක්
    for (const k in out) { const o = out[k]; if (o.t.length > 300) { const i = Math.max(0, o.t.search(new RegExp('(ති|වා|,|නං) ' + o.w))); let a = i > 170 ? o.t.indexOf(' ', o.t.lastIndexOf(',', i - 60) > i - 170 ? o.t.lastIndexOf(',', i - 60) : i - 170) + 1 : 0, b = o.t.indexOf(',', i + 130); if (b < 0 || b - i > 220) b = o.t.length < i + 200 ? o.t.length : o.t.indexOf(' ', i + 170); o.t = (a ? '… ' : '') + o.t.slice(a, b).trim() + (b < o.t.length ? ' …' : ''); } }
    const keys = Object.keys(out).sort(); keys.forEach(k => { delete out[k].s; if (!out[k].d) delete out[k].d; }); console.log(keys.length, JSON.stringify(stat));
    if (process.argv.includes('--list')) keys.forEach(k => console.log(k, out[k].n, out[k].d ? out[k].d.join(' ') : '-', '|', out[k].t.slice(0, 110)));
    fs.writeFileSync(R + 'data/7_kitaka/08_rupa_kita_index.js', '/** රූපසිද්ධි කිබ්බිධානකණ්ඩයේ පද → සූත්‍රය හා පොතේ පාඨය (tools/build_rupa_kita.js) */\nwindow.RupaKita = ' + JSON.stringify(Object.fromEntries(keys.map(k => [k, out[k]]))) + ';\n');
})();
