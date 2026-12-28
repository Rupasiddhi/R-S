/* බුරුම අභිධාන දත්ත — පරිශීලකයා තෝරන ගොනුවකින් මේ උපාංගයට පමණක් (IndexedDB).
   දත්ත repo එකේ, අඩවියේ හෝ APK එකේ නැත; කිසිවක් අන්තර්ජාලයට නොයවයි.
   ගොනුව (tools/build_abhidhan.py): gzip; 1 වන පේළිය ශීර්ෂය, ඉන්පසු කොටස් 128ක් පේළියට එක බැගින් */
(function () {
    'use strict';
    const FORMAT = 'rupasiddhi-abhidhan', N = 128, STORE = 'abh';
    let dbp = null;
    const db = () => dbp || (dbp = new Promise((ok, no) => {
        const r = indexedDB.open('pada-pack', 1);
        r.onupgradeneeded = () => r.result.createObjectStore(STORE);
        r.onsuccess = () => ok(r.result);
        r.onerror = () => { dbp = null; no(r.error); };
    }));
    const get = async k => { const d = await db(); return new Promise((ok, no) => { const r = d.transaction(STORE).objectStore(STORE).get(k); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
    // සියල්ල එකම ගනුදෙනුවකින්: අතරමග නැවතුණොත් පරණ දත්ත එලෙසම ඉතිරි වේ
    const write = async fn => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction(STORE, 'readwrite'); fn(t.objectStore(STORE)); t.oncomplete = () => ok(); t.onabort = t.onerror = () => no(t.error || new Error('write')); }); };
    const fail = code => Object.assign(new Error(code), { code });

    async function readText(file) {
        const h = new Uint8Array(await file.slice(0, 2).arrayBuffer());
        if (h[0] !== 0x1f || h[1] !== 0x8b) return file.text();
        if (typeof DecompressionStream === 'undefined') throw fail('old');
        try { return await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).text(); } catch (e) { throw fail('bad'); }
    }

    window.PadaPack = {
        info: () => get('info').catch(() => null),
        async load(file) {
            const i = parseInt(file.replace(/\D+/g, ''), 10), t = await get(i);
            if (!t) throw fail('none');
            (window.AbhidhanData = window.AbhidhanData || {})[i] = JSON.parse(t);
        },
        async importFile(file) {
            if (file.size > 60e6) throw fail('bad');
            const L = (await readText(file)).split('\n');
            let info;
            try {
                info = JSON.parse(L[0]);
                if (info.format !== FORMAT || info.version !== 1 || info.shards !== N || L.length < N + 1) throw 0;
                let n = 0;
                for (let i = 1; i <= N; i++) n += Object.keys(JSON.parse(L[i])).length;
                if (n !== info.entries) throw 0;
            } catch (e) { throw fail('bad'); }
            await write(s => { s.clear(); for (let i = 0; i < N; i++) s.put(L[i + 1], i); s.put({ entries: info.entries }, 'info'); });
            window.AbhidhanData = {};
            try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* අත්‍යවශ්‍ය නොවේ */ }
            return info;
        },
        async remove() { await write(s => s.clear()); window.AbhidhanData = {}; }
    };
})();
