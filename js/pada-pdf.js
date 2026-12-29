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
 * පාඨ කොටස් (runs): string හෝ [string, style] ලැයිස්තුවක් — style: b තද, m අඳුරු අළු, a වර්ණ, x කැපූ අකුරු
 * ==========================================================================
 */
(function () {
    'use strict';
    const W = 1240, H = 1754, SC = 1.35, MX = 90, TOP = 96, BOT = 1754 - 104, CW = W - 2 * MX;   // A4, 150 dpi × SC
    const FONT = "'Noto Serif Sinhala', 'Noto Sans Sinhala', 'Iskoola Pota', 'Nirmala UI', 'Sinhala MN', serif";
    const COL = { text: '#2B2118', mute: '#6E6153', acc: '#7A1B2D', line: '#E3D3B4', tint: '#FBF4E4', gold: '#C59B27', cut: '#C0392B' };
    // අකුරු වර්ණය: තද පසුබිම මත (සුදු අකුරු) අළු හා රතු අකුරු නොපෙනෙන බැවින් ලා වර්ණ යොදයි
    const ink = (st, color) => { const dark = color === '#FFFFFF'; return /x/.test(st) ? (dark ? '#FFB4A8' : COL.cut) : /a/.test(st) ? (dark ? '#F3D58A' : COL.acc) : /m/.test(st) ? (dark ? '#F0DDC0' : COL.mute) : color || COL.text; };
    const runsOf = r => (Array.isArray(r) ? r : [r]).filter(x => x != null && x !== '').map(x => Array.isArray(x) ? x : [String(x), '']);

    let ICON = null;                                                  // ශීර්ෂයේ යෙදුම් අයිකනය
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
                g.font = font(px, r.st); g.fillStyle = ink(r.st, color);
                // එකම run එකේ පළල නැවත මැන අකුරු එකට සිටින සේ ඇඳීම
                g.fillText(r.s, x, base); const w = g.measureText(r.s).width;
                if (/x/.test(r.st)) { g.strokeStyle = COL.cut; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 1, base - px * .02); g.lineTo(x + w + 1, base - px * .62); g.stroke(); }
                x += w;
            });
        }
        function para(runs, o) {
            o = Object.assign({ px: 25, lh: 1.72, x: MX, w: CW, after: 10 }, o);
            const h = o.px * o.lh, fl = o.just && flow(runs, o.px, o.w), ls = fl || wrap(runs, o.px, o.w);
            ls.forEach((L, i) => { need(h); if (o.mark && !i) { g.font = font(o.px, 'b'); g.fillStyle = COL.acc; g.fillText(o.mark, o.x - o.markW, y + h * .7); } if (o.bar) { g.fillStyle = COL.gold; g.fillRect(o.x - 18, y + 2, 5, h); } if (fl) just(L, o.x, y + h * .7, o.px, o.w, o.color); else line(L, o.x, y + h * .7, o.px, o.color, o.align, o.w); y += h; });
            y += o.after;
        }
        const rule = c => { g.strokeStyle = c || COL.line; g.lineWidth = 1.5; g.beginPath(); g.moveTo(MX, y); g.lineTo(W - MX, y); g.stroke(); };
        // තීරු කිහිපයක පේළියක් (එක් පේළියක් පිටු දෙකකට නොබෙදේ)
        function row(cells, xs, ws, px, fill, color) {
            const h = px * 1.68, ls = cells.map((c, i) => wrap(c, px, ws[i])), n = Math.max(1, ...ls.map(l => l.length)), tall = n * h + 14;
            if (tall < BOT - TOP) need(tall);
            if (fill) { g.fillStyle = fill; g.fillRect(MX, y, CW, tall); }
            for (let k = 0; k < n; k++) { if (y + h > BOT) newPage(); ls.forEach((l, i) => l[k] && line(l[k], xs[i], y + 7 + h * .7, px, color)); y += h; }
            y += 14; if (!color) rule();
        }
        const draw = {
            title: b => para([[b.text, 'b']], { px: 56, lh: 1.5, align: 'center', color: COL.acc, after: 0 }),
            roman: b => para(b.text, { px: 26, align: 'center', color: COL.mute, after: 2 }),
            lead: b => para(b.text, { px: 28, align: 'center', after: 16 }),
            h: b => { need(270); y += 18; g.fillStyle = COL.tint; const ls = wrap([[b.text, 'b']], 29, CW - 40), h = ls.length * 48 + 12; g.fillRect(MX, y, CW, h); g.fillStyle = COL.acc; g.fillRect(MX, y, 7, h); ls.forEach((L, i) => line(L, MX + 24, y + 42 + i * 48, 29, COL.acc)); y += h + 14; },
            sub: b => { need(90); para([[b.text, 'b']], { px: 25, after: 4, color: COL.acc }); },
            p: b => para(b.runs, { just: 1, after: b.after === undefined ? 10 : b.after }),
            note: b => para(b.runs, { px: 21, lh: 1.65, color: COL.mute, after: 10 }),
            li: b => { need(60); para(b.runs, { x: MX + 46, w: CW - 46, mark: b.no, markW: 46, after: 4 }); },
            inner: b => para(b.runs, { just: 1, px: 23, x: MX + 70, w: CW - 70, bar: 1, after: 6 }),
            kv: b => { need(70); rule(); y += 6; const s = y, pg = pages.length; para(b.key, { px: 21, w: 250, color: COL.mute, after: 0 }); const e = y; if (pages.length === pg) { y = s; para(b.runs, { x: MX + 270, w: CW - 270, after: 6 }); if (pages.length === pg) y = Math.max(y, e); } else para(b.runs, { x: MX + 270, w: CW - 270, after: 6 }); },
            quote: b => { need(110); para(b.runs, { just: 1, x: MX + 26, w: CW - 26, bar: 1, after: 0 }); para(b.cite, { px: 20, lh: 1.6, x: MX + 26, w: CW - 26, color: COL.mute, bar: 1, after: 14 }); },
            step: b => { if (b.end) need(170); row([[[b.no, 'ab']], b.runs, b.rule], [MX + 18, MX + 62, MX + 520], [40, 441, CW - 535], 23, +b.no % 2 ? '' : '#FCF8EE'); },
            result: b => { need(90); y += 12; box(MX, y, CW, 66, 18, COL.acc); g.font = font(23, 'b'); g.fillStyle = '#F3D58A'; const t = 'සිද්ධ රූපය'; g.fillText(t, MX + 26, y + 42); line(wrap([[b.text, 'b']], 29, CW - 260)[0] || [], MX + 50 + g.measureText(t).width, y + 44, 29, '#FFFFFF'); y += 88; },
            table: b => { const c = [MX + 18, MX + 218, MX + 645], w = [185, 410, CW - 665], head = () => row(b.head.map(x => [[x, 'b']]), c, w, 23, COL.acc, '#FFFFFF'); need(170); head(); b.rows.forEach((r, i) => { const n = Math.max(...r.map((x, k) => wrap(x, 23, w[k]).length)) * 23 * 1.68 + 14; if (y + n > BOT) { newPage(); head(); } row(r, c, w, 23, i % 2 ? '#FCF8EE' : ''); }); y += 12; }
        };
        /* ---------- වාක්‍ය පරිවර්තන පිටුව ---------- */
        const box = (x, t, w, h, r, fill, stroke, lw) => { g.beginPath(); g.moveTo(x + r, t); g.arcTo(x + w, t, x + w, t + h, r); g.arcTo(x + w, t + h, x, t + h, r); g.arcTo(x, t + h, x, t, r); g.arcTo(x, t, x + w, t, r); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); } };
        function wheel(cx, cy, R, c) {
            g.strokeStyle = g.fillStyle = c; g.lineWidth = R * .11; g.lineCap = 'round';
            [R * .8, R * .2].forEach(q => { g.beginPath(); g.arc(cx, cy, q, 0, 7); g.stroke(); });
            for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, X = Math.cos(a), Y = Math.sin(a); g.beginPath(); g.moveTo(cx + X * R * .2, cy + Y * R * .2); g.lineTo(cx + X * R * .8, cy + Y * R * .8); g.stroke(); g.beginPath(); g.arc(cx + X * R, cy + Y * R, R * .075, 0, 7); g.fill(); }
        }
        // දෙපස සමව (justify): ඡේදයේ අවසන් පේළිය හැර
        const breaks = runs => { const T = [[]]; runsOf(runs).forEach(([t, st]) => t.split('\n').forEach((q, i) => { if (i) T.push([]); if (q) T[T.length - 1].push([q, st]); })); return T; };
        function flow(runs, px, width) { const out = []; breaks(runs).forEach(q => { const ls = wrap(q, px, width).filter(L => L.length); ls.forEach((L, i) => out.push({ L, last: i === ls.length - 1 })); }); return out; }
        function just(o, x0, base, px, width, color, align) {
            const L = o.L.map(q => Object.assign({}, q)), e = L[L.length - 1]; e.s = e.s.replace(/\s+$/, '');
            const wd = []; L.forEach(q => q.s.split(/(\s+)/).forEach(k => { if (k) { g.font = font(px, q.st); wd.push({ s: k, st: q.st, sp: /^\s/.test(k), w: g.measureText(k).width }); } }));
            const tot = wd.reduce((a, q) => a + q.w, 0), n = wd.filter(q => q.sp).length, g0 = align === 'center' || o.last || !n ? 0 : (width - tot) / n, gap = g0 > px * 0.9 ? 0 : g0;   // දිගු පද නිසා හිඩැස් විශාල නම් සම නොකරයි
            let x = align === 'center' ? x0 + (width - tot) / 2 : x0;
            wd.forEach(q => { if (!q.sp) { g.font = font(px, q.st); g.fillStyle = ink(q.st, color); g.fillText(q.s, x, base); } x += q.w + (q.sp ? gap : 0); });
        }
        // පාට පසුබිමක් සහිත කොටුව; දිගු පාඨයක් පිටු කිහිපයකට නිසි ලෙස බෙදේ
        function panel(o) {
            const h = o.px * o.lh, ls = flow(o.runs, o.px, CW - 88); let i = 0;
            while (i < ls.length) {
                const lab = !i && o.label ? 46 : 0; if (y + 56 + lab + h * Math.min(2, ls.length - i) > BOT) newPage();
                const n = Math.max(1, Math.min(ls.length - i, Math.floor((BOT - y - 56 - lab) / h))), H1 = n * h + 48 + lab;
                box(MX, y, CW, H1, 20, o.fill, o.stroke, 2); if (o.inner) box(MX + 8, y + 8, CW - 16, H1 - 16, 14, null, o.inner, 1);
                if (lab) { g.font = font(22, 'b'); g.fillStyle = o.labColor || COL.acc; const w = g.measureText(o.label).width; g.fillText(o.label, o.align === 'center' ? MX + (CW - w) / 2 : MX + 44, y + 50); }
                for (let k = 0; k < n; k++) just(ls[i + k], MX + 44, y + 22 + lab + k * h + h * .7, o.px, CW - 88, o.color, o.align);
                i += n; y += H1 + 22;
            }
        }
        function chips(list, o) {                                         // [{runs}] එකින් එක; o.arrow නම් අතර ඊතල
            const px = 25, H1 = 54, pad = 20, gap = o.arrow ? 40 : 14; let x = MX + (o.x || 0); need(H1 + 14);
            const first = x; list.forEach((c, i) => {
                const max = CW - (o.x || 0) - pad * 2, ls = wrap(c, px, max), w = Math.min(max, Math.max(...ls.map(L => L.reduce((a, q) => a + q.w, 0)))) + pad * 2, h = H1 + (ls.length - 1) * 42;
                if (x > first && x + w > W - MX) { x = first; y += H1 + 14; }
                need(h + 14); box(x, y, w, h, 16, o.fill, o.stroke, 1.5); ls.forEach((L, k) => line(L, x + pad, y + 37 + k * 42, px));
                if (ls.length > 1) { y += h + 14; x = first; if (i < list.length - 1) need(H1 + 14); return; }
                x += w; if (o.arrow && i < list.length - 1) { g.fillStyle = COL.gold; g.beginPath(); g.moveTo(x + 14, y + 18); g.lineTo(x + 27, y + 27); g.lineTo(x + 14, y + 36); g.fill(); } x += gap;
            });
            if (x > first) y += H1 + 14;
        }
        Object.assign(draw, {
            cover: b => {
                g.fillStyle = COL.acc; g.fillRect(0, 0, W, 212); g.fillStyle = COL.gold; g.fillRect(0, 212, W, 6);
                if (ICON) { g.save(); box(MX, 40, 132, 132, 28); g.clip(); g.drawImage(ICON, MX, 40, 132, 132); g.restore(); box(MX, 40, 132, 132, 28, null, '#E8C66A', 3); } else wheel(MX + 58, 106, 52, '#E8C66A'); line(wrap([[b.text, 'b']], 50, CW - 180)[0], MX + 164, 104, 50, '#FFFFFF'); line(wrap(b.sub, 23, CW - 180)[0], MX + 164, 154, 23, '#F0DDC0'); y = 258;
            },
            pali: b => panel({ runs: [[b.text, 'b']], px: b.big ? (b.text.length > 34 ? 34 : 46) : 32, lh: 1.75, align: b.center ? 'center' : '', label: b.label, fill: COL.tint, stroke: COL.gold, inner: '#E9D6A8' }),
            hero: b => panel(Object.assign({ runs: b.runs, label: b.label }, String(b.runs).length > 500 ? { px: 27, lh: 1.8, fill: '#FBF3F3', stroke: COL.acc } : { px: 30, lh: 1.8, labColor: '#F3D58A', fill: COL.acc, color: '#FFFFFF' })),   // දිගු නම් ලා පසුබිම: කියවීමට හා මුද්‍රණයට පහසුයි
            sen: b => { need(330); y += 16; box(MX, y, CW, 60, 30, '#F1E1E3'); line(wrap([[b.text, 'b']], 27, CW - 60)[0], MX, y + 41, 27, COL.acc, 'center', CW); y += 80; },
            num: b => { need(b.keep || 170); y += 14; g.fillStyle = COL.acc; g.beginPath(); g.arc(MX + 23, y + 23, 23, 0, 7); g.fill(); g.font = font(25, 'b'); g.fillStyle = '#FFFFFF'; const n = String(b.no); g.fillText(n, MX + 23 - g.measureText(n).width / 2, y + 32); { let z = 29; while (z > 20 && wrap([[b.text, 'b']], z, CW - 80).length > 1) z--; line(wrap([[b.text, 'b']], z, CW - 70)[0], MX + 62, y + 33, z, COL.acc); } g.font = font(29, 'b'); const x = MX + 62 + g.measureText(b.text).width + 22; g.fillStyle = COL.line; g.fillRect(x, y + 23, Math.max(0, W - MX - x), 2); y += 64; },
            words: b => { chips(b.list.map(x => [[x, 'b']]), { fill: '#FFFFFF', stroke: '#DDC9A0' }); y += 6; },
            anvaya: b => {
                b.clauses.forEach((c, i) => { need(80); const many = b.clauses.length > 1; if (many) { g.fillStyle = COL.gold; g.fillRect(MX, y + 4, 5, 46); } chips(c.map(t => t.split(/(\([^)]*\))/).filter(Boolean).map(q => [q, /^\(/.test(q) ? 'm' : 'b'])), { x: many ? 24 : 0, fill: COL.tint, stroke: COL.gold, arrow: 1 }); if (i < b.clauses.length - 1) y += 8; });
                y += 6;
            },
            rel: b => {
                const xs = [18, 210, 438, 796], ws = [180, 212, 336, 250], st = ['b', '', '', 'm'], px = [25, 24, 22, 21];
                const head = () => { g.fillStyle = COL.acc; g.fillRect(MX, y, CW, 50); ['පදය', 'අර්ථය', 'සම්බන්ධය', 'ව්‍යාකරණය'].forEach((h, i) => line(wrap([[h, 'b']], 22, ws[i])[0], MX + xs[i], y + 34, 22, '#FFFFFF')); y += 50; };
                need(170); head();
                const R = b.rows.map(q => {
                    const c = [q[0], q[1] || '', q[2] || '', q.slice(3).join(' · ')], ls = c.map((t, i) => wrap([[t, i ? st[i] : /^\(/.test(t) ? 'bm' : 'ba']], px[i], ws[i])), h = Math.max(...ls.map(l => l.length)) * 38 + 20; return { ls, h };
                });
                R.forEach(({ ls, h }, n) => {                              // අවසන් පේළි දෙක එකට: තනි පේළියක් ඊළඟ පිටුවට නොයයි
                    if (y + h + (n === R.length - 2 && n ? R[n + 1].h : 0) > BOT) { newPage(); head(); }
                    if (n % 2) { g.fillStyle = '#FCF8EE'; g.fillRect(MX, y, CW, h); }
                    ls.forEach((l, i) => l.forEach((L, k) => line(L, MX + xs[i], y + 37 + k * 38, px[i]))); y += h; rule();
                });
                y += 16;
            },
            text: b => { const px = b.px || 25, h = px * 1.75; flow(b.runs, px, CW - 24).forEach((o, i) => { need(h); if (b.dot && !i) { g.fillStyle = COL.gold; g.beginPath(); g.arc(MX + 7, y + h * .5, 5, 0, 7); g.fill(); } just(o, MX + 24, y + h * .7, px, CW - 24, b.color); y += h; }); y += b.after === undefined ? 10 : b.after; }
        });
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
        if (m.blocks.some(b => b.t === 'cover') && !ICON) { const im = new Image(); im.src = 'icons/rs-512.png'; try { await Promise.race([im.decode(), new Promise((r, no) => setTimeout(no, 4000))]); ICON = im; } catch (e) { /* අයිකනය නැත්නම් ධර්ම චක්‍රය අඳියි */ } }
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
