/* data/21_vutta/vutta.json සෑදීම.
   මූලාශ්‍ර: වුත්තාලංකාරය (වුත්තෝදය වර්ණනාව) — https://paramaththa2026-ship-it.github.io/Pali-Bhashawatharanaya/ (එම කොටසේ පෙළ, පේළියකට වාක්‍යයක්; අඩවියේ කේතය ධාවනය නොකරයි)
   වුත්තෝදය, නමක්කාරපාළිය, නමක්කාරටීකා, සුබෝධාලඞ්කාරය, සද්දනීති, ජාතකටීකා — ඡට්ඨසඞ්ගායනා පෙළ (Tipitaka Pali Reader හරහා).
   ධාවනය: node tools/build_vutta.js <vutta.txt> <nam.txt: "අංකය|roman ගාථාව"> */
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..'), w = { console }; w.window = w; vm.createContext(w);
for (const f of ['js/pada-engine.js', 'js/vutta.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), w);
const R = w.PadaEngine.toRoman, S = w.PadaEngine.toSinhala, V = w.Vutta, out = [];
let cur = null;
fs.readFileSync(process.argv[2], 'utf8').split('\n').map(x => x.trim()).filter(Boolean).forEach(l => {
    const m = l.match(/^(\d{1,3})(?=[\u0d80-\u0dff‘“’])(.*)$/), last = out.length ? out[out.length - 1].n : 0;
    if (m && +m[1] - last > 0 && +m[1] - last <= 2) { out.push(cur = { n: +m[1], s: m[2].trim(), b: [] }); return; }
    if (cur) cur.b.push(l);
});
// 59: මුද්‍රිත සංඛ්‍යාව නොමැති නිසා 58 හි අන්තයෙන් වෙන් කරයි
if (!out.some(x => x.n === 59)) { const a = out.find(x => x.n === 58), i = a.b.findIndex(x => /චම්පකමාලා/.test(x) && /චෙ/.test(x)); if (i < 0) throw new Error('59'); const b = a.b.splice(i); out.splice(out.indexOf(a) + 1, 0, { n: 59, s: b[0].replace(/^\d+/, ''), b: b.slice(1) }); }
let ok = 0; const bad = [];
out.forEach(x => {
    const T = x.b.filter(l => l.split('|').length < 2 && !/^#[34]/.test(l)).map(l => l.replace(/^#5\s*/, ''));
    x.g = ''; if (T[0] && / = |=/.test(T[0])) x.g = T.shift();
    // ඊළඟ ඡන්දසේ හෝ පරිච්ඡේද අවසානයේ වාක්‍ය මේ වුත්තයට අයත් නොවේ
    const end = x.b.findIndex(l => /^#[34]/.test(l)); if (end >= 0) { const keep = new Set(x.b.slice(0, end).map(l => l.replace(/^#5\s*/, ''))); for (let i = T.length - 1; i >= 0; i--) if (!keep.has(T[i])) T.splice(i, 1); }
    x.t = []; x.ex = [];
    for (let i = 0; i < T.length; i++) {
        const l = T[i];
        if (/උදා[හරු]*ණ/.test(l) && x.n >= 17 && x.n <= 128) {
            const v = []; let j = i + 1; while (j < T.length && j < i + 6 && !/^\(/.test(T[j]) && /[,;.]\s*$|[,;]/.test(T[j]) && !/(වේ|යි|නම්|වෙයි|යුතුයි|යුතුය|සුලභ|උදාහරණ|වුත්ත)/.test(T[j])) v.push(T[j++]);
            const src = T[j] && /^\(.*\)$/.test(T[j]) ? T[j].slice(1, -1).trim() : '';
            if (v.length) { const t = v.join(' '), r = V.analyse(R(t)).verses, h = r[0] && r[0].hit; x.ex.push({ t, src }); if (r.length === 1 && h) ok++; else bad.push(`${x.n} ${t.slice(0, 60)} → ${r.map(q => q.hit ? q.hit.name : '—')}`); if (h && ![h.no, ...(h.kinds || []).map(k => k[0]), ...r[0].also.map(k => k.no)].includes(x.n)) bad.push(`${x.n} ≠ ${h.no} ${h.name}: ${t.slice(0, 60)}`); i = src ? j : j - 1; continue; }
        }
        x.t.push(l);
    }
    delete x.b;
});
const nam = {}; fs.readFileSync(process.argv[3], 'utf8').trim().split('\n').forEach((l, i) => { const [n, t] = l.split('|'); (nam[n] = nam[n] || []).push(S(t.toLowerCase())); });
out.forEach(x => (nam[x.n] || []).forEach(t => { if (!x.ex.some(e => R(e.t).replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '').slice(0, 18) === R(t).replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '').slice(0, 18))) x.ex.push({ t, src: 'නමක්කාරපාළි; වුත්තය: නමක්කාරටීකා' }); }));
const si = t => t.split(/([a-zāīūṅñṭḍṇḷṃ]+)/i).map(x => (/[a-z]/i.test(x) ? S(x.toLowerCase()) : x)).join('');
const yati = [
    ['ගාථා පාදයේ අවසානයෙහිද, විශේෂයෙන් ගාථා අර්ධයේ අවසානයෙහිද යතිය තිබිය යුතුය. පදයක් මැද යතිය යෙදිය හැක්කේ එහි දෙපසම අක්ෂර එකකට වඩා ඇත්නම් පමණි: චාමී-කරවණ්ණං හරි; සිඤ්ච-තීව වැරදියි.', 'Yati sabbatthapādante, vuttaḍḍhe ca visesato; pubbāparānekavaṇṇa, padamajjhepi katthaci.', 'සුබෝධාලඞ්කාර 48–49'],
    ['විභක්ති ලෝපයෙන් සන්ධි වූ ස්වරය පෙර පදයේ අවසානය ලෙස ගැනේ (සබ්බො-පමාතීතං); විභක්ති ලෝප නොවූ තැන පසු පදයේ මුල ලෙස ගැනේ (පත්ත-ස්සොපමා). යකාරාදි ආදේශද පසු පදයේ මුලට අයත්ය (වන්දා-ම්‍යනන්තමතිං).', 'Saro sandhimhi pubbanto, viya lope vibhattiyā; aññathā tvaññathā tattha, yādesādi parādiva.', 'සුබෝධාලඞ්කාර 50, 52–53'],
    ['ච, ව ආදි නිපාත පෙර පදයටම බැඳේ; ඒවායින් පසුව යතිය තබන්න. ප ආදි උපසර්ග පසු පදයට බැඳේ; ඒවාට පෙර යතිය තබන්න.', 'Cādī pubbapadantāva, niccaṃ pubbapadassitā; pādayo niccasambandhā, parādīva parena tu.', 'සුබෝධාලඞ්කාර 51']
].map(([a, p, c]) => ({ a, p: si(p), c }));
// වෘත්තය රැකීමේ විධි (ඡන්දානුරක්ඛණ); s: රූපසිද්ධි සූත්‍රය [අනුඛණ්ඩය, අංකය]
const keep = [
    { h: 'හ්‍රස්වය දීර්ඝ කිරීම', w: 'LG', x: [['muni care', 'munī care'], ['khanti paramaṃ', 'khantī paramaṃ'], ['jāyati soko', 'jāyatī soko']], s: ['03_byanjana', 37] },
    { h: 'දීර්ඝය හ්‍රස්ව කිරීම', w: 'GL', x: [['bhovādī nāma', 'bhovādi nāma'], ['yathābhāvī guṇena', 'yathābhāvi guṇena'], ['yadi vā sāvake', 'yadiva sāvake']], s: ['03_byanjana', 38] },
    { h: 'ව්‍යඤ්ජනය ද්විත්ව කිරීම', w: 'LG', x: [['na pajahe', 'nappajjahe'], ['ujugatesu', 'ujjugatesu'], ['sugatiṃ', 'suggatiṃ']], s: ['03_byanjana', 41] },
    { h: 'නිග්ගහීතය ලොප් කිරීම', w: 'GL', x: [['buddhānaṃ sāsanaṃ', 'buddhāna sāsanaṃ'], ['ariyasaccānaṃ dassanaṃ', 'ariyasaccāna dassanaṃ']], s: ['04_niggahita', 54] },
    { h: 'ස්වරයට පෙර නිග්ගහීතය ලොප් කර සන්ධි කිරීම (අක්ෂරයක් අඩු වේ)', w: '−1', x: [['tāsaṃ ahaṃ', 'tāsāhaṃ'], ['vidūnaṃ aggaṃ', 'vidūnaggaṃ']], s: ['04_niggahita', 53] },
    { h: 'ම, ර ආදි ආගම යෙදීම (සන්ධියෙන් අක්ෂරයක් අඩු නොවී පවතී)', w: '=', x: [['lahu essati', 'lahumessati'], ['garu essati', 'garumessati'], ['āragge iva', 'āraggeriva'], ['sabbhi eva', 'sabbhireva']], s: ['02_sara', 34] },
    { h: 'සන්ධිය කිරීම හෝ නොකිරීම තේරීම', w: '±1', x: [['namo te buddha vīra atthu', 'namo te buddha vīratthu']], s: ['05_pakati', 35] },
    { h: 'නිග්ගහීතය ආගම කිරීම', w: 'LG', x: [['paññavanta', 'paññavantaṃ']], c: 'සද්දනීති පදමාලා; නමක්කාරටීකා (බින්දාගමො)' },
    { h: 'ද්විත්ව ව්‍යඤ්ජනයෙන් එකක් ලොප් කිරීම', w: 'GL', x: [['dukkhaṃ', 'dukhaṃ'], ['dullabhataro', 'dulabhataro']], c: 'නමක්කාරටීකා' },
    { h: 'පදයක කොටසක් ලොප් කිරීම', w: '−', x: [['acchariyaṃ', 'accheraṃ'], ['hitadharaṃ', 'hitaṃ']], c: 'නමක්කාරටීකා' },
    { h: 'පද පිළිවෙළ මාරු කිරීම', w: '⇄', x: [['dehaniggatajuti', 'dehajjutiniggata']], c: 'නමක්කාරටීකා' },
    { h: 'වචන හෝ විභක්ති විපල්ලාසය', w: '⇄', x: [['vijjantī', 'vijjatī'], ['yācati', 'yācate']], c: 'ජාතකටීකා' }
].map(k => Object.assign(k, { x: k.x.map(p => p.map(S)) }));
// නිබද්ධ නියමය: රූපසිද්ධි උදාහරණ ඇප් එකේ දත්තවල එසේම ඇත
const o = { src: 'වුත්තාලංකාරය (වුත්තෝදය වර්ණනාව)', v: out, yati, keep };
fs.mkdirSync(path.join(root, 'data/21_vutta'), { recursive: true });
fs.writeFileSync(path.join(root, 'data/21_vutta/vutta.json'), JSON.stringify(o));
console.log('සූත්‍ර', out.length, 'හඳුනාගත් උදාහරණ', ok, 'ප්‍රශ්න', bad.length, 'bytes', fs.statSync(path.join(root, 'data/21_vutta/vutta.json')).size); console.log(bad.join('\n'));
