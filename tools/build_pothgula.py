#!/usr/bin/env python3
"""පොත්ගුල: ඇප් එකේ හිමිකරු සැපයූ Word පිටපත් → data/23_pothgula/<id>.bin, index.json

භාවිතය: python3 -I tools/build_pothgula.py <docx ඇති ෆෝල්ඩරය> [<තවත් ෆෝල්ඩර>…]
<id>.bin: gzip JSON [[මට්ටම, මාතෘකාව, පාඨය], …]. පාඨයේ **තද**, පේළියකට ඡේදයක්, '| ' වගු පේළිය, \\x02 ශබ්දකෝෂ ප්‍රවිෂ්ටයක ආරම්භය.
index.json: { books: [{id, title, author, year, about, kind, n, toc: [[මට්ටම, මාතෘකාව]]}], sutta: { රූපසිද්ධි අංකය: [[පොත, කොටස, පේළිය]] } }
පොත්වල පාඨය වෙනස් නොකරයි; පටුන (Word), හිස් රේඛා හා පිටු සැරසිලි පමණක් ඉවත් කරයි.
"""
import difflib, gzip, json, re, subprocess, sys, zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'data/23_pothgula'
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'


def bold(r):
    b = r.find(f'{W}rPr/{W}b')
    return b is not None and b.get(W + 'val') not in ('0', 'false')


def ptext(p):
    o = []
    for r in p.iter(W + 'r'):
        t = ''.join((x.text or '') if x.tag == W + 't' else ' ' if x.tag in (W + 'tab', W + 'br') else f'[*{x.get(W + "id")}]' if x.tag == W + 'footnoteReference' else '' for x in r)
        if t: o.append([bold(r), t])
    s = ''
    for b, t in o: s += f'**{t}**' if b and t.strip() else t
    s = re.sub(r'\s+', ' ', re.sub(r'\*\*(\s*)\*\*', r'\1', s)).strip()
    return re.sub(r'\*\*(\s*)(.*?)(\s*)\*\*', r'\1**\2**\3', s).strip()


def paras(f):
    z = zipfile.ZipFile(f)
    body, L = ET.fromstring(z.read('word/document.xml')).find(W + 'body'), []

    def walk(n):
        for e in n:
            if e.tag == W + 'p':
                s = e.find(f'{W}pPr/{W}pStyle')
                L.append((s.get(W + 'val') if s is not None else '', ptext(e)))
            elif e.tag == W + 'tbl':
                for r in e.iter(W + 'tr'): L.append(('tbl', '| ' + ' | '.join(' '.join(ptext(p) for p in c.iter(W + 'p')).strip() for c in r.iter(W + 'tc')) + ' |'))
            elif e.tag == W + 'sdt': walk(e.find(W + 'sdtContent'))
    walk(body)
    N = {}
    if 'word/footnotes.xml' in z.namelist():
        N = {n.get(W + 'id'): ' '.join(ptext(p) for p in n.iter(W + 'p')).strip() for n in ET.fromstring(z.read('word/footnotes.xml')).iter(W + 'footnote')}
    L = [(s, t) for s, t in L if t and not s.startswith('TOC') and not re.fullmatch(r'[\W_○❖]+', t.strip('| '))]
    return L, N


plain = lambda t: re.sub(r'\s+', ' ', re.sub(r'\*\*|\[\*\d+\]|\[(?:මුල් )?පි[^\]]*\]|^\[\d+\]', '', t)).strip()
short = lambda t, n=70: t if len(t) <= n else t[:t.rfind(' ', 0, n)] + ' …'


# ---------- කොටස් බෙදීම ----------
EDIT = ('සංස්කාරක සටහන', 'සංශෝධන සටහන', 'සූචිපත්‍රය')      # සංස්කරණයේ වෙනස්කම් ලැයිස්තු: කියවන්නාට අවශ්‍ය නැත

NOTE = ('සංස්කරණ සටහන', 'මේ සංස්කරණය', 'මෙම සංස්කරණය ගැන')      # Word පිටපත සැකසූ ආකාරය ගැන සටහන්

def by_heading(L, name, skip=('පටුන',), stop=EDIT):
    S = [[1, name, []]]
    for s, t in L:
        m = re.match(r'Heading(\d)', s)
        if m:
            S.append([int(m[1]), plain(t), []])
            pg = re.match(r'\[(?:මුල් )?පි[^\]]*\]', t)
            if pg: S[-1][2].append(pg[0])
        else: S[-1][2].append(t)
    out, off = [], False
    for x in S:
        if x[0] == 1: off = x[1] in skip or any(k in x[1] for k in stop)
        if not off and (x[2] or x[0] < 3): out.append(x)
    return out


def by_number(L, rx, step, name, title, intro='පෙරවදන'):
    """අංකිත ගාථා / පුච්ඡා: step බැගින් එක් කොටසක්"""
    S, cur = [[1, intro, []]], 0
    for s, t in L:
        m = re.match(rx, t)
        if m and int(m[1]) == cur + 1:
            cur += 1
            if (cur - 1) % step == 0: S.append([2, '', [], cur])
        S[-1][2].append(t)
    for x in S[1:]:
        hi = min(x[3] + step - 1, cur); x[1] = title(x[3], hi, x[2]); del x[3]
    return S


def kaccayana(L):
    S = by_heading(L, 'පොත ගැන'); num = {}
    for i, x in enumerate(S):
        m = re.match(r'(.*?)\s*–\s*(\d+)\s*–\s*(\d+)\s*–$', x[1])
        if m: x[1] = f'{m[2]}. {m[1]}'; num[i] = int(m[3])        # දෙවන අංකය රූපසිද්ධි අංකයයි
    return S, num


def puccha(L):
    L = L[:next((i for i, (s, t) in enumerate(L) if s == 'tbl' and i > len(L) * .9 or 'සුත්තසූචි' in t), len(L))]
    title = lambda a, b, body: f'පුච්ඡා {a}–{b}'
    S = by_number(L, r'(?:\[පි\. \d+\] )?\*\*(\d+) පු\.', 10, '', title, 'පොත ගැන')
    b = S[-1][2]; k = next(i for i, t in enumerate(b) if re.match(r'\d+ \d+ ', t))      # පොත අවසානයේ ශුද්ධිපත්‍රය හා සූත්‍ර සූචිය
    S.append([1, 'ශුද්ධිපත්‍රය හා සූත්‍ර සූචිය', b[k:]]); S[-2][2] = b[:k]
    return S


def gatha(rx, step):
    def title(a, b, body):
        t = plain(next(l for l in body if re.match(rx, l)))
        return (f'ගාථා {a}–{b} · ' if b > a else f'ගාථා {a} · ') + short(re.sub(r'^\d+\.\s*', '', t), 45)
    return lambda L: by_number(L, rx, step, '', title, 'පොත ගැන')


def padya(L):
    # හැඳින්වීමේදීද ගාථා උපුටා ඇත; ව්‍යාඛ්‍යාව ඇරඹෙන්නේ අන්වය සහිත 1 වන ගාථාවෙනි
    L = L[:next(i for i, (s, t) in enumerate(L) if s == 'Heading1' and 'සංශෝධන සටහන' in t)]
    k = next(i for i, (s, t) in enumerate(L) if re.match(r'\*\*1\.', t) and any('අන්වය' in x[1][:12] for x in L[i:i + 4]))
    A = by_heading(L[:k], 'පොත ගැන'); B = gatha(r'\*\*(\d+)\.', 1)([x for x in L[k:] if not x[0].startswith('Heading')])
    return A + [[1, 'ව්‍යාඛ්‍යාව', []]] + B[1:]


sin = lambda t: re.sub(r'[^\u0d80-\u0dff]', '', t)


def suci(L):
    """පද නිරුක්ති: අක්ෂර කොටස්, ප්‍රවිෂ්ට \\x02"""
    k = next(i for i, (s, t) in enumerate(L) if re.match(r'\*\*අ\*\* 1147', t)); S = by_heading(L[:k], 'පොත ගැන', stop=('INDEX', 'සුද්ධිපත්තං')) + [[2, 'අ', []]]
    syl, n = 'අ', 0
    for s, t in L[k:]:
        h = re.fullmatch(r'\*\*([\u0d80-\u0dff\u200d]{1,6})\.\*\*', t)
        if h: syl = sin(h[1]); S.append([2, h[1], []]); continue
        if s.startswith('Heading') or s == 'tbl': S.append([1, plain(t), []]); syl = '\x00'; continue
        m = re.match(r'\*\*([^*]{1,60})\*\*\s*,?\s*(?:\d|\()', t)
        if m and (sin(m[1]).startswith(syl[0]) or syl == 'අ' and sin(m[1])[0] in 'අආ'): t = '\x02' + t; n += 1
        S[-1][2].append(t)
    print('  සූචිය: ප්‍රවිෂ්ට', n); assert n > 5500
    return [x for x in S if x[2] or x[0] == 1]


def vocab(L):
    k = next(i for i, (s, t) in enumerate(L) if s == 'BodyText' and t.startswith('**අ**')); S = by_heading(L[:k], 'පොත ගැන') + [[2, 'අ', []]]
    for s, t in L[k:]:
        h = re.fullmatch(r'\*\*([\u0d80-\u0dff\u200d]{1,6})\.\*\*', t)
        if h: S.append([2, h[1], []]); continue
        S[-1][2].append(('\x02' if t.startswith('**') else '') + t)
    return [x for x in S if x[2]]


def amara(L):
    S, out = by_heading([x for x in L if x[0] != 'Entry'], 'පොත ගැන'), []
    for s, t in L:
        if s != 'Entry': continue
        w = re.sub(r'^\[\d+\]\s*', '', plain(t)); c = sin(w)[:1]
        if not out or out[-1][1] != c and c: out.append([2, c, []])
        out[-1][2].append('\x02' + t)
    # පිළිවෙළෙන් පිට එක් එක් ප්‍රවිෂ්ට නිසා කැඩුණු කොටස් පෙර කොටසට
    m = []
    for x in out:
        if m and (len(x[2]) < 4 and x[1] != 'ඝ' or x[1] == m[-1][1]): m[-1][2] += x[2]
        else: m.append(x)
    return [x for x in S if x[2]] + [[1, 'අකාරාදිය', []]] + m


# ගොනු නාමයේ කොටසක්, id, නම, කර්තෘ, වර්ෂය, හැඳින්වීම, වර්ගය, ක්‍රියාව
BOOKS = [
    ('Shadakara_Varnanava', 'kaccayana-shadakara', 'කාත්‍යායන ෂඩාකාර වර්ණනාව', 'නෑබොඩ සීලවිමල හිමි හා උරුගල ඤාණිස්සර හිමි', '1928', 'සන්ධිකප්පයේ සූත්‍ර 51හි සම්බන්ධ, පද, පදාර්ථ, විග්‍රහ, චෝදනා හා පරිහාර; ටීකා සටහන් සමඟ.', 'grammar', kaccayana),
    ('තත්වදීපිකා', 'tatvadipika', 'තත්වදීපිකාව — බාලාවතාර වර්ණනාව', 'යගිරල පඤ්ඤානන්ද නාහිමි', '1928', 'බාලාවතාරයේ සූත්‍ර හා උදාහරණ පදගතාර්ථ සහිතව සිංහලෙන් විස්තර කරයි.', 'grammar', lambda L: by_heading(L, 'පොත ගැන', skip=('පටුන', 'සූත්‍ර සූචිය', 'සංශෝධන සටහන'))),
    ('පුච්ඡා_විස්සජ්ජන', 'balavatara-puccha', 'බාලාවතාර පුච්ඡාවිස්සජ්ජනය', 'කරගම්පිටියේ ජොතිරතන හිමි', '1915', 'බාලාවතාරය ගැන පාළියෙන් ප්‍රශ්න හා පිළිතුරු 2,428ක් (තද්ධිතය අවසානය දක්වා).', 'grammar', puccha),
    ('නිපාතරතනාකරො', 'nipataratanakara', 'නිපාතරතනාකරය', 'පරියත්තිවිසාරදාචරිය ගුණානන්ද හිමි', '1931', 'නිපාත හා උපසර්ගවල අර්ථ, පාළි පෙළෙන් නිදසුන් සහිතව.', 'grammar', lambda L: by_heading(L, 'පොත ගැන')),
    ('සද්දසාරත්ථජාලිනී', 'saddasaratthajalini', 'සද්දසාරත්ථජාලිනී සන්නය', 'නාගිත හිමි (මූලය)', '', 'ශබ්දශාස්ත්‍ර ගාථා 516ක්, පදගත සිංහල සන්නය සමඟ.', 'grammar', gatha(r'\*\*(\d+)\.', 10)),
    ('අභිධානප්පදීපිකා_සූචි_Full', 'abhidhana-suci', 'අභිධානප්පදීපිකාසූචිය', 'වස්කඩුවේ සුභූති මහානායක හිමි', '1893', 'අභිධානප්පදීපිකාවේ පදවල ධාතු, ප්‍රත්‍යය, විග්‍රහ හා අට්ඨකථා නිදසුන්.', 'dict', suci),
    ('VOCABULARY', 'abhidhana-vocabulary', 'අභිධානප්පදීපිකාසූචිය — සිංහලාර්ථ කාණ්ඩය', 'වස්කඩුවේ සුභූති මහානායක හිමි', '1893', 'පද 8,200කට සිංහල අර්ථ, ලිඞ්ගය හා ගාථා අංක.', 'dict', vocab),
    ('Padyavabodhini', 'padyavabodhini', 'පද්‍යාවබෝධිනී — සමන්තකූටවණ්ණනා ව්‍යාඛ්‍යාව', 'රැකඩහේණේ චන්දජෝති හිමි', '1941', 'ගාථා 1–105: අන්වය, පදාර්ථ, භාවය, උක්තානුක්ත, සමාස හා විග්‍රහ.', 'reader', padya),
    ('විනයමහානිස්සය', 'vinayamahanissaya', 'විනයමහානිස්සය — සමන්තපාසාදිකා ව්‍යාඛ්‍යාව', 'තුඩුවේවත්තේ සිරිපඤ්ඤාසීහ හිමි', '1933', 'සමන්තපාසාදිකා බාහිරනිදානයේ අටුවා පාළිය හා පදගත සන්නය (ප්‍රථම භාගය).', 'reader', lambda L: by_heading(L, 'පොත ගැන')),
    ('අමර', 'amara-sabdavali', 'අමර ශබ්දාවලී — සංස්කෘත-සිංහල අකාරාදිය', 'ඩබ්ලිව්. ජේමිස් ප්‍රනාන්දු', '1922', 'අමරකෝෂයේ සංස්කෘත ශබ්දවල ලිඞ්ගය හා සිංහල අර්ථ.', 'dict', amara),
    ('සිංහල_ශබ්දාවලිය', 'sinhala-sabdavaliya', 'සිංහල ශබ්දාවලිය', 'ටී. කරුණාරත්න', '1883', 'සිංහල නාම වරනැගිල්ල.', 'grammar', lambda L: by_heading(L, 'පොත ගැන')),
]


def main():
    files = [f for d in sys.argv[1:] for f in Path(d).glob('*.docx')]
    js = "const D=require('./api/_lib/data.js');console.log(JSON.stringify(D.load().suttas.filter(e=>e.id.startsWith('sutta:')).map(e=>[String(e.n),e.name])))"
    names = json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    key = lambda t: sin(re.sub(r'\([^)]*\)', '', t)).replace('ළ', 'ල').replace('ණ', 'න').replace('ං', 'ඞ්').replace('ත්‍ය', 'ත්ය')
    K = {}
    for n, t in names:
        if n.isdigit(): K.setdefault(key(t), []).append(n)
    byn = dict(names); sutta, books = {}, []
    add = lambda n, *at: sutta.setdefault(str(n), []).append(list(at)) if list(at) not in sutta.get(str(n), []) else None
    OUT.mkdir(exist_ok=True)
    for pat, bid, title, author, year, about, kind, fn in BOOKS:
        f = [x for x in files if pat in x.name]; assert len(f) == 1, (pat, f)
        L, N = paras(f[0]); r = fn(L); S, num = r if isinstance(r, tuple) else (r, {})
        S = [x for x in S if x[1] not in NOTE]
        used = 0
        for x in S:                                               # පාදසටහන් ඒ කොටස අවසානයේ
            ids = [i for t in x[2] for i in re.findall(r'\[\*(\d+)\]', t)]; used += len(ids)
            if ids:
                x[2] = [re.sub(r'\[\*(\d+)\]', lambda m: f'[{ids.index(m[1]) + 1}]', t) for t in x[2]]
                x[2] += ['**පාදසටහන්**'] + [f'[{j + 1}] {N[i]}' for j, i in enumerate(ids)]
        miss = []
        if bid == 'kaccayana-shadakara':
            for i, n in num.items():
                if difflib.SequenceMatcher(None, key(S[i][1]), key(byn[str(n)])).ratio() > .75: add(n, bid, i, 0)
                elif len(g := K.get(key(S[i][1]), [])) == 1: add(g[0], bid, i, 0); print('  අංක වැරැද්ද පොතේ:', S[i][1], n, '→', g[0])
                else: miss.append((S[i][1], n, byn[str(n)]))
        elif bid == 'tatvadipika':
            for i, x in enumerate(S):
                m = re.match(r'(\d+)\.?\s+(.*?)[\s.,]*(\d+)-(\d+)\.?$', x[1])
                if not m: continue
                g = K.get(key(m[2])) or [K[c][0] for c in difflib.get_close_matches(key(m[2]), K, 1, .86)]
                for n in g: add(n, bid, i, 0)                    # එකම සූත්‍රය නාම හා කාරක දෙකෙහිම තිබිය හැකිය
                if not g: miss.append(x[1])
        elif bid == 'balavatara-puccha':
            for i, x in enumerate(S[1:], 1):
                for j, t in enumerate(x[2]):
                    if ' පු.' not in t[:24]: continue
                    for q in re.findall(r'[“"]\**([^”"“*]{8,90})\**[”"]', t):
                        g = K.get(key(q))
                        if g and len(g) == 1 and not any(a[0] == bid for a in sutta.get(g[0], [])): add(g[0], bid, i, j)
        S = [[a, b, '\n'.join(c)] for a, b, c in S]
        assert all(b for _, b, _ in S), [i for i, x in enumerate(S) if not x[1]]
        (OUT / f'{bid}.bin').write_bytes(gzip.compress(json.dumps(S, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0))
        books.append(dict(id=bid, title=title, author=author, year=year, about=about, kind=kind, n=len(S), toc=[[a, short(b)] for a, b, _ in S]))
        src, dst = sum(len(sin(t)) for _, t in L), sum(len(sin(b + c)) for _, b, c in S)
        print(f'{bid}: කොටස් {len(S)}, විශාලම {max(len(x[2]) for x in S)}, අකුරු {dst}/{src}, සටහන් {used}/{len(N)}, බයිට් {(OUT / (bid + ".bin")).stat().st_size}, සූත්‍ර {sum(any(a[0] == bid for a in v) for v in sutta.values())}; නොගැළපුණු {len(miss)} {miss[:12]}')
    (OUT / 'index.json').write_text(json.dumps(dict(books=books, sutta=dict(sorted(sutta.items(), key=lambda x: int(x[0])))), ensure_ascii=False, separators=(',', ':')))
    print('සූත්‍ර', len(sutta), 'index', (OUT / 'index.json').stat().st_size)


main()
