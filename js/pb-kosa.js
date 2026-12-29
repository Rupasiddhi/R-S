/* පාලි භාෂාවතරණය II – අභ්‍යාස අඩවියේ වචනමාලාව: පද 4,100ක පමණ අර්ථ, සමාස / කිතක / ආඛ්‍යාත / තද්ධිත විස්තර.
   දත්ත: data/20_pb_kosa/words.json (tools/build_pb_kosa.js). සාධන පෙන්වන්නේ රූපසිද්ධියේ සාධනයක් නැති පදවලට පමණි. */
(function (root) {
    'use strict';
    let load = null, D = null, wait = null;
    const has = k => Object.prototype.hasOwnProperty.call(D, k);
    const KIND = { s: 'සමාස', k: 'කිතක', a: 'ආඛ්‍යාත', t: 'තද්ධිත', u: 'උපසර්ග යෝග' };
    // පද වර්ගයට ගැළපෙන ප්‍රවිෂ්ට: DPD pos → අඩවියේ සංකේත
    const POS = { masc: /^(පු|සං|සත්)/, nt: /^න$/, fem: /^ඉ$/, adj: /^(විශේ|තු)/, pp: /^(අකෘ|විශේ)/, pr: /^වකා/, aor: /^අතී/, abs: /^(පූ|සං\.පූ|අව්)/, inf: /^අව්/, ptp: /^(කි|විශේ)/, prp: /^මික්/, ind: /^(නි|අව්|උප)/ };
    function ready() { if (!wait) { wait = Promise.resolve(load('words.json')).then(d => (D = d)); wait.catch(() => { wait = null; }); } return wait; }
    const row = (w, e) => ({ word: w, k: e[0], kind: KIND[e[0]] || '', pos: e[1], mean: e[2], note: e[3], desc: e[4], vig: e[5], steps: e[6], books: e[7] });
    function find(words, pos) {
        if (!D) return [];
        const l = [...new Set(words)].filter(w => w && has(w)).flatMap(w => D[w].map(e => row(w, e))), m = POS[pos] ? l.filter(e => POS[pos].test(e.pos)) : [];
        return m.length ? m : l;
    }
    // ශබ්දකෝෂයේ නැති රූපයක්: එම පදයම හෝ අකාරාන්ත ප්‍රකෘතිය (මුනිසීහො → මුනිසීහ)
    const stem = w => (!D ? '' : [w, w.replace(/(o|aṃ|ā|ena|assa|e|ānaṃ|esu|ehi)$/, 'a')].find(has) || '');
    root.PbKosa = { ready, find, stem, KIND, NAME: 'පාලි භාෂාවතරණය II අභ්‍යාස', BY: 'අභ්‍යාස අඩවියේ වචනමාලාව', setLoader(f) { load = f; } };
})(typeof window !== 'undefined' ? window : globalThis);
