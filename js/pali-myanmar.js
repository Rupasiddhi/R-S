/* පාළි-බුරුම අභිධානය (පාළි අභිධාන් ච්‍යොක්, ලෙඩි පණ්ඩිත ඌ මවුං ජී, 1914): බහුල පද 1,500ක්.
   data/17_pali_myanmar/common.json: {ප්‍රකෘතිය: [බුරුම පාඨය, එහි සිංහල පරිවර්තනය (AI), AI එක් කළ සිංහල වචන]}
   සිංහල පාඨ දෙකම AI මගින් සකස් කළ ඒවා බැවින් සෑම විටම "AI" ලෙස නම් කර පෙන්විය යුතුය. */
(function (root) {
    'use strict';
    let load = null, D = null, wait = null;
    const split = t => String(t || '').split(';').map(x => x.trim()).filter(Boolean);
    function ready() { if (!wait) { wait = Promise.resolve(load('common.json')).then(d => (D = d)); wait.catch(() => { wait = null; }); } return wait; }
    function find(words) {
        if (D) for (const w of words) if (w && Object.prototype.hasOwnProperty.call(D, w)) { const [my, si, ai] = D[w]; return { word: w, my, si: split(si), ai: split(ai) }; }
        return null;
    }
    root.PaliMyanmar = { ready, find, NAME: 'පාළි-බුරුම අභිධානය (1914)', BY: 'ලෙඩි පණ්ඩිත ඌ මවුං ජී', setLoader(f) { load = f; } };
})(typeof window !== 'undefined' ? window : globalThis);
