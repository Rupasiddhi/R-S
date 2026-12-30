// rs_pdf: AI ඇප් එක තුළ පෙනෙන PDF කාඩ්පත (MCP Apps). පිටුව pdf.html එකමයි; මෙහිදී ස්ක්‍රිප්ට් හා ලාංඡනය එකම ගොනුවකට දමයි.
// PDF එක සෑදෙන්නේ පරිශීලකයාගේ උපාංගයේය; මෙහි කිසිවක් ගබඩා නොවේ.
'use strict';
const fs = require('fs'), path = require('path'), D = require('./data.js'), GA = require('./gatha.js'), ROOT = path.join(__dirname, '..', '..');
const URI = 'ui://rupasiddhi/pdf-v2.html', MIME = 'text/html;profile=mcp-app', MAX = 60000, SITE = 'https://rupasiddhi.github.io/R-S';
const META = { ui: { csp: { resourceDomains: ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'] }, prefersBorder: false }, 'openai/widgetCSP': { resource_domains: ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'], connect_domains: [], redirect_domains: ['https://rupasiddhi.github.io'] } };   // redirect_domains: ChatGPT හි සබැඳිය විවෘත කිරීමට
let html = '';
function page() {
    if (html) return html;
    const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), logo = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, 'icons/rs-pdf.jpg')).toString('base64');
    html = rd('pdf.html').replace(' src="icons/rs-192.png"', '').replace(/<script src="(js\/[a-z-]+\.js)"><\/script>/g, (m, f) => `<script>${rd(f).replace(/<\/script/gi, '<\\/script')}</script>`)
        .replace('<script>', () => `<script>window.RS_SITE=${JSON.stringify(SITE)};window.RS_LOGO=${JSON.stringify(logo)};document.getElementById('lg').src=window.RS_LOGO;</script>\n<script>`);
    return html;
}
// AI එකට පමණක් අදාළ පේළි හා අයිතම id PDF එකෙන් ඉවත් කරයි; ග්‍රන්ථ පාඨය වෙනස් නොකරයි
const tidy = t => t.replace(/^\((.*?);? ?id: [^)\s]+\)$/gm, (m, a) => (a ? `(${a})` : '')).replace(/^\(රූපයක සම්පූර්ණ සාධනය සඳහා form .*\)$/gm, '').replace(/ පිළිතුරේ පොතේ නම සඳහන් කරන්න\./g, '');
// දත්තවල එකම පදයේ එකම සාධනය දෙවරක් ඇති විට එක් වරක් පමණක්
const once = t => t.replace(/(## පද සාධනය[^\n]*\n)([\s\S]*?)(?=\n\n## |$)/g, (m, h, b) => h + [...new Set(b.split(/\n(?=\S)/))].join('\n'));
// ගාථා විග්‍රහය (gatha:) පමණක් Promise එකකි; අනෙක් සියල්ල වහාම ලැබේ
function items(ids, get, UserError) {
    return ids.map(id => {
        const s = String(id).normalize('NFC').trim(), m = s.match(/^sadhana:(.+)$/), v = s.match(/^gatha:([\s\S]+)$/);
        if (v) { if (v[1].length > 4000) throw new UserError('Invalid arguments: a verse can have at most 4000 characters'); return GA.gatha({ text: v[1] }, false).then(r => { if (r.error) throw new UserError(r.error); return r.text; }); }
        if (m) { const f = D.findPada(m[1]), l = f.head.length ? f.head.map(e => D.renderPada(e)) : f.form.map(e => D.renderPada(e, D.sinhala(m[1]))); if (!l.length) throw new UserError(`“${m[1].slice(0, 60)}” සඳහා සකස් කළ සාධනයක් මෙහි නැත.`); return tidy(l.join('\n\n')); }
        const e = get(s); return tidy(e.book ? D.renderBook(e) : e.r.derivations ? D.renderPada(e) : once(D.renderSutta(e)));
    });
}
function make(a, get, UserError) {
    const ids = a.items || [], content = String(a.content || '').trim(); if (!content && !ids.length) throw new UserError('Invalid arguments: give "content", "items" or both');
    if (ids.length > 10) throw new UserError('Invalid arguments: at most 10 items in one PDF');
    const l = items(ids, get, UserError); return l.some(x => x.then) ? Promise.all(l).then(r => card(a, content, r.join('\n\n'), UserError)) : card(a, content, l.join('\n\n'), UserError);
}
function card(a, content, app, UserError) {
    if (content.length + app.length > MAX) throw new UserError(`පාඨය දිග වැඩියි (අකුරු ${content.length + app.length}; උපරිමය ${MAX}). කොටස් කිහිපයක PDF ලෙස සාදන්න.`);
    return { content: [{ type: 'text', text: 'The PDF card is ready to be shown. If the user\'s app shows it, they press “📥 PDF බාගන්න” on the card to save the PDF, which carries the Rupasiddhi logo and watermark. Tell them that in one short line and do not repeat the text. If they see no card, do not make the PDF with Python or another tool, which breaks Sinhala letters. Instead tell them: copy the answer with its copy button, open ' + SITE + '/pdf.html , paste it there and press the button. For that, the full text must be in the chat, so write it out if it is not. You cannot see whether the file was saved, so do not say that it was.' }], structuredContent: { title: String(a.title).trim(), subtitle: String(a.subtitle || '').trim(), app } };
}
const resource = { uri: URI, name: 'rupasiddhi-pdf', title: 'Rupasiddhi PDF', description: 'Builds a PDF with the Rupasiddhi logo and watermark', mimeType: MIME };
module.exports = { URI, MAX, make, resource, read: () => ({ contents: [{ uri: URI, mimeType: MIME, text: page(), _meta: META }] }) };
