#!/usr/bin/env python3
"""පොත්ගුල: පාලිභාෂාවතරණය 3 → data/23_pothgula/palibhasavatarana-3.bin, index.json

මූලාශ්‍රය: ඇප් එකේ හිමිකරු 2027-01-02 එවූ පාඨ පිටපත (UTF-8 .txt). භාවිතය: python3 -I tools/build_palibhasavatarana3.py <ගොනුව>
පාඨය වෙනස් නොකරයි. ඉවත් කරන්නේ මුද්‍රිත පිටුවල හිස් මාතෘකා හා තනි පිටු අංක පමණි; ඒ වෙනුවට [පි. N] යොදයි (පිටු අංක අනුපිළිවෙළ තහවුරු වන තැන්වල පමණි).
කොටස් පොතේම පරිච්ඡේද, අනුමාතෘකා, ඡේද අංක හා “උදාහරණ” අනුවය. පේළි අංක මේ පිටපතටම අදාළ බැවින් වෙනත් පිටපතක් ආවොත් නවතී.
"""
import gzip, hashlib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'data/23_pothgula'
ID = 'palibhasavatarana-3'
SHA = 'fea7e408a165130082072dc113bbd4befcc183a3ed2f6e614f15f5cc7207d2f4'
raw = Path(sys.argv[1]).read_bytes()
if hashlib.sha256(raw).hexdigest() != SHA: sys.exit('වෙනත් පිටපතක්: පේළි අංක නැවත බලන්න')
L = [''] + [re.sub(r'\s+', ' ', x.replace('\u200c', '')).strip() for x in raw.decode('utf-8-sig').split('\n')]
si = lambda t: re.sub(r'[^\u0d80-\u0dff]', '', t)
short = lambda t, n=60: t if len(t) <= n else t[:t.rfind(' ', 0, n)] + ' …'

# ---------- මුද්‍රිත පිටු: ඉරට්ටේ පිටුවේ හිස “පාලිභාෂාවතරණය ii”, ඔත්තේ පිටුවේ හිස කොටසේ නම, පාදයේ පිටු අංකය ----------
ODD = [89, 299, 494, 567, 648, 765, 829, 1012, 1088, 1159, 1232, 1268, 1318, 1423, 1483, 1633, 1785, 1845, 1898, 2006, 2205, 2282, 2370, 2533, 2654, 2820, 2985, 3062, 3231, 3591, 3665, 3735, 3786, 3874, 3926, 3978, 4051, 4130, 4187, 4340,
       4507, 4570, 4711, 4789, 5123, 5194, 5664, 5746, 5824, 5904, 6074, 6163, 6239, 6334, 6571, 6736, 6798, 6965, 7035, 7208]
FOOT = [87, 121, 377, 492, 532, 686, 1109, 1843, 1873, 2280, 3516, 3828, 3947, 4128, 4289, 4338, 4342, 4376, 4412, 4441, 4568, 4709, 5057, 5704, 5744, 6023, 6072, 6332, 6683, 6796, 7033, 7125, 7206, 7241]
even = [i for i, l in enumerate(L) if i > 45 and re.fullmatch(r'පාලිභාෂාවතරණය [ij]+f?\.?', l)]
TAIL = [2404, 3701, 4467, 5860, 6289]      # පේළියක අගට ඈඳුණු පිටු අංක: පාඨයේම තබා, සැසඳීමට පමණක් ගනියි
num = lambda i: int(re.search(r'(\d+)\.?$', L[i])[1])
mark, drop = {}, set(even) | set(ODD) | set(FOOT)
after = lambda i: next(k for k in range(i + 1, len(L)) if L[k] and k not in drop)
anchor = sorted([(i, num(i)) for i in FOOT + TAIL]); assert all(a[1] <= b[1] for a, b in zip(anchor, anchor[1:]))
for (i, a), (j, b) in zip([(45, 1)] + anchor, anchor):
    E, p = [k for k in even if i < k < j], a
    if len(E) != b // 2 - a // 2: continue                # මේ අතර පිටු හිසක් අඩුයි: අංකය නිශ්චිත නැත
    for k in sorted(E + [k for k in ODD if i < k < j]):
        p = p + 1 if k in E and p % 2 else p + 2 if k in E else p + 1; assert p % 2 == (k not in E), (k, p)
        mark[after(k)] = p
for i, n in anchor: mark[after(i)] = n + 1

# ---------- කොටස්: [මට්ටම, මාතෘකාව, පේළි] ----------
# පරිච්ඡේද: පේළිය → (මාතෘකාව, එයින් මාතෘකාවට ගත් පේළි ගණන)
CH = {1: ('පටුන හා නමස්කාරය', 0), 45: ('ප්‍රථම පරිච්ඡේදය', 1), 279: ('ද්විතීය පරිච්ඡේදය', 1), 1216: ('තෘතීය පරිච්ඡෙදය — විභක්ත්‍යර්ථ විභාගය', 2), 2136: ('චතුර්ථ පරිච්ඡේදය — ක්‍රියා පිළිබඳ විස්තර', 2), 3758: ('පඤ්චම පරිච්ඡෙදය — ක්‍රියාකාරක සම්බන්ධය', 2), 3878: ('සවෙනි පරිච්ඡෙදය — වාක්‍ය විවේචන', 2),
      4378: ('සත්වෙනි පරිච්ඡේදය — නිපාතාර්ථ විභාගය', 2), 5632: ('උපග්‍රන්ථය', 1), 6650: ('ගැටපදය', 0), 7251: ('පාලි - සිංහල වචන මාලාව', 1), 8919: ('සැලකියයුතු වචන හා කරුණුවල සූචිය', 1)}
# පොතේ අනුමාතෘකා: පේළිය → මාතෘකාවට ගත් පේළි ගණන
SUB = {**dict.fromkeys([47, 65, 281, 553, 616, 649, 987, 1220, 1252, 1304, 1455, 1614, 1725, 1803, 2078, 2115, 3133, 3203, 3324, 3545, 3599, 3632, 3949, 4138, 4212, 4328], 1), 1952: 2}


def seq(a, b, start, pat=r'(\d{1,3})\s?[.,]?\s*[^\d\s.,”“"‘]..', gap=3):
    """අනුපිළිවෙළින් වැඩෙන ඡේද අංක ඇති පේළි"""
    o = []
    for i in range(a, b):
        m = re.match(pat, L[i])
        if m and start <= int(m[1]) <= start + gap: o.append(i); start = int(m[1]) + 1
    return o


PARA = seq(47, 1098, 1) + [172, 767, 1098, 1823, 3882, 4265] + seq(1161, 3762, 46) + seq(3762, 3871, 111) + seq(3922, 4256, 121) + [4305, 4330]
ENT = [4643, 4845] + seq(4418, 5632, 1) + seq(5637, 6612, 1, r'(\d{1,3})\s?\.?\s*[^\d\s.,”“"‘]..')
EX = [i for i in range(45, 7251) if i not in drop and re.fullmatch(r'උදාහරණ ?[iIvVxXY]+', L[i])]
at = {}
for i, (t, n) in CH.items(): at[i] = [1, t, n]
for i, n in SUB.items(): at[i] = [2, ' '.join(L[k] for k in range(i, i + n)).rstrip('.:'), n]
for i in PARA + ENT: assert i not in at or i == 1098, (i, L[i]); at[i] = [3, short(L[i]), 0]
for i in EX: at[i] = [3, re.sub('උදාහරණ ?', 'උදාහරණ ', L[i]), 1]

# වචන මාලාව: මුල් අකුර අනුව. පේළි කැඩී ඇති බැවින් අකුරු මායිම් ගන්නේ ප්‍රවිෂ්ට වැඩිම ගණනක් නියම අකුරට වැටෙන ලෙසය
ABC = 'අආඉඊඋඌඑඔකඛගඝචඡජඣඤටඨතථදධනපඵබභමයරලවසහ'
V = [i for i in range(7255, 8919) if L[i]]
ent = {i: [w[0] for w in re.findall(r'(?:^|[.:;] )([අ-ෆ][\u0d80-\u0dff\u200d]+)[,.] ?(?:\d|න\.|පු|ඉ\.|නි\.|ක්‍රි)', L[i])] for i in V}
best, back = [0] + [-9e9] * (len(ABC) - 1), []
for i in V:
    nb, bk, m, mi = [], [], -9e9, 0
    for k, c in enumerate(ABC):
        if best[k] >= m: m, mi = best[k], k
        nb.append(m + sum(1 if x == c else -.5 for x in ent[i])); bk.append(mi)
    best = nb; back.append(bk)
k = best.index(max(best)); let = {}
for i, bk in zip(reversed(V), reversed(back)): let[i] = k; k = bk[k]
for a, b in zip([None] + V, V):
    if a is None or let[a] != let[b]: at[b] = [2, ABC[let[b]], 0]

S, skip, sub, lost = [], 0, False, 0
for i in range(1, len(L)):
    if i in at:
        lv, t, n = at[i]; sub = False if lv == 1 else sub or lv == 2; S.append([2 if lv == 3 and not sub else lv, t, []]); skip = i + n
    if i in drop: lost += len(si(L[i])); continue
    if not L[i]: continue
    t = f'[පි. {mark[i]}] {L[i]}' if i in mark else L[i]
    if i < skip:
        lost += len(si(L[i]))
        if i in mark: S[-1][2].append(f'[පි. {mark[i]}]')
        continue
    S[-1][2].append(t)
# පාදසටහන: පාඨයේ යොමුවක් නැති බැවින් අවසානයේම
assert S[-1][2][-1].startswith('[^1]: '); S[-1][2][-1] = '**පාදසටහන්**\n' + S[-1][2][-1].replace('[^1]: ', '[1] ')
B = [[a, t, '\n'.join(x)] for a, t, x in S]
got = len(si(re.sub(r'\[පි\. \d+\] ?|\*\*පාදසටහන්\*\*', '', ''.join(x[2] for x in B)))); want = sum(len(si(x)) for x in L)
assert got + lost == want, (got, lost, want)
(OUT / f'{ID}.bin').write_bytes(gzip.compress(json.dumps(B, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0))
M = json.loads((OUT / 'index.json').read_text('utf-8'))
b = dict(id=ID, title='පාලිභාෂාවතරණය 3', author='පොල්වත්තේ බුද්ධදත්ත හිමි', year='', about='සන්ධි, නාම, විභක්ත්‍යර්ථ, ආඛ්‍යාත, වාක්‍ය විච්ඡේදය, නිපාත 216ක් හා පාළි-සිංහල වචන මාලාව. වගු කිහිපයක තීරු මිශ්‍ර වී ඇත; ඒ තැන් මුද්‍රිත පොත සමඟ සසඳන්න.', kind='grammar', scan=168, n=len(B), toc=[x[:2] for x in B], f='learn')
M['books'] = [x for x in M['books'] if x['id'] != ID]; M['books'].insert(next(i for i, x in enumerate(M['books']) if x.get('ocr')), b); M['scans'] = [x for x in M['scans'] if x['id'] != 168]
(OUT / 'index.json').write_text(json.dumps(M, ensure_ascii=False, separators=(',', ':')), 'utf-8')
print('කොටස්', len(B), 'අකුරු', got, '+ මාතෘකා/පිටු හිස්', lost, '=', want, 'පිටු ලකුණු', len(mark), 'පොත්', len(M['books']), 'PDF', len(M['scans']))
