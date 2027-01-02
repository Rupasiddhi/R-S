// රූපසිද්ධි MCP server — Claude, ChatGPT, Gemini CLI වැනි AI මෙවලම්වලට රූපසිද්ධිය කියවීමට.
// ලිපිනය: https://rupasiddhi.vercel.app/mcp — කියවීමට පමණයි; ගිණුමක් හෝ යතුරක් අවශ්‍ය නැත; ප්‍රශ්න ගබඩා නොකරයි.
'use strict';
const D = require('./_lib/data.js'), TR = require('./_lib/translate.js'), PDF = require('./_lib/pdf.js'), GA = require('./_lib/gatha.js'), DH = require('./_lib/dhatu.js'), PG = require('./_lib/pothgula.js');

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const PAGE = 14000;                                          // පිළිතුරක උපරිම අකුරු ගණන; ඉතිරිය offset මගින්
const GPAGE = 30000;                                         // ගාථාවක සම්පූර්ණ විග්‍රහය එකවර ලැබිය යුතුය
const KH = Object.keys(D.KHANDA), PARTS = ['sutta', 'vutti', 'sanna', 'shadakara', 'examples', 'tika', 'notes'];
const ro = title => ({ title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });
const str = description => ({ type: 'string', description });

const TOOLS = [
    { name: 'rs_guide', description: 'Overview of the Rupasiddhi app (Padarūpasiddhi Pāḷi grammar with Sinhala sannaya and the ṣaḍākāra method): section list with sutta ranges, how to cite, sources. With topic "shadakara", explains the six-part ṣaḍākāra method.', inputSchema: { type: 'object', properties: { topic: { type: 'string', enum: ['overview', 'shadakara'] } } }, annotations: ro('Rupasiddhi guide') },
    { name: 'search', description: 'Search Rupasiddhi suttas, vutti, Sinhala sannaya, ṣaḍākāra, ṭīkā, examples, word derivations, and beginner textbooks. Sinhala script or romanised Pāḷi (e.g. "සරා සරෙ ලොපං", "purisena", "13"). All words must occur in the same part. Returns ids for fetch.', inputSchema: { type: 'object', properties: { query: str('Pāḷi or Sinhala words, a word form, or a sutta number'), khanda: { type: 'string', enum: KH, description: 'Limit to one kaṇḍa' }, kind: { type: 'string', enum: ['sutta', 'pada', 'book'], description: 'sutta = rules and commentary; pada = declined/derived words; book = beginner Pāḷi textbooks (lessons, exercises, vocabulary)' }, limit: { type: 'integer', minimum: 1, maximum: 50 } }, required: ['query'] }, annotations: ro('Search Rupasiddhi') },
    { name: 'fetch', description: 'Read one item by the id that search returned: "sutta:13", "pada:01b_pullinga_sadhana:1", "intro:karaka", "alphabet", "book:palibhasavatarana-1:5".', inputSchema: { type: 'object', properties: { id: str('Item id'), offset: { type: 'integer', minimum: 0, description: 'Continue a long text from this character' } }, required: ['id'] }, annotations: ro('Read an item') },
    { name: 'rs_sutta', description: 'Read a sutta by its Rūpasiddhi number (1–684; upasagga "උ1"…, nipāta "නි1"…). By default gives the meaning, vutti, sannaya, ṣaḍākāra and examples; ask for "tika" or "notes" through parts.', inputSchema: { type: 'object', properties: { number: str('Sutta number, e.g. "13"'), parts: { type: 'array', items: { type: 'string', enum: PARTS } }, offset: { type: 'integer', minimum: 0 } }, required: ['number'] }, annotations: ro('Read a sutta') },
    { name: 'rs_sadhana', description: 'Declension table and step-by-step derivation (pada sādhana) of a Pāḷi word, each step with its sutta. word is a headword or an inflected form, e.g. "පුරිස" or "purisena"; form selects one form or case ("තතියා එකවචන").', inputSchema: { type: 'object', properties: { word: str('Pāḷi word in Sinhala or roman script'), form: str('One form or case to derive fully'), offset: { type: 'integer', minimum: 0 } }, required: ['word'] }, annotations: ro('Derive a word') },
    { name: 'rs_dhatu', description: 'Look up a Pāḷi root (dhātu), or the root of a word: its meaning (artha), gaṇa, verb forms, and the derivations (viggaha) of its nouns, quoted from Dhātvatthavaṇṇanā (Ven. Kuḷupaṇa Vajirañāṇa, 1927) and the Pāli Dhātupāṭha. Use for questions such as “what is the root of buddho”, “meaning and gaṇa of the root පච”. Sinhala or roman script.', inputSchema: { type: 'object', properties: { word: str('A root (පච, gamu) or a word (බුද්ධො, gacchati)'), offset: { type: 'integer', minimum: 0, description: 'Continue a long text from this character' } }, required: ['word'] }, annotations: ro('Pāḷi root') },
    { name: 'rs_nirutti', description: 'Meaning of a Pāḷi word as the Aṭṭhakathā and Ṭīkā gloss it (with book and page), its renderings in printed Sinhala sannas, then etymology and Sinhala meanings from Ven. Waskaduwe Subhūti\'s Abhidhānappadīpikā-sūci (1893): roots, suffixes, viggaha, gender, commentary examples; and, for particles and prefixes (nipāta, upasagga), all senses with examples from Nipātaratanākara (1931). Use for “how is this word derived / what does it mean in the Abhidhānappadīpikā” and for the senses of ca, pana, iti, pati and so on. Sinhala or roman script.', inputSchema: { type: 'object', properties: { word: str('A Pāḷi word (බුද්ධො, akkhara, පන)'), offset: { type: 'integer', minimum: 0, description: 'Continue a long text from this character' } }, required: ['word'] }, annotations: ro('Pāḷi word etymology') },
    { name: 'rs_library', description: 'Library of older Sinhala and Pāḷi grammars and paraphrases. With sutta (a Rūpasiddhi number), returns how Sandehavighātanī, Kātyāyana Ṣaḍākāra Varṇanā, Tatvadīpikā (Bālāvatāra, in Sinhala) and Bālāvatāra Pucchāvissajjana explain that same sutta. With query, searches all books, or one book. With book alone, returns its contents; with book and section, the full text. Without arguments, lists the books: also Sandehavighātanī (Rūpasiddhi Pāḷi with its full Sinhala sannaya, suttas 1–329), Mahārūpasiddhiṭīkā (the complete Pāḷi ṭīkā), Saddasāratthajālinī sannaya, Padyāvabodhinī (Samantakūṭavaṇṇanā 1–105), Vinayamahānissaya (Samantapāsādikā), Amara Śabdāvalī (Sanskrit–Sinhala), Sinhala Śabdāvaliya.', inputSchema: { type: 'object', properties: { sutta: str('Rūpasiddhi sutta number, e.g. "13"'), query: str('Words to find, Sinhala or roman script'), book: str('Book id from the list'), section: str('Section number from the contents'), offset: { type: 'integer', minimum: 0, description: 'Continue a long text from this character' } } }, annotations: ro('Search the library') },
    { name: 'rs_book', description: 'Beginner Pāḷi textbooks in Sinhala, for students: lessons on cases, declension, tenses, participles, numerals and passive, with exercises and Pāḷi–Sinhala / Sinhala–Pāḷi vocabulary (Pālibhāsāvataraṇaya 1 by Ven. Polwatte Buddhadatta). Without section, returns the table of contents; with section (e.g. "5" or "5-1"), the full lesson.', inputSchema: { type: 'object', properties: { book: str('Book id; default: the first book'), section: str('Section id from the contents, e.g. "5" or "11-4"'), offset: { type: 'integer', minimum: 0 } } }, annotations: ro('Read a textbook') },
    { name: 'rs_translate', description: 'Prepare a Pāḷi passage for translation into Sinhala by the traditional anvaya method, as the Rupasiddhi app does. Returns the translation method and answer format, plus reference material for this passage: word analysis, the Buddha Jayanti translation if the passage is in the Tipiṭaka, and Aṭṭhakathā/Ṭīkā explanations. If the passage is a verse and want is full, it also returns the metre, garu/lahu, gaṇa and yati. You then write the translation from it. Use it whenever the user wants Pāḷi translated, glossed (සන්නය) or put in anvaya order. For a long text, pass all of it; the result says how to continue.', inputSchema: { type: 'object', properties: { text: { type: 'string', maxLength: 20000, description: 'The Pāḷi text, in Sinhala or roman script, exactly as the user gave it' }, want: { type: 'string', enum: Object.keys(TR.WANT), description: 'translation = only the plain Sinhala meaning; sannaya = only the word-by-word sannaya; both = sannaya and translation; full (default) = those plus padaccheda, word-relation table and anvaya' }, continued: { type: 'boolean', description: 'true for the second and later parts of a long text, to leave out the method already returned' } }, required: ['text'] }, annotations: ro('Translate Pāḷi') },
    { name: 'rs_gatha', description: 'Full analysis of a Pāḷi verse (gāthā), as on the app\'s verse page: metre (vutta) with its rule from Vuttodaya and Vuttālaṅkāra, garu/lahu of every syllable with the reason, gaṇa and mattā of each pāda, yati check, word analysis from Rūpasiddhi, the commentaries, root books and sannayas, the Buddha Jayanti translation and Aṭṭhakathā/Ṭīkā passages, plus the app\'s method for writing the Sinhala translation (sannaya, translation, padaccheda, word relations, anvaya). Use it for any question about a verse or its metre, garu, lahu or gaṇa. Show the user everything it returns, tables included; never work out garu/lahu, gaṇa or metre yourself.', inputSchema: { type: 'object', properties: { text: { type: 'string', maxLength: 4000, description: 'The verse in Sinhala or roman script, exactly as the user gave it, with its commas and line breaks' }, parts: { type: 'array', items: { type: 'string', enum: GA.PARTS }, description: 'Only if the user wants just some parts. Default: all' }, offset: { type: 'integer', minimum: 0, description: 'Continue a long result from this character' } }, required: ['text'] }, annotations: ro('Analyse a verse') },
    { name: 'rs_vutta', description: 'Pāḷi metres, for study and verse composition. With metre: its rule, gaṇa pattern, explanation and example verses. With metre and lines: checks each composed pāda syllable by syllable and says what to correct. With synonyms_of: synonyms from Abhidhānappadīpikā with their garu/lahu, to find a word that fits. With nothing: the list of metres. When composing a verse, check every line here before showing it, and correct it until it passes.', inputSchema: { type: 'object', properties: { metre: { type: 'string', maxLength: 80, description: 'Vuttodaya number or name, e.g. "92", "වසන්තතිලකා", "vaṃsaṭṭha", "siloka"' }, lines: { type: 'array', items: { type: 'string' }, maxItems: 4, description: 'The composed pādas in order, one per item (for the ariyā group, two half-verses)' }, synonyms_of: { type: 'string', maxLength: 60, description: 'A Pāḷi word' }, offset: { type: 'integer', minimum: 0 } } }, annotations: ro('Metres and composition') },
    { name: 'rs_pdf', description: 'Make a PDF with the Rupasiddhi logo and watermark that the user can save. Use this for every PDF of Sinhala or Pāḷi text. Never make that PDF with Python, ReportLab, a code tool or a file tool: they put Sinhala vowel signs and conjuncts in the wrong place. Call it only when the user asks for a PDF. Shows a card with a download button in the chat. For your own finished answer (a translation, sannaya, explanation, exercise), pass its full text as Markdown in content, unchanged and with its source lines. When it translates or explains a Pāḷi text, always begin content with the heading “## පාළි පාඨය” and that whole Pāḷi text in Sinhala script, even if the user does not ask for it, and then the answer with its own headings. For app text exactly as in the app, pass ids in items and do not copy that text into content. Both may be given: content comes first.', inputSchema: { type: 'object', properties: { title: { type: 'string', maxLength: 150, description: 'Title on the first page and file name, in the language of the document' }, subtitle: { type: 'string', maxLength: 200, description: 'Optional short line under the title' }, content: { type: 'string', maxLength: PDF.MAX, description: 'For a translation, first “## පාළි පාඨය” with the whole Pāḷi text, then the answer. Markdown: headings, paragraphs, **bold**, lists, > quotes, tables. No LaTeX: write “න + අසි → නසි” as plain text' }, items: { type: 'array', items: { type: 'string' }, maxItems: 10, description: 'App items to include in full: ids from search, e.g. "sutta:13", "pada:01b_pullinga_sadhana:1", "book:palibhasavatarana-1:5", "sadhana:purisena" for the derivation of a word form, or "gatha:" followed by a verse for its full verse analysis' } }, required: ['title'] }, annotations: ro('Make a PDF'), _meta: { ui: { resourceUri: PDF.URI }, 'ui/resourceUri': PDF.URI } }
].map(t => ({ name: t.name, title: t.annotations.title, ...t }));

const INSTRUCTIONS = `Rupasiddhi gives read-only access to the රූපසිද්ධි සංහිතා app: all 684 suttas of Padarūpasiddhi with vutti, Sinhala sannaya, the ṣaḍākāra analysis, ṭīkā, and step-by-step word derivations. It also analyses Pāḷi verses and their metres. Use it for Pāḷi grammar questions: suttas, sandhi, declension, kāraka, samāsa, taddhita, ākhyāta, kitaka, or how a word is formed.
Search or read before answering; do not give a sutta number or a derivation step from memory. Cite suttas as "රූ. 13". Say plainly when something is not in this data. Keep quoted Pāḷi and derivation steps exactly as returned. Answer in the user's language. Never write word formation in LaTeX (\\text, \\rightarrow, \\[ \\]); write it as plain text: න + අසි → නසි.
For the meaning, gaṇa or derivation from a root (dhātu), call rs_dhatu and quote its Pāḷi exactly, naming the book. If its roots differ from a Rūpasiddhi derivation, follow Rūpasiddhi and say what the other book gives.
For the meaning, derivation or senses of a word, or the uses of a particle or prefix, call rs_nirutti, and put the Aṭṭhakathā and Ṭīkā glosses before any dictionary. For what other grammars say about a sutta, or for a passage in an older book, call rs_library. Name the book for everything you quote from them; where they differ from Rūpasiddhi, say so.
It also holds beginner textbooks (rs_book, or search with kind "book"). For a beginner's question, an exercise, a simple declension or a vocabulary item, read the textbook too, and name the book and lesson. The textbook simplifies: where it differs from the suttas, follow Rūpasiddhi for grammar rules and say what differs. A textbook is not a source for sutta numbers. When a student asks about an exercise, explain the steps and mark an answer as yours, since the book gives no key.
To translate a Pāḷi passage into Sinhala, or to write its sannaya or anvaya, call rs_translate first and write the answer by the method and in the format it returns. If the user asks only for the meaning, or only for the sannaya, set want to match.
When rs_translate returns a verse analysis, put it in the answer in full.
For a Pāḷi verse (gāthā), its metre, garu/lahu, gaṇa or yati, call rs_gatha and give the user the whole result in the same order, as the app shows it: metre and rule, the garu/lahu table of every pāda, yati, words, Jayanti translation, commentary, and then your own full translation by the method it returns. Do not shorten the tables or compute garu/lahu yourself. To explain a metre or to compose or correct a verse, use rs_vutta.
After a full verse analysis or translation, offer a PDF in one short line. When the user asks for a PDF of an answer or of app text, call rs_pdf; never build the PDF yourself with Python, ReportLab or any code or file tool, since they break Sinhala letters. If the card does not appear, do not fall back to such a tool: give the user the paste page that rs_pdf names.`;

class UserError extends Error {}
// inputSchema අනුව පරීක්ෂාව: වැරදි අගයක් නිහඬව නොසලකා, නිවැරදි කළ හැකි පණිවිඩයක් දෙයි
function check(tool, a) {
    const S = tool.inputSchema, P = S.properties;
    const bad = m => { throw new UserError('Invalid arguments: ' + m); };
    for (const k of S.required || []) if (a[k] === undefined || a[k] === null || String(a[k]).trim() === '') bad(`"${k}" is required`);
    for (const [k, v] of Object.entries(a)) {
        const d = P[k]; if (!d) bad(`unknown field "${k}"; allowed: ${Object.keys(P).join(', ')}`);
        if (v === undefined || v === null) continue;
        if (d.type === 'string' && typeof v !== 'string' && typeof v !== 'number') bad(`"${k}" must be a string`);
        if (d.maxLength && String(v).length > d.maxLength) bad(`"${k}" is too long: at most ${d.maxLength} characters`);
        if (d.type === 'boolean' && typeof v !== 'boolean') bad(`"${k}" must be true or false`);
        if (d.type === 'integer' && (!Number.isInteger(+v) || +v < (d.minimum ?? -Infinity) || +v > (d.maximum ?? Infinity))) bad(`"${k}" must be a whole number${d.minimum !== undefined ? ' from ' + d.minimum : ''}${d.maximum !== undefined ? ' to ' + d.maximum : ''}`);
        if (d.type === 'array' && !Array.isArray(v)) bad(`"${k}" must be a list`);
        const en = d.enum || (d.items && d.items.enum), vals = Array.isArray(v) ? v : [v];
        if (en && vals.some(x => !en.includes(x))) bad(`"${k}" must be one of: ${en.join(', ')}`);
    }
}
function page(t, offset = 0, PAGE_ = PAGE) {
    const o = Math.max(0, Math.floor(+offset) || 0), s = t.slice(o, o + PAGE_), end = o + s.length;
    return s + (end < t.length ? `\n\n[තවත් ඇත: offset ${end} සිට — මුළු අකුරු ${t.length}]` : '');
}
function overview() {
    const db = D.load(), out = ['# රූපසිද්ධි සංහිතා', 'පදරූපසිද්ධියේ සූත්‍ර, වුත්ති, සිංහල සන්නය, ෂඩාකාරය, ටීකා හා පියවරෙන් පියවර පද සාධනය.', ''];
    for (const k of KH) {
        out.push(`## ${D.KHANDA[k]} (khanda: ${k})`);
        db.sections.filter(s => s.khanda === k).forEach(s => out.push(s.pada ? `- ${s.name}: පද ${s.count} (rs_sadhana)` : s.first === 0 ? `- ${s.name}: id intro:${k.slice(2)}` : `- ${s.name}: ${s.first}–${s.last}`));
    }
    out.push('## පෙළපොත් (rs_book; search kind: book)', ...db.books.map(b => `- ${b.title} — ${b.author}; ${b.level}; book: ${b.id}; කොටස් ${b.items.length}`));
    out.push('', '## භාවිතය', '- සූත්‍ර දක්වන්නේ “රූ. 13” ලෙසයි. කච්චායන අංකය ඇත්නම් එය වෙනම දක්වා ඇත.', '- පාළි හෝඩිය: id alphabet. ෂඩාකාර ක්‍රමය: rs_guide topic "shadakara".', '- [සන්නය] / [සිංහල] ලෙස සලකුණු කර ඇත්තේ පාළියට අදාළ සිංහල කොටසයි.', '', '## මූලාශ්‍ර', `- ඇප් එක: ${D.SITE}`, '- “මහාරූපසිද්ධිටීකා” ලෙස දක්වා ඇති කොටස් එම ටීකාවෙනි; පෙළපොත්වලින් ගත් කරුණු පොතේ නම සමඟ දක්වන්න.');
    return out.join('\n');
}
function get(id) {
    const db = D.load(), key = String(id || '').normalize('NFC').trim();
    const e = db.byId.get(key) || db.byId.get('sutta:' + key);
    if (!e) throw new UserError(`“${key.slice(0, 80)}” හමු නොවීය. සූත්‍ර අංක 1–684; පද සඳහා search භාවිත කරන්න.`);
    return e;
}
const ok = (t, structured) => ({ content: [{ type: 'text', text: t }], ...(structured && { structuredContent: structured }) });

function call(name, a) {
    if (name === 'rs_translate') return TR.translate(a).then(r => { if (r.error) throw new UserError(r.error); return ok(r.text); });
    if (name === 'rs_pdf') return PDF.make(a, get, UserError);
    if (name === 'rs_gatha' || name === 'rs_vutta') return (name === 'rs_gatha' ? GA.gatha(a) : GA.vutta(a)).then(r => { if (r.error) throw new UserError(r.error); return ok(page(r.text, a.offset, GPAGE)); });
    if (name === 'rs_dhatu') return DH.dhatu(a).then(r => { if (r.error) throw new UserError(r.error); return ok(page(r.text, a.offset)); });
    if (name === 'rs_nirutti' || name === 'rs_library') return (name === 'rs_nirutti' ? PG.nirutti(a) : PG.library(a)).then(r => { if (r.error) throw new UserError(r.error); return ok(page(r.text, a.offset)); });
    if (name === 'rs_guide') return ok(a.topic === 'shadakara' ? D.shadakaraIntro() : overview());
    if (name === 'search') {
        const r = D.search(a.query, { khanda: a.khanda, kind: a.kind, limit: Math.min(50, Math.max(1, Math.floor(+a.limit) || 10)) });
        const s = { total: r.total, results: r.hits.map(h => ({ id: h.id, title: h.title, url: D.SITE, text: h.snippet, khanda: h.khanda, ...(h.form && { form: h.form }) })) };
        return ok(JSON.stringify(s), s);                     // ChatGPT බලාපොරොත්තු වන search/fetch හැඩය
    }
    if (name === 'fetch') {
        const e = get(a.id), t = page(e.book ? D.renderBook(e) : e.r.derivations ? D.renderPada(e) : D.renderSutta(e, PARTS), a.offset);
        const s = { id: e.id, title: e.title, text: t, url: D.SITE, metadata: { khanda: e.book ? 'පෙළපොත' : D.KHANDA[e.khanda] } };
        return ok(JSON.stringify(s), s);
    }
    if (name === 'rs_sutta') {
        const e = get(a.number);
        if (e.book) throw new UserError('මෙය සූත්‍රයක් නොවේ; පෙළපොත් සඳහා rs_book භාවිත කරන්න.');
        return ok(page(D.renderSutta(e, a.parts), a.offset) + (e.id.startsWith('sutta:') && !(a.offset > 0) ? PG.also(String(e.n)) : ''));
    }
    if (name === 'rs_book') {
        const B = D.load().books, b = a.book ? B.find(x => x.id === String(a.book).trim()) : B[0];
        if (!b) throw new UserError('පොත හමු නොවීය. ඇති පොත්: ' + B.map(x => x.id).join(', '));
        if (!a.section) return ok(page(D.renderContents(b), a.offset));
        const e = b.items.find(x => x.s.id === String(a.section).trim());
        if (!e) throw new UserError(`“${String(a.section).slice(0, 40)}” කොටස හමු නොවීය. පටුන සඳහා section නොදී rs_book අමතන්න.`);
        return ok(page(D.renderBook(e), a.offset));
    }
    if (name === 'rs_sadhana') {
        const word = String(a.word).slice(0, 100), f = D.findPada(word), form = a.form ? D.sinhala(String(a.form).slice(0, 100)) : '';
        const list = f.head.length ? f.head.map(e => D.renderPada(e, form)) : f.form.map(e => D.renderPada(e, D.sinhala(word)));
        if (!list.length) {
            const near = D.search(word, { limit: 5 }).hits;
            return ok(`“${word}” සඳහා සකස් කළ සාධනයක් මෙහි නැත.` + (near.length ? '\nමෙම පදය එන තැන්:\n' + near.map(h => `- ${h.id} — ${h.title}: ${h.snippet}`).join('\n') : ''));
        }
        return ok(page(list.join('\n\n---\n\n'), a.offset));
    }
    return null;
}

function handle(m) {
    const err = (code, message) => ({ jsonrpc: '2.0', id: m && m.id !== undefined ? m.id : null, error: { code, message } });
    if (!m || typeof m !== 'object' || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return m && m.jsonrpc === '2.0' && ('result' in m || 'error' in m) ? null : err(-32600, 'Invalid Request');
    if (m.id === undefined) return null;                     // notification
    const done = result => ({ jsonrpc: '2.0', id: m.id, result }), p = m.params || {};
    switch (m.method) {
        case 'initialize': return done({ protocolVersion: VERSIONS.includes(p.protocolVersion) ? p.protocolVersion : VERSIONS[0], capabilities: { tools: {}, resources: {} }, serverInfo: { name: 'rupasiddhi', title: 'Rupasiddhi — රූපසිද්ධි', version: '1.10.0', websiteUrl: D.SITE + '/connect.html' }, instructions: INSTRUCTIONS });
        case 'ping': return done({});
        case 'tools/list': return done({ tools: TOOLS });
        case 'resources/list': return done({ resources: [PDF.resource] });
        case 'resources/templates/list': return done({ resourceTemplates: [] });
        case 'resources/read': return p.uri === PDF.URI ? done(PDF.read()) : err(-32002, 'Resource not found');
        case 'tools/call': {
            const fail = e => {
                if (!(e instanceof UserError)) console.error(e);
                return done({ content: [{ type: 'text', text: e instanceof UserError ? e.message : 'දෝෂයක් සිදු විය. නැවත උත්සාහ කරන්න.' }], isError: true });
            };
            try {
                const tool = TOOLS.find(t => t.name === p.name), a = p.arguments && typeof p.arguments === 'object' ? p.arguments : {};
                if (!tool) return err(-32602, 'Unknown tool: ' + String(p.name).slice(0, 80));
                check(tool, a);
                const r = call(p.name, a); return r && r.then ? r.then(done, fail) : done(r);      // rs_translate පමණක් දත්ත පූරණය වන තෙක් රැඳේ
            } catch (e) { return fail(e); }
        }
        default: return err(-32601, 'Method not found');
    }
}

module.exports = (req, res) => {
    const send = (code, body) => { res.statusCode = code; if (body === undefined) return res.end(); res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); };
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Authorization, Mcp-Protocol-Version, Mcp-Session-Id, Mcp-Method, Mcp-Name');
    if (req.method === 'OPTIONS') return send(204);
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST, OPTIONS'); return send(405, { jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Rupasiddhi MCP server: use POST' } }); }
    let m;
    try { m = req.body; if (Buffer.isBuffer(m)) m = m.toString('utf8'); if (typeof m === 'string') m = JSON.parse(m); } catch (e) { m = undefined; }
    if (m === undefined) return send(400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    if (Array.isArray(m)) {
        if (!m.length || m.length > 20) return send(400, { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid batch' } });
        const all = m.map(handle), out = l => { const r = l.filter(Boolean); return r.length ? send(200, r) : send(202); };
        return all.some(x => x && x.then) ? Promise.all(all).then(out) : out(all);
    }
    const r = handle(m), out = x => (x ? send(200, x) : send(202)); return r && r.then ? r.then(out) : out(r);
};
