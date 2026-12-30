/* ගාථා ඡන්දස්: ගරු ලහු, ගණ, මත්තා, යති හා වුත්තය හඳුනාගැනීම.
   නීති: වුත්තාලංකාරය (වුත්තෝදය වර්ණනාව) හා වුත්තෝදය; අංක = වුත්තෝදය ගාථා අංක.
   ඇතුළත් කරන්නේ roman පාළි (PadaEngine.toRoman). G = ගරු, L = ලහු, X = දෙකම විය හැකි (පාදාන්ත හ්‍රස්වය, 7–8) */
(function (root) {
    'use strict';
    const GANA = { GGG: 'ම', LLL: 'න', GLL: 'භ', LGG: 'ය', LGL: 'ජ', LLG: 'ස', GLG: 'ර', GGL: 'ත' }, G4 = { GG: 'ම', LLLL: 'න', GLL: 'භ', LGL: 'ජ', LLG: 'ස' };
    const P3 = { ම: 'GGG', න: 'LLL', භ: 'GLL', ය: 'LGG', ජ: 'LGL', ස: 'LLG', ර: 'GLG', ත: 'GGL', ග: 'G', ල: 'L' };
    const pat = s => [...s.replace(/\s/g, '')].map(c => P3[c]).join('');
    // [අංකය, නම, ගණ, යති]
    const SAMA = [
        [38, 'අචලධිති', 'න න න න න ල'], [46, 'තනුමජ්ඣා', 'ත ය'], [47, 'කුමාරලලිතා', 'ජ ස ග'], [48, 'චිත්‍රපදා', 'භ භ ග ග'], [49, 'විජ්ජුම්මාලා', 'ම ම ග ග'], [50, 'මාණවකං', 'භ ත ල ග'], [51, 'සමානිකා', 'ර ජ ග ල'], [52, 'පමාණිකා', 'ජ ර ල ග'],
        [53, 'හලමුඛී', 'ර න ස'], [54, 'භුජගසුසු', 'න න ම'], [55, 'සුද්ධවිරාජිතං', 'ම ස ජ ග'], [56, 'පණවො', 'ම න ය ග'], [57, 'රුම්මවතී', 'භ ම ස ග'], [58, 'මත්තා', 'ම භ ස ග'], [59, 'චම්පකමාලා', 'භ ම ස ග'], [60, 'මනොරමා', 'න ර ජ ග'], [61, 'උබ්භාසකං', 'ත ම ර ල'],
        [62, 'උපට්ඨිතා', 'ත ජ ජ ග'], [62, 'උපට්ඨිතා', 'ත ජ ජ ග ග', null, 'නමක්කාරටීකාවේ එන පාඨය අනුව (ත්ජා ජ්ගා ගරුනා); වුත්තාලංකාරයේ අක්ෂර 10කි'], [63, 'ඉන්දවජිරා', 'ත ත ජ ග ග'], [64, 'උපෙන්දවජිරා', 'ජ ත ජ ග ග'], [66, 'සුමුඛී', 'න ජ ජ ල ග'], [67, 'දොධකං', 'භ භ භ ග ග'], [68, 'සාලිනී', 'ම ත ත ග ග', [4, 7]], [69, 'වාතොම්මී', 'ම භ ත ග ග', [4, 7]], [70, 'සිරී', 'භ ත න ග ග', [5, 6]], [71, 'රථොද්ධතා', 'ර න ර ල ග'], [72, 'ස්වාගතා', 'ර න භ ග ග'], [73, 'භද්දිකා', 'න න ර ල ග'],
        [74, 'වංසට්ඨං', 'ජ ත ජ ර'], [75, 'ඉන්දවංසා', 'ත ත ජ ර'], [76, 'තොටකං', 'ස ස ස ස'], [77, 'දුතවිලම්බිතං', 'න භ භ ර'], [78, 'පුටො', 'න න ම ය', [8, 4]], [79, 'කුසුමවිචිත්තා', 'න ය න ය'], [80, 'භුජඞ්ගප්පයාතං', 'ය ය ය ය'], [81, 'පියංවදා', 'න භ ජ ර'], [82, 'ලලිතා', 'ත භ ජ ර'], [83, 'පමිතක්ඛරා', 'ස ජ ස ස'], [84, 'උජ්ජලා', 'න න භ ර'], [85, 'වෙස්සදෙවී', 'ම ම ය ය', [5, 7]], [86, 'තාමරසං', 'න ජ ජ ය'], [87, 'කමලා', 'ස ය ස ය'],
        [88, 'පහස්සිණී', 'ම න ජ ර ග', [3, 10]], [89, 'රුචිරා', 'ජ භ ස ජ ග', [4, 9]], [90, 'අපරාජිතා', 'න න ර ස ල ග', [7, 7]], [91, 'පහරණකලිකා', 'න න භ න ල ග'], [92, 'වසන්තතිලකා', 'ත භ ජ ජ ග ග'], [93, 'සසිකලා', 'න න න න ස'], [94, 'මණිගුණනිකරො', 'න න න න ස', [8, 7]], [95, 'මාලිනී', 'න න ම ය ය', [8, 7]], [96, 'පභද්දකං', 'න ජ භ ජ ර'], [97, 'වාණිනී', 'න ජ භ ජ ර ග'],
        [98, 'සිඛරණී', 'ය ම න ස භ ල ග', [6, 11]], [99, 'හරිණී', 'න ස ම ර ස ල ග', [6, 4, 7]], [100, 'මන්දක්කන්තා', 'ම භ න ත ත ග ග', [4, 6, 7]], [101, 'කුසුමිතලතාවෙල්ලිතා', 'ම ත න ය ය ය', [5, 6, 7]], [102, 'මෙඝවිප්ඵුජ්ජිතා', 'ය ම න ස ර ර ග', [6, 6, 7]], [103, 'සද්දූලවික්කීළිතං', 'ම ස ජ ස ත ත ග', [12, 7]], [104, 'වුත්තං', 'ර ජ ර ජ ර ජ ග ල'], [105, 'සන්ධරා', 'ම ර භ න ය ය ය', [7, 7, 7]], [106, 'භද්දකං', 'භ ර න ර න ර න ග', [10, 12]]
    ].map(([no, name, g, yati, alt]) => ({ no, name, g, yati, alt, p: pat(g) }));
    // [අංකය, නම, විසම පාද (1, 3), සම පාද (2, 4)]
    const ADDHA = [
        [107, 'උපචිත්තං', 'ස ස ස ල ග', 'භ භ භ ග ග'], [108, 'දුතමජ්ඣා', 'භ භ භ ග ග', 'න ජ ජ ය'], [109, 'වෙගවතී', 'ස ස ස ග', 'භ භ භ ග ග'], [110, 'භද්දවිරාජං', 'ත ජ ර ග', 'ම ස ජ ග ග'], [111, 'කෙතුමතී', 'ස ජ ස ග', 'භ ර න ග ග'], [112, 'ආඛ්‍යානකී', 'ත ත ජ ග ග', 'ජ ත ජ ග ග'], [113, 'විපරීතපුබ්බා', 'ජ ත ජ ග ග', 'ත ත ජ ග ග'], [114, 'හරිණප්ලුතා', 'ස ස ස ල ග', 'න භ භ ර'], [115, 'අපරවත්තං', 'න න ර ල ග', 'න ජ ජ ර'], [116, 'පුප්ඵිතග්ගා', 'න න ර ය', 'න ජ ජ ර ග'], [117, 'යවාදිකා මතී', 'ර ජ ර ජ', 'ජ ර ජ ර ග']
    ].map(([no, name, a, b]) => ({ no, name, g: a, g2: b, p: pat(a), q: pat(b) }));
    const CHANDAS = { 6: 'ගායත්තී', 7: 'උණ්හිකා', 8: 'අනුට්ඨුභා', 9: 'බ්‍රහතී', 10: 'පන්ති', 11: 'තිට්ඨුභා', 12: 'ජගතී', 13: 'අතිජගතී', 14: 'සක්කරී', 15: 'අතිසක්කරී', 16: 'අට්ඨි', 17: 'අච්චට්ඨි', 18: 'ධුති', 19: 'අතිධුති', 20: 'කති', 21: 'පකති', 22: 'ආකති' };
    const byNo = n => SAMA.find(x => x.no === n) || ADDHA.find(x => x.no === n);

    /* ---------- අක්ෂර (syllable) හා ගරු ලහු ---------- */
    const V = 'aāiīuūeo', LONG = 'āīūeo', C = /(?:kh|gh|ch|jh|ṭh|ḍh|th|dh|ph|bh|[kgṅcjñṭḍṇtdnpbmyrlvshḷ])/y;
    const clean = t => String(t).normalize('NFC').toLowerCase().replace(/ṁ/g, 'ṃ');
    // පාඨය → [{ on, v, co, word, w0, w1, seg }] ; seg = පේළි / විරාම ලකුණු වලින් වෙන් වූ කොටස
    function parse(text) {
        const syl = [], segs = []; let word = 0;
        const parts = []; let cur = '', t = clean(text);
        for (const c of t) { if (/[\n,;.!?।॥|]/.test(c)) { parts.push([cur, c]); cur = ''; } else cur += c; } parts.push([cur, '']);
        for (const [s, sep] of parts) {
            const a = syl.length;
            for (const w0 of s.replace(/[’‘'"“”\-–—()\[\]\u200b-\u200d]/g, m => (/[-–—]/.test(m) ? '' : /[(\[\])]/.test(m) ? ' ' : '')).split(/[^a-zāīūṅñṭḍṇḷṃ]+/)) {
                if (!w0) continue; const ph = []; C.lastIndex = 0;
                for (let i = 0; i < w0.length;) { if (V.includes(w0[i]) || w0[i] === 'ṃ') { ph.push(w0[i++]); continue; } C.lastIndex = i; const m = C.exec(w0); if (m) { ph.push(m[0]); i += m[0].length; } else i++; }
                const st = syl.length; let on = '';
                for (const p of ph) {
                    if (V.includes(p)) { syl.push({ on, v: p, co: '', word, a: 0, z: 0 }); on = ''; } else if (p === 'ṃ' && syl.length > st) { syl[syl.length - 1].co += on + 'ṃ'; on = ''; }
                    else if (on && syl.length > st && !syl[syl.length - 1].co) { syl[syl.length - 1].co = on; on = p; } else on += p;
                }
                if (on && syl.length > st) syl[syl.length - 1].co += on;
                if (syl.length > st) { syl[st].a = 1; syl[syl.length - 1].z = 1; word++; }
            }
            if (syl.length > a) segs.push({ a, b: syl.length, sep }); else if (segs.length && sep && (/[.!?।॥\n]/.test(sep))) { const l = segs[segs.length - 1]; if (l.sep !== '.') l.sep = /[.!?।॥]/.test(sep) ? '.' : l.sep === ',' && sep === '\n' ? ',' : l.sep; if (sep === '\n' && l.nl) l.blank = 1; if (sep === '\n') l.nl = 1; }
            if (syl.length > a && sep === '\n') segs[segs.length - 1].nl = 1;
        }
        return { syl, segs };
    }
    const cluster = s => { let n = 0; C.lastIndex = 0; while (C.lastIndex < s.length) { const i = C.lastIndex; if (!C.exec(s)) { C.lastIndex = i + 1; } else n++; } return n; };
    /* පාදයක බර: { w: 'G'|'L'|'X', why }. 7: සංයොගාදි, දීඝ, නිග්ගහීතපර, පාදන්ත; 8: පාද මුල සංයෝගයට පෙර (පාදාන්තය බැවින් X) */
    function weigh(syl, a, b, noEnd) {
        const o = [];
        for (let i = a; i < b; i++) {
            const s = syl[i], n = i + 1 < b ? syl[i + 1] : null; let w = 'L', why = 'හ්‍රස්ව';
            if (/ṃ/.test(s.co)) { w = 'G'; why = 'නිග්ගහීතය පරව'; } else if (LONG.includes(s.v)) { w = 'G'; why = 'දීඝ'; } else if (s.co) { w = 'G'; why = 'සංයෝගයට පෙර'; }
            else if (n && cluster(n.on) > 1) { w = 'G'; why = 'ඊළඟ පදයේ මුල සංයෝගයට පෙර'; if (s.z) o.push({ w, why, soft: 1 }); else o.push({ w, why }); continue; }
            else if (!n && !noEnd) { w = 'X'; why = 'පාදාන්ත හ්‍රස්වය (කැමති නම් ගරු)'; }
            o.push({ w, why });
        }
        return o;
    }
    const str = ws => ws.map(x => x.w).join('');
    const fits = (w, p) => w.length === p.length && [...w].every((c, i) => c === 'X' || c === p[i]);
    const diff = (w, p) => { const o = []; for (let i = 0; i < Math.max(w.length, p.length); i++) if (w[i] !== 'X' && w[i] !== p[i]) o.push(i); return o; };
    const hard = w => w.replace(/X/g, 'G'), matta = w => [...w].reduce((n, c) => n + (c === 'L' ? 1 : 2), 0);
    const opts = w => { let o = ['']; for (const c of w) o = c === 'X' ? o.flatMap(x => [x + 'G', x + 'L']) : o.map(x => x + c); return o.slice(0, 64); };
    // අක්ෂර තුනේ ගණ: [{ g, n }]
    function ganas(w) { const h = hard(w), o = []; for (let i = 0; i < h.length; i += 3) { const x = h.slice(i, i + 3); if (GANA[x]) o.push({ g: GANA[x], n: 3 }); else for (const c of x) o.push({ g: c === 'G' ? 'ග' : 'ල', n: 1 }); } return o; }
    const NAME = { ම: 'මගණ', න: 'නගණ', භ: 'භගණ', ය: 'යගණ', ජ: 'ජගණ', ස: 'සගණ', ර: 'රගණ', ත: 'තගණ', ග: 'ගරු', ල: 'ලහු' };

    /* ---------- අරියා (17–28): අර්ධයක් → { type, g: [ගණ], ends } ---------- */
    function half(w) {
        const out = [];
        for (const h of opts(w)) {
            const g = []; let i = 0, ok = 1;
            const take = () => { for (const k of ['GG', 'GLL', 'LGL', 'LLG', 'LLLL']) if (h.startsWith(k, i)) { i += k.length; g.push({ g: G4[k], n: k.length }); return 1; } return 0; };
            for (let k = 1; k <= 5 && ok; k++) ok = take(); if (!ok) continue;
            const i5 = i, g5 = g.slice(), t = [];
            if (take()) { if (take()) t.push(['30', i, g.slice()]); }
            i = i5; g.length = 0; g.push(...g5); if (h[i] === 'L') { i++; g.push({ g: 'ල', n: 1 }); if (take()) t.push(['27', i, g.slice()]); }
            for (const [ty, j, gg] of t) {
                const bad = gg.some((x, k) => k % 2 === 0 && x.g === 'ජ'), six = ty === '27' || gg[5].g === 'ජ' || gg[5].g === 'න'; if (bad || !six) continue;
                const rest = h.slice(j); if (rest === 'G') out.push({ type: ty, g: [...gg, { g: 'ග', n: 1 }] }); else if (ty === '30' && rest === 'GG') out.push({ type: '32', g: [...gg, { g: 'ම', n: 2 }] });
            }
        }
        return out;
    }
    const cut3 = h => h.g.slice(0, 3).reduce((n, x) => n + x.n, 0);
    const capala = (h, w) => [1, 3].every(k => { if (h.g[k].g !== 'ජ') return false; const a = h.g.slice(0, k).reduce((n, x) => n + x.n, 0), b = a + 3; return hard(w)[a - 1] === 'G' && hard(w)[b] === 'G'; });
    // syl: සියලු අක්ෂර; [a,m) පූර්වාර්ධය, [m,b) අපරාර්ධය; brk: පාද කැඩුම් (ඇත්නම්)
    function ariya(syl, a, m, b, brk, soft) {
        const mk = (x, y, c) => { let w = weigh(syl, x, y); if (soft) w = soften([w])[0]; const q = c > x && c < y ? syl[c - 1] : null; if (q && !q.co && !LONG.includes(q.v)) w[c - 1 - x] = Object.assign({}, w[c - 1 - x], { w: 'X' }); return w; };
        const W1 = mk(a, m, brk && brk[0]), W2 = mk(m, b, brk && brk[1]), A = half(str(W1)), B = half(str(W2)); if (!A.length || !B.length) return null;
        const N = { '30+27': [17, 'අරියා'], '30+30': [25, 'ගීති'], '27+27': [26, 'උපගීති'], '27+30': [27, 'උග්ගීති'], '32+32': [28, 'අරියාගීති'] };
        let best = null;
        for (const x of A) for (const y of B) {
            const n = N[`${x.type}+${y.type}`]; if (!n) continue;
            const p1 = syl[a + cut3(x) - 1].z, p2 = syl[m + cut3(y) - 1].z, c1 = capala(x, str(W1)), c2 = capala(y, str(W2)), kinds = [];
            if (p1 && p2) kinds.push([20, 'පථ්‍යා']); else kinds.push([21, !p1 && !p2 ? 'උභයවිපුලා' : p1 ? 'ජඝනවිපුලා' : 'මුඛවිපුලා']);
            if (c1 && c2) kinds.push([22, 'චපලා']); else if (c1) kinds.push([23, 'මුඛචපලා']); else if (c2) kinds.push([24, 'ජඝනචපලා']);
            const r = { kind: 'ariya', no: n[0], name: n[1], kinds, halves: [{ a, b: m, w: W1, g: x.g, cut: a + cut3(x), type: x.type }, { a: m, b, w: W2, g: y.g, cut: m + cut3(y), type: y.type }] };
            r.halves.forEach((h, i) => { h.yati = []; const at = k => h.a + h.g.slice(0, k).reduce((z, q) => z + q.n, 0); if (h.g[5].g === 'න') h.yati.push([at(5) + 1, '6 වන ගණයේ පළමු ලහුවෙන් පසු']); if (i && h.type === '27') { if (h.g[6].g === 'න') h.yati.push([at(6), '7 වන ගණය සබ්බලහු බැවින් 6 වැන්න අගින්']); if (h.g[4].g === 'න') h.yati.push([at(4), '5 වන ගණය සබ්බලහු බැවින් 4 වැන්න අගින්']); } });
            const sc = (p1 ? 1 : 0) + (p2 ? 1 : 0); if (!best || sc > best.sc) best = Object.assign(r, { sc });
        }
        return best;
    }

    /* ---------- වෙතාලීය (29–37) ---------- */
    const TAIL = [['GLGLG', 29, 'වෙතාලීය'], ['GLGLGG', 30, 'ඔපච්ඡන්දසක'], ['GLLGG', 31, 'ආපාතලිකා']];
    function vetaliya(ws) {
        if (ws.length !== 4) return null; const cand = [];
        for (const [t, no, name] of TAIL) {
            const P = ws.map(w => { for (const h of opts(w)) if (h.endsWith(t) && [6, 8].includes(matta(h.slice(0, -t.length)))) return { h, k: h.length - t.length, m: matta(h.slice(0, -t.length)) }; return null; });
            if (P.some(x => !x)) continue; const ms = P.map(x => x.m).join(), head = P.map(x => x.h.slice(0, x.k)), J = i => head[i].startsWith('LGL'), GJ = i => head[i].startsWith('GLGL');
            if (P.some((x, i) => x.m === 8 && /LLLLLL/.test(head[i]))) continue;
            const mk = (n, k) => ({ kind: 'vetaliya', no: n, name: k, base: [no, name], heads: P.map(x => x.k), tail: t });
            if (ms === '6,8,6,8') {
                const s = GJ(1) && GJ(3), v = J(0) && J(2);
                cand.push(v && J(1) && J(3) ? mk(32, 'දක්ඛිණන්තිකා') : v && s ? mk(35, 'පවත්තකං') : v ? mk(33, 'උදිච්චවුත්ති') : s ? mk(34, 'පච්චවුත්ති') : mk(no, name));
            } else if (ms === '8,8,8,8' && [0, 1, 2, 3].every(GJ)) cand.push(mk(36, 'අපරන්තිකා')); else if (ms === '6,6,6,6' && [0, 1, 2, 3].every(J)) cand.push(mk(37, 'චාරුහාසිනී'));
        }
        return cand[0] || null;
    }
    /* ---------- මත්තාසමක (38–44) ---------- */
    const MS = { 39: 'මත්තාසමකං', 40: 'විසිලොකො', 41: 'වානවාසිකා', 42: 'චිත්‍රා', 43: 'උපචිත්‍රා' };
    function msKinds(w) {
        const h = opts(w).find(x => matta(x) === 16 && x.endsWith('G')); if (!h) return null;
        const at = {}; let m = 1; [...h].forEach((c, i) => { at[m] = i; m += c === 'L' ? 1 : 2; });
        const L = n => at[n] !== undefined && h[at[n]] === 'L', from = (n, re) => at[n] !== undefined && re.test(h.slice(at[n])), o = [];
        if (L(5) && L(8) && L(9)) o.push(42); if (from(5, /^(LGL|LLLL)/)) o.push(40); if (from(9, /^(LGL|LLLL)/)) o.push(41); if (from(9, /^GLLGG/)) o.push(43); if (L(9)) o.push(39); return o;
    }
    function mattasamaka(ws) {
        const K = ws.map(msKinds); if (ws.length !== 4 || K.some(k => !k)) return null;
        const all = [42, 40, 41, 43, 39].find(n => K.every(k => k.includes(n))); if (all) return { kind: 'matta', no: all, name: MS[all], per: K };
        return K.every(k => k.length) ? { kind: 'matta', no: 44, name: 'පාදාකුලකං', per: K } : null;
    }
    /* ---------- වත්ත (118–127) ---------- */
    const ORD = ['පඨම', 'දුතිය', 'තතිය', 'චතුත්ථ'], VN = { භ: 124, ර: 125, න: 126, ත: 127, ම: 127, ස: 127, ජ: 120, ය: 118 };
    function vatta(ws) {
        if (ws.some(w => w.length !== 8) || ws.length % 2) return null;
        const h = ws.map(hard), bad = h.map(x => ['LLG', 'LLL'].includes(x.slice(1, 4))), g = h.map(x => GANA[x.slice(4, 7)]), r = { kind: 'vatta', per: g, bad }, even = g.filter((_, i) => i % 2), odd = g.filter((_, i) => !(i % 2)), all = (a, c) => a.every(x => x === c);
        if (bad.filter(Boolean).length > ws.length / 2) return null;
        const mk = (no, name, note) => Object.assign(r, { no, name, note });
        if (all(g, 'ය')) return mk(118, 'වත්තං'); if (all(odd, 'ය') && all(even, 'ජ')) return mk(119, 'පථ්‍යාවත්තං'); if (all(odd, 'ජ') && all(even, 'ය')) return mk(120, 'විපරීතපථ්‍යාවත්තං'); if (all(odd, 'න') && all(even, 'ය')) return mk(121, 'චපලාවත්තං');
        const dev = g.map((x, i) => (x === (i % 2 ? 'ජ' : 'ය') ? null : [i, x])).filter(Boolean);
        if (all(g, g[0]) && g.length === 4) return mk(VN[g[0]] === 120 ? 123 : VN[g[0]], `සෙතව${g[0]}කාරවිපුලා`);
        if (g.length === 4 && dev.length === 2 && dev[0][0] === 0 && dev[1][0] === 2 && dev[0][1] === dev[1][1]) return mk(VN[dev[0][1]] === 120 ? 127 : VN[dev[0][1]], `පිඞ්ගල${dev[0][1]}කාරවිපුලා`);
        if (dev.length === 1 && dev[0][0] < 4) return mk(VN[dev[0][1]] === 120 || VN[dev[0][1]] === 118 ? 127 : VN[dev[0][1]], `${ORD[dev[0][0]]}${dev[0][1]}කාරවිපුලා`);
        return mk(127, 'සංකිණ්ණවිපුලා', dev.map(([i, x]) => `${i + 1} පාදය ${x}කාර`).join(', '));
    }
    /* ---------- හඳුනාගැනීම ---------- */
    /* අක්ෂර දෙකක් එකක් ලෙස ගැනීම — පොතේ උදාහරණවල ක්‍රමය: 'බලවිරියසමඞ්ගී' (67) හි 'විරි' එක් ගරුවක්, 'අනුමොදමානා' (127) හි පාද මුල 'අනු' එක් ගරුවක් */
    function merges(w, syl, a, first) {
        const o = [], L = i => w[i] && w[i].w === 'L' && !syl[a + i].co, put = (i, g, why) => o.push([...w.slice(0, i), { w: g, why, m: 2 }, ...w.slice(i + 2)]);
        for (let i = 0; i + 2 < w.length; i++) if (L(i) && L(i + 1) && syl[a + i + 1].on === 'r' && syl[a + i + 1].v === 'i' && syl[a + i + 2].on === 'y') put(i, 'G', '“රිය” හි ඉකාරය වෙනම අක්ෂරයක් ලෙස නොගෙන (“විරි” එක් ගරුවක්)');
        if (first && L(0) && L(1)) put(0, 'G', 'පාද මුල ලහු දෙකක් එක් ගරුවක් ලෙස');
        return o;
    }
    // එක් අක්ෂරයක් වැඩි පාද සඳහා විකල්ප W ලැයිස්තු
    function resolved(syl, P, W, first) {
        const n = Math.min(...W.map(w => w.length)); let o = [[]], any = 0;
        for (let i = 0; i < W.length; i++) { const m = merges(W[i], syl, P[i][0], first && W[i].length === n + 1), t = W[i].length > n + 1 ? null : W[i].length === n && (!first || i) ? [W[i], ...(first ? [] : m)] : W[i].length === n ? [W[i]] : [W[i], ...m]; if (!t) return []; if (t.length > 1) any = 1; o = o.flatMap(x => t.map(y => [...x, y])).slice(0, 48); }
        return any ? o.filter(x => x.some(w => w.some(c => c.m))) : [];
    }
    const soften = W => W.map(ws => ws.map(x => (x.soft ? Object.assign({}, x, { w: 'X', used: 1 }) : x)));
    const yatiOk = (m, syl, P) => (m.yati ? P.map(([a]) => { let k = a; return m.yati.slice(0, -1).map(n => { k += n; return { at: k, ok: !!syl[k - 1].z }; }); }) : null);
    function exact(syl, P, W, soft) {
        const n0 = P.length, out = []; if (n0 === 2) { P = [P[0], P[1], P[0], P[1]]; W = [W[0], W[1], W[0], W[1]]; }
        const ws = W.map(str), n = ws.length;
        if ([1, 4, 5, 6].includes(n)) {
            SAMA.filter(m => ws.every(w => fits(w, m.p))).forEach(m => { const y = yatiOk(m, syl, P); out.push({ kind: 'sama', no: m.no, name: m.name, m, yati: y, yn: y ? y.flat().filter(x => !x.ok).length : 0 }); });
            if (out.length > 1) out.sort((a, b) => (a.yn > 0) - (b.yn > 0) || (b.m.yati ? 1 : 0) - (a.m.yati ? 1 : 0) || a.no - b.no);
            if (n > 1) ADDHA.filter(m => ws.every((w, i) => fits(w, i % 2 ? m.q : m.p))).forEach(m => out.push({ kind: 'addha', no: m.no, name: m.name, m }));
            const pair = (a, b, l) => { const k = ws.map(w => (fits(w, byNo(a).p) ? a : fits(w, byNo(b).p) ? b : 0)); if (k.every(Boolean) && new Set(k).size > 1) out.push({ kind: 'upajati', no: 65, name: 'උපජාති', of: l, per: k.map(x => byNo(x).name) }); };
            pair(63, 64, 'ඉන්දවජිරා + උපෙන්දවජිරා'); pair(74, 75, 'වංසට්ඨ + ඉන්දවංසා');
            if (!out.length && new Set(ws.map(w => w.length)).size === 1) { const k = ws.map(w => SAMA.find(m => fits(w, m.p))); if (k.every(Boolean)) out.push({ kind: 'upajati', no: 65, name: 'උපජාති', of: [...new Set(k.map(x => x.name))].join(' + '), per: k.map(x => x.name) }); }
            const v = vatta(ws); if (v) { out.push(v); const sv = ws.map(w => w[6] === 'L'), k = sv.every(Boolean) && n === 4 ? [123, 'සෙතවවිපුලා'] : sv.every((x, i) => x || !(i % 2)) ? [122, 'පිඞ්ගලවිපුලා'] : null; if (k && k[0] !== v.no) out.push({ kind: 'vatta', no: k[0], name: k[1], per: v.per, bad: v.bad }); }
        }
        if (n === 4) {
            const v = vetaliya(ws); if (v) out.push(v);
            const m = mattasamaka(ws); if (m) out.push(m);
            if (n0 === 4) { const a = ariya(syl, P[0][0], P[1][1], P[3][1], [P[0][1], P[2][1]], soft); if (a) out.push(a); }
            else { const h = half(str(weigh(syl, P[0][0], P[1][1])))[0]; if (h) out.push({ kind: 'ariya', no: h.type === '32' ? 28 : 17, name: { 30: 'අරියා ජාතියේ පූර්වාර්ධයක්', 27: 'අරියා ජාතියේ අපරාර්ධයක්', 32: 'අරියාගීති අර්ධයක්' }[h.type], kinds: [], halves: [{ a: P[0][0], b: P[1][1], w: weigh(syl, P[0][0], P[1][1]), g: h.g, cut: P[0][0] + cut3(h), type: h.type, yati: [] }] }); }
        }
        if (n0 === 2) out.forEach(x => { if (x.per) x.per = x.per.slice(0, 2); if (x.yati) x.yati = x.yati.slice(0, 2); if (x.heads) x.heads = x.heads.slice(0, 2); if (x.kind === 'vatta' && x.note) x.note = x.note.split(', ').filter(y => /^[12] /.test(y)).join(', '); });
        return out;
    }
    // පාද බෙදීමේ විකල්ප { P: [[a, b], …], c: දඬුවම }: පාඨයේ පේළි හා විරාම ලකුණු අනුව; නැත්නම් පද මායිම් අනුව
    function layouts(syl, S) {
        const a0 = S[0].a, z0 = S[S.length - 1].b, N = z0 - a0, out = [], seg = S.map(s => [s.a, s.b]), len = ([x, y]) => y - x;
        const add = (P, c) => { if (P.every(p => len(p) >= 5 && len(p) <= 26)) out.push({ P, c }); }, spread = Math.max(...seg.map(len)) - Math.min(...seg.map(len));
        if ([4, 5, 6].includes(seg.length)) add(seg, spread > 5 ? 9 : 0);
        // පේළියක් පාද දෙකකට: [[පාද 2], දඬුවම]
        const two = ([x, y], max, mid) => { const o = []; for (let i = x + 5; i <= y - 5; i++) { const e = syl[i - 1].z; if (e || mid) o.push([[[x, i], [i, y]], (e ? 0 : 3) + Math.abs((i - x) - (y - i)) * 0.01]); } return o.sort((a, b) => a[1] - b[1]).slice(0, max); };
        const lines = []; let c = []; S.forEach((s, i) => { c.push([s.a, s.b]); if (s.nl || /[;.]/.test(s.sep) || i === S.length - 1) { lines.push(c); c = []; } });
        const sets = (L, max) => { let o = [[[], 1]]; for (const l of L) { const w = [l[0][0], l[l.length - 1][1]], t = l.length === 2 ? [[l, 0], ...two(w, max - 1, 1).map(x => [x[0], x[1] + 2])] : two(w, max, 1); o = o.flatMap(([P, k]) => t.map(([Q, q]) => [[...P, ...Q], k + q])); } return o; };
        if (lines.length === 2 && lines.every(l => l.length <= 2 || len([l[0][0], l[l.length - 1][1]]) > 9)) sets(lines, 26).forEach(([P, k]) => add(P, k));
        if (lines.length === 3 && lines.every(l => len([l[0][0], l[l.length - 1][1]]) >= 14)) sets(lines, 5).forEach(([P, k]) => add(P, k));
        if (seg.length === 2 && seg.every(p => len(p) <= 22)) add(seg, 1.5);
        if (seg.length === 1 && N <= 44) two(seg[0], 20, 0).forEach(([P, k]) => { if (Math.abs(len(P[0]) - len(P[1])) <= 6) add(P, k + 2); });
        if (seg.length === 1 && N <= 22) add(seg, 3);
        if (seg.length === 1 || !out.length || seg.length === 2 && lines.length === 1) for (let e = a0 + 10; e <= z0 - 10; e++) if (syl[e - 1].z && Math.abs((e - a0) - (z0 - e)) <= 6) sets([[[a0, e]], [[e, z0]]], 12).forEach(([P, k]) => add(P, k + 0.5));
        return out;
    }
    const RANK = { sama: 0, addha: 1, upajati: 2, vatta: 3, vetaliya: 4, matta: 5, ariya: 6 };
    function near(W) {
        const ws = W.map(str), out = []; if (![1, 2, 4, 5, 6].includes(ws.length)) return out;
        const add = (m, ps) => { const d = ws.map((w, i) => diff(w, ps[i % 2])), k = d.reduce((x, y) => x + y.length, 0); out.push({ m, no: m.no, name: m.name, d, k, r: k / ws.join('').length, dl: ws.reduce((x, w, i) => x + Math.abs(w.length - ps[i % 2].length), 0) }); };
        SAMA.forEach(m => add(m, [m.p, m.p])); ADDHA.forEach(m => add(m, [m.p, m.q]));
        // ඉන්දවජිරා, උපෙන්දවජිරා, වංසට්ඨ, ඉන්දවංසා පාද එකම ගාථාවක මිශ්‍ර වීම (පෙළ ගාථාවල බහුලයි; 65 හි ලක්ෂණයට සම්පූර්ණයෙන් නොවැටේ)
        if (ws.length > 1) { const b = ws.map(w => [63, 64, 74, 75].map(n => ({ n, p: byNo(n).p, d: diff(w, byNo(n).p) })).sort((x, y) => x.d.length - y.d.length)[0]), k = b.reduce((x, y) => x + y.d.length, 0), dl = b.reduce((x, y, i) => x + Math.abs(y.p.length - ws[i].length), 0); if (new Set(b.map(x => x.n)).size > 1) out.push({ mix: 1, no: 65, name: 'උපජාති ස්වභාවයේ මිශ්‍ර ගාථාවකි', per: b.map(x => byNo(x.n).name), d: b.map(x => x.d), k, r: k / ws.join('').length, dl }); }
        return out.filter(x => x.r <= 0.2 && x.dl <= 2).sort((a, b) => a.k - b.k || a.no - b.no).slice(0, 2);
    }
    // වත්තයට (118) ආසන්න: නොගැළපෙන පාද හා හේතුව
    function nearVatta(W) {
        const why = W.map(w => { const h = hard(str(w)); return h.length !== 8 ? `අක්ෂර ${h.length}ක් (8ක් විය යුතුය)` : h.slice(1, 4) === 'LLG' ? 'පළමු අක්ෂරයට පසු සගණයකි' : h.slice(1, 4) === 'LLL' ? 'පළමු අක්ෂරයට පසු නගණයකි' : ''; });
        const bad = why.filter(Boolean).length; return W.length % 2 === 0 && bad && (bad <= W.length / 2 || W.length === 2) && W.every(w => Math.abs(w.length - 8) <= 1) ? why : null;
    }
    // වෙතාලීය වර්ගයට (29–31) ආසන්න: පාදාන්තය ගැළපෙන නමුත් මුල මත්තා වෙනස්
    function nearVet(W) {
        if (W.length !== 4 && W.length !== 2) return null; let best = null;
        for (const [t, no, name] of TAIL) {
            const per = W.map((w, i) => { const h = opts(str(w)).find(x => x.endsWith(t)), m = h ? matta(h.slice(0, -t.length)) : null, want = i % 2 ? 8 : 6; return { m, want, ok: m === want && !(want === 8 && /LLLLLL/.test(h.slice(0, -t.length))) }; });
            const tl = per.filter(x => x.m !== null).length, ok = per.filter(x => x.ok).length; if (tl >= W.length - (W.length > 2 ? 1 : 0) && ok >= W.length / 2 && per.every(x => x.m === null || Math.abs(x.m - x.want) <= 2) && (!best || ok > best.ok)) best = { no, name, per, ok };
        }
        return best;
    }
    const even = P => { const l = P.map(([a, b]) => b - a); return Math.max(...l) - Math.min(...l); };
    const cost = h => (h.kind !== 'vatta' ? 0 : (h.no === 127 ? 1 : 0) + h.bad.filter(Boolean).length * 2);
    function verse(syl, S) {
        const L = layouts(syl, S); let best = null;
        for (const { P, c } of L) {
            const W = P.map(([a, b]) => weigh(syl, a, b));
            const e = exact(syl, P, W); if (e.length) { const s = c * 2 + RANK[e[0].kind] + cost(e[0]) + (e[0].kind === 'ariya' ? e[0].halves.reduce((x, h, i) => x + Math.abs(P[i * 2][1] - h.cut), 0) : 0); if (!best || s < best.s) best = { s, P, W, hit: e[0], also: e.slice(1) }; continue; }
            if (W.some(w => w.some(x => x.soft))) { const W2 = soften(W), e2 = exact(syl, P, W2, 1); if (e2.length && (!best || c * 2 + 12 + RANK[e2[0].kind] < best.s)) { best = { s: c * 2 + 12 + RANK[e2[0].kind], P, W: W2, hit: e2[0], also: e2.slice(1), soft: 1 }; } }
        }
        // වත්තයේ සගණ/නගණ නියමය (118) කැඩී ඇත්නම් එය සටහන් කරයි; 'රිය' හා පාද මුල ලහු දෙක
        const riya = syl.some((x, i) => i && x.on === 'r' && x.v === 'i' && !x.co && syl[i + 1] && syl[i + 1].on === 'y');
        for (const first of [0, 1]) if (first ? !best : riya) for (const { P, c } of L) {
            if (c > 4) continue; const W = P.map(([a, b]) => weigh(syl, a, b)), ns = W.map(w => w.length); if (Math.max(...ns) - Math.min(...ns) > 1) continue;
            for (const W2 of resolved(syl, P, W, first)) { const e = exact(syl, P, W2).filter(x => x.kind !== 'ariya' && x.kind !== 'matta' && !(x.kind === 'vetaliya')); if (!e.length) continue; e.forEach(x => { x.yati = null; x.yn = 0; }); const t = c * 2 + (first ? 9 : 1.5) + RANK[e[0].kind] + cost(e[0]); if (!best || t < best.s) best = { s: t, P, W: W2, hit: e[0], also: e.slice(1), merged: 1 }; }
        }
        if (!best) {
            let g = null; for (const { P, c } of L) { const W = P.map(([a, b]) => weigh(syl, a, b)), n = near(W)[0], nv = nearVatta(W), vt = nearVet(W), eight = P.filter(([a, b]) => b - a === 8).length, s = Math.min(n ? n.r * 60 : 14, nv ? 1 + nv.filter(Boolean).length : 14, vt ? 1 + (P.length - vt.ok) : 14) + c * 2 + even(P) * 0.6 - (eight >= P.length * 0.75 ? 6 : 0) + (P.length < 4 && syl.length >= 28 ? 8 : 0); if (!g || s < g.s) g = { s, P, W }; }
            if (!g) { const P = S.map(s => [s.a, s.b]); g = { P, W: P.map(([a, b]) => weigh(syl, a, b)) }; }
            best = { P: g.P, W: g.W, hit: null, also: [], near: near(g.W), nearVatta: nearVatta(g.W), nearVet: nearVet(g.W) };
        }
        best.soft = !!best.soft; return best;
    }
    /* පාඨය → ගාථා ලැයිස්තුව */
    function analyse(text) {
        const { syl, segs } = parse(text), out = []; if (!segs.length) return { syl, verses: [] };
        const go = S => { out.push(Object.assign(verse(syl, S), { segs: S })); };
        const block = S => {
            const n = S[S.length - 1].b - S[0].a;
            if (S.length <= 6 && n <= 92) { const v = verse(syl, S); if (v.hit && !v.soft && !v.merged && !(v.hit.kind === 'vatta' && v.hit.bad.some(Boolean) && n > 34)) { out.push(Object.assign(v, { segs: S })); return; } }
            if (S.length > 4 && S.length % 4 === 0 && S.every(s => s.b - s.a <= 22 && s.b - s.a >= 5)) { for (let i = 0; i < S.length; i += 4) go(S.slice(i, i + 4)); return; }
            const gs = []; let c = []; S.forEach(s => { c.push(s); if (s.sep === '.') { gs.push(c); c = []; } }); if (c.length) gs.push(c);
            const size = g => g[g.length - 1].b - g[0].a;
            if (gs.length > 1 && n > 40) { let acc = []; const vs = []; gs.forEach(g => { acc = acc.concat(g); if (size(acc) >= 28 && !(acc.length === 2 && size(acc) < 28)) { vs.push(acc); acc = []; } }); if (acc.length) { if (vs.length) vs[vs.length - 1] = vs[vs.length - 1].concat(acc); else vs.push(acc); } if (vs.length > 1) { vs.forEach(go); return; } }
            if (S.length > 6 || n > 92 || S.length === 5 && S.some(s => Math.abs((s.b - s.a) - n / 5) > 3)) { if (S.length > 4 && n > 48) { let i = 0; for (; S.length - i > 6 || S.length - i === 4; i += 4) go(S.slice(i, i + 4)); if (i < S.length) go(S.slice(i)); return; } }
            go(S);
        };
        let b = []; segs.forEach(s => { b.push(s); if (s.blank) { block(b); b = []; } }); if (b.length) block(b);
        return { syl, verses: out };
    }
    const text = s => s.on + s.v + s.co;
    // යතිය පදයක් මැද නම් සුබොධාලඞ්කාර 48: දෙපස අක්ෂර දෙක බැගින්වත් තිබිය යුතුය
    function midWord(syl, k) { if (syl[k - 1].z) return null; let a = k - 1, b = k; while (!syl[a].a) a--; while (!syl[b].z) b++; return { left: k - a, right: b - k + 1, ok: k - a >= 2 && b - k + 1 >= 2 }; }
    /* ---------- බන්ධනය: ලියන පාදය තේරූ රටාවට සසඳයි ----------
       rule: { p: 'GGLX…' } අක්ෂර රටාව (X = ඕනෑම), { vatta: 1 } පළමු අක්ෂරයට පසු සගණ/නගණ නැත, { ar: '30'|'27' } අරියා අර්ධය, { vet: 6|8, tail } වෙතාලීය, { ms: 1 } මත්තා 16 */
    function check(line, rule) {
        const { syl } = parse(line.replace(/[\n,;.!?।॥|]/g, ' ')), w = weigh(syl, 0, syl.length), n = w.length, o = { syl, w, need: '', err: [], ok: false }; o.cells = w.map(() => 'ok');
        const say = (i, t) => { o.err.push({ i, t }); if (i !== null && o.cells[i]) o.cells[i] = 'bad'; }, W = t => (t === 'G' ? 'ගරු' : 'ලහු');
        if (rule.p) {
            const p = rule.p; w.forEach((x, i) => { if (i >= p.length) { o.cells[i] = 'over'; return; } const c = x.w === 'X' && i < p.length - 1 ? 'L' : x.w; if (c === 'X' || p[i] === 'X' || c === p[i]) return; if (i === n - 1 && c === 'L') o.cells[i] = 'wait'; else say(i, `${i + 1} වන අක්ෂරය ${W(p[i])} විය යුතුය; “${text(syl[i])}” ${W(c)} (${x.why})`); });
            if (n > p.length) say(null, `අක්ෂර ${n - p.length}ක් වැඩියි`); o.need = p.slice(n);
            if (rule.vatta && n >= 4) { const h = hard(str(w)).slice(1, 4); if (n > 4 && (h === 'LLG' || h === 'LLL')) { [1, 2, 3].forEach(i => { o.cells[i] = 'bad'; }); say(null, `පළමු අක්ෂරයට පසු ${h === 'LLG' ? 'සගණයක්' : 'නගණයක්'} නොයෙදේ (118)`); } }
            o.ok = n === p.length && !o.err.length && !o.cells.includes('wait'); return o;
        }
        if (rule.ar) {
            const h = str(w).replace(/X/g, 'L'), end = half(str(w)).find(x => x.type === rule.ar); o.gana = []; o.goal = +rule.ar; o.matta = matta(end ? hard(str(w)) : h);
            if (end) { o.gana = end.g; o.ok = true; return o; }
            let i = 0; for (let k = 1; k <= 7 && i < h.length; k++) {
                if (k === 6 && rule.ar === '27') { if (h[i] !== 'L') { say(i, '6 වන ගණය වෙනුවට එක් ලහුවක් විය යුතුය (17)'); break; } o.gana.push({ g: 'ල', n: 1 }); i++; continue; }
                const m = ['GG', 'GLL', 'LGL', 'LLG', 'LLLL'].find(x => h.startsWith(x, i)); if (!m) { const rest = h.slice(i); if (matta(rest) >= 4 && !['GG', 'GLL', 'LGL', 'LLG', 'LLLL'].some(x => x.startsWith(rest))) say(i, `${k} වන ගණය මත්තා හතරකින් නොකැපේ`); break; }
                o.gana.push({ g: G4[m], n: m.length }); if (k % 2 && m === 'LGL') { [0, 1, 2].forEach(q => { o.cells[i + q] = 'bad'; }); say(null, `${k} වන ගණය ජගණය නොවිය යුතුය (17)`); } if (k === 6 && m !== 'LGL' && m !== 'LLLL') { for (let q = 0; q < m.length; q++) o.cells[i + q] = 'bad'; say(null, '6 වන ගණය ජගණයක් හෝ ලහු හතරක් විය යුතුය (17)'); } i += m.length;
            }
            if (o.gana.length === 7 && h.length > i + 1) say(null, '7 වන ගණයෙන් පසු ඇත්තේ එක් ගරුවක් පමණි'); return o;
        }
        if (rule.vet) {
            const q = opts(str(w)).find(x => x.endsWith(rule.tail)), k = q ? q.length - rule.tail.length : -1, m = q ? matta(q.slice(0, k)) : matta(str(w).replace(/X/g, 'L')); o.goal = rule.vet; o.matta = m; o.cut = q && m === rule.vet ? k : -1;
            if (q && m === rule.vet) { if (rule.vet === 8 && /LLLLLL/.test(q.slice(0, k))) say(null, 'සම පාදයේ මුල නොකඩවා ලහු හයක් නොයෙදේ (29)'); else o.ok = true; } else if (!q && m > rule.vet + matta(rule.tail) - 1) say(null, 'පාදාන්තයේ ගණ රටාව නොගැළපේ'); else if (q && m > rule.vet) say(null, `මුල මත්තා ${m}කි; ${rule.vet}ක් විය යුතුය`); return o;
        }
        const q = opts(str(w)).find(x => matta(x) === 16 && x.endsWith('G')); o.goal = 16; o.matta = q ? 16 : matta(str(w).replace(/X/g, 'L')); o.kinds = q ? msKinds(str(w)) || [] : []; if (q && !o.kinds.length) say(null, 'මත්තා 16ක් ඇත; නමුත් 39–43 ලක්ෂණයක් නැත (9 වන මත්තාව ලහු විය යුතුය)'); o.ok = !!(q && o.kinds.length); if (o.matta > 16) say(null, 'මත්තා 16 ඉක්මවයි'); return o;
    }
    // පදයක් පාදයේ ඊළඟ තැනට ගැළපේද: 2 = ඔව්, 1 = අවසාන හ්‍රස්වයට පසු සංයෝගයක් හෝ පාදාන්තය ඇත්නම්, 0 = නැත
    function fit(word, need) { const w = weights(word); if (!w || w.length > need.length) return 0; let r = 2; for (let i = 0; i < w.length; i++) if (need[i] !== 'X' && need[i] !== w[i]) { if (i === w.length - 1 && w[i] === 'L') r = i === need.length - 1 ? 2 : 1; else return 0; } return r; }
    const weights = word => { const { syl } = parse(word); return weigh(syl, 0, syl.length, 1).map(x => x.w).join(''); };
    root.Vutta = { SAMA, ADDHA, CHANDAS, GANA, NAME, pat, parse, weigh, analyse, ganas, hard, matta, str, text, byNo, check, fit, MS, weights, midWord, diff, half, msKinds, opts, cluster };
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined' && module.exports) module.exports = globalThis.Vutta;
