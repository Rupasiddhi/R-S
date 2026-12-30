#!/usr/bin/env python3
"""ධාත්වත්ථවණ්ණනා හා පාලි ධාතුපාඨය (Word පිටපත්) → data/22_dhatu/text.bin

භාවිතය: python3 -I tools/build_dhatu.py <ධාත්වත්ථවණ්ණනා.docx> <Pali_Dhatupatha.docx>
ප්‍රතිදානය: gzip JSON { v: [[අංකය, ධාතු, අර්ථය, ගණ, විවරණය, [සටහන්]]], p: [[අංකය, ධාතුව, අර්ථය, ගණය]] }. පොත්වල පාඨය වෙනස් නොකරයි.
"""
import gzip, json, re, sys, zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
OUT = Path(__file__).resolve().parent.parent / 'data/22_dhatu/text.bin'
GANA = {'භූ': 1, 'රු': 2, 'දි': 3, 'ස්වා': 4, 'කි': 5, 'ක්‍යා': 5, 'ග': 6, 'ත': 7, 'චු': 8}


def text(p):
    o = []
    for t in p.iter():
        if t.tag == W + 't': o.append(t.text or '')
        elif t.tag == W + 'tab': o.append('\t')
        elif t.tag == W + 'br': o.append('\n')
        elif t.tag == W + 'footnoteReference': o.append(f'\x01{t.get(W + "id")}\x01')
    return ''.join(o)


def paras(f):
    z = zipfile.ZipFile(f)
    L = [((s.get(W + 'val') if (s := p.find(f'{W}pPr/{W}pStyle')) is not None else ''), text(p)) for p in ET.fromstring(z.read('word/document.xml')).iter(W + 'p')]
    N = {n.get(W + 'id'): ' '.join(text(n).split()) for n in ET.fromstring(z.read('word/footnotes.xml')).iter(W + 'footnote')}
    return L, N


sp = lambda s: re.sub(r'[ \t]+', ' ', s).strip()
# ---------- ධාත්වත්ථවණ්ණනා ----------
L, N = paras(sys.argv[1])
i = next(k for k, (s, t) in enumerate(L) if s == 'Heading1' and t.strip() == '( අ )')
E = []
for s, t in L[i:]:
    if s.startswith('Heading') or not t.strip(): continue
    if re.match(r'\s*ඉති (ආයස්මතා|ධාත්වත්ථවණ්ණනාය)', t): continue
    m = re.match(r'\s*(\d+(?:-\d+)?ඒ?)\s*\.\s*(.*)$', t, re.S)
    if m: E.append([m[1], [m[2]]])
    else: E[-1][1].append(t)
V = []
for no, body in E:
    t = '\n'.join(sp(x) for x in '\n'.join(body).split('\n') if x.strip())
    notes = [N[k] for k in re.findall(r'\x01(\d+)\x01', t)]; t = re.sub(r'\x01\d+\x01', '', t)
    n = 2 if '-' in no else 1
    m = re.match(r'((?:[^,;.()]+,\s*){%d}[^,;.()]+?)\s*[,.]\s*(.*)$' % (n - 1), t, re.S); assert m, (no, t[:80])
    roots, rest = [x.strip() for x in m[1].split(',')], m[2]
    # අර්ථය: ගණ වරහන දක්වා; ගණයක් නැති ප්‍රවිෂ්ට කිහිපයේ පළමු ; හෝ . දක්වා
    g = re.match(r'([^()]*?)\s*[;.,]*\s*\(([^()]*)\)\s*[.,;]?\s*(.*)$', rest, re.S)
    gs = [x for x in re.split(r'[\s,.]+', g[2]) if x] if g else []
    if g and gs and all(x in GANA for x in gs): artha, body = g[1], g[3]
    else: artha, body = re.match(r'([^;.]+)[;.]\s*(.*)$', rest, re.S).groups(); gs = []
    assert len(artha) < 160 and len(roots) == n, (no, roots, artha)
    V.append([no.replace('-', '–'), roots, artha.strip(), [GANA[x] for x in gs], body.strip(), notes])
nums = [k for v in V for k in range(int(re.match(r'\d+', v[0])[0]), int(re.search(r'(\d+)ඒ?$', v[0])[1]) + 1)]
assert set(range(1, 1796)) - set(nums) == {1578, 1773}, sorted(set(range(1, 1796)) - set(nums))      # මුල් පොතේම නැති අංක
# ---------- ධාතුපාඨය ----------
P, gana = [], ''
for _, t in paras(sys.argv[2])[0]:
    t = t.strip(); h = re.match(r'[IVX]+[.,].*— (\S+) ගණය(?: \((.*)\))?', t)
    if h: gana = h[1] + (' · ' + h[2] if h[2] else ''); continue
    m = re.match(r'(\d+a?)(?:[–-](\d+))?\. (.*?) — (.*?);?$', t)
    if m: P.append([m[1] + ('–' + m[2] if m[2] else ''), [x.lstrip('√') for x in m[3].split()], m[4], gana])
assert sum(len(p[1]) for p in P) == 639 + 4
OUT.parent.mkdir(exist_ok=True)
OUT.write_bytes(gzip.compress(json.dumps({'v': V, 'p': P}, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0))
print(len(V), 'ප්‍රවිෂ්ට,', sum(len(v[1]) for v in V), 'ධාතු;', len(P), 'පේළි; සටහන්', sum(len(v[5]) for v in V), '; බයිට්', OUT.stat().st_size)
