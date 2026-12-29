// "තෙසං විභත්තියො ලොපා ච" පියවරේ කපා ඇති සි / යො හඳුන්වන සටහන (මෙධා~සි~ + වී, හත්ථී~යො~ + ගො~යො~).
// පද සාධන වගුව, පද විග්‍රහය, PDF හා MCP (api/_lib/data.js) සියල්ලටම පොදුය.
(function (root) {
    function vibhattiNote(steps, i) {
        const s = steps && steps[i]; if (!s || !/තෙසං විභත්තියො/.test(s.rule || '')) return '';
        const before = steps.slice(0, i).map(x => String(x.formula || '').replace(/~/g, '')).join(' '), g = { 'සි': [], 'යො': [], seen: [] };
        for (const m of String(s.formula || '').matchAll(/([^\s+~()]+)~(සි|යො)~/g)) {
            const l = m[2] === 'යො' && before.includes(m[1] + 'යො') ? g.seen : g[m[2]]; if (!l.includes(m[1])) l.push(m[1]);
        }
        const hid = (v, n, l) => l.length ? `${v} = පඨමා විභත්තියේ ${n} (${l.join(', ')}). විග්‍රහයේ රූපයේ “${v}” ලෙස නොපෙනුණත්, ලොප් වන විභත්තිය හඳුනාගැනීමට මෙහි දක්වා ඇත.` : '';
        return [hid('සි', 'එකවචනය', g['සි']), hid('යො', 'බහුවචනය', g['යො']), g.seen.length && !g['යො'].length ? `යො = පඨමා විභත්තියේ බහුවචනය (${g.seen.join(', ')}).` : ''].filter(Boolean).join(' ');
    }
    if (typeof module === 'object' && module.exports) module.exports = vibhattiNote; else root.vibhattiNote = vibhattiNote;
})(typeof window !== 'undefined' ? window : globalThis);
