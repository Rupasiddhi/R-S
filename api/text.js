// MCP නැති AI ගිණුම් (නොමිලේ ChatGPT, Gemini, NotebookLM) සඳහා: කණ්ඩයක සූත්‍ර Markdown ගොනුවක් ලෙස.
// /text?khanda=1_sandhi (හැම කොටසක්ම: &full=1)
'use strict';
const D = require('./_lib/data.js');
module.exports = (req, res) => {
    const q = new URL(req.url, D.SITE).searchParams, k = q.get('khanda');
    if (!Object.hasOwn(D.KHANDA, k || '')) {
        res.statusCode = k ? 404 : 200; res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.end(`<!doctype html><html lang="si"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>රූපසිද්ධි — AI සඳහා පාඨ ගොනු</title><body style="font-family:'Noto Serif Sinhala',serif;max-width:40em;margin:2em auto;padding:0 1em;line-height:1.8"><h1>AI සඳහා පාඨ ගොනු</h1><p>කණ්ඩය බාගෙන ChatGPT, Gemini හෝ NotebookLM වෙත upload කරන්න.</p><ul>${Object.entries(D.KHANDA).map(([i, t]) => `<li><a href="/text?khanda=${i}">${t}</a></li>`).join('')}</ul></body></html>`);
    }
    const full = q.get('full') === '1' ? ['sutta', 'vutti', 'sanna', 'shadakara', 'examples', 'tika', 'notes'] : ['sutta', 'vutti', 'sanna', 'shadakara'];
    const db = D.load(), body = db.suttas.filter(e => e.khanda === k).map(e => D.heading(e) + '\n\n' + D.parts(e).filter(p => full.includes(p[0])).map(p => `## ${p[1]}\n${p[2]}`).join('\n\n')).join('\n\n---\n\n');
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="rupasiddhi_${k}.md"`);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=86400');
    res.end(`රූපසිද්ධි සංහිතා — ${D.KHANDA[k]} (${D.SITE})\n\n${body}\n`);
};
