#!/usr/bin/env python3
"""පොත්ගුල: රුවන්මල් නිඝණ්ටුව (1914) → data/23_pothgula/ruwanmal-nighantuva.bin
භාවිතය: python3 -I tools/build_ruwanmal.py <1758.ocr> <ruwanmal-nighantuva.json> <ප්‍රතිදාන .bin>
  1758.ocr: tipitaka.lk පුස්තකාලයේ OCR පෙළ (පේළිවල පිහිටීම සමඟ). ගී 8–743, 752–768 ගන්නේ මෙයින්: තීරු තුන (සිංහල අර්ථය | ගීය | ඉංග්‍රීසි) පිහිටීම අනුව වෙන් කර එක් එක් ගීයට එක් කරයි.
  ruwanmal-nighantuva.json: හිමිකරු එවූ සෝදුපත් බැලූ පිටපත (වගු නැත). මුල් පිටු, ගී 1–7, 744–751 හා පදසූචිය ගන්නේ මෙයින්. පදසූචියේ එම ගීයටම ඇති වචනයකට එක් අකුරකින් (දිගු වචනවල දෙකකින්) වෙනස් OCR වචන පමණක් ඒ අනුව නිවැරදි කරයි."""
import collections, gzip, json, re, sys

OCR, SENT, OUT = sys.argv[1:4]
J, U = json.loads(gzip.open(OCR).read()), json.load(open(SENT, encoding='utf8'))
SUP = {c: str(i) for i, c in enumerate('⁰¹²³⁴⁵⁶⁷⁸⁹')}
# මුද්‍රිත පිටුව බලා: OCR අංකය නොකියවූ ගී ආරම්භ වන පේළිය; මුද්‍රාවකින් වැසුණු 17 පිටුවේ මුල
START = {149: (39, 'මෝරුන්ට'), 165: (42, 'වියලි බිමට'), 223: (54, 'දෙමට ගසට'), 289: (67, '(ඇස්ගුළිය)'), 733: (169, 'ළිත් පුනද')}
V8 = [(8, [('දෙව්ලොවට', 'සුරලෝ, සග, තිදස්, දිව වස්. (යළ)-', 'The Heaven'), ('දෙවියන්ට', 'සුර, සුගත්, අමර, දිව්, දෙව්, සගවැසි, දිත්රුපු, මුරු, තිදස්, (සම)', 'Gods.')]),
      (9, [('ගණදේවතා(වන්ට)', 'හිරු, වසු, තුසිවැසි, පවන, අබසර, රුදුරු, (ඈ * ගණදෙවියෝයි තෙපලත් සුරබේදත් මහත්මෝ)-', 'Celestial beings or diverse orders of gods')])]
VAGA = [(8, 'I සග වග — Of Heaven'), (127, 'II රසාතල වග — Of Beneath the Earth'), (164, 'III බිම්වග — Of Earth'), (0, 'IV පුරවග — Of Town'), (188, 'V සෙල්වග — Of Rocks'), (193, 'VI වනඔසුවග — Of Vegetables'), (236, 'VII සී ඈ වග — Of Lion &c'), (256, 'VIII නර වග — Of Men'), (309, 'IX බඹ වග — Of Brahmins'), (327, 'X කැත් වග — Of Kings'), (366, 'XI වෙස් වග — Of Merchants & Agriculturists'), (392, 'XII සුදු වග — The Men of Fourth Tribe. (Labourers.)'), (414, 'XIII වෙසෙසණුවග — Of Attributes'), (457, 'XIV සකිණු වග — Of Miscellaneous Things'),
        (462, 'XV නනරුත් වග: II දෙඅරුත් — Each word signifies two meanings'), (0, 'XV නනරුත් වග: III තුණරුත් — Three Meanings'), (626, 'XV නනරුත් වග: IV සිවු අරුත් — Four Meanings'), (662, 'XV නනරුත් වග: V පස් අරුත් — Five Meanings'), (678, 'XV නනරුත් වග: VI ස අරුත් — Six Meanings'), (688, 'XV නනරුත් වග: VII සත් අරුත් — Seven Meanings'), (0, 'XV නනරුත් වග: VIII අට අරුත් — Eight Meanings'), (0, 'XV නනරුත් වග: IX නව අරුත් — Nine Meanings'), (0, 'XV නනරුත් වග: X දස අරුත් — Ten Meanings'), (715, 'XV නනරුත් වග: XI එකොලොස් අරුත් — Eleven Meanings'), (717, 'XV නනරුත් වග: XII දෙලොස් අරුත් — Twelve Meanings'), (718, 'XVI අව්‍යයශබ්දාර්ථ'), (728, 'XVII අවියසද වග: නනරුත් — Indeclinable Particles: Miscellaneous Meanings')]


def fix(s):
    s = s.replace('\u200c', '')
    s = re.sub('([ක-ෆ])්([රය])', lambda m: m[1] + '්\u200d' + m[2], s)
    s = re.sub(r'\{([^}]*)\}', r'\1', s)
    return re.sub('[⁰¹²³⁴-⁹]', lambda m: SUP[m[0]], s)


# අකුරුවල ආසන්න පළල: එක් වූ පේළියක වචනයක පිහිටීම සෙවීමට
W = {**{c: 0 for c in 'ිීු්ූ\u200d'}, 'ා': .7, 'ැ': .6, 'ෑ': .6, 'ං': .6, ' ': .45, ',': .3, '.': .3, '-': .5, '(': .4, ')': .4}
width = lambda c: W.get(c, .65 if c.isascii() else 1.5 if c in 'ෙේොෝෞෛ' else 1.35 if 'අ' <= c <= 'ෆ' else .7)


def places(t, a, b):
    tot, x, o = sum(map(width, t)) or 1, a, []
    for c in t:
        o.append(x); x += width(c) * (b - a) / tot
    return o


INDEX = collections.defaultdict(list); WORDS = []
for s in U['sections'][3:]:
    for l in s['text'].split('\n'):
        m = re.match(r'^(\S.*?)\s{2,}([\d, ]+)$', l)
        if m:
            WORDS.append((m[1], re.sub(r'\s+', ' ', m[2]).strip()))
            for n in re.findall(r'\d+', m[2]): INDEX[int(n)].append(m[1])


def page(p):
    L = [dict(t=fix(l['ocr']['text']).strip(), b=l['bbox'], y=(l['bbox'][1] + l['bbox'][3]) / 2) for l in p['lines'] if l['ocr']['conf'] >= .5 and l['ocr']['text'].strip()]
    nums = sorted((l['b'][0] + l['b'][2]) / 2 for l in L if re.fullmatch(r'\d{2,3}\.?', l['t']) and 950 < (l['b'][0] + l['b'][2]) / 2 < 1260)
    c = nums[len(nums) // 2] if nums else 1090
    L = [l for l in L if l['y'] > 345 or p['page'] in (47, 48)]
    L.sort(key=lambda l: l['y'] - (22 if l['b'][0] < c - 480 else 0))
    return L, c


def cut(X, x, cands, pen):
    best = None
    for i, bonus in cands:
        d = abs(X[i] - x) - bonus
        if d < pen and (best is None or d < best[0]): best = (d, i)
    return best and best[1]


VOW = 'ාැෑිීුූෙේොෝ්ංෘෞෛෟ'


def split(l, c, n):
    """පේළිය → (සිංහල අර්ථය, ගීය, ඉංග්‍රීසි)"""
    t, (a, _, b, _) = l['t'], l['b']; m0, r0, lab, eng = c - 345, c + 385, '', ''
    if a > c + 230 and b > c + 400: return '', '', t
    if 461 < n < 718 and m0 + 46 < a and not re.match(r'\d{1,2}[ .]*[ක-ෆ]', t): return '', '', t   # ඉංග්‍රීසි තීරුවෙන් මැදට ඇදුණු, ඇතුළට ගත් පේළි
    X = places(t, a, b)
    if b > c + 420:
        C = [m.start(1) for m in re.finditer(r'((?:\d[ .]?|\(the |\()?\b[A-Za-z]{2,}|(?<=[ -])A |\d ?A[ a-z])', t) if X[m.start(1)] > c + 40]
        i = min(C, default=None)
        if i is None: i = cut(X, r0, [(m.end(), 0) for m in re.finditer(r'[ ,-]+(?=[(\d])| {2,}' if n < 718 else r'[ ,.-]+', t) if m.end() < len(t)], 130)
        if i: eng, t, X = t[i:].strip(), t[:i].rstrip(), X[:i]
    if a < m0 - 90:
        m = re.match(r'^[^\d]{1,22}?ස[දඳ][^\d(]{0,4}\([^)\d]{1,25}\)+', t) if n > 461 else None
        if m: i = m.end()
        elif b <= m0 + 60: i = len(t)
        else:
            C = [(i + 1, 110 if t[i + 1] in ' (' else 75) for i, ch in enumerate(t[:-1]) if ch == 'ට' and t[i + 1] not in VOW] + [(m.end(), 100 if len(m[0]) > 1 else 25) for m in re.finditer(r'[ )]+(?! )', t) if m.end() < len(t)]
            for wd in INDEX[n]: C += [(m.start(), 60) for m in re.finditer(re.escape(wd), t) if m.start() and t[m.start() - 1] in ' ට)(.:-`']
            i = cut(X, m0, C, 150) or 0
        k = max((j + 1 for j, ch in enumerate(t[:i - 1]) if ch == 'ට' and t[j + 1] not in VOW), default=0) if re.search(r'[,]\s*$', t[:i]) else 0
        lab, t = t[:k or i].strip(), t[k or i:].strip()
    return lab, t.strip(), eng


def run():
    V, cur, exp, H = [], None, 8, {}
    def new(n, pg):
        nonlocal cur, exp
        cur = dict(n=n, p=pg, L=[], F=[]); V.append(cur); exp = n + 1
    for p in J['pages'][16:171] + J['pages'][173:177]:
        pg = p['page']; L, c = page(p); foot = len(L)
        if pg == 17: exp = 10
        if pg == 174: L = [l for l in L if l['y'] > 1000]; exp = 752
        if pg == 177: L = [l for l in L if l['y'] < 1100 or l['y'] > 2590]
        foot = next((k for k, l in enumerate(L) if l['b'][0] < c - 470 and l['y'] > 1700 and re.match(r'^[*†‡]|^[(]?\d{1,3}[)]?[ .,]*(\(\d\))?[*†‡.,) -]|^[(]?\d{1,3}[)]? *නාරද|^16[5]ම', l['t'])), len(L))
        for l in L[:foot]:
            t, (a, y0, b, y1) = l['t'], l['b']; cx = (a + b) / 2
            m = re.fullmatch(r'[. ]*(\d{1,3})[. ]*', t); n = int(m[1]) if m and (abs(cx - c) < 110 or abs(b - 45 - c) < 110) else None
            if exp in START and START[exp][0] == pg and t.startswith(START[exp][1]): new(exp, pg)
            if n is not None and exp <= n <= exp + 1 and not (n == exp + 1 and exp in START): new(n, pg); continue
            X = places(t, a, b); m = next((m for m in re.finditer(r'(?:(?<=[\s.])|^)%d(?=[.\sA]|$)' % exp, t) if abs(X[m.start()] - (c - 30)) < 330), None)
            if m and b - a > 90:
                A, B, xa = t[:m.start()].strip(' .'), t[m.end():].strip(' .'), X[m.start()]
                old = cur; n = exp; new(n, pg)
                if re.search('[ක-ෆ]', A) and old: (old if len(A) < 14 or not B else cur)['L'].append(split(dict(t=A, b=[a, y0, xa, y1]), c, n))
                if re.search('[A-Za-zක-ෆ]{2}', B): cur['L'].append(('', '', B) if re.search('[A-Za-z]', B) else split(dict(t=B, b=[xa + 60, y0, b, y1]), c, n))
                continue
            if abs(cx - c) < 260 and len(t) < 50 and (re.search(r'නිමි[.]?$', t) or re.match(r'^(?:[xXvVIriAl1]{1,4}[IV]*\.? )(?:.*(?:වග|අරුත්|වගං))', t) or re.search(r'^පුරවග|^Of Merch|Meanings?[.]?$|word signifies$|^two meanings', t)):
                H.setdefault(exp, []).append(t); continue
            if cur is None: continue
            if not re.search('[A-Za-z0-9ක-ෆ]', t): continue
            cur['L'].append(split(l, c, cur['n']))
        if cur: cur['F'] += [l['t'] for l in L[foot:]]
    return V, H


def join(a, b):
    return b if not a else a[:-1] + b if re.search('[a-z]-$', a) and re.match('[a-z]', b) else a + ' ' + b


def groups(v):
    G = []
    for lab, mid, eng in v['L']:
        if lab:
            if G and G[-1][0] and not re.search(r'(ට|\)|ස[දඳ])[.: ]*$', G[-1][0]) and not (v['n'] > 461 and 'සද' in lab): G[-1][0] = join(G[-1][0], lab)
            else: G.append([lab, '', ''])
        if not G: G.append(['', '', ''])
        if mid: G[-1][1] = join(G[-1][1], mid)
        if eng: G[-1][2] = join(G[-1][2], eng)
    return [g for g in G if any(g)]


def dist(a, b):
    if abs(len(a) - len(b)) > 2: return 9
    P = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        Q = [i]
        for j, y in enumerate(b, 1): Q.append(min(P[j] + 1, Q[-1] + 1, P[j - 1] + (x != y)))
        P = Q
    return P[-1]


nz = lambda s: s.replace('\u200d', ''); stat = collections.Counter(); LOG = []


def correct(n, G):
    if 461 < n < 744: return   # මේ ගීවල පදසූචියට ගෙන ඇත්තේ මුල් පදය පමණි
    have = {nz(w) for w in INDEX[n]}
    for wd in INDEX[n]:
        if not re.fullmatch('[\u0d80-\u0dff\u200d]+', wd) or any(nz(wd) in re.split('[^\u0d80-\u0dff]+', nz(g[1])) for g in G): continue
        best = []
        for g in G:
            for m in re.finditer('[\u0d80-\u0dff\u200d]+', g[1]):
                t = nz(m[0])
                if t not in have and len(t) > 1 and len(wd) > 2:
                    d = dist(t, nz(wd)); k = len(nz(wd))
                    if d <= (2 if k >= 6 else 1): best.append((d, id(g), m.start(), m.end(), m[0], g))
        best.sort(key=lambda x: x[0])
        if best and (len(best) == 1 or best[1][0] > best[0][0]):
            d, _, a, b, t, g = best[0]; g[1] = g[1][:a] + wd + g[1][b:]; stat['fixed'] += 1; LOG.append((n, t, wd))


V, H = run()
for u, v in zip(V, V[1:]):   # ඊළඟ අංකයට පහළින් වැටුණු, පෙර ගීයේ ඉංග්‍රීසි අර්ථයේ ඉතිරිය
    while len(v['L']) > 1 and u['p'] == v['p'] and not v['L'][0][0] and not v['L'][0][1] and re.match(r'(?:and|or)\b|[a-z(]|\d', v['L'][0][2]): u['L'].append(v['L'].pop(0))
D = {v['n']: groups(v) for v in V}; F = {v['n']: v['F'] for v in V}
for n, g in V8: D[n] = [list(x) for x in g]
F[9] = ['* ඈ යන්නෙන් විශ්ව, අනිල, මහාරාජිත, සාධ්‍ය යන දේවතාගණයන් කීහ.']
F[13] = [x for x in F.get(13, []) if 'විශ්' not in x]
for n in sorted(D):
    G = D[n]; stat['before'] += sum(any(nz(w) in nz(g[0] + ' ' + g[1]) for g in G) for w in INDEX[n]); correct(n, G); stat['after'] += sum(any(nz(w) in nz(g[0] + ' ' + g[1]) for g in G) for w in INDEX[n]); stat['index'] += len(INDEX[n])
want = list(range(8, 744)) + list(range(752, 769)); empty = [n for n in want if not D.get(n)]
if sorted(D) != want or empty:
    print('ගී හමු නොවීය', empty, file=sys.stderr)
    for n in empty[:12]: print(n, [v['p'] for v in V if v['n'] == n - 1], file=sys.stderr)
    sys.exit(1)

zero = {'පුරවග': 'IV', 'Three': 'III තු', 'vIII': 'VIII අට', 'IX': 'IX නව', 'X දස': 'X දස'}
starts = [s for s, _ in VAGA]
for i, (s, t) in enumerate(VAGA):
    if s: continue
    key = next(k for k, v in zero.items() if (' ' + v) in ' ' + t); hit = [n for n, h in H.items() if any(x.startswith(key) for x in h) and (starts[i - 1] or 0) < n]
    starts[i] = hit[0]; print('වග', hit[0], t, file=sys.stderr)
esc = lambda s: re.sub(r'\*', '＊', re.sub(r'\s+', ' ', s)).strip()


def verse(n):
    o = [f'**{n}**']
    for lab, mid, eng in D[n]:
        lab = esc(re.sub(r'([^\s(])\s*([(])', r'\1 \2', lab)); s = (f'**{lab}:** ' if lab else '') + esc(mid) + (' — ' if mid and eng else '') + esc(eng); o.append(s.strip())
    return o


S = []; add = lambda lv, t, L: S.append([lv, t, '\n'.join(L)])
front = '\n\n'.join(s['text'] for s in U['sections'][:4]); P = [re.sub(r'[ \t]+', ' ', x).strip() for x in front.split('\n') if x.strip()]
at = lambda x, f=0: P.index(x, f)
add(1, 'මේ පිටපත ගැන', ['1914 මුද්‍රණයේ ගී 768ම මෙහි ඇත. කොටස් දෙකක මූලාශ්‍ර දෙකකි:', '**සෝදුපත් බැලූ පිටපතෙන්:** මුල් පිටු, ගී 1–7, ගී 744–751 හා අකාරාදි පදසූචිය. පදසූචිය එම පිටපතේ සංස්කාරකයා ගී පාඨයෙන් නැවත සකස් කළ එකකි; මුල් පොතේ පදසූචිය නොවේ.',
    '**OCR පාඨයෙන් (සෝදුපත් බලා නැත):** ගී 8–743 හා 752–768, tipitaka.lk පුස්තකාලයේ 1914 මුද්‍රණයේ පෙළෙන්. පොතේ තීරු තුන (සිංහල අර්ථය, ගී පාඨය, ඉංග්‍රීසි අර්ථය) එක් පේළියකට ගෙන ඇත; ගීයේ පද පේළි බෙදීම මුද්‍රිත පිටුවෙන් බලන්න. ඉංග්‍රීසි හා අධෝලිපිවල අකුරු වැරදි වැඩිය.',
    f'ගී පාඨයේ OCR වචන {stat["fixed"]}ක් පදසූචියේ ඒ ගීයටම දී ඇති වචනය අනුව නිවැරදි කර ඇත. පොතේ ＊, †, ‡ යනු අධෝලිපි සලකුණුය.'])
k = at('මෙම සංස්කරණය ගැන'); add(1, 'මාතෘකා පිටුව', P[:k])
h = [('Dedication', 'පිදුම — Dedication'), ('Preface', 'Preface'), ('Certificate', 'සහතිකය — Certificate'), ('සංඥාපනය', 'සංඥාපනය'), ('The Mixed Sinhalese Alphabet', '')]
pos = []; f = at('Dedication')
for a, _ in h: f = at(a, f); pos.append(f)
for (a, t), i, j in zip(h, pos, pos[1:]): add(1, t, P[i + 1:j])


# ගී 1–7, 744–751: එවූ ගොනුවේ ගී පේළි එකට ඇලී ඇත; මුද්‍රිත පිටුවේ පේළි මුල් අනුව වෙන් කරයි
LINES = {1: 'බියකර බමන් කොළඹට', 2: 'නොලද සියබස් වෙසෙසින්', 3: 'උඩුයටිකොට හළලා කරණෙම්', 4: 'ගුණෙනුතුරු කිවි නියවත', 5: 'නම්හි පිළිබුන් තබවෙදු', 6: 'වද මෙහිදු විකපන්නැ', 7: 'නවතා, (පෙරදෙස්හි සබඳ', 744: 'නවසිය රුපුගජ කරැ', 745: 'මඬල මාමැස්දර හරන', 746: 'වහරෙන් තුටුයදි දියරඟෙහි', 747: 'වියරණ අත්තෙවලද සියල්', 748: 'විසල් සිහිලස් සඳවුදු', 749: 'කිවි දසවමියනට කිත්බිසෙව්', 750: 'සිරිසඟබෝ සියබස් පැහැයුම්වන්', 751: 'පුර සිහැ සුදු'}


def sanna(a, b):
    o, seen = [], set()
    for x in P[a:b]:
        m = re.match(r'^(\d{1,3}) (.*)$', x); n = int(m[1]) if m else 0
        if m and n in LINES and n not in seen:
            seen.add(n); g, c, L = m[2], 0, []
            for w in LINES[n].split(' '):
                k = g.index(w, c + 1); L.append(g[c:k].strip()); c = k
            o += [f'**{n}**'] + [f'**{y}**' for y in L + [g[c:].strip()]]
        else: o.append(m[2] if m and n in seen else x)
    return o, seen


def notes(ns):
    o = []
    for x in (x for n in ns for x in F.get(n, [])):
        x = esc(x)
        if o and not re.match(r'^[(＊†‡]{0,2}\d{1,3}\D|^[＊†‡]', x): o[-1] += ' ' + x
        else: o.append(x)
    return ['**පාදසටහන්**', '(මුල් පොතේ අධෝලිපි; OCR පාඨය)'] + o if o else []


def block(a, b): return [y for n in range(a, b + 1) for y in verse(n)] + notes(range(a, b + 1))


i = at('නමව් මුනිසරණ — Salutation (ගී 1–7)'); j = next(k for k, x in enumerate(P) if re.match(r'^744\b', x)); e = at('උපග්\u200dරන්ථය — Appendix'); z = next((k for k in range(i, j) if re.match(r'^I+ |^I සඟ', P[k])), j)
L, got = sanna(i + 1, z); assert got == set(range(1, 8)), got
while L and len(L[-1]) < 60 and not L[-1].startswith('**'): print('7න් පසු:', L.pop(), file=sys.stderr)
add(1, 'නමව් මුනිසරණ — Salutation (ගී 1–7)', L)
for k, (_, t) in enumerate(VAGA):
    a, b = starts[k], (starts[k + 1] if k + 1 < len(VAGA) else 744) - 1
    if b - a < 12: add(1, f'{t} (ගී {a}–{b})' if b > a else f'{t} (ගී {a})', block(a, b)); continue
    add(1, t, [])
    while a <= b:
        q = b if b - a < 13 else a + 9 - (a - 1) % 10 if a + 9 - (a - 1) % 10 > a + 2 else a + 19 - (a - 1) % 10
        add(2, f'ගී {a}–{q}', block(a, q)); a = q + 1
L, got = sanna(j, e); assert got == set(range(744, 752)), got
add(1, 'නිගමන ගී — Concluding Verses (ගී 744–751)', L)
add(1, 'උපග්\u200dරන්ථය — Appendix (ගී 752–768)', block(752, 768) + ['රුවන්මල් නිඝණ්ටුව නිමි.'])
add(1, 'අකාරාදි පදසූචිය — Index', ['සෝදුපත් බැලූ පිටපතේ පදසූචිය. අංක ගී අංකයි. 1–461 හා 752–768 ගීවල සියලුම පර්යාය පද ද, 462–743 ගීවල එක් එක් කාණ්ඩයේ මුල් පදය ද ඇතුළත් වේ.'])
ini = lambda w: next(c for c in w if 'අ' <= c <= 'ෆ'); last = ''; row = []
for w, ns in WORDS:
    if ini(w) != last: last = ini(w); add(2, 'පදසූචිය: ' + last, []); S[-1][2] = []
    S[-1][2].append((re.match('.[්-ෟ]?(?:\u200d.)?', w[w.index(last):])[0], f'{w} {ns}'))
for x in S:
    if isinstance(x[2], list):
        o, key = [], None
        for k, t in x[2]:
            if k != key or len(o[-1]) > 400: o.append(t); key = k
            else: o[-1] += ' · ' + t
        x[2] = '\n'.join(o)
assert all(x[1] and len(x[2]) < 20000 for x in S) and sorted(int(n) for x in S for n in re.findall(r'^\*\*(\d{1,3})\*\*$', x[2], re.M)) == list(range(1, 769))
open(OUT, 'wb').write(gzip.compress(json.dumps(S, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0))
print('කොටස්', len(S), 'දිගම', max(len(x[2]) for x in S), dict(stat), file=sys.stderr)
