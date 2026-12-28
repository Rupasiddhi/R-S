#!/usr/bin/env python3
"""අට්ඨකථා හා ටීකා සම්පූර්ණ පාඨය + "පදය විවරණය කළ ඡේද" දර්ශකය → data/14_atuwa/

මූලාශ්‍රය: https://github.com/VipassanaTech/tipitaka-xml (CST) — © Vipassana Research Institute; වාණිජ නොවන භාවිතයට.
භාවිතය:   python3 tools/build_commentary.py <tipitaka-xml path>

ප්‍රතිදානය: tx_NNN.bin — gzip JSON [[ග්‍රන්ථය, පිටුව, අංකය, මාතෘකාව, පාඨය(**තද**)], …]   (CH ඡේද බැගින්; පාඨය වෙනස් නොකරයි)
            lm_NNN.bin — gzip JSON {ලෙමාව: [මුළු ඡේද ගණන, [ඡේද අංක … හොඳම එක මුලින්]]}     meta.js
"""
import gzip, json, re, sys
from collections import Counter, defaultdict
from multiprocessing import Pool
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT, NSH, CH, TOP = ROOT / 'data/14_atuwa', 128, 400, 24
_s = (ROOT / 'tools/build_atthakatha.py').read_text(encoding='utf-8')
G = {'__file__': str(ROOT / 'tools/build_atthakatha.py'), '__name__': 'x'}
_argv, sys.argv = sys.argv, ['x', sys.argv[1], '.']
exec(_s[:_s.index('E = defaultdict(dict)')], G)
sys.argv = _argv
L, BOOKS, FILES, lemmas, paragraphs, unquote = (G[k] for k in ('L', 'BOOKS', 'FILES', 'lemmas', 'paragraphs', 'unquote'))
BK = [f for f in FILES if BOOKS[f][0] in 'at']
TOK = re.compile(f'[{L}]+')
C2 = {}


def lem(w):
    """පදයක ලෙමා (ඉති-යුක්ත හා "…සද්ද" රූපද); හමු නොවේ නම් පදයම"""
    if w not in C2:
        r = lemmas(w)
        if not r:
            for u in unquote(w) if w.endswith('ti') else []: r = r or lemmas(u)
        C2[w] = tuple(dict.fromkeys(r)) or ((unquote(w) or [w])[0] if w.endswith('ti') else w,)
    return C2[w]


def is_vig(ts):
    """"Upetena ādinnā upādinnā." වැනි විග්‍රහ: අවසාන පදය පෙර පදවලින් සෑදී ඇත"""
    if not 2 <= len(ts) <= 8: return False
    x = ts[-1]; p = ts[-2]
    if p.endswith('ti'): return x[:2] == unquote(p)[0][:2] if unquote(p) else False
    st = p[:max(4, len(p) - 1)]
    return len(x) >= 6 and p != x and x[:2] == ts[0][:2] and (st in x or st[1:] in x and len(st) > 5)


def work(f):
    P, S = [], []
    for rend, num, page, head, body in paragraphs(f):
        raw = re.sub('\x03\\d+\x04 ?', '', body)
        text = re.sub(r'\*\*\s*\*\*', ' ', raw.replace('\x01', '**').replace('\x02', '**')).strip()
        plain = re.sub('[\x01\x02’]', '', raw).lower()
        toks = TOK.findall(plain)
        if not toks: continue
        P.append([page, num, head, text]); n = len(toks); sc = defaultdict(float); tf = Counter()
        for w in toks:
            for l in lem(w): tf[l] += 1
        for l, c in tf.items(): sc[l] = min(3, .5 * c) + min(2, 12 * c / max(n, 12))
        bolds = re.findall('\x01([^\x02]+)\x02([a-zāīūṅñṭḍṇḷṃ]*)', raw); focus = 1 / (1 + .12 * max(0, len(bolds) - 2))   # පද රැසක් විවරණය කරන ඡේදවල බර අඩුයි
        for k, b in enumerate(bolds):
            bt = TOK.findall(b[0].replace('’', '').lower())
            if not bt: continue
            if len(bt) == 1:
                for l in set(lem(bt[0] if not b[1] else bt[0] + b[1]) + lem(bt[0])): sc[l] += ((5 if k == 0 else 3) if l in tf or k == 0 else 1) * focus
            elif len(bt) <= 4:
                for w in bt:
                    for l in lem(w): sc[l] += .8 * focus
        for m in re.finditer(f'([{L}]{{2,}})[-\u2013 ]?sadd(?:o|assa|ena|e|aṃ)\\b', plain):
            w = m[1]
            for l in lem(w): sc[l] += 2.5 + (3 if re.search(r'(dissati|vattati|dissanti)', plain[m.end():m.end() + 200]) else 0)
        for j, s in enumerate(re.split(r'[.;?!]', plain)):
            ts = TOK.findall(s)
            if is_vig(ts):
                for l in lem(ts[-1]): sc[l] += 6 if j == 0 else 4
        pen = (2 if n < 8 else 0) + (1.5 if n > 400 else 0) + (1 if rend.startswith('gatha') else 0)
        S.append({l: round(v - pen, 2) for l, v in sc.items() if len(l) > 1 and v - pen > .3})
    return f, P, S


def fnv(s):
    h = 2166136261
    for c in s: h = ((h ^ ord(c)) * 16777619) & 0xffffffff
    return h


if __name__ == '__main__':
    with Pool(4) as pool: R = pool.map(work, BK, chunksize=1)
    OUT.mkdir(parents=True, exist_ok=True)
    for f in OUT.iterdir(): f.unlink()
    allp, heads, hi, score, cnt, start = [], [], {}, defaultdict(list), Counter(), []
    for b, (f, P, S) in enumerate(R):
        start.append(len(allp))
        for (pg, num, head, text), s in zip(P, S):
            if head not in hi: hi[head] = len(heads); heads.append(head)
            i = len(allp); allp.append([b, pg, num, hi[head], text])
            for l, v in s.items():
                cnt[l] += 1; q = score[l]; q.append((v, i))
                if len(q) > 400: q.sort(key=lambda x: (-x[0], x[1])); del q[TOP * 4:]
    gz = lambda n, o: (OUT / n).write_bytes(gzip.compress(json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0))
    for c in range(0, len(allp), CH): gz(f'tx_{c // CH:03d}.bin', allp[c:c + CH])
    sh = [dict() for _ in range(NSH)]
    lay = [BOOKS[f][0] for f in BK]
    for l, q in score.items():
        q.sort(key=lambda x: (-x[0], x[1])); a, t = [], []
        for v, i in q:
            z = a if lay[allp[i][0]] == 'a' else t
            if len(z) < TOP // 2: z.append(i)
        sh[fnv(l.replace('ṃ', 'M')) % NSH][l] = [cnt[l], a, t]
    for i, d in enumerate(sh): gz(f'lm_{i:03d}.bin', d)
    (OUT / 'meta.js').write_text('// අට්ඨකථා හා ටීකා © Vipassana Research Institute (CST) — tools/build_commentary.py\nwindow.AtuwaMeta=' + json.dumps({'ch': CH, 'shards': NSH, 'books': [[BOOKS[f][0], BOOKS[f][1]] for f in BK], 'heads': heads}, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    sz = lambda g: round(sum(x.stat().st_size for x in OUT.glob(g)) / 1e6, 1)
    print('books', len(BK), 'paragraphs', len(allp), 'lemmas', len(score), 'MB text', sz('tx_*'), 'index', sz('lm_*'), 'meta', sz('meta.js'))
    for w in _argv[2:]:
        c, a, t = sh[fnv(w.replace('ṃ', 'M')) % NSH].get(w, [0, [], []]); print('##', w, c)
        for i in a[:3] + t[:3]: print('  ', BOOKS[BK[allp[i][0]]][1], allp[i][1], '|', allp[i][4][:170])
