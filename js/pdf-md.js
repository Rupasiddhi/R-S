/* Markdown පාඨයක් → PadaPdf කොටස් (blocks). AI එක ලියූ පිළිතුර හා ඇප් එකේ සූත්‍ර / සාධන පාඨ සඳහා. */
(function (root) {
    'use strict';
    // ~අ~ (ලොප් වූ අකුර), **තද**, *ඇල*, `කේත`, [නම](සබැඳිය) → [[පාඨය, style], …]
    function runs(t) {
        const o = []; t.replace(/!?\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)/g, '$1').replace(/<br\s*\/?>/gi, '\n').split(/(\*\*.+?\*\*|~{1,2}[^~\s][^~\n]{0,30}~{1,2})/).forEach(x => { if (/^~.+~$/.test(x)) { o.push([x.replace(/~/g, ''), 'x']); return; } const b = /^\*\*.+\*\*$/.test(x), s = (b ? x.slice(2, -2) : x).replace(/(^|[\s(“])\*([^*\s][^*]*)\*(?=[\s).,;:”?!]|$)/g, '$1$2').replace(/`([^`]*)`/g, '$1').replace(/\\([*_#|`>-])/g, '$1'); if (!s) return; const q = o.length && s.match(/^[,;:.)”’?!]+/); if (q) { if (o[o.length - 1][1] === 'x') { o.push([s, b ? 'b' : '']); return; } o[o.length - 1][0] += q[0]; if (s.length > q[0].length) o.push([s.slice(q[0].length), b ? 'b' : '']); } else o.push([s, b ? 'b' : '']); });   // විරාම ලකුණ පෙර වචනයෙන් වෙන් නොවේ
        return o.length ? o : [['', '']];
    }
    // AI පිළිතුරේ LaTeX (\[ \text{න අසි} \rightarrow \text{නසි} \]) → සරල පාඨය (න අසි → නසි)
    function tex(t) {
        t = t.replace(/\\(?:begin|end)\{[^}]*\}(?:\{[^}]*\})?/g, '').replace(/\\x?(?:long)?(?:right|Right)arrow(?![a-z])(?:\{([^{}]*)\})?|\\(?:to|implies|mapsto)(?![a-zA-Z])/g, (m, a) => (a ? ` →(${a}) ` : ' → ')).replace(/\\(?:long)?(?:left|Left)arrow(?![a-z])/g, ' ← ');
        for (let i = 0; i < 6; i++) t = t.replace(/\\[bx]?cancel\s*\{([^{}]*)\}/g, '~$1~').replace(/\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '$1/$2').replace(/\\(?:text|math|operatorname|boxed|underline|overline|underbrace|overbrace)[a-z]*\s*\{([^{}]*)\}/g, '$1').replace(/[_^]\{([^{}]*)\}/g, ' $1 ');
        return t.replace(/\\(?:times|cdot)(?![a-zA-Z])/g, '×').replace(/\\(?:varnothing|emptyset)(?![a-zA-Z])/g, '∅').replace(/\\[lc]?dots(?![a-zA-Z])/g, '…').replace(/\\(?:neq?)(?![a-zA-Z])/g, '≠').replace(/\\\\(?![a-zA-Z])/g, '\n').replace(/\\[,;:! ]/g, ' ').replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}&]/g, '').replace(/[ \t]+/g, ' ').split('\n').map(x => x.trim()).filter(Boolean).join('\n');
    }
    const CMD = /\\[a-zA-Z]{2,}/, disp = (m, a) => `\n\n${tex(a).split('\n').map(x => (x.includes('~') ? x : `**${x}**`)).join('\n\n')}\n\n`;
    function math(s) {
        s = s.replace(/\u200c/g, ''); if (!/\\|\$\$/.test(s)) return s;
        return s.replace(/\\{1,2}\[([\s\S]*?)\\{1,2}\]/g, disp).replace(/\$\$([\s\S]*?)\$\$/g, disp).replace(/^[ \t]*\[[ \t]*\n?(.*\\[a-zA-Z]{2,}.*)\n?[ \t]*\][ \t]*$/gm, disp)
            .replace(/\\{1,2}\((.*?)\\{1,2}\)/g, (m, a) => tex(a)).replace(/\$([^$\n]*)\$/g, (m, a) => (CMD.test(a) ? tex(a) : m)).split('\n').map(l => (CMD.test(l) ? tex(l) : l)).join('\n');
    }
    const flat = t => runs(t).map(r => r[0]).join('');
    const cells = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(x => runs(x.trim()));
    const SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
    function blocks(md, title) {
        const L = math(String(md || '').replace(/\r/g, '')).split('\n'), B = []; let first = 1;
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
            if (/^\s*\*\*[^*]{1,80}\*\*:?\s*$/.test(l) && /[:：]\**\s*$|^\s*\*\*\d+[.)]/.test(l)) { B.push({ t: 'sub', text: flat(l) }); continue; }   // තද අකුරින් ලියූ උපමාතෘකාව: ඊළඟ පේළියෙන් වෙන් නොවේ
            B.push({ t: 'p', runs: runs(l.trim()) });
        }
        return B;
    }
    // AI පරිවර්තනයක "පාළි පාඨය" හා "පරිවර්තනය" කොටස් ඇප් එකේ PDF එකේ මෙන් කොටු තුළ (vakya-view.js pdfModel); වගු, ලැයිස්තු හෝ උපමාතෘකා ඇත්නම් සාමාන්‍ය පරිදි
    function boxed(B) {
        const o = []; for (let i = 0; i < B.length; i++) {
            const b = B[i], t = b.t === 'h' || b.t === 'sub' ? b.text.trim().replace(/^\d+[.)]\s*|\s*\(AI\)$|\s*[:：]$/g, '') : '', k = /^(මුල් )?පාළි (පාඨය|පෙළ)$/.test(t) ? 'pali' : /^(සිංහල )?(පරිවර්තනය|තේරුම)$/.test(t) ? 'hero' : ''; if (!k) { o.push(b); continue; }
            let j = i + 1; while (j < B.length && !/^(h|sub)$/.test(B[j].t) && !(j > i + 1 && k === 'hero' && B[j].t === 'p' && /^[(\s]*මූලාශ්‍ර|(^|[^A-Za-z])AI([^A-Za-z]|$)/.test(B[j].runs.map(r => r[0]).join('')))) j++;       // අගින් ලියන මූලාශ්‍ර පේළිය කොටුවෙන් පිටත
            const l = B.slice(i + 1, j); if (!l.length || !l.every(x => x.t === 'p' || x.t === 'quote')) { o.push(b); continue; }
            const s = l.map(x => x.runs.map(r => r[0]).join('')).join('\n'); o.push(k === 'pali' ? { t: 'pali', label: 'පාළි පාඨය', text: s, center: s.length < 260 } : { t: 'hero', label: 'සිංහල පරිවර්තනය', runs: s }); i = j - 1;
        }
        return o;
    }
    // d: { title, subtitle, content (AI පාඨය), app (ඇප් එකේ පාඨය) } → PadaPdf.build ආදානය
    function model(d) {
        const date = new Date().toLocaleDateString('en-CA').replace(/-/g, '.'), n = (d.content || '').length + (d.app || '').length, B = [{ t: 'cover', text: d.title, sub: [d.subtitle, 'රූපසිද්ධි සංහිතා', date].filter(Boolean).join(' · ') }];
        if (d.content) B.push(...boxed(blocks(d.content, d.title))); if (d.app) B.push(...blocks(d.app, d.title));
        B.push({ t: 'note', runs: [d.content && d.app ? 'මෙහි මුල් කොටස AI මගින් සකස් කළ එකකි; ඉන්පසු ඇති සූත්‍ර, සාධන හෝ පාඩම් රූපසිද්ධි සංහිතා ඇප් එකෙන් ගෙන ඇත.' : d.pasted ? 'මෙහි පාඨය පරිශීලකයා ලබා දුන් එකකි.' : d.content ? 'මෙහි පාඨය රූපසිද්ධි සම්බන්ධතාව ඔස්සේ AI මගින් සකස් කළ එකකි.' : 'පාඨය: රූපසිද්ධි සංහිතා ඇප් එකෙන්.', d.content ? ' වැරදි තිබිය හැක; ග්‍රන්ථ සමඟ සසඳන්න.' : ''].join('') });
        return { title: d.title, footer: 'රූපසිද්ධි සංහිතා · rupasiddhi.github.io/R-S', blocks: B, brand: 1, sc: n > 25000 ? 1 : 1.35 };
    }
    const fileName = t => (String(t).normalize('NFC').replace(/[\\/:*?"<>|%~\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60).replace(/[\s.]+$/, '') || 'rupasiddhi') + '.pdf';
    root.PdfMd = { math, blocks, model, runs, fileName };
    if (typeof module !== 'undefined' && module.exports) module.exports = root.PdfMd;
})(typeof window !== 'undefined' ? window : globalThis);
