/**
 * ==========================================================================
 * පද විග්‍රහය → PDF (js/pada-pdf.js) — බාහිර library නැතිව, offline
 * --------------------------------------------------------------------------
 * සිංහල බැඳි අකුරු (්‍ය, ්‍ර, ෙ…) නිවැරදිව පෙන්විය හැක්කේ browser එකේ අකුරු එන්ජිමට පමණි.
 * එබැවින් පිටු canvas මත ඇඳ, A4 PDF එකක පින්තූර ලෙස තබයි (අකුරු කිසිදා නොකැඩේ).
 *
 * PadaPdf.build({title, blocks, footer}) → Blob ;  PadaPdf.share(blob, name, title) → 'shared' | 'saved' | 'canceled' | 'tap'
 * PadaPdf.download(blob, name, title) → 'saved' | 'documents' (Android) | share හි ප්‍රතිඵලය
 * blocks: {t:'title'|'roman'|'lead'|'h'|'sub'|'p'|'li'|'kv'|'quote'|'step'|'table'|'result'|'note', …}
 * වාක්‍ය පරිවර්තනය: 'cover' | 'pali' | 'hero' | 'sen' | 'num' (අංකිත මාතෘකාව) | 'words' | 'rel' (පද සම්බන්ධ වගුව) | 'anvaya' | 'text'
 * m.brand: සෑම පිටුවකම රූපසිද්ධි ලාංඡනය හා ජල සලකුණ (Claude හරහා සාදන PDF; js/pdf-card.js)
 * පාඨ කොටස් (runs): string හෝ [string, style] ලැයිස්තුවක් — style: b තද, m අළු, a වර්ණ, x කැපූ අකුරු
 * ==========================================================================
 */
(function () {
    'use strict';
    const W = 1240, H = 1754, SC = 1.35, MX = 118, TOP = 100, BOT = 1754 - 122, CW = W - 2 * MX;   // A4, 150 dpi × SC
    const FONT0 = "'Noto Serif Sinhala', 'Noto Sans Sinhala', 'Iskoola Pota', 'Nirmala UI', 'Sinhala MN', serif";
    // පෙනුම: සුදු පිටුව, කළු මාතෘකා, අළු උපුටන කොටු, නිල් මූලාශ්‍ර, සිහින් ඉරි සහිත වගු
    const COL = { text: '#222222', head: '#111111', mute: '#5F6368', acc: '#7A1B2D', line: '#D0D3D6', quote: '#F0F0F0', bar: '#9A9A9A', link: '#1A5FB4', call: '#E8F5E9', callB: '#5FA56A', th: '#F6F6F6', cut: '#C0392B' };
    const ink = (st, color) => (/x/.test(st) ? COL.cut : /a/.test(st) ? COL.acc : /m/.test(st) ? COL.mute : color || COL.text);
    const runsOf = r => (Array.isArray(r) ? r : [r]).filter(x => x != null && x !== '').map(x => Array.isArray(x) ? x : [String(x), '']);

    // ජල සලකුණ: ලාංඡනයේ රන්වන් රේඛා පමණක්, තද පසුබිම ඉවත් කර
    function waterOf(im) {
        const c = document.createElement('canvas'), n = c.width = c.height = 512, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, n, n);
        const d = x.getImageData(0, 0, n, n), p = d.data; for (let i = 0; i < p.length; i += 4) { const a = Math.max(0, Math.min(1, (p[i] - 90) / 110)); p[i] = 138; p[i + 1] = 98; p[i + 2] = 24; p[i + 3] = Math.round(a * p[i + 3]); }
        x.putImageData(d, 0, 0); return c;
    }
    let ICON = null;                                                  // ශීර්ෂයේ යෙදුම් අයිකනය
    function Doc(footer, o0) {
        const pages = [], sc = o0.sc || SC, water = o0.brand && ICON ? waterOf(ICON) : null; let cv, g, y;
        const font = (px, st) => `${/b/.test(st) ? '700' : '400'} ${px}px ${FONT()}`;
        const newPage = () => {
            if (cv) pages.push(cv);
            cv = document.createElement('canvas'); cv.width = Math.round(W * sc); cv.height = Math.round(H * sc);
            g = cv.getContext('2d'); g.scale(sc, sc); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
            g.textBaseline = 'alphabetic'; y = TOP;
        };
        const need = h => { if (y + h > BOT) newPage(); };
        const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('si', { granularity: 'grapheme' }) : null;
        const clusters = s => seg ? [...seg.segment(s)].map(x => x.segment) : s.match(/[^\u0dca-\u0ddf\u200d][\u0dca-\u0ddf\u200d]*(?:\u200d.[\u0dca-\u0ddf]*)*/g) || [s];
        // පේළිවලට කැඩීම → [[{s,st,w}], …]
        function wrap(runs, px, width) {
            const lines = [[]]; let x = 0;
            const push = (s, st, w) => { const L = lines[lines.length - 1], p = L[L.length - 1]; if (p && p.st === st) { p.s += s; p.w += w; } else L.push({ s, st, w }); x += w; };
            runsOf(runs).forEach(([t, st]) => {
                g.font = font(px, st);
                t.split('\n').forEach((part, k) => {
                    if (k) { lines.push([]); x = 0; }
                    (part.match(/\s+|[^\s]+/g) || []).forEach(tok => {
                        let w = g.measureText(tok).width;
                        if (/^\s/.test(tok)) { if (x > 0 && x + w <= width) push(tok, st, w); return; }
                        if (x + w > width && x > 0) { lines.push([]); x = 0; }
                        if (w <= width) { push(tok, st, w); return; }
                        let cur = '';                                   // පළලට වඩා දිගු පදය අක්ෂර කාණ්ඩවලින් කඩයි
                        clusters(tok).forEach(c => { if (cur && g.measureText(cur + c).width > width) { push(cur, st, g.measureText(cur).width); lines.push([]); x = 0; cur = c; } else cur += c; });
                        if (cur) push(cur, st, g.measureText(cur).width);
                    });
                });
            });
            return lines;
        }
        function line(L, x0, base, px, color, align, width) {
            let x = x0;
            if (align === 'center') x = x0 + (width - L.reduce((a, r) => a + r.w, 0)) / 2;
            L.forEach(r => {
                g.font = font(px, r.st); g.fillStyle = ink(r.st, color);
                // එකම run එකේ පළල නැවත මැන අකුරු එකට සිටින සේ ඇඳීම
                g.fillText(r.s, x, base); const w = g.measureText(r.s).width;
                if (/x/.test(r.st)) { g.strokeStyle = COL.cut; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 1, base - px * .02); g.lineTo(x + w + 1, base - px * .62); g.stroke(); }
                x += w;
            });
        }
        function para(runs, o) {
            o = Object.assign({ px: 25, lh: 1.72, x: MX, w: CW, after: 10 }, o);
            const h = o.px * o.lh, ls = o.just ? flow(runs, o.px, o.w).map(q => q.L) : wrap(runs, o.px, o.w);
            ls.forEach((L, i) => { need(h); if (o.mark && !i) { g.font = font(o.px, 'b'); g.fillStyle = COL.head; g.fillText(o.mark, o.x - o.markW, y + h * .7); } if (o.bar) { g.fillStyle = COL.bar; g.fillRect(o.x - 18, y + 2, 5, h); } line(L, o.x, y + h * .7, o.px, o.color, o.align, o.w); y += h; });
            y += o.after;
        }
        const box = (x, t, w, h, r, fill, stroke, lw) => { g.beginPath(); g.moveTo(x + r, t); g.arcTo(x + w, t, x + w, t + h, r); g.arcTo(x + w, t + h, x, t + h, r); g.arcTo(x, t + h, x, t, r); g.arcTo(x, t, x + w, t, r); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); } };
        const breaks = runs => { const T = [[]]; runsOf(runs).forEach(([t, st]) => t.split('\n').forEach((q, i) => { if (i) T.push([]); if (q) T[T.length - 1].push([q, st]); })); return T; };
        function flow(runs, px, width) { const out = []; breaks(runs).forEach(q => { const ls = wrap(q, px, width).filter(L => L.length); ls.forEach(L => out.push({ L })); }); return out; }
        // මාතෘකාව: ප්‍රධාන නම් යටින් සිහින් ඉරක් සමඟ
        function heading(text, big) {
            need(big ? 250 : 220); y += big ? 26 : 16; if (y < TOP + 30) y = TOP;
            const px = big ? 33 : 27, h = px * 1.6; wrap([[text, 'b']], px, CW).forEach(L => { line(L, MX, y + h * .7, px, COL.head); y += h; });
            if (big) { y += 6; g.fillStyle = COL.line; g.fillRect(MX, y, CW, 2); y += 20; } else y += 8;
        }
        // වම් ඉරක් සහිත අළු කොටුව (උපුටනය) හෝ දාරයක් සහිත ලා කොටුව; දිගු පාඨයක් පිටු කිහිපයකට බෙදේ
        function panel(o) {
            const W1 = CW - 68, ls = [];
            if (o.label) wrap([[o.label, 'b']], 20, W1).forEach(L => ls.push({ L, px: 20, h: 36, c: COL.mute }));
            flow(o.runs, o.px, W1).forEach(q => ls.push({ q, px: o.px, h: o.px * 1.72 }));
            if (o.cite) wrap(o.cite, 21, W1).forEach(L => ls.push({ L, px: 21, h: 37, c: COL.link }));
            const keep = ls.slice(0, 3).reduce((a, l) => a + l.h, 34), all = ls.reduce((a, l) => a + l.h, 34);
            if (y + (all < 420 ? all : keep) > BOT) newPage();
            for (let i = 0; i < ls.length;) {
                let j = i, h = 34; while (j < ls.length && (j === i || y + h + ls[j].h <= BOT)) h += ls[j++].h;
                if (o.bar) { box(MX, y, CW, h, 6, COL.quote); g.fillStyle = COL.bar; g.fillRect(MX, y, 6, h); } else box(MX, y, CW, h, 8, COL.call, COL.callB, 2);
                let t = y + 17; for (; i < j; i++) { const l = ls[i]; if (l.q) line(l.q.L, MX + 34, t + l.h * .7, l.px); else line(l.L, MX + 34, t + l.h * .7, l.px, l.c); t += l.h; }
                y += h; if (i < ls.length) newPage();
            }
            y += o.after === undefined ? 22 : o.after;
        }
        // කොටු ඉරි සහිත වගු පේළිය. o.head: පිටුව මාරු වූ විට ශීර්ෂය නැවත
        function grid(cells, ws, o) {
            o = Object.assign({ px: 23 }, o); const pad = 16, h = o.px * 1.62, ls = cells.map((c, i) => wrap(c, o.px, ws[i] - pad * 2)), n = Math.max(1, ...ls.map(l => l.length)), tall = n * h + 18;
            if (y + tall + (o.more || 0) > BOT && tall < BOT - TOP - 80) { newPage(); if (o.head) o.head(); }
            for (let k = 0; k < n;) {
                const m = Math.min(n - k, Math.max(1, Math.floor((BOT - y - 18) / h))), H1 = m * h + 18; let x = MX;
                ws.forEach((w, i) => { const f = o.fill || (o.key && !i ? COL.th : ''); if (f) { g.fillStyle = f; g.fillRect(x, y, w, H1); } g.strokeStyle = COL.line; g.lineWidth = 1.5; g.strokeRect(x, y, w, H1); for (let q = 0; q < m; q++) if (ls[i][k + q]) line(ls[i][k + q], x + pad, y + 9 + q * h + h * .7, o.px); x += w; });
                y += H1; k += m; if (k < n) { newPage(); if (o.head) o.head(); }
            }
        }
        const th = (names, ws) => () => grid(names.map(x => [[x, 'b']]), ws, { fill: COL.th });
        const TBL = { step: 1, kv: 1, table: 1, rel: 1 };
        const draw = {
            cover: b => {
                y = 84; const top = y, ls = wrap([[b.text, 'b']], 50, CW - 170); ls.forEach(L => { line(L, MX, y + 54, 50, COL.head); y += 74; });
                wrap(b.sub, 22, CW - 170).forEach(L => { line(L, MX, y + 26, 22, COL.mute); y += 38; });
                if (ICON) { g.save(); box(W - MX - 116, top, 116, 116, 24); g.clip(); g.drawImage(ICON, W - MX - 116, top, 116, 116); g.restore(); }
                y = Math.max(y, top + 116) + 34;
            },
            pali: b => panel({ runs: [[b.text, 'b']], px: b.big ? (b.text.length > 34 ? 32 : 40) : 28, label: b.label, bar: 1 }),
            hero: b => panel({ runs: b.runs, label: b.label, px: String(b.runs).length > 500 ? 25 : 27 }),
            quote: b => panel({ runs: b.runs, cite: b.cite, px: 25, bar: 1, after: 18 }),
            h: b => heading(b.text, !(b.rk && o0.num)),
            sen: b => heading(b.text, 1),
            num: b => heading(`${b.no}. ${b.text}`, !o0.sen),
            sub: b => { need(110); y += 6; para([[b.text, 'b']], { px: 25, after: 6, color: COL.head }); },
            p: b => para(b.runs, { just: 1, after: b.after === undefined ? 12 : b.after }),
            note: b => para(b.runs, { px: 21, lh: 1.65, color: COL.mute, after: 12 }),
            li: b => { need(60); para(b.runs, { x: MX + 50, w: CW - 50, mark: b.no, markW: 46, after: 6 }); },
            inner: b => para(b.runs, { just: 1, px: 23, x: MX + 74, w: CW - 74, bar: 1, after: 8 }),
            kv: b => grid([[[b.key, 'b']], b.runs], [270, CW - 270], { key: 1 }),
            step: b => grid([[[b.no, 'b']], b.runs, b.rule], [70, 440, CW - 510], { more: b.end ? 110 : 0 }),
            result: b => { y += 12; panel({ runs: [[`${L10('සිද්ධ රූපය')}   `, 'm'], [b.text, 'b']], px: 28 }); },
            table: b => { const w = [200, 420, CW - 620], head = th(b.head, w); need(200); head(); b.rows.forEach(r => grid(r, w, { head })); },
            // ඕනෑම තීරු ගණනක වගුව: පළල පාඨයේ දිග අනුව
            cols: b => {
                const n = b.head.length, L = b.head.map((x, i) => Math.max(5, Math.min(40, Math.max(...[b.head, ...b.rows].map(r => runsOf(r[i] || '').map(q => q[0]).join('').length))))), t = L.reduce((a, x) => a + x, 0), min = Math.min(150, CW / n), px = n > 5 ? 19 : 22;
                const w = L.map(x => min + (CW - min * n) * x / t), head = () => grid(b.head.map(r => runsOf(r).map(q => [q[0], 'b'])), w, { fill: COL.th, px }); need(180); head(); b.rows.forEach(r => grid(w.map((_, i) => r[i] || ''), w, { px, head })); y += 14;
            },
            rel: b => {
                const w = [200, 230, 340, CW - 770], head = th(['පදය', 'අර්ථය', 'සම්බන්ධය', 'ව්‍යාකරණය'], w); need(200); head();
                b.rows.forEach(q => grid([[[q[0], 'b']], q[1] || '', q[2] || '', q.slice(3).join(' · ')], w, { px: 22, head }));
            },
            words: b => para(b.list.flatMap((x, i) => [i ? ['  ·  ', 'm'] : '', [x, 'b']]), { px: 25, after: 14 }),
            anvaya: b => { b.clauses.forEach(c => para(c.flatMap((t, i) => [`${i ? ' ' : ''}[`, ...t.split(/(\([^)]*\))/).filter(Boolean).map(q => [q, /^\(/.test(q) ? 'm' : 'b']), ']']), { px: 25, after: 6 })); y += 8; },
            text: b => { const px = b.px || 25, h = px * 1.75, ind = b.dot ? 30 : 0; flow(b.runs, px, CW - ind).forEach((o, i) => { need(h); if (b.dot && !i) { g.fillStyle = COL.head; g.beginPath(); g.arc(MX + 10, y + h * .5, 4.5, 0, 7); g.fill(); } line(o.L, MX + ind, y + h * .7, px, b.color); y += h; }); y += b.after === undefined ? 12 : b.after; }
        };
        let prev = '';
        newPage();
        return {
            add(b) { if (TBL[prev] && prev !== b.t && b.t !== 'result') y += 18; draw[b.t](b); prev = b.t; },
            end() {
                pages.push(cv);
                if (o0.brand) pages.forEach((c, i) => {
                    g = c.getContext('2d'); if (ICON && i) { g.save(); box(MX, 32, 46, 46, 10); g.clip(); g.drawImage(ICON, MX, 32, 46, 46); g.restore(); }
                    if (i) { g.font = font(20, 'b'); g.fillStyle = COL.acc; g.fillText(L10('රූපසිද්ධි සංහිතා'), MX + 60, 62); }
                    g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.05; if (water) g.drawImage(water, (W - 660) / 2, (H - 760) / 2, 660, 660);
                    g.font = font(60, 'b'); g.fillStyle = '#8A6218'; const t = L10('රූපසිද්ධි සංහිතා'); g.fillText(t, (W - g.measureText(t).width) / 2, (H - 760) / 2 + 745); g.restore();
                });
                pages.forEach((c, i) => { g = c.getContext('2d'); const L = wrap([[footer, 'm']], 19, CW - 240)[0] || []; line(L, MX, H - 56, 19, '', 'center', CW); const n = `${i + 1} / ${pages.length}`; g.font = font(19, ''); g.fillStyle = COL.mute; g.fillText(n, W - MX - g.measureText(n).width, H - 56); });
                return pages;
            }
        };
    }

    /* ---------- කුඩා PDF ලියන්නා: JPEG පිටු ---------- */
    async function toPdf(pages, title) {
        const enc = new TextEncoder(), parts = [], off = []; let len = 0;
        const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
        const obj = (n, body) => { off[n] = len; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
        const hex = s => '<FEFF' + Array.from({ length: s.length }, (_, i) => s.charCodeAt(i).toString(16).padStart(4, '0')).join('').toUpperCase() + '>';
        put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
        obj(1, () => put('<< /Type /Catalog /Pages 2 0 R /Lang (si) >>'));
        obj(2, () => put(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + i * 3} 0 R`).join(' ')}] >>`));
        obj(3, () => put(`<< /Title ${hex(title)} /Producer ${hex('රූපසිද්ධි සංහිතා')} >>`));
        for (let i = 0; i < pages.length; i++) {
            const c = pages[i], n = 4 + i * 3;
            const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.84));
            if (!blob) throw new Error('canvas');
            const jpg = new Uint8Array(await blob.arrayBuffer()), cs = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
            obj(n, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /I ${n + 1} 0 R >> >> /Contents ${n + 2} 0 R >>`));
            obj(n + 1, () => { put(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); put(jpg); put('\nendstream'); });
            obj(n + 2, () => put(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
            c.width = c.height = 0;                                   // දුරකථන මතකය නිදහස් කිරීම
        }
        const x = len, N = off.length;
        put(`xref\n0 ${N}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join(''));
        put(`trailer\n<< /Size ${N} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${x}\n%%EOF\n`);
        return new Blob(parts, { type: 'application/pdf' });
    }

    // ඉංග්‍රීසියෙන්: ā ī ū ṃ නිවැරදිව පෙන්වීමට රෝමානු අකුරු Noto Serif වලින් (සිංහල මුහුණතේ ඒවා නැත)
    const FONT = () => (window.I18n && I18n.en ? `'Noto Serif', ${FONT0}` : FONT0);
    const L10 = t => (window.I18n && I18n.en ? I18n.tr(t) : t);
    async function build(m) {
        if (window.I18n && I18n.en) m = I18n.pdf(m);                                 // ඉංග්‍රීසි දර්ශනය
        // අකුරු පූරණය වන තෙක් රැඳීම (offline නම් උපාංගයේ සිංහල අකුරු)
        try { await Promise.race([Promise.all(['400', '700'].flatMap(w => [document.fonts.load(`${w} 25px 'Noto Serif Sinhala'`, 'සිංහල'), ...(window.I18n && I18n.en ? [document.fonts.load(`${w} 25px 'Noto Serif'`, 'aāṃ')] : [])])), new Promise(r => setTimeout(r, m.wait || 2500))]); } catch (e) { /* උපාංගයේ අකුරු */ }
        if (m.blocks.some(b => b.t === 'cover') && !ICON) { const im = new Image(); im.src = window.RS_LOGO || 'icons/rs-512.png'; try { await Promise.race([im.decode(), new Promise((r, no) => setTimeout(no, 4000))]); ICON = im; } catch (e) { /* අයිකනය නැතිව */ } }
        const d = Doc(m.footer || '', { num: m.blocks.some(b => b.t === 'num'), sen: m.blocks.some(b => b.t === 'sen'), brand: m.brand, sc: m.sc });
        m.blocks.forEach(b => d.add(b));
        const pages = d.end(); if (m.onPages) m.onPages(pages);
        return toPdf(pages, m.title);
    }

    /* ---------- බෙදාගැනීම ---------- */
    const cap = () => { const c = window.Capacitor; return c && c.isNativePlatform && c.isNativePlatform() && c.nativePromise ? c : null; };
    const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
    function save(blob, name) {
        const a = document.createElement('a'), u = URL.createObjectURL(blob);
        a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(u), 60000);
        return 'saved';
    }
    async function share(blob, name, title) {
        const c = cap();
        if (c) {   // Android ඇප් එක: cache ගොනුවක් → පද්ධතියේ Share තිරය
            const f = await c.nativePromise('Filesystem', 'writeFile', { path: name, data: await b64(blob), directory: 'CACHE' });
            try { await c.nativePromise('Share', 'share', { title, files: [f.uri], dialogTitle: 'PDF බෙදාගන්න' }); return 'shared'; }
            catch (e) { if (/cancel/i.test(String(e && e.message || e))) return 'canceled'; throw e; }
        }
        const file = typeof File === 'function' ? new File([blob], name, { type: 'application/pdf' }) : null;
        if (file && !window.__TAURI__ && navigator.canShare && navigator.canShare({ files: [file] })) {
            try { await navigator.share({ files: [file], title }); return 'shared'; }
            catch (e) { if (e && e.name === 'AbortError') return 'canceled'; if (e && e.name === 'NotAllowedError') return 'tap'; }
        }
        return save(blob, name);
    }
    /* බාගැනීම: වෙබ් හා desktop → Downloads; Android ඇප් එක → Documents (WebView එකේ a[download] ක්‍රියා නොකරයි) */
    async function download(blob, name, title) {
        const c = cap();
        if (!c) return save(blob, name);
        const data = await b64(blob);
        try { await c.nativePromise('Filesystem', 'writeFile', { path: name, data, directory: 'DOCUMENTS', recursive: true }); return 'documents'; }
        catch (e) { console.warn(e); return share(blob, name, title); }   // පැරණි Android වල අවසර නැත්නම් Share තිරයෙන් සුරැකිය හැක
    }
    window.PadaPdf = { build, share, save, download, isNative: () => !!cap() };
})();
