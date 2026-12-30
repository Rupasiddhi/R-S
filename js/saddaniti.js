/* සද්දනීති සම්පූර්ණ පාඨය (පදමාලා + ධාතුමාලා): ධාතු, ඒවායේ අර්ථ හා ග්‍රන්ථය පුරා පදයක් එන තැන්.
   දත්ත: data/13_saddaniti/text.bin (tools/build_saddaniti.py) — © Vipassana Research Institute, වාණිජ නොවන භාවිතයට. */
(function (root) {
    'use strict';
    let load = null, D = null, wait = null, byRoot = null;
    // ධාතු අර්ථවල සිංහල තේරුම් — මේ ඇප් එකට සකස් කළ ඒවාය; පාළි අර්ථ පදය සැමවිටම සමඟ දක්වයි
    const SI = {};
    `gatiyaṃ gatimhi gamane gatyatthā gatyattā=යාම, ගමන්; hiṃsāyaṃ hiṃsatthā=හිංසා කිරීම; sadde=ශබ්ද කිරීම; bandhane=බැඳීම; dittiyaṃ=දිලිසීම; bhāsāyaṃ bhāsane kathane=කීම, කතා කිරීම; saṅghāte=එක් රැස් වීම; chedane=සිඳීම, කැපීම; abyattasadde=අපැහැදිලි ශබ්දය; khaye=ගෙවී යාම; koṭille=ඇද වීම; viyattiyaṃ vācāyaṃ=පැහැදිලි වචන කීම; icchāyaṃ=කැමති වීම; peraṇe=පෙළඹවීම, මෙහෙයවීම; sinehane=ස්නේහය, තෙත් බව; pālane rakkhaṇe=පාලනය, රැකීම; anādare=අනාදර කිරීම; saṃvaraṇe varaṇe=වැසීම, ආවරණය; pāke=පිසීම; secane=ඉසීම, තෙත් කිරීම; uggame=උඩට නැඟීම; kampane=කම්පා වීම; cāge=අත්හැරීම; dāhe=දැවීම; dāne=දීම; dhāraṇe=දැරීම; adane bhakkhaṇe=කෑම, අනුභවය; assādane=රස විඳීම; pūjāyaṃ=පූජා කිරීම; hasane hāse=සිනාසීම; bhassane=ගිලිහී වැටීම; ādāne gahaṇe=ගැනීම; yācane yācanāyaṃ=ඉල්ලීම; theyye theyyakaraṇe=සොරකම; paṭighāte=වැළැක්වීම, ගැටීම; sosane=වියළීම; silāghāyaṃ=ප්‍රශංසා කිරීම; pūraṇe=පිරවීම; khepe=දැමීම; addane=පෙළීම; bhaye=බිය වීම; dassane=දැකීම; sāmatthiye=සමත් බව; saṅkocane=හැකිළීම; uñche=අහුලා ගැනීම; veṭhane=වෙළීම; tāḷane=තැළීම, ගැසීම; ñāṇe=දැනීම; vitthāre=විහිදීම; nisāne=මුවහත් කිරීම; lābhe=ලැබීම; acchādane=වැසීම, හැඳීම; adassane=නොපෙනී යාම; tantasantāne=නූල් විවීම; posane=පෝෂණය; āvaraṇe=ආවරණය; calane=සෙලවීම; kicchajīvane=දුකසේ ජීවත් වීම; nivāse=වාසය කිරීම; byāpane=පැතිරීම; soke=ශෝක කිරීම; apanayane=ඉවත් කිරීම; thutiyaṃ=ස්තුති කිරීම; tanukaraṇe=තුනී කිරීම; byathane=පීඩා වීම; sevāyaṃ=සේවනය; cintāyaṃ=සිතීම; sambandhe=සම්බන්ධ වීම; ummāde=උමතු වීම; paribhāsane=බැණීම, තර්ජනය; pesane=යැවීම; gatinivattiyaṃ=ගමන නැවතීම, සිටීම; gatipaṭighāte=ගමන වැළැක්වීම; hāvakaraṇe=ලීලා පෙන්වීම; kope=කෝප වීම; rujāyaṃ=රිදීම; pīṇane=පිනවීම; vilekhane=ඇඳීම, සෑරීම; daṃsane=දෂ්ට කිරීම; pāne=පානය; alaṅkāre=අලංකාර කිරීම; bodhane=අවබෝධය; pāṇane=ප්‍රාණ ගැනීම, ජීවත් වීම; ganthe=ගෙතීම; vuddhiyaṃ vaḍḍhane=වැඩීම; roge=රෝගය; vidāraṇe=පැළීම; samādhimhi=සමාධිය; savane=ඇසීම; buddhiyaṃ=දැනීම; payatane=උත්සාහ කිරීම; vitakke=විතර්කය; māne=මානය; soceyye=පිරිසිදු බව; parimāṇe=මැනීම; nāsane=විනාශ කිරීම; sajjane=ඇලීම; kuṭilagatiyaṃ=ඇදව යාම; ajjhayane=හැදෑරීම; saṅkāyaṃ=සැක කිරීම; lakkhaṇe=ලකුණු කිරීම; cumbane=සිපගැනීම; vajjane=වැළකීම; ketave=වංචාව; katthane=වර්ණනා කිරීම; cavane=චුත වීම; pipāsāyaṃ=පිපාසය; yuddhe=යුද්ධය; saṅge=ඇලීම; rāge=රාගය, පැහැ ගැන්වීම; saṃsuddhiyaṃ suddhiyaṃ=පිරිසිදු වීම; vijjhane vedhane=විදීම; ussagge=අත්හැරීම; vikasane=පිපීම; bharaṇe=දැරීම, පෝෂණය; made=මත් වීම; addabhāve=තෙත් බව; viloḷane=කැළඹීම; kucchite sadde=නින්දිත ශබ්දය; kucchāyaṃ=නින්දා කිරීම; abhivādanathutīsu=වැඳීම හා ස්තුතිය; paggharaṇe=වෑස්සීම; mocane muccane=මිදීම; pasavane=ප්‍රසූත කිරීම; maddane=මැඩීම; sattāyaṃ=පැවැත්ම, වීම; karaṇe=කිරීම; haraṇe=ගෙන යාම; vacane=කීම; jaye=ජය ගැනීම; sodhane=පිරිසිදු කිරීම; pāpuṇane=පැමිණීම; pātubhāve=පහළ වීම; janane=ඉපදීම; maraṇe pāṇacāge=මරණය; sayane=නිදීම; upavesane=හිඳීම; sahane=ඉවසීම; tose tuṭṭhiyaṃ=සතුට; vamane=වමනය; bhojane=අනුභව කිරීම; ghāte=නැසීම; lekhane=ලිවීම; byāpane=පැතිරීම; saṃvibhāge vibhāge vibhajane=බෙදීම; ruciyaṃ rocane=රුචි වීම; vinaye=හික්මවීම; avagamane=අවබෝධය; ñāṇasmiṃ=දැනීම; kīḷāyaṃ=ක්‍රීඩා කිරීම; upadhāraṇe=රඳවා ගැනීම; santiyaṃ upasame=සන්සිඳීම; vissāse=විශ්වාසය; passane=දැකීම; khamāyaṃ=ඉවසීම; pavattiyaṃ=පැවැත්ම; vattane=පැවැත්ම; vāse=වාසය; phassane phusane=ස්පර්ශය; pabbajane=පිටත් වීම; pucchāyaṃ pucchane=විමසීම; palāyane=පලා යාම; patane=වැටීම; taraṇe=තරණය කිරීම; āroha​ṇe=නැඟීම; samādhāne=සමාධානය; vināse=විනාශය`
        .replace(/\u200b/g, '').split(';').forEach(x => { const [k, v] = x.split('='); const kk = k.trim(); (/^(viyattiyaṃ vācāyaṃ|kucchite sadde)$/.test(kk) ? [kk] : kk.split(' ')).forEach(w => { SI[w] = v.trim(); }); });
    const GANA = ['', 'භූවාදි', 'රුධාදි', 'දිවාදි', 'ස්වාදි', 'කියාදි', 'ගහාදි', 'තනාදි', 'චුරාදි'];
    async function ready() {
        if (D) return D;
        if (!wait) { wait = (async () => {
            const buf = await load('text.bin'), u = new Uint8Array(buf);
            const t = u[0] === 0x1f && u[1] === 0x8b ? await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(buf);
            D = JSON.parse(t); byRoot = new Map();
            D.d.forEach((e, i) => e[0].forEach(r => { if (!byRoot.has(r)) byRoot.set(r, []); if (!byRoot.get(r).includes(i)) byRoot.get(r).push(i); }));
            return D;
        })(); wait.catch(() => { wait = null; }); }
        return wait;
    }
    const para = i => { const p = D.p[i]; return { i, book: p[0] ? 'සද්දනීති ධාතුමාලා' : 'සද්දනීති පදමාලා', verse: /^gatha/.test(p[1]), page: p[2], head: D.h[p[3]], text: p[4] }; };
    const entry = i => { const e = D.d[i], ws = e[1].split(' '); return { roots: e[0], artha: e[1], si: SI[e[1]] || (ws.length > 1 && ws.every(w => SI[w] || w === 'ca') ? ws.filter(w => SI[w]).map(w => SI[w]).join('; ') : ''), gana: e[2], ganaName: GANA[e[2]], at: e[3], n: e[4] }; };
    /* ධාතුවක ප්‍රවිෂ්ට. names: ධාතු පාඨ නාමය (gamu); bare: අන්ත ස්වරය රහිත රූපය (gam) — නාමය හමු නොවුණොත් පමණි */
    function dhatu(names, bare) {
        let ids = [...new Set([].concat(...names.filter(Boolean).map(n => byRoot.get(n) || [])))];
        if (!ids.length && bare) ids = [...new Set([].concat(...(/[aāiīuūeo]$/.test(bare) ? [bare] : [bare + 'a', bare + 'u', bare + 'i']).map(n => byRoot.get(n) || [])))];
        return ids.map(entry);
    }
    // ග්‍රන්ථය පුරා පදය (හෝ "…සද්ද") එන ඡේද: තද අකුරින් / "සද්දො" ලෙස විවරණය කළ තැන් මුලින්
    function mentions(words) {
        const ws = [...new Set(words)].filter(w => w && w.length > 1); if (!ws.length) return [];
        const alt = ws.sort((a, b) => b.length - a.length).join('|'), L = 'a-zāīūṅñṭḍṇḷṃ';
        const re = new RegExp(`(?<![${L}])(?:${alt})(?:sadd[${L}]*|dhāt[${L}]*|n?ti)?(?![${L}])`, 'g'), bold = new RegExp(`\\*\\*(?:${alt})(?:\\*\\*|sadd|dhāt)`), sadd = new RegExp(`(?<![${L}])(?:${alt})\\*{0,2}-?(?:sadd|dhāt)`);
        const out = [];
        D.p.forEach((p, i) => { const raw = p[4].toLowerCase(), t = raw.replace(/\*\*/g, ''), m = t.match(re); if (m) out.push([(sadd.test(raw) ? 4 : 0) + (bold.test(raw) ? 3 : 0) + Math.min(2, m.length * 0.5), i]); });
        return out.sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[1]);
    }
    root.Saddaniti = { ready, SI, dhatu, mentions, para, isRoot: w => !!byRoot && byRoot.has(w), GANA, setLoader(f) { load = f; } };
})(typeof window !== 'undefined' ? window : globalThis);
