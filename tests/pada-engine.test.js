// ධාවනය: node tests/pada-engine.test.js   (පද විග්‍රහ එන්ජිම පොතේ දත්ත සමඟ සැසඳීම)
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..'), w = { console };
w.window = w; vm.createContext(w);
const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), w);
for (const m of fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/src="(data\/[^"?]+)/g)) run(m[1]);
run('js/pada-engine.js');
const P = w.PadaEngine, D = w.SuttaDatabase, r = P.toRoman;
P.setLoader(async f => run('data/9_padakosa/' + f));
P.setAttLoader(async f => run('data/10_atthakatha/' + f));
const norm = s => s.formula.replace(/\s/g, '') + '|' + s.rule.replace(/[\s\u200d]/g, '');

(async () => {
    await P.ready();
    // 1. පුරිස නයෙන් සෑදූ සාධන = පොතේම භූත / සර / බුද්ධ … සාධන
    let n = 0;
    for (const [k, Q, sub, word] of [['purisa', 'buddh', '01b_pullinga_sadhana', 'බුද්ධ'], ['aggi', 'ād', '01b_pullinga_sadhana', 'ආදි'], ['bhikkhu', 'jant', '01b_pullinga_sadhana', 'ජන්තු'], ['raja', 'r', '01b_pullinga_sadhana', 'රාජ'], ['kanna', 'kaññ', '02b_itthilinga_sadhana', 'කඤ්ඤා'], ['nadi', 'nad', '02b_itthilinga_sadhana', 'නදී']]) {
        const decl = P.declension(k, Q);
        for (const d of D[sub].find(x => x.word === word).derivations) {
            const cell = decl.rows.find(x => P.CASE[x.kase][0] === d.vibhatti_key)[d.vacana === 'එකවචන' ? 'sg' : 'pl'].find(x => x.w === r(d.word));
            if (!cell) continue;
            assert.deepStrictEqual(Array.from(P.transposeSteps(cell.d.steps, decl.para.P, Q), norm), Array.from(d.steps, norm), word + ' ' + d.word); n++;
        }
    }
    console.log('නාම සාධන සමාන:', n); assert(n > 100);
    // සද්දනීති පද සාධන ඉවත් කර ඇත; -රාජ අන්ත පද රූපසිද්ධියේ රාජ නයින්
    assert(!Object.values(D).flat().some(x => x.source === 'saddaniti'));
    for (const q of ['dhammarājā', 'dhammarañño', 'mahārājūhi']) { const x = (await P.analyze(q)).analyses[0], z = P.sadhana(x, x.inflected[0]); assert(z && z.level === 'naya' && z.like === 'රාජ' && z.steps.every(y => !/^ර/.test(y.formula)), q); }
    // 2. √පච — එන්ජිමේ ගණනය = පොතේ සූත්‍ර අනුපිළිවෙළ
    const g = (await P.analyze('pacati')).analyses.find(x => x.r.lemma === 'pacati');
    P._noBook = 1; n = 0;
    const T = Object.keys(P.TENSE), rn = s => s.rule.replace(/[\s\u200d]/g, '').replace(/ප්ප/g, 'ප');
    D['05b_akhyata_pada_sadhana'].forEach((it, ti) => it.derivations.forEach(d => {
        const k = d.vibhatti_key; if (k[0] === 'm') return;
        const lab = { verb: true, reflx: k[1] === 'a', tense: T.find(t => P.TENSE[t][0] === ti), person: { 1: '3rd', 2: '2nd', 3: '1st' }[k[2]], num: d.vacana === 'එකවචන' ? 'sg' : 'pl' };
        assert.deepStrictEqual(Array.from(P.sadhana(Object.assign({}, g, { w: r(d.word) }), lab).steps, rn), Array.from(d.steps, rn), d.word); n++;
    }));
    P._noBook = 0; console.log('ආඛ්‍යාත සාධන සමාන:', n); assert.strictEqual(n, 98);
    // 3. විසන්ධිය
    for (const [q, parts] of [['සම්මාසම්බුද්ධස්සෙව', 'sammāsambuddhassa+eva'], ['පඤ්ඤත්තානෙවාසනානි', 'paññattāni+eva+āsanāni'], ['මහාකාරුණිකොපි', 'mahākāruṇiko+api'], ['ධම්මචක්කප්පවත්තනානුභාවෙන', 'dhammacakkappavattana+anubhāvena'], ['පරිසුද්ධචිත්තො', 'parisuddha+citto'], ['පඤ්ඤාජීවිතෙන', 'paññā+jīvitena'], ['අස්සසිතපස්සසිතමත්තෙන', 'assasita+passasita+mattena'], ['අඞ්ගුට්ඨප්පමාණො', 'aṅguṭṭha+pamāṇo'], ['තිචීවරාදිනියාමෙනෙව', 'ticīvara+ādi+niyāmena+eva']]) assert.strictEqual((await P.analyze(q)).splits[0].parts.join('+'), parts);
    // 3b. තහවුරු කළ සන්ධි පද: සෑම එකක්ම සූත්‍රවලින් ගොඩනැඟිය හැකි විය යුතුය; බෙදීම පළමුව, ගණනය කළ විකල්ප නැති නොවී
    for (const k in w.SandhiPada) assert(P._joinAll(w.SandhiPada[k][0].split('+'), k) && w.SandhiPada[k][1], k + ' බෙදීම / අර්ථය');
    { const s = (await P.analyze('පඤ්ඤත්තානෙවාසනානි')).splits[0]; assert(s.src && s.mean === 'පණවන ලද්දා වූ ම ආසනයෝ' && s.steps.some(x => x.rule === 'සරා සරෙ ලොපං.')); }
    { const s = (await P.analyze('ඡායාව')).splits; assert(s[0].parts.join('+') === 'chāyā+iva' && s.some(x => x.parts.join('+') === 'chāyā+eva')); assert(!P.splits('constructor').length); }
    // 3b2. අතින් බෙදූ දිගු සමාස: සියලු විභක්ති රූපවලට, ඉති / ච සමඟද; AI බෙදීම් ලෙස සලකුණු කර
    { for (const k in w.SamasaPada) { const e = w.SamasaPada[k]; assert(/^[a-zāīūṅñṭḍṇḷṃ]+(\+[a-zāīūṅñṭḍṇḷṃ]+)+$/.test(e[0]) && (e[1] === 1 || e[1] === 2), k); }
        for (const [q, p] of [['kusalādidhammānaṃ', 'kusala+ādi+dhammānaṃ'], ['kulasaṅgahatthāya', 'kula+saṅgaha+atthāya'], ['anuññātakāraṇābhāvoti', 'anuññāta+kāraṇa+abhāvo+iti'], ['līnatthapakāsaniyā', 'līna+attha+pakāsaniyā'], ['pabhinnapaṭisambhido', 'pabhinna+paṭisambhidā'], ['yathādhippetamatthaṃ', 'yathādhippetaṃ+atthaṃ'], ['ciradīghamantare', 'ciraṃ+dīghaṃ+antare'], ['vipākadhammadhammā', 'vipāka+dhamma+dhammā'], ['kasiṇugghāṭimākāse', 'kasiṇa+ugghāṭima+ākāse'], ['heṭṭhupariyavasena', 'heṭṭhā+upariya+vasena'], ['tabbipariyāyato', 'tad+vipariyāyato'], ['assādādīnavatā', 'assādo+ādīnavatā']]) { const s = P.splits(q)[0]; assert(s.parts.join('+') === p && s.hand, q + ' ' + s.parts.join('+')); } assert(!P.splits('parisuddhacitto')[0].hand); }
    // 3c. පාලි භාෂාවතරණය II වචනමාලාව
    { const pb = JSON.parse(fs.readFileSync(path.join(root, 'data/20_pb_kosa/words.json'), 'utf8')); run('js/pb-kosa.js'); w.PbKosa.setLoader(async () => pb); await w.PbKosa.ready();
        for (const k in pb) pb[k].forEach(e => assert(e.length === 8 && 'sktau'.includes(e[0]) && e[2] && !/<|undefined/.test(e.join('|')), k));
        assert(w.PbKosa.find(['mahāsatta'])[0].vig.includes('මහන්තො ච සො සත්තො')); assert.strictEqual(w.PbKosa.stem('munisīho'), 'munisīha'); assert(!w.PbKosa.find(['constructor']).length && !w.PbKosa.stem('constructor')); }
    // 3d. "එවං …" සමාස පද: සන්නයේ විග්‍රහය හා වුත්තට්ඨාන පියවර සහිතව
    for (const [q, a, b] of [['chinnahattho', 'ඡින්නා හත්ථා යස්ස සොයං', 'ඡින්නා හත්ථා (~යස්ස සොයං~)'], ['nāmarūpaṃ', 'නාමං ච රූපං ච', 'නාමං (~ච~) රූපං (~ච~)'], ['dussīlo', 'දුට්ඨං සීලං අස්ස', 'දුට්ඨං සීලං (~අස්ස~)'], ['appaṭipuggalo', 'නත්ථි එතස්ස පටිපුග්ගලො', 'නත්ථි (~එතස්ස~) පටිපුග්ගලො']]) { const s = (await P.analyze(q)).analyses.flatMap(g => g.stemSteps).find(x => x.kind === 'samasa'); assert.strictEqual(s.steps.slice(0, 2).map(x => x.formula).join('|'), a + '|' + b); assert(!/→/.test(s.type) && s.vigSanna === 1); }
    // 3e. ඇප් එකේ සමාස සාධනවල සංකේත හා අනුපිළිවෙළ; විග්‍රහයේ සිට විභක්ති රූපය දක්වා එකම සාධනයක්
    const full = async q => { const g = (await P.analyze(q)).analyses.find(x => x.stemSteps.length), d = P.fullSadhana(g, g.inflected[0]); return d && d.steps.map(x => x.formula).concat(d.final).join('|'); };
    const F = await full('chinnahattho'); assert(/^ඡින්නා හත්ථා යස්ස සොයං\|.*\|ඡින්නහත්ථ \+ සියො\|ඡින්නහත්ථ \+ සි\|ඡින්නහත්ථ \+ සි→ඔ\|.*\|ඡින්නහත්ථො$/.test(F), F);
    for (const [q, re] of [['mahāvīro', /මහන්ත \+ වීර\|මහන්ත→මහා \+ වීර\|මහාවීර\|/], ['alobho', /න \+ ලොභ\|න→අ \+ ලොභ\|අලොභ\|/], ['anissaro', /න→අන් \+ ඉස්සර\|අනිස්සර\|/], ['mahākassapatthero', /\+ ථ්→ථ්ථ් \+ එර\|.*\+ ථ්→ත් \+ එර\|/], ['tecīvariko', /ත්-ඉ චීවර්-අ \+ ණ්-ඉක\|ත්-ඉ චීවර්-අ \+ ~ණ්~-ඉක\|ත්-ඉ→එ චීවර්-අ \+ ඉක\|ත්-එ චීවර්-~අ~ \+ ඉක\|/]]) { const x = await full(q); assert(re.test(x), q + ' ' + x); }
    // 3f. පොතේ නැති සමාස පද: වර්ගය හා කොටස් ශබ්දකෝෂයෙන්, විග්‍රහය හා පියවර පොතේ නයින්; සැක සහිත නම් විග්‍රහයක් නැත
    for (const [q, v] of [['buddhavacanaṃ', 'බුද්ධස්ස වචනං'], ['bhikkhusaṅgho', 'භික්ඛූනං සඞ්ඝො'], ['jarāmaraṇaṃ', 'ජරා ච මරණං ච'], ['mahāsatto', 'මහන්තො ච සො සත්තො ච'], ['tisaraṇaṃ', 'තීණි සරණානි සමාහටානි'], ['avijjā', 'න විජ්ජා'], ['kāḷakeso', 'කාළො කෙසො යස්ස සොයං'], ['dosajo', 'දොසම්හා ජායති']]) { const x = await full(q); assert(x && x.startsWith(v + '|') && x.endsWith('|' + P.toSinhala(q)), q + ' ' + x); }
    for (const q of ['paṭiccasamuppādo', 'dhātusuttaṃ']) { const g = (await P.analyze(q)).analyses.find(x => x.stemSteps.length); assert.strictEqual(g.stemSteps[0].vigSanna, 4, q); assert(!/→/.test(g.stemSteps[0].type)); }
    // ශබ්දකෝෂයේ නැති සමාස පද: පොතේ ඇත්නම් එම සාධනයම වරනැඟූ රූපයටත්
    for (const [q, re] of [['amaccaputtassa', /^අමච්චස්ස පුත්තො\|.*\|අමච්චපුත්තස්ස$/], ['mahosadhapaṇḍito', /^මහොසධො ච සො පණ්ඩිතො ච\|.*\|මහොසධපණ්ඩිතො$/], ['kaṭhinacīvaraṃ', /^කඨින \+ චීවරං\|කඨින \+ චීවර~අං~\|කඨින \+ චීවර\|.*\|කඨිනචීවරං$/]]) { const a = await P.analyze(q), d = P.splitSadhana(a.splits[0], a.partInfo, a.w), x = d && d.steps.map(y => y.formula).concat(d.final).join('|'); assert(re.test(x), q + ' ' + x); }
    // 3f2. "තෙසං විභත්තියො ලොපා ච" හි කෘත්‍යය: අබ්‍යය පුබ්බපද, අලුත්ත, තුං, …සත, සහ විග්‍රහය නිසැක නොවන පද
    for (const [q, re] of [
        ['yonisomanasikāro', /^යොනිසො මනසිකාරො\|යොනිසො \+ මනසිකාරො\|යොනිසො~සි~ \+ මනසිකාරො\|යොනිසො \+ මනසිකාර~ඔ~\|යොනිසො \+ මනසිකාර\|යොනිසොමනසිකාර\|.*\|යොනිසොමනසිකාරො$/],
        ['pāraṅgato', /^පාරං ගතො\|.*\|පාරං \+ ගත~ඔ~\|පාරං \+ ගත\|පාර \+ ං→ඞ් \+ ගත\|/], ['khāditukāmo', /^ඛාදිතුං කාමො\|.*\|ඛාදිතුං \+ කාම~ඔ~\|.*\|ඛාදිතු~ං~ \+ කාම\|/],
        ['buddhasataṃ', /^බුද්ධානං සතං\|.*\|බුද්ධා~නං~ \+ සත~අං~\|බුද්ධ \+ සත\|/], ['agati', /\|න \+ ගති~සි~\|න \+ ගති\|/],
        ['satalakkhaṇadhārī', /\|සතලක්ඛණා~නි~ \+ ධාරී\|සතලක්ඛණ \+ ධාරී\|/], ['dhātusuttaṃ', /^ධාතු \+ සුත්තං\|ධාතු \+ සුත්ත~අං~\|ධාතු \+ සුත්ත\|/]]) { const x = await full(q); assert(re.test(x), q + ' ' + x); }
    // ඇප් එකේ ද්වන්ද්ව සාධන සම්පූර්ණයි (තතො ච විභත්තියො …)
    for (const w of ['මාතාපිතරො', 'දම්පතී', 'ජයම්පතිකා', 'හත්ථිගවස්සවළවං']) assert(D["06_samasa_dvanda"].flatMap(i => i.examples || []).filter(e => e.word === w).every(e => e.steps.some(x => /^තතො ච/.test(x.rule)) && e.steps.some(x => /^ලිඞ්ගත්ථෙ/.test(x.rule))), w);
    // 3g. "තෙසං විභත්තියො ලොපා ච": ලොප් වන විභත්තිය කපා පෙන්විය යුතුය (පොතේ සාධන සියල්ල හා සාදන ලද සාධන)
    { const bad = [], walk = o => { if (Array.isArray(o)) { o.forEach((x, i) => { if (x && /තෙසං විභත්තියො/.test(x.rule || '') && !/~/.test(x.formula) && !/^(පච්ඡා|දුට්ඨු|දං) \+/.test(x.formula)) bad.push(x.formula); }); o.forEach(walk); } else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
      Object.keys(D).filter(k => /samasa|taddhita|kitaka/.test(k)).forEach(k => walk(D[k])); assert.deepStrictEqual([...bad], []); }
    for (const [q, re] of [['jitindriyo', /\|ජිතා~නි~ \+ ඉන්ද්‍රියා~නි~\|ජිත \+ ඉන්ද්‍රිය\|/], ['chinnahattho', /\|ඡින්න~ආ~ \+ හත්ථ~ආ~\|ඡින්න \+ හත්ථ\|/], ['buddhavacanaṃ', /\|බුද්ධ~ස්ස~ \+ වචන~අං~\|බුද්ධ \+ වචන\|/], ['bhikkhusaṅgho', /\|භික්ඛූ~නං~ \+ සඞ්ඝ~ඔ~\|/], ['tisaraṇaṃ', /\|ති~යො~ \+ සරණා~නි~\|/], ['sukhavedanā', /\|සුඛා~සි~ \+ වෙදනා~සි~\|සුඛා \+ වෙදනා\|සුඛා→සුඛ \(පුමාව\)\|සුඛවෙදනා\|/], ['khattiyakaññā', /\|ඛත්තියා~සි~ \+ කඤ්ඤා~සි~\|ඛත්තියා \+ කඤ්ඤා\|/], ['ananto', /\|න \+ අන්ත~ඔ~\|/], ['manussattaṃ', /\|මනුස්ස~ස්ස~ \+ ත්ත\|/]]) { const x = await full(q); assert(re.test(x), q + ' ' + x); }
    // 3h. කපා ඇති සි / යො හඳුන්වන සටහන
    { const N = require('../js/vibhatti-note.js'), T = 'තෙසං විභත්තියො ලොපා ච.', n = (v, f) => N([{ formula: v, rule: '' }, { formula: f, rule: T }], 1);
      assert(/^සි = පඨමා විභත්තියේ එකවචනය \(මෙධා\)/.test(n('මෙධා අස්ස අත්ථි', 'මෙධා~සි~ + වී'))); assert(/^යො = .*බහුවචනය \(හත්ථී, ගො\)/.test(n('හත්ථී ච ගාවො ච', 'හත්ථී~යො~ + ගො~යො~')));
      assert.strictEqual(n('රත්තියො', 'රත්ති~යො~ + ක'), 'යො = පඨමා විභත්තියේ බහුවචනය (රත්ති).'); assert.strictEqual(n('ද්වෙ රත්තියො', 'ද්වි~යො~ + රත්ති~යො~').match(/යො = /g).length, 1); assert.strictEqual(n('බුද්ධස්ස වචනං', 'බුද්ධ~ස්ස~ + වචන~අං~'), ''); }
    // 3i. පද මාරු වීම: අබ්‍යයීභාව (330 “උපසග්ගනිපාතානමෙව පුබ්බනිපාතො”), තප්පුරිස (351 → 64 “පුබ්බපදං පරං සම්භවති”)
    for (const [q, re, ru, ty] of [['uparipāsādaṃ', /^පාසාදස්ස උපරි\|පාසාදස්ස \+ උපරි\|පාසාද~ස්ස~ \+ උපරි\|පාසාද ⇄ උපරි → උපරි \+ පාසාද\|උපරිපාසාද\|.*\|උපරිපාසාද \+ සි→අං\|.*\|උපරිපාසාදං$/, /^උපසග්ගනිපාතපුබ්බකො/, 'අබ්‍යයීභාව'], ['uparipāsāde', /\|පාසාද ⇄ උපරි → උපරි \+ පාසාද\|උපරිපාසාද\|.*\|උපරිපාසාදෙ$/, /^තදනුපරොධෙන/, 'තප්පුරිස'], ['antosamāpatti', /^සමාපත්තියා අන්තො\|.*\|සමාපත්ති ⇄ අන්තො → අන්තො \+ සමාපත්ති\|/, /^තදනුපරොධෙන/, 'තප්පුරිස'], ['upanagaraṃ', /\|නගර ⇄ උප → උප \+ නගර\|උපනගර\|/, /^උපසග්ගනිපාතපුබ්බකො/, '']]) {
        const x = await full(q), g = (await P.analyze(q)).analyses.find(y => y.stemSteps.length), k = g.stemSteps[0].steps.find(y => /⇄/.test(y.formula)); assert(re.test(x), q + ' ' + x); assert(ru.test(k.rule), k.rule); assert(!ty || g.stemSteps[0].type.includes(ty), g.stemSteps[0].type); }
    { const x = await full('buddhavacanaṃ'); assert(!/⇄/.test(x), x); }
    // 3j. පද වර්ගය: නාම පදයක් (සමාස / තද්ධිත / කිතක නාම)
    for (const [q, t, g] of [['uparipāsādaṃ', 'නාම පදයක් (සමාස නාම)', 'නපුංසකලිඞ්ග'], ['buddhavacanaṃ', 'නාම පදයක් (සමාස නාම)', 'නපුංසකලිඞ්ග'], ['nāviko', 'නාම පදයක් (තද්ධිත නාම)', 'පුල්ලිඞ්ග'], ['kārako', 'නාම පදයක් (කිතක නාම)', 'පුල්ලිඞ්ග'], ['gamanaṃ', 'නාම පදයක් (කිතක නාම)', 'නපුංසකලිඞ්ග'], ['rukkho', 'නාම පදයක් (නාම නාම)', 'පුල්ලිඞ්ග'], ['sabbe', 'නාම පදයක් (සබ්බනාම)', '']]) { const n = P.nounKind((await P.analyze(q)).analyses[0]); assert.strictEqual(n.t + '|' + n.g, t + '|' + g, q); }
    assert.strictEqual(P.nounKind((await P.analyze('gacchati')).analyses[0]), null);
    // තවන්තු ප්‍රත්‍යයාන්ත පද කිතකය (ශබ්දකෝෂය තද්ධිත ලෙස දැමුවද); අටුවා තද්ධිතාර්ථයෙන් විග්‍රහ කරන සුතවා තද්ධිතමය
    for (const [q, k] of [['vusitavā', 'කිතක නාම'], ['vusitavataṃ', 'කිතක නාම'], ['bhuttavā', 'කිතක නාම'], ['diṭṭhavā', 'කිතක නාම'], ['sutavā', 'තද්ධිත නාම'], ['guṇavā', 'තද්ධිත නාම']]) assert.strictEqual(P.nounKind((await P.analyze(q)).analyses[0]).k, k, q);
    // 3k. තද්ධිත: විග්‍රහය හා ප්‍රකෘතිය පොත අනුව (tools/taddhita_sadhana.txt), DPD ප්‍රකෘති නොවේ
    for (const [q, re] of [['nāgariko', /^නගරෙ නියුත්තො\|නගරෙ නියුත්තො \+ ණික\|නගරෙ ~නියුත්තො~ \+ ණික\|නගර~එ~ \+ ණික\|න්-අ ගර්-අ \+ ණ්-ඉක\|.*\|න්-අ→ආ ගර්-අ \+ ඉක\|න්-ආ ගර්-~අ~ \+ ඉක\|නාගර් \+ ඉක → නාගරික\|නාගරික\|/], ['saṅghiko', /^සඞ්ඝස්ස සන්තකො\|/], ['pettikaṃ', /^පිතිතො ආගතං\|.*පෙ \+ ත්→ත්ත් \+ ඉක\|/], ['vesārajjaṃ', /^විසාරදස්ස භාවො\|.*වෙසාර ද්‍ය→ජ\|/], ['pañcakaṃ', /^පඤ්චන්නං රාසි\|/]]) { const x = await full(q); assert(re.test(x), q + ' ' + x); }
    for (const [q, a, b] of [['satakkhattuṃ', 'සතං වාරෙ', 'සතක්ඛත්තුං + ~සි~'], ['catudhā', 'චතූහි විභාගෙහි', 'චතුධා + ~සි~'], ['aññathā', 'අඤ්ඤෙන පකාරෙන', 'අඤ්ඤථා + ~සි~']]) { const f = (await P.analyze(q)).analyses.flatMap(g => g.stemSteps).find(x => x.kind === 'taddhita').steps.map(x => x.formula); assert.strictEqual(f[0] + '|' + f[f.length - 1], a + '|' + b); }
    { const no = Object.keys(w.RupaTasa.T).filter(k => !w.RupaTasa.T[k][0].v); assert(no.length <= 11, no.join()); for (const k in w.RupaTasa.T) if (w.RupaTasa.T[k][0].b) for (const g of (await P.analyze(k)).analyses) for (const x of g.stemSteps) assert(!x.bad, k); }
    // 4. නොදන්නා පදයකට තේරුමක් ගොතා නොදැක්විය යුතුය
    const u = await P.analyze('ඛ්රිස්තුවෙසු'); assert(!u.found && !u.splits.length && u.guesses.every(x => x.level === 'guess'));
    // 5. සංඝ / සඞ්ඝ, Roman ආදාන
    assert.strictEqual((await P.analyze('සංඝස්ස')).analyses.length > 0, true); assert.strictEqual((await P.analyze('Dhammassa.')).w, 'dhammassa');
    // 5b. පෙළ / අටුවා / ටීකා / අභිධාන / සද්දනීති විවරණ
    const G = await P.glosses(['dhamma', '√dhara']), has = (l, re) => assert(G.some(x => x.layer === l && re.test(x.text)), l + re);
    has('a', /^Dhammasaddo panāyaṃ pariyattihetuguṇanissattanijjīvatādīsu dissati/); has('b', /^Dhammo sabhāve pariyattipaññā/); has('s', /^Dhara dharaṇe/); has('t', /./); has('m', /./);
    assert.strictEqual(G.find(x => /^Dhammasaddo panāyaṃ pariyattihetu/.test(x.text) && x.layer === 'a').page, 81);   // TPR: Dhammasaṅgaṇī-aṭṭhakathā, p. 81
    const dm = (await P.analyze('dhammo')).analyses[0], X = await P.extras(dm.senses.map(z => z.i));
    if (!P.dpdMeanings) { assert(dm.r.lemma === 'dhamma' && dm.inflected.length && dm.senses.every(z => !z.si && !z.en && !z.lit)); assert(Object.values(X).every(z => !z.syn && !z.ant)); }   // DPD අර්ථ අක්‍රිය විට ව්‍යාකරණය පමණි assert(Object.values(X).some(z => /suttaṃ/.test(z.com)));
    // 5c. පාළි විග්‍රහය: ග්‍රන්ථවලින් උපුටාගත් / පොතේ නයින්
    const vig = (await P.glosses(['dhamma', 'paṭiccasamuppāda', 'satthar'])).filter(x => x.kind === 'w').map(x => x.text);
    for (const t of ['Attano sabhāvaṃ dhārentīti dhammā', 'paṭicco ca so samuppādo cāti paṭiccasamuppādo']) assert(vig.includes(t), t);
    const nv = async q => { const a = (await P.analyze(q)).analyses.find(z => z.pat >= 0); return P.viggahaNaya(a).text; };
    assert.strictEqual(await nv('gahapatiputto'), 'gahapatissa putto gahapatiputto'); assert.strictEqual(await nv('sīlavā'), 'sīlaṃ assa atthīti sīlavā');
    // 5d. ව්‍යාකරණ සද්දසින්ධු: ධාතු අර්ථ හා විග්‍රහ
    P.setKosaLoader(async l => run('data/8_sabdakosa/sk_' + String(w.SabdaKosaIndex.letters.find(x => x.l === l).f).padStart(2, '0') + '.js'));
    const kr = await P.kosaRoots((await P.analyze('dhammo')).analyses[0].r); assert(kr[0].own && kr[0].si === 'දැරීමෙහි' && kr[0].gana === 8);
    const ks = await P.kosaEntries(['sandhi', 'paca']); assert.strictEqual(ks[0].vig[0].text, 'සම්මා ධීයතීති සන්ධි'); assert(ks.some(e => e.type === 'dhatu' && e.forms.includes('පචති')));
    // 5e. බුරුම අභිධානය — දත්ත repo එකේ නැත: ABHIDHAN_PACK=<ගොනුව> දුන් විට පමණි
    if (process.env.ABHIDHAN_PACK) {
        const L = require('zlib').gunzipSync(fs.readFileSync(process.env.ABHIDHAN_PACK)).toString().split('\n');
        w.AbhidhanData = {};
        P.setAbhLoader(async f => { const i = parseInt(f.slice(3), 10); w.AbhidhanData[i] = JSON.parse(L[i + 1]); });
        const ab = (await P.abhidhan(['kusala']))[0]; assert(/Wholesome/.test(ab.sense) && ab.vig.length && ab.cl >= 7);
        assert.strictEqual((await P.analyze('bhaggavimānānaṃ')).abh[0].word, 'bhaggavimāna');   // DPD හි නැති, අභිධානයේ ඇති
        assert(!(await P.analyze('ඛ්රිස්තුවෙසු')).found);
    }
    // 5f. මුල් පදය ව්‍යුත්පන්නයට පෙර; සියලු විකල්ප ලැබිය යුතුය
    const ku = (await P.analyze('kusalā')).analyses; assert(ku[0].r.lemma === 'kusala' && ku.length === 4);
    // 5g. අත්ථුද්ධාර වගුවේ සෑම පාළි අර්ථ පදයක්ම අටුවා-ටීකා පාඨයේ තිබිය යුතුය (සන්ධි නිසා මුල/අග අකුරක් වෙනස් විය හැක)
    run('js/pada-attha.js');
    for (const k in w.PadaAttha) {
        const txt = (await P.glosses([k])).filter(x => x.kind === 'u' && 'at'.includes(x.layer)).map(x => x.text.toLowerCase().replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '')).join('|');
        for (const [p, si] of w.PadaAttha[k]) assert(si && (txt.includes(p) || txt.includes(p.slice(0, -1)) || (p.length > 3 && txt.includes(p.slice(1)))), 'අත්ථුද්ධාර ' + k + ': ' + p);
    }
    // 5h. "නයෙ පරං යුත්තෙ" පොතේ සංකේත සහිතව (ව්‍යඤ්ජනය + ස්වරය → රූපය)
    for (const [q, f] of [['mānattaṃ', 'මානත්ත් + අං → මානත්තං'], ['rukkho', 'රුක්ඛ් + ඔ → රුක්ඛො'], ['dhammassa', 'ධම්ම + ස් + ස → ධම්මස්ස'], ['bhikkhūhi', 'භික්ඛූ + හි → භික්ඛූහි']]) {
        const x = (await P.analyze(q)).analyses[0], sd = P.sadhana(x, x.inflected[0]);
        assert.strictEqual(P.displaySteps(sd.steps, sd.final).filter(s => /^නයෙ/.test(s.rule)).pop().formula, f);
    }
    const cs = P.displaySteps([{ formula: 'ධීමත් - ~අ~ + ඊ → ධීමතී', rule: 'සරලොපොමාදෙසප්පච්චයාදිම්හි සරලොපෙ තු පකති. නයෙ පරං යුත්තෙ.' }], 'ධීමතී');
    assert.strictEqual(Array.from(cs, s => s.formula).join('|'), 'ධීමත් - අ + ඊ|ධීමත් - ~අ~ + ඊ|ධීමත් + ඊ → ධීමතී');
    // 5h-2. හල් අකුරක් නැති තැන (කඤ්ඤා + ~සි~, රත්ති + නා→යා) "නයෙ පරං යුත්තෙ" නොයෙදේ
    Object.keys(D).filter(k => /^0\d[bc]?_(pullinga|itthilinga|napumsakalinga|sabbanama|alinga)/.test(k)).forEach(k => D[k].forEach(it => [...(it.examples || []), ...(it.derivations || [])].forEach(d => (d.steps || []).forEach((s, i, a) => {
        if (i && /^නයෙ/.test(s.rule)) assert(!/^[^\s+]*[^\s+්] \+ (~[^~]+~|[ක-ෆ][^\s→]*→[ක-ෆ][^\s→]*)$/.test(a[i - 1].formula), k + ' ' + d.word + ': ' + a[i - 1].formula);
    }))));
    // 5i. බුද්ධ ජයන්ති පරිවර්තනය සෙවීම (data/12_bjt/)
    Object.assign(w, { Response, Blob, DecompressionStream, TextDecoder });
    run('js/vakya.js'); const V = w.Vakya;
    V.setLoader(async f => { if (f === 'meta.js') return run('data/12_bjt/meta.js'); const b = fs.readFileSync(path.join(root, 'data/12_bjt', f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); });
    const top = async t => (await V.find(t)).filter(r => V.enough(r, t));
    const d1 = await top('Manopubbaṅgamā dhammā, manoseṭṭhā manomayā;');
    assert(/ධම්මපද/.test(d1[0].path.join()) && /^1\.\(1\)/.test(d1[0].entries[0].pali) && /^2\.\(2\)/.test(d1[1].entries[0].pali) && /සිත පෙරටු/.test(d1[0].entries[0].sinh));
    assert((await top('ekāyano ayaṃ, bhikkhave, maggo sattānaṃ visuddhiyā sokaparidevānaṃ samatikkamāya'))[0].path.join().includes('සතිපට්ඨාන'));   // CST / BJT පාඨ වෙනස
    for (const t of ['පුරිසො රුක්ඛං ඡින්දති', 'පුරිසො රුක්ඛං ඡින්දති ඵලං ච ඛාදති']) assert.strictEqual((await top(t)).length, 0);
    const ud = await V.words(['udaka']); assert(ud.words.includes('දිය') && ud.words.includes('ජලය')); assert((await V.passages(ud.ids)).every(e => /udak|udak/.test(P.toRoman(e.pali)) && e.sinh && e.path.length));
    // පෙළේම ඇති නිර්වචනය: "කතමෙ වත්ථුකාමා? මනාපිකා රූපා …"
    const vk = await V.words(['vatthukāma']), vd = await V.passages(vk.defs.slice(0, 1).map(d => d[0]));
    assert(/කතමෙ වත්ථුකාමා\?? *:? *මනාපිකා රූපා/.test(vd[0].pali) && vk.words.some(x => /වස්තු/.test(x)));
    for (const k of ['taṇhā', 'jarā', 'gāma', 'puthujjana', 'kusala']) assert((await V.words([k])).defs.length, k);
    assert(!(await V.words(['constructor', 'xyz'])).ids.length);
    // දර්ශකය සෑදූ Python norm() හා JS norm() සමාන දැයි: ගොනු 3ක සෑම දිගු ඡේදයක්ම දර්ශකයෙන් හමු විය යුතුය
    await V.ready();
    for (const nm of ['kn-dhp', 'mn-1', 'an-4']) {
        const fi = w.BJTMeta.files.findIndex(f => f[0] === nm), doc = await V._doc(fi); let k = 0, miss = 0;
        for (let i = 0; i < doc.e.length && k < 60; i += 7) { const hs = V.pairs(V.tokens(doc.e[i][3])); if (hs.length < 5) continue; k++; for (const h of V.picks(hs, 3)) { const ps = await V._postings(h); if (ps.length < 80 && !ps.includes(w.BJTMeta.files[fi][1] + i)) miss++; } }
        assert(k > 20 && miss === 0, nm + ' දර්ශකය ' + miss);
    }
    // 5j. සද්දනීතිය: ධාතු හා සම්පූර්ණ පාඨය
    run('js/saddaniti.js'); const Sn = w.Saddaniti;
    Sn.setLoader(async f => { const b = fs.readFileSync(path.join(root, 'data/13_saddaniti', f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); });
    const SD = await Sn.ready(); assert(SD.p.length > 6000 && SD.d.length >= 1400);
    const gm = Sn.dhatu(['gamu']); assert(gm.length === 2 && gm.every(e => e.artha === 'gatiyaṃ' && e.gana === 1 && e.si) && /Gacchati/.test(Sn.para(gm[0].at).text));
    assert(Sn.isRoot('paca') && !Sn.isRoot('buddhassa') && P.rootsNamed('gamu').length && Sn.mentions(['mātugāma']).length > 2);
    for (const e of SD.d) assert(e[3] < SD.p.length && e[4] >= 1 && e[2] >= 1 && e[2] <= 8);
    // 5n. අන්වය — පරිශීලක ලේඛනවල නිදසුන් (පද සම්බන්ධය / Phrases & Clauses)
    const dpdWas = P.dpdMeanings; P.setDpdMeanings(true);   // js/anvaya.js (ඇප් එකේ දැනට භාවිත නොවේ) DPD අර්ථ මත රඳා පවතී
    w.PadaEngine = w.PadaEngine || P; run('js/anvaya-lex.js'); run('js/anvaya.js'); const An = w.Anvaya;
    for (const [q, an, si] of [
        ['සූරියො ආකාසෙ උදෙති', '[සූරියො] [ආකාසෙ] [උදෙති]', 'හිරු අහසෙහි උදා වෙයි.'],
        ['සද්ධො උපාසකො නිසීදති', '[සද්ධො උපාසකො] [නිසීදති]', null], ['භික්ඛු ගිහී හොති', '[භික්ඛු] [ගිහී] [හොති]', null],
        ['පුරිසො රුක්ඛං ඡින්දති', '[පුරිසො] [රුක්ඛං] [ඡින්දති]', 'පුරුෂයා ගස කපයි.'],
        ['ඡින්දති රුක්ඛං පුරිසො', '[පුරිසො] [රුක්ඛං] [ඡින්දති]', 'පුරුෂයා ගස කපයි.'],
        ['පුරිසො ගාමං ගන්ත්වා රුක්ඛමූලෙ නිසීදති', '[පුරිසො] [ගාමං ගන්ත්වා] [රුක්ඛමූලෙ] [නිසීදති]', 'පුරුෂයා ගමට ගොස් ගස මුලෙහි හිඳියි.'],
        ['දෙවො වායුනා වෙහාසා ධාරං භූමියං පාතෙති', '[දෙවො] [වායුනා] [වෙහාසා] [ධාරං] [භූමියං] [පාතෙති]', null],
        ['සුඛකාමානි භූතානි, යො දණ්ඩෙන විහිංසති; අත්තනො සුඛමෙසානො, පෙච්ච සො න ලභතෙ සුඛං', '[යො] [දණ්ඩෙන] [සුඛකාමානි භූතානි] [විහිංසති] | [අත්තනො සුඛං එසානො සො] [පෙච්ච] [සුඛං] [න ලභතෙ]', null],
        ['ඉමස්මිං සති ඉදං හොති, ඉමස්සුප්පාදා ඉදං උප්පජ්ජති', '[ඉමස්මිං සති] [ඉදං] [හොති] | [ඉදං] [ඉමස්ස උප්පාදා] [උප්පජ්ජති]', null],
        ['අථ ඛො අඤ්ඤතරො බ්‍රාහ්මණො යෙන භගවා තෙනුපසඞ්කමි', '[අථ ඛො අඤ්ඤතරො බ්‍රාහ්මණො] [යෙන (ඨානෙන) භගවා (විහරති)] [තෙන (ඨානෙන) උපසඞ්කමි]', null],
        ['යො ධම්මං පස්සති සො බුද්ධං පස්සති', '[යො] [ධම්මං] [පස්සති] | [සො] [බුද්ධං] [පස්සති]', 'යමෙක් ධර්මය දකියි ද, හෙතෙම බුදුරජාණන් වහන්සේ දකියි.'],
        ['අහං ගච්ඡාමි', '[අහං] [ගච්ඡාමි]', 'මම යමි.'], ['බුද්ධං සරණං ගච්ඡාමි', '[(අහං)] [බුද්ධං] [සරණං ගච්ඡාමි]', '(මම) බුදුරජාණන් වහන්සේ සරණ යමි.'],
        ['සබ්බෙ සඞ්ඛාරා අනිච්චා', '[සබ්බෙ සඞ්ඛාරා] [අනිච්චා (හොන්ති)]', 'සියලු සංස්කාර අනිත්‍ය වෙති.']
    ]) { const x = await An.analyze(q); assert.strictEqual(x.anvaya, an); if (si) assert.strictEqual(x.si, si); }
    // රූපසිද්ධි කාරකකණ්ඩ උදාහරණ (283–329): [පාළි, සිංහල අර්ථය, සූත්‍ර අංකය]
    for (const [q, si, no] of [
        ['සො ගාමතො නික්ඛමිත්වා අද්ධානමග්ගං පටිපන්නො හොති', 'හෙතෙම ගමෙන් නික්ම දික් මගට පිළිපන්නේ වෙයි.', 285],
        ['අජං ගාමං නයති', '(හෙතෙම) එළුවා ගමට ගෙන යයි.', 285], ['යඤ්ඤදත්තං කම්බලං යාචති බ්‍රාහ්මණො', 'බ්‍රාහ්මණයා යඤ්ඤදත්තගෙන් කම්බිලිය ඉල්ලයි.', 285],
        ['සිස්සං ධම්මං පාඨෙති ආචරියො', 'ආචාර්යවරයා ශිෂ්‍යයාට ධර්මය කියවයි.', 286], ['මාසං සජ්ඣායති', '(හෙතෙම) මාසය මුළුල්ලෙහි සජ්ඣායනා කරයි.', 287],
        ['විහාරං අධිවසති', '(හෙතෙම) විහාරයෙහි වෙසෙයි.', 290], ['බුද්ධෙන ජිතො මාරො', 'මාරයා බුදුරජාණන් වහන්සේ විසින් දිනන ලද්දේ වේ.', 293],
        ['නිසීදි භගවා සද්ධිං භික්ඛුසඞ්ඝෙන', 'භාග්‍යවතුන් වහන්සේ භික්ෂු සංඝයා සමඟ හුන් සේක.', 296], ['කම්මුනා වසලො හොති', '(හෙතෙම) කර්මය හේතු කොට ගෙන වසලයෙක් වෙයි.', 297],
        ['ජාතියා ඛත්තියො බුද්ධො', 'බුදුරජාණන් වහන්සේ උපතෙන් ක්ෂත්‍රියයෙක් වේ.', 300], ['බුද්ධස්ස පුප්ඵං යජති', '(හෙතෙම) බුදුරජාණන් වහන්සේට මල පුදයි.', 302],
        ['අත්ථාය හිතාය සුඛාය සංවත්තති', '(හෙතෙම) අර්ථය පිණිස හිත පිණිස සැපය පිණිස පවතියි.', 303], ['නමො බුද්ධස්ස', 'බුදුරජාණන් වහන්සේට නමස්කාර.', 305],
        ['ගාමා අපෙන්ති මුනයො', 'මුනිවරු ගමෙන් ඉවත් වෙති.', 308], ['චොරා භයං ජායති', 'බිය සොරා කෙරෙන් උපදියි.', 309], ['පාපා චිත්තං නිවාරයෙ', '(හෙතෙම) පවෙන් සිත වළක්වන්නේය.', 310],
        ['භික්ඛු පාණාතිපාතා පටිවිරතො හොති', 'භික්ෂුව ප්‍රාණඝාතයෙන් වැළකුණේ වෙයි.', 312], ['දානතො සීලං වරං', 'සීලය දානයට වඩා උතුම් වේ.', 312],
        ['රඤ්ඤො පූජිතො', 'රජු විසින් පුදන ලදි.', 317], ['සබ්බෙ තසන්ති දණ්ඩස්ස', 'සියල්ලෝ දඬුවෙන් තැති ගනිති.', 318], ['කටෙ නිසීදති දෙවදත්තො', 'දෙවදත්ත පැදුරෙහි හිඳියි.', 320],
        ['මාතාපිතූනං රුදන්තානං පබ්බජි', 'හඬන මවුපියන් කෙරෙහි අනාදර කොට (හෙතෙම) පැවිදි විය.', 323], ['සඞ්ඝෙ දින්නං මහප්ඵලං', 'සංඝයා වහන්සේට දෙන ලද දෙය මහත්ඵල වේ.', 325],
        ['සාධු දෙවදත්තො මාතරං පති', 'දෙවදත්ත යහපති මව කෙරෙහි (වේ).', 288], ['හත්ථෙසු පිණ්ඩාය චරන්ති', '(ඔව්හු) පිණ්ඩපාතය පිණිස අත්වලින් හැසිරෙති.', 324],
        ['අධි දෙවෙසු බුද්ධො', 'බුදුරජාණන් වහන්සේ දෙවියන්ට අධිපති (වේ).', 328], ['කතං කරණීයං', 'කළ යුත්ත කරන ලද්දේ වේ.', 283],
        ['පුත්තා මත්ථි ධනම්මත්ථි ඉති බාලො විහඤ්ඤති', 'මට පුත්තු ඇත, මට ධනය ඇත යැයි අඥානයා වෙහෙසෙයි.', 316],
        ['චත්තාරි අරියසච්චානි භගවතා දෙසිතානි', 'සතර ආර්ය සත්‍ය භාග්‍යවතුන් වහන්සේ විසින් දේශනා කරන ලද්දේ වෙති.', 293]
    ]) { const x = await An.analyze(q); assert.strictEqual(x.si, si); assert(x.roles.some(z => z[2] === no), q + ' ' + no); }
    { const x = await An.analyze('වන්දාමි බුද්ධං සිරසා මුනින්දං'); assert(/\[සිරසා\] \[වන්දාමි\]$/.test(x.anvaya), x.anvaya); }      // සිරසා ක්‍රියාව ළඟම
    assert((await An.translate(w.AnvayaLex.EX[0][0]))[0].known && (await An.translate('Sukhakāmāni bhūtāni yo daṇḍena vihiṃsati attano sukhamesāno pecca so na labhate sukhaṃ'))[0].known);
    P.setDpdMeanings(dpdWas);
    // 5m. පෙළ පාඨ දර්ශකය
    for (const k of ['tathāgata', 'dhamma', 'rukkha', 'upādinna', 'vatthukāma']) {
        const q = await V.pali([k]); assert(q.total > 0 && q.ids.length && new Set(q.ids).size === q.ids.length, k);
        const st = k.slice(0, -1); (await V.passages(q.ids.slice(0, 3))).forEach(e => assert(P.toRoman(e.pali.replace(/[’‘]|\*\*/g, '')).includes(st), k + ' ' + e.pali.slice(0, 60)));
    }
    assert.strictEqual((await V.pali(['constructor'])).total, 0);
    // 5l. අට්ඨකථා හා ටීකා සම්පූර්ණ පාඨය: ධම්මසඞ්ගණී-මූලටීකා, තිකමාතිකාපදවණ්ණනා, පි. 38
    run('js/atuwa.js'); const At = w.Atuwa;
    At.setLoader(async f => { if (f === 'meta.js') return run('data/14_atuwa/meta.js'); const b = fs.readFileSync(path.join(root, 'data/14_atuwa', f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); });
    const ua = await At.find(['upādinna']), ut = await Promise.all(ua.t.slice(0, 2).map(At.para)); assert(ut.some(x => /^\*\*Upetena ādinnā upādinnā\*\*\. Kiṃ pana taṃ upetaṃ/.test(x.text) && x.page === 38 && /මූලටීකා/.test(x.book)));
    const ph = await At.para((await At.find(['phassa'])).a[0]); assert(/phusatīti \*\*phasso\*\*/.test(ph.text) && ph.layer === 'a');
    assert.strictEqual((await At.find(['constructor'])).total, 0); assert.strictEqual(await At.para(1e7), null);
    // 5m. අට්ඨකථා හා ටීකාවල වාක්‍ය සෙවීම හා විවරණ
    const sv = await At.search('යො කප්පකොටීහිපි අප්පමෙය්‍යං;\nකාලං කරොන්තො අතිදුක්කරානි;\nඛෙදං ගතො ලොකහිතාය නාථො;\nනමො මහාකාරුණිකස්ස තස්ස.');
    assert(sv.found[0].cover === 1 && sv.found[0].paras.length === 4 && /සමන්තපාසාදිකා/.test(sv.found[0].paras[0].book)); assert(sv.notes.some(x => /වජිරබුද්ධි/.test(x.p.book)) && sv.notes.some(x => /සාරත්ථදීපනී/.test(x.p.book)));
    assert((await At.search('අප්පමාදො අමතපදං පමාදො මච්චුනො පදං')).notes.some(x => /ධම්මපද අට්ඨකථා/.test(x.p.book) && /amataṃ vuccati nibbānaṃ/.test(x.p.text)));
    assert((await At.search('තත්ථ යසොකරොති ධම්මෙ නියොජනවසෙන දෙවමනුස්සානං යසදායකො')).found[0].cover === 1);
    const nf = await At.search('මිනිසා ගමට ගියේය'); assert(!nf.found.length && !nf.notes.length);
    // 5n. ලක්ඛණාදි චතුෂ්කය හා චෝදනා-පරිහාර
    for (const [k, l, d] of [['phassa', 'phusanalakkhaṇo', 'padaṭṭhāno'], ['lobha', 'ārammaṇaggahaṇalakkhaṇo', 'assādadassanapadaṭṭhāno'], ['pathavīdhātu', 'kakkhaḷattalakkhaṇā', ''], ['hirī', 'jigucchanalakkhaṇā', 'padaṭṭhānā'], ['mettā', 'hitākārappavattilakkhaṇā', 'manāpabhāvadassanapadaṭṭhānā']]) {
        const c = await At.catukka([k]); assert(c.length && c[0].l.join().toLowerCase().includes(l) && c[0].r.length && c[0].u.length && c[0].d.join().includes(d), k);
        c.forEach(x => [x.l, x.r, x.u, x.d].flat().forEach(v => assert(x.p.text.includes(v), k + ' ' + v)));
    }
    assert(!(await At.catukka(['rukkha'])).length);
    const cd = await At.codana([...(await At.find(['phassa'])).t], v => v.startsWith('phass')); assert(cd.length && /nanu|kasmā/i.test(cd[0].text));
    // 5o. කිතක සාධනය රූපසිද්ධිය අනුව (පොතේ සූත්‍රය හා ප්‍රත්‍යය)
    for (const [q, pac, rule, last] of [['phasso', '+ ණ', 'විස රුජ පදාදිතො ණ.', 'ඵස්ස් + අ → ඵස්ස'], ['dhammo', '+ රම්ම', 'ධරාදීහි රම්මො.', 'ධ + ම්ම → ධම්ම'], ['kammaṃ', '+ රම්ම', 'ධරාදීහි රම්මො.', 'ක + ම්ම → කම්ම'], ['rogo', '+ ණ', 'විස රුජ පදාදිතො ණ.', 'රොග් + අ → රොග'], ['vinayo', '+ අ', 'සබ්බතො ණ්වු ත්වාවී වා.', 'වි + නය් + අ → විනය'], ['kārako', '+ ණ්වු', 'සබ්බතො ණ්වු ත්වාවී වා.', 'කාර් + අක → කාරක'], ['bodhi', '+ ඉ', 'මුනාදීහි චි.', 'බොධ් + ඉ → බොධි'], ['cāgo', '+ ණ', 'භාවෙ ච.', 'චාග් + අ → චාග']]) {
        const a = (await P.analyze(q)).analyses.map(g => g.stemSteps.find(s => s.kind === 'kitaka' && s.books && s.books.length)).find(Boolean); assert(a && a.level !== 'dict', q);
        const i = a.steps.findIndex(s => s.rule === rule); assert(i > 0 && a.steps[i].formula.endsWith(pac), q + ' ' + rule); assert(a.steps.some(s => s.formula === last), q + ' ' + a.steps.map(s => s.formula));
    }
    // 5r. අභිධානප්පදීපිකාව හා ටීකාව
    {
        run('js/abhidhana.js'); const A = w.Abhidhana, fs2 = require('fs'); A.setLoader(async f => { const b = fs2.readFileSync(require('path').join(__dirname, '../data/15_abhidhana', f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); });
        const d = await A.ready(); assert.strictEqual(d.v.length, 1203); d.v.forEach((x, i) => assert(x[0] === i + 1 && x[2].length > 20, 'ගාථා ' + x[0]));
        const f = l => A.find(l, x => x.startsWith(l.slice(0, -1)));
        assert(f('buddha')[0].no === 1 && /Buddho dasabalo satthā/.test(f('buddha')[0].text)); assert(/Samānodare ṭhito \*\*sodariyo/.test(f('sodariya')[0].t[0].cut || f('sodariya')[0].t[0].text)); assert(f('nibbāna')[0].no === 6); assert.strictEqual(f('constructor').length, 0);
        for (const l of ['buddha', 'nibbāna', 'megha', 'purisa', 'dhamma']) f(l).forEach(x => x.t.forEach(t => { if (t.cut) assert(t.text.replace(/\*\*/g, '').includes(t.cut.replace(/^… | …$/g, '').replace(/\*\*/g, '')), l); }));
        assert(P.citeOf('√tas 3').join() === 'tasi,alaṅkāre,a' && P.citeOf('√kis')[1] === 'tanukaraṇe');
    }
    // 5s. පච ධාතුවේ විභක්ති අටේ රූප (පිරිවෙන් වරනැඟිලි වගු අනුව): රීති අනුව හඳුනාගැනීමද ඇතුළුව
    {
        const PT = {pr:'පචති පචන්ති පචසි පචථ පචාමි පචාම|පචතෙ පචන්තෙ පචසෙ පචව්හෙ පචෙ පචාම්හෙ',imp:'පචතු පචන්තු පචාහි පචථ පචාමි පචාම|පචතං පචන්තං පචස්සු පචව්හො පචෙ පචාමසෙ',opt:'පචෙය්‍ය පචෙය්‍යුං පචෙය්‍යාසි පචෙය්‍යාථ පචෙය්‍යාමි පචෙය්‍යාම|පචෙථ පචෙරං පචෙථො පචෙය්‍යව්හො පචෙය්‍යං පචෙය්‍යාම්හෙ',perf:'පපච පපචු පපචෙ පපචිත්ථ පපච පපචිම්හ|පපචිත්ථ පපචිරෙ පපචිත්ථො පපචිව්හො පපචි පපචිම්හෙ',imperf:'අපචා අපචූ අපචො අපචත්ථ අපච අපචම්හා|අපචත්ථ අපචත්ථුං අපචසෙ අපචව්හං අපචිං අපචම්හසෙ',aor:'අපචි අපචිංසු අපචො අපචිත්ථ අපචිං අපචිම්හා|අපචා අපචූ අපචිසෙ අපචිව්හං අපච අපචිම්හෙ',fut:'පචිස්සති පචිස්සන්ති පචිස්සසි පචිස්සථ පචිස්සාමි පචිස්සාම|පචිස්සතෙ පචිස්සන්තෙ පචිස්සසෙ පචිස්සව්හෙ පචිස්සං පචිස්සාම්හෙ',cond:'අපචිස්සා අපචිස්සංසු අපචිස්සෙ අපචිස්සථ අපචිස්සං අපචිස්සම්හා|අපචිස්සථ අපචිස්සිංසු අපචිස්සසෙ අපචිස්සව්හෙ අපචිස්සං අපචිස්සාම්හසෙ'};
        const PN = ['3rd', '2nd', '1st'], miss = [];
        for (const t in PT) for (const [L, rf] of PT[t].split('|').map((x, i) => [x.split(' '), i === 1])) for (let i = 0; i < 6; i++) { const a = await P.analyze(L[i]); if (!a.analyses.some(g => g.labels.some(l => l.verb && l.tense === t && l.person === PN[i >> 1] && l.num === (i % 2 ? 'pl' : 'sg') && !!l.reflx === rf))) miss.push(L[i]); }
        assert.deepStrictEqual(miss, ['අපචො', 'අපචම්හා', 'අපචිං'], miss.join(' '));          // මේ තුන අජ්ජතනී / නාම පදද වේ
        for (const [q, l, t] of [['ජගාම', 'gacchati', 'perf'], ['අතරිස්සා', 'tarati', 'cond'], ['අපතා', 'patati', 'imperf'], ['චොරයති', 'coreti', 'pr'], ['බුභුඤ්ජ', 'bhuñjati', 'perf']]) { const a = await P.analyze(q), g = a.analyses.find(x => x.r.lemma === l); assert(g && g.rule && g.labels[0].tense === t, q); assert(P.sadhana(g, g.labels[0]).steps.length > 5, q); }
        { const g = (await P.analyze('ජගාම')).analyses.find(x => x.rule), s = P.sadhana(g, g.labels[0]).steps.map(x => x.formula); assert(!g.partial && s.includes('[ග → ජ] ගම් + අ') && s.includes('ජ [ගම් → ගාම්] + අ') && s[s.length - 1] === 'ජ ගාම් + අ → ජගාම', s.join('|')); }
        assert(!(await P.analyze('buddho')).analyses.some(g => g.rule)); const o = await P.analyze('ඔළුම්පිකො'); assert(o.found && o.rupa[0].n === 373);
    }
    // 5t. සඤ්ඤා විධානය: හෝඩියේ සංඥා ගණන් සූ. 11 හි වෘත්තියට ගැළපේ; සූ. 2 හි ස්ථාන/කරණ/ප්‍රයත්න පදගතාර්ථ ඇත
    {
        const sn = D['01_sanna'], al = sn.find(x => x.pali_alphabet).pali_alphabet, c = {}, of = t => { const o = []; al.rows.forEach(r => al.columns.forEach(k => { if (k.tags.includes(t)) ((r.cells || {})[k.id] || []).forEach(x => o.push(x[0])); })); return o; };
        assert.deepStrictEqual(['sara', 'aghosa', 'ghosa', 'alpa', 'maha'].map(t => of(t).length), [8, 11, 21, 10, 10]); assert(!of('ghosa').includes('ං') && !of('maha').includes('හ') && !of('alpa').includes('ස'));
        const v = sn.find(x => x.sutta_number === 2).vutti_sanna; for (const h of ['**ඡ ඨානානි**', '**නාසිකට්ඨානජං**', '**ජිව්හාමජ්ඣං**', '**ඊසංඵුට්ඨං**', '**ඉතරෙ නිස්සිතා**']) assert(v.includes(h), h);
    }
    // 5u. සඤ්ඤා, ස්වර, ප්‍රකෘති, ව්‍යඤ්ජන හා නිග්ගහීතසන්ධි: සෑම සූත්‍රයකම වෘත්තිය, සන්නය හා තේරුම ඇත; තේරුමේ "ක + ඛ = ග" උදාහරණ වෘත්තියේම ඇත
    {
        const sq = t => P.toRoman(t).toLowerCase().replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, ''); let n = 0;
        for (const s of D['01_sanna'].concat(D['02_sara'], D['05_pakati'], D['03_byanjana'], D['04_niggahita'])) {
            if (s.is_appendix) continue; assert(s.vutti && s.vutti_sanna && s.vutti_meaning, s.sutta_name); assert((s.vutti_sanna.split('**').length % 2) && (s.vutti_meaning.split('**').length % 2), s.sutta_name);
            if (s.sub_khanda_id !== '01_sanna') for (const m of s.vutti_meaning.matchAll(/ \+ [\u0d80-\u0dff\u200d ]+ = ([\u0d80-\u0dff\u200d ]+)/g)) { n++; assert(sq(s.vutti).includes(sq(m[1])) || m[1] === 'චක්ඛුන්ද්‍රියං', s.sutta_name + ' ' + m[1]); }
        }
        assert(n > 260, n); assert(!D['02_sara'].concat(D['05_pakati'], D['03_byanjana'], D['04_niggahita']).some(s => /ඛ්‍යඤ්ජන|වීධි|ජන්දා/.test(s.vutti)));
    }
    // 5w. පුල්ලිඞ්ග 60–175: වෘත්තිය, තේරුම, සන්නය සම්පූර්ණයි; වරනැඟිල්ලේ රූප තේරුමේත් වෘත්තියේත් සමානයි
    { const L = D['01_pullinga'].filter(s => !s.is_appendix); assert.strictEqual(L.length, 116); for (const s of L) { assert(s.vutti && s.vutti_meaning && s.vutti_sanna, s.sutta_name); assert(s.vutti_sanna.split('**').length % 2 && s.vutti_meaning.split('**').length % 2 && !/<br>/.test(s.vutti + s.vutti_sanna), s.sutta_name); }
        const x = L[34]; for (const f of ['පුරිසො', 'පුරිසං', 'පුරිසෙන', 'පුරිසෙභි', 'පුරිසානං', 'පුරිසම්හා', 'පුරිසස්මිං', 'පුරිසෙසු']) assert(x.vutti.includes(f) && x.vutti_meaning.includes(f), f); }
    // 5v. මූලාශ්‍ර පිටුව: ප්‍රධාන ග්‍රන්ථ සියල්ල සඳහන්; index.html හා sw.js හි ඇත
    { const t = fs.readFileSync(path.join(root, 'js/sources-view.js'), 'utf8'); for (const x of ['පදරූපසිද්ධිය', 'සන්දේහවිඝාතනී', 'සද්දනීතිය', 'කච්චායනය', 'තත්ත්වදීපිකාව', 'මහාරූපසිද්ධිටීකා', 'ව්‍යාකරණ සද්දසින්ධු', 'අභිධානප්පදීපිකාව', 'CC BY-ND 4.0', 'CC BY-NC-SA 4.0', 'Vipassana Research Institute']) assert(t.includes(x), x); assert(fs.readFileSync(path.join(root, 'sw.js'), 'utf8').includes('js/sources-view.js')); }
    // 5x. පාලි-සිංහල ශබ්දකෝෂ: නම, පිටුව, කෙටි අර්ථ; මූලාශ්‍ර අනුපිළිවෙළ (අටුවා-ටීකා, ජයන්ති, ශබ්දකෝෂ)
    { w.Response = Response; w.Blob = Blob; w.DecompressionStream = DecompressionStream; w.TextDecoder = TextDecoder; run('js/pali-sinhala.js'); const Q = w.PaliSinhala; Q.setRoman(r); Q.setLoader(async f => { const b = fs.readFileSync(path.join(root, 'data/16_pali_sinhala', f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }); await Q.ready();
        const z = Array.from(Q.find(['nagara'])); assert.deepStrictEqual(z.map(e => [e.src.short, Array.from(Q.units(e.html)).join('|')]), [['බුද්ධදත්ත', 'නුවර'], ['සුමඞ්ගල', 'නගර|රාජධානිය']]); assert.strictEqual(z[1].page, 330);
        assert(Q.find(['saṅgha']).length > 1 && Q.find(['aṭanī']).length && !Q.find(['zzz']).length); let c = 0, m = 0;
        for (const l of ['dhamma', 'dukkha', 'karoti', 'bhikkhu', 'nibbāna', 'paññā', 'rāja', 'rūpa', 'citta', 'gacchati', 'loka', 'magga', 'phala', 'sīla', 'dāna']) { const u = Q.find([l]).flatMap(e => Array.from(Q.units(e.html))); m++; if (u.length > 1) c++; for (const x of u) assert(!/[<>=+()]/.test(x), l + ' ' + x); } assert(c >= m - 1, c + '/' + m);
        const v = fs.readFileSync(path.join(root, 'js/pada-view.js'), 'utf8'), f = v.slice(v.indexOf('function siSources')), at = x => f.indexOf(x); assert(at('attSi(g)') < at('bjtSi()') && at('bjtSi()') < at('...d.map') && at('...d.map') < at("'Digital Pāḷi"));
        for (const x of ['index.html', 'sw.js']) assert(fs.readFileSync(path.join(root, x), 'utf8').includes('js/pali-sinhala.js'), x); }
    // 5y. පාළි-බුරුම අභිධානය: සෑම පදයකටම බුරුම පාඨය හා සිංහල; සිංහල තීරුවල බුරුම/ඉංග්‍රීසි අකුරු නැත; "AI" ලේබලය අනිවාර්යයි
    { const d = JSON.parse(fs.readFileSync(path.join(root, 'data/17_pali_myanmar/common.json'), 'utf8')), ks = Object.keys(d); assert.strictEqual(ks.length, 7537);
        for (const q of ks) { const [my, si, ai] = d[q]; assert(/[\u1000-\u109f]/.test(my) && /[\u0d80-\u0dff]/.test(si) && /[\u0d80-\u0dff]/.test(ai + si) && !/[a-zA-Z\u1000-\u109f|]/.test(si + ai), q); }
        run('js/pali-myanmar.js'); w.PaliMyanmar.setLoader(async () => d); await w.PaliMyanmar.ready(); assert.strictEqual(w.PaliMyanmar.find(['nagara']).si[0], 'නගරය'); assert(!w.PaliMyanmar.find(['constructor']));
        const v = fs.readFileSync(path.join(root, 'js/pada-view.js'), 'utf8'); assert(v.includes("'AI පරිවර්තනය'") && v.includes("'AI එක් කළ සිංහල වචන'"));
        for (const x of ['index.html', 'sw.js']) assert(fs.readFileSync(path.join(root, x), 'utf8').includes('js/pali-myanmar.js'), x); }
    // 5q. ධාතුව ධාතුපාඨයේ උච්චාරණයෙන්ම (හල් අන්තයෙන් නොවේ)
    for (const [k, c, art] of [['√gam', 'gamu', 'gatimhi'], ['√bhid', 'bhidi', 'vidāraṇe'], ['√pac', 'paca', 'pāke'], ['√ñā', 'ñā', 'avabodhane'], ['√phus 1', 'phusa', ''], ['√kham', 'khamu', 'sahane'], ['√chid', 'chidi', 'dvidhākaraṇe'], ['√han', 'hana', 'hiṃsāgatīsu']]) { const x = P.citeOf(k); assert(x[0] === c && (!art || x[1] === art), k + ' ' + x); }
    for (const k in w.DhatuCite) assert(/[aāiīuūeo]$/.test(w.DhatuCite[k][0]) && !/[<>]/.test(w.DhatuCite[k][1]), k + ' ' + w.DhatuCite[k]);
    // DPD නිරුක්තියෙන් ගොඩනැඟූ සාධන පිළිතුරුවල නොතිබිය යුතුය; පොතේ සාධන රැකිය යුතුය
    for (const q of ['gamanaṃ', 'saddhā', 'paṭipanno', 'lokuttaraṃ', 'vedanā', 'viññāṇaṃ']) (await P.analyze(q)).analyses.forEach(g => { assert(g.stemSteps.every(s => s.level !== 'dict' && (s.steps.length || s.books.length)), q); g.inflected.forEach(l => { const x = P.sadhana(g, l); assert(!x || x.level !== 'dict', q); }); });
    { const a = (await P.analyze('saddhā')).analyses, t = a.flatMap(g => g.stemSteps); assert(t.some(s => s.kind === 'taddhita' && s.level === 'book' && s.steps.length === 9) && t.some(s => s.kind === 'kitaka' && !s.steps.length && s.books[0].n === 660)); }
    // 5r. ප්‍රකෘතියේ සාධනය: පොතේ ඇති පදය DPD වර්ගයෙන් ස්වාධීනව; පොතේ නැති පද සූත්‍ර නයින් (gen)
    { const gs = async q => (await P.analyze(q)).analyses;
        for (const [q, kind, n] of [['දුට්ඨුල්ලං', 'taddhita', 6], ['ජෙට්ඨො', 'taddhita', 10], ['ආයස්මා', 'taddhita', 7], ['කොණ්ඩඤ්ඤො', 'taddhita', 12]]) { const a = await gs(q), s = a[0].stemSteps[0]; assert(s && s.kind === kind && !s.gen && s.level === 'book' && s.steps.length === n, q); assert(P.fullSadhana(a[0], a[0].inflected[0]).steps.length > n, q); }
        for (const [q, kind, f, vig] of [['ධම්මතා', 'taddhita', 'ධම්ම~ස්ස~ + තා', 'ධම්මස්ස භාවො'], ['චක්ඛුමා', 'taddhita', 'චක්ඛු~සි~ + මන්තු', 'චක්ඛු අස්ස අත්ථි'], ['පණ්ඩිච්චං', 'taddhita', 'පණ්ඩි ච→ච්ච', 'පණ්ඩිතස්ස භාවො'], ['ඔපපාතිකො', 'taddhita', 'උ→ඔ පපාත්-අ + ඉක', ''], ['ගහෙත්වා', 'kitaka', '', null]]) {
            const s = (await gs(q)).flatMap(g => g.stemSteps).find(x => x.gen && x.kind === kind); assert(s, q); assert(!f || s.steps.some(x => x.formula === f), q + ' ' + s.steps.map(x => x.formula).join(' | ')); if (vig !== null) assert.strictEqual(s.vig, vig, q); assert(s.steps.every(x => x.formula && x.rule), q); }
        assert((await gs('බ්‍යඤ්ජනං')).some(g => g.stemSteps.some(s => s.gen && s.steps.some(x => x.formula === 'ව් + ය් + අඤ්ජන → බ්‍යඤ්ජන')))); // රූ. 21 නයින්
        assert((await gs('යථාසුඛං')).some(g => g.stemSteps.some(s => s.kind === 'samasa' && s.gen)));
        for (const [q, v] of [['යථාසුඛං', 'සුඛං අනතික්කමිත්වා'], ['දස්සනත්ථං', 'දස්සනස්ස අත්ථං']]) assert((await gs(q)).some(g => g.stemSteps.some(s => s.kind === 'samasa' && s.vig === v)), q); }
    // 5p. සමාස හා තද්ධිත සාධනය රූපසිද්ධිය අනුව
    for (const [q, kind, level, type, vig, rule] of [['vītarāgo', 'samasa', 'naya', 'බහුබ්බීහි', 'වීතො රාගො අස්ස', 'අඤ්ඤපදත්ථෙසු බහුබ්බීහි.'], ['assaratho', 'samasa', 'naya', 'තප්පුරිස', 'අස්සෙන යුත්තො රථො', 'අමාදයො පරපදෙහි.'], ['anāsavo', 'samasa', 'naya', 'බහුබ්බීහි', 'න විජ්ජන්ති ආසවා එතෙසං', 'සරෙ අන්.'], ['mahāpuriso', 'samasa', 'book', '', 'මහන්තො ච සො පුරිසො ච', 'මහතං මහා තුල්‍යාධිකරණෙ පදෙ.'], ['nāviko', 'taddhita', 'naya', '', 'නාවාය තරති', 'යෙන වා සංසට්ඨං තරති චරති වහති ණිකො.'], ['vāsiṭṭho', 'taddhita', 'book', '', 'වසිට්ඨස්ස අපච්චං', 'වුත්තට්ඨානමප්පයොගො.'], ['medhāvī', 'taddhita', 'book', '', 'මෙධා අස්ස අත්ථි', 'තදස්සත්ථීති වී ච.']]) {
        const a = (await P.analyze(q)).analyses.map(g => g.stemSteps.find(s => s.kind === kind)).find(Boolean); assert(a && a.level === level && (!type || a.type === type), q + ' ' + (a && a.level + a.type));
        assert.strictEqual(a.steps[0].formula, vig, q); assert(a.steps.some(s => s.rule.replace(/\[.*$/, '').includes(rule)), q + ' ' + a.steps.map(s => s.rule).join('|'));
    }
    { const cl = t => t.replace(/<[^>]*>/g, ' ').replace(/\[[^\]]*\]|\*\*/g, '').replace(/\s+/g, ''), all = (Object.keys(D).filter(k => /samasa|taddhita/.test(k)).flatMap(k => D[k]).map(s => s.vutti || '').concat([w.SamasaTika, w.TaddhitaTika].flatMap(x => Object.values(x).flat().map(y => y.pali || ''))).map(cl).join(' ')); let bad = 0, n1 = 0; for (const K of ['S', 'T', 'X']) for (const l in w.RupaTasa[K]) w.RupaTasa[K][l].forEach(o => { n1++; if (!all.includes(cl(o.t.replace(/^… | …$/g, '')))) { bad++; if (bad < 4) console.log(l, o.t.slice(0, 120)); } }); assert(!bad, `${bad}/${n1}`); }
    // පොතේ උපුටා ගත් පාඨ එසේම සූත්‍ර පෙළේ තිබිය යුතුය
    { const src = ['01_kitaka_kiccha', '02_kitaka_tekalika', '03_kitaka_atita', '04_kitaka_tavetuna', '05_kitaka_vattamana', '06_kitaka_unadi'].flatMap(k => D[k]).map(s => s.vutti || '').join(' ') + Object.values(w.KitakaTika).flat().map(x => x.pali || '').join(' '), cl = t => t.replace(/<[^>]*>|\[[^\]]*\]|\*\*/g, '').replace(/\s+/g, ''), all = cl(src); let ok = 0, n0 = 0; for (const k in w.RupaKita) { n0++; if (all.includes(cl(w.RupaKita[k].t.replace(/^… | …$/g, '')))) ok++; else if (n0 - ok < 4) console.log(k, w.RupaKita[k].t.slice(0, 160)); } assert(ok === n0, `${ok}/${n0}`); }
    // 5k. සමාන පද හා ලියන අතරතුර යෝජනා
    const sm = await P.similar('upādinna', ['upādinna']); assert(sm.starts.length > 1 && sm.starts.every(x => x.startsWith('upādinn')) && sm.has.includes('anupādinna'));
    assert((await P.similar('nibbana', [])).near.concat((await P.similar('nibbana', [])).starts).includes('nibbāna'));
    assert((await P.suggest('උපාදි')).includes('upādinna') || (await P.suggest('උපාදි')).length > 3); assert((await P.suggest('ධම')).includes('dhamma'));
    for (const x of [...sm.starts, ...sm.has, ...sm.near]) assert((await P.analyze(x)).analyses.length, x);
    // 6. පදමාලාවේ නියැදියක් — දෝෂ නොමැති බව, සිංහල ↔ roman පරිවර්තනය
    const miss = [], all = fs.readFileSync(path.join(root, 'data/9_padakosa/core.js'), 'utf8').match(/"idx":"(.*)"/)[1].split('\\n').length;
    for (let k = 0; k * 1500 < all; k++) run(`data/9_padakosa/pk_${String(k).padStart(2, '0')}.js`);
    n = 0;
    for (let i = 0; i < all; i += process.argv[2] ? Number(process.argv[2]) : 11) {
        const l = P.rec(i).lemma; assert.strictEqual(r(P.toSinhala(l)), l);
        const a = await P.analyze(l); if (!a.found) { miss.push(l); continue; }
        a.analyses.forEach(x => { x.inflected.forEach(lab => { const s = P.sadhana(x, lab); if (s) { assert(s.steps.length && s.final === P.toSinhala(a.w), l); assert(!s.steps.concat(...x.stemSteps.map(y => y.steps)).some(y => /undefined|null|NaN/.test(y.formula + y.rule)), l); } }); }); n++;
    }
    console.log('පරීක්ෂා කළ පද:', n, 'හමු නොවූ:', miss.length, miss.slice(0, 20).join(' ')); assert(miss.length < n * 0.002); console.log('සියල්ල සමත් ✔');
})().catch(e => { console.error(e); process.exit(1); });
