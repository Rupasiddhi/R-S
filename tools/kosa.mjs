// මහා කෝෂයේ විධාන මෙවලම: පදයක හෝ ධාතුවක අර්ථ සියලු මූලාශ්‍රවලින්, විශ්වාසනීය පිළිවෙළට (DPD අවසානයට).
//   node tools/kosa.mjs මිච්ඡාසති [තවත් පද…]      node tools/kosa.mjs --dhatu පච      node tools/kosa.mjs --text "පාළි වාක්‍යය"
import { createRequire } from 'module';
const req = createRequire(import.meta.url), T = req('../api/_lib/translate.js'), a = process.argv.slice(2), text = r => r.error || r.text;
if (!a.length) { console.log('node tools/kosa.mjs <පදය…> | --dhatu <ධාතුව…> | --text "<පාළි පෙළ>"'); process.exit(1); }
if (a[0] === '--dhatu') { const { dhatu } = req('../api/_lib/dhatu.js'); for (const w of a.slice(1)) console.log(text(await dhatu({ word: w })) + '\n'); }
else if (a[0] === '--text') console.log(text(await T.translate({ text: a.slice(1).join(' '), want: 'translation' })));
else {
    const { nirutti } = req('../api/_lib/pothgula.js'), { E, PS } = await T.engine(); await PS.ready();
    for (const x of a) {
        console.log(text(await nirutti({ word: x }))); const r = await E.analyze(E.toRoman(x).toLowerCase()), gs = r.analyses.slice(0, 4);
        const d = PS.find([E.toRoman(x).toLowerCase(), ...gs.flatMap(g => [g.r.lemma, E.basicForm(g)])]); if (d.length) console.log('\n## මුද්‍රිත ශබ්දකෝෂ\n' + d.map(e => `- **${e.head}**: ${PS.units(e.html).join(', ')} (${e.src.name})`).join('\n'));
        if (E.dpdMeanings && gs.length) console.log('\n## DPD (අවසානයට; නිරවද්‍යතාව අඩුයි)\n' + gs.map(g => `- ${E.toSinhala(g.r.lemma)} [${g.r.pos}]: ${g.senses.slice(0, 4).map(s => s.en).join('; ')}`).join('\n') + '\n');
    }
}
