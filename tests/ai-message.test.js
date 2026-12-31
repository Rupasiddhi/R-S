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
    // ග්‍රන්ථවල නැති වාක්‍යයක්: වර්ගයක් හෝ විවරණයක් නිර්මාණය නොකරයි; ධාතු අර්ථ පමණි
    assert(!get(other, 'source_location') && !own(other)); assert(/√පච[^\n]*පාකෙ = පිසීම \[/.test(get(other, 'root_meanings')) && /√ගමු/.test(get(other, 'root_meanings')));
    // කෙටි කළ විට පාඨයටම අදාළ විවරණ ඉතිරි වේ
    const s = await build('එකායනො අයං, භික්ඛවෙ, මග්ගො සත්තානං විසුද්ධියා, සොකපරිදෙවානං සමතික්කමාය, දුක්ඛදොමනස්සානං අත්ථඞ්ගමාය', { dict: 0, other: 0, roots: 0, bj: 3000, at: 4000, n: 6 });
    assert(s.length < mula.length * 0.75 && own(s) && !/සිංහල ශබ්දකෝෂ|### එම පදම/.test(s) && !get(s, 'root_meanings'), s.length + '/' + mula.length);
    console.log('ai-message: OK', links, [mula, att, kn, tik, other, s].map(x => x.length).join(' '));
})().catch(e => { console.error(e); process.exit(1); });
