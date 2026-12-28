/**
 * ==========================================================================
 * පද විග්‍රහය → PDF (js/pada-pdf.js) — බාහිර library නැතිව, offline
 * --------------------------------------------------------------------------
 * සිංහල බැඳි අකුරු (්‍ය, ්‍ර, ෙ…) නිවැරදිව පෙන්විය හැක්කේ browser එකේ අකුරු එන්ජිමට පමණි.
 * එබැවින් පිටු canvas මත ඇඳ, A4 PDF එකක පින්තූර ලෙස තබයි (අකුරු කිසිදා නොකැඩේ).
 *
 * PadaPdf.build({title, blocks, footer}) → Blob ;  PadaPdf.share(blob, name, title) → 'shared' | 'saved' | 'canceled' | 'tap'
 * blocks: {t:'title'|'roman'|'lead'|'h'|'sub'|'p'|'li'|'kv'|'quote'|'step'|'table'|'result'|'note', …}
 * පාඨ කොටස් (runs): string හෝ [string, style] ලැයිස්තුවක් — style: b තද, m අඳුරු අළු, a වර්ණ, x කැපූ අකුරු
 * ==========================================================================
 */
(function () {
    'use strict';
    const W = 1240, H = 1754, SC = 1.35, MX = 90, TOP = 96, BOT = 1754 - 104, CW = W - 2 * MX;   // A4, 150 dpi × SC
    const FONT = "'Noto Serif Sinhala', 'Noto Sans Sinhala', 'Iskoola Pota', 'Nirmala UI', 'Sinhala MN', serif";
    const COL = { text: '#2B2118', mute: '#6E6153', acc: '#7A1B2D', line: '#E3D3B4', tint: '#FBF4E4', gold: '#C59B27', cut: '#C0392B' };
    const runsOf = r => (Array.isArray(r) ? r : [r]).filter(x => x != null && x !== '').map(x => Array.isArray(x) ? x : [String(x), '']);

    function Doc(footer) {
        const pages = []; let cv, g, y;
        const font = (px, st) => `${/b/.test(st) ? '700' : '400'} ${px}px ${FONT}`;
        const newPage = () => {
            if (cv) pages.push(cv);
            cv = document.createElement('canvas'); cv.width = Math.round(W * SC); cv.height = Math.round(H * SC);
            g = cv.getContext('2d'); g.scale(SC, SC); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
            g.fillStyle = COL.gold; g.fillRect(0, 0, W, 10); g.textBaseline = 'alphabetic'; y = TOP;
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
                g.font = font(px, r.st); g.fillStyle = /x/.test(r.st) ? COL.cut : /a/.test(r.st) ? COL.acc : /m/.test(r.st) ? COL.mute : color || COL.text;
                // එකම run එකේ පළල නැවත මැන අකුරු එකට සිටින සේ ඇඳීම
                g.fillText(r.s, x, base); const w = g.measureText(r.s).width;
                if (/x/.test(r.st)) { g.strokeStyle = COL.cut; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 1, base - px * .02); g.lineTo(x + w + 1, base - px * .62); g.stroke(); }
                x += w;
            });
        }
        function para(runs, o) {
            o = Object.assign({ px: 25, lh: 1.72, x: MX, w: CW, after: 10 }, o);
            const h = o.px * o.lh, ls = wrap(runs, o.px, o.w);
            ls.forEach((L, i) => { need(h); if (o.mark && !i) { g.font = font(o.px, 'b'); g.fillStyle = COL.acc; g.fillText(o.mark, o.x - o.markW, y + h * .7); } if (o.bar) { g.fillStyle = COL.gold; g.fillRect(o.x - 18, y + 2, 5, h); } line(L, o.x, y + h * .7, o.px, o.color, o.align, o.w); y += h; });
            y += o.after;
        }
        const rule = c => { g.strokeStyle = c || COL.line; g.lineWidth = 1.5; g.beginPath(); g.moveTo(MX, y); g.lineTo(W - MX, y); g.stroke(); };
        // තීරු කිහිපයක පේළියක් (එක් පේළියක් පිටු දෙකකට නොබෙදේ)
        function row(cells, xs, ws, px, fill) {
            const h = px * 1.68, ls = cells.map((c, i) => wrap(c, px, ws[i])), n = Math.max(1, ...ls.map(l => l.length)), tall = n * h + 14;
            if (tall < BOT - TOP) need(tall);
            if (fill) { g.fillStyle = fill; g.fillRect(MX, y, CW, tall); }
            for (let k = 0; k < n; k++) { if (y + h > BOT) newPage(); ls.forEach((l, i) => l[k] && line(l[k], xs[i], y + 7 + h * .7, px, null)); y += h; }
            y += 14; rule();
        }
        const draw = {
            title: b => para([[b.text, 'b']], { px: 56, lh: 1.5, align: 'center', color: COL.acc, after: 0 }),
            roman: b => para(b.text, { px: 26, align: 'center', color: COL.mute, after: 2 }),
            lead: b => para(b.text, { px: 28, align: 'center', after: 16 }),
            h: b => { need(270); y += 18; g.fillStyle = COL.tint; const ls = wrap([[b.text, 'b']], 29, CW - 40), h = ls.length * 48 + 12; g.fillRect(MX, y, CW, h); g.fillStyle = COL.acc; g.fillRect(MX, y, 7, h); ls.forEach((L, i) => line(L, MX + 24, y + 42 + i * 48, 29, COL.acc)); y += h + 14; },
            sub: b => { need(90); para([[b.text, 'b']], { px: 25, after: 4, color: COL.acc }); },
            p: b => para(b.runs, { after: b.after === undefined ? 10 : b.after }),
            note: b => para(b.runs, { px: 21, lh: 1.65, color: COL.mute, after: 10 }),
            li: b => { need(60); para(b.runs, { x: MX + 46, w: CW - 46, mark: b.no, markW: 46, after: 4 }); },
            inner: b => para(b.runs, { px: 23, x: MX + 70, w: CW - 70, bar: 1, after: 6 }),
            kv: b => { need(70); rule(); y += 6; const s = y, pg = pages.length; para(b.key, { px: 21, w: 250, color: COL.mute, after: 0 }); const e = y; if (pages.length === pg) { y = s; para(b.runs, { x: MX + 270, w: CW - 270, after: 6 }); if (pages.length === pg) y = Math.max(y, e); } else para(b.runs, { x: MX + 270, w: CW - 270, after: 6 }); },
            quote: b => { need(110); para(b.runs, { x: MX + 26, w: CW - 26, bar: 1, after: 0 }); para(b.cite, { px: 20, lh: 1.6, x: MX + 26, w: CW - 26, color: COL.mute, bar: 1, after: 14 }); },
            step: b => row([[[b.no, 'm']], b.runs, b.rule], [MX + 8, MX + 58, MX + 520], [44, 445, CW - 530], 23),
            result: b => { need(80); y += 10; g.fillStyle = COL.tint; g.strokeStyle = COL.gold; g.lineWidth = 2; g.fillRect(MX, y, CW, 62); g.strokeRect(MX, y, CW, 62); line(wrap([['සිද්ධ රූපය:  ', 'm'], [b.text, 'ab']], 28, CW - 40)[0] || [], MX + 20, y + 42, 28); y += 80; },
            table: b => { const c = [MX + 12, MX + 212, MX + 640], w = [190, 415, CW - 655]; need(130); row(b.head.map(x => [[x, 'b']]), c, w, 23, COL.tint); b.rows.forEach(r => row(r, c, w, 23)); y += 12; }
        };
        newPage();
        return {
            add(b) { draw[b.t](b); },
            end() {
                pages.push(cv);
                pages.forEach((c, i) => { g = c.getContext('2d'); g.fillStyle = COL.line; g.fillRect(MX, H - 78, CW, 2); line(wrap([[footer, 'm']], 19, CW - 120)[0] || [], MX, H - 44, 19); const n = `${i + 1} / ${pages.length}`; g.font = font(19, ''); g.fillStyle = COL.mute; g.fillText(n, W - MX - g.measureText(n).width, H - 44); });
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

    async function build(m) {
        // අකුරු පූරණය වන තෙක් රැඳීම (offline නම් උපාංගයේ සිංහල අකුරු)
        try { await Promise.race([Promise.all(['400', '700'].map(w => document.fonts.load(`${w} 25px 'Noto Serif Sinhala'`, 'සිංහල'))), new Promise(r => setTimeout(r, 2500))]); } catch (e) { /* උපාංගයේ අකුරු */ }
        const d = Doc(m.footer || '');
        m.blocks.forEach(b => d.add(b));
        return toPdf(d.end(), m.title);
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
    window.PadaPdf = { build, share, save, isNative: () => !!cap() };
})();
