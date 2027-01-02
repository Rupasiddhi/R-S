/**
 * ==========================================================================
 * පද විග්‍රහ එන්ජිම (js/pada-engine.js) — ඕනෑම පාළි පදයක් විග්‍රහ කිරීම
 * --------------------------------------------------------------------------
 *  1. book      : ඇප් එකේ ග්‍රන්ථ සාධනවල ඇති රූපය එසේම
 *  2. analyses  : ශබ්දකෝෂයේ (DPD) ප්‍රකෘතියෙන් + පොතේ වරනැඟිලි නයින් විභක්ති / ආඛ්‍යාත සාධනය
 *  3. splits    : සන්ධි / සමාස ලෙස බෙදීම (සන්ධි සූත්‍ර අනුව, කොටස් සියල්ල ශබ්දකෝෂගත විය යුතුය)
 *  4. guesses   : කිසිවකින් හමු නොවූ විට අවසාන අකුරු අනුව අනුමාන පමණි
 * සෑම කොටසකටම මූලාශ්‍ර මට්ටමක් (level) ඇත:
 *   'book' ග්‍රන්ථයේම සාධනය · 'naya' පොතේ සමාන ශබ්දයේ නය · 'dict' ශබ්දකෝෂ නිරුක්තිය · 'guess' අනුමාන
 * DOM භාවිත නොකරයි — tests/pada-engine.test.js මගින් node තුළද ධාවනය වේ.
 * ==========================================================================
 */
(function (root) {
    'use strict';

    /* DPD අර්ථ තාවකාලිකව අක්‍රියයි. නැවත පෙන්වීමට: true කර, sw.js හි CACHE_NAME වැඩි කරන්න.
       සිංහල / ඉංග්‍රීසි අර්ථ, ධාතු අර්ථ, සමාන හා විරුද්ධ පද පමණක් සැඟවේ; ප්‍රකෘතිය, ලිඞ්ගය, ධාතුව හා වරනැඟිලි දිගටම භාවිත වේ. */
    let DPD_MEANINGS = false;

    /* ================= අකුරු: සිංහල ↔ roman ================= */
    const CON = { 'ක': 'k', 'ඛ': 'kh', 'ග': 'g', 'ඝ': 'gh', 'ඞ': 'ṅ', 'ච': 'c', 'ඡ': 'ch', 'ජ': 'j', 'ඣ': 'jh', 'ඤ': 'ñ', 'ට': 'ṭ', 'ඨ': 'ṭh', 'ඩ': 'ḍ', 'ඪ': 'ḍh', 'ණ': 'ṇ', 'ත': 't', 'ථ': 'th', 'ද': 'd', 'ධ': 'dh', 'න': 'n', 'ප': 'p', 'ඵ': 'ph', 'බ': 'b', 'භ': 'bh', 'ම': 'm', 'ය': 'y', 'ර': 'r', 'ල': 'l', 'ව': 'v', 'ස': 's', 'හ': 'h', 'ළ': 'ḷ' };
    const VOW = { 'අ': 'a', 'ආ': 'ā', 'ඉ': 'i', 'ඊ': 'ī', 'උ': 'u', 'ඌ': 'ū', 'එ': 'e', 'ඔ': 'o' };
    const SIGN = { 'ා': 'ā', 'ි': 'i', 'ී': 'ī', 'ු': 'u', 'ූ': 'ū', 'ෙ': 'e', 'ො': 'o' };
    const inv = o => Object.keys(o).reduce((a, k) => (a[o[k]] = k, a), {});
    const CON_R = inv(CON), VOW_R = inv(VOW), SIGN_R = inv(SIGN);
    const isV = c => 'aāiīuūeo'.indexOf(c) !== -1 && c !== '';

    function toRoman(s) {
        s = String(s).normalize('NFC').replace(/[\u200b-\u200d\ufeff]/g, '');
        let o = '';
        for (let i = 0; i < s.length; i++) {
            const c = s[i], n = s[i + 1];
            if (CON[c]) {
                o += CON[c];
                if (SIGN[n]) { o += SIGN[n]; i++; } else if (n === '්') i++; else o += 'a';
            } else if (VOW[c]) o += VOW[c];
            else if (c === 'ං') o += 'ṃ';
            else o += c;
        }
        return o;
    }
    // roman → වර්ණ ලැයිස්තුව (kh, gh … එක් වර්ණයකි)
    function phones(s) {
        const out = [];
        for (let i = 0; i < s.length; i++) {
            const d = s[i] + (s[i + 1] || '');
            if (d.length === 2 && d[1] === 'h' && CON_R[d]) { out.push(d); i++; } else out.push(s[i]);
        }
        return out;
    }
    function toSinhala(s) {
        const p = phones(String(s));
        let o = '';
        for (let i = 0; i < p.length; i++) {
            const c = p[i], n = p[i + 1];
            if (CON_R[c]) {
                o += CON_R[c];
                if (n && isV(n)) { o += SIGN_R[n] || ''; i++; }
                else { o += '්'; if (n === 'y' || n === 'r') o += '\u200d'; }
            } else if (isV(c)) o += VOW_R[c];
            else if (c === 'ṃ') o += 'ං';
            else o += c;
        }
        return o;
    }
    // සිංහල ව්‍යවහාරයේ අකුරු වෙනස්කම් පාළි අක්ෂර වින්‍යාසයට
    const SI_FIX = [[/ඟ/g, 'ඞ්ග'], [/ඦ/g, 'ඤ්ජ'], [/ඬ/g, 'ණ්ඩ'], [/ඳ/g, 'න්ද'], [/ඹ/g, 'ම්බ'], [/ඥ/g, 'ඤ්ඤ'], [/[ශෂ]/g, 'ස'], [/ේ/g, 'ෙ'], [/ෝ/g, 'ො'], [/ඒ/g, 'එ'], [/ඕ/g, 'ඔ']];
    const VAGGA = { k: 'ṅ', kh: 'ṅ', g: 'ṅ', gh: 'ṅ', c: 'ñ', ch: 'ñ', j: 'ñ', jh: 'ñ', 'ṭ': 'ṇ', 'ṭh': 'ṇ', 'ḍ': 'ṇ', 'ḍh': 'ṇ', t: 'n', th: 'n', d: 'n', dh: 'n', p: 'm', ph: 'm', b: 'm', bh: 'm' };
    const vagganta = s => { const p = phones(s); return p.map((c, i) => c === 'ṃ' && VAGGA[p[i + 1]] ? VAGGA[p[i + 1]] : c).join(''); };

    // යෙදූ පෙළ → roman විකල්ප (පළමුවැන්න ප්‍රධානයි)
    function readQuery(raw) {
        let s = String(raw || '').normalize('NFC').trim().replace(/^[\s"'“”‘’(\[]+|[\s"'“”‘’)\].,;:!?।॥]+$/g, '');
        if (!s) return [];
        if (/[\u0d80-\u0dff]/.test(s)) {
            SI_FIX.forEach(([a, b]) => { s = s.replace(a, b); });
            s = toRoman(s);
        } else {
            s = s.replace(/T/g, s === s.toUpperCase() ? 't' : 'ṭ').toLowerCase().replace(/aa/g, 'ā').replace(/ii/g, 'ī').replace(/uu/g, 'ū').replace(/ṁ/g, 'ṃ').replace(/~n/g, 'ñ').replace(/\.([tdnlm])/g, (m, c) => ({ t: 'ṭ', d: 'ḍ', n: 'ṇ', l: 'ḷ', m: 'ṃ' }[c]));
        }
        s = s.replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '');
        if (!s) return [];
        const out = [s], v = vagganta(s);
        if (v !== s) out.push(v);
        return out;
    }

    /* ================= සූත්‍ර නම් ================= */
    const R = {
        jina: 'ජිනවචනයුත්තං හි.', bhuv: 'භූවාදයො ධාතවො.', antalopa: 'ධාතුස්සන්තො ලොපොනෙකස්සරස්ස.', para: 'ධාතුලිඞ්ගෙහි පරාප්පච්චයා.',
        naye: 'නයෙ පරං යුත්තෙ.', viyoj: 'පුබ්බමධොඨිතමස්සරං සරෙන වියොජයෙ.', saralopo: 'සරලොපොමාදෙසප්පච්චයාදිම්හි සරලොපෙ තු පකති.',
        nama: 'තද්ධිතසමාසකිතකා නාමංවාතවෙතුනාදීසු ච.', kvacidhatu: 'ක්වචි ධාතුවිභත්තිප්පච්චයානං දීඝවිපරීතාදෙසලොපාගමා ච.',
        parasara: 'වා පරො අසරූපා.', vuddhi: 'අසංයොගන්තස්ස වුද්ධි කාරිතෙ.', nalopo: 'කාරිතානං ණො ලොපං.', nanu: 'කාරිතං විය ණානුබන්ධො.',
        anaka: 'අනකා යුණ්වූනං.', annekita: 'අඤ්ඤෙ කිත.', kicca: 'තෙ කිච්චා.', yatha: 'යථාගමමිකාරො.', ikar: 'ඉකාරාගමො අසබ්බධාතුකම්හි.', akar: 'අකාරාගමො හිය්‍යත්තනී අජ්ජතනීකාලාතිපත්තීසු.',
        vutt: 'වුත්තට්ඨානමප්පයොගො.', digha: 'අකාරො දීඝං හිමිමෙසු.', hilopa: 'හිලොපං වා.', attp: 'අත්තනොපදානි පරස්සපදත්තං.', bhavk: 'භාවකම්මෙසු යො.',
        vibhlopa: 'තෙසං විභත්තියො ලොපා ච. පකති චස්ස සරන්තස්ස.', dict: ''
    };
    const COMMON4 = ['ලිඞ්ගඤ්ච නිපච්චතෙ.', 'තතො ච විභත්තියො.', 'සියො අංයො නාහි සනං ස්මාහි සනං ස්මිංසු.', 'තදනුපරොධෙන.'];
    const st = (formula, rule, note) => note ? { formula, rule, note } : { formula, rule };
    const S = toSinhala;

    /* ================= ව්‍යාකරණ ලේබල් ================= */
    const CASE = { nom: ['pathama', 'පඨමා'], voc: ['alapana', 'ආලපන'], acc: ['dutiya', 'දුතියා'], instr: ['tatiya', 'තතියා'], dat: ['catutthi', 'චතුත්ථී'], abl: ['pancami', 'පඤ්චමී'], gen: ['chatthi', 'ඡට්ඨී'], loc: ['sattami', 'සත්තමී'] };
    const CASE_ORDER = ['nom', 'voc', 'acc', 'instr', 'dat', 'abl', 'gen', 'loc'];
    const CASE_SENSE = { nom: 'කර්තෘ / ලිඞ්ගත්ථ (…තෙම, …තොමෝ)', voc: 'ආමන්ත්‍රණ (එම්බා …)', acc: 'කර්ම (…ව, …හු)', instr: 'කරණ / අනුක්ත කර්තෘ (…ගෙන්, …විසින්)', dat: 'සම්පදාන (…ට, …පිණිස)', abl: 'අපාදාන (…ගෙන්, …කෙරෙන්)', gen: 'සම්බන්ධ (…ගේ, …යාගේ)', loc: 'ආධාර (…හි, …කෙරෙහි)' };
    const GENDER = { masc: 'පුල්ලිඞ්ග', fem: 'ඉත්ථිලිඞ්ග', nt: 'නපුංසකලිඞ්ග', x: 'තිලිඞ්ගසමාන', '1st': 'උත්තම පුරුෂ', '2nd': 'මධ්‍යම පුරුෂ', dual: 'තිලිඞ්ග' };
    const NUM = { sg: 'එකවචන', pl: 'බහුවචන' };
    const TENSE = { pr: [0, 'වත්තමානා'], imp: [1, 'පඤ්චමී (ආණත්ති)'], opt: [2, 'සත්තමී (විධි)'], imperf: [3, 'හිය්‍යත්තනී'], perf: [4, 'පරොක්ඛා'], aor: [5, 'අජ්ජතනී'], fut: [6, 'භවිස්සන්තී'], cond: [7, 'කාලාතිපත්ති'] };
    const PERSON = { '3rd': [1, 'ප්‍රථම පුරුෂ'], '2nd': [2, 'මධ්‍යම පුරුෂ'], '1st': [3, 'උත්තම පුරුෂ'] };
    const POS = { adj: 'විශේෂණ (නාම)', nt: 'නපුංසකලිඞ්ග නාම', masc: 'පුල්ලිඞ්ග නාම', fem: 'ඉත්ථිලිඞ්ග නාම', pr: 'ආඛ්‍යාත (වත්තමානා)', pp: 'අතීත කිතක (ත-ප්‍රත්‍යයන්ත)', aor: 'ආඛ්‍යාත (අජ්ජතනී)', prp: 'වත්තමාන කිතක (මාන / අන්ත)', abs: 'පූර්වක්‍රියා (ත්වා / ය)', ger: 'පූර්වක්‍රියා (ත්වා / ය)', ind: 'අබ්‍යය (නිපාත)', sandhi: 'සන්ධි පදය', ptp: 'කිච්ච (තබ්බ / අනීය / ණ්‍ය)', inf: 'තුමන්ත (තුං)', pron: 'සබ්බනාම', card: 'සංඛ්‍යා', ordin: 'සංඛ්‍යාපූරණ', fut: 'ආඛ්‍යාත (භවිස්සන්තී)', opt: 'ආඛ්‍යාත (සත්තමී)', imperf: 'ආඛ්‍යාත (හිය්‍යත්තනී)', prefix: 'උපසග්ග', imp: 'ආඛ්‍යාත (පඤ්චමී)', cond: 'ආඛ්‍යාත (කාලාතිපත්ති)', perf: 'ආඛ්‍යාත (පරොක්ඛා)' };

    function parseLabel(g) {
        if (g === 'in comps') return { comp: true, text: 'සමාසයෙහි පූර්ව පදය (විභක්ති ලෝපයෙන්)' };
        if (g === 'citation') return { comp: true, text: 'ප්‍රකෘති (මූල) රූපය — විභක්ති යෙදීමට පෙර' };
        const p = g.split(' '); let reflx = false;
        if (p[0] === 'reflx') { reflx = true; p.shift(); }
        if (TENSE[p[0]]) return { verb: true, reflx, tense: p[0], person: p[1], num: p[2], text: `${TENSE[p[0]][1]} · ${PERSON[p[1]][1]} · ${NUM[p[2]]} · ${reflx ? 'අත්තනොපද' : 'පරස්සපද'}` };
        if (CASE[p[1]]) return { nom: true, gender: p[0], kase: p[1], num: p[2], text: `${GENDER[p[0]] || p[0]} · ${CASE[p[1]][1]} · ${NUM[p[2]] || p[2]}` };
        return { text: g };
    }

    /* ================= දත්ත ================= */
    let CORE = null, IDX = null, STEMS = null, ENDS = null, DB = null, BOOK = null, MAXSTEM = 0;
    let loader = null;   // file → Promise (browser: <script>, node: require)

    function indexCore() {
        CORE = root.PadaKosaCore;
        const lines = CORE.idx.split('\n');
        IDX = new Array(lines.length); STEMS = new Map();
        lines.forEach((l, i) => {
            const a = l.split(',');
            IDX[i] = { stem: a[0], p: +a[1], f: +a[2] };
            const cur = STEMS.get(a[0]);
            if (cur) cur.push(i); else STEMS.set(a[0], [i]);
            if (a[0].length > MAXSTEM) MAXSTEM = a[0].length;
        });
        CORE.idx = '';
        // රටාව → (අන්තය → ලේබල්)
        ENDS = CORE.pats.map(p => {
            const m = new Map();
            CORE.tpl[p].forEach(([g, es]) => es.forEach(e => { if (m.has(e)) { if (!m.get(e).includes(g)) m.get(e).push(g); } else m.set(e, [g]); }));
            return m;
        });
    }
    let corePromise = null;
    function ready() {
        if (!corePromise) {
            corePromise = Promise.resolve(root.PadaKosaCore || loader('core.js')).then(() => { indexCore(); indexBook(); });
            corePromise.catch(() => { corePromise = null; });
        }
        return corePromise;
    }
    function shards(ids) {
        const need = new Set(ids.map(i => Math.floor(i / CORE.shard)));
        return Promise.all([...need].map(k => (root.PadaKosaData && root.PadaKosaData[k]) ? 0 : loader('pk_' + String(k).padStart(2, '0') + '.js')));
    }
    /* ---------- බුරුම තිපිටක පාළි අභිධානය (js/pada-pack.js) ---------- */
    let abhLoader = null;
    const ABN = 128, abShard = k => { let x = 7; for (const c of k) x = (x * 31 + c.codePointAt(0)) % 1000003; return x % ABN; };
    const ABTAG = { pu: 'පුල්ලිඞ්ග', na: 'නපුංසකලිඞ්ග', 'thī': 'ඉත්ථිලිඞ්ග', ti: 'තිලිඞ්ග (විශේෂණ)', kri: 'ක්‍රියා පදය', bya: 'අබ්‍යය', vi: 'විශේෂණ', 'kā': 'කාරිත', kamma: 'කර්මණි' };
    async function abhidhan(keys) {
        const ks = [...new Set(keys)].filter(Boolean), sh = [...new Set(ks.map(abShard))];
        await Promise.all(sh.map(s => (root.AbhidhanData && root.AbhidhanData[s]) ? 0 : abhLoader('ab_' + String(s).padStart(3, '0') + '.js')));
        return ks.map(k => { const a = root.AbhidhanData[abShard(k)][k]; return a && { word: k, con: a[0], tag: a[1], tagText: a[1].split(/[,+]/).map(t => ABTAG[t] || '').filter(Boolean).join(', '), sense: a[2], note: a[3], cl: +a[4] || 0, vig: a[5] || [] }; }).filter(Boolean);
    }
    // DPD හි නැති පදයක් අභිධානයේ ඇත්දැයි: රූපයම හෝ වරනැඟිලි නයින් ලැබෙන ප්‍රකෘතිය
    async function abhidhanUnknown(w) {
        const gs = guesses(w, 40), byStem = new Map();
        gs.forEach(g => { if (!byStem.has(g.stem)) byStem.set(g.stem, []); byStem.get(g.stem).push(g); });
        const es = await abhidhan([w, ...byStem.keys()]);
        const G = { pu: 'masc', na: 'nt', 'thī': 'fem' };
        return es.map(e => {
            const tags = e.tag.split(/[,+]/), any = tags.includes('ti') || !tags.some(t => G[t]);
            const forms = (byStem.get(e.word) || []).filter(g => any || tags.some(t => G[t] === g.gender)).map(g => Object.assign({}, g, { level: 'naya' }));
            return Object.assign(e, { forms, exact: e.word === w });
        }).filter(e => e.exact || e.forms.length).sort((a, b) => (b.word.length - a.word.length) || (b.exact - a.exact)).slice(0, 4);
    }

    /* ---------- පෙළ · අටුවා · ටීකා විවරණ (data/10_atthakatha/) ---------- */
    let attLoader = null, attIndex = null;
    const attShard = k => { let x = 7; for (const c of k) x = (x * 31 + c.codePointAt(0)) % 1000003; return x % root.AtthakathaIndex.n; };
    function attReady() { return attIndex || (attIndex = Promise.resolve(root.AtthakathaIndex || attLoader('index.js')).catch(e => { attIndex = null; throw e; })); }
    // keys: ලෙමා / රූප / '√ධාතු' → [{layer, book, vol, page, num, head, word, text, kind}]
    async function glosses(keys) {
        await attReady();
        const I = root.AtthakathaIndex, ks = [...new Set(keys)].filter(Boolean), sh = [...new Set(ks.map(attShard))];
        await Promise.all(sh.map(s => (root.AtthakathaData && root.AtthakathaData[s]) ? 0 : attLoader('at_' + String(s).padStart(2, '0') + '.js')));
        const seen = new Set(), out = [];
        ks.forEach(k => (root.AtthakathaData[attShard(k)][k] || []).forEach(e => {
            const id = e[0] + '|' + e[5]; if (seen.has(id)) return; seen.add(id);
            out.push({ key: k, layer: I.books[e[0]][0], book: I.books[e[0]][1], vol: Math.floor(e[1] / 10000), page: e[1] % 10000, num: e[2], head: I.heads[e[3]], word: e[4], text: e[5], kind: e[6] });
        }));
        return out;
    }
    // එක් එක් අර්ථයට ගැළපූ අටුවා විවරණ, සමාන / විරුද්ධ පද, උදාහරණ (DPD)
    async function extras(ids) {
        const n = 1500, need = [...new Set(ids.map(i => Math.floor(i / n)))];
        await Promise.all(need.map(k => (root.PadaKosaExt && root.PadaKosaExt[k]) ? 0 : attLoader('px_' + String(k).padStart(2, '0') + '.js')));
        const o = {};
        ids.forEach(i => { const a = root.PadaKosaExt[Math.floor(i / n)][i % n] || []; o[i] = { com: a[0] || '', syn: DPD_MEANINGS && a[1] || '', ant: DPD_MEANINGS && a[2] || '', ex: a[3] || '', src: a[4] || '', skt: a[5] || '' }; });
        return o;
    }
    // තවන්තු ප්‍රත්‍යයාන්ත පද (වුසිතවා, භුත්තවා, දිට්ඨවා …): ශබ්දකෝෂය “වුසිත + වන්තු” ලෙස තද්ධිතයට දැමුවද, රූපසිද්ධියේ කිතකය (රූ. 612).
    // සුතවා, සන්තවා මෙහි නැත: අටුවා ඒවා “සුතෙන සමන්නාගතත්තා” ආදී ලෙස තද්ධිතාර්ථයෙන් විග්‍රහ කරයි
    const TAVANTU = new Set(['vusitavant', 'bhuttavant', 'diṭṭhavant', 'jitavant', 'vibhattavant']);
    function rec(i) {
        const a = root.PadaKosaData[Math.floor(i / CORE.shard)][i % CORE.shard];
        const g = n => a[n] || '';
        const tv = TAVANTU.has(a[0]);
        return { i, lemma: a[0], pos: g(1), grammar: g(2), si: g(3).replace(/([ක-ධප-භවශ-ස]්)(?=[යර])/g, '$1\u200d'), siOk: !!a[4], en: g(5), lit: g(6), root: g(7), sign: g(8), base: g(9), con: g(10), deriv: tv ? 'kita' : g(11), suffix: tv ? 'tavant' : g(12), phon: g(13), ctype: g(14), ccon: g(15), verb: g(16), from: g(17), trans: g(18) };
    }

    /* ---- ඇප් එකේ පොත් සාධන නාමාවලිය ---- */
    function indexBook() {
        DB = root.SuttaDatabase || {};
        BOOK = new Map();
        const add = (w, o) => {
            const seen = new Set();
            String(w || '').replace(/<[^>]*>/g, '').replace(/\([^)]*\)/g, ' ').split(/\/\/|[,/]/).forEach(x => {
                const k = toRoman(x.trim().replace(/[.…*]/g, ''));
                if (!k || /[^a-zāīūṅñṭḍṇḷṃ]/.test(k) || seen.has(k)) return;
                seen.add(k);
                if (BOOK.has(k)) BOOK.get(k).push(o); else BOOK.set(k, [o]);
            });
        };
        Object.keys(DB).forEach(sub => (DB[sub] || []).forEach(s => {
            const num = s.sutta_number !== undefined ? s.sutta_number : s.id;
            (s.derivations || []).forEach((d, i) => add(d.final_result || d.word, { sub, num, i, item: s, d, kind: 'sadhana' }));
            (s.examples || []).forEach((d, i) => { if (d && typeof d === 'object') add(d.final_result || d.word, { sub, num, i, item: s, d, kind: 'example' }); });
        }));
        const X = root.SandhiExtraExamples || {};
        Object.keys(X).forEach(name => X[name].forEach(d => add(d.final_result || d.word, { sub: null, num: parseInt(name, 10), i: null, item: { sutta_name: name, sub_khanda_name: 'සන්ධිකණ්ඩ' }, d, kind: 'example' })));
    }
    function bookHits(q) {
        const seen = new Set(), out = [];
        (BOOK.get(q) || []).forEach(h => {
            if (!h.d.steps || !h.d.steps.length) return;
            const k = h.d.steps.map(s => s.formula + s.rule).join('|') + (h.d.vibhatti || '') + (h.d.vacana || '');
            if (seen.has(k)) return;
            seen.add(k); out.push(h);
        });
        return out.sort((a, b) => (a.kind === 'sadhana' ? 0 : 1) - (b.kind === 'sadhana' ? 0 : 1) || b.d.steps.length - a.d.steps.length);
    }

    /* ================= රූපය → ප්‍රකෘති ================= */
    const formCache = new Map();
    function forms(w) {
        if (formCache.has(w)) return formCache.get(w);
        const out = [];
        for (let c = Math.min(w.length, MAXSTEM); c >= 0; c--) {
            const ids = STEMS.get(w.slice(0, c));
            if (!ids) continue;
            const end = w.slice(c);
            for (const i of ids) {
                const p = IDX[i].p;
                if (p < 0) { if (!end) out.push({ i, end, labels: null, fixed: p === -2 }); continue; }
                const l = ENDS[p].get(end);
                if (l) out.push({ i, end, labels: l });
            }
        }
        if (formCache.size > 20000) formCache.clear();
        formCache.set(w, out);
        return out;
    }

    /* ================= රීති අනුව ආඛ්‍යාත රූප =================
       ශබ්දකෝෂයේ වගුවල නැති (ත්‍රිපිටකයේ නොයෙදුණු) පරොක්ඛා, හිය්‍යත්තනී, අජ්ජතනී, කාලාතිපත්ති හා ණය-අන්ත රූප:
       වත්තමානා කඳ (පච්, ගච්ඡ්, රුන්ධ් …) + විභත්ති ප්‍රත්‍යය. අන්ත: [ප්‍රත්‍යය, පුරුෂය, වචනය, අත්තනොපදද] */
    const RV = (s, t) => s.split(' ').map((x, i) => x.split('/').map(e => [e, ['3rd', '3rd', '2nd', '2nd', '1st', '1st'][i % 6], i % 2 ? 'pl' : 'sg', i > 5, t])).reduce((a, b) => a.concat(b), []);
    const RULE_V = {
        cond: RV('issā/issa issaṃsu isse issatha issaṃ issamhā/issāmhā issatha issiṃsu issase issavhe issaṃ issāmhase', 'cond'),
        imperf: RV('ā ū o attha a/aṃ amhā attha atthuṃ ase avhaṃ iṃ amhase', 'imperf'),
        aor: RV('ī/i uṃ/iṃsu o ittha iṃ imhā/imha ā ū ise ivhaṃ a imhe', 'aor'),
        perf: RV('a u e ittha a/aṃ imha ittha ire ittho ivho i/iṃ imhe', 'perf')
    };
    let PRES = null;
    function presStems() {
        if (PRES) return PRES; PRES = new Map(); const add = (x, i, aya) => { if (x.length < 2) return; const o = PRES.get(x); if (o) o.push([i, aya]); else PRES.set(x, [[i, aya]]); };
        IDX.forEach((x, i) => { const p = x.p < 0 ? '' : CORE.pats[x.p]; if (/^(ati|āti|oti) pr/.test(p)) add(x.stem, i, false); else if (/^eti pr/.test(p)) add(x.stem + 'ay', i, true); });
        return PRES;
    }
    // අබ්භාසය: ප ← පච්, ජ ← ගම් / හස්, බ ← භූ, ච ← කර්
    const redup = x => { const m = x.match(/^([kgcjṭḍtdpb]h|[^aāiīuūeo])[^aāiīuūeo]*([aāiīuūeo])/); if (!m) return ''; const c = m[1].replace(/h$/, m[1].length > 1 ? '' : 'h'); return ({ k: 'c', g: 'j', h: 'j' }[c] || c) + ({ 'ā': 'a', 'ī': 'i', 'ū': 'u', e: 'i', o: 'u' }[m[2]] || m[2]); };
    const PERF_X = { 'babhūv': 'bhav', 'jagām': 'gacch', 'jagam': 'gacch' };
    function ruleForms(w, kinds) {
        const P = presStems(), out = new Map();
        const put = (i, l, end) => { const s = `${l[3] ? 'reflx ' : ''}${l[4]} ${l[1]} ${l[2]}`; if (!out.has(i)) out.set(i, { i, end, labels: [], rule: true }); if (!out.get(i).labels.includes(s)) out.get(i).labels.push(s); };
        const body = (b, l, end) => (P.get(b) || []).forEach(([i]) => put(i, l, end));
        kinds.forEach(k => RULE_V[k].forEach(l => {
            if (!w.endsWith(l[0]) || w.length - l[0].length < 3) return; const b = w.slice(0, -l[0].length);
            if (k === 'perf') { if (PERF_X[b]) return body(PERF_X[b], l, l[0]); [b.slice(2)].forEach(x => { const y = x.replace(/^(.)\1/, '$1').replace(/^cch/, 'ch'); [x, y, x.replace(/ā(?=[^aāiīuūeo]+$)/, 'a')].filter((z, j, a) => z.length > 1 && a.indexOf(z) === j).forEach(z => { if (redup(z) === b.slice(0, 2)) body(z, l, l[0]); }); }); return; }
            if (b[0] === 'a') { const x = b.slice(1); body(x, l, l[0]); const y = x.replace(/^([kgcjtdpb])\1(?=h|)/, '$1'); if (y !== x) body(y, l, l[0]); }
            if (k === 'cond' && !/^(issatha|issaṃ|issase|issavhe|issa)$/.test(l[0]) || k === 'aor' && /^(ī|iṃsu|ittha|iṃ|imhā)$/.test(l[0])) body(b, l, l[0]);
        }));
        // චුරාදි / කාරිත: චොරෙති ↔ චොරයති
        if (kinds.includes('aor')) { const p = CORE.pats.indexOf('ati pr'); ENDS[p].forEach((labs, end) => { const b = w.slice(0, -end.length); if (!w.endsWith(end) || !b.endsWith('ay')) return; (P.get(b) || []).filter(x => x[1]).forEach(([i]) => labs.forEach(s => { const m = s.match(/^(reflx )?(\S+) (\S+) (\S+)$/); if (m) put(i, [end, m[3], m[4], !!m[1], m[2]], end); })); }); }
        return [...out.values()].sort((a, b) => IDX[b.i].f - IDX[a.i].f).slice(0, 8);
    }

    // සූත්‍ර අංකයෙන් නම (ඇප් එකේ දත්තවලින්ම)
    let NUMS = null;
    function sutta(...ns) {
        if (!NUMS) {
            NUMS = {};
            Object.keys(DB).forEach(sub => { if (!/_sadhana$|_intro$/.test(sub)) (DB[sub] || []).forEach(s => { const n = s.sutta_number; if (n && !NUMS[n] && !s.is_appendix) NUMS[n] = String(s.sutta_name || '').replace(/\[.*$/, '').replace(/^\s*\d+\.\s*/, '').replace(/[.\s]+$/, ''); }); });
        }
        return ns.map(n => (NUMS[n] || 'සූ. ' + n) + '.').join(' ');
    }
    /* කිතක: ධාතුව + ප්‍රත්‍යය → රූපයට නම් කර ඇති විශේෂ සූත්‍ර */
    function kitaRule(b, suf, w) {
        const has = (...r) => r.includes(b);
        if (/^(i?tabba|i?tuṃ|i?tvāna?|tūna|i?tar)$/.test(suf)) {
            if (has('gam', 'khan', 'han', 'man') && /nt/.test(w)) return sutta(551);
            if (has('kar') && /k(ā|a)t/.test(w)) return /tar$/.test(suf) ? sutta(573) : sutta(549);
        }
        if (/^(ta|na|ita|ti|tāvī|tavant)$/.test(suf)) {
            if (has('vas') && /vuttha/.test(w)) return sutta(613);
            if (has('vas') && /us/.test(w)) return sutta(614);
            if (has('vac') && /utt/.test(w)) return sutta(629, 630);
            if (has('jan') && /jāt/.test(w)) return sutta(619);
            if (has('ṭhā', 'pā') && /(ṭhit|pīt)/.test(w)) return sutta(620);
            if (has('sās', 'dis') && /ṭṭh/.test(w)) return sutta(625);
            if (has('yaj') && /iṭṭh/.test(w)) return sutta(627);
            if (/(s|cch|j|ñj)$/.test(b) && /ṭṭh/.test(w)) return sutta(626);
            if (has('sus', 'pac', 'sak') && /kk/.test(w)) return sutta(617);
            if (has('bhañj', 'bhaj') && /gg/.test(w)) return sutta(628);
            if (has('tar', 'pūr', 'tur', 'jar', 'kir') && /ṇṇ/.test(w)) return sutta(616);
            if (has('kam', 'bham', 'sam', 'dam', 'vam', 'tam') && /nt/.test(w)) return sutta(618);
            if (/(d|dā|ī|i|ū|ā)$/.test(b) && suf === 'na') return sutta(631);
            if (has('gam', 'khan', 'han', 'ram', 'tan', 'yam', 'nam', 'man') && !/n?nt|mm/.test(w.slice(-4))) return sutta(600);
            if (/r$/.test(b) && w.indexOf(b.slice(0, -1) + 't') !== -1) return sutta(632);
            if (/(dh|bh|h)$/.test(b) && /ddh/.test(w)) return sutta(607, 608);
            if (/h$/.test(b) && /[ḷ]h|ḍḍh/.test(w)) return sutta(621);
            if (/(p|c|j|t|ñj)$/.test(b) && /tt/.test(w)) return sutta(630);
        }
        if (suf === 'ya:abs') { if (/(mma|yha|jja|bbha|ddhā)$/.test(w)) return sutta(645); if (/cca$/.test(w)) return sutta(643); }
        if (suf === 'ya:ptp') { if (has('kar') && /kicca/.test(w)) return sutta(557); if (has('bhū') && /bhabba/.test(w)) return sutta(555); if (/(jja|mma|gga|yha|eyya)$/.test(w)) return sutta(556); }
        return '';
    }

    /* ================= පොතේ වරනැඟිලි නය ================= */
    const M = '01b_pullinga_sadhana', F = '02b_itthilinga_sadhana', N = '03b_napumsakalinga_sadhana';
    // [subId, පදය, වෙනස් නොවන කොටස, නොයෙදෙන අන්ත]
    const PARA = {
        purisa: [M, 'පුරිස', 'puris'], aggi: [M, 'අග්ගි', 'agg', ['ini']], dandi: [M, 'දණ්ඩී', 'daṇḍ'], bhikkhu: [M, 'භික්ඛු', 'bhikkh'], abhibhu: [M, 'අභිභූ', 'abhibh'],
        gunava: [M, 'ගුණවන්තු', 'guṇav'], gaccha: [M, 'ගච්ඡන්ත', 'gacch'], satthu: [M, 'සත්ථු', 'satth'], pitu: [M, 'පිතු', 'pit'], raja: [M, 'රාජ', 'r'],
        kanna: [F, 'කඤ්ඤා', 'kaññ'], ratti: [F, 'රත්ති', 'ratt', ['o']], bhikkhuni: [F, 'භික්ඛුනී', 'bhikkhun', [], 1], nadi: [F, 'නදී', 'nad'], yagu: [F, 'යාගු', 'yāg'], jambu: [F, 'ජම්බූ', 'jamb'], mata: [F, 'මාතා', 'māt'],
        citta: [N, 'චිත්ත', 'citt'], atthi: [N, 'අට්ඨි', 'aṭṭh'], ayu: [N, 'ආයු', 'āy', ['usā']], gunavaN: [N, 'ගුණවන්තු', 'guṇav'], gacchaN: [N, 'ගච්ඡන්ත', 'gacch'], mana: [N, 'මන', 'man'], dandiN: [N, 'දණ්ඩී', 'daṇḍ'], kamma: [N, 'කම්ම', 'kamm']
    };
    // රටාව → ලිංගය → [paradigm, ප්‍රකෘති කඳට එක් වන කොටස]
    function paradigmOf(pat, g) {
        const [e, cls] = pat.split(' ');
        const A = { masc: ['purisa', ''], nt: ['citta', ''], fem: ['kanna', ''] };
        if (/^(a) (masc|nt|adj|pp|ptp|ordin)/.test(pat) && !/irreg|east/.test(pat)) return A[g];
        if (pat === 'ā fem' || pat === 'ā fem pl') return ['kanna', ''];
        if (pat === 'aka adj') return g === 'fem' ? ['kanna', 'ik'] : [A[g][0], 'ak'];
        if (e === 'māna') return [A[g][0], 'mān'];
        if (e === 'āna') return [A[g][0], 'ān'];
        if (e === 'aī' && cls === 'adj') return g === 'fem' ? ['bhikkhuni', ''] : A[g];
        if (/^i (masc|nt|fem|adj)( pl)?$/.test(pat)) return { masc: ['aggi', ''], nt: ['atthi', ''], fem: ['ratti', ''] }[g];
        if (/^ī (masc|fem|adj)( pl)?$/.test(pat)) return { masc: ['dandi', ''], nt: ['dandiN', ''], fem: cls === 'adj' ? ['bhikkhuni', 'in'] : ['bhikkhuni', ''] }[g];
        if (/^u (masc|nt|fem|adj)( pl)?$/.test(pat)) return { masc: ['bhikkhu', ''], nt: ['ayu', ''], fem: ['yagu', ''] }[g];
        if (/^ū (masc|fem|adj)$/.test(pat)) return { masc: ['abhibhu', ''], fem: ['jambu', ''], nt: null }[g];
        if (pat === 'ant masc' || pat === 'ant adj') return { masc: ['gunava', ''], nt: ['gunavaN', ''], fem: ['bhikkhuni', 'at'] }[g];
        if (e === 'anta' && (cls === 'prp' || cls === 'adj')) return { masc: ['gaccha', ''], nt: ['gacchaN', ''], fem: ['bhikkhuni', 'ant'] }[g];
        if (pat === 'ar masc') return ['satthu', ''];
        if (pat === 'ar2 masc') return ['pitu', ''];
        if (pat === 'mātar fem') return ['mata', 'māt'];
        if (pat === 'rāja masc') return ['raja', 'r'];
        if (pat === 'as masc') return ['mana', ''];
        if (pat === 'kamma nt') return ['kamma', 'kamm'];
        if (pat === 'nadī fem') return ['nadi', 'nad'];
        return null;
    }
    const paraItem = {};
    function paradigm(key) {
        if (paraItem[key] !== undefined) return paraItem[key];
        const [sub, word, P, bad, noStem] = PARA[key];
        const item = (DB[sub] || []).find(x => x.word === word);
        return (paraItem[key] = item ? { key, item, P, bad: bad || [], noStem } : null);
    }
    // පොතේ සූත්‍ර පේළියක පදය මාරු කිරීම (පුරිස් → ධම්ම්). පොතේ ශබ්දයට පමණක් සුවිශේෂ කොටසක් හමු වුවහොත් null.
    function transpose(text, P, Q) {
        let ok = true;
        const Pc = P;
        const out = text.replace(/[\u0d80-\u0dff\u200d]+/g, run => {
            const r = toRoman(run);
            const at = r.indexOf(Pc);
            if (at === -1) {
                // කඩාගත් කොටස් (උදා: "න" + "ජ්ජ") — ශබ්දයේ මුල් කොටසක් තනිව ඇත්නම් මාරු කළ නොහැක
                return run;
            }
            return S(r.slice(0, at) + Q + r.slice(at + Pc.length));
        });
        return ok ? out : null;
    }
    function transposeSteps(steps, P, Q, noStem) {
        const out = [];
        if (noStem) {
            // ප්‍රකෘතිය සෑදීමේ පියවර (භික්ඛු + ඉනී) ඉවත් කර නාමයෙන්ම ආරම්භ කිරීම
            const p2 = steps.findIndex(s => s.part === 2), at = steps.findIndex(s => s.rule === COMMON4[1]);
            if (p2 > 0) steps = [st(steps[p2].formula, steps[p2].rule)].concat(steps.slice(p2 + 1));
            else if (at > 0) steps = [st(steps[at].formula, COMMON4[0])].concat(steps.slice(at));
        }
        for (const s of steps) {
            const f = transpose(s.formula || '', P, Q);
            // සෑම පියවරකම පොතේ ශබ්දය තිබිය යුතුය; නැත්නම් එම පියවර එම ශබ්දයට පමණක් සුවිශේෂ විය හැක
            if (f === null || toRoman(s.formula || '').indexOf(P) === -1) return null;
            out.push(s.part ? { formula: f, rule: s.rule, part: s.part } : st(f, s.rule));
        }
        return out;
    }
    const VAC = { sg: 'එකවචන', pl: 'බහුවචන' };
    // සම්පූර්ණ වරනැඟිල්ල — පොතේ නය අනුව. rows: [{key,label,sg:[{w,d}],pl:[…]}]
    function declension(pk, Q) {
        const p = paradigm(pk);
        if (!p) return null;
        const rows = [];
        CASE_ORDER.forEach(c => {
            const row = { kase: c, label: CASE[c][1], sg: [], pl: [] };
            ['sg', 'pl'].forEach(n => p.item.derivations.forEach(d => {
                if (d.vibhatti_key !== CASE[c][0] || d.vacana !== VAC[n]) return;
                const r = toRoman(d.final_result || d.word);
                if (!r.startsWith(p.P)) return;
                const e = r.slice(p.P.length);
                if (p.bad.includes(e) || row[n].some(x => x.w === Q + e)) return;
                row[n].push({ w: Q + e, d });
            }));
            rows.push(row);
        });
        return { rows, para: p, Q };
    }
    const isSelf = (p, Q) => Q === p.P;

    function nominalSteps(decl, w, lab, baseWord) {
        const row = decl && decl.rows.find(r => r.kase === lab.kase);
        const cell = row && (row[lab.num] || []).find(x => x.w === w);
        if (cell) {
            const steps = transposeSteps(cell.d.steps, decl.para.P, decl.Q, decl.para.noStem);
            if (steps) return { level: isSelf(decl.para, decl.Q) ? 'book' : 'naya', steps, final: S(w), like: decl.para.item.word, likeWord: cell.d.final_result, src: { sub: decl.para.item.sub_khanda_id, num: decl.para.item.sutta_number } };
        }
        // පොතේ නයෙහි නැති රූපය — දන්නා කරුණු පමණි
        const b = S(baseWord), steps = COMMON4.map(r => st(b, r));
        if (/to$/.test(w) && lab.kase === 'abl') steps.push(st(`${b} + තො`, 'ක්වචි තො පඤ්චම්‍යත්ථෙ.'));
        steps.push(st(`${b} (${CASE[lab.kase][1]} ${NUM[lab.num] || ''}) → ${S(w)}`, '', 'මෙම රූපය පොතේ වරනැඟිලි නයෙහි සෘජුව නැත; ශබ්දකෝෂ රූප වගුවට අනුවයි'));
        return { level: 'dict', steps, final: S(w) };
    }

    /* ================= ආඛ්‍යාත ================= */
    const GANA = { 1: ['a', 'භූවාදිතො අ.', 'භූවාදි'], 2: ['a', 'රුධාදිතො නිග්ගහීතපුබ්බඤ්ච.', 'රුධාදි'], 3: ['ya', 'දිවාදිතො යො.', 'දිවාදි'], 4: ['ණු / ණා / උණා', 'ස්වාදිතො ණුණාඋණා ච.', 'ස්වාදි'], 5: ['නා', 'කියාදිතො නා.', 'කියාදි'], 6: ['ප්ප / ණ්හා', 'ගහාදිතො ප්පණ්හා.', 'ගහාදි'], 7: ['ඔ / යිර', 'තනාදිතො ඔයිරා.', 'තනාදි'], 8: ['ණෙ / ණය', 'චුරාදිතො ණෙණයා.', 'චුරාදි'] };
    // ධාත්වාදේශ — රූපසිද්ධි සූත්‍ර (ධාතුව → පටන් ගැනෙන කඳ → සූත්‍රය)
    const ADESA = [['√gam', 'gaccha', 'ගමිස්සන්තො ච්ඡො වා සබ්බාසු.'], ['√ṭhā', 'tiṭṭha', 'ඨා තිට්ඨො.'], ['√pā 1', 'piva', 'පා පිබො.'], ['√pā 1', 'piba', 'පා පිබො.'], ['√dis', 'passa', 'දිසස්ස පස්ස දිස්ස දක්ඛා වා.'], ['√dis', 'dissa', 'දිසස්ස පස්ස දිස්ස දක්ඛා වා.'], ['√dis', 'dakkh', 'දිසස්ස පස්ස දිස්ස දක්ඛා වා.'], ['√sad', 'sīda', 'සදස්ස සීදත්තං.'], ['√is', 'iccha', 'ඉසුයමූනමන්තො ච්ඡො වා.'], ['√yam', 'yaccha', 'ඉසුයමූනමන්තො ච්ඡො වා.'], ['√ñā', 'jān', 'ඤාස්ස ජා ජං නා.'], ['√jar', 'jīr', 'ජරමරානං ජීරජීය්‍යමීය්‍යා වා.'], ['√jar', 'jīy', 'ජරමරානං ජීරජීය්‍යමීය්‍යා වා.'], ['√mar', 'mīy', 'ජරමරානං ජීරජීය්‍යමීය්‍යා වා.'], ['√vad', 'vajja', 'වදස්ස වජ්ජං.'], ['√dā', 'dajja', 'දාධාතුස්ස දජ්ජං.'], ['√gah', 'gaṇhā', 'හලොපො ණ්හාම්හි.'], ['√gah', 'gheppa', 'ගහස්ස ඝෙ ප්පෙ.'], ['√kar', 'kubba', 'කරස්සාකාරො ච. (උත්තමොකාරො.)'], ['√kar', 'kuru', 'කරස්සාකාරො ච. (උත්තමොකාරො.)'], ['√han', 'vadh', 'වධො වා සබ්බත්ථ.']];
    const PASSIVE_ADESA = [[/^√(vac|vas|vah)/, /^vu/, 'වච වස වහාදීනමුකාරො වස්ස යෙ.'], [/^√yaj/, /^ijj/, 'යජස්සාදිස්සි.'], [/^√(dā|dhā|mā|ṭhā|hā|pā|mah|math)/, /ī/, 'යම්හි දා ධා මා ඨා හා පා මහ මථාදීනමී.']];
    const strip = s => String(s || '').replace(/[√\d. ]/g, '');

    // ක්‍රියා ස්වභාවය: කර්ම / කාරිත … (verb ක්ෂේත්‍රය හිස් වුවද නිරුක්තියේ සඳහන් විට)
    const vtype = r => `${r.verb} ${r.grammar} ${(r.base.match(/\(.*?\)/g) || []).join(' ')}`;
    const patiStep = (pfx, w) => pfx.includes('pati') && w.indexOf('paṭi') !== -1 ? [st('[පති → පටි]', 'ක්වචි පටි පතිස්ස.')] : [];

    // ධාතුව ධාතුපාඨයේ උච්චාරණයෙන්ම: gam → ["gamu", "gatimhi", "r"]
    const citeOf = k => { const c = (root.DhatuCite || {})[k]; if (c) return c; const i = CORE.roots[k] || [], b = strip(k); return [i[3] || (/[aāiīuūeo]$/.test(b) ? b : b + 'a'), String(i[4] || '').replace(/<[^>]*>/g, ''), i[3] ? 'd' : '']; };
    function dhatuSteps(key, prefix, book) {
        const ct = book || citeOf(key), bare = strip(key), pre = prefix ? prefix + ' + ' : '';
        const mean = ct[1] ? ` (${S(ct[1])})` : '';
        const steps = [];
        const cited = ct[0];
        steps.push(st(`${pre}√${S(cited)}${mean}`, R.jina));
        steps.push(st(`${pre}√${S(cited)}${mean}`, R.bhuv));
        if (cited !== bare) steps.push(st(`${pre}${S(bare)} - ~${S(cited.slice(-1))}~`, R.antalopa));
        steps.push(st(`${pre}${S(bare)}`, R.para));
        return steps;
    }
    // construction → {prefixes, core, suffix}  ("ā + √gam + tabba")
    function readCon(line) { return String(line || '').split(' + ').map(x => x.trim()).filter(Boolean); }
    const lastForm = t => t.split('>').pop().trim();
    const baseOf = r => { const m = r.base.split('>'); return m.length > 1 ? m[m.length - 1].replace(/\(.*?\)/g, '').trim() : ''; };
    function prefixesOf(r) {
        const line = r.con.split('\n').find(l => l.indexOf('√') !== -1) || r.con.split('\n')[0] || '';
        const parts = readCon(line), base = baseOf(r), out = [];
        for (const p of parts) {
            if (p.indexOf('√') !== -1 || lastForm(p) === base || p.split('>')[0].trim() === base) return out;
            out.push(p.split('>')[0].trim());
        }
        return [];
    }

    function verbTemplate(tense, voice, person, num) {
        const item = (DB['05b_akhyata_pada_sadhana'] || [])[TENSE[tense][0]];
        if (!item) return null;
        return item.derivations.find(d => d.vibhatti_key === voice + PERSON[person][0] && d.vacana === VAC[num]) || null;
    }
    const joinPlain = p => p.join('');

    /* ආඛ්‍යාත සාධනය: ධාතු පියවර → කාල/පද/පුරුෂ/වචන සූත්‍ර (පොතේ පච ධාතු නයින්) → විකරණ → ආදේශ → සන්ධානය */
    function verbSteps(r, w, lab) {
        const vt = vtype(r), passive = /\bpass\b/.test(vt), caus = /\bcaus\b/.test(vt) && !passive;
        // කර්ම / භාවයෙහි අත්තනොපද යෙදී, පසුව 'අත්තනොපදානි පරස්සපදත්තං' (තෙ → ති)
        const cell = verbTemplate(lab.tense, lab.reflx || passive ? 'ka' : 'kp', lab.person, lab.num);
        const pcell = passive && !lab.reflx ? verbTemplate(lab.tense, 'kp', lab.person, lab.num) : null;
        if (!cell || !r.root) return null;
        const info = CORE.roots[r.root] || [1, 'a', '', '', ''];
        const bare = strip(r.root), augT = /^[357]$/.test(TENSE[lab.tense][0]), prefixes = prefixesOf(r).filter((x, i, a) => !(augT && x === 'a' && i === a.length - 1));
        let pre = prefixes.length ? prefixes.map(S).join(' + ') + ' + ' : '';
        // පොතේ සාධනයම (√පච)
        if (r.lemma === 'pacati' && !API._noBook && toRoman(cell.final_result) === w) return { level: 'book', steps: cell.steps.map(s => st(s.formula, s.rule)), final: S(w), usage: cell.usage };
        const steps = dhatuSteps(r.root, prefixes.map(S).join(' + '));
        // කාල විභක්ති → වචනය දක්වා වූ සූත්‍ර
        let raw = null, started = false;
        for (const s of cell.steps) {
            if (s.rule === R.para) { started = true; continue; }
            if (!started) continue;
            let rule = s.rule;
            if (passive && rule === 'කත්තරි ච.') rule = 'අත්තනොපදානි භාවෙ ච කම්මනි.';
            const f = transpose(s.formula, 'pac', bare);
            steps.push(st(pre + f, rule));
            if (/වත්තබ්බෙ/.test(rule)) { raw = toRoman(s.formula.split('+').pop().trim()); break; }
        }
        if (raw === null) return null;
        // කර්ම / භාව රූප: තෙ → ති විකල්පය
        const sabba = TENSE[lab.tense][0] <= 3;           // විකරණ යෙදෙන විභක්ති
        let base = baseOf(r) || (/^a$/.test(r.sign) ? bare + 'a' : '');
        if (!base) return null;
        // අසබ්බධාතුක විභක්තිවල භූවාදි අ-විකරණය නොයෙදේ (පච් + ඉ + ස්සති)
        if (!sabba && !passive && !caus && /^a$/.test(r.sign) && /a$/.test(base) && base.length > 2) base = base.slice(0, -1);
        const ayaF = /[^aāiīuūeo]e$/.test(base) && w.includes(base.slice(0, -1) + 'ay'); if (ayaF) base = base.slice(0, -1) + 'aya';      // චොරෙති ↔ චොරයති
        const theme = base.slice(-1), Bc = isV(theme) ? base.slice(0, -1) : base;
        const preW = (() => { for (let i = 0; i <= w.length; i++) if (w.slice(i).startsWith(Bc)) return w.slice(0, i); return null; })();
        let E = raw;
        // අකාරාගමය: උපසර්ගයට පසු අතිරේක අ- ඇත්නම්
        if (augT && preW !== null && /[aā]$/.test(preW) && preW !== joinPlain(prefixes)) {
            pre += 'අ + ';
            steps.push(st(`${pre}${S(bare)} + ${S(E)}`, R.akar));
        }
        // පරොක්ඛා: අබ්භාස කාර්යය (රූ. 461–467, 504, 506): ගම් ගම් → ග ගම් → ජ ගම් → ජගාම
        if (TENSE[lab.tense][0] === 4 && !prefixes.length && r.lemma !== 'pacati') {
            const cv = (bare.match(/^([kgcjṭḍtdpb]h|[^aāiīuūeo])[^aāiīuūeo]*([aāiīuūeo])/) || []), c = cv[1], v = cv[2];
            if (c && !isV(w[0])) {
                let ab = c + v; const row = (x, rule, note) => steps.push(st(`${S(x)} ${S(bare)} + ${S(E)}`, rule, note)), chg = (to, rule) => { if (to !== ab) { steps.push(st(`[${S(ab)} → ${S(to)}] ${S(bare)} + ${S(E)}`, rule)); ab = to; } };
                row(bare, 'ක්වචාදිවණ්ණානමෙකස්සරානං ද්වෙභාවො.'); row(ab, 'පුබ්බොබ්භාසො.');
                if (/h$/.test(c) && c.length > 1) chg(c[0] + ab.slice(c.length), sutta(464));
                if (/^[kg]/.test(ab)) chg((ab[0] === 'k' ? 'c' : 'j') + ab.slice(1), sutta(467)); else if (c === 'h') chg('j' + ab.slice(1), sutta(504));
                if (/[āīū]$/.test(ab) && bare !== 'bhū') chg(ab.slice(0, -1) + { 'ā': 'a', 'ī': 'i', 'ū': 'u' }[ab.slice(-1)], sutta(506));
                if (w.slice(0, ab.length) !== ab) chg(w.slice(0, ab.length), sutta(463));
                const tail = w.slice(ab.length), end = [E, 'i' + E, E + 'ṃ'].filter(x => tail.endsWith(x)).sort((x, y) => y.length - x.length)[0];
                if (end && w.startsWith(ab)) {
                    const body = tail.slice(0, -end.length);
                    if (body !== bare) steps.push(st(`${S(ab)} [${S(bare)} → ${S(body)}] + ${S(E)}`, bare === 'bhū' ? sutta(465) : R.kvacidhatu, bare !== 'bhū' && body === bare.replace(/a(?=[^aāiīuūeo]+$)/, 'ā') ? 'දීඝය' : ''));
                    if (end === 'i' + E) steps.push(st(`${S(ab)} ${S(body)} + ඉ + ${S(E)}`, R.ikar)); else if (end !== E) steps.push(st(`${S(ab)} ${S(body)} + [${S(E)} → ${S(end)}]`, R.kvacidhatu));
                    steps.push(st(`${S(ab)} ${S(body)} + ${end === 'i' + E ? 'ඉ + ' + S(E) : S(end)} → ${S(w)}`, R.naye));
                    return { level: 'naya', steps, final: S(w), like: '√පච', likeWord: cell.final_result, src: { sub: '05b_akhyata_pada_sadhana', num: TENSE[lab.tense][0] + 1 }, gana: GANA[info[0]] && GANA[info[0]][2] };
                }
            }
        }
        if (TENSE[lab.tense][0] === 4 && preW) {
            steps.push(st(`${pre}${S(bare)} ${S(bare)} + ${S(E)}`, 'ක්වචාදිවණ්ණානමෙකස්සරානං ද්වෙභාවො.'));
            steps.push(st(`${pre}${S(preW)} ${S(bare)} + ${S(E)}`, 'පුබ්බොබ්භාසො.'));
        }
        const known = ADESA.find(a => strip(a[0]) === bare && (base.startsWith(a[1]) || base + 'a' === a[1]));
        const changed = (from) => {   // ධාතුව + විකරණය → කඳ
            const b = `[${from} → ${S(base)}]`;
            if (known) steps.push(st(`${pre}${b} + ${S(E)}`, known[2]));
            else if (passive) { const pa = PASSIVE_ADESA.find(x => x[0].test(r.root) && x[1].test(base)); steps.push(st(`${pre}${b} + ${S(E)}`, pa ? pa[2] : 'තස්ස චවග්ගයකාරවකාරත්තං සධාත්වන්තස්ස. / පුබ්බරූපඤ්ච. / ඉවණ්ණාගමො වා.', pa ? '' : 'මේ සූත්‍ර අතුරෙන් රූපයට ගැළපෙන විධියෙන්')); }
            else {
                const guna = bare.replace(/[iī]/, 'e').replace(/[uū]/, 'o');
                if (base === guna + 'a' && guna !== bare) steps.push(st(`${pre}${b} + ${S(E)}`, 'අයුවණ්ණානඤ්චායො වුද්ධී. අඤ්ඤෙසු ච.'));
                else if (/ū?$/.test(bare) && base === bare.replace(/[uū]$/, '') + 'ava') steps.push(st(`${pre}${b} + ${S(E)}`, 'අඤ්ඤෙසු ච. ඔ අව සරෙ.'));
                else if (base === bare.replace(/[iī]$/, '') + 'aya') steps.push(st(`${pre}${b} + ${S(E)}`, 'අඤ්ඤෙසු ච. එ අය.'));
                else steps.push(st(`${pre}${b} + ${S(E)}`, R.kvacidhatu, 'කඳ සෑදීම ශබ්දකෝෂ නිරුක්තියට අනුවයි'));
            }
        };
        if (caus) {
            const kar = /āpaya$/.test(base) ? 'ණාපය' : /āpe$/.test(base) ? 'ණාපෙ' : /aya$/.test(base) ? 'ණය' : 'ණෙ';
            steps.push(st(`${pre}${S(bare)} + ${kar} + ${S(E)}`, 'ධාතූහි ණෙ ණය ණාපෙ ණාපයා කාරිතානි හෙත්වත්ථෙ.'));
            const af = kar.replace('ණ', { 'ණෙ': 'එ', 'ණය': 'අය', 'ණාපෙ': 'ආපෙ', 'ණාපය': 'ආපය' }[kar]).replace(/^(එ)ෙ|^(අය)ය|^(ආපෙ)ාපෙ|^(ආපය)ාපය/, '$1$2$3$4');
            steps.push(st(`${pre}${S(bare)} + ${af} + ${S(E)}`, R.nalopo));
            if (S(bare) + '' && !base.startsWith(bare)) steps.push(st(`${pre}[${S(bare)} + ${af} → ${S(base)}] + ${S(E)}`, R.vuddhi));
            else steps.push(st(`${pre}${S(base)} + ${S(E)}`, R.naye));
        } else if (passive) {
            steps.push(st(`${pre}${S(bare)} + ය + ${S(E)}`, R.bhavk));
            changed(`${S(bare)} + ය`);
            const pr = pcell && pcell.steps.find(x => /වත්තබ්බෙ/.test(x.rule));
            if (pr) {
                const e2 = toRoman(pr.formula.split('+').pop().trim());
                if (e2 !== E) steps.push(st(`${pre}${S(base)} + [${S(E)} → ${S(e2)}]`, R.attp));
                E = e2;
            }
        } else if (/desid|deno|intens/.test(vt)) {
            const rule = /desid/.test(vt) ? 'තිජ ගුප කිත මානෙහි ඛ ඡ සා වා. / භුජ-ඝස-හර-සු-පාදීහි තුමිච්ඡත්ථෙසු ච.' : /deno/.test(vt) ? 'ආය නාමතො කත්තුපමානාදාචාරෙ. / ඊයූපමානා ච. / ධාතුරූපෙ නාමස්මා ණයොච.' : 'ක්වචාදිවණ්ණානමෙකස්සරානං ද්වෙභාවො.';
            steps.push(st(`${pre}[${S(bare)} → ${S(base)}] + ${S(E)}`, rule, 'අදාළ ධාතුප්පච්චය විධිය අනුව'));
        } else if (sabba || info[0] === 8) {
            // ගණය: ලෙමාවේ විකරණ සලකුණෙන් (DPD root_sign) — නැත්නම් ධාතුවේ ගණයෙන්
            const sg = ayaF ? 'aya' : r.sign.replace(/\*/g, '');
            const g = /^(e|aya)$/.test(sg) ? 8 : /^ya$/.test(sg) ? 3 : /ṃa/.test(sg) ? 2 : /^(ṇo|ṇu|ṇā|uṇā|unā)/.test(sg) ? 4 : /^nā/.test(sg) ? 5 : /^(ṇhā|ppa)/.test(sg) ? 6 : /^(o|yira)/.test(sg) ? 7 : 1;
            const disp = { 1: 'අ', 2: 'ං + අ', 3: 'ය', 4: /ṇā|unā|uṇā/.test(sg) ? S(sg) : 'ණු', 5: 'නා', 6: S(sg), 7: S(sg), 8: sg === 'aya' ? 'ණය' : 'ණෙ' }[g];
            steps.push(st(`${pre}${S(bare)} + ${disp} + ${S(E)}`, GANA[g][1]));
            if (g === 8) {
                steps.push(st(`${pre}${S(bare)} + ${sg === 'aya' ? 'අය' : 'එ'} + ${S(E)}`, R.nalopo));
                if (!base.startsWith(bare)) steps.push(st(`${pre}[${S(bare)} + ${sg === 'aya' ? 'අය' : 'එ'} → ${S(base)}] + ${S(E)}`, R.vuddhi));
            } else if (!(g === 1 && base === bare + 'a')) {
                if (g === 3 && !known) steps.push(st(`${pre}[${S(bare)} + ය → ${S(base)}] + ${S(E)}`, 'තථා කත්තරි ච. (තස්ස චවග්ගයකාරවකාරත්තං සධාත්වන්තස්ස.)'));
                else if (g === 2) steps.push(st(`${pre}[${S(bare)} + ං + අ → ${S(base)}] + ${S(E)}`, 'රුධාදිතො නිග්ගහීතපුබ්බඤ්ච. වග්ගන්තං වා වග්ගෙ.'));
                else if (base !== bare + sg) changed(`${S(bare)} + ${disp}`);
            }
        } else if (base !== bare && base !== bare + 'a') changed(S(bare));

        // අවසාන සන්ධානය
        patiStep(prefixes, w).forEach(x => steps.push(x));
        const tail = composeTail(pre, base, E, lab, w, preW === null ? '' : preW, sabba, passive);
        tail.steps.forEach(x => steps.push(x));
        return { level: 'naya', steps, final: S(w), like: '√පච', likeWord: cell.final_result, src: { sub: '05b_akhyata_pada_sadhana', num: TENSE[lab.tense][0] + 1 }, gana: GANA[info[0]] && GANA[info[0]][2], partial: tail.partial };
    }
    // B(කඳ) + E(විභක්තිය) → w
    function composeTail(pre, base, E, lab, w, preW, sabba, passive) {
        const steps = [], th = base.slice(-1), Bc = isV(th) ? base.slice(0, -1) : base;
        let b = base, e = E, cur;
        const augT = TENSE[lab.tense][0];
        const show = (x) => pre + x;
        // අජ්ජතනී: ස-ආගමය හා උං → ඉංසු
        if (augT === 5 && !passive) {
            const rs = { 'ī': ['i'], 'o': ['i'], 'uṃ': ['uṃ', 'iṃsu', 'uṃsu', 'ṃsu', 'aṃsu'], 'iṃ': ['iṃ'], 'mhā': ['imhā', 'imha', 'mhā', 'mha'], 'ttha': ['ittha', 'ttha'] }[E] || [];
            for (const x of rs) for (const g of ['', 's']) {
                const bases = g || th === 'e' || th === 'o' ? [base] : [Bc];
                for (const bb of bases.concat(g && th !== 'e' && th !== 'o' ? [Bc + 'ā'] : [])) {
                    if (preW + bb + g + x !== w) continue;
                    if (bb === Bc && bb !== base) steps.push(st(`${show(S(Bc))} - ~${S(th)}~ + ${S(E)}`, R.saralopo));
                    if (g) steps.push(st(`${show(S(bb))} + (ස්) + ${S(E)}`, R.kvacidhatu, bb === Bc + 'ā' && bb !== base ? 'ස-ආගමය හා දීර්ඝය' : 'ස-ආගමය'));
                    if (!g && x === 'i' + E) { steps.push(st(`${show(S(bb))} + ඉ + ${S(E)}`, R.ikar)); steps.push(st(`${show(S(bb))} + ඉ + ${S(E)} → ${S(w)}`, R.naye)); return { steps }; }
                    const G = g ? '(ස්) + ' : '';
                    if (x !== E) steps.push(st(`${show(S(bb))} + ${G}[${S(E)} → ${S(x)}]`, x === 'iṃsu' ? 'සබ්බතො උං ඉංසු.' : x[0] === 'i' && E[0] !== 'ī' && E !== 'o' ? R.ikar : R.kvacidhatu));
                    steps.push(st(`${show(S(bb))} + ${g ? 'ස් + ' : ''}${S(x)} → ${S(w)}`, R.naye));
                    return { steps };
                }
            }
        }
        const done = (x) => {
            const res = preW + x;
            if (res === w) { steps.push(st(`${show(S(b) + ' + ' + S(e))} → ${S(w)}`, R.naye)); return true; }
            return false;
        };
        const finish = () => { steps.push(st(`${show(S(b) + ' + ' + S(e))} → ${S(w)}`, R.kvacidhatu, 'විකල්ප රූපයකි')); return { steps, partial: true }; };
        if (sabba && w === preW + base && E === 'hi') { steps.push(st(`${show(S(b))} + ~${S(e)}~`, R.hilopa)); steps.push(st(`${pre}${S(b)} → ${S(w)}`, R.naye)); return { steps }; }
        if (!sabba && !/^[aāiīuūeo]/.test(e) && th !== 'e' && th !== 'o') {
            // ඉකාරාගමය
            b = Bc; steps.push(st(`${show(S(b))} + ඉ + ${S(e)}`, R.ikar));
            if (preW + b + 'i' + e === w) { steps.push(st(`${show(S(b))} + ඉ + ${S(e)} → ${S(w)}`, R.naye)); return { steps }; }
            e = 'i' + e;
            return finish();
        }
        if (/^[aāiīuūeo]/.test(e)) {
            if (!isV(th)) {
                if (done(b + e)) return { steps };
                const sh = e.replace(/^ī$/, 'i');
                if (preW + b + sh === w) { steps.push(st(`${show(S(b))} + [${S(e)} → ${S(sh)}]`, R.kvacidhatu)); e = sh; done(b + e); return { steps }; }
                return finish();
            }
            if (th === 'a' || th === 'ā' || !sabba) {
                b = Bc; steps.push(st(`${show(S(Bc))} - ~${S(th)}~ + ${S(e)}`, R.saralopo));
                if (done(b + e)) return { steps };
                // ඊ → ඉ ආදී රස්ස
                const sh = e.replace(/^ī$/, 'i').replace(/^mhā$/, 'mha');
                if (preW + b + sh === w) { steps.push(st(`${show(S(b))} + [${S(e)} → ${S(sh)}]`, R.kvacidhatu)); e = sh; done(b + e); return { steps }; }
                return finish();
            }
            const cut = e.slice(1);
            if (preW + b + cut === w) { steps.push(st(`${show(S(b))} + ~${S(e[0])}~${cut[0] === 'n' || CON_R[cut[0]] ? S(cut).replace(/^න්/, 'න්') : S(cut)}`, R.parasara)); e = cut; done(b + e); return { steps }; }
            b = Bc; steps.push(st(`${show(S(Bc))} - ~${S(th)}~ + ${S(e)}`, R.saralopo));
            if (done(b + e)) return { steps };
            return finish();
        }
        if (th === 'a' && /^(h|m)/.test(e)) {
            const L = Bc + 'ā';
            if (preW + L + e === w) { steps.push(st(`${show(S(Bc))} + [අ → ආ] + ${S(e)}`, R.digha)); b = L; done(b + e); return { steps }; }
        }
        if (done(b + e)) return { steps };
        return finish();
    }

    /* ================= කිතක / තද්ධිත / සමාස ප්‍රකෘති සාධනය ================= */
    // DPD suffix → [පොතේ ප්‍රත්‍යය, සූත්‍රය(න්), කිච්චද?]
    const KITA = {
        'ta': ['ත', 'අතීතෙ ත තවන්තු තාවී. / භාවකම්මෙසු ත.'], 'ita': ['(ඉ) ත', 'අතීතෙ ත තවන්තු තාවී. / භාවකම්මෙසු ත. යථාගමමිකාරො.'], 'na': ['ත → න', 'අතීතෙ ත තවන්තු තාවී. භිදාදිතො ඉන්න-අන්න-ඊණා වා.'], 'tāvī': ['තාවී', 'අතීතෙ ත තවන්තු තාවී.'], 'tavant': ['තවන්තු', 'අතීතෙ ත තවන්තු තාවී.'],
        'nta': ['අන්ත', 'වත්තමානෙ මානන්තා.'], 'māna': ['මාන', 'වත්තමානෙ මානන්තා.'], 'āna': ['ආන', 'වත්තමානෙ මානන්තා. / සෙසෙ ස්සංන්තුමානානා.'],
        'tabba': ['තබ්බ', 'භාවකම්මෙසු තබ්බානීයා.', 1], 'itabba': ['(ඉ) තබ්බ', 'භාවකම්මෙසු තබ්බානීයා. යථාගමමිකාරො.', 1], 'anīya': ['අනීය', 'භාවකම්මෙසු තබ්බානීයා.', 1], 'aniya': ['අනීය', 'භාවකම්මෙසු තබ්බානීයා.', 1], 'aṇīya': ['අනීය', 'භාවකම්මෙසු තබ්බානීයා. රහාදිතො ණ.', 1],
        'ya:ptp': ['ණ්‍ය', 'ණ්‍යො ච.', 1], 'ana': ['යු', 'නන්දාදීහි යු. / කත්තුකරණපදෙසෙසු ච.', 0, 'අන'], 'aṇa': ['යු', 'නන්දාදීහි යු. / කත්තුකරණපදෙසෙසු ච. රහාදිතො ණ.', 0, 'අන'], 'anā': ['යු', 'නන්දාදීහි යු. (ඉත්ථියං ආ)', 0, 'අන'],
        'aka': ['ණ්වු', 'සබ්බතො ණ්වු ත්වාවී වා.', 0, 'අක'], 'tar': ['තු', 'සබ්බතො ණ්වු ත්වාවී වා.'], 'itar': ['(ඉ) තු', 'සබ්බතො ණ්වු ත්වාවී වා. යථාගමමිකාරො.'], 'āvī': ['ආවී', 'සබ්බතො ණ්වු ත්වාවී වා.'], 'ī': ['ණී', 'තස්සීලාදීසු ණීත්වාවී ච.'], 'ti': ['ති', 'ඉත්ථියමතියවො වා.'],
        'a': ['අ', 'සබ්බතො ණ්වු ත්වාවී වා.'], '*a': ['ණ', 'විස රුජ පදාදිතො ණ. / භාවෙ ච. / ධාතුයා කම්මාදිම්හි ණො.'], 'ā': ['අ', 'ඉත්ථියමතියවො වා.'], 'i': ['ඉ', 'සඤ්ඤායං දාධාතො ඉ.'], 'ū': ['රූ', 'පාරාදිගමිම්හා රූ.'], 'ina': ['ඉන', 'ජිතො ඉන සබ්බත්ථ.'], 'iriya': ['රිරිය', 'කරතො රිරිය.'], 'tra': ['ත්‍රණ්', 'ඡදාදීහි තත්‍රණ.'],
        'tuṃ': ['තුං', 'ඉච්ඡත්ථෙසු සමාන-කත්තුකෙසු තවෙ-තුං වා.', 2], 'ituṃ': ['(ඉ) තුං', 'ඉච්ඡත්ථෙසු සමාන-කත්තුකෙසු තවෙ-තුං වා. යථාගමමිකාරො.', 2], 'tave': ['තවෙ', 'ඉච්ඡත්ථෙසු සමාන-කත්තුකෙසු තවෙ-තුං වා.', 2],
        'tvā': ['ත්වා', 'පුබ්බකාලෙකකත්තුකානං තුන ත්වාන ත්වා වා.', 2], 'itvā': ['(ඉ) ත්වා', 'පුබ්බකාලෙකකත්තුකානං තුන ත්වාන ත්වා වා. යථාගමමිකාරො.', 2], 'tvāna': ['ත්වාන', 'පුබ්බකාලෙකකත්තුකානං තුන ත්වාන ත්වා වා.', 2], 'itvāna': ['(ඉ) ත්වාන', 'පුබ්බකාලෙකකත්තුකානං තුන ත්වාන ත්වා වා. යථාගමමිකාරො.', 2], 'tūna': ['තුන', 'පුබ්බකාලෙකකත්තුකානං තුන ත්වාන ත්වා වා.', 2], 'ya:abs': ['ත්වා → ය', 'පුබ්බකාලෙකකත්තුකානං තුන ත්වාන ත්වා වා. සබ්බෙහි තුනාදීනං යො.', 2]
    };
    const TADDHITA = {
        'ika': ['ණික', 'යෙන වා සංසට්ඨං තරති චරති වහති ණිකො. / තමධීතෙ තෙනකතාදිසන්නිධානනියොගසිප්පභණ්ඩජීවිකත්ථෙසු ච.'], '*ika': ['ණික', 'යෙන වා සංසට්ඨං තරති චරති වහති ණිකො. / තමධීතෙ තෙනකතාදිසන්නිධානනියොගසිප්පභණ්ඩජීවිකත්ථෙසු ච.'],
        'tā': ['තා', 'ණ්‍යත්තතා භාවෙ තු. / ගාමජනබන්ධුසහායාදීහි තා.'], 'tta': ['ත්ත', 'ණ්‍යත්තතා භාවෙ තු.'], 'ya': ['ණ්‍ය', 'ණ්‍යත්තතා භාවෙ තු.'], '*ya': ['ණ්‍ය', 'ණ්‍යත්තතා භාවෙ තු.'], '*iya': ['ණ්‍ය', 'ණ්‍යත්තතා භාවෙ තු.'],
        'ī': ['ඊ', 'දණ්ඩාදිතො ඉකඊ.'], 'vant': ['වන්තු', 'ගුණාදිතො වන්තු.'], 'mant': ['මන්තු', 'සත්‍යාදීහි මන්තු.'], 'vī': ['වී', 'තදස්සත්ථීති වී ච.'], 'ssī': ['සී', 'තපාදිතො සී.'], 'ima': ['ඉම', 'ජාතාදීනමිමියා ච.'], 'iya': ['ඉය', 'ජාතාදීනමිමියා ච. / තදස්ස ඨානමීයො ච.'], 'īya': ['ඊය', 'තදස්ස ඨානමීයො ච.'],
        'tara': ['තර', 'විසෙසෙ තරතමිසිකියිට්ඨා.'], 'tama': ['තම', 'විසෙසෙ තරතමිසිකියිට්ඨා.'], 'iṭṭha': ['ඉට්ඨ', 'විසෙසෙ තරතමිසිකියිට්ඨා.'], 'ka': ['ක', 'සමූහත්ථෙ කණ්ණා. / රමණීයාදිතො කණ්. / ද්වාදිතො කොනෙකත්ථෙ ච.'], '*a': ['ණ', 'වා ණපච්චෙ. / ණ රාගා තෙනරත්තං තස්සෙදමඤ්ඤත්ථෙසු ච. / සද්ධාදිතො ණ.'], '*i': ['ණි', 'අතො ණි වා.'], '*eyya': ['ණෙය්‍ය', 'ණෙය්‍යො කත්තිකාදීහි.'], 'eyya': ['ණෙය්‍ය', 'ණෙය්‍යො කත්තිකාදීහි.'],
        'ālu': ['ආලු', 'ආලු තබ්බහුලෙ.'], 'la': ['ල', 'තන්නිස්සිතත්ථෙ ලො.'], 'maya': ['මය', 'තප්පකතිවචනෙ මයො.'], 'ma': ['ම', 'සඞ්ඛ්‍යාපූරණෙ මො.'], 'tha': ['ථ', 'චතුච්ඡෙහි ථඨා.'], 'ṭha': ['ඨ', 'චතුච්ඡෙහි ථඨා.'], 'tiya': ['තිය', 'ද්විතීහි තියො.'], 'dhā': ['ධා', 'විභාගෙ ධා ච.'], 'thā': ['ථා', 'සබ්බනාමෙහි පකාරවචනෙ තු ථා.'], 'kkhattuṃ': ['ක්ඛත්තුං', 'එකාදිතො සකිස්ස ක්ඛත්තුං.'],
        'to': ['තො', 'ක්වචි තො පඤ්චම්‍යත්ථෙ.'], 'tra': ['ත්‍ර', 'ත්‍රථ සත්තමියා සබ්බනාමෙහි.'], 'ttha': ['ථ', 'ත්‍රථ සත්තමියා සබ්බනාමෙහි.'], 'dā': ['දා', 'කිංසබ්බඤ්ඤෙකයකුහි දා දාචනං.'], 'inī': ['ඉනී', 'පතිභික්ඛුරාජීකාරන්තෙහි ඉනී.'], 'ā': ['ආ', 'ඉත්ථියමතො ආප්පච්චයො.'], '*ī': ['ඊ', 'ණව ණික ණෙය්‍ය ණන්තුහි. / නදාදිතො වා ඊ.'], 'ikā': ['ක + ආ', 'ඉත්ථියමතො ආප්පච්චයො.']
    };
    const SAMASA = [[/abyayībhāva/, 'අබ්‍යයීභාව', 'උපසග්ගනිපාතපුබ්බකො අබ්‍යයීභාවො.'], [/bahubbīhi/, 'බහුබ්බීහි', 'අඤ්ඤපදත්ථෙසු බහුබ්බීහි.'], [/digu/, 'දිගු', 'සඞ්ඛ්‍යාපුබ්බො දිගු.'], [/dvanda/, 'ද්වන්ද්ව', 'නාමානං සමුච්චයො ද්වන්දො.'], [/kammadhāraya/, 'කම්මධාරය', 'ද්විපදෙ තුල්‍යාධිකරණෙ කම්මධාරයො.'], [/tappurisa/, 'තප්පුරිස', 'අමාදයො පරපදෙහි.']];
    const TAPP = { dutiyā: 'දුතියා', tatiyā: 'තතියා', catutthī: 'චතුත්ථී', pañcamī: 'පඤ්චමී', chaṭṭhī: 'ඡට්ඨී', sattamī: 'සත්තමී', alutta: 'අලුත්ත', 'tuṃpaccaya': 'තුංපච්චය' };
    function samasaName(t) {
        return t.split('>').map(x => { const s = SAMASA.find(y => y[0].test(x)); const pre = x.trim().split(' ').map(y => TAPP[y]).filter(Boolean).join(' '); return (pre ? pre + ' ' : '') + (s ? s[1] : x.trim()); }).join(' → ');
    }
    const cleanPali = s => s.replace(/<[^>]+>/g, '').replace(/[^a-zāīūṅñṭḍṇḷṃ+>√()*[\] \-]/g, '');
    const siPart = s => s.replace(/[a-zāīūṅñṭḍṇḷṃ]+/g, x => S(x));

    /* ---------- රූපසිද්ධියේ කිබ්බිධානකණ්ඩය අනුව ප්‍රත්‍යය (data/7_kitaka/08_rupa_kita_index.js) ----------
       පොතේ පදය ඇති සූත්‍රයට අදාළ ප්‍රත්‍යය විධි සූත්‍රය: [සිට, දක්වා, ප්‍රත්‍යය, විධි සූත්‍රය]; ත / තබ්බ / මාන / අන්ත ආදියට KITA වගුවම නිවැරදිය */
    const GOV = [[561, 564, 'ණ', 561], [565, 566, 'අ', 565], [567, 567, 'ඉ', 567], [574, 574, 'රත්ථු', 574], [575, 575, 'රිතු', 575], [576, 576, 'රාතු', 576], [577, 579, 'ණ', 577], [580, 583, 'ණ', 580], [584, 588, 'ක්වි', 584], [589, 589, 'රම්ම', 589], [592, 592, 'රූ', 592], [593, 593, 'රූ', 593], [594, 594, 'ණුක', 594], [598, 598, 'ඉ', 598], [601, 601, 'රිරිය', 601], [602, 602, 'ඉන', 602], [603, 603, 'ඉන', 603], [604, 604, 'ඛ', 604], [679, 679, 'ඉ', 679]];
    function bookKita(r) {
        const x = (root.RupaKita || {})[r.lemma]; if (!x || !Object.prototype.hasOwnProperty.call(root.RupaKita, r.lemma) || r.ctype || r.deriv === 'taddhita') return null;
        let g = GOV.find(y => x.n >= y[0] && x.n <= y[1]);
        if (x.n >= 568 && x.n <= 573) g = [0, 0, /(aka|ika|ikā)$/.test(r.lemma) ? 'ණ්වු' : /tar$/.test(r.lemma) ? 'තු' : /āvī$/.test(r.lemma) ? 'ආවී' : /[aā]$/.test(r.lemma) ? 'අ' : '', 568];
        if (x.n === 589 && !/ma$/.test(r.lemma)) g = null;
        if (x.n === 591 || x.n === 596 || x.n === 597) g = [0, 0, 'යු', x.n];
        return { x, p: g && g[2], gov: g && g[3] };
    }
    // පොත උපුටා දක්වන කෙටි සූත්‍ර නම → සම්පූර්ණ සූත්‍රය
    let QN = null;
    function quoted(q) {
        sutta(1); if (!QN) QN = Object.keys(NUMS).map(n => [NUMS[n].replace(/[^\u0d80-\u0dff]/g, ''), +n]);
        const k = q.replace(/[^\u0d80-\u0dff]/g, '').replace(/[ූාී්]$/, ''); if (k.length < 4) return '';
        const l = QN.filter(x => x[0].startsWith(k)); return l.length ? sutta(l.sort((a, b) => (b[1] >= 545) - (a[1] >= 545) || a[1] - b[1])[0][1]) : '';
    }
    // ධාතුවේ අවසාන ස්වරය වෘද්ධි වූ රූපය (සංයෝගයකට පෙර නම් නැත); මහාප්‍රාණ අකුරු තනි ව්‍යඤ්ජනයක් ලෙස
    const vuddhiOf = b => { const c = b.replace(/([kgcjṭḍtdpb])h/g, (m, x) => x.toUpperCase()), m = c.match(/[aiu](?=[^aāiīuūeo]?$)/); if (!m) return ''; return (c.slice(0, m.index) + { a: 'ā', i: 'e', u: 'o' }[m[0]] + c.slice(m.index + 1)).replace(/[KGCJṬḌTDPB]/g, x => x.toLowerCase() + 'h'); };
    const vudOf = (b, w) => { const v = vuddhiOf(b); return !!v && w.includes(v.replace(/[^aāiīuūeo]*$/, '')); };
    /* ---------- සමාස හා තද්ධිත: රූපසිද්ධිය අනුව (data/5_taddhita/08_rupa_tasa_index.js) ---------- */
    // පොතේ සම්පූර්ණ සාධනය ඇති පද: නාමසඤ්ඤාව දක්වා ප්‍රකෘති පියවර එසේම
    let BSTEM = null;
    function bookStem(lemma) {
        if (!BSTEM) {
            BSTEM = new Map(); const nama = x => /^තද්ධිතසමාසකිතකා/.test(x.rule || '');
            Object.keys(DB).filter(k => /samasa|taddhita|07b_kitaka/.test(k)).forEach(k => (DB[k] || []).forEach(it => [...(it.examples || []).map(e => [e.word, e.steps]), [it.word, it.stem_steps]].forEach(([w, ss]) => {
                if (!w || !Array.isArray(ss) || it.vidhi) return; const i = ss.findIndex(nama); if (i < 1) return; const key = toRoman(String(ss[i].formula).replace(/[^\u0d80-\u0dff\u200d]/g, ''));
                if (key && !BSTEM.has(key)) BSTEM.set(key, { steps: ss.slice(0, i + 1).map(x => st(x.formula, x.rule, x.note)), n: /sadhana/.test(k) ? 0 : it.sutta_number, kind: /samasa/.test(k) ? 'samasa' : /taddhita/.test(k) ? 'taddhita' : 'kitaka', word: String(w).replace(/<[^>]*>/g, ''), level: it.arranged ? 'naya' : 'book', type: it.arranged && /samasa/.test(k) ? String(it.sub_khanda_name || '').replace(' පද සාධනය', '') : '', aby: k === '01b_samasa_abyayibhava_sadhana' });
            })));
        }
        return BSTEM.get(lemma) || null;
    }
    const tasa = (k, l) => { const x = (root.RupaTasa || {})[k]; return x && Object.prototype.hasOwnProperty.call(x, l) ? x[l] : null; };
    // සමාස වර්ගය පොතේ සූත්‍ර පරාසයෙන්
    const SGOV = [[330, 338, 0, 330], [339, 347, 5, 339], [348, 350, 2, 348], [351, 351, 4, 351], [352, 356, 1, 352], [357, 360, 3, 357]];
    // තද්ධිත: ආදේශ / වෘද්ධි ආදී සූත්‍ර → ප්‍රත්‍යය විධි සූත්‍රය
    const TGOV = n => (n <= 365 ? 361 : n === 369 || n === 370 ? 368 : n === 375 ? 374 : n === 377 ? 376 : n === 386 ? 385 : n >= 391 && n <= 397 ? 390 : n === 404 ? 403 : n === 408 ? 407 : n === 410 ? 409 : n);
    const TPAC = { 366: x => (/āyana$/.test(x) ? 'ණායන' : 'ණාන'), 367: () => 'ණෙය්‍ය', 368: x => (/i$/.test(x) ? 'ණි' : 'ණ්‍ය'), 371: () => 'ණව', 372: () => 'ණෙර', 382: () => 'ආයිතත්ත', 389: () => 'කණ්', 401: () => 'ර', 406: () => 'ම', 412: () => 'ඊ', 422: () => 'ථං' };
    // "වුත්තට්ඨානමප්පයොගො": සමාසයෙන්ම අර්ථය කියැවෙන බැවින් නොයෙදෙන පද පමණක් කැපීම (හිරඤ්ඤඤ්ච → හිරඤ්ඤං ~ච~)
    const VLOPA = new Set('ච සො තං සා යස්ස යෙන සොයං අස්ස එතස්ස යො වත්තති විජ්ජතෙ විජ්ජන්ති එත්ථ එතෙසං තෙ අයං අට්ඨඞ්ගසමන්නාගතො ජනෙන සද්ධිං ඉති එව විය සමාහටානි සමාහටා අත්ථාය අප්පාවසිට්ඨතාය නීචට්ඨෙන රට්ඨසාමිනා අත්තනා සොළස විධං'.split(' '));
    const paren = f => f.replace(/~ ~/g, ' ').replace(/~[^~]+~/g, x => `(${x})`);
    // සන්ධි පියවර පොතේ සමාස සාධනවල ආකාරයට:  හත්ථ්[ඊ → ඉ] + පද  →  හත්ථ් + ඊ→ඉ + පද ;  මහ + [බ → බ්බ]ල  →  මහ + බ්→බ්බ් + අල
    function bookSubst(f) {
        return !/\[[^\]]*→/.test(f) ? f : f.replace(/(\S?)\[([^\]→]+) → ([^\]]+)\] ?([^\s+]*)/g, (m, pre, a, b, rest) => {
            let x = toRoman(a), y = toRoman(b), r = toRoman(rest); const v = x.length > 1 && isV(x.slice(-1)) && x.slice(-1) === y.slice(-1) ? x.slice(-1) : '';
            if (v) { x = x.slice(0, -1); y = y.slice(0, -1); r = v + r; }
            else if (!isV(x.slice(-1)) && x !== 'ṃ' && r.startsWith(x)) r = r.slice(x.length);
            return `${pre ? pre + ' + ' : ''}${S(x)}→${S(y)}${r ? ' + ' + S(r) : ' '}`;
        }).replace(/ +/g, ' ').trim();
    }
    // එක් කිරීම (නයෙ පරං යුත්තෙ) පොතේ සමාස සාධනවල දැක්වෙන්නේ ස්වර ලොපයකින් පසුව පමණි
    function bookJoin(steps) {
        const l = steps.map(x => st(bookSubst(x.formula), x.rule, x.note)), k = l.length - 1, p = l[k - 1];
        if (k > 0 && l[k].rule === R.naye) { if (/~/.test(p.formula)) l[k].formula = l[k].formula.split(' → ')[0]; else l.pop(); }
        return l;
    }
    const UNDBL = x => (/^(kkh|ggh|cch|jjh|ṭṭh|ḍḍh|tth|ddh|pph|bbh)/.test(x) || x[0] === x[1] ? x.slice(1) : x);
    // ආදේශ / ආගම සහිත පොතේ පද: [සාමාජිකයන්, [[පියවර, සූත්‍රය, සටහන], …]]; DPD ගොඩනැගීම වෙනුවට
    const KV = 'ක්වචාදිමජ්ඣුත්තරානං දීඝරස්සා පච්චයෙසු ච.', DVE = 'පරද්වෙභාවො ඨානෙ.', AGAMA = 'ය ව ම ද න ත ර ලා චාගමා.', TESU = 'තෙසු වුද්ධිලොපාගමවිකාරවිපරිතාදෙසා ච.', SAMANTA = 'ක්වචි සමාසන්තගතානමකාරන්තො.', PUMA = 'කම්මධාරයසඤ්ඤෙ ච. ඉත්ථියං භාසිතපුමිත්ථී පුමාව චෙ.', NASSA = 'අත්තං නස්ස තප්පුරිසෙ. (යොගවිභාගෙන)';
    const SPECIAL = {
        sappurisa: ['සන්ත + පුරිස', ['සන්ත→ස + පුරිස', 'සන්තසද්දස්ස සො භෙ බො චන්තෙ.', '(චසද්දෙන)'], ['ස + ප්→ප්ප් + උරිස', DVE]],
        kāpuppha: ['කු + පුප්ඵ', ['කු→කා + පුප්ඵ', 'කාප්පත්ථෙසු ච.']],
        brāhmaṇadārikā: ['බ්‍රාහ්මණී + දාරිකා', ['බ්‍රාහ්මණී→බ්‍රාහ්මණ (පුමාව)', PUMA]], nāgamāṇavikā: ['නාගී + මාණවිකා', ['නාගී→නාග (පුමාව)', PUMA]],
        asubhasaññā: ['අසුභ + සඤ්ඤා'], anattasaññā: ['අනත්ත + සඤ්ඤා'], samaṇapaduma: ['සමණ + පදුම'],
        catuddisa: ['චතු + දිසා', ['චතු + ද්→ද්ද් + ඉසා', DVE], ['චතුද්දිස් + ආ→අ', 'සරො රස්සො නපුංසකෙ.']],
        saḷāyatana: ['ඡ + ආයතන', ['ඡ→ස + ආයතන', 'ස ඡස්ස වා.'], ['ස + (ළ) + ආයතන', AGAMA]],
        chaḷabhiñña: ['ඡ + අභිඤ්ඤා', ['ඡ + (ළ) + අභිඤ්ඤා', AGAMA], ['ඡළභිඤ්ඤ් + ආ→අ', KV]],
        tevijja: ['ති + විජ්ජා', ['ත් + ඉ→එ + විජ්ජා', TESU], ['තෙවිජ්ජ් + ආ→අ', KV]],
        sugandha: ['සු + ගන්ධ'], susīla: ['සු + සීල'], duggandha: ['දු + ගන්ධ', ['දු + ග්→ග්ග් + අන්ධ', DVE]], dussīla: ['දු + සීල', ['දු + ස්→ස්ස් + ඊල', DVE]], amanussa: ['න + මනුස්ස', ['න→අ + මනුස්ස', 'අත්තං නස්ස තප්පුරිසෙ.']], amanussabhaya: ['අමනුස්ස + භය'], ananta: ['න + අන්ත', ['න→අන් + අන්ත', 'සරෙ අන්.']], mātāpitar: ['මාතා + පිතු'], dummana: ['දු + මන', ['දු + ම්→ම්ම් + අන', DVE]], avuṭṭhika: ['න + වුට්ඨි', ['න→අ + වුට්ඨි', NASSA], ['අවුට්ඨි + ක', SAMANTA]], rattindiva: ['රත්ති + දිවා', ['රත්ති + (ං) + දිවා', 'නිග්ගහීතඤ්ච.'], ['රත්ති + ං→න් + දිවා', 'වග්ගන්තං වා වග්ගෙ.'], ['රත්තින්දිව් + ආ→අ', KV]], dummukha: ['දු + මුඛ', ['දු + ම්→ම්ම් + උඛ', DVE]],
        appaṭipuggala: ['න + පටිපුග්ගල', ['න→අ + පටිපුග්ගල', NASSA], ['අ + ප්→ප්ප් + අටිපුග්ගල', DVE]],
        aputtaka: ['න + පුත්ත', ['න→අ + පුත්ත', NASSA], ['අපුත්ත + ක', SAMANTA]], ahetuka: ['න + හෙතු', ['න→අ + හෙතු', NASSA], ['අහෙතු + ක', SAMANTA]],
        saparivāra: ['සහ + පරිවාර', ['සහ→ස + පරිවාර', TESU]]
    };
    const lopaVig = v => { const ws = v.split(' ').flatMap(x => (x === 'පඤ්ච' ? [x] : /ඤ්ච$/.test(x) ? [x.replace(/ඤ්ච$/, 'ං'), 'ච'] : /මත්ථාය$/.test(x) ? [x.replace(/මත්ථාය$/, 'ං'), 'අත්ථාය'] : /.යෙව$/.test(x) ? [x.replace(/යෙව$/, ''), 'එව'] : x === 'අනිච්චන්ති' ? ['අනිච්චං', 'ඉති'] : x === 'ඉන්දොති' ? ['ඉන්දො', 'ඉති'] : [x])), l = ws.map(x => (VLOPA.has(x) ? `~${x}~` : x)); return l.some(x => x[0] === '~') ? paren(l.join(' ')) : ws.join(' + '); };
    /* ---------- පොතේ නැති සමාස පද: සමාස වර්ගය හා කොටස් ශබ්දකෝෂයෙන්; විග්‍රහය හා පියවර පොතේ නයින් ----------
       නිසැකව සෑදිය නොහැකි නම් v හිස් (විග්‍රහයක් නොකියයි) */
    const pick = (w, ok) => forms(w).filter(x => CORE.pats[IDX[x.i].p] && rebuilds(x, w)).map(x => [CORE.pats[IDX[x.i].p] || '', IDX[x.i].f]).filter(x => ok(x[0])).sort((a, b) => b[1] - a[1])[0];
    const isNoun = p => /^\S+ (masc|nt|fem)$/.test(p);
    const NUMN = { ti: ['tayo', 'tisso', 'tīṇi'], catu: ['cattāro', 'catasso', 'cattāri'], du: ['dve'], dvi: ['dve'], di: ['dve'], cha: ['cha'], pañca: ['pañca'], satta: ['satta'], aṭṭha: ['aṭṭha'], nava: ['nava'], dasa: ['dasa'] };
    const plOf = (w, g) => (/a$/.test(w) ? w.slice(0, -1) + (g === 'nt' ? 'āni' : 'ā') : /ā$/.test(w) ? w + 'yo' : /[iī]$/.test(w) ? w.slice(0, -1) + (g === 'fem' ? 'iyo' : g === 'nt' ? 'īni' : 'ayo') : /u$/.test(w) ? (g === 'fem' ? w + 'yo' : g === 'nt' ? w.slice(0, -1) + 'ūni' : w.slice(0, -1) + 'avo') : '');
    const agree = (a, g) => (/a$/.test(a) ? a.slice(0, -1) + { masc: 'o', nt: 'aṃ', fem: 'ā' }[g] : /[iu]$/.test(a) ? a : '');
    // උපපද: දෙවන කොටස ක්‍රියාවෙන් (කුම්භං කරොති මෙන්)
    const UPAPADA = { kara: 'karoti', 'kāra': 'karoti', 'kārī': 'karoti', 'kāraka': 'karoti', da: 'dadāti', dada: 'dadāti', 'dāyaka': 'dadāti', 'dāyī': 'dadāti', ja: 'jāyati', 'ññū': 'jānāti', 'ñū': 'jānāti', ga: 'gacchati', 'gū': 'gacchati', 'gāmī': 'gacchati', dhara: 'dhāreti', 'dhārī': 'dhāreti', 'ṭṭha': 'tiṭṭhati', 'ṭha': 'tiṭṭhati', 'ṭhāyī': 'tiṭṭhati', 'ṭṭhāyī': 'tiṭṭhati', 'kāma': 'kāmeti', 'vāsī': 'vasati', 'dassī': 'passati', 'dasa': 'passati', 'anupassī': 'anupassati', 'vādī': 'vadati', 'cārī': 'carati', cara: 'carati', 'anusārī': 'anusarati', 'sārī': 'sarati', 'lābhī': 'labhati', 'sevī': 'sevati', 'bhāṇī': 'bhaṇati', 'pāla': 'pāleti', 'ghātaka': 'ghāteti', 'ghātī': 'ghāteti', pa: 'pivati', saya: 'sayati' };
    const TITLE = /^(sutta|vagga|kathā|jātaka|vatthu|bhāva|nipāta|gāma|vaṇṇanā|niddesa|saṃyutta|paṇṇāsaka|rūpa|bhūta|maya)$/;
    function nayaVig(r) {
        const seg = r.ctype.split('>').map(x => x.trim()), outer = seg[seg.length - 1], inner = seg.length > 1 ? seg[seg.length - 2] : '', stem = r.lemma, clean = x => /^[a-zāīūṅñṭḍṇḷṃ]+$/.test(x);
        // දෙවන කොටස විභත්ති ගත් තප්පුරිස (upari + gaṅgāya, patta + jīvikaṃ): විග්‍රහයේ එය මුලට; සමාසයේදී පසුවට (සූ. 64)
        const rv = r.ccon.split(' + ');
        if (/tappurisa$/.test(r.ctype) && !/>|alutta|tuṃ/.test(r.ctype) && rv.length === 2 && /<b>/.test(rv[1]) && !/<b>/.test(rv[0]) && !/^(sa|saha|na|a|an)$/.test(rv[0])) {
            const h = rv[0], c = rv[1].replace(/<\/?b>/g, ''), nip = /^(upari|heṭṭhā|anto|bahi|pure|pacchā|tiro|alaṃ|antarā|uttari|adho|uddhaṃ)$/.test(h), N0 = forms(c).filter(x => x.labels && isNoun(CORE.pats[IDX[x.i].p])).map(x => IDX[x.i].stem + CORE.pats[IDX[x.i].p].split(' ')[0]).find(x => stem.endsWith(x) || stem.endsWith(x.slice(1)));
            const g = { masc: 'masc', fem: 'fem', nt: 'nt' }[r.pos] || 'masc', H = nip ? h : agree(h, g); if (N0 && clean(h) && clean(c) && H) return { v: S(`${c} ${H}`), m: [h, N0], suf: '', rev: true }; }
        const cc = r.ccon.replace(/<\/?b>/g, '').split(' + ').map(x => lastForm(x)), cased = /^\S*<b>/.test(r.ccon), cased2 = !cased && /^\S+ \+ \S*<b>\S+<\/b>$/.test(r.ccon.trim()), line = (r.con.split('\n').find(l => / \+ /.test(l) && !/[√*]/.test(l)) || '');
        let m = line ? cleanPali(line).split(' + ').map(lastForm).filter(Boolean) : [];
        const suf = m.length > 2 && /^(ka|a|ika|ī)$/.test(m[m.length - 1]) ? m.pop() : '';
        const lemOf = w => forms(w).filter(x => x.labels && CORE.pats[IDX[x.i].p]).map(x => IDX[x.i].stem + CORE.pats[IDX[x.i].p].split(' ')[0]).filter(x => stem.endsWith(x) || stem.slice(0, -1).endsWith(x.slice(0, -1))).sort((a, b) => b.length - a.length)[0];
        // බහුවචන ලෙස ශබ්දකෝෂයේ ඇති ද්වන්ද්ව (කුක්කුටසූකරා)
        if (/dvanda/.test(outer) && /ā$/.test(stem) && m.length > 1 && !pick(m[m.length - 1], isNoun) && pick(m[m.length - 1].slice(0, -1) + 'a', isNoun)) { m[m.length - 1] = m[m.length - 1].slice(0, -1) + 'a'; const v = m.map(x => { const p = pick(x, isNoun); return p ? nomOf(x, p[0]) : null; }); return { v: v.every(Boolean) ? S(v.map(x => x + ' ca').join(' ')) : '', m: m.concat('ā'), suf: '' }; }
        // දෙවන කොටසේ විභත්තිය: උපරි + පාසාදස්ස (උපරිපාසාද); සහ + පරිවාරෙන (සපරිවාර)
        if (cased2 && cc.length === 2 && cc.every(clean)) {
            const b = lemOf(cc[1]); if (!b) return null;
            if (/tappurisa/.test(outer)) return { v: S(`${cc[0]} ${cc[1]}`), m: [cc[0], b], suf: '' };
            if (/bahubbīhi/.test(outer) && /^(sa|saha)$/.test(cc[0]) && stem === 'sa' + b) return { v: S(`saha ${cc[1]} yo vattati so`), m: ['saha', b], suf: '', saha: 1 };
        }
        // ප්‍රධාන කොටස් දෙක ccon අනුව (පෙර කොටසේ විභක්තිය ඉවත් කර)
        if (cc.length === 2 && cc.every(clean) && !/dvanda/.test(outer)) {
            const f0 = cased ? forms(cc[0]).filter(x => x.labels && isNoun(CORE.pats[IDX[x.i].p])).map(x => IDX[x.i].stem + CORE.pats[IDX[x.i].p].split(' ')[0]).find(x => stem.startsWith(x.slice(0, -1)) || stem.startsWith(x)) : cc[0];
            const a = m.length === 2 ? m[0] : f0, b = m.length === 2 ? m[1] : cc[1]; if (a && b) m = [a, b];
        }
        if (m[0] === 'dur' || m[0] === 'dus') m[0] = 'du';
        if (m.length < 2 || !m.every(clean) || /abyayībhāva/.test(outer)) return null;
        const res = v => ({ v: v ? S(v) : '', m, suf }), [A, B] = [m[0], m[m.length - 1]], gen = { masc: 'masc', fem: 'fem', nt: 'nt' }[r.pos], bp = gen && pick(B, p => isNoun(p) && p.endsWith(gen)) || pick(B, isNoun);
        const whole2 = m.length === 2 || cc.length === 2, bg = B === 'atta' ? 'masc' : bp ? bp[0].split(' ')[1] : gen || 'masc', nom = (x, p) => x === 'atta' ? 'attā' : (/masc/.test(p) && { atta: 'attā', rāja: 'rājā', brahma: 'brahmā' }[x]) || nomOf(x, p), Bn = /a$/.test(B) || bp || cased && /[īū]$/.test(B) ? nom(B, `x ${bg}`) : null, tag = { masc: 'so', nt: 'taṃ', fem: 'sā' }[bg];
        if (/dvanda/.test(outer)) { const l = m.map(x => { const p = pick(x, isNoun) || pick(x, y => /^\S+ (adj|pp)/.test(y)); return p ? nom(x, isNoun(p[0]) ? p[0] : 'a nt') : null; }); return res(l.every(Boolean) ? l.map(x => x + ' ca').join(' ') : ''); }
        if (/tappurisa/.test(outer) && cased && !/alutta|tuṃ/.test(outer) && whole2 && UPAPADA[B]) return res(`${cc[0]} ${UPAPADA[B]}`);
        if (!Bn || !whole2) return res('');
        const neg = /^(na|a|an)$/.test(cc[0]) && /^a/.test(stem) || /^(na|a|an)$/.test(A), negOk = neg && m.length === 2 && stem.length - B.length <= 2;
        if (neg && !negOk) return res('');
        const an = pick(A, isNoun), aj = pick(A, y => y && !isNoun(y)), adj = A === 'mahā' || A === 'maha' ? { masc: 'mahanto', nt: 'mahantaṃ', fem: 'mahatī' }[bg] : /^(pāpa|kalyāṇa|brahma)$/.test(A) ? agree(A, bg) : /^(paṭicca)$/.test(A) || TITLE.test(B) ? '' : aj && (!an || !/masc|fem/.test(an[0]) || bg === 'masc' && /masc/.test(an[0])) ? agree(A, bg) : '', noun = !adj && an && !TITLE.test(B) && A !== 'paṭicca' ? nom(A, an[0]) : '';
        const pre = A === 'su' ? agree('sundara', bg) : /^(du|dur)$/.test(A) ? agree('duṭṭha', bg) : '';
        const ap = /pp|adj/.test(r.pos) ? 'yassa soyaṃ' : { masc: 'yassa soyaṃ', nt: 'yassa taṃ', fem: 'yassa sā' }[r.pos] || 'yassa soyaṃ';
        if (/bahubbīhi/.test(outer) && NUMN[A]) { const g = bg, p = plOf(B, g), n = NUMN[A]; return res(p ? `${n.length > 1 ? n[{ masc: 0, fem: 1, nt: 2 }[g]] : n[0]} ${p} ${ap}` : ''); }
        if (/bahubbīhi/.test(outer)) return res(neg ? `natthi etassa ${Bn}` : cased && /tappurisa/.test(inner) ? `${cc[0]} ${Bn} ${ap}` : /tappurisa/.test(inner) ? '' : pre ? `${pre} ${Bn} ${ap}` : adj || noun ? `${adj || noun} ${Bn} ${ap}` : '');
        if (/digu/.test(outer) && A === 'eka') return res(`${agree('eka', bg)} ca ${tag} ${Bn} ca`);
        if (/kammadhāraya/.test(outer) && /^(sammā|micchā)$/.test(A)) return res(`${A} ${Bn}`);
        if (/kammadhāraya/.test(outer) && A === 'su' && /^(gata|kata|bhāsita|desita|vutta|bhāvita|danta)$/.test(B)) return res(`suṭṭhu ${Bn}`);
        if (/digu/.test(outer)) { const n = NUMN[A], g = bp ? bp[0].split(' ')[1] : 'nt', p = plOf(B, g); return res(n && p ? `${n.length > 1 ? n[{ masc: 0, fem: 1, nt: 2 }[g]] : n[0]} ${p} samāhaṭā${g === 'nt' ? 'ni' : ''}` : ''); }
        if (/kammadhāraya/.test(outer)) return res(neg ? `na ${Bn}` : pre ? (/^(gata|kata)$/.test(B) ? '' : `${pre} ${Bn}`) : adj ? `${adj} ca ${tag} ${Bn} ca` : noun ? `${noun} eva ${Bn}` : '');
        if (/tappurisa/.test(outer)) return res(cased && !/alutta|tuṃ/.test(outer) ? `${cc[0]} ${Bn}` : neg ? `na ${Bn}` : '');
        return res('');
    }
    /* ---------- nayaVig මගින් විග්‍රහයක් නොසෑදෙන සමාස ----------
       • අබ්‍යය පුබ්බපද (යොනිසො මනසිකාරො): අබ්‍යයයේ විභත්තිය සූ. 282න් ලොප් වේ (420: “… උපායසො, හෙතුසො, ඨානසො, යොනිසො”)
       • අලුත්ත සමාස (පාරං ගතො): 332 “චග්ගහණං පභඞ්කරොති ආදීසු ලොපනිවත්තනත්ථං” — පුබ්බපදයේ විභත්තිය ලොප් නොවේ
       • තුං + කාම (දාතුං කාමො): තුං නිග්ගහීත ලොපය සූ. 54
       • බුද්ධසත: පුබ්බපදය සඞ්ඛ්‍යාවක් නොවන බැවින් දිගු නොවේ; බුද්ධානං සතං
       keep: 'inv' | 'alutta' — පළමු කොටසේ විභත්ති ලොපයක් නොදක්වයි */
    const AVYAYA = new Set('evaṃ nānā tathā anto puna pacchā adho uddhaṃ uccā sayaṃ yebhuyyena antarā kathaṃ bahi idha tatra tattha ubhato divā pure aññathā aññatra saddhiṃ yoniso upari heṭṭhā sadā sabbadā sabbathā saha sakiṃ musā mudhā ajja'.split(' '));
    const ABYLOPA = 'සබ්බාසමාවුසො.', NOLOPA = '(චග්ගහණෙන පුබ්බපදෙ විභත්තිලොපො න හොති)';
    const CLEANW = x => /^[a-zāīūṅñṭḍṇḷṃ]+$/.test(x), PPL = p => /^\S+ (adj|pp|prp|ptp)/.test(p);
    // විභත්ති ගත් පදයේ ප්‍රකෘතිය (අවිචාරස්ස + භූමි = අවිචාරභූමි → අවිචාර); සන්ධිය නියමිත සමාස පදයම සෑදිය යුතුය
    function stemOf(w, B, stem, con) {
        const v0 = (cleanPali(con || '').split(' + ').map(lastForm).slice(-2)[0] || '').slice(-1), same = x => +(x.slice(-1) === v0), okV = x => !/[aiu]ṃ$/.test(w) || /[aā]naṃ$/.test(w) || cls(w.slice(-2, -1)) === cls(x.slice(-1));
        const c = []; for (let i = w.length; i > 1; i--) { const x = w.slice(0, i); if (isV(x.slice(-1))) c.push(x); else ['a', 'ā', 'i', 'ī', 'u', 'ū'].forEach(v => c.push(x + v)); }
        return c.filter(x => x !== w && okV(x) && vibhOf(w, x) && joins(x, B).some(j => j.w === stem)).sort((a, b) => same(b) - same(a) || (stem.startsWith(b) - stem.startsWith(a)) || b.length - a.length)[0] || '';
    }
    function moreVig(r) {
        const type = r.ctype.split('>').pop().trim(), stem = r.lemma, line = r.con.split('\n').find(l => / \+ /.test(l) && !/[√*]/.test(l)) || '';
        if (r.nomore || r.ctype.includes('>') || /iva|viya/.test(r.ccon) || r.pos === 'ind') return null;
        const cl = cleanPali(line).split(' + ').map(x => lastForm(x)).filter(Boolean); let cc = r.ccon.replace(/<\/?b>/g, '').split(' + ').map(x => x.trim());
        if (cc.length !== 2 && !r.ccon && cl.length === 2) cc = cl;
        const g = { masc: 'masc', nt: 'nt', fem: 'fem' }[r.pos], cardA = x => NUMN[x] || /^(eka|dve|te|tayo|vīsa|vīsati|paññāsa|sata|sahassa|diyaḍḍha|aḍḍha|kati)$|(vīsati|tiṃsa|tiṃsā|cattālīsa|paññāsa|saṭṭhi|sattati|asīti|navuti|dasa|sata|sahassa|lakkha|koṭi)$/.test(x);
        // නාමපදයේ පඨමා රූපය; විශේෂණයක් (adj) සඳහා නාමයක් පරපදය නම් අඤ්ඤපදත්ථය විය හැකි බැවින් නොසාදයි
        const nomB = B => { if (B === 'rāja' && (!g || g === 'masc')) return 'rājā'; const n = pick(B, isNoun), a = pick(B, PPL); if (g) { const p = pick(B, p => isNoun(p) && p.endsWith(g)); return p ? nomOf(B, p[0]) : a ? nomOf(B, `x ${g}`) : null; } return !n || a && a[1] >= n[1] ? nomOf(B, 'x masc') : null; };
        // ද්වන්ද්ව බහුවචන පද (ගන්ධබ්බනාගා): කොටස් නාමපද බව නිසැක නම් පමණි
        if (/dvanda/.test(type)) {
            const m = cl[cl.length - 1] === 'ā' ? cl.slice(0, -1) : null; if (!m || m.length < 2 || !m.every(CLEANW)) return null;
            const v = m.map(x => { const p = pick(x, isNoun); return p ? { rāja: 'rājā', atta: 'attā', brahma: 'brahmā', puma: 'pumā', yuva: 'yuvā' }[x] || nomOf(x, p[0]) : null; }); return v.every(Boolean) ? { v: S(v.map(x => x + ' ca').join(' ')), m: m.concat('ā'), suf: '' } : null;
        }
        if (/digu/.test(type)) {
            // බුද්ධසත, දෙවසහස්ස: සඞ්ඛ්‍යාව පරපදයේ
            if (cl.length === 2 && cl.every(CLEANW) && /^(sata|sahassa|satasahassa)$/.test(cl[1]) && !cardA(cl[0]) && cl[0] + cl[1] === stem) {
                const A = cl[0], p = pick(A, isNoun), G = !p ? '' : /a$/.test(A) ? A.slice(0, -1) + 'ānaṃ' : /ā$/.test(A) ? A + 'naṃ' : /[iī]$/.test(A) ? A.slice(0, -1) + 'īnaṃ' : /u$/.test(A) ? A.slice(0, -1) + 'ūnaṃ' : '';
                return G ? { v: S(`${G} ${cl[1].slice(0, -1)}aṃ`), m: cl, suf: '', type: 'chaṭṭhī tappurisa' } : null;
            }
            // අසමාහාර දිගු (349: තිභවා): අට්ඨ ගරුධම්මා
            const t = cl[cl.length - 1]; if (cl.length === 3 && /^(ā|āni)$/.test(t) && NUMN[cl[0]] && CLEANW(cl[1])) { const n = NUMN[cl[0]], pl = plOf(cl[1], t === 'āni' ? 'nt' : 'masc'); return pl ? { v: S(`${n[n.length > 1 && t === 'āni' ? 2 : 0]} ${pl}`), m: cl, suf: '' } : null; }
            return null;
        }
        if (cc.length !== 2 || !cc.every(CLEANW)) return null;
        const [A, B] = cc;
        if (/kammadhāraya/.test(type)) {
            if (A === 'na' && /^a/.test(stem)) { const N = nomB(B); return N ? { v: S(`na ${N}`), m: ['na', B], suf: '' } : null; }
            if (/^(su|du|dur)$/.test(A) && pick(B, p => /^\S+ pp/.test(p))) { const N = nomOf(B, `x ${g || 'masc'}`); return N ? { v: S(`${A === 'su' ? 'suṭṭhu' : 'duṭṭhu'} ${N}`), m: [A === 'su' ? 'su' : 'du', B], suf: '', keep: 'pfx' } : null; }
            if (AVYAYA.has(A)) { const N = nomB(B); return N ? { v: S(`${A} ${N}`), m: [A, B], suf: '', keep: 'inv' } : null; }
            return null;
        }
        if (!/tappurisa/.test(type)) return null;
        if (/tuṃ/.test(type)) return /tuṃ$/.test(A) && /^(kāma|mana)$/.test(B) ? { v: S(`${A} ${nomOf(B, 'x masc')}`), m: [A, B], suf: '', keep: 'inv' } : null;
        const end = UPAPADA[B] && !(g && B === 'kāra') ? UPAPADA[B] : nomB(B); if (!end || /d$/.test(A)) return null;
        if (/alutta/.test(type)) return /<b>/.test(r.ccon) ? { v: S(`${A} ${end}`), m: [A, B], suf: '', keep: AVYAYA.has(A) || /^(ito|tato|kuto|yato|sabbato|ubhato|akuto|tiriyaṃ)$|saṅkhāya$/.test(A) ? 'inv' : 'alutta' } : null;
        if (/<b>/.test(r.ccon) && !/\+.*<b>/.test(r.ccon)) { const a = stemOf(A, B, stem, line); return a ? { v: S(`${A} ${end}`), m: [a, B], suf: '' } : null; }
        return null;
    }
    // විග්‍රහය නිසැක නොවන සමාසයේ පරපදය: එය සමාසයේම පඨමා රූපය බැවින් එහි විභත්තිය නිසැකය (අනිච්ච + සුත්තං)
    function lastNom(r, mem, tail) {
        const ws = mem.split(' + '), L = toRoman(ws[ws.length - 1]), g = { masc: 'masc', nt: 'nt', fem: 'fem' }[r.pos], p = pick(L, isNoun), G = g && (!p || pick(L, q => isNoun(q) && q.endsWith(g))) ? g : p ? p[0].split(' ')[1] : g || 'masc';
        const N = tail === 'aṃ' ? null : tail ? plOf(L, tail === 'āni' ? 'nt' : 'masc') : /^[āīūiu]$/.test(L.slice(-1)) || /a$/.test(L) ? nomOf(L, `x ${G}`) : null;
        return ws.length > 1 && N && L.length > 1 ? ws.slice(0, -1).concat(S(N)).join(' + ') : '';
    }
    /* ---------- "තෙසං විභත්තියො ලොපා ච": ලොප් වන විභත්තිය කපා පෙන්වීම (වසිට්ඨ~ස්ස~ + ණ, ජිතා~නි~ + ඉන්ද්‍රියා~නි~) ----------
       ඉන්පසු "පකති චස්ස සරන්තස්ස" — ප්‍රකෘතිය පමණක් (ජිත + ඉන්ද්‍රිය). දත්ත ගොනුවලට: tools/vibhatti_lopa.js */
    const INVAR = new Set('na natthi saha pacchā pure upari heṭṭhā duṭṭhu anto sayaṃ su du evaṃ alaṃ samaṃ puratthā eva iti ca viya iva vā ā adhi ati'.split(' '));
    const NUMV = { dve: 'dvi', tayo: 'ti', tisso: 'ti', 'tīṇi': 'ti', 'tiṇi': 'ti', 'cattāro': 'catu', catasso: 'catu', 'cattāri': 'catu', 'gāvo': 'go' }, NUM5 = /^(pañca|cha|satta|aṭṭha|nava|dasa|aṭṭhārasa|kati)$/;
    // පදය (roman) + ප්‍රකෘතිය → ලොප් වන විභත්තිය; '' = විභත්තියක් නොපෙනේ, null = මේ ප්‍රකෘතියේ රූපයක් නොවේ
    const VIBH = /^(ssa|ssā|ya|yā|yaṃ|āya|naṃ|nnaṃ|ṇṇaṃ|no|nā|na|hi|bhi|su|smā|smiṃ|mhā|mhi|to|so|sā|ni|yo|vo|ssaṃ|sānaṃ|saṃ)$/;
    function vibhOf(w, m) {
        if (NUMV[w]) return NUMV[w] === m || NUMV[w] === 'dvi' && /^(du|di|dvi)$/.test(m) ? 'yo' : null;
        const X = { 'rañño rāja': 'sa', 'raññā rāja': 'nā', 'gunnaṃ go': 'naṃ', 'attānaṃ atta': 'aṃ', 'tassa tad': 'ssa', 'pure pura': 'e', 'pitu pitu': 'sa', 'yamo yama': 'o' }[w + ' ' + m]; if (X) return X;
        if (INVAR.has(w) && w === m) return '';
        if (w === m && (/.tuṃ$/.test(w) || /[dr]$/.test(w))) return '';
        if (w === m) return NUM5.test(m) ? 'yo' : 'si';
        if (/u$/.test(m)) { const b = m.slice(0, -1); if (w === b + 'ā' || /ntu$/.test(m) && w === m.slice(0, -4) + 'ā') return 'si'; if (w === b + 'āro' || w === b + 'aro' || w === b + 'avo') return 'yo'; if (w === b + 'ārā' || w === b + 'arā') return 'nā'; if (w === b + 'āraṃ' || w === b + 'araṃ') return 'aṃ'; }
        if (w === m + 'ṃ') return 'aṃ';
        if (/as$/.test(m) && w === m.slice(0, -2) + 'o') return 'si';
        if (/[vm]ant$/.test(m) && w === m.slice(0, -3) + 'ā' || /[^a]ar$/.test(m) && w === m.slice(0, -2) + 'ā') return 'si';
        if (w.startsWith(m)) { const e = w.slice(m.length); return VIBH.test(e) ? e : null; }
        const v = m.slice(-1), b = m.slice(0, -1); if (!isV(v) || b.length < 1 || !w.startsWith(b)) return null;
        const e = w.slice(b.length), c = phones(e)[0] || ''; if (!isV(c)) return null;
        const rest = e.slice(c.length);
        if (rest === 'ṃ') return 'aṃ';
        if (rest && e !== 'āya' && (cls(c) === cls(v) || c === 'e' && /^(hi|su|bhi)$/.test(rest))) return VIBH.test(rest) ? rest : null;
        return /^(o|ā|e|ena|āya|ato|ū|ī|i|u)$/.test(e) ? (e === 'ū' || e === 'ī' && v === 'i' ? 'yo' : e) : null;
    }
    const TV = /තෙසං විභත්තියො ලොපා ච[.,]?/, PK = /\s*පකති චස්ස සරන්තස්ස\.?/;
    // opt.vig: විග්‍රහය නිසැකය (පදයේ රූපය ප්‍රකෘතියම වුවත් සි ලොප් වේ: න ගති → න + ගති~සි~); opt.skip(k, n): විභත්ති ලොපයක් නොදක්වන කොටස්
    function lopaSteps(steps, opt) {
        const out = [], O = opt || {};
        steps.forEach((x, i) => {
            const rule = String(x.rule || ''), p = out[out.length - 1], nx = steps[i + 1];
            // විග්‍රහයක් නැත්නම් (පෙර පියවර ප්‍රකෘතියම නම්) ලොප් වන විභත්තිය නොදනී: අනුමානයෙන් නොයොදයි
            if (!TV.test(rule) || !p || !O.vig && p.formula === x.formula && !/~/.test(x.formula)) { out.push(x); return; }
            if (/~/.test(x.formula)) { out.push(Object.assign({}, x, { formula: x.formula.replace(/~ො~/g, '~ඔ~') })); return; }
            // විභත්ති ලොපය ඊළඟ පියවරේ නම් මෙහි සූත්‍රය අදාළ නැත (දෙවානං + රාජා)
            if (nx && TV.test(nx.rule || '') && x.formula !== nx.formula && x.formula.replace(/ \+ /g, ' ') === String(p.formula).replace(/ \+ /g, ' ') && PK.test(rule)) { out.push(Object.assign({}, x, { rule: rule.replace(TV, '').replace(PK, '').replace(/\s+/g, ' ').trim() })); return; }
            const src = nx && TV.test(rule) && /^\S+ \S+$/.test(x.formula) && x.formula === steps[0].formula ? null : x.formula; if (src === null && !PK.test(nx.rule || '')) { out.push(x); return; }
            const ws = String(p.formula).replace(/\(?~[^~]*~\)?/g, ' ').replace(/[()]/g, ' ').split(/[\s+]+/).filter(Boolean).map(toRoman).flatMap(y => (/miva$/.test(y) ? [y.replace(/miva$/, 'ṃ')] : y.startsWith('dasab') ? ['dasa', y.slice(4)] : [y])), ms = (src === null ? nx.formula : src).replace(/\((අං|ඔ)\)/g, '').replace(/\[(\S+) → (\S+)\]/g, '$2').split(' + ');
            const sam = /සමාසො|ද්වන්දො/.test(rule + (p.rule || '')) && !/විග්ගහො/.test(p.rule || ''), wsAll = String(p.formula).replace(/[()~]/g, ' ').split(/[\s+]+/).filter(Boolean).map(toRoman);
            let at = 0; const wd = []; const got = ms.map((m, k) => { const r = toRoman(m); if (k && !sam && !(ws[k] && vibhOf(ws[k], r) === 'ni')) return ''; for (let j = at; j < ws.length; j++) { const e = vibhOf(ws[j], r); if (e !== null) { at = j + 1; wd[k] = ws[j]; return e; } } const z = sam && !INVAR.has(r) ? wsAll.map(y => vibhOf(y, r)).find(Boolean) : ''; return z || ''; });
            // සමාන රූප (හත්ථී ච ගාවො ච): අනෙක් පදය බහුවචන නම් යො
            const pl = !/ච (සො|සා|තං)/.test(p.formula) && got.some(e => /^(ā|yo|ni)$/.test(e)); let n = 0;
            const f = ms.map((m, k) => { const e = O.skip && O.skip(k, ms.length) ? '' : got[k] === 'si' && pl ? 'yo' : got[k]; if (!e) return m; n++;
                // ජිතානි → ජිතා~නි~ , බුද්ධෙහි → බුද්ධෙ~හි~ : ස්වරයේ වෙනස "පකති චස්ස සරන්තස්ස" දක්වා පෙනේ
                const w = wd[k] || '', r = toRoman(m), x = !NUMV[w] && w.endsWith(e) ? w.slice(0, -e.length) : ''; return `${/^(ni|hi|bhi|su|naṃ|yo)$/.test(e) && x && x !== r && isV(x.slice(-1)) && x.slice(0, -1) === r.slice(0, -1) ? S(x) : m}~${S(e)}~`; }).join(' + ');
            if (!n) { out.push(x); return; }
            const pk = PK.test(rule), y = Object.assign({}, x, { formula: f });
            // සමාසය: ප්‍රකෘති පියවර වෙනම; තද්ධිත / අබ්‍යයීභාව වල ඊළඟ පියවරේ ප්‍රකෘතිය පෙනේ
            if (pk && sam && src !== null) { y.rule = rule.replace(PK, '').replace(/ලොපා ච[,.]?/, 'ලොපා ච.').replace(/\s+/g, ' ').trim(); out.push(y); out.push(st(ms.join(' + '), 'පකති චස්ස සරන්තස්ස.')); }
            else out.push(y);
        });
        return out;
    }
    /* ---------- පද මාරු වීම (පුබ්බනිපාත / පරනිපාත) ----------
       • අබ්‍යයීභාව (පාසාදස්ස උපරි → උපරිපාසාදං): 330 ටීකා “උපසග්ගනිපාතානමෙව පුබ්බනිපාතො”
       • තප්පුරිස (ගඞ්ගාය උපරි → උපරිගඞ්ගං): 351 “තදනුපරොධෙනාති වුත්තත්තා … අමාදිවිභත්‍යන්තං පුබ්බපදං පරං සම්භවති” */
    const swapF = (a, b) => `${a} ⇄ ${b} → ${b} + ${a}`, ABYR = 'උපසග්ගනිපාතපුබ්බකො අබ්‍යයීභාවො. නාමානං සමාසො යුත්තත්ථො.', ABYN = '(උපසග්ගනිපාතානමෙව පුබ්බනිපාතො)', TAPN = '(අමාදිවිභත්‍යන්තං පුබ්බපදං පරං සම්භවති)';
    const swapSteps = steps => steps.map((x, i) => {
        const m = String(x.formula || '').match(/^(\S+) \+ (\S+)$/), p = i && String(steps[i - 1].formula).replace(/ \+ \(~[^~]*~\)/g, '').replace(/~[^~]*~/g, '');
        return m && /^උපසග්ගනිපාතපුබ්බකො අබ්‍යයීභාවො/.test(x.rule || '') && p === `${m[2]} + ${m[1]}` ? Object.assign({}, x, { formula: swapF(m[2], m[1]), rule: `${x.rule} ${ABYN}` }) : x;
    });
    // නිපාතය මුල් කරගත් පද: …අං රූපය අබ්‍යයීභාවයයි (338: අන්තොපාසාදං, බහිනගරං, උපරිපාසාදං, හෙට්ඨාමඤ්චං, පුරෙභත්තං, පච්ඡාභත්තං)
    const NIPA = /^(upari|heṭṭhā|anto|bahi|pure|pacchā|tiro)(?=.{3})/, B338 = 'පාසාදස්ස අන්තො අන්තොපාසාදං, අන්තොනගරං, අන්තොවස්සං, නගරස්ස බහි බහිනගරං, පාසාදස්ස උපරි උපරිපාසාදං, උපරිමඤ්චං, මඤ්චස්ස හෙට්ඨා හෙට්ඨාමඤ්චං, හෙට්ඨාපාසාදං, භත්තස්ස පුරෙ පුරෙභත්තං, එවං පච්ඡාභත්තං.';
    // යථා + …: “කමං අනතික්කමිත්වා යථාක්කමං” නයින් (330, 336)
    const abyaEnd = b => { const fin = S(b), hal = S(b.slice(0, -1)); return [st(fin, R.nama)].concat(COMMON4.slice(1).map(y => st(fin, y)), [[`${fin} + සියො`, 'ලිඞ්ගත්ථෙ පඨමා.'], [`${fin} + සි`, 'එකම්හි වත්තබ්බෙ එකවචනං.'], [`${fin} + සි→අං`, 'අං විභත්තීනමකාරන්තා අබ්‍යයීභාවා.'], [`${hal} - අ + අං`, R.viyoj], [`${hal} - ~අ~ + අං`, R.saralopo], [`${hal} + අං`, R.naye]].map(y => st(...y))); };
    function yathaAby(r) {
        const m = cleanPali(r.con.split('\n')[0]).match(/^yathā \+ ([a-zāīūṅñṭḍṇḷṃ]+a) \+ aṃ$/); if (!m || r.ctype !== 'abyayībhāva' || !/[^aāiīuūeo]aṃ$/.test(r.lemma)) return null;
        const X = m[1], base = r.lemma.slice(0, -1), j = joins('yathā', X).find(y => y.w === base); if ('yathā' + X !== base && !j || !pick(X, p => /^a /.test(p))) return null;
        const A = S(X + 'ṃ'), x = S(X), C = 'අනතික්කමිත්වා', vig = `${A} ${C}`;
        const steps = [st(vig, R.jina), st(`${A} + ${C}`, 'අඤ්ඤපදෙන විග්ගහො (අස්ස සමාසස්ස).'), st(`${x}~අං~ + ${C}`, R.vibhlopa), st(`${x} + යථා + (~${C}~)`, R.vutt), st(swapF(x, 'යථා'), ABYR, ABYN)].concat(j && j.rules.length ? bookJoin(j.steps) : [], abyaEnd(base));
        return { kind: 'samasa', title: 'සමාස සාධනය — අබ්‍යයීභාව', vig, steps, final: S(r.lemma), level: 'naya', vigSanna: 3, gen: true, type: 'අබ්‍යයීභාව', books: [], abya: true };
    }
    function abyaya(r, w) {
        const ya = yathaAby(r); if (ya) return ya;
        const m = w && /[^aāiīuūeo]aṃ$/.test(w) && (r.lemma === w || r.lemma + 'ṃ' === w) && w.match(NIPA), inBook = !!m && B338.split(/[\s,.]+/).includes(S(w)); if (!m || !inBook && !/tappurisa|abyay/.test(r.ctype)) return null;
        const h = m[1], x = lastForm(cleanPali(r.ccon.replace(/<\/?b>/g, '')).split(' + ').pop()), b0 = w.slice(h.length, -1), cased = /\+ \S*<b>/.test(r.ccon), noun = [b0, UNDBL(b0)].find(y => pick(y, isNoun)); if (!noun) return null;
        const gen = cased && /^chaṭṭhī/.test(r.ctype) ? x : noun + 'ssa', j = noun === b0 ? null : joins(h, noun).find(y => y.w === h + b0); if (h + b0 !== h + noun && !j || !/(ssa|naṃ)$/.test(gen)) return null;
        const H = S(h), N = S(noun), fin = S(w.slice(0, -1)), hal = S(w.slice(0, -2));
        const steps = lopaSteps([st(`${S(gen)} ${H}`, R.jina), st(`${S(gen)} + ${H}`, 'සකපදෙන විග්ගහො.'), st(`${N} + ${H}`, R.vibhlopa)]).concat(
            [st(swapF(N, H), ABYR, ABYN)], j ? bookJoin(j.steps) : [], [st(fin, R.nama)], COMMON4.slice(1).map(y => st(fin, y)),
            [[`${fin} + සියො`, 'ලිඞ්ගත්ථෙ පඨමා.'], [`${fin} + සි`, 'එකම්හි වත්තබ්බෙ එකවචනං.'], [`${fin} + සි→අං`, 'අං විභත්තීනමකාරන්තා අබ්‍යයීභාවා.'], [`${hal} - අ + අං`, R.viyoj], [`${hal} - ~අ~ + අං`, R.saralopo], [`${hal} + අං`, R.naye]].map(y => st(...y)));
        return { kind: 'samasa', title: 'සමාස සාධනය — අබ්‍යයීභාව', vig: `${S(gen)} ${H}`, steps, final: S(w), level: 'naya', vigSanna: inBook ? 0 : 2, type: 'අබ්‍යයීභාව', books: inBook ? [{ n: 338, w: S(w), t: B338 }] : [], abya: true };
    }
    /* ---------- තද්ධිත: ප්‍රකෘතිය, ප්‍රත්‍යය හා විග්‍රහය පොත අනුව (tools/taddhita_sadhana.txt) ----------
       විග්‍රහය → ප්‍රත්‍යය → වුත්තට්ඨාන → විභත්ති ලොපය → (වියොජනය, ණ ලොපය, වුද්ධිය, ස්වර ලොපය, එක් කිරීම) → නාම */
    function bookTaddhita(r, bt) {
        const o = bt[0], stem = r.lemma, [B, P] = o.b.split(' + '), base = toRoman(B), nt = /න්තු$/.test(P), fin = S(nt ? stem + 'u' : stem), rule = o.r || sutta(TGOV(o.n)), ws = o.v.split(' ');
        const hit = x => { const w = toRoman(x); return vibhOf(w, base) !== null || base === 'dvi' && w === 'dvidhā' || w.replace(/[ṃoā]$/, '') === base.replace(/a$/, '') || base === 'ehipassa' && /^(ehi|passa)$/.test(w); };
        const steps = [st(o.v, R.jina), st(`${o.v} + ${P}`, rule), st(`${ws.map(x => (hit(x) ? x : `~${x}~`)).join(' ').replace(/~ ~/g, ' ')} + ${P}`, R.vutt), st(`${B} + ${P}`, R.vibhlopa)];
        if (o.x) o.x.forEach(x => steps.push(st(...x)));
        else {
            const na = /^ණ/.test(P), sx = toRoman(P === 'කණ්' ? 'ක' : P === 'ණ' ? 'අ' : P.replace(/^ණ්(?=‍?ය)/, '').replace(/^ණි/, 'ඉ').replace(/^ණෙ/, 'එ')), X = S(sx), lv = isV(base.slice(-1)) ? base.slice(-1) : '', body = lv ? base.slice(0, -1) : base;
            let cur = base, pre = S(body); const dis = (h, cut) => `${h}${lv ? `-${cut ? `~${S(lv)}~` : S(lv)}` : ''}`;
            if (P === 'කණ්') steps.push(st(`${B} + ක~ණ්~`, 'තෙසං ණො ලොපං.'));
            if (na) {
                const m = body.match(/^([^aāiīuūeo]*)([aiu])(.+)$/), vu = m && { a: 'ā', i: 'e', u: 'o' }[m[2]], vud = vu && stem.startsWith(m[1] + vu + m[3]) ? vu : '', head = v => (vud ? `${m[1] ? S(m[1]) + '-' : ''}${v} ${S(m[3])}` : S(body)), h0 = head(vud && S(m[2]));
                steps.push(st(`${dis(h0)} + ණ්-${X}`, R.viyoj), st(`${dis(h0)} + ~ණ්~-${X}`, 'තෙසං ණො ලොපං.'));
                if (vud) { steps.push(st(`${dis(head(`${S(m[2])}→${S(vud)}`))} + ${X}`, 'වුද්ධාදිසරස්ස වාසංයොගන්තස්ස සණෙ ච. අයුවණ්ණානඤ්චායො වුද්ධී.')); pre = head(S(vud)); cur = m[1] + vud + m[3] + lv; }
            }
            if (/^[aāiīuūeo]/.test(sx) && lv) { if (!na) steps.push(st(`${dis(pre)} + ${X}`, R.viyoj)); steps.push(st(`${dis(pre, 1)} + ${X}`, R.saralopo), st(`${S(cur.slice(0, -1))} + ${X} → ${fin}`, R.naye)); cur = cur.slice(0, -1); }
            if (cur + (nt ? sx.slice(0, -1) : sx) !== stem) steps.bad = 1;
        }
        const bad = steps.bad; steps.push(st(fin, R.nama));
        // අබ්‍යය තද්ධිත (…ක්ඛත්තුං, …ධා, …සො, …ථා)
        if (/^(ක්ඛත්තුං|ධා|සො|ථා)$/.test(P)) steps.push(st(`${fin} + සි`, 'ලිඞ්ගත්ථෙ පඨමා.'), st(`${fin} + ~සි~`, 'සබ්බාසමාවුසොපසග්ගනිපාතාදීහි ච.'));
        return { kind: 'taddhita', title: 'තද්ධිත සාධනය (රූපසිද්ධිය අනුව)', vig: o.v, vigSanna: o.vs || 0, steps: lopaSteps(steps), final: fin, level: 'naya', books: bt, bad };
    }
    function stemSteps(r, w) {
        const ab = abyaya(r, w); if (ab) return [ab];
        // දස්සනත්ථං, අනෙකපරියායෙන, ජීවිතහෙතු: තප්පුරිස / කම්මධාරය ප්‍රකෘතියේ සාධනය (අව්‍යයක් ලෙස යෙදේ)
        if (/ > abyayībhāva$/.test(r.ctype)) {
            const ls = r.con.split('\n'), l = cleanPali(ls[ls.length - 1]).split(' + '), sfx = l.length > 1 && /^(aṃ|ena|e|āya|ā|to)$/.test(l[l.length - 1]), c0 = ls[0].split(' + ');
            const base = !sfx ? r.lemma : ls.length > 1 ? lastForm(l[0]) : r.lemma.replace(/(aṃ|ena|e|āya|ā|to)$/, 'a'), r2 = Object.assign({}, r, { lemma: base, ctype: r.ctype.replace(/ > abyayībhāva$/, ''), con: (sfx ? c0.slice(0, -1) : c0).join(' + '), pos: 'nt' });
            const o = (/^[a-zāīūṅñṭḍṇḷṃ]+$/.test(base) ? stemSteps(r2) : []).filter(s => s.kind === 'samasa' && s.level !== 'dict' && s.steps.length); if (o.length) return o;
        }
        const out = []; let gk = null, gt = null;
        const stem = r.lemma, lines = r.con.split('\n');
        const finalForm = { abs: 1, inf: 1, ger: 1, ind: 1 }[r.pos] ? stem : stem;
        const phon = r.phon ? r.phon.split('\n').map(x => siPart(cleanPali(x.replace(/\(.*?\)/g, '')).trim())).filter(x => x && /[>+]/.test(x)).map(x => x.replace(/>/g, '→')) : [];
        const phonSteps = () => phon.map(x => st(x, '', 'ශබ්ද විපර්යාසය (ශබ්දකෝෂ නිරුක්තියට අනුව)'));

        // උපරිපාසාදෙ, අන්තොපාසාදෙ: නිපාතය මුල් කරගත් පදයෙහි අබ්‍යයීභාව සාධනය …අං රූපයට පමණි (NIPA, 338)
        const whole0 = bookStem(r.suffix === 'tavant' ? stem + 'u' : stem), whole = whole0 && whole0.aby && NIPA.test(stem) && !/aṃ$/.test(w || '') ? null : whole0, bs = r.bs || (r.ctype || whole && whole.kind === 'samasa' ? tasa('S', stem) : null), bt = r.deriv === 'taddhita' ? tasa('T', stem) : null;
        // පොතේ සාධනයම ඇති පද
        if (whole && (whole.kind === 'samasa' ? r.ctype || !r.root && !r.deriv : whole.kind === 'taddhita' ? r.deriv === 'taddhita' : r.root && !TENSE[r.pos] && !r.ctype)) {
            const nm = { samasa: 'සමාස', taddhita: 'තද්ධිත', kitaka: 'කිතක' }[whole.kind], bk = whole.kind === 'kitaka' ? bookKita(r) : null;
            out.push({ kind: whole.kind, title: `${nm} සාධනය (රූපසිද්ධිය)${whole.type || whole.aby ? ` — ${whole.type || 'අබ්‍යයීභාව'}` : r.ctype && whole.kind === 'samasa' && r.ctype !== 'x' && !(bs && bs.length) ? ` — ${samasaName(r.ctype)}` : ''}`, vig: whole.steps[0].formula, steps: whole.steps, final: S(r.suffix === 'tavant' ? stem + 'u' : stem), level: whole.level, ...(whole.type ? { type: whole.type } : {}), books: bk ? [bk.x] : bs || bt || [] });
            if (whole.kind !== 'samasa' || !r.root) return r.pos === 'sandhi' ? out : out;
        }
        // සමාස
        if (r.ctype && !out.length) {
            let nv = bs || r.novig ? null : nayaVig(r), more = null; const r0 = r;
            // විභත්ති ගත් පුබ්බපදය එක් පදයක් ලෙස (සතලක්ඛණානි ධාරෙති → සතලක්ඛණ~නි~ + ධාරී)
            if (nv && nv.v && nv.m.length > 2 && /^\S*<b>/.test(r.ccon) && r.ccon.split(' + ').length === 2 && /tappurisa$/.test(r.ctype)) { const [a, b] = r.ccon.replace(/<\/?b>/g, '').split(' + '), x = CLEANW(a) && CLEANW(b) && stemOf(a, b, stem, r.con.split('\n')[0]); if (x) nv = Object.assign({}, nv, { m: [x, b], suf: '' }); }
            if (!bs && !r.novig && !(nv && nv.v)) { more = moreVig(r); nv = more || nv; }
            if (nv && nv.type) r = Object.assign({}, r, { ctype: nv.type });
            const own = SAMASA.find(y => y[0].test(r.ctype.split('>').pop())) || SAMASA.find(y => y[0].test(r.ctype)), g = bs && !(bs[0].n >= 331 && bs[0].n <= 334) && SGOV.find(y => bs[0].n >= y[0] && bs[0].n <= y[1]), byBook = g && SAMASA[g[2] === 3 && /^\S+ ච (සො|සා|තං|තෙ) /.test(bs[0].v || '') ? 4 : [0, 1, 2, 3, 5, 4][g[2]]];
            let clean = !!nv || !!r.novig;
            const s = byBook || own, steps = [], differ = byBook && own && byBook !== own;
            const vig = bs && bs[0].v || (nv ? nv.v : '');
            const ln = lines.find(l => / \+ /.test(l) && !/[√*]/.test(l)) || lines[0];
            // "න විජ්ජන්ති ආසවා …" → න + ආසව
            const neg = nv ? /^(na|a|an)$/.test(nv.m[0]) && /^a/.test(stem) : /^a/.test(stem) && /[√*]/.test(ln) && (bs && /^න /.test(vig) || /^(na|a|an) /.test(cleanPali(ln))), nx = /^an[aāiīuūeo]/.test(stem) && !(nv && /^n/.test(nv.m[1])), members = neg ? ['na', nx ? stem.slice(2) : stem.slice(1)] : nv ? nv.m.slice() : cleanPali(ln).split(' + ').map(x => lastForm(x)).filter(Boolean).map(x => (stem === 'samaṇabrāhmaṇā' && x === 'samaṇā' ? 'samaṇa' : x));
            const hasLopa = lopaVig(vig).includes('~') && !/(^| )තස්ස අත්ථාය$/.test(vig);
            if (vig && bs && (bs[0].vs || hasLopa || vig.split(' ').length < 3)) steps.push(st(vig, R.jina), st(hasLopa || vig.split(' ').length > 2 ? lopaVig(vig) : vig.split(' ').join(' + '), R.vutt));
            else if (nv && vig) steps.push(st(vig, R.jina), st(hasLopa ? lopaVig(vig) : vig.split(' ').join(' + '), R.vutt));
            else if (vig) { steps.push(st(vig, R.jina)); if (bs && bs[0].v) { const keep = x => /^න$/.test(x) || members.some(m => m.length > 1 && toRoman(x).slice(0, Math.max(1, Math.min(3, m.length - 1))) === m.slice(0, Math.max(1, Math.min(3, m.length - 1)))), ws = vig.split(' '); if (ws.length < 3 || ws.some(x => !keep(x)) && ws.some(keep)) steps.push(st(ws.some(x => !keep(x)) && ws.some(keep) ? paren(ws.map(x => (keep(x) ? x : `~${x}~`)).join(' ')) : ws.join(' + '), R.vutt)); } }
            const name = differ || !own ? s ? s[1] : '' : bs && s === SAMASA[5] && /^\S*[^න]ං \S+ති$/.test(vig) ? (/alutta/.test(r.ctype) ? 'අලුත්ත ' : '') + 'දුතියා තප්පුරිස' : samasaName(bs || nv ? r.ctype.split('>').pop() : r.ctype), sp = bs && SPECIAL[stem];
            // බහුවචන / අව්‍යය ලෙස ශබ්දකෝෂයේ ඇති පද (දෙවමනුස්සා, පච්ඡාභත්තං): ප්‍රකෘතිය දක්වා, ඉන්පසු විභක්ති
            const tail = !sp && members.length > 2 && /^(ā|āni|aṃ)$/.test(members[members.length - 1]) ? members.pop() : '', base = tail ? stem.slice(0, -tail.length) + 'a' : stem;
            const maha = !sp && /^mahā?$/.test(members[0]) && /^mah/.test(stem) && /kammadhāraya|bahubbīhi/.test(r.ctype) && !(bs && bs[0].n < 339);
            if (nv && neg && UNDBL(members[1]) !== nv.m[nv.m.length - 1] && nv.m.length === 2) { if (nv.suf || nv.m[1].slice(0, -1) !== UNDBL(members[1]).slice(0, -1)) clean = false; }
            // ඉත්ථිලිඞ්ග විශේෂණය (සුඛා ච සා වෙදනා ච): ආ යනු ඉත්ථිප්පච්චයයි, විභත්තියක් නොවේ → පුමාව
            const femA = !sp && !maha && !neg && /a$/.test(members[0]) && new RegExp(`^${S(members[0] + '').replace(/$/, 'ා')} ච සා `).test(vig);
            const vw = vig.split(' ').map(toRoman), rev = !sp && !neg && members.length === 2 && (nv ? nv.rev : bs && s === SAMASA[5] && vw.length > 1 && vibhOf(vw[0], members[1]) && vibhOf(vw[0], members[0]) === null && vibhOf(vw[1], members[0]) !== null);
            const mem = rev ? `${S(members[1])} + ${S(members[0])}` : sp ? sp[0] : [maha ? 'mahanta' : femA ? members[0].slice(0, -1) + 'ā' : members[0], ...(neg ? [UNDBL(members[1])] : members.slice(1))].map(S).join(' + ');
            const part = !vig && !bs ? lastNom(r, mem, tail) : '', keep = nv && nv.keep, notes = [name ? `(${name})` : '', keep === 'alutta' ? NOLOPA : ''].filter(Boolean).join(' ');
            if (!vig && !bs) steps.push(st(part || mem, R.jina));
            if (keep === 'inv') steps.push(st(`${S(members[0])}~සි~ + ${vig.split(' ')[1]}`, ABYLOPA, '(අබ්‍යය පදයකි)'));
            steps.push(st(mem, `${s ? s[2] : ''} නාමානං සමාසො යුත්තත්ථො. ${R.vibhlopa}`.trim(), notes));
            if (rev) steps.push(st(swapF(S(members[1]), S(members[0])), 'තදනුපරොධෙන.', TAPN));
            if (femA) steps.push(st(`${S(members[0].slice(0, -1) + 'ā')}→${S(members[0])} (පුමාව)`, PUMA));
            if (sp) sp.slice(1).forEach(x => steps.push(st(...x)));
            else if (nv && nv.saha) steps.push(st(`සහ→ස + ${S(members[1])}`, TESU));
            else if (neg) {
                const m1 = UNDBL(members[1]), bahu = s && s[1] === 'බහුබ්බීහි';
                steps.push(nx ? st(`න→අන් + ${S(m1)}`, 'සරෙ අන්.') : st(`න→අ + ${S(m1)}`, bahu ? NASSA : 'අත්තං නස්ස තප්පුරිසෙ.'));
                if (m1 !== members[1]) { const j = joins('a', m1).find(x => x.w === stem); if (j) bookJoin(j.steps).forEach(x => steps.push(x)); else clean = false; }
                if (nx ? 'an' + m1 !== stem : m1 === members[1] && 'a' + m1 !== stem) clean = false;
            } else {
                const sh = maha && stem.slice(3, 4) !== 'ā' && !isV(phones(members[1])[0] || 'a');
                if (maha) { steps.push(st(`මහන්ත→${sh ? 'මහ' : 'මහා'} + ${members.slice(1).map(S).join(' + ')}`, 'මහතං මහා තුල්‍යාධිකරණෙ පදෙ.', sh ? '(බහුවචනග්ගහණෙන ක්වචි මහාදෙසො)' : '')); members[0] = sh ? 'maha' : 'mahā'; }
                let ok = true, acc = members[0];
                for (let i = 1; i < members.length; i++) {
                    const all = joins(acc, members[i]);
                    const short = x => nv && i === members.length - 1 && (/[āīū]$/.test(x.w) && x.w.slice(0, -1) === base.slice(0, -1) || nv.suf === 'ka' && x.w.slice(0, -1) === base.slice(0, -3) && /ka$/.test(base));
                    const j = all.find(x => base.startsWith(x.w) && (i < members.length - 1 || x.w === base)) || all.find(short) || all.find(x => i < members.length - 1 && base.startsWith(x.w.slice(0, -1)));
                    if (!j) { ok = false; break; }
                    if (j.rules.length) bookJoin(j.steps).forEach(x => { if (x.formula !== steps[steps.length - 1].formula) steps.push(x); });
                    acc = j.w;
                }
                // දීඝජඞ්ඝ, බහුනදික මෙන්: අන්ත ස්වරය හ්‍රස්ව වීම / ක පච්චය
                if (!bs && ok && acc !== base) {
                    if (nv && nv.suf === 'ka' && /ka$/.test(base)) { const x = base.slice(0, -2); if (acc !== x && acc.slice(0, -1) === x.slice(0, -1)) steps.push(st(`${S(acc.slice(0, -1))} + ${S(acc.slice(-1))}→${S(x.slice(-1))}`, KV)); if (acc.slice(0, -1) === x.slice(0, -1)) { steps.push(st(`${S(x)} + ක`, SAMANTA)); acc = base; } }
                    else if (/[āīū]$/.test(acc) && acc.slice(0, -1) === base.slice(0, -1)) { steps.push(st(`${S(acc.slice(0, -1))} + ${S(acc.slice(-1))}→${S(base.slice(-1))}`, KV)); acc = base; }
                }
                if (!ok || acc !== base) {
                    clean = false;
                    const AD = { 340: /^mah/, 346: /^kad/, 347: /^kā/, 350: /a$/, 342: /^pu/, 354: /./, 355: /dhan/, 356: /ka$/, 358: /^(jāni|jāyaṃ|tudaṃ)/ }, ad = bs && AD[bs[0].n] && AD[bs[0].n].test(stem) ? sutta(bs[0].n) : '';
                    if (!ad) phonSteps().forEach(x => steps.push(x));
                    steps.push(st(`${mem} → ${S(base)}`, ad || 'ක්වචි සමාසන්තගතානමකාරන්තො. / සන්ධි විධි', ad ? '' : 'සමාසාන්ත / සන්ධි වෙනස්කම් සහිතව'));
                }
            }
            const fin = S(base).replace(/තර්$/, 'තු'); steps.push(st(fin, R.nama));
            // අබ්‍යයීභාවය: පොතේ උපනගරං මෙන් විභක්ති පියවර ද සමඟ
            const abya = tail === 'aṃ' && s === SAMASA[0], bf = S(base.slice(0, -1));
            if (abya) [...COMMON4.slice(1).map(x => [fin, x]), [`${fin} + සියො`, 'ලිඞ්ගත්ථෙ පඨමා.'], [`${fin} + සි`, 'එකම්හි වත්තබ්බෙ එකවචනං.'], [`${fin} + සි→අං`, 'අං විභත්තීනමකාරන්තා අබ්‍යයීභාවා.'], [`${bf} - අ + අං`, R.viyoj], [`${bf} - ~අ~ + අං`, R.saralopo], [`${bf} + අං`, R.naye]].forEach(x => steps.push(st(...x)));
            // නව විග්‍රහයෙන් පියවර සම්පූර්ණ නොවේ නම් විග්‍රහය නොකියයි
            if (more && !clean) return stemSteps(Object.assign({}, r0, { nomore: true }));
            out.push({ kind: 'samasa', title: `සමාස සාධනය${name ? ` — ${name}` : ''}`, vig, steps: lopaSteps(steps, { vig: !!vig || !!part, skip: (k, n) => (keep || neg) && k === 0 || !!part && k < n - 1 }), final: abya ? S(stem) : fin, level: bs || clean ? 'naya' : 'dict', vigSanna: bs ? bs[0].vs || 0 : r.novig ? 5 : vig ? 3 : 4, type: name, books: bs || [], differ: differ ? samasaName(r.ctype) : '' });
        }
        if (bt && bt[0].b && !r.ctype) out.push(bookTaddhita(r, bt));
        else if (!bt && !out.length && (gt = nayaTaddhita(r))) out.push(gt);
        else if (r.deriv === 'taddhita' && !r.ctype) {
            const line = lines.length > 1 ? lines[lines.length - 1] : lines[0];
            const parts = cleanPali(line).split(' + ').map(x => x.trim()).filter(Boolean);
            const gov = bt ? TGOV(bt[0].n) : 0, t0 = TADDHITA[r.suffix], t = gov && TPAC[gov] ? [TPAC[gov](stem), sutta(gov)] : t0 && gov ? [t0[0], sutta(gov)] : t0;
            const bp = parts.slice(0, -1).map(x => lastForm(x).replace(/[*[\]]/g, '')), base = bp.join('') || r.from, b = bp.map(x => siPart(x)).join(' + ') || S(r.from);
            if (t && b) {
                const sx = r.suffix.replace('*', ''), nt = /^[vm]ant$/.test(sx), sfx = nt ? t[0] : siPart(sx), fin = S(nt ? stem + 'u' : stem), steps = [], v = bt && bt[0].v;
                if (v) {
                    // විග්‍රහය: ප්‍රකෘති පදය හැර ඉතිරිය (අපච්චං, අස්ස අත්ථි …) ප්‍රත්‍යයෙන්ම කියැවෙන බැවින් නොයෙදේ
                    const hit = x => toRoman(x).slice(0, Math.max(2, base.length - 2)) === base.slice(0, Math.max(2, base.length - 2));
                    steps.push(st(v, R.jina), st(`${v} + ${t[0]}`, t[1]));
                    if (v.split(' ').some(hit)) steps.push(st(`${v.split(' ').map(x => (hit(x) ? x : `~${x}~`)).join(' ').replace(/~ ~/g, ' ')} + ${t[0]}`, R.vutt));
                } else steps.push(st(b, R.jina), st(`${b} + ${t[0]}`, t[1]));
                steps.push(st(`${b} + ${t[0]}`, R.vibhlopa));
                const pr = t[0].replace(/^ණ්(?=‍ය)/, '').replace(/^ණ(?=[ාිෙ])/, ''); let cur = base;
                // පොතේ ආකාරය: ව්-අ සිට්ඨ්-අ + ණ්-අ → … + ~ණ්~-අ → ව්-අ→ආ සිට්ඨ්-අ + අ → ව්-ආ සිට්ඨ්-~අ~ + අ
                const lv = isV(base.slice(-1)) ? base.slice(-1) : '', body = lv ? base.slice(0, -1) : base, dis = (x, cut) => `${x}${lv ? `-${cut ? `~${S(lv)}~` : S(lv)}` : ''}`;
                let pre = S(body), sepd = false;
                if (/^ණ/.test(t[0])) {
                    const m0 = body.match(/^([^aāiīuūeo]*)([aāiīuūeo])(.+)$/), vud = m0 && r.suffix[0] === '*' && ({ a: 'ā', i: 'e', u: 'o' })[m0[2]] && stem.startsWith((m0[1] + { a: 'ā', i: 'e', u: 'o' }[m0[2]] + m0[3]).slice(0, m0[1].length + 2)) ? { a: 'ā', i: 'e', u: 'o' }[m0[2]] : '';
                    const head = v0 => (vud ? `${m0[1] ? S(m0[1]) + '-' : ''}${v0} ${S(m0[3])}` : S(body));
                    steps.push(st(`${dis(head(vud && S(m0[2])))} + ණ්-${sfx}`, R.viyoj), st(`${dis(head(vud && S(m0[2])))} + ~ණ්~-${sfx}`, 'තෙසං ණො ලොපං.')); sepd = true;
                    if (vud) { steps.push(st(`${dis(head(`${S(m0[2])}→${S(vud)}`))} + ${sfx}`, 'වුද්ධාදිසරස්ස වාසංයොගන්තස්ස සණෙ ච. අයුවණ්ණානඤ්චායො වුද්ධී.')); pre = head(S(vud)); cur = m0[1] + vud + m0[3] + lv; }
                }
                const TA = { 369: /ya$/, 370: /./, 375: /./, 377: /ā/, 386: /o/, 391: /^j/, 392: /^s/, 393: /^ned/, 394: /^sādh/, 395: /^kaṇ/, 396: /^ka/, 397: /./, 404: /^āyas/, 408: /^s/, 410: /^(du|ta)/ };
                if (bt && bt[0].n !== gov && TA[bt[0].n] && TA[bt[0].n].test(stem) && stem !== cur + sx && stem !== cur.slice(0, -1) + sx) steps.push(st(`${S(cur)} + ${sfx}`, sutta(bt[0].n)));
                else if (lines.length === 1 && stem !== cur + sx && stem !== cur.slice(0, -1) + sx) phonSteps().forEach(x => steps.push(x));
                const vow = /^[aāiīuūeo]/.test(sx) && /[aāiīuūeo]$/.test(cur) && stem !== cur + sx;
                if (vow) { if (!sepd) steps.push(st(`${dis(pre)} + ${sfx}`, R.viyoj)); steps.push(st(cur.slice(0, -1) === (cur === base ? body : cur.slice(0, -1)) ? `${dis(pre, 1)} + ${sfx}` : `${S(cur.slice(0, -1))}-~${S(cur.slice(-1))}~ + ${sfx}`, R.saralopo)); }
                if (vow || stem !== cur + sx || /^[aāiīuūeo]/.test(sx)) steps.push(st(`${S(vow ? cur.slice(0, -1) : cur)} + ${sfx} → ${fin}`, R.naye));
                steps.push(st(fin, R.nama));
                out.push({ kind: 'taddhita', title: `තද්ධිත සාධනය${bt ? ' (රූපසිද්ධිය අනුව)' : ''}`, vig: v || '', vigSanna: bt && bt[0].vs || 0, steps: lopaSteps(steps), final: fin, level: bt ? 'naya' : 'dict', books: bt || [] });
            }
        }
        const rootLine = lines.find(l => l.indexOf('√') !== -1);
        const suffixKey = kitaSuffix(r);
        const bk = r.root && !TENSE[r.pos] ? bookKita(r) : null;
        if (bk && bk.p) {
            // පොතේම ප්‍රත්‍යය හා පොත උපුටන සූත්‍ර
            const x = bk.x, qs = (x.q || []).map(([q, c]) => [quoted(q), q, c]), han = qs.some(y => /^හනස්ස/.test(y[1])) && !/^han/.test(strip(r.root));
            const pfx = prefixesOf(r).filter(y => y !== 'na'), pre = pfx.map(S).join(' + '), P = pre ? pre + ' + ' : '', bare = han ? 'han' : strip(r.root), steps = dhatuSteps(r.root, pre, x.d && !han ? x.d.map(toRoman) : null);
            if (han) steps.forEach((s, i) => { s.formula = [`${P}√හන (හිංසාගතීසු)`, `${P}√හන (හිංසාගතීසු)`, `${P}හන් - ~අ~`, `${P}හන්`][i]; });
            let cur = bare, eff = bk.p; const f = (a, e) => `${P}${a}${e ? ' + ' + e : ''}`;
            steps.push(st(f(S(cur), bk.p), sutta(bk.gov)));
            if (bk.p === 'යු' || bk.p === 'ණ්වු') { eff = bk.p === 'යු' ? 'අන' : 'අක'; if (bk.p === 'ණ්වු') steps.push(st(f(S(cur), 'ණ්වු'), R.nanu)); steps.push(st(f(S(cur), `[${bk.p} → ${eff}]`), R.anaka)); }
            else if (/^ණ/.test(bk.p)) { eff = bk.p === 'ණ' ? 'අ' : 'උක'; steps.push(st(f(S(cur), bk.p), R.nanu), st(f(S(cur), eff), R.nalopo)); }
            else if (bk.p === 'රූ' && /kkh$/.test(bare)) eff = 'උ';
            else if (/^ර/.test(bk.p)) { eff = { 'රම්ම': 'ම්ම', 'රත්ථු': 'ත්ථු', 'රිතු': 'ඉතු', 'රාතු': 'ආතු', 'රූ': 'ඌ', 'රිරිය': 'ඉරිය' }[bk.p]; cur = bare.replace(/[^aāiīuūeo]+$/, ''); if (/[iu]/.test(eff[0]) || /^[ඉආඌ]/.test(eff)) cur = bare.replace(/[aāiīuūeo]*[^aāiīuūeo]*$/, ''); steps.push(st(f(S(cur), eff), sutta(558), 'ධාත්වන්තයේ හා ප්‍රත්‍යයේ ර කාරයේ ලෝපය')); }
            else if (bk.p === 'ක්වි') { eff = ''; steps.push(st(f(S(cur), ''), sutta(585))); }
            // ඉලක්ක රූපය: ප්‍රකෘතියෙන් ප්‍රත්‍යය හා උපසර්ගය හැර
            const er = bk.p === 'තු' ? 'tar' : eff ? toRoman(eff) : '', body = er && stem.endsWith(er) ? stem.slice(0, -er.length) : er && stem.endsWith(er.slice(1)) ? stem.slice(0, -er.length + 1) : '', c0 = (cur.match(/^[^aāiīuūeo]h?/) || [cur[0]])[0];
            const vy = /[iīuū]$/.test(cur) && (stem.match(/a[yv](?=[^aāiīuūeo]*[aāiī]$|ana$|anā$)/) || [''])[0];
            const tg = !body || /^ර/.test(bk.p) ? '' : vy ? cur.replace(/[iīuū]$/, '') + vy : han ? body.slice(body.lastIndexOf('gh')) : !pfx.length ? body : body.lastIndexOf(c0) > 0 ? body.slice(body.lastIndexOf(c0)) : '';
            const mv = (to, rule, note) => { steps.push(st(f(to && to !== cur ? `[${S(cur)} → ${S(to)}]` : S(cur), eff), rule, note)); if (to) cur = to; };
            const vr = vuddhiOf(cur), wantV = vr && !x.nv && !han && vudOf(cur, tg || stem);
            if (/^ණ/.test(bk.p) && wantV && !qs.some(y => /^අසංයොග/.test(y[0]))) mv(vr, R.vuddhi);
            else if (wantV && !qs.length) mv(vr, 'අඤ්ඤෙසු ච.');
            if (tg && /[cj]$/.test(cur) && /[kg]$/.test(tg) && !qs.some(y => /^කගා/.test(y[1]))) mv(cur.slice(0, -1) + tg.slice(-1), sutta(554));
            qs.forEach(([full, q, c], i) => { if (steps.some(y => full && y.rule === full)) return; mv(tg && i === qs.length - 1 ? tg : '', full || q, c ? `පොතේ: “${c}”` : ''); });
            if (x.nv && !qs.some(y => /වුද්ධි/.test(y[2]))) mv('', '', 'පොතේ: සංයෝගයක් අන්තයේ ඇති බැවින් වෘද්ධිය නොවේ');
            if (eff === 'අන' && /[^ñ]ṇ[aā]$|ñāṇa$/.test(stem)) { steps.push(st(f(S(cur), '[අන → අණ]'), sutta(550))); eff = 'අණ'; }
            if (tg && cur !== tg) { if (vy) mv(tg, 'අඤ්ඤෙසු ච.', `වුද්ධිය හා ${vy === 'ay' ? 'අය' : 'අව'} ආදේශය`); else mv(tg, R.kvacidhatu, 'පොතේ නය අනුව'); }
            const fin = S(bk.p === 'තු' ? stem.replace(/ar$/, 'u') : stem);
            steps.push(st(`${f(S(cur), eff)} → ${fin}`, R.naye), st(fin, R.annekita), st(fin, R.nama));
            out.push({ kind: 'kitaka', title: 'කිතක සාධනය (රූපසිද්ධිය අනුව)', steps, final: fin, level: 'naya', books: [x] });
        } else if (!out.length && (gk = nayaKita(r))) {
            // පොතේ නැති කිතක පද: රූපසිද්ධි සූත්‍ර නයින් (පොතේ පාඨයක් ඇත්නම් එයද සමඟ)
            out.push(bk ? Object.assign(gk, { books: [bk.x] }) : gk);
        } else if (r.root && suffixKey && !(TENSE[r.pos]) && r.deriv !== 'taddhita' && !r.ctype) {
            // පොතේ නැති පද: දෙවනුව DPD. ව්‍යඤ්ජනාන්ත ධාතුවක ස්වරය වෘද්ධි වූ හෝ ච/ජ → ක/ග වූ අ-කාරාන්ත නාමය ණ ප්‍රත්‍යයෙනි ("භාවෙ ච", "විස රුජ පදාදිතො ණ")
            const b0 = strip(r.root), nha = suffixKey === 'a' && !/[aāiīuū]$/.test(b0) && /^(masc|nt)$/.test(r.pos) && !/\bcaus|deno/.test(`${r.verb} ${r.grammar}`) && (vudOf(b0, stem) || /[cj]$/.test(b0) && /[kg]a$/.test(stem));
            const t = nha ? KITA['*a'] : KITA[suffixKey];
            const pfx = prefixesOf(r).filter(x => x !== 'na'), pre = pfx.map(S).join(' + ');
            const bare = strip(r.root), P = pre ? pre + ' + ' : '';
            const steps = dhatuSteps(r.root, pre);
            const kb = baseOf(r);
            let cur = S(bare);
            if (!nha && kb && (/\bcaus|\bpass\b|desid|deno|intens/.test(vtype(r)) || (r.con.split('\n')[0] || '').split(' + ').some(p => lastForm(p) === kb))) {
                const rule = /\bcaus/.test(vtype(r)) ? 'ධාතූහි ණෙ ණය ණාපෙ ණාපයා කාරිතානි හෙත්වත්ථෙ.' : /\bpass\b/.test(vtype(r)) ? R.bhavk : (GANA[(CORE.roots[r.root] || [1])[0]] || GANA[1])[1];
                steps.push(st(`${P}[${S(bare)} → ${S(kb)}]`, rule, 'ධාතු කඳ: ' + siPart(cleanPali(r.base)).replace(/>/g, '→')));
                cur = S(kb);
            }
            steps.push(st(`${P}${cur} + ${t[0]}`, t[1]));
            const eff = t[3] || (suffixKey === '*a' ? 'අ' : t[0].replace(/^.*→ /, '').replace(/[()]/g, '').replace(/^ණ්‍ය$/, 'ය').replace(/^ණී$/, 'ඊ').replace(/^ඉ ත/, 'ඉත').replace(/^ඉ /, 'ඉ'));
            if (r.suffix[0] === '*' || nha || /^ණ/.test(t[0])) steps.push(st(`${P}${cur} + ${t[0]}`, R.nanu));
            if (t[3]) steps.push(st(`${P}${cur} + [${t[0]} → ${t[3]}]`, R.anaka));
            // ධාතුවේ වෙනස්වීම (√gam > ga …)
            const tok = nha ? null : (rootLine || '').split(' + ').find(p => p.indexOf('√') !== -1 && p.indexOf('>') !== -1); let moved = 0;
            if (nha) { if (vudOf(b0, stem)) steps.push(st(`${P}${cur} + අ`, R.vuddhi)); if (/[cj]$/.test(b0) && /[kg]a$/.test(stem)) steps.push(st(`${P}${cur} + අ`, sutta(554))); }
            if (tok) {
                const ch = tok.split('>').map(x => S(strip(cleanPali(x))));
                const vud = r.suffix[0] === '*';
                steps.push(st(`${P}[${ch.join(' → ')}] + ${eff}`, vud ? 'අසංයොගන්තස්ස වුද්ධි කාරිතෙ. අයුවණ්ණානඤ්චායො වුද්ධී.' : '', vud ? '' : 'ධාතු විපර්යාසය (ශබ්දකෝෂ නිරුක්තියට අනුව)'));
                cur = ch[ch.length - 1] || cur; moved = 1;
            }
            patiStep(pfx, stem).forEach(x => steps.push(x));
            const kr = kitaRule(bare, suffixKey, stem), ps = phonSteps();
            if (kr) steps.push(st(`${P}${cur} + ${eff}${phon.length && !moved ? ' (' + phon.join(', ') + ')' : ''}`, kr)); else if (!moved && !nha && cur === S(bare)) ps.forEach(x => steps.push(x));
            steps.push(st(`${P}${cur} + ${nha ? 'අ' : eff} → ${S(finalForm)}`, R.naye));
            if (t[2] === 1) steps.push(st(S(stem), R.kicca)); else steps.push(st(S(stem), R.annekita));
            if (t[2] !== 2) steps.push(st(S(stem), R.nama));
            out.push({ kind: 'kitaka', title: t[2] === 1 ? 'කිච්ච සාධනය (ධාතුව + ප්‍රත්‍යය)' : 'කිතක සාධනය (ධාතුව + ප්‍රත්‍යය)', steps, final: S(stem), level: 'dict', books: bk ? [bk.x] : [] });
        }
        if (r.pos === 'sandhi') {
            const parts = cleanPali(lines[0]).split(' + ').map(x => x.trim()).filter(Boolean);
            const first = parts.filter(p => p[0] !== '[').map(p => p.split('>')[0].trim());
            const sj = joinAll(first, stem);
            const steps = [st(first.map(S).join(' + '), R.jina)];
            if (sj) sj.forEach(x => steps.push(x)); else { phonSteps().forEach(x => steps.push(x)); steps.push(st(`${parts.map(siPart).join(' + ').replace(/>/g, '→')} → ${S(stem)}`, '', 'සන්ධිය ශබ්දකෝෂ නිරුක්තියට අනුවයි')); }
            out.push({ kind: 'sandhi', title: 'විසන්ධිය හා සන්ධි සාධනය', parts: first, steps, final: S(stem), level: sj ? 'naya' : 'dict' });
        }
        return out;
    }
    function kitaSuffix(r) {
        const s = r.suffix;
        if (!s) {
            // පූර්වක්‍රියා / තුමන්ත: නිරුක්ති පේළියේ අවසාන කොටසින්
            const last = lastForm((r.con.split('\n')[0] || '').split(' + ').pop() || '');
            if ((r.pos === 'abs' || r.pos === 'ger') && last === 'ya') return 'ya:abs';
            if (KITA[last] && /^(abs|ger|inf|prp|pp|ptp)$/.test(r.pos)) return last;
            return '';
        }
        if (r.deriv === 'taddhita') return '';
        if (/^\*?ya$/.test(s)) return r.pos === 'abs' || r.pos === 'ger' ? 'ya:abs' : r.pos === 'ptp' ? 'ya:ptp' : '';
        if (KITA[s]) return s;
        const n = s.replace('*', '');
        return KITA[n] ? n : '';
    }

    /* ================= පොතේ සාධනයක් නැති කිතක පද: රූපසිද්ධි සූත්‍ර නයින් =================
       ධාතුව, උපසර්ග හා ප්‍රත්‍යය පමණක් ශබ්දකෝෂයෙන් ගෙන, සූත්‍ර එකින් එක යොදා රූපය සාදයි. ලැබෙන රූපය පදයේ ප්‍රකෘතියටම
       සමාන වුවහොත් පමණක් සාධනය දෙයි; නැත්නම් null. එක් පියවරකට එක් සූත්‍රයයි (data/7_kitaka/07b_kitaka_pada_sadhana.js ආකෘතිය). */
    const GUNA = { i: 'e', 'ī': 'e', u: 'o', 'ū': 'o' }, VUD = { a: 'ā', i: 'e', u: 'o' }, RASSA = { 'ā': 'a', 'ī': 'i', 'ū': 'u' };
    const NOVUD = '(වුද්ධි න හොති)', NIPATA = '(“අතවෙතුනාදීසු” යන නිසෙධයෙන් නාම සංඥා නොවේ; නිපාතයි)', ITTHI = 'ඉත්ථියමතො ආප්පච්චයො.';
    const KRU = { caus: 'ධාතූහි ණෙ ණය ණාපෙ ණාපයා කාරිතානි හෙත්වත්ථෙ.', avaya: 'තෙ ආවායා කාරිතෙ.', ava: 'ඔ අව සරෙ.', aya: 'එ අය.', purva: 'පුබ්බරූපඤ්ච.', kattari: 'කත්තරි කිත.', bba: 'දො ධස්ස ච. (චග්ගහණෙන වකාරද්වයස්ස බකාරද්වයං)', ta: 'දො ධස්ස ච. (චසද්දෙන තස්ස ටො)', dbl: 'පරද්වෙභාවො ඨානෙ.', vagge: 'වග්ගෙ ඝොසාඝොසානං තතියපඨමා.', rassa: 'රස්සං.', vagganta: 'වග්ගන්තං වා වග්ගෙ.', paro: 'වා පරො අසරූපා.' };
    // කර්තෘ අර්ථයෙහි ත ප්‍රත්‍යය ගන්නා අකර්මක / ගමනාර්ථ ධාතු; අනෙක් තැන භාවකම්මෙසු ත
    const KATTARI = new Set('bhū hū ṭhā jan pad sad sidh kudh yudh tus nas sus kup kam bham sam dam mar jar tar khī lī sī ruh muh mud ruc suc dus lubh vas car cal jīv jal nand rud has pat vaḍḍh ās tas bhī rañj rajj khid kilis vij dīp pī dhāv nisad i yā kamp phand gal las klam kil sar hu bhuj yuj vic muc rabh pūr kir ram vis gāh bhas maj majj pac pā ji kudh'.split(' '));
    const KAGH = new Set(['gam', 'khan', 'han', 'ram', 'tan', 'yam', 'nam', 'man']);
    const lastC = b => { const m = phones(b); let i = m.length; while (i > 0 && !isV(m[i - 1])) i--; return [m.slice(0, i).join(''), m.slice(i).join('')]; };
    const gunaOf = b => { const [h, c] = lastC(b), v = h.slice(-1); return GUNA[v] && phones(c).length <= 1 && !(c && /[īū]/.test(v)) ? h.slice(0, -1) + GUNA[v] + c : ''; };
    const vudOf1 = b => { const [h, c] = lastC(b), v = h.slice(-1); return VUD[v] && phones(c).length === 1 ? h.slice(0, -1) + VUD[v] + c : ''; };
    // [ස → සො]: වෙනස් වන අක්ෂර කොටස පමණක් වරහන් තුළ (ක්[අ→ආ] වෙනුවට පොතේ [ක → කා]ර්)
    const chg = (a, b) => {
        const A = phones(a), B = phones(b); let i = A.length, j = B.length;
        while (i > 0 && j > 0 && A[i - 1] === B[j - 1]) { i--; j--; }
        while (i < A.length && isV(A[i])) { i++; j++; }
        let k = 0; while (k < i && k < j && A[k] === B[k]) k++;
        while (k > 0 && isV(A[k] || 'x') || k > 0 && isV(B[k] || 'x')) k--;
        return `${S(A.slice(0, k).join(''))}[${S(A.slice(k, i).join(''))} → ${S(B.slice(k, j).join(''))}]${S(A.slice(i).join(''))}`;
    };
    const elide = (h, v, e, suf) => [[`${S(h)} - ${S(v)} + ${suf || S(e)}`, R.viyoj], [`${S(h)} - ~${S(v)}~ + ${suf || S(e)}`, R.saralopo]];
    const NY = (...p) => [p.filter(Boolean).map(S).join(' + '), R.naye];
    /* ධාතුව → කඳ (කාරිත, චුරාදි, විකරණ, ධාත්වාදේශ). tail: ' + තබ්බ' ; නොදන්නා වෙනසක් නම් null */
    function kanda(r, b, base, tail) {
        const k = kandaRows(r, b, base, tail); if (!k || k.first || /(nta|māna|āna)$/.test(r.suffix || lastForm((r.con.split('\n')[0] || '').split(' + ').pop() || ''))) return k;
        const x = k.rows[0]; if (x && Object.keys(GANA).some(n => GANA[n][1] === x[1])) { if (/^(abs|ger)$/.test(r.pos) && /dh?$/.test(b) && x[1] === GANA[3][1]) x[1] = sutta(642); else x[2] = '(විනාධිකාරයොගවිභාගෙන)'; }
        return k;
    }
    function kandaRows(r, b, base, tail) {
        const rows = [], caus = /\bcaus\b/.test(vtype(r)), pass = /\bpass\b/.test(vtype(r)), sg = String(r.sign || '').replace(/[*\d ]/g, ''), T = tail || '';
        if (/desid|deno|intens/.test(vtype(r))) return null;
        if (/aya$/.test(base) && sg === 'aya') { const k = kandaRows(r, b, base.slice(0, -3) + 'e', tail); if (!k || !k.first) return null; return { first: true, rows: k.rows.map(x => [x[0].replace(/ණාපෙ/, 'ණාපය').replace(/ණෙ/, 'ණය').replace(/ආපෙ/, 'ආපය').replace(/\+ එ/, '+ අය').replace(/ → (\S+)$/, x[1] === R.naye ? ` → ${S(base)}` : ' → $1'), x[1], x[2]]) }; }
        if (/e$/.test(base) && (caus || /^(e|aya|āpe)$/.test(sg))) {
            const short = /^ṭhape$/.test(base), ape = short || /.āpe$/.test(base), kar = ape ? 'ණාපෙ' : 'ණෙ', e = ape ? 'āpe' : 'e', body = short ? 'ṭh' : base.slice(0, -e.length), ca = caus || ape;
            rows.push([`${S(b)} + ${kar}`, ca ? KRU.caus : GANA[8][1]], [`${S(b)} + ~ණ්~ + ${S(e)}`, R.nalopo]);
            const [h] = lastC(b), lv = b.slice(-1);
            if (isV(lv)) {
                if (/ā$/.test(b) && (ape ? body === b.slice(0, -1) : 0)) rows.push(...elide(b.slice(0, -1), 'ā', e), ...(short ? [['ඨ් + ආපෙ → ඨාපෙ', R.naye]] : []));
                else if (/[uūiī]$/.test(b) && body === b.slice(0, -1) + (/[uū]$/.test(b) ? 'āv' : 'āy')) { const g = b.slice(0, -1) + GUNA[lv]; rows.push([`${chg(b, g)} + ${S(e)}`, R.vuddhi], [`${chg(g, body)} + ${S(e)}`, KRU.avaya]); }
                else return null;
            } else if (body === b) { if (vudOf1(b) && ca) rows.push([`${S(b)} + ${S(e)}`, 'ඝටාදීනං වා.', NOVUD]); }
            else if (body === vudOf1(b)) rows.push([`${chg(b, body)} + ${S(e)}`, R.vuddhi]);
            else if (b === 'han' && body === 'ghāt') rows.push([`[${S(b)} → ${S(body)}] + ${S(e)}`, sutta(544)]);
            else if (b === 'dis' && body === 'dass') rows.push([`[${S(b)} → ${S(body)}] + ${S(e)}`, R.kvacidhatu]);
            else if (/^(dus|guh)$/.test(b) && body === b.replace('u', 'ū')) rows.push([`${chg(b, body)} + ${S(e)}`, 'ගුහ දුසානං දීඝං.']);
            else return null;
            if (short) rows.push([`[${S(b.slice(0, -1) + 'ā')} → ${S(b.slice(0, -1) + 'a')}]පෙ`, R.kvacidhatu]);
            else rows.push([`${S(body)} + ${S(e)} → ${S(base)}`, R.naye]);
            return { rows, first: true };
        }
        if (caus || /e$/.test(base) && base.length > 2 && !isV(b.slice(-1))) return null;
        const known = ADESA.find(a => strip(a[0]) === b && (base.startsWith(a[1]) || base + 'a' === a[1]));
        if (pass || sg === 'ya') {
            const rule = pass ? R.bhavk : GANA[3][1], kat = pass ? '' : /^(abs|ger)$/.test(r.pos) && /d$/.test(b) ? 'යවතං තලනදකාරානං බ්‍යඤ්ජනානි චලඤජකාරත්තං.' : sutta(511), [h, c] = lastC(b);
            if (known && !pass) { rows.push([`${S(b)} + අ${T}`, GANA[1][1]], [`[${S(b)} → ${S(base.slice(0, -1))}] + අ${T}`, known[2]], [`${S(base.slice(0, -1))} + අ → ${S(base)}${T}`, R.naye]); return { rows }; }
            rows.push([`${S(b)} + ය${T}`, rule]);
            if (!c) {
                if (base === b + 'ya') { rows.push([`${S(b)} + ය → ${S(base)}${T}`, R.naye]); return { rows }; }
                if (pass && /ā$/.test(b) && base === b.slice(0, -1) + 'īya') { rows.push([`${chg(b, b.slice(0, -1) + 'ī')} + ය${T}`, PASSIVE_ADESA.slice(-1)[0][2]], [`${S(b.slice(0, -1) + 'ī')} + ය → ${S(base)}${T}`, R.naye]); return { rows }; }
                if (pass && /[iu]$/.test(b) && base === b.slice(0, -1) + (/i$/.test(b) ? 'ī' : 'ū') + 'ya') { rows.push([`${chg(b, base.slice(0, -2))} + ය${T}`, R.kvacidhatu], [`${S(base.slice(0, -2))} + ය → ${S(base)}${T}`, R.naye]); return { rows }; }
                return null;
            }
            if (pass && base === b + 'iya') { rows.push([`${S(b)} + ඉ + ය${T}`, sutta(448)], [`${S(b)} + ඉ + ය → ${S(base)}${T}`, R.naye]); return { rows }; }
            if (b === 'jan' && base === 'jāya') { rows.push([`[${S('jan')} → ${S('jā')}] + ය${T}`, sutta(619), '(යොගවිභාගෙන)'], [`${S('jā')} + ය → ${S(base)}${T}`, R.naye]); return { rows }; }
            let hd = h; const c1 = phones(c).slice(-1)[0];
            if (/^v/.test(b) && /^(vac|vah|vas|vap|vad)$/.test(b) && base.startsWith('vu')) { rows.push([`${chg(b, 'u' + b.slice(2))} + ය${T}`, PASSIVE_ADESA[0][2]], [`ව් + ${S('u' + b.slice(2))} + ය${T}`, PASSIVE_ADESA[0][2], '(වකාරාගමො)']); hd = 'vu'; }
            if (phones(c).length > 1) return null;
            const MAP = { t: ['c', 1], d: ['j', 1], dh: ['jh', 1], th: ['ch', 1], n: ['ñ', 1], c: ['c', 1], j: ['j', 1] }, D = { jh: 'jjh', ch: 'cch' };
            if (MAP[c1]) {
                const x = MAP[c1][0], dd = D[x] || x + x;
                if (hd + dd + 'a' !== base) return null;
                rows.push([`${S(hd)} + [${S(c1)} + ය → ${S(x + 'a')}]${T}`, kat || sutta(447), ''], [`${S(hd)} + [${S(x + 'a')} → ${S(dd + 'a')}]${T}`, D[x] ? KRU.vagge : KRU.dbl]);
            } else if (c1 === 'h') { if (hd + 'yha' !== base) return null; rows.push([`${S(hd)} + [හ් + ය → ය්හ]${T}`, sutta(481)]); }
            else if (c1 === 'v') { if (hd + 'bba' !== base) return null; rows.push([`${S(hd)} + [ව් + ය → ව්ව]${T}`, kat], [`${S(hd)} + [ව්ව → බ්බ]${T}`, KRU.bba]); }
            else if (/^(s|p|bh|m|l|k|g|ṭ|ph|b)$/.test(c1)) { const dd = DBL[c1] ? DBL[c1] + c1 : c1 + c1; if (hd + dd + 'a' !== base) return null; rows.push([`${S(hd)} + [${S(c1)} + ය → ${S(c1 + c1 + 'a')}]${T}`, KRU.purva]); if (DBL[c1]) rows.push([`${S(hd)} + [${S(c1 + c1 + 'a')} → ${S(dd + 'a')}]${T}`, KRU.vagge]); }
            else return null;
            rows.push([`${S(hd)} + ${S(base.slice(hd.length))} → ${S(base)}${T}`, R.naye]);
            return { rows };
        }
        if (sg === 'ṃa') {
            const [h, c] = lastC(b), nas = VAGGA[phones(c)[0]]; if (!nas || h + nas + c + 'a' !== base) return null;
            rows.push([`${S(h + 'ṃ' + c)} + අ${T}`, GANA[2][1]]);
            rows.push([`${S(h)}[ං → ${S(nas)}]${S(c)} + අ${T}`, KRU.vagganta], [`${S(h + nas + c)} + අ → ${S(base)}${T}`, R.naye]);
            return { rows };
        }
        if (sg === 'nā' || /^(ṇo|ṇā|uṇā|o|ṇhā)$/.test(sg)) {
            const g = sg === 'nā' ? 5 : sg === 'o' ? 7 : sg === 'ṇhā' ? 6 : 4, V = sg === 'ṇo' ? 'ණු' : S(sg);
            if (g === 6 && b === 'gah' && /^gaṇh[āa]$/.test(base)) { rows.push([`${S(b)} + ණ්හා${T}`, GANA[6][1]], [`ග~හ්~ + ණ්හා${T}`, sutta(518)]); rows.push([`ග + ණ්හා → ${S('gaṇhā')}${T}`, R.naye]); return { rows, base: 'gaṇhā' }; }
            rows.push([`${S(b)} + ${V}${T}`, GANA[g][1]]);
            if (b === 'ñā' && /^jān[āa]$/.test(base)) { rows.push([`[ඤා → ජා] + නා${T}`, known ? known[2] : 'ඤාස්ස ජා ජං නා.'], [`ජා + නා → ජානා${T}`, R.naye]); return { rows, base: 'jānā' }; }
            if (sg === 'ṇo' && /^(ṇ[oā]|ṇa)$/.test(base.slice(b.length)) && base.startsWith(b)) { rows.push([`${S(b)} + [ණු → ණො]${T}`, 'අඤ්ඤෙසු ච.'], [`${S(b)} + ණො → ${S(b + 'ṇo')}${T}`, R.naye]); return { rows, base: b + 'ṇo' }; }
            if (base === b + sg || base + 'ā' === b + sg || base.slice(0, -1) + 'ā' === b + sg) { rows.push([`${S(b)} + ${S(sg)} → ${S(b + sg)}${T}`, R.naye]); return { rows, base: b + sg }; }
            return null;
        }
        if (sg !== 'a' && sg !== 'ā') return null;
        if (!/a$/.test(base)) { if (isV(b.slice(-1)) && (base === b || base === gunaOf(b))) { rows.push([`${S(b)} + අ${T}`, GANA[1][1]], [`${S(b)} + ~අ~${T}`, R.kvacidhatu]); if (base !== b) rows.push([`${chg(b, base)}${T}`, 'අඤ්ඤෙසු ච.']); return { rows }; } return null; }
        const X = base.slice(0, -1), g = gunaOf(b);
        rows.push([`${S(b)} + අ${T}`, GANA[1][1]]);
        if (known) rows.push([`[${S(b)} → ${S(X)}] + අ${T}`, known[2]]);
        else if (b === 'dis' && X === 'dass') rows.push([`[${S(b)} → ${S(X)}] + අ${T}`, R.kvacidhatu]);
        else if (X === b) { if (gunaOf(b) && !isV(b.slice(-1))) rows.push([`${S(b)} + අ${T}`, 'අඤ්ඤෙසු ච.', NOVUD]); }
        else if (g && X === g) rows.push([`${chg(b, g)} + අ${T}`, 'අඤ්ඤෙසු ච.']);
        else if (/[iīuū]$/.test(b) && g && X === g.slice(0, -1) + (/e$/.test(g) ? 'ay' : 'av')) rows.push([`${chg(b, g)} + අ${T}`, 'අඤ්ඤෙසු ච.'], [`${chg(g, X)} + අ${T}`, /e$/.test(g) ? KRU.aya : KRU.ava]);
        else return null;
        rows.push([`${S(X)} + අ → ${S(base)}${T}`, R.naye]);
        return { rows };
    }
    /* ධාතුව + තකාරාදි ප්‍රත්‍යය (ත, තවන්තු, තාවී, ති, තබ්බ, තුං, ත්වා …): ඉ-ආගමය නැතිව ලැබිය හැකි රූප */
    function takara(b, T, r, pfx) {
        const out = [], t = S(T), rest = T.slice(1), nit = /^(ta|tavantu|tāvī|ti)$/.test(T), tv = /^tv/.test(T), [h, c] = lastC(b), v = h.slice(-1), hh = h.slice(0, -1), cs = phones(c), c1 = cs[cs.length - 1] || '';
        const put = (body, ...rows) => out.push({ body, rows }), rep = x => `[${t} → ${S(x + rest)}]`, cut = (x, y) => `${S(x)}~${S(y)}~`;
        const merge = (x, rule, hd) => [`${S(hd || h)} + [${S(c)} + ${t} → ${S(x + rest)}]`, rule];
        const g = !nit && !tv ? gunaOf(b) : '', gr = g ? [[`${chg(b, g)} + ${t}`, 'අඤ්ඤෙසු ච.']] : [], B = [[b, h, []]].concat(g && c ? [[g, lastC(g)[0], gr]] : []);
        if (!c) {
            if (/[iīuū]$/.test(b)) { if (g) put(g + T, ...gr); if (nit || tv) put(b + T, [`${S(b)} + ${t}`, 'අඤ්ඤෙසු ච.', NOVUD]); if (tv && /ū$/.test(b)) put(b.slice(0, -1) + 'u' + T, [`${chg(b, b.slice(0, -1) + 'u')} + ${t}`, R.kvacidhatu]); if (tv && gunaOf(b)) put(gunaOf(b) + T, [`${chg(b, gunaOf(b))} + ${t}`, 'අඤ්ඤෙසු ච.']); }
            else if (/[eo]$/.test(b)) { if (nit && /^g/.test(b)) put('gī' + T, [`[${S(b)} → ගී] + ${t}`, sutta(623)]); else put(b + T); }
            if (/ā$/.test(b)) {
                if (nit && b === 'ṭhā') put('ṭhi' + T, [`[ඨා → ඨි] + ${t}`, sutta(620)]);
                if (nit && /^(pā|mā)$/.test(b)) { const x = b === 'pā' ? 'pī' : 'mi'; put(x + T, [`[${S(b)} → ${S(x)}] + ${t}`, sutta(620), b === 'mā' ? '(චසද්දෙන)' : '']); }
                if (b === 'dhā' && (nit || tv)) put('hi' + T, [`[ධා → හි] + ${t}`, R.kvacidhatu]);
                put(b + T);
                if (tv || nit) put(b.slice(0, -1) + 'a' + T, [`${chg(b, b.slice(0, -1) + 'a')} + ${t}`, R.kvacidhatu]);
            }
            if (nit && T !== 'ti') {
                if (b === 'dā') put('dinn' + rest, [`දා + ${rep('inn')}`, sutta(631)], ...elide('d', 'ā', 'inn' + rest), NY('d', 'inn' + rest));
                for (const n of ['n', 'ṇ']) put(hh + 'ī' + n + rest, [`${S(b)} + ${rep('īṇ')}`, sutta(631)], ...(n === 'n' ? [[`${S(b)} + ඊ[${S('ṇ' + rest)} → ${S('n' + rest)}]`, R.kvacidhatu]] : []), ...elide(hh, v, 'ī' + n + rest), NY(hh, 'ī' + n + rest));
            }
            return out;
        }
        // තවන්තු ආදියේ ද ත-කාරයට විධියම
        if (b === 'kar') {
            if (nit) { put('ka' + T, [`${cut('ka', 'r')} + ${t}`, sutta(632)]); if (T !== 'ti') put('kaṭ' + rest, [`${cut('ka', 'r')} + ${t}`, sutta(632)], [`ක + ${rep('ṭ')}`, KRU.ta]); if (/^(pura|saṃ|upa|pari)$/.test(pfx[pfx.length - 1] || '')) put('kha' + T, [`[කර් → ඛ] + ${t}`, sutta(582)]); }
            else if (T === 'tu') put('kattu', [`ක[ර් → ත්] + තු`, sutta(573)]);
            else { put('kā' + T, [`[කර් → කා] + ${t}`, sutta(637), T === 'tuṃ' || T === 'tabba' ? '(ආදිසද්දෙන)' : '']); if (tv) put('ka' + T, [`${cut('ka', 'r')} + ${t}`, sutta(632)]); else put('kat' + T, [`ක[ර් → ත්] + ${t}`, sutta(549)]); }
        }
        if (nit && KAGH.has(b)) put(h + T, [`${cut(h, c)} + ${t}`, sutta(600)]);
        if (nit && /^(jan|khan)$/.test(b)) put(hh + 'ā' + T, [`${S(h)}[${S(c)} → ආ] + ${t}`, sutta(619)], [`${S(hh)} - ${S(v)} + ආ + ${t}`, R.viyoj], [`${S(hh)} - ~${S(v)}~ + ආ + ${t}`, R.saralopo], NY(hh, 'ā', T));
        if (nit && c === 'm' && !/^(gam|nam|yam|ram)$/.test(b)) put(h + 'nt' + rest, [`${cut(h, c)} + ${rep('nt')}`, sutta(618), T === 'ti' ? '(චසද්දෙන)' : '']);
        if (!nit && /^[mn]$/.test(c)) put(h + 'n' + T, [c === 'n' ? `${S(b)} + ${t}` : `${S(h)}[${S(c)} → න්] + ${t}`, sutta(551)]);
        if (nit && c === 'r' && b !== 'kar') { put(h + T, [`${cut(h, c)} + ${t}`, sutta(632)]); if (T !== 'ti') put(h + 'ṭ' + rest, [`${cut(h, c)} + ${t}`, sutta(632)], [`${S(h)} + ${rep('ṭ')}`, KRU.ta]); }
        if (nit && T !== 'ti' && c === 'r') {
            const a = [`${cut(h, c)} + ${rep('iṇṇ')}`, sutta(616)];
            if (/[aiī]$/.test(h)) put(hh + 'iṇṇ' + rest, a, ...elide(hh, v, 'iṇṇ' + rest), NY(hh, 'iṇṇ' + rest));
            else if (/[uū]$/.test(h)) put(hh + 'uṇṇ' + rest, a, [`${S(h)} + ~ඉ~${S('ṇṇ' + rest)}`, KRU.paro], ...(v === 'ū' ? [[`${chg(h, hh + 'u')} + ${S('ṇṇ' + rest)}`, KRU.rassa]] : []));
        }
        if (/^(n?dh|n?bh|m?bh|dh|bh)$/.test(c)) for (const [bb, hx, pre] of B) {
            const n = cs.length > 1, x = n ? hx + c1 : bb, rs = pre.slice(); if (n) rs.push([`${S(hx)}~${S(cs[0])}~${S(c1)} + ${t}`, R.kvacidhatu]);
            if (tv) { if (c === 'bh') put(h + 'ddh' + T.slice(2), [`${cut(h, c)} + [${t} → ${S('ddh' + T.slice(2))}]`, sutta(645)]); }
            else put(hx + 'ddh' + rest, ...rs, [`${S(x)} + ${rep('dh')}`, sutta(607)], [`${S(hx)}[${S(c1)} → ද්] + ${S('dh' + rest)}`, sutta(608)]);
        }
        if (nit && c === 'h') {
            if (/^(duh|nah|dah|snih|sinih|muh)$/.test(b)) put(h + 'ddh' + rest, [`${S(b)} + ${rep('dh')}`, sutta(607)], [`${S(h)}[හ් → ද්] + ${S('dh' + rest)}`, sutta(608)]);
            const q = sutta(621), base = [[`${S(b)} + ${rep('h')}`, q], [`${S(h)}[හ් → ල්] + ${S('h' + rest)}`, q], [`${S(h)}[ල් → ළ්] + ${S('h' + rest)}`, q, '(ලළානමවිසෙසො)']];
            put(h + 'ḷh' + rest, ...base); const L = { a: 'ā', u: 'ū', i: 'ī' }[v]; if (L) put(hh + L + 'ḷh' + rest, ...base, [`${chg(h + 'ḷ', hh + L + 'ḷ')} + ${S('h' + rest)}`, R.kvacidhatu]);
        }
        if (/[cj]$/.test(c) && !/^(yaj|maj|majj|pucch)$/.test(b) && !tv) for (const [, hx, pre] of B) put(hx + 'tt' + rest, ...pre, [`${cut(hx, c)} + ${rep('tt')}`, sutta(560)]);
        if (/^(tt|dd)$/.test(c)) put(h + 'tt' + rest, [`${cut(h, c)} + ${rep('tt')}`, sutta(630)]);
        if (/^[ptd]$/.test(c) || tv && /^[cj]$/.test(c)) for (const [bb, hx, pre] of tv ? [[b, h, []]].concat(gunaOf(b) ? [[gunaOf(b), lastC(gunaOf(b))[0], [[`${chg(b, gunaOf(b))} + ${t}`, 'අඤ්ඤෙසු ච.']]]] : []) : B) {
            const q = sutta(/[cj]/.test(c) ? 560 : 630);
            if (tv) put(hx + T, ...pre, [`${cut(hx, c)} + [${t} → ${S('t' + T)}]`, q], [`${S(hx)} + [${S('t' + T)} → ${t}]`, 'බ්‍යඤ්ජනො ච විසඤ්ඤොගො.', '(චසද්දෙන)']);
            else put(hx + 'tt' + rest, ...pre, [`${cut(hx, c)} + ${rep('tt')}`, q]);
        }
        if (nit && T !== 'ti' && c === 'd') for (const e of ['inn', 'ann']) {
            const a = [`${cut(h, c)} + ${rep(e)}`, sutta(631)];
            put(hh + e + rest, a, ...elide(hh, v, e + rest), NY(hh, e + rest)); if (e === 'inn' && /u$/.test(h)) put(h + 'nn' + rest, a, [`${S(h)} + ~ඉ~${S('nn' + rest)}`, KRU.paro]);
        }
        if (nit && T !== 'ti') {
            if (b === 'sus') put('sukkh' + rest, [`${cut(h, c)} + ${rep('kkh')}`, sutta(617)]);
            if (/^(pac|sak|muc)$/.test(b)) put(h + 'kk' + rest, [`${cut(h, c)} + ${rep('kk')}`, sutta(617), b === 'muc' ? '(චසද්දෙන)' : '']);
            if (/^bha[nñ]j$/.test(b)) put('bhagg' + rest, merge('gg', sutta(628)));
            if (b === 'vac') put('vutt' + rest, [`[ව → උ]~ච්~ + ${rep('tt')}`, sutta(629)], [`ව් + උ + ${S('tt' + rest)}`, sutta(629), '(වකාරාගමො)'], NY('v', 'u', 'tt' + rest));
            if (b === 'vas') put('vutth' + rest, [`ව + [${S('s' + T)} → ${S('utth' + rest)}]`, sutta(613)], [`ව + ${S('utth' + rest)}`, R.naye]);
            if (b === 'yaj') put('yiṭṭh' + rest, merge('ṭṭh', sutta(626)), [`[ය → යි] + ${S('ṭṭh' + rest)}`, sutta(627)]);
        }
        if (nit && /^(dis|sās)$/.test(b) && r.root !== '√dis 2') put((b === 'dis' ? 'd' : 's') + 'iṭṭh' + rest, [`${S(b)} + [${t} → ${S('riṭṭh' + rest)}]`, sutta(625), T === 'ti' ? '(චසද්දෙන)' : ''], [`${cut(h, c)} + ~ර්~${S('iṭṭh' + rest)}`, sutta(558)], ...elide(hh, v, 'iṭṭh' + rest), NY(hh, 'iṭṭh' + rest));
        if (!nit && !tv && b === 'dis') put('daṭṭh' + rest, [`දිස් + [${t} → ${S('raṭṭh' + rest)}]`, sutta(625), '(චසද්දෙන)'], [`දි~ස්~ + ~ර්~${S('aṭṭh' + rest)}`, sutta(558)], ...elide('d', 'i', 'aṭṭh' + rest), NY('d', 'aṭṭh' + rest));
        if (tv && b === 'dis') put('disv' + T.slice(2), [`දි~ස්~ + [${t} → ${S('sv' + T.slice(2))}]`, sutta(644)]);
        if (!tv && (c === 's' || /^(pucch|haṃs|saj|sajj|maj|majj|bha[nñ]j)$/.test(b))) for (const [, hx, pre] of B) { const H = /ṃs$/.test(b) ? hx.replace(/ṃ$/, '') : hx, C = b.slice(h.length); put(H + 'ṭṭh' + rest, ...pre, [`${S(H)} + [${S(C)} + ${t} → ${S('ṭṭh' + rest)}]`, sutta(626)]); }
        return out;
    }
    // ඉ-ආගමය සමඟ: හස් + ඉ + ත ; කඳ ස්වරාන්ත නම් එහි ලොපය (බුජ්ඣ් - ~අ~ + ඉ + තබ්බ)
    function ikara(x, T, L, nit) {
        const t = S(T), rows = [[`${S(x)} + ඉ + ${t}`, R.yatha]], lv = x.slice(-1), X = isV(lv) ? x.slice(0, -1) : x;
        if (nit && !isV(lv) && /[nmkr]$/.test(x)) rows.push([`${S(x)} + ඉ + ${t}`, sutta(633)]);
        if (isV(lv)) rows.push([`${S(X)} - ${S(lv)} + ඉ + ${t}`, R.viyoj], [`${S(X)} - ~${S(lv)}~ + ඉ + ${t}`, R.saralopo]);
        rows.push(NY(X, 'i', T)); return { body: X + 'i' + T, rows };
    }
    // ස්වරාදි ප්‍රත්‍යය (අන, අක, අ, ඊ, අනීය, අන්ත): e = ප්‍රත්‍යයේ රූපය; ධාතු ස්වරයේ වෙනස සමඟ
    function saradi(x, e, mode) {
        const lv = x.slice(-1), E = S(e), out = [];
        if (!isV(lv)) { out.push({ body: x + e, rows: [NY(x, e)] }); const g = gunaOf(x); if (g && mode !== 'nv') out.push({ body: g + e, rows: [[`${chg(x, g)} + ${E}`, 'අඤ්ඤෙසු ච.'], NY(g, e)] }); return out; }
        if (/[iīuū]$/.test(x) && mode !== 'nv') { const g = gunaOf(x), y = g.slice(0, -1) + (/e$/.test(g) ? 'ay' : 'av'); out.push({ body: y + e, rows: [[`${chg(x, g)} + ${E}`, 'අඤ්ඤෙසු ච.'], [`${chg(g, y)} + ${E}`, /e$/.test(g) ? KRU.aya : KRU.ava], NY(y, e)] }); }
        else {
            out.push({ body: x.slice(0, -1) + e, rows: [...elide(x.slice(0, -1), lv, e), NY(x.slice(0, -1), e)] });
            if (lv === 'ā' && /^a[nṇ]/.test(e)) { const d = 'ā' + e.slice(1); out.push({ body: x.slice(0, -1) + d, rows: [...elide(x.slice(0, -1), lv, e), [`${S(x.slice(0, -1))} + ${chg(e, d)}`, 'දීඝං.'], NY(x.slice(0, -1), d)] }); }
        }
        return out;
    }
    // ණ-අනුබන්ධ ප්‍රත්‍යය (ණ, ණ්වු, ණී, ණ්‍ය): වුද්ධි, ආය, ච/ජ → ක/ග
    function nanubandha(b, sfx, e, kag) {
        const out = [], E = S(e), lv = b.slice(-1), rows = [[`${S(b)} + ${sfx}`, R.nanu]], hide = /^ණ්‍ය$|^ණ$|^ණී$/.test(sfx) ? [[`${S(b)} + ~ණ්~ + ${E}`, R.nalopo]] : [], pre = rows.concat(hide);
        if (lv === 'ā') { const y = b + 'y'; out.push({ body: y + e, rows: [...pre, [`[${S(b)} → ${S(y)}] + ${E}`, sutta(564)], NY(y, e)] }); return out; }
        if (isV(lv)) { const g = gunaOf(b); if (!g) return out; const y = g.slice(0, -1) + (/e$/.test(g) ? 'āy' : 'āv'); out.push({ body: y + e, rows: [...pre, [`${chg(b, g)} + ${E}`, R.vuddhi], [`${chg(g, y)} + ${E}`, KRU.avaya], NY(y, e)] }); return out; }
        const vu = vudOf1(b), K = { c: 'k', j: 'g' }[phones(b).slice(-1)[0]];
        if (b === 'han') out.push({ body: 'ghāt' + e, rows: [...pre, [`[හන් → ඝාත්] + ${E}`, sutta(544)], NY('ghāt', e)] });
        const forms = vu ? [[vu, [[`${chg(b, vu)} + ${E}`, R.vuddhi]]]] : [[b, []]]; if (vu && /a[^aāiīuūeo]h?$/.test(b)) forms.push([b, [[`${S(b)} + ${E}`, 'ඝටාදීනං වා.', NOVUD]]]);
        forms.forEach(([x, q]) => { if (kag && K) { const y = x.slice(0, -1) + K; out.push({ body: y + e, rows: [...pre, ...q, [`${S(lastC(x)[0])}[${S(lastC(x)[1])} → ${S(K)}] + ${E}`, sutta(554)], NY(y, e)] }); } out.push({ body: x + e, rows: [...pre, ...q, NY(x, e)] }); });
        return out;
    }
    /* උපසර්ග සන්ධිය: pfx + body → target ; පියවර නැත්නම් [] ; නොහැකි නම් null */
    const PV = { 'nī': ['ni', 'nī'], ud: ['u', 'ud'], dur: ['du'], 'duṃ': ['du'], ava: ['ava', 'o'], o: ['o'], pati: ['pati', 'paṭi'], 'paṭi': ['paṭi', 'pati'], sam: ['saṃ'], 'paṭī': ['paṭi'], ni: ['ni'] };
    const UPAS = new Set('pa parā ni nī u ud du dur saṃ sam vi ava o anu pari adhi abhi pati paṭi su ā ati api apa upa pura'.split(' '));
    function upaJoin(pfx, body, target) {
        let sets = [[]]; pfx.forEach(p => { sets = [].concat(...sets.map(s => (PV[p] || [p]).map(x => s.concat([[p, x]])))); });
        for (const s of sets) {
            const pre = [], show = (a, b, rule) => pre.push([`${a} → ${b}`, rule]), ps = s.map(x => x[1]), P = k => ps.map((x, i) => (i === k ? null : S(x)));
            s.forEach(([a, x], i) => { const nm = x === 'paṭi' && a === 'pati' ? 'ක්වචි පටි පතිස්ස.' : x === 'o' && a === 'ava' ? 'ඔ අවස්ස.' : ''; if (nm) pre.push([s.map((y, j) => (j === i ? `[${S(a)} → ${S(x)}]` : j < i ? S(y[1]) : S(y[0] === 'ava' || y[0] === 'pati' ? y[0] : y[1]))).concat(S(body)).join(' + '), nm]); });
            const last = ps[ps.length - 1], alts = [[ps, body, []]], head = ps.slice(0, -1).map(S).concat('').join(' + ');
            if (/[aiu]$/.test(last) && /^v/.test(body) && /bb/.test(target)) { const y = 'bb' + body.slice(1), q = [[`${head}${S(last)} + [${S('v' + body[1])} → ${S('vv' + body[1])}]${S(body.slice(2))}`, KRU.dbl], [`${head}${S(last)} + [${S('vv' + body[1])} → ${S('bb' + body[1])}]${S(body.slice(2))}`, KRU.bba]]; alts.push([ps.slice(0, -1).concat(last + y), null, q]); }
            if (last === 'saṃ' && /^ñ/.test(body)) alts.push([ps.slice(0, -1).concat('sañ' + body), null, [[`${head}ස[ං → ඤ්] + ${S(body)}`, KRU.vagganta]]]);
            if (last === 'ni' && /^k/.test(body) && !/^kh/.test(body)) { const k = 'kh' + body.slice(1), y = 'k' + k; alts.push([ps.slice(0, -1).concat('ni' + y), null, [[`${head}නි + [${S(body.slice(0, 2))} → ${S(k.slice(0, 3))}]${S(body.slice(2))}`, 'දො ධස්ස ච. (චසද්දෙන)'], [`${head}නි + [${S(k.slice(0, 3))} → ${S(y.slice(0, 4))}]${S(body.slice(2))}`, KRU.vagge]]]); }
            const sn = ps.findIndex((x, i) => x === 'saṃ' && /^[nñm]/.test(ps[i + 1] || body)); if (sn >= 0) { const nx = ps[sn + 1] || body, m = 'sa' + nx[0]; alts.push([ps.slice(0, sn).concat(m, ps.slice(sn + 1)), body, [[ps.slice(0, sn).map(S).concat(`ස[ං → ${S(nx[0])}]`, ps.slice(sn + 1).map(S), S(body)).join(' + '), KRU.vagganta]]]); }
            if (/^(pa|pari)$/.test(last) && /^n[^n]/.test(body) && /ṇ/.test(target)) { const y = 'ṇ' + body.slice(1); alts.push([ps, y, [[`${head}${S(last)} + ${chg(body, y)}`, R.kvacidhatu]]]); }
            const va = ps.findIndex((x, i) => x === 'vi' && ps[i + 1] === 'ā'); if (va >= 0) alts.push([ps.slice(0, va).concat('vyā', ps.slice(va + 2)), body, [['ව් - ඉ + ආ', R.viyoj], ['ව් + [ඉ → ය්] + ආ', 'ඉවණ්ණො යං නවා.'], [`ව් + ය් + ආ → ${S(/by/.test(target) ? 'byā' : 'vyā')}`, R.naye]].map(([f, q]) => [ps.slice(0, va).map(S).concat(f, ps.slice(va + 2).map(S), S(body)).join(' + '), q])]);
            if (last === 'vi' && /^[aā]/.test(body)) alts.push([ps.slice(0, -1).concat('vy' + body), null, [[`${head}ව් - ඉ + ${S(body)}`, R.viyoj], [`${head}ව් + [ඉ → ය්] + ${S(body)}`, 'ඉවණ්ණො යං නවා.'], [`${head}ව් + ය් + ${S(body)} → ${head}${S((/by/.test(target) ? 'by' : 'vy') + body)}`, R.naye]]]);
            for (const [q, bd, rows] of alts) {
                const parts = (bd === null ? q : q.concat(bd)).filter(Boolean), by = target.replace(/by(?=[aā])/g, 'vy');
                if (parts.join('') === target || rows.length && parts.join('') === by) return { plain: !pre.length && !rows.length, rows: pre.concat(rows) };
                if (parts.length < 2) continue;
                const j = joinAll(parts, rows.length ? by : target); if (!j) continue;
                const bad = j.some(x => /~[^~]*~/.test(x.formula)) && /^(a|ā)[^aāiīuūeo]/.test(body) && 0; if (bad) continue;
                return { plain: false, rows: pre.concat(rows, j.map(x => [x.formula, x.rule, x.note])), ny: j.length && j[j.length - 1].rule === R.naye };
            }
        }
        return null;
    }
    function nayaKita(r) {
        if (!r.root || r.ctype || r.deriv === 'taddhita' || TENSE[r.pos]) return null;
        if (r.root === '√ādā') { r = Object.assign({}, r, { root: '√dā 1', con: r.con.split('\n')[0].replace(/√ādā( > [^+]*?)?(?= \+|$)/, 'ā + √dā') }); if (!/√dā/.test(r.con)) return null; }
        let key = kitaSuffix(r); if (!key && /^(abs|ger)$/.test(r.pos)) key = /√i \+ tya$/.test(r.con) ? 'tya' : /√\S+( \d)? \+ \*?i?ya( > \S+)?$/.test(r.con) ? 'ya:abs' : ''; if (!key && /^\*?(i?ya|eyya|tya)$/.test(r.suffix) && /^(ptp|adj|nt)$/.test(r.pos)) key = 'ya:ptp';
        const sx = (key || r.suffix || '').replace(/:.*/, ''), b = strip(r.root), stem = r.lemma, pfx = prefixesOf(r).filter(p => p[0] !== '['); if (!sx || pfx.some(p => !UPAS.has(p))) return null;
        const line = r.con.split('\n').find(l => l.indexOf('√') !== -1) || r.con.split('\n')[0] || ''; if (readCon(line).length > pfx.length + 2 && !/\[/.test(line)) return null;
        const base = baseOf(r), th = base && readCon(line).some(p => lastForm(p) === base) || base && /\b(caus|pass)\b/.test(vtype(r)) ? base : '', vt = vtype(r), isCaus = /e$/.test(th) && th !== 'gahe';
        const abs = /^(abs|ger)$/.test(r.pos), nonfin = abs || r.pos === 'inf', masc = r.pos === 'masc' || r.pos === 'adj', act = /\b(act|abstr)\b/.test(r.grammar);
        const cands = []; let target = stem, kicca = false, tailA = false;
        // open: ප්‍රත්‍යය යෙදීමේ පියවර; theme: කඳ පියවර පළමුව (කාරිත) හෝ ප්‍රත්‍යයෙන් පසුව (විකරණ)
        const add = (open, list, T, useTheme) => list.forEach(x => cands.push({ open, x, T, useTheme }));
        const K = (T, rule, kat) => x => [[`${S(x)} + ${T}`, rule]].concat(kat ? [[`${S(x)} + ${T}`, KRU.kattari]] : []);
        const bodies = (T, nit) => { const o = []; if (!isCaus) { o.push(...takara(b, T, r, pfx)); if (!isV(b.slice(-1))) { o.push(ikara(b, T, '', nit)); const g = gunaOf(b); if (g) { const y = ikara(g, T, '', 0); y.rows.unshift([`${S(b)} + ඉ + ${S(T)}`, R.yatha], [`${chg(b, g)} + ඉ + ${S(T)}`, 'අඤ්ඤෙසු ච.']); y.rows.splice(2, 1); o.push(y); } if (!nit && b === 'gah') o.push({ body: 'gahe' + T, rows: [[`ගහ් + ඉ + ${S(T)}`, R.yatha], [`ගහ් + [ඉ → එ] + ${S(T)}`, 'තෙසු වුද්ධිලොපාගමවිකාරවිපරිතාදෙසා ච.'], NY('gah', 'e', T)] }); if (nit && b === 'vas') o.push({ body: 'vusi' + T, rows: [[`වස් + ඉ + ${S(T)}`, R.yatha], [`[ව → උ]ස් + ඉ + ${S(T)}`, sutta(614)], [`ව් + උස් + ඉ + ${S(T)}`, sutta(614), '(වකාරාගමො)'], NY('v', 'us', 'i', T)] }); } else if (/[iīuū]$/.test(b) && !nit) { const g = gunaOf(b), y = g.slice(0, -1) + (/e$/.test(g) ? 'ay' : 'av'); o.push({ body: y + 'i' + T, rows: [[`${S(b)} + ඉ + ${S(T)}`, R.yatha], [`${chg(b, g)} + ඉ + ${S(T)}`, 'අඤ්ඤෙසු ච.'], [`${chg(g, y)} + ඉ + ${S(T)}`, /e$/.test(g) ? KRU.aya : KRU.ava], NY(y, 'i', T)] }); } } return o; };
        const themed = (T, nit) => { if (!th) return []; const o = [ikara(th, T, '', nit)]; if (/[eo]$/.test(th) && !(nit && isCaus)) o.unshift({ body: th + T, rows: [] }); return o; };
        if (/^(i?ta|i?na|i?ṇa|inna|anna|iṇṇa|īna|i?tavant|i?tāvī)$/.test(sx) && !/^(ina|ṇa)$/.test(sx) || /^(na|ṇa|ina)$/.test(sx) && r.pos === 'pp') {
            const T = /tavant$/.test(sx) ? 'tavantu' : /tāvī$/.test(sx) ? 'tāvī' : 'ta', kat = T !== 'ta' || KATTARI.has(b) && !isCaus; if (T === 'tavantu') target = stem + 'u';
            const open = K(S(T), kat ? sutta(612) : sutta(622), kat); add(open, bodies(T, 1), T); add(open, themed(T, 1), T, 1);
        } else if (/^i?ti$/.test(sx)) { add(K('ති', sutta(599)), takara(b, 'ti', r, pfx), 'ti'); }
        else if (/^(i?tabba|i?tuṃ|i?tave|i?tvā|i?tvāna|i?tūna|i?tuna|i?tar)$/.test(sx)) {
            const T = sx.replace(/^i(?=t)/, '').replace('tūna', 'tuna').replace('tar', 'tu'), rule = T === 'tabba' ? sutta(545) : T === 'tu' ? sutta(568) : /^tu[ṃ]$|^tave$/.test(T) ? sutta(636) : sutta(640); kicca = T === 'tabba';
            if (T === 'tu') target = stem.replace(/ar$/, 'u'); if (T === 'tuna' && /tūna$/.test(stem)) return null;
            const open = K(S(T), rule, T !== 'tabba'); add(open, bodies(T, 0), T); add(open, themed(T, 0), T, 1);
        } else if (sx === 'tya') {
            add(K('ත්වා', sutta(640), 1), [{ body: 'cca', rows: [['ඉ + [ත්වා → රච්ච]', sutta(643), '(යොගවිභාගෙන)'], ['~ඉ~ + ~ර~ච්ච', sutta(558)]] }], 'tvā');
        } else if (key === 'ya:abs') {
            const T = 'tvā', open = K('ත්වා', sutta(640), 1), o = [], [h, c] = lastC(b), Y = x => [`${S(x)} + [ත්වා → ය]`, sutta(641)], M = { m: 'mma', h: 'yha', d: 'jja', bh: 'bbha' }[c];
            if (!isCaus) {
                if (/ā$/.test(b)) o.push({ body: b + 'ya', rows: [Y(b), NY(b, 'ya')] });
                if (/[īū]$/.test(b)) o.push({ body: b.slice(0, -1) + RASSA[b.slice(-1)] + 'yya', rows: [Y(b), [`${S(b)} + [ය → ය්‍ය]`, KRU.dbl], [`${chg(b, b.slice(0, -1) + RASSA[b.slice(-1)])} + ය්‍ය`, KRU.rassa]] });
                if (b === 'si') o.push({ body: 'sāya', rows: [Y(b), ['[සි → සා] + ය', R.kvacidhatu], NY('sā', 'ya')] });
                if (M) o.push({ body: h + M, rows: [[`${S(h)}~${S(c)}~ + [ත්වා → ${S(M)}]`, sutta(645)]] });
                if (/^[cn]$/.test(c)) o.push({ body: h + 'cca', rows: [[`${S(b)} + [ත්වා → රච්ච]`, sutta(643)], [`${S(h)}~${S(c)}~ + ~ර~ච්ච`, sutta(558)]] });
                if (c) o.push({ body: b + 'iya', rows: [Y(b), [`${S(b)} + ඉ + ය`, R.yatha], NY(b, 'i', 'ya')] });
            }
            add(open, o, T); if (th && !/[eo]$/.test(th)) { const X = th.slice(0, -1); add(open, [{ body: X + 'iya', rows: [Y(th), [`${S(th)} + ඉ + ය`, R.yatha], [`${S(X)} - ${S(th.slice(-1))} + ඉ + ය`, R.viyoj], [`${S(X)} - ~${S(th.slice(-1))}~ + ඉ + ය`, R.saralopo], NY(X, 'i', 'ya')] }], T, 1); }
        } else if (/^(anīya|aniya|aṇīya)$/.test(sx)) {
            kicca = true; const o = [].concat(...saradi(b, 'anīya').concat(/[rhm]$/.test(b) ? saradi(b, 'aṇīya').map(x => ({ body: x.body, rows: [[`${S(b)} + අ[නී → ණී]ය`, sutta(550)], ...x.rows] })) : [])); if (!isCaus) add(K('අනීය', sutta(545)), o, 'anīya'); else add(K('අනීය', sutta(545)), saradi(th, 'anīya', 'nv'), 'anīya', 1);
        } else if (key === 'ya:ptp') {
            kicca = true; const o = [], [h, c] = lastC(b), q = sutta(556), M = { d: 'jja', m: 'mma', j: 'gga', h: 'yha' }[c]; if (isCaus) return null;
            if (/ā$/.test(b)) o.push({ body: b.slice(0, -1) + 'eyya', rows: [[`${S(b.slice(0, -1))} - ආ + ණ්‍ය`, R.viyoj], [`${S(b.slice(0, -1))} + [ආ + ණ්‍ය → එය්‍ය]`, q], NY(b.slice(0, -1), 'eyya')] });
            if (M) o.push({ body: h + M, rows: [[`${S(h)} + [${S(c)} + ණ්‍ය → ${S(M)}]`, q]] });
            if (b === 'bhū') o.push({ body: 'bhabba', rows: [[`භ් - ඌ + ණ්‍ය`, R.viyoj], [`භ් + [ඌ + ණ්‍ය → අබ්බ]`, sutta(555)], NY('bh', 'abba')] });
            if (c === 'j' && vudOf1(b)) { const g = vudOf1(b); o.push({ body: lastC(g)[0] + 'gga', rows: [[`${S(b)} + ණ්‍ය`, R.nanu], [`${chg(b, g)} + ණ්‍ය`, R.vuddhi], [`${S(lastC(g)[0])} + [ජ් + ණ්‍ය → ග්ග]`, q]] }); }
            if (/^[cj]$/.test(c)) nanubandha(b, 'ණ්‍ය', 'ya', true).forEach(x => o.push({ body: x.body, rows: x.rows }));
            if (/^(kar|bhar)$/.test(b) && r.suffix === 'tya') { const e = b === 'kar' ? 'icca' : 'cca', bb = [[`${S(h)}~ර්~ + ~ර්~ඉච්ච`, sutta(558)]]; add(x => [[`${S(x)} + රිච්ච`, sutta(557), b === 'kar' ? '' : '(‘රිච්චා’ති යොගවිභාගෙන)']], b === 'kar' ? [{ body: 'kicca', rows: [...bb, ...elide('k', 'a', 'icca'), NY('k', 'icca')] }] : [{ body: 'bhacca', rows: [...bb, [`භ + ~ඉ~ච්ච`, sutta(558), '(සරලොපො)']] }], ''); }
            if (c) { const z = nanubandha(b, 'ණ්‍ය', 'ya', false).filter(x => x.rows.length); z.forEach(x => { const X = x.body.slice(0, -2), rw = x.rows.slice(0, -1); o.push({ body: X + 'iya', rows: [...rw, [`${S(X)} + ඉ + ය`, R.yatha], NY(X, 'i', 'ya')] }); }); }
            add(K('ණ්‍ය', sutta(552)), o, 'ya');
        } else if (/^(ana|aṇa|anā|aṇā)$/.test(sx)) {
            const fem = /ā$/.test(sx); if (fem) { target = stem.replace(/ā$/, 'a'); tailA = true; }
            const rule = fem ? sutta(599) : act ? sutta(596) : sutta(597), open = x => [[`${S(x)} + යු`, rule], [`${S(x)} + [යු → අන]`, R.anaka]];
            const n = x => saradi(x, 'aṇa', isCaus || x === th ? 'nv' : '').map(y => ({ body: y.body, rows: [[`${S(x)} + [අන → අණ]`, sutta(550)], ...y.rows] }));
            if (!isCaus) { add(open, saradi(b, 'ana'), ''); if (/[rh]$/.test(b) || b === 'ram') add(open, n(b), ''); }
            if (th) { add(open, saradi(th, 'ana', 'nv'), '', 1); if (/[rh][eaā]$/.test(th)) add(open, n(th), '', 1); }
        } else if (sx === 'aka' || sx === '*aka') {
            const open = x => [[`${S(x)} + ණ්වු`, sutta(568)]];
            const an = (x, l) => l.map(y => { const i = y.rows.findIndex(z => z[1] === R.nanu); y.rows.splice(i + 1, 0, [`${S(x)} + [ණ්වු → අක]`, R.anaka]); return y; });
            if (!isCaus) add(open, an(b, nanubandha(b, 'ණ්වු', 'aka', false)), ''); else add(x => [[`${S(x)} + ණ්වු`, sutta(568)], [`${S(x)} + [ණ්වු → අක]`, R.anaka]], saradi(th, 'aka', 'nv'), '', 1);
            if (th && !isCaus) add(x => [[`${S(x)} + ණ්වු`, sutta(568)], [`${S(x)} + [ණ්වු → අක]`, R.anaka]], saradi(th, 'aka', 'nv'), '', 1);
        } else if (sx === 'a' || sx === '*a') {
            if (/^(fem|ind)$/.test(r.pos)) return null;
            const ay = /[iīuū]$/.test(b) ? saradi(b, 'a') : []; if (isCaus) return null;
            add(K('අ', sutta(568)), ay, '');
            if (!isV(b.slice(-1)) && !vudOf1(b) && !/[cj]$/.test(b) && !th) add(K('අ', sutta(568)), [{ body: b + 'a', rows: [NY(b, 'a')] }], '');
            add(K('ණ', r.pos === 'adj' ? sutta(577) : sutta(580)), nanubandha(b, 'ණ', 'a', true).filter(x => !x.rows.some(y => y[2] === NOVUD)), '');
            if (!th) add(K('අ', sutta(568)), saradi(b, 'a', 'nv').concat(/[iīuū]$/.test(b) ? [] : []), '');
            if (!th && gunaOf(b) && !isV(b.slice(-1))) add(K('අ', sutta(568)), saradi(b, 'a'), '');
        } else if (sx === 'ā') {
            if (r.pos !== 'fem' || isCaus) return null; target = stem.replace(/ā$/, 'a'); tailA = true;
            const open = K('අ', sutta(599)); add(open, saradi(b, 'a', 'nv'), ''); if (th) add(open, saradi(th, 'a', 'nv'), '', 1);
        } else if (sx === 'i') { if (!/^(dā|dhā)$/.test(b)) return null; add(K('ඉ', sutta(598)), saradi(b, 'i'), ''); }
        else if (sx === '*ī' || sx === 'ī' && /^(adj|masc)$/.test(r.pos)) {
            if (isCaus || r.pos === 'fem') return null; const open = K('ණී', sutta(590)); add(open, nanubandha(b, 'ණී', 'ī', false), ''); add(open, nanubandha(b, 'ණී', 'ī', true), '');
        } else if (sx === 'ū' || sx === 'rū') {
            if (!/^(ñā|gam)$/.test(b)) return null; const [h, c] = lastC(b), v = h.slice(-1), hh = h.slice(0, -1);
            add(K('රූ', b === 'gam' ? sutta(592) : sutta(593)), [{ body: hh + 'ū', rows: [[`${S(hh)}${c ? '~' + S(v + c) + '~' : '~' + S(v) + '~'} + ~ර්~ඌ`, sutta(558)], NY(hh, 'ū')] }], '');
        } else if (/^(nta|anta|māna|āna)$/.test(sx)) {
            if (!th || sx === 'āna') return null; const m = sx === 'māna', open = K(m ? 'මාන' : 'අන්ත', sutta(646), !/\bpass\b/.test(vt));
            add(open, [{ m, nta: 1 }], m ? 'māna' : 'anta', 1);
        } else return null;
        const pS = pfx.map(p => S((PV[p] || [p])[0])), P = pS.length ? pS.join(' + ') + ' + ' : '', dh = dhatuSteps(r.root, pS.join(' + '));
        for (const cd of cands) {
            let rows, body, x = cd.x;
            if (cd.useTheme) {
                const tail = cd.T ? ' + ' + S(cd.T) : ' + ' + (/^(ana|aṇa)/.test(sx) ? 'අන' : sx === 'aka' ? 'අක' : sx === 'ā' ? 'අ' : sx), k = kanda(r, b, th, tail); if (!k) continue;
                const B = k.base || th;
                if (x.nta) { if (x.m) x = { body: B + 'māna', rows: [NY(B, 'māna')] }; else if (/[eo]$/.test(B)) x = { body: B + 'nta', rows: [[`${S(B)} + ~අ~න්ත`, KRU.paro]] }; else x = { body: B.slice(0, -1) + 'anta', rows: [...elide(B.slice(0, -1), B.slice(-1), 'anta'), NY(B.slice(0, -1), 'anta')] }; if (x.body && B !== th && cd.x.m && !target.endsWith(x.body)) { const y = B.slice(0, -1) + RASSA[B.slice(-1)]; if (RASSA[B.slice(-1)]) x = { body: y + 'māna', rows: [[`${chg(B, y)} + මාන`, R.kvacidhatu], NY(y, 'māna')] }; } }
                else if (k.base && k.base !== th) { const lv = k.base.slice(-1); x = { body: x.body, rows: x.rows.map(z => [z[0].split(`${S(th)} +`).join(`${S(k.base)} +`).split(` - ${S(th.slice(-1))} `).join(` - ${S(lv)} `).split(`~${S(th.slice(-1))}~`).join(`~${S(lv)}~`), z[1], z[2]]) }; }
                rows = k.first ? [...k.rows, ...cd.open(B), ...x.rows] : [...cd.open(b), ...k.rows, ...x.rows]; body = x.body;
            } else { rows = [...cd.open(b), ...x.rows]; body = x.body; }
            const j = pfx.length ? upaJoin(pfx, body, target) : body === target ? { plain: true, rows: [] } : null; if (!j) continue;
            const steps = dh.slice(); rows.forEach(([f, rule, note], i) => { const ny = rule === R.naye && f.indexOf('→') < 0; steps.push(st(P + f + (ny && i === rows.length - 1 ? ` → ${j.plain ? '\u0000' + S(target) : P + S(body)}` : ''), rule, note)); });
            steps.forEach(s => { const i = s.formula.indexOf('\u0000'); if (i >= 0) s.formula = s.formula.slice(0, i) + s.formula.slice(i + 1); });
            j.rows.forEach(([f, rule, note]) => steps.push(st(f, rule, note)));
            const f0 = S(target); steps.push(st(f0, kicca ? R.kicca : R.annekita));
            let fin = f0; if (tailA) { const X = S(target.slice(0, -1)); fin = S(stem); steps.push(st(f0, R.nama), st(`${f0} + ආ`, ITTHI), st(`${X} - අ + ආ`, R.viyoj), st(`${X} - ~අ~ + ආ`, R.saralopo), st(`${X} + ආ → ${fin}`, R.naye), st(fin, R.nama)); }
            else steps.push(st(fin, R.nama, nonfin ? NIPATA : ''));
            return { kind: 'kitaka', title: kicca ? 'කිච්ච සාධනය (රූපසිද්ධි සූත්‍ර නයින්)' : 'කිතක සාධනය (රූපසිද්ධි සූත්‍ර නයින්)', steps, final: fin, level: 'naya', gen: true, books: [] };
        }
        return null;
    }

    /* ---------- තද්ධිත: පොතේ සාධනය නැති පද, පොතේ නයින් ----------
       ප්‍රකෘතිය හා ප්‍රත්‍යය ශබ්දකෝෂයෙන්; පියවර සූත්‍ර අනුව. ලැබෙන රූපය පදයම නොවේ නම් කිසිවක් නොකියයි.
       අර්ථ කිහිපයක් ඇති ප්‍රත්‍යයවල (ණික, ඉය, ණ …) විග්‍රහය අනුමාන නොකරයි. */
    const TDROP = new Set('go sa araha ka ya ta ima amu asu eka dvi ti catu pañca cha satta aṭṭha nava dasa'.split(' '));
    const PERSON_N = new Set('samaṇa brāhmaṇa muni dūta kulaputta adhipati paṇḍita sakhi pisuṇa suci issara dāsa cora'.split(' '));
    const YASS = { t: 'cc', d: 'jj', n: 'ññ', 'ṇ': 'ññ', l: 'll', s: 'ss', j: 'jj', g: 'gg', k: 'kk', c: 'cc', p: 'pp', b: 'bb', bh: 'bbh', m: 'mm', th: 'cch', dh: 'jjh', kh: 'kkh' };
    const RASSA_ = w => (/[āīū]$/.test(w) ? w.slice(0, -1) + RASSA[w.slice(-1)] : '');
    function genOf(w, pat) {
        const fem = / fem$/.test(pat) && !pick(w, p => / masc$/.test(p) || /^\S+ (adj|pp)/.test(p));
        if (/[vm]ant$/.test(w)) return w.slice(0, -3) + 'ato';
        return /a$/.test(w) ? w + 'ssa' : /ā$/.test(w) ? w + 'ya' : /[iī]$/.test(w) ? (fem ? w.slice(0, -1) + 'iyā' : /ī$/.test(w) ? w.slice(0, -1) + 'ino' : w + 'ssa') : /u$/.test(w) ? (fem ? w + 'yā' : w + 'ssa') : '';
    }
    function nayaTaddhita(r) {
        if (r.deriv !== 'taddhita' || r.ctype || !r.suffix) return null;
        const lines = r.con.split('\n'), parts = cleanPali(lines[lines.length - 1]).split(' + ').map(x => lastForm(x).replace(/[*[\]]/g, '').trim()); if (parts.length !== 2) return null;
        const B = parts[0], sx = r.suffix.replace('*', ''), stem = r.lemma, adjP = p => /^\S+ (adj|pp|ptp|prp)/.test(p);
        // සඞ්ඛ්‍යාව: පූරණ (ම), වාර (ක්ඛත්තුං), විභාග (ධා)
        if (/^(ma|kkhattuṃ|dhā)$/.test(sx) && /^(pañca|satta|aṭṭha|nava|(\S+)?dasa)$/.test(B)) {
            const [v, cut, P, rl] = { ma: [B + 'nnaṃ', 'pūraṇo', 'ම', 406], 'kkhattuṃ': [B, 'vāre', 'ක්ඛත්තුං', 419], 'dhā': [B + 'hi', 'vibhāgehi', 'ධා', 420] }[sx], V = S(v), C = S(cut); if (B + sx !== stem) return null;
            const s = [st(`${V} ${C}`, R.jina), st(`${V} ${C} + ${P}`, sutta(rl)), st(`${V} ~${C}~ + ${P}`, R.vutt), st(`${S(B)} + ${P}`, R.vibhlopa), st(S(stem), R.nama)];
            if (sx !== 'ma') s.push(st(`${S(stem)} + සි`, 'ලිඞ්ගත්ථෙ පඨමා.'), st(`${S(stem)} + ~සි~`, 'සබ්බාසමාවුසොපසග්ගනිපාතාදීහි ච.'));
            return { kind: 'taddhita', title: 'තද්ධිත සාධනය (රූපසිද්ධි සූත්‍ර නයින්)', vig: `${V} ${C}`, vigSanna: 3, steps: lopaSteps(s), final: S(stem), level: 'naya', gen: true, books: [] };
        }
        if (B.length < 3 || TDROP.has(B) || !/^[a-zāīūṅñṭḍṇḷṃ]+$/.test(B) || !/[aāiīuū]$|[vm]ant$/.test(B) || /^(sa|saha) \+/.test(cleanPali(lines[0])) || /^sa/.test(B) && r.from && B !== r.from && B.endsWith(r.from)) return null;
        const np = pick(B, isNoun), ap = pick(B, adjP), any = np || ap; if (!any) return null;
        const isAdj = ap && (!np || ap[1] >= np[1] || /nt$/.test(np[0])), qual = isAdj || PERSON_N.has(B), pat = any[0], lv = isV(B.slice(-1)) ? B.slice(-1) : '', body = lv ? B.slice(0, -1) : B;
        const nt = /^[vm]ant$/.test(sx), out = nt ? stem + 'u' : stem, steps = []; let cur = '', vig = '';
        // විග්‍රහය → ප්‍රත්‍යය → වුත්තට්ඨාන → විභත්ති ලොපය
        const head = (w, rest, P, rule, note) => { vig = S(rest[0] === '<' ? `${rest.slice(1)} ${w}` : `${w} ${rest}`); const cut = rest[0] === '<' ? `~${S(rest.slice(1))}~ ${S(w)}` : `${S(w)} ~${S(rest)}~`; steps.push(st(vig, R.jina), st(`${vig} + ${P}`, rule, note), st(`${cut} + ${P}`, R.vutt), st(`${S(B)} + ${P}`, R.vibhlopa)); };
        const plain = (P, rule, note) => { steps.push(st(S(B), R.jina), st(`${S(B)} + ${P}`, rule, note)); };
        const push = a => a.forEach(x => steps.push(st(...x)));
        const fuse = (h, T) => { push([[`${S(h)} + ${S(T)} → ${S(h + T)}`, R.naye]]); cur = h + T; };
        const drop = T => { push([[`${S(body)}-${S(lv)} + ${S(T)}`, R.viyoj], [`${S(body)}-~${S(lv)}~ + ${S(T)}`, R.saralopo]]); fuse(body, T); };
        // ණානුබන්ධය: වියොජනය, ණ ලොපය, ආදි වුද්ධිය, ස්වර ලොපය
        const nanu = (T, vudOn, X0) => {
            const X = X0 || S(T), m = body.match(/^([^aāiīuūeo]*)([aiu])(.+)$/), v = vudOn && m ? { a: 'ā', i: 'e', u: 'o' }[m[2]] : ''; if (vudOn && !v) return '';
            const hd = x => (v ? `${m[1] ? S(m[1]) + '-' : ''}${x} ${S(m[3])}` : S(body)), a = hd(v && S(m[2])), b = v ? hd(S(v)) : a;
            push([[`${a}-${S(lv)} + ණ්-${X}`, R.viyoj], [`${a}-${S(lv)} + ~ණ්~-${X}`, sutta(363)]]);
            if (v) push([[`${hd(`${S(m[2])}→${S(v)}`)}-${S(lv)} + ${X}`, 'වුද්ධාදිසරස්ස වාසංයොගන්තස්ස සණෙ ච. අයුවණ්ණානඤ්චායො වුද්ධී.']]);
            push([[`${b}-~${S(lv)}~ + ${X}`, T[0] === 'y' ? sutta(369) : R.saralopo].concat(T[0] === 'y' && /[iī]/.test(lv) ? ['(චසද්දෙන ඉවණ්ණලොපො)'] : [])]);
            return v ? m[1] + v + m[3] : body;
        };
        const vud = r.suffix[0] === '*', light = /^[^aāiīuūeo]*[aiu]([kgcjṭḍtdpb]h|[^aāiīuūeo])[aāiīuūeo]/.test(B);
        if (/^(tta|tā|ttana)$/.test(sx)) {
            if (/āyita$/.test(B)) return null;
            if (sx === 'tā' && r.pos !== 'fem' || sx !== 'tā' && r.pos !== 'nt' && r.pos !== 'masc') return null; const g = genOf(B, pat); if (!g) return null;
            if (B === 'deva' && sx === 'tā') head('devo', 'eva', 'තා', sutta(380), '(තාති යොගවිභාගෙන සකත්ථෙ)'); else head(g, 'bhāvo', S(sx), sutta(387), sx === 'ttana' ? '(තුසද්දග්ගහණෙන)' : ''); cur = B + sx;
            const sh = RASSA_(B); if (cur !== stem && sh && sh + sx === stem) { push([[`${chg(B, sh)} + ${S(sx)}`, KRU.rassa]]); cur = stem; }
        } else if (nt || sx === 'vī' || sx === 'ī' && /^(adj|masc)$/.test(r.pos) && !vud) {
            if (!np || sx === 'ī' && !/[aā]$/.test(B) || sx === 'vant' && !/[aā]$/.test(B) || sx === 'mant' && /[aā]$/.test(B)) return null;
            const n = B === 'bhaga' ? 'bhago' : nomOf(B, np[0]), T = nt ? sx + 'u' : sx; if (!n) return null;
            head(n, 'assa atthi', S(T), sutta({ vant: 402, mant: 403, 'vī': 398, 'ī': 400 }[sx]));
            if (sx === 'ī') drop(T); else { cur = B + T; const sh = RASSA_(B); if (cur !== out && sh && sh + T === out) { push([[`${chg(B, sh)} + ${S(T)}`, KRU.rassa]]); cur = out; } }
        } else if (/^(tara|tama)$/.test(sx)) {
            if (!ap || B === 'añña') return null; const n = nomOf(B, 'a masc'); if (!n) return null; head(n, '<visesena', S(sx), sutta(390)); cur = B + sx;
        } else if (sx === 'so' && r.pos === 'ind') {
            plain('සො', sutta(420), '(චසද්දෙන)'); cur = B + 'so';
        } else if (sx === 'to' && r.pos === 'ind') {
            push([[S(B), COMMON4[0]], [`${S(B)} + ස්මා`, COMMON4[1]], [`${S(B)} + ස්මා→තො`, sutta(260)]]); cur = B + 'to';
            const sh = RASSA_(B); if (cur !== stem && sh && sh + 'to' === stem) { push([[`${chg(B, sh)} + තො`, KRU.rassa]]); cur = stem; }
            return cur === stem ? { kind: 'taddhita', title: 'විභත්තිප්පච්චයන්ත පද සාධනය (රූපසිද්ධි සූත්‍ර නයින්)', vig: '', vigSanna: 5, steps, final: S(stem), level: 'naya', gen: true, indecl: true, books: [] } : null;
        } else if (sx === 'ka' && !vud) {
            // පොතේ “දයාලු එව දයාලුකො” නයින් සකත්ථයෙහි
            const n = nomOf(B, np && !isAdj ? np[0] : 'a masc'); if (!n) return null; head(n, 'eva', 'ක', sutta(224), '(පුන සබ්බතොග්ගහණෙන හීනාදිතොපි කො)'); cur = B + 'ka';
            const sh = RASSA_(B); if (cur !== stem && sh && sh + 'ka' === stem) { push([[`${chg(B, sh)} + ක`, KRU.rassa]]); cur = stem; }
        } else if (sx === 'ika' && lv) {
            if (!vud && light) { plain('ඉක', sutta(378), '(චසද්දෙන ඉකප්පච්චයො)'); drop('ika'); }
            else { plain('ණික', sutta(374)); const b = nanu('ika', vud); if (!b) return null; fuse(b, 'ika'); }
        } else if (/^(ima|iya)$/.test(sx) && !/^(sata|sahassa)$/.test(B) && !vud && r.pos === 'adj' && lv) { plain(S(sx), sutta(378)); drop(sx); }
        else if (sx === 'ālu' && np && lv) { const n = nomOf(B, np[0]); head(n, `${n.endsWith('aṃ') ? 'bahulaṃ' : /fem/.test(np[0]) ? 'bahulā' : 'bahulo'} assa`, 'ආලු', sutta(384)); drop('ālu'); }
        else if (sx === 'maya') { plain('මය', sutta(385)); cur = B + 'maya'; }
        else if (sx === 'a' && vud && lv && !/[uū]/.test(lv) && /^(adj|nt)$/.test(r.pos)) {
            if (r.pos === 'nt') { const g = ap && genOf(B, pat); if (!g) return null; head(g, 'bhāvo', 'ණ', sutta(388)); } else plain('ණ', sutta(376));
            const b = nanu('a', 1); if (!b) return null; fuse(b, 'a');
        } else if (/^(ya|iya|eyya)$/.test(sx) && r.pos === 'nt' && qual && lv) {
            const P = sx === 'eyya' ? 'ණෙය්‍ය' : 'ණ්‍ය', g = genOf(B, pat); if (!vud && light || !g) return null; head(g, 'bhāvo', P, sutta(387), sx === 'eyya' ? '(තුසද්දග්ගහණෙන)' : '');
            const b = nanu(sx === 'eyya' ? 'eyya' : 'ya', vud); if (!b) return null;
            if (sx === 'eyya') { fuse(b, 'eyya'); }
            else if (sx === 'iya') { push([[`${S(b)}-ඉ + ය`, TESU, '(ඉ ආගමය)'], [S(b + 'iya'), R.naye]]); cur = b + 'iya'; }
            else { const [h, c] = lastC(b), y = YASS[c]; if (!y) return null; const one = y.replace(/^./, '').replace(/^ñ$/, 'ñ'); push([[`${S(h)} ${S(c + 'ya')}→${S(one + 'a')}`, sutta(41), /^[tdnṇl]$/.test(c) ? '' : '(කාරග්ගහණෙන)'], [`${S(h)} ${S(one + 'a')}→${S(y + 'a')}`, KRU.dbl]]); cur = h + y + 'a'; }
        } else return null;
        if (cur !== out) return null;
        steps.push(st(S(out), R.nama)); if (sx === 'so') steps.push(st(`${S(out)} + සි`, 'ලිඞ්ගත්ථෙ පඨමා.'), st(`${S(out)} + ~සි~`, 'සබ්බාසමාවුසොපසග්ගනිපාතාදීහි ච.'));
        return { kind: 'taddhita', title: 'තද්ධිත සාධනය (රූපසිද්ධි සූත්‍ර නයින්)', vig, vigSanna: vig ? 3 : 5, steps: vig ? lopaSteps(steps) : steps, final: S(out), level: 'naya', gen: true, books: [] };
    }
    /* ================= පාළි විග්‍රහය (පොතේ විග්‍රහ නයින්) =================
     * ග්‍රන්ථවලින් උපුටාගත් විග්‍රහයක් නැති විට පමණි; නය නිසැක වර්ගවලට පමණක් සාදයි. */
    function nomOf(lemma, pat) {
        const g = pat.split(' ')[1];
        if (/ar$/.test(lemma)) return lemma.slice(0, -2) + 'ā';
        if (/[vm]ant$/.test(lemma)) return lemma.slice(0, -3) + 'ā';
        if (/a$/.test(lemma)) return lemma.slice(0, -1) + (g === 'nt' ? 'aṃ' : 'o');
        return /[āiīuū]$/.test(lemma) ? lemma : null;
    }
    const nounPat = w => { const f = forms(w).filter(x => x.labels && /^(a|ā|i|ī|u|ū) (masc|nt|fem)$/.test(CORE.pats[IDX[x.i].p]) && rebuilds(x, w)).sort((a, b) => IDX[b.i].f - IDX[a.i].f)[0]; return f ? CORE.pats[IDX[f.i].p] : null; };
    const rebuilds = (x, w) => IDX[x.i].stem + CORE.pats[IDX[x.i].p].split(' ')[0] === w;
    function viggahaNaya(g) {
        const r = g.r, pat = CORE.pats[g.pat]; if (!pat) return null;
        const N = nomOf(r.lemma, pat); if (!N) return null;
        const out = t => ({ text: `${t} ${N}`, level: 'naya' });
        if (/tappurisa$/.test(r.ctype) && !/alutta|tuṃ/.test(r.ctype) && /<b>/.test(r.ccon)) {
            const p = r.ccon.replace(/<\/?b>/g, '').split(' + ').map(x => x.trim());
            if (p.length !== 2 || p.some(x => !/^[a-zāīūṅñṭḍṇḷṃ]+$/.test(x)) || p[1].slice(-1) !== r.lemma.slice(-1)) return null;
            if (/^dutiyā/.test(r.ctype) && !/(ta|nna|ṇṇa|ṭṭha|ddha)$/.test(p[1])) return null;
            const B = nomOf(p[1], pat); return B ? out(`${p[0]} ${B}`) : null;
        }
        if (r.ctype || !/^[a-zāīūṅñṭḍṇḷṃ]+$/.test(r.from)) return null;
        if (r.deriv === 'taddhita') {
            const p = nounPat(r.from);
            if (/^(vant|mant|vī|ī)$/.test(r.suffix) && p && /^(masc|adj)$/.test(r.pos)) { const A = nomOf(r.from, p); return A ? out(`${A} assa atthīti`) : null; }
            if (/^(tā|tta)$/.test(r.suffix) && /a$/.test(r.from)) return out(`${r.from}ssa bhāvo`);
        }
        if (r.deriv === 'kita' && /^\*?(aka|tar|itar)$/.test(r.suffix) && /[aeoā]ti$/.test(r.from) && /^(masc|adj)$/.test(r.pos)) return out(`${r.from.slice(0, -1)}īti`);
        return null;
    }
    // ඇප් එකේ ග්‍රන්ථ පිටුවල "විග්‍රහය: …" (සමාස / තද්ධිත සාධන)
    let VIGB = null;
    function bookViggaha(g) {
        if (!VIGB) {
            VIGB = new Map();
            Object.keys(DB).forEach(sub => { if (/_sadhana$/.test(sub)) (DB[sub] || []).forEach(s => { const m = String(s.meaning || '').match(/^\s*විග්‍රහය:\s*(.+)$/); if (m && !/ධාතු|ප්‍රත්‍යය|\(/.test(m[1])) VIGB.set(toRoman(s.word), { text: m[1].replace(/<[^>]*>/g, ''), word: s.word, sub, num: s.sutta_number }); }); });
        }
        const pat = CORE.pats[g.pat], N = pat && nomOf(g.r.lemma, pat);
        return [N, g.r.lemma].map(k => VIGB.get(k)).find(Boolean) || null;
    }

    /* ================= ව්‍යාකරණ සද්දසින්ධු (data/8_sabdakosa/) =================
     * ප්‍රවිෂ්ට දෙවර්ගයකි:
     *   ධාතු  : "ධාරණෙ. (චු) දැරීමෙහි. ධාරෙති. ධාරයති. ධම්මො."
     *   පද    : "සම්මා ධීයතීති සන්ධි. (සං–ධා. ඉ. පුං.) සන්ධි නම් …" */
    const KGANA = { 'භූ': 1, 'රු': 2, 'දි': 3, 'සු': 4, 'කී': 5, 'කි': 5, 'ග': 6, 'ගහ': 6, 'ත': 7, 'චු': 8 };
    let kosaLoader = null, KMAP = null;
    const ktext = b => String(b).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    function kosaMap() {
        if (!KMAP) {
            KMAP = new Map();
            ((root.SabdaKosaIndex || {}).letters || []).forEach(m => m.w.forEach((h, i) => { const k = toRoman(String(h).replace(/[^\u0d80-\u0dff\u200d]/g, '')); if (KMAP.has(k)) KMAP.get(k).push([m.l, i]); else KMAP.set(k, [[m.l, i]]); }));
        }
        return KMAP;
    }
    function kosaParse(e) {
        const t = ktext((e.b.find(b => b[0] === 'p') || ['', ''])[1]);
        const d = t.match(/^([^()]{2,90}?)\s*\(((?:[\u0d80-\u0dff]{1,4}[.\s]*){1,2})\)\s*(.*)$/);
        const gs = d ? d[2].split(/[.\s]+/).filter(Boolean) : [];
        // ධාතු අර්ථය සත්තමියෙන් අවසන් වේ (ධාරණෙ, ගතියං, ජිගුච්ඡාසු ච); විග්‍රහයක් ප්‍රථමාවෙන්. "(ත)" = තනාදි / තප්පුරිස
        const dp = d ? toRoman(d[1]).replace(/[^a-zāīūṅñṭḍṇḷṃ ]/g, ' ').trim() : '';
        if (d && gs.length && gs.every(g => KGANA[g] || g === 'භ') && /(e|su|yaṃ|yañca|mhi|smiṃ|ani|uvi)( ?ca| pi| vā)?$/.test(dp)) {
            // සිංහල අර්ථය: "…හි" කොටස් එකක් හෝ කිහිපයක් (දැකීමෙහි. බැලීමෙහි.)
            let si = [], rest = d[3], m;
            while ((m = rest.match(/^([^.()·]{1,45}?හි)(?=[\s.,·]|$)[\s.,·]*(.*)$/))) { si.push(m[1].trim()); rest = m[2]; }
            const fs = []; for (const x of rest.split(/[.,]\s*/)) { const y = x.trim(); if (!y || / /.test(y) || y.length > 24 || /[ශෂෘඥැෑෛෞ]/.test(y) || !/^[\u0d80-\u0dff\u200d]+$/.test(y)) break; fs.push(y); }
            return { type: 'dhatu', pali: d[1].replace(/[.,\s]+$/, ''), gana: KGANA[gs[0]] || 1, si: si.join(', '), forms: fs };
        }
        // මුල ඇති "විග්‍රහය. (ව්‍යාකරණ සටහන)" යුගල
        const vig = []; let r = t.replace(/^\([^()]{1,3}\)\s*(?:රූඪිනාමයෙකි\.\s*)?/, ''), m;
        while ((m = r.match(/^\s*([^()]{4,200}?)[.]?\s*\(([^()]{1,60})\)[.]?/)) && /((පුං|ඉ|න|ත්‍රි|තිලි|අ)[.\s]*$)|^(ත|ක|බ|ද|දි|අ)[.\s]*$/.test(m[2]) && !/[ශෂෘඥැෑේෝෛෞ]/.test(m[1])) { vig.push({ text: m[1].trim(), note: m[2].trim() }); r = r.slice(m[0].length); }
        return { type: 'pada', vig, rest: r.trim() };
    }
    async function kosaEntries(keys) {
        const M = kosaMap(), seen = new Set(), at = [];
        [...new Set(keys)].forEach(k => (M.get(k) || []).forEach(x => { const id = x.join('|'); if (!seen.has(id)) { seen.add(id); at.push(x); } }));
        if (!at.length) return [];
        await Promise.all([...new Set(at.map(x => x[0]))].map(l => (root.SabdaKosaData && root.SabdaKosaData[l]) ? 0 : kosaLoader(l)));
        return at.map(([l, i]) => { const e = root.SabdaKosaData[l][i]; return Object.assign({ l, i, h: e.h, b: e.b }, kosaParse(e)); });
    }
    // පදයේ ධාතුවට ගැළපෙන සද්දසින්ධු ධාතු ප්‍රවිෂ්ට — පදයම උදාහරණයක් ලෙස දී ඇති අර්ථය මුලින්
    async function kosaRoots(r) {
        if (!r.root) return [];
        const b = strip(r.root), c = citeOf(r.root)[0];
        const nas = b.replace(/[ṅñṇnmṃ]([kgcjṭḍtdpb]h?)$/, '$1'), ks = [c, b];
        if (!isV(b.slice(-1))) ks.push(b + 'a', b + 'i', b + 'u'); if (nas !== b) ks.push(nas + 'i', nas + 'a');
        const es = (await kosaEntries(ks.filter(Boolean))).filter(e => e.type === 'dhatu');
        const mean = ((CORE.roots[r.root] || [])[4] || '').split(/[ ,-]/)[0];
        const g0 = (CORE.roots[r.root] || [0])[0], pr = r.from || r.lemma;
        es.forEach(e => {
            const f = e.forms.map(toRoman), own = f.some(x => x === r.lemma || forms(x).some(y => y.labels && IDX[y.i].p >= 0 && r.lemma === lemmaQuick(y.i)));
            e.own = own; e.score = (own ? 6 : 0) + (f.includes(pr) ? 3 : 0) + (e.gana === g0 ? 1.5 : 0) + (toRoman(e.h) === c ? 1 : 0) + (mean && toRoman(e.pali).split(/[ ,]/)[0] === mean ? 2 : 0);
        });
        return es.sort((x, y) => y.score - x.score);
    }
    // shard පූරණයකින් තොරව ලෙමාව (සරල නාම රටා සඳහා)
    const lemmaQuick = i => { const x = IDX[i], p = (CORE.pats[x.p] || '').split(' ')[0]; return /^(a|ā|i|ī|u|ū)$/.test(p) ? x.stem + p : ''; };

    /* ================= සන්ධි ================= */
    const LONG = { a: 'ā', i: 'ī', u: 'ū' }, SHORT = { 'ā': 'a', 'ī': 'i', 'ū': 'u' };
    const cls = c => ({ a: 'a', 'ā': 'a', i: 'i', 'ī': 'i', u: 'u', 'ū': 'u' }[c] || c);
    const DBL = { kh: 'k', gh: 'g', ch: 'c', jh: 'j', 'ṭh': 'ṭ', 'ḍh': 'ḍ', th: 't', dh: 'd', ph: 'p', bh: 'b' };
    const UPA = new Set('pa parā ni nī u du saṃ vi ava anu pari adhi abhi pati su ā ati api apa upa duru nir pi'.split(' '));
    const SR = {
        saralopa: 'සරා සරෙ ලොපං.', paro: 'වා පරො අසරූපා.', kvaca: 'ක්වචාසවණ්ණං ලුත්තෙ.', digha: 'දීඝං.', pubbo: 'පුබ්බො ච.', yam: 'යමෙදන්තස්සාදෙසො.', vam: 'වමොදුදන්තානං.', ivanno: 'ඉවණ්ණො යං නවා.', canti: 'සබ්බො චන්ති.',
        abbho: 'අබ්භො අභි.', ajjho: 'අජ්ඣො අධි.', agama: 'ය ව ම ද න ත ර ලා චාගමා.', visan: 'බ්‍යඤ්ජනො ච විසඤ්ඤොගො.', riva: 'එවාදිස්ස රි පුබ්බො ච රස්සො.', pakati: 'සරා පකති බ්‍යඤ්ජනෙ.', dighab: 'දීඝං. (බ්‍යඤ්ජනෙ)', rassa: 'රස්සං.', okara: 'ලොපඤ්ච තත්‍රාකාරො.', dve: 'පරද්වෙභාවො ඨානෙ.', vagge: 'වග්ගෙ ඝොසාඝොසානං තතියපඨමා.',
        vagganta: 'වග්ගන්තං වා වග්ගෙ.', ehe: 'එහෙ ඤං.', saye: 'ස යෙ ච.', mada: 'මදා සරෙ.', nlopa: 'ක්වචි ලොපං.', nlopab: 'බ්‍යඤ්ජනෙ ච.', parosaro: 'පරො වා සරො.', nagama: 'නිග්ගහීතඤ්ච.', nbyan: 'අං බ්‍යඤ්ජනෙ නිග්ගහීතං.'
    };
    /* A + B → හැකි සන්ධි රූප සියල්ල: {w, rules, steps, cost} */
    function joins(A, B) {
        const out = [], a = A.slice(-1), b0 = phones(B)[0] || '', b = b0, Bt = B.slice(b0.length);
        const add = (w, rules, forms, cost) => {
            const steps = forms.map((f, i) => st(f, rules[i]));
            if (rules.length) steps.push(st(`${forms[forms.length - 1].replace(/~[^~]*~/g, '').replace(/\[[^\]]*→ ([^\]]*)\]/g, '$1').replace(/ - /g, ' ').replace(/\s+/g, ' ').trim()} → ${S(w)}`, R.naye));
            out.push({ w, rules, steps, cost });
        };
        const Ac = A.slice(0, -1), sB = S(B), sA = S(A);
        const sep = () => `${S(Ac)} - ${S(a)} + ${sB}`;
        if (isV(a) && isV(b)) {
            const Bl = LONG[b] ? LONG[b] + Bt : null, Al = LONG[a] ? Ac + LONG[a] : null;
            add(Ac + B, [R.viyoj, SR.saralopa], [sep(), `${S(Ac)} - ~${S(a)}~ + ${sB}`], cls(a) === cls(b) || b === 'e' || b === 'o' ? 1 : 1.5);
            if (Bl) add(Ac + Bl, [R.viyoj, SR.saralopa, SR.digha], [sep(), `${S(Ac)} - ~${S(a)}~ + ${sB}`, `${S(Ac)} + [${S(b)} → ${S(LONG[b])}]${S(Bt)}`], cls(a) === cls(b) ? 0.5 : 2);
            if (cls(a) === 'a' && (cls(b) === 'i' || cls(b) === 'u')) { const g = cls(b) === 'i' ? 'e' : 'o'; add(Ac + g + Bt, [R.viyoj, SR.saralopa, SR.kvaca], [sep(), `${S(Ac)} - ~${S(a)}~ + ${sB}`, `${S(Ac)} + [${S(b)} → ${S(g)}]${S(Bt)}`], 1.5); }
            if (cls(a) !== cls(b)) {
                add(A + Bt, [SR.paro], [`${sA} + ~${S(b)}~${S(Bt)}`], 1);
                if (Al) add(Al + Bt, [SR.paro, SR.pubbo], [`${sA} + ~${S(b)}~${S(Bt)}`, `${S(Ac)}[${S(a)} → ${S(LONG[a])}] + ${S(Bt)}`], 1);
            }
            const glide = (g, rule, base) => { [B, Bl].forEach((x, k) => { if (x) add(base + g + x, k ? [rule, SR.digha] : [rule], k ? [`${S(base)}[${S(a)} → ${S(g)}] + ${sB}`, `${S(base + g)} + [${S(b)} → ${S(LONG[b])}]${S(Bt)}`] : [`${S(base)}[${S(a)} → ${S(g)}] + ${sB}`], 2); }); };
            if (a === 'e' && Ac) glide('y', SR.yam, Ac);
            if ((a === 'o' || a === 'u') && Ac) glide('v', SR.vam, Ac);
            if (cls(a) === 'i' && Ac) glide('y', SR.ivanno, Ac);
            if (/ti$/.test(A)) { const X = A.slice(0, -2); add(X + (X ? 'cc' : 'cc') + B, [SR.ivanno, SR.canti, SR.dve], [`${S(X)}[ති → ත්‍ය] + ${sB}`, `${S(X)}[ත්‍ය → ච්] + ${sB}`, `${S(X)}[ච් → ච්ච්] + ${sB}`], 1.5); if (Bl) add(X + 'cc' + Bl, [SR.ivanno, SR.canti, SR.dve, SR.digha], [`${S(X)}[ති → ත්‍ය] + ${sB}`, `${S(X)}[ත්‍ය → ච්] + ${sB}`, `${S(X)}[ච් → ච්ච්] + ${sB}`, `${S(X + 'cc')} + [${S(b)} → ${S(LONG[b])}]${S(Bt)}`], 2); }
            if (A === 'abhi') add('abbh' + B, [SR.abbho], [`[අභි → අබ්භ්] + ${sB}`], 1);
            if (A === 'adhi') add('ajjh' + B, [SR.ajjho], [`[අධි → අජ්ඣ්] + ${sB}`], 1);
            const y = (g) => { add(A + g + B, [SR.agama], [`${sA} + (${S(g)}) + ${sB}`], g === 'y' || g === 'v' ? 3 : 4); if (SHORT[a]) add(Ac + SHORT[a] + g + B, [SR.agama, SR.rassa], [`${sA} + (${S(g)}) + ${sB}`, `${S(Ac)}[${S(a)} → ${S(SHORT[a])}] + ${S(g)} + ${sB}`], 3); };
            ['y', 'v', 'm', 'd', 'n', 't', 'r', 'l', 'ḷ'].forEach(y);
            if (B === 'eva' && SHORT[a]) add(Ac + SHORT[a] + 'riva', [SR.riva], [`${S(Ac)}[${S(a)} → ${S(SHORT[a])}] + [එ → රි]ව`], 1.5);
        } else if (isV(a)) {
            add(A + B, [], [], 0);
            const pc = phones(B), dbl = (DBL[b0] || b0) + B;
            // ද්විත්වය පෙන්වීමේදී ව්‍යඤ්ජනය ඊළඟ ස්වරය සමඟ
            const v1 = isV(pc[1] || '') ? pc[1] : '', b1 = b0 + v1, B1 = B.slice(b1.length);
            if (b0 !== 'h' && b0 !== 'ṃ' && !isV(pc[1] === undefined ? 'a' : 'x')) {
                const rules = DBL[b0] ? [SR.dve, SR.vagge] : [SR.dve];
                const fs = DBL[b0] ? [`${sA} + [${S(b0)} → ${S(b0) + S(b0)}] ${S(Bt).replace(/^[අ-ඔ]/, x => x)}`, `${sA} + [${S(b0)} → ${S(DBL[b0])}] ${S(B)}`] : [`${sA} + [${S(b1)} → ${S(b0 + b1)}]${S(B1)}`];
                add(A + dbl, rules, fs, 1);
            }
            if (LONG[a]) add(Ac + LONG[a] + B, [SR.dighab], [`${S(Ac)}[${S(a)} → ${S(LONG[a])}] + ${sB}`], 2.5);
            if (SHORT[a]) { add(Ac + SHORT[a] + B, [SR.rassa], [`${S(Ac)}[${S(a)} → ${S(SHORT[a])}] + ${sB}`], 1.5); add(Ac + SHORT[a] + dbl, [SR.rassa, SR.dve], [`${S(Ac)}[${S(a)} → ${S(SHORT[a])}] + ${sB}`, `${S(Ac + SHORT[a])} + [${S(b1)} → ${S((DBL[b0] || b0) + b1)}]${S(B1)}`], 3); }
            if (a === 'o') add(Ac + 'a' + B, [SR.okara], [`${S(Ac)}[ඔ → අ] + ${sB}`], 2.5);
            if (VAGGA[b0]) add(A + VAGGA[b0] + B, [SR.nagama, SR.vagganta], [`${sA} + (ං) + ${sB}`, `${sA} + [ං → ${S(VAGGA[b0])}] + ${sB}`], 3.5);
        } else if (a === 'ṃ' && isV(b)) {
            ['m', 'd'].forEach(c => add(Ac + c + B, [SR.mada], [`${S(Ac)}[ං → ${S(c)}] + ${sB}`], c === 'm' ? 0.5 : 1.2));
            const n = phones(Bt)[0];
            if (n && VAGGA[n]) add(Ac + VAGGA[n] + Bt, [SR.parosaro, SR.vagganta], [`${sA} + ~${S(b)}~${S(Bt)}`, `${S(Ac)}[ං → ${S(VAGGA[n])}] + ${S(Bt)}`], 1);
            else if (n && !isV(n)) add(A + Bt, [SR.parosaro], [`${sA} + ~${S(b)}~${S(Bt)}`], 1.5);
            const dd = phones(Bt);
            if (dd[1] && dd[0] === dd[1]) add(A + dd.slice(1).join(''), [SR.parosaro, SR.visan], [`${sA} + ~${S(b)}~${S(Bt)}`, `${sA} + [${S(dd[0] + dd[1])} → ${S(dd[1])}] ${S(dd.slice(2).join(''))}`], 2);
            if (b === 'e') add(Ac + 'ññ' + B, [SR.ehe, SR.dve], [`${S(Ac)}[ං → ඤ්] + ${sB}`, `${S(Ac)}[ඤ් → ඤ්ඤ්] + ${sB}`], 1.2);
            add(A + 'y' + B, [SR.agama], [`${sA} + (ය්) + ${sB}`], 1.2);
            // ං ලෝපය + සරා සරෙ ලොපං / දීඝං
            const Av = Ac.slice(-1), Acc = Ac.slice(0, -1);
            if (isV(Av)) { add(Acc + B, [SR.nlopa, SR.saralopa], [`${S(Ac)}~ං~ + ${sB}`, `${S(Acc)} - ~${S(Av)}~ + ${sB}`], 3); if (LONG[b]) add(Acc + LONG[b] + Bt, [SR.nlopa, SR.saralopa, SR.digha], [`${S(Ac)}~ං~ + ${sB}`, `${S(Acc)} - ~${S(Av)}~ + ${sB}`, `${S(Acc)} + [${S(b)} → ${S(LONG[b])}]${S(Bt)}`], 2.5); }
        } else if (a === 'ṃ') {
            add(A + B, [SR.nbyan], [`${sA} + ${sB}`], 0.3);
            if (VAGGA[b0]) add(Ac + VAGGA[b0] + B, [SR.vagganta], [`${S(Ac)}[ං → ${S(VAGGA[b0])}] + ${sB}`], 0.3);
            if (b0 === 'y') add(Ac + 'ññ' + Bt, [SR.saye, SR.dve], [`${S(Ac)}[ං + ය් → ඤ්]${S(Bt)}`, `${S(Ac)}[ඤ් → ඤ්ඤ්]${S(Bt)}`], 1);
            if (b0 === 'h') add(Ac + 'ñ' + B, [SR.ehe], [`${S(Ac)}[ං → ඤ්] + ${sB}`], 1);
            if (b0 === 'l') add(Ac + 'l' + B, [SR.vagganta], [`${S(Ac)}[ං → ල්] + ${sB}`], 1);
            add(Ac + B, [SR.nlopab], [`${S(Ac)}~ං~ + ${sB}`], 2.5);
        } else add(A + B, [], [], 0.5);   // ව්‍යඤ්ජනාන්ත (sat, tad …)
        return out;
    }
    // දන්නා කොටස් කිහිපයක් යා කර ඉලක්ක රූපය ලබා ගැනීම
    function joinAll(parts, target) {
        let states = [{ w: parts[0], steps: [], cost: 0 }];
        for (let i = 1; i < parts.length; i++) {
            const next = [];
            const minRest = 0;
            states.forEach(s => joins(s.w, parts[i]).forEach(j => {
                if (i === parts.length - 1 ? j.w !== target : target.slice(0, Math.max(1, j.w.length - 2)) !== j.w.slice(0, Math.max(1, j.w.length - 2))) return;
                const rest = parts.slice(i + 1).map(S).join(' + ');
                next.push({ w: j.w, cost: s.cost + j.cost, steps: s.steps.concat(j.steps.map(x => rest ? st(x.formula + ' + ' + rest, x.rule) : x)) });
            }));
            next.sort((a, b) => a.cost - b.cost);
            states = next.slice(0, 40);
            if (!states.length) return null;
        }
        const f = states.find(s => s.w === target);
        return f ? f.steps : null;
    }

    /* ---- විසන්ධිය ---- */
    // w හි i ස්ථානයේ බෙදීමට හැකි (A, B) යුගල — joins() මගින් තහවුරු කරයි
    function candidates(w) {
        const p = phones(w), n = p.length, out = [], seen = new Set();
        const put = (A, B) => { if (!A || !B) return; const k = A + '|' + B; if (!seen.has(k)) { seen.add(k); out.push([A, B]); } };
        const VS = ['a', 'ā', 'i', 'ī', 'u', 'ū', 'e', 'o'];
        for (let i = 1; i < n; i++) {
            const L = p.slice(0, i).join(''), Rr = p.slice(i).join(''), c = p[i], pr = p[i - 1];
            const rest = p.slice(i + 1).join('');
            if (!isV(c)) {
                put(L, Rr);
                if (isV(pr)) {
                    if (SHORT[pr]) put(L.slice(0, -1) + SHORT[pr], Rr);
                    if (LONG[pr]) put(L.slice(0, -1) + LONG[pr], Rr);
                    if (pr === 'a') put(L.slice(0, -1) + 'o', Rr);
                    put(L + 'ṃ', Rr);                                              // නිග්ගහීත ලෝපය
                    ['a', 'i', 'u', 'e'].forEach(v => { put(L, v + Rr); if (SHORT[pr]) put(L.slice(0, -1) + SHORT[pr], v + Rr); });   // පර ස්වර ලෝපය
                }
                const nx = p[i + 1];
                if (nx && !isV(nx) && isV(pr)) {
                    if (c === nx || DBL[nx] === c) { put(L, p.slice(i + 1).join('')); if (LONG[pr]) put(L.slice(0, -1) + LONG[pr], p.slice(i + 1).join('')); }   // ද්විත්වය
                    if (VAGGA[nx] === c) { put(L + 'ṃ', p.slice(i + 1).join('')); put(L, p.slice(i + 1).join('')); ['i', 'a', 'u'].forEach(v => put(L + 'ṃ', v + p.slice(i + 1).join(''))); }
                    if (c === 'ñ' && nx === 'ñ') { put(L + 'ṃ', 'y' + p.slice(i + 2).join('')); put(L + 'ṃ', p.slice(i + 2).join('')); }
                    if (c === 'ñ' && nx === 'h') put(L + 'ṃ', p.slice(i + 1).join(''));
                    if (c === 'l' && nx === 'l') put(L + 'ṃ', p.slice(i + 1).join(''));
                    if (c === 'c' && nx === 'c' && isV(p[i + 2] || '')) { const t = p.slice(i + 2).join(''); put(L + 'ti', t); if (SHORT[p[i + 2]]) put(L + 'ti', SHORT[p[i + 2]] + p.slice(i + 3).join('')); }
                }
                if (nx && isV(nx)) {
                    const t = p.slice(i + 1).join(''), ts = SHORT[nx] ? SHORT[nx] + p.slice(i + 2).join('') : null;
                    if ((c === 'm' || c === 'd') && isV(pr)) put(L + 'ṃ', t);
                    if (isV(pr) && 'yvmdntrlḷ'.indexOf(c) !== -1) { put(L, t); if (LONG[pr]) put(L.slice(0, -1) + LONG[pr], t); }   // ආගම
                    if (pr === 'ṃ' && c === 'y') put(L, t);
                    if (c === 'y') ['e', 'i', 'ī'].forEach(v => { put(L + v, t); if (ts) put(L + v, ts); });
                    if (c === 'v') ['o', 'u'].forEach(v => { put(L + v, t); if (ts) put(L + v, ts); });
                    if (c === 'r' && w.endsWith('riva') && i === n - 4 && LONG[pr]) put(L.slice(0, -1) + LONG[pr], 'eva');
                }
                if (pr === 'ṃ') ['a', 'i', 'u'].forEach(v => { put(L, v + Rr); if (nx && isV(nx)) put(L, v + c + Rr); });
            } else {
                // ස්වරයක්: පූර්ව ස්වර ලෝපය / දීඝ / ගුණය
                const heads = [Rr]; if (SHORT[c]) heads.push(SHORT[c] + rest); if (c === 'e') heads.push('i' + rest, 'ī' + rest); if (c === 'o') heads.push('u' + rest, 'ū' + rest);
                heads.forEach(h => VS.forEach(v => { put(L + v, h); if (v === 'a' || v === 'i') put(L + v + 'ṃ', h); }));
            }
        }
        if (w.startsWith('abbh')) { put('abhi', w.slice(4)); }
        if (w.startsWith('ajjh')) { put('adhi', w.slice(4)); }
        return out;
    }
    const closed = new Set(['ind', 'pron']);
    const ENCL = new Set('iti ti eva api pi ca va vā hi nu kho iva idha ahaṃ ayaṃ assa atthi idaṃ etaṃ asmi amhi amhā asi ete etha na no me te ce'.split(' '));
    const MID = new Set('eva api ca vā hi kho ayaṃ ahaṃ idaṃ etaṃ'.split(' ')); let midOk = false;
    // මේ කෙටි පද දිගු පදයක මුල, මැද හෝ අග ඇතැයි සිතීම බොහෝ විට වැරදිය: අස්සසිත = අස්ස + සිත නොව, …ජීවිතෙන = …තෙ + න නොවේ
    const WEAKA = new Set('assa asi asmi amhi amhā te me no ete etha'.split(' ')), WEAKB = new Set('na no te me'.split(' ')), weak = (A, B) => (WEAKA.has(A) ? 1.5 : 0) + (WEAKB.has(B) ? 5 : 0);
    // එකම තැනින් බෙදෙන විට ද්විත්වය මුලින් (අඞ්ගුට්ඨ + පමාණ, අප්පමාණ නොව); “…මත්ත” අග පදය සම්පූර්ණයෙන් (පස්සසිත + මත්ත, පස්ස + සිතමත්ත නොව)
    const fit = (A, B, a) => ((!a || a.comp >= 0) && /[aā]$/.test(A) && /^a(kk|gg|cc|jj|ñ?ñ|ṭṭ|ḍḍ|tt|dd|pp|bb|mm|yy|ll|vv|ss|nn)/.test(B) && pieceInfo(B.slice(2)) ? 0.6 : 0) - (/^matt(a|o|ā|aṃ|ena|assa|e|āya|ato|āni)$/.test(B) ? 1.6 : 0);
    // ශබ්දකෝෂයේ නැති අතීත කෘදන්තය, එහි ක්‍රියාවෙන්: අස්සසිත ← අස්සසති
    function pastOf(w, known) {
        const m = /^([a-zāīūṅñṭḍṇḷṃ]{4,})it(a|o|ā|aṃ|ena|assa|e|ānaṃ|ehi|esu|āya|āni)$/.exec(w); if (!m || !known && forms(w).length) return null;
        const v = m[1] + 'ati', x = forms(v).find(y => y.labels && y.labels.includes('pr 3rd sg')); return x ? { verb: v, stem: m[1] + 'ita', f: IDX[x.i].f } : null;
    }
    function pieceInfo(w) {
        const f = forms(w), pv = f.length ? null : pastOf(w);
        if (pv) return { full: /ita$/.test(w) ? -1 : pv.f, comp: /ita$/.test(w) ? pv.f : -1, noun: pv.f, ind: false };
        if (!f.length) return null;
        let full = -1, comp = -1, noun = -1, ind = false;
        f.forEach(x => {
            const fr = IDX[x.i].f;
            if (!x.labels) { full = Math.max(full, fr); if (!x.fixed) ind = true; return; }
            x.labels.forEach(l => { if (l === 'citation') return; if (l === 'in comps') comp = Math.max(comp, fr); else full = Math.max(full, fr); });
            // කෘදන්ත හා විශේෂණ ප්‍රකෘතියද සමාසයක පූර්ව පදයකි (පස්සසිත + මත්ත, පරිසුද්ධ + චිත්ත)
            if (/[^ā]a$/.test(w) && / (adj|pp|ptp|prp|ordin)/.test(CORE.pats[IDX[x.i].p]) && x.labels.includes('masc voc sg')) comp = Math.max(comp, fr);
            // සමාසයක අවසාන පදය නාමයක් විය යුතුය (ආඛ්‍යාත / සබ්බනාම නොවේ)
            if (/ (masc|fem|nt|adj|pp|ptp|prp|ordin|card)/.test(CORE.pats[IDX[x.i].p]) && x.labels.some(l => l !== 'in comps' && l !== 'citation')) noun = Math.max(noun, fr);
        });
        return { full, comp, noun, ind };
    }
    const lenCost = w => { const l = phones(w).length; return ENCL.has(w) ? (w === 'pi' || w === 'ti' || w === 'va' ? 1.5 : 0) : l <= 1 ? 9 : l === 2 ? 5 : l === 3 ? 2 : l === 4 ? 0.7 : 0; };
    const headCost = w => (w === 'mā' ? 1.5 : lenCost(w));                            // පදය මුල “මා” ප්‍රතිෂේධය
    function split(w, depth, memo, top) {
        const key = w + depth;
        if (memo.has(key)) return memo.get(key);
        const res = [];
        memo.set(key, res);
        for (const [A, B] of candidates(w)) {
            const b = pieceInfo(B);
            if (!b || (b.full < 0)) continue;
            const j = joins(A, B).filter(x => x.w === w).sort((x, y) => x.cost - y.cost)[0];
            if (!j) continue;
            const a = pieceInfo(A);
            const bc = 6 - b.full * 0.35 + lenCost(B) + weak(A, B) + fit(A, B, pieceInfo(A)), enc = ENCL.has(B) || b.ind;
            if (a) {
                // සන්ධි: දෙපස සම්පූර්ණ පද, එකක් වත් නිපාත/සබ්බනාම; සමාස: පූර්ව පදය සමාස රූපයෙන්
                const closedPair = enc || a.ind || ENCL.has(A);
                if (a.full >= 0 && (closedPair || j.rules.length)) res.push({ parts: [A, B], type: UPA.has(A) && !ENCL.has(B) ? 'upa' : 'sandhi', cost: 6 - a.full * 0.35 + headCost(A) + bc + j.cost + (UPA.has(A) ? 1.5 : 0) + (ENCL.has(B) ? -1.5 : closedPair ? 1 : 2.5), joins: [j] });
                if (a.comp >= 0 && b.noun >= 0 && !ENCL.has(B)) res.push({ parts: [A, B], type: 'samasa', cost: 6 - a.comp * 0.35 + headCost(A) + bc + j.cost + 0.5, joins: [j] });
            }
            if (depth > 1 && phones(A).length > 4) {
                split(A, depth - 1, memo).slice(0, 4).forEach(s => {
                    // මැද කොටස් සමාසයක පූර්ව පද විය යුතුය, නැත්නම් B නිපාතයක් විය යුතුය
                    const lw = s.parts[s.parts.length - 1], last = pieceInfo(lw);
                    const okComp = last && last.comp >= 0 && b.noun >= 0, okEnc = ENCL.has(B) || b.ind;
                    // මැද නිපාතයක් ඇති සන්ධි: පඤ්ඤත්තානි + එව + ආසනානි (වෙනත් බෙදීමක් නැති විට; ස්වර සන්ධියකින් එක් වූ සම්පූර්ණ පදයක් පමණි)
                    const okMid = midOk && !okEnc && !okComp && MID.has(lw) && j.rules.length > 0 && phones(B).length > 3;
                    if (!(okEnc || okComp || okMid)) return;
                    res.push({ parts: s.parts.concat(B), type: okEnc || okMid ? 'sandhi' : s.type, cost: s.cost + (!/^i?ti$/.test(B) && (WEAKA.has(lw) || WEAKA.has(s.parts[0])) ? 2.5 : 0) + bc + j.cost + (ENCL.has(B) ? -1.5 : okMid ? 1 : 0.5), joins: s.joins.concat(j) });
                });
            }
        }
        // සමාසයේ අවසාන නොවන A කොටස comp රූපයක් ලෙස පමණක් පවතින විට (kusalamūla + …)
        const best = new Map();
        res.sort((a, b) => a.cost - b.cost).forEach(r => { const k = r.parts.join('+'); if (!best.has(k)) best.set(k, r); });
        const fin = [...best.values()].slice(0, top || 8);
        memo.set(key, fin);
        return fin;
    }
    /* දිගු සමාස අතින් බෙදූ ලැයිස්තුව (data/19_sandhi_pada/samasa.js): ප්‍රකෘතියෙන්, සියලු විභක්ති රූපවලට. by: 1 = AI, 2 = පරිශීලකයා තහවුරු කළ */
    let HAND = null;
    const TAILS = [[/nti$/, ['ṃ'], 'iti'], [/ñca$/, ['ṃ'], 'ca'], [/mpi$/, ['ṃ'], 'api'], [/ñhi$/, ['ṃ'], 'hi'], [/āti$/, ['ā', 'a'], 'iti'], [/īti$/, ['ī', 'i'], 'iti'], [/ūti$/, ['ū', 'u'], 'iti'], [/ti$/, [''], 'iti'], [/pi$/, [''], 'api']];
    function handSplit(w) {
        if (!root.SamasaPada || w.length < 9) return null;
        if (!HAND) { HAND = new Map(); for (const k of Object.keys(root.SamasaPada)) HAND.set(k.slice(0, -1), root.SamasaPada[k]); }
        const one = (x, enc) => {
            for (let i = x.length; i > 7; i--) {
                const e = HAND.get(x.slice(0, i)); if (!e) continue;
                const ps = e[0].split('+'), m = ps.pop(), t = m.slice(0, -1) + x.slice(i), ok = forms(t).some(y => y.labels && y.labels.some(l => l !== 'citation')), odd = !forms(m).length, last = ok || odd ? t : m; if (!ok && !((e[2] === 'x' || odd) && /^(a|o|ā|aṃ|e|ena|assa|āya|ānaṃ|ehi|esu|ato|āni|āyo|āyaṃ|ī|i|iṃ|ino|inā|iyā|iyaṃ|īnaṃ|īhi|īsu)$/.test(x.slice(i)))) continue;
                const parts = [...ps, last, ...(enc ? [enc] : [])], js = joinAll(parts, w), steps = [st(parts.map(S).join(' + '), enc || e[2] === 's' ? R.jina : 'නාමානං සමාසො යුත්තත්ථො. ' + R.vibhlopa)].concat(js && js.length ? js : [st(`${parts.map(S).join(' + ')} → ${S(w)}`, R.nama)]);
                return { parts, type: enc || e[2] === 's' ? 'sandhi' : 'samasa', cost: 0, steps, final: S(w), level: 'naya', rules: [...new Set((js || []).map(y => y.rule))].filter(z => z !== R.viyoj && z !== R.naye), hand: e[1], note: e[3] || '' };
            }
            return null;
        };
        const r = one(w); if (r) return r;
        for (const [re, to, enc] of TAILS) if (re.test(w)) for (const t of to) { const y = one(w.replace(re, t), enc); if (y) return y; }
        return null;
    }
    function splits(w) {
        const hd = handSplit(w); if (hd) return [hd].concat(autoSplits(w).filter(x => x.parts.join('+') !== hd.parts.join('+'))).slice(0, 4);
        const list = autoSplits(w), k = root.SandhiPada && Object.prototype.hasOwnProperty.call(root.SandhiPada, w) ? root.SandhiPada[w] : null;
        if (!k) return list;
        // ග්‍රන්ථ අභ්‍යාසවලින් තහවුරු වූ බෙදීම පළමුව; ගණනය කළ විකල්ප ඊට පසුව
        const own = list.find(x => x.parts.join('+') === k[0]);
        if (own) return [Object.assign(own, { src: 1, mean: k[1], meanAi: !!k[2] })].concat(list.filter(x => x !== own));
        const parts = k[0].split('+'), js = joinAll(parts, w);
        if (!js) return list;
        const steps = [st(parts.map(S).join(' + '), R.jina)].concat(js);
        return [{ parts, type: 'sandhi', cost: 0, steps, final: S(w), level: 'naya', rules: [...new Set(js.map(x => x.rule))].filter(z => z !== R.viyoj && z !== R.naye), src: 1, mean: k[1], meanAi: !!k[2] }].concat(list).slice(0, 5);
    }
    function autoSplits(w) {
        const n = phones(w).length;
        if (n < 3 || n > 60 || pastOf(w)) return [];
        const depth = n > 34 ? 5 : n > 22 ? 4 : 3;
        let all = split(w, depth, new Map(), 10);
        if (!all.length) { midOk = true; try { all = split(w, depth, new Map(), 10); } finally { midOk = false; } }
        if (!all.length) return [];
        const min = all[0].cost;
        return all.filter(x => x.cost <= min + 5).slice(0, 4).map(x => {
            const steps = [st(x.parts.map(S).join(' + '), x.type === 'samasa' ? 'නාමානං සමාසො යුත්තත්ථො. ' + R.vibhlopa : R.jina)];
            x.joins.forEach((j, i) => {
                const rest = x.parts.slice(i + 2).map(S).join(' + ');
                j.steps.forEach(s => steps.push(rest ? st(s.formula + ' + ' + rest, s.rule) : s));
            });
            if (!x.joins.some(j => j.rules.length)) steps.push(st(`${x.parts.map(S).join(' + ')} → ${S(w)}`, x.type === 'samasa' ? R.nama : SR.pakati));
            return { parts: x.parts, type: x.type, cost: x.cost, steps, final: S(w), level: 'naya', rules: [...new Set([].concat(...x.joins.map(j => j.rules)))].filter(z => z !== R.viyoj) };
        });
    }

    /* ================= අනුමාන (ශබ්දකෝෂයේ නැති පද) ================= */
    const GUESS = [['a masc', 'masc', 'a'], ['a nt', 'nt', 'a'], ['ā fem', 'fem', 'ā'], ['i masc', 'masc', 'i'], ['i fem', 'fem', 'i'], ['ī masc', 'masc', 'ī'], ['ī fem', 'fem', 'ī'], ['u masc', 'masc', 'u'], ['ū masc', 'masc', 'ū'], ['ant adj', 'masc', 'antu']];
    function guesses(w, max) {
        const out = [];
        GUESS.forEach(([pat, g, th]) => {
            const m = ENDS[CORE.pats.indexOf(pat)];
            for (let c = w.length - 1; c >= 2; c--) {
                const e = w.slice(c), l = m.get(e);
                if (!l || isV(w[c - 1])) continue;
                const labs = l.filter(x => x !== 'in comps' && x !== 'citation' && x.startsWith(g)).map(parseLabel);
                if (!labs.length) continue;
                const Q = w.slice(0, c), pk = paradigmOf(pat, g);
                const decl = declension(pk[0], Q + pk[1]);
                const good = labs.filter(x => { const r = decl && decl.rows.find(y => y.kase === x.kase); return r && r[x.num].some(y => y.w === w); });
                if (good.length) out.push({ stem: Q + th, gender: g, decl, labels: good, score: phones(e).length });
            }
        });
        return out.sort((a, b) => b.score - a.score).slice(0, max || 5).map(o => ({ level: 'guess', stem: o.stem, gender: o.gender, decl: o.decl, labels: o.labels, steps: nominalSteps(o.decl, w, o.labels[0], o.stem) }));
    }

    /* ================= ප්‍රධාන විග්‍රහය ================= */
    // එකම ප්‍රකෘතියේ අර්ථ කිහිපය (dhamma 1, dhamma 2 …) එක් කාණ්ඩයකට
    function group(list, w) {
        const map = new Map();
        list.forEach(x => {
            const r = rec(x.i), p = IDX[x.i].p;
            const key = [r.lemma, p, r.pos, r.root, r.con.split('\n')[0], p === -2 ? r.grammar : '', x.rule ? 'rule' : ''].join('|');
            if (!map.has(key)) map.set(key, { r, pat: p, stem: IDX[x.i].stem, freq: IDX[x.i].f, end: x.end, labels: (x.labels || []).map(parseLabel), fixed: !!x.fixed, rule: !!x.rule, senses: [], w });
            map.get(key).senses.push(DPD_MEANINGS ? { i: r.i, si: r.si, siOk: r.siOk, en: r.en, lit: r.lit } : { i: r.i, si: '', siOk: false, en: '', lit: '' });
        });
        let gs = [...map.values()];
        const lemmas = new Set(gs.filter(g => g.pat >= 0).map(g => g.r.lemma));
        gs = gs.filter(g => !(g.fixed && lemmas.has(g.r.from) && gs.length > 1));
        gs.forEach(g => { g.inflected = g.labels.filter(l => !l.comp); });
        const weight = g => (g.rule ? -9 : 0) + (g.fixed || g.pat === -1 ? 0.6 : 0) + g.freq + (g.inflected.length || g.pat < 0 ? 1.5 : 0) + (g.r.lemma === w && !(g.r.from !== w && lemmas.has(g.r.from)) ? 1 : 0);   // kusala → kusalā ("විශේෂඥයෝ") වැනි ව්‍යුත්පන්නයක් මුල් පදයට පෙර නොයයි
        return gs.sort((a, b) => weight(b) - weight(a));
    }
    const basicForm = g => {
        const pat = CORE.pats[g.pat] || '';
        if (/^ant /.test(pat)) return g.stem + 'antu';
        if (/^(ar|ar2) /.test(pat)) return g.stem + 'u';
        if (pat === 'mātar fem') return g.stem + 'mātu';
        if (g.pat >= 0) return g.r.lemma.replace(/nt$/, 'nta').replace(/ar$/, 'u').replace(/([aā])s$/, '$1');
        return g.r.lemma;
    };
    function declFor(g, gender) {
        const pat = CORE.pats[g.pat]; if (!pat) return null;
        const pk = paradigmOf(pat, gender);
        return pk ? declension(pk[0], g.stem + pk[1]) : null;
    }
    // ශබ්දකෝෂ රටා වගුව (පොතේ නය නැති ශබ්ද හා ආඛ්‍යාත සඳහා)
    function patternTable(g) {
        const pat = CORE.pats[g.pat]; if (!pat) return null;
        return CORE.tpl[pat].filter(c => c[0] !== 'in comps' && c[0] !== 'citation').map(([l, es]) => ({ lab: parseLabel(l), forms: es.map(e => g.stem + e) }));
    }
    // විශේෂණ / කිතකවල ඉත්ථිලිඞ්ග කඳ සෑදීම (පොතේ ඉත්ථිප්පච්චය සූත්‍ර)
    function femStem(g) {
        const pat = CORE.pats[g.pat] || '', [e, cls] = pat.split(' '), x = g.stem;
        if (cls === 'fem' || cls === 'masc') return [];
        if (e === 'ī') return [st(`${S(x + 'ī')} + ඉනී`, 'පතිභික්ඛුරාජීකාරන්තෙහි ඉනී.'), st(`${S(x)} - ~ඊ~ + ඉනී → ${S(x + 'inī')}`, `${R.saralopo} ${R.naye}`)];
        if (e === 'aī') return [st(`${S(x + 'a')} + ඊ`, 'නදාදිතො වා ඊ.'), st(`${S(x)} - ~අ~ + ඊ → ${S(x + 'ī')}`, `${R.saralopo} ${R.naye}`)];
        if (e === 'ant') return [st(`${S(x + 'antu')} + ඊ`, 'ණව ණික ණෙය්‍ය ණන්තුහි.'), st(`${S(x + 'a')} + [න්තු → ත] + ඊ`, 'න්තුස්ස තමීකාරෙ.'), st(`${S(x + 'at')} - ~අ~ + ඊ → ${S(x + 'atī')}`, `${R.saralopo} ${R.naye}`)];
        if (e === 'anta') return [st(`${S(x + 'anta')} + ඊ`, 'නදාදිතො වා ඊ.'), st(`${S(x + 'ant')} - ~අ~ + ඊ → ${S(x + 'antī')}`, `${R.saralopo} ${R.naye}`)];
        return [];
    }
    // DPD නිරුක්තියෙන් ගොඩනැඟූ සාධන ('dict') නිවැරදි නොවන බැවින් පිළිතුරුවලට නොගනී.
    // එම පදයට රූපසිද්ධියේ පාඨයක් ඇත්නම් එම පාඨය පමණක් (පියවර නැතිව) තබයි.
    const KINDS = { samasa: 'සමාස', taddhita: 'තද්ධිත', kitaka: 'කිතක', sandhi: 'සන්ධි' };
    const bookOnly = list => list.map(s => (s.level !== 'dict' ? s : s.books && s.books.length ? { kind: s.kind, title: `${KINDS[s.kind]} සාධනය — රූපසිද්ධියේ පාඨය`, steps: [], final: s.final, level: 'book', books: s.books } : null)).filter(Boolean);
    function sadhana(g, lab) {
        const r = sadhanaCore(g, lab);
        if (r && r.level === 'dict') return null;
        if (r && lab.nom && lab.gender === 'fem') { const pre = femStem(g); if (pre.length) {
            const i = r.steps.findIndex(s => s.part === 2), rest = i > 0 ? r.steps.slice(i) : r.steps, stem = rest[0].formula;
            const body = rest.filter((s, k) => k || s.rule !== R.jina);
            r.steps = [{ formula: pre[0].formula.split(' + ')[0], rule: R.jina, part: 1 }].concat(pre, [{ formula: stem, rule: R.jina, part: 2 }], body);
        } }
        return r;
    }
    function sadhanaCore(g, lab) {
        if (lab.nom && GENDER[lab.gender] && CASE[lab.kase]) return nominalSteps(['masc', 'fem', 'nt'].includes(lab.gender) ? declFor(g, lab.gender) : null, g.w, lab, basicForm(g));
        if (lab.verb) return verbSteps(g.r, g.w, lab);
        return null;
    }

    /* පොතේ සාධනය ඇති පදය ශබ්දකෝෂයේ වෙනත් වර්ගයකට (දුට්ඨුල්ලං: පොතේ තද්ධිත, DPD සමාස) දමා ඇත්නම්
       කිසිදු විග්‍රහයක පොතේ සාධනය නොපෙනේ: එවිට එම ප්‍රකෘතියේම නාම පදයට පොතේ සාධනය මුලින් තබයි. */
    function bookFirst(analyses) {
        const seen = new Set();
        analyses.forEach(g => {
            const L = g.r.lemma; if (seen.has(L)) return; seen.add(L);
            const same = analyses.filter(x => x.r.lemma === L && !TENSE[x.r.pos] && x.pat >= 0), key = /[vm]ant$/.test(L) ? L + 'u' : L, d = bookStem(key); if (!d || !same.length || d.aby) return;
            const shown = x => x.stemSteps.some(s => s.steps.length && !s.gen && (s.level === 'book' || s.books && s.books.length || s.steps === d.steps)); if (same.some(shown)) return;
            const own = tasa(d.kind === 'samasa' ? 'S' : 'T', L), none = same.filter(x => !x.stemSteps.some(s => s.steps.length)), to = none.length ? none : [same.find(x => x.stemSteps.some(s => s.gen)) || same[0]];
            to.forEach(x => { x.stemSteps = [{ kind: d.kind, title: `${KINDS[d.kind]} සාධනය (රූපසිද්ධිය)${d.type ? ` — ${d.type}` : ''}`, vig: d.steps[0].formula, steps: d.steps, final: S(key), level: d.level, ...(d.type ? { type: d.type } : {}), books: d.kind !== 'kitaka' && own || [] }].concat(x.stemSteps.filter(s => s.steps.length && !s.gen && s.kind !== d.kind)); });
        });
    }

    async function analyze(raw) {
        await ready();
        const opts = readQuery(raw);
        if (!opts.length) return { query: raw, empty: true };
        let w = opts[0], list = [];
        // අක්ෂර වින්‍යාස විකල්ප (සංඝ / සඞ්ඝ) අතුරෙන් වඩා සුලබ රූපය
        let best = -1;
        for (const o of opts) {
            const f = forms(o), sc = Math.max(f.length ? 0 : -1, ...f.map(x => IDX[x.i].f)) + (BOOK.has(o) ? 1 : 0);
            if (sc > best) { best = sc; w = o; list = f; }
        }
        if (!list.length && opts[1]) w = opts[1];
        const book = bookHits(w);
        // වගුවල නැති ආඛ්‍යාත රූප රීති අනුව; නාම පදයක් ලෙසද හමු වන විට පරොක්ඛා හා කාලාතිපත්ති පමණි
        if (/^[a-zāīūṅñṭḍṇḷṃ]{4,}$/.test(w)) {
            const vb = list.filter(x => x.labels && / pr( |$)| aor( |$)| (imperf|cond|perf|fut|opt|imp)( |$)/.test(CORE.pats[IDX[x.i].p])), onlyR = vb.length && vb.every(x => x.labels.every(l => /^reflx aor/.test(l)));
            if (!list.length) list = ruleForms(w, ['cond', 'perf', 'imperf', 'aor']); else if (!vb.length) list = list.concat(ruleForms(w, ['cond', 'perf'])); else if (onlyR) list = list.concat(ruleForms(w, ['cond', 'imperf']));
        }
        await shards(list.map(x => x.i));
        const analyses = group(list, w);
        analyses.forEach(g => { g.stemSteps = bookOnly(stemSteps(g.r, g.w || w)); });
        bookFirst(analyses);
        const onlyComp = analyses.length && analyses.every(g => g.pat >= 0 && !g.inflected.length && g.r.lemma !== w && basicForm(g) !== w);
        // ශබ්දකෝෂයේ සම්පූර්ණ පදයක් ලෙස ඇත්නම් බෙදීම් අවශ්‍ය නැත (ග්‍රන්ථවල නොයෙදුණු තරම් දුර්ලභ රූප හැර)
        const rare = analyses.length && phones(w).length > 7 && analyses.every(g => (g.freq === 0 || g.rule) && !g.fixed && g.r.lemma !== w);
        const sp = analyses.length && !onlyComp && !rare ? [] : splits(w);
        let partInfo = {};
        if (sp.length) {
            const ids = [];
            const ps = [...new Set([].concat(...sp.map(s => s.parts)))];
            ps.forEach(p => { partInfo[p] = forms(p).slice().sort((a, b) => IDX[b.i].f - IDX[a.i].f).slice(0, 12); partInfo[p].forEach(x => ids.push(x.i)); });
            await shards(ids);
            ps.forEach(p => { partInfo[p] = group(partInfo[p], p).slice(0, 3); });
        }
        const abh = !analyses.length && abhLoader ? await abhidhanUnknown(w).catch(() => []) : [];
        const g = !analyses.length && !sp.length && !book.length && !abh.length ? guesses(w) : [];
        const rp = analyses.length ? null : tasa('X', w.replace(/(o|aṃ|ā)$/, 'a'));
        return { rupa: rp || [], abh, query: raw, w, si: S(w), book, analyses, splits: sp, partInfo, guesses: g, found: !!(analyses.length || book.length || abh.length || rp) };
    }

    /* ================= සමාන පද =================
       ලිවූ පදයට ආසන්න ශබ්දකෝෂ පද: එම පදයෙන් ඇරඹෙන, එම පදය ඇතුළත් හා අක්ෂර වින්‍යාසයෙන් ආසන්න */
    let WL = null;
    // ණ/න, ළ/ල, දීර්ඝ/හ්‍රස්ව, ද්විත්ව හා මහාප්‍රාණ වෙනස්කම් නොසලකන රූපය
    const fold = r => r.replace(/[āīūṇñṅṃṭḍḷ]/g, c => ({ 'ā': 'a', 'ī': 'i', 'ū': 'u', 'ṭ': 't', 'ḍ': 'd', 'ḷ': 'l' }[c] || 'n')).replace(/([kgcjtdpb])h/g, '$1').replace(/m(?=[kgcjtdpb])/g, 'n').replace(/(.)\1+/g, '$1');
    function wordList() {
        if (WL) return WL;
        const m = new Map();
        IDX.forEach((x, i) => {
            const t = x.p < 0 ? '' : (CORE.pats[x.p] || '').split(' ')[0], w = x.p < 0 ? x.stem : x.stem + t;
            if (w.length < 2 || !/^[a-zāīūṅñṭḍṇḷṃ]+$/.test(w)) return;
            const o = m.get(w); if (o) o.f = Math.max(o.f, x.f); else m.set(w, { w, i, f: x.f, k: fold(w) });
        });
        return (WL = [...m.values()]);
    }
    const real = x => IDX[x.i].p < 0 || forms(x.w).some(y => IDX[y.i].stem === IDX[x.i].stem);
    const byUse = (a, b) => b.f - a.f || a.w.length - b.w.length || (a.w < b.w ? -1 : 1);
    const take = (l, n) => { const o = []; for (const x of l) { if (o.length >= n) break; if (real(x)) o.push(x.w); } return o; };
    // සීමිත Levenshtein දුර (max ඉක්මවුවහොත් නවතී)
    function dist(a, b, max) {
        if (Math.abs(a.length - b.length) > max) return 99;
        let p = Array.from({ length: b.length + 1 }, (_, i) => i);
        for (let i = 1; i <= a.length; i++) {
            const q = [i]; let lo = i;
            for (let j = 1; j <= b.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (q[j] < lo) lo = q[j]; }
            if (lo > max) return 99; p = q;
        }
        return p[b.length];
    }
    const cutV = s => (s.length > 3 ? s.replace(/[aāiīuūeoṃ]+$/, '') : s);
    async function similar(w, lemmas) {
        await ready();
        const L = wordList(), own = new Set([w, ...(lemmas || [])]), found = !!(lemmas && lemmas.length), base = cutV((found ? lemmas[0] : w).replace(/(?<=..[aeo])ti$/, '')), out = { starts: [], has: [], near: [] };
        if (base.length < 2) return out;
        const st = [], hs = [], nr = [], key = fold((lemmas || [])[0] || w), kk = fold(w), max = found || key.length < 6 ? 1 : 2;
        const at = (x, i) => i >= 0 && x[i + base.length] !== 'h';            // sadda ≠ saddhā
        L.forEach(x => {
            if (own.has(x.w)) return;
            if (at(x.w, x.w.startsWith(base) ? 0 : -1)) st.push(x);
            else if (base.length >= 4 && at(x.w, x.w.indexOf(base))) hs.push(x);
            else { const d = Math.min(dist(key, x.k, max), kk === key ? 99 : dist(kk, x.k, max)); if (d <= max && (d < max || x.k[0] === key[0])) nr.push(Object.assign({ d }, x)); }
        });
        out.starts = take(st.sort(byUse), 16); out.has = take(hs.sort(byUse), 12); out.near = take(nr.sort((a, b) => a.d - b.d || byUse(a, b)), found ? 6 : 10);
        return out;
    }
    // ලියන අතරතුර යෝජනා: රූපයෙන් හෝ අක්ෂර වෙනස්කම් නොසලකා ඇරඹෙන පද
    async function suggest(raw) {
        await ready(); const w = readQuery(raw)[0] || ''; if (w.length < 2) return [];
        const p = /a$/.test(w) && w.length > 2 ? w.slice(0, -1) : w, k = fold(p), a = [], b = [];
        wordList().forEach(x => { if (x.w.startsWith(p)) a.push(x); else if (x.k.startsWith(k)) b.push(x); });
        const pr = (x, y) => (y.w === w) - (x.w === w) || byUse(x, y);
        const o = take(a.sort(pr), 10); return o.concat(take(b.sort(byUse), 10 - o.length));
    }

    /* ================= පියවර පෙන්වන ආකාරය (පොතේ සංකේත) =================
       • "නයෙ පරං යුත්තෙ" සෑම විටම  ව්‍යඤ්ජනය + ස්වරය → රූපය  ලෙස
       • එක පියවරකට ගොනු වූ ස්වර ලොපය + නයෙ: වියොජය / ලොපය / එක් කිරීම ලෙස වෙන් කර
       එකතුවෙන් ලැබෙන්නේ එම රූපයම නම් පමණක් ඊතලය යොදයි. */
    // ශබ්දකෝෂයේ නැති සමාස පද (පද බෙදීම): පොතේ ඇත්නම් එම සාධනය / විග්‍රහය; නැත්නම් වර්ගය නොකියා සමාස සාධනය
    function splitSadhana(sp, info, w) {
        if (sp.type !== 'samasa') return null;
        const last = sp.parts[sp.parts.length - 1], gs = info && info[last] || [];
        for (const g of gs) for (const lab of g.inflected || []) {
            if (!lab.nom) continue; const L = g.r.lemma; let c = 0; while (c < L.length && L[c] === last[c]) c++;
            const end = last.slice(c); if (!w.endsWith(end)) continue;
            const stem = w.slice(0, w.length - end.length) + L.slice(c), x = ((root.RupaTasa || {}).X || {})[stem], bs = x && x[0].k === 'S' && x[0].v && !/\S+ \S+ \S+ \S+ \S+ \S+/.test(x[0].v) ? x : null;
            const ty = bs && SGOV.find(y => bs[0].n >= y[0] && bs[0].n <= y[1] && bs[0].n > 334), whole = bookStem(stem), m = sp.parts.slice(0, -1).concat(L).join(' + ');
            const r2 = Object.assign({}, g.r, { lemma: stem, ctype: ty ? ['abyayībhāva', 'bahubbīhi', 'digu', 'dvanda', 'tappurisa', 'kammadhāraya'][ty[2]] : 'x', con: m, ccon: '', phon: '', root: '', deriv: '', suffix: '', from: '', bs, novig: !bs && !whole });
            const ss = stemSteps(r2).filter(y => y.kind === 'samasa' && y.level !== 'dict'); if (!ss.length) continue;
            const g2 = Object.assign({}, g, { r: r2, w, stem: stem.slice(0, stem.length - (L.length - (g.stem || '').length)), stemSteps: ss, inflected: g.inflected }), d = fullSadhana(g2, lab);
            if (d) return Object.assign(d, { lab });
        }
        return null;
    }
    /* පද වර්ගය: නාම පදයක් නම් එය සමාස / තද්ධිත / කිතක නාමයක්ද යන්න වරහන් තුළ; එසේ නොවන (රුක්ඛො, පුරිසො) පද: නාම නාම.
       {t: 'නාම පදයක් (සමාස නාම)', k: 'සමාස නාම', g: 'පුල්ලිඞ්ග', x: 'අබ්‍යයීභාව'} ; නාම නොවන පදවලට null */
    const abyaOf = g => (g.stemSteps || []).find(x => x.abya);
    function nounKind(g) {
        const r = g.r; if (TENSE[r.pos] || /^(ind|prefix|sandhi|abs|ger|inf)$/.test(r.pos) || !POS[r.pos]) return null;
        const ss = (g.stemSteps || []).filter(x => /^(samasa|taddhita|kitaka)$/.test(x.kind)).pop(), kind = r.ctype ? 'samasa' : ss ? ss.kind : r.deriv === 'taddhita' ? 'taddhita' : /^(pp|prp|ptp)$/.test(r.pos) || /^(kita|kicca)$/.test(r.deriv) || r.root ? 'kitaka' : '';
        const k = { samasa: 'සමාස නාම', taddhita: 'තද්ධිත නාම', kitaka: 'කිතක නාම' }[kind] || '', o = { pron: 'සබ්බනාම', card: 'සංඛ්‍යා නාම', ordin: 'සංඛ්‍යා නාම' }[r.pos] || '';
        const x = kind === 'samasa' ? (ss && ss.type) || (r.ctype ? samasaName(r.ctype.split('>').pop()) : '') : { adj: 'විශේෂණ', pp: 'අතීත කිතක', prp: 'වත්තමාන කිතක', ptp: 'කිච්ච' }[r.pos] || '', b = [k, o].filter(Boolean).join(' · ') || 'නාම නාම';
        return { t: `නාම පදයක් (${b})`, k, x, g: abyaOf(g) ? GENDER.nt : { masc: GENDER.masc, fem: GENDER.fem, nt: GENDER.nt }[r.pos] || '' };
    }
    // එක් සාධනයක් ලෙස (ඇප් එකේ පද සාධන මෙන්): විග්‍රහය → ප්‍රකෘතිය → "තතො ච විභත්තියො" → සිද්ධ රූපය
    function fullSadhana(g, lab) {
        const b = g.stemSteps.filter(x => /^(samasa|taddhita|kitaka)$/.test(x.kind) && x.steps.length).pop(), s = b && lab && !lab.verb && sadhana(g, lab); if (!s) return null;
        if (b.abya) return Object.assign({}, s, { stem: b, steps: b.steps, final: b.final, level: b.level, abya: true });
        const i = s.steps.findIndex(x => /^තතො ච විභත්තියො/.test(x.rule || '')), k = b.steps[b.steps.length - 1];
        if (i < 0 || s.steps[i].formula !== b.final || k.formula !== b.final) return null;
        return Object.assign({}, s, { stem: b, steps: b.steps.concat(s.steps.slice(i).map(x => { const y = Object.assign({}, x); delete y.part; return y; })) });
    }
    function displaySteps(steps, final) {
        const isNaye = r => /^\s*නයෙ\s*පරං/.test(r || ''), flat = s => toRoman(s).replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '');
        const OPS = /[+→\-~\[\]]/, V = '[අආඉඊඋඌඑඔ]';
        const reduce = f => f.replace(/\s?[-+]\s?~[^~]*~/g, '').replace(/~[^~]*~/g, '').replace(/\[[^\]]*→\s*([^\]]*)\]/g, '$1')
            .replace(/\([^()]*\)\s*→\s*(\S+)/g, '$1').replace(/[^\s+→]+→([^\s+→]+)/g, '$1').replace(/[()]/g, '').replace(/\s+/g, ' ').trim();
        const joined = (lhs, res) => /\s[+-]\s/.test(lhs) && !/[~→\[]/.test(lhs) && flat(lhs) === flat(res);
        const out = [];
        steps.forEach(s0 => {
            // "අභික්කම-~අ~" → "අභික්කම් - ~අ~"
            const s = Object.assign({}, s0, { formula: String(s0.formula || '').replace(new RegExp('([ක-ෆ])්?\\s?-\\s?(?=~' + V + '~)', 'g'), '$1් - ') });
            if (!(s.rule || '').startsWith(R.saralopo) || s.rule.indexOf(R.naye) < 0) { out.push(s); return; }
            let [, lhs, res] = s.formula.match(/^(.*) → ([^→]+)$/) || [0, s.formula, ''];
            if (lhs.indexOf('~') < 0) {
                const m = lhs.match(/^(.* )?(\S+) \+ (\S+)$/), a = m && toRoman(m[2]);
                if (m && /[aāiīuūeo]$/.test(a) && new RegExp('^' + V).test(m[3])) lhs = `${m[1] || ''}${S(a.slice(0, -1))} - ~${S(a.slice(-1))}~ + ${m[3]}`;
            }
            const tail = r => (res ? r + ' → ' + res : r);
            if (lhs.indexOf('~') >= 0) {
                if (!out.length || out[out.length - 1].rule !== R.viyoj) out.push(st(lhs.replace(/~/g, ''), R.viyoj));
                out.push(st(lhs, R.saralopo)); lhs = reduce(lhs);
            }
            out.push(st(tail(lhs), R.naye, s.note));
        });
        out.forEach((s, i) => {
            if (!isNaye(s.rule)) return;
            const f = s.formula, same = f.match(/^(\S+) → (\S+)$/);
            if (same && same[1] === same[2]) { s.formula = same[1]; return; }
            if (f.indexOf('→') >= 0) return;
            const nx = out[i + 1];
            if (OPS.test(f)) {
                const res = nx ? nx.formula : final;
                if (res && !OPS.test(res) && joined(f, res)) s.formula = f + ' → ' + res;
            } else if (i) {
                const lhs = reduce(out[i - 1].formula);
                if (joined(lhs, f)) s.formula = lhs + ' → ' + f;
            }
        });
        return out;
    }

    const API = {
        get dpdMeanings() { return DPD_MEANINGS; }, setDpdMeanings(v) { DPD_MEANINGS = !!v; },
        similar, suggest, displaySteps, pastOf, fullSadhana, splitSadhana, lopaSteps, swapSteps, nounKind, abyaOf, analyze, ready, readQuery, toRoman, toSinhala, parseLabel, sadhana, declFor, patternTable, declension, nominalSteps, transposeSteps, splits, joins, forms, rec, bookHits,
        basicForm, samasaName, siPart, _joinAll: joinAll, CASE, CASE_ORDER, CASE_SENSE, GENDER, NUM, TENSE, PERSON, POS, PARA, paradigm, paradigmOf,
        root: k => CORE.roots[k], gana: n => GANA[n], pattern: p => CORE.pats[p],
        kosaEntries, kosaRoots, kosaParse, setKosaLoader(f) { kosaLoader = f; },
        abhidhan, setAbhLoader(f) { abhLoader = f; },
        glosses, extras, viggahaNaya, bookViggaha, citedRoot: k => citeOf(k)[0], citeOf,
        // ධාතු පාඨයේ නමින් (gamu, paca …) ශබ්දකෝෂ ධාතු
        rootsNamed: w => Object.keys(CORE.roots).filter(k => CORE.roots[k][3] === w || citeOf(k)[0] === w).map(k => ({ key: k, gana: CORE.roots[k][0], en: DPD_MEANINGS ? CORE.roots[k][2] : '', pali: citeOf(k)[1] })),
        setLoader(f) { loader = f; }, setAttLoader(f) { attLoader = f; }, get db() { return DB; }
    };
    root.PadaEngine = API;
    if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
