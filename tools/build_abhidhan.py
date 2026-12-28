#!/usr/bin/env python3
"""බුරුම "තිපිටක පාළි-මියන්මා අභිධාන" (වෙළුම් 23) — ඉංග්‍රීසි පරිවර්තනය (PM12E / PEU) → පෞද්ගලික ගොනුවක් (.json.gz)

මූලාශ්‍රය: https://pm12e.pali.tools/dump  (TPR හි "Pali English Ultimate / Abhidhāna"; other-dictionaries/dictionaries/peu/peu.tar.zst)
භාවිතය:   python3 tools/build_abhidhan.py <peu_dump.js> <output.json.gz>
           ප්‍රතිඵලය ඇප් එකේ "ගොනුව තෝරන්න" මගින් උපාංගයට ඇතුළත් කරයි. බලපත්‍රයක් නැති නිසා repo එකට එක් නොකරන්න.

ප්‍රවිෂ්ටවල විශ්වාස මට්ටම (CL 0–10) 7 හෝ ඊට වැඩි ඒවා පමණක් ගනී: අඩු ඒවා යන්ත්‍ර පරිවර්තන වන අතර බොහෝ විට වැරදිය.
"""
import gzip, json, re, sys
from pathlib import Path

L = 'a-zāīūṅñṭḍṇḷṃ'
NSH = 128
MY = re.compile('[\u1000-\u109f\ue000-\uf8ff\u200b-\u200d]')


def parse(path):
    """[(පදය, නිරුක්තිය, ලිංග ටැගය, පාළි සටහන්, අර්ථ, CL)]"""
    s = Path(path).read_text(encoding='utf-8')
    for m in re.finditer(r"^'((?:[^'\\]|\\.)*)':'((?:[^'\\]|\\.)*)'", s, re.M | re.S):
        w, v = (re.sub(r'\\(.)', lambda k: ' ' if k[1] in 'nrt' else k[1], x).replace('ṁ', 'ṃ') for x in m.groups())
        c = re.search(r'CL=(\d+)', v)
        if not c or int(c[1]) < 7 or '⁇' in v: continue
        w = w.strip()
        if not re.fullmatch(f'[{L}]+', w): continue
        v = MY.sub('', v.replace('ၐ', 'ś'))
        v = re.sub(r'\s+', ' ', re.sub(r'<[^>]*>', ' ', v))
        h = re.match(r'\s*\[([^\]]*)\]\s*(?:\(([^)]{1,16})\))?', v)
        if not h: continue
        con, tag, rest = h[1].strip(' .'), (h[2] or '').replace(' ', ''), re.sub(r'\s*CL=\d+\s*', ' ', v[h.end():]).strip()
        note = ''
        k = re.search(r'\]\s*(?=\(?1\)|[A-Z("“]|$)', rest)
        # පාළි සටහන: "[…]" හෝ අවසානයේ "]" පමණක් ඇති කොටස — අර්ථවලට පෙර
        if k and (rest.startswith('[') or re.search(r'[āīūṃṭḍṇñ]', rest[:k.start()])) and len(re.findall(r'\b(the|of|that|which|and|is)\b', rest[:k.start()])) < 3:
            note, rest = rest[:k.start()].strip('[ '), rest[k.end():].strip()
        rest = re.sub(r'\s*(See original\.?|[-–]\s*Look\.?)\s*', ' ', rest).strip(' ]')
        yield w, con, tag, note[:900], rest[:900], int(c[1])


def viggaha(w, text):
    """සටහනේ ඇති "…ti <පදය>" විග්‍රහ: [(පාඨය, මූලාශ්‍ර සටහන)]"""
    out, stem = [], w[:-1] if len(w) > 3 else w
    for m in re.finditer(rf'(?:^|(?<=[.\]\[()=;”"]))\s*([^.\[\]()=;”"]{{4,220}}?n?ti) ?({re.escape(stem)}[{L}]{{0,4}})(?=[\s,.)\]]|$)', text, re.I):
        c = m[1].strip(' ,')
        if len(re.findall(r'\b(the|of|that|which|is|to)\b', c)): continue
        if ' ' not in c and not re.search(r'(tīti|ntīti)$', c): continue      # "etthāti gāmo" වැනි කැඩුණු කොටස්
        ref = re.match(r'[^.]{0,12}\.?\s*((?:[A-ZṆ][a-zāīūñṅṇṭḍṃ]+ ?, ?(?:ṭṭha|ṭī|ṭha|dhā|dhātu|nhā|pi)[^A-Z]{0,14}|(?:Vibhāvinī|Nīti|Rū|Moga|Ṇvādi)[^A-Z]{0,14}))', text[m.end():])
        out.append((c + ' ' + m[2], ref[1].strip(' .,') if ref else ''))
    return out


def shard(k):
    x = 7
    for c in k: x = (x * 31 + ord(c)) % 1000003
    return x % NSH


if __name__ == '__main__':
    sh = [dict() for _ in range(NSH)]
    for w, con, tag, note, sense, cl in parse(sys.argv[1]):
        if not sense and not note: continue
        v = viggaha(w, note + ' ' + sense)[:4]
        r = [con, tag, sense, note, cl, v]
        if not v: r.pop()
        d, rank = sh[shard(w)], lambda x: (x[4], len(x[2]) + len(x[3]))
        if w not in d or rank(r) > rank(d[w]): d[w] = r      # එකම පදය දෙවරක්: වඩා විශ්වාසදායක, සම්පූර්ණ එක
    n, nv = sum(map(len, sh)), sum(len(r) > 5 for d in sh for r in d.values())
    head = {'format': 'rupasiddhi-abhidhan', 'version': 1, 'shards': NSH, 'entries': n, 'source': 'https://pm12e.pali.tools'}
    text = '\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in [head] + sh)
    Path(sys.argv[2]).write_bytes(gzip.compress(text.encode('utf-8'), 9, mtime=0))
    print('entries', n, 'with viggaha', nv, 'MB', round(Path(sys.argv[2]).stat().st_size / 1e6, 1))
