#!/usr/bin/env python3
"""සද්දනීති සම්පූර්ණ පාඨය (පදමාලා + ධාතුමාලා) → data/13_saddaniti/

මූලාශ්‍රය: https://github.com/VipassanaTech/tipitaka-xml (e0803n, e0804n) — © Vipassana Research Institute, වාණිජ නොවන භාවිතයට.
(සුත්තමාලා කොටස එම සංස්කරණයේ නැත.)   භාවිතය: python3 tools/build_saddaniti.py <tipitaka-xml path>

ප්‍රතිදානය: text.bin — gzip JSON {p: [[ග්‍රන්ථය 0/1, වර්ගය, පිටුව, මාතෘකාව, පාඨය]], h: [මාතෘකා], d: [[ධාතු], අර්ථය, ගණය, ඡේදය, ඡේද ගණන]}
"""
import gzip, json, re, sys
from collections import Counter
from pathlib import Path

SRC, OUT = Path(sys.argv[1]) / 'romn', Path(__file__).resolve().parent.parent / 'data/13_saddaniti'
L = 'a-zāīūṅñṭḍṇḷṃ'
GANA = {'rudhādigaṇika': 2, 'divādigaṇika': 3, 'svādigaṇika': 4, 'kiyādigaṇika': 5, 'gahādigaṇika': 6, 'tanādigaṇika': 7}
ARTHA = re.compile(r'(e|esu|su|yaṃ|mhi|smiṃ|tthā|ttho|attā|añca|eca|esuca|meva|bhuvi|vaṇṇo|kammani|niggiraṇo)$')
# මුද්‍රණයේ ධාතුව හා අර්ථය එකට බැඳුණු තැන්
JOINED = {'jijaye': (['ji'], 'jaye'), 'desodhane': (['de'], 'sodhane'), 'dādāne': (['dā'], 'dāne')}


def artha_at(ws):
    for i, w in enumerate(ws):
        if i and ARTHA.search(w) and (len(w) >= 4 or i == len(ws) - 1): return i
    return None


P, H, D, miss = [], [], [], []
for bk, f in enumerate(('e0803n.nrf', 'e0804n.nrf')):
    t = (SRC / f'{f}.xml').read_bytes().decode('utf-16')
    page, chap, sub, gana = 1, '', '', 1
    for rend, body in re.findall(r'<p rend="([a-z0-9]+)">(.*?)</p>', t, re.S):
        body = re.sub(r'<hi rend="bold">(.*?)</hi>', r'**\1**', body, flags=re.S)
        start = page
        pb = [int(x) for x in re.findall(r'<pb ed="M" n="\d+\.0*(\d+)"', body)]
        if pb and re.match(r'\s*(\*\*)?\s*<pb', body): start = pb[0]
        if pb: page = pb[-1]
        s = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', body)).replace('****', '').replace('** **', ' ').strip()
        if not s: continue
        if rend in ('book', 'title', 'chapter', 'subhead'):
            n = s.replace('**', '')
            if rend == 'chapter': chap, sub = n, ''
            elif rend == 'subhead': sub = n
            if bk:
                k = n.lower().strip(' .')
                gana = GANA.get(k, 8 if n.startswith('18.') else 1 if n.startswith(('15.', '16.')) else gana)
            continue
        head = ' · '.join(x for x in (chap, sub) if x)
        if not H or H[-1] != head: H.append(head)
        P.append([bk, rend, start, len(H) - 1, s])
        if not bk: continue
        m = re.match(r'\*\*([^*]{2,200})\*\*', s)
        if not m or rend != 'bodytext': continue
        first = re.split(r'[.]', s.replace('**', ''))[0]
        ws = re.findall(f'[{L}]+', re.split('[‘“]|’’', first)[0].replace('’', '').lower())
        if ws and ws[0] in JOINED: r, a = JOINED[ws[0]]; ws = r + [a]; m = re.match('(.*)', ' '.join(ws))
        k = artha_at(ws)
        ok = k and k <= 14 and all(re.search('[aiuīūāeo]$', w) and len(w) <= 9 for w in ws[:k])
        # අර්ථය තද අකුරු තුළම තිබිය යුතුය (සාමාන්‍ය වාක්‍ය නොව)
        if ok and len(re.findall(f'[{L}]+', m[1].lower())) >= k + (0 if len(ws) > k + 1 else 0): D.append([ws[:k], ' '.join(ws[k:]), gana, len(P) - 1, 0])
        else: miss.append(s[:110])
for i, d in enumerate(D):
    end = D[i + 1][3] if i + 1 < len(D) else len(P)
    n = 1
    while d[3] + n < end and P[d[3] + n][3] == P[d[3]][3]: n += 1
    d[4] = n
OUT.mkdir(parents=True, exist_ok=True)
raw = json.dumps({'p': P, 'h': H, 'd': D}, ensure_ascii=False, separators=(',', ':')).encode()
(OUT / 'text.bin').write_bytes(gzip.compress(raw, 9, mtime=0))
print('paragraphs', len(P), 'dhatu entries', len(D), 'roots', len({r for d in D for r in d[0]}), 'KB', (OUT / 'text.bin').stat().st_size // 1024, 'per gana', dict(Counter(d[2] for d in D)))
if len(sys.argv) > 2:
    print('MISS', len(miss)); print('\n'.join(miss[::max(1, len(miss) // 45)]))
    c = Counter(d[1] for d in D); print(len(c), '; '.join(f'{a}:{n}' for a, n in c.most_common(170)))
    print([d for d in D if 'gamu' in d[0]], max(D, key=lambda d: d[4])[:5])
