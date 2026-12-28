#!/usr/bin/env python3
"""බුද්ධ ජයන්ති ත්‍රිපිටකය — පාළි පෙළ + සිංහල පරිවර්තනය → data/12_bjt/

මූලාශ්‍රය: https://github.com/pathnirvana/tipitaka.lk  (public/static/text/*.json)
බලපත්‍රය:  CC BY-ND 4.0 — tipitaka.lk සඳහන් කළ යුතුය; පාඨය කිසිසේත් වෙනස් නොකළ යුතුය;
           ඔවුන් කරන නිවැරදි කිරීම් මෙහිද යාවත්කාලීන කළ යුතුය (එබැවින් කලින් කලට මෙය නැවත ධාවනය කරන්න).
භාවිතය:   git clone --depth 1 https://github.com/pathnirvana/tipitaka.lk ; python3 tools/build_bjt.py <tipitaka.lk path> ; python3 tools/build_bjt_words.py

අටුවා (atta-*) එම බලපත්‍රයට අයත් නැති නිසාත්, පට්ඨානයේ (ap-pat*) සිංහල පරිවර්තනයක් නැති නිසාත් ඇතුළත් නොවේ.
ගොනු: tx_<නම>.bin (gzip JSON: පාඨය එසේම), ix_NNN.bin (gzip: පද-යුගල දර්ශකය), meta.js
"""
import array, gzip, json, re, subprocess, sys
from collections import defaultdict
from functools import lru_cache
from pathlib import Path

SRC, OUT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'data/12_bjt'
NSH, WIN, CAP = 128, 3, 80
CONS = dict(zip('ක ඛ ග ඝ ඞ ච ඡ ජ ඣ ඤ ට ඨ ඩ ඪ ණ ත ථ ද ධ න ප ඵ බ භ ම ය ර ල ව ස හ ළ'.split(),
                'k kh g gh ṅ c ch j jh ñ ṭ ṭh ḍ ḍh ṇ t th d dh n p ph b bh m y r l v s h ḷ'.split()))
VOW = dict(zip('අ ආ ඉ ඊ උ ඌ එ ඔ'.split(), 'a ā i ī u ū e o'.split()))
SIGN = dict(zip(['ා', 'ි', 'ී', 'ු', 'ූ', 'ෙ', 'ො'], 'ā i ī u ū e o'.split()))


def roman(s):
    out, i = [], 0
    while i < len(s):
        c, n = s[i], s[i + 1:i + 2]
        if c in CONS:
            out.append(CONS[c])
            if n in SIGN: out.append(SIGN[n]); i += 1
            elif n == '්': i += 1
            else: out.append('a')
        elif c in VOW: out.append(VOW[c])
        elif c == 'ං': out.append('ṃ')
        i += 1
    return ''.join(out)


FOLD = str.maketrans('āīūṇñṅḷṭḍṃṁv', 'aiunnMltdMMb')


@lru_cache(None)
def norm(w):
    """මුද්‍රණ අතර අක්ෂර වෙනස්කම් නොසලකන රූපය — js/vakya.js හි norm() හා සමාන විය යුතුය"""
    r = roman(w).translate(FOLD)
    r = re.sub(r'([bcdgjklmnpsty])\1', r'\1', r)
    return re.sub(r'[nm](?=[bcdgjklmnpsthyr]|$)', 'M', r)


def words(t):
    t = re.sub(r'\{[^}]*\}', '', t)
    t = re.sub('[\u200b-\u200d’‘\'*_$]', '', t)
    return [x for x in (norm(w) for w in re.findall('[\u0d80-\u0ddf]+', t)) if x]


def fnv(s):
    h = 2166136261
    for c in s: h = ((h ^ ord(c)) * 16777619) & 0xffffffff
    return h


def picks(ws):
    hs = [fnv(a + ' ' + b) for a, b in zip(ws, ws[1:])]
    if len(hs) <= WIN: return set(hs)
    return {min(hs[i:i + WIN]) for i in range(len(hs) - WIN + 1)}


OUT.mkdir(parents=True, exist_ok=True)
for f in OUT.iterdir(): f.unlink()
files, idx, nid, size = [], [defaultdict(list) for _ in range(NSH)], 0, 0
docs = [(p, json.loads(p.read_text(encoding='utf-8'))) for p in (SRC / 'public/static/text').glob('*.json') if not p.stem.startswith(('atta-', 'ap-pat'))]
docs.sort(key=lambda x: (x[1]['bookId'], x[1]['pages'][0]['pageNum'], x[0].stem))   # පොතේ පිළිවෙළ
book, heads = None, {}
for p, d in docs:
    if d['bookId'] != book: book, heads = d['bookId'], {}
    ctx = [[l, heads[l]] for l in sorted(heads, reverse=True)]                      # කලින් ගොනුවෙන් දිගටම එන මාතෘකා
    es, notes = [], {}
    for pg in d['pages']:
        a, b = pg['pali'], pg['sinh']
        assert len(a['entries']) == len(b['entries']), (p.name, pg['pageNum'])
        fa, fb = [[x['text'] for x in q.get('footnotes', [])] for q in (a, b)]
        if fa or fb: notes[pg['pageNum']] = [fa, fb]
        for x, y in zip(a['entries'], b['entries']):
            es.append([pg['pageNum'], x['type'], x.get('level') or 0, x['text'], y['text']])
            for h in picks(words(x['text'])):
                l = idx[h % NSH][h // NSH]
                if len(l) < CAP and (not l or l[-1] != nid): l.append(nid)
            if x['type'] == 'heading':
                l = x.get('level') or 1
                heads = {k: v for k, v in heads.items() if k > l}; heads[l] = x['text']
            nid += 1
    raw = json.dumps({'e': es, 'n': notes}, ensure_ascii=False, separators=(',', ':')).encode()
    (OUT / f'tx_{p.stem}.bin').write_bytes(gzip.compress(raw, 9, mtime=0))
    files.append([p.stem, nid - len(es), len(es), ctx])
post = 0
for i, t in enumerate(idx):
    keys, off, ids = array.array('I'), array.array('I', [0]), array.array('I')
    for k in sorted(t):
        keys.append(k); ids.extend(t[k]); off.append(len(ids))
    post += len(ids)
    raw = array.array('I', [len(keys), len(ids)]).tobytes() + keys.tobytes() + off.tobytes() + ids.tobytes()
    (OUT / f'ix_{i:03d}.bin').write_bytes(gzip.compress(raw, 9, mtime=0))
commit = subprocess.run(['git', '-C', str(SRC), 'log', '-1', '--format=%H %cs'], capture_output=True, text=True).stdout.split()
(OUT / 'meta.js').write_text('// බුද්ධ ජයන්ති ත්‍රිපිටකය © tipitaka.lk — CC BY-ND 4.0 — tools/build_bjt.py\nwindow.BJTMeta=' + json.dumps({'shards': NSH, 'win': WIN, 'commit': commit[0], 'date': commit[1], 'files': files}, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
sz = lambda g: round(sum(f.stat().st_size for f in OUT.glob(g)) / 1e6, 1)
print('entries', nid, 'files', len(files), 'postings', post, 'MB text', sz('tx_*'), 'index', sz('ix_*'), 'meta', commit)
