#!/usr/bin/env node
/* රූපසිද්ධියේ සමාසකණ්ඩ හා තද්ධිතකණ්ඩ පෙළෙන් "පදය → සූත්‍රය, විග්‍රහය, පොතේ පාඨය" → data/5_taddhita/08_rupa_tasa_index.js
   මූලාශ්‍රය: සූත්‍ර වෘත්ති හා *_tika.js හි "rupa" කොටස්. පාඨය වෙනස් නොකරයි. භාවිතය: node tools/build_rupa_tasa.js [--list] */
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/';
globalThis.window = globalThis; const run = f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'));
for (const m of fs.readFileSync(R + 'index.html', 'utf8').matchAll(/src="(data\/[^"?]+)/g)) if (!/08_rupa/.test(m[1])) run(m[1]);
run('js/pada-engine.js'); const P = globalThis.PadaEngine, T = P.toRoman; P.setLoader(async f => run('data/9_padakosa/' + f));
const W = '\\u0d80-\\u0dff\\u200d', FUN = /^(එවං|තථා|වා|ච|න|ඉච්චාදි|ඉති|යථා|පන|හි|තං|සො|සා|තෙ|අත්ථෙ|අත්ථි|අස්ස|විය)$/;
// "ධාරෙතීති" → "ධාරෙති", "අස්සාති" → "අස්ස", "භයන්ති" → "භයං"
const unTi = x => (/(ච|ඤ්ච)[ාෙ]ති$/.test(x) ? x.replace(/[ාෙ]ති$/, '') : /ීති$/.test(x) ? x.replace(/ීති$/, 'ි') : /(ස්ස|ත්ථ|න)ාති$/.test(x) ? x.replace(/ාති$/, '') : /න්ති$/.test(x) ? x.replace(/න්ති$/, 'ං') : x.replace(/ති$/, ''));
const roman = x => T(x).replace(/ṃ$/, 'm');
const SKIP = new Set(['kammadhārayasamāsa', 'catubbidha', 'kaṃsatāḷa', 'dvanda', 'ayasa', 'puttī', 'rassatta', 'ratta', 'kesi', 'aññathatta']);             // උදාහරණ නොව, විස්තරයේ එන පද
(async () => {
    await P.ready(); const out = { S: {}, T: {}, X: {} };
    for (const k in SuttaDatabase) {
        const kind = /samasa/.test(k) ? 'S' : /taddhita/.test(k) ? 'T' : ''; if (!kind || /sadhana|intro/.test(k)) continue;
        for (const s of SuttaDatabase[k]) {
            const n = s.sutta_number, tk = ((kind === 'S' ? SamasaTika : TaddhitaTika)[n] || []).filter(x => x.kind === 'rupa').map(x => x.pali);
            for (const raw of [s.vutti, ...tk]) {
                const txt = String(raw || '').replace(/<[^>]*>/g, ' ').replace(/\[[^\]]*\]/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
                for (const sen of txt.split(/(?<=[.;])\s*/)) {
                    const cl = sen.replace(/‘‘[^’]*’’/g, m => ' '.repeat(m.length)), parts = []; let p0 = 0; for (const x of cl.split(',')) { parts.push([p0, x]); p0 += x.length + 1; }
                    for (const [, part] of parts) {
                        const tk = part.trim().split(/\s+/).map(x => x.replace(new RegExp(`[^${W}]`, 'g'), '')).filter(Boolean); if (!tk.length || tk.length > 14) continue;
                        // ප්‍රතිඵල පදය: "…ති පදය", "අ ආ අආ" ලෙස විග්‍රහයට පසුව; නැත්නම් "එවං" ලැයිස්තුවක තනි පදය
                        for (let i = 0; i < tk.length; i++) {
                            const w = tk[i]; if (w.length < 3 || FUN.test(w) || !/(ො|ං|ා|ී|ි|ු|ූ|ෙ)$/.test(w)) continue;
                            const bef = tk.slice(0, i), last = bef[bef.length - 1] || ''; let vig = null, sc = 0;
                            if (bef.length > 1 && /ති$/.test(last) || last === 'වා' && /ති$/.test(bef[bef.length - 2] || '')) { vig = bef.filter(x => x !== 'වා'); vig[vig.length - 1] = unTi(vig[vig.length - 1]); const y = vig.lastIndexOf('යථා'); if (y >= 0) vig = vig.slice(y + 1); if (!vig.length || /^(ච|වා|ති|හි)$/.test(vig[0])) vig = null; sc = 4; }
                            const rw = roman(w);
                            if (kind === 'S' && bef.length >= 2) {                      // සරණං ගතො සරණගතො
                                for (let c = 2; c <= Math.min(7, bef.length); c++) { const v = bef.slice(-c); if (FUN.test(v[0])) continue; const c1 = roman(v[0]).slice(0, 3), c2 = roman(v.filter(x => !FUN.test(x)).pop() || ''); if (rw.startsWith(c1.slice(0, Math.min(3, c1.length))) && c2.length > 2 && rw.slice(2).includes(c2.slice(0, Math.max(3, c2.length - 3)).replace(/^(.)/, '$1'))) { if (sc < 5) { vig = v.slice(); if (/ති$/.test(vig[vig.length - 1])) vig[vig.length - 1] = unTi(vig[vig.length - 1]); sc = 5; } break; } }
                            }
                            if (!sc) { if (i === (FUN.test(tk[0]) ? 1 : 0) && i === tk.length - 1 && (/^(එවං|තථා)/.test(sen.trim()) || /ති |එවං/.test(cl.slice(0, cl.indexOf(w))))) sc = 1; else if (/^(එවං|තථා)$/.test(last)) sc = 1; else continue; }
                            const a = await P.analyze(T(w)).catch(() => null); if (!a) continue;
                            const g = a.analyses.find(x => (kind === 'S' ? !!x.r.ctype || (/ \+ /.test(x.r.con) && !x.r.root && !x.r.deriv) : x.r.deriv === 'taddhita' && !x.r.ctype) && (x.labels.some(l => l.kase === 'nom' || l.kase === 'acc' && l.gender === 'nt') || x.r.pos === 'ind'));
                            if (vig && (vig.length > 7 || vig.length < 2 || vig.some(x => !x || /^[ංො]$|^හො$|^චෙ$/.test(x)))) vig = null;
                            // ශබ්දකෝෂයේ නැති පද (ඔළුම්පිකො, හාලිද්දං): පොතේ පාඨය පමණක්
                            if (!g && !a.analyses.length && (o => /(o|aṃ|ā|ī|i)$/.test(o) && o.length > 4)(T(w)) && !/ති$/.test(w)) { const k = T(w).replace(/(o|aṃ|ā)$/, 'a'), e = { n, w, v: vig ? vig.join(' ') : '', t: sen.trim(), s: sc, k: kind }, p = out.X[k]; if (!p || p[0].s < sc) out.X[k] = [e]; }
                            if (!g) continue;
                            if (SKIP.has(g.r.lemma)) continue; const L = g.r.lemma, o = out[kind][L] || (out[kind][L] = []); const e = { n, w, v: vig ? vig.join(' ') : '', t: sen.trim(), s: sc }, j = o.findIndex(y => y.n === n || Math.abs(y.s - sc) > 2);
                            if (j < 0) { if (o.length < 3) o.push(e); } else if (o[j].s < sc) o[j] = e;
                        }
                    }
                }
            }
        }
    }
    for (const K of 'STX') for (const L in out[K]) { out[K][L].sort((a, b) => b.s - a.s || a.n - b.n); out[K][L].forEach(o => { if (!o.v) delete o.v; delete o.s; if (o.t.length > 260) { const i = Math.max(0, o.t.indexOf(o.w)), a = i > 150 ? o.t.lastIndexOf(',', i - 70) + 1 || o.t.indexOf(' ', i - 150) + 1 : 0; let b = o.t.indexOf(',', i + o.w.length + 60); if (b < 0 || b > i + 200) b = Math.min(o.t.length, o.t.indexOf(' ', i + 170) < 0 ? o.t.length : o.t.indexOf(' ', i + 170)); o.t = (a ? '… ' : '') + o.t.slice(a, b).trim() + (b < o.t.length ? ' …' : ''); } }); }
    for (const L in out.S) out.S[L].forEach(o => { if (o.v) o.v = o.v.replace(/^(තථා|එවං) /, ''); });
    // පෙළේ විග්‍රහයක් නැති පදවලට සන්නයේ විග්‍රහය (vs: 1), එහිත් නැත්නම් සමාන පදවල නයින් (vs: 2). සෑම පදයක්ම සන්නයේ එම පිළිවෙළින් තිබිය යුතුය.
    const plain = t => String(t || '').replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' ').replace(/[\u200b\u200c]/g, '').replace(/\s+/g, ' '), bad = [];
    for (const [K, file, tika] of [['S', 'samasa', () => SamasaTika], ['T', 'taddhita', () => TaddhitaTika]]) {
        const p = path.join(__dirname, file + '_viggaha_sanna.txt'); if (!fs.existsSync(p)) continue;
        for (const l of fs.readFileSync(p, 'utf8').split('\n').filter(x => x && x[0] !== '#')) {
            const [n, w, v, naya] = l.split('|').map(x => x.trim()), key = T(w), src = plain((tika()[n] || []).map(x => x.sanna).join(' '));
            const ws = v.split(' ').map(x => (/^(අස්ස|එතස්ස|කරොති|කාමෙති|ධාරෙති)$/.test(x) ? x.slice(0, -1) : x.replace(/ං$/, ''))); let ok = false;
            for (let i = src.indexOf(ws[0]); i >= 0 && !ok; i = src.indexOf(ws[0], i + 1)) { let at = i + ws[0].length; ok = ws.slice(1).every(x => { const j = src.indexOf(x, at); if (j < 0 || j - at > 170) return false; at = j + x.length; return true; }); }
            const o = (out[K][key] || []).find(x => x.n === +n) || (out[K][key] || [])[0];
            if (naya === 'පෙළ' && o) ok = o.t.includes(v);
            if (!ok && naya !== 'නය' || !o) { bad.push(w + (o ? ' (සන්නයේ නැත)' : ' (පදය නැත)')); continue; }
            if (naya) out[K][key].forEach(x => { delete x.v; }); if (!out[K][key].some(x => x.v)) { o.v = v; if (naya !== 'පෙළ') o.vs = naya ? 2 : 1; }
        }
    }
    // තද්ධිත: විග්‍රහය, ප්‍රකෘතිය + ප්‍රත්‍යය හා විශේෂ පියවර (tools/taddhita_sadhana.txt); DPD ප්‍රකෘති වෙනුවට
    const allT = plain(Object.values(TaddhitaTika).flat().map(x => x.pali).concat(Object.keys(SuttaDatabase).filter(k => /taddhita/.test(k)).flatMap(k => SuttaDatabase[k].map(s => s.vutti))).join(' ')).replace(/(\S)මස්ස(?=[ ාි,.‘’“”])/g, (m, a) => `${m.slice(0, 1)}ං අස්ස`);
    for (const l of fs.readFileSync(path.join(__dirname, 'taddhita_sadhana.txt'), 'utf8').split('\n').filter(x => x && x[0] !== '#')) {
        const [n, w, v, src, b, ru, ex] = l.split('|').map(x => x.trim()), key = T(w), o = (out.T[key] || []).find(x => x.n === +n) || (out.T[key] || [])[0];
        if (!o) { bad.push(w + ' (පදය නැත)'); continue; }
        if (src === 'පෙළ') { const ws = v.split(' '); let ok = false; for (let i = allT.indexOf(ws[0]); i >= 0 && !ok; i = allT.indexOf(ws[0], i + 1)) { let at = i + ws[0].length; ok = ws.slice(1).every(x => { const y = x.replace(/ං$/, '').replace(/[ිී]$/, ''), j = allT.indexOf(y, at); if (j < 0 || j - at > 3) return false; at = j + y.length; while (/[ිීං]/.test(allT[at])) at++; return true; }); } if (!ok) { bad.push(w + ' (පොතේ නැත: ' + v + ')'); continue; } }
        out.T[key].forEach(x => { delete x.v; delete x.vs; }); out.T[key] = [o, ...out.T[key].filter(x => x !== o)]; o.n = +n; o.v = v; if (src !== 'පෙළ') o.vs = 2; o.b = b; if (ru) o.r = ru; if (ex) o.x = ex.split(';;').map(x => { const i = x.lastIndexOf(' = '); return [x.slice(0, i).trim(), x.slice(i + 3).trim()]; });
    }
    if (bad.length) console.log('ප්‍රතික්ෂේප කළ විග්‍රහ', bad.length, bad.join(', '));
    const cnt = K => Object.keys(out[K]).length; console.log('samasa', cnt('S'), 'with vig', Object.values(out.S).filter(x => x[0].v).length, 'taddhita', cnt('T'), 'with vig', Object.values(out.T).filter(x => x[0].v).length);
    console.log('ශබ්දකෝෂයේ නැති', cnt('X')); if (process.argv.includes('--list')) for (const K of 'STX') for (const L of Object.keys(out[K]).sort()) console.log(K, L, out[K][L].map(o => `${o.n} ${o.w} «${o.v || ''}»`).join(' ; '));
    fs.writeFileSync(R + 'data/5_taddhita/08_rupa_tasa_index.js', '/** රූපසිද්ධි සමාසකණ්ඩ හා තද්ධිතකණ්ඩ පද → සූත්‍රය, විග්‍රහය හා පොතේ පාඨය (tools/build_rupa_tasa.js) */\nwindow.RupaTasa = ' + JSON.stringify(out) + ';\n');
})();
