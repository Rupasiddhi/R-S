#!/usr/bin/env python3
"""පොත්ගුල: පාලිභාෂාවතරණය 2 → data/23_pothgula/palibhasavatarana-2.bin, index.json

මූලාශ්‍රය: tipitaka.lk පුස්තකාලයේ 166 (Word ලේඛනයකින් සෑදූ PDF; පින්තූර නොවේ). භාවිතය: python3 -I tools/build_palibhasavatarana2.py <166.pdf>   (pdfminer.six අවශ්‍යයි)
PDF එකේ ToUnicode වගුව වැරදි බැවින් පාඨය ගන්නේ එහි අකුරු රූප අංක (glyph id) වලින්: G වගුව මුද්‍රිත පිටු දෙස බලා සෑදූ එකකි. එබැවින් මෙය OCR නොවේ; පොතේ අකුරු වැරදි එලෙසම ඇත.
ලේඛනයේ පෙළ එකතු කර ඡේද, වගු, වචන ලැයිස්තු (තීරු දෙකක්) හා අධෝලිපි වෙන් කරයි; මුද්‍රිත පිටුව [පි. N] ලෙස යොදයි.
"""
import collections, gzip, json, re, sys
from pathlib import Path
from pdfminer.pdfdevice import PDFTextDevice
from pdfminer.pdfinterp import PDFPageInterpreter, PDFResourceManager
from pdfminer.pdfpage import PDFPage

OUT = Path(__file__).resolve().parent.parent / 'data/23_pothgula'
H = '්'
# අකුරු රූප අංකය → අකුරු. <R> රේඵය, <E> කොම්බුව, \1 \2 = රැ, රෑ (රු, රූ නොවේ)
G = {2: '', 5: 'ර\1', 6: 'ර\2', 7: 'ඳා', 8: 'ඳි', 9: 'ඳී', 10: 'දූ', 11: 'දී', 12: 'ලු', 15: 'ඣි', 17: 'දැ', 18: 'ර්', 19: 'ළු', 20: 'ඨි', 21: 'ඨී', 22: 'ඡී', 23: 'ඛ්', 24: 'ඛි', 25: 'ලූ', 26: 'ඛී', 27: 'දි', 28: 'ච්', 29: 'ජ්', 30: 'රී', 31: 'ඪි', 33: 'චි', 34: 'ථී', 35: 'ථි', 36: 'ජී', 37: 'චී', 38: 'ඥා', 39: 'ඤා', 40: 'ඞ්', 42: 'ට්', 44: 'දා', 45: 'රි', 46: 'ටී', 47: 'ටි', 48: 'ඩ්', 49: 'ඩී', 50: 'ඩි', 53: 'ධ්', 55: 'ධි', 56: 'ධී', 57: 'බි', 58: 'බ්', 59: 'බී', 60: 'ම්', 61: 'ජි', 62: 'මි', 63: 'ඹ්', 64: 'මී', 65: 'ඹි', 66: 'ව්', 67: 'ඹී', 68: 'ඳු', 69: 'ද්‍ර', 70: 'වී', 71: 'වි', 72: 'ඤු', 73: 'ඤූ', 74: 'ඡි', 75: 'ඡ්', 76: 'දු', 77: 'ණී', 79: 'ඳූ', 80: 'ණි', 81: 'ර්‍ණ', 82: 'ශ්‍රී', 83: 'ක්‍ෂ', 84: 'ත්‍ථ', 86: 'ත්‍ව', 87: 'න්‍දා', 88: 'ද්‍ධ', 89: 'ද්‍ධි', 92: 'ක්‍', 93: 'ත්‍', 94: 'න්‍', 95: '<R>', 97: '්‍ය', 98: '්‍ර', 99: 'ං', 101: 'අ', 102: 'ආ', 103: 'ඇ', 104: 'ඈ', 105: 'ඉ', 106: 'ඊ', 107: 'උ', 108: 'ඌ', 113: 'එ', 114: 'ඒ', 116: 'ඔ', 117: 'ඕ', 118: 'ඖ', 119: 'ක', 121: 'ඛ', 123: 'ග', 125: 'ඝ', 126: 'ඞ', 128: 'ඟ', 129: 'ච', 131: 'ඡ', 132: 'ජ', 134: 'ඣ', 135: 'ඤ', 137: 'ඥ', 139: 'ට', 141: 'ඨ', 142: 'ඩ', 144: 'ඪ', 145: 'ණ', 147: 'ඬ', 148: 'ත', 150: 'ථ', 151: 'ද', 152: 'ද්‍', 153: 'ධ', 155: 'න', 157: 'ඳ', 158: 'ප', 160: 'ඵ', 161: 'බ', 163: 'භ', 164: 'ම', 166: 'ඹ', 167: 'ය', 169: 'ර', 170: 'ල', 172: 'ව', 174: 'ශ', 175: 'ෂ', 176: 'ස', 178: 'හ', 180: 'ළ', 183: H, 185: 'ා', 186: 'ැ', 187: 'ෑ', 188: 'ි', 190: 'ී', 192: 'ු', 193: 'ු', 194: 'ූ', 195: 'ූ', 196: 'ෘ', 197: '<E>', 198: '<E><E>', 202: 'ා්', 205: 'ෟ'}
# සංකේත: UN-Abhaya හි අංක; අනෙක් මුහුණත්වල එකක් වැඩිය
PUNCT = {208: ' ', 209: ',', 211: ')', 212: '.', 213: ':', 214: '*', **{217 + i: str(i) for i in range(10)}, 227: '?', 228: '’', 230: '(', 231: '‘', 232: '=', 236: '–', 237: ';', 239: '+', 256: '”', 257: '“'}
OTHER = {('SymbolMT', 13): '*', ('Wingdings2', 103): '†', ('Wingdings2', 74): '', ('Wingdings2', 75): '', ('IskoolaPota-Bold', 3): ' ', ('IskoolaPota', 3): ' ', ('IskoolaPota-Bold', 17): '.'}


class Dev(PDFTextDevice):
    def __init__(s, r): super().__init__(r); s.pages = []
    def begin_page(s, page, ctm): s.pages.append([])
    def render_char(s, m, font, size, scaling, rise, cid, ncs, gs):
        adv = font.char_width(cid) * size * scaling; a, b, c, d, e, f = m
        name = font.fontname if isinstance(font.fontname, str) else font.fontname.decode(); name = name.split('+')[-1]
        if not font.is_multibyte(): g = font.to_unichr(cid)
        elif name.startswith('UN-'): g = G[cid] if cid < 208 else PUNCT[cid - (name != 'UN-Abhaya')]
        else: g = OTHER[name, cid]
        s.pages[-1].append(dict(g=g, x=e, y=f + rise * d, w=adv * a, z=size * d, b='bold' in name.lower())); return adv


def compose(t):
    """ඇඳෙන පිළිවෙළ → යුනිකෝඩ් පිළිවෙළ: කොම්බුව, රේඵය, රු/රූ"""
    def f(m):
        pre, b, rep, v = m.groups()
        if rep: b = 'ර' + H + '\u200d' + b
        if b == 'ර': v = v.replace('ැ', 'ු').replace('ෑ', 'ූ')
        if pre == '<E>': v = {'': 'ෙ', 'ා': 'ො', H: 'ේ', 'ා්': 'ෝ', 'ෟ': 'ෞ'}.get(v, v + 'ෙ')
        elif pre: v = 'ෛ' + v
        return b + v
    t = re.sub('(<E><E>|<E>)?([ක-ෆ](?:්\u200d[ක-ෆ])*)(<R>)?(ා්|[ාැෑිීුූෘෟ]|්(?!\u200d)|)', f, t)
    return t.replace('\1', 'ැ').replace('\2', 'ෑ')


def runs(page):
    q = []
    for c in page:   # අකුරක් යටට යන හිස්තැන් (Word හි අකුරු ගැළපීම) ඉවත් කිරීම
        if q and q[-1]['g'] == ' ' and abs(q[-1]['y'] - c['y']) < 1 and q[-1]['x'] - 3 < c['x'] < q[-1]['x'] + q[-1]['w'] - 1.5: q.pop()
        q.append(c)
    R = []
    for c in q:
        r = R[-1] if R else None; sup = c['z'] < 9 and c['g'].strip()
        if not (r and abs(c['y'] - r['y']) < 4.5 and -8 < c['x'] - r['x1'] < 9): r = dict(y=c['y'], x0=c['x'], x1=c['x'], s='', z=0, b=0, n=0); R.append(r)
        if not sup and not r['z']: r['y'] = c['y']
        if c['g'].strip() and not r['s'].strip(): r['x0'] = c['x']
        r['s'] += ('\3' if sup else '') + c['g']
        if c['g'].strip(): r['x1'] = max(r['x1'], c['x'] + c['w']); r['n'] += 1; r['b'] += c['b']
        r['z'] = max(r['z'], c['z'])
    out = []
    for r in R:
        if not r['s'].strip(): continue
        t = re.sub(' +', ' ', compose(r['s'])).strip()
        out.append(dict(y=r['y'], x0=r['x0'], x1=r['x1'], t=t, z=r['z'], b=r['b'] > r['n'] * .6))
    return out


def rows(R):
    L = []; R = [r for r in R if r['t']]
    for r in list(R):   # වචන ලැයිස්තු තීරු දෙක එකම පාඨයක් ලෙස ලියූ පේළි
        for w in COL2:
            if r['x0'] < 60 and ' ' + w in r['t']: a, b = r['t'].split(' ' + w); R.remove(r); R += [dict(r, t=a, x1=150), dict(r, t=w + b, x0=216, x1=max(r['x1'], 300))]
    for r in sorted(R, key=lambda r: -r['y']):
        if L and (abs(L[-1][0]['y'] - r['y']) < 3 or abs(L[-1][0]['y'] - r['y']) < 6 and all(r['x0'] > c['x1'] + 20 or r['x1'] < c['x0'] - 20 for c in L[-1])): L[-1].append(r)
        else: L.append([r])
    for l in L:
        l.sort(key=lambda r: r['x0'])
        while len(l) > 1 and re.fullmatch(r'(\d+|[A-K]|[ivxIVX]+)[.)]?', l[0]['t']) and l[1]['x0'] - l[0]['x1'] < 40: l[:2] = [dict(l[1], x0=l[0]['x0'], t=l[0]['t'] + ' ' + l[1]['t'])]
        if len(l) == 2 and re.fullmatch(r'\(?1\)?\.? සාමඤ්ඤ', l[0]['t']): l[:] = [dict(l[0], x0=100, x1=324, z=14, b=True, t=l[0]['t'] + ' ' + l[1]['t'])]
        for c in [c for c in l if c['t'][0] == '}' and len(l) > 1]: l.remove(c); l[-1]['t'] += ' ' + c['t']
        gaps = [b['x0'] - a['x1'] for a, b in zip(l, l[1:])]
        if len(l) > 1 and (max(gaps) < 30 and l[-1]['x1'] > 380 and l[0]['x0'] < 90 or max(gaps) < 6 or max(gaps) < 15 and l[0]['b'] and l[0]['x0'] > 84 or any(c['t'] in '+=' for c in l)) and not (len(l) == 2 and l[1]['x0'] >= 185 and all(re.search(r'\S ?= ?\S', c['t']) and c['t'][0] not in '(=' for c in l) and l[0]['x0'] < 60 and l[0]['z'] < 13 and '+' not in l[0]['t'] + l[1]['t']):   # දෙපසට ගැළපූ පේළි; “අ + ආ = ඉ” පේළි
            l[:] = [dict(l[0], x1=l[-1]['x1'], t=' '.join(c['t'] for c in l), b=all(c['b'] for c in l), eq=any(c['t'] in '+=' for c in l))]
    return L


def page_items(R):
    """→ (ඡේද [(වර්ගය, පාඨය, bold, ප්‍රමාණය, මුලට යා දෙයි, අගින් යා දෙයි)], අධෝලිපි)"""
    R = [r for r in R if not (r['y'] < 25 and re.fullmatch(r'\d+', r['t']))]
    cut = max([r['y'] + 1 for r in R if r['t'][0] == '\3' and r['y'] < 250 and r['x0'] < 90], default=-1)   # අධෝලිපි: කුඩා අකුරින්, අංකයකින් ඇරඹේ
    F = rows([r for r in R if r['y'] < cut]); L = rows([r for r in R if r['y'] >= cut]); notes = []
    for l in F:
        t = ' '.join(c['t'] for c in l)
        if t[0] == '\3': notes.append(t[1:].strip())
        elif notes: notes[-1] += ' ' + t
        else: notes.append(t)
    out = []; i = 0; tb = lambda l: len(l) > 1
    while i < len(L):
        l = L[i]
        if tb(l):
            j = i + 1
            while j < len(L) and L[j][0]['z'] < 13 and (tb(L[j]) or L[j][0]['x0'] >= 190 and not L[j][0]['b'] or not L[j][0]['b'] and 60 < L[j][0]['x0'] < 190 and L[j][0]['x1'] < 190 or not L[j][0]['b'] and L[j][0]['x0'] < 60 and L[j][0]['x1'] < 190) and L[j - 1][0]['y'] - L[j][0]['y'] < 32: j += 1
            B = L[i:j]; cells = [c for r in B for c in r]; voc = sum(bool(re.search(r'[^(\s]\s*=', c['t'])) for c in cells) > len(cells) * .4
            if voc:
                for side in (0, 1):
                    C = [c for c in cells if (c['x0'] >= 185) == bool(side)]
                    if not C: continue
                    E = []; x = min(c['x0'] for c in C)
                    for n, c in enumerate(C):   # “=” නැති පේළි = පෙර වචනයේ ඉතිරිය (තීරුවේ මුලින්ම ඇරඹී පෙර වචනය නිමි නම් හෝ ඊළඟ පේළිය “=” නම් අලුත් වචනයක්)
                        new = c['x0'] < x + 6 and (re.search(r'(පු|න|ඉ|3|නි|ක්\u200dරි)\.$', C[n - 1]['t']) or n + 1 < len(C) and C[n + 1]['t'][0] == '=')
                        if E and not new and (c['t'][0] == '=' or '=' not in c['t'] and ' - ' not in c['t']): E[-1] = re.sub(r'(?<=[ක-ෟ])- (?=[ක-ෆ])', '', E[-1] + ' ' + c['t'])
                        else: E.append(c['t'])
                    out += [dict(k='v', t=e) for e in E]
            else:
                T = []
                for r in B:
                    row = [' '.join(c['t'] for c in r if (c['x0'] >= 185) == side) for side in (False, True)]
                    if T and row[1] and not row[0] and not r[0]['b']: T[-1][0][1] = (T[-1][0][1] + ' ' + row[1]).strip()
                    elif T and not r[0]['b'] and not T[-1][1] and r[0]['x0'] > 60 and T[-1][2] < 60: T[-1][0] = [(a + ' ' + b).strip() for a, b in zip(T[-1][0], row)]
                    else: T.append([row, r[0]['b'], r[0]['x0']])
                one = sum(not r[1] for r, _, _ in T) > len(T) / 2
                out += [dict(k='p', t=r[0] + (' ' + r[1] if r[1] else ''), b=b, z=12, cen=False, full=False, y=0, x0=72, w=0) if one else dict(k='t', t='| ' + ' | '.join(c or '\u00a0' for c in r) + ' |') for r, b, _ in T]
            i = j; continue
        c = l[0]; cen = abs((c['x0'] + c['x1']) / 2 - 212) < 9 and c['x0'] > 84; p = out[-1] if out else None
        full = c['x1'] > 364
        if p and c['t'][0] == '}': p['t'] += ' ' + c['t']
        elif p and p['k'] == 'p' and (p['full'] or p['x0'] > 60 and p['w'] > 340 and not re.search(r'[.:)?]$', p['t'])) and not p['cen'] and c['x0'] < 46 and p['y'] - c['y'] < 24 and c['z'] < 13.6 and not re.match(r'\d{1,2}\. ', c['t']): p['t'] += ' ' + c['t']; p.update(full=full, y=c['y'], w=c['x1'], x0=c['x0'])
        elif p and p.get('eq') and c['x0'] > 190 and not cen: p['t'] += ' ' + c['t']
        else: out.append(dict(k='p', t=c['t'], b=c['b'], z=c['z'], cen=cen, full=full, y=c['y'], x0=c['x0'], w=c['x1'], eq=l[0].get('eq')))
        i += 1
    for a, b in list(zip(out, out[1:]))[::-1]:   # වරහන් ඇතුළේ කැඩුණු පේළි
        if a['k'] == b['k'] == 'p' and not a['cen'] and not b['b'] and not a['t'].endswith((')', '.)')) and a['t'].count('(') > a['t'].count(')') and b['t'].count(')') > b['t'].count('(') and len(b['t']) < 45: a['t'] += ' ' + b['t']; out.remove(b)
    return out, notes


COL2 = ['පොථෙන්ත = ', 'ඵලිත = පැළුණු', 'අසංඛෙය්\u200dය = ගණන්']
FIX = [('නම් ‘’ යන්න', 'නම් ‘ං’ යන්න'), ('ඵලය = ලැබූ අය = ', 'ඵලය ලැබූ අය = '), ('කිරීෟම', 'කිරීම'), ('දැනීමිෙහ', 'දැනීමෙහි'), ('ගෙවුණු්', 'ගෙවුණු'), ('=අ ැසේ', '= ඇසේ'), ('ඇම්බැට්ටයාා', 'ඇම්බැට්ටයා'), ('බ්\u200dරෑති', 'බ්\u200dරූති')]   # ටයිප් කිරීමේදී වැටුණු අමතර/මාරු ලකුණු
LEGEND = ['පු. පුල්ලිඞ්ග', 'ඉ. ඉත්\u200dථිලිඞ්ග', 'න. නපුංසකලිඞ්ග', 'නි. නිපාත', '3. තුන්ලිඟු', 'ක්\u200dරි. වි. - ක්\u200dරියා විශේෂණ', 'පූ. ක්\u200dරි. - පූර්\u200dවක්\u200dරියා (ත්\u200dවා-යන්නෙන් අන්තිම වන පූර්\u200dවක්\u200dරියා හැඳිනීම පහසු බැවින් ඒ තැන්හි මේ අකුරු නොයොදන ලදි.)']
LET = lambda t: (re.findall('[අ-ෆ]', t) or [''])[0]


def build(pages):
    S = []; last = 0; ex = False; voc = False; letter = ''; num = 0; notes = []; prev = None; log = collections.Counter(); title = ''
    def new(lv, t): S.append([lv, t, []]); return S[-1]
    def line(t): S[-1][2].append(t)
    new(1, 'මුල් පිටු')
    for n, (items, fn) in enumerate(pages, 1):
        if n in (4, 5): continue   # පටුන: ඇප් එකේම පටුන ඇත
        marks = [m for i in items for m in re.findall('(?:\3.)+', i['t'])]
        if len(marks) != len(fn): raise SystemExit(f'අධෝලිපි: පිටුව {n}: {marks} {fn}')
        k = len(notes); notes += [re.sub(r'^(\d+|[*†]+)\s*', '', re.sub('\3', '', f)) for f in fn]
        if n == 175: a = next(i for i, x in enumerate(items) if x['t'].startswith('පු. පුල්')); items[a:a + 5] = [dict(items[a], t=t) for t in LEGEND]
        mark = f'[පි. {n}] '
        for idx, i in enumerate(items):
            t = i['t']
            def num_(m): nonlocal k; k += 1; return f'\4{k - 1}\4'
            t = re.sub('(?:\3.)+', num_, t)
            for a, b in FIX: log[a] += t.count(a); t = t.replace(a, b)
            head = i['k'] == 'p' and i['z'] >= 13.6 and len(t) < 70 and n > 1 and not t.endswith('යුතු.')
            m = re.match(r'(\d{1,3})\.? ', t) if i['k'] == 'p' else None; rule = m and last - 2 <= int(m[1]) <= last + 4 and (i['b'] or int(m[1]) >= 100 or t.startswith('70 ') or not ex and int(m[1]) == last + 1 and last > 9) and not head
            if n == 1: title += t + '\n'; continue
            if n == 6 and idx < 3: continue
            if head:
                lv = 1 if i['z'] > 15 else 2
                if t.startswith('සිදුවන කිත්'): S[-1][1] += ' ' + t; prev = None; continue
                if S[-1][0] == lv == 2 and not S[-1][2] and not ex: line('**' + t + '**'); mark = ''; prev = None; continue
                ex = t.startswith('අභ්\u200dයාසය'); voc = 'වචන මාලා' in t; num = 0; letter = ''; new(lv, t); prev = None
                m2 = re.match(r'(\d+)\. ', t)
                if m2 and last < int(m2[1]) <= last + 4: last = int(m2[1])
                continue
            if rule:
                last = int(m[1]); w = t; w = re.sub('\4\\d+\4', '', w); x = ' '.join(w.split()[:11]); ex = False; new(3, x + (' …' if len(x) < len(w) else ''))
            elif voc and i['k'] == 'v' and LET(t) != letter and '=' in t and (not letter or LET(t) > letter or True):
                nxt = [LET(y['t']) for y in items[idx:idx + 4] if y['k'] == 'v']
                if nxt.count(nxt[0]) >= min(3, len(nxt)) or not letter: letter = LET(t); new(2, letter + ' …')
            if i['k'] == 'p' and idx == 0 and prev and prev['k'] == 'p' and prev['full'] and not prev['cen'] and i['x0'] < 42 and not m and S[-1][2]:
                S[-1][2][-1] += ' ' + mark + t; mark = ''; prev = i; continue
            sub = i['k'] == 'p' and (i['b'] or i['cen'] and len(t) < 40 and not re.search('[”“]|\\($|\\.$', t)) and len(t) < 60 and not rule and '\4' not in t
            if sub: num = 0; t = f'**{t}**'
            if i['k'] == 'v' and idx == 0 and prev and prev['k'] == 'v' and '=' not in t and ' - ' not in t and S[-1][2]: S[-1][2][-1] += f' {mark}{t}'; mark = ''; prev = i; continue
            if mark: t, mark = (mark + t if i['k'] == 'p' and not sub else (line(mark.strip()), t)[1]), ''
            line(t); prev = i
    for s in S:   # අභ්‍යාස: අංකිත වාක්‍ය එකක් පේළියකට; අධෝලිපි අංක කොටසින් කොටසට 1 සිට
        L = s[2]
        if s[1].startswith('අභ්'):
            O = []; num = 0
            for t in L:
                if t.startswith('**'): num = 0
                elif not re.match(r'\|', t) and '=' not in t[:40]:
                    o = ''; rest = t
                    while True:
                        m = re.search(rf'(?:^|(?<=\] )|(?<= )){num + 1}\. ?(?=\D)', rest)
                        if not m: break
                        num += 1
                        if (o + rest[:m.start()]).strip() and not re.fullmatch(r'\[පි\. \d+\] ', o + rest[:m.start()]): O.append((o + rest[:m.start()]).strip()); o = ''
                        else: o += rest[:m.start()]
                        o += m[0]; rest = rest[m.end():]
                    t = o + rest
                O.append(t)
            L = O
        ids = []; L = [re.sub('\4(\\d+)\4', lambda m: ids.append(int(m[1])) or f'[{len(ids)}]', t) for t in L]
        s[2] = '\n'.join(L) + ('\n**පාදසටහන්**\n' + '\n'.join(f'[{a}] {notes[i]}' for a, i in enumerate(ids, 1)) if ids else '')
    S[0][2] = title.strip(); print('FIX', dict(log)); return [s for s in S if s[2] or True]


if __name__ == '__main__':
    r = PDFResourceManager(); d = Dev(r); it = PDFPageInterpreter(r, d)
    for p in PDFPage.get_pages(open(sys.argv[1], 'rb')): it.process_page(p)
    S = build([page_items(runs(p)) for p in d.pages]); long = []
    for s in S:   # දිග කොටස් (වචන මාලා) 6000 අකුරට
        while len(s[2]) > 9000 and '**පාද' not in s[2]:
            c = s[2].rfind('\n', 0, 6000); long.append([s[0], s[1], s[2][:c]]); s = [s[0], s[1].replace(' …', '') + ' … (ඉතිරිය)' if '…' in s[1] else s[1] + ' (ඉතිරිය)' if 'ඉතිරිය' not in s[1] else s[1], s[2][c + 1:]]
        long.append(s)
    S = long; (OUT / 'palibhasavatarana-2.bin').write_bytes(gzip.compress(json.dumps(S, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0))
    I = OUT / 'index.json'; M = json.loads(I.read_text(encoding='utf8')); B = [b for b in M['books'] if b['id'] != 'palibhasavatarana-2']
    rec = dict(id='palibhasavatarana-2', title='පාලිභාෂාවතරණය 2', author='පොල්වත්තේ බුද්ධදත්ත හිමි', year='1959', about='සන්ධි, සමාස, තද්ධිත, ආඛ්‍යාත හා කිතක, අභ්‍යාස 25ක් හා වචන මාලා දෙකක් (පාළි-සිංහල, හා “සර්පයා” දක්වා සිංහල-පාළි) සමඟ. tipitaka.lk හි ටයිප් කළ පිටපතේ පාඨය, එහි අකුරු වැරදි ද සමඟ.', kind='grammar', scan=166, n=len(S), toc=[[s[0], s[1]] for s in S], f='learn')
    B.insert(next(i for i, b in enumerate(B) if b['id'] == 'palibhasavatarana-3'), rec); M['books'] = B; M['scans'] = [x for x in M['scans'] if x['id'] != 166]
    I.write_text(json.dumps(M, ensure_ascii=False, separators=(',', ':')), encoding='utf8'); print('කොටස්', len(S), 'දිගම', max(len(s[2]) for s in S), 'පොත්', len(B), 'PDF', len(M['scans']))
