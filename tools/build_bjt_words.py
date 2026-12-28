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


# ---- පෙළේම ඇති නිර්වචන: "කතමො X? …", "අයං වුච්චති X", "X නාම …", "Xති …" ----
STOP = set('ca pana bhikkhave bhikkhu āvuso panāvuso tattha tasmiṃ samaye hoti honti te so sā taṃ tāni ānanda gahapati brāhmaṇa mahārāja bhante gotama kho hi vā ti eva idha ime imā imāni ayaṃ idaṃ imaṃ katame katamo katamā katamaṃ katamāni katamañca katamañcāvuso katamā dve tayo tīṇi cattāro cattāri pañca cha satta aṭṭha nava dasa tisso catasso atthi nāma vuccati vuccanti sāriputta visākha moggallāna yo yā yaṃ ye etaṃ esa etā ete evaṃ pe na no me siyā yathā tathā iti api pi'.split())


def unti(w):
    """ඉති-යුක්ත පදයකින් මුල් රූපය: kāmāti → kāmā / kāma, rūpanti → rūpaṃ"""
    if w.endswith('nti'): return [w[:-3] + 'ṃ']
    if w.endswith('ti') and len(w) > 4:
        b = w[:-2]; return [b, b[:-1] + {'ā': 'a', 'ī': 'i', 'ū': 'u'}.get(b[-1], b[-1])]
    return []


def lem(w, ti=False):
    for x in ([] if ti else [w]) + unti(w):
        if x in FORM: return FORM[x][1]
    return (unti(w) or [w])[0] if ti else w


def sents(t):
    t = re.sub('[’‘“”\\u200d]', '', clean(t))
    return [([w for w in (roman(x) for x in re.findall('[\u0d80-\u0ddf]+', s)) if w], d) for s, d in re.findall(r'([^.?!:;]+)([.?!:;]*)', t)]


DEF = defaultdict(list)


def find_defs(d, base):
    pend = {}                                                    # අසන ලද නමුත් තවම "වුච්චති" නොකළ පද
    for i, (pg, ty, lv, p, s) in enumerate(d):
        if ty in ('heading', 'centered'): pend = {}; continue
        ss = [x for x in sents(p) if x[0]]; n = sum(len(x[0]) for x in ss)
        pe = len(re.findall('පෙ[ -]*-|-[ ]*පෙ', p))
        ok = 1 if s.strip() else 0
        def add(k, at, sc, words): DEF[k].append((sc - 1.5 * bool(pe) - (1 if words > 260 else 0) - (1.5 if words < 9 else 0) + ok, base + at, i - at + 1))
        for j, (ws, dl) in enumerate(ss):
            if ws and any(w.startswith('katam') for w in ws[:3]) and len(ws) <= 12:
                c = [w for w in ws if w not in STOP and not w.startswith('katam')]
                rest = sum(len(x[0]) for x in ss[j + 1:])
                for w in c[-1:]:
                    k = lem(w); pend[k] = (i, n)
                    if rest >= 5: add(k, i, 6 - len(c) * 1.2, n)
            elif len(ws) >= 2 and any(w in ('vuccati', 'vuccanti') for w in ws):
                v = next(x for x, w in enumerate(ws) if w in ('vuccati', 'vuccanti'))
                c = [w for w in ws[v + 1:] if w not in STOP]
                # "තස්මා තථාගතොති වුච්චති", "රුප්පතීති ඛො තස්මා රූපන්ති වුච්චති"
                if not c and v and unti(ws[v - 1]) and ws[v - 1][:-2] not in STOP and n >= 8: add(lem(ws[v - 1], True), i, 5 + ('tasmā' in ws or 'tena' in ws), n); continue
                if 1 <= len(c) <= 3 and ws[0] in ('ayaṃ', 'idaṃ', 'ime', 'imā', 'imāni', 'yaṃ', 'evaṃ'):
                    for w in c:
                        k = lem(w)
                        if k in pend and i - pend[k][0] <= 3:
                            a = pend[k][0]
                            if a < i: add(k, a, 6, n + pend[k][1])
                            else: add(k, i, 6.8 - len(c) * 1.2, n)
                        elif n - len(ws) >= 5: add(k, i, 5 - len(c) * 1.1, n)
            elif len(ws) >= 4 and ws[1] == 'nāma' and ws[0] not in STOP: add(lem(ws[0]), i, 4.5 if j == 0 else 3, n)
            elif ty == 'gatha': continue
            elif j == 0 and ws[0].endswith('ti') and unti(ws[0]) and (len(ws) >= 4 or n >= 6) and ws[0][:-2] not in STOP and ws[0] not in FORM: add(lem(ws[0], True), i, 3.2, n)
            elif 0 < j and len(ws) >= 4 and ws[0].endswith('ti') and len(ws[0]) > 5 and ws[0] not in FORM and i and ss[0][0][-1].endswith('ti'): add(lem(ws[0], True), i, 3, n)
        pend = {k: v for k, v in pend.items() if i - v[0] < 3}


meta = json.loads((OUT / 'meta.js').read_text(encoding='utf-8').split('BJTMeta=', 1)[1].rstrip().rstrip(';'))
K, Q, seen, PT = {}, {}, set(), []
surf, docs, ent = defaultdict(Counter), [], []
for fi, (name, base, cnt, _) in enumerate(meta['files']):
    d = json.loads(gzip.decompress((OUT / f'tx_{name}.bin').read_bytes()))['e']
    find_defs(d, base); PT += [clean(x[3]) for x in d]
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
for k in DEF: K.setdefault(k, len(K))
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
nd = 0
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
    # වචන නොලැබුණු පදවලට: එම ඡේදවල ඇති, පාළි පදයටම සමාන තත්සම වචනය (vatthukāma → වස්තුකාම…)
    # (මුල් අකුර සමාන විය යුතුය: අපරිපුණ්ණ → පරිපූර්ණ, අපාය → උපාය වැනි විරුද්ධ / වෙනස් පද වැළැක්වීමට)
    if not ws and len(skel(name)) >= 4:
        f0 = lambda x: roman(x.replace('\u200d', '').replace('ශ', 'ස').replace('ෂ', 'ස'))[:1].translate(str.maketrans('āīū', 'aiu'))
        qq = Counter(int(q) for n in ds[:60] for q in docs[n][1] if f0(surf[int(q)].most_common(1)[0][0]) == name[0].translate(str.maketrans('āīū', 'aiu')))
        c = max(((cognate(name, surf[q].most_common(1)[0][0]), m, -q) for q, m in qq.items() if abs(len(Qn[q]) - len(name)) < 7), default=(0, 0, 0))
        if c[0] >= 0.88: ws.append(surf[-c[2]].most_common(1)[0][0]); nw += 1
    # හොඳම නිර්වචන 3ක් (එකිනෙකට සමාන නොවන)
    df, sg, top = [], set(), 0
    for sc, at, n in sorted(DEF.get(name, []), key=lambda x: (-x[0], x[1])):
        if sc < 3 or df and sc < top - 2.2 or any(abs(at - a) < 3 for a, _ in df): continue
        q = PT[at][:70]
        if q in sg: continue
        top = top if df else sc; sg.add(q); df.append([at, n])
        if len(df) == 3: break
    if not ex and not df: continue
    nd += bool(df)
    sh[fnv(name.replace('ṃ', 'M')) % NSH][name] = [ws, ex] + ([df] if df else []); nw += bool(ws); nx += 1
# ---- පෙළ පාඨ දර්ශකය: ප්‍රකෘතිය → [මුළු ඡේද ගණන, [ඡේද අංක — හොඳම ඒවා මුලින්]] (lx_NNN.bin) ----
LATE = re.compile(r'^(kn-(mn|nc|ps|nett|petk|jat|ap)|ap|anya|vp-pv)(-|$)')
dsc = defaultdict(dict)
for k, l in DEF.items():
    for sc, at, n in l:
        if sc >= 3: dsc[k][at] = max(dsc[k].get(at, 0), sc)
LX, LC = defaultdict(list), Counter()
for fi, (name, base, cnt, _) in enumerate(meta['files']):
    d = json.loads(gzip.decompress((OUT / f'tx_{name}.bin').read_bytes()))['e']
    late = .8 if LATE.match(name) else 0
    for i, (pg, ty, lv, p, s) in enumerate(d):
        if ty in ('heading', 'centered'): continue
        ws = [w for w in (roman(x) for x in SW.findall(re.sub('[’‘]', '', clean(p)))) if w]
        if not ws: continue
        n, tf = len(ws), Counter(lem(w) for w in ws)
        b = -late - (2 if n < 5 else .6 if n < 8 else 0) - (2 if n > 250 else 1 if n > 120 else 0) - (1 if 'පෙ' in p and re.search('පෙ[ -]*-', p) else 0) + (1 if s.strip() else 0)
        for k, c in tf.items():
            if len(k) < 2: continue
            LC[k] += 1; LX[k].append((round(b + min(2, .7 * c) + min(2, 10 * c / max(n, 10)) + (5 + dsc[k][base + i] if base + i in dsc.get(k, ()) else 0), 2), base + i, fi))
            if len(LX[k]) > 1500: LX[k].sort(key=lambda x: (-x[0], x[1])); del LX[k][400:]
lx = [dict() for _ in range(128)]
for k, l in LX.items():
    l.sort(key=lambda x: (-x[0], x[1])); out, sig, per = [], set(), Counter()
    for sc, i, fi in l:
        q = re.sub(r'[^\u0d80-\u0ddf]', '', PT[i])[:60]
        if q in sig or per[fi] >= 4: continue               # එකම පාඨය හෝ එකම ගොනුවෙන් ඕනෑවට වඩා නොගැනීම
        sig.add(q); per[fi] += 1; out.append(i)
        if len(out) == 25: break
    lx[fnv(k.replace('ṃ', 'M')) % 128][k] = [LC[k], out]
for f in OUT.glob('lx_*.bin'): f.unlink()
for i, d in enumerate(lx): (OUT / f'lx_{i:03d}.bin').write_bytes(gzip.compress(json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0))
print('pali index', len(LX), 'MB', round(sum(f.stat().st_size for f in OUT.glob('lx_*')) / 1e6, 2))
for w in sys.argv[2:]: print('LX', w, lx[fnv(w.replace('ṃ', 'M')) % 128].get(w, [0])[0], ' || '.join(PT[i][:70].replace('\n', ' ') for i in lx[fnv(w.replace('ṃ', 'M')) % 128].get(w, [0, []])[1][:3]))
for f in OUT.glob('wd_*.bin'): f.unlink()
for i, d in enumerate(sh): (OUT / f'wd_{i:02d}.bin').write_bytes(gzip.compress(json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0))
print('passages', len(docs), 'links', len(ki), 'pali', nk, 'with words', nw, 'with examples', nx, 'with definitions', nd, 'MB', round(sum(f.stat().st_size for f in OUT.glob('wd_*')) / 1e6, 2))
if len(sys.argv) > 2:
    for w in sys.argv[2:]:
        e = sh[fnv(w.replace('ṃ', 'M')) % NSH].get(w, [[], []]); print('##', w, e[0])
        for at, n in (e[2] if len(e) > 2 else []): print('   ', n, ' '.join(PT[at:at + n])[:230].replace('\n', ' '))
