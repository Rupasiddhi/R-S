// මහා කෝෂය: ගොනු දෙක, සෙවීම, වාක්‍ය ඛණ්ඩ, ධාතු, පරිවර්තන පණිවිඩය. ධාවනය: node tests/maha-kosa.test.js
const assert = require('assert'), T = require('../api/_lib/translate.js'), { dhatu } = require('../api/_lib/dhatu.js'), { nirutti } = require('../api/_lib/pothgula.js');
(async () => {
    const { MK, E } = await T.engine(), D = await MK.ready();
    assert(D.rows.length > 20000); D.rows.forEach(e => assert(e.pali && e.si && D.src[e.s] && !/\*\*|<[a-z]/.test(e.si), JSON.stringify(e)));
    const f = await MK.find('bhikkhū', ['bhikkhu']); assert(f[0].same && f.some(x => /භික්ෂූහු/.test(x.si)) && f.some(x => !x.same));
    assert((await MK.find('constructor', ['toString'])).length === 0);
    const e = D.rows.find(x => x.key && x.s === 'වි'); assert((await MK.phrases('අථ ඛො ' + e.pali + ' ච')).some(x => x.pali === e.pali)); assert.strictEqual((await MK.phrases('qq')).length, 0);
    const g = await MK.dhatu(['gamu']); assert(g.length > 3 && g.every(x => x.bare === 'gam') && g.some(x => /යාම/.test(x.si))); assert((await MK.dhatu(['පච'])).some(x => /පිසීම/.test(x.si)));
    const t = (await dhatu({ word: 'පච' })).text; assert(/පාකෙ — පිසීම/.test(t) && /සද්දසින්ධු/.test(t));
    const n = (await nirutti({ word: 'භික්ඛූ' })).text, i = n.indexOf('අට්ඨකථා හා ටීකා'), j = n.indexOf('මහා කෝෂය'); assert(j > i && j > 0);
    const m = (await T.translate({ text: 'මිච්ඡාසති පහීයති.', want: 'translation' })).text, a = m.slice(m.indexOf('<automatic_word_analysis>')); assert(a.indexOf('අටුවා-ටීකා විවරණ') > 0 && a.indexOf('අටුවා-ටීකා විවරණ') < (E.dpdMeanings ? a.indexOf('DPD: ') : Infinity)); if (!E.dpdMeanings) assert(!a.includes('DPD: '));
    assert(require('../vercel.json').functions['api/*.js'].includeFiles.length <= 256, 'vercel.json includeFiles: අකුරු 256ට වැඩි නම් Vercel පළ කිරීම අසාර්ථක වේ');
    console.log('maha-kosa: OK', D.rows.length);
})().catch(e => { console.error(e); process.exit(1); });
