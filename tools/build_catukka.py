#!/usr/bin/env python3
"""ලක්ඛණාදි චතුෂ්කය (ලක්ඛණ, රස, පච්චුපට්ඨාන, පදට්ඨාන) අට්ඨකථා හා ටීකා පාඨයෙන් → data/14_atuwa/ck.bin

tools/build_commentary.py ධාවනයෙන් පසු මෙයද ධාවනය කරන්න. පාඨය වෙනස් නොකරයි; ඇති තැන් පමණක් සටහන් කරයි.
ප්‍රතිදානය: gzip JSON [[ඡේද අංකය, [විෂය පද…], [ලක්ඛණ…], [රස…], [පච්චුපට්ඨාන…], [පදට්ඨාන…], ආරම්භය, දිග], …]
"""
import gzip, json, re
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'data/14_atuwa'
W = 'a-zāīūṅñṭḍṇḷṃ'
END = r'(?:o|ā|aṃ|a|āni|e)'
T = {k: re.compile(rf'(?<![{W}])([{W}’]{{3,}}?){s}{END}(?:ti)?(?![{W}])', re.I) for k, s in
     (('l', 'lakkhaṇ'), ('r', 'ras'), ('p', 'paccupaṭṭhān'), ('d', 'padaṭṭhān'))}
BOLD = re.compile(r'\*\*([^*]+)\*\*')
meta = (OUT / 'meta.js').read_text(encoding='utf-8'); books = json.loads(meta[meta.index('{'):meta.rindex('}') + 1])['books']
low = lambda s: re.sub(rf'[^{W} ]', ' ', s.lower()).split()
SKIP = set('ti pana ca vā hi tattha ettha iti nāma sā so taṃ tesu tāsu ayaṃ idaṃ viya'.split())

out, n = [], 0
for f in sorted(OUT.glob('tx_*.bin')):
    for p in json.loads(gzip.decompress(f.read_bytes())):
        i, t = n, p[4]; n += 1
        if 'paccupaṭṭhān' not in t or 'lakkhaṇ' not in t: continue
        plain = t.replace('**', '\x00\x00'); pos = 0
        while True:
            l = T['l'].search(plain, pos)
            if not l: break
            r = T['r'].search(plain, l.end(), l.end() + 420); q = r and T['p'].search(plain, r.end(), r.end() + 420)
            if not q or T['l'].search(plain, l.end(), r.start()) and len(plain[l.end():r.start()]) > 200: pos = l.end(); continue
            d = T['d'].search(plain, q.end(), q.end() + 420); nl = T['l'].search(plain, q.end())
            if d and nl and nl.start() < d.start(): d = None
            end = d.end() if d else q.end()
            seg = plain[l.start():end]; get = lambda k, a, b: [m[0] for m in T[k].finditer(plain, a, b)][:3]
            before = plain[max(0, l.start() - 260):l.start()]; bb = [m[1] for m in re.finditer('\x00\x00([^\x00]+)\x00\x00', before)]
            mid = plain[l.end():r.start()]; mb = [m[1] for m in re.finditer('\x00\x00([^\x00]+)\x00\x00', mid)]
            # විෂය පදය: "phusanalakkhaṇo phasso" / "phasso phusanalakkhaṇo" ලෙස ළඟම, ලිංගයෙන් එකඟ පදය; නැත්නම් ළඟම තද අකුරු පදය
            e = re.search(r'(o|ā|aṃ)(?:ti)?$', l[0].lower()); e = e[1] if e else ''
            ok = lambda w: len(w) > 2 and w not in SKIP and not re.search(r'(etaṃ|idaṃ|ayaṃ|esā|eso|panesā|lakkhaṇ\w*|[īū]naṃ|iyā|tvā|tabbā|tabbāti|ssāti?|issā(?<!^issā)|pi|taṭṭhaṃ|daṭṭhaṃ|paṭipādako|bhāvoti|nti)$', w) and w.endswith({'o': ('o', 'i', 'u'), 'ā': ('ā', 'ī', 'i', 'u'), 'aṃ': ('aṃ', 'i', 'u')}.get(e, ('o', 'ā', 'aṃ')))
            m1 = low(re.split(r'[,.;–]', mid)[0]); a = m1[:1] if m1[1:2] != ['viya'] and 'viya' not in m1[:3] else []
            b = low(re.split(r'[,.;–?]', before)[-1])[-3:]
            subj = [w for w in a + b[::-1] if ok(w)][:1]
            if not subj:
                for x in (mb[:1] + bb[-1:]):
                    subj = [w for w in (re.sub(r'(n?ti)$', '', w) if w.endswith('ti') and len(w) > 6 else w for w in low(x)) if ok(w)][-1:]
                    if subj: break
            same = lambda ls: [x for x in ls if not e or x.lower().endswith((e, e + 'ti'))] or ls[:1]
            if subj:
                s = l.start(); out.append([i, subj, same(get('l', l.start(), r.start())), same(get('r', r.start(), q.start())), same(get('p', q.start(), d.start() if d else q.end())), [d[0]] if d else [], s, end - s])
            pos = end
out.sort(key=lambda x: (books[json.loads(gzip.decompress((OUT / f'tx_{x[0] // 400:03d}.bin').read_bytes()))[x[0] % 400][0]][0], not x[5], x[0])) if len(out) < 3000 else None
(OUT / 'ck.bin').write_bytes(gzip.compress(json.dumps(out, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0))
print(len(out), (OUT / 'ck.bin').stat().st_size)
import sys
for w in sys.argv[1:]:
    print('##', w)
    for x in [x for x in out if any(s[:len(w)] == w and len(s) - len(w) < 4 for s in x[1])][:4]: print('  ', x[0], x[1], x[2:6])
