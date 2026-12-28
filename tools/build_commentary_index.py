#!/usr/bin/env python3
"""අට්ඨකථා හා ටීකා පාඨයේ වාක්‍ය සෙවීමේ දර්ශකය → data/14_atuwa/ix_NNN.bin

tools/build_commentary.py ධාවනය කළ පසු මෙයද ධාවනය කරන්න (එය ix_ ගොනු මකයි). මූලාශ්‍රය: data/14_atuwa/tx_*.bin (පාඨය වෙනස් නොකරයි).
යතුරු: අනුයාත පද යුගල (js/atuwa.js හි prep() + js/vakya.js හි tokens()/norm()/picks() හා සමාන විය යුතුය).
ඡේදයේ picks() + තද අකුරු හා උද්ධෘත තුළ ඇති සියලු යුගල (විවරණය කරන පාඨය සොයාගැනීමට).
"""
import array, gzip, json, re, unicodedata
from collections import defaultdict
from functools import lru_cache
from multiprocessing import Pool
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'data/14_atuwa'
NSH, WIN, CAP = 256, 4, 400
FOLD = str.maketrans({'ā': 'a', 'ī': 'i', 'ū': 'u', 'ṇ': 'n', 'ñ': 'n', 'ṅ': 'M', 'ḷ': 'l', 'ṭ': 't', 'ḍ': 'd', 'ṃ': 'M', 'ṁ': 'M', 'v': 'b'})
TOK = re.compile("[a-zāīūṅñṭḍṇḷṃṁ’‘'\u0300-\u036f\u200b-\u200d]+")
SPAN = re.compile(r'\*\*(.+?)\*\*|‘‘(.+?)’’')


@lru_cache(None)
def norm(w):
    r = re.sub(r'([bcdgjklmnpsty])\1', r'\1', w.translate(FOLD))
    return re.sub(r'[nm](?=[bcdgjklmnpsthyr]|$)', 'M', r)


def prep(t):
    """"kāla’’nti" → "kālaṃ ti", "gato**ti" → "gato ti": උද්ධෘත අවසානයේ මුල් පදය"""
    t = re.sub(r'(?:’’|\*\*)+nti', 'ṃ ti', t)
    return re.sub(r'(?:’’|\*\*)+ti', ' ti', t)


def words(t):
    out = []
    for m in TOK.findall(unicodedata.normalize('NFC', re.sub(r'\{[^}]*\}', '', t)).replace('*', '').lower()):
        w = re.sub("[’‘'\u200b-\u200d]", '', m).replace('ṁ', 'ṃ')
        n = norm(w) if w else ''
        if n: out.append(n)
    return out


@lru_cache(1 << 20)
def pair(a, b):
    h = 2166136261
    for c in a + ' ' + b: h = ((h ^ ord(c)) * 16777619) & 0xffffffff
    return h


def pairs(ws): return [pair(a, b) for a, b in zip(ws, ws[1:])]


def work(f):
    out = []
    for p in json.loads(gzip.decompress(f.read_bytes())):
        hs = pairs(words(prep(p[4])))
        s = set(hs) if len(hs) <= WIN else {min(hs[i:i + WIN]) for i in range(len(hs) - WIN + 1)}
        for m in SPAN.finditer(p[4]):
            e = p[4][m.end():m.end() + 6]; q = (m[1] or m[2]).replace('’’', '').replace('‘‘', '')
            s.update(pairs(words(q + ('ṃ' if re.match(r'(?:’’|\*\*)*nti', e) else ''))))
        out.append(sorted(s))
    return out


if __name__ == '__main__':
    files = sorted(OUT.glob('tx_*.bin'))
    idx = [defaultdict(list) for _ in range(NSH)]; nid = 0
    with Pool(4) as pool:
        for part in pool.imap(work, files, chunksize=4):
            for hs in part:
                for h in hs:
                    l = idx[h % NSH][h // NSH]
                    if len(l) < CAP: l.append(nid)
                nid += 1
    tot = 0
    for f in OUT.glob('ix_*.bin'): f.unlink()
    for i, d in enumerate(idx):
        keys = array.array('I', sorted(d)); ids = array.array('I'); off = array.array('I', [0])
        for k in keys: ids.extend(d[k]); off.append(len(ids))
        b = gzip.compress(array.array('I', [len(keys), len(ids)]).tobytes() + keys.tobytes() + off.tobytes() + ids.tobytes(), 9, mtime=0)
        (OUT / f'ix_{i:03d}.bin').write_bytes(b); tot += len(b)
    print('paragraphs', nid, 'postings', sum(len(l) for d in idx for l in d.values()), 'keys', sum(map(len, idx)), 'MB', round(tot / 1e6, 1))
