/* අන්වය: පාළි වාක්‍යයක පද සම්බන්ධය ගලපා, සිංහල වාක්‍ය පිළිවෙළට අර්ථය දැක්වීම.
   නීති: "පඨමං කරෙ පදච්ඡෙදං", "ආදො ක්‍රියා තතො කත්තා" සහ
         ආලපන → කර්තෘ → කරණ → අවධි → සම්ප්‍රදාන → කර්ම → ආධාර → ආඛ්‍යාත (පාලිපාඨපද්ධති).
         "සිරසා" වැනි, ක්‍රියාව කරන සැටි දක්වන කරණය කර්මයට පසුව, ක්‍රියාව ළඟම: තං අරියසඞ්ඝං සිරසා නමාමි (විනයමහානිස්සය).
   ( ) තුළ ඇත්තේ අධ්‍යාහාර (මූල පාඨයේ නැති) පදයි; [ ] පද සමූහයි. ප්‍රතිඵලය ස්වයංක්‍රීය යෝජනාවකි. */
(function (root) {
    'use strict';
    const E = root.PadaEngine, LX = root.AnvayaLex; if (!E || !LX) return;
    const S = E.toSinhala, V_ = 'aāiīuūeo';
    const set = s => new Set(s.split(' '));
    // සුලබ සන්ධි: සන්දර්භය අනුව නිශ්චිත
    const SPLIT = { tenupasaṅkami: 'tena upasaṅkami', tenupasaṅkamiṃsu: 'tena upasaṅkamiṃsu', yenāhaṃ: 'yena ahaṃ', etadavoca: 'etaṃ avoca', somaṃ: 'so imaṃ', yamidaṃ: 'yaṃ idaṃ', mamaccayena: 'mama accayena', nayidaṃ: 'na idaṃ', nayidha: 'na idha', cassa: 'ca assa', cetaṃ: 'ca etaṃ', vetaṃ: 've etaṃ', tañca: 'taṃ ca', yañca: 'yaṃ ca', ahañca: 'ahaṃ ca', yadeva: 'yaṃ eva', tadeva: 'taṃ eva', matthi: 'me atthi', tyatthi: 'te atthi', namatthi: 'na me atthi', natthīti: 'natthi iti', atthīti: 'atthi iti', tumhepi: 'tumhe pi', ahampi: 'ahaṃ pi', vivicceva: 'vivicca eva', sammadeva: 'sammadeva', yathāpi: 'yathāpi', seyyathāpi: 'seyyathāpi', satipi: 'sati pi', kiñci: 'kiñci', tuṇhimāsīnaṃ: 'tuṇhiṃ āsīnaṃ', imassuppādā: 'imassa uppādā', ayameva: 'ayaṃ eva', idameva: 'idaṃ eva', ayampi: 'ayaṃ pi', soyeva: 'so eva', sveva: 'so eva', svāyaṃ: 'so ayaṃ', tassāyaṃ: 'tassa ayaṃ', tenāhu: 'tena āhu', cāti: 'ca iti' };
    const ENC = set('ca vā pi api hi kho pana eva yeva ñeva va iva viya nu su tu ce vata have ve');          // පෙර පදයට බැඳෙන නිපාත
    const NEG = set('na no mā'), REL = set('yathā yathāpi seyyathāpi yadā yattha yatra yasmā yato yāva yadi sace'), COR = set('evaṃ evameva evamevaṃ tathā tadā atha tattha tatra tasmā tato tāva');
    const OPEN = set('atha idha idāni ajja puna sace yadi seyyathāpi yathā yathāpi yadā yasmā yattha yato yāva evaṃ evameva evamevaṃ tathā tadā tasmā tattha tatra tato tāva pubbe');
    const BE = set('hoti bhavati atthi natthi hessati vijjati'), GIVE = set('rocati ācikkhati byākaroti pavedeti nivedeti kappati pahoti rucci yajati namati kujjhati kuppati dubbhati issati usūyati usūyyati pihayati pihāyati silāghati silāghate sapati upatiṭṭhati aparajjhati dhārayati bhāyati tasati pātubhavati pāturahosi āvikaroti sarati parihāyati pūrati deti dadāti roceti ruccati bhāsati vadati deseti āroceti paṭissuṇāti saṃvattati khamati dhāreti pāhiṇāti paccassosi');
    const ABLV = set('nivārayati bhāyati tasati uttasati jāyati pabhavati nivāreti vāreti rakkhati otarati antaradhāyati parājeti parājayati adhīyati orohati bhīta vivitta suddha niggata nikkhanta patita jāta cuta oramati parihāyati muccati mutta vivicca viviccati apeti nikkhamati vuṭṭhāti virata uṭṭhāya vuṭṭhāya vuṭṭhahitvā nikkhamitvā virato paṭivirata vimuccati vimutta cavati uḍḍeti patati nissaṭa viramati pāteti āharati'), ABSX = set('pecca ādāya nissāya paṭicca upanissāya sandhāya ārabbha vivicca vineyya paṇidhāya upasampajja samādāya pahāya āgamma patvā');
    const VOC = set('bhikkhave bhante āvuso bho ānanda gahapati mahārāja brāhmaṇa gotama sāriputta rāhula bhikkhavo mārisa ayye bhaṇe'), ACCI = set('gacchati āgacchati upasaṅkamati pavisati yāti eti yāvati');
    const NUMP = new Set(['card', 'pron', 'adj', 'pp', 'prp', 'ptp', 'ordin']), PERS = set('ahaṃ amha tvaṃ tumha');
    // කර්මයක් ගන්නා කර්තෘකාරක කිතක: "අද්ධානමග්ගං පටිපන්නො", "ආපත්තිං ආපන්නො"
    const PPACC = /(paṭipanna|āpanna|gata|patta|paviṭṭha|āruḷha|nissita|anuyutta|upapanna|adhivattha)$/, PPLOC = /(upapanna|adhivattha)$/, PPINS = /(sadisa|tulya|sama|samannāgata|sampanna|yutta|saṃsaṭṭha|puṇṇa|santuṭṭha|phuṭa)$/;
    /* කාරක: රූපසිද්ධි කාරකකණ්ඩ (283–329). වචනයක් සමඟ යෙදෙන විභක්ති: [විභක්ති, සිංහල රූපය, පසු යෙදුම, සූත්‍රය] */
    const GOV = {
        saha: [/instr/, 'acc', 'සමඟ', 296], saddhiṃ: [/instr/, 'acc', 'සමඟ', 296], samaṃ: [/instr/, 'acc', 'සමඟ', 296], vinā: [/instr|acc|abl/, 'acc', 'හැර', 296], nānā: [/instr|abl/, 'abl', 'වෙන්ව', 296],
        rite: [/abl/, 'acc', 'හැර', 309], aññatra: [/abl|instr/, 'acc', 'හැර', 309], yāva: [/abl/, 'acc', 'දක්වා', 309], paṭṭhāya: [/abl/, 'abl', 'පටන්', 309], pabhuti: [/abl/, 'abl', 'පටන්', 309],
        antarā: [/acc/, 'acc', 'අතර', 289], abhito: [/acc/, 'acc', 'අසල', 289], parito: [/acc/, 'acc', 'අවට', 289], pati: [/acc/, 'acc', 'කෙරෙහි', 288], paṭi: [/acc/, 'acc', 'අසල', 289],
        santike: [/gen/, 'acc', 'සමීපයෙහි', 316], samīpe: [/gen/, 'acc', 'සමීපයෙහි', 316], avidūre: [/gen/, 'dat', 'නුදුරෙහි', 316], purato: [/gen/, 'acc', 'ඉදිරියෙහි', 316], pacchato: [/gen/, 'acc', 'පසුපස', 316], upari: [/gen|loc/, 'acc', 'මත', 316], majjhe: [/gen/, 'acc', 'මැද', 316],
        anu: [/acc/, 'acc', 'අනුව', 288], abhi: [/acc/, 'acc', 'පිළිබඳව', 288], pari: [/acc/, 'acc', 'පිළිබඳව', 288], dhi: [/acc/, 'dat', 'නින්දා වේවා', 288], adhi: [/loc/, 'dat', 'අධිපති', 328], upa: [/loc/, 'dat', 'අධික', 328],
        ārakā: [/abl/, 'abl', 'දුරු වූයේ', 312], paraṃ: [/abl/, 'abl', 'මතු', 313], uddhaṃ: [/abl/, 'abl', 'උඩ', 312], adho: [/abl/, 'abl', 'යට', 312],
        namo: [/dat|gen/, 'dat', 'නමස්කාර', 305], sotthi: [/dat|gen/, 'dat', 'සෙත', 305], svāgataṃ: [/dat|gen/, 'dat', 'සාදරයෙන් පිළිගැනීම', 305], alaṃ: [/instr|dat/, 'instr', 'කම් නැත', 303], hetu: [/gen/, 'acc', 'හේතුවෙන්', 312]
    };
    const MOTION = /^(gacchati|āgacchati|upagacchati|adhigacchati|upasaṅkamati|pavisati|pāvisi|yāti|eti|upeti|vajati|pakkamati|āruhati|ārohati|abhiruhati|gantvā|anupāpuṇāti|pāpuṇāti|patvā)$/, HOMAGE = /^(vihiṃsati|nindati|vandati|paṇamati|abhivādeti|namassati|akkocchi|akkosati|heṭheti|vadhati|avadhi|anusāsati|ovadati)$/;
    const INHABIT = /^(upavasati|anuvasati|adhivasati|āvasati|ajjhāvasati|adhiseti|adhitiṭṭhati)$/, TELL = /^(vadati|vadeti|avoca|āha|āhu|brūti|abravi|bhāsati|kathesi|katheti|etadavoca|ācikkhati)$/, ASK = /^(yācati|yācate|bhikkhati|pucchati|apucchi|duhati)$/, LEAD = /^(neti|nayati|harati|vahati|āneti|gameti|gamayati|pāpeti)$/;
    const CAUS_TO = /^(bodheti|bodhayati|pāṭheti|bhojeti|bhojayati|sāveti|dasseti|pāyeti|sikkhāpeti)$/, CAUS_BY = /^(hāreti|kāreti|kārayati|kārāpeti|kārāpayati|pāceti|pācāpeti|chindāpeti)$/;
    const SPAN = /^(māsa|sattāha|yojana|kosa|temāsa|sarada|vassa|saṃvaccara|gāvuta|aḍḍhamāsa)$/;
    // එක් පද සමූහයක කාරකය හා සිංහල රූපය. vl = අදාළ ක්‍රියාවේ ලෙමාව
    function karaka(g, vl, x) {
        if (!g || g.ind || g.rule || !g.head.g) return g; x = x || {};
        const h = g.head, l = h.g.r.lemma, A = isAnim(h) || PERS.has(l) || /^(ya|ta|eta|ima|ka)$/.test(l) && (g.R[0] || {}).d !== 'nt', pl = (g.R[0] || {}).n === 'pl';
        const set = (no, name, k, post) => { g.rule = [no, name]; if (k) g.k = k; if (post) g.post = post; return g; };
        switch (g.k) {
            case 'acc':
                if (/(samaya|kāla)$/.test(l)) return set(290, 'කාලාධාර (සත්තමියත්ථෙ දුතියා)', 'loc');
                if (SPAN.test(l) && !x.alone) return set(287, 'අච්චන්තසංයොග (කාලද්ධාන)', 'acc', 'මුළුල්ලෙහි');
                if (INHABIT.test(vl)) return set(290, 'ආධාර (සත්තමියත්ථෙ දුතියා)', 'loc');
                if (/^(upapajjati|uppajjati|udapādi)$/.test(vl)) return set(290, 'ආධාර (සත්තමියත්ථෙ දුතියා)', 'loc');
                if (l === 'saraṇa' && MOTION.test(vl)) return set(285, 'කර්ම (කථිත)', 'acc');
                if (x.sar) return set(285, 'කර්ම', 'acc');
                if (MOTION.test(vl)) return set(285, 'පාපණීය කර්ම', 'dat');
                if (LEAD.test(vl) && !A && x.many) return set(285, 'පාපණීය කර්ම', 'dat');
                if (ASK.test(vl) && A && x.many) return set(285, 'අකථිත කර්ම', 'instr');
                if ((TELL.test(vl) || /^(deseti|āroceti|pakāseti)$/.test(vl) && x.many) && A) return set(285, 'අකථිත කර්ම', 'dat');
                if (CAUS_TO.test(vl) && A && x.many) return set(286, 'ප්‍රයෝජ්‍ය කර්ම (කාරිත)', 'dat');
                if (CAUS_BY.test(vl) && A && x.many) return set(286, 'ප්‍රයෝජ්‍ය කර්ම (කාරිත)', 'acc', 'ලවා');
                return set(285, 'කර්ම', HOMAGE.test(vl) ? 'dat' : 'acc');
            case 'instr':
                if (g.ag || (x.pas || x.pp) && A) { g.ag = 1; return set(293, 'අනුක්ත කර්තෘ'); }
                if (TIME.test(l)) return set(298, 'කාලාධාර (සත්තමියත්ථෙ තතියා)', 'loc');
                if (x.like) return set(295, 'තුල්‍යාර්ථ යෝග', 'acc', 'හා');
                if (!/^jaccā$/.test(h.w) && /^(nāma|gotta|jāti|sippa|vayo|vaya|pakati)$/.test(l)) return set(300, 'විශේෂණ');
                if (A && vl && !BE.has(vl) && !CAUS_BY.test(vl)) return set(296, 'සහාර්ථ', 'acc', 'සමඟ');
                if (A && CAUS_BY.test(vl)) return set(286, 'ප්‍රයෝජ්‍ය කර්තෘ', 'acc', 'ලවා');
                if (x.ins) return set(296, 'සහාර්ථ / යෝග');
                if (/paccaya$/.test(l)) return set(297, 'හේතු');
                if (!vl || BE.has(vl) || /^(vasati|viharati)$/.test(vl)) return set(297, 'හේතු', 'acc', 'හේතු කොට ගෙන');
                return set(291, 'කරණ');
            case 'dat': case 'gen0':
                if (/^(sarati|anussarati)$/.test(vl)) return set(318, 'කර්ම (දුතියත්ථෙ ඡට්ඨී)', 'acc');
                if (/^(parihāyati)$/.test(vl)) return set(318, 'අවධි (පඤ්චමියත්ථෙ ඡට්ඨී)', 'abl');
                if (/^(pūrati|pūreti|paripūrati)$/.test(vl)) return set(317, 'කරණ (තතියත්ථෙ ඡට්ඨී)', 'instr');
                if (/^(bhāyati|tasati|uttasati)$/.test(vl)) return set(318, 'බිය හේතු (පඤ්චමියත්ථෙ ඡට්ඨී)', 'abl');
                if (!A && g.all.some(t => /āya$/.test(t.w))) return MOTION.test(vl) && /^(sagga|nibbāna|mūla|gāma|nagara)$/.test(l) ? set(303, 'ගත්‍යර්ථ කර්ම', 'dat') : set(303, 'තදර්ථ (පිණිස)', 'acc', 'පිණිස');
                return set(/^(deti|dadāti|adāsi|yajati|rocati|ruccati|khamati|dhāreti|dhārayati)$/.test(vl) ? 302 : 303, 'සම්ප්‍රදාන', 'dat');
            case 'abl':
                if (/^(paṭivirata|virata|viramati|oramati|muccati|vimuccati|mutta|vimutta|vivicca|viviccati|vivitta|suddha)$/.test(vl)) return set(312, 'අවධි (විරති/මෝචන/විවේක)');
                if (x.cmp) return set(312, 'විභත්ත (සංසන්දන)', 'dat', 'වඩා');
                if (/^(jāyati|jāta|uppajjati|sambhavati)$/.test(vl) && !A) return set(314, 'හේතු (කාරණත්ථෙ)', 'acc', 'හේතු කොට ගෙන');
                if (/^(jāyati|pabhavati|jāta)$/.test(vl)) return set(309, 'අවධි (ප්‍රභව)');
                if (/^(rakkhati|nivāreti|nivārayati|vāreti)$/.test(vl)) return set(310, 'අවධි (රක්ෂණ)');
                if (vl === 'antaradhāyati') return set(311, 'අවධි (නොදැක්ම)');
                return ABLV.has(vl) || A || /to$/.test(h.w) ? set(308, 'අවධි') : /(paccaya|accaya)$/.test(l) || /paccayā$/.test(h.w) ? set(314, 'හේතු (කාරණත්ථෙ)') : set(314, 'හේතු (කාරණත්ථෙ)', 'acc', 'හේතු කොට ගෙන');
            case 'loc':
                if (/^(deti|dadāti|adāsi|dinna)$/.test(vl) && A) return set(325, 'සම්ප්‍රදාන (සත්තමී)', 'dat');
                if (TIME.test(l)) return set(327, 'කාලාධාර');
                if (/^(haññati|haññate|vadhīyati)$/.test(vl) || x.apt) return set(324, 'නිමිත්තාර්ථ', 'acc', 'නිමිත්ත කොට ගෙන');
                if (/^(hattha|patta|patha)$/.test(l) && /^(carati|gacchati|bhuñjati)$/.test(vl)) return set(324, 'කරණ (සප්තමී)', 'instr');
                if (HOMAGE.test(vl) && A) return set(324, 'කර්ම (සප්තමී)', 'dat');
                if (/^(rakkhati|gopeti)$/.test(vl)) return set(326, 'අවධි (සප්තමී)', 'abl');
                if (/^(pasanna|pasīdati)$/.test(vl)) return set(320, 'ආධාර (විෂය)', 'acc', 'කෙරෙහි');
                return set(320, 'ආධාර');
            default: return g;
        }
    }
    const PERSON = /(monk|nun|king|queen|brahm|man\b|woman|disciple|deva|teacher|ascetic|wanderer|prince|god|demon|yakkha|person|householder|minister|bodhisatta|arahant|mother|father|general|elephant|horse)/i;
    const TIME = /^(samaya|kāla|divasa|ratti|māsa|vassa)$/;
    const strip = w => w.toLowerCase().replace(/ṁ/g, 'ṃ').replace(/[^a-zāīūṅñṭḍṇḷṃ]/g, '');

    /* ---------- 1. පදච්ඡෙදය ---------- */
    async function expand(raw, next) {
        const w = strip(raw), tok = (x, sp) => ({ w: x, split: sp });
        if (SPLIT[w]) { const p = SPLIT[w].split(' '); return p.map(x => tok(x, p.length > 1)); }
        if (LX.get('v', w)) return [tok(w)];
        const mt = w.match(/^(.{2,}[aiu])mm(atthi|atthīti)$/); if (mt) return (mt[1] + 'ṃ me atthi' + (/ti$/.test(mt[2]) && mt[2] !== 'atthi' ? ' iti' : '')).split(' ').map(x => tok(x, true));      // ධනම්මත්ථි = ධනං මෙ අත්ථි
        const cp = w.match(/^(.{5,}a)ppaṭipann(o|ā|aṃ|assa|ena|e|ānaṃ|ehi)$/); if (cp) return [tok(cp[1] + 'ṃ', true), tok('paṭipann' + cp[2], true)];
        if (/[aeo]n?tī$/.test(w) && E.forms(w.slice(0, -1) + 'i').some(f => f.labels && f.labels.some(l => /3rd/.test(l)))) return [tok(w.slice(0, -1) + 'i')];      // ගාථා දීර්ඝය: රමතී
        const a = await E.analyze(w), g = a.analyses && a.analyses[0];
        if (!g && /(tam|tar)(o|ā|aṃ)$/.test(w)) return [tok(w)];
        let parts = null;
        const sand = a.analyses && a.analyses.find(x => x.r.pos === 'sandhi');
        if (sand && (g === sand || !g.inflected.length)) parts = sand.r.con.split('\n')[0].split(' + ').map(x => strip(x.split('>')[0]));
        if (!parts) { // -ṃ + ස්වරය (sukhamesāno, rasamādāya): දෙකොටසම ප්‍රසිද්ධ රූප නම්
            for (const m of w.matchAll(/m(?=[aāiīuūeo])/g)) { const i = m.index; if (i < 3 || w.length - i < 5) continue; const x = w.slice(0, i) + 'ṃ', y = w.slice(i + 1); if ((!g || g.freq <= 1) && E.forms(x).some(f => f.labels && f.labels.some(l => / acc /.test(' ' + l + ' '))) && E.forms(y).length) { parts = [x, y]; break; } }
        }
        if (!parts && !g && a.splits.length) parts = a.splits[0].parts;
        if (!parts || parts.length < 2 || parts.some(p => !p)) return [tok(w)];
        // "muttova candimā": විශේෂණයකට පසු "va" ඊළඟ නාමපදය සමඟ උපමාවකි (iva)
        const l = parts.length - 1;
        if (/^(eva|va|iva)$/.test(parts[l]) && next) { const n = (await E.analyze(strip(next))).analyses[0], q = (await E.analyze(parts[l - 1])).analyses[0]; if (n && q && /^(masc|fem|nt)$/.test(n.r.pos) && n.inflected.some(x => x.kase === 'nom') && /^(pp|prp)$/.test(q.r.pos)) parts[l] = 'iva'; }
        parts = parts.map((p, i) => (i < parts.length - 1 && /[aeo]ntī$/.test(p) ? p.slice(0, -1) + 'i' : p));
        if (parts[parts.length - 1] === 'iti' && /[īū]$/.test(parts[parts.length - 2])) { const q = parts[parts.length - 2], sh = q.slice(0, -1) + (/ī$/.test(q) ? 'i' : 'u'); if ((E.forms(sh) || []).length) parts[parts.length - 2] = sh; }      // ඉති සන්ධියේ දීර්ඝය
        const out = []; for (const p of parts) { if (SPLIT[p]) SPLIT[p].split(' ').forEach(x => out.push(tok(x, true))); else out.push(tok(p, true)); }
        return out;
    }

    /* ---------- 2. පදයක විය හැකි කියවීම් ---------- */
    // පුද්ගල සර්වනාම: රූපය → [පුරුෂය, වචනය, විභක්ති]
    const PP = { ahaṃ: ['1st', 'sg', 'nom'], maṃ: ['1st', 'sg', 'acc'], mamaṃ: ['1st', 'sg', 'acc gen dat'], mayā: ['1st', 'sg', 'instr'], me: ['1st', 'sg', 'gen dat instr'], mama: ['1st', 'sg', 'gen dat'], mayhaṃ: ['1st', 'sg', 'dat gen'], mayi: ['1st', 'sg', 'loc'], mayaṃ: ['1st', 'pl', 'nom'], amhe: ['1st', 'pl', 'nom acc'], amhehi: ['1st', 'pl', 'instr'], amhākaṃ: ['1st', 'pl', 'gen dat'], amhesu: ['1st', 'pl', 'loc'], tvaṃ: ['2nd', 'sg', 'nom acc'], tuvaṃ: ['2nd', 'sg', 'nom'], tayā: ['2nd', 'sg', 'instr'], tava: ['2nd', 'sg', 'gen dat'], tuyhaṃ: ['2nd', 'sg', 'dat gen'], tayi: ['2nd', 'sg', 'loc'], tumhe: ['2nd', 'pl', 'nom acc'], tumhehi: ['2nd', 'pl', 'instr'], tumhākaṃ: ['2nd', 'pl', 'gen dat'], vo: ['2nd', 'pl', 'dat gen instr'], tumhesu: ['2nd', 'pl', 'loc'] };
    const FORM = { taṃ: 'ta', so: 'ta', sā: 'ta' };
    async function read(t) {
        const w = t.w; t.r = [];
        if (ENC.has(w) || NEG.has(w)) { t.kind = NEG.has(w) ? 'neg' : 'enc'; return t; }
        const a = await E.analyze(w); t.gs = a.analyses || []; t.all0 = t.gs;
        if (PP[w]) {
            const [p, n, ks] = PP[w], g = { r: { lemma: p === '1st' ? 'ahaṃ' : 'tvaṃ', pos: 'pron', trans: '', grammar: '' }, freq: 9, senses: [], inflected: [] };
            t.gs = [g]; t.g = g; t.kind = 'nom'; t.per = p; t.r = ks.split(' ').map((k, i) => ({ k, n, d: p, g, s: 9 - i * .5 })); return t;
        }
        if (!(E.forms(w) || []).length) {                                       // ශබ්දකෝෂයේ නැති රූප
            const tm = w.match(/^(.+[aā])(tam|tar)(o|ā|aṃ)$/), vb = LX.get('v', w) ? w : LX.get('v', w.replace(/nti$/, 'ti')) ? w.replace(/nti$/, 'ti') : /aye$/.test(w) && LX.get('v', w.replace(/aye$/, 'eti')) ? w.replace(/aye$/, 'eti') : '';
            if (vb) { const g = { r: { lemma: vb, pos: 'pr', trans: '', grammar: '' }, freq: 8, senses: [], inflected: [] }; t.gs = [g]; t.g = g; t.kind = 'fin'; t.r = [{ v: 1, g, l: { verb: true, tense: /aye$/.test(w) ? 'opt' : 'pr', person: '3rd', num: /nti$/.test(w) ? 'pl' : 'sg' }, s: 9 }]; return t; }
            if (tm) { const b = (await E.analyze(tm[1] + 'ṃ')).analyses[0], J = b && LX.get('j', b.r.lemma), g = { r: { lemma: tm[1] + tm[2] + 'a', pos: 'adj', trans: '', grammar: '' }, freq: 8, senses: [], inflected: [] }; t.gs = [g]; t.g = g; t.kind = 'nom'; t.si = (tm[2] === 'tam' ? 'අතිශයින් ' : 'වඩා ') + (J ? J[1] : b ? gloss(b) : S(tm[1])); t.r = [{ k: 'nom', n: tm[3] === 'ā' ? 'pl' : 'sg', d: tm[3] === 'aṃ' ? 'nt' : 'masc', g, s: 9 }]; if (tm[3] === 'ā') t.r.push({ k: 'nom', n: 'sg', d: 'fem', g, s: 9 }); return t; }
        }
        const syn = { sato: ['sata', 'nom'], āsīnaṃ: ['āsīna', 'acc'], āsīno: ['āsīna', 'nom'] }[w];
        if (syn) { const g = { r: { lemma: syn[0], pos: 'pp', trans: '', grammar: '' }, freq: 9, senses: [], inflected: [] }; t.gs = [g]; t.g = g; t.kind = 'nom'; t.r = [{ k: syn[1], n: 'sg', d: 'masc', g, s: 9 }]; return t; }
        if (w === 'pati') { t.kind = 'ind'; t.g = t.gs[0]; return t; }
        if (w === 'atthi') t.gs = t.gs.filter(g => g.inflected.some(l => l.verb));
        if (w === 'saddhāya') t.gs = t.gs.filter(g => g.r.lemma === 'saddhā');
        if (t.gs[0] && t.gs[0].r.pos === 'pron' && /^(ta|eta|ima|ya)$/.test(t.gs[0].r.lemma)) t.gs = t.gs.filter(g => g.r.lemma === t.gs[0].r.lemma);
        // පාරිභාෂිකයේ ඇති නාම / විශේෂණ කියවීම මුලට; අනෙක් ලෙමාවල කියවීම් ඉවත්
        const li = t.gs.findIndex(g => g.inflected.some(l => l.kase) && (/^(masc|fem|nt)$/.test(g.r.pos) && LX.get('n', g.r.lemma) || LX.get('j', g.r.lemma)));
        if (li >= 0 && (li === 0 || t.gs[0].freq - t.gs[li].freq <= 2) && !(t.gs[0].inflected.some(l => l.verb) && LX.get('v', t.gs[0].r.lemma))) { const lm = t.gs[li].r.lemma; t.flex = !!LX.get('k', lm); t.gs = t.gs.filter(g => g.r.lemma === lm && g.inflected.some(l => l.kase)); const n = t.gs.findIndex(g => /^(masc|fem|nt)$/.test(g.r.pos)); if (n >= 0 && LX.get('n', lm)) { t.gs.unshift(t.gs.splice(n, 1)[0]); if (!LX.get('j', lm) && !t.flex) t.gs = t.gs.filter(g => /^(masc|fem|nt)$/.test(g.r.pos)); } }
        const IND = LX.get('i', w), f0 = t.gs.length ? Math.max(...t.gs.map(g => g.freq)) : 0;
        if (REL.has(w) || COR.has(w) || IND !== undefined && !t.gs.some(g => g.inflected.length && /^(pron)$/.test(g.r.pos))) { t.kind = ABSX.has(w) ? 'abs' : 'ind'; if (t.kind === 'ind') return t; }
        if (t.gs.some(g => /^(abs|ger)$/.test(g.r.pos)) || ABSX.has(w) || /(tvā|tvāna)$/.test(w)) { t.kind = 'abs'; t.g = t.gs.find(g => /^(abs|ger)$/.test(g.r.pos)) || t.gs[0]; return t; }
        if (t.gs.some(g => g.r.pos === 'inf')) { t.kind = 'inf'; t.g = t.gs.find(g => g.r.pos === 'inf'); return t; }
        t.gs.forEach((g, gi) => g.inflected.forEach(l => {
            if (t.flex) gi = 0;
            if (l.verb) t.r.push({ v: 1, g, l, s: g.freq - gi * 0.3 - (/imp|opt/.test(l.tense) && l.person !== '3rd' ? 1.5 : 0) - (l.reflx ? 1.2 : 0) - (/tha$/.test(w) && l.person === '3rd' ? 3 : 0) - (/tha$/.test(w) && l.tense === 'imp' ? 0 : 0) });
            else if (l.kase) t.r.push({ k: l.kase, n: l.num, d: l.gender === 'x' ? '' : l.gender || '', g, s: g.freq - gi * 0.3 + (g.r.lemma === FORM[w] ? 3 : 0) });
        }));
        if (w === 'kiṃ') t.r = t.r.filter(x => x.v || x.d === 'nt');
        if (/ā$/.test(w) && t.r.some(x => x.k === 'abl' && x.d !== 'fem')) t.r = t.r.filter(x => !(x.k === 'instr' && x.d !== 'fem' && w === x.g.r.lemma.slice(0, -1) + 'ā' && x.g.r.pos !== 'pron'));
        if (/to$/.test(w) && t.gs[0] && t.gs[0].r.pos === 'ind') { t.kind = 'ind'; t.r = []; t.g = t.gs[0]; return t; }
        if (/aye$/.test(w)) t.r.forEach(x => { if (x.v && x.g.r.trans === 'trans' && LX.get('v', x.g.r.lemma)) x.s += 5; });
        const vb = t.r.filter(x => x.v), nm = t.r.filter(x => !x.v);
        t.g = t.gs[0];
        if (VOC.has(w) && (!nm.some(x => x.k === 'nom') || t.comma)) t.kind = 'voc';
        else if (vb.length && (!nm.length || /aye$/.test(w) && vb.some(x => x.s >= 7) || t.gs[0].inflected.some(l => l.verb))) t.kind = 'fin';
        else if (nm.length) t.kind = 'nom';
        else t.kind = t.gs.length ? 'ind' : 'unk';
        t.maybeV = vb.length > 0;
        if (t.kind === 'nom') t.rel = t.gs[0].r.lemma === 'ya';
        if (t.kind === 'nom' && /[^āaiīuū]āya$/.test(w)) { const D = t.r.filter(x => x.k === 'dat' && x.d !== 'fem'), nn = D.find(x => /^(masc|nt)$/.test(x.g.r.pos)); if (nn && !t.r.some(x => x.d === 'fem' && x.g.r.pos === 'fem')) { t.r = D.filter(x => x.g === nn.g); t.g = nn.g; t.asN = 1; } }
        return t;
    }
    const isNoun = t => t.asN || t.kind === 'nom' && !t.asAdj && /^(masc|fem|nt)$/.test(t.g.r.pos) && !LX.get('j', t.g.r.lemma);
    const compat = (a, b) => a.k === b.k && a.n === b.n && (!a.d || !b.d || a.d === b.d || /1st|2nd/.test(a.d + b.d) === false && a.d === b.d);
    const meet = (R, Q) => R.filter(x => Q.some(y => compat(x, y)));

    /* ---------- 3. උපවාක්‍ය ---------- */
    const isRelNP = l => l.some(x => x.rel && l.some(y => y !== x && isNoun(y) && y.r.some(b => b.k === 'nom' && x.r.some(a => compat(a, b)))));
    function clauses(ts) {
        const iq = ts.findIndex((t, i) => i > 0 && t.w === 'iti' && ts.slice(i + 1).some(x => x.kind === 'fin'));
        if (iq > 0) { const a = clauses(ts.slice(0, iq)), b = clauses(ts.slice(iq + 1)); a.forEach(c => { c.inq = 1; }); a[a.length - 1].quo = ts[iq]; return a.concat(b); }
        const out = []; let cur = [];
        const cut = () => { if (cur.length) out.push(cur); cur = []; };
        const fin = l => l.some(t => t.kind === 'fin'), rel = l => l.some(t => t.rel || t.kind === 'ind' && REL.has(t.w));
        const pred = l => fin(l) || l.some(t => t.kind === 'nom' && /^(pp|ptp)$/.test(t.g.r.pos));
        ts.forEach((t, i) => {
            const rest = ts.slice(i), corr = (t.kind === 'nom' && t.g.r.lemma === 'ta' && !t.rel) || t.kind === 'ind' && COR.has(t.w);
            const p = cur[cur.length - 1];
            if (cur.length && corr && rel(cur) && (fin(cur) || p && p.stop && cur.some(x => x.rel && x.r.some(q => q.k === 'nom') && cur.some(y => y !== x && y.kind === 'nom' && y.r.some(b => b.k === 'nom' && (y.g.r.pos === 'pp' || isNoun(y)) && x.r.some(a => compat(a, b))))) || rel(cur) && !fin(cur) && isRelNP(cur))) cut();
            else if (cur.length && t.kind === 'ind' && REL.has(t.w) && fin(cur) && t.w !== 'yāva') cut();
            else if (cur.length && t.rel && fin(cur)) cut();
            cur.push(t);
            if (t.stop === 2 && (pred(cur) && pred(ts.slice(i + 1)))) cut();
            else if (t.stop === 1 && fin(cur) && fin(ts.slice(i + 1))) cut();
            else if (t.kind === 'fin' && fin(ts.slice(i + 1))) {                       // විරාමයක් නැතිව ක්‍රියා දෙකක්
                const n = ts.findIndex((x, k) => k > i && x.kind === 'fin'); let j = i + 1; while (ts[j] && ts[j].kind === 'enc') j++;
                // "අක්කොච්ඡි මං අවධි මං": ආඛ්‍යාතය මුලින් නම් කර්මය ඊට පසුවය
                if (!ts.slice(i, n).some(x => x.stop)) { if (cur.length === 1 && n > j) j = n; if (ts[j]) ts[j].brk = 1; }
            }
            else if (t.stop && !fin(ts) && !rel(ts) && [cur, ts.slice(i + 1, i + 3)].every(l => l.length === 2 && l[0].kind === 'nom' && l[0].g.r.pos === 'pp' && l[1].kind === 'nom' && l[1].r.some(a => a.k === 'nom' && l[0].r.some(b => compat(a, b))))) cut();
            else if (t.stop && !fin(ts) && !rel(ts) && [cur, ts.slice(i + 1)].every(l => l.filter(x => x.kind === 'nom' && x.r.some(q => q.k === 'nom')).length > 1 && l[0].kind === 'nom' && !l[0].r.some(q => q.k === 'acc'))) cut();
            else if (t.stop && rel(cur) && !fin(ts) && ts.slice(i + 1, i + 3).some(x => x.kind === 'nom' && x.g.r.lemma === 'ta')) cut();
            const nx = ts[i + 1]; if (nx && nx.brk && fin(cur) && cur.length && !rest.slice(1).slice(0, 0).length) cut();
        });
        cut();
        // ආඛ්‍යාතයක් නැති මුල් කොටසක් ඊළඟ කොටසට
        return out;
    }

    /* ---------- 4. පද සමූහ හා කාරක ---------- */
    function parse(ts) {
        const c = { voc: [], open: [], sub: null, pred: null, kar: [], abl: [], dat: [], obj: [], loc: [], adv: [], abs: [], inf: null, v: null, neg: null, rel: false, cond: null, encV: [], supp: null, yena: null };
        // නිපාත පෙර පදයට
        let L = []; ts.forEach(t => { if (t.kind === 'enc') { if (L.length) (L[L.length - 1].enc = L[L.length - 1].enc || []).push(t.w); else L.push(Object.assign(t, { kind: 'ind' })); } else L.push(t); });
        // yena X tena
        const yi = L.findIndex(t => t.w === 'yena'), ti = L.findIndex(t => t.w === 'tena');
        if (yi >= 0 && ti > yi && ti - yi <= 5 && L.slice(ti).some(t => t.kind === 'fin')) { c.yena = L.slice(yi + 1, ti); L = L.filter((t, i) => i < yi || i > ti); }
        const fi = L.map((t, i) => (t.kind === 'fin' ? i : -1)).filter(i => i >= 0);
        let vi = fi.length ? fi[fi.length - 1] : -1;
        if (vi < 0) { const m = L.map((t, i) => (t.maybeV && t.kind === 'nom' && t.r.some(x => x.v && x.s >= 4) && !isNoun(t) ? i : -1)).filter(i => i >= 0); if (m.length) { vi = m[m.length - 1]; L[vi].kind = 'fin'; } }
        const used = new Set();
        if (vi >= 0) { c.v = L[vi]; used.add(vi); const vr = c.v.r.filter(x => x.v).sort((a, b) => b.s - a.s); c.v.vr = vr; c.v.g = vr[0].g; }
        L.forEach((t, i) => {
            const G0 = GOV[t.w]; if (!G0 || used.has(i)) return;
            const ok = j => L[j] && !GOV[L[j].w] && !used.has(j) && !L[j].rel && L[j].kind === 'nom' && L[j].r.some(x => G0[0].test(x.k)) && !(G0[3] === 316 && L[j].r.some(x => x.k === 'nom')), a = [];
            const agr = (x, y) => meet(L[x].r, L[y].r).length || L[x].r.some(q => q.k === 'gen');
            let j = i - 1; while (ok(j) && !L[j].stop && a.length < 4 && (!a.length || agr(j, a[0]))) { a.unshift(j); j--; }
            if (!a.length || /^(saha|saddhiṃ|namo|alaṃ|yāva|antarā|vinā|rite|aññatra|anu|abhi|pari|dhi|adhi|upa)$/.test(t.w) && ok(i + 1) && !a.some(x => L[x].r.every(q => G0[0].test(q.k)))) { a.length = 0; j = i + 1; while (ok(j) && !t.stop && a.length < 4 && (!a.length || agr(a[a.length - 1], j))) { a.push(j); if (L[j].stop) break; j++; } }
            if (!a.length) return;
            a.forEach(x => { used.add(x); L[x].r = L[x].r.filter(q => G0[0].test(q.k) || q.k === 'gen'); if (x !== a[a.length - 1] && !L[x].r.length) L[x].r = [{ k: 'gen', n: 'sg', d: '' }]; });
            const g = groups(a.map(x => L[x]), 1).pop(); if (!g) return; g.k = G0[1]; g.rule = [G0[3], G0[2] + ' යෝගය']; t.gov = g; t.post = G0[2]; t.kind = 'ind';
        });
        L.forEach((t, i) => {
            if (t.kind === 'voc') { c.voc.push(t); used.add(i); }
            if (t.kind === 'neg') { used.add(i); let j = c.v && i < vi && !c.v.neg ? vi : i + 1; if (!L[j] || L[j].neg) { c.adv.push(t); return; } L[j].neg = [t.w, ...(t.enc || [])].join(' '); }
            if (t.kind === 'ind' && !t.gov && !OPEN.has(t.w) && !REL.has(t.w) && L[i + 1] && L[i + 1].kind === 'nom' && /^(prp|pp)$/.test(L[i + 1].g.r.pos) && !t.stop) { used.add(i); (L[i + 1].pre = L[i + 1].pre || []).push({ all: [t], head: t, R: [{ k: 'adv' }], gens: [], mods: [], k: 'adv', ind: 1 }); return; }
            if (t.gov) { used.add(i); c.adv.push(t); return; }
            if (t.kind === 'ind') { used.add(i); (OPEN.has(t.w) && !(L[i + 1] && L[i + 1].w === t.w || L[i - 1] && L[i - 1].w === t.w) && (i < 2 || REL.has(t.w) || COR.has(t.w)) ? c.open : c.adv).push(t); if (REL.has(t.w)) c.rel = t.w; }
            if (t.kind === 'unk') { used.add(i); c.adv.push(t); }
            if (t.rel) c.rel = c.rel || 'ya';
        });
        const nomOnly = t => t.kind === 'nom' && t.r.some(x => x.k === 'nom') && !t.r.some(x => x.k === 'acc');
        const obl = t => t && t.kind === 'nom' && !t.rel && !nomOnly(t) && t.r.some(x => /acc|loc|abl|instr|gen/.test(x.k));
        // පූර්ව ක්‍රියා, තුං ප්‍රත්‍යයන්ත හා මාන/අන්ත කිතක: තමන්ගේ කර්මාදිය සමඟ (පදකැටි)
        const grab = i => {
            if (/^(vivicca|vivicc)$/.test(L[i].w)) { const f = []; let k = i + 1; while (k < L.length && !used.has(k) && L[k].kind === 'nom' && L[k].r.some(x => /instr|abl/.test(x.k)) && !L[k].r.some(x => /acc/.test(x.k))) { f.push(k); k++; } if (f.length) { f.forEach(x => used.add(x)); return groups(f.map(x => L[x]), 1); } }
            const a = []; let j = i - 1; const tr = !(L[i].g && L[i].g.r.trans === 'intrans');
            if (j >= 0 && !used.has(j) && L[j].kind === 'nom' && !L[j].rel && ABLV.has(absV(L[i])) && L[j].r.some(x => x.k === 'abl')) L[j].r = L[j].r.filter(x => x.k === 'abl');
            while (j >= 0 && !used.has(j) && !L[j].stop2 && (obl(L[j]) || L[j].kind === 'ind') && !(L[j].kind === 'nom' && /^prp$/.test(L[j].g.r.pos) && L[j].r.some(x => x.k === 'nom'))) { a.unshift(j); j--; }
            if (!a.length && tr && (vi >= 0 && vi < i || vi < 0)) { j = i + 1; while (j < L.length && !used.has(j) && obl(L[j])) { a.push(j); j++; } }
            a.forEach(k => used.add(k)); return groups(a.map(k => L[k]), 1);
        };
        L.forEach((t, i) => {
            if (used.has(i) && t.kind !== 'abs') return;
            if (t.kind === 'abs' || t.kind === 'inf') { used.add(i); const a = /^(pecca)$/.test(t.w) ? [] : grab(i); (t.kind === 'inf' ? (c.inf = c.inf || []) : c.abs).push({ t, a, late: vi >= 0 && i > vi }); }
        });
        let rest = L.map((t, i) => i).filter(i => !used.has(i)).map(i => L[i]);
        rest.forEach((t, k) => {
            if (t.kind !== 'nom' || t.done || t.g.r.pos !== 'pp' || !PPACC.test(t.g.r.lemma)) return;
            const a = [], ok = x => x && !x.done && !x.rel && x.kind === 'nom' && x.r.some(q => q.k === 'acc') && !(x.r.some(q => q.k === 'nom') && isAnim(x) && !/ṃ$/.test(x.w)) && !x.r.some(q => q.k === 'acc' && t.r.some(y => compat(q, y)) && !t.r.some(y => y.k === 'nom'));
            if (!t.r.some(x => x.k === 'nom')) return;
            let j = k - 1; while (ok(rest[j])) { a.unshift(rest[j]); j--; }
            if (!a.length || t.r.every(x => x.d === 'nt') && !rest.some((x, i) => i < k - a.length && x.kind === 'nom')) return;
            a.forEach(x => { x.done = 1; x.r = x.r.filter(q => q.k === 'acc'); }); t.args = groups(a, 1);
        });
        // වර්තමාන කිතකය (ප්‍රථමා) + එහි කර්මය: "attano sukhaṃ esāno"
        rest.forEach((t, k) => {
            if (t.kind !== 'nom' || t.done || t.g.r.pos !== 'prp') return;
            const p0 = rest[k - 1]; if (!t.r.some(x => x.k === 'nom')) { return; }
            if (t.r.some(x => x.k === 'acc')) { const h = rest.some(x => x !== t && x.kind === 'nom' && x.r.some(q => q.k === 'nom') && !x.r.some(q => q.k === 'acc')); if (!h) return; t.r = t.r.filter(x => x.k === 'nom' && x.d !== 'nt'); if (!t.r.length) t.r = [{ k: 'nom', n: 'sg', d: 'masc', g: t.g, s: 8 }]; }
            const a = []; let j = k - 1; while (j >= 0 && !rest[j].done && obl(rest[j]) && rest[j].g.r.pos !== 'prp') { a.unshift(rest[j]); j--; } if (j >= 0 && a.length === 0 && obl(rest[j]) && rest[j].stop === 1 && c.v && c.v.g.r.trans === 'intrans') { a.unshift(rest[j]); }
            a.forEach(x => { x.done = 1; }); t.args = groups(a, 1);
        });
        L.forEach(t => { if (t.pre) t.args = t.pre.concat(t.args || []); });
        rest = rest.filter(t => !t.done);
        const G = groups(rest, 0);
        /* කාරක තීරණය */
        const vr = c.v ? c.v.vr[0] : null, vl = c.v ? c.v.g.r.lemma : '', tr = c.v && c.v.g.r.trans !== 'intrans' && !BE.has(vl) && !/^(rocati|ruccati|khamati|bhāyati|tasati|jāyati|kappati|saṃvattati|ramati|apeti|otarati)$/.test(vl);
        const pas = c.v && /(īyati|iyyati|yyati|īyanti)$/.test(vl) && !/^(jīyati|mīyati)$/.test(vl);
        const has = (g, k) => g.R.some(x => x.k === k), only = (g, k) => g.R.every(x => x.k === k), num = x => !vr || c.v.vr.some(v => v.l.num === x.n);
        const nums = c.v ? new Set(c.v.vr.map(v => v.l.num)) : null, per = c.v ? new Set(c.v.vr.map(v => v.l.person)) : null;
        const setK = (g, k) => { g.R = g.R.filter(x => x.k === k); g.k = k; };
        const persOk = g => !per || (PERS.has(g.head.g.r.lemma) ? per.has(/^(ahaṃ|amha)$/.test(g.head.g.r.lemma) ? '1st' : '2nd') : per.has('3rd'));
        G.forEach(g => { if (nums && !nums.has('pl') && g.R.every(x => x.n === 'pl') && /ī$/.test(g.head.w) && has(g, 'nom')) g.R = g.R.map(x => Object.assign({}, x, { n: 'sg' })); });      // "මුනී චරෙ": ගාථාවේ දීර්ඝය
        const give = GIVE.has(vl) || L.some(t => /^paccay[oā]$/.test(t.w));
        let N = G.filter(g => has(g, 'nom') && (!nums || g.R.some(x => x.k === 'nom' && nums.has(x.n))) && persOk(g));
        const pn = N.find(g => PERS.has(g.head.g.r.lemma)); if (pn) setK(pn, 'nom');
        const strict = N.filter(g => !has(g, 'acc'));
        const noAbl = strict.length > 1 && strict.find(g => !has(g, 'abl'));
        const mv = ABLV.has(vl) && N[0] && has(N[0], 'abl') && (N.find(g => !has(g, 'abl') && isAnim(g.head)) || N.find(g => isAnim(g.head)));
        let sub = mv || (strict[0] && has(strict[0], 'abl') && noAbl) || strict[0] || null;
        if (!c.v || BE.has(vl)) sub = N.find(g => !has(g, 'acc') || !g.R.some(x => x.k === 'acc' && x.n === 'sg')) || sub;      // භවන්ත වාක්‍ය: මුල් ප්‍රථමාව කර්තෘ
        if (!sub && N.length) { const amb = N.filter(g => !has(g, 'loc') || only(g, 'nom')); if (!tr || pas) sub = amb[0] || null; else if (amb.length > 1) sub = amb.find(g => isAnim(g.head) || g.rel) || null; else if (amb.length === 1 && (isAnim(amb[0].head) || amb[0].rel) && G.some(g => g !== amb[0] && has(g, 'acc'))) sub = amb[0]; }
        if (sub) { setK(sub, 'nom'); c.sub = sub; }
        G.forEach(g => {
            if (g === sub) return;
            const nom = has(g, 'nom'), acc = has(g, 'acc');
            if (nom && has(g, 'abl') && sub && !g.R.some(x => x.k === 'nom' && sub.R.some(y => y.n === x.n))) { setK(g, 'abl'); c.abl.push(g); return; }
            if (sub && nom && !c.pred && (!c.v || BE.has(vl)) && (!acc || !tr)) { setK(g, 'nom'); c.pred = g; return; }
            if (nom && has(g, 'abl') && sub && !g.R.some(x => x.k === 'nom' && sub.R.some(y => y.n === x.n))) { setK(g, 'abl'); c.abl.push(g); return; }
            if (nom && has(g, 'abl') && sub && ABLV.has(vl)) { setK(g, 'abl'); c.abl.push(g); return; }
            if (nom && !acc && sub) { setK(g, 'nom'); sub.mods.push(g); return; }
            const nx = G[G.indexOf(g) + 1], pv = G[G.indexOf(g) - 1];
            if (g.mutt) return;
            if (give && isAnim(g.head) && has(g, 'dat') && !has(g, 'instr') && !/^(bhāyati|tasati|parihāyati)$/.test(vl)) { setK(g, 'dat'); c.dat.push(g); return; }
            if (has(g, 'abl') && has(g, 'gen') && isAnim(g.head) && !ABLV.has(vl) && !/^(suṇāti|uggaṇhāti|gaṇhāti|labhati)$/.test(vl)) g.R = g.R.filter(x => x.k !== 'abl');
            if (has(g, 'abl') && (ABLV.has(vl) || !has(g, 'instr') && !has(g, 'acc'))) { setK(g, 'abl'); c.abl.push(g); return; }
            if (/^(me|vo|no)$/.test(g.head.w) && !c.pas0) g.R = g.R.filter(x => x.k !== 'instr');
            if (has(g, 'instr') && TIME.test(g.head.g.r.lemma)) { setK(g, 'instr'); g.k = 'loc'; c.loc.unshift(g); return; }
            if (has(g, 'instr')) { setK(g, 'instr'); c.kar.push(g); return; }
            if (acc && has(g, 'loc')) { const oth = G.some(x => x !== g && has(x, 'acc') && !has(x, 'loc') && x !== sub); if (tr && !oth && !c.obj.length && !ACCI.has(vl) && !/^(carati|viharati|vasati|nisīdati)$/.test(vl) && g.R.some(x => x.k === 'acc' && x.n === 'pl') && /^(masc)$/.test(g.R[0].d) && isAnim(g.head)) { setK(g, 'acc'); c.obj.push(g); } else { setK(g, 'loc'); c.loc.push(g); } return; }
            if (has(g, 'loc')) { setK(g, 'loc'); if (g.all.some(t => /^(prp|pp)$/.test(t.g.r.pos))) c.cond = (c.cond || []).concat(g); else c.loc.push(g); return; }
            if (acc && /^(samaya|kāla|divasa|ratti|māsa|vassa)$/.test(g.head.g.r.lemma) && (!tr || /^(viharati|vasati|carati)$/.test(vl))) { setK(g, 'acc'); g.time = 1; g.k = 'loc'; c.loc.unshift(g); return; }
            if (acc) { setK(g, 'acc'); c.obj.push(g); return; }
            if (has(g, 'gen') || has(g, 'dat')) {
                const pcy = L.some(t => /^paccay[oā]$/.test(t.w)), own = pcy || /^vo$/.test(g.head.w) || give && isAnim(g.head) ? null : nx && nx !== g && (!(give && isAnim(g.head)) || PERS.has(g.head.g.r.lemma) === false && has(g, 'gen') && isNoun(nx.head) && nx !== sub && !g.rel) ? nx : null;
                const w = !pcy && has(g, 'gen') && (own || (pv && !give ? pv : null));
                if (w && w.head && !w.mutt) { g.k = 'gen'; w.gens.push(g); g.att = w; } else { g.k = 'dat'; c.dat.push(g); }
                return;
            }
            if (nom) { setK(g, 'nom'); if (!c.sub) c.sub = g; else c.pred = c.pred || g; }
        });
        if (c.pred && c.sub && !c.v && (LX.get('n', c.pred.head.g.r.lemma) || [])[0] === 'h' && (LX.get('n', c.sub.head.g.r.lemma) || [])[0] === 'a') [c.sub, c.pred] = [c.pred, c.sub];
        if (c.sub && !c.pred && !c.v && !c.sub.noun && c.sub.all.length > 1 && c.sub.all.every(t => t.g.r.pos !== 'pron')) { const h = c.sub.all[c.sub.all.length - 1]; if (/^(j|adj)$/.test(h.g.r.pos) || LX.get('j', h.g.r.lemma)) { c.sub.all = c.sub.all.filter(t => t !== h); c.sub.head = c.sub.all[c.sub.all.length - 1]; c.pred = { all: [h], head: h, R: c.sub.R, gens: [], mods: [], k: 'nom' }; } }
        if (c.sub && !c.pred && !c.v && c.sub.noun) { const q = c.sub.all.filter(t => /^(sadisa|tulya|sama)$/.test(t.g.r.lemma)); if (q.length) { c.sub.all = c.sub.all.filter(t => !q.includes(t)); c.pred = { all: q, head: q[0], R: c.sub.R, gens: [], mods: [], k: 'nom' }; } }
        // තනි ප්‍රථමාව ආඛ්‍යාත පූරණයකි: "න ජච්චා වසලො හොති", "පාණාතිපාතා පටිවිරතො හොති"
        if (c.sub && !c.pred && /^(hoti|bhavati|ahosi)$/.test(vl) && !c.sub.rel && !PERS.has(c.sub.head.g.r.lemma) && (!c.sub.noun && c.sub.all.every(t => t.g.r.pos !== 'pron') || c.sub.all.length === 1 && isAnim(c.sub.head) && c.kar.length)) { c.pred = c.sub; c.sub = null; }
        // "සො … විහරාමි": සො යන්න අහං යන්න පිරිසිඳ දක්වයි
        if (c.sub && c.v && per && !per.has('3rd') && !PERS.has(c.sub.head.g.r.lemma)) { if (c.sub.head.g.r.lemma === 'ta') c.open.push(Object.assign(c.sub.head, { soPron: 1 })); else c.sub.k = 'nom'; if (c.sub.head.soPron) c.sub = null; }
        // කිතකය / විශේෂණය ආඛ්‍යාත ස්ථානයේ: "ධම්මො … සුතො (හොති)", "සඞ්ඛාරා අනිච්චා"
        if (c.sub && !c.pred && c.sub.all.length > 1 && (!c.v || BE.has(vl) && vl !== 'natthi' && vl !== 'atthi')) {
            const A = c.sub.all, hi = A.findIndex(t => t === c.sub.head), tail = A.slice(hi + 1).filter(t => /^(pp|ptp|adj)$/.test(t.g.r.pos) || LX.get('j', t.g.r.lemma));
            const pr = A.filter(t => t.g.r.pos === 'pron'), ot = A.filter(t => t.g.r.pos !== 'pron');
            if (pr.length && ot.length && !A.some(isNoun) && !c.sub.rel) { c.sub.all = pr; c.sub.head = pr[pr.length - 1]; c.sub.noun = false; c.pred = { all: ot, head: ot[ot.length - 1], R: c.sub.R, gens: [], mods: [], k: 'nom' }; }
            else if (tail.length && isNoun(c.sub.head)) { c.sub.all = A.filter(t => !tail.includes(t)); c.pred = { all: tail, head: tail[tail.length - 1], R: c.sub.R, gens: [], mods: [], k: 'nom' }; }
        }
        // කර්තෘ අධ්‍යාහාරය
        if (!c.sub && c.v) { const v = vr; c.supp = v.l.person === '1st' ? (v.l.num === 'pl' ? 'mayaṃ' : 'ahaṃ') : v.l.person === '2nd' ? (v.l.num === 'pl' ? 'tumhe' : 'tvaṃ') : v.l.num === 'pl' ? 'te' : 'so'; c.vl = v; }
        else if (c.v) { const s = c.sub, p = PERS.has(s.head.g.r.lemma) ? (/^(ahaṃ|amha)$/.test(s.head.g.r.lemma) ? '1st' : '2nd') : '3rd'; c.vl = c.v.vr.find(x => x.l.person === p && s.R.some(q => q.n === x.l.num)) || vr; }
        if (!c.v && c.sub) {                                                          // ආඛ්‍යාතය නොකියූ වාක්‍ය: කිතකය හෝ (hoti)
            const nm = c.sub.R[0].n; if (!c.pred) { const pp = c.sub.all.filter(t => /^(pp|ptp)$/.test(t.g.r.pos)), last = pp[pp.length - 1]; if (last && c.sub.all.length > 1) { c.sub.all = c.sub.all.filter(t => t !== last); if (c.sub.head === last) c.sub.head = c.sub.all[c.sub.all.length - 1]; c.pred = { all: [last], head: last, R: c.sub.R, gens: [], mods: [], k: 'nom' }; } }
            c.be = nm === 'pl' ? 'honti' : 'hoti';
        }
        // "එවං මෙ සුතං": කිතකයම ආඛ්‍යාතය; මෙ = අනුක්ත කර්තෘ
        if (!c.v && c.sub && !c.pred && c.sub.all.length === 1 && c.sub.head.g.r.pos === 'pp') { c.pred = c.sub; c.sub = null; c.pred.gens = c.pred.gens.filter(x => { if (!PERS.has(x.head.g.r.lemma)) return true; x.k = 'instr'; x.att = null; c.kar.push(x); return false; }); c.said = 1; }
        const seen = new Set(), walk = g => { g.all.forEach(t => { seen.add(t); (t.args || []).forEach(walk); }); g.gens.forEach(walk); g.mods.forEach(walk); };
        [c.sub, c.pred, ...c.kar, ...c.abl, ...c.dat, ...c.obj, ...c.loc, ...(c.cond || [])].filter(Boolean).forEach(walk); [...c.abs, ...(c.inf || [])].forEach(a => { seen.add(a.t); a.a.forEach(walk); }); [...c.voc, ...c.open, ...c.adv, ...(c.yena || []), c.v].filter(Boolean).forEach(t => { seen.add(t); if (t.gov) walk(t.gov); });
        L.forEach(t => { if (!seen.has(t) && t.kind !== 'neg') { c.adv.push(t); (t.args || []).forEach(walk); } });
        if (c.sub && /^(atthi|natthi|vijjati)$/.test(vl)) [c.sub, ...c.sub.mods].forEach(w => { w.gens = w.gens.filter(g => { if (!isAnim(g.head) && !PERS.has(g.head.g.r.lemma)) return true; g.k = 'dat'; g.rule = [316, 'සාමී (අයිතිය)']; c.dat.push(g); return false; }); });
        c.anti = c.kar.length && (pas || (!c.v || BE.has(vl)) && c.pred && /^(pp|ptp)$/.test(c.pred.head.g.r.pos));      // අනුක්ත කර්තෘ
        if (c.sub && !c.sub.noun && c.pred && !c.v && c.sub.head.g.r.pos === 'pp') ['loc', 'dat', 'abl', 'kar'].forEach(k => { c[k] = c[k].filter(g => { if (L.indexOf(g.head) > L.indexOf(c.sub.head) || TIME.test(g.head.g.r.lemma)) return true; (c.sub.head.args = c.sub.head.args || []).push(g); return false; }); });
        // අනාදර: "මාතාපිතූනං රුදන්තානං" (323)
        c.dat = c.dat.filter(g => { if (g.all.length > 1 && g.all.some(t => t.g.r.pos === 'prp') && g.all.some(isNoun)) { g.anad = 1; g.rule = [323, 'අනාදර']; c.cond = (c.cond || []).concat(g); return false; } return true; });
        (c.cond || []).forEach(g => { g.rule = g.rule || [327, 'භාවලක්ෂණ']; });
        const pp = c.pred && /^(pp|ptp)$/.test(c.pred.head.g.r.pos), rv = c.v && !BE.has(vl) ? vl : pp || c.pred ? c.pred.head.g.r.lemma : vl;
        const deep = g => { if (!g || !g.all) return; g.gens.forEach(q => { q.k = q.k || 'gen'; genK(q, g); deep(q); }); g.mods.forEach(deep); g.all.forEach(t => (t.args || []).forEach(a => { const pl = t.g ? t.g.r.lemma : ''; if (a.k === 'acc' && t.g && t.g.r.pos === 'pp' && PPACC.test(pl)) { const sar = (t.args || []).some(q => q.head.g && q.head.g.r.lemma === 'saraṇa'); a.k = PPLOC.test(pl) ? 'loc' : /nissita$/.test(pl) || sar ? 'acc' : 'dat'; a.rule = [285, 'කර්ම (කිතක යෝග)']; } else { const v2 = t.g && t.g.r.pos === 'prp' ? pres(t.g) : pl; karaka(a, v2, { pp: t.g && t.g.r.pos === 'pp' && !PPINS.test(pl), ins: PPINS.test(pl) }); } deep(a); })); };
        const bel = !c.v || BE.has(vl), cmp = c.pred && c.pred.all.some(t => /(tara|vara|seyya|seyyo)$/.test(t.g.r.lemma) || t.w === 'seyyo'); if (c.sub && c.pred && c.pred.all.some(t => /tama$/.test(t.g.r.lemma))) c.sub.sup = 1;
        c.kar.forEach(g => { if (c.anti && (isAnim(g.head) || PERS.has(g.head.g.r.lemma) || /^(ya|ta)$/.test(g.head.g.r.lemma)) && !PPINS.test(rv)) g.ag = 1; karaka(g, bel && !pp ? '' : rv, { pas, pp: bel && pp && !PPINS.test(rv), ins: bel && PPINS.test(rv), like: bel && /^(sadisa|tulya|sama)$/.test(rv) }); });
        if (c.anti && !c.kar.some(g => g.ag)) c.anti = 0;
        const sar = c.obj.some(g => g.head.g.r.lemma === 'saraṇa');
        c.obj.forEach(g => karaka(g, vl, { many: c.obj.length > 1, sar })); c.abl.forEach(g => karaka(g, bel ? rv : vl, { cmp })); c.dat.forEach(g => karaka(g, bel ? rv : vl)); c.loc.forEach(g => karaka(g, bel ? rv : vl, { apt: c.pred && !c.v && /^(pācittiya|dukkaṭa|thullaccaya|saṅghādisesa|pārājika)$/.test(c.pred.head.g.r.lemma) || !c.v && c.sub && /^(pācittiya|dukkaṭa|thullaccaya)$/.test(c.sub.head.g.r.lemma) }));
        [c.sub, c.pred, ...c.kar, ...c.abl, ...c.dat, ...c.obj, ...c.loc, ...(c.cond || [])].filter(Boolean).forEach(deep);
        [...c.abs, ...(c.inf || [])].forEach(a => { const v2 = absV(a.t); a.a.forEach(g => { if (/^vivicca$/.test(a.t.w) && /acc|instr/.test(g.k)) g.k = 'abl'; karaka(g, v2, { many: a.a.length > 1, sar: a.a.some(q => q.head.g && q.head.g.r.lemma === 'saraṇa') }); deep(g); }); });
        return c;
    }
    const pres = g => (g.r.grammar.match(/(?:of|from) ([a-zāīūṅñṭḍṇḷṃ]+ti)\b/) || [])[1] || g.r.lemma.replace(/(nta|nt|māna|āna)$/, 'ti');
    const absV = t => ({ ādāya: 'gaṇhāti', vivicca: 'vivicca', vineyya: 'vineti', upasampajja: 'pāpuṇāti', patvā: 'pāpuṇāti', gantvā: 'gacchati', gantuṃ: 'gacchati', upasaṅkamitvā: 'upasaṅkamati' }[t.w]) || (t.g && (t.g.r.grammar.match(/(?:of|from) ([a-zāīūṅñṭḍṇḷṃ]+ti)\b/) || [])[1]) || '';
    // සම්බන්ධ විභක්තිය: නිද්ධාරණ, කර්තෘ, සාමී
    function genK(q, w) {
        if (q.rule || !q.head.g) return; const l = w.head.g ? w.head.g.r.lemma : '', pl = (q.R[0] || {}).n === 'pl', A = isAnim(q.head) || PERS.has(q.head.g.r.lemma) || q.head.g.r.lemma === 'ta';
        if (pl && (w.sup || w.all.some(t => t.g && /(tama|aññatara|seṭṭha|agga|uttama|vara)$/.test(t.g.r.lemma)))) { q.rule = [322, 'නිද්ධාරණ']; q.k = 'acc'; q.post = 'අතුරෙහි'; }
        else if (/^(sadisa|tulya|sama)$/.test(l)) { q.rule = [317, 'තුල්‍යාර්ථ']; q.k = 'acc'; q.post = 'හා'; }
        else if (w.head.g && /^pasanna$/.test(l)) { q.rule = [317, 'ආධාර (සත්තමියත්ථෙ ඡට්ඨී)']; q.k = 'acc'; q.post = 'කෙරෙහි'; }
        else if (w.head.g && w.head.g.r.pos === 'pp' && A) { q.rule = [317, 'අනුක්ත කර්තෘ (ඡට්ඨී)']; q.k = 'instr'; q.ag = 1; }
        else q.rule = [315, 'සාමී (සම්බන්ධ)'];
    }
    const isAnim = t => { const x = LX.get('n', t.g.r.lemma); if (x) return /[ah]/.test(x[0]); return /^(masc|fem)$/.test(t.g.r.pos) && !LX.get('j', t.g.r.lemma) && ((t.g.senses || [])[0] ? PERSON.test(t.g.senses[0].en || '') : false); };
    // සමාන ලිඞ්ග-විභක්ති-වචන ඇති විශේෂණ-විශේෂ්‍ය එක් කිරීම (අතරට වෙනත් පද තිබුණත්)
    function groups(ts, inner) {
        const G = [];
        ts.filter(t => t.kind === 'nom' || t.kind === 'ind').forEach(t => {
            if (t.kind === 'ind') { G.push({ all: [t], head: t, R: [{ k: 'adv' }], gens: [], mods: [], k: 'adv', ind: 1 }); return; }
            if (t.flex) { const nx = ts[ts.indexOf(t) + 1], nb = nx && nx.kind === 'nom' && [nx, ts[ts.indexOf(t) + 2]].some(q => q && q.kind === 'nom' && !q.flex && /^(masc|fem|nt)$/.test(q.g.r.pos) && !LX.get('j', q.g.r.lemma) && meet(q.r.filter(x => x.k !== 'voc'), t.r).length); if (nb) t.asAdj = true; }
            const R = t.r.filter(x => x.k && x.k !== 'voc'), noun = isNoun(t), best = Math.max(...R.map(x => x.s), 0), RR = R.filter(x => x.s >= best - 3);
            let hit = null;
            if (!noun && !inner && RR.some(x => x.k === 'nom') && !t.rel && t.g.r.pos !== 'pron') { const q = G.filter(g => !g.ind && g.noun && g.R.every(x => x.k === 'nom') && meet(g.R, RR).length); if (q.length === 1) hit = q[0]; }
            for (let i = G.length - 1; i >= 0 && !hit; i--) {
                const g = G[i]; if (g.ind || g.rel || t.rel) { if (g.rel && !t.rel && !g.noun && meet(g.R, RR).length && (i === G.length - 1 || G.slice(i + 1).every(x => !x.ind && (x.R.every(q => /gen|dat/.test(q.k)) || !isNoun(x.head) && meet(x.R, RR).length))) && (noun || t.g.r.pos === 'pron' && i === G.length - 1)) hit = g; continue; }
                const m = meet(g.R, RR); if (!m.length) continue;
                const nxN = !noun && !t.stop && ts[ts.indexOf(t) + 1]; if (nxN && isNoun(nxN) && meet(RR, nxN.r).length && !meet(g.R, nxN.r).length) continue;
                const adj = i === G.length - 1;
                if (PERS.has(t.g.r.lemma) || PERS.has(g.head.g.r.lemma)) { if (!(NUMP.has(t.g.r.pos) && !PERS.has(t.g.r.lemma) && g.R.some(x => x.k === 'acc'))) continue; }
                if (noun && g.noun) { const j = g.all[g.all.length - 1]; if (adj && (t.enc || []).concat(j.enc || []).some(x => /^(ca|vā)$/.test(x)) || adj && m.some(x => /acc|nom/.test(x.k)) && g.all.length && !j.stop && m.length && /nom/.test(m.map(x => x.k).join()) && /^(āyasmant|rājan|rāja|bhagavant)$/.test(g.head.g.r.lemma) && !RR.some(x => x.k === 'acc')) hit = g; else if (adj && inner) hit = g; continue; }
                if (!adj && !(noun && !g.noun || !noun && g.noun)) continue;
                if (!adj && m.every(x => x.k === 'gen' || x.k === 'dat')) continue;
                hit = g;
            }
            if (hit && hit.rel && noun) { const j = G.indexOf(hit); G.splice(j + 1).forEach(x => { if (x.R.every(q => /gen|dat/.test(q.k))) hit.gens.push(Object.assign(x, { k: 'gen', att: hit })); else { x.all.forEach(y => hit.all.push(y)); hit.R = meet(hit.R, x.R); } }); }
            if (hit) { hit.R = meet(hit.R, RR); hit.all.push(t); if (noun) { hit.noun = true; hit.head = t; } else if (!hit.noun) hit.head = t; hit.rel = hit.rel || t.rel; }
            else G.push({ all: [t], head: t, R: RR, gens: [], mods: [], noun, rel: t.rel });
        });
        // කිතක විශේෂණයකට අයත් අවධි / අනුක්ත කර්තෘ: "abbhā mutto", "dāsena chinnaṃ rukkhaṃ"
        G.forEach((g, i) => { const p = g.all.find(t => t.g && t.g.r.pos === 'pp'), a = G[i - 1]; if (!p || !a || TIME.test(a.head.g ? a.head.g.r.lemma : '') || a.ind || a.mutt || !g.noun && !inner && !g.sim) return; const ab = ABLV.has(p.g.r.lemma); if (g.all.length > 1 && a.R.some(x => x.k === (ab ? 'abl' : 'instr')) && !a.R.some(x => x.k === 'acc')) { a.R = a.R.filter(x => x.k === (ab ? 'abl' : 'instr')); a.k = a.R[0].k; a.mutt = p; p.args = [a].concat(p.args || []); } });
        const out = inner ? G.filter(g => !g.mutt) : G;
        if (inner) {                                                                     // පදකැටි තුළ සම්බන්ධ විභක්ති
            out.forEach((g, i) => { const n = out[i + 1]; if (!g.ind && n && !n.ind && g.R.some(x => x.k === 'gen') && !g.R.some(x => /acc|loc/.test(x.k))) { g.k = 'gen'; n.gens.push(g); g.att = n; } });
            out.forEach(g => { if (g.k) return; const k = ['acc', 'loc', 'abl', 'instr', 'gen', 'dat', 'nom'].find(k => g.R.some(x => x.k === k) && !(k === 'acc' && g.R.some(x => x.k === 'loc'))) || 'loc'; g.R = g.R.filter(x => x.k === k); g.k = k; });
            return out.filter(g => !g.att);
        }
        return G;
    }

    /* ---------- 5. පාළි අන්වය ---------- */
    const enc = t => (t.enc || []).map(x => ' ' + S(x)).join('');
    const P1 = t => (t.gov ? PG(t.gov) + ' ' : '') + (t.neg ? S(t.neg) + ' ' : '') + S(t.w) + enc(t);
    function PG(g) {
        const mod = [], hd = [], cs = g.all.some(t => (t.enc || []).some(x => /^(ca|vā)$/.test(x)));
        g.all.forEach(t => { const s = (t.args || []).map(PG).concat(P1(t)).join(' '); (cs || t !== g.head ? mod : hd).push(s); });
        // සංඛ්‍යා / සර්වනාම විශේෂණ, අනෙක් විශේෂණ, විශේෂ්‍යය
        const pron = [], oth = []; if (cs) oth.push(...mod); else g.all.filter(t => t !== g.head).forEach((t, i) => (t.g && /^(pron|card)$/.test(t.g.r.pos) ? pron : oth).push(mod[i]));
        return [...g.gens.map(PG), ...pron, ...oth, ...hd, ...g.mods.map(PG)].join(' ');
    }
    const near = g => /^(sirasā|muddhanā|muddhā)$/.test(g.head.w);      // ක්‍රියාව ළඟම තබන කරණය
    function pali(c) {
        const o = [], b = x => { if (x) o.push(`[${x}]`); };
        c.voc.forEach(t => b(P1(t)));
        const op = c.open.map(P1).join(' '); let subj = c.sub ? PG(c.sub) : '';
        (c.cond || []).forEach(g => b(PG(g)));
        if (c.supp) subj = `(${S(c.supp)})`;
        b([op, subj].filter(Boolean).join(' '));
        c.abs.forEach(a => b([...a.a.map(PG), P1(a.t)].join(' ')));
        if (c.yena) { b(`යෙන (ඨානෙන) ${c.yena.map(P1).join(' ')} (විහරති)`); }
        c.kar.filter(g => !near(g)).forEach(g => b(PG(g))); c.abl.forEach(g => b(PG(g))); c.dat.forEach(g => b(PG(g))); (c.inf || []).forEach(a => b([...a.a.map(PG), P1(a.t)].join(' '))); c.obj.filter(g => !(c.v && c.v.g.r.lemma === 'gacchati' && g.head.g.r.lemma === 'saraṇa')).forEach(g => b(PG(g))); c.loc.forEach(g => b(PG(g))); c.kar.filter(near).forEach(g => b(PG(g)));
        if (c.pred) b((c.pred.head.neg && c.be ? '' : '') + PG(c.pred) + (c.be ? ` (${S(c.be)})` : ''));
        const ad = c.adv.map(P1).join(' ');
        if (c.v) b([c.yena ? 'තෙන (ඨානෙන)' : '', ad, c.v.g.r.lemma === 'gacchati' ? c.obj.filter(g => g.head.g.r.lemma === 'saraṇa').map(PG).join(' ') : '', P1(c.v)].filter(Boolean).join(' ')); else { if (ad) b(ad); if (c.be && !c.pred) b(`(${S(c.be)})`); }
        return o.join(' ');
    }

    /* ---------- 6. සිංහල රූප ---------- */
    const last = s => s.slice(-1), CONS = /[ක-ෆ]$/;
    const Y = (s, y, v, c) => (/ය$/.test(s) ? s.slice(0, -1) + y : /ව$/.test(s) ? s.slice(0, -1) + v : CONS.test(s) ? s + c : null);
    function inan(s, k, pl, T) {
        if (pl) return { nom: T, acc: T, instr: T + 'වලින්', abl: T + 'වලින්', dat: T + 'වලට', gen: T + 'වල', loc: T + 'වල', ag: T + ' විසින්' }[k];
        return { nom: s, acc: s, dat: s + 'ට', gen: Y(s, 'යේ', 'වේ', 'ේ') || s + 'ගේ', loc: Y(s, 'යෙහි', 'වෙහි', 'ෙහි') || s + 'හි', instr: Y(s, 'යෙන්', 'වෙන්', 'ෙන්') || s + 'ගෙන්', abl: Y(s, 'යෙන්', 'වෙන්', 'ෙන්') || s + 'ගෙන්', ag: s + ' විසින්' }[k];
    }
    function anim(f, k, pl) { const n = pl ? f[2] : f[0], o = pl ? f[3] : f[1]; return { nom: n, acc: o, instr: o + 'ගෙන්', abl: o + ' කෙරෙන්', dat: o + 'ට', gen: o + 'ගේ', loc: o + ' කෙරෙහි', ag: o + ' විසින්' }[k]; }
    const LT = /\((?:[a-z .,]+|දී|සඳහා|සමඟ|ට|හි|තුළ|මත|සිට)\)/gi;
    const gloss = g => { for (const s of g.senses) if (s.si) { const u = s.si.replace(LT, '').split(/[;,:]/).map(x => x.replace(/\([^)]*\)/g, '').trim()).find(x => x && !/^සා\./.test(x)); if (u) return u.replace(/\s+/g, ' '); } return ''; };
    const ppGloss = g => {
        const L = []; g.senses.forEach(s => (s.si || '').replace(LT, '').split(/[;,:]/).forEach(x => { x = x.replace(/\([^)]*\)/g, '').replace(/සා\.අ\.?/, '').trim(); if (x) L.push(x); }));
        const u = L.find(x => /(ලද|ලැබූ|වූ|ගිය|කළ|යුතු|යුතුය|යුතුයි|ඇති|නැති|ුණු|රහිත|සහිත|යුක්ත|යුත්)$/.test(x)); if (u) return u.replace(/යුතුය?ි?$/, 'යුතු');
        return (L[0] || '').replace(/කිරීම$/, 'කළ').replace(/වීම$/, 'වූ').replace(/(කළා|කරයි)$/, 'කළ');
    };
    // නාමපදයක්: [පෙළ, තහවුරු ද]
    function noun(g, k, pl) {
        const x = LX.get('n', g.r.lemma); if (x) return [x[0] === 'n' ? inan(x[1], k, pl, x[2]) : x[0] === 'h' ? anim([x[1], x[1], x[2], x[2]], k, pl) : anim(x.slice(1), k, pl), 1];
        if (/^name of/.test((g.senses[0] || {}).en || '')) { const b = S(E.basicForm(g)); if (!PERSON.test(g.senses[0].en) && CONS.test(b)) return [inan(b, k), 1]; return [b + { nom: '', acc: '', instr: 'ගෙන්', abl: 'ගෙන්', dat: 'ට', gen: 'ගේ', loc: 'හි', ag: ' විසින්' }[k], 1]; }
        const s = gloss(g); if (!s) return [`“${S(E.basicForm(g))}”`, 0];
        if (/(ා|වහන්සේ|වරයා|තැනැත්තා)$/.test(s) && !/(යාව|නාව)$/.test(s)) { const st = /ා$/.test(s) ? s.slice(0, -1) : s; return [anim([s, s, st === s ? s : st + 'ෝ', st === s ? s : st + 'න්'], k, pl), 0]; }
        if (/ය$/.test(s) || CONS.test(s)) return [inan(s, k, pl, /ය$/.test(s) ? s.slice(0, -1) : s), 0];
        return [k === 'nom' || k === 'acc' ? s : inan(s, k, 1, s), 0];
    }
    const PRO = {
        ta: { m: ['හෙතෙම', 'ඔහු', 'ඔව්හු', 'ඔවුන්'], f: ['ඕ තොමෝ', 'ඇය', 'ඔව්හු', 'ඔවුන්'], n: ['එය', 'ඒවා'], j: 'ඒ' }, eta: { m: ['මෙතෙම', 'මොහු', 'මොව්හු', 'මොවුන්'], f: ['මෝ තොමෝ', 'මැය', 'මොව්හු', 'මොවුන්'], n: ['මෙය', 'මේවා'], j: 'මේ' },
        ima: { m: ['මෙතෙම', 'මොහු', 'මොව්හු', 'මොවුන්'], f: ['මෝ තොමෝ', 'මැය', 'මොව්හු', 'මොවුන්'], n: ['මෙය', 'මේවා'], j: 'මේ' }, ya: { m: ['යමෙක්', 'යමෙකු', 'යම් කෙනෙක්', 'යම් කෙනෙකුන්'], f: ['යම් තැනැත්තියක්', 'යම් තැනැත්තියක', 'යම් කෙනෙක්', 'යම් කෙනෙකුන්'], n: ['යමක්', 'යම් දේ'], j: 'යම්' },
        kiṃ: { m: ['කවරෙක්', 'කවරෙකු', 'කවරහු', 'කවරුන්'], n: ['කුමක්', 'කවර දේ'], j: 'කවර' }, ka: { m: ['කවරෙක්', 'කවරෙකු', 'කවරහු', 'කවරුන්'], f: ['කවර තැනැත්තියක්', 'කවර තැනැත්තියක', 'කවරහු', 'කවරුන්'], n: ['කුමක්', 'කවර දේ'], j: 'කවර' }, sabba: { m: ['සියල්ලා', 'සියල්ලා', 'සියල්ලෝ', 'සියල්ලන්'], f: ['සියල්ලා', 'සියල්ලා', 'සියල්ලෝ', 'සියල්ලන්'], n: ['සියල්ල', 'සියල්ල'], j: 'සියලු' },
        atta: { m: ['තෙමේ', 'තමා', 'තමන්', 'තමන්'], f: ['තෙමේ', 'තමා', 'තමන්', 'තමන්'], n: ['තමා', 'තමන්'], j: 'තමන්ගේ' }, attan: { m: ['තෙමේ', 'තමා', 'තමන්', 'තමන්'], j: 'තමන්ගේ' }
    };
    const P12 = { s1: { nom: 'මම', acc: 'මා', instr: 'මාගෙන්', abl: 'මාගෙන්', dat: 'මට', gen: 'මගේ', loc: 'මා කෙරෙහි', ag: 'මා විසින්' }, p1: { nom: 'අපි', acc: 'අප', instr: 'අපෙන්', abl: 'අපෙන්', dat: 'අපට', gen: 'අපගේ', loc: 'අප කෙරෙහි', ag: 'අප විසින්' }, s2: { nom: 'ඔබ', acc: 'ඔබ', instr: 'ඔබෙන්', abl: 'ඔබෙන්', dat: 'ඔබට', gen: 'ඔබගේ', loc: 'ඔබ කෙරෙහි', ag: 'ඔබ විසින්' }, p2: { nom: 'ඔබලා', acc: 'ඔබලා', instr: 'ඔබලාගෙන්', abl: 'ඔබලාගෙන්', dat: 'ඔබලාට', gen: 'ඔබලාගේ', loc: 'ඔබලා කෙරෙහි', ag: 'ඔබලා විසින්' } };
    function word(t, g, asHead) {
        const l = t.w === 'kiṃ' ? 'kiṃ' : t.g.r.lemma, R = g.R[0] || {}, k = g.ag ? 'ag' : g.k || R.k || 'nom', pl = R.n === 'pl', p = PRO[l];
        if (PERS.has(l)) return [P12[(R.n === 'pl' || l === 'tumha' && pl ? 'p' : 's') + (/^(ahaṃ|amha)$/.test(l) ? 1 : 2)][k], 1];
        if (p) {
            if (!asHead) return [p.j, 1];
            const gd = R.d === 'nt' ? 'n' : R.d === 'fem' ? 'f' : 'm', f = p[gd] || p.m;
            if (gd === 'n') { const s = pl ? f[1] : f[0], o = s.replace(/ය$/, ''); return [{ nom: s, acc: s, instr: /ක්$/.test(s) ? 'කුමකින්' : pl ? s + 'යින්' : o + 'යින්', abl: o + 'යින්', dat: o + 'යට', gen: o + 'යේ', loc: o + 'හි', ag: s + ' විසින්' }[k], 1]; }
            return [anim(f, k, pl), 1];
        }
        const vb = t.g.r.pos === 'prp' && ((t.g.r.grammar.match(/(?:of|from) ([a-zāīūṅñṭḍṇḷṃ]+ti)\b/) || [])[1] || l.replace(/(nta|nt|māna|āna)$/, 'ti')), vx = vb && LX.get('v', vb);
        if (vx) return [vx[1].replace(/යි$/, 'න') + (asHead && !g.sim && g.all.length === 1 && !g.mods.length ? ' ' + anim(['තැනැත්තා', 'තැනැත්තා', 'තැනැත්තෝ', 'තැනැත්තන්'], k, pl) : ''), 1];
        const kx = LX.get('k', l); if (kx && !asHead) return [kx[1], 1];
        if (t.si) return [t.si, 1];
        const cm = !LX.get('j', l) && l.match(/^(.+)(sampanna|samannāgata)$/), cn = cm && LX.get('n', cm[1]); if (cn && cn[0] === 'n') { const s = inan(cn[1], 'instr') + ' යුක්ත'; return [asHead && !g.pred ? s + ' ' + anim(['තැනැත්තා', 'තැනැත්තා', 'තැනැත්තෝ', 'තැනැත්තන්'], k, pl) : s, 1]; }
        const J = t.asN ? null : LX.get('j', l), nounish = /^(masc|fem|nt)$/.test(t.g.r.pos) && !J;
        if (nounish) return noun(t.g, k, pl);
        const s = J ? J[1] : (/^(pp|ptp)$/.test(t.g.r.pos) ? ppGloss(t.g) : gloss(t.g)) || `“${S(E.basicForm(t.g))}”`, ok = J ? 1 : 0;
        if (!asHead) return [s, ok];
        // විශේෂණයක් තනිව: "… තැනැත්තා / දේ"
        const an = R.d !== 'nt'; return [s + ' ' + (an ? anim(['තැනැත්තා', 'තැනැත්තා', 'තැනැත්තෝ', 'තැනැත්තන්'], k, pl) : inan('දෙය', k, pl, 'දේ')), ok];
    }
    const encSi = (t, plain) => { let r = ''; (t.enc || []).forEach(x => { if (/^(eva|yeva|ñeva|va)$/.test(x)) r += 'ම'; else if (/^(iva|viya)$/.test(x)) r += ' මෙන්'; else if (/^(pi|api)$/.test(x) || x === 'ca' && !plain) r += ' ද'; else if (x === 'vā') r += ' හෝ'; else if (x === 'pana') r += ' වනාහි'; }); return r; };
    const SG = (g, st) => { const s = SG0(g, st); return g.post ? s + ' ' + g.post : s; };
    function SG0(g, st) {
        if (g.ind) return SI1(g.head, st);
        const nc = g.all.reduce((n, t) => n + (t.enc || []).filter(x => /^(ca|vā)$/.test(x)).length, 0), cs = nc > 1 || nc && g.all.filter(isNoun).length > 1, out = [];
        g.gens.forEach(x => out.push(SG(x, st)));
        const order = cs ? g.all : [...g.all.filter(t => t !== g.head && /^(pron|card)$/.test(t.g.r.pos)), ...g.all.filter(t => t !== g.head && !/^(pron|card)$/.test(t.g.r.pos)), g.head];
        const sim = !cs && g.all.find(t => (t.enc || []).some(x => /^(iva|viya)$/.test(x)));
        order.forEach(t => {
            const mv = /^(gaccha|gacchant|āgaccha|upasaṅkama|gata)/.test(t.g && t.g.r.lemma || '');
            (t.args || []).forEach(a => { if (a.rule) { out.push(SG(a, st)); return; } if (a.mutt && a.k === 'instr') a.ag = 1; if (a.mutt && a.ag && PPINS.test(t.g.r.lemma)) a.ag = 0; if (t.g && t.g.r.pos === 'pp' && a.k === 'acc' && PPACC.test(t.g.r.lemma)) a.k = PPLOC.test(t.g.r.lemma) ? 'loc' : /nissita$/.test(t.g.r.lemma) ? 'acc' : 'dat'; if (mv && a.k === 'acc') a.k = 'dat'; out.push(SG(a, st)); });
            const hd = t === g.head || cs && isNoun(t); let [s, ok] = word(t, g, hd && !(g.pred && !isNoun(t)));
            if (t.g.r.pos === 'prp' && t.args) { const p = t.g.r.lemma.replace(/(nta|māna|āna)$/, ''); s = s.replace(/ (තැනැත්තා|තැනැත්තෝ)$/, ''); }
            if (!ok && t.bj && (!isNoun(t) ? t !== g.head : /^(nom|acc)$/.test(g.k) && !g.post)) { s = t.bj; ok = 1; st.bj.push(S(t.w)); }
            if (!ok) st.un.push(S(t.w)); if (t.neg && !g.pred) s = 'නො' + s;
            out.push(s + (sim ? '' : encSi(t, nc === 1 && !cs)));
        });
        if (sim) out.push('මෙන්');
        g.mods.forEach(x => out.push(SG(x, st)));
        return out.filter(Boolean).join(' ');
    }
    function SI1(t, st) { if (t.gov) return SG(t.gov, st) + ' ' + t.post + encSi(t); if (t.kind === 'neg') return 'නැත'; if (t.thus) return 'මෙසේ' + encSi(t); const x = LX.get('i', t.w); let s; if (x) s = x[1] || ''; else if (t.bj) { s = t.bj; st.bj.push(S(t.w)); } else { s = t.g || t.gs && t.gs[0] ? gloss(t.g || t.gs[0]) : ''; if (!s) s = `“${S(t.w)}”`; st.un.push(S(t.w)); } return (s + (s ? encSi(t) : '')).trim(); }
    // ආඛ්‍යාතය: පුරුෂ, වචන, කාල අනුව
    function verb(c, st) {
        const g = c.v.g, l = c.vl ? c.vl.l : c.v.vr[0].l, base = g.r.lemma, neg = c.v.neg, hon = c.sub && c.sub.k === 'nom' && (LX.get('n', c.sub.head.g.r.lemma) || [])[0] === 'h';
        let x = LX.get('v', base); if (!x && l.tense !== 'pr') { const b = (g.r.grammar.match(/(?:of|from) ([a-zāīūṅñṭḍṇḷṃ]+ti)\b/) || [])[1] || (E.presentOf && E.presentOf(g)); x = b && LX.get('v', b); }
        const pl = l.num === 'pl', T = l.tense, P = l.person; let s;
        if (x) {
            const pr = x[1], ps = x[2], st0 = pr.replace(/යි$/, '');
            if (/^(ඇත|නැත)$/.test(pr)) s = T === 'pr' ? pr : ps;
            else if (/^(aor|imperf|perf)$/.test(T)) { const r = ps.replace(/ේය$/, ''); if (hon) s = (r !== ps ? r.replace(/ුව$/, 'ූ').replace(/ීව$/, 'ී').replace(/([ින])ය$/, '$1').replace(/ිය$/, 'ි').replace(/(න්|ත්)[නත]$/, '$1') : ps.replace(/විය$/, 'වූ')) + ' සේක'; else if (r === ps) s = /විය$/.test(ps) ? ps.replace(/විය$/, pl ? 'වූහ' : P === '1st' ? 'වීමි' : 'විය') : ps; else s = P === '3rd' ? (pl ? r + 'හ' : ps) : P === '1st' ? r + (pl ? 'ෙමු' : 'ෙමි') : r + (pl ? 'හු' : 'ෙහි'); }
            else if (T === 'pr') s = hon ? st0.replace(/(^| )වෙ$/, '$1ව') + 'න සේක' : P === '3rd' ? (pl ? st0 + 'ති' : pr) : P === '1st' ? st0 + (pl ? 'මු' : 'මි') : st0 + (pl ? 'හු' : 'හි');
            else if (T === 'imp') s = st0 + (P === '3rd' ? (pl ? 'ත්වා' : 'වා') : 'නු මැනවි');
            else s = st0 + 'න්නේ' + (P === '3rd' ? (pl ? 'ෝය' : 'ය') : P === '1st' ? 'මි' : 'හි');
            s = s.replace('න්නේෝය', 'න්නෝය').replace('න්නේමි', 'න්නෙමි').replace('න්නේහි', 'න්නෙහි');
            if (neg && !/^(නැත)/.test(s)) { const i = s.lastIndexOf(' ', /සේක$/.test(s) ? s.lastIndexOf(' ') - 1 : s.length); s = /^(ඇත|තිබිණ)$/.test(s) ? 'නැත' : s.slice(0, i + 1) + 'නො' + s.slice(i + 1); }
        } else { s = (gloss(g) || `“${S(c.v.w)}”`).replace(/නවා$/, 'යි'); st.un.push(S(c.v.w)); if (/^(aor|imperf|perf)$/.test(T) && !/(ය|හ|ේය)$/.test(s)) s += ' (අතීත)'; if (neg) s = 'නො' + s; }
        return s + encSi(c.v);
    }
    function abs(a, st) {
        const w = a.t.w, g = a.t.g; let s; const lx = LX.get('i', w);
        const pr = { ādāya: 'gaṇhāti', vivicca: 'viviccati', vineyya: 'vineti', upasampajja: 'upasampajjati', paṇidhāya: 'paṇidahati', gantvā: 'gacchati', katvā: 'karoti', sutvā: 'suṇāti', disvā: 'passati', datvā: 'deti', ñatvā: 'jānāti', gahetvā: 'gaṇhāti', hutvā: 'hoti', patvā: 'upasaṅkamati', ṭhatvā: 'tiṭṭhati', laddhā: 'labhati', labhitvā: 'labhati', pahāya: 'pajahati', vatvā: 'vadati', samādāya: 'gaṇhāti' }[w];
        const c = (g && (g.r.grammar.match(/(?:of|from) ([a-zāīūṅñṭḍṇḷṃ]+ti)\b/) || [])[1]) || w.replace(/(itvāna|itvā)$/, 'ati').replace(/(etvāna|etvā)$/, 'eti');
        if (lx) s = lx[1]; else { const x = LX.get('v', pr || c); if (x) s = a.t.kind === 'inf' ? x[1].replace(/යි$/, 'න්නට') : x[3]; else if (a.t.bj) { s = a.t.bj; st.bj.push(S(w)); } else { s = g ? gloss(g) : ''; if (!s) s = `“${S(w)}”`; st.un.push(S(w)); } }
        a.a.forEach(x => { if (x.rule) return; if (x.k === 'acc' && /^(vivicca)$/.test(w)) x.k = 'abl'; if (x.k === 'instr' && /^vivicca$/.test(w)) x.k = 'abl'; });
        const goal = pr === 'gacchati' || /^(upasaṅkamitvā|gantuṃ|upasampajja)$/.test(w);
        return [...a.a.map(x => { if (!x.rule && goal && x.k === 'acc') x.k = 'dat'; return SG(x, st); }), s + encSi(a.t)].join(' ');
    }
    // කිතකය ආඛ්‍යාත ස්ථානයේ: පිළිපන් → පිළිපන්නේ, ලද → ලද්දේ, ගිය → ගියේ, මිදුණු → මිදුණේ
    function PRED(s, pl) {
        const e = pl ? 'ාහු' : 'ේ';
        return /ලද$/.test(s) ? s.replace(/ලද$/, 'ලද්ද' + e) : /(පන්|හුන්)$/.test(s) ? s + 'න' + e : / පත්$/.test(s) ? s + 'ත' + e : /[ණ]ු$/.test(s) ? s.slice(0, -1) + e : /ූ$/.test(s) ? s + 'ය' + e : /(පැමිණි|පිවිසි|සිටි|පිහිටි|පැවති)$/.test(s) ? s + 'ය' + e : /(ගිය|කළ)$/.test(s) ? s + e : s;
    }
    function sinhala(c, st, nextCorr) {
        const o = [], vl = c.v ? c.v.g.r.lemma : '';
        c.voc.forEach(t => { o.push(({ bhikkhave: 'මහණෙනි', bhikkhavo: 'මහණෙනි', bhante: 'ස්වාමීනි', āvuso: 'ඇවැත්නි', bho: 'පින්වත', ānanda: 'ආනන්දය', gahapati: 'ගෘහපතිය', mahārāja: 'මහරජාණෙනි', brāhmaṇa: 'බ්‍රාහ්මණය', gotama: 'ගෞතමයන් වහන්ස', mārisa: 'නිදුකාණෙනි' }[t.w] || S(t.w)) + ','); });
        const cn = c.open.find(t => /^(sace|yadi)$/.test(t.w)) || L_ce(c);
        c.open.forEach(t => { const s = t.soPron ? 'ඒ' : SI1(t, st); if (s && !/^(seyyathāpi|yathā|yathāpi|sace|yadi)$/.test(t.w)) o.push(s); });
        (c.cond || []).filter(g => g.anad).forEach(g => { g.k = 'acc'; o.push(SG(g, st) + ' කෙරෙහි අනාදර කොට'); });
        (c.cond || []).filter(g => !g.anad).forEach(g => { const v = g.all.find(t => /^(prp|pp)$/.test(t.g.r.pos)), r = g.all.filter(t => t !== v); if (r.length) { const h = g.noun && g.head !== v ? g.head : r[r.length - 1]; o.push(SG(Object.assign({}, g, { all: r, head: h, k: 'nom', R: [Object.assign({}, g.R[0], { d: /^(ima|ta|eta|ya)$/.test(h.g.r.lemma) ? 'nt' : g.R[0].d })] }), st)); } const pv = v.g.r.pos === 'prp' && LX.get('v', pres(v.g)); o.push(v.w === 'sati' ? 'ඇති කල්හි' : g.anad ? 'අනාදර කොට' : pv ? pv[1].replace(/යි$/, 'න කල්හි') : (LX.get('j', v.g.r.lemma) || [, gloss(v.g)])[1] + ' කල්හි'); });
        if (c.yena) c.goal = 1;
        if (c.supp) o.push('(' + { so: 'හෙතෙම', te: 'ඔව්හු', ahaṃ: 'මම', mayaṃ: 'අපි', tvaṃ: 'ඔබ', tumhe: 'ඔබලා' }[c.supp] + ')');
        const agr = c.kar.filter(g => g.ag); const late = c.pred && c.sub; if (!late) agr.forEach(g => o.push(SG(g, st)));
        const own = c.dat.filter(g => g.rule && g.rule[1] === 'සාමී (අයිතිය)'); own.forEach(g => o.push(SG(g, st)));
        if (c.sub) o.push(SG(c.sub, st)); if (late) agr.forEach(g => o.push(SG(g, st)));
        if (c.rel === 'ya' && c.gRel) o.push('');
        c.abs.forEach(a => o.push(abs(a, st) + (c.abs.length > 1 ? ',' : '')));
        if (c.yena) { const q = c.yena.filter(t => t.kind === 'nom'), g = groups(q, 0)[0]; if (g) { g.R = g.R.filter(x => x.k === 'nom'); g.k = 'nom'; o.push(SG(g, st) + ' සිටි තැනට'); } }
        c.kar.filter(g => !agr.includes(g) && !near(g)).forEach(g => o.push(SG(g, st))); c.abl.forEach(g => o.push(SG(g, st))); c.dat.filter(g => !own.includes(g)).forEach(g => o.push(SG(g, st)));
        let objs = c.obj; const sar = c.obj.find(g => g.head.g.r.lemma === 'saraṇa'); if (sar && vl === 'gacchati') { objs = c.obj.filter(g => g !== sar); }
        const many = objs.length > 1 && new Set(objs.map(g => g.rule ? g.rule[0] + g.rule[1] : '')).size === 1;
        (c.inf || []).forEach(a => o.push(abs(a, st)));
        objs.forEach((g, i) => { o.push(SG(g, st) + (many && i < objs.length - 1 && !(g.head.enc || []).length ? ',' : '')); });
        if (sar && vl === 'gacchati') o.push('සරණ');
        
        c.loc.forEach(g => o.push(SG(g, st))); c.kar.filter(g => !agr.includes(g) && near(g)).forEach(g => o.push(SG(g, st)));
        c.adv.forEach((t, i) => { if (!t.gov && c.adv[i - 1] && c.adv[i - 1].w === t.w) return; o.push(/^(tattha|tatra)$/.test(t.w) && c.adv[i + 1] && c.adv[i + 1].w === t.w ? 'ඒ ඒ තැන' : SI1(t, st)); });
        if (c.pred) { c.pred.pred = 1; const h = c.pred.head, neg = h.neg; let s = SG(c.pred, st); if (isNoun(h) && (LX.get('n', h.g.r.lemma) || [])[0] === 'a' && (c.pred.R[0] || {}).n === 'sg' && c.pred.all.length === 1) s = s.replace(/යා$/, 'යෙක්').replace(/ත්තා$/, 'ත්තෙක්'); if (h.g.r.pos === 'pp') s = PRED(s, c.sub && c.sub.R[0].n === 'pl' && isAnim(c.sub.head)); if (c.said) { s = s.replace(/ලද්දේ( තැනැත්තා| දෙය)?$/, 'ලදි').replace(/ලද (දෙය|තැනැත්තා)$/, 'ලදි'); } else if (c.be) { const pl = c.pred.R[0] && c.pred.R[0].n === 'pl'; s += /^(pp|ptp|adj)$/.test(h.g.r.pos) || !isNoun(h) ? (neg ? ' නොවේ' : pl ? ' වෙති' : ' වේ') : (neg ? ' නොවේ' : pl ? ' වෙති' : ' වේ'); } o.push(s); }
        else if (c.be && !c.v) o.push('(වේ)');
        if (c.v) o.push(verb(c, st));
        let s = o.filter(Boolean).join(' ').replace(/\s+/g, ' ').replace(/ ,/g, ',').replace(/,$/, '').trim();
        if (cn) s = s.replace(/න්නේය$/, 'න්නේ').replace(/ේ ය$/, 'ේ') + ' නම්,';
        else if (/^(yathā|yathāpi|seyyathāpi)$/.test(c.rel)) s = s.replace(/යි$/, 'න්නේ').replace(/ය$/, '') + ' යම් සේ ද,';
        else if (c.rel && nextCorr) s += ' ද,';
        return s;
    }
    const L_ce = c => [...c.open, ...c.adv, c.sub && c.sub.head, c.v].filter(Boolean).some(t => (t.enc || []).includes('ce'));

    /* ---------- ප්‍රධාන ---------- */
    const key = s => (root.Vakya ? root.Vakya.tokens(s).map(t => t.n).join(' ') : s);
    let exK = null;
    function known(text) { if (!root.Vakya) return null; exK = exK || LX.EX.map(e => [key(e[0]), e]); const k = key(text); const h = k && exK.find(x => x[0] === k); return h ? h[1] : null; }
    const sentences = t => (String(t).normalize('NFC').replace(/\{[^}]*\}|\*\*|__|\$\$|[0-9]+\.?\s*(\([0-9]+\))?/g, ' ').match(/[^.!?।॥]+[.!?।॥]*/g) || []).map(x => x.trim()).filter(x => /[\u0d80-\u0ddfa-zāīū]/i.test(x));
    async function analyze(sent) {
        await E.ready();
        const src = sent.replace(/න්?[”’"]*\s*[”’"]\s*ති(?![\u0d80-\u0dff])/g, m => (/^න්/.test(m) ? 'ං ඉති' : m.replace(/[”’"]+\s*ති$/, ' ඉති'))).replace(/([\u0d80-\u0dff])[”’"]+\s*ති(?![\u0d80-\u0dff])/g, '$1 ඉති').replace(/[“”"‘]/g, ' ').replace(/[–—]/g, ' ; ').replace(/\n+/g, ' ');
        const raw = [...src.matchAll(/([^\s,;:.!?।॥]+)\s*([,;:]?)/g)].map(m => ({ x: m[1].replace(/[’']/g, ''), p: m[2] }))
            .filter(o => /[\u0d80-\u0ddfa-zāīūṅñṭḍṇḷṃṁ]/i.test(o.x));
        const ts = [];
        for (let i = 0; i < raw.length; i++) {
            const r = /[\u0d80-\u0ddf]/.test(raw[i].x) ? E.toRoman(raw[i].x.replace(/[\u200b-\u200d]/g, '')) : raw[i].x.toLowerCase(), nx = raw[i + 1] && (/[\u0d80-\u0ddf]/.test(raw[i + 1].x) ? E.toRoman(raw[i + 1].x) : raw[i + 1].x);
            const ps = await expand(r, nx); ps.forEach((p, j) => { if (j === ps.length - 1) { p.stop = raw[i].p === ',' ? 1 : raw[i].p ? 2 : 0; } p.comma = !!raw[i].p; ts.push(p); });
        }
        for (const t of ts) await read(t);
        ts.forEach((t, i) => { if (t.w === 'karaṇīyaṃ' && [ts[i - 1], ts[i + 1]].some(x => x && /^kat/.test(x.w))) t.asN = 1; });
        // අවසාන "ඉති": උද්ධෘතය
        const quote = ts.length > 1 && ts[ts.length - 1].w === 'iti' ? ts.pop() : null;
        // "imasmiṃ sati": සත්තමී භාවලක්ඛණය
        ts.forEach((t, i) => { const p = ts[i - 1]; if (t.w === 'sati' && p && p.kind === 'nom' && p.r.some(x => x.k === 'loc')) { const g = (t.all0 || []).find(g => /^(santa|sant)$/.test(g.r.lemma)); if (g) { t.kind = 'nom'; t.gs = [g]; t.g = g; t.r = [{ k: 'loc', n: 'sg', d: '', g, s: 9 }]; p.r = p.r.filter(x => x.k === 'loc'); } } });
        if (root.Vakya && root.Vakya.words) for (const t of ts) {
            const l = t.g && t.g.r.lemma; if (!t.g || LX.get('i', t.w) || l && ['n', 'j', 'v', 'k'].some(k => LX.get(k, l)) || t.kind === 'enc' || t.g.r.pos === 'pron') continue;
            try { const b = (await root.Vakya.words([t.w])).words[0]; if (b) t.bj = b; } catch (e) { break; }
        }
        const cl = clauses(ts).map(l => { const c = parse(l); c.quo = l.quo; c.inq = l.inq; return c; }), hasRel = cl.some(c => /^(yathā|yathāpi|seyyathāpi)$/.test(c.rel)), st = { un: [], bj: [] };
        const cor = c => c && ([...c.open].some(t => COR.has(t.w)) || [c.sub, ...c.obj, ...c.kar, ...c.dat, ...c.loc].filter(Boolean).some(g => [g, ...g.gens].some(q => q.all.some(t => t.g && t.g.r.lemma === 'ta'))));
        if (!hasRel) ts.forEach(t => { if (t.w === 'evaṃ') t.thus = 1; });
        const si = cl.map((c, i) => { const x = sinhala(c, st, cor(cl[i + 1])); if (!c.quo) return x; const me = c.sub && !c.v && c.sub.head.per === '1st'; return x.replace(/\((වේ|වෙති)\)$/, '$1').replace(/ වේ$/, me ? ' වෙමි' : ' වේ').replace(/ වෙති$/, me ? ' වෙමු' : ' වෙති') + ' යැයි'; });
        const q = /\?/.test(sent), roles = [];
        cl.forEach(c => {
            const add = (r, g, x) => roles.push([g && g.rule ? g.rule[1] : r, x || PG(g), g && g.rule ? g.rule[0] : 0]), sub = g => { g.gens.forEach(q => { add('සම්බන්ධ', q); sub(q); }); g.all.forEach(t => (t.args || []).forEach(a => { if (!a.ind) { add('කර්ම', a); sub(a); } })); }, put = (r, g) => { add(r, g); sub(g); };
            c.voc.forEach(t => roles.push(['ආලපන', P1(t), 283])); if (c.sub) { roles.push(['කර්තෘ (උක්ත)', PG(c.sub), 283]); sub(c.sub); }
            c.kar.forEach(g => put('කරණ', g)); c.abl.forEach(g => put('අවධි', g)); c.dat.forEach(g => put('සම්ප්‍රදාන', g)); c.obj.forEach(g => put('කර්ම', g)); c.loc.forEach(g => put('ආධාර', g)); (c.cond || []).forEach(g => add('භාවලක්ෂණ', g));
            c.adv.filter(t => t.gov).forEach(t => roles.push([t.gov.rule[1], P1(t), t.gov.rule[0]]));
            [...c.abs, ...(c.inf || [])].forEach(a => { a.a.forEach(g => { if (!g.ind) put('කර්ම', g); }); roles.push([a.t.kind === 'inf' ? 'තුමර්ථ ක්‍රියා' : 'පූර්ව ක්‍රියා', [...a.a.map(PG), P1(a.t)].join(' '), 0]); });
            if (c.pred) { roles.push([isNoun(c.pred.head) ? 'ආඛ්‍යාත පූරණ' : 'ආඛ්‍යාතය (කිතක)', PG(c.pred), 0]); sub(c.pred); } if (c.v) add('ආඛ්‍යාත', null, P1(c.v));
        });
        const all = si.map((x, i) => (cl[i].quo ? x : i < si.length - 1 && !/,$/.test(x) ? x + (cl[i].inq || /(ද|හෝ)$/.test(x) ? ',' : '.') : x)).join(' ').replace(/\s+/g, ' ').trim();
        return { text: sent, split: ts.some(t => t.split) ? ts.map(t => S(t.w)).join(' ') : '', anvaya: cl.map(c => pali(c) + (c.quo ? ' [' + P1(c.quo) + ']' : '')).join(' | ') + (quote ? ' [ඉති]' : ''), si: all ? all.replace(/,$/, '') + (quote ? ' යැයි' : '') + (q ? '?' : '.') : '', roles, unsure: [...new Set(st.un)], bjt: [...new Set(st.bj)], supp: cl.some(c => c.supp || c.be), _c: cl };
    }
    async function translate(text) {
        const k = known(text); if (k) return [{ text, known: k }];
        const out = []; for (const s of sentences(text).slice(0, 25)) { const e = known(s); try { out.push(e ? { text: s, known: e } : await analyze(s)); } catch (err) { console.error(err); out.push({ text: s, error: 1 }); } }
        return out;
    }
    root.Anvaya = { translate, analyze, sentences, known };
})(typeof window !== 'undefined' ? window : globalThis);
