#!/usr/bin/env python3
"""බුද්ධ ජයන්ති පරිවර්තනයේ එක් එක් පාළි පදය සිංහලයට නඟා ඇති වචන හා උදාහරණ ඡේද → data/12_bjt/wd_NN.bin

පාළි ඡේදය හා එහි සිංහල පරිවර්තනය සසඳා (IBM Model 1, දෙපසටම) පදයකට ගැළපෙන සිංහල වචන සංඛ්‍යානමය ලෙස සොයයි.
වචන පරිවර්තනයේ ඇති සැටියෙනි; ගැළපීම ස්වයංක්‍රීය බැවින් ඇප් එකේ එසේ සඳහන් කරයි.
භාවිතය: python3 tools/build_bjt_words.py <tipitaka.lk path>     (build_bjt.py ට පසුව; numpy අවශ්‍යයි)
"""
import gzip, json, re, sys
from collections import Counter, defaultdict
from difflib import SequenceMatcher
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT, KOSA, NSH, ITER = ROOT / 'data/12_bjt', ROOT / 'data/9_padakosa', 32, 6
_src = (ROOT / 'tools/build_bjt.py').read_text(encoding='utf-8')
ns = {'__file__': str(ROOT / 'tools/build_bjt.py')}
exec(_src[:_src.index('OUT.mkdir')], ns)                       # roman(), fnv() — එකම නීති
roman, fnv = ns['roman'], ns['fnv']

js = lambda p: json.loads(re.sub(r'^//.*\n', '', p.read_text(encoding='utf-8')).split('=', 1)[1].rstrip().rstrip(';')) if p.name == 'core.js' else \
    json.loads(p.read_text(encoding='utf-8').split(']=', 1)[1].rstrip().rstrip(';'))
core = js(KOSA / 'core.js')
lemmas = [r[0] for i in range(len(list(KOSA.glob('pk_*.js')))) for r in js(KOSA / f'pk_{i:02d}.js')]
FORM = {}                                                       # රූපය → (සුලබතාව, ප්‍රකෘතිය): එක් රූපයකට සුලබම පදය
for lem, line in zip(lemmas, core['idx'].split('\n')):
    st, p, fr = line.rsplit(',', 2); p, fr = int(p), int(fr)
    for w in ([st] if p < 0 else [st + e for lab, es in core['tpl'][core['pats'][p]] for e in es]):
        s = fr + (0.5 if w == lem else 0)
        if w not in FORM or s > FORM[w][0]: FORM[w] = (s, lem)

SW = re.compile('[\u0d80-\u0ddf\u200d]+')
clean = lambda t: re.sub(r'\{[^}]*\}|\*\*|__|\$\$', '', t)
SUF = sorted('යන්ගේ යන්ගෙන් යන්ට යන්හි යාගේ යාට ගෙන් යෙන් යෙහි යෙක් යක් යෝ යා ගේ න්ට හුගේ හට හු ය ට න් හි ත් යට යේ යන් වලින් වල ව ම ද එක් ක්'.split(), key=len, reverse=True)
FUNC = set('ය යි ද ම හා වූ ඒ මේ ඇති නම් යන යනු යැ ය ව ත් හි මෙහි එහි වේ වෙයි වන විසින් පිණිස කොට කෙරෙහි'.split())


def stem(w):
    w = w.replace('\u200d', '')
    for x in SUF:
        if w.endswith(x) and len(w) - len(x) >= 3: w = w[:-len(x)]; break
    return w.rstrip('්ාැිීුූෙේොෝ') or w


def skel(r):
    """ව්‍යඤ්ජන සැකිල්ල: කුශල/kusala, ධර්ම/dhamma වැනි තත්සම-තද්භව සමානකම් මැනීමට"""
    r = r.replace('ś', 's').replace('ṣ', 's')
    r = re.sub(r'(?<=[a-zṭḍṇñṅ])r|r(?=[a-z])(?![aāiīuūeo])', '', r)
    r = re.sub(r'[aāiīuūeoṃṅñhy]', '', r.translate(str.maketrans('ṭḍṇḷ', 'tdnl')))
    return re.sub(r'(.)\1+', r'\1', r)


def cognate(k, w):
    w = roman(w.replace('\u200d', '').replace('ශ', 'ස').replace('ෂ', 'ස').replace('ඥ', 'ඤ').replace('ඛ්\u200dය', 'ඛ'))
    return SequenceMatcher(None, skel(k), skel(w)).ratio()


meta = json.loads((OUT / 'meta.js').read_text(encoding='utf-8').split('BJTMeta=', 1)[1].rstrip().rstrip(';'))
K, Q, seen = {}, {}, set()
surf, docs, ent = defaultdict(Counter), [], []
for fi, (name, base, cnt, _) in enumerate(meta['files']):
    d = json.loads(gzip.decompress((OUT / f'tx_{name}.bin').read_bytes()))['e']
    for i, (pg, ty, lv, p, s) in enumerate(d):
        a = [roman(w) for w in SW.findall(re.sub('[’‘]', '', clean(p)))]; b = SW.findall(clean(s))
        a = [w for w in a if w]
        if not (2 <= len(a) <= 45 and 2 <= len(b) <= 110) or ty in ('heading', 'centered'): continue
        sig = (' '.join(a), ' '.join(b))
        if sig in seen: continue                                # නැවත නැවත එන පෙය්‍යාල එක් වරක් පමණි
        seen.add(sig)
        ks = {K.setdefault(FORM[w][1] if w in FORM else w, len(K)) for w in a}
        qs = set()
        for w in b:
            q = Q.setdefault(stem(w), len(Q)); qs.add(q); surf[q][w.strip('\u200d')] += 1
        docs.append((np.fromiter(ks, np.int64), np.fromiter(qs, np.int64))); ent.append((fi, i, len(a)))
nk, nq = len(K), len(Q)
ki = np.concatenate([np.repeat(k, len(q)) for k, q in docs]); qi = np.concatenate([np.tile(q, len(k)) for k, q in docs])
code, link = np.unique(ki * nq + qi, return_inverse=True)
uk, uq = code // nq, code % nq
di = np.repeat(np.arange(len(docs)), [len(k) * len(q) for k, q in docs])


def ibm1(tgt, ntgt, src, nsrc, utgt, usrc):
    """t(tgt | src) — EM; ප්‍රතිදානය: අපේක්ෂිත ගණන හා සම්භාවිතාව"""
    cell, cinv = np.unique(di * ntgt + tgt, return_inverse=True)
    t, null = np.ones(len(code)), np.ones(ntgt) / ntgt
    t /= np.bincount(usrc, t, nsrc)[usrc]
    for _ in range(ITER):
        den = np.bincount(cinv, t[link]) + null[cell % ntgt] * 2
        c = np.bincount(link, t[link] / den[cinv], len(code))
        cn = np.bincount(cell % ntgt, null[cell % ntgt] * 2 / den, ntgt)
        t = c / np.bincount(usrc, c, nsrc)[usrc]; null = cn / cn.sum()
    return c, t


c1, t1 = ibm1(qi, nq, ki, nk, uq, uk)
c2, t2 = ibm1(ki, nk, qi, nq, uk, uq)
score = np.sqrt(t1 * t2); cnt = np.minimum(c1, c2)
Kn, Qn = list(K), list(Q)
by = defaultdict(list)
for j in np.nonzero((score >= 0.06) & (cnt >= 1.2))[0]: by[int(uk[j])].append((float(score[j]), float(cnt[j]), int(uq[j])))
dk = defaultdict(list)
for n, (k, q) in enumerate(docs):
    for x in k: dk[int(x)].append(n)
sh, nw, nx = [dict() for _ in range(NSH)], 0, 0
for k, name in enumerate(Kn):
    if len(name) < 2: continue
    cand = sorted(by.get(k, []), reverse=True); best = cand[0][0] if cand else 0
    ws, qs = [], []
    for s, c, q in cand:
        w = surf[q].most_common(1)[0][0]
        if s < best * 0.3 or Qn[q] in FUNC or w.replace('\u200d', '') in FUNC or len(w) < 2: continue
        # දුර්වල සාක්ෂි: පදය වචනාර්ථයෙන් සමාන (තත්සම / තද්භව) නම් පමණි
        if not (c >= 4 and s >= 0.15 or c >= 12 and s >= 0.08) and cognate(name, w) < 0.6: continue
        ws.append(w); qs.append(q)
        if len(ws) == 6: break
    # උදාහරණ: එක් එක් සිංහල වචනයට කෙටි ඡේදයක් බැගින්
    ex, used = [], set()
    ds = sorted(dk[k][:4000], key=lambda n: (abs(ent[n][2] - 9), n))[:600]
    for q in qs[:4] + [None] * 2:
        for n in ds:
            if n not in used and (q is None or q in docs[n][1]): used.add(n); ex.append(meta['files'][ent[n][0]][1] + ent[n][1]); break
        if len(ex) == 4: break
    if not ex: continue
    sh[fnv(name.replace('ṃ', 'M')) % NSH][name] = [ws, ex]; nw += bool(ws); nx += 1
for f in OUT.glob('wd_*.bin'): f.unlink()
for i, d in enumerate(sh): (OUT / f'wd_{i:02d}.bin').write_bytes(gzip.compress(json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0))
print('passages', len(docs), 'links', len(ki), 'pali', nk, 'with words', nw, 'with examples', nx, 'MB', round(sum(f.stat().st_size for f in OUT.glob('wd_*')) / 1e6, 2))
if len(sys.argv) > 2:
    for w in sys.argv[2:]: print(w, sh[fnv(w.replace('ṃ', 'M')) % NSH].get(w, ['-'])[0])
