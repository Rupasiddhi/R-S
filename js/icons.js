/* ඉමෝජි වෙනුවට එකම ශෛලියේ රේඛා අයිකන (SVG): මාතෘකා, පෙරහන, බොත්තම් හා වම් තීරුව.
   අයිකන පෙළේ වර්ණයම ගන්නා නිසා දිවා, රාත්‍රී හා සියලු පසුබිම් වර්ණවල පැහැදිලිව පෙනේ. */
(function () {
    'use strict';
    const P = {
        scope: '<path d="M6 18h9M3 21.5h18M13 21.5a6.5 6.5 0 0 0 1-12.6M9 13.5h3.5M10 6V3h3.5v3"/><rect x="8.5" y="6" width="5" height="7.5" rx="1.3"/>',
        book: '<path d="M12 6.5C10 5 7 4.5 3.5 4.8v13.4c3.5-.3 6.5.3 8.5 1.8 2-1.5 5-2.100 8.500-1.800V4.800C17 4.500 14 5 12 6.500zM12 6.500V20"/>',
        books: '<rect x="3.500" y="4" width="4.500" height="16" rx="1"/><rect x="8" y="4" width="4.500" height="16" rx="1"/><path d="m14 5.800 3.900-1 4 14.700-3.900 1z"/>',
        doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M8.500 13h7M8.500 16.500h5"/>',
        pen: '<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500zM14.500 6l3 3"/>',
        tag: '<path d="M3.500 12.500V5a1.500 1.500 0 0 1 1.500-1.500h7.500L21 12l-8.500 8.500z"/><circle cx="8" cy="8" r="1.300"/>',
        gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 2.800v3M12 18.200v3M2.800 12h3M18.200 12h3M5.500 5.500l2.100 2.100M16.400 16.400l2.100 2.100M18.500 5.500l-2.100 2.100M7.600 16.400l-2.100 2.100"/>',
        table: '<rect x="3.500" y="4.500" width="17" height="15" rx="2"/><path d="M3.500 9.500h17M3.500 14.500h17M10 9.500v10"/>',
        search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m20 20-4.700-4.700"/>',
        sliders: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>',
        link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
        text: '<path d="M4 6.500V5h16v1.500M12 5v14M9 19h6"/>',
        spark: '<path d="M12 3.500l1.900 5.100 5.100 1.900-5.100 1.900L12 17.500l-1.900-5.100L5 10.500l5.100-1.900zM18.500 15.500l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/>',
        share: '<path d="M12 15V3.500M8 7l4-3.500L16 7M6 11.500H5v9h14v-9h-1"/>',
        download: '<path d="M12 3.500V15M8 11.500l4 3.500 4-3.500M5 16v4.500h14V16"/>',
        warn: '<path d="M12 4 2.800 19.500h18.400zM12 10v4.500M12 17v.2"/>',
        leaf: '<path d="M5 19c0-9 5-14 15-14 0 10-5 14.500-12 14.500M5 21c1-5 4-8.500 9-10.500"/>',
        flower: '<path d="M12 20c-5 0-8.500-3-9-8 2.500 0 4.500.8 6 2.500C8.700 11 9.800 7 12 4c2.200 3 3.300 7 3 10.500 1.500-1.700 3.500-2.500 6-2.500-.5 5-4 8-9 8z"/>',
        folder: '<path d="M3.500 7a2 2 0 0 1 2-2H9l2 2.500h7.500a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
        phone: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M12 7v7M9 11.500l3 3 3-3"/>',
        tool: '<path d="M14.500 6.500a4 4 0 0 1 5-1l-2.700 2.700 1.500 1.500L21 7a4 4 0 0 1-5.500 5L8 19.500A2.100 2.100 0 0 1 5 16.500L12.500 9a4 4 0 0 1 2-2.500z"/>'
    };
    const M = { '🔬': 'scope', '📖': 'book', '📚': 'books', '📑': 'doc', '✍️': 'pen', '✍': 'pen', '🏷️': 'tag', '🏷': 'tag', '⚙️': 'gear', '📜': 'doc', '🧾': 'doc', '📘': 'books', '📗': 'book', '📕': 'books', '🔎': 'search', '🔍': 'search', '🎚️': 'sliders', '🎚': 'sliders', '🔗': 'link', '🔤': 'text', '🤖': 'spark', '📤': 'share', '📥': 'download', '⚠️': 'warn', '🌱': 'leaf', '⚜️': 'flower', '🗂️': 'folder', '🗂': 'folder', '📲': 'phone', '🚧': 'tool' };
    const KEYS = Object.keys(M).sort((a, b) => b.length - a.length);
    const TABLE_ICON = 'වරනැඟිල්ල';
    const SEL = '.pv-title, .section-heading, .heading-icon, .view-pada summary, .pv-checks label, .pv-pdf, .intro-icon, .sidebar-title, .install-icon, .dev-notice-icon, .pv-mhead, .pv-mhead b, .pv-comt, .pv-ch, .pv-open';
    const svg = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
    function one(el) {
        for (const n of el.childNodes) {
            if (n.nodeType !== 3 || !n.data.trim()) { if (n.nodeType === 1 && n.tagName !== 'INPUT') return; continue; }
            const t = n.data.replace(/^\s+/, ''), k = KEYS.find(x => t.startsWith(x)); if (!k) return;
            n.data = t.slice(k.length).replace(/^\uFE0F?\s*/, '');
            const b = document.createElement('span'); b.className = 'ic-w'; b.innerHTML = svg(M[k] === 'doc' && t.includes(TABLE_ICON) ? 'table' : M[k]);
            el.insertBefore(b, n); return;
        }
    }
    const run = r => { if (r.matches && r.matches(SEL)) one(r); if (r.querySelectorAll) r.querySelectorAll(SEL).forEach(one); };
    document.addEventListener('DOMContentLoaded', () => {
        run(document.body);
        new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) run(n); }))).observe(document.body, { childList: true, subtree: true });
    });
})();
