// AI පණිවිඩය: පාඨයේ වර්ගය, එයටම අදාළ අට්ඨකථා / ටීකා, පද හා ධාතු අර්ථ, DPD අර්ථ නොයැවීම, ප්‍රමාණ සීමා. ධාවනය: node tests/ai-message.test.js
'use strict';
const assert = require('assert'), T = require('../api/_lib/translate.js');
(async () => {
    const X = await T.engine(), { M, AT, E, V } = X, meta = await AT.ready();
    // ග්‍රන්ථ සබඳතා: අට්ඨකථාව 'a', ටීකාව 't'; නිකාය ග්‍රන්ථවල නමද සමානයි
    const name = i => meta.books[i][1].replace(/ (අට්ඨකථා|ටීකා|අභිනවටීකා).*$/, '').trim(); let links = 0;
    meta.books.forEach(([l], i) => { for (const t of AT.books.tika(i)) { links++; assert(l === 'a' && meta.books[t][0] === 't', i + '→' + t); if (i < 30) assert.strictEqual(name(i), name(t)); } for (const f of AT.books.text(i)) { assert.strictEqual(l, 'a', f); assert(AT.books.ofText(f + '-2').includes(i)); } });
    await V.ready(); assert(links > 40);
    const get = (m, k) => (m.match(new RegExp(`<${k}>\\n([\\s\\S]*?)\\n</${k}>`)) || [])[1] || '';
    const build = async (q, lim) => { const p = await M.search(q); for (const x of p) x.at = await M.atSearch(x.text); const m = await M.message(q, p, '', null, lim); assert(!/undefined|\[object|NaN|\[\]/.test(m), m.match(/.{40}(undefined|\[object|NaN|\[\]).{40}/)); assert(!/DPD/.test(m)); assert.strictEqual(get(m, 'pali_text'), q); return m; };
    const own = m => get(m, 'commentary').split('### එම පදම')[0];
    const [mula, att, kn, tik, other] = await Promise.all([
        'එකායනො අයං, භික්ඛවෙ, මග්ගො සත්තානං විසුද්ධියා, සොකපරිදෙවානං සමතික්කමාය, දුක්ඛදොමනස්සානං අත්ථඞ්ගමාය',
        'තත්ථ එකායනො අයං, භික්ඛවෙ, මග්ගොති එත්ථ එකමග්ගො අයං, භික්ඛවෙ, මග්ගො, න ද්විධා පථභූතොති එවමත්ථො දට්ඨබ්බො.',
        'තත්ථ අසෙවනාති අභජනා අපයිරුපාසනා. බාලානන්ති බලන්ති අස්සසන්තීති බාලා, අස්සසිතපස්සසිතමත්තෙන ජීවන්ති, න පඤ්ඤාජීවිතෙනාති අධිප්පායො.',
        'Ettāvatā ca brahmajālassa sādhāraṇato bāhiranidānaṃ dassetvā idāni abbhantaranidānaṃ saṃvaṇṇetuṃ tattha evantiādi vuttaṃ.',
        'පුරිසො අජ්ජ නගරං ගන්ත්වා ඔදනං පචති'].map(q => build(q)));
    // පෙළ → එහි අට්ඨකථාව හා ඒ අට්ඨකථාවේ ටීකාව
    assert(/^පෙළ .*මහාසතිපට්ඨානසුත්තං/.test(get(mula, 'source_location'))); assert(/\[අට්ඨකථාව: දීඝනිකාය මහාවග්ග අට්ඨකථා/.test(own(mula)) && /\[ඒ අට්ඨකථාවේ ටීකාව: දීඝනිකාය මහාවග්ග ටීකා/.test(own(mula))); assert(get(mula, 'buddha_jayanti_translation'));
    // පෙළෙහි තැන් කිහිපයක එන ගාථාව: ඒ සියල්ලේම අට්ඨකථා
    const tw = await build('උදකඤ්හි නයන්ති නෙත්තිකා, උසුකාරා නමයන්ති තෙජනං; දාරුං නමයන්ති තච්ඡකා, අත්තානං දමයන්ති පණ්ඩිතා'); for (const x of ['මජ්ඣිමනිකාය මජ්ඣිමපණ්ණාස අට්ඨකථා', 'ධම්මපද අට්ඨකථා', 'ථෙරගාථා අට්ඨකථා']) assert(own(tw).includes('[අට්ඨකථාව: ' + x), x); assert(/මෙහිද එයි:.*ධම්මපදපාළි/.test(get(tw, 'source_location')));
    // අට්ඨකථාව → එහි ටීකාව හා විවරණය වන පෙළ (ජයන්ති පරිවර්තනය සමඟ)
    assert(/^අට්ඨකථා: දීඝනිකාය මහාවග්ග/.test(get(att, 'source_location'))); assert(/\[මේ අට්ඨකථාවේ ටීකාව: දීඝනිකාය මහාවග්ග ටීකා[^\]]*\]\nඑකායනොති/.test(own(att)), own(att).slice(0, 400)); assert(/මහාසතිපට්ඨානසුත්තං\]\n.*එකායනො අයං[\s\S]*\n→ /.test(get(att, 'explained_text')));
    // ටීකාවක් නැති අට්ඨකථාවක්: ඒ බව කියයි; "…ති" පදවලටද අර්ථ
    assert(/ටීකාවක් ඇප් එකේ නැත/.test(get(kn, 'source_location')) && /අසෙවනා ච බාලානං/.test(get(kn, 'explained_text'))); const wa = get(kn, 'automatic_word_analysis'); assert(/අසෙවනාති \(asevanāti\): sandhi[^\n]*\n  · අසෙවනා = [^\n]*නොසෙවීම/.test(wa) && /  · බාලානං = [^\n]*අඥානයන්ගේ/.test(wa) && /අභජනා[^\n]*හමු නොවීය/.test(wa));
    // ටීකාව → එය විවරණය කරන අට්ඨකථාව
    assert(/^ටීකා: දීඝනිකාය සීලක්ඛන්ධවග්ග ටීකා/.test(get(tik, 'source_location')) && /\[මේ ටීකාව විවරණය කරන අට්ඨකථාව: දීඝනිකාය සීලක්ඛන්ධවග්ග අට්ඨකථා[^\]]*\]\nතත්ථ එවන්ති/.test(own(tik)));
    // පද විග්‍රහය: සන්ධිය බෙදීම, නිවැරදි ධාතුව, සර්වනාමය / සමාස කොටස තෝරා ගැනීම, නිපාතවලට දුර විවරණ නොගැනීම
    const wt = m => get(m, 'automatic_word_analysis'), row = (m, w) => wt(m).split('\n').find(l => l.trim().replace('· ', '').startsWith(w + ' ')) || '';
    assert(/එවං \+|evaṃ \+ attho/.test(row(att, 'එවමත්ථො')) && /අර්ථය/.test(row(att, 'අත්ථො')) && /ādi \[/.test(row(tik, 'තිආදි')) && !/හමු නොවීය/.test(row(att, 'එවමත්ථො') + row(tik, 'තිආදි')));
    assert(/√වච[^\n]*වුත්තං/.test(get(tik, 'root_meanings')) && !/√වප/.test(tik) && /patha \[masc\]/.test(row(att, 'පථ')) && !/√පා /.test(att) && !/පරෙ/.test(row(att, 'පථ')));
    assert(!/විභඞ්ගෙ/.test(row(att, 'තත්ථ')) && !/aya \[/.test(row(att, 'අයං')) && /මේ පාඨයේම විවරණය: නිපාතපදං/.test(row(tik, 'එවං')));
    const vs = await build('අසෙවනා ච බාලානං, පණ්ඩිතානඤ්ච සෙවනා; පූජා ච පූජනීයානං, එතං මඞ්ගලමුත්තමං'); assert(/මේ පාඨයේම විවරණය: අභජනා අපයිරුපාසනා/.test(row(vs, 'අසෙවනා')) && !/ආගමනය/.test(row(vs, 'එතං')));
    // සෑම පදයකම බෙදීම හා ධාතුව (අර්ථය හමු වුවද)
    assert(/බෙදීම: එක \+ අයන \|.*සිංහල ශබ්දකෝෂ/.test(row(att, 'එකායනො')) && /බෙදීම: √වච[^|]* \+ ත( |$)/.test(row(tik, 'වුත්තං')) && /බෙදීම: √පථ \+ අ/.test(row(att, 'පථ')) && /බෙදීම: √භූ \+ ත/.test(row(att, 'භූතො')));
    // නිර්වචනයක ක්‍රියාව: බලන්ති = බලං + ඉති හෝ √බල + අන්ති; නිර්වචනයක් නොවන තැන හෝ ධාතුවක් නැති විට ක්‍රියාවක් යෝජනා නොකරයි
    const nv = await build('බාලානන්ති බලන්ති අස්සසන්තීති බාලා. තත්ථ සුඛන්ති අත්ථො, ධම්මන්ති වදන්තීති'); assert(/balaṃ \+ iti[^\n]*or verb: √බල \+ අන්ති[^\n]*පාණනෙ/.test(row(nv, 'බලන්ති')), row(nv, 'බලන්ති')); assert(!/or verb/.test(row(nv, 'සුඛන්ති') + row(nv, 'ධම්මන්ති')));
    // දිග සමාස: කෘදන්ත කොටස්, ශබ්දකෝෂයේ නැති කෘදන්තය එහි ක්‍රියාවෙන්, “…මත්ත”; “අස්ස + අසි + තපස්ස” වැනි කොටස් නොවේ
    assert(/assasita \+ passasita \+ mattena/.test(row(kn, 'අස්සසිතපස්සසිතමත්තෙන')) && !/කඩුව|· තපස්ස/.test(wt(kn)), row(kn, 'අස්සසිතපස්සසිතමත්තෙන')); assert(/අස්සසති ක්‍රියාවෙන්.*ආශ්වාස/.test(row(kn, 'අස්සසිත')) && /පස්සසති: /.test(row(kn, 'පස්සසිත')) && /පමණ, මාත්‍රය/.test(row(kn, 'මත්තෙන')) && /paññā \+ jīvitena \+ iti/.test(row(kn, 'පඤ්ඤාජීවිතෙනාති')));
    // ග්‍රන්ථවල නැති වාක්‍යයක්: වර්ගයක් හෝ විවරණයක් නිර්මාණය නොකරයි; ධාතු අර්ථ පමණි
    assert(!get(other, 'source_location') && !own(other)); assert(/√පච[^\n]*පාකෙ = පිසීම \[/.test(get(other, 'root_meanings')) && /√ගමු/.test(get(other, 'root_meanings')));
    // කෙටි කළ විට පාඨයටම අදාළ විවරණ ඉතිරි වේ
    const s = await build('එකායනො අයං, භික්ඛවෙ, මග්ගො සත්තානං විසුද්ධියා, සොකපරිදෙවානං සමතික්කමාය, දුක්ඛදොමනස්සානං අත්ථඞ්ගමාය', { dict: 0, other: 0, roots: 0, bj: 3000, at: 4000, n: 6 });
    assert(s.length < mula.length * 0.75 && own(s) && !/සිංහල ශබ්දකෝෂ|### එම පදම/.test(s) && !get(s, 'root_meanings'), s.length + '/' + mula.length);
    // සිංහල විභක්ති රූප (සිංහල ශබ්දාවලිය 1883): පොතේ රූපම, නව අක්ෂර වින්‍යාසය, ශුද්ධිපත්‍රය, අනුමාන නොකිරීම
    const N = require('../js/nama.js'); N.setLoader(async f => require('fs').readFileSync(require('path').join(__dirname, '../data/26_sinhala_nama', f))); const nf = async (w, k, n) => { const e = await N.find(w); return e && e.c[k][n]; };
    assert((await N.ready()).P.length >= 100); assert.deepStrictEqual(await nf('මොනරා', 'nom', 1), ['මොනරු']); assert.deepStrictEqual(await nf('අශ්වයා', 'acc', 1), ['අශ්වයන්', 'අශ්වයින්']); assert.deepStrictEqual(await nf('පණ්ඩිතයා', 'dat', 1), ['පණ්ඩිතයන්ට', 'පණ්ඩිතයින්ට']); assert.deepStrictEqual(await nf('ශරීරය', 'instr', 0), ['ශරීරයෙන්']); assert.deepStrictEqual(await nf('ගාථාව', 'loc', 1), ['ගාථාවල']);
    assert.deepStrictEqual(await nf('හේතුව', 'abl', 0), ['හේතුවෙන්']); assert.deepStrictEqual(await nf('භාර්යාව', 'acc', 1), ['භාර්යාවන්']); assert.deepStrictEqual(await nf('අලියා', 'dat', 1), ['අලින්ට']); assert.strictEqual(await N.find('මාර්ගයා'), null);
    for (const p of (await N.ready()).P) for (const [k, v] of Object.entries(p.c)) assert(v[0].length && v.flat().every(f => /^[\u0d80-\u0dff\u200d ]+$/.test(f)), p.n + ' ' + k + ' ' + JSON.stringify(v));
    assert(/සිංහල විභක්ති රූප: බාලයන්ට[^|]*\(dat pl\), බාලයන්ගේ/.test(row(vs, 'බාලානං')) && /පණ්ඩිතයන්ට/.test(row(vs, 'පණ්ඩිතානං')) && !/සිංහල විභක්ති රූප/.test(s));
    // උපදෙස්: සම්පූර්ණ විග්‍රහයේ සන්නය, වගුව හා අන්වය එකම පිළිවෙළට; වාක්‍යය අරඹන පද මුලින්ම (rs_translate full / both)
    const [full, both] = await Promise.all(['full', 'both'].map(want => T.translate({ text: 'ඉමස්ස පනත්ථස්ස පකාසනත්ථං ඉමස්මිං ඨානෙ මහාඅට්ඨකථායං ද්වාරකථා කථිතා. තත්ථ තීණි කම්මානි, තීණි කම්මද්වාරානි', want }))), O = '[ඉමස්ස පන අත්ථස්ස පකාසනත්ථං] [ඉමස්මිං ඨානෙ] [මහාඅට්ඨකථායං] [ද්වාරකථා] [කථිතා (හොති)]';
    for (const x of [full, both]) assert(x.text.includes(O) && !/in anvaya order:/.test(x.text)); assert(/in the order of the සන්නය: phrases/.test(full.text) && !/This replaces "# Answer format"/.test(full.text) && /This replaces "# Answer format"/.test(both.text));
    assert.strictEqual(full.text.split('# Text and reference material')[1], both.text.split('# Text and reference material')[1]);      // දෙකටම එකම මූලාශ්‍ර
    // Claude සබැඳිය: කෙටි පාඨ සිංහලෙන්ම; දිගු පාඨ රෝම අකුරින්; අකුරක් වෙනස් වේ නම් හෝ ඉතා දිගු නම් අලවන්න
    { const M2 = (await T.engine()).M, q = 'බුද්ධං සරණං ගච්ඡාමි', G = 'https://chatgpt.com/', f = t => '@Rupasiddhi ' + t, a = M2.claudeLink(f(q), f, q, G, 4000), l = Array(40).fill(q).join(' '), b = M2.claudeLink(f(l), f, l, G, 4000), x = Array(400).fill(q).join(' '), c = M2.claudeLink(f(x), f, x, G, 4000); assert(a.url.startsWith(G + '?q=%40Rupasiddhi') && !a.paste && new URL(a.url).searchParams.get('q') === f(q)); assert(!b.paste && b.url.length <= 4000 && /buddhaṃ saraṇaṃ/.test(new URL(b.url).searchParams.get('q'))); assert(c.paste && c.url === G); }
    const Y = await T.engine(), CL = (q, n = 1) => { const t = Array(n).fill(q).join(' '); return [t, Y.M.claudeLink('උපදෙස ' + t, r => 'Ask ' + r, t)]; }, asked = u => new URL(u).searchParams.get('q'), P1 = 'අසෙවනා ච බාලානං, පණ්ඩිතානඤ්ච සෙවනා;\nබ්‍රාහ්මණො දළ්හං ව්‍යඤ්ජනං.';
    const [q1, l1] = CL(P1), [q2, l2] = CL(P1, 20), [, l3] = CL(P1, 200), [, l4] = CL(P1 + ' භියෙ\u0dd9\u200d්‍යා', 20), [, l5] = CL(P1 + ' word', 20);
    assert.strictEqual(asked(l1.url), 'උපදෙස ' + q1); assert(!l1.paste && !l2.paste && l2.url.length <= 7000 && /^Ask asevanā ca/.test(asked(l2.url))); assert.strictEqual(T.sinhalaText(Y.E, asked(l2.url).slice(4)), q2);
    for (const l of [l3, l4, l5]) assert(l.paste && l.url === 'https://claude.ai/new');
    // මෙවලම්: රෝම අකුරින් දුන්නත් ප්‍රතිඵලය අකුරක්වත් වෙනස් නොවේ; පාළි නොවන අකුරු ඇති පාඨ එලෙසම
    for (const f of [t => T.translate({ text: t, want: 'both' }), t => require('../api/_lib/gatha.js').gatha({ text: t })]) { const v = 'අසෙවනා ච බාලානං, පණ්ඩිතානඤ්ච සෙවනා;\nපූජා ච පූජනීයානං, එතං මඞ්ගලමුත්තමං.', a = await f(v), b = await f(Y.E.toRoman(v).replace('asev', 'Asev')); assert.strictEqual(b.text, a.text); }
    assert.strictEqual(T.sinhalaText(Y.E, 'dhamma for wisdom'), 'dhamma for wisdom');
    console.log('ai-message: OK', links, [mula, att, kn, tik, other, s].map(x => x.length).join(' '));
})().catch(e => { console.error(e); process.exit(1); });
