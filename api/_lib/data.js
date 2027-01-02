// AI සම්බන්ධතාව (MCP) සඳහා දත්ත: ඇප් එකේම data/ ගොනු index.html හි අනුපිළිවෙලින් කියවයි.
// එබැවින් වෙනම පිටපතක් නැත — ඇප් එකේ දත්ත වෙනස් කළ විට AI එකටද අලුත් දත්තම ලැබේ.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');
const SITE = 'https://rupasiddhi.github.io/R-S/';   // ඇප් එක; MCP ලිපිනය https://rupasiddhi.vercel.app/mcp
const KHANDA = { '1_sandhi': 'සන්ධිකණ්ඩ', '2_nama': 'නාමකණ්ඩ', '3_karaka': 'කාරකකණ්ඩ', '4_samasa': 'සමාසකණ්ඩ', '5_taddhita': 'තද්ධිතකණ්ඩ', '6_akhyata': 'ආඛ්‍යාතකණ්ඩ', '7_kitaka': 'කිතකකණ්ඩ (කිබ්බිධාන)' };
const EXTRA = { '1_sandhi': 'Sandhi', '2_nama': 'Nama', '3_karaka': 'Karaka', '4_samasa': 'Samasa', '5_taddhita': 'Taddhita', '6_akhyata': 'Akhyata', '7_kitaka': 'Kitaka' };
const ANGA = [['sambandha', 'සම්බන්ධය'], ['pada', 'පදය'], ['padattha', 'පදාර්ථය'], ['padaviggaha', 'පදවිග්‍රහය'], ['chodana', 'චෝදනාව'], ['parihara', 'පරිහාරය']];

/* ---------- පාඨ සැකසීම ---------- */
// ‘පදං’ අංගයේ පද බෙදීම පාළියට පෙර: (වා + පරො + අසරූපා) පද - 3
const splitFirst = (pali, si) => {
    const m = /^(<b>\([^()]+\)<\/b> පද - \d+(?:<br>[^<]+ \(\d+\)\.)?)(?:<br>)?/.exec(si || '');
    return (m ? text(m[1]) + '\n' : '') + [pali, m ? si.slice(m[0].length) : si].filter(Boolean).map(text).join('\n  [සිංහල] ');
};
// ග්‍රන්ථ සාධක සහිත ෂඩාකාර කොටසක්: පාළිය, සිංහල තේරුම, මූලාශ්‍රය
const cited = d => `- ${d.l}: ${[d.pali, d.sinhala].filter(Boolean).map(text).join('\n  [සිංහල] ')}\n  (${d.grantha}, ${d.sutraya}, පිටුව: ${d.pituwa}, මුද්‍රණය: ${d.mudrana}; ${d.warga}${d.sanna ? '; සිංහලය: ' + d.sanna : d.pali_src ? '; පාළි පේළිය: ' + d.pali_src : d.pali ? '; සිංහලය මේ ඇප් එකට සකස් කළකි' : ''})`;
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', zwj: '\u200d', zwnj: '\u200c', '#39': "'" };
function text(h) {                                          // HTML → සරල පාඨය (**තද අකුරු** රැකගෙන)
    if (typeof h !== 'string') return '';
    return h.replace(/<sup[^>]*sn-mark[^>]*>.*?<\/sup>/g, '')
        .replace(/<\/?(strong|b)(\s[^>]*)?>/g, '**').replace(/<li[^>]*>/g, '\n- ').replace(/<\/t[dh]>/g, ' | ')
        .replace(/<br\s*\/?>|<\/(p|div|tr|h\d|table|ul|ol|figure|figcaption|section)>/g, '\n').replace(/<\/?[a-z][^>]*>/gi, '')
        .replace(/&(#39|\w+);/g, (m, e) => ENT[e] || m).replace(/\*{4}/g, '').replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
// සෙවීමට: ZWJ/ZWNJ, තද ලකුණු ඉවත් කර, සිංහල දීර්ඝ ේ/ෝ පාළි ෙ/ො ලෙසම සලකයි
const norm = s => String(s).normalize('NFC').replace(/[\u200b-\u200d\ufeff*~]/g, '').replace(/ේ/g, 'ෙ').replace(/ෝ/g, 'ො').replace(/ඒ/g, 'එ').replace(/ඕ/g, 'ඔ')
    .toLowerCase().replace(/[^\u0d80-\u0dff0-9a-zāīūṅñṭḍṇḷṃ]+/g, ' ').trim();

// රෝම අකුරින් ලියූ පාළි (purisa, saññā) → සිංහල අකුරු
const V = { a: ['අ', ''], ā: ['ආ', 'ා'], i: ['ඉ', 'ි'], ī: ['ඊ', 'ී'], u: ['උ', 'ු'], ū: ['ඌ', 'ූ'], e: ['එ', 'ෙ'], o: ['ඔ', 'ො'] };
const C = { kh: 'ඛ', gh: 'ඝ', ch: 'ඡ', jh: 'ඣ', ṭh: 'ඨ', ḍh: 'ඪ', th: 'ථ', dh: 'ධ', ph: 'ඵ', bh: 'භ', k: 'ක', g: 'ග', ṅ: 'ඞ', c: 'ච', j: 'ජ', ñ: 'ඤ', ṭ: 'ට', ḍ: 'ඩ', ṇ: 'ණ', t: 'ත', d: 'ද', n: 'න', p: 'ප', b: 'බ', m: 'ම', y: 'ය', r: 'ර', l: 'ල', v: 'ව', w: 'ව', s: 'ස', h: 'හ', ḷ: 'ළ' };
function sinhala(s) {
    return s.normalize('NFC').toLowerCase().replace(/ṁ/g, 'ṃ').replace(/[a-zāīūṅñṭḍṇḷṃ]+/g, w => {
        let o = '', i = 0;
        while (i < w.length) {
            const c = C[w.slice(i, i + 2)] ? w.slice(i, i + 2) : w[i];
            if (C[c]) { i += c.length; const v = V[w[i]]; if (v) { o += C[c] + v[1]; i++; } else o += C[c] + '්'; }
            else if (V[c]) { o += V[c][0]; i++; } else if (c === 'ṃ') { o += 'ං'; i++; } else return w;
        }
        return o;
    });
}

/* ---------- දත්ත පූරණය ---------- */
let DB = null;
/* පෙළපොත් (data/18_books/*.json — tools/build_book.py): සූත්‍ර නොවන, සිසුන්ට උපකාරී ග්‍රන්ථ. ගොනුවක් එක් කළ විට ඉබේම මෙහි එයි */
function loadBooks() {
    const dir = path.join(ROOT, 'data', '18_books');
    return fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().map(f => {
        const b = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), top = {};
        b.sections.forEach(s => { if (!s.id.includes('-')) top[s.id] = s.title; });
        b.items = b.sections.map(s => { const p = top[s.id.split('-')[0]], name = s.id.includes('-') && p ? `${p} › ${s.title}` : s.title; return { id: `book:${b.id}:${s.id}`, book: b, s, name, title: `${b.title} — ${name}` }; });
        return b;
    }) : [];
}
const bookHead = b => `මූලාශ්‍රය: ${b.title} — ${b.author} (${b.level}). රූපසිද්ධි සූත්‍ර පෙළ නොවේ; පිළිතුරේ පොතේ නම සඳහන් කරන්න.`;
const renderBook = e => `# ${e.title}\n(id: ${e.id})\n${bookHead(e.book)}\n\n${e.s.text}`;
function renderContents(b) {
    return [`# ${b.title} (${b.title_en})`, `කර්තෘ: ${b.author}`, `මට්ටම: ${b.level}`, `සටහන: ${b.note}`, `${b.credit} — ${b.source}`, '', '## පටුන', ...b.items.map(e => `- ${e.s.id}: ${e.name}`)].join('\n');
}
function load() {
    if (DB) return DB;
    const w = {}; w.window = w; vm.createContext(w);
    const khandaOf = {};
    for (const m of fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="(data\/([0-7]_[^/"]+)\/[^"]+\.js)"/g)) {
        const before = new Set(Object.keys(w.SuttaDatabase || {}));
        vm.runInContext(fs.readFileSync(path.join(ROOT, m[1]), 'utf8'), w, { filename: m[1] });
        Object.keys(w.SuttaDatabase || {}).forEach(k => { if (!before.has(k)) khandaOf[k] = m[2]; });
    }
    const suttas = [], padas = [], byId = new Map(), sections = [];
    for (const [sub, list] of Object.entries(w.SuttaDatabase)) {
        const khanda = khandaOf[sub];
        sections.push({ id: sub, khanda, name: list[0].sub_khanda_name, pada: !!list[0].derivations, first: list[0].sutta_number, last: list.filter(x => !x.is_appendix).at(-1).sutta_number, count: list.length });
        list.forEach((r, i) => {
            const pada = !!r.derivations, n = r.sutta_number;
            const id = pada ? `pada:${sub}:${i + 1}` : r.is_appendix ? 'alphabet' : n === 0 ? 'intro:' + khanda.slice(2) : 'sutta:' + n;
            const name = String(r.sutta_name || r.word).replace(/^\S+\.\s+(?=\S)/, '');
            const e = { id, r, sub, khanda, n, name, title: pada ? `${name} — ${r.sub_khanda_name}` : /^(sutta|intro)/.test(id) && n !== 0 ? `රූ. ${n}. ${name}` : name };
            (pada ? padas : suttas).push(e); byId.set(id, e);
        });
    }
    const books = loadBooks(); books.forEach(b => b.items.forEach(e => byId.set(e.id, e)));
    return (DB = { w, suttas, padas, byId, sections, books });
}

/* ---------- පෙන්වීම ---------- */
const vibhattiNote = require('../../js/vibhatti-note.js'), kitakaLinks = require('../../js/kitaka-links.js');
const steps = a => (a || []).map((s, i) => { const n = vibhattiNote(a, i); return `  ${i + 1}. ${text(s.formula)} — ${text(s.rule)}${n ? `\n     [සටහන: ${n}]` : ''}`; }).join('\n');
const list = a => (Array.isArray(a) ? a : a ? [a] : []).map(x => text(typeof x === 'string' ? x : JSON.stringify(x))).filter(Boolean);
const LINKS = 'මෙම සූත්‍රයට අදාළ කිතක පද සාධන (සම්පූර්ණ සාධනය: rs_sadhana)';
const extra = (db, e, kind) => (db.w[EXTRA[e.khanda] + kind] || {})[e.n] || [];

// සූත්‍රයක කොටස්: [යතුර, මාතෘකාව, පාඨය]
function parts(e) {
    const db = load(), r = e.r, out = [], add = (k, t, v) => { if (v && String(v).trim()) out.push([k, t, String(v).trim()]); };
    const real = e.id.startsWith('sutta:');
    add('sutta', 'සූත්‍රාර්ථය', text(r.sutta_meaning) || text(r.meaning));
    add('sutta', 'සූත්‍ර විස්තර', [r.sutta_type && 'වර්ගය: ' + r.sutta_type, r.role && 'වර්ගය: ' + r.role, r.pada_cheda && 'පදච්ඡේදය: ' + r.pada_cheda, typeof r.anuvattana === 'string' && r.anuvattana && 'අනුවෘත්තිය: ' + r.anuvattana, (r.kac_number || r.kac) && 'කච්චායන අංකය: ' + (r.kac_number || r.kac)].filter(Boolean).map(text).join('\n'));
    if (r.paras) {
        add('vutti', 'වුත්ති හා සන්නය', r.paras.map(p => text(p.html) + (p.sanna || []).map(s => '\n  [සන්නය] ' + text(s.html)).join('')).join('\n\n'));
        add('notes', 'පාදසටහන්', text(r.footnotes));
    } else {
        add('vutti', 'වුත්ති (පාළි)', text(r.vutti));
        add('vutti', 'වුත්ති තේරුම', text(r.vutti_meaning));
        add('sanna', 'වුත්ති සන්නය', text(r.vutti_sanna));
        (r.vutti_sanna_notes || []).forEach(n => add('sanna', `සන්නයේ අධෝලිපිය (“${n.after}”)`, n.paras.map(text).join('\n')));
    }
    const s = r.shadakara;
    if (s) add('shadakara', 'ෂඩාකාරය', ANGA.map(([k, t]) => Array.isArray(s[k]) ? `**${t}:**\n` + s[k].map(cited).join('\n') : (s[k + '_pali'] || s[k]) && `**${t}:** ${splitFirst(s[k + '_pali'], s[k])}`).filter(Boolean).join('\n'));
    add('vutti', 'විවරණය', text(r.extended_commentary));
    const ex = (r.examples || []).concat(real ? (db.w.SandhiExtraExamples || {})[r.sutta_name] || [] : []);
    add('examples', 'සෑදුණු පද', list(r.formed_words).join('\n'));
    add('examples', 'ප්‍රත්‍යුදාහරණ', list(r.counter_examples).join('\n'));
    add('examples', 'පද සාධනය (පියවරෙන් පියවර)', ex.filter(x => x && x.word).map(x => `${text(x.word)}${x.steps ? '\n' + steps(x.steps) : ''}${x.final_result ? '\n  = ' + text(x.final_result) : ''}${(x.notes || []).map(t => '\n  [සටහන] ' + text(t)).join('')}`).join('\n'));
    if (real) add('examples', LINKS, kitakaLinks(db.w.SuttaDatabase, e.sub, r).map(o => `- ${text(o.item.word)}: ` + (o.at.length ? o.at.map(i => `පියවර ${i + 1}. ${text(o.item.stem_steps[i].formula)}`).join('; ') : o.notes.map(text).join(' ')) + ` (id: pada:${o.item.sub_khanda_id}:${o.item.sutta_number})`).join('\n'));
    if (e.id === 'alphabet') {
        const a = r.pali_alphabet;
        add('sutta', 'අක්ෂර', a.rows.map(q => `${q.si} (${q.en}): ` + a.columns.map(c => (q.cells[c.id] || []).map(x => `${x[0]} ${x[1]} [${c.si}${c.sub ? ', ' + c.sub : ''}]`).join(', ')).filter(Boolean).join('; ')).join('\n'));
    }
    if (e.n !== 0 || e.id.startsWith('intro:')) {
        const t = e.id === 'alphabet' ? [] : extra(db, e, 'Tika'), n = e.id === 'alphabet' ? [] : [].concat(extra(db, e, 'SuttaNotes'), e.khanda === '3_karaka' ? (db.w.KarakaDocNotes || {})[e.n] || [] : []);
        add('tika', 'ටීකා හා විවරණ', t.map(x => `• ${x.source ? '(' + x.source + ') ' : ''}${text(x.pali)}${x.sanna ? '\n  [සන්නය] ' + text(x.sanna) : ''}`).join('\n\n'));
        add('notes', 'සටහන්', n.filter(x => x.html).map(x => `• ${x.title ? text(x.title) + '\n  ' : ''}${text(x.html)}`).join('\n\n'));
        if (e.id === 'intro:karaka') add('notes', 'කාරක හැඳින්වීම', (db.w.KarakaIntroNotes.sections || []).map(x => `**${x.title}**\n${text(x.html)}`).join('\n\n'));
    }
    return out;
}

const heading = e => `# ${e.title}\n(${KHANDA[e.khanda]} › ${e.r.sub_khanda_name}; id: ${e.id})`;
const CORE = ['sutta', 'vutti', 'shadakara', 'examples', 'sanna'];
function renderSutta(e, want) {
    const all = parts(e), keep = want && want.length ? want : CORE;
    const rest = [...new Set(all.map(p => p[0]).filter(k => !keep.includes(k)))];
    return heading(e) + '\n\n' + all.filter(p => keep.includes(p[0])).map(p => `## ${p[1]}\n${p[2]}`).join('\n\n') + (rest.length ? `\n\n(තවත් කොටස් ඇත: ${rest.join(', ')} — parts මගින් ඉල්ලන්න)` : '');
}

const same = (a, b) => norm(a) === norm(b);
function renderPada(e, form) {
    const r = e.r, d = r.derivations || [];
    let pick = form ? d.filter(x => same(x.word, form) || same(x.final_result || '', form)) : [];
    if (form && !pick.length) pick = d.filter(x => norm(`${x.vibhatti} ${x.vacana || ''}`).includes(norm(form)));
    const head = [r.meaning && 'තේරුම: ' + r.meaning, [r.linga, r.ending].filter(Boolean).join(', '), r.sutta_refs && 'අදාළ සූත්‍ර: ' + r.sutta_refs, r.similar_words && 'මෙසේම වරනැඟෙන පද: ' + r.similar_words, r.source_ref && 'මූලාශ්‍රය: ' + r.source_ref].filter(Boolean).map(text).join('\n');
    const out = [heading(e), head];
    if (!r.hide_declension && !pick.length) {
        const cell = a => list(a).join(', ') || '—';
        const forms = (key, v) => d.filter(x => x.vibhatti_key === key && x.vacana === v).map(x => x.word);
        out.push('## වරනැඟීම\n| විභක්තිය | එකවචන | බහුවචන |\n|---|---|---|\n' + (r.declension || []).map(c => `| ${c.vibhatti} | ${cell(c.eka || forms(c.key, 'එකවචන'))} | ${cell(c.bahu || forms(c.key, 'බහුවචන'))} |`).join('\n'));
    }
    if (!pick.length && (r.stem_steps || []).length) out.push('## ප්‍රකෘතිය සෑදීම\n' + steps(r.stem_steps));
    if (pick.length || r.hide_declension) (pick.length ? pick : d.slice(0, 2)).forEach(x => out.push(`## ${text(x.word)} — ${[x.vibhatti, x.vacana].filter(Boolean).join(' ')}\n${steps(x.steps)}\n  = ${text(x.final_result || x.word)}`));
    else out.push(form ? `“${form}” රූපය මෙහි නැත. ඉහත වගුවෙන් රූපයක් form ලෙස දෙන්න.` : '(රූපයක සම්පූර්ණ සාධනය සඳහා form ලෙස එම රූපය හෝ “තතියා එකවචන” වැනි විභක්තියක් දෙන්න)');
    if ((r.notes || []).length) out.push('## සටහන්\n' + list(r.notes).map(x => '- ' + x).join('\n'));
    return out.filter(Boolean).join('\n\n');
}

/* ---------- සෙවීම ---------- */
let IDX = null;
function index() {
    if (IDX) return IDX;
    const db = load();
    IDX = db.suttas.map(e => ({ e, name: norm(e.name), segs: parts(e).filter(p => p[1] !== LINKS).map(p => [p[0], p[1], p[2], norm(p[2])]) }))
        .concat(db.padas.map(e => ({ e, name: norm(e.r.word), pada: true, forms: (e.r.derivations || []).map(d => [d, norm(d.word)]), segs: [['pada', 'පද විස්තර', [e.r.meaning, e.r.similar_words].map(text).filter(Boolean).join(' · ')]].map(s => [...s, norm(s[2])]) })))
        .concat(db.books.flatMap(b => b.items.map(e => ({ e, name: norm(e.s.title), book: true, segs: [['book', b.title, e.s.text, norm(e.s.text)]] }))));
    return IDX;
}
function snippet(raw, terms) {                               // පළමු ගැළපීම අවට පාඨය; ZWJ නිසා ස්ථාන වෙනස් වන හෙයින් වචනයෙන් වචනය සසඳයි
    const words = raw.replace(/\*\*/g, '').split(/\s+/);
    let i = words.findIndex(x => norm(x).includes(terms[0].split(' ')[0])); if (i < 0) i = 0;
    const a = Math.max(0, i - 8);
    return (a ? '… ' : '') + words.slice(a, i + 18).join(' ') + (i + 18 < words.length ? ' …' : '');
}
const WEIGHT = { sutta: 12, vutti: 10, shadakara: 8, examples: 8, sanna: 6, pada: 6, notes: 4, tika: 4, book: 5 };
function search(q, { khanda, kind, limit = 10 } = {}) {
    q = String(q || '').slice(0, 200);
    const nq = norm(sinhala(q)), terms = nq.split(' ').filter(Boolean);
    if (!terms.length) return { total: 0, hits: [] };
    const num = /^(?:(?:රූ|සූ|rū|ru|sutta|sutra)\s*)?(\d{1,3})$/.exec(norm(q)), hits = [];
    for (const x of index()) {
        if (khanda && x.e.khanda !== khanda) continue;
        if (kind && kind !== (x.book ? 'book' : x.pada ? 'pada' : 'sutta')) continue;
        let score = 0, best = null, form = '';
        if (num && x.book) continue;
        if (num) {                                           // අංකයක් පමණක් නම්: රූපසිද්ධි අංකය, ඉන්පසු කච්චායන අංකය
            const kac = String(x.e.r.kac_number || x.e.r.kac || '').match(/\d+/);
            const by = !x.e.id.startsWith('sutta:') ? '' : x.e.n === +num[1] ? 'රූපසිද්ධි' : kac && kac[0] === num[1] ? 'කච්චායන' : '';
            if (by) hits.push({ id: x.e.id, title: x.e.title, khanda: KHANDA[x.e.khanda], score: by === 'රූපසිද්ධි' ? 2 : 1, snippet: `${by} අංකය ${num[1]}` });
            continue;
        }
        if (x.name === nq) score += 100; else if (terms.every(t => x.name.includes(t))) score += 50;
        if (x.pada) { const f = x.forms.find(f => f[1] === nq); if (f) { score += 70; form = f[0].word; best = `${f[0].word} — ${[f[0].vibhatti, f[0].vacana].filter(Boolean).join(' ')}`; } }
        for (const s of x.segs) {
            if (!terms.every(t => s[3].includes(t))) continue;
            const phrase = terms.length > 1 && s[3].includes(nq) ? 10 : 0, whole = (' ' + s[3] + ' ').includes(' ' + nq + ' ') ? 5 : 0;
            score += WEIGHT[s[0]] + phrase + whole;
            if (!best) best = `${s[1]}: ${snippet(s[2], terms)}`;
        }
        if (score) hits.push({ id: x.e.id, title: x.e.title, khanda: x.book ? 'පෙළපොත' : KHANDA[x.e.khanda], score, snippet: best || '', ...(form && { form }) });
    }
    hits.sort((a, b) => b.score - a.score);
    return { total: hits.length, hits: hits.slice(0, limit) };
}

function findPada(word) {
    const n = norm(sinhala(word)), L = index().filter(x => x.pada);
    const head = L.filter(x => x.name === n), form = L.filter(x => x.forms.some(f => f[1] === n));
    return { head: head.map(x => x.e), form: form.filter(x => !head.includes(x)).map(x => x.e) };
}

function shadakaraIntro() {
    const out = [], skip = /^(id|icon|class|type|color|key)$/;
    (function walk(v, k) {
        if (typeof v === 'string') { if (!skip.test(k)) out.push(/title|heading/.test(k) ? `\n**${text(v)}**` : text(v)); }
        else if (Array.isArray(v)) v.forEach(x => walk(x, k)); else if (v && typeof v === 'object') Object.entries(v).forEach(([a, b]) => walk(b, a));
    })(load().w.ShadakaraDetails, '');
    return out.filter(Boolean).join('\n');
}

module.exports = { ROOT, SITE, KHANDA, load, parts, renderSutta, renderPada, renderBook, renderContents, search, findPada, sinhala, norm, heading, shadakaraIntro };
