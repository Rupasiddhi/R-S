/* Markdown පාඨයක් → PadaPdf කොටස් (blocks). AI එක ලියූ පිළිතුර හා ඇප් එකේ සූත්‍ර / සාධන පාඨ සඳහා. */
(function (root) {
    'use strict';
    // ~අ~ (ලොප් වූ අකුර), **තද**, *ඇල*, `කේත`, [නම](සබැඳිය) → [[පාඨය, style], …]
    function runs(t) {
        const o = []; t.replace(/!?\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)/g, '$1').replace(/<br\s*\/?>/gi, '\n').split(/(\*\*.+?\*\*|~{1,2}[^~\s][^~\n]{0,30}~{1,2})/).forEach(x => { if (/^~.+~$/.test(x)) { o.push([x.replace(/~/g, ''), 'x']); return; } const b = /^\*\*.+\*\*$/.test(x), s = (b ? x.slice(2, -2) : x).replace(/(^|[\s(“])\*([^*\s][^*]*)\*(?=[\s).,;:”?!]|$)/g, '$1$2').replace(/`([^`]*)`/g, '$1').replace(/\\([*_#|`>-])/g, '$1'); if (!s) return; const q = o.length && s.match(/^[,;:.)”’?!]+/); if (q) { if (o[o.length - 1][1] === 'x') { o.push([s, b ? 'b' : '']); return; } o[o.length - 1][0] += q[0]; if (s.length > q[0].length) o.push([s.slice(q[0].length), b ? 'b' : '']); } else o.push([s, b ? 'b' : '']); });   // විරාම ලකුණ පෙර වචනයෙන් වෙන් නොවේ
        return o.length ? o : [['', '']];
    }
    const flat = t => runs(t).map(r => r[0]).join('');
    const cells = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(x => runs(x.trim()));
    const SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
    function blocks(md, title) {
        const L = String(md || '').replace(/\r/g, '').split('\n'), B = []; let first = 1;
        for (let i = 0; i < L.length; i++) {
            const l = L[i]; let m; if (!l.trim() || /^\s*([-*_])(\s*\1){2,}\s*$/.test(l) || /^\s*```/.test(l)) continue;
            if ((m = l.match(/^\s*(#{1,6})\s+(.*?)\s*#*$/))) { const t = flat(m[2]); if (!(first && t.trim() === String(title || '').trim())) B.push(m[1].length < 3 ? { t: 'h', text: t } : { t: 'sub', text: t }); first = 0; continue; }
            first = 0;
            if (/^\s*\|.*\|\s*$/.test(l)) { const R = []; for (; i < L.length && /^\s*\|/.test(L[i]); i++) if (!SEP.test(L[i])) R.push(cells(L[i])); i--; const n = Math.max(...R.map(r => r.length)); while (R[0].length < n) R[0].push(''); B.push({ t: 'cols', head: R[0], rows: R.slice(1) }); continue; }
            if (/^\s*>/.test(l)) { const q = []; for (; i < L.length && /^\s*>/.test(L[i]); i++) q.push(L[i].replace(/^\s*>\s?/, '')); i--; B.push({ t: 'quote', runs: runs(q.join('\n').trim()) }); continue; }
            if ((m = l.match(/^\s*[-*•]\s+(.*)$/))) { B.push({ t: 'text', runs: runs(m[1]), dot: 1, after: 4 }); continue; }
            if ((m = l.match(/^\s*(\d{1,3}[.)])\s+(.*)$/))) { B.push({ t: 'li', no: m[1], runs: runs(m[2]) }); continue; }
            if ((m = l.match(/^\s*=\s*(\S.{0,80})$/))) { B.push({ t: 'p', runs: [['= ', 'b'], ...runs(m[1]).map(r => [r[0], 'b'])] }); continue; }   // සිද්ධ රූපය
            if (l.length < 80 && !/^\s|[.:;,]$/.test(l) && /^\s+1\. /.test(L[i + 1] || '')) { B.push({ t: 'sub', text: flat(l) }); continue; }              // සාධනයේ පදය
            B.push({ t: 'p', runs: runs(l.trim()) });
        }
        return B;
    }
    // d: { title, subtitle, content (AI පාඨය), app (ඇප් එකේ පාඨය) } → PadaPdf.build ආදානය
    function model(d) {
        const date = new Date().toLocaleDateString('en-CA').replace(/-/g, '.'), n = (d.content || '').length + (d.app || '').length, B = [{ t: 'cover', text: d.title, sub: [d.subtitle, 'රූපසිද්ධි සංහිතා', date].filter(Boolean).join(' · ') }];
        if (d.content) B.push(...blocks(d.content, d.title)); if (d.app) B.push(...blocks(d.app, d.title));
        B.push({ t: 'note', runs: [d.content && d.app ? 'මෙහි මුල් කොටස AI මගින් සකස් කළ එකකි; ඉන්පසු ඇති සූත්‍ර, සාධන හෝ පාඩම් රූපසිද්ධි සංහිතා ඇප් එකෙන් ගෙන ඇත.' : d.pasted ? 'මෙහි පාඨය පරිශීලකයා ලබා දුන් එකකි.' : d.content ? 'මෙහි පාඨය රූපසිද්ධි සම්බන්ධතාව ඔස්සේ AI මගින් සකස් කළ එකකි.' : 'පාඨය: රූපසිද්ධි සංහිතා ඇප් එකෙන්.', d.content ? ' වැරදි තිබිය හැක; ග්‍රන්ථ සමඟ සසඳන්න.' : ''].join('') });
        return { title: d.title, footer: 'රූපසිද්ධි සංහිතා · rupasiddhi.github.io/R-S', blocks: B, brand: 1, sc: n > 25000 ? 1 : 1.35 };
    }
    const fileName = t => (String(t).normalize('NFC').replace(/[\\/:*?"<>|%~\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60).replace(/[\s.]+$/, '') || 'rupasiddhi') + '.pdf';
    root.PdfMd = { blocks, model, runs, fileName };
    if (typeof module !== 'undefined' && module.exports) module.exports = root.PdfMd;
})(typeof window !== 'undefined' ? window : globalThis);
